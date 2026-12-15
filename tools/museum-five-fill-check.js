#!/usr/bin/env node
// Museum-five full-canvas check (15 Dec 2026): CHLADNI, TRACERY, DIATOMA, CREASE, QUASICRYSTAL
// must fill the whole canvas — artwork reaching all four edges, every family, every ratio.
// Usage (repo root): NODE_PATH=/tmp/pptr/node_modules node tools/museum-five-fill-check.js
// Matrix: 5 engines x 12 families x 3 palettes (A30 OG, A30 VIB, NHL) x 7 ratios x 2 seeds
// = 2,520 renders at 320 long edge. Per render: exactly 4 traits, forcePattern honoured,
// all 5 palette colours present (sampled pixels, dist <= 10), and edge coverage —
// % of non-modal pixels in the outer 2% band of each edge must be >= 4% (empty margin
// measured ~0-1%; full-bleed artwork measures tens of percent). Reports worst/median per engine.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const NEW = ['chladni', 'tracery', 'diatoma', 'crease', 'quasicrystal'];
const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const EDGE_MIN = 4; // percent non-modal in outer 2% band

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

    const res = await page.evaluate((NEW, R, EDGE_MIN) => {
      const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
      const bySet = id => ALL.find(p => p.setId === id);
      const PALS = [bySet('a30-og'), bySet('a30-vib'), bySet('nhl-teams')];
      const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
      const out = { fails: [], renders: 0, edge: {} };
      function edgeStats(d, W, H) {
        const bx = Math.max(2, Math.round(W * 0.02)), by = Math.max(2, Math.round(H * 0.02));
        const bands = { top: [0, 0, W, by], bottom: [0, H - by, W, H], left: [0, 0, bx, H], right: [W - bx, 0, W, H] };
        const res = {};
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
          res[k] = 100 * non / n;
        }
        return res;
      }
      NEW.forEach(id => {
        const mins = [];
        let worst = { min: 1e9 };
        E[id].families.forEach((f, fi) => PALS.forEach((pal, pi) => R.forEach((r, ri) => {
          const [W, H] = dims(r[1], r[2], 320);
          for (let s = 0; s < 2; s++) {
            const c = document.createElement('canvas'); c.width = W; c.height = H;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            const meta = E[id].render(ctx, W, H, window.GenesisRng.makeRng('fill-' + fi + '-' + pi + '-' + ri + '-' + s + '|' + id),
              { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName, forcePattern: f.id });
            out.renders++;
            const label = f.id + ' ' + pal.setId + ' ' + r[0] + ' s' + s;
            if (!meta.traitList || meta.traitList.length !== 4) out.fails.push(id + ' ' + label + ' traits');
            if (meta.pattern !== f.name) out.fails.push(id + ' ' + label + ' family mismatch ' + meta.pattern);
            const d = ctx.getImageData(0, 0, W, H).data;
            // all 5 palette colours present (stride sample)
            const pc = pal.colours.map(h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); });
            const best = pc.map(() => 1e9);
            for (let i = 0; i < d.length; i += 16) for (let k = 0; k < pc.length; k++) {
              const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2];
              const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q;
            }
            if (Math.max(...best.map(Math.sqrt)) > 10) out.fails.push(id + ' ' + label + ' colour absent ' + best.map(v => Math.round(Math.sqrt(v))).join('/'));
            const es = edgeStats(d, W, H);
            const m = Math.min(es.top, es.bottom, es.left, es.right);
            mins.push(m);
            if (m < worst.min) worst = { min: m, label, edge: es };
            if (m < EDGE_MIN) out.fails.push(id + ' ' + label + ' edge fill ' + m.toFixed(1) + '% ' + JSON.stringify(es));
            c.width = 0;
          }
        })));
        mins.sort((a, b) => a - b);
        out.edge[id] = { worst: +worst.min.toFixed(1), worstLabel: worst.label, median: +mins[Math.floor(mins.length / 2)].toFixed(1) };
      });
      return out;
    }, NEW, R, EDGE_MIN);
    res.fails.forEach(f => fails.push(f));
    errs.forEach(e => fails.push(e));
    console.log('full-canvas renders checked', res.renders);
    NEW.forEach(id => console.log(' ', id.padEnd(14), 'edge worst', res.edge[id].worst + '%', '(' + res.edge[id].worstLabel + ')', '· median min-edge', res.edge[id].median + '%'));
    console.log(fails.length ? 'FAIL ' + fails.length + '\n' + fails.slice(0, 30).join('\n') : 'PASS');
    process.exitCode = fails.length ? 1 : 0;
  } finally { if (browser) await browser.close(); }
})().catch(e => { console.error(e); process.exit(2); });
