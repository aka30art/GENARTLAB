#!/usr/bin/env node
// LAMELLA verification (added 11 Dec 2026).
//
// Runs the real GENARTLAB page in headless Chrome and checks:
//   1. shell: every loaded engine is registered and generates through the
//      Generate button with no page/console errors (favicon 404 ignored);
//   2. sweep: LAMELLA × every palette × every app aspect ratio (1:1, 16:9,
//      9:16, 4:3, 3:4, 7:5, 5:7) rendered exactly like the shell renders
//      (cleared canvas, same rng seeding), checking for each render:
//        - no exceptions, exactly 4 traits;
//        - coverage: every pixel opaque (the textured ground is painted
//          edge to edge — no letterbox, no unpainted border);
//        - textured edges: each outer edge line carries grain (not a flat
//          fill);
//        - framing: the lit sculpture's bounding box (pixels clearly above
//          the ground, relative to the render's own brightest light) spans
//          ≥ 65% of the frame's longer side and ≥ 30% of the shorter side
//          for the eight second-wave forms (halo … lens); the original twelve
//          forms keep their original bar (≥ 55% / ≥ 30%) because their
//          geometry is frozen for byte-identical forced output;
//        - palette: coloursUsed lists every palette colour and every
//          palette colour's ramp stop actually emitted light (stopCoverage);
//        - determinism: a second render of the same seed is pixel-identical;
//   2b. forced-form sweep: every form × every aspect ratio × every
//      dispersion mode (palettes rotating through the library), the same
//      per-render checks — so each of the 20 forms is proven at every shape;
//   3. cross-size: the same seed at preview size and at 2048 px downscaled
//      to preview size match closely (same picture at every size);
//   4. 4K timing: one 4K render of every form, per aspect ratio class.
//
// Usage (from the repo root):
//   npm i --no-save puppeteer-core          # once; uses the system Chrome
//   node tools/lamella-check.js [--size 320] [--json out.json]
// Environment: CHROME=/path/to/chrome (default /usr/bin/google-chrome).
// Exit code 0 = all checks pass, 1 = at least one failure.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const LONG = +opt('size', 320);
const JSON_OUT = opt('json', null);
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const FORMS = ['chevron', 'corridor', 'arch', 'spire', 'fan', 'capsule', 'pyramid', 'cone', 'discs', 'totem', 'twin', 'aperture',
  'halo', 'vessel', 'rift', 'ziggurat', 'wave', 'nave', 'fins', 'lens'];
const DISPERSIONS = ['prism', 'thermal', 'eclipse'];
const FORCED_PALS = +opt('forced-pals', 4);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

