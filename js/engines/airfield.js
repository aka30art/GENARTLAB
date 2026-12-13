// AIRFIELD — Adaptive Atmospheric Flow, v2 (13 Dec 2026).
// Museum-grade atmospheric flow & synoptic fluid-dynamics plates: wind-tunnel
// photography x engraved meteorological wind atlas x kinetic layered brushwork.
// Identity preserved: a wind / vortex streamline engine with the original seven
// poetic archetypes (The Wall, The Passage, The Drift, The Basin, The Break,
// The Convergence, The Expanse), six flow behaviours and four vortex
// personalities. 12-family minimum (batch 5) adds five archetypes: The Lee
// (ridge lee waves + rotors), The Wake (von Karman street behind an island),
// The Gyre (double gyre, western boundary current), The Archipelago (island
// chain with lee eddies) and The Outflow (downburst gust front, Rankine body). v2 rebuilds the physics and the rendering:
//  * every archetype is an analytic stream function (incompressible, so
//    streamlines never cross) plus optional velocity potentials (sinks /
//    sources for spiral inflow); calm islands deflect the flow as true
//    potential-flow cylinders (psi' = psi0 + (psi - psi0)(1 - a^2/r^2)), so
//    currents compress and accelerate around them instead of being clipped;
//  * Jobard-Lefer evenly-spaced streamlines (distance grid + stratified seed
//    queue) fill the canvas edge to edge at every aspect ratio, with calm eyes,
//    saddles and island halos as breathing negative space;
//  * layers: tonal ground wash (Nocturnal dark ground or Synoptic Plate light
//    ground) -> engraved isobars -> hairline secondary streamlines -> tapered,
//    velocity-weighted hero currents (pointed tips, colour progression,
//    luminous cores / ink-depth shadow) -> restrained vortex rings and
//    stagnation crosshairs -> print grain.
// Canvas2D only, no DOM; all randomness from the supplied rng.
(function () {
  'use strict';
  var PALETTES = [
15-    ['Neon Tide', ['#030811', '#00E5FF', '#087BFF', '#FF2879', '#FF6B35']],
16-    ['Solar Current', ['#080512', '#123CFF', '#00D7D7', '#FFB000', '#FF304F']],
17-    ['Aurora Field', ['#020D13', '#00F5A0', '#00C8FF', '#7C4DFF', '#E5FF3D']],
18-    ['Crimson Drift', ['#100509', '#FF1744', '#FF4D00', '#FF9E00', '#FF006E']],
19-    ['Electric Bloom', ['#090316', '#2855FF', '#8A2BFF', '#F000FF', '#FF4FA3']],
20-    ['Verdant Flux', ['#030D0B', '#00FF85', '#A6FF00', '#00D5C0', '#D9FF36']],
21-    ['Magenta Current', ['#10030D', '#FF00A8', '#FF3D71', '#FF6B35', '#C000FF']],
22-    ['Cobalt Ember', ['#030814', '#0066FF', '#00C8FF', '#FF6A00', '#FF244F']],
23-    ['Lime Pressure', ['#070D08', '#B7FF00', '#37F56B', '#00D7B8', '#F4FF3D']],
24-    ['Violet Spiral', ['#090315', '#632BFF', '#A100FF', '#FF20D0', '#FF4F91']],
25-    ['Amber Shift', ['#100803', '#FFB000', '#FF6A00', '#FF3D00', '#FFCB45']],
26-    ['Ocean Plasma', ['#020811', '#00E5FF', '#00A0FF', '#2855FF', '#6348FF']],
27-    ['Radiant Noise', ['#10050B', '#FF2D87', '#FF4B4B', '#FF7A18', '#FFC247']],
28-    ['Terra Electric', ['#0B0807', '#E6A23C', '#FF5A36', '#C52C64', '#00E6CF']],
29-    ['Spectral Night', ['#05050C', '#00D9FF', '#7B4DFF', '#FF36B8', '#F6FF62']]
  ];
  var ARCHETYPES = [
    { name: 'The Wall', type: 0 }, { name: 'The Passage', type: 1 },
    { name: 'The Drift', type: 2 }, { name: 'The Basin', type: 3 },
    { name: 'The Break', type: 4 }, { name: 'The Convergence', type: 5 },
    { name: 'The Expanse', type: 6 },
    // 12-family minimum (batch 5): five further synoptic archetypes
    { name: 'The Lee', type: 7 }, { name: 'The Wake', type: 8 },
    { name: 'The Gyre', type: 9 }, { name: 'The Archipelago', type: 10 },
    { name: 'The Outflow', type: 11 }
  ];
  var BEHAVIOURS = ['Laminar flow', 'Shear layers', 'Localized turbulence',
    'Recirculation', 'Divergent streams', 'Confluence'];
  var VORTEX_TYPES = ['Tight rotational core', 'Broad bending field',
    'Elongated spiral', 'Displaced eddy'];
  var TAU = Math.PI * 2;

  function slugId(n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) { var c = rgb(hex); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function rgba(hex, a) { var c = rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mixC(h1, h2, t, a) {
    var c1 = rgb(h1), c2 = rgb(h2);
    return 'rgba(' + Math.round(c1[0] + (c2[0] - c1[0]) * t) + ',' + Math.round(c1[1] + (c2[1] - c1[1]) * t) + ',' +
      Math.round(c1[2] + (c2[2] - c1[2]) * t) + ',' + (a == null ? 1 : a) + ')';
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // ln(cosh x + c) without overflow (|c| < 1)
  function lnCoshC(x, c) { var X = Math.abs(x), e = Math.exp(-X); return X + Math.log(0.5 * (1 + e * e) + c * e); }
  function uniquePalette(palette) {
    if (!Array.isArray(palette)) return null;
    var seen = {}, out = [];
    for (var i = 0; i < palette.length; i++) {
      var c = palette[i];
      if (typeof c !== 'string') continue;
      c = c.trim();
      if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(c)) continue;
      var key = c.toUpperCase();
      if (key.length === 4) key = '#' + key[1] + key[1] + key[2] + key[2] + key[3] + key[3];
      if (!seen[key]) { seen[key] = true; out.push(c); }
    }
    return out.length ? out : null;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['airfield'] = {
    id: 'airfield',
    name: 'AIRFIELD',
    supportsExternalPalette: true,
    families: ARCHETYPES.map(function (a) { return { id: slugId(a.name), name: a.name }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var W = width, H = height, S = Math.min(W, H), ax = W / S, ay = H / S, cx = ax / 2, cy = ay / 2;

      // ---- palette roles ------------------------------------------------
      var external = uniquePalette(options.palette), supplied, paletteName, cols;
      if (external) { supplied = external; paletteName = options.paletteName || 'Custom'; cols = external.slice(); }
      else { var pal = rng.pick(PALETTES); supplied = pal[1].slice(); paletteName = pal[0]; cols = supplied.slice(); }
      if (cols.length === 1) cols.push(luminance(cols[0]) > 128 ? '#111111' : '#F2F0EA');
      var byLum = cols.slice().sort(function (a, b) { return luminance(a) - luminance(b); });
      var dark = byLum[0], light = byLum[byLum.length - 1];
      function meanContrast(g) { var s = 0, n = 0; cols.forEach(function (c) { if (c !== g) { s += Math.abs(luminance(c) - luminance(g)); n++; } }); return n ? s / n : 0; }
      var cN = meanContrast(dark), cP = meanContrast(light);
      var pPlate = luminance(light) > 165 ? clamp(0.85 * cP / (cP + cN + 1e-6), 0, 0.68) : 0;
      var plate = rng() < pPlate;
      var ground = plate ? light : dark, gl = luminance(ground);
      var currents = cols.filter(function (c) { return c !== ground; })
        .sort(function (a, b) { return Math.abs(luminance(b) - gl) - Math.abs(luminance(a) - gl); });
      var wSeed = [0.34, 0.25, 0.18, 0.12, 0.07, 0.05, 0.04, 0.03];
      var weights = currents.map(function (c, i) { return wSeed[Math.min(i, wSeed.length - 1)]; });
      var wt = weights.reduce(function (a, b) { return a + b; }, 0);
      weights = weights.map(function (w) { return w / wt; });
      function pickW() { var r = rng(), a = 0; for (var i = 0; i < weights.length; i++) { a += weights[i]; if (r < a) return i; } return weights.length - 1; }
      var ink = currents[0];
      var bright = currents.slice().sort(function (a, b) { return luminance(b) - luminance(a); })[0];
      var accent = plate ? ink : bright;

      // ---- archetype / behaviour / personality --------------------------
      var arche = null;
      if (options.forcePattern) ARCHETYPES.forEach(function (a) { if (slugId(a.name) === options.forcePattern) arche = a; });
      if (!arche) arche = rng.pick(ARCHETYPES);
      var bi = rng.int(0, BEHAVIOURS.length - 1), behaviour = BEHAVIOURS[bi];
      var pv = rng.int(0, VORTEX_TYPES.length - 1), vortexType = VORTEX_TYPES[pv];

      var psiT = [], phiT = [], obst = [], eyes = [], marks = [], saddles = [], glow = { x: cx, y: cy };
      var bandMode = 'psi', spiral = null;
      function frame(t, ox, oy) {
        var c = Math.cos(t), s = Math.sin(t);
        return { c: c, s: s,
          p: function (x, y) { return (x - ox) * c + (y - oy) * s; },
          q: function (x, y) { return -(x - ox) * s + (y - oy) * c; },
          xy: function (p, q) { return [ox + p * c - q * s, oy + p * s + q * c]; },
          hp: 0.5 * (Math.abs(c) * ax + Math.abs(s) * ay), hq: 0.5 * (Math.abs(s) * ax + Math.abs(c) * ay) };
      }
      function addUniform(U, t) { var c = Math.cos(t), s = Math.sin(t); psiT.push(function (x, y) { return U * ((y - cy) * c - (x - cx) * s); }); }
      function addSink(x, y, m, rc) { phiT.push(function (px, py) { var dx = px - x, dy = py - y; return -m * rc * Math.log(dx * dx + dy * dy + rc * rc); }); }
      function addVortex(x, y, G, size, kind, noPersona) {
        var sz = size, g = G, e = 1, ang = rng() * TAU, sink = 0;
        if (!noPersona) {
          if (pv === 0) { sz *= 0.6; g *= 1.25; }
          else if (pv === 1) { sz *= 1.55; g *= 0.85; }
          else if (pv === 2) { e = rng.range(1.45, 2.0); sink = 0.3; }
          else { x += rng.range(-0.05, 0.05); y += rng.range(-0.05, 0.05); }
        }
        var ca = Math.cos(ang), sa = Math.sin(ang), rc2 = sz * sz;
        var o = { x: x, y: y, g: g, r: sz };
        if (kind === 'log') psiT.push(o.fn = function (px, py) { var dx = px - o.x, dy = py - o.y, u = (dx * ca + dy * sa) / e, v = (-dx * sa + dy * ca) * e; return o.g * sz * Math.log(u * u + v * v + rc2); });
        else psiT.push(o.fn = function (px, py) { var dx = px - o.x, dy = py - o.y, u = (dx * ca + dy * sa) / e, v = (-dx * sa + dy * ca) * e; return -o.g * sz * 1.65 * Math.exp(-(u * u + v * v) / (2 * rc2)); });
        if (sink) addSink(x, y, sink * Math.abs(g) * 0.5, sz);
        if (!noPersona && pv === 3 && rng() < 0.7) {
          var da = rng() * TAU, dd = sz * rng.range(2.2, 3.2);
          marks.push(addVortex(x + Math.cos(da) * dd, y + Math.sin(da) * dd, -g * 0.7, sz * 0.45, 'gauss', true));
        }
        return o;
      }
      function velOf(fn, x, y) { var h = 1e-4; return [(fn(x, y + h) - fn(x, y - h)) / (2 * h), -(fn(x + h, y) - fn(x - h, y)) / (2 * h)]; }
      function addWaves(n, amp, kmin, kmax, win) {
        for (var i = 0; i < n; i++) {
          (function () {
            var k = rng.range(kmin, kmax), a = rng() * TAU, ph = rng() * TAU, c = Math.cos(a), s = Math.sin(a), A = amp * rng.range(0.6, 1.2) / k;
            if (win) psiT.push(function (x, y) { var dx = x - win.x, dy = y - win.y; return A * Math.sin(k * (x * c + y * s) + ph) * Math.exp(-(dx * dx + dy * dy) / (2 * win.s * win.s)); });
            else psiT.push(function (x, y) { return A * Math.sin(k * (x * c + y * s) + ph); });
          })();
        }
      }
      var dsep;
      var tall = ay > ax * 1.15, wide = ax > ay * 1.15;

      switch (arche.type) {
        case 0: { // The Wall — shear front, converging currents swept along a curved boundary
          var tw = -Math.PI / 2 + rng.range(-0.75, 0.75) + (wide ? rng.pick([-0.5, 0.5]) : 0);
          var fw = frame(tw, cx + rng.range(-0.12, 0.12) * ax, cy + rng.range(-0.1, 0.1) * ay);
          var A0 = rng.range(0.04, 0.11), k0 = rng.range(2.6, 5.5), ph0 = rng() * TAU, w1 = rng.range(0.05, 0.09), w2 = rng.range(0.2, 0.3);
          var Cin = rng.range(1.2, 1.6), J = rng.range(2.2, 3.2), B = rng.range(0.05, 0.2), p0 = fw.hp * rng.range(0.45, 0.8);
          psiT.push(function (x, y) {
            var p = fw.p(x, y), q = fw.q(x, y), qq = q - A0 * Math.sin(k0 * p + ph0);
            return Cin * (p + p0) * Math.tanh(qq / w2) * 0.6 + J * w1 * Math.tanh(qq / w1) + B * qq;
          });
          var ne = rng.int(3, 5);
          for (var i0 = 0; i0 < ne; i0++) {
            var pe = -fw.hp * 0.7 + (i0 + rng.range(0.2, 0.8)) / ne * fw.hp * 1.6, side = i0 % 2 ? 1 : -1;
            var qe = A0 * Math.sin(k0 * pe + ph0) + side * rng.range(0.07, 0.15), xy0 = fw.xy(pe, qe);
            marks.push(addVortex(xy0[0], xy0[1], side * rng.range(0.9, 1.4), rng.range(0.035, 0.06), 'gauss'));
          }
          var st = fw.xy(-p0, A0 * Math.sin(-k0 * p0 + ph0)); saddles.push({ x: st[0], y: st[1] });
          glow = { x: fw.xy(0, 0)[0], y: fw.xy(0, 0)[1] };
          dsep = 0.03; break;
        }
        case 1: { // The Passage — Venturi throat between twin counter-rotating calm islands
          var tp = (wide ? 0 : tall ? Math.PI / 2 : rng.pick([0, Math.PI / 2])) + rng.range(-0.35, 0.35) + (rng() < 0.5 ? Math.PI : 0);
          var fp = frame(tp, cx + rng.range(-0.06, 0.06), cy + rng.range(-0.06, 0.06));
          addUniform(1, tp);
          var a1 = rng.range(0.13, 0.19) * Math.min(1.25, Math.max(ax, ay)), gap = rng.range(0.045, 0.085), dl = rng.range(-0.08, 0.08);
          var throat = fp.xy(0, 0);
          [-1, 1].forEach(function (sd) {
            var c0 = fp.xy(sd * dl, sd * (a1 * rng.range(0.92, 1.08) + gap));
            var o = addVortex(c0[0], c0[1], rng.range(0.7, 1.15), a1 * 0.9, 'log');
            var v = velOf(o.fn, throat[0], throat[1]);
            if (v[0] * fp.c + v[1] * fp.s < 0) o.g = -o.g;
            obst.push({ x: c0[0], y: c0[1], a: a1 });
          });
          saddles.push({ x: throat[0], y: throat[1], soft: true });
          glow = { x: throat[0], y: throat[1] };
          dsep = 0.026; break;
        }
        case 2: { // The Drift — jet-stream bands with Rossby meanders and secondary eddies
          var td = rng.range(-0.28, 0.28) + (tall ? rng.pick([-0.5, 0.5]) : 0) + (rng() < 0.5 ? Math.PI : 0);
          var fd = frame(td, cx, cy);
          var nj = rng.int(2, 4) + (tall ? 1 : 0), jets = [];
          for (var j = 0; j < nj; j++) jets.push({ q: -fd.hq + (j + rng.range(0.3, 0.7)) / nj * 2 * fd.hq, w: rng.range(0.05, 0.12), J: rng.range(1.3, 2.4), A: rng.range(0.04, 0.12), k: TAU / rng.range(0.55, 1.2), ph: rng() * TAU });
          psiT.push(function (x, y) {
            var p = fd.p(x, y), q = fd.q(x, y), s = 0.4 * q;
            for (var i = 0; i < jets.length; i++) { var jj = jets[i]; s += jj.J * jj.w * Math.tanh((q - jj.q - jj.A * Math.sin(jj.k * p + jj.ph)) / jj.w); }
            return s;
          });
          for (var j2 = 0; j2 < jets.length - 1; j2++) {
            if (rng() < 0.25) continue;
            var pj = rng.range(-0.8, 0.8) * fd.hp, qj = (jets[j2].q + jets[j2 + 1].q) / 2, xyj = fd.xy(pj, qj);
            marks.push(addVortex(xyj[0], xyj[1], (j2 % 2 ? 1 : -1) * rng.range(1.0, 1.5), rng.range(0.045, 0.08), 'gauss'));
          }
          glow = { x: cx + rng.range(-0.2, 0.2) * ax, y: cy + rng.range(-0.2, 0.2) * ay };
          dsep = 0.032; break;
        }
        case 3: { // The Basin — cyclonic spiral with a calm eye and peripheral inflow
          var bx = cx + rng.range(-0.12, 0.12) * ax, by = cy + rng.range(-0.12, 0.12) * ay;
          var anti = rng() < 0.3, Gb = rng.range(1.4, 1.9) * (rng() < 0.5 ? 1 : -1), rcb = rng.range(0.07, 0.12);
          var eye = rng.range(0.04, 0.07);
          psiT.push(function (x, y) { var dx = x - bx, dy = y - by; return Gb * rcb * Math.log(dx * dx + dy * dy + rcb * rcb) * 2.2; });
          addSink(bx, by, (anti ? -1 : 1) * rng.range(0.5, 0.85) * 2.2, rcb);
          addUniform(rng.range(0.2, 0.4), rng() * TAU);
          if (pv === 3) marks.push(addVortex(bx + rng.range(-0.35, 0.35), by + rng.range(-0.35, 0.35), -0.9, 0.05, 'gauss', true));
          eyes.push({ x: bx, y: by, r: eye });
          marks.push({ x: bx, y: by, r: eye, eye: true });
          bandMode = 'spiral'; spiral = { x: bx, y: by, n: rng.int(3, 5), b: rng.range(1.0, 2.0) * (Gb > 0 ? 1 : -1) };
          glow = { x: bx, y: by };
          dsep = 0.026; break;
        }
        case 4: { // The Break — Kelvin-Helmholtz cat's-eye rollers (Stuart vortices)
          var tb = rng.range(-0.22, 0.22) + (rng() < 0.5 ? Math.PI : 0) + (tall ? rng.pick([-0.35, 0.35]) : 0);
          var fb = frame(tb, cx, cy);
          var layers = [{ q0: rng.range(-0.1, 0.1) * fb.hq, lam: rng.range(0.5, 0.85), eps: rng.range(0.4, 0.75), U: 1, lean: rng.range(0.3, 0.9) * (rng() < 0.5 ? 1 : -1), ph: rng() * TAU }];
          if (tall || rng() < 0.4) layers.push({ q0: layers[0].q0 + (rng() < 0.5 ? 1 : -1) * fb.hq * rng.range(0.5, 0.7), lam: rng.range(0.32, 0.5), eps: rng.range(0.3, 0.6), U: 0.6, lean: rng.range(-0.6, 0.6), ph: rng() * TAU });
          var Um = rng.range(0.0, 0.25);
          layers.forEach(function (L) { L.w = L.lam / TAU; });
          psiT.push(function (x, y) {
            var p = fb.p(x, y), q = fb.q(x, y), s = Um * q;
            for (var i = 0; i < layers.length; i++) { var L = layers[i], qq = q - L.q0, pp = p + L.lean * qq; s += L.U * L.w * lnCoshC(qq / L.w, L.eps * Math.cos(pp / L.w + L.ph)); }
            return s;
          });
          layers.forEach(function (L) {
            for (var n = -12; n <= 12; n++) {
              var pc = ((Math.PI + n * TAU) - L.ph) * L.w, xy = fb.xy(pc, L.q0);
              if (xy[0] > 0.04 && xy[0] < ax - 0.04 && xy[1] > 0.04 && xy[1] < ay - 0.04) marks.push({ x: xy[0], y: xy[1], r: L.w * 1.1, g: 1 });
            }
          });
          addWaves(3, 0.12, 9, 18, { x: cx, y: cy, s: 0.3 });
          glow = { x: fb.xy(0, layers[0].q0)[0], y: fb.xy(0, layers[0].q0)[1] };
          dsep = 0.027; break;
        }
        case 5: { // The Convergence — saddle stagnation with balanced counter-rotating dipoles
          var tc = rng() * TAU, fc = frame(tc, cx + rng.range(-0.05, 0.05), cy + rng.range(-0.05, 0.05));
          var Sg = rng.range(1.0, 1.5);
          psiT.push(function (x, y) { return Sg * fc.p(x, y) * fc.q(x, y); });
          var dP = Math.min(fc.hp * 0.55, rng.range(0.22, 0.32)), dQ = Math.min(fc.hq * 0.55, rng.range(0.2, 0.3)), sg = rng() < 0.5 ? 1 : -1;
          [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) {
            var xy = fc.xy(s[0] * dP * rng.range(0.9, 1.1), s[1] * dQ * rng.range(0.9, 1.1));
            marks.push(addVortex(xy[0], xy[1], sg * s[0] * s[1] * rng.range(1.6, 2.2), rng.range(0.07, 0.1), 'gauss'));
            addSink(xy[0], xy[1], 0.22, 0.06);
          });
          var c5 = fc.xy(0, 0); saddles.push({ x: c5[0], y: c5[1] });
          glow = { x: c5[0], y: c5[1] };
          dsep = 0.028; break;
        }
        case 7: { // The Lee — mountain lee waves: a ridge launches trapped waves with rotors beneath the crests
          var tl = (tall ? Math.PI / 2 : 0) + rng.range(-0.18, 0.18) + (rng() < 0.5 ? Math.PI : 0);
          var fl = frame(tl, cx, cy);
          addUniform(1, tl);
          var pr = -fl.hp * rng.range(0.42, 0.6), wr = rng.range(0.06, 0.1), hq0 = -fl.hq * (rng() < 0.5 ? 1 : -1), qs = hq0 < 0 ? 1 : -1;
          var lam = rng.range(0.2, 0.32) * Math.min(1.2, Math.max(1, fl.hp)), kw = TAU / lam, Ld = rng.range(0.9, 1.6), Dw = fl.hq * rng.range(1.4, 2.2);
          var Aw = rng.range(0.1, 0.15), hr = rng.range(0.12, 0.17), Dr = Math.max(hr * 1.6, fl.hq * 0.55);
          var mq = TAU / (fl.hq * rng.range(1.2, 1.8)), mph = rng() * TAU;
          psiT.push(function (x, y) {
            var p = fl.p(x, y), q = fl.q(x, y), dq = (q - hq0) * qs, d = p - pr;
            var eta = hr * Math.exp(-d * d / (wr * wr)) * Math.exp(-dq / Dr);
            if (d > -wr) {
              var on = d < wr ? (d + wr) / (2 * wr) : 1;
              eta += Aw * on * on * Math.exp(-Math.max(0, d) / Ld) * Math.sin(kw * Math.max(0, d)) * Math.exp(-dq / Dw) * (1 + 0.25 * Math.cos(mq * q + mph));
            }
            return q - qs * eta;
          });
          for (var n7 = 0; n7 < 8; n7++) {
            var pc7 = pr + (n7 + 0.75) * lam;
            if (pc7 > fl.hp + 0.05) break;
            var xy7 = fl.xy(pc7, hq0 + qs * rng.range(0.09, 0.14));
            marks.push(addVortex(xy7[0], xy7[1], qs * rng.range(0.55, 0.85) * Math.exp(-(pc7 - pr) / (Ld * 1.5)), rng.range(0.035, 0.05), 'gauss'));
          }
          var cr7 = fl.xy(pr, hq0 + qs * hr * 0.9); saddles.push({ x: cr7[0], y: cr7[1], soft: true });
          var g7 = fl.xy(pr + lam * 0.25, 0); glow = { x: g7[0], y: g7[1] };
          dsep = 0.026; break;
        }
        case 8: { // The Wake — von Karman vortex street shed behind a calm island
          var tk = (wide ? 0 : tall ? Math.PI / 2 : rng.pick([0, Math.PI / 2])) + rng.range(-0.22, 0.22) + (rng() < 0.5 ? Math.PI : 0);
          var fk = frame(tk, cx, cy);
          addUniform(1, tk);
          var ak = rng.range(0.07, 0.1), pck = -fk.hp + Math.max(0.2, fk.hp * 0.32), qck = rng.range(-0.04, 0.04);
          var c8 = fk.xy(pck, qck); obst.push({ x: c8[0], y: c8[1], a: ak });
          var hk = ak * rng.range(1.5, 1.9), lk = hk / 0.281 * rng.range(0.9, 1.05), sg8 = rng() < 0.5 ? 1 : -1, pk0 = pck + ak * 2.6;
          for (var n8 = 0; n8 < 14; n8++) {
            var p8 = pk0 + n8 * lk * 0.5;
            if (p8 > fk.hp + 0.1) break;
            var row = n8 % 2 ? 1 : -1, grow = 1 + (p8 - pk0) * 0.35;
            var xy8 = fk.xy(p8, qck + row * hk * 0.5 * grow);
            marks.push(addVortex(xy8[0], xy8[1], sg8 * row * rng.range(0.8, 1.0), ak * 0.62 * grow, 'gauss'));
          }
          var st8 = fk.xy(pck + ak * 1.02, qck); saddles.push({ x: st8[0], y: st8[1], soft: true });
          var fr8 = fk.xy(pck - ak * 1.02, qck); saddles.push({ x: fr8[0], y: fr8[1] });
          glow = { x: c8[0], y: c8[1] };
          dsep = 0.025; break;
        }
        case 9: { // The Gyre — ocean-basin double gyre with a western boundary current
          var tg = (ax >= ay ? Math.PI / 2 : 0) + rng.range(-0.12, 0.12) + (rng() < 0.5 ? Math.PI : 0);
          var fg = frame(tg, cx, cy);
          var ng = (Math.max(ax, ay) / Math.min(ax, ay) > 1.5 ? 3 : 2) + (rng() < 0.25 ? 1 : 0), dlt = rng.range(0.06, 0.1), Gg = rng.range(0.9, 1.2), hpq = fg.hp * 1.04, hqq = fg.hq * 1.04;
          var amp9 = [];
          for (var g9 = 0; g9 < ng; g9++) amp9.push(rng.range(0.75, 1.15));
          psiT.push(function (x, y) {
            var p = fg.p(x, y), q = fg.q(x, y), xi = (p + hpq) / (2 * hpq), et = (q + hqq) / (2 * hqq);
            var X = (1 - Math.exp(-Math.max(-0.3, xi) / dlt)) * (1 - xi);
            var gi = clamp(Math.floor(et * ng), 0, ng - 1);
            return Gg * amp9[gi] * X * Math.sin(Math.PI * ng * et) * 0.6;
          });
          for (var g10 = 0; g10 < ng; g10++) {
            var et0 = (g10 + 0.5) / ng, xyg = fg.xy(-hpq + 2 * hpq * rng.range(0.22, 0.32), -hqq + 2 * hqq * et0);
            marks.push({ x: xyg[0], y: xyg[1], r: 0.05, eye: true }); eyes.push({ x: xyg[0], y: xyg[1], r: 0.018 });
            if (g10 < ng - 1) {
              var sep = fg.xy(-hpq + 2 * hpq * rng.range(0.1, 0.18), -hqq + 2 * hqq * (g10 + 1) / ng);
              saddles.push({ x: sep[0], y: sep[1] });
              for (var e9 = 0; e9 < 2; e9++) {
                var xye = fg.xy(-hpq + 2 * hpq * rng.range(0.3, 0.75), -hqq + 2 * hqq * ((g10 + 1) / ng + (e9 ? 1 : -1) * rng.range(0.03, 0.06)));
                marks.push(addVortex(xye[0], xye[1], (e9 ? 1 : -1) * rng.range(0.25, 0.4), rng.range(0.03, 0.045), 'gauss'));
              }
            }
          }
          var wb = fg.xy(-hpq + 2 * hpq * dlt, 0); glow = { x: clamp(wb[0], 0.1, ax - 0.1), y: clamp(wb[1], 0.1, ay - 0.1) };
          dsep = 0.027; break;
        }
        case 10: { // The Archipelago — a chain of calm islands parting one broad current
          var ta = rng() * TAU, fa = frame(ta, cx, cy);
          addUniform(1, ta);
          var chainA = ta + Math.PI / 2 + rng.range(-0.6, 0.6), ux = Math.cos(chainA), uy = Math.sin(chainA), isl = [], tries = 0;
          var span = Math.abs(ux) * ax + Math.abs(uy) * ay, t0 = -span * 0.42, want = rng.int(4, 6);
          while (isl.length < want && tries++ < 80) {
            var ai = rng.range(0.035, 0.085) * (isl.length === 0 ? 1.3 : 1), tt = t0 + rng.range(0, span * 0.84), off = rng.range(-0.14, 0.14);
            var ix = cx + ux * tt - uy * off, iy = cy + uy * tt + ux * off;
            if (ix < ai + 0.04 || iy < ai + 0.04 || ix > ax - ai - 0.04 || iy > ay - ai - 0.04) continue;
            if (isl.some(function (o) { return Math.hypot(o.x - ix, o.y - iy) < o.a + ai + 0.06; })) continue;
            isl.push({ x: ix, y: iy, a: ai });
          }
          if (!isl.length) isl.push({ x: cx, y: cy, a: 0.08 });
          isl.forEach(function (o) {
            obst.push(o);
            var lee = fa.p(o.x, o.y) + o.a * rng.range(2.0, 2.6), q0 = fa.q(o.x, o.y), sgn = rng() < 0.5 ? 1 : -1;
            [-1, 1].forEach(function (sd) { var xy = fa.xy(lee, q0 + sd * o.a * 0.7); marks.push(addVortex(xy[0], xy[1], sgn * sd * rng.range(0.35, 0.55), o.a * 0.45, 'gauss', true)); });
            var fs = fa.xy(fa.p(o.x, o.y) - o.a * 1.02, q0); saddles.push({ x: fs[0], y: fs[1], soft: true });
          });
          glow = { x: isl[0].x, y: isl[0].y };
          dsep = 0.025; break;
        }
        case 11: { // The Outflow — a downburst gust front: radial outflow spreading into the ambient wind
          var to = rng() * TAU, fo = frame(to, cx, cy);
          var U11 = rng.range(0.6, 0.9);
          addUniform(U11, to);
          var po = -fo.hp * rng.range(0.15, 0.4), qo = fo.hq * rng.range(-0.2, 0.2), so = fo.xy(po, qo), rco = rng.range(0.05, 0.08), mo = rng.range(1.4, 1.9);
          addSink(so[0], so[1], -mo, rco);
          var rs = 2 * mo * rco / U11, stg = fo.xy(po - rs, qo);
          saddles.push({ x: stg[0], y: stg[1] });
          [-1, 1].forEach(function (sd) {
            var xy = fo.xy(po - rs * 0.35, qo + sd * rs * 0.95);
            marks.push(addVortex(xy[0], xy[1], sd * rng.range(0.7, 1.0), rng.range(0.05, 0.07), 'gauss'));
          });
          eyes.push({ x: so[0], y: so[1], r: rco * 0.55 }); marks.push({ x: so[0], y: so[1], r: rco * 0.55, eye: true });
          bandMode = 'spiral'; spiral = { x: so[0], y: so[1], n: rng.int(4, 7), b: rng.range(-0.25, 0.25) };
          glow = { x: so[0], y: so[1] };
          dsep = 0.026; break;
        }
        default: { // The Expanse — grand synoptic multi-cell field
          addUniform(rng.range(0.3, 0.55), rng() * TAU);
          var gcx = Math.max(2, Math.round(ax * 2.3)), gcy = Math.max(2, Math.round(ay * 2.3)), majors = [];
          for (var gy = 0; gy < gcy; gy++) for (var gx = 0; gx < gcx; gx++) {
            if (rng() < 0.3) continue;
            var mx = (gx + rng.range(0.25, 0.75)) / gcx * ax, my = (gy + rng.range(0.25, 0.75)) / gcy * ay;
            var o = addVortex(mx, my, ((gx + gy) % 2 ? 1 : -1) * rng.range(1.2, 1.9), rng.range(0.07, 0.12), 'log');
            majors.push(o); marks.push(o);
          }
          var nm = rng.int(3, 5);
          for (var mi = 0; mi < nm && majors.length; mi++) {
            var mj = rng.pick(majors), ma = rng() * TAU, md = mj.r * rng.range(1.6, 2.6);
            marks.push(addVortex(mj.x + Math.cos(ma) * md, mj.y + Math.sin(ma) * md, -Math.sign(mj.g) * rng.range(1.1, 1.6), rng.range(0.025, 0.045), 'gauss', true));
          }
          dsep = 0.033;
        }
      }

      // ---- flow behaviour modifiers ------------------------------------
      var fx0 = glow.x + rng.range(-0.3, 0.3), fy0 = glow.y + rng.range(-0.3, 0.3);
      fx0 = clamp(fx0, 0.15, ax - 0.15); fy0 = clamp(fy0, 0.15, ay - 0.15);
      if (bi === 0) addWaves(3, 0.02, 4, 8);
      else addWaves(4, 0.06, 5, 12);
      if (bi === 1) { var ts = rng() * TAU, ks = rng.range(9, 15), A1 = 0.3 / ks; psiT.push(function (x, y) { return A1 * Math.sin(ks * (-(x) * Math.sin(ts) + y * Math.cos(ts))); }); }
      else if (bi === 2) addWaves(4, 0.4, 10, 22, { x: fx0, y: fy0, s: 0.2 });
      else if (bi === 3) { var ra = rng() * TAU, rd = rng.range(0.06, 0.09); marks.push(addVortex(fx0 + Math.cos(ra) * rd, fy0 + Math.sin(ra) * rd, 1.2, rd * 0.8, 'gauss', true)); marks.push(addVortex(fx0 - Math.cos(ra) * rd, fy0 - Math.sin(ra) * rd, -1.2, rd * 0.8, 'gauss', true)); }
      else if (bi === 4) addSink(fx0, fy0, -rng.range(0.25, 0.4), 0.05);
      else if (bi === 5) { addSink(fx0, fy0, rng.range(0.25, 0.4), 0.05); eyes.push({ x: fx0, y: fy0, r: 0.012 }); saddles.push({ x: fx0, y: fy0, soft: true }); }
      if (!dsep) dsep = 0.03;
      dsep *= rng.range(0.92, 1.12);

      // ---- field: stream function + potential on a grid -----------------
      function psiPart(x, y, nO) {
        var s = 0, i;
        for (i = 0; i < psiT.length; i++) s += psiT[i](x, y);
        for (i = 0; i < nO; i++) { var o = obst[i], dx = x - o.x, dy = y - o.y, r2 = Math.max(dx * dx + dy * dy, o.a * o.a * 0.12); s = o.p0 + (s - o.p0) * (1 - o.a * o.a / r2); }
        return s;
      }
      for (var oi = 0; oi < obst.length; oi++) obst[oi].p0 = psiPart(obst[oi].x, obst[oi].y, oi);
      var M = 0.07, gs = Math.max(0.006, Math.sqrt((ax + 2 * M) * (ay + 2 * M) / 90000));
      var gnx = Math.ceil((ax + 2 * M) / gs) + 1, gny = Math.ceil((ay + 2 * M) / gs) + 1, NG = gnx * gny;
      var PSI = new Float64Array(NG), PHI = phiT.length ? new Float64Array(NG) : null;
      var VX = new Float32Array(NG), VY = new Float32Array(NG), SP = new Float32Array(NG);
      var nO = obst.length, i1, j1, k1;
      for (j1 = 0; j1 < gny; j1++) for (i1 = 0; i1 < gnx; i1++) {
        var X = -M + i1 * gs, Y = -M + j1 * gs; k1 = j1 * gnx + i1;
        PSI[k1] = psiPart(X, Y, nO);
        if (PHI) { var ph = 0; for (var pi = 0; pi < phiT.length; pi++) ph += phiT[pi](X, Y); PHI[k1] = ph; }
      }
      for (j1 = 0; j1 < gny; j1++) for (i1 = 0; i1 < gnx; i1++) {
        k1 = j1 * gnx + i1;
        var il = i1 > 0 ? k1 - 1 : k1, ir = i1 < gnx - 1 ? k1 + 1 : k1, ju = j1 > 0 ? k1 - gnx : k1, jd = j1 < gny - 1 ? k1 + gnx : k1;
        var dxs = (ir - il) === 2 ? 2 * gs : gs, dys = (jd - ju) === 2 * gnx ? 2 * gs : gs;
        var vx = (PSI[jd] - PSI[ju]) / dys, vy = -(PSI[ir] - PSI[il]) / dxs;
        if (PHI) { vx += (PHI[ir] - PHI[il]) / dxs; vy += (PHI[jd] - PHI[ju]) / dys; }
        VX[k1] = vx; VY[k1] = vy; SP[k1] = Math.sqrt(vx * vx + vy * vy);
      }
      function inMask(x, y) {
        for (var i = 0; i < obst.length; i++) { var dx = x - obst[i].x, dy = y - obst[i].y; if (dx * dx + dy * dy < obst[i].a * obst[i].a * 0.99) return true; }
        for (var e = 0; e < eyes.length; e++) { var ex = x - eyes[e].x, ey = y - eyes[e].y; if (ex * ex + ey * ey < eyes[e].r * eyes[e].r) return true; }
        return false;
      }
      var sx_ = 0, sy_ = 0, ss_ = 0, sp_ = 0;
      function sample(x, y) {
        var fx = (x + M) / gs, fy = (y + M) / gs, i = fx | 0, j = fy | 0;
        if (fx < 0 || fy < 0 || i >= gnx - 1 || j >= gny - 1) return false;
        var tx = fx - i, ty = fy - j, k = j * gnx + i, a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, d = tx * ty;
        sx_ = VX[k] * a + VX[k + 1] * b + VX[k + gnx] * c + VX[k + gnx + 1] * d;
        sy_ = VY[k] * a + VY[k + 1] * b + VY[k + gnx] * c + VY[k + gnx + 1] * d;
        sp_ = PSI[k] * a + PSI[k + 1] * b + PSI[k + gnx] * c + PSI[k + gnx + 1] * d;
        ss_ = Math.sqrt(sx_ * sx_ + sy_ * sy_);
        return true;
      }
      // speed statistics inside the canvas
      var spS = [], psS = [];
      for (j1 = 0; j1 < gny; j1 += 3) for (i1 = 0; i1 < gnx; i1 += 3) {
        var X2 = -M + i1 * gs, Y2 = -M + j1 * gs;
        if (X2 < 0 || Y2 < 0 || X2 > ax || Y2 > ay || inMask(X2, Y2)) continue;
        k1 = j1 * gnx + i1; spS.push(SP[k1]); psS.push(PSI[k1]);
      }
      spS.sort(function (a, b) { return a - b; }); psS.sort(function (a, b) { return a - b; });
      var spRef = spS[Math.floor(spS.length * 0.8)] || 1, spMin = spRef * 0.012;
      var psLo = psS[Math.floor(psS.length * 0.03)] || 0, psHi = psS[Math.floor(psS.length * 0.97)] || 1;

      // ---- Jobard-Lefer evenly spaced streamlines ------------------------
      function evenStreamlines(ds, dtest, h, maxSteps, minPts, seedX, seedY) {
        var cs = ds, gc = Math.ceil((ax + 2 * M) / cs) + 1, gr = Math.ceil((ay + 2 * M) / cs) + 1;
        var cells = new Array(gc * gr), PX = [], PY = [], PL = [], PS = [], PC = [], lines = [];
        var selfWin = dtest * 3;
        function near(x, y, d, line, s) {
          var ci = ((x + M) / cs) | 0, cj = ((y + M) / cs) | 0, d2 = d * d;
          for (var dj = -1; dj <= 1; dj++) {
            var jj = cj + dj; if (jj < 0 || jj >= gr) continue;
            for (var di = -1; di <= 1; di++) {
              var ii = ci + di; if (ii < 0 || ii >= gc) continue;
              var cell = cells[jj * gc + ii]; if (!cell) continue;
              for (var n = 0; n < cell.length; n++) {
                var id = cell[n], dx = PX[id] - x, dy = PY[id] - y;
                if (dx * dx + dy * dy < d2) { if (PL[id] === line && Math.abs(PS[id] - s) < selfWin) continue; return true; }
              }
            }
          }
          return false;
        }
        function insert(x, y, line, s) {
          var id = PX.length, c = (((y + M) / cs) | 0) * gc + (((x + M) / cs) | 0);
          PX.push(x); PY.push(y); PL.push(line); PS.push(s); PC.push(c);
          (cells[c] || (cells[c] = [])).push(id);
        }
        function trace(sx, sy, line) {
          var start = PX.length; insert(sx, sy, line, 0);
          sample(sx, sy); var seedSp = ss_, seedPsi = sp_;
          var parts = [[], []];
          for (var pass = 0; pass < 2; pass++) {
            var dir = pass ? -1 : 1, x = sx, y = sy, s = 0, arr = parts[pass];
            for (var st = 0; st < maxSteps; st++) {
              if (!sample(x, y) || ss_ < spMin) break;
              var d1x = sx_ / ss_ * dir, d1y = sy_ / ss_ * dir;
              if (!sample(x + 0.5 * h * d1x, y + 0.5 * h * d1y) || ss_ < spMin) break;
              var d2x = sx_ / ss_ * dir, d2y = sy_ / ss_ * dir;
              if (d1x * d2x + d1y * d2y < 0.3) break;
              var nx = x + h * d2x, ny = y + h * d2y; s += dir * h;
              if (nx < -M || ny < -M || nx > ax + M || ny > ay + M) break;
              if (inMask(nx, ny) || near(nx, ny, dtest, line, s)) break;
              sample(nx, ny); insert(nx, ny, line, s); arr.push(nx, ny, ss_);
              x = nx; y = ny;
            }
          }
          var n = 1 + (parts[0].length + parts[1].length) / 3;
          if (n < minPts) {
            for (var r = PX.length - 1; r >= start; r--) { cells[PC[r]].pop(); }
            PX.length = PY.length = PL.length = PS.length = PC.length = start;
            return null;
          }
          var pts = new Float32Array(n * 3), w = 0, b = parts[1];
          for (var i = b.length - 3; i >= 0; i -= 3) { pts[w++] = b[i]; pts[w++] = b[i + 1]; pts[w++] = b[i + 2]; }
          pts[w++] = sx; pts[w++] = sy; pts[w++] = seedSp;
          var f = parts[0]; for (var i2 = 0; i2 < f.length; i2++) pts[w++] = f[i2];
          return { pts: pts, n: n, sx: sx, sy: sy, psi: seedPsi };
        }
        function validSeed(x, y) {
          if (x < 0 || y < 0 || x > ax || y > ay || inMask(x, y)) return false;
          if (!sample(x, y) || ss_ < spMin * 2) return false;
          return !near(x, y, ds * 0.95, -1, 0);
        }
        var strat = [], sg = ds * 1.4;
        for (var yy = sg / 2; yy < ay; yy += sg) for (var xx = sg / 2; xx < ax; xx += sg) strat.push([xx + (rng() - 0.5) * sg, yy + (rng() - 0.5) * sg]);
        for (var si = strat.length - 1; si > 0; si--) { var sj = Math.floor(rng() * (si + 1)), tmp = strat[si]; strat[si] = strat[sj]; strat[sj] = tmp; }
        strat.unshift([seedX, seedY]);
        var queue = [], qi = 0, sti = 0, lid = 0;
        while (qi < queue.length || sti < strat.length) {
          var sd = qi < queue.length ? queue[qi++] : strat[sti++];
          if (!validSeed(sd[0], sd[1])) continue;
          var L = trace(sd[0], sd[1], lid);
          if (!L) continue;
          lid++; lines.push(L);
          var P = L.pts;
          for (var t = 1; t < L.n - 1; t += 2) {
            var tx = P[(t + 1) * 3] - P[(t - 1) * 3], ty = P[(t + 1) * 3 + 1] - P[(t - 1) * 3 + 1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
            var nxx = -ty / tl * ds, nyy = tx / tl * ds;
            queue.push([P[t * 3] + nxx, P[t * 3 + 1] + nyy], [P[t * 3] - nxx, P[t * 3 + 1] - nyy]);
          }
        }
        return lines;
      }
      var seedX = clamp(glow.x + dsep * 2.5, 0.02, ax - 0.02), seedY = clamp(glow.y + dsep * 1.5, 0.02, ay - 0.02);
      var heroH = dsep * 0.22;
      var heroes = evenStreamlines(dsep, dsep * 0.5, heroH, Math.ceil(4 / heroH), Math.ceil(dsep * 2.2 / heroH), seedX, seedY);
      var dsH = dsep / 3, hairH = dsH * 0.5;
      var hairs = evenStreamlines(dsH, dsH * 0.55, hairH, Math.ceil(3 / hairH), 6, seedX, seedY);

      // ---- colour bands ------------------------------------------------
      var nb = rng.int(6, 10), seq = [], prev = -1;
      for (var b2 = 0; b2 < nb; b2++) { var ci0 = pickW(), tries = 0; while (ci0 === prev && currents.length > 1 && tries++ < 8) ci0 = pickW(); seq.push(ci0); prev = ci0; }
      var bandShift = rng();
      heroes.forEach(function (L) {
        var t;
        if (bandMode === 'spiral') { var dx = L.sx - spiral.x, dy = L.sy - spiral.y; t = spiral.n * Math.atan2(dy, dx) / TAU + spiral.b * Math.log(Math.sqrt(dx * dx + dy * dy) + 1e-3); }
        else t = (L.psi - psLo) / ((psHi - psLo) || 1) * nb * 0.999 / nb * 1.0;
        var band = bandMode === 'spiral' ? Math.floor((((t + bandShift) % 1) + 1) % 1 * nb) : Math.floor(clamp(t, 0, 0.999) * nb);
        L.ci = rng() < 0.12 ? pickW() : seq[band % nb];
        var len = 0, P = L.pts;
        for (var i = 1; i < L.n; i++) { var ex = P[i * 3] - P[i * 3 - 3], ey = P[i * 3 + 1] - P[i * 3 - 2]; len += Math.sqrt(ex * ex + ey * ey); }
        L.len = len;
      });
      var byLen = heroes.slice().sort(function (a, b) { return b.len - a.len; });
      currents.forEach(function (c, ci) {
        var best = null;
        for (var i = 0; i < byLen.length; i++) if (byLen[i].ci === ci && !byLen[i].pure) { best = byLen[i]; break; }
        if (!best) for (var i3 = Math.min(byLen.length - 1, ci * 3); i3 < byLen.length; i3++) if (!byLen[i3].pure) { best = byLen[i3]; best.ci = ci; break; }
        if (best) best.pure = true;
      });

      // ---- drawing -----------------------------------------------------
      ctx.save();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
      var diag = Math.sqrt(W * W + H * H);
      var gx0 = glow.x * S, gy0 = glow.y * S;
      if (!plate) {
        var rg = ctx.createRadialGradient(gx0, gy0, 0, gx0, gy0, 0.6 * Math.max(W, H));
        rg.addColorStop(0, rgba(accent, 0.11)); rg.addColorStop(0.45, rgba(accent, 0.03)); rg.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
        var vg = ctx.createRadialGradient(W / 2, H / 2, 0.3 * diag, W / 2, H / 2, 0.56 * diag);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.3)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
      } else {
        var vp = ctx.createRadialGradient(W / 2, H / 2, 0.32 * diag, W / 2, H / 2, 0.58 * diag);
        vp.addColorStop(0, rgba(ink, 0)); vp.addColorStop(1, rgba(ink, 0.09));
        ctx.fillStyle = vp; ctx.fillRect(0, 0, W, H);
        var pg = ctx.createRadialGradient(gx0, gy0, 0, gx0, gy0, 0.5 * Math.max(W, H));
        pg.addColorStop(0, rgba(currents[Math.min(1, currents.length - 1)], 0.07)); pg.addColorStop(1, rgba(currents[Math.min(1, currents.length - 1)], 0));
        ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H);
      }
      var hairW = Math.max(0.35, S * 0.00075);

      // isobars: pressure = vortex lows + island highs + Bernoulli term + tilt
      var ps = 2, pnx = Math.floor(gnx / ps), pny = Math.floor(gny / ps), PR = new Float32Array(pnx * pny);
      var tilt = rng() * TAU, tAmp = rng.range(0.4, 0.9);
      for (j1 = 0; j1 < pny; j1++) for (i1 = 0; i1 < pnx; i1++) {
        var X3 = -M + i1 * ps * gs, Y3 = -M + j1 * ps * gs, v3 = -0.35 * Math.min(4, Math.pow(SP[j1 * ps * gnx + i1 * ps] / spRef, 2));
        v3 += tAmp * (X3 * Math.cos(tilt) + Y3 * Math.sin(tilt));
        for (var m3 = 0; m3 < marks.length; m3++) { var mk = marks[m3], dx3 = X3 - mk.x, dy3 = Y3 - mk.y, sgm = Math.max(0.12, mk.r * 3); v3 -= 1.2 * Math.exp(-(dx3 * dx3 + dy3 * dy3) / (2 * sgm * sgm)); }
        for (var o3 = 0; o3 < obst.length; o3++) { var ob = obst[o3], dx4 = X3 - ob.x, dy4 = Y3 - ob.y; v3 += 0.9 * Math.exp(-(dx4 * dx4 + dy4 * dy4) / (2 * ob.a * ob.a * 2.5)); }
        PR[j1 * pnx + i1] = v3;
      }
      var prs = Array.prototype.slice.call(PR).sort(function (a, b) { return a - b; });
      var plo = prs[Math.floor(prs.length * 0.02)], phi_ = prs[Math.floor(prs.length * 0.98)];
      var nLev = rng.int(12, 18), isoMinor = new Path2D(), isoMajor = new Path2D(), cell = ps * gs * S;
      for (var lv = 1; lv < nLev; lv++) {
        var level = plo + (phi_ - plo) * lv / nLev, path = lv % 4 === 0 ? isoMajor : isoMinor;
        for (j1 = 0; j1 < pny - 1; j1++) for (i1 = 0; i1 < pnx - 1; i1++) {
          var a0 = PR[j1 * pnx + i1] - level, a1_ = PR[j1 * pnx + i1 + 1] - level, a2 = PR[(j1 + 1) * pnx + i1 + 1] - level, a3 = PR[(j1 + 1) * pnx + i1] - level;
          var cs4 = (a0 > 0 ? 1 : 0) | (a1_ > 0 ? 2 : 0) | (a2 > 0 ? 4 : 0) | (a3 > 0 ? 8 : 0);
          if (cs4 === 0 || cs4 === 15) continue;
          var ox = (-M) * S + i1 * cell, oy = (-M) * S + j1 * cell, ptsE = [];
          if ((a0 > 0) !== (a1_ > 0)) ptsE.push(ox + cell * a0 / (a0 - a1_), oy);
          if ((a1_ > 0) !== (a2 > 0)) ptsE.push(ox + cell, oy + cell * a1_ / (a1_ - a2));
          if ((a3 > 0) !== (a2 > 0)) ptsE.push(ox + cell * a3 / (a3 - a2), oy + cell);
          if ((a0 > 0) !== (a3 > 0)) ptsE.push(ox, oy + cell * a0 / (a0 - a3));
          for (var e4 = 0; e4 + 3 < ptsE.length; e4 += 4) { path.moveTo(ptsE[e4], ptsE[e4 + 1]); path.lineTo(ptsE[e4 + 2], ptsE[e4 + 3]); }
        }
      }
      ctx.save();
      if (obst.length || eyes.length) {
        var calm = new Path2D(); calm.rect(0, 0, W, H);
        obst.forEach(function (o) { calm.moveTo(o.x * S + o.a * S, o.y * S); calm.arc(o.x * S, o.y * S, o.a * S, 0, TAU); });
        eyes.forEach(function (e) { calm.moveTo(e.x * S + e.r * S, e.y * S); calm.arc(e.x * S, e.y * S, e.r * S, 0, TAU); });
        ctx.clip(calm, 'evenodd');
      }
      var isoCol = plate ? ink : currents[Math.min(1, currents.length - 1)];
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = rgba(isoCol, plate ? 0.16 : 0.13); ctx.lineWidth = hairW * 1.1;
      ctx.setLineDash([S * 0.006, S * 0.0045]); ctx.stroke(isoMinor); ctx.setLineDash([]);
      ctx.strokeStyle = rgba(isoCol, plate ? 0.26 : 0.22); ctx.lineWidth = hairW * 1.7; ctx.stroke(isoMajor);

      // hairline secondary streamlines
      var hp = new Path2D();
      hairs.forEach(function (L) { var P = L.pts; hp.moveTo(P[0] * S, P[1] * S); for (var i = 1; i < L.n; i++) hp.lineTo(P[i * 3] * S, P[i * 3 + 1] * S); });
      ctx.strokeStyle = rgba(plate ? ink : currents[0], plate ? 0.17 : 0.15); ctx.lineWidth = hairW; ctx.stroke(hp);
      ctx.restore();

      // hero currents: tapered, velocity-weighted ribbons
      var wMax = dsep * rng.range(0.36, 0.48) * S, organic = rng.range(5, 11);
      function ribbon(L, scale, dx, dy) {
        var P = L.pts, n = L.n, sArr = new Float32Array(n), len = 0, i;
        for (i = 1; i < n; i++) { var ex = P[i * 3] - P[i * 3 - 3], ey = P[i * 3 + 1] - P[i * 3 - 2]; len += Math.sqrt(ex * ex + ey * ey); sArr[i] = len; }
        var T = Math.min(len * 0.32, dsep * 4.5), Lx = new Float32Array(n), Ly = new Float32Array(n), Rx = new Float32Array(n), Ry = new Float32Array(n);
        for (i = 0; i < n; i++) {
          var a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), tx = P[b * 3] - P[a * 3], ty = P[b * 3 + 1] - P[a * 3 + 1], tl = Math.sqrt(tx * tx + ty * ty) || 1;
          var spd = 0, cnt = 0; for (var k = Math.max(0, i - 3); k <= Math.min(n - 1, i + 3); k++) { spd += P[k * 3 + 2]; cnt++; }
          var sn = Math.min(1.25, spd / cnt / spRef), e = Math.min(sArr[i], len - sArr[i]);
          var taper = e >= T ? 1 : Math.pow(Math.sin(0.5 * Math.PI * e / T), 0.85);
          var w = 0.5 * wMax * scale * (0.3 + 0.7 * Math.pow(sn, 0.8)) * taper * (0.93 + 0.07 * Math.sin(sArr[i] * organic + L.sx * 9));
          var nx = -ty / tl * w, ny = tx / tl * w, px = P[i * 3] * S + dx, py = P[i * 3 + 1] * S + dy;
          Lx[i] = px + nx; Ly[i] = py + ny; Rx[i] = px - nx; Ry[i] = py - ny;
        }
        var path = new Path2D(); path.moveTo(Lx[0], Ly[0]);
        for (i = 1; i < n; i++) path.lineTo(Lx[i], Ly[i]);
        for (i = n - 1; i >= 0; i--) path.lineTo(Rx[i], Ry[i]);
        path.closePath(); return path;
      }
      heroes.sort(function (a, b) { return a.len - b.len; });
      if (plate) {
        ctx.fillStyle = rgba(ink, 0.13);
        heroes.forEach(function (L) { ctx.fill(ribbon(L, 1.05, S * 0.0012, S * 0.0017)); });
      }
      var used = {}; used[ground] = true;
      heroes.forEach(function (L) {
        var col = currents[L.ci], path = ribbon(L, 1, 0, 0); used[col] = true;
        if (!L.pure && L.len > 0.35 && currents.length > 1 && rng() < 0.32) {
          var col2 = currents[seq[(seq.indexOf(L.ci) + 1) % nb]] || currents[(L.ci + 1) % currents.length];
          if (col2 === col) col2 = currents[(L.ci + 1) % currents.length];
          var P = L.pts, gr = ctx.createLinearGradient(P[0] * S, P[1] * S, P[(L.n - 1) * 3] * S, P[(L.n - 1) * 3 + 1] * S);
          gr.addColorStop(0, col); gr.addColorStop(0.55, col); gr.addColorStop(1, col2);
          ctx.fillStyle = gr; used[col2] = true;
        } else ctx.fillStyle = col;
        ctx.fill(path);
        if (!plate && !L.pure && wMax > 5 && L.len > 0.2) {
          ctx.fillStyle = mixC(col, '#FFFFFF', 0.55, 0.42); ctx.fill(ribbon(L, 0.28, 0, 0));
        }
      });

      // vortex rings, island halos, stagnation crosshairs (restrained)
      var markCol = plate ? ink : bright;
      ctx.strokeStyle = rgba(markCol, plate ? 0.5 : 0.42); ctx.lineWidth = hairW * 1.2;
      marks.forEach(function (mk) {
        if (mk.x < -0.05 || mk.y < -0.05 || mk.x > ax + 0.05 || mk.y > ay + 0.05) return;
        var rr = mk.eye ? [1.0, 1.35, 1.9] : [0.35, 0.6];
        rr.forEach(function (f, i) { ctx.beginPath(); ctx.arc(mk.x * S, mk.y * S, mk.r * f * S, 0, TAU); ctx.globalAlpha = 1 - i * 0.3; ctx.stroke(); });
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(mk.x * S, mk.y * S, Math.max(0.8, S * 0.0014), 0, TAU); ctx.fillStyle = rgba(markCol, 0.6); ctx.fill();
      });
      obst.forEach(function (o) {
        ctx.beginPath(); ctx.arc(o.x * S, o.y * S, o.a * S * 0.985, 0, TAU); ctx.stroke();
        ctx.setLineDash([S * 0.004, S * 0.006]); ctx.beginPath(); ctx.arc(o.x * S, o.y * S, o.a * S * 0.7, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        var c4 = S * 0.012; ctx.beginPath(); ctx.moveTo(o.x * S - c4, o.y * S); ctx.lineTo(o.x * S + c4, o.y * S); ctx.moveTo(o.x * S, o.y * S - c4); ctx.lineTo(o.x * S, o.y * S + c4); ctx.stroke();
      });
      saddles.forEach(function (sd) {
        var L4 = S * (sd.soft ? 0.014 : 0.022), g4 = S * 0.006, X4 = sd.x * S, Y4 = sd.y * S;
        ctx.beginPath();
        ctx.moveTo(X4 - L4, Y4); ctx.lineTo(X4 - g4, Y4); ctx.moveTo(X4 + g4, Y4); ctx.lineTo(X4 + L4, Y4);
        ctx.moveTo(X4, Y4 - L4); ctx.lineTo(X4, Y4 - g4); ctx.moveTo(X4, Y4 + g4); ctx.lineTo(X4, Y4 + L4);
        ctx.stroke();
        if (!sd.soft) { ctx.beginPath(); ctx.arc(X4, Y4, L4 * 1.6, 0, TAU); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; }
      });

      // print grain (sparse, so palette colours stay exact)
      var gn = Math.round(W * H / 140), gsz = Math.max(1, Math.round(S / 1400));
      ctx.fillStyle = plate ? rgba(ink, 0.05) : 'rgba(255,255,255,0.045)';
      for (var g1 = 0; g1 < gn; g1++) ctx.fillRect(rng() * W, rng() * H, gsz, gsz);
      ctx.fillStyle = plate ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      for (var g2 = 0; g2 < gn / 2; g2++) ctx.fillRect(rng() * W, rng() * H, gsz, gsz);
      ctx.restore();

      return {
        pattern: arche.name,
        paletteName: paletteName,
        coloursUsed: supplied.filter(function (c) { return used[c]; }),
        streamlines: heroes.length,
        traitList: [
          { name: 'Composition', value: arche.name },
          { name: 'Palette', value: paletteName },
          { name: 'Flow behaviour', value: behaviour },
          { name: 'Atmosphere', value: (plate ? 'Synoptic Plate' : 'Nocturnal') + ' · ' + vortexType }
        ]
      };
    }
  };
})();
