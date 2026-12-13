#!/usr/bin/env node
// ALLUVION verification (added 12 Dec 2026; strict zero-overlap proof added 13 Dec 2026).
//
// Runs the real GENARTLAB page in headless Chrome and checks:
//   1. shell: every loaded engine generates through the Generate button
//      with no page/console errors (favicon 404 ignored);
//   2. sweep: ALLUVION x every palette x every app aspect ratio (1:1, 16:9,
//      9:16, 4:3, 3:4, 7:5, 5:7), rendered exactly like the shell renders:
//        - no exceptions, exactly 4 traits;
//        - coverage: zero unpainted (non-opaque) pixels;
//        - palette: coloursUsed lists all 5 colours AND every palette
//          colour is actually present in the pixels (some pixel within a
//          small RGB distance);
//        - determinism: a second render of the same seed is identical;
//        - STRICT NO-OVERLAP (exact geometry, tools/alluvion-overlap-lib.js): 0 ribbon-ribbon overlaps,
//          0 ribbon-island overlaps, 0 island-island overlaps, 0 ribbon self-overlaps/folds, 0 end caps poking out of
//          the reserved collision disc, and every pair keeps its visible clearance (gap / bank); the Packing trait
//          must read 'No-Overlap · Tight|Balanced|Open' (never Layered);
//   2b. pixel proof: forced families x 7 ratios x seeds drawn into an additive mask at 720 px: 0 pixels shared by
//        two shapes (ribbon/ribbon, ribbon/island, island/island);
//   3. cross-size: same seed at preview size vs 8x size downscaled match;
//   4. 4K: one 4K render of every typology at 1:1, 16:9 and 9:16, timed; plus geometry + pixel proof at 2048 px.
//   (--overlap-only runs just 2b + the 2048 px proof.)
// Usage (repo root): npm i --no-save puppeteer-core; node tools/alluvion-check.js [--size 320] [--json out.json]
// Environment: CHROME=/path/to/chrome (default /usr/bin/google-chrome).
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
const OVERLAP_ONLY = args.includes('--overlap-only');
const lib = require('./alluvion-overlap-lib.js');
const MASK_SEEDS = +opt('mask-seeds', 3);
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const FORMS = ['braided', 'meander', 'delta', 'switchback', 'archipelago', 'maelstrom', 'confluence', 'lagoon', 'gyre', 'pointbar', 'eddy', 'spring'];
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
  const rng = window.GenesisRng.makeRng(seed + '|alluvion');
  const t0 = performance.now();
  const meta = window.GenesisEngines.alluvion.render(ctx, W, H, rng, Object.assign({ palette: pal.colours, paletteName: pal.name, collectGeometry: true }, extra || {}));
  const ms = performance.now() - t0;
  return { c, ctx, meta, ms, pal };
}
function sweepOne(seed, palIndex, W, H) {
  const out = { fails: [] };
  let a;
  try { a = window.__alluRender(seed, palIndex, W, H); } catch (e) { return { fails: ['exception ' + e.message] }; }
  const ov = window.__alluGeom(a.meta.geometry); a.meta.geometry = null;
  const ovBad = ['rrOverlap', 'rrTight', 'ssOverlap', 'ssTight', 'riOverlap', 'riTight', 'iiOverlap', 'iiTight', 'folds', 'caps', 'crossLayer'].filter(k => ov[k]);
  if (ovBad.length) out.fails.push('OVERLAP ' + ovBad.map(k => k + '=' + ov[k]).join(' '));
  out.ov = { rr: ov.rrOverlap, ri: ov.riOverlap, ii: ov.iiOverlap, ss: ov.ssOverlap, ribbons: ov.ribbons, islands: ov.islands };
  const d = a.ctx.getImageData(0, 0, W, H).data;
  let transparent = 0, h = 2166136261;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 255) transparent++;
    h ^= d[i]; h = Math.imul(h, 16777619); h ^= d[i + 1]; h = Math.imul(h, 16777619); h ^= d[i + 2]; h = Math.imul(h, 16777619);
  }
  if (transparent) out.fails.push('unpainted ' + transparent);
  const b = window.__alluRender(seed, palIndex, W, H);
  const d2 = b.ctx.getImageData(0, 0, W, H).data;
  let diff = 0; for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
  if (diff) out.fails.push('nondeterministic ' + diff);
  b.c.width = 0;
  // every palette colour present in the pixels
  const pc = a.pal.colours.map(hx => { const h = hx.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; });
  const best = pc.map(() => 1e9);
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < pc.length; k++) { const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2]; const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q; }
  out.colourDist = best.map(v => Math.round(Math.sqrt(v)));
  if (Math.max.apply(null, out.colourDist) > 10) out.fails.push('colour absent ' + out.colourDist.join('/'));
  // palette
  const m = a.meta;
  const used = new Set((m.coloursUsed || []).map(c => c.toUpperCase()));
  const missing = a.pal.colours.filter(c => !used.has(c.toUpperCase()));
  if (missing.length) out.fails.push('coloursUsed missing ' + missing.join(','));
  if (!m.traitList || m.traitList.length !== 4) out.fails.push('traits');
  if (!/^No-Overlap · (Tight|Balanced|Open)$/.test(m.traitList[2].value) || m.traitList[2].name !== 'Packing') out.fails.push('packing trait ' + m.traitList[2].value);
  out.pack = m.traitList[2].value;
  out.form = m.traitList && m.traitList[0].value; out.disp = m.traitList && m.traitList[3].value; out.hash = (h >>> 0).toString(16);
  out.ms = Math.round(a.ms);
  a.c.width = 0;
  return out;
}
function crossSize(seed, palIndex, W, H, scale) {
  const small = window.__alluRender(seed, palIndex, W, H);
  const big = window.__alluRender(seed, palIndex, W * scale, H * scale);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(big.c, 0, 0, W, H);
  const a = small.ctx.getImageData(0, 0, W, H).data, b = x.getImageData(0, 0, W, H).data;
  let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) { s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); n += 3; }
  small.c.width = 0; big.c.width = 0; c.width = 0;
  return +(s / n).toFixed(2);
}
function time4k(form, W, H) {
  const a = window.__alluRender('t4k-' + form, 17, W, H, { forcePattern: form });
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
  if (!info.engines.includes('alluvion')) report.fails.push('alluvion not registered');

  // 1. every engine through the shell's Generate button
  for (const id of info.engines) {
    await page.select('#engine', id);
    await page.click('#generate');
    const st = await page.evaluate(() => ({ prog: document.getElementById('progress').textContent, t: document.getElementById('traitValue1').textContent, used: document.getElementById('coloursUsed').textContent }));
    if (/fail/i.test(st.prog)) report.fails.push(id + ' generate: ' + st.prog);
    if (id === 'alluvion') console.log('shell ALLUVION:', st.t, '·', st.used);
  }
  console.log('shell generate: all', info.engines.length, 'engines, page errors so far', errs.length);

  await page.evaluate((a, b) => { window.__alluGeom = new Function('return ' + a)(); window.__alluMask = new Function('return ' + b)(); }, lib.alluvionGeomCheck.toString(), lib.alluvionMaskCheck.toString());
  const overlapProof = async (label, size, seeds) => {
    // forced family x 7 ratios x seeds: exact geometry + additive pixel mask, all must be zero
    const RR = RATIOS.map(r => dims(r[1], r[2], size));
    const tot = { renders: 0, rr: 0, ri: 0, ii: 0, ss: 0, tight: 0, folds: 0, caps: 0, maskPx: 0, ribbons: 0, islands: 0 };
    let minRR = 1e9; const packs = {};
    for (const f of FORMS) for (let ri = 0; ri < RR.length; ri++) for (let s = 0; s < seeds; s++) {
      const o = await page.evaluate((f, ri, s, W, H) => {
        const pal = window.GenesisAllPalettes()[(ri * 41 + s * 67 + f.length * 13 + 7) % window.GenesisAllPalettes().length];
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const meta = window.GenesisEngines.alluvion.render(c.getContext('2d'), W, H, window.GenesisRng.makeRng('proof-' + f + '-' + ri + '-' + s + '|alluvion'), { palette: pal.colours, paletteName: pal.name, forcePattern: f, collectGeometry: true });
        const g = window.__alluGeom(meta.geometry); g.maskPx = window.__alluMask(meta.geometry); g.pack = meta.traitList[2].value; g.S = Math.min(W, H); c.width = 0; return g;
      }, f, ri, s, RR[ri][0], RR[ri][1]);
      tot.renders++; tot.rr += o.rrOverlap; tot.ri += o.riOverlap; tot.ii += o.iiOverlap; tot.ss += o.ssOverlap;
      tot.tight += o.rrTight + o.ssTight + o.riTight + o.iiTight; tot.folds += o.folds; tot.caps += o.caps; tot.maskPx += o.maskPx; tot.ribbons += o.ribbons; tot.islands += o.islands;
      minRR = Math.min(minRR, o.minRR / o.S); packs[o.pack] = (packs[o.pack] || 0) + 1;
      const bad = o.rrOverlap + o.riOverlap + o.iiOverlap + o.ssOverlap + o.rrTight + o.ssTight + o.riTight + o.iiTight + o.folds + o.caps + o.maskPx;
      if (bad) report.fails.push(label + ' ' + f + ' ' + RATIOS[ri][0] + ' seed' + s + ': ' + JSON.stringify({ rr: o.rrOverlap, ri: o.riOverlap, ii: o.iiOverlap, ss: o.ssOverlap, tight: o.rrTight + o.ssTight + o.riTight + o.iiTight, folds: o.folds, caps: o.caps, maskPx: o.maskPx }));
    }
    console.log(label, JSON.stringify(Object.assign({ minRibbonGap_xS: +minRR.toFixed(5), packing: packs }, tot)));
    report[label] = Object.assign({ packing: packs, minRibbonGap_xS: minRR }, tot);
  };
  if (OVERLAP_ONLY) {
    await overlapProof('pixelProof720', 720, MASK_SEEDS);
    await overlapProof('pixelProof2048', 2048, 1);
    console.log(report.fails.length ? 'FAIL ' + report.fails.length + '\n' + report.fails.slice(0, 20).join('\n') : 'PASS (zero overlap)');
    await browser.close(); srv.close(); process.exit(report.fails.length ? 1 : 0);
  }

  // 2. sweep
  await page.evaluate((pageRender, sweepOne) => { window.__alluRender = new Function('return ' + pageRender)(); const sw = new Function('return ' + sweepOne)(); window.__alluForced = (seed, p, W, H, f) => { const keep = window.__alluRender; window.__alluRender = (s, pi, w, h, extra) => keep(s, pi, w, h, Object.assign({ forcePattern: f }, extra || {})); try { const o = sw(seed, p, W, H); const m = keep(seed, p, W, H, { forcePattern: f }).meta; if (m.traitList[0].value !== window.GenesisEngines.alluvion.families.find(x => x.id === f).name) o.fails.push('family not reflected'); return o; } finally { window.__alluRender = keep; } }; }, pageRender.toString(), sweepOne.toString());
  const rows = [];
  for (let p = 0; p < info.pals; p++) {
    for (let ri = 0; ri < RATIOS.length; ri++) {
      const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
      const seed = 'sweep-' + p + '-' + ri;
      const r = await page.evaluate(sweepOne, seed, p, W, H);
      r.p = p; r.ratio = RATIOS[ri][0]; rows.push(r);
      if (r.fails.length) report.fails.push(`palette ${p} ${RATIOS[ri][0]}: ${r.fails.join('; ')}`);
    }
    if (p % 50 === 49) console.log('swept', p + 1, 'palettes ·', report.fails.length, 'failures');
  }
  const formCount = {}, dispCount = {}, packCount = {};
  const ovTot = { rr: 0, ri: 0, ii: 0, ss: 0, ribbons: 0, islands: 0 };
  rows.forEach(r => { formCount[r.form] = (formCount[r.form] || 0) + 1; dispCount[r.disp] = (dispCount[r.disp] || 0) + 1; packCount[r.pack] = (packCount[r.pack] || 0) + 1; if (r.ov) for (const k in ovTot) ovTot[k] += r.ov[k]; });
  const hashes = new Set(rows.map(r => r.hash));
  report.sweep = { renders: rows.length, unique: hashes.size, forms: formCount, reliefs: dispCount, packing: packCount, overlaps: ovTot,
    meanMs: Math.round(rows.reduce((s, r) => s + (r.ms || 0), 0) / rows.length) };
  console.log('sweep', JSON.stringify(report.sweep));

  // 3. cross-size consistency
  const cs = [];
  for (let i = 0; i < 12; i++) {
    const ri = i % RATIOS.length, [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], 256);
    cs.push(await page.evaluate(crossSize, 'xs-' + i, (i * 31) % info.pals, W, H, 8));
  }
  report.crossSizeMeanAbsDiff = cs;
  if (Math.max.apply(null, cs) > 12) report.fails.push('cross-size mismatch ' + cs.join(','));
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


  // 4b. strict zero-overlap proof: exact geometry + additive pixel mask
  await overlapProof('pixelProof720', 720, MASK_SEEDS);
  await overlapProof('pixelProof2048', 2048, 1);

  // 5. forced renders of every family at 1:1, 16:9, 9:16 (painted, deterministic, 4 traits, all 5 colours, family reflected)
  let forced = 0;
  for (const f of FORMS) for (const ri of [0, 1, 2]) for (const p of [3, 101, 250]) {
    const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
    const r = await page.evaluate((seed, p, W, H, f) => { const o = window.__alluForced(seed, p, W, H, f); return o; }, 'forced-' + f + '-' + ri, p, W, H, f);
    forced++; if (r.fails.length) report.fails.push('forced ' + f + ' ' + RATIOS[ri][0] + ' p' + p + ': ' + r.fails.join('; '));
  }
  console.log('forced family renders:', forced);
  // 6. One-per-family ZIP through the real UI
  {
    const os = require('os'), { execFileSync } = require('child_process');
    const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'alluvion-dl-'));
    const bs = await browser.target().createCDPSession();
    await bs.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl, eventsEnabled: true });
    await page.select('#engine', 'alluvion'); await page.select('#paletteSet', '__all__'); await page.select('#aspectRatio', '16:9'); await page.select('#batchMode', 'families');
    const btn = await page.$eval('#downloadBatch', el => el.textContent);
    await page.click('#downloadBatch');
    await page.waitForFunction(() => /done|stopped|failed/i.test(document.getElementById('progress').textContent), { timeout: 600000, polling: 500 });
    let file = null; for (let i = 0; i < 100 && !file; i++) { file = fs.readdirSync(dl).find(f => f.endsWith('.zip')); if (!file) await new Promise(r => setTimeout(r, 200)); }
    if (!file) report.fails.push('families ZIP not downloaded');
    else {
      const dir = path.join(dl, 'x'); fs.mkdirSync(dir); execFileSync('unzip', ['-q', path.join(dl, file), '-d', dir]);
      const pngs = fs.readdirSync(dir).filter(f => f.endsWith('.png')), traits = JSON.parse(fs.readFileSync(path.join(dir, 'traits.json'), 'utf8'));
      const fams = traits.map(t => t.family).sort(), pals = new Set(traits.map(t => t.palette));
      const want = await page.evaluate(() => window.GenesisEngines.alluvion.families.map(f => f.name).sort());
      const ok = pngs.length === want.length && JSON.stringify(fams) === JSON.stringify(want) && pals.size === want.length;
      console.log('families ZIP:', file, '·', btn, '·', pngs.length, 'PNGs ·', pals.size, 'distinct palettes ·', ok ? 'OK' : 'BAD');
      if (!ok) report.fails.push('families ZIP mismatch');
      report.zip = { file, pngs: pngs.length, palettes: pals.size };
    }
  }

  report.pageErrors = errs;
  if (errs.length) report.fails.push(...errs);
  console.log('page errors:', errs.length);
  console.log(report.fails.length ? 'FAIL ' + report.fails.length + '\n' + report.fails.slice(0, 40).join('\n') : 'PASS');
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({ report, rows }, null, 1));
  await browser.close(); srv.close();
  process.exit(report.fails.length ? 1 : 0);
})();