function serve() {
  return new Promise(resolve => {
    const srv = http.createServer((q, r) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      fs.readFile(f, (e, d) => {
        if (e) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];

// ---- in-page helpers ----
function pageRender(seed, palIndex, W, H, extra) {
  const pal = window.GenesisAllPalettes()[palIndex];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H);
  const rng = window.GenesisRng.makeRng(seed + '|lamella');
  const t0 = performance.now();
  const meta = window.GenesisEngines.lamella.render(ctx, W, H, rng, Object.assign({ palette: pal.colours, paletteName: pal.name }, extra || {}));
  const ms = performance.now() - t0;
  return { c, ctx, meta, ms, pal };
}
function sweepOne(seed, palIndex, W, H, extra) {
  const out = { fails: [] };
  let a;
  try { a = window.__lamRender(seed, palIndex, W, H, extra); } catch (e) { return { fails: ['exception ' + e.message] }; }
  const d = a.ctx.getImageData(0, 0, W, H).data;
  let transparent = 0, h = 2166136261;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 255) transparent++;
    h ^= d[i]; h = Math.imul(h, 16777619); h ^= d[i + 1]; h = Math.imul(h, 16777619); h ^= d[i + 2]; h = Math.imul(h, 16777619);
  }
  if (transparent) out.fails.push('unpainted ' + transparent);
  const b = window.__lamRender(seed, palIndex, W, H, extra);
  const d2 = b.ctx.getImageData(0, 0, W, H).data;
  let diff = 0; for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
  if (diff) out.fails.push('nondeterministic ' + diff);
  b.c.width = 0;
  // textured edges
  const lum = (x, y) => { const o = (y * W + x) * 4; return 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; };
  const edgeVar = get => { let s = 0, s2 = 0, n = 0; get((v) => { s += v; s2 += v * v; n++; }); const m = s / n; return s2 / n - m * m; };
  const ev = [
    edgeVar(f => { for (let x = 0; x < W; x++) f(lum(x, 0)); }), edgeVar(f => { for (let x = 0; x < W; x++) f(lum(x, H - 1)); }),
    edgeVar(f => { for (let y = 0; y < H; y++) f(lum(0, y)); }), edgeVar(f => { for (let y = 0; y < H; y++) f(lum(W - 1, y)); })];
  if (Math.min.apply(null, ev) <= 0.05) out.fails.push('flat edge ' + ev.map(v => v.toFixed(2)).join('/'));
  // ground level = median of the outer ring; lit = clearly above it
  const ring = []; for (let x = 0; x < W; x += 2) { ring.push(lum(x, 0), lum(x, H - 1)); } for (let y = 0; y < H; y += 2) { ring.push(lum(0, y), lum(W - 1, y)); }
  ring.sort((p, q) => p - q); const g = ring[ring.length >> 1];
  // "lit" = visible structure: clearly above the ground, relative to the
  // brightest light in this render (dim palettes are judged on geometry)
  const all = []; for (let i = 0; i < W * H; i += 7) all.push(lum(i % W, (i / W) | 0));
  all.sort((p, q) => p - q); const p99 = all[Math.floor(all.length * 0.99)];
  const thr = g + Math.max(14, 0.12 * (p99 - g));
  let x0 = W, x1 = -1, y0 = H, y1 = -1, lit = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (lum(x, y) > thr) { lit++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const bw = (x1 - x0 + 1) / W, bh = (y1 - y0 + 1) / H;
  out.bbox = [+bw.toFixed(3), +bh.toFixed(3)]; out.lit = +(lit / (W * H)).toFixed(3);
  const longAxis = W > H ? bw : H > W ? bh : Math.max(bw, bh), shortAxis = W > H ? bh : H > W ? bw : Math.min(bw, bh);
  const fname = a.meta && a.meta.traitList ? a.meta.traitList[0].value : '';
  const isNew = (window.__lamNewForms || []).indexOf(fname) >= 0;
  // original twelve: exactly the original rule (≥ 55% on one axis, ≥ 30% on the other)
  const framed = isNew ? (longAxis >= 0.65 && shortAxis >= 0.3) : (Math.max(bw, bh) >= 0.55 && Math.min(bw, bh) >= 0.3);
  if (!framed) out.fails.push('framing ' + out.bbox.join('x'));
  // palette
  const m = a.meta;
  const used = new Set((m.coloursUsed || []).map(c => c.toUpperCase()));
  const missing = a.pal.colours.filter(c => !used.has(c.toUpperCase()));
  if (missing.length) out.fails.push('coloursUsed missing ' + missing.join(','));
  if (!m.stopCoverage || m.stopCoverage.some(v => !(v > 0))) out.fails.push('stop without light ' + (m.stopCoverage || []).join(','));
  if (!m.traitList || m.traitList.length !== 4) out.fails.push('traits');
  out.form = m.traitList && m.traitList[0].value; out.disp = m.traitList && m.traitList[2].value; out.hash = (h >>> 0).toString(16);
  out.ms = Math.round(a.ms);
  a.c.width = 0;
  return out;
}
function crossSize(seed, palIndex, W, H, scale) {
  const small = window.__lamRender(seed, palIndex, W, H);
  const big = window.__lamRender(seed, palIndex, W * scale, H * scale);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big.c, 0, 0, W, H);
  const a = small.ctx.getImageData(0, 0, W, H).data, b = x.getImageData(0, 0, W, H).data;
  let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) { s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n += 3; }
  small.c.width = 0; big.c.width = 0; c.width = 0;
  return +(s / n).toFixed(2);
}
function time4k(form, W, H) {
  const a = window.__lamRender('t4k-' + form, 17, W, H, { forcePattern: form });
  const ms = Math.round(a.ms); a.c.width = 0; return ms;
}

(async () => {
  const srv = await serve();
  const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text()) && !/404/.test(m.text())) errs.push('console ' + m.text()); });
  page.on('requestfailed', r => { if (!/favicon/.test(r.url())) errs.push('requestfailed ' + r.url()); });
  page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  await page.goto(url, { waitUntil: 'load' });
  const report = { fails: [] };
  const info = await page.evaluate(() => ({ engines: Object.keys(window.GenesisEngines), pals: window.GenesisAllPalettes().length }));
  report.engines = info.engines.length; report.palettes = info.pals;
  console.log('engines', info.engines.length, '· palettes', info.pals);
  if (!info.engines.includes('lamella')) report.fails.push('lamella not registered');

  // 1. every engine through the shell's Generate button
  for (const id of info.engines) {
    await page.select('#engine', id);
    await page.click('#generate');
    const st = await page.evaluate(() => ({ prog: document.getElementById('progress').textContent, t: document.getElementById('traitValue1').textContent, used: document.getElementById('coloursUsed').textContent }));
    if (/fail/i.test(st.prog)) report.fails.push(id + ' generate: ' + st.prog);
    if (id === 'lamella') console.log('shell LAMELLA:', st.t, '·', st.used);
  }
  console.log('shell generate: all', info.engines.length, 'engines, page errors so far', errs.length);

  // 2. sweep
  await page.evaluate(pageRender => { window.__lamRender = new Function('return ' + pageRender)(); }, pageRender.toString());
  await page.evaluate(() => { window.__lamNewForms = window.GenesisEngines.lamella.patterns.slice(12); });
  const rows = [];
  for (let p = 0; p < info.pals; p++) {
    for (let ri = 0; ri < RATIOS.length; ri++) {
      const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
      const seed = 'sweep-' + p + '-' + ri;
      const r = await page.evaluate(sweepOne, seed, p, W, H);
      r.p = p; r.ratio = RATIOS[ri][0]; rows.push(r);
      if (r.fails.length) { report.fails.push(`palette ${p} ${RATIOS[ri][0]}: ${r.fails.join('; ')}`); console.log('  fail', report.fails[report.fails.length - 1], r.form, r.disp); }
    }
    if (p % 50 === 49) console.log('swept', p + 1, 'palettes ·', report.fails.length, 'failures');
  }
  const formCount = {}, dispCount = {};
  rows.forEach(r => { formCount[r.form] = (formCount[r.form] || 0) + 1; dispCount[r.disp] = (dispCount[r.disp] || 0) + 1; });
  const hashes = new Set(rows.map(r => r.hash));
  const bbs = rows.map(r => { if (!r.bbox) return 0; const a = r.ratio.split(':').map(Number); return a[0] > a[1] ? r.bbox[0] : a[1] > a[0] ? r.bbox[1] : Math.max(r.bbox[0], r.bbox[1]); }).sort((a, b) => a - b);
  report.sweep = { renders: rows.length, unique: hashes.size, forms: formCount, dispersions: dispCount,
    framingLongMin: bbs[0], framingLongMedian: bbs[bbs.length >> 1], meanMs: Math.round(rows.reduce((s, r) => s + (r.ms || 0), 0) / rows.length) };
  console.log('sweep', JSON.stringify(report.sweep));

  // 2b. forced-form sweep
  const engForms = await page.evaluate(() => window.GenesisEngines.lamella.patterns.length);
  if (engForms !== FORMS.length) report.fails.push('engine lists ' + engForms + ' forms, checker expects ' + FORMS.length);
  const frows = [];
  for (let fi = 0; fi < FORMS.length; fi++) {
    for (let ri = 0; ri < RATIOS.length; ri++) {
      for (let di = 0; di < DISPERSIONS.length; di++) {
        for (let k = 0; k < FORCED_PALS; k++) {
          const p = (fi * 53 + ri * 29 + di * 11 + k * 73) % info.pals;
          const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
          const r = await page.evaluate(sweepOne, 'forced-' + FORMS[fi] + '-' + ri + '-' + di + '-' + k, p, W, H,
            { forcePattern: FORMS[fi], forceDispersion: DISPERSIONS[di] });
          r.p = p; r.ratio = RATIOS[ri][0]; r.forced = FORMS[fi]; frows.push(r);
          if (r.fails.length) console.log('  fail forced', FORMS[fi], RATIOS[ri][0], DISPERSIONS[di], p, r.fails.join('; '));
          if (r.fails.length) report.fails.push(`forced ${FORMS[fi]} ${RATIOS[ri][0]} ${DISPERSIONS[di]} palette ${p}: ${r.fails.join('; ')}`);
        }
      }
    }
    console.log('forced', FORMS[fi], '·', report.fails.length, 'failures so far');
  }
  const perForm = {};
  frows.forEach(r => { const q = perForm[r.forced] || (perForm[r.forced] = { n: 0, longMin: 9, shortMin: 9 });
    q.n++; if (r.bbox) { const asp = r.ratio.split(':').map(Number), L = asp[0] > asp[1] ? r.bbox[0] : asp[1] > asp[0] ? r.bbox[1] : Math.max(r.bbox[0], r.bbox[1]);
      q.longMin = Math.min(q.longMin, L); q.shortMin = Math.min(q.shortMin, r.bbox[0] + r.bbox[1] - L); } });
  report.forced = { renders: frows.length, perForm };
  console.log('forced sweep', frows.length, 'renders', JSON.stringify(perForm));

  // 3. cross-size consistency
  const cs = [];
  for (let i = 0; i < 12; i++) {
    const ri = i % RATIOS.length, [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], 256);
    cs.push(await page.evaluate(crossSize, 'xs-' + i, (i * 31) % info.pals, W, H, 8));
  }
  report.crossSizeMeanAbsDiff = cs;
  if (Math.max.apply(null, cs) > 6) report.fails.push('cross-size mismatch ' + cs.join(','));
  console.log('cross-size mean |Δ| (0–255):', cs.join(' '));

  // 4. 4K timing
  const t = {};
  for (const f of FORMS) {
    t[f] = [];
    for (const ri of [0, 1, 2]) { const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], 4096); t[f].push(await page.evaluate(time4k, f, W, H)); }
  }
  report.timing4k = t;
  const worst = Math.max.apply(null, Object.values(t).flat());
  console.log('4K render ms (1:1, 16:9, 9:16):', JSON.stringify(t), 'worst', worst);

  report.pageErrors = errs;
  if (errs.length) report.fails.push(...errs);
  console.log('page errors:', errs.length);
  console.log(report.fails.length ? 'FAIL ' + report.fails.length + '\n' + report.fails.slice(0, 40).join('\n') : 'PASS');
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ report, rows, frows }, null, 1));
  await browser.close(); srv.close();
  process.exit(report.fails.length ? 1 : 0);
})();
