#!/usr/bin/env node
// APEIRON verification + contact sheet (added 12 Dec 2026).
//
// Runs the real GENARTLAB page in headless Chrome:
//   1. shell: every engine registers and generates via the Generate button
//      with 0 page/console errors;
//   2. sweep: APEIRON × every palette × 7 aspect ratios (1:1 16:9 9:16 4:3
//      3:4 7:5 5:7): no exceptions, 4 traits, every pixel opaque, textured
//      (non-flat) edges, coloursUsed = palette, every palette colour's ramp
//      stop emits light on ≥ 0.25% of the emitted-light samples, and a second
//      render of the same seed is pixel-identical;
//   3. forced: every family at 1:1, 16:9, 9:16 (× 4 palettes), same checks;
//   4. "One per family" batch export through the real UI (ZIP entry count);
//   5. 4K timing of every family at 1:1, 16:9, 9:16;
//   --sheet out.png [--renders dir]: true-aspect contact sheet of all
//      families × 7 ratios (rotating palettes), plus individual PNGs.
// Usage: node tools/apeiron-check.js [--size 320] [--sheet f.png --renders dir] [--only sheet]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const LONG = +opt('size', 320), SHEET = opt('sheet', null), RENDERS = opt('renders', null), ONLY = opt('only', null);
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
function serve() {
  return new Promise(res => {
    const s = http.createServer((q, r) => {
      const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
    });
    s.listen(0, '127.0.0.1', () => res(s));
  });
}
function pageRender(seed, palIndex, W, H, extra) {
  const pal = window.GenesisAllPalettes()[palIndex];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const rng = window.GenesisRng.makeRng(seed + '|apeiron');
  const t0 = performance.now();
  const meta = window.GenesisEngines.apeiron.render(ctx, W, H, rng, Object.assign({ palette: pal.colours, paletteName: pal.name }, extra || {}));
  return { c, ctx, meta, ms: performance.now() - t0, pal };
}
function sweepOne(seed, palIndex, W, H, extra) {
  const out = { fails: [] };
  let a; try { a = window.__apRender(seed, palIndex, W, H, extra); } catch (e) { return { fails: ['exception ' + e.message + ' ' + (e.stack || '').split('\n')[1]] }; }
  const d = a.ctx.getImageData(0, 0, W, H).data;
  let transparent = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) transparent++;
  if (transparent) out.fails.push('unpainted ' + transparent);
  const b = window.__apRender(seed, palIndex, W, H, extra), d2 = b.ctx.getImageData(0, 0, W, H).data;
  let diff = 0; for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
  if (diff) out.fails.push('nondeterministic ' + diff); b.c.width = 0;
  const lum = (x, y) => { const o = (y * W + x) * 4; return 0.3 * d[o] + 0.59 * d[o + 1] + 0.11 * d[o + 2]; };
  const ev = g => { let s = 0, s2 = 0, n = 0; g(v => { s += v; s2 += v * v; n++; }); const m = s / n; return s2 / n - m * m; };
  const e4 = [ev(f => { for (let x = 0; x < W; x++) f(lum(x, 0)); }), ev(f => { for (let x = 0; x < W; x++) f(lum(x, H - 1)); }),
    ev(f => { for (let y = 0; y < H; y++) f(lum(0, y)); }), ev(f => { for (let y = 0; y < H; y++) f(lum(W - 1, y)); })];
  if (Math.min(...e4) <= 0.05) out.fails.push('flat edge');
  let lit = 0, mean = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; mean += l; if (l > 90) lit++; }
  out.lit = +(lit / (W * H)).toFixed(3); out.mean = +(mean / (W * H)).toFixed(1);
  const m = a.meta, used = new Set((m.coloursUsed || []).map(c => c.toUpperCase()));
  const missing = a.pal.colours.filter(c => !used.has(c.toUpperCase()));
  if (missing.length) out.fails.push('coloursUsed missing ' + missing.join(','));
  const sc = m.stopCoverage || [], tot = sc.reduce((s, v) => s + v, 0);
  out.minStop = tot ? +(Math.min(...sc) / tot).toFixed(4) : 0;
  if (!sc.length || sc.some(v => !(v > 0)) || out.minStop < 0.0025) out.fails.push('weak stop ' + sc.join(','));
  if (!m.traitList || m.traitList.length !== 4) out.fails.push('traits');
  out.fam = m.traitList && m.traitList[0].value; out.ms = Math.round(a.ms); a.c.width = 0;
  return out;
}
function sheetTile(seed, palIndex, W, H, fam) {
  const a = window.__apRender(seed, palIndex, W, H, { forcePattern: fam });
  return { url: a.c.toDataURL('image/png'), traits: a.meta.traitList.map(t => t.value).join(' · '), ms: Math.round(a.ms) };
}
function time4k(fam, W, H) { const a = window.__apRender('t4k-' + fam, 41, W, H, { forcePattern: fam }); const ms = Math.round(a.ms); a.c.width = 0; return ms; }

