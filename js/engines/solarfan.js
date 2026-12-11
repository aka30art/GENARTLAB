// SOLAR FAN — two-fan line system with a hero disc for GENARTLAB
// (designed 8 Dec 2026 from the user's reference image: thin cream
// lines fanning from opposite corners of a square frame, every line
// kinking along a diagonal band, a big solid red disc over the field
// with the lines redrawn across it in a kinked path).
//
// Concept: two fans of thin lines radiate from two origins on the
// frame (opposite corners in the reference) toward the far edges.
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
// Families (4, uniform pool; forcePattern ids in brackets):
//   Diagonal    [diagonal]    — fans from two opposite corners of the
//                               frame (the reference geometry).
//   Edge        [edge]        — fans from the midpoints of two
//                               opposite edges.
//   Corner Pair [cornerpair]  — fans from two adjacent corners, both
//                               fanning across the same field.
//   Sweep       [sweep]       — opposite-corner fans whose lines bow
//                               as smooth curves instead of kinking.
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
// Aspect handling: the fan frame is inset from the canvas edges and
// its origins/targets are computed from W and H separately, so
// landscape and portrait both fill the frame with no stretching or
// cropping; the hero disc is a true circle (one radius in both axes).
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
    { id: 'sweep',      name: 'Sweep' }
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

      /* ---- frame: inset square-ish field, like the reference ---- */
      var m = S * 0.07;
      var fx = m, fy = m, fw = W - m * 2, fh = H - m * 2;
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
      function targetsFor(o) {
        var ts = [];
        var nEdge = 13 + Math.floor(rng() * 6);
        var onLeft = o.x < fx + fw / 2, onTop = o.y < fy + fh / 2;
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
      /* keep the disc fully inside the frame */
      discX = Math.max(fx + discR, Math.min(fx + fw - discR, discX));
      discY = Math.max(fy + discR, Math.min(fy + fh - discR, discY));
      /* ---- echo disc: small, near the hero disc, fully inside the
         frame and kept clear of both fan origins ---- */
      var echoR = discR * (0.22 + rng() * 0.12);
      var echoX = discX, echoY = discY;
      for (var att = 0; att < 8; att++) {
        var echoAng = rng() * Math.PI * 2;
        var echoDist = discR + echoR + S * (0.02 + rng() * 0.06);
        echoX = discX + Math.cos(echoAng) * echoDist;
        echoY = discY + Math.sin(echoAng) * echoDist;
        echoX = Math.max(fx + echoR, Math.min(fx + fw - echoR, echoX));
        echoY = Math.max(fy + echoR, Math.min(fy + fh - echoR, echoY));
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

      /* thin frame, lightest at low alpha */
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = P.cream;
      ctx.strokeRect(fx, fy, fw, fh);
      ctx.globalAlpha = 1;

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
      for (var f = 0; f < origins.length; f++) {
        var tgts = targetsFor(origins[f]);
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
        if (fam.id === 'sweep') {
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

      /* kinked lines redrawn across the disc, over the disc fill */
      var across = 0;
      for (var a = 0; a < lines.length; a++) {
        if (acrossDisc(lines[a], (a % 9 === 0) ? P.secB : P.cream)) across++;
      }

      /* corner ticks in secB */
      ctx.strokeStyle = P.secB;
      ctx.lineWidth = Math.max(1, S * 0.004);
      var tick = S * 0.03;
      var corners = [
        { x: fx, y: fy, sx: 1, sy: 1 },
        { x: fx + fw, y: fy, sx: -1, sy: 1 },
        { x: fx, y: fy + fh, sx: 1, sy: -1 },
        { x: fx + fw, y: fy + fh, sx: -1, sy: -1 }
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
