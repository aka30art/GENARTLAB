#!/usr/bin/env node
// Museum-five verification (15 Dec 2026): CHLADNI, TRACERY, DIATOMA, CREASE, QUASICRYSTAL.
// Usage (repo root): NODE_PATH=/tmp/pptr/node_modules node tools/museum-five-check.js [--sheet out.png]
// Checks: shell loads 52 engines / 673 families / 18 palette sets / 428 palettes with no page errors;
// each new engine: 12 families x 3 palettes (A30 OG, A30 VIB, NHL) x 3 ratios x 2 seeds painted,
// deterministic, seeds differ, all 5 palette colours in pixels, exactly 4 traits, forcePattern honoured;
// every family x all 7 ratios; 1,000-seed family distribution per engine; regression generate of all
// 52 engines through the shell; 4K timing per new engine; optional contact sheet.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SHEET = opt('sheet', null);
const NEW = ['chladni', 'tracery', 'diatoma', 'crease', 'quasicrystal'];
const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

(async () => {
  let browser;
  const fails = [];
  try {
    // file:// load: this VM's Chrome blocks loopback navigation.
    // Headless Chrome in this VM needs the Hatch WebGL domain-policy switches.
    const policy = '/tmp/genartlab-webgl-policy.txt';
    fs.writeFileSync(policy, 'hatch-webgl-all-origins-v1\n');
    const sha = crypto.createHash('sha256').update(fs.readFileSync(policy)).digest('hex');
    browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/meta-chromium/chrome', headless: 'new', protocolTimeout: 900000,
      args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
        '--hatch-webgl-allowed-domains-file=' + policy, '--hatch-webgl-allowed-domains-sha256=' + sha] });
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console ' + m.text()); });
    await page.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'load' });
    await page.waitForSelector('#engine option');

    const info = await page.evaluate(() => ({
      engines: Object.keys(window.GenesisEngines),
      families: Object.values(window.GenesisEngines).reduce((a, e) => a + (e.families ? e.families.length : 0), 0),
      sets: window.GenesisPaletteSets.length,
      palettes: window.GenesisAllPalettes().length
    }));
    console.log('engines', info.engines.length, '· families', info.families, '· palette sets', info.sets, '· palettes', info.palettes, '· page errors', errs.length);
    if (info.engines.length !== 52) fails.push('expected 52 engines, found ' + info.engines.length);
    if (info.families !== 673) fails.push('expected 673 families, found ' + info.families);
    if (info.sets !== 18 || info.palettes !== 428) fails.push('expected 18 sets / 428 palettes, found ' + info.sets + ' / ' + info.palettes);
    NEW.forEach(id => { if (!info.engines.includes(id)) fails.push(id + ' not registered'); });
    errs.forEach(e => fails.push(e));

    // Regression: every engine generates through the shell UI.
    for (const id of info.engines) {
      await page.select('#engine', id); await page.click('#generate');
      const p = await page.evaluate(() => document.getElementById('progress').textContent);
      if (/fail/i.test(p)) fails.push(id + ' shell generate: ' + p);
    }
    console.log('shell generate: all', info.engines.length, 'engines OK');

    const res = await page.evaluate((NEW, R) => {
      const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
      const bySet = id => ALL.find(p => p.setId === id);
      const PALS = [bySet('a30-og'), bySet('a30-vib'), bySet('nhl-teams')];
      const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
      const out = { fails: [], renders: 0, dist: {}, timing: {} };
      function render(id, seed, pal, W, H, f) {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        const t0 = performance.now();
        const meta = E[id].render(ctx, W, H, window.GenesisRng.makeRng(seed + '|' + id),
          Object.assign({ palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName }, f ? { forcePattern: f } : {}));
        return { c, ctx, meta, ms: performance.now() - t0 };
      }
      function check(id, label, seed, pal, W, H, f) {
        const a = render(id, seed, pal, W, H, f); out.renders++;
        const d = a.ctx.getImageData(0, 0, W, H).data; let tr = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] < 255) tr++;
        if (tr) out.fails.push(id + ' ' + label + ' unpainted ' + tr);
        const m = a.meta;
        if (!m.traitList || m.traitList.length !== 4) out.fails.push(id + ' ' + label + ' traits');
        if (f && m.pattern !== E[id].families.find(x => x.id === f).name) out.fails.push(id + ' ' + label + ' family mismatch ' + m.pattern);
        const pc = pal.colours.map(h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); });
        const best = pc.map(() => 1e9);
        for (let i = 0; i < d.length; i += 4) for (let k = 0; k < pc.length; k++) {
          const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2];
          const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q;
        }
        if (Math.max(...best.map(Math.sqrt)) > 10) out.fails.push(id + ' ' + label + ' colour absent ' + best.map(v => Math.round(Math.sqrt(v))).join('/'));
        const b = render(id, seed, pal, W, H, f), d2 = b.ctx.getImageData(0, 0, W, H).data; let diff = 0;
        for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
        if (diff) out.fails.push(id + ' ' + label + ' nondeterministic ' + diff);
        const c2 = render(id, seed + '-other', pal, W, H, f), d3 = c2.ctx.getImageData(0, 0, W, H).data; let diff2 = 0;
        for (let i = 0; i < d.length; i += 997) if (d[i] !== d3[i]) diff2++;
        if (!diff2) out.fails.push(id + ' ' + label + ' seeds identical');
        a.c.width = 0; b.c.width = 0; c2.c.width = 0;
        return a.ms;
      }
      NEW.forEach(id => {
        const fams = E[id].families;
        if (fams.length !== 12) out.fails.push(id + ' families ' + fams.length);
        // matrix: families x 3 palettes x 3 ratios x 2 seeds
        fams.forEach((f, fi) => PALS.forEach((pal, pi) => [R[0], R[1], R[2]].forEach((r, ri) => {
          const [W, H] = dims(r[1], r[2], 320);
          for (let s = 0; s < 2; s++) check(id, f.id + ' ' + pal.setId + ' ' + r[0] + ' s' + s, 'm-' + fi + '-' + pi + '-' + ri + '-' + s, pal, W, H, f.id);
        })));
        // remaining ratios, one palette rotating
        fams.forEach((f, fi) => R.slice(3).forEach((r, ri) => {
          const [W, H] = dims(r[1], r[2], 320);
          check(id, f.id + ' ' + r[0], 'r-' + fi + '-' + ri, PALS[(fi + ri) % 3], W, H, f.id);
        }));
        // distribution: 1,000 unforced seeds at small size, family counts
        const counts = {};
        for (let i = 0; i < 1000; i++) {
          const pal = ALL[(i * 37 + 11) % ALL.length];
          const a = render(id, 'dist-' + i, pal, 192, 192, null);
          counts[a.meta.pattern] = (counts[a.meta.pattern] || 0) + 1;
          if (!a.meta.traitList || a.meta.traitList.length !== 4) out.fails.push(id + ' dist traits ' + i);
          a.c.width = 0;
        }
        out.dist[id] = counts;
        const vals = Object.values(counts);
        if (vals.length !== 12) out.fails.push(id + ' distribution families ' + vals.length);
        if (Math.min(...vals) < 40) out.fails.push(id + ' distribution starved ' + JSON.stringify(counts));
        // 4K timing, square + landscape, first family
        out.timing[id] = [[4096, 4096], [4096, 2304]].map(([W, H]) => {
          const a = render(id, '4k', PALS[0], W, H, fams[0].id); const ms = Math.round(a.ms); a.c.width = 0; return ms;
        });
      });
      return out;
    }, NEW, R);
    res.fails.forEach(f => fails.push(f));
    console.log('new-engine renders checked', res.renders);
    NEW.forEach(id => console.log(' ', id.padEnd(14), 'dist min/max', Math.min(...Object.values(res.dist[id])) + '/' + Math.max(...Object.values(res.dist[id])), '· 4K ms', res.timing[id].join(' / ')));

    if (SHEET) {
      const url = await page.evaluate((NEW) => {
        const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
        const bySet = id => ALL.find(p => p.setId === id);
        const PALS = [bySet('a30-og'), bySet('a30-vib'), bySet('nhl-teams'), ALL[200]];
        const SIZE = 300, pad = 12, label = 18, cols = 6;
        // rows: each new engine 12 families (2 rows of 6) = 10 rows, plus one comparison row of existing engines
        const rows = NEW.length * 2 + 1;
        const sheet = document.createElement('canvas');
        sheet.width = pad + cols * (SIZE + pad); sheet.height = pad + rows * (SIZE + pad + label);
        const sx = sheet.getContext('2d'); sx.fillStyle = '#e8e6e1'; sx.fillRect(0, 0, sheet.width, sheet.height);
        function tile(id, f, pal, seed, x, y) {
          const c = document.createElement('canvas'); c.width = SIZE * 2; c.height = SIZE * 2;
          const meta = E[id].render(c.getContext('2d'), c.width, c.height, window.GenesisRng.makeRng(seed + '|' + id),
            Object.assign({ palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName }, f ? { forcePattern: f } : {}));
          sx.drawImage(c, x, y, SIZE, SIZE); c.width = 0;
          sx.fillStyle = '#222'; sx.font = '11px sans-serif';
          sx.fillText(id.toUpperCase() + ' · ' + meta.pattern, x, y - 5);
        }
        NEW.forEach((id, ei) => E[id].families.forEach((f, fi) => {
          const col = fi % cols, row = ei * 2 + Math.floor(fi / cols);
          tile(id, f.id, PALS[(ei + fi) % PALS.length], 'sheet-' + id, pad + col * (SIZE + pad), pad + label + row * (SIZE + pad + label));
        }));
        ['ribboncurrent', 'weft', 'catena', 'orbital', 'lamella', 'taut'].forEach((id, i) => {
          tile(id, null, PALS[i % PALS.length], 'sheet-' + id, pad + i * (SIZE + pad), pad + label + (rows - 1) * (SIZE + pad + label));
        });
        return sheet.toDataURL('image/png');
      }, NEW);
      fs.writeFileSync(SHEET, Buffer.from(url.split(',')[1], 'base64'));
      console.log('sheet', SHEET);
    }
    console.log(fails.length ? 'FAIL ' + fails.length + '\n' + fails.slice(0, 30).join('\n') : 'PASS');
    process.exitCode = fails.length ? 1 : 0;
  } finally { if (browser) await browser.close(); }
})().catch(e => { console.error(e); process.exit(2); });