(async () => {
  const srv = await serve(), url = 'http://127.0.0.1:' + srv.address().port + '/';
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) errs.push('http ' + r.status() + ' ' + r.url()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(src => { window.__apRender = new Function('return ' + src)(); }, pageRender.toString());
  const info = await page.evaluate(() => ({ engines: Object.keys(window.GenesisEngines), pals: window.GenesisAllPalettes().length, fams: window.GenesisEngines.apeiron.families.map(f => f.id) }));
  console.log('engines', info.engines.length, '· palettes', info.pals, '· families', info.fams.length);
  const report = { fails: [] };
  if (SHEET) {
    const T = 300, tiles = [];
    for (let fi = 0; fi < info.fams.length; fi++) for (let ri = 0; ri < RATIOS.length; ri++) {
      const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], T * 2), p = (fi * 37 + ri * 53 + 11) % info.pals;
      const t = await page.evaluate(sheetTile, 'sheet-' + fi + '-' + ri, p, W, H, info.fams[fi]);
      t.fi = fi; t.ri = ri; t.W = W; t.H = H; tiles.push(t);
      if (RENDERS) { fs.mkdirSync(RENDERS, { recursive: true }); fs.writeFileSync(path.join(RENDERS, info.fams[fi] + '-' + RATIOS[ri][0].replace(':', 'x') + '.png'), Buffer.from(t.url.split(',')[1], 'base64')); }
    }
    const png = await page.evaluate(async (tiles, T, nf, labels) => {
      const colW = [], pad = 8, lab = 18;
      for (let ri = 0; ri < 7; ri++) colW.push(Math.max(...tiles.filter(t => t.ri === ri).map(t => t.W / 2)));
      const rowH = T + lab + pad, Wt = colW.reduce((s, v) => s + v + pad, pad) , Ht = nf * rowH + pad;
      const c = document.createElement('canvas'); c.width = Wt; c.height = Ht; const x = c.getContext('2d');
      x.fillStyle = '#111'; x.fillRect(0, 0, Wt, Ht); x.font = '12px sans-serif';
      for (const t of tiles) {
        const im = new Image(); im.src = t.url; await im.decode();
        let ox = pad; for (let k = 0; k < t.ri; k++) ox += colW[k] + pad;
        const oy = pad + t.fi * rowH, w = t.W / 2, h = t.H / 2;
        x.drawImage(im, ox + (colW[t.ri] - w) / 2, oy + (T - h) / 2, w, h);
        x.fillStyle = '#ccc'; x.fillText((t.ri === 0 ? labels[t.fi] + ' · ' : '') + t.traits.split(' · ').slice(1).join(' · ').slice(0, 44), ox, oy + T + 13);
      }
      return c.toDataURL('image/png');
    }, tiles, T, info.fams.length, info.fams);
    fs.writeFileSync(SHEET, Buffer.from(png.split(',')[1], 'base64'));
    console.log('sheet written', SHEET, 'max tile ms', Math.max(...tiles.map(t => t.ms)));
    if (ONLY === 'sheet') { await browser.close(); srv.close(); return; }
  }
  // 1. shell
  for (const id of info.engines) {
    await page.select('#engine', id); await page.click('#generate');
    const st = await page.evaluate(() => document.getElementById('progress').textContent);
    if (/fail/i.test(st)) report.fails.push(id + ' generate: ' + st);
  }
  console.log('shell generate: all', info.engines.length, 'engines; page errors', errs.length);
  // 2. sweep
  const rows = [];
  for (let p = 0; p < info.pals; p++) for (let ri = 0; ri < 7; ri++) {
    const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
    const r = await page.evaluate(sweepOne, 'sweep-' + p + '-' + ri, p, W, H); r.p = p; r.ratio = RATIOS[ri][0]; rows.push(r);
    if (r.fails.length) { report.fails.push('palette ' + p + ' ' + r.ratio + ' ' + r.fam + ': ' + r.fails.join('; ')); console.log('  fail', report.fails[report.fails.length - 1]); }
    if (ri === 6 && p % 73 === 72) console.log('swept', p + 1, 'palettes ·', report.fails.length, 'failures');
  }
  const fc = {}; rows.forEach(r => fc[r.fam] = (fc[r.fam] || 0) + 1);
  console.log('sweep', rows.length, 'renders', JSON.stringify(fc), 'minStop', Math.min(...rows.map(r => r.minStop || 0)), 'lit min', Math.min(...rows.map(r => r.lit || 0)));
  // 3. forced
  let nf = 0;
  for (const fam of info.fams) for (let ri = 0; ri < 3; ri++) for (let k = 0; k < 4; k++) {
    const p = (nf * 37 + 5) % info.pals, [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG); nf++;
    const r = await page.evaluate(sweepOne, 'forced-' + fam + '-' + ri + '-' + k, p, W, H, { forcePattern: fam });
    if (r.fam !== info.fams.map(() => 0) && !r.fails.length && r.fam == null) r.fails.push('no family');
    if (r.fails.length) { report.fails.push('forced ' + fam + ' ' + RATIOS[ri][0] + ' p' + p + ': ' + r.fails.join('; ')); console.log('  fail', report.fails[report.fails.length - 1]); }
  }
  console.log('forced', nf, 'renders');
  // 4. one-per-family batch ZIP through the UI
  try {
    const dl = path.join(require('os').tmpdir(), 'apeiron-dl-' + Date.now()); fs.mkdirSync(dl, { recursive: true });
    const cdp = await page.target().createCDPSession(); await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
    await page.select('#engine', 'apeiron');
    await page.evaluate(() => { const b = document.getElementById('batchMode'); b.value = 'families'; b.dispatchEvent(new Event('change', { bubbles: true })); });
    const btn = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Families ZIP/.test(x.textContent)); if (b) { b.click(); return b.textContent; } return null; });
    let zip = null; for (let t = 0; t < 240 && !zip; t++) { await new Promise(r => setTimeout(r, 500)); zip = fs.readdirSync(dl).find(f => f.endsWith('.zip')); }
    if (!zip) report.fails.push('families ZIP not downloaded (button ' + btn + ')');
    else {
      const buf = fs.readFileSync(path.join(dl, zip)); let pngs = 0, names = [];
      for (let i = 0; i < buf.length - 30; i++) if (buf.readUInt32LE(i) === 0x04034b50) { const nl = buf.readUInt16LE(i + 26); const nm = buf.slice(i + 30, i + 30 + nl).toString(); names.push(nm); if (/\.png$/.test(nm)) pngs++; }
      console.log('families ZIP', zip, 'button', btn, 'pngs', pngs, 'entries', names.length);
      if (pngs !== info.fams.length) report.fails.push('families ZIP has ' + pngs + ' PNGs');
      report.zipNames = names;
    }
  } catch (e) { report.fails.push('zip check ' + e.message); }
  // 5. 4K timing
  const t = {};
  for (const fam of info.fams) { t[fam] = []; for (const ri of [0, 1, 2]) { const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], 4096); t[fam].push(await page.evaluate(time4k, fam, W, H)); } }
  console.log('4K ms (1:1,16:9,9:16):', JSON.stringify(t), 'worst', Math.max(...Object.values(t).flat()));
  if (errs.length) report.fails.push(...errs);
  console.log('page errors:', errs.length);
  console.log(report.fails.length ? 'FAIL ' + report.fails.length + '\n' + report.fails.slice(0, 30).join('\n') : 'PASS');
  await browser.close(); srv.close(); process.exit(report.fails.length ? 1 : 0);
})();
