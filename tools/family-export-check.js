#!/usr/bin/env node
// "One per family — each in a different palette" export verification (11 Dec 2026).
//
// Runs the real GENARTLAB page in headless Chrome and checks:
//   1. every one of the loaded engines exposes a non-empty, unique `families` list;
//   2. every family of every engine renders when forced (options.forcePattern):
//      no exceptions, 4 traits, every pixel painted (alpha 255), deterministic;
//   3. unforced (random) generation is byte-identical to a reference checkout
//      (--ref <dir>, e.g. `git archive origin/main`), so nothing regressed;
//   4. the real Batch ZIP in "One per family" mode for several engines: exactly one PNG per
//      family, every family once, no duplicate palettes (by name and colour list), valid
//      traits.json / traits.csv, a small palette set topped up from other sets;
//   5. "Random batch" and "One per palette — full set" still export correctly.
//
// Usage: npm i --no-save puppeteer-core; node tools/family-export-check.js [--ref DIR] [--size 256]
// Environment: CHROME=/path/to/chrome (default /usr/bin/google-chrome), PUPPETEER=<module path>.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { execFileSync } = require('child_process');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const REF = opt('ref', null);
const SIZE = +opt('size', 256);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const fails = [];
const fail = m => { fails.push(m); console.log('FAIL', m); };
const ok = m => console.log('ok  ', m);

