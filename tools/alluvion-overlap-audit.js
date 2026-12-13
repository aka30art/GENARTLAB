#!/usr/bin/env node
// Quick ALLUVION zero-overlap audit: forced families x 7 aspect ratios x N seeds, exact geometry + pixel mask.
// Usage: PUPPETEER=<path> node tools/alluvion-overlap-audit.js [--seeds 4] [--size 640]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const lib = require('./alluvion-overlap-lib.js');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SEEDS = +opt('seeds', 4), SIZE = +opt('size', 640);
const RATIOS = [[1, 1], [16, 9], [9, 16], [4, 3], [3, 4], [7, 5], [5, 7]];
const FORMS = ['braided', 'meander', 'delta', 'switchback', 'archipelago', 'maelstrom', 'confluence', 'lagoon', 'gyre', 'pointbar', 'eddy', 'spring'];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  await page.evaluate((a, b) => { window.__geom = new Function('return ' + a)(); window.__mask = new Function('return ' + b)(); }, lib.alluvionGeomCheck.toString(), lib.alluvionMaskCheck.toString());
  const tot = {}, per = {}, packing = {}, byPack = {};
  for (const f of FORMS) for (let ri = 0; ri < RATIOS.length; ri++) for (let s = 0; s < SEEDS; s++) {
    const [rw, rh] = RATIOS[ri], W = rw >= rh ? SIZE : Math.round(SIZE * rw / rh), H = rw >= rh ? Math.round(SIZE * rh / rw) : SIZE;
    const r = await page.evaluate((f, ri, s, W, H) => {
      const ALL = window.GenesisAllPalettes(), pal = ALL[(ri * 41 + s * 67 + f.length * 13) % ALL.length];
      const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d');
      const meta = window.GenesisEngines.alluvion.render(ctx, W, H, window.GenesisRng.makeRng('audit-' + f + '-' + ri + '-' + s + '|alluvion'), { palette: pal.colours, paletteName: pal.name, forcePattern: f, collectGeometry: true });
      const g = window.__geom(meta.geometry); g.maskPx = window.__mask(meta.geometry); g.packing = meta.traitList[2].value; g.n = meta.ribbons; c.width = 0; return g;
    }, f, ri, s, W, H);
    const t = per[f] = per[f] || {};
    for (const k of ['rrOverlap', 'rrTight', 'ssOverlap', 'ssTight', 'riOverlap', 'riTight', 'iiOverlap', 'iiTight', 'folds', 'caps', 'crossLayer', 'maskPx']) { t[k] = (t[k] || 0) + r[k]; tot[k] = (tot[k] || 0) + r[k]; }
    t.renders = (t.renders || 0) + 1; t.minRR = Math.min(t.minRR === undefined ? 1e9 : t.minRR, r.minRR / Math.min(W, H));
    t.badRenders = (t.badRenders || 0) + ((r.rrOverlap + r.ssOverlap + r.riOverlap + r.iiOverlap + r.maskPx) ? 1 : 0);
    packing[r.packing] = (packing[r.packing] || 0) + 1;
    const bp = byPack[r.packing.split(' ')[0]] = byPack[r.packing.split(' ')[0]] || { renders: 0 }; bp.renders++;
    for (const k of ['rrOverlap', 'rrTight', 'ssOverlap', 'riOverlap', 'riTight', 'iiOverlap', 'folds', 'caps', 'maskPx']) bp[k] = (bp[k] || 0) + r[k];
    bp.bad = (bp.bad || 0) + ((r.rrOverlap + r.ssOverlap + r.riOverlap + r.iiOverlap + r.maskPx) ? 1 : 0);
  }
  console.table(per); console.log('TOTAL', JSON.stringify(tot)); console.log('packing', JSON.stringify(packing)); console.table(byPack);
  await browser.close(); srv.close();
})();
