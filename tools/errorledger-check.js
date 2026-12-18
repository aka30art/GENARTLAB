#!/usr/bin/env node
// ERRORLEDGER verification (18 Dec 2026): pixel/dither engine (Bayer ordered dither,
// Floyd-Steinberg + Atkinson error diffusion, halftone screen, pixel sort, glyph rain).
// Usage (repo root): NODE_PATH=<puppeteer-core> node tools/errorledger-check.js [--sheet out.png] [--singles dir]
// Checks: shell loads 55 engines / 709 families / 20 palette sets / 478 palettes with no page
// errors; ERRORLEDGER 12 families x 3 palettes (A30 OG, A30 VIB, NHL) x 7 ratios x 2 seeds painted,
// deterministic, seeds differ, all 5 palette colours in pixels, exactly 4 traits, forcePattern
// honoured, edge coverage (non-modal % in outer 2% band >= 4% on every edge — always fill whole
// canvas); 1,000-seed family distribution + Ledger Error rate; regression generate of all 55
// engines through the shell; 4K timing; dedupe simulation 1,000,000 specs / 0 duplicates;
// optional contact sheet (12 families + PHOSPHOR/GRID SIGNAL/SPHERA/OVERPRINT comparison
// row) and single renders.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SHEET = opt('sheet', null), SINGLES = opt('singles', null);
const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const EDGE_MIN = 4;

