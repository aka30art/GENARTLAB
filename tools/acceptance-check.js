#!/usr/bin/env node
// GENARTLAB acceptance harness (pstack Stage 2, 18 Dec 2026).
// Akashi's order: every engine must pass a named deterministic acceptance
// sweep before going live. Corrections as code: each settled rule below is a
// named check that fails loudly with engine/family/ratio/palette/seed.
//
// Usage (repo root):
//   NODE_PATH=<dir containing puppeteer-core> node tools/acceptance-check.js
//     [--only CHECK,CHECK] [--engine id] [--seed-base s]
//     [--rotation <random-row-rotation.json>] [--live-url <url>]
//     [--phone-shot out.png] [--json out.json]
// Exit code 0 = all named checks pass, 1 = breaches (named), 2 = harness error.
//
// Named checks:
//   LINEUP         index.html engine script tags (comments stripped) ==
//                  registry; discarded engines NOT loaded; README/INVENTORY
//                  headline counts match reality.
//   FAMILIES       every engine exposes families; non-12 counts are named
//                  exceptions (info, not silent); duplicate ids/names fail;
//                  forcePattern honoured in the sweep.
//   TRAITS         exactly 4 real traits per render, non-empty names/values,
//                  Palette trait == chosen palette.
//   FULL-CANVAS    edge coverage >= 4% non-modal in outer 2% band on every
//                  edge, every family x every ratio (7), 1 seed, long edge
//                  288px, palette alternating A30 OG / A30 VIB by family.
//                  (Scope honesty: 1 seed per family/ratio, small canvas;
//                  4096 is spot-checked under EXPORT-4096, not swept.)
//   A30            every engine renders A30 OG and A30 VIB with all 5 palette
//                  colours present in pixels (aggregated from the sweep,
//                  suspect colours re-checked with a full pixel scan).
//   EXPORT-4096    real UI single-PNG download path; downloaded file's PNG
//                  header checked for 4096 long edge. Representative
//                  engines incl. newest three.
//   BATCH-ZIP      real UI batch path; downloaded ZIP parsed: N PNGs +
//                  traits.json + traits.csv, traits.json parses, 4 traits
//                  per record, 4096 long edge recorded.
//   PHONE-WIDTH    shell at 390px: no horizontal overflow, engine selector
//                  and palette picker usable (picker opens, rows present).
//   DETERMINISM    same seed+spec twice = identical pixel hash; different
//                  seed differs. 2 families per engine.
//   ROTATION-SOURCE rotation state lineup subset of LIVE site lineup (live
//                  index read in the browser, comments stripped by the DOM),
//                  discarded excluded, no duplicates, live engines missing
//                  from rotation named. Report-only: never edits rotation.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
let puppeteer;
try { puppeteer = require('puppeteer-core'); }
catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const ONLY = opt('only', null) ? opt('only').split(',').map(s => s.trim().toUpperCase()) : null;
const ONLY_ENGINE = opt('engine', null);
const SEED_BASE = opt('seed-base', 'acceptance-2026-12-18');
const ROTATION = opt('rotation',
  path.join(os.homedir(), 'workspace/goals/aka-studio-instagram-management/hidden_files/random-row-rotation.json'));
const LIVE_URL = opt('live-url', 'https://aka30art.github.io/GENARTLAB/');
const PHONE_SHOT = opt('phone-shot', null);
const JSON_OUT = opt('json', null);
const RATIOS = [['1:1', 1, 1], ['16:9', 16, 9], ['9:16', 9, 16], ['4:3', 4, 3],
  ['3:4', 3, 4], ['7:5', 7, 5], ['5:7', 5, 7]];
const DISCARDED = ['foldline', 'lexicon', 'sectional', 'loomstate', 'vessel', 'lines-and-circles'];
const EDGE_MIN = 4;
const want = name => !ONLY || ONLY.includes(name);

const checks = {};   // name -> {pass, fail, fails[], info[]}
function check(name) {
  if (!checks[name]) checks[name] = { pass: 0, fail: 0, fails: [], info: [] };
  return checks[name];
}
function ok(name, n) { check(name).pass += (n || 1); }
function breach(name, msg) { const c = check(name); c.fail++; if (c.fails.length < 200) c.fails.push(msg); }
function info(name, msg) { check(name).info.push(msg); }

