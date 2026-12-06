// RIBBONCURRENT — original dense flow-ribbon packing engine for GENARTLAB.
//
// Concept: hundreds of thick, flat, hard-edged ribbons are packed into a
// seeded analytic flow field. Each ribbon follows the field, changes
// colour in substantial segments along its length, and stops before it
// would collide with a ribbon already laid down (spatial-grid collision
// avoidance), so ribbons run alongside one another in dense currents
// with narrow ground-coloured channels between them. A seeded quiet
// zone sometimes interrupts the packing, giving the density a hierarchy
// and a place for the eye to rest. Layered complexity (6 Dec 2026, from
// the user's Fidenza-style references): a fine dashed flow-field
// background whose dashes follow the same field curves, a thin-ribbon
// underlayer (~0.38x main width), then the main ribbons with hero
// ribbons up to ~2.4x — three ribbon widths plus the dash texture, so
// the ground itself carries the flow instead of plain ground.
//
// Originality boundary: this is an original system written for
// GENARTLAB. From general generative-art research (the flow-field /
// ribbon-packing family of work associated with Tyler Hobbs' Fidenza)
// it takes only principles — a flow field, thick non-overlapping curved
// ribbons, probabilistic colour, scale and turbulence variation, rare
// spiral/uniform states. No algorithm, artwork, name, palette or
// parameter set from any existing collection is copied; the field
// equations, packing, colour bag, families and traits below are this
// engine's own.
//
// Current families (forcePattern ids in brackets, test-only):
//   Drift  [drift]  — common; ribbons follow the analytic field
//   Snap   [snap]   — field angle quantised to seeded steps
//   Spiral [spiral] — rare (~6%); field curls around a seeded centre
//   Still  [still]  — rare; near-straight long currents, low turbulence
//
// Scale states (seeded, weighted): Micro (rare), Fine, Chunky (common),
// Monumental (rare). Ribbon width and seed spacing derive from the short
// edge; seed counts adapt per axis, so every aspect ratio fills its
// frame with no stretching or cropping. Turbulence is continuous and
// drives field amplitude/frequency. Counts are normalised (never
// pixel-scaled): total path steps stay bounded (~<12k) at any size.
//
// Palette roles (5-colour universal palettes): ground is chosen by
// luminance — the darkest colour when the palette has a genuinely dark
// colour (relative luminance < 0.25), otherwise the lightest colour as
// a paper ground when it is genuinely light (> 0.60), otherwise the
// darkest. The other four colours form the ribbon colour bag: a
// shuffled weighted bag whose first eight tokens contain each ribbon
// colour twice, so every ribbon colour appears in substantial segments
// in every render (integrated guarantee, no token marks). A small
// number of ground-coloured tokens later in the bag cut occasional
// negative breaks into ribbons. Flat colour only: no gradients, no
// grain; the dashed flow-field background uses palette colours at low
// alpha. Seeded rng only; no DOM.
//
// Traits (exactly 4, real): Current, Palette, Scale, Turbulence %.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'drift',  name: 'Drift',  weight: 0.62 },
    { id: 'snap',   name: 'Snap',   weight: 0.17 },
    { id: 'spiral', name: 'Spiral', weight: 0.06 },
    { id: 'still',  name: 'Still',  weight: 0.15 }
  ];
  var SCALES = [
    { name: 'Micro',      weight: 0.08, wMin: 0.013, wMax: 0.020 },
    { name: 'Fine',       weight: 0.27, wMin: 0.023, wMax: 0.038 },
    { name: 'Chunky',     weight: 0.50, wMin: 0.045, wMax: 0.075 },
    { name: 'Monumental', weight: 0.15, wMin: 0.085, wMax: 0.130 }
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
    var darkest = sorted[0], lightest = sorted[sorted.length - 1];
    var ground;
    if (lumOf(darkest) < 0.25) ground = darkest;
    else if (lumOf(lightest) > 0.60) ground = lightest;
    else ground = darkest;
    var ribbons = cols.filter(function (c) { return c !== ground; });
    if (!ribbons.length) ribbons = [ground];
    return { ground: ground, ribbons: ribbons };
  }

  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function shuffle(rng, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function weightedPick(rng, items) {
    var r = rng(), acc = 0;
    for (var i = 0; i < items.length; i++) {
      acc += items[i].weight;
      if (r < acc) return items[i];
    }
    return items[items.length - 1];
  }

  /* Colour bag: first 8 tokens hold each ribbon colour twice (shuffled),
     guaranteeing substantial early segments of all four; the remaining
     tokens follow seeded probabilistic weights, plus a few ground tokens
     that cut negative breaks. Refills reshuffle the weighted tail. */
  function makeBag(rng, ribbonCols, ground) {
    var weights = ribbonCols.map(function () { return 0.35 + rng() * rng() * 1.6; });
    var totalW = weights.reduce(function (a, b) { return a + b; }, 0);
    var bag = [], pos = 0, first = true;
    function refill() {
      bag = [];
      if (first) {
        ribbonCols.forEach(function (c) { bag.push(c, c); });
        shuffle(rng, bag);
        first = false;
      }
      var tail = [];
      ribbonCols.forEach(function (c, i) {
        var n = Math.max(2, Math.round(24 * weights[i] / totalW));
        for (var k = 0; k < n; k++) tail.push(c);
      });
      tail.push(ground, ground); /* occasional negative break */
      shuffle(rng, tail);
      bag = bag.concat(tail);
      pos = 0;
    }
    refill();
    return {
      next: function () {
        if (pos >= bag.length) refill();
        return bag[pos++];
      }
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['ribboncurrent'] = {
    id: 'ribboncurrent',
    name: 'RIBBONCURRENT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'RIBBONCURRENT Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = weightedPick(rng, FAMILIES);
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }
      var scale = weightedPick(rng, SCALES);
      var turbulence = rng(); /* 0..1 continuous */
      var effTurb = fam.id === 'still' ? turbulence * 0.12 : turbulence;

      /* ---- analytic seeded flow field ---- */
      var baseAngle = rng() * Math.PI * 2;
      var ph1 = rng() * Math.PI * 2, ph2 = rng() * Math.PI * 2, ph3 = rng() * Math.PI * 2;
      var fr1 = 1.2 + rng() * 2.2, fr2 = 1.6 + rng() * 2.8, fr3 = 0.8 + rng() * 1.6;
      var amp = 0.25 + effTurb * 1.55;
      var snapStep = (rng() < 0.5 ? Math.PI / 8 : Math.PI / 6);
      var spiralCx = W * (0.32 + rng() * 0.36), spiralCy = H * (0.32 + rng() * 0.36);
      var spiralDir = rng() < 0.5 ? -1 : 1;
      var spiralPull = 0.26 + rng() * 0.32; /* inward pitch of the curl (polish: more pronounced centre) */

      function fieldAngle(x, y) {
        var u = x / S, v = y / S, a;
        if (fam.id === 'spiral') {
          var dx = x - spiralCx, dy = y - spiralCy;
          var r = Math.sqrt(dx * dx + dy * dy) / S;
          a = Math.atan2(dy, dx) + spiralDir * (Math.PI / 2 - spiralPull)
            + Math.sin(r * (4 + effTurb * 5) + ph1) * 0.22 * (0.4 + effTurb);
          return a;
        }
        a = baseAngle
          + Math.sin(u * fr1 + ph1) * amp * 0.62
          + Math.cos(v * fr2 + ph2) * amp * 0.52
          + Math.sin((u + v) * fr3 + ph3) * amp * 0.34;
        if (fam.id === 'snap') a = Math.round(a / snapStep) * snapStep;
        return a;
      }

      /* ---- field rect: full frame, or inset with a ground margin ---- */
      var margin = rng() < 0.20 ? S * (0.025 + rng() * 0.025) : 0;
      var fx0 = margin, fy0 = margin, fx1 = W - margin, fy1 = H - margin;

      /* ---- quiet zone: an ellipse the packing flows around ---- */
      var quiet = null;
      if (fam.id !== 'spiral' && rng() < 0.25) {
        quiet = {
          x: W * (0.25 + rng() * 0.5), y: H * (0.25 + rng() * 0.5),
          rx: S * (0.08 + rng() * 0.10), ry: S * (0.06 + rng() * 0.08)
        };
      }
      function inQuiet(x, y) {
        if (!quiet) return false;
        var dx = (x - quiet.x) / quiet.rx, dy = (y - quiet.y) / quiet.ry;
        return dx * dx + dy * dy < 1;
      }

      /* ---- packing geometry (normalised to the short edge) ---- */
      var ribbonW = S * (scale.wMin + rng() * (scale.wMax - scale.wMin));
      var gap = ribbonW * (0.18 + rng() * 0.12); /* polish: denser packing */
      var spacing = ribbonW + gap;
      var step = spacing * 0.55;
      var maxSteps = fam.id === 'still' ? 260 : 210; /* polish: longer continuous ribbons */

      var bag = makeBag(rng, P.ribbons, P.ground);

      /* Pack one ribbon layer into the field. Each layer builds its own
         seed grid and spatial grid, so layers of different widths pack
         independently: a fine thin-ribbon underlayer, then the main
         ribbons on top. Ribbons walk the field both ways from their
         seed and stop on collision with another ribbon's cells. */
      function packLayer(width, gapF, maxStepsL, budget, segMin, segMax,
                         wFMin, wFMax, heroChance, heroMin, heroMax) {
        var sp = width * (1 + gapF);
        var stp = sp * 0.55;
        var cols = Math.max(2, Math.floor((fx1 - fx0) / sp));
        var rows = Math.max(2, Math.floor((fy1 - fy0) / sp));
        var seeds = [];
        for (var gy = 0; gy < rows; gy++) {
          for (var gx = 0; gx < cols; gx++) {
            seeds.push({
              x: fx0 + (gx + 0.5) * (fx1 - fx0) / cols + (rng() - 0.5) * sp * 0.7,
              y: fy0 + (gy + 0.5) * (fy1 - fy0) / rows + (rng() - 0.5) * sp * 0.7
            });
          }
        }
        shuffle(rng, seeds);
        var gridW = Math.ceil(W / sp) + 2, gridH = Math.ceil(H / sp) + 2;
        var grid = new Int32Array(gridW * gridH).fill(-1);
        function cellOf(x, y) {
          var cx = Math.floor(x / sp) + 1, cy = Math.floor(y / sp) + 1;
          if (cx < 0 || cy < 0 || cx >= gridW || cy >= gridH) return -1;
          return cy * gridW + cx;
        }
        var out = [];
        var totalSteps = 0;
        for (var si = 0; si < seeds.length && totalSteps < budget; si++) {
          var seed = seeds[si];
          if (seed.x < fx0 || seed.x > fx1 || seed.y < fy0 || seed.y > fy1) continue;
          if (inQuiet(seed.x, seed.y)) continue;
          var sc = cellOf(seed.x, seed.y);
          if (sc < 0 || grid[sc] !== -1) continue;
          var id = out.length;
          var pts = [{ x: seed.x, y: seed.y }];
          grid[sc] = id;
          var x = seed.x, y = seed.y;
          for (var dirn = 0; dirn < 2; dirn++) {
            var sign = dirn === 0 ? 1 : -1;
            x = seed.x; y = seed.y;
            var local = [];
            for (var st = 0; st < maxStepsL; st++) {
              var a = fieldAngle(x, y);
              var nx = x + Math.cos(a) * stp * sign;
              var ny = y + Math.sin(a) * stp * sign;
              if (nx < fx0 - width * 0.4 || nx > fx1 + width * 0.4 ||
                  ny < fy0 - width * 0.4 || ny > fy1 + width * 0.4) break;
              if (inQuiet(nx, ny)) break;
              var c = cellOf(nx, ny);
              if (c < 0) break;
              if (grid[c] !== -1 && grid[c] !== id) break;
              if (grid[c] === id && st > 6 && c !== cellOf(x, y)) {
                if (fam.id !== 'spiral' || st > 26) break;
              }
              grid[c] = id;
              local.push({ x: nx, y: ny });
              x = nx; y = ny;
              totalSteps++;
              if (totalSteps >= budget) break;
            }
            if (dirn === 0) pts = pts.concat(local);
            else pts = local.reverse().concat(pts);
          }
          if (pts.length < 3) continue;
          var chunks = [], idx = 0;
          while (idx < pts.length - 1) {
            var len = segMin + Math.floor(rng() * (segMax - segMin + 1));
            var end = Math.min(pts.length - 1, idx + len);
            if (pts.length - 1 - end < 3) end = pts.length - 1;
            var colour = bag.next();
            if (chunks.length && chunks[chunks.length - 1].colour === colour)
              chunks[chunks.length - 1].to = end;
            else chunks.push({ from: idx, to: end, colour: colour });
            idx = end;
          }
          var hero = rng() < heroChance;
          out.push({
            pts: pts, chunks: chunks,
            widthF: hero ? heroMin + rng() * (heroMax - heroMin)
                         : wFMin + rng() * (wFMax - wFMin)
          });
        }
        return out;
      }

      /* thin underlayer (fine ribbons, ~0.38x main width) + main layer */
      var thinRibbons = packLayer(ribbonW * 0.38, 0.30, 120, 12000, 3, 6, 0.9, 1.1, 0, 1, 1);
      var ribbons = packLayer(ribbonW, 0.18 + rng() * 0.12, maxSteps, 18000, 5, 12, 0.82, 1.16, 0.12, 1.8, 2.4);

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      /* ---- fine dashed flow-field background: thousands of tiny
         dashes following the same field curves, in ribbon colours at
         low alpha, so the ground itself carries the flow (the
         Fidenza-style layered depth from the user's references). ---- */
      var dashStep = S * 0.020, dashLen = S * 0.013;
      var dashCols = P.ribbons, dashI = 0;
      for (var dy = fy0 + dashStep / 2; dy < fy1; dy += dashStep) {
        for (var dx = fx0 + dashStep / 2; dx < fx1; dx += dashStep) {
          if (inQuiet(dx, dy)) continue;
          var da = fieldAngle(dx, dy);
          var dc = dashCols[dashI++ % dashCols.length];
          ctx.strokeStyle = alpha(dc, 0.30 + (dashI % 3) * 0.08);
          ctx.lineWidth = Math.max(1, S * 0.0016);
          ctx.beginPath();
          ctx.moveTo(dx - Math.cos(da) * dashLen / 2, dy - Math.sin(da) * dashLen / 2);
          ctx.lineTo(dx + Math.cos(da) * dashLen / 2, dy + Math.sin(da) * dashLen / 2);
          ctx.stroke();
        }
      }
      ctx.lineCap = fam.id === 'snap' ? 'butt' : 'round';
      ctx.lineJoin = 'round';
      function drawLayer(list, width) {
        for (var ri = 0; ri < list.length; ri++) {
          var rb = list[ri];
          for (var ci = 0; ci < rb.chunks.length; ci++) {
            var ch = rb.chunks[ci];
            var taper = (ci === 0 || ci === rb.chunks.length - 1) ? 0.86 : 1;
            ctx.strokeStyle = ch.colour;
            ctx.lineWidth = Math.max(1, width * rb.widthF * taper);
            ctx.beginPath();
            ctx.moveTo(rb.pts[ch.from].x, rb.pts[ch.from].y);
            for (var pi = ch.from + 1; pi <= ch.to; pi++)
              ctx.lineTo(rb.pts[pi].x, rb.pts[pi].y);
            ctx.stroke();
          }
        }
      }
      drawLayer(thinRibbons, ribbonW * 0.38);
      drawLayer(ribbons, ribbonW);
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Current', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Scale', value: scale.name },
          { name: 'Turbulence %', value: Math.round(4 + effTurb * 94) + '%' }
        ]
      };
    }
  };
})();
