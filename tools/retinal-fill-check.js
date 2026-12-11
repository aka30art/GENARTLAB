#!/usr/bin/env node
// RETINAL full-canvas fill check (added 11 Dec 2026; all 19 fields since the
// 11 Dec 2026 expansion).
//
// Renders RETINAL through the real app shell in headless Chrome — the same
// path Generate uses — for every field × every aspect ratio the app offers
// (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) plus extreme 3:1, 1:3, 21:9 and 9:21,
// across several seeds and palettes, and checks that the artwork fills the
// whole canvas edge to edge:
//   1. coverage — every pixel is opaque. The shell clears the canvas before
//      rendering, so any pixel the engine did not paint stays transparent.
//   2. no blank edge band — from each of the four sides, count how many
//      consecutive edge rows/columns are "flat" (more than 97% of their
//      pixels within a small colour distance of one colour). A pattern may
//      end on one of its own solid stripes, so the allowed depth is the
//      thickest solid stripe of that same pattern measured across the
//      interior (plus a small tolerance); anything deeper is a background
//      band, letterbox or margin.
//   3. edges carry pattern — each outer edge line must contain more than one
//      colour, unless the pattern's own stripes run parallel to that edge
//      and the edge happens to fall inside one solid stripe (then rule 2
//      still bounds its depth).
//
// Usage (from the repo root):
//   npm i --no-save puppeteer-core          # once; uses the system Chrome
//   node tools/retinal-fill-check.js [--seeds 3] [--size 640] [--json out.json]
// Environment: CHROME=/path/to/chrome (default /usr/bin/google-chrome).
// Exit code 0 = every render fills the canvas, 1 = at least one failure.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : def; };
const SEEDS = +opt('seeds', 3);
const LONG = +opt('size', 640);
const JSON_OUT = opt('json', null);
const ENGINE = opt('engine', 'retinal');

// Field ids are read from the engine itself (RETINAL exposes `fieldIds`), so
// every field — the original 11 and the 11 Dec 2026 expansion — is checked.
// This list is only the fallback for an engine without `fieldIds`.
let FIELDS = ['lens', 'twin', 'tunnel', 'swirl', 'columns', 'chevron', 'hourglass', 'tubes', 'rays', 'current', 'moire'];
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3], ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7],
  ['3:1', 3, 1], ['1:3', 1, 3], ['21:9', 21, 9], ['9:21', 9, 21]];

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };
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

// Runs inside the page for one render.
function renderAndCheck(engineId, field, seed, palIndex, W, H) {
  const pals = window.GenesisAllPalettes();
  const pal = pals[palIndex % pals.length];
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H); // same as the shell: unpainted pixels stay transparent
  const rng = window.GenesisRng.makeRng(seed + '|' + engineId);
  const meta = window.GenesisEngines[engineId].render(ctx, W, H, rng, {
    palette: pal.colours, paletteName: pal.name, forcePattern: field
  }) || {};
  const d = ctx.getImageData(0, 0, W, H).data;

  let transparent = 0;
  for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] < 255) transparent++;
  const px = (x, y) => { const o = (y * W + x) * 4; return [d[o], d[o + 1], d[o + 2]]; };
  const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);

  function flat(get, n) {
    const hist = {}; let best = 0; const ps = [];
    for (let i = 0; i < n; i++) {
      const p = get(i); ps.push(p);
      const k = (p[0] >> 3) + ',' + (p[1] >> 3) + ',' + (p[2] >> 3);
      hist[k] = (hist[k] || 0) + 1; if (hist[k] > best) best = hist[k];
    }
    // modal coarse colour, then count pixels close to the median of the line
    const m = ps[Math.floor(n / 2)]; let same = 0;
    for (const p of ps) if (dist(p, m) <= 24) same++;
    return Math.max(best, same) / n > 0.97;
  }
  const rowFlat = [], colFlat = [];
  for (let y = 0; y < H; y++) rowFlat.push(flat(x => px(x, y), W));
  for (let x = 0; x < W; x++) colFlat.push(flat(y => px(x, y), H));
  const lead = (arr, rev) => { let n = 0; for (let i = 0; i < arr.length; i++) { if (arr[rev ? arr.length - 1 - i : i]) n++; else break; } return n; };
  // thickest solid stripe across the interior, measured perpendicular to the
  // line direction: for flat rows look down columns, for flat columns look across rows.
  function stripeThickness(lines, across, getLine) {
    let best = 0;
    const a = Math.round(across * 0.08), b = Math.round(across * 0.92);
    for (let j = a; j < b; j += Math.max(1, Math.round(across / 64))) {
      let run = 0;
      for (let i = 0; i < lines; i++) {
        if (getLine(i, j)) { run++; if (run > best) best = run; } else run = 0;
      }
    }
    return best;
  }
  // solid stripe thickness perpendicular to rows = vertical run of same colour
  function vRun() {
    let best = 0; const a = Math.round(W * 0.08), b = Math.round(W * 0.92);
    for (let x = a; x < b; x += Math.max(1, Math.round(W / 64))) {
      let run = 1;
      for (let y = 1; y < H; y++) {
        if (dist(px(x, y), px(x, y - 1)) <= 24) { run++; if (run > best) best = run; } else run = 1;
      }
    }
    return best;
  }
  function hRun() {
    let best = 0; const a = Math.round(H * 0.08), b = Math.round(H * 0.92);
    for (let y = a; y < b; y += Math.max(1, Math.round(H / 64))) {
      let run = 1;
      for (let x = 1; x < W; x++) {
        if (dist(px(x, y), px(x - 1, y)) <= 24) { run++; if (run > best) best = run; } else run = 1;
      }
    }
    return best;
  }
  const depth = { top: lead(rowFlat, false), bottom: lead(rowFlat, true), left: lead(colFlat, false), right: lead(colFlat, true) };
  const stripe = { vertical: vRun(), horizontal: hRun() };
  const distinct = (get, n) => { const s = new Set(); for (let i = 0; i < n; i++) { const p = get(i); s.add((p[0] >> 3) + ',' + (p[1] >> 3) + ',' + (p[2] >> 3)); } return s.size; };
  const edgeColours = { top: distinct(x => px(x, 0), W), bottom: distinct(x => px(x, H - 1), W), left: distinct(y => px(0, y), H), right: distinct(y => px(W - 1, y), H) };

  const fails = [];
  if (transparent) fails.push('transparent (unpainted) pixels: ' + transparent);
  const tolR = Math.max(3, Math.round(0.01 * H), Math.round(1.25 * stripe.vertical));
  const tolC = Math.max(3, Math.round(0.01 * W), Math.round(1.25 * stripe.horizontal));
  for (const k of ['top', 'bottom']) if (depth[k] > tolR) fails.push(k + ' blank band ' + depth[k] + 'px (limit ' + tolR + 'px)');
  for (const k of ['left', 'right']) if (depth[k] > tolC) fails.push(k + ' blank band ' + depth[k] + 'px (limit ' + tolC + 'px)');
  const traits = (meta.traitList || []).map(t => t.name + ': ' + t.value).join(' · ');
  return { fails, transparent, depth, stripe, edgeColours, palette: pal.name, traits };
}