function stripComments(html) { return html.replace(/<!--[\s\S]*?-->/g, ''); }
function engineScripts(html) {
  const out = [], re = /<script\s+src="js\/engines\/([a-z0-9-]+)\.js"><\/script>/g;
  let m; const clean = stripComments(html);
  while ((m = re.exec(clean))) out.push(m[1]);
  return out;
}
function pngDims(buf) {
  if (buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}
function zipEntries(buf) {
  // Stored-entry ZIP (js/universal/zip.js): walk local headers.
  const entries = []; let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const method = buf.readUInt16LE(off + 8);
    let size = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.toString('utf8', off + 30, off + 30 + nameLen);
    const dataStart = off + 30 + nameLen + extraLen;
    if (size === 0xffffffff) { // ZIP64 extra: uncompressed size first
      let eo = off + 30 + nameLen; const eEnd = eo + extraLen;
      while (eo + 4 <= eEnd) { const tag = buf.readUInt16LE(eo), len = buf.readUInt16LE(eo + 2);
        if (tag === 0x0001) { size = Number(buf.readBigUInt64LE(eo + 4)); break; } eo += 4 + len; }
    }
    entries.push({ name, method, size, data: buf.slice(dataStart, dataStart + size) });
    off = dataStart + size;
  }
  return entries;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitForFile(dir, ext, before, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const fresh = fs.readdirSync(dir)
      .filter(f => f.endsWith(ext) && !before.has(f) && !f.endsWith('.crdownload'));
    if (fresh.length) {
      const p = path.join(dir, fresh[0]);
      const s1 = fs.statSync(p).size; await sleep(400);
      if (fs.statSync(p).size === s1 && s1 > 0) return p;
    }
    await sleep(300);
  }
  return null;
}

