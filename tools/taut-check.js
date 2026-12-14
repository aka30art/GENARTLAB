#!/usr/bin/env node
// TAUT verification + coverage contact sheet (14 Dec 2026, coverage levels added). Writes the sheet with --sheet.
// Usage (repo root): NODE_PATH=<dir with puppeteer-core> node tools/taut-check.js [--sheet out.png] [--size 320]
// Checks: (1) all engines generate through the shell with no page/console errors; (2) TAUT 12 families x 5 coverage
// levels x 7 ratios + 200 random renders: 0 unpainted pixels, 4 traits, determinism, every palette colour present in
// pixels; (3) forcePattern / forceCoverage metadata; (4) measured coverage per level (flat-ground pass: share of pixels
// that differ from the ground, i.e. tape, cases, hardware and their shadows) must rise clearly level by level;
// (5) 4K timing at Whisper and Saturated; then a contact sheet: 12 families x 5 levels at 1:1 plus a row of other ratios.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require('puppeteer'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SHEET = opt('sheet', null), LONG = +opt('size', 320);
const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
(async () => {
  let srv, browser;
  try {
  srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage(); const errs = [];
  page.on('pageerror', e => errs.push('pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console ' + m.text()); });
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  const fails = [];
  const info = await page.evaluate(() => ({ engines: Object.keys(window.GenesisEngines), pals: window.GenesisAllPalettes().length }));
  for (const id of info.engines) { await page.select('#engine', id); await page.click('#generate'); const p = await page.evaluate(() => document.getElementById('progress').textContent); if (/fail/i.test(p)) fails.push(id + ' generate: ' + p); }
  if (info.engines.length < 43) fails.push('expected at least 43 engines, found ' + info.engines.length); if (!info.engines.includes('taut')) fails.push('taut not registered');
  console.log('engines', info.engines.length, '· palettes', info.pals, '· page errors', errs.length); errs.forEach(e => fails.push(e));
  const res = await page.evaluate((LONG, R) => {
    const E = window.GenesisEngines['taut'], ALL = window.GenesisAllPalettes();
    const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
    const out = { fails: [], renders: 0, modes: {}, optics: {}, fam: {}, bodies: [], ms: [] };
    function render(seed, pal, W, H, f, lv, flat) {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d', { willReadFrequently: true });
      const t0 = performance.now();
      const meta = E.render(ctx, W, H, window.GenesisRng.makeRng(seed + '|taut'), Object.assign({ palette: pal.colours, paletteName: pal.name }, f ? { forcePattern: f } : {}, lv ? { forceCoverage: lv } : {}, flat ? { flatGround: true } : {}));
      return { c, ctx, meta, ms: performance.now() - t0 };
    }
    function check(label, seed, pal, W, H, f, lv) {
      const a = render(seed, pal, W, H, f, lv); out.renders++;
      const d = a.ctx.getImageData(0, 0, W, H).data; let tr = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 255) tr++;
      if (tr) out.fails.push(label + ' unpainted ' + tr);
      const m = a.meta; if (!m.traitList || m.traitList.length !== 4) out.fails.push(label + ' traits');
      if (f && m.traitList[0].value !== E.families.find(x => x.id === f).name) out.fails.push(label + ' family mismatch');
      if (lv && m.coverage !== lv) out.fails.push(label + ' coverage mismatch ' + m.coverage);
      out.fam[m.traitList[0].value] = (out.fam[m.traitList[0].value] || 0) + 1;
      out.optics[m.traitList[2].value] = (out.optics[m.traitList[2].value] || 0) + 1; const md = m.traitList[3].value.split(' · '); out.modes[md[0]] = (out.modes[md[0]] || 0) + 1; out.audit = (out.audit || 0) + (m.audit ? 1 : 0); if (m.audit) (out.auditList = out.auditList || []).push(label + ':' + m.audit + ':' + m.form);
      if (['Pegboard Wall','Cutting Mat','Drafting Grid','Flat Field'].indexOf(m.traitList[2].value) < 0) out.fails.push(label + ' composition trait');
      if (!/^(Whisper|Sparse|Balanced|Dense|Saturated) · \d+ Tapes? · \d+ Bolts? · \d+ Nuts?$/.test(m.traitList[3].value)) out.fails.push(label + ' coverage trait ' + m.traitList[3].value);
      const pc = pal.colours.map(h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); });
      const best = pc.map(() => 1e9);
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < pc.length; k++) { const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2]; const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q; }
      if (Math.max(...best.map(Math.sqrt)) > 10) out.fails.push(label + ' colour absent ' + best.map(v => Math.round(Math.sqrt(v))).join('/'));
      const b = render(seed, pal, W, H, f, lv), d2 = b.ctx.getImageData(0, 0, W, H).data; let diff = 0;
      for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
      if (diff) out.fails.push(label + ' nondeterministic ' + diff);
      a.c.width = 0; b.c.width = 0; out.ms.push(a.ms);
    }
    const fams = E.families.map(f => f.id); out.nFamilies = fams.length;
    const LV = E.coverages.map(c => c.id); if (LV.length !== 5) out.fails.push('expected 5 coverage levels');
    fams.forEach((f, fi) => R.forEach((r, ri) => LV.forEach((lv, li) => { const [W, H] = dims(r[1], r[2], LONG); check(f + ' ' + lv + ' ' + r[0], 's' + fi + ri + li, ALL[(3 + fi * 13 + ri * 29 + li * 71) % ALL.length], W, H, f, lv); })));
    // measured coverage: flat-ground pass, share of pixels differing from the ground colour
    out.cov = {}; const hx = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
    fams.forEach((f, fi) => { out.cov[f] = LV.map((lv, li) => { let t = 0; for (let s = 0; s < 6; s++) { const r = R[s % 3], [W, H] = dims(r[1], r[2], 360), a = render('cov' + s + '-' + f, ALL[(s * 53 + fi * 17 + 7) % ALL.length], W, H, f, lv, true), g = hx(a.meta.ground), d = a.ctx.getImageData(0, 0, W, H).data; let n = 0; for (let i = 0; i < d.length; i += 4) { const x = d[i] - g[0], y = d[i + 1] - g[1], z = d[i + 2] - g[2]; if (x * x + y * y + z * z > 64) n++; } t += n / (W * H); a.c.width = 0; } return Math.round(t / 6 * 1000) / 10; }); });
    out.covMean = LV.map((lv, li) => Math.round(fams.reduce((a, f) => a + out.cov[f][li], 0) / fams.length * 10) / 10);
    for (let li = 1; li < 5; li++) if (out.covMean[li] - out.covMean[li - 1] < 3) out.fails.push('coverage levels not distinct ' + out.covMean.join('/'));
    fams.forEach(f => { const c = out.cov[f]; if (!(c[0] < c[2] && c[2] < c[4] && c[0] < c[1] && c[3] < c[4])) out.fails.push(f + ' coverage not rising ' + c.join('/')); });
    for (let i = 0; i < 200; i++) { const r = R[i % 7], [W, H] = dims(r[1], r[2], LONG); check('rand' + i + ' ' + r[0], 'rand-' + i, ALL[(i * 37 + 11) % ALL.length], W, H, null); }
    out.timing = {};
    fams.forEach(f => { out.timing[f] = [[1, 1, 'saturated'], [16, 9, 'saturated'], [9, 16, 'saturated'], [1, 1, 'whisper']].map(r => { const [W, H] = dims(r[0], r[1], 4096); const a = render('4k-' + f, ALL[17], W, H, f, r[2]); const ms = Math.round(a.ms); a.c.width = 0; return ms; }); });
    return out;
  }, LONG, R);
  res.fails.forEach(f => fails.push(f));
    console.log('families', res.nFamilies, '· renders', res.renders, '· compositions', JSON.stringify(res.optics), '· layout kinds', Object.keys(res.modes).length, '· mean ms@' + LONG, Math.round(res.ms.reduce((a, b) => a + b, 0) / res.ms.length));
  console.log('renders with residual audit issues', res.audit || 0, JSON.stringify((res.auditList || []).slice(0, 30))); console.log('families seen', JSON.stringify(res.fam)); console.log('4K ms (Saturated 1:1,16:9,9:16; Whisper 1:1)', JSON.stringify(res.timing));
  console.log('coverage % by level (Whisper..Saturated), mean of all families', JSON.stringify(res.covMean)); Object.entries(res.cov).forEach(([f, c]) => console.log('  ' + f.padEnd(16) + c.join(' / ')));
  const worst = Math.max(...Object.values(res.timing).flat()); if (worst > 1000) fails.push('4K slow ' + worst);
  if (SHEET) {
    const r2 = await page.evaluate(() => {
      const E = window.GenesisEngines['taut'], ALL = window.GenesisAllPalettes(), SIZE = 260, pad = 10, label = 16, L = E.coverages, fams = E.families;
      const R = [['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]], RS = 205;
      const colW = SIZE + pad, rowH = SIZE + pad + label;
      const sheet = document.createElement('canvas'); sheet.width = pad + colW * 5; sheet.height = pad + rowH * fams.length + RS + pad + label;
      const sx = sheet.getContext('2d'); sx.fillStyle = '#e8e6e1'; sx.fillRect(0, 0, sheet.width, sheet.height);
      function tile(f, lv, rw, rh, box, seed, pi, x, y) {
        const Wd = rw >= rh ? box : Math.round(box * rw / rh), Hd = rw >= rh ? Math.round(box * rh / rw) : box, pal = ALL[pi % ALL.length], c = document.createElement('canvas'); c.width = Wd * 2; c.height = Hd * 2;
        const meta = E.render(c.getContext('2d'), c.width, c.height, window.GenesisRng.makeRng(seed + '|taut'), { palette: pal.colours, paletteName: pal.name, forcePattern: f, forceCoverage: lv });
        sx.drawImage(c, x + (box - Wd) / 2, y + (box - Hd) / 2, Wd, Hd); c.width = 0; return meta;
      }
      fams.forEach((f, fi) => L.forEach((l, li) => {
        const meta = tile(f.id, l.id, 1, 1, SIZE, 'cs-' + f.id, fi * 41 + li * 7 + 9, pad + li * colW, pad + fi * rowH + label);
        sx.fillStyle = '#222'; sx.font = '10px sans-serif'; sx.fillText((li ? '' : f.name + ' | ') + meta.traitList[3].value, pad + li * colW, pad + fi * rowH + 11);
      }));
      const y0 = pad + fams.length * rowH, gap = (sheet.width - pad * 2 - RS * 6) / 5;
      R.forEach((r, ri) => { const fi = (ri * 5 + 2) % fams.length, l = L[ri % 5], x = pad + ri * (RS + gap);
        const meta = tile(fams[fi].id, l.id, r[1], r[2], RS, 'ratio-' + ri, ri * 31 + 5, x, y0 + label);
        sx.fillStyle = '#222'; sx.font = '10px sans-serif'; sx.fillText(r[0] + ' · ' + fams[fi].name + ' · ' + l.name, x, y0 + 11); });
      return sheet.toDataURL('image/png');
    });
    fs.writeFileSync(SHEET, Buffer.from(r2.split(',')[1], 'base64')); console.log('sheet', SHEET);
  }
  console.log(fails.length ? 'FAIL ' + fails.length + '\n' + fails.slice(0, 25).join('\n') : 'PASS');
  process.exitCode = fails.length ? 1 : 0;
  } finally { if (browser) await browser.close(); if (srv) srv.close(); }
})().catch(e => { console.error(e); process.exit(2); });
