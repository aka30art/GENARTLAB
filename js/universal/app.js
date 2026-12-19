// GENARTLAB universal shell: one generating system for every extracted engine.
// Fully random generation by default (no generation controls). The only
// choices are engine, palette set, specific palette (optional lock; default
// "Random palette" = a fresh palette from the set every generation),
// aspect ratio, Generate, single export and batch export.
// External palettes are applied universally to ALL engines; every artwork
// uses ALL colours in its palette (engines guarantee this; shell verifies
// via the coloursUsed metadata they return).
(function () {
  'use strict';
  var engines = window.GenesisEngines || {};
  var engineIds = Object.keys(engines);
  var current = null; // {engineId, seed, palette, paletteName, setName, meta}
  // Specific-palette lock: {setId, name} or null = "Random palette"
  // (the fully-random default). When set, Generate and Random batch use
  // exactly this palette; full-set / one-per-family batches force their
  // own palettes per item and are unaffected.
  var lockedPalette = null;
  var gallery = [];
  var duplicatesPrevented = 0;
  var busy = false, batchCancel = false, armedBatch = null;
  // Memory discipline (iOS Safari): a 4096x4096 canvas is exactly the
  // 16,777,216px per-canvas cap and a 64MB backing store, and iOS also
  // budgets TOTAL canvas memory per page. So: one pooled work canvas for
  // previews/hashes/thumbnails, one pooled export canvas reused for every
  // 4K encode and explicitly released (width=height=0) afterwards, and
  // every throwaway canvas released immediately instead of waiting for GC.
  var workCanvas = null;
  var exportCanvas = null;
  function releaseCanvas(canvas) {
    if (!canvas) return;
    try { canvas.width = 0; canvas.height = 0; } catch (e) { /* ignore */ }
  }
  function pooledCanvas(existing, width, height) {
    var canvas = existing || document.createElement('canvas');
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    return canvas;
  }
  function yieldToBrowser(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms || 0); });
  }
  // Aspect ratios: [widthUnits, heightUnits]. Export is 4K on the long
  // edge, short edge scaled by ratio and rounded to the nearest pixel:
  // 1:1 4096x4096, 16:9 4096x2304, 9:16 2304x4096, 4:3 4096x3072,
  // 3:4 3072x4096, 7:5 4096x2926, 5:7 2926x4096.
  var RATIOS = {
    '1:1': [1, 1], '16:9': [16, 9], '9:16': [9, 16], '4:3': [4, 3],
    '3:4': [3, 4], '7:5': [7, 5], '5:7': [5, 7]
  };
  function dimsFor(aspect, longEdge) {
    var r = RATIOS[aspect] || RATIOS['1:1'];
    if (r[0] >= r[1]) return { width: longEdge, height: Math.round(longEdge * r[1] / r[0]) };
    return { width: Math.round(longEdge * r[0] / r[1]), height: longEdge };
  }
  function chosenAspect() {
    var el = $('aspectRatio');
    return (el && RATIOS[el.value]) ? el.value : '1:1';
  }

  // --- duplicate registry: seed fingerprints + rendered-pixel hashes ---
  var registry = new Set();
  try {
    // Read the GENARTLAB registry, migrating any pre-rename Genesis entries.
    ['genartlab-fingerprints', 'genesis-fingerprints'].forEach(function (key) {
      JSON.parse(localStorage.getItem(key) || '[]').forEach(function (f) { registry.add(f); });
    });
  } catch (e) { /* storage unavailable: session registry only */ }
  function persistRegistry() {
    try {
      var arr = Array.from(registry);
      if (arr.length > 20000) arr = arr.slice(arr.length - 20000);
      localStorage.setItem('genartlab-fingerprints', JSON.stringify(arr));
    } catch (e) { /* ignore */ }
  }
  function pixelHash(canvas) {
    var scale = 128 / Math.max(canvas.width, canvas.height);
    var sw = Math.max(1, Math.round(canvas.width * scale));
    var sh = Math.max(1, Math.round(canvas.height * scale));
    var small = document.createElement('canvas');
    small.width = sw; small.height = sh;
    var sctx = small.getContext('2d');
    sctx.drawImage(canvas, 0, 0, sw, sh);
    var data = sctx.getImageData(0, 0, sw, sh).data;
    releaseCanvas(small); // backing store freed now, not at GC time
    var h = 2166136261;
    for (var i = 0; i < data.length; i += 4) {
      h ^= data[i]; h = Math.imul(h, 16777619);
      h ^= data[i + 1]; h = Math.imul(h, 16777619);
      h ^= data[i + 2]; h = Math.imul(h, 16777619);
    }
    return 'px' + canvas.width + 'x' + canvas.height + '-' + (h >>> 0).toString(16);
  }

  function $(id) { return document.getElementById(id); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  // --- state survival: if iOS reloads the tab under memory pressure, the
  // app restores the current artwork + selector choices instead of
  // resetting to a fresh random piece. ---
  var STATE_KEY = 'genartlab-state-v1';
  function saveState() {
    try {
      var state = {
        engine: $('engine') ? $('engine').value : null,
        paletteSet: $('paletteSet') ? $('paletteSet').value : null,
        palette: lockedPalette,
        aspect: chosenAspect(),
        batchMode: $('batchMode') ? $('batchMode').value : null,
        batchSize: $('batchSize') ? $('batchSize').value : null,
        current: current ? {
          engineId: current.engineId, seed: current.seed,
          palette: current.palette, paletteName: current.paletteName,
          setName: current.setName, aspect: current.aspect,
          family: current.family, familyName: current.familyName,
          fingerprint: current.fingerprint, pixelHash: current.pixelHash
        } : null
      };
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) { /* storage unavailable/full: app still works */ }
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(STATE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function validRestoredSpec(s) {
    return !!(s && engines[s.engineId] && typeof s.seed === 'string' &&
      Array.isArray(s.palette) && s.palette.length &&
      s.palette.every(function (c) { return typeof c === 'string'; }) &&
      typeof s.paletteName === 'string' && RATIOS[s.aspect]);
  }

  // Palettes of the currently selected set (or all 292 combined), in set
  // order, each tagged with its set. Full-set mode walks this list once.
  function palettePool() {
    var sel = $('paletteSet').value;
    if (sel === '__all__') return window.GenesisAllPalettes();
    var set = window.GenesisPaletteSets.filter(function (s) { return s.id === sel; })[0];
    return set.palettes.map(function (p) {
      return { name: p.name, colours: p.colours, setId: set.id, setName: set.name };
    });
  }
  // The locked palette resolved against the current pool, or null when
  // unlocked / no longer in the pool (e.g. after a set change).
  function lockedPaletteEntry() {
    if (!lockedPalette) return null;
    var pool = palettePool();
    for (var i = 0; i < pool.length; i++) {
      if (pool[i].setId === lockedPalette.setId && pool[i].name === lockedPalette.name) {
        return pool[i];
      }
    }
    return null;
  }
  function chosenPalette() {
    var locked = lockedPaletteEntry();
    if (locked) return locked;
    var pool = palettePool();
    // Fully random palette within the chosen set (crypto-grade pick).
    var idx = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * pool.length);
    return pool[idx];
  }
  function fullSetMode() {
    var el = $('batchMode');
    return !!(el && el.value === 'fullset');
  }
  function familiesMode() {
    var el = $('batchMode');
    return !!(el && el.value === 'families');
  }

  // --- one-per-family export -------------------------------------------
  // Every engine exposes `families` ([{id, name}]): its individual types of
  // output (LAMELLA forms, FLYOVER typologies, SPECTRA optics, ...). The mode
  // exports exactly one artwork per family of ONE engine, each with a
  // different palette.
  function familyEngineId() {
    var sel = $('engine').value;
    if (sel !== '__random__' && engines[sel]) return sel;
    // Random engine: use the engine of the artwork currently on screen.
    return (current && engines[current.engineId]) ? current.engineId : engineIds[0];
  }
  function engineFamilies(engineId) {
    var f = engines[engineId] && engines[engineId].families;
    return (f && f.length) ? f : [{ id: '', name: engines[engineId].name }];
  }
  function palSig(p) { return p.colours.map(function (c) { return String(c).toUpperCase(); }).join(','); }
  function shuffledCopy(arr) {
    var a = arr.slice();
    var buf = crypto.getRandomValues(new Uint32Array(a.length));
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((buf[i] / 4294967296) * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  // n distinct palettes: shuffled without replacement from the chosen set;
  // if the set is smaller than n, the remainder are drawn (also shuffled,
  // without replacement) from all the other palettes, so every output still
  // has a different palette. Distinct = different colour list AND name.
  function pickDistinctPalettes(n) {
    var seen = new Set(), out = [];
    function take(list, borrowed) {
      for (var i = 0; i < list.length && out.length < n; i++) {
        var key = palSig(list[i]);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ palette: list[i], borrowed: borrowed });
      }
    }
    var own = palettePool();
    take(shuffledCopy(own), false);
    if (out.length < n) {
      var ownKeys = new Set(own.map(function (p) { return p.setId + '|' + p.name; }));
      take(shuffledCopy(window.GenesisAllPalettes().filter(function (p) {
        return !ownKeys.has(p.setId + '|' + p.name);
      })), true);
    }
    return out;
  }
  function familyNote() {
    var engineId = familyEngineId(), n = engineFamilies(engineId).length;
    var own = palettePool().length;
    var txt = engines[engineId].name + ': ' + n + (n === 1 ? ' family' : ' families') + ' → ' + n +
      ' different palettes' + ($('engine').value === '__random__' ? ' (Random engine: using the engine on screen)' : '') + '.';
    if (own < n) txt += ' The selected palette set has only ' + own + ', so ' + (n - own) +
      ' more distinct palettes are drawn from the other sets (marked in traits).';
    return txt;
  }
  // --- specific-palette picker -----------------------------------------
  // Custom pop-up list (native <select> cannot show swatches): every
  // palette in the selected set by name with its 5-colour strip, grouped
  // by set when "All Palettes Combined" is selected, plus a search filter
  // (478 rows in combined mode). First row is always "Random palette".
  function swatchStrip(colours) {
    var strip = document.createElement('span');
    strip.className = 'pick-swatches';
    strip.setAttribute('aria-hidden', 'true');
    colours.forEach(function (c) {
      var s = document.createElement('span');
      s.style.background = c;
      strip.appendChild(s);
    });
    return strip;
  }
  function paletteOptionRow(entry) {
    // entry null = the "Random palette" row.
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'palette-option';
    row.setAttribute('role', 'option'); row.tabIndex = -1;
    var selected = entry
      ? !!(lockedPalette && lockedPalette.setId === entry.setId && lockedPalette.name === entry.name)
      : !lockedPalette;
    if (selected) row.classList.add('selected');
    row.setAttribute('aria-selected', selected ? 'true' : 'false');
    if (entry) {
      row.dataset.setId = entry.setId;
      row.dataset.name = entry.name;
      row.appendChild(swatchStrip(entry.colours));
    }
    var label = document.createElement('span');
    label.className = 'pal-name';
    label.textContent = entry ? entry.name : 'Random palette';
    var sub = document.createElement('span');
    sub.className = 'pal-set';
    sub.textContent = entry
      ? ($('paletteSet').value === '__all__' ? entry.setName : entry.colours.join(' '))
      : 'A new palette from the set every generation';
    label.appendChild(sub);
    row.appendChild(label);
    if (selected) {
      var check = document.createElement('span');
      check.className = 'pal-check';
      check.textContent = '\u2713';
      row.appendChild(check);
    }
    row.addEventListener('click', function () {
      closePalettePanel();
      if (!entry) {
        lockedPalette = null;
        updatePalettePickUI();
        saveState();
        return;
      }
      lockedPalette = { setId: entry.setId, name: entry.name };
      updatePalettePickUI();
      saveState();
      // Picking a palette shows it straight away.
      try {
        var spec = freshSpec();
        showSpec(spec); addToGallery(spec);
      } catch (err) {
        showProgress('Generate failed: ' + (err && err.message ? err.message : err));
      } finally { busy=false; $('generate').disabled=false; }
    });
    return row;
  }
  function buildPalettePicker() {
    var list = $('paletteList');
    if (!list) return;
    list.innerHTML = '';
    list.appendChild(paletteOptionRow(null));
    var pool = palettePool();
    var lastSet = null;
    pool.forEach(function (entry) {
      if ($('paletteSet').value === '__all__' && entry.setId !== lastSet) {
        lastSet = entry.setId;
        var head = document.createElement('div');
        head.className = 'palette-group';
        head.dataset.setId = entry.setId;
        head.textContent = entry.setName;
        list.appendChild(head);
      }
      list.appendChild(paletteOptionRow(entry));
    });
    filterPaletteList();
  }
  function filterPaletteList() {
    var q = ($('paletteSearch') ? $('paletteSearch').value : '').trim().toLowerCase();
    var rows = $('paletteList').querySelectorAll('.palette-option');
    var visibleBySet = {};
    rows.forEach(function (row) {
      var show = !q || row.textContent.toLowerCase().indexOf(q) !== -1;
      row.style.display = show ? '' : 'none';
      if (show && row.dataset.setId) visibleBySet[row.dataset.setId] = true;
    });
    $('paletteList').querySelectorAll('.palette-group').forEach(function (head) {
      head.style.display = visibleBySet[head.dataset.setId] ? '' : 'none';
    });
    var visible = Array.from(rows).filter(function(r){return r.style.display!=='none';});
    visible.forEach(function(r,i){r.tabIndex = (r.classList.contains('selected') || (!visible.some(function(x){return x.classList.contains('selected');}) && i===0)) ? 0 : -1;});
    var empty=$('paletteEmpty'); if(empty) empty.hidden = visible.length>0;
  }
  function updatePaletteNote() {
    var note = $('paletteNote');
    if (!note) return;
    var locked = lockedPaletteEntry();
    if (locked) {
      note.textContent = 'Palette locked: ' + locked.name + ' (' + locked.setName + '). ' +
        'Generate and Random batch use only this palette.' +
        (fullSetMode() || familiesMode()
          ? ' This batch mode still cycles palettes as described below.'
          : '');
    } else {
      note.textContent = 'Random palette: a new palette from the selected set every generation.';
    }
  }
  function updatePalettePickUI() {
    var locked = lockedPaletteEntry();
    if (lockedPalette && !locked) lockedPalette = null; // stale lock
    $('palettePickLabel').textContent = locked ? locked.name : 'Random palette';
    var strip = $('palettePickSwatches');
    strip.innerHTML = '';
    if (locked) {
      locked.colours.forEach(function (c) {
        var s = document.createElement('span');
        s.style.background = c;
        strip.appendChild(s);
      });
    }
    buildPalettePicker();
    updatePaletteNote();
  }
  function closePalettePanel(returnFocus) {
    $('palettePanel').hidden = true;
    $('palettePick').setAttribute('aria-expanded', 'false');
    if (returnFocus) $('palettePick').focus();
  }
  function togglePalettePanel() {
    var panel = $('palettePanel');
    if (panel.hidden) {
      buildPalettePicker();
      panel.hidden = false;
      $('palettePick').setAttribute('aria-expanded', 'true');
      var sel = panel.querySelector('.palette-option.selected');
      if (sel) sel.scrollIntoView({ block: 'center' });
      $('paletteSearch').focus();
    } else {
      closePalettePanel();
    }
  }

  // Full-set mode locks the count to the selected set size (NHL Teams = 32,
  // one output per team/palette, no more no less) and shows it on the button.
  function updateBatchModeUI() {
    var sizeEl = $('batchSize');
    var btn = $('downloadBatch');
    if (!sizeEl || !btn) return;
    var note = $('familyNote');
    if (note) note.textContent = '';
    if (fullSetMode()) {
      var n = palettePool().length;
      sizeEl.value = n;
      sizeEl.disabled = true;
      btn.textContent = 'Download Full Set ZIP (' + n + ')';
    } else if (familiesMode()) {
      var fn = engineFamilies(familyEngineId()).length;
      sizeEl.value = fn;
      sizeEl.disabled = true;
      btn.textContent = 'Download Families ZIP (' + fn + ')';
      if (note) note.textContent = familyNote();
    } else {
      sizeEl.disabled = false;
      btn.textContent = 'Download Batch ZIP (4K)';
    }
    updatePaletteNote();
  }
  function chosenEngineId() {
    var sel = $('engine').value;
    if (sel !== '__random__') return sel;
    var idx = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * engineIds.length);
    return engineIds[idx];
  }

  // size = long edge in px; actual width/height follow spec.aspect.
  // Pass a pooled canvas to reuse its backing store across renders.
  function renderSpec(spec, size, target) {
    var dims = dimsFor(spec.aspect, size);
    var canvas = pooledCanvas(target, dims.width, dims.height);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, dims.width, dims.height);
    var rng = window.GenesisRng.makeRng(spec.seed + '|' + spec.engineId);
    var meta = engines[spec.engineId].render(ctx, dims.width, dims.height, rng, {
      palette: spec.palette, paletteName: spec.paletteName,
      setId: spec.setId, setName: spec.setName,
      // One-per-family export only: forces the engine's family (its
      // forcePattern id). Absent for every normal/random render, so random
      // generation and seed determinism are untouched.
      forcePattern: spec.family || undefined
    }) || {};
    return { canvas: canvas, meta: meta, width: dims.width, height: dims.height };
  }

  // Generate one fresh random spec, rejecting duplicates by fingerprint
  // and by rendered-pixel hash (checked at preview size). With
  // forcedPalette (full-set mode) that exact palette is always used —
  // collisions regenerate the seed/engine, never drop or swap the palette,
  // so a full-set run ends with each palette exactly once.
  // forcedFamily (one-per-family mode) = {engineId, family}: that engine and
  // family are always used; palette is forced too, so collisions only ever
  // regenerate the seed.
  function freshSpec(forcedPalette, forcedFamily) {
    for (var attempt = 0; attempt < 1000; attempt++) {
      var engineId = forcedFamily ? forcedFamily.engineId : chosenEngineId();
      var pal = forcedPalette || chosenPalette();
      var seed = window.GenesisRng.randomSeed(); // 128-bit internal seed
      var aspect = chosenAspect();
      var fingerprint = engineId + '|' + (forcedFamily ? forcedFamily.family + '|' : '') +
        pal.setId + '|' + pal.name + '|' + aspect + '|' + seed;
      if (registry.has(fingerprint)) { duplicatesPrevented++; continue; }
      var spec = {
        engineId: engineId, seed: seed, fingerprint: fingerprint, aspect: aspect,
        palette: pal.colours, paletteName: pal.name, setId: pal.setId, setName: pal.setName
      };
      if (forcedFamily) { spec.family = forcedFamily.family; spec.familyName = forcedFamily.familyName; }
      var preview = renderSpec(spec, 512, workCanvas);
      workCanvas = preview.canvas;
      var ph = pixelHash(preview.canvas);
      if (registry.has(ph)) { duplicatesPrevented++; continue; }
      spec.pixelHash = ph;
      spec.meta = preview.meta;
      registry.add(fingerprint); registry.add(ph); persistRegistry();
      return spec;
    }
    throw new Error('Could not generate a unique artwork after 1000 attempts');
  }

  // Each collection defines its own 4 traits (meta.traitList, real values
  // from the engine). The Palette trait is enriched with its set name here.
  function traitList(spec) {
    var meta = spec.meta || {};
    var list = (meta.traitList && meta.traitList.length === 4) ? meta.traitList : [
      { name: 'Pattern', value: meta.pattern || engines[spec.engineId].name },
      { name: 'Palette', value: spec.paletteName },
      { name: 'Density', value: meta.density },
      { name: 'Disc %', value: meta.discPercent }
    ];
    return list.map(function (t) {
      return {
        name: t.name,
        value: t.name === 'Palette'
          ? spec.paletteName + ' (' + spec.setName + ')'
          : t.value
      };
    });
  }
  function csvCell(v) {
    return '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"';
  }

  function showSpec(spec) {
    current = spec;
    var out = renderSpec(spec, 1024, workCanvas);
    workCanvas = out.canvas;
    spec.meta = out.meta;
    var view = $('artwork');
    view.width = out.width; view.height = out.height;
    view.getContext('2d').drawImage(out.canvas, 0, 0);
    var meta = spec.meta || {};
    traitList(spec).forEach(function (t, i) {
      $('traitLabel' + (i + 1)).textContent = t.name;
      $('traitValue' + (i + 1)).textContent =
        (t.value === null || t.value === undefined || t.value === '') ? '—' : String(t.value);
    });
    // Some palettes carry a repeated HEX slot; count unique colours.
    var paletteUnique = new Set(spec.palette.map(function (c) { return String(c).toUpperCase(); }));
    var used = new Set((meta.coloursUsed || []).map(function (c) { return String(c).toUpperCase(); }));
    var usedCount = Array.from(paletteUnique).filter(function (c) { return used.has(c); }).length;
    var measured = measureColours(out.canvas, spec.palette);
    $('coloursUsed').textContent = 'colours measured in artwork: ' + measured + '/' + paletteUnique.size +
      ' (engine reported ' + usedCount + '/' + paletteUnique.size + ')' +
      ' · duplicates prevented: ' + duplicatesPrevented;
    $('swatches').innerHTML = spec.palette.map(function (c) {
      return '<span class="swatch" title="' + c + '" style="background:' + c + '"></span>' +
        '<span class="hex">' + c + '</span>';
    }).join('');
    if (familiesMode()) updateBatchModeUI();
    saveState();
  }

  function hexRgb(c){var m=String(c).match(/^#([0-9a-f]{6})$/i);return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:null;}
  function measureColours(canvas,palette){
    try{var d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    var cols=Array.from(new Set(palette.map(function(c){return String(c).toUpperCase();}))).map(hexRgb).filter(Boolean);
    var best=cols.map(function(){return 1e9;});
    for(var i=0;i<d.length;i+=16){for(var k=0;k<cols.length;k++){if(best[k]<=1225)continue;var dr=d[i]-cols[k][0],dg=d[i+1]-cols[k][1],db=d[i+2]-cols[k][2],q=dr*dr+dg*dg+db*db;if(q<best[k])best[k]=q;}}
    return best.filter(function(v){return v<=1225;}).length;}catch(e){return 0;}
  }
  function addToGallery(spec) {
    // Incremental: render only the new thumbnail (previously every add
    // re-rendered all 9 gallery pieces — needless canvas churn on iOS).
    gallery.unshift(spec);
    var strip = $('gallery');
    var item = document.createElement('div');
    item.className = 'gallery-item';
    var thumb = document.createElement('canvas');
    var rendered = renderSpec(spec, 256, workCanvas);
    workCanvas = rendered.canvas;
    thumb.width = rendered.width; thumb.height = rendered.height;
    thumb.title = engines[spec.engineId].name + ' \u00b7 ' + spec.paletteName + ' \u00b7 ' + spec.aspect;
    thumb.getContext('2d').drawImage(rendered.canvas, 0, 0);
    thumb.setAttribute('aria-hidden','true');
    var thumbBtn=document.createElement('button');thumbBtn.type='button';thumbBtn.className='gallery-thumb';thumbBtn.setAttribute('aria-label','Show '+engines[spec.engineId].name+' '+spec.paletteName);thumbBtn.appendChild(thumb);thumbBtn.addEventListener('click',function(){if(!busy)showSpec(spec);});
    var caption = document.createElement('div');
    caption.className = 'gallery-caption';
    caption.textContent = traitList(spec).map(function (t) {
      return t.name + ': ' + t.value;
    }).join(' \u00b7 ');
    item.appendChild(thumbBtn);
    item.appendChild(caption);
    if (strip.firstChild) strip.insertBefore(item, strip.firstChild);
    else strip.appendChild(item);
    while (gallery.length > 9) {
      gallery.pop();
      var last = strip.lastChild;
      if (!last) break;
      var oldThumb = last.querySelector ? last.querySelector('canvas') : null;
      releaseCanvas(oldThumb);
      strip.removeChild(last);
    }
  }

  function download(blob, filename) {
    if (!blob || !blob.size) {
      throw new Error('Nothing to download: the file could not be created.');
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    // Keep anchor + object URL alive well past the click: revoking after
    // 5s can kill a large download still being handed off on iOS Safari.
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 60000);
  }
  function canvasPng(canvas) {
    return new Promise(function (resolve) {
      try { canvas.toBlob(resolve, 'image/png'); }
      catch (e) { resolve(null); }
    });
  }
  // Encode at full 4K. iOS can return a null/empty blob under canvas
  // memory pressure: yield so memory can be reclaimed, retry once, then
  // fail with a clear message instead of crashing or downloading null.
  // Resolution is never silently reduced.
  function encodePng(canvas) {
    return canvasPng(canvas).then(function (blob) {
      if (blob && blob.size) return blob;
      return yieldToBrowser(250).then(function () {
        return canvasPng(canvas);
      }).then(function (retry) {
        if (retry && retry.size) return retry;
        throw new Error('PNG encoding failed at 4K (the browser returned ' +
          'no image, likely canvas memory pressure). Close other tabs ' +
          'and try again, or choose a non-square aspect ratio.');
      });
    });
  }
  function showProgress(message) {
    var el = $('progress'); if (el) el.textContent = message;
    var s=$('actionStatus'); if(s) s.textContent=message;
  }

  function setBusy(isBusy) { busy=isBusy; var cb=$('cancelBatch'); if(cb) cb.hidden=!isBusy;
    ['generate', 'downloadSingle', 'downloadBatch', 'engine', 'paletteSet', 'palettePick', 'aspectRatio', 'batchSize', 'batchMode']
      .forEach(function (id) { $(id).disabled = isBusy; });
    if (!isBusy) updateBatchModeUI(); // re-lock count in full-set mode
  }

  function init() {
    var engineSel = $('engine');
    engineSel.innerHTML = '<option value="__random__">Random engine</option>' +
      engineIds.map(function (id) {
        return '<option value="' + id + '">' + engines[id].name + '</option>';
      }).join('');
    var palSel = $('paletteSet');
    palSel.innerHTML = window.GenesisPaletteSets.map(function (s) {
      return '<option value="' + s.id + '">' + s.name + ' (' + s.palettes.length + ')</option>';
    }).join('') + '<option value="__all__">Fully Random — All Palettes Combined (' +
      window.GenesisAllPalettes().length + ')</option>';
    palSel.value = '__all__';
    var aspectSel = $('aspectRatio');
    aspectSel.innerHTML = Object.keys(RATIOS).map(function (r) {
      return '<option value="' + r + '">' + r + '</option>';
    }).join('');
    aspectSel.value = '1:1';

    // Restore selector choices + current artwork from before a possible
    // iOS tab reload, instead of resetting to a fresh random piece.
    var saved = loadState();
    if (saved) {
      if (saved.engine && (saved.engine === '__random__' || engines[saved.engine])) {
        engineSel.value = saved.engine;
      }
      if (saved.paletteSet && (saved.paletteSet === '__all__' ||
          window.GenesisPaletteSets.some(function (s) { return s.id === saved.paletteSet; }))) {
        palSel.value = saved.paletteSet;
      }
      if (saved.aspect && RATIOS[saved.aspect]) aspectSel.value = saved.aspect;
      if (saved.batchMode === 'fullset' || saved.batchMode === 'random' || saved.batchMode === 'families') {
        $('batchMode').value = saved.batchMode;
      }
      var savedSize = parseInt(saved.batchSize, 10);
      if (savedSize >= 1 && savedSize <= 1000) $('batchSize').value = savedSize;
      if (saved.palette && typeof saved.palette.setId === 'string' &&
          typeof saved.palette.name === 'string') {
        lockedPalette = { setId: saved.palette.setId, name: saved.palette.name };
      }
    }
    // Drops a restored lock that is not in the restored set's pool.
    updatePalettePickUI();

    $('palettePick').addEventListener('click', togglePalettePanel);
    $('paletteClose').addEventListener('click', function(){closePalettePanel(true);});
    $('paletteList').addEventListener('keydown', function(ev){
      if(ev.key!=='ArrowDown'&&ev.key!=='ArrowUp')return; ev.preventDefault();
      var rows=Array.from($('paletteList').querySelectorAll('.palette-option')).filter(function(r){return r.style.display!=='none';});
      var i=rows.indexOf(document.activeElement); var n=rows[Math.max(0,Math.min(rows.length-1,i+(ev.key==='ArrowDown'?1:-1)))];
      if(n){rows.forEach(function(r){r.tabIndex=-1;});n.tabIndex=0;n.focus();}
    });
    $('cancelBatch').addEventListener('click', function(){batchCancel=true;showProgress('Cancelling after current artwork… finished artworks will download as a partial ZIP.');});
    $('paletteSearch').addEventListener('input', filterPaletteList);
    document.addEventListener('click', function (ev) {
      if (!$('palettePanel').hidden &&
          !$('palettePanel').contains(ev.target) &&
          !$('palettePick').contains(ev.target)) {
        closePalettePanel();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !$('palettePanel').hidden) closePalettePanel(true);
    });
    // Changing set resets the palette choice to Random (clearer than
    // silently keeping a same-named palette from another set).
    palSel.addEventListener('change', function () {
      lockedPalette = null;
      $('paletteSearch').value = '';
      closePalettePanel();
      updatePalettePickUI();
      updateBatchModeUI(); saveState();
    });
    $('batchMode').addEventListener('change', function () { updateBatchModeUI(); saveState(); });
    engineSel.addEventListener('change', function () { updateBatchModeUI(); saveState(); });
    $('batchSize').addEventListener('change', function(){
      var v=parseInt($('batchSize').value,10);
      if(!(v>=1&&v<=1000)){showProgress('Batch size must be 1 to 1000. Nothing was changed.');$('batchSize').value=10;}
      armedBatch=null; saveState();
    });
    updateBatchModeUI();
    // Changing ratio re-renders the current artwork (same seed/engine/
    // palette) at the new aspect; it is not a generation control.
    aspectSel.addEventListener('change', function () {
      if (!current) { saveState(); return; }
      current.aspect = chosenAspect();
      current.fingerprint = current.engineId + '|' + current.paletteName +
        '|' + current.aspect + '|' + current.seed;
      registry.add(current.fingerprint); persistRegistry();
      showSpec(current); // also saves state
    });

    $('generate').addEventListener('click', function () {
      if(busy)return; busy=true; $('generate').disabled=true;
      try {
        var spec = freshSpec();
        showSpec(spec); addToGallery(spec);
      } catch (err) {
        showProgress('Generate failed: ' + (err && err.message ? err.message : err));
      }
    });

    $('downloadSingle').addEventListener('click', function () {
      if (!current) return;
      var spec = current;
      setBusy(true);
      showProgress('Preparing 4K PNG…');
      // Yield first so the busy/progress UI paints before the heavy render.
      yieldToBrowser(30).then(function () {
        var out = renderSpec(spec, 4096, exportCanvas);
        exportCanvas = out.canvas;
        return encodePng(out.canvas);
      }).then(function (blob) {
        download(blob, 'genartlab-' + spec.engineId + '-' + slug(spec.paletteName) +
          '-' + spec.aspect.replace(':', 'x') + '.png');
        showProgress('Download started: 4K PNG (' + spec.paletteName + ').');
      }).catch(function (err) {
        showProgress('Download failed: ' + (err && err.message ? err.message : err));
      }).then(function () {
        releaseCanvas(exportCanvas); exportCanvas = null;
        setBusy(false);
      });
    });

    $('downloadBatch').addEventListener('click', function () {
      // Full-set mode: exactly one output per palette in the selected set,
      // in set order (NHL Teams = 32, one per team; combined = 292).
      var pool = fullSetMode() ? palettePool() : null;
      // Family mode: one entry per family of one engine, each with its own
      // distinct palette (see pickDistinctPalettes).
      var famPlan = null;
      if (familiesMode()) {
        var famEngine = familyEngineId();
        var fams = engineFamilies(famEngine);
        var pals = pickDistinctPalettes(fams.length);
        famPlan = fams.map(function (f, k) {
          return { engineId: famEngine, family: f.id, familyName: f.name, palette: pals[k].palette, borrowed: pals[k].borrowed };
        });
      }
      var n = famPlan ? famPlan.length : pool ? pool.length
        : Math.max(1, Math.min(1000, parseInt($('batchSize').value, 10) || 0));
      if (!n) { showProgress('Batch size must be 1 to 1000.'); return; }
      var armKey=n+'|'+$('batchMode').value+'|'+$('engine').value+'|'+$('paletteSet').value+'|'+chosenAspect();
      if(n>25 && armedBatch!==armKey){armedBatch=armKey;$('downloadBatch').textContent='Tap again to confirm '+n+' artworks';showProgress('Large batch: '+n+' 4K artworks. Tap the batch button again to confirm, or change settings to cancel.');return;}
      armedBatch=null; batchCancel=false;
      saveState();
      setBusy(true);
      var zip = new window.GenesisZip.ZipWriter();
      var traits = [];
      var before = duplicatesPrevented;
      var lastSpec = null;
      var failedAt = null;
      $('progressBar').value = 0; $('progressBar').max = n;
      showProgress('Generating 0 / ' + n + '…');

      // Sequential, memory-lean: ONE reused 4K export canvas, PNG kept
      // only as a Blob part in the ZIP, yield between items so GC/UI run,
      // no preview re-renders during the run.
      var chain = yieldToBrowser(30);
      for (var idx = 0; idx < n; idx++) {
        (function (i) {
          chain = chain.then(function () {
            if(batchCancel) throw new Error('__cancelled__');
            var spec = famPlan
              ? freshSpec(famPlan[i].palette, famPlan[i])
              : freshSpec(pool ? pool[i] : null);
            lastSpec = spec;
            var out = renderSpec(spec, 4096, exportCanvas);
            exportCanvas = out.canvas;
            spec.meta = out.meta;
            return encodePng(out.canvas).then(function (blob) {
              var file = String(i + 1).padStart(3, '0') + '-' + spec.engineId + '-' +
                (famPlan ? (slug(spec.familyName) || 'family') + '-' : '') +
                slug(spec.paletteName) + '-' + spec.aspect.replace(':', 'x') + '.png';
              return zip.addBlob(file, blob).then(function () {
                var rec = {
                  file: file,
                  engine: spec.engineId,
                  engineName: engines[spec.engineId].name,
                  palette: spec.paletteName + ' (' + spec.setName + ')',
                  aspectRatio: spec.aspect,
                  width: out.width,
                  height: out.height,
                  traits: traitList(spec)
                };
                if (famPlan) {
                  rec.family = spec.familyName;
                  rec.familyId = spec.family;
                  rec.paletteSet = spec.setName;
                  rec.paletteSource = famPlan[i].borrowed ? 'borrowed from another set (selected set too small)' : 'selected set';
                }
                traits.push(rec);
                showProgress('Generating ' + (i + 1) + ' / ' + n +
                  ' · duplicates prevented: ' + (duplicatesPrevented - before));
                $('progressBar').value = i + 1; $('progressBar').max = n;
              });
            }).catch(function (err) {
              failedAt = (i + 1) + ' of ' + n + ' (' + (famPlan ? spec.familyName + ' / ' : '') + spec.paletteName + ')';
              throw err;
            });
          }).catch(function (err) {
            if (!failedAt) {
              failedAt = (i + 1) + ' of ' + n + (pool ? ' (' + pool[i].name + ')' : famPlan ? ' (' + famPlan[i].familyName + ')' : '');
            }
            throw err;
          }).then(function () { return yieldToBrowser(0); });
        })(idx);
      }
      chain.then(function () {
        zip.addText('traits.json', JSON.stringify(traits, null, 1));
        zip.addText('traits.csv',
          (famPlan ? 'file,engine,family,family_id,palette,palette_set,palette_source,aspect_ratio,width,height,'
                   : 'file,engine,palette,aspect_ratio,width,height,') +
          'trait1_name,trait1_value,trait2_name,trait2_value,' +
          'trait3_name,trait3_value,trait4_name,trait4_value\n' + traits.map(function (t) {
            var cells = famPlan
              ? [t.file, t.engine, t.family, t.familyId, t.palette, t.paletteSet, t.paletteSource, t.aspectRatio, t.width, t.height]
              : [t.file, t.engine, t.palette, t.aspectRatio, t.width, t.height];
            t.traits.forEach(function (tr) { cells.push(tr.name, tr.value); });
            return cells.map(csvCell).join(',');
          }).join('\n') + '\n');
        var stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        download(zip.blob(), (famPlan ? 'genartlab-families-' + famPlan[0].engineId + '-' : pool ? 'genartlab-full-set-' : 'genartlab-batch-') + stamp + '.zip');
        showProgress((famPlan ? 'Families done (' + engines[famPlan[0].engineId].name + '): ' : pool ? 'Full set done: ' : 'Batch done: ') + n +
          ' artworks · duplicates prevented: ' + (duplicatesPrevented - before) +
          ' · download started.');
        if (lastSpec) showSpec(lastSpec);
      }).catch(function (err) {
        var cancelled = err && err.message==='__cancelled__';
        if(traits.length){
          zip.addText('traits.json', JSON.stringify(traits,null,1));
          zip.addText('PARTIAL.txt','Partial batch: '+traits.length+' of '+n+' artworks. '+(cancelled?'Cancelled by user.':'Stopped: '+(err&&err.message?err.message:err)));
          var stamp2=new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
          download(zip.blob(),'genartlab-partial-'+traits.length+'-of-'+n+'-'+stamp2+'.zip');
          showProgress((cancelled?'Batch cancelled. ':'Batch stopped. ')+'Partial ZIP downloaded: '+traits.length+' of '+n+' artworks.');
        } else {
          showProgress('Batch stopped' + (failedAt ? ' at item ' + failedAt : '') + ': ' + (cancelled?'cancelled before first artwork finished.':(err && err.message ? err.message : err)) + ' No ZIP was downloaded.');
        }
      }).then(function () {
        releaseCanvas(exportCanvas); exportCanvas = null;
        zip = null; traits = null;
        setBusy(false);
      });
    });

    if (saved && validRestoredSpec(saved.current)) {
      showSpec(saved.current);
      addToGallery(saved.current);
    } else {
      var first = freshSpec();
      showSpec(first); addToGallery(first);
    }
  }
  document.addEventListener('DOMContentLoaded', init);
})();
