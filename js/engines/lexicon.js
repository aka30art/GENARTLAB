// LEXICON — original monumental sign-language engine for GENARTLAB.
//
// Concept: a museum plate of an unknown script. One huge central glyph
// built from thick strokes, bars, arcs, wedges and dots on an invisible
// coarse grid, with smaller marginal glyphs and a segmented seal disc.
// Lots of negative space. The glyphs are invented by a seeded stroke
// grammar (vertical / horizontal / diagonal bars, semicircle arcs,
// triangular wedges, dots, small rings) with one consistent stroke-width
// ratio per piece and occasional mirror / rotational symmetry. They are
// NOT ASCII or cell-grid glyphs and not real letters of any alphabet:
// stroke lengths, positions and proportions vary continuously, every
// main glyph mixes curved and wedge/diagonal strokes with its bars, and
// no glyph is drawn from a character set or a fixed symbol library.
//
// Composition families (4):
//   Monogram — single dominant glyph, marginal glyphs down one side
//              (landscape/square) or in a row (portrait), corner seal.
//   Column   — vertical stack of glyphs; becomes a row in landscape.
//   Triptych — three framed glyph panels; panels stack in portrait.
//   Seal     — main glyph inside a large segmented ring seal, marginal
//              glyphs around it (sides in landscape, rows in portrait,
//              corners in square).
// Every piece also carries a segmented plinth rule under the composition
// and a thin plate frame, like an inscription plate.
//
// Palette roles (no hardcoded colours): lightest colour = paper ground
// filling the whole frame; darkest = main glyph ink; the remaining
// colours are accents colouring selected strokes, the marginal glyphs,
// the seal segments and the plinth rule. Each accent appears multiple
// times in every family (main-glyph accent strokes + seal segments +
// plinth segments), so all 5 palette colours are always visibly used.
//
// Aspect handling: glyph specs are generated aspect-independently, then
// each glyph's bounding box is fitted to its content rect per axis
// (proportions clamped so glyphs never stretch into ribbons); arcs, dots
// and rings are drawn as true circles with radius from the cell's short
// side at every ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7).
//
// Traits (exactly 4, real): Script (family), Palette, Strokes (actual
// number of strokes drawn for the principal glyph, mirror copies
// included), Seal % (seal disc/ring outer diameter as a percentage of
// the frame's short edge; small corner seal in Monogram/Column/
// Triptych, the large ring in Seal). Seeded rng only; flat hard-edged
// solid fills/strokes; no DOM, offscreen, gradients, text or fonts;
// bounded op counts (well under ~250 strokes per piece).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'monogram', name: 'Monogram' },
    { id: 'column',   name: 'Column' },
    { id: 'triptych', name: 'Triptych' },
    { id: 'seal',     name: 'Seal' }
  ];
  var GRID = [-0.38, -0.19, 0, 0.19, 0.38];

  /* ---------- colour helpers ---------- */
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
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ink = sorted[0];
    var paper = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [ink];
    return { paper: paper, ink: ink, accents: accents };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  /* ---------- glyph grammar ----------
     Local glyph space is [-0.5, 0.5] on both axes. A glyph is a list of
     strokes: bar {x1,y1,x2,y2}, arc {cx,cy,r,a0,a1} (semicircle),
     wedge {pts:[[x,y]x3]}, dot {cx,cy,r}, ring {cx,cy,r}; each with a
     resolved colour. Base strokes are generated, coloured, then expanded
     by the glyph's symmetry (mirror copies share the base colour). */

  function gridPt(rng) {
    return clamp(rng.pick(GRID) + rng.range(-0.035, 0.035), -0.44, 0.44);
  }

  function makeBar(rng, kind) {
    var cx = gridPt(rng), cy = gridPt(rng);
    var half = rng.range(0.15, 0.36), ang;
    if (kind === 'v') ang = Math.PI / 2 + rng.range(-0.06, 0.06);
    else if (kind === 'h') ang = rng.range(-0.06, 0.06);
    else ang = rng.pick([1, -1]) * rng.range(0.6, 1.05); /* diagonal */
    var dx = Math.cos(ang) * half, dy = Math.sin(ang) * half;
    return { type: 'bar', cx: cx, cy: cy,
             x1: clamp(cx - dx, -0.48, 0.48), y1: clamp(cy - dy, -0.48, 0.48),
             x2: clamp(cx + dx, -0.48, 0.48), y2: clamp(cy + dy, -0.48, 0.48) };
  }

  function makeArc(rng) {
    var r = rng.range(0.13, 0.26);
    var lim = 0.48 - r;
    var cx = clamp(gridPt(rng), -lim, lim), cy = clamp(gridPt(rng), -lim, lim);
    /* semicircle, cardinal orientation with continuous tilt */
    var a0 = rng.pick([0, Math.PI / 2, Math.PI, Math.PI * 1.5]) + rng.range(-0.35, 0.35);
    return { type: 'arc', cx: cx, cy: cy, r: r, a0: a0, a1: a0 + Math.PI };
  }

  function makeWedge(rng) {
    var cx = gridPt(rng), cy = gridPt(rng);
    var len = rng.range(0.20, 0.34), wid = rng.range(0.13, 0.24);
    var ang = rng.pick([0, Math.PI / 2, Math.PI, Math.PI * 1.5]) + rng.range(-0.3, 0.3);
    var ux = Math.cos(ang), uy = Math.sin(ang), vx = -uy, vy = ux;
    function pt(a, b) {
      return [clamp(cx + ux * a + vx * b, -0.48, 0.48),
              clamp(cy + uy * a + vy * b, -0.48, 0.48)];
    }
    return { type: 'wedge', cx: cx, cy: cy,
             pts: [pt(len / 2, 0), pt(-len / 2, wid / 2), pt(-len / 2, -wid / 2)] };
  }

  function makeDot(rng) {
    var r = rng.range(0.055, 0.10), lim = 0.48 - r;
    return { type: 'dot', r: r,
             cx: clamp(gridPt(rng), -lim, lim), cy: clamp(gridPt(rng), -lim, lim) };
  }

  function makeRing(rng) {
    var r = rng.range(0.11, 0.20), lim = 0.48 - r;
    return { type: 'ring', r: r,
             cx: clamp(gridPt(rng), -lim, lim), cy: clamp(gridPt(rng), -lim, lim) };
  }

  function makeStroke(rng, kind) {
    if (kind === 'arc') return makeArc(rng);
    if (kind === 'wedge') return makeWedge(rng);
    if (kind === 'dot') return makeDot(rng);
    if (kind === 'ring') return makeRing(rng);
    return makeBar(rng, kind);
  }

  /* spine architecture: the monumental backbone of the glyph */
  function makeSpine(rng) {
    var roll = rng();
    if (roll < 0.58) {           /* vertical spine */
      var x = rng.pick([-0.30, -0.15, 0, 0, 0.15, 0.30]) + rng.range(-0.02, 0.02);
      return { type: 'bar', cx: x, cy: 0, x1: x, y1: -0.46 + rng() * 0.10,
               x2: x, y2: 0.46 - rng() * 0.10 };
    }
    if (roll < 0.83) {           /* horizontal spine */
      var y = rng.pick([-0.30, -0.15, 0, 0, 0.15, 0.30]) + rng.range(-0.02, 0.02);
      return { type: 'bar', cx: 0, cy: y, x1: -0.46 + rng() * 0.10, y1: y,
               x2: 0.46 - rng() * 0.10, y2: y };
    }
    var s = rng() < 0.5 ? 1 : -1; /* diagonal spine */
    return { type: 'bar', cx: 0, cy: 0,
             x1: -0.38 * s, y1: -0.44, x2: 0.32 * s, y2: 0.44 };
  }

  function mirrorStroke(s, sym) {
    var m = { type: s.type, colour: s.colour };
    function tx(x, y) {
      if (sym === 'v') return [-x, y];
      if (sym === 'h') return [x, -y];
      return [-x, -y]; /* rotational */
    }
    if (s.type === 'bar') {
      var a = tx(s.x1, s.y1), b = tx(s.x2, s.y2);
      m.x1 = a[0]; m.y1 = a[1]; m.x2 = b[0]; m.y2 = b[1];
      m.cx = -s.cx; m.cy = sym === 'v' ? s.cy : -s.cy;
      if (sym === 'h') m.cx = s.cx;
    } else if (s.type === 'wedge') {
      m.pts = s.pts.map(function (p) { return tx(p[0], p[1]); });
      var c = tx(s.cx, s.cy); m.cx = c[0]; m.cy = c[1];
    } else {
      var d = tx(s.cx, s.cy); m.cx = d[0]; m.cy = d[1]; m.r = s.r;
      if (s.type === 'arc') {
        if (sym === 'v') { m.a0 = Math.PI - s.a1; m.a1 = Math.PI - s.a0; }
        else if (sym === 'h') { m.a0 = -s.a1; m.a1 = -s.a0; }
        else { m.a0 = s.a0 + Math.PI; m.a1 = s.a1 + Math.PI; }
      }
    }
    return m;
  }

  /* a stroke lying on the symmetry axis needs no mirror copy */
  function onAxis(s, sym) {
    var e = 0.02;
    if (s.type === 'bar') {
      if (sym === 'v') return Math.abs(s.x1) < e && Math.abs(s.x2) < e;
      if (sym === 'h') return Math.abs(s.y1) < e && Math.abs(s.y2) < e;
      return false;
    }
    if (sym === 'v' && Math.abs(s.cx) < e) {
      if (s.type === 'dot' || s.type === 'ring') return true;
      if (s.type === 'arc') {
        var mid = (s.a0 + s.a1) / 2;
        return Math.abs(Math.cos(mid)) < 0.25; /* dome/bowl centred on axis */
      }
    }
    if (sym === 'h' && Math.abs(s.cy) < e) {
      if (s.type === 'dot' || s.type === 'ring') return true;
      if (s.type === 'arc') {
        var mid2 = (s.a0 + s.a1) / 2;
        return Math.abs(Math.sin(mid2)) < 0.25;
      }
    }
    return false;
  }

  /* mode: 'main' | 'companion' | 'marginal' (colouring scheme) */
  function makeGlyph(rng, targetTotal, sym, mode, accentOffset, P) {
    var baseCount = sym === 'none' ? targetTotal
                                   : Math.max(3, Math.ceil(targetTotal / 2));
    var base = [makeSpine(rng)];
    /* forced mixture so no glyph reads as plain bars / a letter:
       a counter-bar, a curved stroke, a wedge-or-diagonal, then free. */
    var plan = [rng() < 0.5 ? 'h' : 'v',
                rng.pick(['arc', 'arc', 'ring', 'dot']),
                rng.pick(['wedge', 'd', 'wedge', 'd'])];
    var free = ['v', 'h', 'd', 'arc', 'wedge', 'dot', 'ring', 'v', 'h', 'arc'];
    while (plan.length < baseCount - 1) plan.push(rng.pick(free));
    for (var i = 0; i < baseCount - 1; i++) {
      var s = null;
      for (var attempt = 0; attempt < 12; attempt++) {
        s = makeStroke(rng, plan[i]);
        var crowded = false;
        for (var j = 0; j < base.length; j++) {
          var dx = s.cx - base[j].cx, dy = s.cy - base[j].cy;
          if (dx * dx + dy * dy < 0.14 * 0.14) { crowded = true; break; }
        }
        if (!crowded) break;
      }
      base.push(s);
    }
    /* colouring: spine stays ink; accent strokes spread through the rest */
    var n = base.length, k, idxs = {}, j2;
    if (mode === 'marginal') {
      for (j2 = 0; j2 < n; j2++) {
        base[j2].colour = j2 === 0 ? P.ink
          : (j2 === n - 1 && n > 3 ? pickC(P.accents, accentOffset + 1)
                                   : pickC(P.accents, accentOffset));
      }
    } else {
      k = Math.min(n - 1, Math.max(P.accents.length, Math.round(n * 0.38)));
      for (j2 = 0; j2 < k; j2++)
        idxs[1 + Math.floor(j2 * (n - 1) / k)] = j2;
      for (j2 = 0; j2 < n; j2++) {
        base[j2].colour = (j2 in idxs)
          ? pickC(P.accents, accentOffset + idxs[j2]) : P.ink;
      }
    }
    var strokes = [];
    for (var q = 0; q < n; q++) {
      strokes.push(base[q]);
      if (sym !== 'none' && !onAxis(base[q], sym))
        strokes.push(mirrorStroke(base[q], sym));
    }
    return { strokes: strokes, count: strokes.length };
  }

  function pickSymmetry(rng, mainGlyph) {
    var r = rng();
    if (mainGlyph) return r < 0.42 ? 'none' : (r < 0.78 ? 'v' : (r < 0.90 ? 'h' : 'rot'));
    return r < 0.68 ? 'none' : (r < 0.92 ? 'v' : 'rot');
  }

  /* ---------- drawing primitives (flat, hard-edged, solid) ---------- */
  function drawGlyph(ctx, glyph, cx, cy, w, h, strokeW) {
    var unit = Math.min(w, h);
    ctx.lineCap = 'butt';
    ctx.lineWidth = strokeW;
    for (var i = 0; i < glyph.strokes.length; i++) {
      var s = glyph.strokes[i];
      if (s.type === 'bar') {
        ctx.strokeStyle = s.colour;
        ctx.beginPath();
        ctx.moveTo(cx + s.x1 * w, cy + s.y1 * h);
        ctx.lineTo(cx + s.x2 * w, cy + s.y2 * h);
        ctx.stroke();
      } else if (s.type === 'arc' || s.type === 'ring') {
        ctx.strokeStyle = s.colour;
        ctx.beginPath();
        ctx.arc(cx + s.cx * w, cy + s.cy * h, s.r * unit,
                s.type === 'ring' ? 0 : s.a0,
                s.type === 'ring' ? Math.PI * 2 : s.a1);
        ctx.stroke();
      } else if (s.type === 'dot') {
        ctx.fillStyle = s.colour;
        ctx.beginPath();
        ctx.arc(cx + s.cx * w, cy + s.cy * h, s.r * unit, 0, Math.PI * 2);
        ctx.fill();
      } else { /* wedge */
        ctx.fillStyle = s.colour;
        ctx.beginPath();
        ctx.moveTo(cx + s.pts[0][0] * w, cy + s.pts[0][1] * h);
        ctx.lineTo(cx + s.pts[1][0] * w, cy + s.pts[1][1] * h);
        ctx.lineTo(cx + s.pts[2][0] * w, cy + s.pts[2][1] * h);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  /* segmented seal ring: every accent appears at least twice, ink between */
  function drawSealRing(ctx, cx, cy, diameter, P, startAngle, ringW) {
    var seq = [];
    for (var rep = 0; rep < 3; rep++) {
      for (var a = 0; a < P.accents.length; a++) seq.push(P.accents[a]);
      seq.push(P.ink);
    }
    var n = seq.length, step = Math.PI * 2 / n, gap = step * 0.20;
    ctx.lineCap = 'butt';
    ctx.lineWidth = ringW;
    for (var i = 0; i < n; i++) {
      ctx.strokeStyle = seq[i];
      ctx.beginPath();
      ctx.arc(cx, cy, diameter / 2 - ringW / 2,
              startAngle + i * step + gap / 2,
              startAngle + (i + 1) * step - gap / 2);
      ctx.stroke();
    }
  }

  /* small corner seal: paper disc stamping over the plate, ring, tiny glyph */
  function drawSmallSeal(ctx, cx, cy, diameter, P, startAngle, tinyGlyph, strokeFactor) {
    ctx.fillStyle = P.paper;
    ctx.beginPath();
    ctx.arc(cx, cy, diameter / 2, 0, Math.PI * 2);
    ctx.fill();
    drawSealRing(ctx, cx, cy, diameter, P, startAngle, diameter * 0.10);
    var cell = diameter * 0.60;
    drawGlyph(ctx, tinyGlyph, cx, cy, cell, cell, cell * strokeFactor);
  }

  /* segmented plinth rule: each accent at least twice, varied lengths */
  function drawPlinth(ctx, x0, x1, y, height, P, rng, align) {
    var seq = [];
    for (var rep = 0; rep < 2; rep++)
      for (var a = 0; a < P.accents.length; a++) seq.push(P.accents[a]);
    seq.push(P.ink); seq.push(P.ink);
    /* seeded shuffle */
    for (var i = seq.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)), t = seq[i]; seq[i] = seq[j]; seq[j] = t;
    }
    var weights = seq.map(function () { return rng.range(0.55, 1.7); });
    var totalW = weights.reduce(function (a2, b) { return a2 + b; }, 0);
    var span = (x1 - x0) * rng.range(0.38, 0.72);
    var gap = height * 0.9;
    var usable = span - gap * (seq.length - 1);
    var x = align < 0 ? x0 : (align > 0 ? x1 - span : (x0 + x1 - span) / 2);
    for (var s2 = 0; s2 < seq.length; s2++) {
      var w = usable * weights[s2] / totalW;
      ctx.fillStyle = seq[s2];
      ctx.fillRect(x, y, w, height);
      x += w + gap;
    }
  }

  /* fit a glyph cell of seeded proportion into an available rect */
  function fitCell(availW, availH, prop) {
    var aspect = clamp(availW / availH, 0.68, 1.32) * prop;
    var h = Math.min(availH, availW / aspect);
    return { w: h * aspect, h: h };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['lexicon'] = {
    id: 'lexicon',
    name: 'LEXICON',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F2EDE3', '#171717', '#B3402A', '#2563A8', '#C99700'];
      var paletteName = options.paletteName || 'LEXICON Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }
      var P = buildRoles(palette);
      var accentStart = Math.floor(rng() * P.accents.length);

      /* ---- piece spec: generated before any aspect-dependent layout ---- */
      var strokeFactor = rng.range(0.075, 0.125); /* stroke width / cell short side */
      var prop = rng.range(0.88, 1.12);           /* glyph proportion seed */
      var flip = rng() < 0.5 ? -1 : 1;
      var align = rng.pick([-1, 0, 0, 1]);
      var sealAngle = rng() * Math.PI * 2;
      var marginalCount = rng.int(3, 6);
      var columnCount = rng.int(3, 5);
      var smallSealFrac = rng.range(0.14, 0.23);  /* of short edge */
      var bigSealFrac = rng.range(0.68, 0.86);    /* of short edge */
      var mainGlyph = makeGlyph(rng, rng.int(7, 12), pickSymmetry(rng, true),
                                'main', accentStart, P);
      var companions = [], marginals = [], i;
      for (i = 0; i < 4; i++)
        companions.push(makeGlyph(rng, rng.int(6, 10), pickSymmetry(rng, false),
                                  'companion', accentStart + i + 1, P));
      for (i = 0; i < 6; i++)
        marginals.push(makeGlyph(rng, rng.int(3, 6), pickSymmetry(rng, false),
                                 'marginal', accentStart + i, P));

      /* ---- plate geometry ---- */
      var W = width, H = height, S = Math.min(W, H);
      var margin = S * 0.075;
      var plinthY = H - S * 0.082, plinthH = Math.max(2, S * 0.016);
      var cx0 = margin, cx1 = W - margin;
      var cy0 = margin, cy1 = plinthY - S * 0.05;
      var contentW = cx1 - cx0, contentH = cy1 - cy0;
      var sealDiameter = smallSealFrac * S;

      ctx.save();
      ctx.fillStyle = P.paper;
      ctx.fillRect(0, 0, W, H);
      /* thin plate frame */
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = Math.max(1.5, S * 0.0045);
      ctx.strokeRect(S * 0.038, S * 0.038, W - S * 0.076, H - S * 0.076);
      drawPlinth(ctx, cx0, cx1, plinthY, plinthH, P, rng, align);

      function glyphIn(glyph, cx, cy, availW, availH) {
        var cell = fitCell(availW, availH, prop);
        drawGlyph(ctx, glyph, cx, cy, cell.w, cell.h,
                  Math.min(cell.w, cell.h) * strokeFactor);
        return cell;
      }
      function marginalRow(count, y, cellSize, offset) {
        for (var m = 0; m < count; m++) {
          var x = cx0 + contentW * (m + 0.5) / count;
          drawGlyph(ctx, marginals[(offset + m) % marginals.length], x, y,
                    cellSize, cellSize, cellSize * strokeFactor);
        }
      }
      function marginalColumn(count, x, cellSize, offset) {
        for (var m = 0; m < count; m++) {
          var y = cy0 + contentH * (m + 0.5) / count;
          drawGlyph(ctx, marginals[(offset + m) % marginals.length], x, y,
                    cellSize, cellSize, cellSize * strokeFactor);
        }
      }

      if (fam.id === 'monogram') {
        var sideMode = W >= H * 0.92; /* landscape & square: side column */
        if (sideMode) {
          var stripW = S * 0.21;
          var stripX = flip < 0 ? cx0 + stripW / 2 : cx1 - stripW / 2;
          var mainX0 = flip < 0 ? cx0 + stripW : cx0;
          var mainX1 = flip < 0 ? cx1 : cx1 - stripW;
          glyphIn(mainGlyph, (mainX0 + mainX1) / 2, (cy0 + cy1) / 2,
                  (mainX1 - mainX0) * 0.94, contentH * 0.94);
          var cellS = Math.min(stripW * 0.74, contentH / marginalCount * 0.74);
          marginalColumn(marginalCount, stripX, cellS, 0);
          drawSmallSeal(ctx, flip < 0 ? cx1 - sealDiameter * 0.32
                                      : cx0 + sealDiameter * 0.32,
                        cy1 - sealDiameter * 0.30, sealDiameter, P, sealAngle,
                        marginals[5], strokeFactor);
        } else { /* portrait: marginal row across the top */
          var stripH = S * 0.20;
          glyphIn(mainGlyph, W / 2, (cy0 + stripH + cy1) / 2,
                  contentW * 0.94, (contentH - stripH) * 0.94);
          var cellP = Math.min(stripH * 0.74, contentW / marginalCount * 0.74);
          marginalRow(marginalCount, cy0 + stripH / 2, cellP, 0);
          drawSmallSeal(ctx, flip < 0 ? cx1 - sealDiameter * 0.32
                                      : cx0 + sealDiameter * 0.32,
                        cy1 - sealDiameter * 0.30, sealDiameter, P, sealAngle,
                        marginals[5], strokeFactor);
        }
      } else if (fam.id === 'column') {
        var n = columnCount, mid = Math.floor(n / 2);
        var glyphs = [], ci = 0;
        for (i = 0; i < n; i++)
          glyphs.push(i === mid ? mainGlyph : companions[ci++]);
        var landscape = W > H * 1.12;
        for (i = 0; i < n; i++) {
          var gx, gy, slotW, slotH;
          if (landscape) { /* column becomes a row */
            slotW = contentW / n; slotH = contentH;
            gx = cx0 + slotW * (i + 0.5); gy = (cy0 + cy1) / 2;
          } else {
            slotW = contentW; slotH = contentH / n;
            gx = W / 2; gy = cy0 + slotH * (i + 0.5);
          }
          glyphIn(glyphs[i], gx, gy, slotW * 0.88, slotH * 0.88);
          if (i < n - 1) { /* divider dot between glyphs */
            ctx.fillStyle = pickC(P.accents, accentStart + i);
            ctx.beginPath();
            if (landscape) ctx.arc(cx0 + slotW * (i + 1), gy, S * 0.014, 0, Math.PI * 2);
            else ctx.arc(gx, cy0 + slotH * (i + 1), S * 0.014, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        /* two tiny marginal glyphs in the free corners, seal opposite */
        var tiny = S * 0.105;
        drawGlyph(ctx, marginals[0], cx0 + tiny * 0.55, cy0 + tiny * 0.55,
                  tiny, tiny, tiny * strokeFactor);
        drawGlyph(ctx, marginals[1], cx0 + tiny * 0.55, cy1 - tiny * 0.55,
                  tiny, tiny, tiny * strokeFactor);
        drawSmallSeal(ctx, cx1 - sealDiameter * 0.32, cy1 - sealDiameter * 0.30,
                      sealDiameter, P, sealAngle, marginals[5], strokeFactor);
      } else if (fam.id === 'triptych') {
        var stack = H > W * 1.12; /* portrait: panels stack */
        var gap = S * 0.032;
        var panelGlyphs = [companions[0], mainGlyph, companions[1]];
        for (i = 0; i < 3; i++) {
          var pw, ph, px, py;
          if (stack) {
            pw = contentW; ph = (contentH - gap * 2) / 3;
            px = cx0; py = cy0 + i * (ph + gap);
          } else {
            pw = (contentW - gap * 2) / 3; ph = contentH;
            px = cx0 + i * (pw + gap); py = cy0;
          }
          ctx.strokeStyle = P.ink;
          ctx.lineWidth = Math.max(1.5, S * 0.005);
          ctx.strokeRect(px, py, pw, ph);
          /* accent tick on each panel's top edge */
          ctx.fillStyle = pickC(P.accents, accentStart + i);
          ctx.fillRect(px + pw * 0.08, py - S * 0.008, pw * 0.22, S * 0.016);
          glyphIn(panelGlyphs[i], px + pw / 2, py + ph / 2, pw * 0.80, ph * 0.80);
          /* tiny marginal glyph in the panel corner */
          var tCell = Math.min(pw, ph) * 0.17;
          drawGlyph(ctx, marginals[i], px + pw - tCell * 0.62, py + ph - tCell * 0.62,
                    tCell, tCell, tCell * strokeFactor);
        }
        /* seal stamps over the composition's lower edge, centred
           (middle panel in a row, bottom panel when stacked) */
        drawSmallSeal(ctx, W / 2, cy1 - sealDiameter * 0.18, sealDiameter, P,
                      sealAngle, marginals[5], strokeFactor);
      } else { /* seal */
        var d = Math.min(bigSealFrac * S, contentW, contentH * 0.98);
        sealDiameter = d;
        var scx = W / 2, scy = (cy0 + cy1) / 2;
        /* marginal glyphs around the ring, placed per axis */
        var mCell = S * 0.125;
        if (W > H * 1.15) { /* side columns in the wide fields */
          var leftX = (cx0 + (scx - d / 2)) / 2, rightX = (cx1 + (scx + d / 2)) / 2;
          var half = Math.ceil(marginalCount / 2);
          marginalColumn(half, leftX, Math.min(mCell, (scx - d / 2 - cx0) * 0.8), 0);
          marginalColumn(marginalCount - half, rightX,
                         Math.min(mCell, (cx1 - scx - d / 2) * 0.8), half);
        } else if (H > W * 1.15) { /* rows above and below */
          var topY = (cy0 + (scy - d / 2)) / 2, botY = (cy1 + (scy + d / 2)) / 2;
          var half2 = Math.ceil(marginalCount / 2);
          marginalRow(half2, topY, Math.min(mCell, (scy - d / 2 - cy0) * 0.8), 0);
          marginalRow(marginalCount - half2, botY,
                      Math.min(mCell, (cy1 - scy - d / 2) * 0.8), half2);
        } else { /* square: corners */
          var corners = [[cx0 + mCell * 0.55, cy0 + mCell * 0.55],
                         [cx1 - mCell * 0.55, cy0 + mCell * 0.55],
                         [cx0 + mCell * 0.55, cy1 - mCell * 0.55],
                         [cx1 - mCell * 0.55, cy1 - mCell * 0.55]];
          for (i = 0; i < Math.min(marginalCount, 4); i++)
            drawGlyph(ctx, marginals[i], corners[i][0], corners[i][1],
                      mCell, mCell, mCell * strokeFactor);
        }
        /* the great ring, inner hairline ring with accent dots, main glyph */
        drawSealRing(ctx, scx, scy, d, P, sealAngle, d * 0.055);
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(1.5, S * 0.005);
        ctx.beginPath();
        ctx.arc(scx, scy, d * 0.365, 0, Math.PI * 2);
        ctx.stroke();
        for (i = 0; i < P.accents.length * 2; i++) {
          var da = sealAngle + i * Math.PI * 2 / (P.accents.length * 2);
          ctx.fillStyle = pickC(P.accents, accentStart + i);
          ctx.beginPath();
          ctx.arc(scx + Math.cos(da) * d * 0.365, scy + Math.sin(da) * d * 0.365,
                  Math.max(2, d * 0.016), 0, Math.PI * 2);
          ctx.fill();
        }
        glyphIn(mainGlyph, scx, scy, d * 0.60, d * 0.60);
      }

      ctx.restore();
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Script', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Strokes', value: String(mainGlyph.count) },
          { name: 'Seal %', value: Math.round(sealDiameter / S * 100) + '%' }
        ]
      };
    }
  };
})();
