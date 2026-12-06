// FOLDLINE — original folded-beam sculpture engine for GENARTLAB.
//
// Concept: one monumental folded beam / ribbon sculpture built from
// joined trapezoidal plates along a deliberate polyline path, with sharp
// architectural turns, huge negative space on a deep gallery wall, a
// flat offset shadow silhouette, sparse registration ticks, and one
// eclipse disc interrupting the beam. It is deliberately NOT a squiggle
// or flow line: the beam is thick, faceted and plate-built, with visible
// seams between plates and faceted elbow plates at every turn.
//
// Composition families (4):
//   Orbit  — beam loops around a focal void, leaving a gap in the loop
//   Fold   — zigzag folded beam crossing the frame
//   Ascent — rising stepped beam: long runs, sharp rises
//   Return — beam exits and re-enters the frame / U-turn composition
//
// Palette roles (5-colour universal palettes): darkest colour = ground
// (deep gallery wall; still the ground even if the palette has no truly
// dark colour), lightest colour = flat offset shadow silhouette, eclipse
// disc and registration ticks (the contrast role), and the three middle
// colours cycle across the plate faces so every accent appears on
// multiple plates. No non-palette colours, no alpha, no gradients:
// flat hard-edged colour only.
//
// Aspect handling: path points are defined in (u, v) space where u runs
// along the frame's long axis and v along its short axis, then mapped
// onto the content rect of the actual frame. Portrait frames therefore
// get a more vertical path (u runs bottom-to-top), landscape frames a
// horizontal one. Plate thickness, shadow offset, tick size and disc
// diameter all derive from the short edge, so nothing is stretched or
// cropped and the eclipse disc is always a true circle.
//
// Traits (exactly 4, real): Form (family name), Palette, Tension %
// (drives turn amplitude / loop irregularity / step height / U-turn
// separation and plate-width variation), Eclipse % (disc diameter as a
// percentage of the short edge). Seeded rng only, no DOM,
// bounded op counts (a few hundred draw calls at any size).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'orbit',  name: 'Orbit' },
    { id: 'fold',   name: 'Fold' },
    { id: 'ascent', name: 'Ascent' },
    { id: 'return', name: 'Return' }
  ];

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
    var ground = sorted[0];                       /* darkest = gallery wall */
    var light = sorted[sorted.length - 1];        /* lightest = shadow/disc */
    var accents = sorted.slice(1, sorted.length - 1); /* middle colours */
    if (!accents.length) accents = [light === ground ? ground : light];
    return { ground: ground, light: light, accents: accents };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }

  /* ---------- path families, in (u, v) space ----------
     u: 0..1 along the long axis, v: 0..1 along the short axis.
     Each returns { pts: [[u,v],...], disc: [u,v], taperStart, taperEnd }
     where disc is the eclipse-disc anchor. Tension t (0..1) is a real
     geometry driver in every family. */
  function famOrbit(rng, t, um) {
    var cu = 0.5 + (rng() - 0.5) * 0.06;
    var cv = 0.5 + (rng() - 0.5) * 0.06;
    var ru = (0.5 - um) * (0.82 + rng() * 0.10);   /* spans the long axis */
    var rv = 0.35 * (0.82 + rng() * 0.10);         /* spans the short axis */
    var n = 7 + Math.floor(rng() * 3);             /* 7-9 plates runs */
    var arc = (300 + rng() * 42 + t * 12) * Math.PI / 180; /* gap in loop */
    var start = rng() * Math.PI * 2;
    var dir = rng() < 0.5 ? -1 : 1;
    var pts = [];
    for (var i = 0; i < n; i++) {
      var a = start + dir * arc * i / (n - 1);
      var rf = 1 + (rng() - 0.5) * (0.05 + t * 0.14); /* tension: irregularity */
      pts.push([cu + Math.cos(a) * ru * rf, cv + Math.sin(a) * rv * rf]);
    }
    var mid = start + dir * arc * (0.38 + rng() * 0.24);
    return {
      pts: pts,
      /* disc sits in the focal void, overlapping the beam's inner edge */
      disc: [cu + Math.cos(mid) * ru * 0.60, cv + Math.sin(mid) * rv * 0.60],
      taperStart: true, taperEnd: true
    };
  }

  function famFold(rng, t, um) {
    var n = 6 + Math.floor(rng() * 2);             /* 6-7 vertices */
    var amp = Math.min(0.32, 0.19 + t * 0.12 + rng() * 0.03);
    var side = rng() < 0.5 ? -1 : 1;
    var drift = (rng() - 0.5) * 0.12;              /* centreline slope */
    var pts = [];
    for (var i = 0; i < n; i++) {
      var f = i / (n - 1);
      var u = um + (1 - 2 * um) * f + (i > 0 && i < n - 1 ? (rng() - 0.5) * 0.035 : 0);
      var v = 0.5 + drift * (f - 0.5) + side * amp * (i % 2 === 0 ? 1 : -1)
            + (rng() - 0.5) * 0.05;
      pts.push([u, Math.max(0.17, Math.min(0.83, v))]);
    }
    var di = 2 + Math.floor(rng() * (n - 4));      /* an interior vertex */
    var dv = pts[di][1] + (0.5 - pts[di][1]) * 0.35; /* pulled to centre */
    return { pts: pts, disc: [pts[di][0], dv], taperStart: true, taperEnd: true };
  }

  function famAscent(rng, t, um) {
    var steps = 3 + Math.floor(rng() * 2);         /* 3-4 landings */
    var rise = 0.28 + t * 0.17 + rng() * 0.04;     /* total climb in v */
    var v0 = 0.5 + rise / 2 + (rng() - 0.5) * 0.04;
    var span = 1 - 2 * um;
    var runs = [], total = 0, rises = [], riseTotal = 0, i;
    for (i = 0; i < steps; i++) {
      runs.push(0.7 + rng() * 0.7); total += runs[i];
      rises.push(0.8 + rng() * 0.45); riseTotal += rises[i];
    }
    var pts = [[um, v0]];
    var u = um, v = v0;
    for (i = 0; i < steps; i++) {
      var runU = span * 0.82 * runs[i] / total;
      u += runU;
      pts.push([u, v + (rng() - 0.5) * 0.015]);    /* landing */
      var riseU = span * 0.18 / steps * (0.55 + rng() * 0.45);
      u += riseU;
      v -= rise * rises[i] / riseTotal;          /* sharp rise */
      pts.push([Math.min(u, 1 - um), v]);
    }
    var top = pts[pts.length - 2];
    return {
      pts: pts,
      disc: [top[0] - 0.02, top[1] - 0.07],        /* overlapping the summit */
      taperStart: true, taperEnd: true
    };
  }

  function famReturn(rng, t, um) {
    var sep = 0.24 + t * 0.18 + rng() * 0.04;      /* U-turn separation */
    var cv = 0.5 + (rng() - 0.5) * 0.08;
    var v1 = cv - sep / 2, v2 = cv + sep / 2;
    var pts, disc;
    if (rng() < 0.5) {
      /* exits the far edge, turns outside the frame, re-enters */
      pts = [
        [-0.07, v1 + (rng() - 0.5) * 0.06],
        [0.34 + rng() * 0.16, v1],
        [1.07, v1 - rng() * 0.05],
        [1.07, v2 + rng() * 0.04],
        [0.48 + rng() * 0.16, v2],
        [-0.07, v2 + (rng() - 0.5) * 0.06]
      ];
      disc = [0.58 + rng() * 0.14, v1 + sep * 0.30];
    } else {
      /* hairpin U-turn inside the frame */
      var hx = 0.78 + rng() * 0.08;
      pts = [
        [-0.07, v1 + (rng() - 0.5) * 0.05],
        [0.26 + rng() * 0.14, v1],
        [hx - 0.14, v1 + sep * 0.10],
        [hx, cv],
        [hx - 0.14, v2 - sep * 0.10],
        [0.30 + rng() * 0.14, v2],
        [-0.07, v2 + (rng() - 0.5) * 0.05]
      ];
      disc = [hx - 0.10, cv];
    }
    return { pts: pts, disc: disc, taperStart: false, taperEnd: false };
  }

  var PATHS = { orbit: famOrbit, fold: famFold, ascent: famAscent, return: famReturn };

  /* ---------- plate construction ---------- */
  function poly(ctx, pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  /* Build the plate list (trapezoids) and elbow list (hexagonal joint
     plates) in pixel space. Each plate: {corners, colourIndex}.
     Colours cycle the accents, so with 18+ plates every accent lands on
     multiple plates. Width factors form a seeded random walk, so plate
     widths vary continuously and neighbouring plates share an edge
     width — joined plates, not separate blocks. */
  function buildBeam(ptsPx, half, seam, rng, t, accentCount, taperStart, taperEnd) {
    var segs = [], totalLen = 0, i, j;
    for (i = 0; i < ptsPx.length - 1; i++) {
      var dx = ptsPx[i + 1][0] - ptsPx[i][0];
      var dy = ptsPx[i + 1][1] - ptsPx[i][1];
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      segs.push({ x: ptsPx[i][0], y: ptsPx[i][1], dx: dx / len, dy: dy / len, len: len });
      totalLen += len;
    }
    var desired = Math.max(18, accentCount * 5) + Math.floor(rng() * 7);
    var plateLen = totalLen / desired;
    var counts = segs.map(function (s) { return Math.max(1, Math.round(s.len / plateLen)); });
    var totalPlates = counts.reduce(function (a, b) { return a + b; }, 0);

    var factors = [1];
    for (i = 1; i <= totalPlates; i++) {
      var f = factors[i - 1] + (rng() - 0.5) * (0.10 + t * 0.18);
      f += (1 - f) * 0.18;                          /* mean reversion */
      factors.push(Math.max(0.78, Math.min(1.16, f)));
    }
    if (taperStart) { factors[0] *= 0.60; if (factors[1]) factors[1] *= 0.86; }
    if (taperEnd) {
      factors[totalPlates] *= 0.60;
      if (factors[totalPlates - 1]) factors[totalPlates - 1] *= 0.86;
    }

    var colourOff = Math.floor(rng() * accentCount);
    var plates = [], idx = 0;
    for (i = 0; i < segs.length; i++) {
      var s = segs[i], nx = -s.dy, ny = s.dx;
      for (j = 0; j < counts[i]; j++) {
        var a0 = s.len * j / counts[i] + seam / 2;
        var a1 = s.len * (j + 1) / counts[i] - seam / 2;
        if (a1 <= a0) { a0 = s.len * j / counts[i]; a1 = s.len * (j + 1) / counts[i]; }
        var w0 = half * factors[idx], w1 = half * factors[idx + 1];
        var ax = s.x + s.dx * a0, ay = s.y + s.dy * a0;
        var bx = s.x + s.dx * a1, by = s.y + s.dy * a1;
        plates.push({
          corners: [
            [ax + nx * w0, ay + ny * w0],
            [bx + nx * w1, by + ny * w1],
            [bx - nx * w1, by - ny * w1],
            [ax - nx * w0, ay - ny * w0]
          ],
          colourIndex: colourOff + idx
        });
        idx++;
      }
    }

    /* Faceted elbow plates at interior vertices: elongated hexagons
       aligned to the turn bisector, slightly wider than the beam so the
       joint reads as a joined, folded plate. */
    var elbows = [];
    for (i = 1; i < ptsPx.length - 1; i++) {
      var din = segs[i - 1], dout = segs[i];
      var bx2 = din.dx + dout.dx, by2 = din.dy + dout.dy;
      var bl = Math.sqrt(bx2 * bx2 + by2 * by2);
      if (bl < 0.25) { bx2 = -din.dy; by2 = din.dx; bl = 1; } /* hairpin */
      bx2 /= bl; by2 /= bl;
      var px = -by2, py = bx2, cx = ptsPx[i][0], cy = ptsPx[i][1];
      var A = half * 1.16, B = half * 0.99;
      elbows.push({
        corners: [
          [cx + bx2 * A, cy + by2 * A],
          [cx + bx2 * A * 0.45 + px * B, cy + by2 * A * 0.45 + py * B],
          [cx - bx2 * A * 0.45 + px * B, cy - by2 * A * 0.45 + py * B],
          [cx - bx2 * A, cy - by2 * A],
          [cx - bx2 * A * 0.45 - px * B, cy - by2 * A * 0.45 - py * B],
          [cx + bx2 * A * 0.45 - px * B, cy + by2 * A * 0.45 - py * B]
        ],
        colourIndex: colourOff + i * 2 + 1
      });
    }
    return { plates: plates, elbows: elbows };
  }

  function drawBeam(ctx, beam, offsetX, offsetY, colourFor, seamColour, seamWidth) {
    var i, pts;
    for (i = 0; i < beam.plates.length; i++) {
      pts = beam.plates[i].corners.map(function (p) { return [p[0] + offsetX, p[1] + offsetY]; });
      poly(ctx, pts);
      ctx.fillStyle = colourFor(beam.plates[i].colourIndex);
      ctx.fill();
    }
    for (i = 0; i < beam.elbows.length; i++) {
      pts = beam.elbows[i].corners.map(function (p) { return [p[0] + offsetX, p[1] + offsetY]; });
      poly(ctx, pts);
      ctx.fillStyle = colourFor(beam.elbows[i].colourIndex);
      ctx.fill();
      if (seamColour) {
        ctx.strokeStyle = seamColour;
        ctx.lineWidth = seamWidth;
        ctx.stroke();
      }
    }
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['foldline'] = {
    id: 'foldline',
    name: 'FOLDLINE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'FOLDLINE Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      var W = width, H = height;
      var S = Math.min(W, H), L = Math.max(W, H);
      var portrait = H > W;
      var P = buildRoles(palette);

      var tension = rng();                          /* 0..1, real driver */
      var um = Math.max(0.055, Math.min(0.16, 0.15 * S / L)); /* u margin */
      var path = PATHS[fam.id](rng, tension, um);

      function mapUV(uv) {
        /* u along long axis (bottom-to-top in portrait), v along short */
        if (portrait) return [uv[1] * W, (1 - uv[0]) * H];
        return [uv[0] * W, uv[1] * H];
      }
      var ptsPx = path.pts.map(mapUV);

      var half = S * (0.052 + rng() * 0.018 + tension * 0.008);
      var seam = Math.max(1.5, S * 0.007);
      var beam = buildBeam(ptsPx, half, seam, rng, tension,
                           P.accents.length, path.taperStart, path.taperEnd);

      /* flat offset shadow silhouette, diagonal, seeded direction */
      var shMag = S * (0.038 + rng() * 0.028);
      var shRatio = 0.6 + rng() * 0.8;
      var shNorm = Math.sqrt(1 + shRatio * shRatio);
      var shX = (rng() < 0.5 ? -1 : 1) * shMag / shNorm;
      var shY = (rng() < 0.5 ? -1 : 1) * shMag * shRatio / shNorm;

      /* eclipse disc: diameter from the short edge, true circle */
      var discD = S * (0.20 + rng() * 0.18);
      var discR = discD / 2;
      var discC = mapUV(path.disc);
      discC[0] = Math.max(discR * 0.72, Math.min(W - discR * 0.72, discC[0]));
      discC[1] = Math.max(discR * 0.72, Math.min(H - discR * 0.72, discC[1]));
      var ringColour = pickC(P.accents, Math.floor(rng() * P.accents.length));

      var tickCount = 7 + Math.floor(rng() * 7);    /* 7-13 sparse ticks */
      var ticks = [];
      for (i = 0; i < tickCount; i++) {
        var side = Math.floor(rng() * 4);
        var along = 0.06 + rng() * 0.88;
        var inset = S * (0.035 + rng() * 0.02);
        var tx, ty;
        if (side === 0) { tx = along * W; ty = inset; }
        else if (side === 1) { tx = along * W; ty = H - inset; }
        else if (side === 2) { tx = inset; ty = along * H; }
        else { tx = W - inset; ty = along * H; }
        ticks.push({ x: tx, y: ty, size: S * (0.013 + rng() * 0.009),
                     accent: i % 3 === 2 ? pickC(P.accents, i) : null });
      }

      ctx.save();
      /* deep gallery wall */
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* shadow silhouette first: whole beam, one flat lightest shape */
      drawBeam(ctx, beam, shX, shY, function () { return P.light; }, null, 0);
      /* plate faces cycle the middle accents */
      drawBeam(ctx, beam, 0, 0,
               function (ci) { return pickC(P.accents, ci); },
               P.ground, seam);

      /* eclipse disc interrupting the beam: lightest disc, ground bite
         offset toward the shadow, accent ring and focal dot */
      ctx.beginPath();
      ctx.arc(discC[0], discC[1], discR, 0, Math.PI * 2);
      ctx.fillStyle = P.light;
      ctx.fill();
      ctx.strokeStyle = ringColour;
      ctx.lineWidth = Math.max(1.5, S * 0.007);
      ctx.stroke();
      var biteNorm = Math.sqrt(shX * shX + shY * shY) || 1;
      ctx.beginPath();
      ctx.arc(discC[0] + shX / biteNorm * discR * 0.38,
              discC[1] + shY / biteNorm * discR * 0.38,
              discR * 0.70, 0, Math.PI * 2);
      ctx.fillStyle = P.ground;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(discC[0], discC[1], Math.max(2, S * 0.016), 0, Math.PI * 2);
      ctx.fillStyle = ringColour;
      ctx.fill();

      /* sparse registration ticks around the margins */
      ctx.lineWidth = Math.max(1.5, S * 0.004);
      for (i = 0; i < ticks.length; i++) {
        var tk = ticks[i];
        ctx.strokeStyle = tk.accent || P.light;
        ctx.beginPath();
        ctx.moveTo(tk.x - tk.size, tk.y); ctx.lineTo(tk.x + tk.size, tk.y);
        ctx.moveTo(tk.x, tk.y - tk.size); ctx.lineTo(tk.x, tk.y + tk.size);
        ctx.stroke();
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Form', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Tension %', value: Math.round(30 + tension * 65) + '%' },
          { name: 'Eclipse %', value: Math.round(discD / S * 100) + '%' }
        ]
      };
    }
  };
})();