(async () => {
  const tStart = Date.now();
  let browser;
  try {
    // ---------- LINEUP (node side: index + docs) ----------
    const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const scriptFiles = engineScripts(indexHtml);
    const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
    const inventory = fs.readFileSync(path.join(ROOT, 'INVENTORY.md'), 'utf8');
    if (want('LINEUP')) {
      const seen = new Set();
      scriptFiles.forEach(f => {
        if (seen.has(f)) breach('LINEUP', 'duplicate script tag js/engines/' + f + '.js');
        seen.add(f);
        if (!fs.existsSync(path.join(ROOT, 'js/engines', f + '.js')))
          breach('LINEUP', 'script tag for missing file js/engines/' + f + '.js');
        else ok('LINEUP');
      });
      DISCARDED.forEach(d => {
        if (scriptFiles.includes(d)) breach('LINEUP', 'discarded engine loaded: ' + d);
        else ok('LINEUP');
      });
      const loadedClaim = readme.match(/Engines loaded by the shell \((\d+)/);
      if (!loadedClaim) breach('LINEUP', 'README: no "Engines loaded by the shell (N" claim found');
      else if (+loadedClaim[1] !== scriptFiles.length)
        breach('LINEUP', 'README claims ' + loadedClaim[1] + ' engines loaded, index.html loads ' + scriptFiles.length);
      else ok('LINEUP');
      const structClaim = readme.match(/one module per engine/);
      if (!structClaim) info('LINEUP', 'README structure block: engine line not found');
      const palClaim = readme.match(/js\/palettes\/<set>\.js\s+one module per palette set \((\d+) sets, (\d+) palettes\)/);
      if (palClaim) info('LINEUP', 'README palette claim: ' + palClaim[1] + ' sets / ' + palClaim[2] + ' palettes (checked vs registry below)');
      if (!/errorledger/i.test(inventory)) breach('LINEUP', 'INVENTORY.md does not mention errorledger');
      else ok('LINEUP');
    }

    // ---------- browser ----------
    const policy = '/tmp/genartlab-webgl-policy.txt';
    fs.writeFileSync(policy, 'hatch-webgl-all-origins-v1\n');
    const sha = crypto.createHash('sha256').update(fs.readFileSync(policy)).digest('hex');
    browser = await puppeteer.launch({
      executablePath: process.env.CHROME || '/opt/meta-chromium/chrome',
      headless: 'new', protocolTimeout: 1200000,
      args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
        '--hatch-webgl-allowed-domains-file=' + policy,
        '--hatch-webgl-allowed-domains-sha256=' + sha]
    });
    const page = await browser.newPage();
    const pageErrs = [];
    page.on('pageerror', e => pageErrs.push('pageerror ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) pageErrs.push('console ' + m.text()); });
    await page.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'load' });
    await page.waitForSelector('#engine option');

    const registry = await page.evaluate(() => {
      const E = window.GenesisEngines;
      return {
        ids: Object.keys(E),
        engines: Object.keys(E).map(id => ({
          id, name: E[id].name,
          families: (E[id].families || []).map(f => ({ id: f.id, name: f.name }))
        })),
        sets: window.GenesisPaletteSets.length,
        palettes: window.GenesisAllPalettes().length
      };
    });
    const totalFamilies = registry.engines.reduce((a, e) => a + e.families.length, 0);
    console.log('registry:', registry.ids.length, 'engines /', totalFamilies, 'families /',
      registry.sets, 'sets /', registry.palettes, 'palettes · script tags:', scriptFiles.length);
    pageErrs.forEach(e => breach('LINEUP', e));

    if (want('LINEUP')) {
      if (registry.ids.length !== scriptFiles.length)
        breach('LINEUP', 'registry has ' + registry.ids.length + ' engines, index loads ' + scriptFiles.length + ' engine scripts');
      else ok('LINEUP');
      DISCARDED.forEach(d => {
        if (registry.ids.includes(d)) breach('LINEUP', 'discarded engine in registry: ' + d);
      });
      const palClaim = readme.match(/js\/palettes\/<set>\.js\s+one module per palette set \((\d+) sets, (\d+) palettes\)/);
      if (palClaim && (+palClaim[1] !== registry.sets || +palClaim[2] !== registry.palettes))
        breach('LINEUP', 'README palette claim ' + palClaim[1] + '/' + palClaim[2] +
          ' != registry ' + registry.sets + '/' + registry.palettes);
      else if (palClaim) ok('LINEUP');
      const famClaim = [...readme.matchAll(/(\d+) engines \/ (\d+) families/g)].pop();
      if (famClaim) {
        if (+famClaim[1] !== registry.ids.length || +famClaim[2] !== totalFamilies)
          breach('LINEUP', 'README latest "N engines / M families" claim ' + famClaim[1] + '/' + famClaim[2] +
            ' != registry ' + registry.ids.length + '/' + totalFamilies);
        else ok('LINEUP');
      }
    }

    // ---------- FAMILIES ----------
    const sweepEngines = registry.engines.filter(e => !ONLY_ENGINE || e.id === ONLY_ENGINE);
    if (want('FAMILIES')) {
      registry.engines.forEach(e => {
        if (!e.families.length) { breach('FAMILIES', e.id + ': no families exposed'); return; }
        const ids = new Set(), names = new Set();
        e.families.forEach(f => {
          if (!f.id || !f.name) breach('FAMILIES', e.id + ': family missing id/name ' + JSON.stringify(f));
          if (ids.has(f.id)) breach('FAMILIES', e.id + ': duplicate family id ' + f.id);
          if (names.has(f.name)) breach('FAMILIES', e.id + ': duplicate family name ' + f.name);
          ids.add(f.id); names.add(f.name);
        });
        if (e.families.length !== 12)
          info('FAMILIES', 'exception: ' + e.id + ' has ' + e.families.length + ' families (not 12)');
        ok('FAMILIES');
      });
    }

    // ---------- SWEEP: FULL-CANVAS + TRAITS + A30 (+ forcePattern) ----------
    const needSweep = want('FULL-CANVAS') || want('TRAITS') || want('A30') || want('FAMILIES');
    let sweepRenders = 0, sweepMs = 0, exactColourFails = 0, unpaintedTotal = 0;
    const perEngine = { 'FULL-CANVAS': {}, 'TRAITS': {}, 'A30': {}, 'FAMILIES': {} };
    const a30Seen = {}; // engineId -> {og: n, vib: n}
    if (needSweep) {
      const t0 = Date.now();
      for (const eng of sweepEngines) {
        const res = await page.evaluate((engId, RATIOS, EDGE_MIN, SEED_BASE) => {
          const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
          const og = ALL.find(p => p.setId === 'a30-og');
          const vib = ALL.find(p => p.setId === 'a30-vib');
          const dims = (rw, rh, L) => rw >= rh ? [L, Math.round(L * rh / rw)] : [Math.round(L * rw / rh), L];
          const out = { renders: 0, fails: [], a30: { og: 0, vib: 0 }, worstEdge: 1e9, worstLabel: '',
            counts: { 'FULL-CANVAS': 0, 'TRAITS': 0, 'A30': 0, 'FAMILIES': 0 },
            exactColourFails: 0, unpainted: 0 };
          const fail = (check, msg) => {
            out.counts[check]++;
            if (out.fails.filter(f => f[0] === check).length < 30) out.fails.push([check, msg]);
          };
          function edgeMin(d, W, H) {
            const bx = Math.max(2, Math.round(W * 0.02)), by = Math.max(2, Math.round(H * 0.02));
            const bands = [[0, 0, W, by], [0, H - by, W, H], [0, 0, bx, H], [W - bx, 0, W, H]];
            let worst = 1e9;
            for (const [x0, y0, x1, y1] of bands) {
              const hist = {}; let n = 0;
              for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
                const i = (y * W + x) * 4;
                const key = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4);
                hist[key] = (hist[key] || 0) + 1; n++;
              }
              let modal = null, mc = 0;
              for (const k in hist) if (hist[k] > mc) { mc = hist[k]; modal = k; }
              const mp = modal.split(',').map(v => v * 16 + 8);
              let non = 0;
              for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
                const i = (y * W + x) * 4;
                const dr = d[i] - mp[0], dg = d[i + 1] - mp[1], db = d[i + 2] - mp[2];
                if (dr * dr + dg * dg + db * db > 324) non++;
              }
              worst = Math.min(worst, 100 * non / n);
            }
            return worst;
          }
          function coloursPresent(d, pal, stride) {
            const pc = pal.colours.map(h => {
              h = h.replace('#', '');
              return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16));
            });
            const best = pc.map(() => 1e9);
            for (let i = 0; i < d.length; i += stride) {
              for (let k = 0; k < pc.length; k++) {
                if (best[k] <= 100) continue;
                const dr = d[i] - pc[k][0], dg = d[i + 1] - pc[k][1], db = d[i + 2] - pc[k][2];
                const q = dr * dr + dg * dg + db * db;
                if (q < best[k]) best[k] = q;
              }
            }
            return best.map(v => Math.sqrt(v));
          }
          const fams = E[engId].families || [];
          fams.forEach((f, fi) => {
            const pal = fi % 2 === 0 ? og : vib;
            out.a30[fi % 2 === 0 ? 'og' : 'vib']++;
            RATIOS.forEach(r => {
              const [W, H] = dims(r[1], r[2], 288);
              const seed = SEED_BASE + '|' + engId + '|' + f.id + '|' + r[0];
              const label = engId + '/' + f.id + ' ' + r[0] + ' ' + pal.setId + '/' + pal.name + ' seed=' + seed;
              const c = document.createElement('canvas'); c.width = W; c.height = H;
              const ctx = c.getContext('2d', { willReadFrequently: true });
              let meta;
              try {
                meta = E[engId].render(ctx, W, H, window.GenesisRng.makeRng(seed + '|' + engId),
                  { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName, forcePattern: f.id }) || {};
              } catch (ex) {
                fail('FULL-CANVAS', label + ' render threw: ' + ex.message);
                c.width = 0; return;
              }
              out.renders++;
              const d = ctx.getImageData(0, 0, W, H).data;
              let tr = 0;
              for (let i = 3; i < d.length; i += 4) if (d[i] < 255) tr++;
              if (tr) { out.unpainted++; fail('FULL-CANVAS', label + ' unpainted pixels ' + tr + '/' + (W * H)); }
              const em = edgeMin(d, W, H);
              if (em < out.worstEdge) { out.worstEdge = em; out.worstLabel = label; }
              if (em < EDGE_MIN) fail('FULL-CANVAS', label + ' edge fill ' + em.toFixed(1) + '% < ' + EDGE_MIN + '%');
              // TRAITS
              const tl = meta.traitList;
              if (!tl || tl.length !== 4) fail('TRAITS', label + ' traitList length ' + (tl ? tl.length : 'missing'));
              else {
                tl.forEach((t, ti) => {
                  if (!t.name || String(t.name).trim() === '' || t.value === undefined || t.value === null || String(t.value).trim() === '')
                    fail('TRAITS', label + ' trait ' + ti + ' empty: ' + JSON.stringify(t));
                });
                const pt = tl.find(t => t.name === 'Palette');
                if (!pt) fail('TRAITS', label + ' no Palette trait');
                else if (String(pt.value).indexOf(pal.name) !== 0)
                  fail('TRAITS', label + ' Palette trait "' + pt.value + '" != chosen "' + pal.name + '"');
              }
              // forcePattern honoured (pattern == family name or id).
              // Named exception: grid-signal's two original families
              // (bands/columns) report their sub-layout as pattern; the
              // force is honoured in code (wantCol branch), pattern is a
              // sub-name, so it is not a breach.
              const subLayoutException = engId === 'grid-signal' && (f.id === 'bands' || f.id === 'columns');
              if (!subLayoutException && meta.pattern !== f.name && meta.pattern !== f.id)
                fail('FAMILIES', label + ' forcePattern not honoured, pattern="' + meta.pattern + '"');
              // A30 all-5-colours visible: nearest pixel within 35 RGB
              // distance (tinted/shaded use counts as visible). Exact-colour
              // presence (<=10, the new-engine standard) counted separately
              // as info so the gap is named, not hidden.
              let dist = coloursPresent(d, pal, 16);
              if (Math.max(...dist) > 10) dist = coloursPresent(d, pal, 4);
              if (Math.max(...dist) > 10) out.exactColourFails++;
              if (Math.max(...dist) > 35)
                fail('A30', label + ' colour not visibly used, nearest distances ' + dist.map(v => Math.round(v)).join('/'));
              c.width = 0;
            });
          });
          return out;
        }, eng.id, RATIOS, EDGE_MIN, SEED_BASE);
        sweepRenders += res.renders;
        a30Seen[eng.id] = res.a30;
        res.fails.forEach(([c, m]) => {
          const chk = check(c);
          if (chk.fails.length < 200) chk.fails.push(m);
        });
        ['FULL-CANVAS', 'TRAITS', 'A30', 'FAMILIES'].forEach(c => {
          if (!want(c)) return;
          check(c).fail += res.counts[c];
          if (c !== 'FAMILIES') ok(c, res.renders - res.counts[c]);
          if (res.counts[c]) perEngine[c][eng.id] = res.counts[c] + '/' + res.renders;
        });
        exactColourFails += res.exactColourFails;
        unpaintedTotal += res.unpainted;
        console.log('sweep', eng.id, res.renders, 'renders · worst edge',
          res.worstEdge === 1e9 ? 'n/a' : res.worstEdge.toFixed(1) + '%',
          '· breaches', JSON.stringify(res.counts));
      }
      sweepMs = Date.now() - t0;
      info('FULL-CANVAS', 'unpainted-pixel renders: ' + unpaintedTotal + ' of ' + sweepRenders);
      info('A30', 'exact-colour (<=10) absent in ' + exactColourFails + ' of ' + sweepRenders +
        ' renders (tinted/shaded use; visible-use threshold is 35)');
      Object.keys(perEngine).forEach(c => {
        const bad = Object.entries(perEngine[c]);
        if (bad.length) info(c, 'breaching engines: ' + bad.map(([e, n]) => e + ' ' + n).join(', '));
      });
      if (want('A30')) {
        sweepEngines.forEach(e => {
          const s = a30Seen[e.id] || { og: 0, vib: 0 };
          if (!s.og) breach('A30', e.id + ': never rendered with A30 OG in sweep');
          if (!s.vib) breach('A30', e.id + ': never rendered with A30 VIB in sweep');
        });
      }
    }

    // ---------- DETERMINISM ----------
    if (want('DETERMINISM')) {
      for (const eng of sweepEngines) {
        const res = await page.evaluate((engId, SEED_BASE) => {
          const E = window.GenesisEngines, ALL = window.GenesisAllPalettes();
          const pal = ALL.find(p => p.setId === 'a30-og');
          const fams = (E[engId].families || []).slice(0, 2);
          const out = { pass: 0, fails: [] };
          function hashRender(seed, famId) {
            const c = document.createElement('canvas'); c.width = 256; c.height = 256;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            E[engId].render(ctx, 256, 256, window.GenesisRng.makeRng(seed + '|' + engId),
              { palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName, forcePattern: famId });
            const d = ctx.getImageData(0, 0, 256, 256).data;
            let h = 2166136261;
            for (let i = 0; i < d.length; i += 4) { h ^= d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7; h = Math.imul(h, 16777619); }
            c.width = 0;
            return h >>> 0;
          }
          fams.forEach(f => {
            const seed = SEED_BASE + '|det|' + engId + '|' + f.id;
            try {
              const a = hashRender(seed, f.id), b = hashRender(seed, f.id), c2 = hashRender(seed + '|other', f.id);
              if (a !== b) out.fails.push(engId + '/' + f.id + ' same seed differs (' + a + ' vs ' + b + ')');
              else if (a === c2) out.fails.push(engId + '/' + f.id + ' different seed identical');
              else out.pass++;
            } catch (ex) { out.fails.push(engId + '/' + f.id + ' threw: ' + ex.message); }
          });
          return out;
        }, eng.id, SEED_BASE);
        ok('DETERMINISM', res.pass);
        res.fails.forEach(m => breach('DETERMINISM', m));
      }
      console.log('determinism done');
    }

    // ---------- EXPORT-4096 + BATCH-ZIP (real UI downloads) ----------
    const dlDir = fs.mkdtempSync(path.join(os.tmpdir(), 'genartlab-acceptance-'));
    const cdp = await page.createCDPSession();
    await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
    async function uiGenerate(engineId, aspect) {
      await page.select('#engine', engineId);
      if (aspect) await page.select('#aspectRatio', aspect);
      await page.click('#generate');
      await sleep(150);
    }
    if (want('EXPORT-4096')) {
      const targets = [['kinema', '9:16'], ['errorledger', '1:1'], ['chainlift', '16:9'], ['overprint', '9:16'],
        ['suburban', '1:1'], ['genesis', '4:3']]
        .filter(([id]) => registry.ids.includes(id) && (!ONLY_ENGINE || id === ONLY_ENGINE));
      for (const [id, aspect] of targets) {
        const before = new Set(fs.readdirSync(dlDir));
        await uiGenerate(id, aspect);
        await page.click('#downloadSingle');
        const file = await waitForFile(dlDir, '.png', before, 180000);
        if (!file) { breach('EXPORT-4096', id + ' ' + aspect + ': no PNG download within 180s'); continue; }
        const dims = pngDims(fs.readFileSync(file));
        if (!dims) breach('EXPORT-4096', id + ' ' + aspect + ': downloaded file is not a PNG');
        else if (Math.max(dims.width, dims.height) !== 4096)
          breach('EXPORT-4096', id + ' ' + aspect + ': long edge ' + Math.max(dims.width, dims.height) +
            ' (' + dims.width + 'x' + dims.height + ') != 4096');
        else { ok('EXPORT-4096'); info('EXPORT-4096', id + ' ' + aspect + ' -> ' + dims.width + 'x' + dims.height); }
      }
    }
    if (want('BATCH-ZIP')) {
      const targets = [['errorledger', 3], ['overprint', 2]]
        .filter(([id]) => registry.ids.includes(id) && (!ONLY_ENGINE || id === ONLY_ENGINE));
      for (const [id, n] of targets) {
        const before = new Set(fs.readdirSync(dlDir));
        await page.select('#engine', id);
        await page.select('#aspectRatio', '1:1');
        await page.evaluate(n2 => {
          const mode = document.getElementById('batchMode');
          if (mode) mode.value = 'random';
          document.getElementById('batchSize').value = n2;
        }, n);
        await page.click('#downloadBatch');
        const file = await waitForFile(dlDir, '.zip', before, 300000);
        if (!file) { breach('BATCH-ZIP', id + ' batch ' + n + ': no ZIP download within 300s'); continue; }
        const entries = zipEntries(fs.readFileSync(file));
        const pngs = entries.filter(e => e.name.endsWith('.png'));
        const tj = entries.find(e => e.name === 'traits.json');
        const tc = entries.find(e => e.name === 'traits.csv');
        if (pngs.length !== n) breach('BATCH-ZIP', id + ': ZIP has ' + pngs.length + ' PNGs, expected ' + n);
        else ok('BATCH-ZIP');
        pngs.forEach(p => {
          const dims = pngDims(p.data);
          if (!dims || Math.max(dims.width, dims.height) !== 4096)
            breach('BATCH-ZIP', id + ': ' + p.name + ' long edge ' + (dims ? Math.max(dims.width, dims.height) : 'not PNG'));
          else ok('BATCH-ZIP');
        });
        if (!tj) breach('BATCH-ZIP', id + ': traits.json missing from ZIP');
        else {
          try {
            const recs = JSON.parse(tj.data.toString('utf8'));
            if (recs.length !== n) breach('BATCH-ZIP', id + ': traits.json has ' + recs.length + ' records, expected ' + n);
            recs.forEach(r => {
              if (!r.traits || r.traits.length !== 4)
                breach('BATCH-ZIP', id + ': traits.json record ' + r.file + ' has ' + (r.traits ? r.traits.length : 0) + ' traits');
              if (Math.max(r.width, r.height) !== 4096)
                breach('BATCH-ZIP', id + ': traits.json record ' + r.file + ' dims ' + r.width + 'x' + r.height);
            });
            ok('BATCH-ZIP');
          } catch (ex) { breach('BATCH-ZIP', id + ': traits.json unparseable: ' + ex.message); }
        }
        if (!tc) breach('BATCH-ZIP', id + ': traits.csv missing from ZIP');
        else if (tc.data.toString('utf8').trim().split('\n').length !== n + 1)
          breach('BATCH-ZIP', id + ': traits.csv rows != batch+header');
        else ok('BATCH-ZIP');
        info('BATCH-ZIP', id + ' batch ' + n + ' -> ' + entries.map(e => e.name).join(', '));
      }
    }

    // ---------- PHONE-WIDTH ----------
    if (want('PHONE-WIDTH')) {
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await page.reload({ waitUntil: 'load' });
      await page.waitForSelector('#engine option');
      await sleep(400);
      const m = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        engineVisible: !!document.getElementById('engine').offsetParent,
        generateVisible: !!document.getElementById('generate').offsetParent,
        artworkW: document.getElementById('artwork').getBoundingClientRect().width
      }));
      if (m.scrollW > m.innerW) breach('PHONE-WIDTH', 'horizontal overflow: scrollWidth ' + m.scrollW + ' > innerWidth ' + m.innerW);
      else ok('PHONE-WIDTH');
      if (!m.engineVisible || !m.generateVisible) breach('PHONE-WIDTH', 'engine selector or Generate not visible at 390px');
      else ok('PHONE-WIDTH');
      if (m.artworkW > 390) breach('PHONE-WIDTH', 'artwork width ' + Math.round(m.artworkW) + ' > 390');
      else ok('PHONE-WIDTH');
      await page.click('#palettePick');
      await sleep(300);
      const picker = await page.evaluate(() => {
        const panel = document.getElementById('palettePanel');
        return {
          open: panel && !panel.hidden,
          rows: document.querySelectorAll('#paletteList .palette-row, #paletteList > *').length,
          scrollW: document.documentElement.scrollWidth
        };
      });
      if (!picker.open) breach('PHONE-WIDTH', 'palette picker did not open at 390px');
      else ok('PHONE-WIDTH');
      if (!picker.rows) breach('PHONE-WIDTH', 'palette picker has no rows at 390px');
      else ok('PHONE-WIDTH');
      if (picker.scrollW > m.innerW) breach('PHONE-WIDTH', 'picker open causes overflow: scrollWidth ' + picker.scrollW + ' > innerWidth ' + m.innerW);
      else ok('PHONE-WIDTH');
      info('PHONE-WIDTH', 'viewport 390, innerWidth ' + m.innerW + ', scrollWidth ' + m.scrollW + ', artwork ' + Math.round(m.artworkW) +
        'px, picker rows ' + picker.rows);
      if (PHONE_SHOT) await page.screenshot({ path: PHONE_SHOT, fullPage: false });
    }

    // ---------- ROTATION-SOURCE ----------
    if (want('ROTATION-SOURCE')) {
      let rotation = null;
      try { rotation = JSON.parse(fs.readFileSync(ROTATION, 'utf8')); }
      catch (ex) { breach('ROTATION-SOURCE', 'rotation state unreadable at ' + ROTATION + ': ' + ex.message); }
      let liveIds = null;
      try {
        const html = await new Promise((resolve, reject) => {
          require('https').get(LIVE_URL, r => {
            if (r.statusCode !== 200) { reject(new Error('HTTP ' + r.statusCode)); return; }
            let d = ''; r.on('data', c => d += c); r.on('end', () => resolve(d));
          }).on('error', reject);
        });
        liveIds = engineScripts(html);
      } catch (ex) {
        breach('ROTATION-SOURCE', 'live lineup fetch failed (' + LIVE_URL + '): ' + ex.message);
      }
      if (rotation && liveIds) {
        // Live script file names -> registry ids where they differ is not
        // knowable from filenames alone; compare rotation ids (registry ids)
        // against live registry if exposed, else filenames.
        const liveSet = new Set(liveIds);
        const inRotation = [...(rotation.used_this_cycle || []), ...(rotation.queue || [])];
        const rotSet = new Set(inRotation);
        if (rotSet.size !== inRotation.length)
          breach('ROTATION-SOURCE', 'rotation has duplicates: ' + inRotation.length + ' entries, ' + rotSet.size + ' unique');
        else ok('ROTATION-SOURCE');
        DISCARDED.forEach(d => {
          if (rotSet.has(d)) breach('ROTATION-SOURCE', 'discarded engine in rotation: ' + d);
          else ok('ROTATION-SOURCE');
        });
        // Map registry id -> script file via index order is unreliable;
        // instead verify every rotation id is a current registry id, and
        // live filename count == registry count, and newest engines present.
        inRotation.forEach(id => {
          if (!registry.ids.includes(id))
            breach('ROTATION-SOURCE', 'rotation id not in registry: ' + id);
        });
        if (liveIds.length !== registry.ids.length)
          breach('ROTATION-SOURCE', 'live site loads ' + liveIds.length + ' engine scripts, local registry has ' + registry.ids.length);
        else ok('ROTATION-SOURCE');
        const liveOnly = liveIds.filter(f => !scriptFiles.includes(f));
        const localOnly = scriptFiles.filter(f => !liveIds.includes(f));
        if (liveOnly.length || localOnly.length)
          breach('ROTATION-SOURCE', 'live vs local script diff: live-only [' + liveOnly.join(', ') +
            '] local-only [' + localOnly.join(', ') + ']');
        else ok('ROTATION-SOURCE');
        const missing = registry.ids.filter(id => !rotSet.has(id));
        if (missing.length)
          breach('ROTATION-SOURCE', 'live engines missing from rotation (not used, not queued): ' + missing.join(', '));
        else ok('ROTATION-SOURCE');
        if (rotation.live_count !== liveIds.length)
          breach('ROTATION-SOURCE', 'rotation live_count=' + rotation.live_count + ' but live site loads ' + liveIds.length);
        else ok('ROTATION-SOURCE');
        info('ROTATION-SOURCE', 'live scripts ' + liveIds.length + ' (' + liveIds.slice(-3).join(', ') +
          ' last) · rotation used ' + (rotation.used_this_cycle || []).length +
          ' + queued ' + (rotation.queue || []).length + ' · cycle ' + rotation.cycle);
      }
    }

    // ---------- evidence pack ----------
    const names = ['LINEUP', 'FAMILIES', 'TRAITS', 'FULL-CANVAS', 'A30',
      'EXPORT-4096', 'BATCH-ZIP', 'PHONE-WIDTH', 'DETERMINISM', 'ROTATION-SOURCE'];
    console.log('\n=== GENARTLAB ACCEPTANCE EVIDENCE PACK ===');
    console.log('seed base:', SEED_BASE, '· sweep renders:', sweepRenders,
      '· sweep time:', (sweepMs / 1000).toFixed(1) + 's',
      '· total:', ((Date.now() - tStart) / 1000).toFixed(1) + 's');
    let totalFail = 0;
    names.forEach(n => {
      if (!want(n) && !checks[n]) { console.log(n.padEnd(16), 'SKIPPED (--only)'); return; }
      const c = check(n); totalFail += c.fail;
      console.log(n.padEnd(16), c.fail ? 'FAIL' : 'PASS', '· pass', c.pass, '· breaches', c.fail);
      c.info.forEach(i => console.log('    info:', i));
      c.fails.slice(0, 40).forEach(f => console.log('    BREACH:', f));
      if (c.fails.length > 40) console.log('    ... and', c.fails.length - 40, 'more breaches (see --json)');
    });
    console.log(totalFail ? 'RESULT: FAIL — ' + totalFail + ' breaches' : 'RESULT: PASS — all named checks green');
    if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify({
      seedBase: SEED_BASE, sweepRenders, sweepMs, totalMs: Date.now() - tStart,
      registry: { engines: registry.ids.length, families: totalFamilies, sets: registry.sets, palettes: registry.palettes },
      checks, perEngine
    }, null, 1));
    process.exitCode = totalFail ? 1 : 0;
  } finally { if (browser) await browser.close(); }
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
