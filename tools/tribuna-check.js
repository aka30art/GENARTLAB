#!/usr/bin/env node
// TRIBUNA verification + true-aspect contact sheet (13 Dec 2026). Writes the sheet with --sheet.
// Usage (repo root): NODE_PATH=<dir with puppeteer-core> node tools/tribuna-check.js [--sheet out.png] [--size 320]
// Checks: (1) all engines generate through the shell with no page/console errors; (2) APEX families x 7 ratios x
// 3 palettes + 200 random renders: 0 unpainted pixels, 4 traits, determinism, every palette colour present in pixels;
// (3) forcePattern / one-per-family metadata; (4) 4K timing; then a true-aspect contact sheet.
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
  if (info.engines.length < 42) fails.push('expected at least 42 engines, found ' + info.engines.length); if (!info.engines.includes('tribuna')) fails.push('tribuna not registered');
  console.log('engines', info.engines.length, '· palettes', info.pals, '· page errors', errs.length); errs.forEach(e => fails.push(e));
  const res = await page.evaluate((LONG, R) => {
    const E = window.GenesisEngines['tribuna'], ALL = window.GenesisAllPalettes();
    const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
    const out = { fails: [], renders: 0, modes: {}, optics: {}, fam: {}, bodies: [], ms: [] };
    function render(seed, pal, W, H, f) {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d', { willReadFrequently: true });
      const t0 = performance.now();
      const meta = E.render(ctx, W, H, window.GenesisRng.makeRng(seed + '|tribuna'), Object.assign({ palette: pal.colours, paletteName: pal.name }, f ? { forcePattern: f } : {}));
      return { c, ctx, meta, ms: performance.now() - t0 };
    }
    function check(label, seed, pal, W, H, f) {
      const a = render(seed, pal, W, H, f); out.renders++;
      const d = a.ctx.getImageData(0, 0, W, H).data; let tr = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 255) tr++;
      if (tr) out.fails.push(label + ' unpainted ' + tr);
      const m = a.meta; if (!m.traitList || m.traitList.length !== 4) out.fails.push(label + ' traits');
      if (f && m.traitList[0].value !== E.families.find(x => x.id === f).name) out.fails.push(label + ' family mismatch');
      out.fam[m.traitList[0].value] = (out.fam[m.traitList[0].value] || 0) + 1;
      out.optics[m.traitList[2].value] = (out.optics[m.traitList[2].value] || 0) + 1; const md = m.traitList[3].value.split(' · '); out.modes[md[0]] = (out.modes[md[0]] || 0) + 1; out.audit = (out.audit || 0) + (m.audit ? 1 : 0); if (m.audit) (out.auditList = out.auditList || []).push(label + ':' + m.audit + ':' + m.form);
      if (['Full Plate','Blueprint Overlay','Bauhaus Field','Concrete Ground'].indexOf(m.traitList[2].value) < 0) out.fails.push(label + ' view trait');
      const pc = pal.colours.map(h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); });
      const best = pc.map(() => 1e9);
      for (let i = 0; i < d.length; i += 4) for (let k = 0; k < pc.length; k++) { const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2]; const q = dr * dr + dg * dg + db * db; if (q < best[k]) best[k] = q; }
      if (Math.max(...best.map(Math.sqrt)) > 10) out.fails.push(label + ' colour absent ' + best.map(v => Math.round(Math.sqrt(v))).join('/'));
      const lay = m.layout;
      if (!lay || lay.count !== 1) out.fails.push(label + ' stadium count ' + (lay && lay.count));
      else {
        if (Math.abs(lay.cx - W / 2) > 0.01 * W || Math.abs(lay.cy - H / 2) > 0.01 * H) out.fails.push(label + ' not centred');
        if (lay.x0 < 0 || lay.y0 < 0 || lay.x1 > W || lay.y1 > H || lay.y1 > lay.bandTop + 0.5) out.fails.push(label + ' clipped');
        out.centred = (out.centred || 0) + 1;
      }
      const b = render(seed, pal, W, H, f), d2 = b.ctx.getImageData(0, 0, W, H).data; let diff = 0;
      for (let i = 0; i < d.length; i++) if (d[i] !== d2[i]) diff++;
      if (diff) out.fails.push(label + ' nondeterministic ' + diff);
      a.c.width = 0; b.c.width = 0; out.ms.push(a.ms);
    }
    const fams = E.families.map(f => f.id); out.nFamilies = fams.length;
    fams.forEach((f, fi) => R.forEach((r, ri) => [3, 71, 160].forEach((pi, k) => { const [W, H] = dims(r[1], r[2], LONG); check(f + ' ' + r[0] + ' p' + pi, 's' + fi + ri + k, ALL[(pi + fi * 13 + ri * 29) % ALL.length], W, H, f); })));
    for (let i = 0; i < 200; i++) { const r = R[i % 7], [W, H] = dims(r[1], r[2], LONG); check('rand' + i + ' ' + r[0], 'rand-' + i, ALL[(i * 37 + 11) % ALL.length], W, H, null); }
    out.timing = {};
    fams.forEach(f => { out.timing[f] = [[1, 1], [16, 9], [9, 16]].map(r => { const [W, H] = dims(r[0], r[1], 4096); const a = render('4k-' + f, ALL[17], W, H, f); const ms = Math.round(a.ms); a.c.width = 0; return ms; }); });
    return out;
  }, LONG, R);
  res.fails.forEach(f => fails.push(f));
    console.log('families', res.nFamilies, '· renders', res.renders, '· grounds', JSON.stringify(res.optics), '· layout kinds', Object.keys(res.modes).length, '· mean ms@' + LONG, Math.round(res.ms.reduce((a, b) => a + b, 0) / res.ms.length));
  console.log('single centred unclipped stadium renders', res.centred || 0, 'of', res.renders);
  console.log('renders with residual audit issues', res.audit || 0, JSON.stringify((res.auditList || []).slice(0, 30))); console.log('families seen', JSON.stringify(res.fam)); console.log('4K ms (1:1,16:9,9:16)', JSON.stringify(res.timing));
  const worst = Math.max(...Object.values(res.timing).flat()); if (worst > 1000) fails.push('4K slow ' + worst);
  if (SHEET) {
    const r2 = await page.evaluate(() => {
      const E = window.GenesisEngines['tribuna'], ALL = window.GenesisAllPalettes(), SIZE = 260, pad = 10, label = 16;
      const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
      const colW = SIZE + pad, rowH = SIZE + pad + label, fams = E.families;
      const sheet = document.createElement('canvas'); sheet.width = pad + colW * 7; sheet.height = pad + rowH * fams.length;
      const sx = sheet.getContext('2d'); sx.fillStyle = '#e8e6e1'; sx.fillRect(0, 0, sheet.width, sheet.height);
      fams.forEach((f, fi) => R.forEach((r, ri) => {
        const Wd = r[1] >= r[2] ? SIZE : Math.round(SIZE * r[1] / r[2]), Hd = r[1] >= r[2] ? Math.round(SIZE * r[2] / r[1]) : SIZE;
        const pal = ALL[(fi * 41 + ri * 23 + 9) % ALL.length], c = document.createElement('canvas'); c.width = Wd * 2; c.height = Hd * 2;
        const meta = E.render(c.getContext('2d'), c.width, c.height, window.GenesisRng.makeRng('sheet-' + f.id + '-' + ri + '|tribuna'), { palette: pal.colours, paletteName: pal.name, forcePattern: f.id });
        sx.drawImage(c, pad + ri * colW + (SIZE - Wd) / 2, pad + fi * rowH + label + (SIZE - Hd) / 2, Wd, Hd);
        sx.fillStyle = '#222'; sx.font = '10px sans-serif'; sx.fillText((ri ? '' : f.id + ' ' + meta.traitList[0].value + ' · ') + meta.form + (meta.audit ? ' !' + meta.audit : ''), pad + ri * colW, pad + fi * rowH + 11);
      }));
      return sheet.toDataURL('image/png');
    });
    fs.writeFileSync(SHEET, Buffer.from(r2.split(',')[1], 'base64')); console.log('sheet', SHEET);
  }
  console.log(fails.length ? 'FAIL ' + fails.length + '\n' + fails.slice(0, 25).join('\n') : 'PASS');
  process.exitCode = fails.length ? 1 : 0;
  } finally { if (browser) await browser.close(); if (srv) srv.close(); }
})().catch(e => { console.error(e); process.exit(2); });
