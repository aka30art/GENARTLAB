// ORBITAL — celestial-mechanics plate engine for GENARTLAB.
// v2 (12 Dec 2026): upgraded from flat engraved circles to a gallery-grade
// astronomical print — antique orrery x Swiss astronomical plate x deep-space
// chart. Every scene is a true 3D Keplerian system (eccentricity, argument of
// periapsis, inclination, ascending node, mean-anomaly phase) projected with a
// tilt, so orbits are real tilted ellipses with bold periapsis arcs, dashed
// apoapsis tracks, phase ticks, apsidal lines and node markers.
//
// Bodies are shaded spheres lit from the system's star: crisp terminator
// (crescent or gibbous), limb glow, engraved hatching on the shadow side,
// banded gas giants (with spots), cratered rocky worlds, polar-capped ice
// worlds, and Saturnian ring systems with proper back/planet/front occlusion,
// Cassini-style gaps and a cast shadow. Stars have Corona rays, Diffraction
// spikes, or engraved Halo Rings; the Eclipse family has a full corona.
//
// Families (12, uniform pool; forcePattern ids in brackets; the last six were
// added in the 12-family minimum batch 6: Jovian Moons [jovian], Trojan Swarms
// [trojans], Exoplanet Transit [transit], Protoplanetary Disc [disk],
// Perihelion Rosette [rosette], Gravity Assist [slingshot]):
//   Orrery            [orrery]      classic tilted solar system: 6-7 ellipses, ringed giants,
//                                   moons, asteroid belt, Hohmann transfer arc, degree dial
//   Binary Waltz      [binary]      twin stars, figure-eight lemniscate, circumbinary orbits,
//                                   circumstellar planets
//   Eclipse Alignment [eclipse]     syzygy: dark occulter over the star, full corona, planets on
//                                   the alignment line
//   Resonance Web     [resonance]   period-locked planets joined by spirograph resonance chords,
//                                   Lagrange markers L1-L5, Hill contour
//   Comet & Belt      [comet]       eccentric comet with dual ion/dust tails crossing a clustered
//                                   asteroid belt
//   Tilted Observatory [observatory] steeply inclined ecliptic plane graticule, inclined orbits,
//                                   vertical drop-lines to the plane, polar axis
//
// Palette roles (no hardcoded colours): darkest = void, lightest = paper,
// most saturated middle = accent, the other two = secondaries. A seeded
// Deep Space (dark ground) or Plate (light ground, dark ink) mode swaps
// ground/ink so the same family reads as a night chart or a printed plate.
// A solid 5-swatch colour-register bar sits inside the chart frame.
// Everything fills the full canvas edge to edge (ground fill, nebular wash,
// celestial graticule, star field, grain, frame ticks) at every aspect ratio.
//
// Traits (exactly 4): Family, Palette, Optics (star optics + Deep Space /
// Plate), Bodies (stars + planets + moons + comet nuclei drawn).
// Seeded rng only; deterministic.
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var FAMILIES = [
    { id: 'orrery', name: 'Orrery' },
    { id: 'binary', name: 'Binary Waltz' },
    { id: 'eclipse', name: 'Eclipse Alignment' },
    { id: 'resonance', name: 'Resonance Web' },
    { id: 'comet', name: 'Comet & Belt' },
    { id: 'observatory', name: 'Tilted Observatory' },
    // 12-family minimum (batch 6)
    { id: 'jovian', name: 'Jovian Moons' },
    { id: 'trojans', name: 'Trojan Swarms' },
    { id: 'transit', name: 'Exoplanet Transit' },
    { id: 'disk', name: 'Protoplanetary Disc' },
    { id: 'rosette', name: 'Perihelion Rosette' },
    { id: 'slingshot', name: 'Gravity Assist' }
  ];
  var OPTICS = ['Corona', 'Diffraction', 'Halo Rings'];

  function rgbOf(hex) {
    var mm = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(String(hex));
    if (mm) return [+mm[1], +mm[2], +mm[3]];
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function satOf(hex) {
    var c = rgbOf(hex), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function alpha(hex, a) { var c = rgbOf(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mix(a, b, t) {
    var x = rgbOf(a), y = rgbOf(b);
    return 'rgb(' + Math.round(x[0] + (y[0] - x[0]) * t) + ',' + Math.round(x[1] + (y[1] - x[1]) * t) + ',' + Math.round(x[2] + (y[2] - x[2]) * t) + ')';
  }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['orbital'] = {
    id: 'orbital',
    name: 'ORBITAL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, W, H, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice()
        : ['#1E1A16', '#EFE6CE', '#C8442A', '#7FB3B0', '#E0A458'];
      var paletteName = options.paletteName || 'ORBITAL Reference';
      var S = Math.min(W, H), L = Math.max(W, H);
      var lw = Math.max(1, S * 0.0011);

      /* ---- palette roles ---- */
      var sorted = palette.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
      var voidC = sorted[0], paper = sorted[sorted.length - 1];
      var mids = sorted.slice(1, sorted.length - 1);
      if (!mids.length) mids = [paper];
      var accent = mids[0], ai = 0;
      for (var i = 1; i < mids.length; i++) if (satOf(mids[i]) > satOf(accent)) { accent = mids[i]; ai = i; }
      var secs = [];
      for (var j = 0; j < mids.length; j++) if (j !== ai) secs.push(mids[j]);
      if (!secs.length) secs = [accent];
      if (secs.length < 2) secs.push(accent);
      var deep = rng() < 0.62;
      var ground = deep ? voidC : paper, ink = deep ? paper : voidC;
      var bodyCols = [accent, secs[0], secs[1], ink];

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var optics = OPTICS[Math.floor(rng() * OPTICS.length)];
      if (fam.id === 'eclipse') optics = 'Eclipse Corona';

      /* ---- view: tilted orthographic projection of a 3D system ---- */
      var portrait = H > W * 1.12, obs = fam.id === 'observatory';
      var vA = rng.range(0, TAU);
      var vE = obs ? (portrait ? rng.range(0.62, 0.8) : rng.range(0.36, 0.5)) : rng.range(0.8, 1.05);
      var roll = obs ? rng.range(-0.05, 0.05) : (portrait ? Math.PI / 2 + rng.range(-0.15, 0.15) : rng.range(-0.18, 0.18));
      if (fam.id === 'transit') vE = 0.07 + 0.04 * Math.abs(Math.sin(vA));
      var U = obs ? 0.39 * W : 0.39 * L;
      var cx0 = W / 2, cy0 = H / 2;
      var cA = Math.cos(vA), sA = Math.sin(vA), sE = Math.sin(vE), cE = Math.cos(vE), cR = Math.cos(roll), sR = Math.sin(roll);
      function P3(X, Y, Z) {
        var x1 = X * cA - Y * sA, y1 = X * sA + Y * cA;
        var sx = x1, sy = y1 * sE - Z * cE;
        return [cx0 + sx * cR - sy * sR, cy0 + sx * sR + sy * cR];
      }
      function nuOf(M, e) {
        var E = M;
        for (var k = 0; k < 7; k++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        return 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
      }
      function mkOrbit(a, e, w, O, inc, fx, fy, fz) { return { a: a, e: e, w: w, O: O, i: inc, fx: fx || 0, fy: fy || 0, fz: fz || 0 }; }
      function oPos(o, th) {
        var r = o.a * (1 - o.e * o.e) / (1 + o.e * Math.cos(th));
        var xo = r * Math.cos(th), yo = r * Math.sin(th), cw = Math.cos(o.w), sw = Math.sin(o.w);
        var x1 = xo * cw - yo * sw, y1 = xo * sw + yo * cw;
        var y2 = y1 * Math.cos(o.i), z = y1 * Math.sin(o.i), cO = Math.cos(o.O), sO = Math.sin(o.O);
        return [o.fx + x1 * cO - y2 * sO, o.fy + x1 * sO + y2 * cO, o.fz + z];
      }
      function oScr(o, th) { var p = oPos(o, th); return P3(p[0], p[1], p[2]); }
      function oScrM(o, M) { return oScr(o, nuOf(M, o.e)); }
      function pathTh(o, t0, t1, n) {
        ctx.beginPath();
        for (var k = 0; k <= n; k++) {
          var s = oScr(o, t0 + (t1 - t0) * k / n);
          if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]);
        }
      }
      function diamond(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
      function tri(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.87, y + r * 0.5); ctx.lineTo(x - r * 0.87, y + r * 0.5); ctx.closePath(); }

      /* ---- scene state ---- */
      var placed = [], stars = [], bodies = [], belts = [], orbits = [], under = [], over = [], post = [];
      function free(x, y, r) {
        if (x < r * 0.85 || x > W - r * 0.85 || y < r * 0.85 || y > H - r * 0.85) return false;
        for (var k = 0; k < placed.length; k++)
          if (Math.hypot(x - placed[k].x, y - placed[k].y) < r + placed[k].r + S * 0.012) return false;
        return true;
      }
      function nearestStar(x, y) {
        var b = stars[0], bd = 1e18;
        for (var k = 0; k < stars.length; k++) { var d = Math.hypot(x - stars[k].x, y - stars[k].y); if (d < bd) { bd = d; b = stars[k]; } }
        return b;
      }
      function addStar(x, y, r, core, glow) { var s = { x: x, y: y, r: r, core: core, glow: glow, big: r }; stars.push(s); placed.push({ x: x, y: y, r: r * 1.5 }); return s; }
      function mkBody(x, y, r, type, colIdx, o) {
        o = o || {};
        if (!o.noScale) r *= 1.3;
        var b = { x: x, y: y, r: r, type: type, base: bodyCols[colIdx % bodyCols.length], k: 0, rimAll: !!o.rimAll,
          bands: [], craters: [], ring: null, moons: [], spot: null, tilt: rng.range(-0.35, 0.35) };
        var st = nearestStar(x, y), dx = st.x - x, dy = st.y - y, dd = Math.hypot(dx, dy) || 1;
        b.lx = dx / dd; b.ly = dy / dd;
        b.k = o.k !== undefined ? o.k : (rng() < 0.42 ? rng.range(-0.88, -0.25) : rng.range(0.05, 0.72));
        if (type === 'gas' || type === 'ice') {
          var nb = type === 'gas' ? rng.int(8, 13) : rng.int(5, 8);
          for (var q = 0; q < nb; q++) b.bands.push({ y: rng.range(-0.92, 0.92), w: rng.range(0.025, 0.11), c: rng() < 0.5 ? 0 : 1, a: rng.range(0.18, 0.5) });
          if (type === 'gas' && rng() < 0.7) b.spot = { u: rng.range(-0.35, 0.35), v: rng.range(0.12, 0.45), s: rng.range(0.12, 0.2) };
        } else {
          var nc = rng.int(14, 26);
          for (var c = 0; c < nc; c++) { var an = rng.range(0, TAU), dist = Math.sqrt(rng()) * 0.9; b.craters.push({ u: dist * Math.cos(an), v: dist * Math.sin(an), s: rng.range(0.035, 0.13) }); }
        }
        if (o.ring) {
          var inner = rng.range(1.28, 1.45), outer = rng.range(2.05, 2.5), u = 0, bd = [];
          var gap = rng.range(0.56, 0.64);
          while (u < 1) {
            var w = rng.range(0.04, 0.16), u1 = Math.min(1, u + w);
            var isGap = (u < gap && u1 > gap) || rng() < 0.12;
            if (!isGap) bd.push({ u0: u, u1: u1, c: rng.int(0, 3), a: rng.range(0.55, 0.95) });
            u = u1 + (isGap ? 0.03 : 0.004);
          }
          b.ring = { inner: inner, outer: outer, bands: bd, k: rng.range(0.16, 0.34), rot: roll + rng.range(-0.5, 0.5) };
        }
        var nm = o.moons || 0;
        for (var m = 0; m < nm; m++) b.moons.push({ ang: rng.range(0, TAU), d: rng.range(1.9, 3.4) * (b.ring ? 1.15 : 1), r: r * rng.range(0.1, 0.2), col: rng.int(0, 3) });
        bodies.push(b); placed.push({ x: x, y: y, r: r * (b.ring ? b.ring.outer : (nm ? 1.8 : 1.1)) });
        return b;
      }
      /* put a body on an orbit at a mean anomaly with room on the canvas */
      function onOrbit(o, r, reach, type, colIdx, opt) {
        var M = 0, s = null, ok = false;
        for (var t = 0; t < 70 && !ok; t++) { M = rng.range(-Math.PI, Math.PI); s = oScrM(o, M); ok = free(s[0], s[1], reach * 1.3); }
        if (!ok) return null;
        var b = mkBody(s[0], s[1], r, type, colIdx, opt); b.M = M; return b;
      }
      function pickOrbitStyle(k, n) { return (k % 3 === 0 ? 'ink' : (k % 3 === 1 ? 'a' : 'b')); }
      function orbitCol(k) { return k % 5 === 2 ? secs[0] : (k % 5 === 4 ? secs[1] : (k % 7 === 3 ? accent : ink)); }
      function addOrbit(o, col) { orbits.push({ o: o, col: col || ink }); }
      function addBelt(a, e, w, O, inc, spread, count, fx, fy, fz) {
        var o = mkOrbit(a, e, w, O, inc, fx, fy, fz), clumps = [];
        for (var c = 0; c < rng.int(5, 8); c++) clumps.push({ c: rng.range(0, TAU), s: rng.range(0.12, 0.45) });
        var pts = [];
        for (var p = 0; p < count; p++) {
          var th;
          if (rng() < 0.28) th = rng.range(0, TAU); else { var cl = clumps[Math.floor(rng() * clumps.length)]; th = cl.c + (rng() + rng() + rng() - 1.5) * cl.s * 1.6; }
          var rr = (rng() + rng() + rng() - 1.5) * spread;
          var oo = { a: a * (1 + rr), e: e, w: w, O: O, i: inc, fx: o.fx, fy: o.fy, fz: o.fz };
          var s = oScr(oo, th);
          pts.push({ x: s[0], y: s[1], r: S * rng.range(0.00055, 0.0021) * (rng() < 0.05 ? 2.2 : 1), c: rng.int(0, 3), a: rng.range(0.45, 0.95) });
        }
        belts.push(pts);
      }
      function planetSet(rockyMax) { return null; }
      var JIT = function (v) { return rng.range(-v, v); };

      /* ---- compose the family ---- */
      var starR = S * rng.range(0.045, 0.07), starsDrawn = 0;
      var dial = null, axis = null, grid = null, edgeLabelOrbit = null;

      if (fam.id === 'orrery') {
        cx0 += JIT(W * 0.05); cy0 += JIT(H * 0.05);
        var st = addStar(cx0, cy0, starR, ink === paper ? paper : accent, accent);
        var n = rng.int(6, 7), a0 = Math.max(0.3 * U, starR * 2.7), growth = Math.pow(1.45 * U / a0, 1 / (n - 1));
        var ors = [], ww = rng.range(0, TAU);
        for (var k = 0; k < n; k++) {
          var o = mkOrbit(a0 * Math.pow(growth, k), rng.range(0.02, 0.22), ww + JIT(0.6), rng.range(0, TAU), rng.range(0, 0.12));
          ors.push(o); addOrbit(o, orbitCol(k));
        }
        addBelt(a0 * Math.pow(growth, 2.5), 0.05, ww, 0, 0.03, 0.035, 1300);
        dial = { R: a0 * 0.68, fx: 0, fy: 0, fz: 0 };
        var giants = 0;
        for (var k2 = 0; k2 < n; k2++) {
          var gas = k2 >= 3 && k2 < 6, ring = gas && giants < 2 && (k2 === 4 || rng() < 0.6);
          if (ring) giants++;
          var pr = gas ? S * rng.range(0.042, 0.07) : (k2 > 5 ? S * rng.range(0.03, 0.045) : S * rng.range(0.016, 0.034));
          onOrbit(ors[k2], pr, pr * (ring ? 2.4 : (gas ? 2.2 : 1.4)), gas ? 'gas' : (k2 > 5 ? 'ice' : 'rocky'), k2 + rng.int(0, 2), { ring: ring, moons: gas ? rng.int(1, 3) : (rng() < 0.3 ? 1 : 0) });
        }
        var tr = mkOrbit((ors[1].a + ors[4].a) / 2, (ors[4].a - ors[1].a) / (ors[4].a + ors[1].a), ors[1].w, ors[1].O, ors[1].i);
        tr.o2 = ors[1]; over.push({ type: 'hohmann', o: tr });
      } else if (fam.id === 'binary') {
        var d = S * rng.range(0.13, 0.19), ang = rng.range(0, TAU), q = rng.range(0.6, 0.85);
        var r1 = starR * 1.1, r2 = starR * q * 0.8;
        var sa = P3(Math.cos(ang) * d * (1 - q) , Math.sin(ang) * d * (1 - q), 0), sb = P3(-Math.cos(ang) * d * (1 + q) * 0.55, -Math.sin(ang) * d * (1 + q) * 0.55, 0);
        addStar(sa[0], sa[1], r1, ink === paper ? paper : accent, accent);
        addStar(sb[0], sb[1], r2, ink === paper ? mix(paper, secs[0], 0.35) : secs[0], secs[0]);
        var c8 = d * 2.35;
        under.push({ type: 'lemn', c: c8, rot: ang });
        var nA = rng.int(3, 4), aa = [0.62, 0.92, 1.2, 1.5], bw = rng.range(0, TAU);
        for (var k3 = 0; k3 < nA; k3++) {
          var o3 = mkOrbit(aa[k3] * U, rng.range(0.03, 0.14), bw + JIT(0.4), rng.range(0, TAU), rng.range(0, 0.08));
          addOrbit(o3, orbitCol(k3));
          var big = k3 === 1 || k3 === 3, pr3 = big ? S * rng.range(0.04, 0.062) : S * rng.range(0.02, 0.034);
          onOrbit(o3, pr3, pr3 * (big ? 2.4 : 1.6), big ? 'gas' : 'rocky', k3 + 1, { ring: big && k3 === 1, moons: big ? 1 : 0 });
        }
        for (var s2 = 0; s2 < 2; s2++) {
          var stx = stars[s2], R2 = stx.r * rng.range(2.2, 3), pr4 = S * rng.range(0.013, 0.02);
          under.push({ type: 'circ', x: stx.x, y: stx.y, R: R2, k: sE });
          var th4 = rng.range(0, TAU), px = stx.x + R2 * Math.cos(th4) * 1, py = stx.y + R2 * Math.sin(th4) * sE;
          if (free(px, py, pr4 * 1.95)) mkBody(px, py, pr4, 'rocky', s2 + 2);
        }
        addBelt(1.78 * U, 0.04, bw, 0, 0.02, 0.025, 900);
        dial = { R: d * 0.9, fx: 0, fy: 0, fz: 0, skip: true };
      } else if (fam.id === 'eclipse') {
        starR = S * rng.range(0.07, 0.1);
        var alp = rng.range(-0.45, 0.45) + (portrait ? Math.PI / 2 : 0), ux = Math.cos(alp), uy = Math.sin(alp);
        cx0 += JIT(W * 0.06); cy0 += JIT(H * 0.06);
        addStar(cx0, cy0, starR, ink === paper ? paper : accent, accent);
        stars[0].placedFix = true; placed.pop(); placed.push({ x: cx0, y: cy0, r: starR * 1.1 });
        var ocr = starR * rng.range(1.02, 1.05);
        var occ = mkBody(cx0 + ux * starR * 0.2, cy0 + uy * starR * 0.2, ocr, 'rocky', 3, { rimAll: true, k: -1, noScale: true });
        occ.occ = true; occ.base = voidC; occ.lx = -ux; occ.ly = -uy; occ.craters = [];
        over.push({ type: 'syzygy', ux: ux, uy: uy });
        var ew = rng.range(0, TAU), A4 = [0.55, 0.88, 1.18, 1.5];
        for (var k4 = 0; k4 < 4; k4++) {
          var o4 = mkOrbit(A4[k4] * U, rng.range(0.03, 0.12), ew + JIT(0.5), rng.range(0, TAU), rng.range(0, 0.1));
          addOrbit(o4, orbitCol(k4));
          var gas4 = k4 === 1 || k4 === 3, pr5 = gas4 ? S * rng.range(0.05, 0.075) : S * rng.range(0.022, 0.035);
          var best = null, bs = 1e18, side = (k4 % 2 ? -1 : 1);
          for (var t4 = 0; t4 < 2; t4++) for (var s4 = 0; s4 < 360; s4++) {
            var M4 = s4 / 360 * TAU - Math.PI, p4 = oScrM(o4, M4), vx = p4[0] - cx0, vy = p4[1] - cy0;
            var sd = t4 ? -side : side, dot = (vx * ux + vy * uy) * sd, perp = Math.abs(vx * uy - vy * ux);
            if (dot > starR * 2 && perp < bs && free(p4[0], p4[1], 1.3 * pr5 * (gas4 ? 2.3 : 1.4))) { bs = perp; best = { x: p4[0], y: p4[1] }; }
          }
          if (best) mkBody(best.x, best.y, pr5, gas4 ? 'gas' : (k4 === 2 ? 'ice' : 'rocky'), k4 + 1, { ring: k4 === 1, moons: gas4 ? 1 : 0 });
        }
        dial = { R: starR * 1.9, fx: 0, fy: 0, fz: 0, skip: true };
      } else if (fam.id === 'resonance') {
        var chains = [[1, 2, 3, 4, 6], [2, 3, 4, 6, 8], [3, 4, 5, 6, 8], [1, 2, 4, 6, 8]], ch = chains[Math.floor(rng() * chains.length)];
        cx0 += JIT(W * 0.04); cy0 += JIT(H * 0.04);
        addStar(cx0, cy0, starR * 0.85, ink === paper ? paper : accent, accent);
        var amax = 1.38 * U, tmax = ch[ch.length - 1], rw = rng.range(0, TAU), rb = [], phi = [];
        for (var k5 = 0; k5 < ch.length; k5++) {
          var o5 = mkOrbit(amax * Math.pow(ch[k5] / tmax, 2 / 3), rng.range(0.0, 0.04), rw, rw, 0.02 * k5);
          rb.push(o5); phi.push(rng.range(0, TAU)); addOrbit(o5, orbitCol(k5));
        }
        var nP = 3 + rng.int(0, 1), pairs = [0, 1, 2, 3];
        for (var sh = 3; sh > 0; sh--) { var sj = Math.floor(rng() * (sh + 1)), stmp = pairs[sh]; pairs[sh] = pairs[sj]; pairs[sj] = stmp; }
        pairs = pairs.slice(0, nP);
        pairs.forEach(function (pi, idx) {
          var Ta = ch[pi], Tb = ch[pi + 1], T = Ta * Tb / gcd(Ta, Tb), N = 64 + idx * 8, seg = [];
          for (var j2 = 0; j2 <= N; j2++) {
            var t = T * j2 / N;
            seg.push([oScrM(rb[pi], phi[pi] + TAU * t / Ta), oScrM(rb[pi + 1], phi[pi + 1] + TAU * t / Tb)]);
          }
          under.push({ type: 'chords', seg: seg, col: [accent, secs[0], secs[1], ink][idx % 4] });
        });
        for (var k6 = 0; k6 < ch.length; k6++) {
          var gas6 = k6 === 2 || k6 === 4, pr6 = gas6 ? S * rng.range(0.038, 0.058) : S * rng.range(0.018, 0.03);
          var Mk = phi[k6], sk = oScrM(rb[k6], Mk), ring6 = k6 === 2;
          if (free(sk[0], sk[1], 1.3 * pr6 * (ring6 ? 2.3 : 1.5))) {
            var bb = mkBody(sk[0], sk[1], pr6, gas6 ? 'gas' : (k6 === 3 ? 'ice' : 'rocky'), k6 + 1, { ring: ring6, moons: gas6 ? 1 : 0 }); bb.M = Mk;
            if (k6 >= 3) over.push({ type: 'lagrange', o: rb[k6], M: Mk, r: pr6 });
          }
        }
        dial = { R: ch.length ? amax * Math.pow(ch[0] / tmax, 2 / 3) * 0.6 : 0.3 * U, fx: 0, fy: 0, fz: 0 };
      } else if (fam.id === 'comet') {
        var sgn = rng() < 0.5 ? -1 : 1;
        cx0 = W * 0.5 + sgn * 0.17 * W; cy0 = H * 0.5 + JIT(H * 0.08);
        starR = S * rng.range(0.04, 0.06);
        addStar(cx0, cy0, starR, ink === paper ? paper : accent, accent);
        var cw = rng.range(0, TAU), co = mkOrbit(1.28 * U, 0.84, cw, rng.range(0, TAU), rng.range(0.05, 0.3));
        addOrbit(co, accent);
        var Mc = rng.range(0.28, 0.5) * (rng() < 0.5 ? -1 : 1), cs = oScrM(co, Mc);
        var bel = [0.4, 0.58, 0.98];
        for (var k7 = 0; k7 < 3; k7++) {
          var o7 = mkOrbit(bel[k7] * U * (k7 === 2 ? 1.1 : 1), rng.range(0.03, 0.14), cw + JIT(1), rng.range(0, TAU), rng.range(0, 0.1));
          addOrbit(o7, orbitCol(k7));
          var g7 = k7 === 2, pr7 = g7 ? S * rng.range(0.04, 0.058) : S * rng.range(0.018, 0.03);
          onOrbit(o7, pr7, pr7 * (g7 ? 2.4 : 1.5), g7 ? 'gas' : 'rocky', k7 + 1, { ring: g7, moons: g7 ? 1 : 0 });
        }
        addBelt(0.72 * U, 0.05, cw, 0, 0.1, 0.045, 1700);
        if (!(cs[0] < 0 || cs[0] > W || cs[1] < 0 || cs[1] > H)) { /* comet head inside */ }
        var cr = S * 0.013, nuc = mkBody(cs[0], cs[1], cr, 'rocky', 3);
        var dx7 = cs[0] - cx0, dy7 = cs[1] - cy0, dl = Math.hypot(dx7, dy7) || 1;
        under.push({ type: 'tails', x: cs[0], y: cs[1], dx: dx7 / dl, dy: dy7 / dl, len: L * rng.range(0.5, 0.7), bend: rng.range(0.1, 0.22) * (rng() < 0.5 ? -1 : 1), r: cr });
        dial = null;
      } else if (fam.id === 'jovian') {
        /* a giant planet as the system centre, its moon system on Keplerian orbits; the sun is a distant star in a corner */
        var sc9 = rng.int(0, 3), sxj = sc9 % 2 ? W * 0.86 : W * 0.14, syj = sc9 > 1 ? H * 0.84 : H * 0.16;
        addStar(sxj, syj, starR * 0.75, ink === paper ? paper : accent, accent);
        var Rj = S * rng.range(0.12, 0.15), jv = mkBody(cx0, cy0, Rj, 'gas', 1, { noScale: true, ring: rng() < 0.4 });
        var jw = rng.range(0, TAU), A9 = [0.42, 0.62, 0.9, 1.25, 1.55], nm9 = rng.int(4, 5);
        for (var k10 = 0; k10 < nm9; k10++) {
          var o10 = mkOrbit(A9[k10] * U * 0.95, rng.range(0.0, 0.05), jw + JIT(0.3), rng.range(0, TAU), rng.range(0, 0.06));
          addOrbit(o10, orbitCol(k10));
          var r10 = S * rng.range(0.016, 0.03) * (k10 === 2 || k10 === 3 ? 1.3 : 1);
          var mb10 = onOrbit(o10, r10, r10 * 1.5, k10 === 1 ? 'ice' : 'rocky', k10 + 2, {});
          if (mb10 && k10 < 3) post.push({ type: 'mshadow', on: jv, r: r10 * 1.3, u: rng.range(-0.5, 0.5), v: rng.range(-0.4, 0.4) });
        }
        var lap = [];
        for (var k11 = 0; k11 < 3; k11++) lap.push(orbits[k11].o);
        var segL = [], ph9 = rng.range(0, TAU);
        for (var j9 = 0; j9 <= 96; j9++) { var tL = j9 / 96 * 4; segL.push([oScrM(lap[0], ph9 + TAU * tL), oScrM(lap[2], ph9 * 0.5 + TAU * tL / 4)]); }
        under.push({ type: 'chords', seg: segL, col: secs[1] });
        dial = { R: Rj * 1.6, fx: 0, fy: 0, fz: 0 };
      } else if (fam.id === 'trojans') {
        /* a giant on a circular orbit with Trojan swarms at L4 / L5 and a Hilda triangle at the 3:2 resonance */
        cx0 += JIT(W * 0.03); cy0 += JIT(H * 0.03);
        addStar(cx0, cy0, starR * 0.9, ink === paper ? paper : accent, accent);
        var aT = 1.05 * U, oT = mkOrbit(aT, 0.02, rng.range(0, TAU), 0, 0.01), MT = rng.range(-Math.PI, Math.PI);
        addOrbit(oT, accent);
        var sT = oScrM(oT, MT), rT = S * rng.range(0.05, 0.065);
        if (free(sT[0], sT[1], rT * 2.6)) { var bT = mkBody(sT[0], sT[1], rT, 'gas', 1, { ring: rng() < 0.5, moons: 1 }); bT.M = MT; }
        over.push({ type: 'lagrange', o: oT, M: MT, r: rT });
        [Math.PI / 3, -Math.PI / 3].forEach(function (dM) {
          var pts = [];
          for (var q9 = 0; q9 < 1500; q9++) {
            var lib = (rng() + rng() + rng() - 1.5) * 0.9, rr9 = (rng() + rng() - 1) * 0.06 * (1 - Math.abs(lib) * 0.6);
            var s9 = oScrM(mkOrbit(aT * (1 + rr9), 0.02, oT.w, 0, 0.01), MT + dM + lib * (dM > 0 ? 1 : -1) * 0.5);
            pts.push({ x: s9[0], y: s9[1], r: S * rng.range(0.0006, 0.0022), c: rng.int(0, 3), a: rng.range(0.5, 0.95) });
          }
          belts.push(pts);
        });
        var aH = aT * Math.pow(2 / 3, 2 / 3), oH = mkOrbit(aH, 0, oT.w, 0, 0), hp = [];
        for (var q8 = 0; q8 < 1200; q8++) {
          var cl8 = q8 % 3, ang8 = MT + Math.PI + cl8 * TAU / 3 + (rng() + rng() - 1) * 0.5, rr8 = 1 + (rng() + rng() - 1) * 0.07 - 0.04 * Math.cos(3 * (ang8 - MT));
          var s8 = oScr(mkOrbit(aH * rr8, 0, 0, 0, 0), ang8);
          hp.push({ x: s8[0], y: s8[1], r: S * rng.range(0.0006, 0.002), c: rng.int(0, 3), a: rng.range(0.45, 0.9) });
        }
        belts.push(hp);
        under.push({ type: 'tri3', o: oH, M: MT + Math.PI });
        for (var k12 = 0; k12 < 2; k12++) { var o12 = mkOrbit([0.32, 0.5][k12] * U, rng.range(0.02, 0.1), rng.range(0, TAU), rng.range(0, TAU), 0.03); addOrbit(o12, orbitCol(k12 + 1)); var pr12 = S * rng.range(0.016, 0.026); onOrbit(o12, pr12, pr12 * 1.5, 'rocky', k12 + 2, {}); }
        var o13 = mkOrbit(1.5 * U, 0.05, rng.range(0, TAU), 0, 0.02); addOrbit(o13, orbitCol(4)); var pr13 = S * rng.range(0.03, 0.04); onOrbit(o13, pr13, pr13 * 1.6, 'ice', 3, { moons: 1 });
        dial = { R: aH, fx: 0, fy: 0, fz: 0 };
      } else if (fam.id === 'transit') {
        /* exoplanet transit: an edge-on system, a large star, planets crossing its disc, and the light curve they cut */
        starR = S * rng.range(0.13, 0.17);
        var sgT = rng() < 0.5 ? -1 : 1;
        cx0 = W / 2 + sgT * (portrait ? 0 : W * 0.12); cy0 = H * (portrait ? 0.4 : 0.42);
        addStar(cx0, cy0, starR, ink === paper ? paper : accent, accent);
        var nT9 = rng.int(3, 4), AT = [0.55, 0.85, 1.15, 1.45], tw9 = rng.range(-0.2, 0.2), dips = [];
        for (var k14 = 0; k14 < nT9; k14++) {
          var o14 = mkOrbit(AT[k14] * U * (portrait ? 0.7 : 1), rng.range(0, 0.06), tw9, 0, rng.range(-0.01, 0.01));
          addOrbit(o14, orbitCol(k14));
          var pr14 = S * (k14 % 2 ? rng.range(0.022, 0.034) : rng.range(0.014, 0.022));
          if (k14 < 2) {
            var xo = (k14 ? 0.45 : -0.35) * starR * rng.range(0.6, 1.2);
            var tb = mkBody(cx0 + xo, cy0 + (k14 ? -1 : 1) * starR * rng.range(0.05, 0.3), pr14, k14 ? 'gas' : 'rocky', k14 + 1, { rimAll: true, k: -1, noScale: true });
            tb.base = mix(voidC, tb.base, 0.25);
            dips.push(pr14 / starR);
          } else onOrbit(o14, pr14, pr14 * 1.5, 'gas', k14 + 1, { moons: 1 });
        }
        post.push({ type: 'lightcurve', dips: dips });
        dial = null;
      } else if (fam.id === 'disk') {
        /* protoplanetary disc: ringed dust with dark gaps cleared by embedded protoplanets, bipolar jets on the axis */
        cx0 += JIT(W * 0.03); cy0 += JIT(H * 0.03);
        addStar(cx0, cy0, starR * 0.8, ink === paper ? paper : accent, accent);
        var dw9 = rng.range(0, TAU), gaps = [0.48, 0.78, 1.12].map(function (v) { return v * rng.range(0.92, 1.08); });
        var edges = [0.22, gaps[0] - 0.05, gaps[0] + 0.05, gaps[1] - 0.06, gaps[1] + 0.06, gaps[2] - 0.07, gaps[2] + 0.07, 1.62];
        for (var k15 = 0; k15 < edges.length; k15 += 2) {
          var a15 = (edges[k15] + edges[k15 + 1]) / 2, sp15 = (edges[k15 + 1] - edges[k15]) / a15 * 0.75;
          addBelt(a15 * U, 0.01, dw9, 0, 0.0, sp15, Math.round(1400 * (edges[k15 + 1] - edges[k15]) / 0.3 + 500));
        }
        gaps.forEach(function (gv, gi) {
          var og = mkOrbit(gv * U, 0.01, dw9, 0, 0); addOrbit(og, orbitCol(gi + 1));
          var prg = S * rng.range(0.013, 0.022) * (gi + 1) * 0.7;
          var bg9 = onOrbit(og, prg, prg * 1.3, gi === 2 ? 'gas' : 'rocky', gi + 1, {});
          if (bg9) post.push({ type: 'hill', x: bg9.x, y: bg9.y, r: prg * 2.8 });
        });
        axis = { len: 1.3 * U }; post.push({ type: 'jets', len: 1.6 * U });
        dial = null;
      } else if (fam.id === 'rosette') {
        /* apsidal precession: one eccentric orbit redrawn as it precesses, tracing a rosette; perihelion locus with arrow */
        cx0 += JIT(W * 0.03); cy0 += JIT(H * 0.03);
        addStar(cx0, cy0, starR * 0.85, ink === paper ? paper : accent, accent);
        var nR9 = rng.int(9, 16), eR = rng.range(0.45, 0.65), aR = 1.0 * U, wR = rng.range(0, TAU), dw = TAU / nR9 * rng.range(0.92, 1.0);
        for (var k16 = 0; k16 < nR9; k16++) under.push({ type: 'ghost', o: mkOrbit(aR, eR, wR + k16 * dw, 0, 0), col: k16 % 4 === 0 ? secs[0] : ink, a: 0.25 + 0.5 * k16 / nR9 });
        var oR = mkOrbit(aR, eR, wR + nR9 * dw, 0, 0); addOrbit(oR, accent);
        var MR = rng.range(-1.2, 1.2), sRo = oScrM(oR, MR), pR = S * rng.range(0.025, 0.035);
        if (free(sRo[0], sRo[1], pR * 1.6)) { var bR = mkBody(sRo[0], sRo[1], pR, 'rocky', 1, { moons: 1 }); bR.M = MR; }
        under.push({ type: 'perilocus', R: aR * (1 - eR), w0: wR, w1: wR + nR9 * dw });
        var o17 = mkOrbit(1.55 * U, 0.04, rng.range(0, TAU), 0, 0.02); addOrbit(o17, orbitCol(2)); var pr17 = S * rng.range(0.035, 0.05); onOrbit(o17, pr17, pr17 * 2.3, 'gas', 2, { ring: true, moons: 1 });
        var o18 = mkOrbit(0.28 * U, 0.05, rng.range(0, TAU), 0, 0.02); addOrbit(o18, orbitCol(1)); var pr18 = S * 0.015; onOrbit(o18, pr18, pr18 * 1.5, 'rocky', 3, {});
        dial = { R: aR * (1 - eR) * 0.55, fx: 0, fy: 0, fz: 0 };
      } else if (fam.id === 'slingshot') {
        /* gravity assist: patched-conic transfer legs from an inner world, a flyby of a giant, on to an outer world */
        cx0 += JIT(W * 0.03); cy0 += JIT(H * 0.03);
        addStar(cx0, cy0, starR * 0.85, ink === paper ? paper : accent, accent);
        var Ra = [0.36, 0.82, 1.5].map(function (v) { return v * U; }), th0 = rng.range(0, TAU), sw9 = rng() < 0.5 ? 1 : -1;
        var Rx9 = [0.58 * U, 1.18 * U];
        Rx9.forEach(function (rv, ix) { var ox9 = mkOrbit(rv, 0.03, rng.range(0, TAU), 0, 0.01); addOrbit(ox9, orbitCol(ix + 3)); var pp9 = S * 0.016; onOrbit(ox9, pp9, pp9 * 1.5, 'rocky', ix + 2, {}); });
        var legs = [];
        for (var k19 = 0; k19 < 3; k19++) addOrbit(mkOrbit(Ra[k19], 0, 0, 0, 0), orbitCol(k19));
        for (var k20 = 0; k20 < 2; k20++) {
          var r1 = Ra[k20], r2 = Ra[k20 + 1], wl = th0 + k20 * Math.PI;
          legs.push(mkOrbit((r1 + r2) / 2, (r2 - r1) / (r2 + r1), wl, 0, 0));
        }
        var cols9 = [[accent, 1], [secs[0], 1], [secs[1], 1]];
        for (var k21 = 0; k21 < 3; k21++) {
          var thp = th0 + k21 * Math.PI, p9 = oScr(mkOrbit(Ra[k21], 0, 0, 0, 0), thp), pr9 = k21 === 1 ? S * rng.range(0.045, 0.06) : S * rng.range(0.02, 0.03);
          if (free(p9[0], p9[1], pr9 * 1.3)) { mkBody(p9[0], p9[1], pr9, k21 === 1 ? 'gas' : (k21 === 2 ? 'ice' : 'rocky'), k21 + 1, { moons: k21 === 1 ? 1 : 0 }); post.push({ type: 'soi', x: p9[0], y: p9[1], r: pr9 * (k21 === 1 ? 3.4 : 2.6) }); }
        }
        over.push({ type: 'legs', legs: legs });
        dial = { R: Ra[0] * 0.55, fx: 0, fy: 0, fz: 0 };
      } else { /* observatory */
        cx0 += JIT(W * 0.03); cy0 += JIT(H * 0.04);
        var st8 = addStar(cx0, cy0, starR, ink === paper ? paper : accent, accent);
        var n8 = 6, a8 = Math.max(0.3 * U, starR * 2.8), g8 = Math.pow(1.5 * U / a8, 1 / (n8 - 1)), ors8 = [];
        grid = { R: 1.62 * U };
        axis = { len: 1.3 * U };
        for (var k8 = 0; k8 < n8; k8++) {
          var inc = rng.range(0.25, 0.75) * (k8 % 2 ? 1 : -1) * (k8 === 0 ? 0.4 : 1);
          var o8 = mkOrbit(a8 * Math.pow(g8, k8), rng.range(0.03, 0.2), rng.range(0, TAU), rng.range(0, TAU), inc);
          ors8.push(o8); addOrbit(o8, orbitCol(k8));
        }
        addBelt(a8 * Math.pow(g8, 2.5), 0.04, 0, 0, 0, 0.04, 1500);
        var gi = 0;
        for (var k9 = 0; k9 < n8; k9++) {
          var gas9 = k9 === 2 || k9 === 4, r9 = gas9 ? S * rng.range(0.036, 0.056) : S * rng.range(0.016, 0.03);
          var ring9 = gas9 && gi++ === 0;
          var b9 = onOrbit(ors8[k9], r9, r9 * (ring9 ? 2.4 : 1.6), gas9 ? 'gas' : (k9 === 5 ? 'ice' : 'rocky'), k9 + 1, { ring: ring9, moons: gas9 ? 1 : 0 });
          if (b9) { var pp = oPos(ors8[k9], nuOf(b9.M, ors8[k9].e)); over.push({ type: 'drop', x: b9.x, y: b9.y, r: b9.r, g: P3(pp[0], pp[1], 0) }); }
        }
        dial = { R: 1.62 * U, fx: 0, fy: 0, fz: 0, outer: true };
      }

      /* ================= DRAW ================= */
      ctx.save();
      ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);

      /* nebular wash */
      var nebC = [accent, secs[0], secs[1]];
      for (var nb = 0; nb < 3; nb++) {
        var nx = rng.range(-0.1, 1.1) * W, ny = rng.range(-0.1, 1.1) * H, nr = L * rng.range(0.45, 0.9);
        var ng = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
        ng.addColorStop(0, alpha(nebC[nb], deep ? 0.2 : 0.16)); ng.addColorStop(0.5, alpha(nebC[nb], deep ? 0.07 : 0.05)); ng.addColorStop(1, alpha(nebC[nb], 0));
        ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);
      }
      /* celestial graticule: parallels + meridians about an off-frame pole */
      var pa = rng.range(0, TAU), px0 = W / 2 + Math.cos(pa) * L * 0.75, py0 = H / 2 + Math.sin(pa) * L * 0.75;
      ctx.strokeStyle = alpha(ink, 0.21); ctx.lineWidth = Math.max(0.65, lw * 0.85);
      for (var gp = 1; gp <= 36; gp++) { ctx.beginPath(); ctx.arc(px0, py0, gp * L * 0.046, 0, TAU); ctx.stroke(); }
      for (var gm = 0; gm < 48; gm++) { var ga = gm * TAU / 48; ctx.beginPath(); ctx.moveTo(px0, py0); ctx.lineTo(px0 + Math.cos(ga) * L * 3, py0 + Math.sin(ga) * L * 3); ctx.stroke(); }
      /* star field: magnitude classes */
      var nStars = Math.round(W * H / (S * S) * 1100);
      for (var sf = 0; sf < nStars; sf++) {
        var sx = rng() * W, sy = rng() * H, mag = rng() * rng() * rng();
        ctx.fillStyle = alpha(sf % 23 === 0 ? accent : (sf % 31 === 0 ? secs[0] : ink), 0.3 + 0.6 * mag + 0.1);
        ctx.beginPath(); ctx.arc(sx, sy, Math.max(0.55, S * 0.001 * (0.6 + mag * 3.2)), 0, TAU); ctx.fill();
        if (mag > 0.5) { ctx.strokeStyle = alpha(ink, 0.45); ctx.lineWidth = lw * 0.6; ctx.beginPath(); ctx.arc(sx, sy, S * 0.0045 * (0.6 + mag), 0, TAU); ctx.stroke(); }
      }
      /* grain */
      var gn = Math.round(W * H / 130), gs = Math.max(1, Math.round(S / 1400));
      ctx.fillStyle = alpha(ink, 0.05);
      for (var g1 = 0; g1 < gn; g1++) ctx.fillRect(rng() * W, rng() * H, gs, gs);
      ctx.fillStyle = alpha(voidC, 0.07);
      for (var g2 = 0; g2 < gn / 2; g2++) ctx.fillRect(rng() * W, rng() * H, gs, gs);

      /* degree dial / ecliptic grid */
      function ringPts(R, fz) { var pts = []; for (var k = 0; k <= 120; k++) pts.push(P3(R * Math.cos(k / 120 * TAU), R * Math.sin(k / 120 * TAU), fz || 0)); return pts; }
      function strokePts(pts) { ctx.beginPath(); pts.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }
      if (grid) {
        var gpts = ringPts(grid.R); ctx.beginPath(); gpts.forEach(function (p, k) { if (k) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.fillStyle = alpha(ink, 0.06); ctx.fill();
        ctx.strokeStyle = alpha(ink, 0.3); ctx.lineWidth = lw * 0.8;
        for (var gr = 1; gr <= 8; gr++) strokePts(ringPts(grid.R * gr / 8));
        for (var gs2 = 0; gs2 < 24; gs2++) { var gq = gs2 * TAU / 24, p0 = P3(0, 0, 0), p1 = P3(grid.R * Math.cos(gq), grid.R * Math.sin(gq), 0); ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
      }
      if (dial && !dial.skip) {
        ctx.strokeStyle = alpha(ink, 0.8); ctx.lineWidth = lw; strokePts(ringPts(dial.R));
        ctx.lineWidth = lw * 0.8;
        for (var dt = 0; dt < 72; dt++) {
          var da = dt * TAU / 72, dl2 = (dt % 6 === 0 ? 0.05 : 0.022) * U * (dial.outer ? 1.3 : 1);
          var d0 = P3(dial.R * Math.cos(da), dial.R * Math.sin(da), 0), d1 = P3((dial.R + dl2) * Math.cos(da), (dial.R + dl2) * Math.sin(da), 0);
          ctx.beginPath(); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.stroke();
        }
      }
      if (axis) {
        var ax0 = P3(0, 0, -axis.len), ax1 = P3(0, 0, axis.len);
        ctx.strokeStyle = alpha(ink, 0.55); ctx.lineWidth = lw; ctx.setLineDash([lw * 6, lw * 4]);
        ctx.beginPath(); ctx.moveTo(ax0[0], ax0[1]); ctx.lineTo(ax1[0], ax1[1]); ctx.stroke(); ctx.setLineDash([]);
        for (var at = -6; at <= 6; at++) { var tp = P3(0, 0, at * axis.len / 6); ctx.beginPath(); ctx.moveTo(tp[0] - S * 0.006, tp[1]); ctx.lineTo(tp[0] + S * 0.006, tp[1]); ctx.stroke(); }
        diamond(ax1[0], ax1[1], S * 0.007); ctx.fillStyle = accent; ctx.fill(); ctx.stroke();
      }

      /* under-layer: lemniscate, circumstellar circles, resonance chords, tails */
      under.forEach(function (u) {
        if (u.type === 'lemn') {
          [[1, 0.95, accent], [0.97, 0.45, ink]].forEach(function (cfg) {
            ctx.strokeStyle = alpha(cfg[2], cfg[1]); ctx.lineWidth = lw * (cfg[2] === accent ? 2.2 : 0.9);
            ctx.beginPath();
            for (var k = 0; k <= 160; k++) {
              var t = k / 160 * TAU, dn = 1 + Math.sin(t) * Math.sin(t);
              var X = u.c * cfg[0] * Math.cos(t) / dn, Y = u.c * cfg[0] * Math.sin(t) * Math.cos(t) / dn;
              var Xr = X * Math.cos(u.rot) - Y * Math.sin(u.rot), Yr = X * Math.sin(u.rot) + Y * Math.cos(u.rot);
              var s = P3(Xr, Yr, 0); if (k) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]);
            }
            ctx.stroke();
          });
        } else if (u.type === 'circ') {
          ctx.strokeStyle = alpha(ink, 0.7); ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.arc(u.x, u.y, u.R, 0, TAU); ctx.stroke();
        } else if (u.type === 'chords') {
          ctx.strokeStyle = alpha(u.col, 0.5); ctx.lineWidth = lw * 0.85;
          ctx.beginPath(); u.seg.forEach(function (s) { ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(s[1][0], s[1][1]); }); ctx.stroke();
        } else if (u.type === 'tails') {
          var nx2 = -u.dy, ny2 = u.dx, ex = u.x + u.dx * u.len, ey = u.y + u.dy * u.len;
          var ig = ctx.createLinearGradient(u.x, u.y, ex, ey); ig.addColorStop(0, alpha(secs[0], 0.95)); ig.addColorStop(1, alpha(secs[0], 0));
          ctx.strokeStyle = ig; ctx.lineWidth = lw * 0.9;
          for (var h = 0; h < 46; h++) { var off = (h / 45 - 0.5) * u.len * 0.075, ln = u.len * rng.range(0.55, 1); ctx.beginPath(); ctx.moveTo(u.x + nx2 * off * 0.15, u.y + ny2 * off * 0.15); ctx.lineTo(u.x + u.dx * ln + nx2 * off, u.y + u.dy * ln + ny2 * off); ctx.stroke(); }
          var dg = ctx.createLinearGradient(u.x, u.y, ex, ey); dg.addColorStop(0, alpha(accent, 0.9)); dg.addColorStop(1, alpha(secs[1], 0));
          ctx.strokeStyle = dg; ctx.lineWidth = lw * 1.1;
          for (var h2 = 0; h2 < 40; h2++) {
            var fan = (h2 / 39) * 0.22 + 0.04, ln2 = u.len * (0.55 + 0.4 * rng()) * (1 - fan * 0.8), sgn2 = u.bend > 0 ? 1 : -1;
            var cxp = u.x + u.dx * ln2 * 0.55 + nx2 * sgn2 * ln2 * (fan * 0.7 + 0.04), cyp = u.y + u.dy * ln2 * 0.55 + ny2 * sgn2 * ln2 * (fan * 0.7 + 0.04);
            ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.quadraticCurveTo(cxp, cyp, u.x + u.dx * ln2 * 0.95 + nx2 * sgn2 * ln2 * fan * 1.5, u.y + u.dy * ln2 * 0.95 + ny2 * sgn2 * ln2 * fan * 1.5); ctx.stroke();
          }
          var cg = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, S * 0.075);
          cg.addColorStop(0, alpha(paper, 0.95)); cg.addColorStop(0.25, alpha(secs[0], 0.5)); cg.addColorStop(1, alpha(secs[0], 0));
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(u.x, u.y, S * 0.075, 0, TAU); ctx.fill();
        } else if (u.type === 'ghost') {
          ctx.strokeStyle = alpha(u.col, u.a); ctx.lineWidth = lw * 0.9; pathTh(u.o, 0, TAU, 140); ctx.stroke();
          var gpe = oScr(u.o, 0); diamond(gpe[0], gpe[1], S * 0.004); ctx.fillStyle = alpha(u.col, Math.min(1, u.a + 0.3)); ctx.fill();
        } else if (u.type === 'perilocus') {
          ctx.strokeStyle = alpha(accent, 0.9); ctx.lineWidth = lw * 1.6; ctx.setLineDash([lw * 6, lw * 4]); ctx.beginPath();
          for (var pk = 0; pk <= 80; pk++) { var pa2 = u.w0 + (u.w1 - u.w0) * pk / 80, ps = P3(u.R * 0.86 * Math.cos(pa2), u.R * 0.86 * Math.sin(pa2), 0); if (pk) ctx.lineTo(ps[0], ps[1]); else ctx.moveTo(ps[0], ps[1]); }
          ctx.stroke(); ctx.setLineDash([]);
          var pe1 = P3(u.R * 0.86 * Math.cos(u.w1), u.R * 0.86 * Math.sin(u.w1), 0), pe0 = P3(u.R * 0.86 * Math.cos(u.w1 - 0.06), u.R * 0.86 * Math.sin(u.w1 - 0.06), 0);
          var ad = Math.atan2(pe1[1] - pe0[1], pe1[0] - pe0[0]), ah = S * 0.016;
          ctx.fillStyle = accent; ctx.beginPath(); ctx.moveTo(pe1[0] + Math.cos(ad) * ah, pe1[1] + Math.sin(ad) * ah); ctx.lineTo(pe1[0] + Math.cos(ad + 2.5) * ah, pe1[1] + Math.sin(ad + 2.5) * ah); ctx.lineTo(pe1[0] + Math.cos(ad - 2.5) * ah, pe1[1] + Math.sin(ad - 2.5) * ah); ctx.closePath(); ctx.fill();
        } else if (u.type === 'tri3') {
          var tp3 = [0, 1, 2].map(function (q) { return oScrM(u.o, u.M + q * TAU / 3); });
          ctx.strokeStyle = alpha(secs[1], 0.8); ctx.lineWidth = lw * 1.2; ctx.setLineDash([lw * 8, lw * 4]);
          ctx.beginPath(); tp3.forEach(function (q, qi) { if (qi) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
          tp3.forEach(function (q) { tri(q[0], q[1], S * 0.007); ctx.fillStyle = ground; ctx.fill(); ctx.strokeStyle = secs[1]; ctx.stroke(); });
        }
      });

      /* orbits */
      orbits.forEach(function (ob, idx) {
        var o = ob.o;
        ctx.strokeStyle = alpha(ob.col, 0.95); ctx.lineWidth = lw * 2.4; pathTh(o, -Math.PI / 2, Math.PI / 2, 90); ctx.stroke();
        ctx.setLineDash([lw * 5, lw * 4]); ctx.lineWidth = lw * 0.9; ctx.strokeStyle = alpha(ob.col, 0.7);
        pathTh(o, Math.PI / 2, Math.PI * 1.5, 110); ctx.stroke(); ctx.setLineDash([]);
        /* mean-anomaly phase ticks */
        ctx.lineWidth = lw * 0.8; ctx.strokeStyle = alpha(ob.col, 0.85);
        for (var q = 0; q < 48; q++) {
          var M = q / 48 * TAU, p = oScrM(o, M), p2 = oScrM(o, M + 0.012), tx = p2[0] - p[0], ty = p2[1] - p[1], tl = Math.hypot(tx, ty) || 1;
          var tk = S * (q % 4 === 0 ? 0.0075 : 0.0035);
          ctx.beginPath(); ctx.moveTo(p[0] - ty / tl * tk, p[1] + tx / tl * tk); ctx.lineTo(p[0] + ty / tl * tk, p[1] - tx / tl * tk); ctx.stroke();
        }
        /* apsidal line + apsis diamonds + node triangles */
        var pe = oScr(o, 0), ap = oScr(o, Math.PI);
        ctx.setLineDash([lw * 2, lw * 4]); ctx.strokeStyle = alpha(ob.col, 0.5); ctx.lineWidth = lw * 0.7;
        ctx.beginPath(); ctx.moveTo(pe[0], pe[1]); ctx.lineTo(ap[0], ap[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = ground; ctx.strokeStyle = alpha(ob.col, 0.95); ctx.lineWidth = lw;
        diamond(pe[0], pe[1], S * 0.0055); ctx.fill(); ctx.stroke();
        diamond(ap[0], ap[1], S * 0.0042); ctx.fill(); ctx.stroke();
        if (o.i > 0.05 || o.i < -0.05) [-o.w, Math.PI - o.w].forEach(function (th, ni) { var np = oScr(o, th); tri(np[0], np[1], S * 0.0065); ctx.fillStyle = ni ? ground : ob.col; ctx.fill(); ctx.strokeStyle = ob.col; ctx.stroke(); });
      });

      /* over-layer geometry: Hohmann, syzygy, Lagrange, drop-lines */
      over.forEach(function (v) {
        if (v.type === 'hohmann') {
          ctx.strokeStyle = alpha(accent, 1); ctx.lineWidth = lw * 2.6; pathTh(v.o, 0, Math.PI, 90); ctx.stroke();
          ctx.strokeStyle = alpha(ground, 1); ctx.lineWidth = lw * 0.8; ctx.setLineDash([lw * 3, lw * 5]); pathTh(v.o, 0, Math.PI, 90); ctx.stroke(); ctx.setLineDash([]);
          [0, Math.PI].forEach(function (th) { var bp = oScr(v.o, th); ctx.fillStyle = ground; ctx.strokeStyle = accent; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.arc(bp[0], bp[1], S * 0.007, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(bp[0], bp[1], S * 0.0022, 0, TAU); ctx.fillStyle = accent; ctx.fill(); });
        } else if (v.type === 'syzygy') {
          ctx.strokeStyle = alpha(ink, 0.55); ctx.lineWidth = lw; ctx.setLineDash([lw * 10, lw * 5, lw * 2, lw * 5]);
          ctx.beginPath(); ctx.moveTo(cx0 - v.ux * L * 2, cy0 - v.uy * L * 2); ctx.lineTo(cx0 + v.ux * L * 2, cy0 + v.uy * L * 2); ctx.stroke(); ctx.setLineDash([]);
        } else if (v.type === 'lagrange') {
          var o = v.o, mk = [[1 - 0.1, 0, 'x'], [1 + 0.1, 0, 'x'], [1, Math.PI, 'x'], [1, Math.PI / 3, 't'], [1, -Math.PI / 3, 't']];
          mk.forEach(function (m) {
            var oo = mkOrbit(o.a * m[0], o.e, o.w, o.O, o.i), p = oScrM(oo, v.M + m[1]), rr = S * 0.0065;
            ctx.strokeStyle = alpha(accent, 0.95); ctx.lineWidth = lw * 1.1; ctx.fillStyle = ground;
            if (m[2] === 't') { tri(p[0], p[1], rr); ctx.fill(); ctx.stroke(); }
            else { ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(p[0] - rr, p[1]); ctx.lineTo(p[0] + rr, p[1]); ctx.moveTo(p[0], p[1] - rr); ctx.lineTo(p[0], p[1] + rr); ctx.stroke(); }
          });
          var hb = bodies.filter(function (b) { return Math.abs(b.M - v.M) < 1e-9 && b.r === v.r; })[0];
          if (hb) { ctx.strokeStyle = alpha(ink, 0.6); ctx.setLineDash([lw * 4, lw * 3]); ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.ellipse(hb.x, hb.y, hb.r * 3.4, hb.r * 3.4 * sE, roll, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        } else if (v.type === 'drop') {
          ctx.strokeStyle = alpha(ink, 0.7); ctx.lineWidth = lw * 0.9; ctx.setLineDash([lw * 3, lw * 3]);
          ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(v.g[0], v.g[1]); ctx.stroke(); ctx.setLineDash([]);
          ctx.beginPath(); ctx.ellipse(v.g[0], v.g[1], v.r * 0.55, v.r * 0.55 * sE, roll, 0, TAU); ctx.fillStyle = alpha(ink, 0.25); ctx.fill(); ctx.stroke();
        } else if (v.type === 'legs') {
          v.legs.forEach(function (lo, li) {
            ctx.strokeStyle = alpha(accent, 1); ctx.lineWidth = lw * 3; pathTh(lo, 0, Math.PI, 100); ctx.stroke();
            ctx.strokeStyle = alpha(ground, 1); ctx.lineWidth = lw * 0.9; ctx.setLineDash([lw * 2, lw * 6]); pathTh(lo, 0, Math.PI, 100); ctx.stroke(); ctx.setLineDash([]);
            for (var cv = 1; cv < 6; cv++) {
              var c0 = oScr(lo, cv / 6 * Math.PI), c1 = oScr(lo, cv / 6 * Math.PI + 0.02), ca = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]), cr2 = S * 0.011;
              ctx.strokeStyle = li ? secs[0] : accent; ctx.lineWidth = lw * 1.6; ctx.beginPath();
              ctx.moveTo(c0[0] + Math.cos(ca + 2.4) * cr2, c0[1] + Math.sin(ca + 2.4) * cr2); ctx.lineTo(c0[0], c0[1]); ctx.lineTo(c0[0] + Math.cos(ca - 2.4) * cr2, c0[1] + Math.sin(ca - 2.4) * cr2); ctx.stroke();
            }
            var bp0 = oScr(lo, 0); tri(bp0[0], bp0[1], S * 0.009); ctx.fillStyle = accent; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
          });
        }
      });

      /* belts */
      belts.forEach(function (pts) {
        pts.forEach(function (p) {
          ctx.fillStyle = alpha([ink, ink, accent, secs[0]][p.c], p.a);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        });
      });

      /* ---- stars ---- */
      stars.forEach(function (s) {
        var r = s.r, R6 = r * (optics === 'Eclipse Corona' ? 9 : 6.5);
        var hg = ctx.createRadialGradient(s.x, s.y, r * 0.8, s.x, s.y, R6);
        hg.addColorStop(0, alpha(s.glow, deep ? 0.7 : 0.55)); hg.addColorStop(0.3, alpha(s.glow, deep ? 0.25 : 0.2)); hg.addColorStop(1, alpha(s.glow, 0));
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(s.x, s.y, R6, 0, TAU); ctx.fill();
        if (optics === 'Corona' || optics === 'Eclipse Corona') {
          var ec = optics === 'Eclipse Corona', nr = ec ? 190 : 96, ph = rng.range(0, TAU);
          for (var k = 0; k < nr; k++) {
            var a = k / nr * TAU + rng.range(-0.02, 0.02), len = ec ? r * (0.5 + 3.8 * Math.pow(Math.abs(Math.cos(2 * (a - ph))), 1.6) * rng.range(0.5, 1)) : r * (0.35 + rng() * rng() * 2.6);
            var r0 = r * 1.02;
            ctx.strokeStyle = alpha(k % 5 === 0 ? s.glow : ink, ec ? 0.6 : 0.5); ctx.lineWidth = lw * (k % 6 === 0 ? 1.6 : 0.8);
            ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0);
            ctx.quadraticCurveTo(s.x + Math.cos(a + 0.03) * (r0 + len * 0.55), s.y + Math.sin(a + 0.03) * (r0 + len * 0.55), s.x + Math.cos(a) * (r0 + len), s.y + Math.sin(a) * (r0 + len)); ctx.stroke();
          }
        } else if (optics === 'Diffraction') {
          [[0, 9, 1], [Math.PI / 2, 9, 1], [Math.PI / 4, 4, 0.55], [-Math.PI / 4, 4, 0.55]].forEach(function (sp) {
            for (var sd = -1; sd <= 1; sd += 2) {
              var an = sp[0] + (sd < 0 ? Math.PI : 0), len = r * sp[1], wd = r * 0.16 * sp[2];
              var ex = s.x + Math.cos(an) * len, ey = s.y + Math.sin(an) * len;
              var lg = ctx.createLinearGradient(s.x, s.y, ex, ey); lg.addColorStop(0, alpha(ink, 0.9)); lg.addColorStop(1, alpha(ink, 0));
              ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(s.x - Math.sin(an) * wd, s.y + Math.cos(an) * wd); ctx.lineTo(ex, ey); ctx.lineTo(s.x + Math.sin(an) * wd, s.y - Math.cos(an) * wd); ctx.closePath(); ctx.fill();
            }
          });
          ctx.strokeStyle = alpha(ink, 0.4); ctx.lineWidth = lw * 0.8;
          [2.2, 3.4, 5].forEach(function (m) { ctx.beginPath(); ctx.arc(s.x, s.y, r * m, 0, TAU); ctx.stroke(); });
        } else { /* Halo Rings */
          for (var hr = 0; hr < 8; hr++) { ctx.strokeStyle = alpha(hr % 3 === 0 ? s.glow : ink, 0.75 - hr * 0.06); ctx.lineWidth = lw * (hr % 3 === 0 ? 1.8 : 0.8); ctx.beginPath(); ctx.arc(s.x, s.y, r * (1.35 + hr * 0.62), 0, TAU); ctx.stroke(); }
          ctx.strokeStyle = alpha(ink, 0.8); ctx.lineWidth = lw * 0.8;
          for (var tk = 0; tk < 120; tk++) { var ta = tk / 120 * TAU, t0 = r * 3.2, t1 = t0 + r * (tk % 10 === 0 ? 0.5 : 0.22); ctx.beginPath(); ctx.moveTo(s.x + Math.cos(ta) * t0, s.y + Math.sin(ta) * t0); ctx.lineTo(s.x + Math.cos(ta) * t1, s.y + Math.sin(ta) * t1); ctx.stroke(); }
        }
        var cg = ctx.createRadialGradient(s.x - r * 0.25, s.y - r * 0.25, 0, s.x, s.y, r);
        cg.addColorStop(0, mix(s.core, paper, 0.55)); cg.addColorStop(0.7, s.core); cg.addColorStop(1, mix(s.core, accent, 0.4));
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.fill();
        ctx.strokeStyle = alpha(voidC, 0.75); ctx.lineWidth = lw; ctx.stroke();
      });

      /* ---- spheres ---- */
      function litPath(x, y, r, aL, k) {
        ctx.beginPath(); ctx.arc(x, y, r, aL - Math.PI / 2, aL + Math.PI / 2, false);
        var rx = Math.max(0.01, Math.abs(k)) * r;
        if (k >= 0) ctx.ellipse(x, y, rx, r, aL, Math.PI / 2, Math.PI * 1.5, false);
        else ctx.ellipse(x, y, rx, r, aL, Math.PI / 2, -Math.PI / 2, true);
        ctx.closePath();
      }
      function ringHalf(b, front) {
        var rg = b.ring, s0 = front ? 0 : Math.PI, s1 = front ? Math.PI : TAU;
        rg.bands.forEach(function (bd) {
          var ra0 = b.r * (rg.inner + (rg.outer - rg.inner) * bd.u0), ra1 = b.r * (rg.inner + (rg.outer - rg.inner) * bd.u1);
          ctx.beginPath(); ctx.ellipse(b.x, b.y, ra1, ra1 * rg.k, rg.rot, s0, s1, false); ctx.ellipse(b.x, b.y, ra0, ra0 * rg.k, rg.rot, s1, s0, true); ctx.closePath();
          ctx.fillStyle = alpha(bd.c % 2 ? mix(b.base, paper, 0.4) : bodyCols[bd.c % 4], bd.a); ctx.fill();
          ctx.strokeStyle = alpha(voidC, 0.5); ctx.lineWidth = lw * 0.6; ctx.stroke();
        });
      }
      function sphere(b) {
        var x = b.x, y = b.y, r = b.r, aL = Math.atan2(b.ly, b.lx);
        var shade = mix(b.base, voidC, b.occ ? 0.96 : 0.8), hi = mix(b.base, paper, 0.4);
        if (b.ring) ringHalf(b, false);
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = shade; ctx.fill(); ctx.clip();
        /* engraved hatch in the shadow, parallel to the terminator */
        ctx.strokeStyle = alpha(b.base, b.occ ? 0.0 : 0.3); ctx.lineWidth = lw * 0.8;
        var hp = aL + Math.PI / 2, hs = Math.max(lw * 2.4, r * 0.075), hc = Math.cos(hp), hsn = Math.sin(hp);
        ctx.beginPath();
        for (var hd = -r; hd <= r; hd += hs) { var px = x + Math.cos(aL) * hd, py = y + Math.sin(aL) * hd; ctx.moveTo(px - hc * r * 1.2, py - hsn * r * 1.2); ctx.lineTo(px + hc * r * 1.2, py + hsn * r * 1.2); }
        ctx.stroke();
        if (b.k > -0.995) {
          litPath(x, y, r, aL, b.k);
          var lg = ctx.createRadialGradient(x + b.lx * r * 0.4, y + b.ly * r * 0.4, 0, x, y, r * 1.2);
          lg.addColorStop(0, hi); lg.addColorStop(0.55, b.base); lg.addColorStop(1, mix(b.base, voidC, 0.4));
          ctx.fillStyle = lg; ctx.fill();
        }
        /* surface */
        var rot = b.tilt;
        if (b.bands.length) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
          b.bands.forEach(function (bd) {
            ctx.fillStyle = alpha(bd.c ? paper : voidC, bd.a * 0.7);
            ctx.fillRect(-r, bd.y * r - bd.w * r / 2, r * 2, bd.w * r);
          });
          if (b.spot) { ctx.fillStyle = alpha(accent === b.base ? paper : accent, 0.85); ctx.beginPath(); ctx.ellipse(b.spot.u * r, b.spot.v * r, b.spot.s * r * 1.4, b.spot.s * r * 0.8, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = alpha(voidC, 0.6); ctx.lineWidth = lw * 0.8; ctx.stroke(); }
          if (b.type === 'ice') { ctx.fillStyle = alpha(paper, 0.8); ctx.beginPath(); ctx.ellipse(0, -r * 0.93, r * 0.55, r * 0.22, 0, 0, TAU); ctx.fill(); }
          ctx.restore();
        } else {
          b.craters.forEach(function (c) {
            var cx = x + c.u * r, cy = y + c.v * r, cr = c.s * r;
            ctx.strokeStyle = alpha(voidC, 0.55); ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.stroke();
            ctx.fillStyle = alpha(voidC, 0.22); ctx.fill();
            ctx.strokeStyle = alpha(paper, 0.45); ctx.beginPath(); ctx.arc(cx, cy, cr, aL - 1, aL + 1); ctx.stroke();
          });
        }
        if (b.ring) { /* ring shadow band across the globe */
          ctx.strokeStyle = alpha(voidC, 0.4); ctx.lineWidth = r * 0.16; ctx.beginPath();
          ctx.ellipse(x - b.lx * r * 0.12, y - b.ly * r * 0.12 + r * 0.1, r * 1.15, r * 1.15 * b.ring.k, b.ring.rot, 0, Math.PI, false); ctx.stroke();
        }
        ctx.restore();
        /* limb glow + outline */
        var gl = nearestStar(x, y).glow;
        ctx.lineCap = 'butt';
        [[r * 0.13, 0.16], [r * 0.05, 0.55]].forEach(function (g) {
          ctx.strokeStyle = alpha(gl, g[1]); ctx.lineWidth = g[0]; ctx.beginPath();
          if (b.rimAll) ctx.arc(x, y, r * 1.01, 0, TAU); else ctx.arc(x, y, r * 1.01, aL - Math.PI / 2 * (0.4 + Math.max(0, b.k) * 0.6), aL + Math.PI / 2 * (0.4 + Math.max(0, b.k) * 0.6));
          ctx.stroke();
        });
        if (b.occ) { ctx.strokeStyle = alpha(nearestStar(x, y).core, 0.9); ctx.lineWidth = r * 0.025; ctx.beginPath(); ctx.arc(x, y, r * 1.012, 0, TAU); ctx.stroke(); }
        ctx.strokeStyle = alpha(voidC, 0.85); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
        if (b.ring) ringHalf(b, true);
        /* moons */
        if (b.moons.length) {
          ctx.strokeStyle = alpha(ink, 0.5); ctx.lineWidth = lw * 0.8;
          b.moons.forEach(function (m) {
            ctx.beginPath(); ctx.ellipse(x, y, r * m.d, r * m.d * (b.ring ? b.ring.k * 1.2 : sE), b.ring ? b.ring.rot : roll, 0, TAU); ctx.stroke();
            var ca = b.ring ? b.ring.rot : roll, ex = r * m.d * Math.cos(m.ang), ey = r * m.d * (b.ring ? b.ring.k * 1.2 : sE) * Math.sin(m.ang);
            var mx = x + ex * Math.cos(ca) - ey * Math.sin(ca), my = y + ex * Math.sin(ca) + ey * Math.cos(ca), mr = Math.max(m.r, S * 0.007);
            var mb = { x: mx, y: my, r: mr, type: 'rocky', base: bodyCols[m.col % 4], k: b.k, lx: b.lx, ly: b.ly, craters: [{ u: 0.2, v: -0.2, s: 0.25 }, { u: -0.3, v: 0.25, s: 0.18 }], bands: [], ring: null, moons: [], tilt: 0 };
            sphere(mb);
          });
        }
      }
      bodies.slice().sort(function (a, b) { return a.r - b.r; }).forEach(sphere);

      /* batch 6 post-layer: moon shadows, Hill spheres, jets, SOI rings, light curve */
      post.forEach(function (q) {
        if (q.type === 'mshadow') {
          var on = q.on; ctx.save(); ctx.beginPath(); ctx.arc(on.x, on.y, on.r * 0.98, 0, TAU); ctx.clip();
          ctx.fillStyle = alpha(voidC, 0.85); ctx.beginPath(); ctx.ellipse(on.x + q.u * on.r, on.y + q.v * on.r, q.r * 0.55, q.r * 0.45, 0, 0, TAU); ctx.fill(); ctx.restore();
        } else if (q.type === 'hill' || q.type === 'soi') {
          ctx.strokeStyle = alpha(q.type === 'soi' ? accent : ink, 0.8); ctx.lineWidth = lw * (q.type === 'soi' ? 1.3 : 0.9); ctx.setLineDash([lw * 4, lw * 3]);
          ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r, q.r * (q.type === 'soi' ? 1 : Math.max(0.35, sE)), roll, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        } else if (q.type === 'jets') {
          [-1, 1].forEach(function (sd) {
            var j0 = P3(0, 0, 0), j1 = P3(0, 0, sd * q.len), jx = j1[0] - j0[0], jy = j1[1] - j0[1], jl = Math.hypot(jx, jy) || 1, nx3 = -jy / jl, ny3 = jx / jl;
            var jg = ctx.createLinearGradient(j0[0], j0[1], j1[0], j1[1]); jg.addColorStop(0, alpha(secs[0], 0.85)); jg.addColorStop(1, alpha(secs[0], 0));
            ctx.fillStyle = jg; ctx.beginPath(); ctx.moveTo(j0[0] + nx3 * S * 0.006, j0[1] + ny3 * S * 0.006); ctx.lineTo(j1[0] + nx3 * S * 0.05, j1[1] + ny3 * S * 0.05); ctx.lineTo(j1[0] - nx3 * S * 0.05, j1[1] - ny3 * S * 0.05); ctx.lineTo(j0[0] - nx3 * S * 0.006, j0[1] - ny3 * S * 0.006); ctx.closePath(); ctx.fill();
            for (var kn = 1; kn <= 4; kn++) { var kp = 0.2 + kn * 0.17; ctx.fillStyle = alpha(paper, 0.9 - kn * 0.15); ctx.beginPath(); ctx.ellipse(j0[0] + jx * kp, j0[1] + jy * kp, S * 0.007 * (1 + kn * 0.4), S * 0.004 * (1 + kn * 0.4), Math.atan2(jy, jx), 0, TAU); ctx.fill(); }
          });
        } else if (q.type === 'lightcurve') {
          var m1 = S * 0.026, x0 = m0lc(), x1 = W - x0, yb = H - S * 0.17, hd = S * 0.07;
          ctx.fillStyle = alpha(ground, 0.8); ctx.fillRect(x0 - S * 0.01, yb - hd * 0.5, x1 - x0 + S * 0.02, hd * 2.1);
          ctx.strokeStyle = alpha(ink, 0.55); ctx.lineWidth = lw * 0.8; ctx.strokeRect(x0 - S * 0.01, yb - hd * 0.5, x1 - x0 + S * 0.02, hd * 2.1);
          for (var gx = 0; gx <= 20; gx++) { var xx = x0 + (x1 - x0) * gx / 20; ctx.beginPath(); ctx.moveTo(xx, yb + hd * 1.45); ctx.lineTo(xx, yb + hd * (gx % 5 ? 1.52 : 1.6)); ctx.stroke(); }
          var evs = []; q.dips.forEach(function (d, di) { for (var rp = 0; rp < 3; rp++) evs.push({ c: (0.12 + di * 0.13 + rp * (0.3 + di * 0.08)) % 1, d: d * d * 6 + 0.12, w: 0.025 + d * 0.06 }); });
          ctx.strokeStyle = accent; ctx.lineWidth = lw * 2; ctx.beginPath();
          for (var lx = 0; lx <= 400; lx++) {
            var f = lx / 400, dep = 0; evs.forEach(function (e) { var z = Math.abs(f - e.c) / e.w; if (z < 1) dep = Math.max(dep, e.d * Math.min(1, (1 - z) * 4)); });
            var yy = yb + dep * hd * 1.2 + Math.sin(lx * 1.7) * hd * 0.015;
            if (lx) ctx.lineTo(x0 + (x1 - x0) * f, yy); else ctx.moveTo(x0, yy);
          }
          ctx.stroke();
          ctx.setLineDash([lw * 3, lw * 3]); ctx.strokeStyle = alpha(ink, 0.6); ctx.lineWidth = lw * 0.8;
          ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x1, yb); ctx.stroke(); ctx.setLineDash([]);
        }
      });
      function m0lc() { return S * 0.08; }

      /* vignette */
      var vg = ctx.createRadialGradient(W / 2, H / 2, L * 0.3, W / 2, H / 2, L * 0.85);
      vg.addColorStop(0, alpha(voidC, 0)); vg.addColorStop(1, alpha(voidC, deep ? 0.4 : 0.14));
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

      /* chart frame: border, edge ticks, corner registration marks */
      var m0 = S * 0.016;
      ctx.strokeStyle = alpha(ink, 0.8); ctx.lineWidth = lw;
      ctx.strokeRect(m0, m0, W - 2 * m0, H - 2 * m0);
      ctx.strokeStyle = alpha(ink, 0.5); ctx.lineWidth = lw * 0.7; ctx.strokeRect(m0 * 1.35, m0 * 1.35, W - 2.7 * m0, H - 2.7 * m0);
      ctx.strokeStyle = alpha(ink, 0.8); ctx.lineWidth = lw * 0.8; ctx.beginPath();
      var stp = S * 0.0125, ix = 0;
      for (var tx2 = m0; tx2 <= W - m0 + 1; tx2 += stp, ix++) { var tl2 = (ix % 5 === 0 ? 0.011 : 0.005) * S; ctx.moveTo(tx2, m0); ctx.lineTo(tx2, m0 - tl2 * 0.0 + tl2); ctx.moveTo(tx2, H - m0); ctx.lineTo(tx2, H - m0 - tl2); }
      ix = 0;
      for (var ty2 = m0; ty2 <= H - m0 + 1; ty2 += stp, ix++) { var tl3 = (ix % 5 === 0 ? 0.011 : 0.005) * S; ctx.moveTo(m0, ty2); ctx.lineTo(m0 + tl3, ty2); ctx.moveTo(W - m0, ty2); ctx.lineTo(W - m0 - tl3, ty2); }
      ctx.stroke();
      [[m0, m0], [W - m0, m0], [m0, H - m0], [W - m0, H - m0]].forEach(function (c) {
        ctx.beginPath(); ctx.arc(c[0], c[1], S * 0.009, 0, TAU); ctx.moveTo(c[0] - S * 0.016, c[1]); ctx.lineTo(c[0] + S * 0.016, c[1]); ctx.moveTo(c[0], c[1] - S * 0.016); ctx.lineTo(c[0], c[1] + S * 0.016); ctx.stroke();
      });
      /* colour-register bar: five solid swatches inside the frame */
      var sw = Math.max(3, Math.round(S * 0.015)), gp2 = Math.max(1, Math.round(S * 0.004)), bx = Math.round(m0 * 2.1), by = Math.round(H - m0 * 2.1 - sw);
      ctx.fillStyle = ground; ctx.fillRect(bx - gp2, by - gp2, 5 * sw + 6 * gp2, sw + 2 * gp2);
      palette.slice(0, 5).forEach(function (c, k) { ctx.fillStyle = c; ctx.fillRect(bx + k * (sw + gp2), by, sw, sw); });
      ctx.restore();

      var nb2 = stars.length + bodies.length;
      bodies.forEach(function (b) { nb2 += b.moons.length; });
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Optics', value: optics + ' · ' + (deep ? 'Deep Space' : 'Plate') },
          { name: 'Bodies', value: String(nb2) }
        ]
      };
    }
  };
})();
