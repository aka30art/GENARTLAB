#!/usr/bin/env node
// SPECTRA / TENSIONWORK / SELFSCRIPT verification (added 11 Dec 2026).
//
// Runs the real GENARTLAB page in headless Chrome and checks:
//   1. shell: every loaded engine is registered and generates through the
//      Generate button with no page/console errors (favicon 404 ignored);
//   2. sweep: each of the three engines × every palette × every app aspect
//      ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7), rendered exactly like
//      the shell renders (cleared canvas, same rng seeding):
//        - no exceptions, exactly 4 traits;
//        - coverage: every pixel opaque (0 unpainted pixels);
//        - palette: coloursUsed lists every palette colour AND every
//          palette colour is actually painted (pixels within a small RGB
//          tolerance of it);
//        - determinism: a second render of the same seed is pixel-identical;
//   3. extreme frames: 3:1 and 1:3 renders are fully painted too;
//   4. 4K timing per engine at 1:1, 16:9 and 9:16.
//
// Usage (from the repo root):
//   npm i --no-save puppeteer-core          # once; uses the system Chrome
//   node tools/trio-check.js [--size 300] [--engines spectra,tensionwork,selfscript]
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
const LONG = +opt('size', 512); // the shell's own preview / dedupe render size
const ENGINES = opt('engines', 'spectra,tensionwork,selfscript').split(',');
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];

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

function sweepOne(engine, seed, palIndex, W, H) {
  const pal = window.GenesisAllPalettes()[palIndex];
  function draw() {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    const rng = window.GenesisRng.makeRng(seed + '|' + engine);
    const meta = window.GenesisEngines[engine].render(ctx, W, H, rng, { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName }) || {};
    const d = ctx.getImageData(0, 0, W, H).data;
    c.width = 0;
    return { meta, d };
  }
  const out = { fails: [] };
  let a;
  try { a = draw(); } catch (e) { return { fails: ['exception ' + e.message] }; }
  const d = a.d;
  let transparent = 0, h = 2166136261;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 255) transparent++;
    h ^= d[i]; h = Math.imul(h, 16777619); h ^= d[i + 1]; h = Math.imul(h, 16777619); h ^= d[i + 2]; h = Math.imul(h, 16777619);
  }
  if (transparent) out.fails.push('unpainted ' + transparent);
  const b = draw();
  let diff = 0; for (let i = 0; i < d.length; i++) if (d[i] !== b.d[i]) { diff++; }
  if (diff) out.fails.push('nondeterministic ' + diff);
  const m = a.meta;
  if (!m.traitList || m.traitList.length !== 4) out.fails.push('traits');
  const used = new Set((m.coloursUsed || []).map(c => c.toUpperCase()));
  const uniq = Array.from(new Set(pal.colours.map(c => c.toUpperCase())));
  const missingMeta = uniq.filter(c => !used.has(c));
  if (missingMeta.length) out.fails.push('coloursUsed missing ' + missingMeta.join(','));
  // painted presence: pixels within tolerance 6 (per channel) of each colour
  const rgb = uniq.map(c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  const counts = rgb.map(() => 0);
  for (let i = 0; i < d.length; i += 4) {
    for (let k = 0; k < rgb.length; k++) {
      const q = rgb[k];
      if (Math.abs(d[i] - q[0]) <= 6 && Math.abs(d[i + 1] - q[1]) <= 6 && Math.abs(d[i + 2] - q[2]) <= 6) { counts[k]++; break; }
    }
  }
  const missingPx = uniq.filter((c, k) => counts[k] < 3);
  if (missingPx.length) out.fails.push('colour not painted ' + missingPx.join(','));
  out.trait0 = m.traitList && String(m.traitList[0].value);
  if (out.fails.length && m.traitList) out.fails.push('[' + m.traitList.map(t => t.value).join(' | ') + ']');
  out.hash = (h >>> 0).toString(16);
  return out;
}
function time4k(engine, W, H) {
  const pal = window.GenesisAllPalettes()[17];
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const t0 = performance.now();
  window.GenesisEngines[engine].render(ctx, W, H, window.GenesisRng.makeRng('t4k|' + engine + W), { palette: pal.colours, paletteName: pal.name });
  ctx.getImageData(0, 0, 1, 1);
  const ms = performance.now() - t0; c.width = 0; return Math.round(ms);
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
  console.log('engines', info.engines.length, '· palettes', info.pals);
  ENGINES.forEach(e => { if (!info.engines.includes(e)) report.fails.push(e + ' not registered'); });

  for (const id of info.engines) {
    await page.select('#engine', id);
    await page.click('#generate');
    const st = await page.evaluate(() => ({ prog: document.getElementById('progress').textContent, t: document.getElementById('traitValue1').textContent, used: document.getElementById('coloursUsed').textContent }));
    if (/fail/i.test(st.prog)) report.fails.push(id + ' generate: ' + st.prog);
    if (ENGINES.includes(id)) console.log('shell', id + ':', st.t, '·', st.used);
  }
  console.log('shell generate: all', info.engines.length, 'engines, page errors so far', errs.length);

  for (const eng of ENGINES) {
    const fam = {}; const hashes = new Set(); let n = 0, f0 = report.fails.length;
    const t0 = Date.now();
    for (let p = 0; p < info.pals; p++) {
      for (let ri = 0; ri < RATIOS.length; ri++) {
        const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], LONG);
        const r = await page.evaluate(sweepOne, eng, 'sweep-' + p + '-' + ri, p, W, H);
        n++;
        if (r.fails.length) report.fails.push(`${eng} palette ${p} ${RATIOS[ri][0]}: ${r.fails.join('; ')}`);
        const famName = (r.trait0 || '?').split(' · ')[0];
        fam[famName] = (fam[famName] || 0) + 1; hashes.add(r.hash);
      }
    }
    for (const [rw, rh] of [[3, 1], [1, 3]]) {
      const [W, H] = dims(rw, rh, LONG * 1.5);
      for (let s = 0; s < 6; s++) {
        const r = await page.evaluate(sweepOne, eng, 'xt-' + s, (s * 47) % info.pals, W, H);
        if (r.fails.filter(x => !/not painted/.test(x)).length) report.fails.push(`${eng} extreme ${rw}:${rh} #${s}: ${r.fails.join('; ')}`);
      }
    }
    console.log(eng, 'sweep', n, 'renders ·', hashes.size, 'unique ·', report.fails.length - f0, 'failures ·', Math.round((Date.now() - t0) / 1000) + 's ·', JSON.stringify(fam));
  }

  const t = {};
  for (const eng of ENGINES) {
    t[eng] = [];
    for (const ri of [0, 1, 2]) { const [W, H] = dims(RATIOS[ri][1], RATIOS[ri][2], 4096); t[eng].push(await page.evaluate(time4k, eng, W, H)); }
  }
  console.log('4K render ms (1:1, 16:9, 9:16):', JSON.stringify(t));

  if (errs.length) report.fails.push(...errs);
  console.log('page errors:', errs.length);
  console.log(report.fails.length ? 'FAIL ' + report.fails.length + '\n' + report.fails.slice(0, +opt('show', 60)).join('\n') : 'PASS');
  await browser.close(); srv.close();
  process.exit(report.fails.length ? 1 : 0);
})();
