#!/usr/bin/env node
// Blue & White palette set verification (17 Dec 2026).
// Usage (repo root): NODE_PATH=/tmp/pptr/node_modules node tools/blue-and-white-check.js
// Checks: shell loads 53 engines / 685 families / 20 sets / 478 palettes, no page errors;
// Blue & White in selector, picker lists Random + 25 with swatches, locking works,
// full-set batch count locks to 25, combined picker = Random + 478 grouped by 20 sets,
// all 53 engines generate with a Blue & White palette (trait check).
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let puppeteer; try { puppeteer = require('puppeteer-core'); } catch (e) { puppeteer = require(process.env.PUPPETEER || 'puppeteer-core'); }
const ROOT = path.resolve(__dirname, '..');

(async () => {
  let browser; const fails = [];
  const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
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
      bw: (window.GenesisPaletteSets.find(s => s.id === 'blue-and-white') || {}).palettes?.length,
      option: Array.from(document.querySelectorAll('#paletteSet option')).map(o => o.value + ':' + o.textContent)
        .find(t => t.startsWith('blue-and-white'))
    }));
    console.log(info);
    ok(info.engines === 53 && info.families === 685 && info.sets === 20 && info.palettes === 478, 'shell counts 53/685/20/478');
    ok(info.bw === 25, 'Blue & White has 25 palettes');
    ok(!!info.option, 'Blue & White in selector: ' + info.option);

    const traitPalette = () => page.evaluate(() => [1, 2, 3, 4]
      .map(i => [document.getElementById('traitLabel' + i).textContent, document.getElementById('traitValue' + i).textContent])
      .find(([l]) => l === 'Palette')[1]);

    await page.select('#paletteSet', 'blue-and-white');
    let s = await page.evaluate(() => ({
      rows: document.querySelectorAll('#paletteList .palette-option').length,
      names: Array.from(document.querySelectorAll('#paletteList .palette-option[data-name]')).map(r => r.dataset.name),
      swatchRows: Array.from(document.querySelectorAll('#paletteList .palette-option[data-name]'))
        .filter(r => r.querySelectorAll('span').length >= 5).length
    }));
    ok(s.rows === 26, 'picker rows = Random + 25 (got ' + s.rows + ')');
    ok(s.names.length === 25 && new Set(s.names).size === 25, '25 unique palette names in picker');
    ok(s.swatchRows === 25, 'every picker row has swatches (' + s.swatchRows + '/25)');

    // Full-set batch count locks to 25.
    await page.select('#batchMode', 'fullset');
    s = await page.evaluate(() => ({ size: document.getElementById('batchSize').value,
      disabled: document.getElementById('batchSize').disabled,
      btn: document.getElementById('downloadBatch').textContent }));
    ok(s.size === '25' && s.disabled, 'full-set count locked to 25 (size=' + s.size + ' disabled=' + s.disabled + ' btn="' + s.btn + '")');
    await page.select('#batchMode', 'random');

    // Lock one palette.
    await page.click('#palettePick');
    await page.evaluate(() => document.querySelector('#paletteList .palette-option[data-name="Cobalt Snowfield"]').click());
    ok(await traitPalette() === 'Cobalt Snowfield (Blue & White)', 'lock works, trait = ' + await traitPalette());

    // Combined picker.
    await page.select('#paletteSet', '__all__');
    s = await page.evaluate(() => ({ rows: document.querySelectorAll('#paletteList .palette-option').length,
      groups: document.querySelectorAll('#paletteList .palette-group').length }));
    ok(s.rows === 479 && s.groups === 20, 'combined picker Random+478 grouped by 20 (rows=' + s.rows + ' groups=' + s.groups + ')');

    // All 53 engines generate with Blue & White (random palette in set).
    await page.select('#paletteSet', 'blue-and-white');
    const engineIds = await page.evaluate(() => Object.keys(window.GenesisEngines));
    let bad = 0;
    for (const id of engineIds) {
      await page.select('#engine', id);
      await page.click('#generate');
      const t = await traitPalette();
      if (!/\(Blue & White\)$/.test(t)) { bad++; console.log('  bad trait', id, t); }
    }
    ok(bad === 0, 'all 53 engines generate with Blue & White palette (' + (53 - bad) + '/53)');

    // Sample screenshots for visual read.
    for (const [engine, pal] of [['overprint', 'Cobalt Snowfield'], ['sphera', 'Midnight Ferry'], ['suburban', 'Santorini Steps']]) {
      await page.select('#engine', engine);
      await page.click('#palettePick');
      await page.evaluate(n => document.querySelector('#paletteList .palette-option[data-name="' + n + '"]').click(), pal);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: '/tmp/blue-' + engine + '.png' });
      console.log('shot', engine, pal, await traitPalette());
    }
    ok(errs.length === 0, 'no page errors (' + errs.join('; ') + ')');
  } catch (e) { fails.push('exception ' + e.message); console.error(e); }
  finally { if (browser) await browser.close(); }
  console.log(fails.length ? 'FAILURES: ' + fails.join(' | ') : 'ALL CHECKS PASS');
  process.exit(fails.length ? 1 : 0);
})();
