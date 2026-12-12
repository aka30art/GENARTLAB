#!/usr/bin/env node
// ALLUVION contact sheet: every family × 7 aspect ratios (true aspect tiles), diverse palettes.
// Usage: node tools/alluvion-sheet.js [--out sheet.png] [--dir renders/] [--size 360]
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const OUT = opt('out', 'alluvion-sheet.png'), DIR = opt('dir', null), SIZE = +opt('size', 360), SEED = opt('seed', 'sheet');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  const res = await page.evaluate((SIZE, SEED, wantTiles) => {
    const E = window.GenesisEngines.alluvion, ALL = window.GenesisAllPalettes();
    const R = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
    const fams = E.families, pad = 10, label = 18;
    const colW = SIZE + pad, rowH = SIZE + pad + label;
    const sheet = document.createElement('canvas'); sheet.width = pad + colW * R.length; sheet.height = pad + rowH * fams.length;
    const sx = sheet.getContext('2d'); sx.fillStyle = '#e8e6e1'; sx.fillRect(0, 0, sheet.width, sheet.height);
    const tiles = [];
    fams.forEach((f, fi) => R.forEach((r, ri) => {
      const L = SIZE, Wd = r[1] >= r[2] ? L : Math.round(L * r[1] / r[2]), Hd = r[1] >= r[2] ? Math.round(L * r[2] / r[1]) : L;
      const pal = ALL[(fi * 37 + ri * 11 + 5) % ALL.length];
      const c = document.createElement('canvas'); c.width = Wd * 2; c.height = Hd * 2;
      const ctx = c.getContext('2d');
      const meta = E.render(ctx, c.width, c.height, window.GenesisRng.makeRng(SEED + '-' + f.id + '-' + ri + '|alluvion'), { palette: pal.colours, paletteName: pal.name, forcePattern: f.id });
      const x = pad + ri * colW + (SIZE - Wd) / 2, y = pad + fi * rowH + label + (SIZE - Hd) / 2;
      sx.drawImage(c, x, y, Wd, Hd);
      sx.fillStyle = '#222'; sx.font = '11px sans-serif';
      sx.fillText(meta.traitList.map(t => t.value).join(' · ').slice(0, 64), pad + ri * colW, pad + fi * rowH + 12);
      if (wantTiles) tiles.push({ name: f.id + '-' + r[0].replace(':', 'x') + '.png', data: c.toDataURL('image/png') });
    }));
    return { sheet: sheet.toDataURL('image/png'), tiles };
  }, SIZE, SEED, !!DIR);
  fs.writeFileSync(OUT, Buffer.from(res.sheet.split(',')[1], 'base64'));
  if (DIR) { fs.mkdirSync(DIR, { recursive: true }); res.tiles.forEach(t => fs.writeFileSync(path.join(DIR, t.name), Buffer.from(t.data.split(',')[1], 'base64'))); }
  console.log('wrote', OUT, res.tiles.length, 'tiles');
  await browser.close(); srv.close();
})().catch(e => { console.error(e); process.exit(2); });
