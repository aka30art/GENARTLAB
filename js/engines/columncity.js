// COLUMN CITY — isometric column field for GENARTLAB (designed in-house
// 8 Dec 2026 from the user's reference image: isometric columns — diamond
// tops at varied heights, thin verticals down, occasional red/yellow
// accent diamonds, dark ground, dense vertical field).
//
// Concept: a full isometric city, not a single row. Columns sit on a
// jittered 2D grid in back-to-front rows; each column is a real 3D box —
// a filled diamond top, thin vertical edges dropping to a per-row ground
// line, and on half the columns a centre edge from the diamond's bottom
// vertex. Column heights come from a smooth low-frequency field, so
// heights cluster into districts and skylines instead of scattering
// randomly. Towers (taller, wider), small-top columns and thin antenna
// pins (a single vertical with a tiny diamond, sometimes mid-line) fill
// out the field. Sparse filled accent diamonds sit on some tops, float
// mid-column, and ride the pins; a few columns get accent verticals and
// a few get a small ground diamond at their base. Columns near the frame
// edge may be half-clipped, as in the reference.
//
// This is a FULL standalone engine, deeper than the Genesis pattern
// "Isometric Columns" (a single row of simple columns with verticals to
// a shared base and a disc overlay): a 2D jittered grid with depth rows,
// a smooth height field, four height-profile families, towers, pins,
// mid-column accents, accent verticals and ground diamonds.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Skyline  [skyline]  — dense grid, tall varied towers, strong
//                         height-field contrast
//   Low Rise [lowrise]  — dense grid, short near-uniform heights,
//                         many small tops
//   Spires   [spires]   — sparse grid, very tall thin columns and
//                         many antenna pins
//   Terraces [terraces] — heights quantised into stepped terrace
//                         levels per district
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground fill; the lightest colour draws the lines and most tops; the
// other three colours are accents ordered by saturation (most saturated
// first) and appear as filled accent diamonds (tops, mid-column, pins),
// accent verticals and ground diamonds, via a bag whose first tokens
// hold each accent exactly once, so every colour appears in every
// render. The reference look (dark ground, cream lines/tops, red and
// yellow accents) stays dominant.
//
// Aspect handling: grid counts come from W and H separately (cols from
// W, rows from H, one shared cell size from the short edge), heights
// are fractions of frame height, diamond tops are 2:1 isometric
// (ry = rx * 0.5) in cell space, so landscape and portrait both fill
// the frame with no stretching or cropping; no circles are used. Draw
// ops are count-bounded (grid capped at 17 x 12 columns + 55 pins).
//
// Traits (exactly 4, real): Pattern (family), Palette, Columns
// (box columns actually drawn), Height % (mean column height as % of
// frame height).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'skyline',  name: 'Skyline' },
    { id: 'lowrise',  name: 'Low Rise' },
    { id: 'spires',   name: 'Spires' },
    { id: 'terraces', name: 'Terraces' }
  ];

  var FAM_PARAMS = {
    skyline:  { cols: 13, rows: 9,  hBase: 0.10, hRange: 0.80, hPow: 1.4, pins: 26, tower: 0.08, terraces: 0 },
    lowrise:  { cols: 17, rows: 12, hBase: 0.08, hRange: 0.45, hPow: 1.0, pins: 30, tower: 0.03, terraces: 0 },
    spires:   { cols: 9,  rows: 7,  hBase: 0.30, hRange: 0.62, hPow: 2.0, pins: 55, tower: 0.12, terraces: 0 },
    terraces: { cols: 13, rows: 9,  hBase: 0.16, hRange: 0.68, hPow: 1.0, pins: 22, tower: 0.06, terraces: 4 }
  };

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
  function satOf(hex) {
    var c = rgbOf(hex);
    return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var line = sorted[sorted.length - 1];
    var accents = cols.filter(function (c) { return c !== ground && c !== line; });
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    while (accents.length < 3) accents.push(line);
    return { ground: ground, line: line, accents: accents.slice(0, 3) };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each accent exactly once (shuffled),
     so the first accent diamonds guarantee every accent colour. */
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
  function diamondPath(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
  }
  function vline(ctx, x, y0, y1) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['columncity'] = {
    id: 'columncity',
    name: 'COLUMN CITY',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#23211D', '#E8E0C8', '#D94F30', '#E0A83C', '#7A8B6F'];
      var paletteName = options.paletteName || 'COLUMN CITY Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.accents);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var fp = FAM_PARAMS[fam.id];

      var lw = Math.max(1, S * 0.0022);
      var thin = Math.max(1, S * 0.0016);

      /* ---- smooth low-frequency height field: district-scale
         variation, bilinearly interpolated value noise ---- */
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

      /* ---- grid: counts per axis from W/H, one shared cell size ---- */
      var cols = fp.cols, rows = fp.rows;
      var cellW = W / cols, cellH = H / rows;

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      var colCount = 0;
      var heightSum = 0;

      /* back rows first so front columns overlap them */
      for (var r = 0; r < rows; r++) {
        var rowScale = 0.72 + (r / Math.max(1, rows - 1)) * 0.45;
        var baseY = H - (rows - 1 - r) * cellH * 0.18;
        for (var c = 0; c < cols; c++) {
          var u = (c + 0.5) / cols, v = (r + 0.5) / rows;
          var f = fieldAt(u, v);
          var hFrac = fp.hBase + fp.hRange * Math.pow(f, fp.hPow);
          if (fp.terraces) {
            var step = Math.floor(f * fp.terraces) / (fp.terraces - 1);
            hFrac = fp.hBase + fp.hRange * step;
          }
          var isTower = rng() < fp.tower;
          if (isTower) hFrac = Math.min(0.95, hFrac * 1.15);

          var cx = (c + 0.5) * cellW + (rng() - 0.5) * cellW * 0.5;
          var topY = baseY - hFrac * H * 0.88 + (rng() - 0.5) * H * 0.05;
          if (topY < S * 0.02) topY = S * 0.02;
          var rx = S * (0.014 + rng() * 0.030) * rowScale;
          if (rng() < 0.15) rx *= 0.45; /* small top on a thin column */
          if (isTower) rx *= 1.45;
          /* top size comes from the short edge so landscape and
             portrait share proportions; never wider than the cell */
          rx = Math.min(rx, cellW * 0.46);
          var ry = rx * 0.5;

          var colColour = P.line;
          if (rng() < 0.04) colColour = bag.next(); /* accent verticals */
          ctx.lineWidth = lw;
          ctx.strokeStyle = colColour;
          /* verticals run from the top diamond's corners down to the
             ground line; some extend above the top, as in the ref */
          var ext = rng() < 0.20 ? H * (0.02 + rng() * 0.08) : 0;
          vline(ctx, cx - rx, topY - ext, baseY);
          vline(ctx, cx + rx, topY - ext, baseY);
          if (rng() < 0.5) vline(ctx, cx, topY + ry, baseY);

          /* filled diamond top: mostly line colour, sometimes accent */
          diamondPath(ctx, cx, topY, rx, ry);
          ctx.fillStyle = rng() < 0.07 ? bag.next() : P.line;
          ctx.fill();

          /* mid-column accent diamond */
          if (rng() < 0.12) {
            var my = topY + (baseY - topY) * (0.30 + rng() * 0.45);
            var mr = rx * (0.22 + rng() * 0.18);
            diamondPath(ctx, cx, my, mr, mr * 0.5);
            ctx.fillStyle = bag.next();
            ctx.fill();
          }
          /* small ground diamond at the base */
          if (rng() < 0.25) {
            diamondPath(ctx, cx, baseY, rx * 0.75, ry * 0.75);
            ctx.lineWidth = thin;
            ctx.strokeStyle = P.line;
            ctx.stroke();
          }

          colCount++;
          heightSum += (baseY - topY) / H;
        }
      }

      /* ---- antenna pins: single thin verticals with a tiny diamond,
         some mid-line, some accent ---- */
      for (var p = 0; p < fp.pins; p++) {
        var px = rng() * W;
        var pTop = H * (0.03 + rng() * 0.55);
        var pBase = H * (0.90 + rng() * 0.10);
        var pr = S * (0.008 + rng() * 0.012);
        ctx.lineWidth = thin;
        ctx.strokeStyle = rng() < 0.08 ? bag.next() : P.line;
        if (rng() < 0.5) {
          /* line runs the full height, diamond partway down */
          vline(ctx, px, H * 0.02, pBase);
          var dy = pTop + (pBase - pTop) * rng();
          diamondPath(ctx, px, dy, pr, pr * 0.5);
          ctx.fillStyle = rng() < 0.35 ? bag.next() : P.line;
          ctx.fill();
        } else {
          vline(ctx, px, pTop, pBase);
          diamondPath(ctx, px, pTop, pr, pr * 0.5);
          ctx.fillStyle = rng() < 0.35 ? bag.next() : P.line;
          ctx.fill();
          if (rng() < 0.35) {
            var dy2 = pTop + (pBase - pTop) * (0.3 + rng() * 0.5);
            diamondPath(ctx, px, dy2, pr * 0.8, pr * 0.4);
            ctx.fillStyle = bag.next();
            ctx.fill();
          }
        }
      }
      ctx.restore();

      var meanHeight = colCount ? Math.round(heightSum / colCount * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Columns', value: String(colCount) },
          { name: 'Height %', value: meanHeight + '%' }
        ]
      };
    }
  };
})();
