// DESORDRE — "1% disorder" engine for GENARTLAB (designed 6 Dec 2026
// from the GART study, inventory-parts/gart-173-study.md §7 proposal 1).
//
// Concept: a strict grid of identical elements; each element tilts or
// shifts by a small seeded amount scaled by Disorder %. The order
// underneath never disappears — the disorder only wakes the grid up.
// A smooth seeded low-frequency field carves clustered blank pockets
// (clearings) out of the field, so the empty space reads as pools,
// not dust. Occasionally a rare Frozen state (0% disorder) or a rare
// Breaking state (18-30% disorder) turns up.
//
// The principle is after Vera Molnár's "1% de désordre" as documented
// in the GART study, implemented originally for GENARTLAB: the idea
// (minimal disorder on a strict grid, clearings as a designed element)
// is taken; the monochrome ink-on-paper look and the interactive
// sliders are left behind — all 5 palette colours are used, and the
// parameter varies per output as a trait, never as a control.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Interruptions  [interruptions]  — grid of identical short strokes,
//                                    each tilted by the disorder
//   DesOrdres      [desordres]      — nested square frames per cell,
//                                    each frame tilted/shifted slightly
//   Quadrilaterals [quadrilaterals] — stacked offset quads per cell
//   Clearings      [clearings]      — clearing-led: the same stroke
//                                    field, but the clearings dominate
//
// Palette roles (no hardcoded colours): the lightest colour is the
// ground fill; the darkest colour is the ink for strokes and frames;
// the other four non-ground colours (ink included) cycle through the
// elements via a bag whose first tokens hold each colour exactly once,
// so every colour appears in every render: ground as fill, ink and
// the other three as elements.
//
// Aspect handling: grid counts and spacing come from W and H
// separately (cols from W, rows from H, one shared cell size from the
// short edge), so landscape and portrait both fill the frame with no
// stretching or cropping; circles are not used, and every square frame
// is drawn in cell space, so nothing is ever sheared. Draw ops are
// count-bounded (grid capped at 18 x 18 cells, at most 3 elements
// per cell).
//
// Traits (exactly 4, real): Pattern (family), Palette, Disorder %
// (the seeded disorder actually applied), Clearings % (cells actually
// cleared / all cells).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'interruptions',  name: 'Interruptions' },
    { id: 'desordres',      name: 'DesOrdres' },
    { id: 'quadrilaterals', name: 'Quadrilaterals' },
    { id: 'clearings',      name: 'Clearings' }
  ];

  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16),
            parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[sorted.length - 1];
    var ink = sorted[0];
    /* element colours: every non-ground colour, ink included */
    var elems = cols.filter(function (c) { return c !== ground; });
    if (!elems.length) elems = [ink];
    return { ground: ground, ink: ink, elems: elems };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each element colour exactly once (shuffled),
     so the first elements guarantee every colour; later tokens repeat. */
  function makeBag(rng, colours) {
    var bag = shuffle(rng, colours.slice())
      .concat(shuffle(rng, colours.concat(colours, colours)));
    var pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, colours.concat(colours)); pos = 0; }
        return bag[pos++];
      }
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['desordre'] = {
    id: 'desordre',
    name: 'DESORDRE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F7F3EA', '#22201C', '#C96A5A', '#E0A458', '#7FB3B0'];
      var paletteName = options.paletteName || 'DESORDRE Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.elems);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- disorder: typically 1-12%; rare Frozen (0%, ~5%) and
         rare Breaking (18-30%, ~5%) ---- */
      var roll = rng();
      var disorder;
      if (roll < 0.05) disorder = 0;
      else if (roll < 0.10) disorder = 18 + Math.floor(rng() * 13);
      else disorder = 1 + Math.floor(rng() * 12);
      /* tilt and shift scale with disorder: 1% is a whisper (~0.7 deg),
         12% is clearly awake (~8 deg), 30% is breaking (~21 deg) */
      var maxAngle = (disorder / 100) * 1.2;
      function tilt() { return (rng() - 0.5) * 2 * maxAngle; }
      function shift(cell) { return (rng() - 0.5) * 2 * (disorder / 100) * cell * 0.35; }

      /* ---- grid: cell from the short edge, counts per axis ---- */
      var cell = S / 16;
      var cols = Math.max(4, Math.min(18, Math.floor(W / cell)));
      var rows = Math.max(4, Math.min(18, Math.floor(H / cell)));
      var ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;

      /* ---- smooth low-frequency clearing field: deterministic
         value-noise grid drawn from rng, bilinearly interpolated,
         so cleared cells cluster into pools, not dust ---- */
      var gw = 4, gh = 4;
      var field = [];
      for (var gy = 0; gy <= gh; gy++) {
        field[gy] = [];
        for (var gx = 0; gx <= gw; gx++) field[gy][gx] = rng();
      }
      function fieldAt(u, v) {
        var x = u * gw, y = v * gh;
        var x0 = Math.min(gw - 1, Math.floor(x)), y0 = Math.min(gh - 1, Math.floor(y));
        var fx = x - x0, fy = y - y0;
        var a = field[y0][x0], b = field[y0][x0 + 1];
        var c = field[y0 + 1][x0], d = field[y0 + 1][x0 + 1];
        return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
      }
      /* target clearing share, then a quantile threshold on the field
         so the real cleared share lands on target: the Clearings
         family is clearing-led (18-42% cleared), the others keep only
         a few quiet pockets (0-6%) */
      var targetClear = fam.id === 'clearings'
        ? 0.18 + rng() * 0.24
        : rng() * 0.06;
      var vals = [];
      var total = cols * rows;
      for (var ci = 0; ci < cols; ci++) {
        for (var ri = 0; ri < rows; ri++) {
          vals.push(fieldAt((ci + 0.5) / cols, (ri + 0.5) / rows));
        }
      }
      var sortedVals = vals.slice().sort(function (a, b) { return a - b; });
      var cut = Math.floor(targetClear * total);
      var threshold = cut > 0 ? sortedVals[cut - 1] : -1;
      function isCleared(c, r) {
        return fieldAt((c + 0.5) / cols, (r + 0.5) / rows) <= threshold;
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = Math.max(1, S * 0.004);

      var cleared = 0;
      for (var c = 0; c < cols; c++) {
        for (var r = 0; r < rows; r++) {
          if (isCleared(c, r)) { cleared++; continue; }
          var cx = ox + (c + 0.5) * cell, cy = oy + (r + 0.5) * cell;
          if (fam.id === 'interruptions' || fam.id === 'clearings') {
            /* one identical short stroke per cell, tilted/shifted */
            var len = cell * 0.62;
            ctx.save();
            ctx.translate(cx + shift(cell), cy + shift(cell));
            ctx.rotate(tilt());
            ctx.beginPath();
            ctx.moveTo(-len / 2, 0);
            ctx.lineTo(len / 2, 0);
            ctx.strokeStyle = bag.next();
            ctx.stroke();
            ctx.restore();
          } else if (fam.id === 'desordres') {
            /* nested square frames, each tilted/shifted on its own */
            var sizes = [0.80, 0.54, 0.30];
            for (var f = 0; f < sizes.length; f++) {
              var half = cell * sizes[f] / 2;
              ctx.save();
              ctx.translate(cx + shift(cell), cy + shift(cell));
              ctx.rotate(tilt());
              ctx.beginPath();
              ctx.rect(-half, -half, half * 2, half * 2);
              ctx.strokeStyle = f === 0 ? P.ink : bag.next();
              ctx.stroke();
              ctx.restore();
            }
          } else { /* quadrilaterals: stacked offset quads per cell */
            var quads = 3;
            for (var q = 0; q < quads; q++) {
              var inset = cell * (0.10 + q * 0.11);
              var halfQ = cell / 2 - inset;
              var jx = function () { return shift(cell); };
              var jy = function () { return shift(cell); };
              ctx.beginPath();
              ctx.moveTo(cx - halfQ + jx(), cy - halfQ + jy());
              ctx.lineTo(cx + halfQ + jx(), cy - halfQ + jy());
              ctx.lineTo(cx + halfQ + jx(), cy + halfQ + jy());
              ctx.lineTo(cx - halfQ + jx(), cy + halfQ + jy());
              ctx.closePath();
              ctx.strokeStyle = q === 0 ? P.ink : bag.next();
              ctx.stroke();
            }
          }
        }
      }
      ctx.restore();

      var clearPct = total ? Math.round(cleared / total * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Disorder %', value: disorder + '%' },
          { name: 'Clearings %', value: clearPct + '%' }
        ]
      };
    }
  };
})();
