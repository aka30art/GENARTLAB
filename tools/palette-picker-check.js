#!/usr/bin/env node
// Specific-palette picker verification (17 Dec 2026).
// Usage (repo root): NODE_PATH=/tmp/pptr/node_modules node tools/palette-picker-check.js [--shot out.png]
// Checks: shell loads 53 engines / 685 families / 19 sets / 453 palettes, no page errors;
// picker lists Random + every palette in the selected set (A30 OG 30, NHL 32, combined 453
// grouped by 19 sets, search filter works); default is Random palette; picking a palette locks
// Generate (trait + swatches exact, repeated generates stay locked, artworks still differ) and
// Random batch (all items that palette in traits.json); full-set batch still cycles every
// palette exactly once and one-per-family still uses distinct palettes despite a lock; changing
// set resets to Random; Random restores variety; lock persists across reload; all 53 engines
// generate with a locked palette; phone-width layout has no horizontal overflow and >=48px
// tap targets.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SHOT = opt('shot', null);

(async () => {
  let browser;
  const fails = [];
  const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log((cond ? 'ok   ' : 'FAIL ') + msg); };
  try {
    const policy = '/tmp/genartlab-webgl-policy.txt';
    fs.writeFileSync(policy, 'hatch-webgl-all-origins-v1\n');
    const sha = crypto.createHash('sha256').update(fs.readFileSync(policy)).digest('hex');
    browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/meta-chromium/chrome', headless: 'new', protocolTimeout: 900000,
      args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
        '--hatch-webgl-allowed-domains-file=' + policy, '--hatch-webgl-allowed-domains-sha256=' + sha] });
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    const errs = [];
    page.on('pageerror', e => errs.push('pageerror ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errs.push('console ' + m.text()); });
    await page.goto('file://' + path.join(ROOT, 'index.html'), { waitUntil: 'load' });
    await page.waitForSelector('#engine option');
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#engine option');

    const info = await page.evaluate(() => ({
      engines: Object.keys(window.GenesisEngines).length,
      families: Object.values(window.GenesisEngines).reduce((a, e) => a + (e.families ? e.families.length : 0), 0),
      sets: window.GenesisPaletteSets.length,
      palettes: window.GenesisAllPalettes().length,
      label: document.getElementById('palettePickLabel').textContent,
      note: document.getElementById('paletteNote').textContent
    }));
    console.log('engines', info.engines, '· families', info.families, '· sets', info.sets, '· palettes', info.palettes, '· page errors', errs.length);
    ok(info.engines === 53 && info.families === 685 && info.sets === 19 && info.palettes === 453, 'shell counts 53/685/19/453');
    ok(info.label === 'Random palette', 'fresh load defaults to Random palette');
    ok(/Random palette/.test(info.note), 'note states random mode');

    const pickerState = () => page.evaluate(() => ({
      label: document.getElementById('palettePickLabel').textContent,
      note: document.getElementById('paletteNote').textContent,
      swatches: document.querySelectorAll('#palettePickSwatches span').length,
      rows: document.querySelectorAll('#paletteList .palette-option').length,
      groups: document.querySelectorAll('#paletteList .palette-group').length,
      traitPalette: [1, 2, 3, 4].map(i => document.getElementById('traitValue' + i).textContent)
        .find((v, i) => document.getElementById('traitLabel' + (i + 1)).textContent === 'Palette'),
      hexes: Array.from(document.querySelectorAll('#swatches .hex')).map(e => e.textContent)
    }));

    // Counts per set.
    for (const [setId, n] of [['a30-og', 30], ['nhl-teams', 32], ['__all__', 453]]) {
      await page.select('#paletteSet', setId);
      const s = await pickerState();
      ok(s.rows === n + 1, setId + ' picker rows = Random + ' + n + ' (got ' + s.rows + ')');
      if (setId === '__all__') ok(s.groups === 19, 'combined picker grouped by 19 sets (got ' + s.groups + ')');
    }
    // Names match registry exactly for A30 OG.
    await page.select('#paletteSet', 'a30-og');
    const namesMatch = await page.evaluate(() => {
      const reg = window.GenesisPaletteSets.find(s => s.id === 'a30-og').palettes.map(p => p.name);
      const rows = Array.from(document.querySelectorAll('#paletteList .palette-option[data-name]'))
        .map(r => r.dataset.name);
      return JSON.stringify(reg) === JSON.stringify(rows);
    });
    ok(namesMatch, 'A30 OG picker names match registry order');

    // Search filter (combined pool).
    await page.select('#paletteSet', '__all__');
    await page.click('#palettePick');
    await page.type('#paletteSearch', 'Atelier');
    const search = await page.evaluate(() => Array.from(
      document.querySelectorAll('#paletteList .palette-option'))
      .filter(r => r.style.display !== 'none').map(r => r.dataset.name || 'Random'));
    ok(search.includes('Atelier') && search.length < 10, 'search filters list (' + search.join(', ') + ')');
    await page.evaluate(() => { document.getElementById('paletteSearch').value = ''; });
    await page.keyboard.press('Escape');

    // Lock a specific palette and generate repeatedly.
    await page.select('#paletteSet', 'a30-og');
    await page.select('#engine', 'genesis');
    await page.click('#palettePick');
    await page.evaluate(() => {
      document.querySelector('#paletteList .palette-option[data-name="Atelier"]').click();
    });
    let s = await pickerState();
    const atelier = await page.evaluate(() =>
      window.GenesisPaletteSets.find(x => x.id === 'a30-og').palettes.find(p => p.name === 'Atelier').colours);
    ok(s.label === 'Atelier' && s.swatches === 5, 'picker button shows Atelier + 5 swatches');
    ok(s.traitPalette === 'Atelier (A30 OG)', 'trait palette is locked palette (got ' + s.traitPalette + ')');
    ok(JSON.stringify(s.hexes) === JSON.stringify(atelier), 'artwork swatch hexes = Atelier colours');
    ok(/Palette locked: Atelier/.test(s.note), 'note states locked mode');
    const hashes = new Set();
    for (let i = 0; i < 8; i++) {
      await page.click('#generate');
      s = await pickerState();
      if (s.traitPalette !== 'Atelier (A30 OG)') fails.push('generate ' + i + ' escaped lock: ' + s.traitPalette);
      hashes.add(await page.evaluate(() => {
        const c = document.getElementById('artwork');
        const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let h = 0; for (let k = 0; k < d.length; k += 997) h = (h * 31 + d[k]) >>> 0;
        return h;
      }));
    }
    ok(hashes.size === 8, 'locked generates still differ (dedupe/seeds alive, ' + hashes.size + '/8 distinct)');

    // Capture batch ZIP blobs instead of downloading.
    await page.evaluate(() => {
      window.__blobs = [];
      URL.createObjectURL = b => { window.__blobs.push(b); return 'blob:captured'; };
      HTMLAnchorElement.prototype.click = function () {};
    });
    const runBatch = async () => {
      await page.evaluate(() => {
        window.__blobs = [];
        document.getElementById('progress').textContent = '';
      });
      await page.click('#downloadBatch');
      await page.waitForFunction(() =>
        /done|stopped/.test(document.getElementById('progress').textContent), { timeout: 600000 });
      return page.evaluate(async () => {
        const progress = document.getElementById('progress').textContent;
        if (!window.__blobs.length) return { progress, palettes: [] };
        const text = await window.__blobs[0].text();
        const palettes = Array.from(text.matchAll(/"palette": "([^"]+)"/g)).map(m => m[1]);
        return { progress, palettes };
      });
    };

    // Random batch with lock: every item Atelier.
    await page.select('#batchMode', 'random');
    await page.evaluate(() => { document.getElementById('batchSize').value = '3'; });
    let batch = await runBatch();
    ok(batch.palettes.length === 3 && batch.palettes.every(p => p === 'Atelier (A30 OG)'),
      'random batch locked to Atelier (' + batch.palettes.join(' | ') + ')');

    // Full-set batch despite lock: every palette in set exactly once.
    await page.select('#paletteSet', 'quiet-linen'); // resets lock
    s = await pickerState();
    ok(s.label === 'Random palette', 'changing set resets palette choice to Random');
    await page.click('#palettePick');
    await page.evaluate(() => {
      document.querySelector('#paletteList .palette-option[data-name]').click();
    });
    s = await pickerState();
    ok(s.label !== 'Random palette', 'locked a Quiet Linen palette (' + s.label + ')');
    await page.select('#batchMode', 'fullset');
    const fullSize = await page.evaluate(() => ({
      value: document.getElementById('batchSize').value,
      disabled: document.getElementById('batchSize').disabled,
      note: document.getElementById('paletteNote').textContent
    }));
    ok(fullSize.value === '20' && fullSize.disabled, 'full-set count locked to set size 20');
    ok(/still cycles palettes/.test(fullSize.note), 'note states full-set ignores lock');
    batch = await runBatch();
    ok(batch.palettes.length === 20 && new Set(batch.palettes).size === 20,
      'full-set batch = 20 distinct palettes despite lock');

    // One-per-family despite lock: distinct palettes.
    await page.select('#engine', 'flyover');
    await page.select('#batchMode', 'families');
    batch = await runBatch();
    ok(batch.palettes.length >= 2 && new Set(batch.palettes).size === batch.palettes.length,
      'families batch = ' + batch.palettes.length + ' distinct palettes despite lock');

    // Persistence across reload (lock + set restored).
    await page.select('#batchMode', 'random');
    const before = await pickerState();
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('#engine option');
    s = await pickerState();
    ok(s.label === before.label && s.swatches === 5,
      'lock persists across reload (' + before.label + ' -> ' + s.label + ')');

    // Unlock: Random restores variety.
    await page.select('#paletteSet', 'a30-og');
    const seen = new Set();
    for (let i = 0; i < 14; i++) {
      await page.click('#generate');
      seen.add((await pickerState()).traitPalette);
    }
    ok(seen.size > 3, 'Random palette restores variety (' + seen.size + ' palettes in 14 generates)');

    // All 53 engines generate with a locked palette.
    await page.click('#palettePick');
    await page.evaluate(() => {
      document.querySelector('#paletteList .palette-option[data-name="Atelier"]').click();
    });
    const engineIds = await page.evaluate(() => Object.keys(window.GenesisEngines));
    let engineFails = 0;
    for (const id of engineIds) {
      await page.select('#engine', id);
      await page.click('#generate');
      const st = await pickerState();
      const prog = await page.evaluate(() => document.getElementById('progress').textContent);
      if (st.traitPalette !== 'Atelier (A30 OG)' || /fail/i.test(prog)) {
        engineFails++; fails.push(id + ' locked generate: trait=' + st.traitPalette + ' progress=' + prog);
      }
    }
    ok(engineFails === 0, 'all 53 engines generate with locked palette');

    // Phone layout: no horizontal overflow, big tap targets, panel fits.
    await page.click('#palettePick');
    const layout = await page.evaluate(() => {
      const panel = document.getElementById('palettePanel').getBoundingClientRect();
      const btn = document.getElementById('palettePick').getBoundingClientRect();
      const row = document.querySelector('#paletteList .palette-option[data-name]').getBoundingClientRect();
      return {
        scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
        panelLeft: panel.left, panelRight: panel.right, panelBottom: panel.bottom,
        btnH: btn.height, rowH: row.height
      };
    });
    ok(layout.scrollW <= layout.innerW, 'no horizontal overflow at 390px (' + layout.scrollW + ' <= ' + layout.innerW + ')');
    ok(layout.panelLeft >= 0 && layout.panelRight <= layout.innerW && layout.panelBottom <= 844,
      'picker panel fits phone viewport');
    ok(layout.btnH >= 48 && layout.rowH >= 48,
      'tap targets >= 48px (button ' + layout.btnH + ', row ' + layout.rowH + ')');
    if (SHOT) await page.screenshot({ path: SHOT });

    errs.forEach(e => fails.push(e));
    ok(errs.length === 0, 'no page errors');
  } catch (e) {
    fails.push('exception: ' + (e && e.stack || e));
  } finally {
    if (browser) await browser.close();
  }
  console.log(fails.length ? '\nFAILURES:\n' + fails.join('\n') : '\nALL CHECKS PASSED');
  process.exit(fails.length ? 1 : 0);
})();