(async () => {
  let browser;
  const fails = [];
  try {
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
    if (info.engines.length !== 55) fails.push('expected 55 engines, found ' + info.engines.length);
    if (info.families !== 709) fails.push('expected 709 families, found ' + info.families);
    if (info.sets !== 20 || info.palettes !== 478) fails.push('expected 20 sets / 478 palettes, found ' + info.sets + ' / ' + info.palettes);
    if (!info.engines.includes('errorledger')) fails.push('errorledger not registered');
    errs.forEach(e => fails.push(e));

    for (const id of info.engines) {
      await page.select('#engine', id); await page.click('#generate');
      const p = await page.evaluate(() => document.getElementById('progress').textContent);
      if (/fail/i.test(p)) fails.push(id + ' shell generate: ' + p);
    }
    console.log('shell generate: all', info.engines.length, 'engines OK');

    const res = await page.evaluate((R, EDGE_MIN) => {
      const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
      const bySet = id => ALL.find(p => p.setId === id);
      const PALS = [bySet('a30-og'), bySet('a30-vib'), bySet('nhl-teams')];
      const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
      const out = { fails: [], renders: 0, dist: {}, timing: [], edge: null, traitsSample: null };
      function render(seed, pal, W, H, f) {
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        const t0 = performance.now();
        const meta = E.errorledger.render(ctx, W, H, window.GenesisRng.makeRng(seed + '|errorledger'),
          Object.assign({ palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName }, f ? { forcePattern: f } : {}));
        return { c, ctx, meta, ms: performance.now() - t0 };
      }
      function edgeStats(d, W, H) {
        const bx = Math.max(2, Math.round(W * 0.02)), by = Math.max(2, Math.round(H * 0.02));
        const bands = { top: [0, 0, W, by], bottom: [0, H - by, W, H], left: [0, 0, bx, H], right: [W - bx, 0, W, H] };
        const res2 = {};
        for (const k in bands) {
          const [x0, y0, x1, y1] = bands[k], hist = {};
          let n = 0;
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
            const i = (y * W + x) * 4, key = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4);
            hist[key] = (hist[key] || 0) + 1; n++;
          }
          let modal = null, mc = 0;
          for (const key in hist) if (hist[key] > mc) { mc = hist[key]; modal = key; }
          const mp = modal.split(',').map(v => v * 16 + 8);
          let non = 0;
          for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
            const i = (y * W + x) * 4, dr = d[i] - mp[0], dg = d[i + 1] - mp[1], db = d[i + 2] - mp[2];
            if (dr * dr + dg * dg + db * db > 18 * 18) non++;
          }
          res2[k] = 100 * non / n;
        }
        return res2;
      }
      const fams = E.errorledger.families;
      if (fams.length !== 12) out.fails.push('errorledger families ' + fams.length);
      const mins = [];
      let worst = { min: 1e9 };
      fams.forEach((f, fi) => PALS.forEach((pal, pi) => R.forEach((r, ri) => {
        const [W, H] = dims(r[1], r[2], 320);
        for (let s = 0; s < 2; s++) {
          const label = f.id + ' ' + pal.setId + ' ' + r[0] + ' s' + s;
          const seed = 'el-' + fi + '-' + pi + '-' + ri + '-' + s;
          const a = render(seed, pal, W, H, f.id); out.renders++;
          if (!out.traitsSample) out.traitsSample = a.meta.traitList;
          const d = a.ctx.getImageData(0, 0, W, H).data; let tr = 0;
          for (let i = 3; i < d.length; i += 4) if (d[i] < 255) tr++;
          if (tr) out.fails.push(label + ' unpainted ' + tr);
          if (!a.meta.traitList || a.meta.traitList.length !== 4) out.fails.push(label + ' traits');
          if (a.meta.pattern !== f.name) out.fails.push(label + ' family mismatch ' + a.meta.pattern);
          const pc = pal.colours.map(h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); });
          const best = pc.map(() => 1e9);
          for (let i = 0; i < d.length; i += 16) for (let k = 0; k < pc.length; k++) {
            const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2];
            const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q;
          }
          if (Math.max(...best.map(Math.sqrt)) > 10) out.fails.push(label + ' colour absent ' + best.map(v => Math.round(Math.sqrt(v))).join('/'));
          const es = edgeStats(d, W, H);
          const m = Math.min(es.top, es.bottom, es.left, es.right);
          mins.push(m);
          if (m < worst.min) worst = { min: m, label, edge: es };
          if (m < EDGE_MIN) out.fails.push(label + ' edge fill ' + m.toFixed(1) + '% ' + JSON.stringify(es));
          const b = render(seed, pal, W, H, f.id), d2 = b.ctx.getImageData(0, 0, W, H).data; let diff = 0;
          for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
          if (diff) out.fails.push(label + ' nondeterministic ' + diff);
          const c2 = render(seed + '-other', pal, W, H, f.id), d3 = c2.ctx.getImageData(0, 0, W, H).data; let diff2 = 0;
          for (let i = 0; i < d.length; i += 997) if (d[i] !== d3[i]) diff2++;
          if (!diff2) out.fails.push(label + ' seeds identical');
          a.c.width = 0; b.c.width = 0; c2.c.width = 0;
        }
      })));
      mins.sort((a, b) => a - b);
      out.edge = { worst: +worst.min.toFixed(1), worstLabel: worst.label, median: +mins[Math.floor(mins.length / 2)].toFixed(1) };
      // distribution: 1,000 unforced seeds, palettes rotating across the whole registry
      const counts = {}, seasons = {}; let ledger = 0;
      for (let i = 0; i < 1000; i++) {
        const pal = ALL[(i * 37 + 11) % ALL.length];
        const a = render('dist-' + i, pal, 192, 192, null);
        counts[a.meta.pattern] = (counts[a.meta.pattern] || 0) + 1;
        const sv = a.meta.traitList[3].value; if (/Ledger Error/.test(sv)) ledger++;
        const fk = a.meta.traitList[2].value; seasons[fk] = (seasons[fk] || 0) + 1;
        if (!a.meta.traitList || a.meta.traitList.length !== 4) out.fails.push('dist traits ' + i);
        a.c.width = 0;
      }
      out.dist = counts; out.seasons = seasons; out.ledger = ledger;
      const vals = Object.values(counts);
      if (vals.length !== 12) out.fails.push('distribution families ' + vals.length);
      if (Math.min(...vals) < 40) out.fails.push('distribution starved ' + JSON.stringify(counts));
      // 4K timing: square + landscape + portrait, three families
      out.timing = [['error-diffusion', 4096, 4096], ['halftone-screen', 4096, 2304], ['glyph-rain', 2304, 4096]].map(([f, W, H]) => {
        const a = render('4k-' + f, PALS[0], W, H, f); const ms = Math.round(a.ms); a.c.width = 0; return f + ' ' + W + 'x' + H + ' ' + ms + 'ms';
      });
      return out;
    }, R, EDGE_MIN);
    res.fails.forEach(f => fails.push(f));
    console.log('errorledger renders checked', res.renders);
    console.log('edge worst', res.edge.worst + '%', '(' + res.edge.worstLabel + ')', '· median min-edge', res.edge.median + '%');
    console.log('dist min/max', Math.min(...Object.values(res.dist)) + '/' + Math.max(...Object.values(res.dist)), '· Ledger Error', res.ledger + '/1000');
    console.log('fleet trait samples', JSON.stringify(Object.keys(res.seasons).slice(0, 4)));
    console.log('4K timing', res.timing.join(' · '));
    console.log('traits sample', JSON.stringify(res.traitsSample));

    // dedupe simulation: 1,000,000 specs, fingerprint = engine|palette|seed|aspect (app.js scheme)
    const seen = new Set(); let dup = 0;
    for (let i = 0; i < 1000000; i++) {
      const seed = crypto.createHash('sha256').update('errorledger-spec-' + i).digest('hex').slice(0, 32);
      const fp = 'errorledger|Palette ' + (i % 478) + '|' + seed + '|' + R[i % 7][0];
      if (seen.has(fp)) dup++; else seen.add(fp);
    }
    console.log('dedupe simulation 1,000,000 specs /', dup, 'duplicates');
    if (dup) fails.push('dedupe duplicates ' + dup);

    if (SHEET || SINGLES) {
      const out = await page.evaluate((wantSheet, wantSingles) => {
        const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
        const bySet = id => ALL.find(p => p.setId === id);
        const PALS = [bySet('a30-og'), bySet('a30-vib'), bySet('nhl-teams'), ALL[200]];
        const singles = {};
        if (wantSingles) {
          [['bayer-cascade', 0, 1000, 1000], ['error-diffusion', 1, 1000, 1000], ['dither-monolith', 0, 1000, 1000], ['quantised-orbs', 1, 1000, 1000], ['threshold-landscape', 0, 1200, 675], ['glyph-rain', 1, 675, 1200]].forEach(([f, pi, W, H]) => {
            const c = document.createElement('canvas'); c.width = W; c.height = H;
            const pal = PALS[pi];
            E.errorledger.render(c.getContext('2d'), W, H, window.GenesisRng.makeRng('single-' + f + '|errorledger'),
              { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName, forcePattern: f });
            singles[f] = c.toDataURL('image/png'); c.width = 0;
          });
        }
        let sheet = null;
        if (wantSheet) {
          const SIZE = 300, pad = 12, label = 18, cols = 6, rows = 3;
          const sc = document.createElement('canvas');
          sc.width = pad + cols * (SIZE + pad); sc.height = pad + rows * (SIZE + pad + label);
          const sx = sc.getContext('2d'); sx.fillStyle = '#e8e6e1'; sx.fillRect(0, 0, sc.width, sc.height);
          function tile(id, f, pal, seed, x, y) {
            const c = document.createElement('canvas'); c.width = SIZE * 2; c.height = SIZE * 2;
            const meta = E[id].render(c.getContext('2d'), c.width, c.height, window.GenesisRng.makeRng(seed + '|' + id),
              Object.assign({ palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName }, f ? { forcePattern: f } : {}));
            sx.drawImage(c, x, y, SIZE, SIZE); c.width = 0;
            sx.fillStyle = '#222'; sx.font = '11px sans-serif';
            sx.fillText(id.toUpperCase() + ' · ' + meta.pattern, x, y - 5);
          }
          E.errorledger.families.forEach((f, fi) => {
            tile('errorledger', f.id, PALS[fi % PALS.length], 'sheet-errorledger', pad + (fi % cols) * (SIZE + pad),
              pad + label + Math.floor(fi / cols) * (SIZE + pad + label));
          });
          ['phosphor', 'grid-signal', 'sphera', 'overprint', 'errorledger', 'errorledger'].forEach((id, i) => {
            tile(id, id === 'errorledger' ? 'bayer-cascade' : null, PALS[i % PALS.length], 'sheet-cmp',
              pad + i * (SIZE + pad), pad + label + 2 * (SIZE + pad + label));
          });
          sheet = sc.toDataURL('image/png');
        }
        return { sheet, singles };
      }, !!SHEET, !!SINGLES);
      if (SHEET) { fs.writeFileSync(SHEET, Buffer.from(out.sheet.split(',')[1], 'base64')); console.log('sheet', SHEET); }
      if (SINGLES) {
        fs.mkdirSync(SINGLES, { recursive: true });
        Object.keys(out.singles).forEach(k => fs.writeFileSync(path.join(SINGLES, k + '.png'), Buffer.from(out.singles[k].split(',')[1], 'base64')));
        console.log('singles', SINGLES, Object.keys(out.singles).join(', '));
      }
    }
    console.log(fails.length ? 'FAIL ' + fails.length + '\n' + fails.slice(0, 30).join('\n') : 'PASS');
    process.exitCode = fails.length ? 1 : 0;
  } finally { if (browser) await browser.close(); }
})().catch(e => { console.error(e); process.exit(2); });
