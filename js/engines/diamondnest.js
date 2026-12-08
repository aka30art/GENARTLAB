// DIAMOND NEST — tessellated nested-outline cells for GENARTLAB
// (designed in-house 8 Dec 2026 from the user's reference image: nested
// concentric diamond/triangle outlines tessellating the frame, cream
// lines on dark, one cell's nested set in red accent).
//
// Concept: the frame is tiled edge-to-edge by cells of varied size —
// a variable-width/height grid extended half a cell past every frame
// edge so edge cells are cut by the frame, as in the reference, with
// random adjacent merges making some cells span two grid units. Every
// cell holds a set of concentric outlines of its own shape, evenly
// spaced from the cell edge down to a tiny core, so neighbouring cells'
// outermost rings touch and the whole frame reads as one tessellation.
// The diamond-shaped corner voids where four cells meet hold small
// interstitial nested diamond sets, as in the reference — the frame
// fills edge to edge instead of showing bare ground at every grid
// intersection. Cell shapes are diamonds, right/left/up/down triangles
// and flat-top hexagons; some diamonds are rotated wide. One or two
// large cells are drawn entirely in the primary accent (the reference's
// red cell), one more cell in a secondary accent, some cells carry a
// solid secondary-accent core, and a few individual rings take accent
// colours — so all five palette colours are visibly present.
//
// This is a FULL standalone engine, deeper than the Genesis pattern
// "Nested Diamonds" (a uniform grid of identical diamond cells with
// uniform ring counts, one accent cell and a disc overlay): variable
// cell sizes with merges, four cell geometries with rotation, per-cell
// ring counts from cell size, multiple accent cells, solid accent
// cores, accent rings, and edge-cut cells.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Diamonds [diamonds] — every cell a tall diamond
//   Triangles [triangles] — every cell a triangle, point direction
//                          alternating by grid position
//   Hexagons [hexagons] — every cell a flat-top hexagon
//                          (diamond with top/bottom points cut flat)
//   Mixed    [mixed]    — diamonds, triangles and hexagons mixed
//                          per cell, seeded
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground fill; the lightest colour draws the outlines; the other three
// colours are accents ordered by saturation (most saturated first):
// the primary accent fills one or two whole accent cells, the second
// accent fills one cell plus some rings, the third accent fills solid
// cores and some rings. Accent cells/cores are chosen explicitly
// (never by chance alone), so every colour appears in every render.
// The reference look (dark ground, cream outlines, red accent cell)
// stays dominant.
//
// Aspect handling: cell size comes from the short edge, column/row
// counts adapt per axis, cell shapes are drawn from each cell's own
// width/height (rx from cell width, ry from cell height), so landscape
// and portrait both fill the frame with no stretching or cropping;
// no circles are used. Draw ops are count-bounded (cells capped by
// the grid, at most 12 rings per cell).
//
// Traits (exactly 4, real): Pattern (family), Palette, Cells
// (cells actually drawn), Rings (outline rings actually drawn).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'diamonds',  name: 'Diamonds' },
    { id: 'triangles', name: 'Triangles' },
    { id: 'hexagons',  name: 'Hexagons' },
    { id: 'mixed',     name: 'Mixed' }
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
  /* shape point offsets (unit rx/ry) for each cell geometry */
  function shapePoints(shape) {
    if (shape === 'triR') return [[-1, -1], [1, 0], [-1, 1]];
    if (shape === 'triL') return [[1, -1], [-1, 0], [1, 1]];
    if (shape === 'triU') return [[-1, 1], [0, -1], [1, 1]];
    if (shape === 'triD') return [[-1, -1], [0, 1], [1, -1]];
    if (shape === 'hex') return [[-0.45, -1], [0.45, -1], [1, 0], [0.45, 1], [-0.45, 1], [-1, 0]];
    return [[0, -1], [1, 0], [0, 1], [-1, 0]]; /* diamond */
  }
  function ringPath(ctx, cx, cy, rx, ry, pts, t) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var x = cx + pts[i][0] * rx * t, y = cy + pts[i][1] * ry * t;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['diamondnest'] = {
    id: 'diamondnest',
    name: 'DIAMOND NEST',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#23211D', '#E8E0C8', '#D94F30', '#E0A83C', '#5B84B8'];
      var paletteName = options.paletteName || 'DIAMOND NEST Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      var lw = Math.max(1, S * 0.0022);

      /* ---- variable grid: cell size from the short edge, grid
         extended half a cell past every frame edge so edge cells
         are cut by the frame ---- */
      var cs = S * (0.42 + rng() * 0.13);
      var nx = Math.max(2, Math.round((W + cs) / cs));
      var ny = Math.max(2, Math.round((H + cs) / cs));
      function splitSpan(span, n) {
        var wts = [], tot = 0, i;
        for (i = 0; i < n; i++) { wts.push(0.85 + rng() * 0.33); tot += wts[i]; }
        var bounds = [0];
        for (i = 0; i < n; i++) bounds.push(bounds[i] + span * wts[i] / tot);
        return bounds;
      }
      var xb = splitSpan(W + cs, nx), yb = splitSpan(H + cs, ny);
      var x0 = -cs / 2, y0 = -cs / 2;

      var grid = [];
      for (var gy = 0; gy < ny; gy++) {
        grid[gy] = [];
        for (var gx = 0; gx < nx; gx++) {
          grid[gy][gx] = {
            gx: gx, gy: gy,
            x0: x0 + xb[gx], x1: x0 + xb[gx + 1],
            y0: y0 + yb[gy], y1: y0 + yb[gy + 1],
            taken: false
          };
        }
      }
      /* merge pass: random adjacent pairs span two grid units */
      var order = [];
      for (var oy = 0; oy < ny; oy++) for (var ox = 0; ox < nx; ox++) order.push([ox, oy]);
      order = shuffle(rng, order);
      for (var oi = 0; oi < order.length; oi++) {
        var mx = order[oi][0], my = order[oi][1];
        var cell = grid[my][mx];
        if (cell.taken) continue;
        var roll = rng();
        if (roll < 0.16 && mx + 1 < nx && !grid[my][mx + 1].taken) {
          cell.x1 = grid[my][mx + 1].x1;
          grid[my][mx + 1].taken = true;
        } else if (roll < 0.28 && my + 1 < ny && !grid[my + 1][mx].taken) {
          cell.y1 = grid[my + 1][mx].y1;
          grid[my + 1][mx].taken = true;
        }
      }
      var cells = [];
      for (var cy = 0; cy < ny; cy++) {
        for (var cx = 0; cx < nx; cx++) {
          if (!grid[cy][cx].taken) cells.push(grid[cy][cx]);
        }
      }

      /* ---- per-cell geometry ---- */
      var MIXED_SHAPES = ['diamond', 'triR', 'triL', 'triU', 'triD', 'hex'];
      for (var ci = 0; ci < cells.length; ci++) {
        var cl = cells[ci];
        cl.cx = (cl.x0 + cl.x1) / 2;
        cl.cy = (cl.y0 + cl.y1) / 2;
        cl.rx = (cl.x1 - cl.x0) / 2;
        cl.ry = (cl.y1 - cl.y0) / 2;
        cl.area = (cl.x1 - cl.x0) * (cl.y1 - cl.y0);
        if (fam.id === 'diamonds') cl.shape = 'diamond';
        else if (fam.id === 'hexagons') cl.shape = 'hex';
        else if (fam.id === 'triangles') cl.shape = ((cl.gx + cl.gy) % 2 === 0) ? 'triR' : 'triL';
        else cl.shape = MIXED_SHAPES[Math.floor(rng() * MIXED_SHAPES.length)];
        if (cl.shape === 'diamond' && rng() < 0.18) {
          var tmp = cl.rx; cl.rx = cl.ry; cl.ry = tmp; /* wide diamond */
        }
        var minR = Math.min(cl.rx, cl.ry);
        cl.rings = Math.max(4, Math.min(12, Math.round(minR / (S * 0.016))));
        cl.pts = shapePoints(cl.shape);
      }

      /* ---- accent assignment (explicit, never by chance alone):
         1-2 largest cells in the primary accent, one other cell in
         the second accent, at least one solid core in the third ---- */
      var byArea = cells.slice().sort(function (a, b) { return b.area - a.area; });
      var accentPrimary = [byArea[0]];
      if (cells.length > 3 && rng() < 0.55) accentPrimary.push(byArea[1]);
      var accentSecondary = null;
      for (var si = 0; si < cells.length; si++) {
        if (cells[si] !== byArea[0] && cells[si] !== byArea[1]) { accentSecondary = cells[si]; break; }
      }
      /* cores must be visible: only cells whose centre is inside the
         frame (with margin) can carry one — an edge cell's centre
         can sit off-canvas, hiding its core entirely */
      var m = S * 0.05;
      var visibleCells = cells.filter(function (c) {
        return c.cx > m && c.cx < W - m && c.cy > m && c.cy < H - m;
      });
      var coreCells = shuffle(rng, visibleCells.length ? visibleCells : cells)
        .slice(0, Math.max(1, Math.round(cells.length * 0.25)));
      function isIn(arr, c) { for (var i = 0; i < arr.length; i++) if (arr[i] === c) return true; return false; }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = lw;

      var ringCount = 0;
      for (var di = 0; di < cells.length; di++) {
        var d = cells[di];
        var baseColour = P.line;
        if (isIn(accentPrimary, d)) baseColour = P.accents[0];
        else if (d === accentSecondary) baseColour = P.accents[1];
        for (var k = 1; k <= d.rings; k++) {
          var t = k / d.rings;
          ringPath(ctx, d.cx, d.cy, d.rx, d.ry, d.pts, t);
          var col = baseColour;
          if (baseColour === P.line) {
            /* a few individual rings take accent colours */
            var rr = rng();
            if (rr < 0.05) col = P.accents[1];
            else if (rr < 0.10) col = P.accents[2];
          }
          ctx.strokeStyle = col;
          ctx.stroke();
          ringCount++;
        }
        if (isIn(coreCells, d)) {
          /* solid accent core: the innermost two rings filled, so the
             core is a visible solid shape, not a hairline */
          ringPath(ctx, d.cx, d.cy, d.rx, d.ry, d.pts, 2 / d.rings);
          ctx.fillStyle = P.accents[2];
          ctx.fill();
        }
      }

      /* ---- interstitial nests: the corner voids where four cells
         meet are diamond-shaped gaps (a diamond inscribed in a
         rectangle covers only half of it). A small nested diamond
         set in each void fills the frame the way the reference
         does — small sets between the big ones. Skipped for the
         Hexagons family (hexagons already fill their rects) and
         wherever a merged cell covers the intersection. ---- */
      if (fam.id !== 'hexagons') {
        var diamondPts = shapePoints('diamond');
        for (var iy = 1; iy < ny; iy++) {
          for (var ix = 1; ix < nx; ix++) {
            var px = x0 + xb[ix], py = y0 + yb[iy];
            if (px < 0 || px > W || py < 0 || py > H) continue;
            /* skip where a merged cell touches the intersection: a
               merged cell's diamond is bigger than the grid bounds
               suggest, so a nest here would cross its rings */
            if (grid[iy - 1][ix - 1].taken || grid[iy - 1][ix].taken ||
                grid[iy][ix - 1].taken || grid[iy][ix].taken) continue;
            var covered = false;
            for (var ci2 = 0; ci2 < cells.length; ci2++) {
              var cc = cells[ci2];
              if (px > cc.x0 && px < cc.x1 && py > cc.y0 && py < cc.y1) { covered = true; break; }
            }
            if (covered) continue;
            var vrx = Math.min(xb[ix] - xb[ix - 1], xb[ix + 1] - xb[ix]) / 2 * 0.55;
            var vry = Math.min(yb[iy] - yb[iy - 1], yb[iy + 1] - yb[iy]) / 2 * 0.55;
            var vrings = 3 + Math.floor(rng() * 3);
            for (var vk = 1; vk <= vrings; vk++) {
              ringPath(ctx, px, py, vrx, vry, diamondPts, vk / vrings);
              ctx.strokeStyle = P.line;
              ctx.stroke();
              ringCount++;
            }
            if (rng() < 0.15) {
              ringPath(ctx, px, py, vrx, vry, diamondPts, 2 / vrings);
              ctx.fillStyle = P.accents[2];
              ctx.fill();
            }
          }
        }
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Cells', value: String(cells.length) },
          { name: 'Rings', value: String(ringCount) }
        ]
      };
    }
  };
})();
