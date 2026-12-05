// GENARTLAB universal shell: one generating system for every extracted engine.
// Fully random generation (no generation controls). The only choices are
// engine, palette set, Generate, single export and batch export.
// External palettes are applied universally to ALL engines; every artwork
// uses ALL colours in its palette (engines guarantee this; shell verifies
// via the coloursUsed metadata they return).
(function () {
  'use strict';
  var engines = window.GenesisEngines || {};
  var engineIds = Object.keys(engines);
  var current = null; // {engineId, seed, palette, paletteName, setName, meta}
  var gallery = [];
  var duplicatesPrevented = 0;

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
    var small = document.createElement('canvas');
    small.width = 128; small.height = 128;
    var sctx = small.getContext('2d');
    sctx.drawImage(canvas, 0, 0, 128, 128);
    var data = sctx.getImageData(0, 0, 128, 128).data;
    var h = 2166136261;
    for (var i = 0; i < data.length; i += 4) {
      h ^= data[i]; h = Math.imul(h, 16777619);
      h ^= data[i + 1]; h = Math.imul(h, 16777619);
      h ^= data[i + 2]; h = Math.imul(h, 16777619);
    }
    return 'px' + (h >>> 0).toString(16);
  }

  function $(id) { return document.getElementById(id); }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function chosenPalette() {
    var sel = $('paletteSet').value;
    var pool;
    if (sel === '__all__') pool = window.GenesisAllPalettes();
    else {
      var set = window.GenesisPaletteSets.filter(function (s) { return s.id === sel; })[0];
      pool = set.palettes.map(function (p) {
        return { name: p.name, colours: p.colours, setId: set.id, setName: set.name };
      });
    }
    // Fully random palette within the chosen set (crypto-grade pick).
    var idx = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * pool.length);
    return pool[idx];
  }
  function chosenEngineId() {
    var sel = $('engine').value;
    if (sel !== '__random__') return sel;
    var idx = Math.floor((crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296) * engineIds.length);
    return engineIds[idx];
  }

  function renderSpec(spec, size) {
    var canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = window.GenesisRng.makeRng(spec.seed + '|' + spec.engineId);
    var meta = engines[spec.engineId].render(ctx, size, rng, {
      palette: spec.palette, paletteName: spec.paletteName
    }) || {};
    return { canvas: canvas, meta: meta };
  }

  // Generate one fresh random spec, rejecting duplicates by fingerprint
  // and by rendered-pixel hash (checked at preview size).
  function freshSpec() {
    for (var attempt = 0; attempt < 100; attempt++) {
      var engineId = chosenEngineId();
      var pal = chosenPalette();
      var seed = window.GenesisRng.randomSeed(); // 128-bit internal seed
      var fingerprint = engineId + '|' + pal.setId + '|' + pal.name + '|' + seed;
      if (registry.has(fingerprint)) { duplicatesPrevented++; continue; }
      var spec = {
        engineId: engineId, seed: seed, fingerprint: fingerprint,
        palette: pal.colours, paletteName: pal.name, setName: pal.setName
      };
      var preview = renderSpec(spec, 512);
      var ph = pixelHash(preview.canvas);
      if (registry.has(ph)) { duplicatesPrevented++; continue; }
      spec.pixelHash = ph;
      spec.meta = preview.meta;
      registry.add(fingerprint); registry.add(ph); persistRegistry();
      return spec;
    }
    throw new Error('Could not generate a unique artwork after 100 attempts');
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
    var out = renderSpec(spec, 1024);
    spec.meta = out.meta;
    var view = $('artwork');
    view.width = 1024; view.height = 1024;
    view.getContext('2d').drawImage(out.canvas, 0, 0);
    var meta = spec.meta || {};
    traitList(spec).forEach(function (t, i) {
      $('traitLabel' + (i + 1)).textContent = t.name;
      $('traitValue' + (i + 1)).textContent =
        (t.value === null || t.value === undefined || t.value === '') ? '—' : String(t.value);
    });
    // Matte/Pastel palettes carry repeated accent slots; count unique colours.
    var paletteUnique = new Set(spec.palette.map(function (c) { return String(c).toUpperCase(); }));
    var used = new Set((meta.coloursUsed || []).map(function (c) { return String(c).toUpperCase(); }));
    var usedCount = Array.from(paletteUnique).filter(function (c) { return used.has(c); }).length;
    $('coloursUsed').textContent = 'colours used: ' + usedCount + '/' + paletteUnique.size +
      ' · duplicates prevented: ' + duplicatesPrevented;
    $('swatches').innerHTML = spec.palette.map(function (c) {
      return '<span class="swatch" title="' + c + '" style="background:' + c + '"></span>' +
        '<span class="hex">' + c + '</span>';
    }).join('');
  }

  function addToGallery(spec) {
    gallery.unshift(spec);
    if (gallery.length > 9) gallery.pop();
    var strip = $('gallery');
    strip.innerHTML = '';
    gallery.forEach(function (s) {
      var item = document.createElement('div');
      item.className = 'gallery-item';
      var thumb = document.createElement('canvas');
      thumb.width = 256; thumb.height = 256;
      thumb.title = engines[s.engineId].name + ' · ' + s.paletteName;
      thumb.getContext('2d').drawImage(renderSpec(s, 256).canvas, 0, 0);
      thumb.addEventListener('click', function () { showSpec(s); });
      var caption = document.createElement('div');
      caption.className = 'gallery-caption';
      caption.textContent = traitList(s).map(function (t) {
        return t.name + ': ' + t.value;
      }).join(' · ');
      item.appendChild(thumb);
      item.appendChild(caption);
      strip.appendChild(item);
    });
  }

  function download(blob, filename) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function canvasPng(canvas) {
    return new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); });
  }

  function setBusy(busy) {
    ['generate', 'downloadSingle', 'downloadBatch', 'engine', 'paletteSet', 'batchSize']
      .forEach(function (id) { $(id).disabled = busy; });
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

    $('generate').addEventListener('click', function () {
      var spec = freshSpec();
      showSpec(spec); addToGallery(spec);
    });
    $('downloadSingle').addEventListener('click', function () {
      if (!current) return;
      var out = renderSpec(current, 4096);
      canvasPng(out.canvas).then(function (blob) {
        download(blob, 'genartlab-' + current.engineId + '-' + slug(current.paletteName) + '.png');
      });
    });
    $('downloadBatch').addEventListener('click', function () {
      var n = Math.max(1, Math.min(1000, parseInt($('batchSize').value, 10) || 0));
      if (!n) return;
      setBusy(true);
      var zip = new window.GenesisZip.ZipWriter();
      var traits = [];
      var i = 0;
      var before = duplicatesPrevented;
      function step() {
        if (i >= n) {
          zip.addText('traits.json', JSON.stringify(traits, null, 1));
          zip.addText('traits.csv',
            'file,engine,palette,trait1_name,trait1_value,trait2_name,trait2_value,' +
            'trait3_name,trait3_value,trait4_name,trait4_value\n' + traits.map(function (t) {
              var cells = [t.file, t.engine, t.palette];
              t.traits.forEach(function (tr) { cells.push(tr.name, tr.value); });
              return cells.map(csvCell).join(',');
            }).join('\n') + '\n');
          var stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
          download(zip.blob(), 'genartlab-batch-' + stamp + '.zip');
          $('progress').textContent = 'Batch done: ' + n + ' artworks · duplicates prevented: ' +
            (duplicatesPrevented - before);
          setBusy(false);
          return;
        }
        var spec = freshSpec();
        var out = renderSpec(spec, 4096);
        spec.meta = out.meta;
        canvasPng(out.canvas).then(function (blob) {
          return blob.arrayBuffer();
        }).then(function (buf) {
          i++;
          var file = String(i).padStart(3, '0') + '-' + spec.engineId + '-' +
            slug(spec.paletteName) + '.png';
          zip.add(file, new Uint8Array(buf));
          traits.push({
            file: file,
            engine: spec.engineId,
            engineName: engines[spec.engineId].name,
            palette: spec.paletteName + ' (' + spec.setName + ')',
            traits: traitList(spec)
          });
          if (i === n || i % 5 === 0) { showSpec(spec); }
          $('progress').textContent = 'Generating ' + i + ' / ' + n +
            ' · duplicates prevented: ' + (duplicatesPrevented - before);
          $('progressBar').value = i; $('progressBar').max = n;
          setTimeout(step, 0);
        });
      }
      step();
    });

    var first = freshSpec();
    showSpec(first); addToGallery(first);
  }
  document.addEventListener('DOMContentLoaded', init);
})();
