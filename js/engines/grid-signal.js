// Grid Signal — pure art engine extracted from
// grid_signal_batch_engine__1.html ("Grid Signal — Batch Generative Art
// Engine"). Original: seeded SVG string builder (artwork()) on a 900x1200
// portrait sheet — light paper ground, fine/major technical grid, thin
// border, optional column pass, horizontal signal bands of small geometric
// marks, waveform traces, mark clusters and scatter. Adapted to Canvas2D
// on the supplied ctx at any width x height. No UI, batch, ZIP, download,
// collage or DOM code.
(function () {
  'use strict';

  // Original internal palettes, kept only as fallback when no external
  // palette is supplied. Original ground was fixed paper #f7f7f2 with grid
  // lines #e4e6df / #d5d9d1; marks picked randomly from the palette.
  var PAPER = '#f7f7f2';
  var PALETTES = [
    { name: 'Signal red / ochre / blue', colors: ['#d63d45', '#e7b93f', '#355da8', '#202321', '#bfc2bd'] },
    { name: 'Cyan / magenta', colors: ['#37c1c5', '#e63876', '#202321', '#b3bbb6', '#f0cf6a'] },
    { name: 'Mineral / chalk', colors: ['#252724', '#527d70', '#c6c8bd', '#f0eee5', '#777a73'] },
    { name: 'Primary technical', colors: ['#cf3843', '#e5bb42', '#355ba6', '#252624', '#54bfc0'] },
    { name: 'Signal monochrome', colors: ['#222321', '#444640', '#777970', '#c5c6bf', '#e8e7df'] },
    { name: 'Coral / teal / graphite', colors: ['#df5961', '#56b9ad', '#282a29', '#e5bd62', '#d4d6cf'] }
  ];
  // Original layout names. In the original only the two column layouts
  // change the drawing procedure (an extra column pass); every layout then
  // gets the same bands + clusters + scatter. Preserved as-is.
  var LAYOUTS = [
    'Broken horizontal bands',
    'Technical scatter field',
    'Columnar notation',
    'Compressed signal strata',
    'Asymmetric grid matrix',
    'Interrupted signal columns'
  ];

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = rgb(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function shuffled(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = rng.int(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['grid-signal'] = {
    id: 'grid-signal',
    name: 'Grid Signal',
    supportsExternalPalette: true,
    // One-per-family export. Only the two column layouts change the drawing
    // procedure (an extra column pass); the other four are the same drawing
    // with a different label. So the two genuinely different types of output
    // are exposed as families; options.forcePattern = 'bands' | 'columns'.
    families: [{ id: 'bands', name: 'Signal Bands' }, { id: 'columns', name: 'Signal Columns' }],
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;

      // Aspect handling: the original sheet is 900x1200. A single geometric
      // scale (sqrt of area ratio) sizes every module, so marks, band
      // heights and grid spacing stay undistorted at any ratio; the inner
      // frame stretches to the canvas and the counts adapt instead — more
      // columns/marks per band when wide, more bands when tall.
      var scale = Math.sqrt((w * h) / (900 * 1200));
      var mx = w * 22 / 900;          // original 22px side margin
      var my = h * 22 / 1200;         // original 22px top/bottom margin
      var x0 = mx, x1 = w - mx;
      var y0 = my, y1 = h - my;
      var innerW = x1 - x0, innerH = y1 - y0;

      function num(a, b) { return rng.range(a, b); }

      var layout = rng.pick(LAYOUTS);
      if (options.forcePattern === 'columns' || options.forcePattern === 'bands') {
        // map the (already drawn) layout onto the requested type, no extra rng draw
        var isCol = function (n) { return n.indexOf('olumn') !== -1; };
        var wantCol = options.forcePattern === 'columns';
        if (isCol(layout) !== wantCol) {
          var pool = LAYOUTS.filter(function (n) { return isCol(n) === wantCol; });
          layout = pool[LAYOUTS.indexOf(layout) % pool.length];
        }
      }

      // Palette roles: the original identity is a light paper sheet with
      // coloured/dark signal marks, so the lightest palette colour is the
      // ground; every other colour is mark ink. The ink closest in
      // luminance to the ground (second-lightest) doubles as the technical
      // grid colour at low alpha (alpha blending of a palette colour over
      // the ground — no non-palette colours are introduced).
      var ground, ink, paletteName, uniquePalette = null;
      if (options.palette && options.palette.length) {
        var seen = {};
        uniquePalette = [];
        options.palette.forEach(function (c) {
          var k = String(c).toLowerCase();
          if (!seen[k]) { seen[k] = true; uniquePalette.push(c); }
        });
        var sorted = uniquePalette.slice().sort(function (a, b) {
          return luminance(b) - luminance(a);
        });
        ground = sorted[0];
        ink = sorted.slice(1);
        if (!ink.length) ink = [ground];
        paletteName = options.paletteName || null;
      } else {
        var pal = rng.pick(PALETTES);
        ground = PAPER;
        ink = pal.colors.slice();
        paletteName = pal.name;
      }
      var gridColour = ink[0]; // second-lightest (or the sole ink)

      var used = [];
      function note(colour) { if (used.indexOf(colour) === -1) used.push(colour); }
      note(ground);

      // Guarantee every ink colour appears visibly: the first colour picks
      // (border, column bars, first band marks) cycle a shuffled queue of
      // all ink colours; after that the original random pick takes over.
      // A final guarantee pass below covers any colour still unused.
      var queue = shuffled(rng, ink);
      function getColour() {
        var c = queue.length ? queue.shift() : rng.pick(ink);
        note(c);
        return c;
      }

      var markCount = 0;
      var bandCount = 0;

      function line(x, y, X, Y, c, lw) {
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(0.5, (lw || 1) * scale);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(X, Y);
        ctx.stroke();
      }
      function strokeRect(x, y, rw, rh, c, lw) {
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(0.5, (lw || 1) * scale);
        ctx.strokeRect(x, y, rw, rh);
      }
      function fillRect(x, y, rw, rh, c, alpha) {
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, rw, rh);
        ctx.globalAlpha = 1;
      }

      // Original mark(): 10 geometric mark types at size z.
      function mark(x, y, z, c, t) {
        markCount++;
        var a = z * num(0.65, 1.4), b = z * num(0.55, 1.1), lw = num(0.7, 1.8);
        if (t === 0) strokeRect(x, y, a, b, c, lw);
        if (t === 1) { line(x - a * 0.4, y, x + a * 0.4, y, c, lw); line(x, y - b * 0.4, x, y + b * 0.4, c, lw); }
        if (t === 2) { line(x - a * 0.4, y - b * 0.4, x + a * 0.4, y + b * 0.4, c, lw); line(x + a * 0.4, y - b * 0.4, x - a * 0.4, y + b * 0.4, c, lw); }
        if (t === 3) line(x, y, x + a * 0.7, y - b * 0.7, c, lw);
        if (t === 4) {
          ctx.strokeStyle = c;
          ctx.lineWidth = Math.max(0.5, lw * scale);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + a * 0.35, y - b * 0.65);
          ctx.lineTo(x + a * 0.7, y);
          ctx.lineTo(x + a, y - b * 0.65);
          ctx.stroke();
        }
        if (t === 5) {
          strokeRect(x, y, z * 0.8, z * 0.8, c, 1);
          strokeRect(x + z * 0.2, y + z * 0.2, z * 0.4, z * 0.4, c, 1);
        }
        if (t === 6) fillRect(x, y, num(z * 0.6, z * 2), num(z * 0.3, z * 0.8), c, 0.9);
        if (t === 7) for (var i = 0; i < 3; i++) line(x + i * z * 0.15, y, x + i * z * 0.15, y + b * 0.8, c, 0.8);
        if (t === 8) for (var j = 0; j < 4; j++) {
          var q = j * Math.PI / 4;
          line(x - Math.cos(q) * z * 0.35, y - Math.sin(q) * z * 0.35,
               x + Math.cos(q) * z * 0.35, y + Math.sin(q) * z * 0.35, c, 1);
        }
        if (t === 9) { line(x, y, x + a, y, c, lw); line(x, y, x, y + b, c, lw); }
      }

      ctx.save();
      ctx.globalAlpha = 1;

      // Paper ground, full canvas.
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w, h);

      // Technical grid: original 8px fine + 40px major patterns, clipped
      // to the inner frame, drawn as lines in the grid colour at low alpha.
      note(gridColour);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, innerW, innerH);
      ctx.clip();
      var grids = [
        { step: 8 * scale, alpha: 0.22, lw: 0.55 },
        { step: 40 * scale, alpha: 0.38, lw: 0.7 }
      ];
      grids.forEach(function (g) {
        if (g.step < 1.5) return;
        ctx.globalAlpha = g.alpha;
        ctx.strokeStyle = gridColour;
        ctx.lineWidth = Math.max(0.5, g.lw * scale);
        ctx.beginPath();
        for (var gx = x0 + g.step; gx < x1; gx += g.step) {
          ctx.moveTo(gx, y0); ctx.lineTo(gx, y1);
        }
        for (var gy = y0 + g.step; gy < y1; gy += g.step) {
          ctx.moveTo(x0, gy); ctx.lineTo(x1, gy);
        }
        ctx.stroke();
      });
      ctx.restore();
      ctx.globalAlpha = 1;

      // Thin border just outside the grid (original inset 17, opacity .65).
      ctx.globalAlpha = 0.65;
      strokeRect(w * 17 / 900, h * 17 / 1200, w * 866 / 900, h * 1166 / 1200, getColour(), 1);
      ctx.globalAlpha = 1;

      // Column pass (column layouts only, as in the original). Column
      // count adapts to width so column width stays at the original
      // scaled size; bar heights are fractions of canvas height.
      if (layout.indexOf('column') !== -1 || layout.indexOf('Column') !== -1) {
        var baseN = Math.floor(num(7, 15));
        var n = Math.round(baseN * innerW / (856 * scale));
        n = Math.max(4, Math.min(40, n));
        var cw = innerW / n;
        for (var i = 0; i < n; i++) {
          var cx = x0 + i * cw + num(0, cw * 0.25);
          if (rng() < 0.65) {
            fillRect(cx, num(y0 + 13 * scale, y0 + innerH * 0.15),
                     num(4, 15) * scale, num(0.21, 0.65) * innerH,
                     getColour(), 0.88);
          }
          for (var cy = y0 + 23 * scale + rng() * 25 * scale; cy < y1 - 28 * scale; cy += num(20, 37) * scale) {
            if (rng() < 0.85) mark(cx + num(-6, 8) * scale, cy, cw * 0.28, getColour(), rng.int(0, 9));
          }
        }
      }

      // Horizontal signal bands (every layout). Band height/spacing scale
      // with the module size, so tall ratios get more bands and wide
      // ratios get more marks per band; nothing is stretched or cropped.
      var y = y0 + (20 + num(0, 30)) * scale;
      var guardBand = 0;
      while (y < y1 - 28 * scale && guardBand++ < 120) {
        bandCount++;
        var bh = num(16, 53) * scale;
        var density = num(0.28, 0.9);
        if (rng() < 0.3) {
          fillRect(num(x0 + 8 * scale, x0 + innerW * 0.72), y + num(0, bh * 0.5),
                   num(65, 380) * scale, num(5 * scale, bh * 0.65),
                   getColour(), 0.9);
        }
        var x = x0 + 8 * scale, guard = 0;
        while (x < x1 - 13 * scale && guard++ < 400) {
          if (rng() < density) mark(x, y + num(0, bh * 0.7), num(7, 22) * scale, getColour(), rng.int(0, 9));
          if (rng() < 0.13) line(x, y + bh * 0.2, x + num(10, 45) * scale, y + bh * 0.2, getColour(), 0.8);
          x += num(10, 27) * scale;
        }
        if (rng() < 0.6) {
          // Waveform trace across the band.
          var xx = x0 + 3 * scale + num(0, 90) * scale;
          var yy = y + num(0, bh);
          var step = num(9, 19) * scale, amp = num(5, 16) * scale;
          ctx.strokeStyle = getColour();
          ctx.lineWidth = Math.max(0.5, num(0.7, 1.5) * scale);
          ctx.beginPath();
          ctx.moveTo(xx, yy);
          var guardWave = 0;
          while (xx < x1 - 13 * scale && guardWave++ < 400) {
            xx += step;
            yy += rng() < 0.5 ? -amp : amp;
            yy = Math.max(y - 5 * scale, Math.min(y + bh + 5 * scale, yy));
            ctx.lineTo(xx, yy);
          }
          ctx.stroke();
        }
        y += bh + num(6, 20) * scale;
      }

      // Mark clusters.
      var clusters = Math.floor(num(10, 25));
      for (var j = 0; j < clusters; j++) {
        var ccx = num(x0 + 28 * scale, x1 - 28 * scale);
        var ccy = num(y0 + 38 * scale, y1 - 38 * scale);
        var m = Math.floor(num(3, 14));
        for (var k = 0; k < m; k++) {
          mark(ccx + num(-45, 45) * scale, ccy + num(-22, 22) * scale,
               num(7, 14) * scale, getColour(), rng.int(0, 9));
        }
      }

      // Scatter marks.
      var scatter = Math.floor(num(30, 80));
      for (var s = 0; s < scatter; s++) {
        mark(num(x0 + 8 * scale, x1 - 8 * scale), num(y0 + 8 * scale, y1 - 8 * scale),
             num(5, 12) * scale, getColour(), rng.int(0, 9));
      }

      // Guarantee pass: any unique palette colour not yet drawn gets a
      // solid signal block inside the bottom of the frame. (The shuffled
      // queue normally makes this a no-op.)
      if (uniquePalette) {
        var missing = uniquePalette.filter(function (c) { return used.indexOf(c) === -1; });
        missing.forEach(function (c, idx) {
          var bw = 26 * scale, bh2 = 14 * scale;
          fillRect(x0 + 10 * scale + idx * (bw + 6 * scale), y1 - bh2 - 10 * scale, bw, bh2, c, 0.95);
          note(c);
        });
      }

      ctx.restore();

      return {
        pattern: layout,
        paletteName: paletteName,
        coloursUsed: used,
        traitList: [
          { name: 'Layout', value: layout },
          { name: 'Palette', value: paletteName },
          { name: 'Bands', value: bandCount },
          { name: 'Marks', value: markCount }
        ]
      };
    }
  };
})();