function serve(root) {
  return new Promise(resolve => {
    const srv = http.createServer((q, r) => {
      const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      fs.readFile(f, (e, d) => {
        if (e) { r.writeHead(404); return r.end(); }
        r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
        r.end(d);
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
async function open(browser, url, errors) {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('#engine option');
  return page;
}

// in-page: same render path as the shell
function inPageSuite() {
  const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
  const dims = (a, L) => { const [x, y] = { '1:1': [1, 1], '9:16': [9, 16], '16:9': [16, 9] }[a]; return x >= y ? [L, Math.round(L * y / x)] : [Math.round(L * x / y), L]; };
  function draw(id, seed, pal, a, L, force) {
    const [W, H] = dims(a, L), c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.clearRect(0, 0, W, H);
    const rng = window.GenesisRng.makeRng(seed + '|' + id);
    const o = { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName };
    if (force !== undefined) o.forcePattern = force;
    const meta = E[id].render(ctx, W, H, rng, o) || {};
    const d = ctx.getImageData(0, 0, W, H).data; let un = 0, h = 2166136261;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) un++; h ^= d[i]; h = Math.imul(h, 16777619); h ^= d[i + 1]; h = Math.imul(h, 16777619); h ^= d[i + 2]; h = Math.imul(h, 16777619); }
    c.width = 0; return { meta, un, h: h >>> 0 };
  }
  return { E, ALL, draw };
}

(async () => {
  const srv = await serve(ROOT);
  const refSrv = REF ? await serve(path.resolve(REF)) : null;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const errors = [];
  const page = await open(browser, `http://127.0.0.1:${srv.address().port}/`, errors);

  // ---- 1 + 2: families exposed and forceable ----
  const famReport = await page.evaluate((SIZE, suiteSrc) => {
    const S = (new Function('return (' + suiteSrc + ')()'))();
    const out = [];
    const pals = [S.ALL[0], S.ALL[Math.floor(S.ALL.length / 2)], S.ALL[S.ALL.length - 1]];
    for (const id of Object.keys(S.E)) {
      const fams = S.E[id].families;
      const rec = { id, n: fams ? fams.length : 0, names: fams ? fams.map(f => f.name) : [], issues: [], reflected: 0, distinctHashes: 0 };
      if (!fams || !fams.length) { out.push(rec); continue; }
      if (new Set(fams.map(f => f.id)).size !== fams.length) rec.issues.push('duplicate family ids');
      if (new Set(fams.map(f => f.name)).size !== fams.length) rec.issues.push('duplicate family names');
      const hs = new Set();
      fams.forEach((f, k) => {
        ['1:1', '9:16', '16:9'].forEach((a, ai) => {
          const pal = pals[(k + ai) % pals.length];
          let r, r2;
          try { r = S.draw(id, 'fam-seed-' + k, pal, a, SIZE, f.id); r2 = S.draw(id, 'fam-seed-' + k, pal, a, SIZE, f.id); }
          catch (e) { rec.issues.push(f.id + ' ' + a + ' exception ' + e.message); return; }
          if (r.un) rec.issues.push(f.id + ' ' + a + ' unpainted ' + r.un);
          if (r.h !== r2.h) rec.issues.push(f.id + ' ' + a + ' nondeterministic');
          if (!r.meta.traitList || r.meta.traitList.length !== 4) rec.issues.push(f.id + ' ' + a + ' traits != 4');
          if (a === '1:1') {
            const txt = JSON.stringify(r.meta.traitList) + (r.meta.pattern || '');
            if (txt.indexOf(f.name) >= 0 || (r.meta.pattern || '') === f.id) rec.reflected++;
            hs.add(S.draw(id, 'same-seed', pals[0], a, SIZE, f.id).h);
          }
        });
      });
      rec.distinctHashes = hs.size;
      out.push(rec);
    }
    return out;
  }, SIZE, inPageSuite.toString());
  let total = 0;
  famReport.forEach(r => {
    total += r.n;
    if (!r.n) fail(`${r.id}: no families exposed`);
    r.issues.forEach(i => fail(`${r.id}: ${i}`));
    console.log(`     ${r.id.padEnd(16)} ${String(r.n).padStart(2)} families · forced traits reflect family ${r.reflected}/${r.n} · distinct same-seed renders ${r.distinctHashes}/${r.n}`);
    if (r.n > 1 && r.distinctHashes < r.n) fail(`${r.id}: families are not visually distinct (${r.distinctHashes}/${r.n} distinct same-seed renders)`);
  });
  if (famReport.length !== 56) fail('expected 56 engines, found ' + famReport.length);
  if (total !== 721) fail('expected 721 families in total, found ' + total);
  // 12-family minimum (13 Dec 2026): every loaded engine must expose at least 12 families
  famReport.forEach(r => { if (r.n < 12) fail(`${r.id}: only ${r.n} families (minimum 12)`); });
  ok('12-family minimum: ' + famReport.filter(r => r.n >= 12).length + '/' + famReport.length + ' engines have >= 12 families');
  ok(`${famReport.length} engines, ${total} families checked (forced, 3 aspect ratios each, painted + deterministic)`);

  // ---- 3: unforced regression vs reference ----
  if (REF) {
    const refPage = await open(browser, `http://127.0.0.1:${refSrv.address().port}/`, errors);
    const probe = (suiteSrc) => {
      const S = (new Function('return (' + suiteSrc + ')()'))();
      const r = {};
      for (const id of Object.keys(S.E)) for (let k = 0; k < 4; k++)
        r[id + '#' + k] = S.draw(id, 'reg-' + k, S.ALL[(k * 37) % S.ALL.length], k % 2 ? '16:9' : '1:1', 200).h;
      // forced renders of every family (catches changes to existing families of expanded engines)
      for (const id of Object.keys(S.E)) (S.E[id].families || []).forEach((f, k) => {
        r[id + '@' + f.id] = S.draw(id, 'regf-' + k, S.ALL[(k * 53) % S.ALL.length], '1:1', 160, f.id).h;
      });
      return r;
    };
    const a = await page.evaluate(probe, inPageSuite.toString()), b = await refPage.evaluate(probe, inPageSuite.toString());
    // engines added since the reference (absent there) are new, not regressions
    // engines whose family list grew since the reference (12-family minimum, 13 Dec 2026): their
    // unforced pick draws from more families so random output legitimately moves, but every
    // reference family must still render byte-identically when forced
    const EXPANDED = ['apeiron', 'alluvion', 'velum', 'kapsula', 'totema', 'ronda', 'serpenta', 'spandra', 'monolita', 'perspekt', 'tromina', 'horiza', 'trakta', 'circuita', 'weft', 'catena', 'airfield', 'grids', 'resonance', 'flyover', 'orbital', 'monolith', 'spectra', 'tensionwork', 'columncity', 'crossroads', 'lunar-grid', 'ribboncurrent', 'solarfan', 'stratafield', 'subdivision', 'virelith', 'selfscript', 'grid-signal', 'vortex-lines'];
    const diff = Object.keys(b).filter(k => a[k] !== b[k] && !(k.indexOf('#') > 0 && EXPANDED.includes(k.split('#')[0])));
    const forcedN = Object.keys(b).filter(k => k.indexOf('@') > 0).length;
    if (!diff.length) ok('forced renders of all ' + forcedN + ' reference families byte-identical (incl. existing families of expanded engines: ' + EXPANDED.join(', ') + ')');
    if (diff.length || Object.keys(b).some(k => !(k in a))) fail('unforced output differs from reference: ' + diff.join(', '));
    else ok(`unforced random generation byte-identical to reference for ${Object.keys(b).filter(k => k.indexOf('#') > 0 && !EXPANDED.includes(k.split('#')[0])).length} renders of unchanged engines; expanded engines (${EXPANDED.join(', ')}) verified via forced renders of every reference family`);
    await refPage.close();
  }

  // ---- 4/5: real ZIP exports ----
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'genartlab-dl-'));
  const bs = await browser.target().createCDPSession();
  await bs.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl, eventsEnabled: true });
  async function exportZip(label, { engine, set, aspect = '16:9', mode, size }) {
    await page.select('#engine', engine); await page.select('#paletteSet', set);
    await page.select('#aspectRatio', aspect); await page.select('#batchMode', mode);
    if (size) await page.$eval('#batchSize', (el, v) => { el.value = v; el.dispatchEvent(new Event('change')); }, String(size));
    const before = new Set(fs.readdirSync(dl));
    const btn = await page.$eval('#downloadBatch', el => el.textContent);
    await page.click('#downloadBatch');
    await page.waitForFunction(() => /done|stopped|failed/i.test(document.getElementById('progress').textContent), { timeout: 600000, polling: 500 });
    const msg = await page.$eval('#progress', el => el.textContent);
    let file = null;
    for (let i = 0; i < 100 && !file; i++) {
      file = fs.readdirSync(dl).find(f => !before.has(f) && f.endsWith('.zip'));
      if (!file) await new Promise(r => setTimeout(r, 200));
    }
    if (!file) { fail(`${label}: no ZIP downloaded (${msg})`); return null; }
    const zp = path.join(dl, file), dir = zp + '.x'; fs.mkdirSync(dir);
    execFileSync('unzip', ['-q', zp, '-d', dir]);
    const names = fs.readdirSync(dir), pngs = names.filter(f => f.endsWith('.png'));
    const traits = JSON.parse(fs.readFileSync(path.join(dir, 'traits.json'), 'utf8'));
    const csv = fs.readFileSync(path.join(dir, 'traits.csv'), 'utf8').trim().split('\n');
    return { label, btn, msg, file, pngs, traits, csv, dir };
  }
  const famTests = [
    { engine: 'columncity', set: '__all__' }, { engine: 'crossroads', set: '__all__' }, { engine: 'lunar-grid', set: '__all__' }, { engine: 'ribboncurrent', set: '__all__' }, { engine: 'solarfan', set: '__all__' }, { engine: 'stratafield', set: '__all__' }, { engine: 'subdivision', set: '__all__' },
    { engine: 'orbital', set: '__all__' }, { engine: 'monolith', set: '__all__' }, { engine: 'tensionwork', set: '__all__' },
    { engine: 'airfield', set: '__all__' }, { engine: 'grids', set: '__all__' }, { engine: 'resonance', set: '__all__' }, { engine: 'horiza', set: '__all__' }, { engine: 'tromina', set: '__all__' }, { engine: 'perspekt', set: '__all__' }, { engine: 'monolita', set: '__all__' }, { engine: 'spandra', set: '__all__' }, { engine: 'serpenta', set: '__all__' }, { engine: 'ronda', set: '__all__' }, { engine: 'totema', set: '__all__' }, { engine: 'catena', set: '__all__' }, { engine: 'weft', set: '__all__' }, { engine: 'circuita', set: '__all__' }, { engine: 'trakta', set: '__all__' }, { engine: 'velum', set: '__all__' }, { engine: 'kapsula', set: '__all__' }, { engine: 'apeiron', set: '__all__' }, { engine: 'alluvion', set: '__all__' }, { engine: 'lamella', set: '__all__' }, { engine: 'flyover', set: '__all__' }, { engine: 'spectra', set: '__all__' },
    { engine: 'virelith', set: '__all__' }, { engine: 'selfscript', set: '__all__' }, { engine: 'grid-signal', set: '__all__' }, { engine: 'finite-infinity', set: '__all__' }, { engine: 'vortex-lines', set: '__all__' }, { engine: 'apex', set: '__all__' }, { engine: 'tribuna', set: '__all__' }, { engine: 'taut', set: '__all__' },
    { engine: 'lamella', set: 'nhl-teams' }, // 32 palettes >= 20
  ];
  const smallSet = await page.evaluate(() => window.GenesisPaletteSets.slice().sort((a, b) => a.palettes.length - b.palettes.length)[0]);
  famTests.push({ engine: 'lamella', set: smallSet.id, small: smallSet.palettes.length }); // smallest set
  // top-up path: 32 families but only 20 palettes in the chosen set -> 12 distinct palettes borrowed from other sets
  famTests.push({ engine: 'finite-infinity', set: smallSet.id, small: smallSet.palettes.length });
  famTests.push({ engine: '__random__', set: '__all__', random: true });
  const expectN = await page.evaluate(() => { const o = {}; for (const id in window.GenesisEngines) o[id] = window.GenesisEngines[id].families.map(f => f.name); return o; });
  for (const t of famTests) {
    const r = await exportZip('families ' + t.engine + '/' + t.set, Object.assign({ mode: 'families' }, t));
    if (!r) continue;
    const eng = t.random ? r.traits[0].engine : t.engine, want = expectN[eng];
    const lbl = r.label + (t.random ? ' → ' + eng : '');
    const pk = r.traits.map(x => x.palette), csvPal = new Set(r.traits.map(x => x.palette));
    const issues = [];
    if (r.pngs.length !== want.length) issues.push(`PNG count ${r.pngs.length} != ${want.length}`);
    if (r.traits.length !== want.length) issues.push('traits.json count');
    if (r.csv.length !== want.length + 1) issues.push('traits.csv rows ' + (r.csv.length - 1));
    if (JSON.stringify(r.traits.map(x => x.family).sort()) !== JSON.stringify(want.slice().sort())) issues.push('families not exactly once each');
    if (csvPal.size !== pk.length) issues.push('duplicate palette names');
    const sigs = new Set(r.traits.map(x => x.palette)); if (sigs.size !== r.traits.length) issues.push('dup palettes');
    if (!/Download Families ZIP \(\d+\)/.test(r.btn) || r.btn.indexOf('(' + want.length + ')') < 0) issues.push('button label "' + r.btn + '"');
    r.traits.forEach(x => {
      if (!r.pngs.includes(x.file)) issues.push('missing png ' + x.file);
      if (x.file.indexOf(x.palette.split(' (')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) < 0) issues.push('filename lacks palette ' + x.file);
      if (x.file.indexOf(x.family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')) < 0) issues.push('filename lacks family ' + x.file);
      if (!x.family || x.familyId === undefined || !x.paletteSource) issues.push('traits.json fields');
    });
    if (!/^file,engine,family,family_id,palette,palette_set,palette_source,/.test(r.csv[0])) issues.push('csv header');
    const colSigs = new Set(); // palette colour lists distinct
    const all = await page.evaluate(() => window.GenesisAllPalettes().map(p => [p.name + ' (' + p.setName + ')', p.colours.map(c => String(c).toUpperCase()).join(',')]));
    const colourOf = new Map(all); r.traits.forEach(x => colSigs.add(colourOf.get(x.palette)));
    if (colSigs.size !== r.traits.length) issues.push('duplicate palette colour lists');
    const borrowed = r.traits.filter(x => /borrowed/.test(x.paletteSource)).length;
    if (t.small !== undefined && t.small < want.length && borrowed !== want.length - t.small) issues.push(`small set: expected ${want.length - t.small} borrowed palettes, got ${borrowed}`);
    if (t.set !== '__all__' && t.small === undefined || (t.small !== undefined && t.small >= want.length)) {
      if (borrowed) issues.push('unexpected borrowed palettes');
    }
    issues.forEach(i => fail(lbl + ': ' + i));
    if (!issues.length) ok(`${lbl}: ${r.pngs.length} PNGs = ${want.length} families, ${sigs.size} distinct palettes, borrowed ${borrowed}, button "${r.btn}", ${r.msg.trim()}`);
  }

  // regression: random batch and full set
  const rb = await exportZip('random batch', { engine: '__random__', set: 'nhl-teams', mode: 'random', size: 3, aspect: '7:5' });
  if (rb) {
    const bad = [];
    if (rb.pngs.length !== 3 || rb.traits.length !== 3 || rb.csv.length !== 4) bad.push('counts');
    if (!/^file,engine,palette,aspect_ratio,width,height,trait1_name/.test(rb.csv[0])) bad.push('csv header changed');
    if (rb.traits.some(x => x.family !== undefined)) bad.push('family field leaked');
    if (!/^genartlab-batch-/.test(rb.file)) bad.push('zip name ' + rb.file);
    bad.forEach(b => fail('random batch: ' + b)); if (!bad.length) ok('random batch unchanged (3 PNGs, original CSV header, ' + rb.file + ')');
  }
  const setForFull = await page.evaluate(() => window.GenesisPaletteSets.slice().sort((a, b) => a.palettes.length - b.palettes.length)[0]);
  const fs_ = await exportZip('full set', { engine: 'grid-signal', set: setForFull.id, mode: 'fullset', aspect: '1:1' });
  if (fs_) {
    const bad = []; const n = setForFull.palettes.length;
    if (fs_.pngs.length !== n || fs_.traits.length !== n) bad.push(`count ${fs_.pngs.length} != ${n}`);
    if (new Set(fs_.traits.map(x => x.palette)).size !== n) bad.push('palettes not each exactly once');
    if (!/^genartlab-full-set-/.test(fs_.file)) bad.push('zip name');
    if (!/^file,engine,palette,aspect_ratio/.test(fs_.csv[0])) bad.push('csv header');
    bad.forEach(b => fail('full set: ' + b)); if (!bad.length) ok(`full set unchanged (${n} palettes of ${setForFull.name}, one each)`);
  }

  // UI state: button label + note per mode
  const ui = await page.evaluate(() => {
    const sel = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event('change')); };
    const r = {};
    sel('engine', 'lamella'); sel('batchMode', 'families'); r.fam = [document.getElementById('downloadBatch').textContent, document.getElementById('familyNote').textContent, document.getElementById('batchSize').disabled];
    sel('engine', '__random__'); r.rnd = document.getElementById('familyNote').textContent;
    sel('batchMode', 'random'); r.back = [document.getElementById('downloadBatch').textContent, document.getElementById('familyNote').textContent, document.getElementById('batchSize').disabled];
    return r;
  });
  console.log('     UI:', JSON.stringify(ui));
  if (ui.back[0] !== 'Download Batch ZIP (4K)' || ui.back[1] !== '' || ui.back[2]) fail('UI did not restore after leaving families mode');

  if (errors.length) errors.forEach(e => fail(e)); else ok('0 console/page errors');
  await browser.close(); srv.close(); if (refSrv) refSrv.close();
  console.log(fails.length ? `\n${fails.length} FAILURE(S)` : '\nALL CHECKS PASS');
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
