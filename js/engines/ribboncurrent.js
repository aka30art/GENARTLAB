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
// Current families (forcePattern ids in brackets, test-only;
// forcePacking 'packed'|'layered' and verifyPacking are test-only too):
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
// Packing (11 Dec 2026, user request "add random non overlap trait"):
//   Packed  (~48%) — genuine collision-free packing: every ribbon is a
//     chain of discs; one shared spatial hash rejects any disc closer
//     than (r1 + r2 + channel margin) to another ribbon, so ribbons of
//     four width tiers (hero, main, thin, hairline; laid largest first)
//     flow tightly side by side and never cross. Crisp square colour
//     breaks, round true ends, dash texture only in the open channels.
//   Layered (~52%) — the original interwoven look: a thin underlayer and
//     the main/hero layer packed independently on a coarse grid, so
//     layers cross and stack over the dashed flow ground.
// Polish (11 Dec 2026): the inset ground margin is gone (full canvas on
// every render), no width step on end chunks, sub-2.4-width "blob"
// ribbons are dropped, and a curvature guard ends packed ribbons before
// they fold onto themselves (spiral eyes, field saddles).
//
// Traits (exactly 4, real): Current, Palette, Packing (Packed/Layered),
// Scale / Turbulence (e.g. "Chunky / 42%").
(function () {
  'use strict';

  var FAMILIES = [
    /* 12-family minimum upgrade (13 Dec 2026): the original four keep
       their relative odds (scaled x0.6); eight new analytic currents
       share the remaining 40%. Forced renders of the original four are
       byte-identical: the new fields reuse already-rolled parameters
       and consume no extra rng. */
    { id: 'drift',      name: 'Drift',            weight: 0.372 },
    { id: 'snap',       name: 'Snap',             weight: 0.102 },
    { id: 'spiral',     name: 'Spiral',           weight: 0.036 },
    { id: 'still',      name: 'Still',            weight: 0.09 },
    { id: 'vortexpair', name: 'Vortex Pair',      weight: 0.05 },
    { id: 'dipole',     name: 'Dipole',           weight: 0.05 },
    { id: 'burst',      name: 'Radiant Burst',    weight: 0.05 },
    { id: 'saddle',     name: 'Saddle',           weight: 0.05 },
    { id: 'meander',    name: 'Meander',          weight: 0.05 },
    { id: 'cells',      name: 'Convection Cells', weight: 0.05 },
    { id: 'chevron',    name: 'Chevron Shear',    weight: 0.05 },
    { id: 'confluence', name: 'Confluence',       weight: 0.05 }
  ];
  var SCALES = [
    { name: 'Micro',      weight: 0.08, wMin: 0.013, wMax: 0.020 },
    { name: 'Fine',       weight: 0.27, wMin: 0.023, wMax: 0.038 },
    { name: 'Chunky',     weight: 0.50, wMin: 0.045, wMax: 0.075 },
    { name: 'Monumental', weight: 0.15, wMin: 0.085, wMax: 0.130 }
  ];

  var NEW_FIELD = { vortexpair: 1, dipole: 1, burst: 1, saddle: 1, meander: 1, cells: 1, chevron: 1, confluence: 1 };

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
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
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

      /* ---- new-current geometry, derived only from rolls above ---- */
      var nc = null;
      if (NEW_FIELD[fam.id]) {
        var sepA = baseAngle, sepL = S * (0.30 + fr3 * 0.08);
        nc = {
          ax: spiralCx, ay: spiralCy,
          bx: Math.max(W * 0.12, Math.min(W * 0.88, spiralCx + Math.cos(sepA) * sepL)),
          by: Math.max(H * 0.12, Math.min(H * 0.88, spiralCy + Math.sin(sepA) * sepL)),
          core: S * 0.035, ca: Math.cos(baseAngle), sa: Math.sin(baseAngle)
        };
        if (Math.hypot(nc.bx - nc.ax, nc.by - nc.ay) < S * 0.22) {
          nc.bx = W - spiralCx; nc.by = H - spiralCy;
          if (Math.hypot(nc.bx - nc.ax, nc.by - nc.ay) < S * 0.22) { nc.ax = W * 0.3; nc.bx = W * 0.7; nc.ay = nc.by = H * 0.5; }
        }
      }
      function newFieldAngle(x, y) {
        var u = x / S, v = y / S, dx, dy, vx, vy, r2, a, s0, p0;
        var c = nc;
        /* coordinates along (s0) and across (p0) the base direction */
        s0 = (x - W / 2) / S * c.ca + (y - H / 2) / S * c.sa;
        p0 = -(x - W / 2) / S * c.sa + (y - H / 2) / S * c.ca;
        if (fam.id === 'vortexpair') {
          /* two counter-rotating point vortices with soft cores */
          dx = x - c.ax; dy = y - c.ay; r2 = dx * dx + dy * dy + c.core * c.core;
          vx = -dy / r2 * spiralDir; vy = dx / r2 * spiralDir;
          dx = x - c.bx; dy = y - c.by; r2 = dx * dx + dy * dy + c.core * c.core;
          vx += dy / r2 * spiralDir; vy -= dx / r2 * spiralDir;
          return Math.atan2(vy, vx) + Math.sin(u * fr1 + ph1) * effTurb * 0.25;
        }
        if (fam.id === 'dipole') {
          /* field lines of a +/- pole pair (2D: d / |d|^2) */
          dx = x - c.ax; dy = y - c.ay; r2 = dx * dx + dy * dy + c.core * c.core;
          vx = dx / r2; vy = dy / r2;
          dx = x - c.bx; dy = y - c.by; r2 = dx * dx + dy * dy + c.core * c.core;
          vx -= dx / r2; vy -= dy / r2;
          return Math.atan2(vy, vx) + Math.sin(v * fr2 + ph2) * effTurb * 0.18;
        }
        if (fam.id === 'burst') {
          /* radial rays from a seeded sun, rippled tangentially */
          dx = x - c.ax; dy = y - c.ay;
          var rr = Math.sqrt(dx * dx + dy * dy) / S;
          return Math.atan2(dy, dx) + spiralDir * (0.18 + 0.30 * effTurb) * Math.sin(rr * (5 + fr1 * 2) + ph1);
        }
        if (fam.id === 'saddle') {
          /* hyperbolic stagnation flow: in along one axis, out the other */
          a = Math.atan2(-p0, s0 * 1.0 + (s0 >= 0 ? 0.0001 : -0.0001)) + baseAngle;
          return a + Math.sin((u + v) * fr3 + ph3) * effTurb * 0.22;
        }
        if (fam.id === 'meander') {
          /* parallel sine currents, crests drifting across the stream */
          return baseAngle + (0.55 + effTurb * 0.45) * Math.sin(2 * Math.PI * s0 * (0.9 + fr3 * 0.45) + p0 * 2.2 + ph1);
        }
        if (fam.id === 'cells') {
          /* Rayleigh-Benard rolls: streamfunction sin(kx) sin(ky) */
          var k = Math.PI * (1.6 + fr3 * 0.7);
          var X = s0 * k + ph1, Y = p0 * k + ph2;
          vx = Math.sin(X) * Math.cos(Y); vy = -Math.cos(X) * Math.sin(Y);
          return Math.atan2(vy, vx) + baseAngle;
        }
        if (fam.id === 'chevron') {
          /* herringbone shear: alternating bands lean +/- theta */
          var band = Math.tanh(Math.sin(2 * Math.PI * p0 * (1.1 + fr3 * 0.6) + ph2) * 3.2);
          return baseAngle + band * (0.55 + effTurb * 0.35) + Math.sin(s0 * fr1 * 2 + ph1) * effTurb * 0.12;
        }
        /* confluence: two currents converge on a sinuous centre seam */
        var seam = 0.12 * Math.sin(2 * Math.PI * s0 * 0.8 + ph1);
        return baseAngle - Math.tanh((p0 - seam) / 0.16) * (0.75 + effTurb * 0.25);
      }

      function fieldAngle(x, y) {
        var u = x / S, v = y / S, a;
        if (nc) return newFieldAngle(x, y);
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
      /* polish 11 Dec 2026: the old seeded inset margin left a ground-
         coloured frame on ~20% of renders; the field is now always the
         full canvas (the roll is kept so seeds stay aligned) */
      rng();
      var margin = 0;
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
          var wF = hero ? heroMin + rng() * (heroMax - heroMin)
                        : wFMin + rng() * (wFMax - wFMin);
          /* polish 11 Dec 2026: a ribbon shorter than ~2.4 body widths
             reads as a blob, not a ribbon — drop it */
          if ((pts.length - 1) * stp < width * wF * 2.4) continue;
          out.push({ pts: pts, chunks: chunks, widthF: wF });
        }
        return out;
      }

      /* ---- Packing trait (11 Dec 2026): Packed ~48% / Layered ~52% ---- */
      var packed = rng() < 0.48;
      if (options.forcePacking) packed = options.forcePacking === 'packed'; /* test harness only */

      var thinRibbons = [], ribbons = [], packedRibbons = [], occ = null;
      if (!packed) {
        /* Layered: thin underlayer (fine ribbons, ~0.38x main width) +
           main layer, packed independently so they interweave */
        thinRibbons = packLayer(ribbonW * 0.38, 0.30, 120, 12000, 3, 6, 0.9, 1.1, 0, 1, 1);
        ribbons = packLayer(ribbonW, 0.18 + rng() * 0.12, maxSteps, 18000, 5, 12, 0.82, 1.16, 0.12, 1.8, 2.4);
      } else {
        occ = packCollisionFree();
        packedRibbons = occ.ribbons;
      }

      /* Packed: genuine collision-free packing. Every ribbon is a chain
         of discs (centre, radius = half its width). Placed discs live in
         one shared spatial hash; a new disc is accepted only if its
         distance to every disc of every other ribbon (and to its own
         ribbon's discs further than one body-width back along the path)
         is at least the sum of both radii plus a channel margin. Ribbons
         are laid largest first — heroes, then main, then thin, then
         hairline fillers — each growing both ways along the field from
         a seed until the next disc would collide, leave the canvas
         (plus its own radius, so ribbons run off the edges) or enter the
         quiet zone. Too-short attempts are rolled back. The result is
         Fidenza-style flow packing: ribbons run tight side by side with
         clean ground channels between them and never cross. */
      function packCollisionFree() {
        var gapPx = Math.max(S * 0.0028, ribbonW * (0.07 + rng() * 0.10));
        var tiers = [
          { name: 'hero', wMin: 1.55, wMax: 2.25, grid: 3.0, keep: 0.30 + rng() * 0.35, minLen: 7, maxLen: 2.6, segMin: 3, segMax: 8 },
          { name: 'main', wMin: 0.78, wMax: 1.18, grid: 0.95, keep: 1, minLen: 6, maxLen: 2.2, segMin: 3, segMax: 9 },
          { name: 'thin', wMin: 0.34, wMax: 0.48, grid: 0.55, keep: 1, minLen: 6, maxLen: 1.6, segMin: 4, segMax: 12 },
          { name: 'hair', wMin: 0.15, wMax: 0.22, grid: 0.32, keep: rng() < 0.8 ? 1 : 0, minLen: 8, maxLen: 1.0, segMin: 6, segMax: 16 }
        ];
        if (scale.name === 'Micro') { tiers[3].keep = 0; }
        if (scale.name === 'Monumental') { tiers[0].wMin = 1.3; tiers[0].wMax = 1.7; }
        var rMaxAll = ribbonW * tiers[0].wMax / 2;
        var cs = ribbonW * 0.7;
        var gw = Math.ceil((W + 4 * rMaxAll) / cs) + 2, gh = Math.ceil((H + 4 * rMaxAll) / cs) + 2;
        var buckets = new Array(gw * gh);
        var cap = 4096, n = 0;
        var PX = new Float64Array(cap), PY = new Float64Array(cap), PR = new Float64Array(cap);
        var PI = new Int32Array(cap), PK = new Int32Array(cap);
        var rPlaced = 0;
        function bIndex(x, y) {
          var cx = Math.floor((x + 2 * rMaxAll) / cs) + 1, cy = Math.floor((y + 2 * rMaxAll) / cs) + 1;
          if (cx < 0) cx = 0; if (cy < 0) cy = 0; if (cx >= gw) cx = gw - 1; if (cy >= gh) cy = gh - 1;
          return cy * gw + cx;
        }
        function add(x, y, r, id, k) {
          if (n >= cap) {
            cap *= 2;
            var a = new Float64Array(cap); a.set(PX); PX = a;
            a = new Float64Array(cap); a.set(PY); PY = a;
            a = new Float64Array(cap); a.set(PR); PR = a;
            var b = new Int32Array(cap); b.set(PI); PI = b;
            b = new Int32Array(cap); b.set(PK); PK = b;
          }
          PX[n] = x; PY[n] = y; PR[n] = r; PI[n] = id; PK[n] = k;
          var bi = bIndex(x, y);
          (buckets[bi] || (buckets[bi] = [])).push(n);
          if (r > rPlaced) rPlaced = r;
          return n++;
        }
        function rollback(toN) {
          while (n > toN) { n--; buckets[bIndex(PX[n], PY[n])].pop(); }
        }
        function collides(x, y, r, id, k, skip) {
          var range = r + rPlaced + gapPx;
          var c0 = Math.floor((x - range + 2 * rMaxAll) / cs) + 1, c1 = Math.floor((x + range + 2 * rMaxAll) / cs) + 1;
          var r0 = Math.floor((y - range + 2 * rMaxAll) / cs) + 1, r1 = Math.floor((y + range + 2 * rMaxAll) / cs) + 1;
          if (c0 < 0) c0 = 0; if (r0 < 0) r0 = 0; if (c1 >= gw) c1 = gw - 1; if (r1 >= gh) r1 = gh - 1;
          for (var cy = r0; cy <= r1; cy++) {
            for (var cx = c0; cx <= c1; cx++) {
              var bk = buckets[cy * gw + cx];
              if (!bk) continue;
              for (var q = 0; q < bk.length; q++) {
                var j = bk[q];
                if (PI[j] === id) { var dk = PK[j] - k; if (dk < 0) dk = -dk; if (dk <= skip) continue; }
                var ddx = PX[j] - x, ddy = PY[j] - y, lim = r + PR[j] + gapPx;
                if (ddx * ddx + ddy * ddy < lim * lim) return true;
              }
            }
          }
          return false;
        }
        var out = [], totalSteps = 0, budget = 30000;
        for (var ti = 0; ti < tiers.length; ti++) {
          var T = tiers[ti];
          if (!T.keep) continue;
          var sp = ribbonW * T.grid;
          var cols = Math.max(2, Math.ceil(W / sp)), rows = Math.max(2, Math.ceil(H / sp));
          var seeds = [];
          for (var gy = 0; gy < rows; gy++)
            for (var gx = 0; gx < cols; gx++)
              if (rng() < T.keep)
                seeds.push({ x: (gx + 0.15 + rng() * 0.7) * W / cols, y: (gy + 0.15 + rng() * 0.7) * H / rows });
          shuffle(rng, seeds);
          for (var si = 0; si < seeds.length && totalSteps < budget; si++) {
            var sd = seeds[si];
            if (inQuiet(sd.x, sd.y)) continue;
            var w = ribbonW * (T.wMin + rng() * (T.wMax - T.wMin));
            var r = w / 2, id = out.length;
            var stp = Math.max(r * 0.5, S * 0.0009);
            var skip = Math.ceil((2 * r + gapPx) / stp) + 1;
            if (collides(sd.x, sd.y, r, id, 0, skip)) continue;
            var startN = n;
            add(sd.x, sd.y, r, id, 0);
            var maxStepsR = Math.round(S * T.maxLen * (fam.id === 'still' ? 1.3 : 1) / stp / 2);
            var fwd = [], back = [];
            for (var dirn = 0; dirn < 2; dirn++) {
              var sign = dirn === 0 ? 1 : -1, x = sd.x, y = sd.y, list = dirn === 0 ? fwd : back;
              var prevA = null;
              for (var st = 1; st <= maxStepsR; st++) {
                var a = fieldAngle(x, y);
                /* curvature guard: a bend tighter than ~1.2 body radii
                   would fold the ribbon onto itself (spiral eyes, field
                   saddles) — end the ribbon there instead. Snap's
                   quantised corners are intentional and exempt. */
                if (prevA !== null && fam.id !== 'snap') {
                  var dA = a - prevA;
                  while (dA > Math.PI) dA -= Math.PI * 2;
                  while (dA < -Math.PI) dA += Math.PI * 2;
                  if (Math.abs(dA) > stp / (r * 1.2)) break;
                }
                prevA = a;
                var nx = x + Math.cos(a) * stp * sign, ny = y + Math.sin(a) * stp * sign;
                if (nx < -r * 1.05 || nx > W + r * 1.05 || ny < -r * 1.05 || ny > H + r * 1.05) {
                  /* run off the edge (only if that last stretch is clear) */
                  if (!collides(nx, ny, r, id, sign * st, skip)) { add(nx, ny, r, id, sign * st); list.push({ x: nx, y: ny }); }
                  break;
                }
                if (inQuiet(nx, ny)) break;
                var kk = sign * st;
                if (collides(nx, ny, r, id, kk, skip)) break;
                add(nx, ny, r, id, kk);
                list.push({ x: nx, y: ny });
                x = nx; y = ny;
              }
            }
            var pts = back.reverse().concat([{ x: sd.x, y: sd.y }], fwd);
            var lenPx = (pts.length - 1) * stp;
            if (lenPx < w * T.minLen && lenPx < S * 0.5) { rollback(startN); continue; }
            totalSteps += pts.length;
            /* colour chunks by arc length (in body widths) */
            var chunks = [], idx = 0;
            while (idx < pts.length - 1) {
              var segPx = w * (T.segMin + rng() * (T.segMax - T.segMin));
              var len = Math.max(2, Math.round(segPx / stp));
              var end = Math.min(pts.length - 1, idx + len);
              if (pts.length - 1 - end < Math.max(2, len * 0.4)) end = pts.length - 1;
              var colour = bag.next();
              if (chunks.length && chunks[chunks.length - 1].colour === colour)
                chunks[chunks.length - 1].to = end;
              else chunks.push({ from: idx, to: end, colour: colour });
              idx = end;
            }
            /* ribbons never start or end on a ground-coloured break */
            if (chunks[0].colour === P.ground) chunks[0].colour = bag.next() === P.ground ? P.ribbons[0] : P.ribbons[id % P.ribbons.length];
            var lc = chunks[chunks.length - 1];
            if (lc.colour === P.ground) lc.colour = P.ribbons[(id + 1) % P.ribbons.length];
            out.push({ pts: pts, chunks: chunks, w: w });
          }
        }
        return {
          ribbons: out,
          clearOf: function (x, y, rad) { /* no ribbon disc within rad */
            return !collides(x, y, rad, -1, 0, 0);
          }
        };
      }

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
          if (packed && !occ.clearOf(dx, dy, dashLen * 0.6)) continue;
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
            var taper = 1; /* polish: no width step on the end chunks */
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

      /* Packed ribbons: each colour chunk is stroked with butt caps and
         overlaps one step into the next chunk (which is drawn over it),
         so colour breaks are crisp and square to the flow with no wedge
         gaps on bends; the two true ends get round caps (square caps in
         Snap). Ribbons never overlap, so draw order is irrelevant. */
      ctx.lineJoin = 'round';
      for (var pr = 0; pr < packedRibbons.length; pr++) {
        var rb2 = packedRibbons[pr], pts2 = rb2.pts;
        ctx.lineWidth = rb2.w;
        ctx.lineCap = 'butt';
        for (var c2 = 0; c2 < rb2.chunks.length; c2++) {
          var ch2 = rb2.chunks[c2];
          var to2 = Math.min(pts2.length - 1, ch2.to + (c2 < rb2.chunks.length - 1 ? 1 : 0));
          ctx.strokeStyle = ch2.colour;
          ctx.beginPath();
          ctx.moveTo(pts2[ch2.from].x, pts2[ch2.from].y);
          for (var p2 = ch2.from + 1; p2 <= to2; p2++) ctx.lineTo(pts2[p2].x, pts2[p2].y);
          ctx.stroke();
        }
        if (fam.id !== 'snap') {
          var e0 = pts2[0], e1 = pts2[pts2.length - 1];
          ctx.fillStyle = rb2.chunks[0].colour;
          ctx.beginPath(); ctx.arc(e0.x, e0.y, rb2.w / 2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = rb2.chunks[rb2.chunks.length - 1].colour;
          ctx.beginPath(); ctx.arc(e1.x, e1.y, rb2.w / 2, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();

      /* test harness only: independent brute-force clearance audit of
         the packed result — densely resamples every drawn polyline and
         measures the smallest edge-to-edge distance between different
         ribbons (negative would mean an overlap). Shell never sets it. */
      var packingCheck = null;
      if (packed && options.verifyPacking) {
        var sm = [];
        packedRibbons.forEach(function (rb, id) {
          for (var q = 0; q < rb.pts.length - 1; q++) {
            var a0 = rb.pts[q], a1 = rb.pts[q + 1];
            var segL = Math.hypot(a1.x - a0.x, a1.y - a0.y);
            var nn = Math.max(1, Math.ceil(segL / (rb.w * 0.25)));
            for (var t = 0; t < nn; t++)
              sm.push([a0.x + (a1.x - a0.x) * t / nn, a0.y + (a1.y - a0.y) * t / nn, rb.w / 2, id]);
          }
          var l = rb.pts[rb.pts.length - 1]; sm.push([l.x, l.y, rb.w / 2, id]);
        });
        var cell = ribbonW * 1.3, hm = {}, minGap = Infinity;
        sm.forEach(function (p, i) { var k = Math.floor(p[0] / cell) + ',' + Math.floor(p[1] / cell); (hm[k] || (hm[k] = [])).push(i); });
        sm.forEach(function (p) {
          var cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell);
          for (var oy = -2; oy <= 2; oy++) for (var ox = -2; ox <= 2; ox++) {
            var b = hm[(cx + ox) + ',' + (cy + oy)]; if (!b) continue;
            for (var z = 0; z < b.length; z++) { var o = sm[b[z]]; if (o[3] === p[3]) continue;
              var g = Math.hypot(o[0] - p[0], o[1] - p[1]) - o[2] - p[2];
              if (g < minGap) minGap = g; }
          }
        });
        packingCheck = { ribbons: packedRibbons.length, samples: sm.length, minGapPx: minGap };
      }

      return {
        packingCheck: packingCheck,
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Current', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Packing', value: packed ? 'Packed' : 'Layered' },
          { name: 'Scale / Turbulence', value: scale.name + ' / ' + Math.round(4 + effTurb * 94) + '%' }
        ]
      };
    }
  };
})();