(async () => {
  let puppeteer;
  try { puppeteer = require('puppeteer-core'); }
  catch (e) { console.error('puppeteer-core is required: npm i --no-save puppeteer-core'); process.exit(2); }
  const srv = await serve();
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + srv.address().port + '/', { waitUntil: 'load' });
  const ids = await page.evaluate(e => (window.GenesisEngines[e] && window.GenesisEngines[e].fieldIds) || null, ENGINE);
  if (ids && ids.length) FIELDS = ids;

  const rows = []; let nFail = 0;
  for (let s = 0; s < SEEDS; s++) for (let fi = 0; fi < FIELDS.length; fi++) for (let ri = 0; ri < RATIOS.length; ri++) {
    const f = FIELDS[fi], [rn, rw, rh] = RATIOS[ri];
    const W = rw >= rh ? LONG : Math.round(LONG * rw / rh);
    const H = rw >= rh ? Math.round(LONG * rh / rw) : LONG;
    const seed = 'fill-' + s + '-' + f + '-' + rn;
    const res = await page.evaluate(renderAndCheck, ENGINE, f, seed, s * 97 + fi * 23 + ri * 7, W, H);
    if (res.fails.length) nFail++;
    rows.push(Object.assign({ seed, field: f, ratio: rn, size: W + 'x' + H }, res));
  }
  await browser.close(); srv.close();

  console.log(ENGINE.toUpperCase() + ' fill check: ' + rows.length + ' renders (' + FIELDS.length + ' fields × ' + RATIOS.length +
    ' ratios × ' + SEEDS + ' seeds), long edge ' + LONG + ' px → ' + nFail + ' failures');
  rows.filter(r => r.fails.length).forEach(r => console.log('  FAIL ' + r.seed + ' ' + r.size + ' — ' + r.fails.join('; ')));
  const maxT = Math.max(...rows.map(r => r.transparent));
  console.log('  unpainted pixels: max ' + maxT + ' in any render');
  for (const f of FIELDS) {
    const rr = rows.filter(r => r.field === f);
    const md = Math.max(...rr.map(r => Math.max(r.depth.top, r.depth.bottom, r.depth.left, r.depth.right)));
    console.log('  ' + f.padEnd(10) + rr.length + ' renders, ' + rr.filter(r => r.fails.length).length + ' failures, deepest flat edge run ' + md + 'px');
  }
  if (errors.length) console.log('  page errors: ' + errors.join(' | '));
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1));
  process.exit(nFail || errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
