// FLYOVER v2 — civil-engineering interchange engine for GENARTLAB.
// Rebuilt 11 Dec 2026 (user: "Flyover needs you study and research
// highways infrastructure etc and adjust it"). Replaces the 6 Dec
// version (single-stroke roads, toy loops, empty ground).
//
// Concept: an exhibition-grade plan drawing of a real motorway
// interchange, built the way a highway engineer lays one out
// (AASHTO Green Book / FHWA / UK DMRB / Shuto Expressway JCT practice):
//   - constant-width multi-lane carriageways with median barrier,
//     hard shoulders, Jersey-barrier parapets, solid edge lines and
//     dashed lane lines;
//   - ramps leave and join the mainline through a parallel
//     deceleration/acceleration lane and a taper, separated by a true
//     painted gore (chevrons) whose nose opens to a full gore width;
//   - tangent-continuous geometry only: straight tangents, circular
//     arcs tangent to the lane lines (loops), and cubic transitions —
//     no kinks; loop radii and outer-ramp radii follow the cloverleaf
//     clearance rule (outer arc radius > ~5.8x loop radius);
//   - a strict elevation hierarchy z = 0 (ground, arterials, ponds,
//     terrain) -> 1 (mainline on embankment) -> 2 (cross mainline,
//     loops) -> 3-4 (flyover viaducts). Everything is drawn in z
//     order; each deck casts a blurred shadow whose offset and
//     softness scale with its height, so the stack reads at a glance;
//   - bridge furniture: expansion joints and pier shadows on elevated
//     decks, overhead gantry trusses with sign panels, lane arrows,
//     embankment slope hatching (engineering earthwork symbol).
//
// Typologies (12, uniform; forcePattern ids in brackets):
//   Four-Level Stack [stack], Cloverleaf C-D [clover], Turbine
//   [turbine], Directional-T [trumpet], Braided Ramps [braid],
//   Urban Elevated JCT [urban]; added in the 12-family minimum batch 5:
//   Diamond SPUI [spui], Three-Level Rotary [rotary], Spiral Helix Ramps
//   [helix], Causeway Split [causeway], Parclo A4 [parclo], Cliffside
//   Switchbacks [switchback].
//
// Palette roles (5 of 5 used): ground (paper = lightest, or night =
// darkest), ink (opposite extreme: barriers, gantries, line work),
// deck-main / deck-high (the two mid colours furthest from the
// ground; deck colour interpolates up the levels), accent (closest
// mid: water, ponds, city blocks, sign panels, field tints).
// Markings use whichever of ground/ink contrasts most with the decks.
//
// Aspect: everything is laid out in a rotated local frame centred near
// the canvas centre; mainlines are 3x the canvas diagonal long, ground
// is filled edge to edge and terrain covers the full diagonal disc, so
// every aspect ratio is covered with no margins. Sizes scale from
// min(W,H), so the same seed is the same drawing at every resolution.
// Traits (4): Typology, Palette, Levels, Terrain.
(function () {
  'use strict';
  var TYPES = [
    { id: 'stack', name: 'Four-Level Stack' },
    { id: 'clover', name: 'Cloverleaf C-D' },
    { id: 'turbine', name: 'Turbine' },
    { id: 'trumpet', name: 'Directional-T' },
    { id: 'braid', name: 'Braided Ramps' },
    { id: 'urban', name: 'Urban Elevated JCT' },
    /* 12-family minimum (batch 5) */
    { id: 'spui', name: 'Diamond SPUI' },
    { id: 'rotary', name: 'Three-Level Rotary' },
    { id: 'helix', name: 'Spiral Helix Ramps' },
    { id: 'causeway', name: 'Causeway Split' },
    { id: 'parclo', name: 'Parclo A4' },
    { id: 'switchback', name: 'Cliffside Switchbacks' }
  ];

  /* ---------- colour ---------- */
  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function contrast(a, b) { var x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function rgba(hex, a) { var c = rgbOf(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mix(a, b, t) {
    var p = rgbOf(a), q = rgbOf(b);
    return 'rgb(' + Math.round(p[0] + (q[0] - p[0]) * t) + ',' + Math.round(p[1] + (q[1] - p[1]) * t) + ',' + Math.round(p[2] + (q[2] - p[2]) * t) + ')';
  }

  /* ---------- vectors ---------- */
  function add(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function scl(a, s) { return [a[0] * s, a[1] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function vlen(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  function nrm(a) { var l = vlen(a) || 1; return [a[0] / l, a[1] / l]; }
  function rn(a) { return [-a[1], a[0]]; } /* right normal (screen, y down) */
  function rot(a, t) { var c = Math.cos(t), s = Math.sin(t); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; }
  function ss(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function bez(p0, p1, p2, p3, n) {
    var o = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
              u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return o;
  }
  function arc(c, r, a0, sweep, n) {
    var o = [];
    for (var i = 0; i <= n; i++) { var a = a0 + sweep * i / n; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); }
    return o;
  }
  function wrapPi(d) { while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI; return d; }

  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function buildRoles(cols, rng) {
    var s = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var lo = s[0], hi = s[s.length - 1];
    var canPaper = lumOf(hi) > 0.5, canNight = lumOf(lo) < 0.1, paper;
    if (canPaper && canNight) paper = rng() < 0.55;
    else if (canPaper) paper = true;
    else if (canNight) paper = false;
    else paper = contrast(hi, s[2]) > contrast(lo, s[2]);
    var ground = paper ? hi : lo, ink = paper ? lo : hi;
    var mids = s.slice(1, 4).sort(function (a, b) { return contrast(b, ground) - contrast(a, ground); });
    var deckHigh = mids[0], deckMain = mids[1], accent = mids[2];
    var mark = contrast(ground, deckMain) + contrast(ground, deckHigh) > contrast(ink, deckMain) + contrast(ink, deckHigh) ? ground : ink;
    return { paper: paper, ground: ground, ink: ink, deckMain: deckMain, deckHigh: deckHigh, accent: accent,
             mark: mark, shadow: lo };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines.flyover = {
    id: 'flyover',
    name: 'FLYOVER',
    patterns: TYPES.map(function (t) { return t.name; }),
    families: TYPES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, W, H, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length >= 5) ? options.palette.slice(0, 5)
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'FLYOVER Reference';
      var S = Math.min(W, H), DIAG = Math.sqrt(W * W + H * H);
      var C = buildRoles(palette, rng);
      var type = TYPES[Math.floor(rng() * TYPES.length)];
      if (options.forcePattern) TYPES.forEach(function (t) { if (t.id === options.forcePattern) type = t; });
      var T = type.id;

      var lw = S * (T === 'urban' ? 0.0125 : 0.0105) * (0.94 + rng() * 0.12); /* lane width */
      var ov = lw * 0.12;                 /* deck overlap where a ramp joins */
      var GORE = lw * 1.7;                /* full gore width at the nose */
      var cx = W / 2 + (rng() - 0.5) * 0.06 * S, cy = H / 2 + (rng() - 0.5) * 0.06 * S;
      var theta = (rng() - 0.5) * 0.62;
      if (T === 'braid' && H > W) theta += Math.PI / 2;
      if (T === 'causeway' && H > W * 1.15) theta += Math.PI / 2;
      if (T !== 'braid' && rng() < 0.18) theta += Math.PI / 4;
      var mx = (T === 'urban' ? rng() < 0.8 : rng() < 0.3) ? -1 : 1; /* LHT = mirror image */
      var R0 = DIAG * 0.56;
      var sunA = Math.PI * 0.25 + (rng() - 0.5) * 0.9;
      var svG = [Math.cos(sunA) * S * 0.0105, Math.sin(sunA) * S * 0.0105];
      var sv = rot(svG, -theta); sv[0] *= mx;   /* shadow offset per level, local frame */
      var zMax = 1;
      var zBase = 1;
      function deckCol(z) {
        if (z < 0.75) return mix(C.ground, C.deckMain, 0.62);
        if (z <= zBase) return C.deckMain;
        var t = (z - zBase) / Math.max(0.5, (zMax - zBase) * 0.85);
        return t >= 1 ? C.deckHigh : mix(C.deckMain, C.deckHigh, t);
      }

      /* ---------- road model ---------- */
      var corridors = [], ramps = [], gores = [], gantries = [], ponds = [];
      function corridor(o, ang, lanes, twoWay, z, opt) {
        opt = opt || {};
        var u = [Math.cos(ang), Math.sin(ang)];
        var mH = twoWay ? lw * (opt.median || 0.45) : 0;
        var ish = twoWay ? lw * 0.3 : lw * 0.35, sh = lw * 0.6;
        var half = twoWay ? mH + ish + lanes * lw + sh : (lanes * lw + 0.7 * lw) / 2;
        var c = { o: o, u: u, n: rn(u), lanes: lanes, twoWay: twoWay, dir: opt.dir || 1, z: z,
                  half: half, mH: mH, ish: ish, sh: sh, s0: opt.s0 !== undefined ? opt.s0 : -DIAG * 1.5,
                  s1: opt.s1 !== undefined ? opt.s1 : DIAG * 1.5, gaps: { '1': [], '-1': [] },
                  embank: opt.embank !== undefined ? opt.embank : z <= 1.2, gantry: opt.gantry };
        corridors.push(c);
        zMax = Math.max(zMax, z);
        return c;
      }
      function flowSign(c, side) { return c.twoWay ? side : c.dir; }
      function cpt(c, s, off) { return add(add(c.o, scl(c.u, s)), scl(c.n, off)); }
      function cpose(c, side, s, w) {
        return { p: cpt(c, s, side * (c.half - ov + w / 2)), h: scl(c.u, flowSign(c, side)) };
      }
      function rampW(lanes) { return lanes * lw + 0.7 * lw; }

      /* resample a dense [x,y,w] polyline to constant arc step */
      function resample(raw, ds) {
        var P = [], Wd = [], Sa = [], acc = 0, carry = 0;
        P.push([raw[0][0], raw[0][1]]); Wd.push(raw[0][2]); Sa.push(0);
        for (var i = 1; i < raw.length; i++) {
          var a = raw[i - 1], b = raw[i];
          var L = Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
          if (L < 1e-9) continue;
          var t = ds - carry;
          while (t <= L) {
            var f = t / L;
            P.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
            Wd.push(a[2] + (b[2] - a[2]) * f);
            acc += ds; Sa.push(acc);
            t += ds;
          }
          carry = L - (t - ds);
        }
        var last = raw[raw.length - 1];
        if (carry > ds * 0.2) { P.push([last[0], last[1]]); Wd.push(last[2]); acc += carry; Sa.push(acc); }
        else { P[P.length - 1] = [last[0], last[1]]; Wd[Wd.length - 1] = last[2]; }
        var Tn = [], N = [];
        for (var k = 0; k < P.length; k++) {
          var tq = nrm(sub(P[Math.min(P.length - 1, k + 1)], P[Math.max(0, k - 1)]));
          Tn.push(tq); N.push(rn(tq));
        }
        return { P: P, W: Wd, S: Sa, T: Tn, N: N };
      }

      /* spec: { a: {c,side,s} | {p,h}, b: same, mid: fn(pA,hA,pB,hB)->pts,
                 lanes, w, zA, zB, zPeak, rise } */
      function ramp(spec) {
        var w = spec.w || rampW(spec.lanes || 1);
        var Lp = lw * (spec.Lp || 4), Lt = lw * (spec.Lt || 5), La = Lp + Lt;
        var raw = [], pA, hA, pB, hB, k, st = lw * 0.5;
        var a = spec.a, b = spec.b;
        if (a.c) {
          var fa = flowSign(a.c, a.side);
          for (k = 0; k <= La + 1e-6; k += st) {
            var wk = w * Math.min(1, k / Lt);
            var pk = cpt(a.c, a.s - fa * (La - k), a.side * (a.c.half - ov + wk / 2));
            raw.push([pk[0], pk[1], Math.max(wk, 0.01)]);
          }
          var q = cpose(a.c, a.side, a.s, w); pA = q.p; hA = q.h;
        } else { pA = a.p; hA = a.h; }
        if (b.c) { var qb = cpose(b.c, b.side, b.s, w); pB = qb.p; hB = qb.h; } else { pB = b.p; hB = b.h; }
        var mid = spec.mid ? spec.mid(pA, hA, pB, hB) : (function () {
          var d = vlen(sub(pB, pA)), kA = d * (spec.kA || 0.42), kB = d * (spec.kB || spec.kA || 0.42);
          return bez(pA, add(pA, scl(hA, kA)), sub(pB, scl(hB, kB)), pB, 96);
        })();
        mid.forEach(function (p, i) { if (i || !a.c) raw.push([p[0], p[1], w]); });
        if (b.c) {
          var fb = flowSign(b.c, b.side);
          for (k = st; k <= La + 1e-6; k += st) {
            var wb = w * Math.min(1, (La - k) / Lt);
            var pb = cpt(b.c, b.s + fb * k, b.side * (b.c.half - ov + wb / 2));
            raw.push([pb[0], pb[1], Math.max(wb, 0.01)]);
          }
        }
        var r = resample(raw, lw * 0.5);
        r.lanes = spec.lanes || 1; r.wFull = w; r.attL = []; r.attR = [];
        var n = r.P.length, L = r.S[n - 1];
        var LaA = a.c ? La : 0, LaB = b.c ? La : 0;
        var zA = spec.zA, zB = spec.zB, zP = spec.zPeak !== undefined ? spec.zPeak : null;
        var rise = spec.rise || 0.3;
        r.Z = [];
        for (var i = 0; i < n; i++) {
          r.attL.push(false); r.attR.push(false);
          var t = (r.S[i] - LaA) / Math.max(1, L - LaA - LaB);
          t = Math.max(0, Math.min(1, t));
          var z;
          if (zP === null) z = zA + (zB - zA) * ss(t);
          else if (t < 0.5) z = zA + (zP - zA) * ss(t / rise);
          else z = zB + (zP - zB) * ss((1 - t) / rise);
          r.Z.push(z);
          zMax = Math.max(zMax, z);
        }
        if (a.c) attach(r, a.c, a.side, false);
        if (b.c) attach(r, b.c, b.side, true);
        ramps.push(r);
        return r;
      }
      /* mark the ramp edge that hugs the corridor (no barrier there),
         cut the corridor's parapet, and build the painted gore */
      function attach(r, c, side, fromEnd) {
        var n = r.P.length, i0 = fromEnd ? n - 1 : 0, step = fromEnd ? -1 : 1;
        var toC = scl(c.n, -side);
        var inner = dot(toC, r.N[i0]) > 0 ? 1 : -1;  /* +1: corridor on ramp's right */
        var ge = [], gp = [], sMin = Infinity, sMax = -Infinity, started = false;
        for (var i = i0; i >= 0 && i < n; i += step) {
          var e = add(r.P[i], scl(r.N[i], inner * r.W[i] / 2));
          var rel = sub(e, c.o), gap = side * dot(rel, c.n) - c.half;
          var sAl = dot(rel, c.u);
          if (gap > GORE || gap < -ov - lw * 0.4) break; /* separated, or swinging over the deck */
          if (inner > 0) r.attR[i] = true; else r.attL[i] = true;
          sMin = Math.min(sMin, sAl); sMax = Math.max(sMax, sAl);
          if (gap > -ov * 0.5 || started) {
            started = true;
            ge.push(e); gp.push(cpt(c, sAl, side * c.half));
          }
        }
        if (sMax > sMin) c.gaps[side].push([sMin, sMax]);
        if (ge.length > 2) gores.push({ edge: ge, base: gp, z: c.z, flow: scl(c.u, flowSign(c, side)), n: scl(c.n, side) });
      }
      /* major fork gore between two ramps leaving/joining the same point */
      function forkGore(r1, r2, atEnd, z) {
        var n1 = r1.P.length, n2 = r2.P.length, ge = [], gp = [];
        var m = Math.min(n1, n2);
        var i10 = atEnd ? n1 - 1 : 0, i20 = atEnd ? n2 - 1 : 0, st = atEnd ? -1 : 1;
        var side1 = dot(sub(r2.P[i20 + st * Math.min(m - 1, 20)], r1.P[i10 + st * Math.min(m - 1, 20)]), r1.N[i10]) > 0 ? 1 : -1;
        for (var k = 0; k < m; k++) {
          var a = i10 + st * k, b = i20 + st * k;
          var e1 = add(r1.P[a], scl(r1.N[a], side1 * r1.W[a] / 2));
          var e2 = add(r2.P[b], scl(r2.N[b], -side1 * r2.W[b] / 2));
          if (vlen(sub(e1, e2)) > GORE) break;
          if (side1 > 0) { r1.attR[a] = true; r2.attL[b] = true; } else { r1.attL[a] = true; r2.attR[b] = true; }
          ge.push(e1); gp.push(e2);
        }
        if (ge.length > 2) gores.push({ edge: ge, base: gp, z: z, flow: r1.T[i10], n: scl(r1.N[i10], side1) });
      }
      function gantry(c, s) { gantries.push({ c: c, s: s }); }

      /* visible half-range along a corridor */
      function visRange(c) {
        var corners = [[0, 0], [W, 0], [0, H], [W, H]].map(function (p) {
          var l = rot([p[0] - cx, p[1] - cy], -theta); l[0] *= mx; return dot(sub(l, c.o), c.u);
        });
        return [Math.min.apply(null, corners), Math.max.apply(null, corners)];
      }

      /* ---------- quadrant helpers (A along +x, B along +y, crossing at 0) ---------- */
      function quad(A, B, sx, sy) {
        var Ain = (sy === -sx);
        var a = { c: A, side: sy, sg: sx }, b = { c: B, side: -sx, sg: sy };
        return Ain ? { I: a, O: b } : { I: b, O: a };
      }
      function at(e, d) { return { c: e.c, side: e.side, s: e.sg * d }; }

      /* ================= TYPOLOGIES ================= */
      var levelsOf = {};
      var mainLanes = 3 + Math.floor(rng() * 2);
      if (T === 'stack') {
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var B = corridor([0, 0], Math.PI / 2, 3 + Math.floor(rng() * 2), true, 2);
        var dR = S * (0.62 + rng() * 0.12), dRo = dR * (0.95 + rng() * 0.15);
        var dL = S * (0.42 + rng() * 0.08), dLo = S * (0.36 + rng() * 0.06);
        var peaks = shuffle(rng, [3, 3.5, 4, 4.5]);
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q, qi) {
          var Q = quad(A, B, q[0], q[1]), Qo = quad(A, B, -q[0], -q[1]);
          ramp({ a: at(Q.I, dR), b: at(Q.O, dRo), lanes: 1 + (qi % 2), zA: Q.I.c.z, zB: Q.O.c.z, kA: 0.5 });
          ramp({ a: at(Q.I, dL), b: at(Qo.O, dLo), lanes: 2, zA: Q.I.c.z, zB: Qo.O.c.z, zPeak: peaks[qi], kA: 0.4, rise: 0.26 });
        });
        gantry(A, -dR - lw * 14); gantry(A, dR + lw * 16); gantry(B, -dR - lw * 12); gantry(B, dR + lw * 18);
      } else if (T === 'clover') {
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var B = corridor([0, 0], Math.PI / 2, 2 + Math.floor(rng() * 2), true, 2);
        var cdL = 2, cdW = rampW(cdL), gapCD = lw * (2.2 + rng());
        var yc = A.half + gapCD + cdW / 2;
        var Rl = S * (0.075 + rng() * 0.02), rk = 6.1 + rng() * 0.8, wl = rampW(1);
        var lineB = B.half - ov + wl / 2;
        var lineA = yc + cdW / 2 - ov + wl / 2;
        var reach = lineB + Rl * rk + lw * 9;
        var Xc = reach + lw * 22;
        var cds = {};
        [1, -1].forEach(function (sy) {
          var cd = corridor([0, sy * yc], 0, cdL, false, 1, { dir: sy, s0: -Xc + lw * 16, s1: Xc - lw * 16, embank: false });
          cds[sy] = cd;
          var sStart = sy > 0 ? cd.s0 : cd.s1, sEnd = sy > 0 ? cd.s1 : cd.s0;
          ramp({ a: { c: A, side: sy, s: -sy * Xc }, b: { p: cpt(cd, sStart, 0), h: [sy, 0] }, w: cdW, zA: 1, zB: 1, kA: 0.45 });
          ramp({ a: { p: cpt(cd, sEnd, 0), h: [sy, 0] }, b: { c: A, side: sy, s: sy * Xc }, w: cdW, zA: 1, zB: 1, kA: 0.45 });
        });
        var Acd = { half: 0 };
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q) {
          var sx = q[0], sy = q[1];
          var cd = cds[sy];
          var V = [sx * lineB, sy * lineA];
          var Aentry = { c: cd, side: sy, sg: sx }, Bentry = { c: B, side: -sx, sg: sy };
          var Ain = (sy === -sx);
          var I = Ain ? Aentry : Bentry, O = Ain ? Bentry : Aentry;
          function tangents(R) {
            var cc = [V[0] + sx * R, V[1] + sy * R];
            return { c: cc, TA: [cc[0], V[1]], TB: [V[0], cc[1]] };
          }
          function sOf(e, p) { return e.c === B ? p[1] : p[0]; }
          var t1 = tangents(Rl);
          var pO = O === Aentry ? t1.TA : t1.TB, pI = I === Aentry ? t1.TA : t1.TB;
          var a0 = Math.atan2(pO[1] - t1.c[1], pO[0] - t1.c[0]), a1 = Math.atan2(pI[1] - t1.c[1], pI[0] - t1.c[0]);
          var d = wrapPi(a1 - a0), longW = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
          var zO = O.c.z, zI = I.c.z;
          ramp({ a: { c: O.c, side: O.side, s: sOf(O, pO) }, b: { c: I.c, side: I.side, s: sOf(I, pI) }, lanes: 1,
                 zA: zO, zB: zI, mid: function () { return arc(t1.c, Rl, a0, longW, 120); } });
          ponds.push({ c: t1.c, r: Rl * 0.52 });
          var t2 = tangents(Rl * rk);
          var qI = I === Aentry ? t2.TA : t2.TB, qO = O === Aentry ? t2.TA : t2.TB;
          var b0 = Math.atan2(qI[1] - t2.c[1], qI[0] - t2.c[0]), b1 = Math.atan2(qO[1] - t2.c[1], qO[0] - t2.c[0]);
          ramp({ a: { c: I.c, side: I.side, s: sOf(I, qI) }, b: { c: O.c, side: O.side, s: sOf(O, qO) }, lanes: 1,
                 zA: zI, zB: zO, mid: function () { return arc(t2.c, Rl * rk, b0, wrapPi(b1 - b0), 120); } });
        });
        gantry(A, -Xc - lw * 10); gantry(A, Xc + lw * 12); gantry(B, -reach - lw * 14); gantry(B, reach + lw * 14);
        if (rng() < 0.7) corridor([0, 0], Math.PI / 2 + (rng() < 0.5 ? 1 : -1) * (0.5 + rng() * 0.4), 1, true, 0, { embank: false });
      } else if (T === 'turbine') {
        var ln = 3 + Math.floor(rng() * 2);
        var A = corridor([0, 0], 0, ln, true, 1);
        var B = corridor([0, 0], Math.PI / 2, ln, true, 2);
        var hub = S * (0.17 + rng() * 0.05), dL = S * (0.5 + rng() * 0.08), dLo = S * (0.42 + rng() * 0.08);
        var dR = S * (0.78 + rng() * 0.1);
        var pk = shuffle(rng, [2.8, 3.1, 3.4, 3.7]);
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q, qi) {
          var Q = quad(A, B, q[0], q[1]), Qo = quad(A, B, -q[0], -q[1]);
          ramp({ a: at(Q.I, dL), b: at(Qo.O, dLo), lanes: 2, zA: Q.I.c.z, zB: Qo.O.c.z, zPeak: pk[qi], rise: 0.34,
            mid: function (pA, hA, pB, hB) {
              var hr = hub * (0.8 + 0.14 * qi);
              var s0 = scl(rn(hA), hr), s1 = scl(rn(hB), hr);
              var g0 = Math.atan2(s0[1], s0[0]), g1 = Math.atan2(s1[1], s1[0]);
              var sw = wrapPi(g1 - g0); if (sw > 0) sw -= 2 * Math.PI;
              var arcP = arc([0, 0], hr, g0, sw, 60);
              var k1 = vlen(sub(s0, pA)) * 0.45, k2 = vlen(sub(pB, s1)) * 0.45;
              var t0 = bez(pA, add(pA, scl(hA, k1)), sub(s0, scl(hA, k1)), s0, 48);
              var t2 = bez(s1, add(s1, scl(hB, k2)), sub(pB, scl(hB, k2)), pB, 48);
              return t0.concat(arcP.slice(1), t2.slice(1));
            } });
          ramp({ a: at(Q.I, dR), b: at(Q.O, dR * 0.96), lanes: 1, zA: Q.I.c.z, zB: Q.O.c.z, kA: 0.5 });
        });
        ponds.push({ c: [0, 0], r: hub * 0.25 });
        gantry(A, -dR - lw * 12); gantry(B, dR + lw * 12);
      } else if (T === 'trumpet') {
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var bl = 2 + Math.floor(rng() * 2);
        var sEnd = A.half + S * (0.28 + rng() * 0.06);
        var B = corridor([0, 0], Math.PI / 2, bl + 1, true, 1, { s0: sEnd });
        var hw = B.half - B.mH - lw * 0.1, w1 = hw * 0.58, w2 = hw - w1;
        var dR = S * (0.5 + rng() * 0.1), dL = S * (0.42 + rng() * 0.12);
        var xIn1 = B.mH + w1 / 2, xOut1 = B.mH + w1 + w2 / 2;
        /* NB = east half (x>0) flowing north (-y); SB = west half flowing south */
        var nbWB = ramp({ a: { p: [xIn1, sEnd], h: [0, -1] }, b: { c: A, side: -1, s: -dL }, w: w1, zA: 1, zB: 1, zPeak: 3.2, rise: 0.24, kA: 1.1, kB: 0.35 });
        var nbEB = ramp({ a: { p: [xOut1, sEnd], h: [0, -1] }, b: { c: A, side: 1, s: dR }, w: w2, zA: 1, zB: 1, kA: 0.5 });
        var wbSB = ramp({ a: { c: A, side: -1, s: dL * 1.05 }, b: { p: [-xIn1, sEnd], h: [0, 1] }, w: w1, zA: 1, zB: 1, zPeak: 2.3, rise: 0.3, kA: 0.35, kB: 1.1 });
        var ebSB = ramp({ a: { c: A, side: 1, s: -dR }, b: { p: [-xOut1, sEnd], h: [0, 1] }, w: w2, zA: 1, zB: 1, kA: 0.5 });
        forkGore(nbWB, nbEB, false, 1); forkGore(wbSB, ebSB, true, 1);
        ponds.push({ c: [-S * 0.3, sEnd + S * 0.12], r: S * 0.05 });
        gantry(A, -dR - lw * 14); gantry(A, dR + lw * 14); gantry(B, sEnd + lw * 12);
        if (rng() < 0.75) corridor([0, -A.half - S * 0.22], -0.12 + rng() * 0.24, 1, true, 0, { embank: false });
      } else if (T === 'braid') {
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var pl = 2, Pw = rampW(pl), gp = lw * (9 + rng() * 4);
        var offP = A.half + gp + Pw / 2;
        var Ps = corridor([0, offP], 0, pl, false, 1, { dir: 1 });
        var Pn = corridor([0, -offP], 0, pl, false, 1, { dir: -1 });
        var Lb = S * (0.5 + rng() * 0.15), per = Lb * (1.5 + rng() * 0.3);
        var vr = visRange(A), ph = rng() * per;
        [[Ps, 1], [Pn, -1]].forEach(function (pp, k) {
          var P = pp[0], sg = pp[1];
          for (var s = vr[0] - per + ph + k * per * 0.5; s < vr[1] + per; s += per) {
            var s0 = sg > 0 ? s : -s;
            /* exit: A -> P (over); entry: P -> A (under) — braided, no weave */
            ramp({ a: { c: A, side: sg, s: s0 }, b: { c: P, side: -sg, s: s0 + sg * Lb }, lanes: 1, zA: 1, zB: 1, zPeak: 2.2, rise: 0.4, kA: 0.45, Lp: 3, Lt: 4 });
            ramp({ a: { c: P, side: -sg, s: s0 + sg * Lb * 0.12 }, b: { c: A, side: sg, s: s0 + sg * Lb * 1.02 }, lanes: 1, zA: 1, zB: 1, kA: 0.45, Lp: 3, Lt: 4 });
          }
        });
        var nX = 2 + Math.floor(rng() * 2), xs = (vr[1] - vr[0]) / nX;
        for (var xi = 0; xi < nX; xi++) {
          var xo = vr[0] + xs * (xi + 0.5) + (rng() - 0.5) * xs * 0.3;
          corridor([xo, 0], Math.PI / 2 + (rng() - 0.5) * 0.5, 2, true, 2.6, { embank: false, median: 0.3 });
        }
        gantry(A, vr[0] + (vr[1] - vr[0]) * 0.3); gantry(A, vr[0] + (vr[1] - vr[0]) * 0.72);
      } else if (T === 'spui') { /* single-point urban interchange: every ramp meets one signalised point on the arterial bridge */
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var B = corridor([0, 0], Math.PI / 2, 2 + Math.floor(rng() * 2), true, 2, { embank: false, median: 0.35 });
        var dA = S * (0.55 + rng() * 0.12), dB = A.half + lw * (2.5 + rng() * 1.5);
        var dOf = function (e, f) { return e.c === A ? dA * f : dB; };
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q) {
          var Q = quad(A, B, q[0], q[1]), Qo = quad(A, B, -q[0], -q[1]);
          ramp({ a: at(Q.I, dOf(Q.I, 1)), b: at(Q.O, dOf(Q.O, 1.05)), lanes: 2, zA: Q.I.c.z, zB: Q.O.c.z, kA: 0.45, Lp: 3, Lt: 4 });
          if (Q.I.c === A) ramp({ a: at(Q.I, dA * 0.82), b: at(Qo.O, dB * 1.6), lanes: 1, zA: 1, zB: 2, kA: 0.5, kB: 0.6, Lp: 3, Lt: 4 });
        });
        ponds.push({ c: [S * 0.32 * (rng() < 0.5 ? 1 : -1), S * 0.3 * (rng() < 0.5 ? 1 : -1)], r: S * 0.045 });
        gantry(A, -dA - lw * 12); gantry(A, dA + lw * 12);
        if (rng() < 0.7) corridor([0, (A.half + S * 0.36) * (rng() < 0.5 ? 1 : -1)], (rng() - 0.5) * 0.2, 1, true, 0, { embank: false, median: 0.25 });
      } else if (T === 'rotary') { /* three-level roundabout: motorway below, elevated ring, flyover above */
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var B = corridor([0, 0], Math.PI / 2, 2 + Math.floor(rng() * 2), true, 3, { embank: false, median: 0.35 });
        var Rr = S * (0.2 + rng() * 0.05), wr = rampW(2), Dx = Rr + S * (0.32 + rng() * 0.08), sp6 = 0.55 + rng() * 0.15;
        var rp = function (f) { return [Math.cos(f) * Rr, Math.sin(f) * Rr]; }, rt = function (f) { return [Math.sin(f), -Math.cos(f)]; };
        for (var k6 = 0; k6 < 4; k6++) {
          var f0 = Math.PI / 4 - k6 * Math.PI / 2 + 0.02, f1 = f0 - Math.PI / 2 - 0.04;
          (function (f0, f1) { ramp({ a: { p: rp(f0), h: rt(f0) }, b: { p: rp(f1), h: rt(f1) }, w: wr, lanes: 2, zA: 2, zB: 2, mid: function () { return arc([0, 0], Rr, f0, f1 - f0, 40); } }); })(f0, f1);
        }
        [[A, 1, Math.PI / 2], [A, -1, -Math.PI / 2], [B, 1, Math.PI], [B, -1, 0]].forEach(function (e) {
          var c = e[0], sd = e[1], base = e[2], fi = base + sp6, fo = base - sp6;
          ramp({ a: { c: c, side: sd, s: -sd * Dx }, b: { p: rp(fi), h: rt(fi) }, lanes: 1, zA: c.z, zB: 2, kA: 0.45, kB: 0.3 });
          ramp({ a: { p: rp(fo), h: rt(fo) }, b: { c: c, side: sd, s: sd * Dx }, lanes: 1, zA: 2, zB: c.z, kA: 0.3, kB: 0.45 });
        });
        ponds.push({ c: [Rr * 0.42, -Rr * 0.4], r: Rr * 0.28 });
        gantry(A, -Dx - lw * 12); gantry(A, Dx + lw * 12); gantry(B, -Dx - lw * 10); gantry(B, Dx + lw * 10);
      } else if (T === 'helix') { /* Nanpu-style spiral helix ramps lifting the boulevards onto an elevated expressway */
        var A = corridor([0, 0], 0, mainLanes, true, 3, { embank: false });
        var hb = 2, gapH = S * (0.44 + rng() * 0.06), turnsK = rng() < 0.5 ? 1 : 2;
        var offB = A.half + gapH + (hb * lw + lw * 0.75 + lw * 0.9);
        var B1 = corridor([0, offB], 0, hb, true, 1, { embank: false, median: 0.3 });
        var B2 = corridor([0, -offB], 0, hb, true, 1, { embank: false, median: 0.3 });
        var xc = -S * (0.2 + rng() * 0.06), lead = S * (0.2 + rng() * 0.05);
        [[B1, -1, A, 1, 1], [B2, 1, A, -1, -1]].forEach(function (h6) {
          var sg = h6[4], xcc = sg * xc;
          ramp({ a: { c: h6[0], side: h6[1], s: xcc + sg * lead }, b: { c: h6[2], side: h6[3], s: xcc + sg * lead }, lanes: 1, zA: 1, zB: 3, Lp: 3, Lt: 4,
            mid: function (pA, hA, pB, hB) {
              var w6 = rampW(1), sweep = Math.PI + 2 * Math.PI * turnsK, gapY = Math.abs(pA[1] - pB[1]) - w6 * 0.6, d6 = w6 * 1.7 * (turnsK + 0.5);
              var R1 = (gapY + d6) / 2, R2 = (gapY - d6) / 2, yc = (pA[1] + pB[1]) / 2 + sg * (R1 - R2) / 2 * 0 + sg * (d6 / 2) * 0;
              yc = pA[1] - sg * (R1 + w6 * 0.3);
              var pts = [], n6 = 160, f0 = sg > 0 ? Math.PI / 2 : -Math.PI / 2;
              for (var i = 0; i <= n6; i++) { var t = i / n6, r = R1 + (R2 - R1) * t, f = f0 + sweep * t; pts.push([xcc + Math.cos(f) * r, yc + Math.sin(f) * r]); }
              var s0 = pts[0], s1 = pts[pts.length - 1], k1 = vlen(sub(s0, pA)) * 0.4, k2 = vlen(sub(pB, s1)) * 0.4;
              return bez(pA, add(pA, scl(hA, k1)), sub(s0, scl(hA, k1)), s0, 32).concat(pts.slice(1), bez(s1, add(s1, scl(hB, k2)), sub(pB, scl(hB, k2)), pB, 32).slice(1));
            } });
        });
        gantry(A, -S * 0.6); gantry(A, S * 0.6);
      } else if (T === 'causeway') { /* sea causeway on a viaduct, splitting into diverging carriageways at the landfall */
        var A = corridor([0, 0], 0, mainLanes, true, 2, { embank: false, s1: S * (0.08 + rng() * 0.1) });
        var spX = A.s1, al = 0.18 + rng() * 0.14, Ls = S * (0.16 + rng() * 0.05), cw6 = rampW(mainLanes);
        [1, -1].forEach(function (sd) {
          var dir = sd, ang = sd * al, u6 = [Math.cos(ang), Math.sin(ang)];
          var o6 = [spX + Ls, sd * (A.half * 0.5 + Ls * Math.tan(al) * 0.9)];
          var P = corridor(o6, ang, mainLanes, false, 1, { dir: 1, s0: 0 });
          var lane0 = [spX, sd * (A.mH + A.ish + mainLanes * lw / 2 + lw * 0.1)];
          if (dir > 0) ramp({ a: { p: lane0, h: [1, 0] }, b: { p: o6, h: u6 }, w: cw6, lanes: mainLanes, zA: 2, zB: 1, kA: 0.45 });
          else { P.dir = -1; ramp({ a: { p: o6, h: scl(u6, -1) }, b: { p: lane0, h: [-1, 0] }, w: cw6, lanes: mainLanes, zA: 1, zB: 2, kA: 0.45 }); }
        });
        var shore = spX + S * (0.05 + rng() * 0.05);
        corridor([shore + lw * 6, 0], Math.PI / 2 + (rng() - 0.5) * 0.2, 2, true, 0, { embank: false, median: 0.3 });
        gantry(A, spX - lw * 14);
      } else if (T === 'parclo') { /* partial cloverleaf A4: loops in two opposite quadrants, diagonal ramps in the others */
        var A = corridor([0, 0], 0, mainLanes, true, 1);
        var B = corridor([0, 0], Math.PI / 2, 2 + Math.floor(rng() * 2), true, 2);
        var Rl = S * (0.08 + rng() * 0.02), rk = 5.6 + rng() * 0.8, wl = rampW(1);
        var lineB = B.half - ov + wl / 2, lineA = A.half - ov + wl / 2, dR = S * (0.5 + rng() * 0.1);
        var loopSet = rng() < 0.5 ? '-1,1|1,-1' : '-1,-1|1,1';
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q) {
          var sx = q[0], sy = q[1], V = [sx * lineB, sy * lineA];
          var Ae = { c: A, side: sy, sg: sx }, Be = { c: B, side: -sx, sg: sy }, Ain = (sy === -sx);
          var I = Ain ? Ae : Be, O = Ain ? Be : Ae;
          if (loopSet.split('|').indexOf(q.join(',')) < 0) {
            ramp({ a: at(I, dR), b: at(O, dR * 0.92), lanes: 1, zA: I.c.z, zB: O.c.z, kA: 0.5 });
            return;
          }
          var tg = function (R) { var cc = [V[0] + sx * R, V[1] + sy * R]; return { c: cc, TA: [cc[0], V[1]], TB: [V[0], cc[1]] }; };
          var sOf = function (e, p) { return e.c === B ? p[1] : p[0]; };
          var t1 = tg(Rl), pO = O === Ae ? t1.TA : t1.TB, pI = I === Ae ? t1.TA : t1.TB;
          var a0 = Math.atan2(pO[1] - t1.c[1], pO[0] - t1.c[0]), a1 = Math.atan2(pI[1] - t1.c[1], pI[0] - t1.c[0]);
          var d = wrapPi(a1 - a0), longW = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
          ramp({ a: { c: O.c, side: O.side, s: sOf(O, pO) }, b: { c: I.c, side: I.side, s: sOf(I, pI) }, lanes: 1, zA: O.c.z, zB: I.c.z, mid: function () { return arc(t1.c, Rl, a0, longW, 120); } });
          ponds.push({ c: t1.c, r: Rl * 0.5 });
          var t2 = tg(Rl * rk), qI = I === Ae ? t2.TA : t2.TB, qO = O === Ae ? t2.TA : t2.TB;
          var b0 = Math.atan2(qI[1] - t2.c[1], qI[0] - t2.c[0]), b1 = Math.atan2(qO[1] - t2.c[1], qO[0] - t2.c[0]);
          ramp({ a: { c: I.c, side: I.side, s: sOf(I, qI) }, b: { c: O.c, side: O.side, s: sOf(O, qO) }, lanes: 1, zA: I.c.z, zB: O.c.z, mid: function () { return arc(t2.c, Rl * rk, b0, wrapPi(b1 - b0), 120); } });
        });
        gantry(A, -dR - lw * 14); gantry(A, dR + lw * 14);
      } else if (T === 'switchback') { /* cliffside hairpins: a mountain road climbs from the valley motorway to the ridge road on viaducts */
        var Y0 = S * (0.4 + rng() * 0.05), X6 = S * (0.3 + rng() * 0.08);
        var A = corridor([0, Y0], 0, mainLanes, true, 1);
        var Cr = corridor([0, -Y0], (rng() - 0.5) * 0.08, 2, true, 4, { embank: false, median: 0.3 });
        var legs = rng() < 0.5 ? 4 : 6;
        ramp({ a: { c: A, side: -1, s: X6 * 0.55 }, b: { c: Cr, side: 1, s: X6 * 0.55 }, lanes: 2, zA: 1, zB: 4, Lp: 3, Lt: 4,
          mid: function (pA, hA, pB, hB) {
            var sp = (pA[1] - pB[1]) / (legs - 1), r = sp / 2, pts = [pA], y = pA[1];
            for (var k = 0; k < legs - 1; k++) {
              var left = k % 2 === 0, xe = left ? -X6 : X6;
              pts.push([xe, y]);
              var c6 = [xe, y - r], arcP = left ? arc(c6, r, Math.PI / 2, Math.PI, 40) : arc(c6, r, Math.PI / 2, -Math.PI, 40);
              pts = pts.concat(arcP.slice(1)); y -= sp;
            }
            var out = [], i;
            for (i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], L = vlen(sub(b, a)), m = Math.max(1, Math.ceil(L / lw)); for (var j = 0; j < m; j++) out.push([a[0] + (b[0] - a[0]) * j / m, a[1] + (b[1] - a[1]) * j / m]); }
            out.push(pts[pts.length - 1]);
            var last = out[out.length - 1];
            return out.concat(bez(last, add(last, [lw * 2, 0]), sub(pB, scl(hB, lw * 2)), pB, 16).slice(1));
          } });
        gantry(A, -S * 0.55); gantry(A, S * 0.7);
      } else { /* urban */
        var psi = (Math.PI / 2) + (rng() < 0.5 ? -1 : 1) * (0.3 + rng() * 0.35);
        var A = corridor([0, 0], 0, 2, true, 2, { embank: false, median: 0.3 });
        var B = corridor([0, 0], psi, 2, true, 3, { embank: false, median: 0.3 });
        var dR = S * (0.34 + rng() * 0.08), dL = S * (0.24 + rng() * 0.06);
        var lefts = shuffle(rng, [0, 1, 2, 3]).slice(0, 2 + Math.floor(rng() * 2));
        var pkU = [3.7, 4.2, 4.6];
        [[-1, 1], [-1, -1], [1, -1], [1, 1]].forEach(function (q, qi) {
          var Q = quad(A, B, q[0], q[1]), Qo = quad(A, B, -q[0], -q[1]);
          ramp({ a: at(Q.I, dR), b: at(Q.O, dR * (0.9 + rng() * 0.2)), lanes: 1, zA: Q.I.c.z, zB: Q.O.c.z, kA: 0.5, Lp: 3, Lt: 4 });
          var li = lefts.indexOf(qi);
          if (li >= 0) ramp({ a: at(Q.I, dL), b: at(Qo.O, dL * 0.9), lanes: 1, zA: Q.I.c.z, zB: Qo.O.c.z, zPeak: pkU[li], kA: 0.6, rise: 0.3, Lp: 3, Lt: 4 });
        });
        /* off-ramps down to the street grid */
        var street = corridor([0, S * (0.3 + rng() * 0.08) * (rng() < 0.5 ? 1 : -1)], (rng() - 0.5) * 0.2, 1, true, 0, { embank: false, median: 0.25 });
        var stSide = street.o[1] > 0 ? -1 : 1;
        ramp({ a: { c: A, side: -stSide, s: stSide > 0 ? S * 0.6 : -S * 0.6 }, b: { c: street, side: stSide, s: stSide > 0 ? S * 0.95 : -S * 0.95 }, lanes: 1, zA: 2, zB: 0, kA: 0.5, Lp: 2, Lt: 3 });
        gantry(A, -dR - lw * 12); gantry(B, dR + lw * 12);
      }

      zBase = Math.min.apply(null, corridors.filter(function (c) { return c.z >= 1; }).map(function (c) { return c.z; }).concat([zMax]));
      /* gantries: keep at least two where the viewer can see them */
      corridors.forEach(function (c) {
        if (c.z < 1 || gantries.filter(function (g) { return g.c === c; }).some(function (g) { var v = visRange(c); return g.s > v[0] + lw * 4 && g.s < v[1] - lw * 4; })) return;
        var v = visRange(c), a = Math.max(v[0], c.s0), b = Math.min(v[1], c.s1);
        if (b - a > lw * 20) gantry(c, a + (b - a) * (rng() < 0.5 ? 0.12 : 0.88));
      });
      /* ---------- palette-safe line weights ---------- */
      var LW = { bar: lw * 0.2, edge: Math.max(0.85, lw * 0.075), dash: lw * 0.07, joint: Math.max(0.65, lw * 0.05) };

      /* ---------- ground & terrain (z = 0) ---------- */
      ctx.save();
      ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
      ctx.translate(cx, cy); ctx.rotate(theta); ctx.scale(mx, 1);
      var terrain;
      if (T === 'urban') terrain = rng() < 0.6 ? 'Riverside City' : 'Canal City';
      else if (T === 'causeway') terrain = 'Coastal';
      else if (T === 'switchback') terrain = 'Contours';
      else terrain = ['Farmland', 'Contours', 'Riverside', 'Farmland', 'Wetland'][Math.floor(rng() * 5)];

      /* retention / balancing ponds in the open land between roads */
      if (T !== 'urban') {
        var want = 2 + Math.floor(rng() * 2), tries = 0, placed = false;
        var vx = Math.min(W, H) * 0.5 + Math.abs(W - H) * 0.5;
        while (want > 0 && tries++ < 60) {
          var pc = [(rng() - 0.5) * 2 * vx * 0.8, (rng() - 0.5) * 2 * vx * 0.8], prad = S * (0.035 + rng() * 0.03);
          var gl = rot([pc[0], pc[1]], 0);
          var scr = rot([pc[0] * mx, pc[1]], theta);
          if (Math.abs(scr[0]) > W * 0.42 || Math.abs(scr[1]) > H * 0.42) continue;
          var clear = corridors.every(function (c) {
            var rel = sub(gl, c.o), along = dot(rel, c.u);
            return Math.abs(dot(rel, c.n)) > c.half + prad + lw * 3 || along < c.s0 - prad || along > c.s1 + prad;
          }) && ponds.every(function (q) { return vlen(sub(q.c, gl)) > q.r + prad + lw * 4; });
          if (!clear) continue;
          ponds.push({ c: gl, r: prad }); want--; placed = true;
        }
        if (!placed) { /* fallback: a basin in a frame corner */
          var fc = rot([(rng() < 0.5 ? -0.36 : 0.36) * W, (rng() < 0.5 ? -0.36 : 0.36) * H], -theta); fc[0] *= mx;
          ponds.push({ c: fc, r: S * 0.05 });
        }
      }
      function hatchRect(x, y, w, h, sp, col, horiz) {
        ctx.strokeStyle = col; ctx.lineWidth = LW.joint; ctx.beginPath();
        if (horiz) for (var yy = y + sp / 2; yy < y + h; yy += sp) { ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); }
        else for (var xx = x + sp / 2; xx < x + w; xx += sp) { ctx.moveTo(xx, y); ctx.lineTo(xx, y + h); }
        ctx.stroke();
      }
      var river = null;
      if (terrain === 'Coastal') { /* causeway: a broad sea strait crossing under the viaduct */
        var cu = [0, 1], cn = rn(cu), camp = S * (0.02 + rng() * 0.03), cwl = S * (0.8 + rng() * 0.5), cph = rng() * 6, cro = -S * (0.32 + rng() * 0.12) + A.s1 * 0.6, cpts = [];
        for (var ct = -R0 * 1.2; ct <= R0 * 1.2; ct += lw) cpts.push(add(scl(cu, ct), scl(cn, -cro + Math.sin(ct / cwl * 6.283 + cph) * camp)));
        river = { pts: cpts, w: Math.max(S * 0.5, (A.s1 - cro) * 2 - S * 0.1) };
      }
      if (terrain === 'Riverside' || terrain === 'Riverside City' || terrain === 'Canal City') {
        var ra = T === 'urban' ? (rng() - 0.5) * 0.3 : (rng() - 0.5) * 1.2 + (rng() < 0.5 ? 0.7 : -0.7);
        var ro = T === 'urban' ? (rng() < 0.5 ? -1 : 1) * (lw * 4 + S * (0.1 + rng() * 0.08)) : (rng() - 0.5) * S * 0.5;
        var ru = [Math.cos(ra), Math.sin(ra)], rnn = rn(ru), amp = S * (0.04 + rng() * 0.08), wl0 = S * (0.9 + rng() * 0.6), rp = rng() * 6;
        var rw = S * (terrain === 'Canal City' ? 0.06 + rng() * 0.02 : T === 'urban' ? 0.13 + rng() * 0.05 : 0.07 + rng() * 0.05);
        var rpts = [];
        for (var t = -R0 * 1.1; t <= R0 * 1.1; t += lw) rpts.push(add(add(scl(ru, t), scl(rnn, ro + Math.sin(t / wl0 * 6.283 + rp) * (T === 'urban' ? amp * 0.3 : amp))), [0, 0]));
        river = { pts: rpts, w: rw };
      }
      if (terrain === 'Canal City' || terrain === 'Riverside City') {
        var ga = (rng() - 0.5) * 0.5, bs = S * (0.05 + rng() * 0.025), st = lw * 1.6;
        ctx.save(); ctx.rotate(ga);
        for (var gx = -R0; gx < R0; gx += bs) for (var gy = -R0; gy < R0; gy += bs * 0.8) {
          var bw = bs - st, bh = bs * 0.8 - st;
          ctx.fillStyle = rgba(C.accent, 0.18 + rng() * 0.14); ctx.fillRect(gx, gy, bw, bh);
          var nb = 2 + Math.floor(rng() * 4), xx = gx;
          for (var bi = 0; bi < nb; bi++) {
            var ww = (bw / nb), hh = bh * (0.35 + rng() * 0.55);
            ctx.fillStyle = rgba(rng() < 0.5 ? C.accent : C.ink, 0.14 + rng() * 0.14);
            ctx.fillRect(xx + lw * 0.15, gy + (rng() < 0.5 ? lw * 0.15 : bh - hh - lw * 0.15), ww - lw * 0.3, hh);
            xx += ww;
          }
        }
        ctx.restore();
      } else {
        /* field parcels with hedgerows and crop-row hatching */
        var x = -R0;
        while (x < R0) {
          var cw = S * (0.08 + rng() * 0.16), y = -R0;
          while (y < R0) {
            var ch = S * (0.06 + rng() * 0.18), r = rng();
            if (r < 0.32) { ctx.fillStyle = rgba(C.accent, 0.17 + rng() * 0.12); ctx.fillRect(x, y, cw, ch); }
            else if (r < 0.46) { ctx.fillStyle = rgba(C.deckMain, 0.13 + rng() * 0.09); ctx.fillRect(x, y, cw, ch); }
            else if (r < 0.66) hatchRect(x, y, cw, ch, lw * 0.6, rgba(C.ink, 0.17), cw < ch);
            ctx.strokeStyle = rgba(C.ink, 0.24); ctx.lineWidth = LW.edge; ctx.strokeRect(x, y, cw, ch);
            y += ch;
          }
          x += cw;
        }
        if (terrain === 'Contours' || terrain === 'Wetland') {
          var nc = 2 + Math.floor(rng() * 2);
          for (var ci = 0; ci < nc; ci++) {
            var cc = [(rng() - 0.5) * R0 * 1.4, (rng() - 0.5) * R0 * 1.4], ph1 = rng() * 6, ph2 = rng() * 6;
            ctx.strokeStyle = rgba(C.ink, terrain === 'Contours' ? 0.22 : 0.17); ctx.lineWidth = LW.edge;
            for (var rr = lw * 2.2; rr < S * 0.62; rr += lw * 1.7) {
              ctx.beginPath();
              for (var ai = 0; ai <= 72; ai++) {
                var an = ai / 72 * 6.283, wob = 1 + 0.16 * Math.sin(an * 2 + ph1 + rr / S * 3) + 0.08 * Math.sin(an * 3 + ph2);
                var px = cc[0] + Math.cos(an) * rr * wob, py = cc[1] + Math.sin(an) * rr * wob * 0.8;
                if (ai) ctx.lineTo(px, py); else ctx.moveTo(px, py);
              }
              ctx.stroke();
            }
          }
          if (terrain === 'Wetland') for (var wi = 0; wi < 4; wi++) ponds.push({ c: [(rng() - 0.5) * R0 * 1.5, (rng() - 0.5) * R0 * 1.5], r: S * (0.03 + rng() * 0.05) });
        }
      }
      if (river) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath(); river.pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
        ctx.strokeStyle = rgba(C.ink, 0.35); ctx.lineWidth = river.w + lw * 0.5; ctx.stroke();
        ctx.strokeStyle = C.accent; ctx.lineWidth = river.w; ctx.stroke();
        ctx.strokeStyle = rgba(C.ground, 0.22); ctx.lineWidth = LW.edge;
        for (var fl = -0.3; fl <= 0.31; fl += 0.15) {
          ctx.setLineDash([lw * 3, lw * 4]); ctx.lineDashOffset = fl * lw * 9;
          ctx.beginPath(); river.pts.forEach(function (p, i) {
            var q = river.pts[Math.min(river.pts.length - 1, i + 1)], o = river.pts[Math.max(0, i - 1)];
            var nn = rn(nrm(sub(q, o))), pp = add(p, scl(nn, fl * river.w));
            if (i) ctx.lineTo(pp[0], pp[1]); else ctx.moveTo(pp[0], pp[1]);
          }); ctx.stroke();
        }
        ctx.setLineDash([]);
      }
      /* engineered balancing ponds: rounded basins with a berm line
         outside and a permanent-water contour inside */
      function basin(x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
        ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r); ctx.lineTo(x + r, y + h);
        ctx.arcTo(x, y + h, x, y + h - r, r); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
      }
      ponds.forEach(function (pd, i) {
        var asp = 0.6 + ((i * 0.37 + pd.c[0] / S) % 1 + 1) % 1 * 0.8, w = pd.r * 2 * Math.sqrt(asp), h = pd.r * 2 / Math.sqrt(asp);
        var x = pd.c[0] - w / 2, y = pd.c[1] - h / 2, cr = Math.min(w, h) * 0.38;
        basin(x - lw * 0.7, y - lw * 0.7, w + lw * 1.4, h + lw * 1.4, cr + lw * 0.7);
        ctx.strokeStyle = rgba(C.ink, 0.28); ctx.lineWidth = LW.edge; ctx.stroke();
        basin(x, y, w, h, cr); ctx.fillStyle = C.accent; ctx.fill();
        ctx.strokeStyle = rgba(C.ink, 0.45); ctx.lineWidth = LW.edge * 1.4; ctx.stroke();
        basin(x + lw * 0.6, y + lw * 0.6, w - lw * 1.2, h - lw * 1.2, Math.max(0, cr - lw * 0.6));
        ctx.strokeStyle = rgba(C.ground, 0.35); ctx.lineWidth = LW.edge; ctx.stroke();
      });
      /* embankment slope hatching (earthwork symbol) beside low corridors */
      corridors.forEach(function (c) {
        if (!c.embank) return;
        var vr = visRange(c);
        ctx.strokeStyle = rgba(C.ink, 0.22); ctx.lineWidth = LW.edge; ctx.beginPath();
        for (var s = Math.max(c.s0, vr[0] - lw * 4); s < Math.min(c.s1, vr[1] + lw * 4); s += lw * 0.55) {
          var k = Math.round(s / (lw * 0.55)), L = (k % 2 ? 0.8 : 1.8) * lw;
          [1, -1].forEach(function (sd) {
            var p = cpt(c, s, sd * (c.half + lw * 0.15)), q = cpt(c, s, sd * (c.half + lw * 0.15 + L));
            ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
          });
        }
        ctx.stroke();
      });

      /* ---------- drawables grouped by quantised level ---------- */
      var groups = {};
      function grp(z) { var k = Math.round(z * 4) / 4; if (!groups[k]) groups[k] = { z: k, cor: [], ch: [], gores: [], gan: [] }; return groups[k]; }
      corridors.forEach(function (c) { grp(c.z).cor.push(c); });
      ramps.forEach(function (r) {
        var n = r.P.length, i0 = 0, zq = Math.round(r.Z[0] * 4) / 4;
        for (var i = 1; i <= n; i++) {
          var zi = i < n ? Math.round(r.Z[i] * 4) / 4 : null;
          if (zi !== zq) { grp(zq).ch.push({ r: r, i0: i0, i1: Math.min(n - 1, i) }); i0 = i; zq = zi; }
        }
      });
      gores.forEach(function (g) { grp(g.z).gores.push(g); });
      gantries.forEach(function (g) { grp(g.c.z).gan.push(g); });
      var keys = Object.keys(groups).map(Number).sort(function (a, b) { return a - b; });

      function corPoly(c, ext) {
        var a = Math.max(c.s0, -R0 * 1.6), b = Math.min(c.s1, R0 * 1.6);
        var p1 = cpt(c, a, -c.half - ext), p2 = cpt(c, b, -c.half - ext), p3 = cpt(c, b, c.half + ext), p4 = cpt(c, a, c.half + ext);
        ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.lineTo(p4[0], p4[1]); ctx.closePath();
      }
      function chPoly(ch, off) {
        var r = ch.r, i, p;
        for (i = ch.i0; i <= ch.i1; i++) { p = add(r.P[i], scl(r.N[i], r.W[i] / 2)); if (off) p = add(p, off); if (i === ch.i0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
        for (i = ch.i1; i >= ch.i0; i--) { p = add(r.P[i], scl(r.N[i], -r.W[i] / 2)); if (off) p = add(p, off); ctx.lineTo(p[0], p[1]); }
        ctx.closePath();
      }
      function polyRuns(pts, ok, dashOff) {
        ctx.beginPath();
        var on = false;
        for (var i = 0; i < pts.length; i++) {
          if (ok(i)) { if (on) ctx.lineTo(pts[i][0], pts[i][1]); else { ctx.moveTo(pts[i][0], pts[i][1]); on = true; } }
          else on = false;
        }
        if (dashOff !== undefined) ctx.lineDashOffset = dashOff;
        ctx.stroke();
      }
      function strokeLine(c, s0, s1, off) { var p = cpt(c, s0, off), q = cpt(c, s1, off); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      function arrow(p, h, len) {
        var nn = rn(h), w = len * 0.14;
        var tail = sub(p, scl(h, len / 2)), head = add(p, scl(h, len / 2)), neck = sub(head, scl(h, len * 0.38));
        ctx.beginPath();
        ctx.moveTo(tail[0] + nn[0] * w * 0.4, tail[1] + nn[1] * w * 0.4);
        ctx.lineTo(neck[0] + nn[0] * w * 0.4, neck[1] + nn[1] * w * 0.4);
        ctx.lineTo(neck[0] + nn[0] * w * 1.4, neck[1] + nn[1] * w * 1.4);
        ctx.lineTo(head[0], head[1]);
        ctx.lineTo(neck[0] - nn[0] * w * 1.4, neck[1] - nn[1] * w * 1.4);
        ctx.lineTo(neck[0] - nn[0] * w * 0.4, neck[1] - nn[1] * w * 0.4);
        ctx.lineTo(tail[0] - nn[0] * w * 0.4, tail[1] - nn[1] * w * 0.4);
        ctx.closePath(); ctx.fill();
      }
      var dashPat = [lw * 1.5, lw * 2.3];
      var barCol = C.ink;

      /* pier column shadows on the ground under elevated decks */
      ctx.fillStyle = rgba(C.shadow, 0.2); ctx.strokeStyle = rgba(C.shadow, 0.2);
      ramps.forEach(function (r) {
        for (var i = 0; i < r.P.length; i += 14) {
          if (r.Z[i] < 1.6) continue;
          var p = r.P[i], q = add(p, scl(sv, r.Z[i]));
          ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
        }
      });
      corridors.forEach(function (c) {
        if (c.z < 1.6) return;
        var vr = visRange(c);
        for (var s = Math.ceil(vr[0] / (lw * 7)) * lw * 7; s < vr[1]; s += lw * 7) {
          [-0.5, 0.5].forEach(function (f) {
            var p = cpt(c, s, f * c.half), q = add(p, scl(sv, c.z));
            ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
          });
        }
      });

      var useFilter = typeof ctx.filter === 'string';
      function drawShadow(g) {
        var z = g.z, off = scl(sv, z);
        /* 1. cast shadow: offset and blur grow with height */
        if (z > 0.1) {
          ctx.save();
          if (useFilter) ctx.filter = 'blur(' + Math.max(0.5, z * S * 0.0032).toFixed(2) + 'px)';
          ctx.fillStyle = rgba(C.shadow, C.paper ? 0.38 : 0.6);
          ctx.beginPath();
          g.cor.forEach(function (c) { ctx.save(); ctx.translate(off[0], off[1]); corPoly(c, 0); ctx.restore(); });
          g.ch.forEach(function (ch) { chPoly(ch, off); });
          ctx.fill('nonzero');
          ctx.restore();
        }
      }
      function drawBody(g, redraw) {
        var z = g.z;
        /* 3. deck surfaces */
        ctx.fillStyle = deckCol(z);
        ctx.beginPath(); g.cor.forEach(function (c) { corPoly(c, 0); }); ctx.fill();
        g.ch.forEach(function (ch) {
          var r = ch.r, pa = r.P[ch.i0], pb = r.P[ch.i1];
          if (vlen(sub(pb, pa)) > 1) {
            var gr = ctx.createLinearGradient(pa[0], pa[1], pb[0], pb[1]);
            gr.addColorStop(0, deckCol(r.Z[ch.i0])); gr.addColorStop(1, deckCol(r.Z[ch.i1]));
            ctx.fillStyle = gr;
          } else ctx.fillStyle = deckCol(z);
          ctx.beginPath(); chPoly(ch, null); ctx.fill();
        });
        /* 4. gores: paved, chevron-hatched, edged */
        g.gores.forEach(function (go) {
          ctx.save();
          ctx.beginPath();
          go.edge.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
          for (var i = go.base.length - 1; i >= 0; i--) ctx.lineTo(go.base[i][0], go.base[i][1]);
          ctx.closePath();
          ctx.fillStyle = deckCol(z); ctx.fill();
          ctx.clip();
          ctx.strokeStyle = C.mark; ctx.lineWidth = lw * 0.12; ctx.beginPath();
          var o = go.base[0], L = vlen(sub(go.base[go.base.length - 1], o)) + lw * 4;
          for (var t = -lw * 2; t < L; t += lw * 0.9) {
            var apex = add(add(o, scl(go.flow, t)), scl(go.n, GORE * 0.5));
            var b1 = sub(apex, scl(add(go.flow, go.n), lw * 3)), b2 = sub(apex, scl(sub(go.flow, go.n), lw * 3));
            ctx.moveTo(b1[0], b1[1]); ctx.lineTo(apex[0], apex[1]); ctx.lineTo(b2[0], b2[1]);
          }
          ctx.stroke();
          ctx.restore();
          ctx.strokeStyle = C.mark; ctx.lineWidth = LW.edge * 1.3;
          ctx.beginPath(); go.edge.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
          ctx.beginPath(); go.base.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke();
          var ne = go.edge[go.edge.length - 1];
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(ne[0], ne[1], lw * 0.3, 0, 6.283); ctx.fill();
          ctx.strokeStyle = C.ink; ctx.lineWidth = LW.joint; ctx.stroke();
        });
        /* 5. corridor furniture */
        ctx.lineCap = 'butt';
        g.cor.forEach(function (c) {
          var a = Math.max(c.s0, -R0 * 1.6), b = Math.min(c.s1, R0 * 1.6);
          ctx.strokeStyle = barCol; ctx.lineWidth = LW.bar;
          [1, -1].forEach(function (sd) {
            var gs = c.gaps[sd].slice().sort(function (p, q) { return p[0] - q[0]; }), cur = a;
            ctx.beginPath();
            gs.forEach(function (gq) { if (gq[0] > cur) strokeLine(c, cur, gq[0], sd * (c.half - LW.bar / 2)); cur = Math.max(cur, gq[1]); });
            if (cur < b) strokeLine(c, cur, b, sd * (c.half - LW.bar / 2));
            ctx.stroke();
            if (gs.length) {
              ctx.save(); ctx.strokeStyle = C.mark; ctx.lineWidth = LW.dash * 1.6; ctx.setLineDash([lw * 0.9, lw * 0.9]);
              ctx.beginPath(); gs.forEach(function (gq) { strokeLine(c, gq[0], gq[1], sd * (c.half - lw * 0.05)); }); ctx.stroke(); ctx.restore();
            }
          });
          ctx.strokeStyle = C.mark; ctx.lineWidth = LW.edge; ctx.beginPath();
          if (c.twoWay) {
            [1, -1].forEach(function (sd) {
              strokeLine(c, a, b, sd * (c.half - c.sh));
              strokeLine(c, a, b, sd * (c.mH + c.ish));
            });
          } else { strokeLine(c, a, b, c.half - lw * 0.35); strokeLine(c, a, b, -c.half + lw * 0.35); }
          ctx.stroke();
          ctx.setLineDash(dashPat); ctx.lineDashOffset = 0; ctx.lineWidth = LW.dash; ctx.beginPath();
          for (var l = 1; l < c.lanes; l++) {
            if (c.twoWay) [1, -1].forEach(function (sd) { strokeLine(c, a, b, sd * (c.mH + c.ish + l * lw)); });
            else strokeLine(c, a, b, -c.half + lw * 0.35 + l * lw);
          }
          ctx.stroke(); ctx.setLineDash([]);
          if (c.twoWay) {
            ctx.strokeStyle = barCol; ctx.lineWidth = Math.max(2.4, c.mH * 0.9); ctx.beginPath(); strokeLine(c, a, b, 0); ctx.stroke();
          }
          /* expansion joints on elevated decks */
          var vr = visRange(c);
          if (c.z >= 1.6) {
            ctx.strokeStyle = rgba(C.ink, 0.35); ctx.lineWidth = LW.joint; ctx.beginPath();
            for (var s = Math.ceil(vr[0] / (lw * 7)) * lw * 7 + lw * 3.5; s < vr[1]; s += lw * 7) {
              if (s < c.s0 || s > c.s1) continue;
              strokeLine(c, s, s, -c.half); var p = cpt(c, s, -c.half), q = cpt(c, s, c.half); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
            }
            ctx.stroke();
          }
          /* lane arrows */
          ctx.fillStyle = C.mark;
          var step = S * 0.27;
          for (var s2 = Math.ceil(vr[0] / step) * step + step * 0.37; s2 < vr[1]; s2 += step) {
            if (s2 < c.s0 + lw * 4 || s2 > c.s1 - lw * 4 || Math.abs(s2) < S * 0.12) continue;
            var sides = c.twoWay ? [1, -1] : [0];
            sides.forEach(function (sd) {
              for (var l2 = 0; l2 < c.lanes; l2++) {
                var off2 = c.twoWay ? sd * (c.mH + c.ish + (l2 + 0.5) * lw) : -c.half + lw * 0.35 + (l2 + 0.5) * lw;
                var hh = scl(c.u, c.twoWay ? sd : c.dir);
                arrow(cpt(c, s2 + (l2 % 2) * lw * 2.5 * sd, off2), hh, lw * 1.5);
              }
            });
          }
        });
        /* 6. ramp furniture */
        g.ch.forEach(function (ch) {
          var r = ch.r, i0 = ch.i0, i1 = ch.i1, n = i1 - i0 + 1;
          var R = [], Lf = [], E1 = [], E2 = [];
          for (var i = i0; i <= i1; i++) {
            R.push(add(r.P[i], scl(r.N[i], r.W[i] / 2 - LW.bar / 2)));
            Lf.push(add(r.P[i], scl(r.N[i], -r.W[i] / 2 + LW.bar / 2)));
            E1.push(add(r.P[i], scl(r.N[i], r.W[i] / 2 - lw * 0.35)));
            E2.push(add(r.P[i], scl(r.N[i], -r.W[i] / 2 + lw * 0.35)));
          }
          ctx.strokeStyle = barCol; ctx.lineWidth = LW.bar;
          polyRuns(R, function (j) { return !r.attR[i0 + j]; });
          polyRuns(Lf, function (j) { return !r.attL[i0 + j]; });
          var full = function (j) { return r.W[i0 + j] > r.wFull * 0.97; };
          ctx.strokeStyle = C.mark; ctx.lineWidth = LW.edge;
          polyRuns(E1, full); polyRuns(E2, full);
          if (r.lanes > 1) {
            ctx.setLineDash(dashPat); ctx.lineWidth = LW.dash;
            for (var l = 1; l < r.lanes; l++) {
              var D = [];
              for (var i2 = i0; i2 <= i1; i2++) D.push(add(r.P[i2], scl(r.N[i2], -r.W[i2] / 2 + lw * 0.35 + l * (r.W[i2] - lw * 0.7) / r.lanes)));
              polyRuns(D, full, r.S[i0]);
            }
            ctx.setLineDash([]);
          }
          if (z >= 1.6) {
            ctx.strokeStyle = rgba(C.ink, 0.35); ctx.lineWidth = LW.joint; ctx.beginPath();
            for (var i3 = i0; i3 <= i1; i3++) if (i3 % 14 === 7) {
              var p = add(r.P[i3], scl(r.N[i3], r.W[i3] / 2)), q = add(r.P[i3], scl(r.N[i3], -r.W[i3] / 2));
              ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]);
            }
            ctx.stroke();
          }
          var ai = Math.floor(r.P.length * 0.3);
          if (ai >= i0 && ai < i1 && r.W[ai] > r.wFull * 0.97) {
            ctx.fillStyle = C.mark;
            for (var l3 = 0; l3 < r.lanes; l3++) arrow(add(r.P[ai], scl(r.N[ai], -r.W[ai] / 2 + lw * 0.35 + (l3 + 0.5) * (r.W[ai] - lw * 0.7) / r.lanes)), r.T[ai], lw * 1.4);
          }
        });
        /* 7. overhead gantries: truss across the whole carriageway */
        if (!redraw) g.gan.forEach(function (gq) {
          var c = gq.c, s = gq.s, ext = c.half + lw * 0.5, hz = c.z + 0.7;
          var so = scl(sv, 0.7);
          ctx.strokeStyle = rgba(C.shadow, 0.35); ctx.lineWidth = lw * 0.5; ctx.beginPath();
          var p = add(cpt(c, s, -ext), so), q = add(cpt(c, s, ext), so); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
          ctx.strokeStyle = barCol; ctx.lineWidth = LW.edge * 1.2; ctx.beginPath();
          strokeLine(c, s - lw * 0.22, s - lw * 0.22, 0);
          var t1 = cpt(c, s - lw * 0.22, -ext), t2 = cpt(c, s - lw * 0.22, ext), t3 = cpt(c, s + lw * 0.22, -ext), t4 = cpt(c, s + lw * 0.22, ext);
          ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.moveTo(t3[0], t3[1]); ctx.lineTo(t4[0], t4[1]);
          for (var o = -ext, f = 0; o < ext; o += lw * 0.44, f++) {
            var u1 = cpt(c, s + (f % 2 ? 0.22 : -0.22) * lw, o), u2 = cpt(c, s + (f % 2 ? -0.22 : 0.22) * lw, Math.min(ext, o + lw * 0.44));
            ctx.moveTo(u1[0], u1[1]); ctx.lineTo(u2[0], u2[1]);
          }
          ctx.stroke();
          [-1, 1].forEach(function (sd) { var pp = cpt(c, s, sd * ext); ctx.fillStyle = barCol; ctx.fillRect(pp[0] - lw * 0.25, pp[1] - lw * 0.25, lw * 0.5, lw * 0.5); });
          var nPan = c.twoWay ? 2 : 1;
          for (var pi = 0; pi < nPan; pi++) {
            var sd2 = c.twoWay ? (pi ? 1 : -1) : 0;
            var mid = c.twoWay ? sd2 * (c.mH + c.ish + c.lanes * lw * 0.5) : 0;
            var pw = Math.min(c.lanes, 2) * lw * 0.9, upstream = c.twoWay ? -sd2 : -c.dir;
            var a1 = cpt(c, s + upstream * lw * 0.25, mid - pw / 2), a2 = cpt(c, s + upstream * lw * 0.25, mid + pw / 2);
            var a3 = cpt(c, s + upstream * lw * 0.75, mid + pw / 2), a4 = cpt(c, s + upstream * lw * 0.75, mid - pw / 2);
            ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(a3[0], a3[1]); ctx.lineTo(a4[0], a4[1]); ctx.closePath();
            ctx.fillStyle = C.accent; ctx.fill(); ctx.strokeStyle = C.mark; ctx.lineWidth = LW.edge; ctx.stroke();
          }
          void hz;
        });
      }
      keys.forEach(function (k) {
        var g = groups[k];
        drawShadow(g);
        /* shadows only land on decks at least 0.75 level lower: redraw the
           near-level groups (and so the same ramp's adjacent segments)
           over this group's shadow before drawing the group itself */
        [k - 0.5, k - 0.25].forEach(function (j) { if (groups[j]) drawBody(groups[j], true); });
        drawBody(g);
      });
      ctx.restore();

      var lv = {};
      corridors.forEach(function (c) { lv[Math.floor(c.z + 0.001)] = 1; });
      ramps.forEach(function (r) { r.Z.forEach(function (z) { lv[Math.floor(z + 0.001)] = 1; }); });
      delete lv[0];
      /* test harness only (like forcePattern); the shell never sets it */
      if (options.debug) { options.debug.ramps = ramps; options.debug.corridors = corridors; options.debug.roles = C; }
      return {
        pattern: type.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Typology', value: type.name },
          { name: 'Palette', value: paletteName },
          { name: 'Levels', value: Object.keys(lv).length },
          { name: 'Terrain', value: terrain }
        ]
      };
    }
  };
})();
