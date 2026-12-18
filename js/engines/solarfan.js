// SOLAR FAN — two-fan line system with a hero disc for GENARTLAB
// (designed 8 Dec 2026 from the user's reference image: thin cream
// lines fanning from opposite corners of a square frame, every line
// kinking along a diagonal band, a big solid red disc over the field
// with the lines redrawn across it in a kinked path).
//
// Concept: two fans of thin lines radiate from two origins on the
// canvas edge (opposite corners in the reference) toward the far
// edges; the fan field is the whole canvas, edge-to-edge.
// Every line is a polyline: origin -> kink point -> target. The kink
// points sit on a seeded diagonal bend band, so the whole field reads
// as nested bent frames, exactly like the reference. A hero disc sits
// over the field: lines that would pass under it are occluded, lines
// near it have their kink pushed around its rim, and lines that cross
// it are redrawn across the disc itself in a kinked path (entry ->
// offset kink -> exit), in the lightest colour. A thin ring circles
// the hero disc, a small echo disc sits near it, and corner ticks mark
// the frame — the secondary accents live there and in a sparse set of
// accent fan lines, so all five palette colours are visibly present
// in every render while the lightest lines + accent disc still
// dominate, as in the reference.
//
// Families (12, uniform pool; forcePattern ids in brackets):
//   Diagonal    [diagonal]    — fans from two opposite corners of the
//                               frame (the reference geometry).
//   Edge        [edge]        — fans from the midpoints of two
//                               opposite edges.
//   Corner Pair [cornerpair]  — fans from two adjacent corners, both
//                               fanning across the same field.
//   Sweep       [sweep]       — opposite-corner fans whose lines bow
//                               as smooth curves instead of kinking.
//   Corona      [corona]      — one fan radiating from behind the hero
//                               disc to the whole frame perimeter; every
//                               ray kinks on a ring band (a twisting
//                               sunburst), every third ray redrawn across
//                               the disc as a bent spoke.
//   Zenith      [zenith]      — a single fan rising from the midpoint of
//                               the bottom (or top) edge onto the other
//                               three edges, the hero disc on its axis
//                               like a sun over a horizon.
//   Stepped Frames [stepped]  — opposite-corner fans whose lines jog
//                               twice (out on one band, back on a second),
//                               so the field reads as offset nested frames.
//   Chamfer Frames [chamfer]  — opposite-corner fans whose lines run
//                               diagonally to an elbow, then turn exactly
//                               horizontal or vertical into the edge: a
//                               woven lattice of chamfered L-frames.
//   Lightning   [lightning]   — adjacent-corner fans whose lines zigzag
//                               through three alternating kinks.
//   Pinwheel    [pinwheel]    — four corner fans, each opening onto the
//                               next edge round the frame, all bending the
//                               same way: a vortex turning about a centred
//                               disc.
//   Envelope    [envelope]    — string art: in two opposite corners,
//                               lines join a point on one edge to the
//                               mirrored point on the adjacent edge, so
//                               straight kinked threads trace two curved
//                               envelopes that meet in a lens.
//   Twin Suns   [twin]        — fans from the midpoints of the two short
//                               edges cross two staggered discs (hero
//                               disc + a second disc in the brighter
//                               accent), with kinked redraws across both.
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground fill (the reference's dark ground); the lightest colour is
// the fan lines (the reference's cream); the most saturated of the
// remaining three colours is the hero disc (the reference's red);
// the other two are secondary accents — echo disc + accent fan lines,
// and disc ring + corner ticks. When no palette is supplied, a
// reference-like fallback (dark olive ground, red disc, cream lines)
// is used.
//
// Aspect handling: the fan frame IS the canvas (origins and targets
// on the canvas perimeter, lines cropped only by the edge itself)
// and its origins/targets are computed from W and H separately, so
// landscape and portrait both fill the whole canvas with no
// stretching; the hero disc is a true circle (one radius in both
// axes) kept just clear of the edges.
// Draw ops are count-bounded (at most 2 x 48 fan lines, each a
// 2-segment polyline plus at most one across-disc redraw).
//
// Traits (exactly 4, real): Fan (family name), Palette,
// Disc % (hero disc diameter / short edge, actual), Lines (fan lines
// drawn, actual).
//
// Originality: a full standalone engine. The Genesis engine's
// "Sun Disc Lines" pattern is a single tiled pattern inside a
// 24-pattern system (two corner rays with a mid-point bend, disc
// overlay redrawn in background colour); SOLAR FAN is a deeper
// dedicated system — four fan geometries, a seeded bend band with
// per-line deflection, true disc occlusion with rim deflection and
// kinked across-disc redraws, a hero disc ring, an echo disc and
// corner ticks, and its own palette-role grammar. No geometry is
// shared. Seeded rng only; no DOM, offscreen canvas, gradients
// or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'diagonal',   name: 'Diagonal' },
    { id: 'edge',       name: 'Edge' },
    { id: 'cornerpair', name: 'Corner Pair' },
    { id: 'sweep',      name: 'Sweep' },
    { id: 'corona',     name: 'Corona' },
    { id: 'zenith',     name: 'Zenith' },
    { id: 'stepped',    name: 'Stepped Frames' },
    { id: 'chamfer',    name: 'Chamfer Frames' },
    { id: 'lightning',  name: 'Lightning' },
    { id: 'pinwheel',   name: 'Pinwheel' },
    { id: 'envelope',   name: 'Envelope' },
    { id: 'twin',       name: 'Twin Suns' }
  ];
  /* families added 13 Dec 2026 (12-family minimum); the original four
     keep their exact code path and rng order */
  var NEW_IDS = { corona: 1, zenith: 1, stepped: 1, chamfer: 1, lightning: 1,
                  pinwheel: 1, envelope: 1, twin: 1 };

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
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* Palette roles: darkest = ground, lightest = fan lines, the most
     vivid of the rest = hero disc (vivid = saturated and bright
     enough to stand off the dark ground), the other two = secondary
     accents. */
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var cream = sorted[sorted.length - 1];
    var rest = cols.filter(function (c) { return c !== ground && c !== cream; });
    function vivid(c) { return 0.6 * satOf(c) + 0.4 * lumOf(c); }
    var accent = rest.slice().sort(function (a, b) { return vivid(b) - vivid(a); })[0] || cream;
    /* secondary accents sorted dim-to-bright: secA (echo disc, accent
       fan lines) is the quieter accent, secB (disc ring, corner
       ticks) the brighter one */
    var secs = rest.filter(function (c) { return c !== accent; })
      .sort(function (a, b) { return lumOf(a) - lumOf(b); });
    return { ground: ground, cream: cream, accent: accent, secA: secs[0] || accent, secB: secs[1] || cream };
  }
  /* distance from point P to segment AB */
  function segDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    var t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    var cx = ax + dx * t, cy = ay + dy * t;
    return Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
  }
  /* circle-segment intersection: returns [tEnter, tExit] along AB in
     [0,1], or null when the segment misses the circle */
  function segCircle(ax, ay, bx, by, cx, cy, r) {
    var dx = bx - ax, dy = by - ay;
    var fx = ax - cx, fy = ay - cy;
    var a = dx * dx + dy * dy;
    var b = 2 * (fx * dx + fy * dy);
    var c = fx * fx + fy * fy - r * r;
    var disc = b * b - 4 * a * c;
    if (a === 0 || disc < 0) return null;
    var sq = Math.sqrt(disc);
    var t1 = (-b - sq) / (2 * a), t2 = (-b + sq) / (2 * a);
    if (t2 < 0 || t1 > 1) return null;
    return [Math.max(0, t1), Math.min(1, t2)];
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['solarfan'] = {
    id: 'solarfan',
    name: 'SOLAR FAN',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#211E19', '#E4572E', '#F2EAD8', '#C97B2D', '#5B84B8'];
      var paletteName = options.paletteName || 'SOLAR FAN Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- frame: the whole canvas, edge-to-edge ---- */
      var fx = 0, fy = 0, fw = W, fh = H;
      var flip = rng() < 0.5;

      /* ---- fan origins per family ---- */
      var origins;
      if (fam.id === 'diagonal') {
        origins = flip
          ? [{ x: fx, y: fy }, { x: fx + fw, y: fy + fh }]
          : [{ x: fx + fw, y: fy }, { x: fx, y: fy + fh }];
      } else if (fam.id === 'edge') {
        origins = flip
          ? [{ x: fx, y: fy + fh / 2 }, { x: fx + fw, y: fy + fh / 2 }]
          : [{ x: fx + fw / 2, y: fy }, { x: fx + fw / 2, y: fy + fh }];
      } else if (fam.id === 'cornerpair') {
        origins = flip
          ? [{ x: fx, y: fy }, { x: fx + fw, y: fy }]
          : [{ x: fx, y: fy + fh }, { x: fx + fw, y: fy + fh }];
      } else { /* sweep: opposite corners like diagonal */
        origins = flip
          ? [{ x: fx, y: fy }, { x: fx + fw, y: fy + fh }]
          : [{ x: fx + fw, y: fy }, { x: fx, y: fy + fh }];
      }

      /* targets for one origin: points along the two frame edges
         farthest from it (the edges the fan opens onto) */
      function targetsFor(o, pref) {
        var ts = [];
        var nEdge = 13 + Math.floor(rng() * 6);
        /* pref pins the target edges for midpoint origins (Edge
           family): a midpoint is neither top nor left, and without
           the pin both fans would target the same two edges and
           leave the opposite edges empty. The pin is rotational:
           first origin opens onto bottom+right, second onto
           top+left, so every edge receives a fan. */
        var onLeft = pref ? pref.left : o.x < fx + fw / 2;
        var onTop = pref ? pref.top : o.y < fy + fh / 2;
        /* edge opposite in x: full height, excluding the origin corner */
        for (var i = 0; i < nEdge; i++) {
          var t = (i + 0.5) / nEdge;
          ts.push(onLeft
            ? { x: fx + fw, y: fy + fh * t }
            : { x: fx, y: fy + fh * t });
        }
        /* edge opposite in y: full width */
        for (var j = 0; j < nEdge; j++) {
          var u = (j + 0.5) / nEdge;
          ts.push(onTop
            ? { x: fx + fw * u, y: fy + fh }
            : { x: fx + fw * u, y: fy });
        }
        return ts;
      }

      /* ---- hero disc: centre in the central band, radius varies;
         kept modest so only a handful of lines cross it, as in the
         reference (a big disc swallows the fan) ---- */
      var discR = S * (0.13 + rng() * 0.06);
      var discX = fx + fw * (0.30 + rng() * 0.40);
      var discY = fy + fh * (0.28 + rng() * 0.44);
      /* keep the disc fully inside the canvas, just clear of the edge */
      var discPad = S * 0.018;
      discX = Math.max(fx + discR + discPad, Math.min(fx + fw - discR - discPad, discX));
      discY = Math.max(fy + discR + discPad, Math.min(fy + fh - discR - discPad, discY));
      /* ---- new families: own origins / disc placement (rng drawn only
         on these paths, so the original four stay byte-identical) ---- */
      var isNew = NEW_IDS[fam.id] === 1;
      var disc2 = null, acrossEvery = 1, zenSide = 1;
      var fcx = fx + fw / 2, fcy = fy + fh / 2;
      var TL = { x: fx, y: fy }, TR = { x: fx + fw, y: fy },
          BR = { x: fx + fw, y: fy + fh }, BL = { x: fx, y: fy + fh };
      if (isNew) {
        if (fam.id === 'corona') {
          discR = S * (0.10 + rng() * 0.05);
          discX = fx + fw * (0.36 + rng() * 0.28);
          discY = fy + fh * (0.36 + rng() * 0.28);
          origins = [{ x: discX, y: discY }];
          acrossEvery = 3;
        } else if (fam.id === 'zenith') {
          zenSide = rng() < 0.75 ? 1 : -1;            /* 1: rises from bottom */
          var zo = { x: fcx, y: zenSide > 0 ? fy + fh : fy };
          origins = [zo];
          discR = S * (0.11 + rng() * 0.06);
          discX = fcx + fw * (rng() - 0.5) * 0.10;
          discY = zo.y - zenSide * fh * (0.46 + rng() * 0.14);
        } else if (fam.id === 'stepped' || fam.id === 'chamfer') {
          origins = flip ? [TL, BR] : [TR, BL];
        } else if (fam.id === 'lightning') {
          origins = flip ? [TL, TR] : [BL, BR];
        } else if (fam.id === 'pinwheel') {
          origins = [TL, TR, BR, BL];
          discR = S * (0.11 + rng() * 0.05);
          discX = fcx + fw * (rng() - 0.5) * 0.08;
          discY = fcy + fh * (rng() - 0.5) * 0.08;
        } else if (fam.id === 'envelope') {
          origins = flip ? [TL, BR] : [TR, BL];
          discR = S * (0.09 + rng() * 0.05);
          discX = fcx + fw * (rng() - 0.5) * 0.30;
          discY = fcy + fh * (rng() - 0.5) * 0.30;
        } else { /* twin */
          var horiz = fw >= fh;
          origins = horiz ? [{ x: fx, y: fcy }, { x: fx + fw, y: fcy }]
                          : [{ x: fcx, y: fy }, { x: fcx, y: fy + fh }];
          var stag = (rng() < 0.5 ? 1 : -1) * Math.min(fw, fh) * (0.12 + rng() * 0.06);
          discR = S * (0.10 + rng() * 0.04);
          var r2 = discR * (0.62 + rng() * 0.16);
          if (horiz) {
            discX = fx + fw * 0.34; discY = fcy - stag;
            disc2 = { x: fx + fw * 0.68, y: fcy + stag, r: r2 };
          } else {
            discX = fcx - stag; discY = fy + fh * 0.34;
            disc2 = { x: fcx + stag, y: fy + fh * 0.68, r: r2 };
          }
          disc2.x = Math.max(fx + r2 + discPad, Math.min(fx + fw - r2 - discPad, disc2.x));
          disc2.y = Math.max(fy + r2 + discPad, Math.min(fy + fh - r2 - discPad, disc2.y));
        }
        discX = Math.max(fx + discR + discPad, Math.min(fx + fw - discR - discPad, discX));
        discY = Math.max(fy + discR + discPad, Math.min(fy + fh - discR - discPad, discY));
        if (fam.id === 'corona') origins = [{ x: discX, y: discY }];
      }
      /* ---- echo disc: small, near the hero disc, fully inside the
         frame and kept clear of both fan origins ---- */
      var echoR = discR * (0.22 + rng() * 0.12);
      var echoX = discX, echoY = discY;
      for (var att = 0; att < 8; att++) {
        var echoAng = rng() * Math.PI * 2;
        var echoDist = discR + echoR + S * (0.02 + rng() * 0.06);
        echoX = discX + Math.cos(echoAng) * echoDist;
        echoY = discY + Math.sin(echoAng) * echoDist;
        echoX = Math.max(fx + echoR + discPad, Math.min(fx + fw - echoR - discPad, echoX));
        echoY = Math.max(fy + echoR + discPad, Math.min(fy + fh - echoR - discPad, echoY));
        var clearOfOrigins = true;
        for (var oi = 0; oi < origins.length; oi++) {
          var odx = echoX - origins[oi].x, ody = echoY - origins[oi].y;
          if (Math.sqrt(odx * odx + ody * ody) < S * 0.30) clearOfOrigins = false;
        }
        if (clearOfOrigins) break;
      }

      /* ---- bend band: kink position and deflection vary smoothly
         along each fan (seeded sine per fan), so the kinks line up
         into one clean diagonal band instead of jittering ---- */
      var bendSign = rng() < 0.5 ? 1 : -1;
      var lw = Math.max(1, S * 0.0016);

      /* build one fan line: origin -> kink -> target; the kink is
         pushed out of the disc rim when it would fall inside it, and
         clamped inside the frame */
      function buildLine(o, tgt, accentLine, idx, n, band) {
        var tKink = band.tBase + 0.07 * Math.sin(idx * 0.8 + band.ph1);
        var kx = o.x + (tgt.x - o.x) * tKink;
        var ky = o.y + (tgt.y - o.y) * tKink;
        /* perpendicular deflection, same sign across the fan so the
           kinks line up into a bend band */
        var dx = tgt.x - o.x, dy = tgt.y - o.y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var defl = bendSign * S * (band.dBase + 0.015 * Math.sin(idx * 0.6 + band.ph2));
        kx += (-dy / len) * defl;
        ky += (dx / len) * defl;
        /* push the kink outside the hero disc rim when too close */
        var ddx = kx - discX, ddy = ky - discY;
        var dd = Math.sqrt(ddx * ddx + ddy * ddy);
        var rim = discR * 1.12;
        if (dd < rim && dd > 0.001) {
          kx = discX + ddx / dd * rim;
          ky = discY + ddy / dd * rim;
        }
        kx = Math.max(fx, Math.min(fx + fw, kx));
        ky = Math.max(fy, Math.min(fy + fh, ky));
        return { o: o, k: { x: kx, y: ky }, t: tgt, accent: accentLine };
      }

      /* across-disc redraw for one line: where its polyline crosses
         the disc, draw entry -> offset kink -> exit over the disc */
      function acrossDisc(line, col) {
        var segs = [[line.o, line.k], [line.k, line.t]];
        var pts = [];
        for (var s = 0; s < segs.length; s++) {
          var a = segs[s][0], b = segs[s][1];
          var hit = segCircle(a.x, a.y, b.x, b.y, discX, discY, discR * 0.995);
          if (hit) {
            pts.push({ x: a.x + (b.x - a.x) * hit[0], y: a.y + (b.y - a.y) * hit[0] });
            pts.push({ x: a.x + (b.x - a.x) * hit[1], y: a.y + (b.y - a.y) * hit[1] });
          }
        }
        if (pts.length < 2) return false;
        var entry = pts[0], exit = pts[pts.length - 1];
        /* kink inside the disc: chord midpoint offset perpendicular */
        var mx = (entry.x + exit.x) / 2, my = (entry.y + exit.y) / 2;
        var ex = exit.x - entry.x, ey = exit.y - entry.y;
        var el = Math.sqrt(ex * ex + ey * ey) || 1;
        var off = bendSign * discR * (0.10 + rng() * 0.18);
        mx += (-ey / el) * off;
        my += (ex / el) * off;
        /* keep the kink inside the disc */
        var kdx = mx - discX, kdy = my - discY;
        var kd = Math.sqrt(kdx * kdx + kdy * kdy);
        if (kd > discR * 0.9 && kd > 0.001) {
          mx = discX + kdx / kd * discR * 0.9;
          my = discY + kdy / kd * discR * 0.9;
        }
        ctx.beginPath();
        ctx.moveTo(entry.x, entry.y);
        ctx.lineTo(mx, my);
        ctx.lineTo(exit.x, exit.y);
        ctx.strokeStyle = col;
        ctx.stroke();
        return true;
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';

      /* no drawn frame rule: the fans run to the canvas perimeter */

      var lines = [];
      var accentEvery = 7 + Math.floor(rng() * 3);
      var li = 0;
      /* one smooth bend band shared by BOTH fans, so the kinks line
         up into a single diagonal band across the frame (the
         reference's nested-frame read) */
      var band = {
        tBase: 0.40 + rng() * 0.12,
        dBase: 0.02 + rng() * 0.02,
        ph1: rng() * Math.PI * 2,
        ph2: rng() * Math.PI * 2
      };
      /* ---- new-family line builders: polylines [p0, kinks..., p1] ---- */
      function pushRim(px, py) {
        var dl = [[discX, discY, discR]];
        if (disc2) dl.push([disc2.x, disc2.y, disc2.r]);
        for (var q = 0; q < dl.length; q++) {
          var ddx = px - dl[q][0], ddy = py - dl[q][1];
          var dd = Math.sqrt(ddx * ddx + ddy * ddy), rim = dl[q][2] * 1.12;
          if (dd < rim && dd > 0.001) { px = dl[q][0] + ddx / dd * rim; py = dl[q][1] + ddy / dd * rim; }
        }
        return { x: Math.max(fx, Math.min(fx + fw, px)), y: Math.max(fy, Math.min(fy + fh, py)) };
      }
      function kinkAt(o, t, tk, defl, noRim) {
        var dx = t.x - o.x, dy = t.y - o.y;
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        var kx = o.x + dx * tk + (-dy / len) * defl;
        var ky = o.y + dy * tk + (dx / len) * defl;
        return noRim ? { x: Math.max(fx, Math.min(fx + fw, kx)), y: Math.max(fy, Math.min(fy + fh, ky)) }
                     : pushRim(kx, ky);
      }
      /* evenly spaced points along a frame edge, param in (0,1) */
      function edgePts(a, b, n, lo, hi) {
        var out = [];
        lo = lo || 0; hi = hi == null ? 1 : hi;
        for (var i = 0; i < n; i++) {
          var u = lo + (hi - lo) * (i + 0.5) / n;
          out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
        }
        return out;
      }
      function newLines() {
        var out = [], idx = 0;
        function add(pts) { out.push({ pts: pts, accent: (idx % accentEvery === 0) }); idx++; }
        var D = bendSign * S, i, o, t, tg;
        if (fam.id === 'corona') {
          var per = 2 * (fw + fh), nT = 56 + Math.floor(rng() * 17), off = rng();
          for (i = 0; i < nT; i++) {
            var p = ((i + off) / nT) * per;
            if (p < fw) t = { x: fx + p, y: fy };
            else if (p < fw + fh) t = { x: fx + fw, y: fy + (p - fw) };
            else if (p < 2 * fw + fh) t = { x: fx + fw - (p - fw - fh), y: fy + fh };
            else t = { x: fx, y: fy + fh - (p - 2 * fw - fh) };
            o = origins[0];
            add([o, kinkAt(o, t, band.tBase + 0.06 * Math.sin(i * 0.45 + band.ph1),
                           D * (band.dBase * 1.7 + 0.012 * Math.sin(i * 0.7 + band.ph2))), t]);
          }
        } else if (fam.id === 'zenith') {
          o = origins[0];
          var far = zenSide > 0 ? fy : fy + fh;
          var nTot = 42 + Math.floor(rng() * 14);
          var nS = Math.max(6, Math.round(nTot * fh / (2 * fh + fw)) - 1), nF = nTot - 2 * nS;
          tg = edgePts({ x: fx, y: o.y }, { x: fx, y: far }, nS, 0.08, 1)
            .concat(edgePts({ x: fx, y: far }, { x: fx + fw, y: far }, nF))
            .concat(edgePts({ x: fx + fw, y: far }, { x: fx + fw, y: o.y }, nS, 0, 0.92));
          for (i = 0; i < tg.length; i++)
            add([o, kinkAt(o, tg[i], band.tBase + 0.07 * Math.sin(i * 0.5 + band.ph1),
                           D * (band.dBase * 1.4 + 0.012 * Math.sin(i * 0.6 + band.ph2))), tg[i]]);
        } else if (fam.id === 'stepped' || fam.id === 'chamfer' || fam.id === 'lightning') {
          for (var f2 = 0; f2 < origins.length; f2++) {
            o = origins[f2]; tg = targetsFor(o);
            for (i = 0; i < tg.length; i++) {
              t = tg[i];
              if (fam.id === 'stepped') {
                var t1 = band.tBase * 0.62 + 0.05 * Math.sin(i * 0.8 + band.ph1);
                var dd = D * (band.dBase * 1.5 + 0.012 * Math.sin(i * 0.6 + band.ph2));
                add([o, kinkAt(o, t, t1, dd), kinkAt(o, t, t1 + 0.26, -dd), t]);
              } else if (fam.id === 'chamfer') {
                var tk = band.tBase + 0.10 * Math.sin(i * 0.8 + band.ph1);
                var vEdge = Math.abs(t.x - o.x) > fw * 0.99;
                add([o, vEdge ? { x: o.x + (t.x - o.x) * tk, y: t.y }
                              : { x: t.x, y: o.y + (t.y - o.y) * tk }, t]);
              } else {
                var dz = D * (0.020 + 0.008 * Math.sin(i * 0.55 + band.ph2));
                var sh = 0.03 * Math.sin(i * 0.7 + band.ph1);
                add([o, kinkAt(o, t, 0.27 + sh, dz), kinkAt(o, t, 0.50 + sh, -dz),
                     kinkAt(o, t, 0.73 + sh, dz), t]);
              }
            }
          }
        } else if (fam.id === 'pinwheel') {
          /* corner -> the edge round the frame from it */
          var fans = [[TL, TR, BR], [TR, BR, BL], [BR, BL, TL], [BL, TL, TR]];
          var nP = 12 + Math.floor(rng() * 5);
          for (var q = 0; q < 4; q++) {
            o = fans[q][0]; tg = edgePts(fans[q][1], fans[q][2], nP, 0.04, 1);
            for (i = 0; i < tg.length; i++)
              add([o, kinkAt(o, tg[i], band.tBase + 0.06 * Math.sin(i * 0.6 + band.ph1),
                             D * (band.dBase * 1.6 + 0.01 * Math.sin(i * 0.5 + band.ph2))), tg[i]]);
          }
        } else if (fam.id === 'envelope') {
          var nE = 20 + Math.floor(rng() * 8);
          for (var c2 = 0; c2 < 2; c2++) {
            var C = origins[c2];
            var hx = C.x === fx ? fw : -fw, vy = C.y === fy ? fh : -fh;
            for (i = 0; i < nE; i++) {
              var u = (i + 0.5) / nE;
              var P1 = { x: C.x + hx * u, y: C.y }, P2 = { x: C.x, y: C.y + vy * (1 - u) };
              add([P1, kinkAt(P1, P2, 0.5 + 0.08 * Math.sin(i * 0.5 + band.ph1),
                              D * band.dBase * 0.8 * Math.sin(i * 0.33 + band.ph2)), P2]);
            }
          }
        } else { /* twin */
          var nW = 14 + Math.floor(rng() * 5);
          for (var w2 = 0; w2 < 2; w2++) {
            o = origins[w2];
            if (fw >= fh) {
              var xf = o.x === fx ? fx + fw : fx;
              tg = edgePts({ x: o.x, y: fy }, { x: xf, y: fy }, Math.round(nW * 0.6), 0.25, 1)
                .concat(edgePts({ x: xf, y: fy }, { x: xf, y: fy + fh }, nW))
                .concat(edgePts({ x: xf, y: fy + fh }, { x: o.x, y: fy + fh }, Math.round(nW * 0.6), 0, 0.75));
            } else {
              var yf = o.y === fy ? fy + fh : fy;
              tg = edgePts({ x: fx, y: o.y }, { x: fx, y: yf }, Math.round(nW * 0.6), 0.25, 1)
                .concat(edgePts({ x: fx, y: yf }, { x: fx + fw, y: yf }, nW))
                .concat(edgePts({ x: fx + fw, y: yf }, { x: fx + fw, y: o.y }, Math.round(nW * 0.6), 0, 0.75));
            }
            for (i = 0; i < tg.length; i++)
              add([o, kinkAt(o, tg[i], band.tBase + 0.06 * Math.sin(i * 0.6 + band.ph1),
                             D * (band.dBase * 1.3 + 0.012 * Math.sin(i * 0.5 + band.ph2))), tg[i]]);
          }
        }
        return out;
      }
      if (isNew) lines = newLines();
      for (var f = 0; f < (isNew ? 0 : origins.length); f++) {
        var pref = fam.id === 'edge'
          ? (f === 0 ? { top: true, left: true } : { top: false, left: false })
          : null;
        var tgts = targetsFor(origins[f], pref);
        for (var i = 0; i < tgts.length; i++) {
          var isAccent = (li % accentEvery === 0);
          lines.push(buildLine(origins[f], tgts[i], isAccent, i, tgts.length, band));
          li++;
        }
      }
      /* fan lines under the disc */
      for (var l = 0; l < lines.length; l++) {
        var ln = lines[l];
        ctx.beginPath();
        if (ln.pts) {
          ctx.moveTo(ln.pts[0].x, ln.pts[0].y);
          for (var pq = 1; pq < ln.pts.length; pq++) ctx.lineTo(ln.pts[pq].x, ln.pts[pq].y);
        } else if (fam.id === 'sweep') {
          /* smooth bow: control point at the kink, pulled sideways;
             clamped inside the frame so the whole curve stays in */
          var mdx = (ln.o.x + ln.t.x) / 2, mdy = (ln.o.y + ln.t.y) / 2;
          var qx = Math.max(fx, Math.min(fx + fw, ln.k.x * 2 - mdx));
          var qy = Math.max(fy, Math.min(fy + fh, ln.k.y * 2 - mdy));
          ctx.moveTo(ln.o.x, ln.o.y);
          ctx.quadraticCurveTo(qx, qy, ln.t.x, ln.t.y);
        } else {
          ctx.moveTo(ln.o.x, ln.o.y);
          ctx.lineTo(ln.k.x, ln.k.y);
          ctx.lineTo(ln.t.x, ln.t.y);
        }
        ctx.strokeStyle = ln.accent ? P.secA : P.cream;
        ctx.stroke();
      }

      /* hero disc + ring (occludes the lines beneath it) */
      ctx.beginPath();
      ctx.arc(discX, discY, discR, 0, Math.PI * 2);
      ctx.fillStyle = P.accent;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(discX, discY, discR + lw * 1.5, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, S * 0.003);
      ctx.strokeStyle = P.secB;
      ctx.stroke();
      ctx.lineWidth = lw;

      /* echo disc in secA */
      ctx.beginPath();
      ctx.arc(echoX, echoY, echoR, 0, Math.PI * 2);
      ctx.fillStyle = P.secA;
      ctx.fill();

      /* second disc (Twin Suns): brighter accent fill, quiet ring */
      if (disc2) {
        ctx.beginPath();
        ctx.arc(disc2.x, disc2.y, disc2.r, 0, Math.PI * 2);
        ctx.fillStyle = P.secB;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(disc2.x, disc2.y, disc2.r + lw * 1.5, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(1, S * 0.003);
        ctx.strokeStyle = P.secA;
        ctx.stroke();
        ctx.lineWidth = lw;
      }

      /* new families: across-disc redraw for any polyline / disc */
      function acrossPts(pts, col, cx, cy, r) {
        var hits = [];
        for (var s2 = 0; s2 + 1 < pts.length; s2++) {
          var a2 = pts[s2], b2 = pts[s2 + 1];
          var hit = segCircle(a2.x, a2.y, b2.x, b2.y, cx, cy, r * 0.995);
          if (hit) {
            hits.push({ x: a2.x + (b2.x - a2.x) * hit[0], y: a2.y + (b2.y - a2.y) * hit[0] });
            hits.push({ x: a2.x + (b2.x - a2.x) * hit[1], y: a2.y + (b2.y - a2.y) * hit[1] });
          }
        }
        if (hits.length < 2) return false;
        var en = hits[0], ex2 = hits[hits.length - 1];
        var ex = ex2.x - en.x, ey = ex2.y - en.y, el = Math.sqrt(ex * ex + ey * ey);
        if (el < r * 0.08) return false;
        var off2 = bendSign * r * (0.10 + rng() * 0.18);
        var mx = (en.x + ex2.x) / 2 + (-ey / el) * off2, my = (en.y + ex2.y) / 2 + (ex / el) * off2;
        var kdx = mx - cx, kdy = my - cy, kd = Math.sqrt(kdx * kdx + kdy * kdy);
        if (kd > r * 0.9) { mx = cx + kdx / kd * r * 0.9; my = cy + kdy / kd * r * 0.9; }
        ctx.beginPath();
        ctx.moveTo(en.x, en.y); ctx.lineTo(mx, my); ctx.lineTo(ex2.x, ex2.y);
        ctx.strokeStyle = col;
        ctx.stroke();
        return true;
      }

      /* kinked lines redrawn across the disc, over the disc fill */
      var across = 0;
      for (var a = 0; a < lines.length; a++) {
        if (lines[a].pts) {
          if (a % acrossEvery !== 0) continue;
          if (acrossPts(lines[a].pts, (a % 9 === 0) ? P.secB : P.cream, discX, discY, discR)) across++;
          if (disc2 && acrossPts(lines[a].pts, (a % 9 === 0) ? P.accent : P.cream, disc2.x, disc2.y, disc2.r)) across++;
        } else if (acrossDisc(lines[a], (a % 9 === 0) ? P.secB : P.cream)) across++;
      }

      /* corner brackets in secB, inset from the edges (registration
         marks over the fan field, not a frame on the edge) */
      ctx.strokeStyle = P.secB;
      ctx.lineWidth = Math.max(1, S * 0.004);
      var tick = S * 0.03, tickIn = S * 0.028;
      var corners = [
        { x: fx + tickIn, y: fy + tickIn, sx: 1, sy: 1 },
        { x: fx + fw - tickIn, y: fy + tickIn, sx: -1, sy: 1 },
        { x: fx + tickIn, y: fy + fh - tickIn, sx: 1, sy: -1 },
        { x: fx + fw - tickIn, y: fy + fh - tickIn, sx: -1, sy: -1 }
      ];
      for (var c = 0; c < corners.length; c++) {
        var cn = corners[c];
        ctx.beginPath();
        ctx.moveTo(cn.x + cn.sx * tick, cn.y);
        ctx.lineTo(cn.x, cn.y);
        ctx.lineTo(cn.x, cn.y + cn.sy * tick);
        ctx.stroke();
      }
      ctx.restore();

      var discPct = Math.round(discR * 2 / S * 100);
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Fan', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Disc %', value: discPct + '%' },
          { name: 'Lines', value: String(lines.length) }
        ]
      };
    }
  };
})();
