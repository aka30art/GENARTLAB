// RETINAL — domain-warped optical field engine for GENARTLAB (designed
// 11 Dec 2026 from the user's "Optical Illusions" reference sheet and a
// research pass on op art: spherical lattice displacement, stripe
// frequency modulation, phase shifts, moiré interference, curvature and
// depth-from-line-density. See inventory-parts/retinal.md.)
//
// Concept: every artwork is ONE continuous scalar field system rendered
// per pixel. A base lattice (checker, concentric rings, Cassini ovals,
// parallel stripes, nested squares, houndstooth, log-polar rays) is
// sampled through a seeded chain of composable domain warps (spherical
// bulge / pinch lenses, vortex twist, sinusoidal wave bands, hourglass
// pinch, cylinder flutes, tiling with alternating per-tile twist). The
// "image" is only where the warped field crosses its own edges, so
// every edge is exact: coverage is computed analytically from each
// channel's phase and its local gradient (one-pixel box filter), which
// gives crisp, anti-aliased hard edges at any size with no supersampling.
// A frequency guard fades only stripes finer than ~2 px (never at the
// composition's base scale), and a pre-render composition check rejects
// parameter sets with too much sub-pixel detail or unbalanced ink.
//
// Fields (11, weighted; forcePattern ids in brackets):
//   Lens Lattice   [lens]       checker through a lattice of bulge/pinch lenses
//   Twin Vortex    [twin]       Cassini ovals twisted round two mirrored eyes
//   Square Tunnel  [tunnel]     nested squares, tiled, alternating spiral twist
//   Swirl Check    [swirl]      houndstooth / checker under a large vortex
//   Arc Columns    [columns]    columns of stacked arcs crossed by checker bands
//   Chevron Weave  [chevron]    herringbone blocks, each block pillowed
//   Hourglass Bands[hourglass]  checker pinched into hourglass bands
//   Tube Field     [tubes]      fluted cylinders with elliptical openings
//   Ray Bloom      [rays]       conformal log-polar checker / spiral arms
//   Current        [current]    frequency-modulated parallel lines
//   Interference   [moire]      two ring fields XOR'd into moiré beats
// Optional global warps on top (seeded): a macro lens and/or wave bands.
//
// Palette roles (no hardcoded colours; Chroma trait):
//   Ink      — lightest = ground, darkest = ink and eye cores; the three
//              middle colours appear only inside small "pupil" discs at
//              the composition's focal points (ink stripes re-coloured,
//              cycling), so the field reads black-and-white.
//   Duotone  — most saturated middle = ink, on whichever extreme it
//              contrasts with more; the other extreme = cores and leads
//              the pupil cycle with the remaining middles.
//   Cadence  — lightest = ground; ink cycles stripe by stripe through
//              darkest + middles (optionally interleaved with darkest).
//   Ramp     — darkest = ground; ink steps through middles + lightest in
//              luminance order, ping-ponging in groups of stripes.
//
// Aspect handling: field coordinates are short-edge units centred on the
// frame, so every ratio shows the same field extended (never stretched);
// tiled fields fit whole tiles per axis. Composition is resolution-
// independent (short-edge units + a fixed 512-px check grid), so the
// preview, display and 4K export of a seed are the same picture.
//
// Traits (exactly 4, real): Field, Palette, Warp (the warp chain actually
// applied), Chroma. Seeded rng only; ImageData strips (≤4 MB) only.
(function () {
  'use strict';

  var TAU = Math.PI * 2;
  var FIELDS = [
    /* original 11 (weights rebalanced 11 Dec 2026 for the expansion) */
    { id: 'lens',      name: 'Lens Lattice',    w: 7 },
    { id: 'twin',      name: 'Twin Vortex',     w: 6 },
    { id: 'tunnel',    name: 'Square Tunnel',   w: 6 },
    { id: 'swirl',     name: 'Swirl Check',     w: 5 },
    { id: 'columns',   name: 'Arc Columns',     w: 5 },
    { id: 'chevron',   name: 'Chevron Weave',   w: 5 },
    { id: 'hourglass', name: 'Hourglass Bands', w: 5 },
    { id: 'tubes',     name: 'Tube Field',      w: 4 },
    { id: 'rays',      name: 'Ray Bloom',       w: 5 },
    { id: 'current',   name: 'Current',         w: 6 },
    { id: 'moire',     name: 'Interference',    w: 5 },
    /* expansion (11 Dec 2026) */
    { id: 'dome',      name: 'Vega Dome',       w: 6 },
    { id: 'saddle',    name: 'Saddle Sheet',    w: 5 },
    { id: 'torus',     name: 'Torus Portal',    w: 6 },
    { id: 'drift',     name: 'Orthogonal Drift', w: 5 },
    { id: 'dipole',    name: 'Bipolar Field',   w: 5 },
    { id: 'pleats',    name: 'Folded Louvers',  w: 5 },
    { id: 'cubes',     name: 'Tumbling Blocks', w: 5 },
    { id: 'curtain',   name: 'Wave Curtain',    w: 4 }
  ];
  var CHROMAS = [
    { id: 'ink',     name: 'Ink',     w: 44 },
    { id: 'duotone', name: 'Duotone', w: 20 },
    { id: 'cadence', name: 'Cadence', w: 21 },
    { id: 'ramp',    name: 'Ramp',    w: 15 }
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
  function satOf(hex) {
    var c = rgbOf(hex);
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function contrast(a, b) {
    var la = lumOf(a), lb = lumOf(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  function weighted(rng, items) {
    var tot = 0, i;
    for (i = 0; i < items.length; i++) tot += items[i].w;
    var n = rng() * tot;
    for (i = 0; i < items.length; i++) { n -= items[i].w; if (n <= 0) return items[i]; }
    return items[items.length - 1];
  }
  function shuffle(rng, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function mod(a, n) { return ((a % n) + n) % n; }

  /* Roles per chroma mode. Returns rgb arrays + which hex are used. */
  function buildRoles(palette, chroma, rng) {
    var seen = {}, uniq = [];
    palette.forEach(function (c) {
      var k = String(c).toUpperCase();
      if (!seen[k]) { seen[k] = 1; uniq.push(c); }
    });
    var sorted = uniq.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var dark = sorted[0], light = sorted[sorted.length - 1];
    var mids = sorted.slice(1, sorted.length - 1);
    var R = { ground: light, ink: [dark], core: dark, pupil: null };
    if (chroma === 'ink') {
      R.pupil = mids.length ? shuffle(rng, mids.slice()) : null;
    } else if (chroma === 'duotone') {
      if (mids.length) {
        var ai = 0;
        for (var i = 1; i < mids.length; i++) if (satOf(mids[i]) > satOf(mids[ai])) ai = i;
        /* the accent sits on whichever extreme it contrasts with more;
           the other extreme becomes the cores and leads the pupils */
        R.ink = [mids[ai]];
        var onDark = contrast(mids[ai], dark) > contrast(mids[ai], light);
        R.ground = onDark ? dark : light;
        R.core = onDark ? light : dark;
        var rest = [R.core];
        for (var j = 0; j < mids.length; j++) if (j !== ai) rest.push(mids[j]);
        R.pupil = rest;
      }
    } else if (chroma === 'cadence') {
      var seq = shuffle(rng, mids.slice());
      var weak = seq.some(function (m2) { return contrast(m2, light) < 2; });
      if (!seq.length) R.ink = [dark];
      else if (rng() < 0.5 || weak) {
        R.ink = [];
        seq.forEach(function (c) { R.ink.push(dark, c); });
      } else R.ink = [dark].concat(seq);
    } else { /* ramp: dark ground, luminance-ordered ramp of the rest */
      R.ground = dark;
      R.ink = mids.concat([light]);
      R.core = light;
      R.rampGroup = 1 + Math.floor(rng() * 3);
    }
    function rgbList(a) { return a ? a.map(rgbOf) : null; }
    return {
      ground: rgbOf(R.ground), core: rgbOf(R.core),
      ink: rgbList(R.ink), pupil: rgbList(R.pupil),
      rampGroup: R.rampGroup || 1, ramp: chroma === 'ramp',
      used: uniq.slice()
    };
  }

  /* ---------- warp operators (st = {u, v}) ----------
     Lens radial profile (sampling scale s at q = (r/R)^2):
       bulge k>0: f(ρ) = aρ + (1-a)ρ³  → centre magnified 1/a, rim
                  compressed 3-2a (≤2.3): the spherical-displacement cue
       pinch k<0: f(ρ) = ρ(1 + b(1-ρ²)²) → centre compressed 1+b
     Both map the rim to itself, so the field stays continuous. */
  function lensScale(q, k) {
    if (k >= 0) { var a = 1 - 0.75 * k; return a + (1 - a) * q; }
    var w = 1 - q; return 1 - 2 * k * w * w;
  }
  /* sphere profile for lattice balls: f(ρ) = aρ + (1-a)ρ⁵ — the rim
     crowds up to 5-4a, which draws each ball's silhouette from line
     density alone (no outline) */
  function ballScale(q, k) {
    if (k >= 0) { var a = 1 - 0.8 * k; return a + (1 - a) * q * q; }
    var w = 1 - q; return 1 - 2 * k * w * w;
  }
  function lensOp(cx, cy, R, k) {
    var R2 = R * R;
    return function (st) {
      var dx = st.u - cx, dy = st.v - cy, q = (dx * dx + dy * dy) / R2;
      if (q < 1) { var s = lensScale(q, k); st.u = cx + dx * s; st.v = cy + dy * s; }
    };
  }
  function twistOp(cx, cy, R, T) {
    var R2 = R * R;
    return function (st) {
      var dx = st.u - cx, dy = st.v - cy, q = (dx * dx + dy * dy) / R2;
      if (q < 1) {
        var w = 1 - q, a = T * w * w, c = Math.cos(a), s = Math.sin(a);
        st.u = cx + dx * c - dy * s; st.v = cy + dx * s + dy * c;
      }
    };
  }
  /* lattice of lenses, radius ≤ half cell so the map stays continuous */
  function lensGridOp(L, k, alt, brick, rf) {
    var R = L * 0.5 * rf, R2 = R * R;
    return function (st) {
      var j = Math.floor(st.v / L + 0.5);
      var xo = (brick && (j & 1)) ? L * 0.5 : 0;
      var i = Math.floor((st.u - xo) / L + 0.5);
      var cx = i * L + xo, cy = j * L;
      var dx = st.u - cx, dy = st.v - cy, q = (dx * dx + dy * dy) / R2;
      if (q < 1) {
        var kk = (alt && ((i + j) & 1)) ? -k * 0.8 : k;
        var s = ballScale(q, kk);
        st.u = cx + dx * s; st.v = cy + dy * s;
      }
    };
  }
  function waveOp(axis, amp, lam, ph) {
    return function (st) {
      if (axis === 0) st.v += amp * Math.cos(TAU * st.u / lam + ph);
      else st.u += amp * Math.cos(TAU * st.v / lam + ph);
    };
  }
  function hourglassOp(h, a, b, ph) {
    return function (st) {
      var c = TAU * st.v / h + ph;
      st.u *= 1 + a * Math.cos(c);
      st.v += (h / TAU) * b * Math.sin(c);
    };
  }

  /* ---------- coverage ---------- */
  function covP(p, g, duty) {
    var f = p - Math.floor(p), d;
    if (f < duty) d = Math.min(f, duty - f); else d = -Math.min(f - duty, 1 - f);
    var c = 0.5 + d / g;
    c = c < 0 ? 0 : (c > 1 ? 1 : c);
    if (g > 0.5) { var m = g >= 1 ? 1 : (g - 0.5) * 2; c += (duty - c) * m; }
    return c;
  }
  function covL(p, g) {
    var c = 0.5 - p / g;
    return c < 0 ? 0 : (c > 1 ? 1 : c);
  }
  function xr(a, b) { return a + b - 2 * a * b; }
  function stripeKey(p, duty) { return Math.floor(p - (1 + duty) * 0.5) + 1; }
  /* checker cell key along channel A (one key per half-period column).
     On an anti-aliased ground pixel whose nearest edge is an A-edge, the
     ink belongs to the neighbouring column, so the key steps across —
     otherwise edge pixels would blend toward the wrong ink colour. */
  function ckKey(pa, ca, cb, t) {
    var q = 2 * pa, k = Math.floor(q);
    if (t < 0.5 && Math.abs(ca - 0.5) < Math.abs(cb - 0.5)) k += (q - k < 0.5) ? -1 : 1;
    return k;
  }

  /* ---------- fields ----------
     Each builder returns {ops, ch:[{t:'p'|'l', d:duty, w:wrap}], phase(u,v,X,Y,o,i),
     combine(cv, ph, i, res), foci:[[x,y]], cores:[[x,y,r]], warp:'label'}.
     ax/ay = half frame extents in short-edge units; c = calm (≤1). */
  var BUILD = {};

  BUILD.lens = function (rng, ax, ay, c) {
    /* 3–5 balls across the short edge, 4–6 checks across each ball */
    var L = 1 / rng.pick([3, 3, 4, 4, 5]), m = rng.pick([4, 4, 5, 5, 6]);
    var diag = rng() < 0.3, ang = diag ? Math.PI / 4 : 0;
    var ca = Math.cos(ang), sa = Math.sin(ang);
    var cell = L / m / (diag ? Math.SQRT2 : 1);
    var alt = rng() < 0.3, brick = rng() < 0.3;
    var k = rng.range(0.5, 0.8) * c;
    var off = (m & 1) ? 0.5 : 0;
    var rf = rng.range(0.92, 1.0), BR = L * 0.5 * rf;
    /* chromatic pupils = whole balls (1–2 lattice sites near centre) */
    var balls = [[0, 0]];
    if (rng() < 0.3) balls.push([L * (rng() < 0.5 ? 1 : -1) * 2, brick ? L : 0]);
    return {
      ops: [lensGridOp(L, k, alt, brick, rf)],
      pupilSD: function (gu, gv) {
        var m2 = 1e9;
        for (var b = 0; b < balls.length; b++) {
          var dx = gu - balls[b][0], dy = gv - balls[b][1];
          m2 = Math.min(m2, Math.sqrt(dx * dx + dy * dy) - BR);
        }
        return m2;
      },
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        o[i] = (u * ca + v * sa) / cell + off; o[i + 1] = (-u * sa + v * ca) / cell + off;
      },
      combine: function (cv, ph, i, r) { r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t); },
      foci: balls, cores: [],
      warp: (alt ? 'Bulge–Pinch Lattice' : 'Bulge Lattice') + (brick ? ' (offset)' : '')
    };
  };

  BUILD.twin = function (rng, ax, ay, c) {
    var horiz = ax >= ay;
    var a = rng.range(0.17, 0.27);
    var f1 = horiz ? [-a, 0] : [0, -a], f2 = horiz ? [a, 0] : [0, a];
    var per = 1 / rng.range(26, 38);
    var T = rng.range(3.0, 5.5) * c * (rng() < 0.5 ? 1 : -1);
    var R = a * rng.range(0.85, 1.1);
    var mirror = rng() < 0.5;
    var ops = [twistOp(f1[0], f1[1], R, T), twistOp(f2[0], f2[1], R, mirror ? -T : T)];
    var wave = rng() < 0.75, wl = mirror ? 'Mirror Twist' : 'Turning Twist';
    if (wave) {
      var lam = rng.range(0.22, 0.4);
      ops.push(waveOp(horiz ? 0 : 1, lam * rng.range(0.04, 0.09) * c, lam, 0));
      wl += ' + Wave';
    }
    var er = rng.range(0.045, 0.075);
    /* iris: the first 3–5 rings outside the eye cores take the pupil colours */
    var kc = Math.ceil(Math.sqrt(er * (2 * a + er)) / per) + 1, pn = rng.int(3, 5);
    return {
      ops: ops,
      ch: [{ t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var d1 = Math.sqrt((u - f1[0]) * (u - f1[0]) + (v - f1[1]) * (v - f1[1]));
        var d2 = Math.sqrt((u - f2[0]) * (u - f2[0]) + (v - f2[1]) * (v - f2[1]));
        o[i] = Math.sqrt(d1 * d2) / per;
      },
      combine: function (cv, ph, i, r) {
        r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.pk = r.key >= kc && r.key < kc + pn;
      },
      pupilKey: true,
      foci: [f1, f2], cores: [[f1[0], f1[1], er], [f2[0], f2[1], er]], warp: wl
    };
  };

  BUILD.tunnel = function (rng, ax, ay, c) {
    var n = rng.pick([1, 2, 2, 2, 3]);
    var Ty = 2 * ay / (ay <= ax ? n : Math.max(1, Math.round(n * ay / ax)));
    var nx = Math.max(1, Math.round(2 * ax / Ty));
    var Tx = 2 * ax / nx, ny = Math.round(2 * ay / Ty);
    Ty = 2 * ay / ny;
    var rings = rng.int(10, 16) * (n === 1 ? 1.6 : 1);
    var gam = rng.range(0.65, 0.85);
    var Tw = rng.range(0.55, 1.15) * c * (rng() < 0.5 ? 1 : -1);
    var alt = rng() < 0.8;
    var core = rng.range(0.06, 0.1);
    var foci = [], cores = [];
    for (var iy = 0; iy < ny; iy++) for (var ix = 0; ix < nx; ix++) {
      foci.push([-ax + (ix + 0.5) * Tx, -ay + (iy + 0.5) * Ty]);
    }
    shuffle(rng, foci); foci = foci.slice(0, nx * ny > 3 ? 2 : 1);
    var pt = foci.map(function (f) { return [f[0], f[1]]; });
    var phs = nx * ny <= 2 ? 0.2 : 0.5; /* whole tile, or the tunnel's mouth when tiles are few */
    return {
      ops: [],
      pupilSD: function (gu, gv) {
        var m2 = 1e9;
        for (var b = 0; b < pt.length; b++) {
          m2 = Math.min(m2, Math.max(Math.abs(gu - pt[b][0]) - Tx * phs, Math.abs(gv - pt[b][1]) - Ty * phs));
        }
        return m2;
      },
      ch: [{ t: 'p', d: 0.5 }, { t: 'l' }],
      phase: function (u, v, X, Y, o, i) {
        var fx = (u + ax) / Tx, fy = (v + ay) / Ty;
        var ix = Math.floor(fx), iy = Math.floor(fy);
        var lu = (fx - ix - 0.5) * 2, lv = (fy - iy - 0.5) * 2;
        var rho = Math.max(Math.abs(lu), Math.abs(lv));
        if (rho > 1) rho = 1;
        var s = (alt && ((ix + iy) & 1)) ? -1 : 1;
        var w = 1 - rho, th = s * Tw * w * w;
        var cs = Math.cos(th), sn = Math.sin(th);
        var ru = lu * cs - lv * sn, rv = lu * sn + lv * cs;
        var r2 = Math.max(Math.abs(ru), Math.abs(rv));
        o[i] = rings * Math.pow(r2 + 1e-6, gam);
        o[i + 1] = (r2 - core) * Math.min(Tx, Ty) * 0.5;
      },
      combine: function (cv, ph, i, r) { r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.core = cv[1]; },
      foci: foci, cores: cores, maxGroup: 1,
      warp: alt ? 'Alternating Tile Twist' : 'Tile Twist'
    };
  };

  BUILD.swirl = function (rng, ax, ay, c) {
    var hound = rng() < 0.6;
    var cell = 1 / rng.int(hound ? 7 : 8, hound ? 11 : 13);
    var cx = rng.range(-0.12, 0.12), cy = rng.range(-0.12, 0.12);
    var R = rng.range(0.55, 0.85), T = rng.range(2.4, 4.6) * c * (rng() < 0.5 ? 1 : -1);
    var ops = [twistOp(cx, cy, R, T)], wl = 'Vortex', foci = [[cx, cy]];
    if (rng() < 0.35) {
      var sx = (rng() < 0.5 ? -1 : 1) * rng.range(0.32, 0.5), sy = rng.range(-0.3, 0.3);
      ops.push(twistOp(cx + sx, cy + sy, R * 0.5, -T * 0.9));
      foci.push([cx + sx, cy + sy]); wl = 'Counter Vortex';
    }
    if (rng() < 0.4) { ops.unshift(lensOp(cx, cy, R * 0.6, 0.5 * c)); wl += ' + Bulge'; }
    var ang = rng.range(0, Math.PI / 2), ca = Math.cos(ang), sa = Math.sin(ang);
    /* chromatic ribbon: 1–2 rows of checks through the vortex centre */
    var rbn = hound ? 1 : rng.int(1, 2);
    var rb0 = Math.floor((-cx * sa + cy * ca) / cell) - (rbn > 1 ? 1 : 0);
    return {
      ops: ops,
      ch: hound ? [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }]
                : [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var a = (u * ca + v * sa) / cell, b = (-u * sa + v * ca) / cell;
        o[i] = a; o[i + 1] = b;
        if (hound) o[i + 2] = (a - b) * 2;
      },
      combine: hound ? function (cv, ph, i, r) {
        /* houndstooth: solid where both checks agree, diagonal teeth where they differ */
        var A = cv[0], B = cv[1], x = xr(A, B);
        r.t = A * B + x * cv[2]; r.t = r.t > 1 ? 1 : r.t; r.key = ckKey(ph[i], cv[0], cv[1], r.t);
        var row = Math.floor(ph[i + 1]); r.pk = row >= rb0 && row < rb0 + rbn;
      } : function (cv, ph, i, r) {
        r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t);
        var row = Math.floor(ph[i + 1]); r.pk = row >= rb0 && row < rb0 + rbn;
      },
      pupilKey: true,
      foci: foci, cores: [], warp: wl, base: hound ? 'Houndstooth' : 'Checker'
    };
  };

  BUILD.columns = function (rng, ax, ay, c) {
    var cw = 1 / rng.int(5, 9);
    var per = cw / rng.range(2.6, 4.2);
    var A = cw * rng.range(0.4, 0.9) * c;
    var bh = rng.range(0.16, 0.3);
    var mode = rng() < 0.6 ? 'checker' : 'shift';
    var ops = [], wl = 'Column Arcs';
    if (rng() < 0.45) {
      var lam = rng.range(0.5, 0.9);
      ops.push(waveOp(1, lam * 0.05 * c, lam, rng.range(0, TAU)));
      wl += ' + Wave';
    }
    var foci = [[rng.range(-ax * 0.5, ax * 0.5), rng.range(-ay * 0.5, ay * 0.5)]];
    var pcol = Math.floor(foci[0][0] / cw);
    return {
      ops: ops,
      pupilSD: function (gu) { return Math.abs(gu - (pcol + 0.5) * cw) - cw * 0.5; },
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var q = u / cw, col = Math.floor(q), f = q - col, e = 2 * f - 1;
        var dir = (col & 1) ? 1 : -1, arc = A * (1 - e * e) * dir;
        o[i] = (v + arc) / per;
        o[i + 1] = v / bh + 0.25;
        o[i + 2] = q;
        o[i + 3] = v / (cw * 0.5);
        o[i + 4] = (v - arc) / per + 0.5;
      },
      combine: function (cv, ph, i, r) {
        var m = cv[1], b = mode === 'checker' ? xr(cv[2], cv[3]) : cv[4];
        r.t = m * cv[0] + (1 - m) * b;
        r.key = m > 0.5 ? stripeKey(ph[i], 0.5)
          : (mode === 'checker' ? ckKey(ph[i + 2], cv[2], cv[3], b) : stripeKey(ph[i + 4], 0.5));
      },
      foci: foci, cores: [], warp: wl + (mode === 'checker' ? ' + Check Bands' : ' + Phase Bands')
    };
  };

  BUILD.chevron = function (rng, ax, ay, c) {
    var B = 1 / rng.int(3, 6), k = rng.int(3, 6), per = B / k;
    var ops = [lensGridOp(B, rng.range(0.35, 0.6) * c, false, false, 1.0)];
    var wl = 'Block Pillows';
    if (rng() < 0.35) { ops.unshift(lensOp(0, 0, rng.range(0.45, 0.6), rng.range(0.4, 0.7) * c * (rng() < 0.6 ? 1 : -1))); wl += ' + Macro Lens'; }
    var off = 0.5;
    var pbx = B * rng.int(-1, 1), pby = B * rng.int(-1, 1), pbh = B * 0.5;
    return {
      ops: ops,
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        o[i] = u / (2 * B) + off * 0.5; o[i + 1] = v / (2 * B) + off * 0.5;
        o[i + 2] = (u + v) / per; o[i + 3] = (u - v) / per;
      },
      combine: function (cv, ph, i, r) {
        var m = xr(cv[0], cv[1]);
        r.t = m * cv[2] + (1 - m) * cv[3];
        r.key = m > 0.5 ? stripeKey(ph[i + 2], 0.5) : stripeKey(ph[i + 3], 0.5);
      },
      pupilSD: function (gu, gv) { return Math.max(Math.abs(gu - pbx), Math.abs(gv - pby)) - pbh; },
      foci: [[0, 0]], cores: [], warp: wl
    };
  };

  BUILD.hourglass = function (rng, ax, ay, c) {
    var cell = 1 / rng.int(9, 14);
    var h = rng.range(0.3, 0.55);
    var a = rng.range(0.25, 0.45) * c, b = rng.range(0.3, 0.6) * c;
    var ops = [hourglassOp(h, a, b, rng() < 0.5 ? 0 : Math.PI)];
    var prow = rng.int(-3, 2);
    var wl = 'Hourglass Pinch';
    if (rng() < 0.3) { ops.push(waveOp(0, cell * 0.35 * c, rng.range(0.4, 0.7), 0)); wl += ' + Wave'; }
    return {
      ops: ops,
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) { o[i] = u / cell + 0.5; o[i + 1] = v / cell; },
      combine: function (cv, ph, i, r) {
        r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t);
        var row = Math.floor(ph[i + 1]); r.pk = row >= prow && row < prow + 2;
      },
      pupilKey: true,
      foci: [[0, 0]], cores: [], warp: wl
    };
  };

  BUILD.tubes = function (rng, ax, ay, c) {
    var cs = 1 / rng.range(2.6, 4.2);
    var w = cs * rng.range(0.3, 0.38);
    var e = w * rng.range(0.32, 0.45);
    var Lb = rng.range(0.18, 0.34);
    var rowH = Lb + 2 * e + rng.range(0.05, 0.1);
    var gper = 1 / rng.range(40, 60), gang = rng.pick([0, Math.PI / 4, -Math.PI / 4, Math.PI / 2]);
    var gca = Math.cos(gang), gsa = Math.sin(gang);
    var flutes = rng.int(9, 15);
    var ringsMode = rng() < 0.35, rper = Lb / rng.int(6, 10);
    var lw = 0.0035, pmod = rng.int(4, 6), pres = rng.int(0, pmod - 1);
    var y0 = rng.range(0, rowH);
    var foci = [];
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'l' }, { t: 'l' }, { t: 'l' }, { t: 'l' }],
      pupilCh: 5,
      phase: function (u, v, X, Y, o, i) {
        o[i] = (u * gca + v * gsa) / gper;
        var j = Math.floor((v - y0) / rowH);
        var xo = (j & 1) ? cs * 0.5 : 0;
        var ii = Math.floor((u - xo) / cs + 0.5);
        var cx = ii * cs + xo, top = y0 + j * rowH + e, bot = top + Lb;
        var dx = u - cx, q = dx / w, aq = Math.abs(q);
        var qc = aq > 0.985 ? 0.985 * (q < 0 ? -1 : 1) : q;
        /* body: flutes compress toward the silhouette (depth by density) */
        if (ringsMode) o[i + 1] = (v - e * Math.sqrt(1 - qc * qc)) / rper;
        else o[i + 1] = Math.asin(qc) / Math.PI * flutes;
        /* body sdf: rectangle ∪ top ellipse ∪ bottom ellipse */
        var sdR = Math.max(Math.abs(dx) - w, Math.max(top - v, v - bot));
        var et = Math.sqrt(q * q + ((v - top) / e) * ((v - top) / e)) - 1;
        var eb = Math.sqrt(q * q + ((v - bot) / e) * ((v - bot) / e)) - 1;
        var sd = Math.min(sdR, Math.min(et, eb) * e);
        o[i + 2] = sd;
        o[i + 3] = Math.abs(sd) - lw;
        var hq = q / 0.84, hv = (v - top) / (e * 0.84);
        o[i + 4] = (Math.sqrt(hq * hq + hv * hv) - 1) * e * 0.84;
        o[i + 5] = (mod(ii + 3 * j, pmod) === pres) ? sd : 1;
      },
      combine: function (cv, ph, i, r) {
        var body = cv[2];
        r.t = body * cv[1] + (1 - body) * cv[0];
        if (cv[3] > r.t) r.t = cv[3];
        r.key = body > 0.5 ? stripeKey(ph[i + 1], 0.5) : stripeKey(ph[i], 0.5);
        r.core = cv[4];
      },
      foci: foci, cores: [], warp: ringsMode ? 'Cylinder Bands' : 'Cylinder Flutes'
    };
  };

  BUILD.rays = function (rng, ax, ay, c) {
    var cx = rng() < 0.6 ? 0 : rng.range(-ax * 0.35, ax * 0.35);
    var cy = rng() < 0.6 ? 0 : rng.range(-ay * 0.35, ay * 0.35);
    var N = rng.pick([20, 24, 28, 32, 40]);
    var kr = rng.range(0.8, 1.25);
    var spiral = rng() < 0.45 ? rng.range(0.6, 1.6) * (rng() < 0.5 ? 1 : -1) : 0;
    var ops = [], wl = spiral ? 'Log Spiral' : 'Log-Polar';
    if (rng() < 0.6) { ops.push(lensOp(cx, cy, rng.range(0.4, 0.6), rng.range(0.4, 0.75) * c)); wl += ' + Bloom Lens'; }
    var plain = rng() < 0.3;
    if (plain) wl = wl.replace(/^(Log Spiral|Log-Polar)/, '$1 Rays');
    var coreR = rng.range(0.035, 0.06);
    /* three consecutive rings a little way out from the core take the pupil colours */
    var rk0 = Math.floor(2 * Math.log(rng.range(0.14, 0.26)) * N / TAU * kr);
    return {
      ops: ops,
      ch: plain ? [{ t: 'p', d: 0.5, w: 1 }] : [{ t: 'p', d: 0.5, w: 1 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var dx = u - cx, dy = v - cy, r = Math.sqrt(dx * dx + dy * dy) + 1e-9;
        var lr = Math.log(r) * N / TAU;
        o[i] = Math.atan2(dy, dx) / TAU * N + spiral * lr;
        if (!plain) o[i + 1] = lr * kr;
      },
      combine: plain ? function (cv, ph, i, r) { r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); }
        : function (cv, ph, i, r) {
          r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i + 1], cv[1], cv[0], r.t);
          r.pk = r.key >= rk0 && r.key < rk0 + 3;
        },
      pupilKey: !plain,
      pupilSD: function (gu, gv) {
        var dx = gu - cx, dy = gv - cy; return Math.sqrt(dx * dx + dy * dy) - coreR * 2.6;
      },
      foci: [[cx, cy]], cores: [[cx, cy, coreR]],
      warp: wl
    };
  };

  BUILD.current = function (rng, ax, ay, c) {
    var vert = rng() < 0.35;
    var per = 1 / rng.range(46, 70);
    var lam = rng.range(0.25, 0.5);
    var A0 = lam * rng.range(0.12, 0.3) * c;
    var Lam = rng.range(0.6, 1.2), pc = rng.range(-6, 6);
    var b = rng() < 0.6 ? rng.range(0.18, 0.34) * c : 0; /* 2b < 0.7: lines never fold over */
    var wl = b ? 'Frequency Modulation + Wave' : 'Amplitude Wave';
    /* pupil lines sit where the modulation spreads lines widest (s = Λ/4) */
    var pkn = rng.int(3, 6), pk0 = Math.round(Lam / 4 / per) - 1 - Math.floor(pkn / 2);
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var a = vert ? v : u, s = vert ? u : v;
        var env = 0.55 + 0.45 * Math.sin(TAU * s / Lam);
        var s2 = s + (Lam / TAU) * b * Math.sin(TAU * s / Lam * 2);
        o[i] = (s2 + A0 * env * Math.sin(TAU * a / lam + pc * s)) / per;
      },
      combine: function (cv, ph, i, r) {
        r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.pk = r.key >= pk0 && r.key < pk0 + pkn;
      },
      pupilKey: true,
      foci: [], cores: [], warp: wl
    };
  };

  BUILD.moire = function (rng, ax, ay, c) {
    var per = 1 / rng.range(22, 34);
    var d = rng.range(0.08, 0.22), ang = rng.range(0, TAU);
    var c1 = [-Math.cos(ang) * d, -Math.sin(ang) * d], c2 = [Math.cos(ang) * d, Math.sin(ang) * d];
    var per2 = per * rng.range(0.96, 1.04);
    var ops = [], wl = 'Ring Beat';
    if (rng() < 0.5) { ops.push(lensOp(rng.range(-0.2, 0.2), rng.range(-0.2, 0.2), rng.range(0.35, 0.55), rng.range(-0.6, 0.6) * c)); wl += ' + Lens'; }
    return {
      ops: ops,
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        o[i] = Math.sqrt((u - c1[0]) * (u - c1[0]) + (v - c1[1]) * (v - c1[1])) / per;
        o[i + 1] = Math.sqrt((u - c2[0]) * (u - c2[0]) + (v - c2[1]) * (v - c2[1])) / per2;
      },
      combine: function (cv, ph, i, r) { r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t); },
      foci: [c1, c2], cores: [], warp: wl
    };
  };


  /* ======== expansion fields (11 Dec 2026, "More families") ======== */

  /* variable line weight: remap a phase so a duty-0.5 channel draws duty d
     (piecewise-linear, continuous and monotone, so analytic AA still works) */
  function dutyPhase(p, d) {
    var fl = Math.floor(p), f = p - fl;
    return fl + (f < d ? 0.5 * f / d : 0.5 + 0.5 * (f - d) / (1 - d));
  }
  /* Vega cushion: cells shrink smoothly toward the frame edges */
  function cushionOp(ax, ay, b) {
    return function (st) {
      var x = st.u / ax, y = st.v / ay;
      st.u *= 1 + b * x * x; st.v *= 1 + b * y * y;
    };
  }

  /* dome lens: rim crowds to 5-4a (a = 1 - 0.85k); continuous at the rim */
  function domeOp(cx, cy, R, k, sq) {
    var R2 = R * R, a = 1 - 0.85 * k;
    return function (st) {
      var dx = st.u - cx, dy = (st.v - cy) * sq, q = (dx * dx + dy * dy) / R2;
      if (q < 1) { var s = a + (1 - a) * q * q; st.u = cx + dx * s; st.v = cy + dy * s / sq; }
    };
  }

  /* Vega Dome — one colossal sphere (or a row of them) rising out of a fine
     checker / diamond lattice; volume comes only from rim compression. */
  BUILD.dome = function (rng, ax, ay, c) {
    var n = rng.int(16, 24), cell = 1 / n;
    var diag = rng() < 0.4, ang = diag ? Math.PI / 4 : 0, ca = Math.cos(ang), sa = Math.sin(ang);
    var horiz = ax >= ay, la = Math.max(ax, ay);
    var maxCount = la >= 1.3 ? 3 : (la >= 0.8 ? 2 : 1);
    var count = rng() < 0.55 ? 1 : rng.int(1, maxCount);
    var R, centres = [];
    if (count === 1) {
      R = rng.range(0.36, 0.46);
      centres.push([rng.range(-0.06, 0.06), rng.range(-0.06, 0.06)]);
    } else {
      R = Math.min(0.42, 0.95 * la / count);
      for (var q = 0; q < count; q++) {
        var t = (q - (count - 1) / 2) * 2 * R * 1.04;
        centres.push(horiz ? [t, 0] : [0, t]);
      }
    }
    var k = rng.range(0.62, 0.85) * c, sq = 1;
    var ops = [], wl = count === 1 ? 'Vega Dome' : (count === 2 ? 'Twin Domes' : 'Dome Row');
    var cush = rng() < 0.45;
    for (var d = 0; d < centres.length; d++) {
      var kk = (count > 1 && d % 2 === 1 && rng() < 0.4) ? -k * 0.7 : k;
      if (kk < 0) wl = 'Dome & Crater';
      ops.push(kk > 0 ? domeOp(centres[d][0], centres[d][1], R, kk, sq) : lensOp(centres[d][0], centres[d][1], R, kk));
    }
    if (cush) {
      /* Vega cushion: the lattice tightens toward the edges, so the
         dome rises out of a grid that itself bows */
      ops.unshift(cushionOp(ax, ay, rng.range(0.25, 0.5) * c));
      wl += ' + Cushion Grid';
    }
    var cap = R * 0.5, pc = centres[0];
    return {
      ops: ops,
      pupilSD: function (gu, gv) {
        var dx = gu - pc[0], dy = gv - pc[1]; return Math.sqrt(dx * dx + dy * dy) - cap;
      },
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        o[i] = (u * ca + v * sa) / (2 * cell) + 0.25; o[i + 1] = (-u * sa + v * ca) / (2 * cell) + 0.25;
      },
      combine: function (cv, ph, i, r) { r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t); },
      foci: centres, cores: [],
      warp: wl + (diag ? ' (diamond)' : '')
    };
  };

  /* Saddle Sheet — a fabric of lines lifted over an egg-crate of alternating
     hills and hyperbolic saddles (z = A·sin·sin + B(x²−y²)), seen obliquely:
     each line is displaced by the surface height, so relief reads from line
     bending and spacing alone. */
  BUILD.saddle = function (rng, ax, ay, c) {
    var rot = rng.pick([0, 0, Math.PI / 2, rng.range(-0.4, 0.4)]);
    var cr = Math.cos(rot), sr = Math.sin(rot);
    var per = 1 / rng.range(30, 44);
    var lx = rng.range(0.5, 0.9), ly = rng.range(0.45, 0.8);
    var kx = TAU / lx, ky = TAU / ly;
    var A = rng.range(0.55, 0.72) / ky * c;
    var ext = Math.max(ax, ay);
    var hyper = rng() < 0.45;
    var B = hyper ? rng.range(0.22, 0.34) * Math.min(1, 0.6 / ext) * c * (rng() < 0.5 ? 1 : -1) : 0;
    if (hyper) A *= 0.6;
    var p1 = rng.range(0, TAU), p2 = rng.range(0, TAU);
    var la = rng.range(0, TAU), Lx = Math.cos(la), Ly = Math.sin(la);
    var sm = A * Math.max(kx, ky) + 2 * Math.abs(B) * ext, dw = rng.range(0.28, 0.36);
    var pkn = rng.int(4, 6), pk0 = -Math.floor(pkn / 2);
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var x = u * cr + v * sr, y = -u * sr + v * cr;
        var sx = Math.sin(kx * x + p1), cxx = Math.cos(kx * x + p1);
        var sy = Math.sin(ky * y + p2), cyy = Math.cos(ky * y + p2);
        var h = A * sx * sy + B * (x * x - y * y);
        var hx = A * kx * cxx * sy + 2 * B * x, hy = A * ky * sx * cyy - 2 * B * y;
        var sh = (hx * Lx + hy * Ly) / sm; sh = sh > 1 ? 1 : (sh < -1 ? -1 : sh);
        o[i] = dutyPhase((y + h) / per, 0.5 + dw * sh);
      },
      combine: function (cv, ph, i, r) {
        r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.pk = r.key >= pk0 && r.key < pk0 + pkn;
      },
      pupilKey: true,
      foci: [], cores: [],
      warp: hyper ? 'Hyperbolic Saddle + Relief Weight' : 'Egg-Crate Saddles + Relief Weight'
    };
  };

  /* Torus Portal — a checker wrapped round a torus seen from above: rows of
     constant tube angle φ = acos((ρ−R₀)/r) crowd toward both rims, so the
     ring swells into a deep sculptural portal over concentric ripples. */
  BUILD.torus = function (rng, ax, ay, c) {
    var cx = rng.range(-0.05, 0.05), cy = rng.range(-0.05, 0.05);
    var R0 = rng.range(0.24, 0.29), r = Math.min(R0 * rng.range(0.5, 0.68), 0.47 - R0);
    var sq = rng() < 0.4 ? rng.range(1.15, 1.45) : 1;
    var N = rng.pick([28, 32, 36, 40, 48]), M = rng.int(7, 11);
    var tw = rng() < 0.45 ? rng.int(1, 3) * (rng() < 0.5 ? 1 : -1) : 0;
    var perB = 1 / rng.range(34, 52);
    var lw = 0.004, prow = rng.int(1, M - 3);
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5, w: 1 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'l' }, { t: 'l' }],
      phase: function (u, v, X, Y, o, i) {
        var dx = u - cx, dy = (v - cy) * sq, rho = Math.sqrt(dx * dx + dy * dy) + 1e-9;
        var s = (rho - R0) / r, sc = s > 1 ? 1 : (s < -1 ? -1 : s);
        var phi = Math.acos(sc) / Math.PI; /* 0 outer rim … 1 inner rim */
        o[i] = Math.atan2(dy, dx) / TAU * (N / 2) + tw * phi;
        o[i + 1] = phi * M * 0.5;
        o[i + 2] = rho / perB;
        var sd = (Math.abs(rho - R0) - r) / sq;
        o[i + 3] = sd;
        o[i + 4] = Math.abs(sd) - lw;
      },
      combine: function (cv, ph, i, r2) {
        var body = cv[3];
        var tb = xr(cv[0], cv[1]);
        r2.t = body * tb + (1 - body) * cv[2];
        if (body > 0.5) {
          r2.key = ckKey(ph[i], cv[0], cv[1], tb);
          var row = Math.floor(ph[i + 1] * 2); r2.pk = row >= prow && row < prow + 2;
        } else r2.key = stripeKey(ph[i + 2], 0.5);
        r2.core = cv[4];
      },
      pupilKey: true,
      foci: [[cx, cy]], cores: [],
      warp: (tw ? 'Twisted Torus' : 'Torus') + (sq > 1 ? ' (tilted)' : '') + ' + Ripple Ground'
    };
  };

  /* Orthogonal Drift — nested regions of short bars whose grating flips by
     90° from one region to the next; the orthogonal phase makes the regions
     float and slide in peripheral vision (Ouchi-type relative motion). */
  BUILD.drift = function (rng, ax, ay, c) {
    var h = 1 / rng.range(40, 56), w = h * rng.range(3.5, 5.5);
    var shape = rng.pick(['rings', 'rings', 'diamonds', 'squares', 'slabs']);
    var W = rng.range(0.12, 0.19), sang = rng.range(0, Math.PI);
    var sca = Math.cos(sang), ssa = Math.sin(sang);
    var gang = rng() < 0.6 ? 0 : Math.PI / 4, gca = Math.cos(gang), gsa = Math.sin(gang);
    var cx = rng.range(-0.08, 0.08), cy = rng.range(-0.08, 0.08);
    var ops = [], wl = { rings: 'Ring', diamonds: 'Diamond', squares: 'Square', slabs: 'Slab' }[shape] + ' Drift';
    if (rng() < 0.5) {
      var lam = rng.range(0.35, 0.6);
      ops.push(waveOp(rng() < 0.5 ? 0 : 1, lam * rng.range(0.03, 0.06) * c, lam, rng.range(0, TAU)));
      wl += ' + Wave';
    }
    var preg = shape === 'slabs' ? 0 : 1;
    return {
      ops: ops,
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var dx = u - cx, dy = v - cy, m;
        if (shape === 'rings') m = Math.sqrt(dx * dx + dy * dy);
        else if (shape === 'diamonds') m = (Math.abs(dx) + Math.abs(dy)) * 0.75;
        else if (shape === 'squares') m = Math.max(Math.abs(dx), Math.abs(dy));
        else m = dx * sca + dy * ssa;
        o[i] = m / (2 * W) + 0.25;
        var a = u * gca + v * gsa, b = -u * gsa + v * gca;
        o[i + 1] = a / (2 * w); o[i + 2] = b / (2 * h);
        o[i + 3] = a / (2 * h); o[i + 4] = b / (2 * w);
      },
      combine: function (cv, ph, i, r) {
        var m = cv[0], A = xr(cv[1], cv[2]), B = xr(cv[3], cv[4]);
        r.t = m * A + (1 - m) * B;
        r.key = m > 0.5 ? ckKey(ph[i + 1], cv[1], cv[2], A) : ckKey(ph[i + 4], cv[4], cv[3], B);
        var reg = Math.floor(2 * ph[i] - 0.5); r.pk = reg === preg;
      },
      pupilKey: true,
      foci: [[cx, cy]], cores: [], warp: wl
    };
  };

  /* Bipolar Field — a conformal checker in bipolar coordinates: Apollonian
     circles (τ) cross the arcs through both poles (σ) at right angles, so
     every cell stays square while shrinking into two capped poles; the
     loxodrome variant shears the lattice into a double spiral. */
  BUILD.dipole = function (rng, ax, ay, c) {
    var horiz = ax >= ay, la = Math.max(ax, ay);
    var a = Math.min(la * rng.range(0.34, 0.5), 0.62);
    var rot = rng.range(-0.25, 0.25) + (horiz ? 0 : Math.PI / 2), cr = Math.cos(rot), sr = Math.sin(rot);
    var mode = rng.pick(['check', 'check', 'check', 'circles', 'spiral', 'spiral']);
    var P = mode === 'circles' ? rng.pick([24, 28, 32]) : rng.pick([12, 14, 16, 18, 20]);
    var sp = mode === 'spiral' ? rng.pick([1, 2, -1, -2]) * 0.5 : 0;
    var coreR = a * rng.range(0.12, 0.17);
    var f1 = [-a * cr, -a * sr], f2 = [a * cr, a * sr];
    var pb = rng.int(1, 2), sc = P / TAU;
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5, w: 1 }, { t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var x = u * cr + v * sr, y = -u * sr + v * cr;
        var d1 = (x + a) * (x + a) + y * y, d2 = (x - a) * (x - a) + y * y;
        var sig = Math.atan2(2 * a * y, x * x + y * y - a * a);
        var tau = 0.5 * Math.log((d1 + 1e-12) / (d2 + 1e-12));
        o[i] = sig * sc + sp * tau * sc;
        o[i + 1] = tau * sc;
      },
      combine: mode === 'circles' ? function (cv, ph, i, r) {
        r.t = cv[1]; r.key = stripeKey(ph[i + 1], 0.5);
        var kk = Math.abs(r.key); r.pk = kk >= pb && kk < pb + 3;
      } : function (cv, ph, i, r) {
        r.t = xr(cv[0], cv[1]); r.key = ckKey(ph[i], cv[0], cv[1], r.t);
        var row = Math.abs(Math.floor(ph[i + 1] * 2)); r.pk = row >= pb * 2 && row < pb * 2 + 2;
      },
      pupilKey: true,
      foci: [f1, f2], cores: [[f1[0], f1[1], coreR], [f2[0], f2[1], coreR]],
      warp: mode === 'circles' ? 'Apollonian Circles' : (mode === 'spiral' ? 'Loxodrome Spiral' : 'Bipolar Checker')
    };
  };

  /* Folded Louvers — parallel lines folded into sharp pleats whose rhythm
     accelerates across the frame; one flank of each fold carries heavier
     lines than the other, so the sheet reads as lit, creased paper. */
  BUILD.pleats = function (rng, ax, ay, c) {
    var o2 = rng() < 0.65 ? 0 : (rng() < 0.6 ? Math.PI / 2 : rng.pick([Math.PI / 7, -Math.PI / 7]));
    var co = Math.cos(o2), so = Math.sin(o2);
    var ext = Math.abs(so) < 0.5 ? ay : ax;               /* half-extent along the fold axis */
    var per = 1 / rng.range(30, 42);
    var A = rng.range(0.11, 0.18) * c;                    /* constant fold amplitude */
    var lam0 = rng.range(0.45, 0.7), lamMin = A * rng.range(0.85, 1.15);
    var S = 2 * ext, f0 = 1 / lam0, f1 = 1 / Math.max(lamMin, 0.035);
    var rev = rng() < 0.3;                                /* accelerate up instead of down */
    var eps = rng.range(0.03, 0.07);
    var Lam = rng.range(0.7, 1.4), env = rng.range(0, 0.35), dw = rng.range(0.22, 0.3);
    var pkn = rng.int(4, 6), pk0 = -Math.floor(pkn / 2);
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var a = u * co + v * so, s = (-u * so + v * co) * (rev ? -1 : 1) + ext;
        var t = f0 * s + (f1 - f0) * s * s / (2 * S);
        var wv = t - Math.floor(t) - 0.5, rt = Math.sqrt(wv * wv + eps * eps);
        var amp = A * (1 - env + env * Math.sin(TAU * a / Lam));
        var p = (a + amp * (rt - 0.25) * 2) / per;
        o[i] = dutyPhase(p, 0.5 + dw * Math.sin(TAU * t));
      },
      combine: function (cv, ph, i, r) {
        r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.pk = r.key >= pk0 && r.key < pk0 + pkn;
      },
      pupilKey: true,
      foci: [], cores: [], warp: 'Accelerating Pleats + Flank Weight' + (o2 ? ' (turned)' : '')
    };
  };

  /* Tumbling Blocks — an isometric rhombille field (three rhombus
     orientations = three cube faces), each face filled by its own stripe
     direction or a solid tone; the whole field is then breathed by lenses
     and waves so the cubes swell and tumble. Faces are blended with
     analytic signed distances, so every crease stays crisp. */
  BUILD.cubes = function (rng, ax, ay, c) {
    var L = 1 / rng.range(4.5, 8), h3 = L * Math.sqrt(3) / 2;
    var nS = rng.int(4, 6), per = L / nS;
    var style = rng.pick(['lines', 'tone', 'tone', 'mixed']);
    /* pupil = 1–2 whole cubes (hexagons centred on colour-0 lattice points) */
    /* the anchor is a frame point; assemble() maps it through every warp and
       hands back lattice coordinates, so the pupil cube is always on view */
    var pcs = [], anchor0 = [rng.range(-0.15, 0.15) * Math.min(ax, 1), rng.range(-0.15, 0.15) * Math.min(ay, 1)];
    var pair = L < 0.17 && rng() < 0.6;
    function setAnchor(au, av) {
      var pj0 = Math.round(av / h3), pi0 = Math.round(au / L - pj0 / 2);
      var best = null, bd = 1e9;
      for (var di = -1; di <= 1; di++) {
        var ci = pi0 + di;
        if (mod(ci - pj0, 3) !== 0) continue;
        var px = (ci + pj0 / 2) * L, py = pj0 * h3, dd = (px - au) * (px - au) + (py - av) * (py - av);
        if (dd < bd) { bd = dd; best = [ci, pj0]; }
      }
      pcs.length = 0;
      pcs.push([(best[0] + best[1] / 2) * L, best[1] * h3]);
      if (pair) pcs.push([(best[0] + 1 + (best[1] + 1) / 2) * L, (best[1] + 1) * h3]);
    }
    setAnchor(anchor0[0], anchor0[1]);
    var perm = shuffle(rng, [0, 1, 2]);
    var dirs = [0, Math.PI / 3, 2 * Math.PI / 3];
    var turn = [rng() < 0.5 ? 0 : Math.PI / 2, rng() < 0.5 ? 0 : Math.PI / 2, rng() < 0.5 ? 0 : Math.PI / 2];
    var nx = [], ny = [];
    for (var q = 0; q < 3; q++) { var an = dirs[q] + turn[q]; nx.push(-Math.sin(an)); ny.push(Math.cos(an)); }
    /* face kind per orientation class: 0 stripes, 1 solid ink, 2 ground */
    var kind = style === 'lines' ? [0, 0, 0] : (style === 'tone' ? [0, 1, 2] : [0, 0, 1]);
    kind = [kind[perm[0]], kind[perm[1]], kind[perm[2]]];
    var ops = [], wl = 'Tumbling Blocks';
    if (rng() < 0.55) {
      ops.push(lensOp(rng.range(-ax * 0.3, ax * 0.3), rng.range(-ay * 0.3, ay * 0.3), rng.range(0.42, 0.6), rng.range(0.4, 0.62) * c * (rng() < 0.8 ? 1 : -1)));
      wl += ' + Swell';
    }
    if (rng() < 0.45) {
      var lam = rng.range(0.45, 0.8);
      ops.push(waveOp(rng() < 0.5 ? 0 : 1, lam * rng.range(0.04, 0.07) * c, lam, rng.range(0, TAU)));
      wl += ' + Undulation';
    }
    function cls(di, dj) { return dj === 0 ? 0 : (di === 0 ? 1 : 2); }
    var hn = [[Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)], [0, 1], [-Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)]];
    return {
      ops: ops,
      anchor0: anchor0, anchor: setAnchor,
      pupilCh: 7,
      ch: [{ t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'p', d: 0.5 }, { t: 'l' }, { t: 'l' }, { t: 'l' }, { t: 'p', d: 0.5 }, { t: 'l' }],
      phase: function (u, v, X, Y, o, i) {
        for (var k = 0; k < 3; k++) o[i + k] = (u * nx[k] + v * ny[k]) / per;
        var jj = v / h3, ii = u / L - jj / 2;
        var fi = Math.floor(ii), fj = Math.floor(jj), fr = ii - fi, fs = jj - fj;
        var vi, vj, lam;
        if (fr + fs < 1) { vi = [fi, fi + 1, fi]; vj = [fj, fj, fj + 1]; lam = [1 - fr - fs, fr, fs]; }
        else { vi = [fi + 1, fi + 1, fi]; vj = [fj + 1, fj, fj + 1]; lam = [fr + fs - 1, 1 - fs, 1 - fr]; }
        var A = -1, Bv = -1, Cv = -1;
        for (var m = 0; m < 3; m++) {
          var col = mod(vi[m] - vj[m], 3);
          if (col === 0) A = m; else if (col === 1) Bv = m; else Cv = m;
        }
        var kS = cls(vi[Cv] - vi[A], vj[Cv] - vj[A]);
        var kBC = cls(vi[A] - vi[Bv], vj[A] - vj[Bv]);
        var kAB = cls(vi[Bv] - vi[Cv], vj[Bv] - vj[Cv]);
        var dA = lam[A] * h3, dC = lam[Cv] * h3;
        o[i + 3 + kS] = -Math.min(dA, dC);
        /* neighbours across the rhombus's four edges (two in this triangle,
           two in its partner across the internal A–C edge): continuous */
        o[i + 3 + kBC] = Math.min(dA, h3 - dA);
        o[i + 3 + kAB] = Math.min(dC, h3 - dC);
        o[i + 6] = jj / 3;
        var pm = 1e9;
        for (var b2 = 0; b2 < pcs.length; b2++) {
          var qx = u - pcs[b2][0], qy = v - pcs[b2][1], hm = -1e9;
          for (var e2 = 0; e2 < 3; e2++) hm = Math.max(hm, Math.abs(qx * hn[e2][0] + qy * hn[e2][1]));
          pm = Math.min(pm, hm - h3);
        }
        o[i + 7] = pm;
      },
      combine: function (cv, ph, i, r) {
        var t = 0, ws = 0, best = 0, bw = -1;
        for (var k = 0; k < 3; k++) {
          var wk = cv[3 + k];
          if (wk <= 0) continue;
          var tk = kind[k] === 0 ? cv[k] : (kind[k] === 1 ? 1 : 0);
          t += wk * tk; ws += wk;
          if (wk > bw) { bw = wk; best = k; }
        }
        r.t = ws > 0 ? t / ws : 0;
        r.key = kind[best] === 0 ? stripeKey(ph[i + best], 0.5) : Math.floor(ph[i + 6] * 3) + best;
      },
      foci: pcs, cores: [],
      warp: wl + ({ lines: ' (three-way lines)', tone: ' (tone faces)', mixed: ' (lines + solid)' })[style]
    };
  };

  /* Wave Curtain — two curved line gratings at a slight angle and period
     offset; their beat throws bold sweeping macro-ribbons across the frame
     (moiré of waves, not of rings). */
  BUILD.curtain = function (rng, ax, ay, c) {
    var base = rng.pick([0, Math.PI / 2, rng.range(-0.6, 0.6)]);
    var dA = rng.range(0.03, 0.09) * (rng() < 0.5 ? 1 : -1);
    var per = 1 / rng.range(34, 48), per2 = per * rng.range(0.9, 1.1);
    var lam1 = rng.range(0.5, 1.0), lam2 = lam1 * rng.range(0.6, 1.5);
    var A1 = lam1 * rng.range(0.05, 0.1) * c, A2 = lam2 * rng.range(0.06, 0.12) * c;
    var ph1 = rng.range(0, TAU), ph2 = rng.range(0, TAU);
    var g = [[Math.cos(base), Math.sin(base)], [Math.cos(base + dA), Math.sin(base + dA)]];
    var dw = rng.range(0.3, 0.38), pkn = rng.int(4, 6), pk0 = -Math.floor(pkn / 2);
    return {
      ops: [],
      ch: [{ t: 'p', d: 0.5 }],
      phase: function (u, v, X, Y, o, i) {
        var a1 = u * g[0][0] + v * g[0][1], s1 = -u * g[0][1] + v * g[0][0];
        var a2 = u * g[1][0] + v * g[1][1], s2 = -u * g[1][1] + v * g[1][0];
        var p1 = (a1 + A1 * Math.sin(TAU * s1 / lam1 + ph1)) / per;
        var p2 = (a2 + A2 * Math.sin(TAU * s2 / lam2 + ph2)) / per2;
        /* the beat of the two curved gratings swells line weight into ribbons */
        o[i] = dutyPhase(p1, 0.5 + dw * Math.cos(TAU * (p1 - p2)));
      },
      combine: function (cv, ph, i, r) {
        r.t = cv[0]; r.key = stripeKey(ph[i], 0.5); r.pk = r.key >= pk0 && r.key < pk0 + pkn;
      },
      pupilKey: true,
      foci: [], cores: [], warp: 'Wave Beat Ribbons'
    };
  };

  /* ---------- global warps (applied before the field's own chain) ---------- */
  /* per field: [macro-lens probability, pinch share, drift-wave probability] */
  var GLOBAL = {
    lens: [0.15, 0, 0], twin: [0, 0, 0.15], tunnel: [0.2, 0, 0], swirl: [0.25, 0, 0.15],
    columns: [0.3, 0.3, 0], chevron: [0, 0, 0.2], hourglass: [0.25, 0, 0], tubes: [0, 0, 0.2],
    rays: [0, 0, 0.2], current: [0.35, 0.4, 0], moire: [0.3, 0.5, 0.2],
    dome: [0, 0, 0.15], saddle: [0.2, 0.3, 0], torus: [0, 0, 0.15], drift: [0.15, 0, 0],
    dipole: [0, 0, 0.15], pleats: [0.2, 0, 0], cubes: [0.15, 0, 0.15], curtain: [0.3, 0.4, 0]
  };
  function globalWarps(rng, fam, ax, ay, c) {
    var ops = [], labels = [], G = GLOBAL[fam];
    if (rng() < G[0]) {
      var k = rng.range(0.4, 0.75) * c * (rng() < G[1] ? -1 : 1);
      ops.push(lensOp(rng.range(-ax * 0.4, ax * 0.4), rng.range(-ay * 0.4, ay * 0.4),
        rng.range(0.32, 0.55), k));
      labels.push(k > 0 ? 'Macro Bulge' : 'Macro Pinch');
    }
    if (rng() < G[2]) {
      var lam = rng.range(0.5, 0.9);
      ops.push(waveOp(rng() < 0.5 ? 0 : 1, lam * rng.range(0.02, 0.04) * c, lam, rng.range(0, TAU)));
      labels.push('Drift Wave');
    }
    return { ops: ops, labels: labels };
  }

  /* Assemble a full system: field + global warps + pupil/core channels. */
  function assemble(famId, rng, ax, ay, c, usePupil) {
    var g = globalWarps(rng, famId, ax, ay, c);
    var F = BUILD[famId](rng, ax, ay, c);
    var ops = g.ops.concat(F.ops);
    if (F.anchor) {
      var sa = { u: F.anchor0[0], v: F.anchor0[1] };
      for (var ka = 0; ka < ops.length; ka++) ops[ka](sa);
      F.anchor(sa.u, sa.v);
    }
    var nF = F.ch.length;
    var ch = F.ch.slice();
    var coreIdx = -1, pupilIdx = -1;
    if (F.cores.length) { coreIdx = ch.length; ch.push({ t: 'l' }); }
    var pr = rng.range(0.07, 0.11);
    var foci = F.foci.slice(0, 3);
    if (!foci.length) foci = [[rng.range(-ax * 0.4, ax * 0.4), rng.range(-ay * 0.4, ay * 0.4)]];
    var pupilKey = false;
    if (usePupil) {
      if (F.pupilCh !== undefined) pupilIdx = F.pupilCh;
      else if (F.pupilKey) pupilKey = true;
      else { pupilIdx = ch.length; ch.push({ t: 'l' }); }
    }
    var ownPupil = usePupil && F.pupilCh === undefined && !F.pupilKey;
    var C = ch.length, st = { u: 0, v: 0 }, nG = g.ops.length;
    function evalAt(X, Y, o, i) {
      st.u = X; st.v = Y;
      for (var k = 0; k < nG; k++) ops[k](st);
      var gu = st.u, gv = st.v;
      for (k = nG; k < ops.length; k++) ops[k](st);
      F.phase(st.u, st.v, X, Y, o, i);
      var m, k2, dx, dy;
      if (coreIdx >= 0) {
        m = 1e9;
        for (k2 = 0; k2 < F.cores.length; k2++) {
          dx = X - F.cores[k2][0]; dy = Y - F.cores[k2][1];
          m = Math.min(m, Math.sqrt(dx * dx + dy * dy) - F.cores[k2][2]);
        }
        o[i + coreIdx] = m;
      }
      if (ownPupil && F.pupilSD) o[i + pupilIdx] = F.pupilSD(gu, gv);
      else if (ownPupil) {
        m = 1e9;
        for (k2 = 0; k2 < foci.length; k2++) {
          dx = X - foci[k2][0]; dy = Y - foci[k2][1];
          m = Math.min(m, Math.sqrt(dx * dx + dy * dy) - pr);
        }
        o[i + pupilIdx] = m;
      }
    }
    var labels = g.labels.concat([F.warp]);
    var chT = new Uint8Array(C), chD = new Float64Array(C), chW = new Uint8Array(C);
    for (var q = 0; q < C; q++) {
      chT[q] = ch[q].t === 'l' ? 1 : 0; chD[q] = ch[q].d || 0.5; chW[q] = ch[q].w ? 1 : 0;
    }
    return {
      chT: chT, chD: chD, chW: chW,
      F: F, C: C, nF: nF, ch: ch, coreIdx: coreIdx, pupilIdx: pupilIdx, pupilKey: pupilKey,
      evalAt: evalAt, warp: labels.join(' + ')
    };
  }

  /* channel coverages for one pixel from phases at p, p+dx, p+dy (pixel units) */
  function coverages(sys, A, ia, Bx, ib, Cy, ic, cv) {
    var T = sys.chT, D = sys.chD, Wr = sys.chW;
    for (var k = 0; k < sys.C; k++) {
      var p = A[ia + k], gx = Bx[ib + k] - p, gy = Cy[ic + k] - p;
      if (Wr[k]) { gx -= Math.round(gx); gy -= Math.round(gy); }
      var g = Math.sqrt(gx * gx + gy * gy) + 1e-7;
      cv[k] = T[k] ? covL(p, g) : covP(p, g, D[k]);
    }
  }

  /* composition check on a coarse grid at preview resolution (512 px long edge) */
  function compositionOK(sys, ax, ay) {
    var h = (2 * Math.max(ax, ay)) / 512;
    var C = sys.C, a = new Float64Array(C), b = new Float64Array(C), cc = new Float64Array(C);
    var cv = new Float64Array(C), res = { t: 0, key: 0, core: 0 };
    var n = 0, fine = 0, ink = 0, kmin = 1e9, kmax = -1e9;
    for (var gy = 0; gy < 40; gy++) for (var gx = 0; gx < 40; gx++) {
      var X = -ax + (gx + 0.5) / 40 * 2 * ax, Y = -ay + (gy + 0.5) / 40 * 2 * ay;
      sys.evalAt(X, Y, a, 0); sys.evalAt(X + h, Y, b, 0); sys.evalAt(X, Y + h, cc, 0);
      coverages(sys, a, 0, b, 0, cc, 0, cv);
      if (sys.coreIdx >= 0 && a[sys.coreIdx] < 0) continue;
      res.core = 0; sys.F.combine(cv, a, 0, res);
      if (res.core > 0.5) continue;
      n++; ink += res.t;
      if (res.key < kmin) kmin = res.key;
      if (res.key > kmax) kmax = res.key;
      for (var k = 0; k < sys.nF; k++) {
        if (sys.ch[k].t !== 'p') continue;
        var dx = b[k] - a[k], dy = cc[k] - a[k];
        if (sys.ch[k].w) { dx -= Math.round(dx); dy -= Math.round(dy); }
        if (dx * dx + dy * dy > 0.2) { fine++; break; }
      }
    }
    if (!n) return false;
    var inkF = ink / n;
    sys.keySpan = kmax - kmin + 1;
    return fine / n < 0.05 && inkF > 0.25 && inkF < 0.75;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['retinal'] = {
    id: 'retinal',
    name: 'RETINAL',
    patterns: FIELDS.map(function (f) { return f.name; }),
    families: FIELDS.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    fieldIds: FIELDS.map(function (f) { return f.id; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#0E0E0E', '#F4F1EA', '#C8102E', '#2B59C3', '#E8B33A'];
      var paletteName = options.paletteName || 'RETINAL Reference';
      var W = width, H = height, S = Math.min(W, H);
      var ax = W / S / 2, ay = H / S / 2;

      var fam = weighted(rng, FIELDS);
      var chroma = weighted(rng, CHROMAS);
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FIELDS.length; fi++) if (FIELDS[fi].id === options.forcePattern) fam = FIELDS[fi];
      }
      if (options.forceChroma) { /* test harness only */
        for (var ci = 0; ci < CHROMAS.length; ci++) if (CHROMAS[ci].id === options.forceChroma) chroma = CHROMAS[ci];
      }
      var P = buildRoles(palette, chroma.id, rng);
      var usePupil = !!(P.pupil && P.pupil.length);

      /* composition rules: re-roll (deterministically) until the field has
         balanced ink and almost no sub-pixel detail; calm the warps on
         later attempts */
      var sys = null, calm = [1, 1, 1, 0.8, 0.65, 0.5];
      for (var att = 0; att < calm.length; att++) {
        sys = assemble(fam.id, rng, ax, ay, calm[att], usePupil);
        if (compositionOK(sys, ax, ay)) break;
      }
      var attempts = Math.min(att + 1, calm.length);

      /* ---------- per-pixel render in ImageData strips ---------- */
      var C = sys.C, F = sys.F;
      if (F.maxGroup) P.rampGroup = Math.min(P.rampGroup, F.maxGroup);
      /* ramp: group size so that the visible key span walks the whole ramp */
      if (P.ramp && P.ink.length > 1) {
        P.rampGroup = Math.max(1, Math.min(P.rampGroup,
          Math.floor((sys.keySpan || 0) / (2 * P.ink.length))));
      }
      var rowA = new Float64Array((W + 1) * C), rowB = new Float64Array((W + 1) * C);
      var cv = new Float64Array(C), res = { t: 0, key: 0, core: 0 };
      var inv = 1 / S, x0 = -W / 2, y0 = -H / 2;
      /* The warped phases are smooth, so at large sizes they are sampled
         on a K-pixel grid and interpolated bilinearly per pixel (edges are
         still resolved per pixel from the interpolated phase + gradient;
         wrap channels are unwrapped before interpolating). K = 1 up to
         ~1500 px short edge, 4 at 4096. */
      var K = Math.max(1, Math.round(S / 1000));
      var gw = Math.floor(W / K) + 2;
      var slots = [null, null, null], slotJ = [-1, -1, -1];
      var xi = new Int32Array(W + 1), xf = new Float64Array(W + 1);
      for (var xx = 0; xx <= W; xx++) { xi[xx] = Math.floor(xx / K); xf[xx] = (xx - xi[xx] * K) / K; }
      var chW = sys.chW;
      function gridRow(j) {
        var s3 = j % 3;
        if (slotJ[s3] === j) return slots[s3];
        var buf = slots[s3] || (slots[s3] = new Float64Array(gw * C));
        var Y = (j * K + 0.5 + y0) * inv;
        for (var i = 0; i < gw; i++) sys.evalAt((i * K + 0.5 + x0) * inv, Y, buf, i * C);
        slotJ[s3] = j;
        return buf;
      }
      function fillRow(buf, y) {
        var Y, x;
        if (K === 1) {
          Y = (y + 0.5 + y0) * inv;
          for (x = 0; x <= W; x++) sys.evalAt((x + 0.5 + x0) * inv, Y, buf, x * C);
          return;
        }
        var j = Math.floor(y / K), fy = (y - j * K) / K;
        var A = gridRow(j), B = gridRow(j + 1);
        for (x = 0; x <= W; x++) {
          var o0 = xi[x] * C, o1 = o0 + C, fx = xf[x], ob = x * C;
          for (var c = 0; c < C; c++) {
            var a00 = A[o0 + c], a01 = A[o1 + c], a10 = B[o0 + c], a11 = B[o1 + c];
            if (chW[c]) {
              a01 -= Math.round(a01 - a00); a10 -= Math.round(a10 - a00); a11 -= Math.round(a11 - a00);
            }
            var top = a00 + (a01 - a00) * fx;
            buf[ob + c] = top + (a10 + (a11 - a10) * fx - top) * fy;
          }
        }
      }
      var strip = Math.max(1, Math.min(H, Math.floor(1048576 / W)));
      var img = ctx.createImageData(W, strip), data = img.data;
      var g0 = P.ground, inkL = P.ink, nInk = inkL.length, pup = P.pupil, nP = pup ? pup.length : 0;
      var coreC = P.core, grp = P.rampGroup, rampN = 2 * nInk - 2;
      var cIdx = sys.coreIdx, pIdx = sys.pupilIdx, pKey = sys.pupilKey;
      fillRow(rowA, 0);
      for (var sy = 0; sy < H; sy += strip) {
        var rows = Math.min(strip, H - sy);
        for (var ry = 0; ry < rows; ry++) {
          var y = sy + ry;
          fillRow(rowB, y + 1);
          var o = ry * W * 4;
          for (var x = 0; x < W; x++) {
            var ia = x * C;
            coverages(sys, rowA, ia, rowA, ia + C, rowB, ia, cv);
            res.core = 0; res.pk = false;
            F.combine(cv, rowA, ia, res);
            var t = res.t, key = res.key, ink;
            if (P.ramp && nInk > 1) {
              var gk = Math.floor(key / grp), pp = mod(gk, rampN);
              ink = inkL[pp < nInk ? pp : rampN - pp];
            } else ink = inkL[mod(key, nInk)];
            var r = ink[0], gg = ink[1], bb = ink[2];
            if (pIdx >= 0 || pKey) {
              var pc = pKey ? (res.pk ? 1 : 0) : cv[pIdx];
              if (pc > 0) {
                var q = pup[mod(key, nP)];
                r += (q[0] - r) * pc; gg += (q[1] - gg) * pc; bb += (q[2] - bb) * pc;
              }
            }
            r = g0[0] + (r - g0[0]) * t; gg = g0[1] + (gg - g0[1]) * t; bb = g0[2] + (bb - g0[2]) * t;
            var cc2 = res.core;
            if (cIdx >= 0 && cv[cIdx] > cc2) cc2 = cv[cIdx];
            if (cc2 > 0) { r += (coreC[0] - r) * cc2; gg += (coreC[1] - gg) * cc2; bb += (coreC[2] - bb) * cc2; }
            data[o] = r; data[o + 1] = gg; data[o + 2] = bb; data[o + 3] = 255; o += 4;
          }
          var tmp = rowA; rowA = rowB; rowB = tmp;
        }
        ctx.putImageData(img, 0, sy, 0, 0, W, rows);
      }
      img = null; data = null;

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: P.used,
        compositionAttempts: attempts,
        traitList: [
          { name: 'Field', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Warp', value: sys.warp },
          { name: 'Chroma', value: chroma.name }
        ]
      };
    }
  };
})();
