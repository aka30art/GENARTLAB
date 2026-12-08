// CHEVRONFIELD — stacked parallel chevron engine for GENARTLAB
// (designed 8 Dec 2026 from the user's reference image: stacked parallel
// chevrons in orange + cream on a dark ground, their lengths forming a
// pointed silhouette, some arms wholly cream, some with cream tips).
//
// Concept: a field of thin parallel chevrons stacked down the frame.
// Every row is a chevron (two arms meeting at an apex) drawn 2-3 times
// in parallel offset strokes, exactly like the reference. The chevrons
// point up (apex at the top, arms splaying down-left and down-right,
// the reference direction) or, less often, down; the apex angle, the
// row spacing and the length envelope all vary per render, and the
// apex column drifts slightly down the field, so the stacked Vs form
// a pointed leaf/flame silhouette. Each arm is segmented: a long main
// run in the dominant accent and a shorter tip in the lightest colour;
// a few arms run wholly in the lightest colour. Sparse "signal" rows
// run wholly in the first secondary accent, and every apex carries a
// small dot in the second secondary accent, so all five palette
// colours are visibly present in every render while the accent + cream
// pair still dominates, as in the reference.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Pointed [pointed] — one pointed leaf/flame envelope: lengths rise
//                       from a point at the top to a maximum just past
//                       mid-height, then taper (the reference shape).
//   Stepped [stepped] — the envelope holds flat for a block of rows
//                       then jumps to the next level (staircase).
//   Wave    [wave]    — the envelope is a sine with 2-3 lobes, so the
//                       silhouette ripples in and out down the field.
//   Split   [split]   — the field is two pointed blocks with a clear
//                       gap band between them, each block its own
//                       pointed envelope.
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground fill (the reference's dark ground); the lightest colour is
// the cream of the tips / whole cream arms; the most saturated of the
// remaining three colours is the dominant chevron colour (the
// reference's orange); the other two are secondary accents — signal
// rows and apex dots. When no palette is supplied, a reference-like
// fallback (dark olive ground, orange accent, cream) is used.
//
// Aspect handling: rows come from the frame height, chevron lengths
// from the frame width, apex angle is a true angle in both axes, so
// landscape and portrait both fill the frame with no stretching or
// cropping; chevrons are drawn in frame space, nothing is sheared.
// Draw ops are count-bounded (rows capped at 64, at most 3 parallels
// per row, 2 arms, 2 segments each).
//
// Traits (exactly 4, real): Family (envelope name), Palette,
// Apex ° (the apex angle actually drawn), Rows (chevrons drawn).
//
// Originality: a full standalone engine. The Genesis engine's
// "Chevron Lines" pattern is a single tiled pattern inside a 24-pattern
// system (sine-profile lengths, drifting apex, disc overlay); CHEVRONFIELD
// is a deeper dedicated system — four envelope families, segmented
// arms with accent tips, parallel strokes per row, signal rows and
// apex dots, and its own palette-role grammar. No geometry is shared.
// Seeded rng only; no DOM, offscreen canvas, gradients or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'pointed', name: 'Pointed' },
    { id: 'stepped', name: 'Stepped' },
    { id: 'wave',    name: 'Wave' },
    { id: 'split',   name: 'Split' }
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
  /* Palette roles: darkest = ground, lightest = cream, the most
     vivid of the rest = dominant accent (vivid = saturated and bright
     enough to stand off the dark ground), the other two = secondary
     accents. */
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var cream = sorted[sorted.length - 1];
    var rest = cols.filter(function (c) { return c !== ground && c !== cream; });
    function vivid(c) { return 0.6 * satOf(c) + 0.4 * lumOf(c); }
    var accent = rest.slice().sort(function (a, b) { return vivid(b) - vivid(a); })[0] || cream;
    /* secondary accents sorted dim-to-bright: secA (signal rows) is
       the quieter accent, secB (apex dots) the brighter one */
    var secs = rest.filter(function (c) { return c !== accent; })
      .sort(function (a, b) { return lumOf(a) - lumOf(b); });
    return { ground: ground, cream: cream, accent: accent, secA: secs[0] || accent, secB: secs[1] || cream };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['chevronfield'] = {
    id: 'chevronfield',
    name: 'CHEVRONFIELD',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#211E19', '#E4572E', '#F2EAD8', '#C97B2D', '#8FA98F'];
      var paletteName = options.paletteName || 'CHEVRONFIELD Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- apex angle: 75-115 deg between the arms (arms splay
         down-left / down-right from the apex); direction: point up
         (the reference) 70%, point down 30%; apex column seeded in
         a central band so the arms reach both sides ---- */
      var apexDeg = Math.round(75 + rng() * 40);
      var half = (apexDeg / 2) * Math.PI / 180;
      var dir = rng() < 0.7 ? 1 : -1;
      var apexX0 = W * (0.44 + rng() * 0.12);
      var driftAmp = W * (0.01 + rng() * 0.02);
      var driftPhase = rng() * Math.PI * 2;

      /* ---- field geometry ---- */
      var mx = W * 0.07, my = H * 0.05;
      var fw = W - mx * 2, fh = H - my * 2;
      var rows = Math.max(24, Math.min(64, Math.round(fh / (S * 0.036))));
      var rowH = fh / rows;
      var parallels = 2 + (rng() < 0.5 ? 1 : 0);
      var lw = Math.max(1, S * 0.0022);
      /* horizontal reach per side: total span up to ~0.84 of field */
      var maxLen = fw * (0.30 + rng() * 0.12);

      /* ---- envelope profile p(t) in [0,1], t = row fraction ---- */
      var waveLobes = 2 + Math.floor(rng() * 2);
      var wavePhase = rng() * Math.PI * 2;
      var stepLevels = [];
      (function () {
        var blocks = 6, lvl = 0.3 + rng() * 0.25, up = true;
        for (var b = 0; b < blocks; b++) {
          stepLevels.push(lvl);
          if (up) { lvl += 0.14 + rng() * 0.12; if (lvl >= 0.95) { lvl = 0.95; up = false; } }
          else { lvl -= 0.14 + rng() * 0.12; if (lvl <= 0.3) { lvl = 0.3; up = true; } }
        }
      })();
      var splitGap0 = 0.42 + rng() * 0.06, splitGap1 = splitGap0 + 0.10 + rng() * 0.05;
      function profile(t) {
        if (fam.id === 'pointed') {
          return 0.25 + 0.75 * Math.sin(Math.PI * Math.pow(t, 0.85));
        }
        if (fam.id === 'stepped') {
          var b = Math.min(5, Math.floor(t * 6));
          return stepLevels[b];
        }
        if (fam.id === 'wave') {
          return 0.55 + 0.45 * Math.sin(Math.PI * 2 * waveLobes * t + wavePhase);
        }
        /* split: two pointed blocks with a gap band in the middle */
        if (t >= splitGap0 && t <= splitGap1) return 0;
        if (t < splitGap0) {
          var u = t / splitGap0;
          return 0.25 + 0.75 * Math.sin(Math.PI * Math.pow(u, 0.85));
        }
        var v = (t - splitGap1) / (1 - splitGap1);
        return 0.25 + 0.75 * Math.sin(Math.PI * Math.pow(v, 0.85));
      }

      /* ---- signal rows: every 10th-12th row runs wholly in secA ---- */
      var signalEvery = 10 + Math.floor(rng() * 3);
      var signalOffset = Math.floor(rng() * signalEvery);

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';

      var drawn = 0;
      for (var r = 0; r < rows; r++) {
        var t = (r + 0.5) / rows;
        var prof = profile(t);
        if (prof <= 0.02) continue;
        var y = my + (r + 0.5) * rowH;
        var len = maxLen * prof;
        /* arm vertical reach: cap so arms never run off the frame edge
           in the pointing direction (bottom rows taper naturally) */
        var vert = len / Math.tan(half);
        var availV = dir > 0 ? (my + fh - y) : (y - my);
        if (vert > availV * 0.98 && availV > 0) {
          len = availV * 0.98 * Math.tan(half);
          vert = availV * 0.98;
        }
        var apexX = apexX0 + Math.sin(r * 0.35 + driftPhase) * driftAmp;
        var isSignal = ((r + signalOffset) % signalEvery === 0);
        for (var p = 0; p < parallels; p++) {
          var off = (p - (parallels - 1) / 2) * rowH * 0.30;
          /* one chevron = two arms splaying down-left / down-right
             (or up-left / up-right when pointing down); each arm =
             main run + tip segment */
          for (var arm = -1; arm <= 1; arm += 2) {
            var ax = apexX, ay = y + off;
            var ex = apexX + arm * len;
            var ey = ay + dir * vert;
            var splitF = 0.62 + rng() * 0.16;
            var sx = ax + (ex - ax) * splitF, sy = ay + (ey - ay) * splitF;
            var wholeCream = !isSignal && rng() < 0.12;
            var tipCol = P.cream;
            if (!isSignal && rng() < 0.14) tipCol = P.secB;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(sx, sy);
            ctx.strokeStyle = isSignal ? P.secA : (wholeCream ? P.cream : P.accent);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.strokeStyle = isSignal ? P.secA : tipCol;
            ctx.stroke();
          }
          /* apex dot in secB (one per parallel, at the apex) */
          ctx.beginPath();
          ctx.arc(apexX, y + off, Math.max(1, lw * 0.85), 0, Math.PI * 2);
          ctx.fillStyle = P.secB;
          ctx.fill();
        }
        drawn++;
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Apex °', value: apexDeg + '°' },
          { name: 'Rows', value: String(drawn) }
        ]
      };
    }
  };
})();
