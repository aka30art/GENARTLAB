// tools/ribbon-strata-check.js — headless-Chrome verification for the
// 11 Dec 2026 RIBBONCURRENT (Packing trait) + STRATAFIELD v2 rebuild.
// Loads the real shell (index.html), clicks Generate on every engine,
// then renders RIBBONCURRENT and STRATAFIELD across every palette × all
// 7 aspect ratios at 360 px on the long edge and checks: no exceptions,
// every pixel opaque (full canvas), every palette colour present as an
// exact pixel, exactly 4 traits, Packing/Terrain distribution, and — for
// every Packed render — an independent brute-force clearance audit of
// the drawn ribbons (minimum edge-to-edge gap between different ribbons
// must be ≥ 0). Also checks determinism and times 4K renders.
// Usage (from the repo root):
//   npm i --no-save puppeteer-core          # once; uses the system Chrome
//   node tools/ribbon-strata-check.js
// Environment: CHROME=/path/to/chrome (default /usr/bin/google-chrome).
// Exit code 0 = all checks pass.
'use strict';
const puppeteer = require('puppeteer-core'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.ico') ? 'image/x-icon' : 'text/html' }); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const p = await b.newPage(); const errs = [];
  p.on('pageerror', e => errs.push('pageerror ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console ' + m.text() + ' ' + (m.location().url || '')); });
  await p.goto('http://localhost:' + port + '/', { waitUntil: 'load' });
  const info = await p.evaluate(() => ({ engines: Object.keys(window.GenesisEngines), pals: window.GenesisAllPalettes().length }));
  console.log('engines', info.engines.length, 'palettes', info.pals);
  let fails = 0;
  for (const id of info.engines) {
    await p.select('#engine', id); await p.click('#generate');
    const st = await p.evaluate(() => [document.getElementById('progress').textContent, document.getElementById('coloursUsed').textContent, [1,2,3,4].map(i => document.getElementById('traitLabel'+i).textContent + '=' + document.getElementById('traitValue'+i).textContent).join('; ')]);
    if (/fail|error/i.test(st[0])) { fails++; console.log('FAIL', id, st); }
    if (id === 'ribboncurrent' || id === 'stratafield') console.log('shell', id, st.join(' | '));
  }
  console.log('engine generate failures', fails);
  for (const eng of ['ribboncurrent', 'stratafield']) {
    const res = await p.evaluate((eng) => {
      const pals = window.GenesisAllPalettes(); const E = window.GenesisEngines[eng];
      const R = [[1,1],[16,9],[9,16],[4,3],[3,4],[7,5],[5,7]];
      const hex = h => { h = h.replace('#',''); if (h.length===3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; };
      const c = document.createElement('canvas'); const ctx = c.getContext('2d', { willReadFrequently: true });
      let n = 0, err = 0, miss = 0, transp = 0, bad4 = 0, edgeFlat = 0, ms = 0, packedN = 0, minGap = Infinity, overl = 0; const ex = []; const trait = {};
      pals.forEach((pal, i) => { R.forEach(([rw, rh], ri) => {
        const L = 360; const W = rw >= rh ? L : Math.round(L * rw / rh), H = rw >= rh ? Math.round(L * rh / rw) : L;
        c.width = W; c.height = H; ctx.clearRect(0, 0, W, H);
        let meta; const t0 = performance.now();
        try { meta = E.render(ctx, W, H, window.GenesisRng.makeRng('v-' + i + '-' + ri + '|' + eng), { palette: pal.colours, paletteName: pal.name, verifyPacking: true }); }
        catch (e) { err++; if (ex.length < 5) ex.push(pal.name + ' ' + e.message); return; }
        ms += performance.now() - t0; n++;
        if (!meta.traitList || meta.traitList.length !== 4) bad4++;
        const tv = meta.traitList[eng === 'ribboncurrent' ? 2 : 0].value; trait[tv] = (trait[tv] || 0) + 1;
        if (meta.packingCheck) { packedN++; minGap = Math.min(minGap, meta.packingCheck.minGapPx); if (meta.packingCheck.minGapPx < -0.01) overl++; }
        const d = ctx.getImageData(0, 0, W, H).data; const seen = new Set();
        for (let k = 0; k < d.length; k += 4) { if (d[k+3] < 255) transp++; seen.add((d[k]<<16)|(d[k+1]<<8)|d[k+2]); }
        const uniq = [...new Set(pal.colours.map(x => x.toUpperCase()))];
        const m = uniq.filter(x => { const [r,g,b] = hex(x); return !seen.has((r<<16)|(g<<8)|b); });
        if (m.length) { miss++; if (ex.length < 8) ex.push(pal.name + ' ' + rw + ':' + rh + ' missing ' + m.join(',')); }
      }); });
      return { n, err, miss, transp, bad4, avgMs: +(ms / n).toFixed(1), trait, packedN, minGap, overlaps: overl, ex };
    }, eng);
    console.log(eng, JSON.stringify(res));
    if (res.err || res.miss || res.transp || res.bad4 || res.overlaps) fails++;
  }
  let bad = fails;
  const det = await p.evaluate(() => ['ribboncurrent', 'stratafield'].map(eng => { const E = window.GenesisEngines[eng]; const pal = window.GenesisAllPalettes()[9];
    const run = () => { const c = document.createElement('canvas'); c.width = 300; c.height = 500; E.render(c.getContext('2d'), 300, 500, window.GenesisRng.makeRng('det|' + eng), { palette: pal.colours, paletteName: pal.name }); return c.toDataURL(); };
    return eng + ':' + (run() === run()); }));
  console.log('deterministic', det.join(' '));
  const k4 = await p.evaluate(() => ['ribboncurrent', 'stratafield'].map(eng => { const E = window.GenesisEngines[eng]; const pals = window.GenesisAllPalettes(); const out = [];
    [[4096,4096],[4096,2304],[2304,4096]].forEach(([W,H], i) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t0 = performance.now();
      E.render(c.getContext('2d'), W, H, window.GenesisRng.makeRng('k4-' + i + '|' + eng), { palette: pals[i * 31].colours, paletteName: 'x' }); c.getContext('2d').getImageData(0,0,1,1); out.push(Math.round(performance.now() - t0)); });
    return eng + ' 4K ms ' + out.join('/'); }));
  console.log(k4.join(' | '));
  console.log('errors', errs.length, errs.slice(0, 10));
  const appErrs = errs.filter(e => !/favicon/.test(e));
  if (det.some(d => d.endsWith('false')) || appErrs.length) bad++;
  await b.close(); srv.close();
  console.log(bad || fails ? 'FAIL' : 'PASS'); process.exit(bad || fails ? 1 : 0);
});
