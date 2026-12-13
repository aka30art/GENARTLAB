// APEX — museum-gallery motorsport-cartography engine for GENARTLAB (13 Dec 2026), engine #41.
//
// Twelve circuit families distilled from a geometric / cartographic study of the Formula 1 calendar.
// Each circuit is a closed filleted polygon (exact tangent arcs) or dense spline built in template
// space, fitted to the panel for every aspect ratio (rotated for portrait, bounded anisotropic stretch),
// uniformly resampled, lightly smoothed and validated for clearance (no self-overlap; FIGURE-EIGHT
// allows exactly one crossing, drawn as an over/under bridge). Layers: family terrain (topo contours,
// city blocks + harbour, striped desert aprons, stadium horseshoe, airfield runways, coast + dunes,
// island shoreline + parkland, forest topo), FIA coordinate grid, gravel / striped runoff on the outside
// of high-curvature corners, multi-layer asphalt ribbon, two-tone apex / exit kerbs, pit lane with
// pit wall and garages, checkered start line and staggered grid, lap-simulated telemetry racing line
// (throttle / lift / brake inks), sector ticks, DRS dashes and corner pips, colour key, print grain.
// Traits (exactly 4): Family, Palette, Edition (Blueprint Plate / Paddock Paper / Chroma Circuit),
// Telemetry (e.g. "5.41 km · 16 Turns · 3 Sectors · 2 DRS Zones").
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'temple-of-speed', name: 'Temple of Speed', w: 5, km: [5.0, 6.2] },
    { id: 'figure-eight', name: 'Figure-Eight Crossover', w: 5, km: [5.4, 5.9] },
    { id: 'harbour-street', name: 'Harbour Street', w: 5, km: [3.3, 5.4] },
    { id: 'elevation-roller', name: 'Elevation Rollercoaster', w: 5, km: [4.3, 7.0] },
    { id: 'flowing-esses', name: 'High-Speed Esses', w: 5, km: [5.5, 5.9] },
    { id: 'bowl-stadium', name: 'Stadium Bowl', w: 5, km: [4.3, 4.6] },
    { id: 'desert-technical', name: 'Desert Technical', w: 5, km: [5.2, 5.85] },
    { id: 'coastal-banking', name: 'Coastal Banking', w: 5, km: [4.25, 6.2] },
    { id: 'technical-ribbon', name: 'Technical Ribbon', w: 5, km: [4.38, 4.91] },
    { id: 'island-parkland', name: 'Island Parkland', w: 5, km: [4.36, 5.28] },
    { id: 'snail-switchback', name: 'Snail & Switchback', w: 5, km: [5.45, 5.85] },
    { id: 'historic-ring', name: 'Historic Grand Ring', w: 5, km: [7.0, 20.8] }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function weighted(rng, list) { var t = 0, i; for (i = 0; i < list.length; i++) t += list[i].w; var r = rng() * t; for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; } return list[list.length - 1]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }
  function uniqCols(p) { var seen = {}, out = []; p.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; out.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) }); }); return out; }
  function chromaCandidate(p) {
    var cols = uniqCols(p); if (cols.length < 4) return null;
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; }), best = null, bv = 0;
    cols.forEach(function (c) {
      if (c === byL[0] || c === byL[byL.length - 1] || c.l < 55 || c.l > 215) return;
      var mx = Math.max.apply(null, c.rgb), mi = Math.min.apply(null, c.rgb), viv = mx ? (mx - mi) / mx * (mx / 255) : 0;
      var far = cols.filter(function (o) { return o !== c && cdist(o.rgb, c.rgb) >= 60; }).length;
      if (viv >= 0.42 && far >= 3 && viv > bv) { bv = viv; best = c; }
    });
    return best ? best.hex : null;
  }

  /* ---------- colour roles ---------- */
  function roles(palette, rng, ed, chromaHex) {
    var cols = uniqCols(palette), byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ed === 'blueprint' ? byL[0] : ed === 'chroma' ? (cols.filter(function (c) { return c.hex === chromaHex; })[0] || byL[byL.length - 1]) : byL[byL.length - 1];
    var o = cols.filter(function (c) { return c !== G; }); if (!o.length) o = [G];
    var far = o.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); });
    var A = far[0];
    var rest = o.filter(function (c) { return c !== A; }); if (!rest.length) rest = [G];
    var near = rest.slice().sort(function (a, b) { return cdist(a.rgb, G.rgb) - cdist(b.rgb, G.rgb); });
    var T1 = near[0], mids = near.slice(1); if (!mids.length) mids = [T1];
    var M1 = mids[0], M2 = mids[1] || (mids[0] === T1 ? A : T1);
    if (mids.length >= 2 && rng() < 0.5) { var t = M1; M1 = M2; M2 = t; }
    var dark = byL[0], light = byL[byL.length - 1];
    // racing line inks: the colours furthest from asphalt
    var lineC = cols.filter(function (c) { return c !== A; }).sort(function (a, b) { return cdist(b.rgb, A.rgb) - cdist(a.rgb, A.rgb); });
    return { cols: cols, G: G.hex, A: A.hex, T1: T1.hex, M1: M1.hex, M2: M2.hex, dark: dark.hex, light: light.hex,
      L: [(lineC[0] || G).hex, (lineC[1] || lineC[0] || G).hex, (lineC[2] || lineC[0] || G).hex], E: (cdist(G.rgb, A.rgb) > 60 ? G : (A === light ? dark : light)).hex };
  }

  /* ---------- template helpers (template space x in [-1,1], y in [-0.6,0.6], y down) ---------- */
  function chic(v, x, y, dir, ny, hw, dp, r) { // horizontal chicane along y heading dir (+1/-1), jog towards ny
    v.push([x - dir * hw, y, r], [x - dir * hw * 0.35, y + ny * dp, r], [x + dir * hw * 0.35, y + ny * dp, r], [x + dir * hw, y, r]);
  }
  function chicV(v, x, y, dir, nx, hw, dp, r) { v.push([x, y - dir * hw, r], [x + nx * dp, y - dir * hw * 0.35, r], [x + nx * dp, y + dir * hw * 0.35, r], [x, y + dir * hw, r]); }
  function wave(v, x0, y0, x1, y1, amp, halves, n) {
    var dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
    for (var k = 0; k <= n; k++) { var t = k / n, o = amp * Math.sin(PI * halves * t) * Math.pow(Math.sin(PI * t), 0.35); v.push([x0 + dx * t + nx * o, y0 + dy * t + ny * o, 0]); }
  }
  function J(rng, a, s) { return (rng() * 2 - 1) * a * s; }

  var TPL = {};
  TPL['temple-of-speed'] = function (rng, s) {
    var pr = rng.range(0.22, 0.32), cg = rng.range(0.26, 0.38), two = rng() < 0.5, c1 = rng.range(-0.38, -0.15) + J(rng, 0.03, s), v = [];
    v.push([0.97, 0.5, pr]);
    if (two) chic(v, c1 + 0.55, 0.5, -1, -1, 0.07, 0.06, 0.018);
    chic(v, c1, 0.5, -1, -1, 0.08, rng.range(0.06, 0.09), 0.018);
    v.push([-0.97, 0.5, cg], [-0.97, -0.5 + J(rng, 0.04, s), 0.14]);
    chic(v, rng.range(-0.55, -0.4), -0.5, 1, 1, 0.07, 0.07, 0.018);
    var lx = rng.range(-0.05, 0.1);
    v.push([lx, -0.52, 0.08], [lx + 0.14, -0.38 + J(rng, 0.03, s), 0.07]);
    var ax = rng.range(0.38, 0.5);
    v.push([ax, -0.38, 0.03], [ax + 0.06, -0.28, 0.03], [ax + 0.14, -0.28, 0.04], [0.97, -0.28 + J(rng, 0.04, s), 0.15]);
    return { v: v, wf: 1 };
  };
  TPL['figure-eight'] = function (rng, s) {
    var v = [], n = 260, aR = rng.range(0.95, 1.0), aL = rng.range(0.8, 0.95), b = rng.range(1.05, 1.25), ea = rng.range(0.035, 0.05) * (0.6 + 0.4 * s), hp = rng.range(0.12, 0.2);
    for (var k = 0; k < n; k++) {
      var t = k / n * TAU, st = Math.sin(t), x = st * (st > 0 ? aR : aL), y = b * st * Math.cos(t) * 0.5;
      if (st > 0) x += hp * Math.exp(-Math.pow((t - PI / 2) / 0.28, 2)) * 0.6;
      var dx = Math.cos(t) * (st > 0 ? aR : aL), dy = b * Math.cos(2 * t) * 0.5, dl = Math.hypot(dx, dy), nx = -dy / dl, ny = dx / dl;
      if (t > PI + 0.35 && t < PI + 1.45) { var u = (t - PI - 0.35) / 1.1, o = ea * Math.sin(u * PI * 5) * Math.sin(u * PI); x += nx * o; y += ny * o; }
      v.push([x, y, 0]);
    }
    return { v: v, wf: 1, cross: true };
  };
  TPL['harbour-street'] = function (rng, s) {
    var j = function (a) { return J(rng, a, s); }, v = [];
    v.push([-0.92, 0.5, 0.05], [-0.92, 0.02 + j(0.04), 0.04], [-0.62, 0.02, 0.03], [-0.58 + j(0.03), -0.5, 0.06], [-0.2 + j(0.04), -0.5, 0.05], [-0.12, -0.28, 0.03], [0.22, -0.28 + j(0.03), 0.03],
      [0.28, -0.52, 0.03], [0.4, -0.52, 0.035], [0.4, -0.1 + j(0.03), 0.03], [0.97, -0.1, 0.11], [0.97, 0.4, 0.09]);
    chic(v, rng.range(0.55, 0.7), 0.4, -1, -1, 0.06, 0.06, 0.016);
    v.push([0.2, 0.4, 0.03], [0.14, 0.52, 0.03]);
    chic(v, rng.range(-0.35, -0.15), 0.52, -1, -1, 0.06, 0.07, 0.016);
    return { v: v, wf: 0.95, water: [[-0.5, 0.1], [0.86, 0.1], [0.86, 0.3], [-0.5, 0.3]] };
  };
  TPL['elevation-roller'] = function (rng, s) {
    var j = function (a) { return J(rng, a, s); }, v = [];
    v.push([0.74, -0.56, 0.04], [0.9, -0.5, 0.04], [0.9, -0.02 + j(0.04), 0.07], [0.72, 0.1, 0.06], [0.62 + j(0.03), 0.28, 0.06]);
    v.push([-0.3, 0.52, 0.03], [-0.36, 0.44, 0.03], [-0.44, 0.44, 0.03], [-0.5, 0.52, 0.03]);
    v.push([-0.97, 0.52, 0.07], [-0.97, 0.05 + j(0.05), rng.range(0.16, 0.22)], [-0.62 + j(0.04), -0.3, 0.2], [-0.35, -0.52, rng.range(0.15, 0.22)], [0.3 + j(0.05), -0.42, 0.4]);
    v.push([0.46, -0.36, 0.025], [0.52, -0.26, 0.025], [0.6, -0.26, 0.025], [0.66, -0.2, 0.03]);
    return { v: v, wf: 1 };
  };
  TPL['flowing-esses'] = function (rng, s) {
    var v = [], amp = rng.range(0.05, 0.075), halves = rng.int(4, 6);
    v.push([0.97, 0.48, 0.16], [-0.25, 0.5, 0.03], [-0.3, 0.32, 0.03], [-0.55, 0.32, 0.035], [-0.6, 0.5, 0.03], [-0.97, 0.5, 0.12], [-0.97, -0.12 + J(rng, 0.05, s), 0.22]);
    wave(v, -0.72, -0.4, 0.08, -0.4 + J(rng, 0.04, s), amp, halves, 60);
    v.push([0.72, -0.52, 0.2], [0.97, -0.5, 0.12]);
    chicV(v, 0.97, rng.range(-0.05, 0.12), 1, -1, 0.06, 0.06, 0.018);
    return { v: v, wf: 1, runway: true };
  };
  TPL['bowl-stadium'] = function (rng, s) {
    var j = function (a) { return J(rng, a, s); }, br = rng.range(0.26, 0.32);
    var v = [[0.97, 0.52, br, 1], [0.97, -0.52, 0.2], [0.15 + j(0.05), -0.52, 0.05], [0.15, -0.15 + j(0.04), 0.05], [-0.3, -0.15, 0.05], [-0.3, -0.52, 0.05], [-0.97, -0.52, 0.12], [-0.97, 0.1 + j(0.04), 0.1], [-0.45 + j(0.04), 0.1, 0.05], [-0.45, 0.52, 0.05]];
    return { v: v, wf: 1, stadium: 0 };
  };
  TPL['desert-technical'] = function (rng, s) {
    var j = function (a) { return J(rng, a, s); };
    var v = [[-0.97, 0.52, 0.05], [0.97, 0.52, 0.03], [0.97, 0.36, 0.03], [0.55 + j(0.05), 0.36, 0.05], [0.55, 0.05 + j(0.04), 0.06], [0.97, 0.05, 0.08], [0.97, -0.52, 0.1],
      [0.3 + j(0.05), -0.52, 0.04], [0.3, -0.2 + j(0.04), 0.04], [-0.2 + j(0.05), -0.2, rng.range(0.04, 0.09)], [-0.2, -0.52, 0.04], [-0.97, -0.52, 0.06], [-0.97, -0.1, 0.05], [-0.45 + j(0.05), -0.1, 0.04], [-0.45, 0.22, 0.04], [-0.97, 0.22, 0.06]];
    return { v: v, wf: 1, desert: true };
  };
  function radial(rng, s, M, harm, ax, ay, dents) {
    var ph = [], k, v = [];
    for (k = 0; k < harm.length; k++) ph.push(rng() * TAU);
    for (var i = 0; i < M; i++) {
      var t = i / M * TAU, r = 1;
      for (k = 0; k < harm.length; k++) r += harm[k][1] * (0.5 + 0.5 * s) * Math.cos(harm[k][0] * t + ph[k]);
      dents.forEach(function (d) { var dd = Math.atan2(Math.sin(t - d[0]), Math.cos(t - d[0])); r -= d[1] * Math.exp(-dd * dd / (d[2] * d[2])); });
      v.push([ax * r * Math.cos(t), ay * r * Math.sin(t), 0]);
    }
    return v;
  }
  function flatten(v, i0, len) { var n = v.length, a = v[i0 % n], b = v[(i0 + len) % n]; for (var k = 1; k < len; k++) { var t = k / len, q = v[(i0 + k) % n]; q[0] = a[0] + (b[0] - a[0]) * t; q[1] = a[1] + (b[1] - a[1]) * t; } }
  TPL['coastal-banking'] = function (rng, s) {
    var tz = rng.range(0, TAU), v = radial(rng, s, 120, [[2, 0.1], [3, 0.07]], 0.9, 0.55, [[tz, 0.42, 0.13]]);
    var st = Math.floor(rng.range(0, 120)); flatten(v, (Math.round((tz / TAU) * 120) + 30) % 120, 26);
    return { v: v, wf: 1, coast: true, bankTop: 2 };
  };
  TPL['technical-ribbon'] = function (rng, s) {
    var v = [], y0 = -0.42, y1 = -0.1 + J(rng, 0.03, s), y2 = 0.22 + J(rng, 0.03, s), a = rng.range(0.035, 0.05);
    v.push([-0.97, -0.42, 0.1]); wave(v, -0.7, y0, 0.55, y0, a, rng.int(3, 5), 50); v.push([0.8, y0, 0.12], [0.8, y1, 0.12]);
    wave(v, 0.55, y1, -0.55, y1, a, rng.int(3, 5), 50); v.push([-0.8, y1, 0.12], [-0.8, y2, 0.12]);
    wave(v, -0.55, y2, 0.6, y2, a, rng.int(2, 4), 50); v.push([0.97, y2, 0.1], [0.97, 0.52, 0.1]);
    chic(v, rng.range(0.1, 0.4), 0.52, -1, -1, 0.07, 0.06, 0.02); v.push([-0.97, 0.52, 0.1]);
    return { v: v, wf: 0.9 };
  };
  TPL['island-parkland'] = function (rng, s) {
    var v = [[-0.97, 0.05, 0.07], [-0.75, -0.28 + J(rng, 0.04, s), 0.2], [0.75, -0.3, 0.3], [0.98, -0.22, 0.04], [0.96, -0.06, 0.04]];
    chic(v, rng.range(0.45, 0.6), 0.02, -1, 1, 0.06, 0.06, 0.018);
    v.push([0.1, 0.06, 0.2]);
    chic(v, rng.range(-0.3, -0.1), 0.14, -1, -1, 0.06, 0.06, 0.018);
    v.push([-0.62, 0.22, 0.04], [-0.7, 0.3, 0.03]);
    return { v: v, wf: 1, island: true };
  };
  TPL['snail-switchback'] = function (rng, s) {
    var v = [], cx = 0.6, cy = -0.22, R0 = rng.range(0.3, 0.34), R1 = rng.range(0.1, 0.13), th = rng.range(1.4, 1.55) * PI;
    v.push([-0.97, 0.5, 0.08], [-0.97, -0.54, 0.1], [cx - 0.1, -0.54 + (0.32 - R0) * 0 + (cy - R0 + 0.54) * 0, 0]);
    for (var k = 0; k <= 40; k++) { var t = k / 40, a = -PI / 2 + th * t, r = R0 + (R1 - R0) * t; v.push([cx + r * Math.cos(a), cy + r * Math.sin(a), 0]); }
    v.push([cx - R1 - 0.02, -0.32, 0.04], [-0.45 + J(rng, 0.05, s), -0.32, 0.05], [-0.45, 0.1, 0.05], [0.95, 0.1, 0.2, 1], [0.95, 0.5, 0.2, 1]);
    return { v: v, wf: 0.95 };
  };
  TPL['historic-ring'] = function (rng, s) {
    var tc = rng.range(0, TAU), v = radial(rng, s, 160, [[2, 0.09], [3, 0.08], [5, 0.05], [7, 0.035], [11, 0.022], [13, 0.018], [17, 0.012]], 0.92, 0.56, [[tc, 0.3, 0.07]]);
    flatten(v, (Math.round(tc / TAU * 160) + 50) % 160, 22);
    return { v: v, wf: 0.82, forest: true, bankTop: 1 };
  };

  /* ---------- geometry ---------- */
  function fillet(V) {
    var n = V.length, out = [], arcs = [];
    for (var i = 0; i < n; i++) {
      var p = V[(i - 1 + n) % n], v = V[i], q = V[(i + 1) % n];
      var ax = p[0] - v[0], ay = p[1] - v[1], la = Math.hypot(ax, ay), bx = q[0] - v[0], by = q[1] - v[1], lb = Math.hypot(bx, by);
      if (la < 1e-9 || lb < 1e-9) continue;
      ax /= la; ay /= la; bx /= lb; by /= lb;
      var th = Math.acos(clamp(ax * bx + ay * by, -1, 1));
      if (!v[2] || th > PI - 0.01 || th < 0.02) { out.push([v[0], v[1]]); continue; }
      var t = v[2] / Math.tan(th / 2), tm = 0.5 * Math.min(la, lb); if (t > tm) t = tm;
      var r = t * Math.tan(th / 2), sx = ax + bx, sy = ay + by, sl = Math.hypot(sx, sy), d = r / Math.sin(th / 2);
      var cx = v[0] + sx / sl * d, cy = v[1] + sy / sl * d, t1x = v[0] + ax * t, t1y = v[1] + ay * t, t2x = v[0] + bx * t, t2y = v[1] + by * t;
      var a0 = Math.atan2(t1y - cy, t1x - cx), a1 = Math.atan2(t2y - cy, t2x - cx), da = a1 - a0;
      while (da > PI) da -= TAU; while (da < -PI) da += TAU;
      var st = Math.max(3, Math.ceil(Math.abs(da) / 0.06));
      for (var k = 0; k <= st; k++) out.push([cx + r * Math.cos(a0 + da * k / st), cy + r * Math.sin(a0 + da * k / st)]);
      arcs.push({ cx: cx, cy: cy, r: r, a0: a0, da: da, flag: v[3] });
    }
    return { pts: out, arcs: arcs };
  }
  function resample(P, N) {
    var n = P.length, cum = [0], i;
    for (i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(P[i % n][0] - P[i - 1][0], P[i % n][1] - P[i - 1][1]));
    var L = cum[n], out = [], j = 0;
    for (i = 0; i < N; i++) { var s = i / N * L; while (cum[j + 1] < s) j++; var t = (s - cum[j]) / ((cum[j + 1] - cum[j]) || 1), a = P[j], b = P[(j + 1) % n]; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    return { P: out, L: L };
  }
  function smooth(P, k) {
    var n = P.length, out = P;
    for (var pass = 0; pass < 2; pass++) {
      var o = [];
      for (var i = 0; i < n; i++) { var sx = 0, sy = 0; for (var d = -k; d <= k; d++) { var q = out[(i + d + n) % n]; sx += q[0]; sy += q[1]; } o.push([sx / (2 * k + 1), sy / (2 * k + 1)]); }
      out = o;
    }
    return out;
  }
  function bbox(P) { var a = 1e9, b = 1e9, c = -1e9, d = -1e9; P.forEach(function (p) { if (p[0] < a) a = p[0]; if (p[1] < b) b = p[1]; if (p[0] > c) c = p[0]; if (p[1] > d) d = p[1]; }); return [a, b, c, d]; }
  function segX(a, b, c, d) {
    var r1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), r2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    var r3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]), r4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
    return r1 * r2 < 0 && r3 * r4 < 0;
  }
  function validate(P, minC, cross) {
    var n = P.length, cum = [0], i, j;
    for (i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    var L = cum[n - 1] + Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]), X = [];
    for (i = 0; i < n; i++) for (j = i + 2; j < n; j++) { if (i === 0 && j === n - 1) continue; if (segX(P[i], P[(i + 1) % n], P[j], P[(j + 1) % n])) X.push([i, j]); }
    if (!cross && X.length) return null;
    var cp = null;
    if (cross) {
      if (X.length !== 1) return null;
      var a = P[X[0][0]], b = P[X[0][0] + 1], c = P[X[0][1]], d = P[(X[0][1] + 1) % n];
      var ang = Math.abs(Math.atan2((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]), (b[0] - a[0]) * (d[0] - c[0]) + (b[1] - a[1]) * (d[1] - c[1])));
      if (ang < 0.7 || ang > PI - 0.7) return null;
      cp = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2];
    }
    var m2 = minC * minC, skip = minC * 3.2, R2 = Math.pow(minC * 3, 2);
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var ad = cum[j] - cum[i]; ad = Math.min(ad, L - ad); if (ad < skip) continue;
      var dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1]; if (dx * dx + dy * dy >= m2) continue;
      if (cp) { var e1 = Math.pow(P[i][0] - cp[0], 2) + Math.pow(P[i][1] - cp[1], 2), e2 = Math.pow(P[j][0] - cp[0], 2) + Math.pow(P[j][1] - cp[1], 2); if (e1 < R2 && e2 < R2) continue; }
      return null;
    }
    return { cp: cp, X: X };
  }

  function build(fam, rng, PW, PH, W0) {
    var portrait = PH > PW * 1.02, fx = rng() < 0.5 ? -1 : 1, fy = rng() < 0.5 ? -1 : 1, res = null, tpl, last;
    function M(p) { var x = p[0], y = p[1]; if (portrait) { var t = x; x = -y; y = t; } return [x * fx, y * fy]; }
    for (var att = 0; att < 8 && !res; att++) {
      var s = att < 6 ? Math.pow(0.75, att) : 0;
      tpl = TPL[fam.id](rng, s);
      var w = W0 * tpl.wf, sh = w * 0.3, pad = w + sh + 0.06, minC = 2 * (w + sh) + 0.014;
      var tv = tpl.v.map(function (p) { var q = M(p); return [q[0], q[1], p[2], p[3]]; });
      var b0 = bbox(fillet(tv).pts), aw = PW - 2 * pad, ah = PH - 2 * pad;
      var sx = aw / (b0[2] - b0[0]), sy = ah / (b0[3] - b0[1]), sm = Math.min(sx, sy); sx = Math.min(sx, sm * 1.35); sy = Math.min(sy, sm * 1.35);
      var cx = (b0[0] + b0[2]) / 2, cy = (b0[1] + b0[3]) / 2, rs = Math.sqrt(sx * sy);
      var v2 = tv.map(function (p) { return [(p[0] - cx) * sx, (p[1] - cy) * sy, p[2] * rs, p[3]]; });
      var f = fillet(v2), b1 = bbox(f.pts), k = Math.min(1, aw / (b1[2] - b1[0]), ah / (b1[3] - b1[1])), ox = PW / 2 - k * (b1[0] + b1[2]) / 2, oy = PH / 2 - k * (b1[1] + b1[3]) / 2;
      var T = (function (cx, cy, sx, sy, k, ox, oy) { return function (p) { var q = M(p); return [ox + k * (q[0] - cx) * sx, oy + k * (q[1] - cy) * sy]; }; })(cx, cy, sx, sy, k, ox, oy);
      var pts = f.pts.map(function (p) { return [ox + p[0] * k, oy + p[1] * k]; });
      f.arcs.forEach(function (a) { a.cx = ox + a.cx * k; a.cy = oy + a.cy * k; a.r *= k; });
      var rr = resample(pts, 400), Pc = smooth(rr.P, 1), vr = validate(Pc, minC, !!tpl.cross);
      last = { pts: pts, arcs: f.arcs, T: T, tpl: tpl, w: w, sh: sh, audit: att };
      if (vr) { res = last; res.cp = vr.cp; }
    }
    if (!res) { res = last; res.audit = 'fallback'; }
    var r0 = resample(res.pts, 2000), N = clamp(Math.round(r0.L / 0.0022), 1600, 5200), r1 = resample(res.pts, N);
    res.P = smooth(r1.P, Math.max(1, Math.round(0.004 / (r1.L / N)))); res.L = r1.L; res.N = N;
    return res;
  }

  function analyse(P, L) {
    var n = P.length, ds = L / n, tx = new Float64Array(n), ty = new Float64Array(n), k = new Float64Array(n), i;
    for (i = 0; i < n; i++) { var a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; tx[i] = dx / l; ty[i] = dy / l;
      var ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1]; k[i] = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) / ds; }
    function box(arr, win) { var h = Math.max(1, Math.round(win / ds)), o = new Float64Array(n), s = 0, j; for (j = -h; j <= h; j++) s += arr[(j + n) % n]; for (j = 0; j < n; j++) { o[j] = s / (2 * h + 1); s += arr[(j + h + 1) % n] - arr[(j - h + n) % n]; } return o; }
    var ks = box(k, 0.01), km = box(k, 0.03), kw = box(box(k, 0.07), 0.07);
    var area = 0; for (i = 0; i < n; i++) { var p = P[i], q = P[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    // corners
    var kc = 1 / 0.22, corners = [], inC = false, cs = 0;
    var start = 0; for (i = 0; i < n; i++) if (Math.abs(ks[i]) < kc) { start = i; break; }
    for (var m = 0; m <= n; m++) { i = (start + m) % n; var on = m < n && Math.abs(ks[i]) > kc;
      if (on && !inC) { inC = true; cs = m; } else if (!on && inC) { inC = false; corners.push([cs, m - 1]); } }
    var C = [];
    corners.forEach(function (c) {
      var turn = 0, mx = 0, ai = c[0], sg = 0;
      for (var q = c[0]; q <= c[1]; q++) { var ii = (start + q) % n; turn += ks[ii] * ds; if (Math.abs(ks[ii]) > mx) { mx = Math.abs(ks[ii]); } }
      var hi = []; for (q = c[0]; q <= c[1]; q++) if (Math.abs(ks[(start + q) % n]) > mx * 0.9) hi.push(q);
      ai = hi[Math.floor(hi.length / 2)];
      if (Math.abs(turn) < 0.35) return;
      C.push({ s: start + c[0], e: start + c[1], a: start + ai, sg: turn > 0 ? 1 : -1, turn: turn, rmin: 1 / mx });
    });
    // straights
    var S = [], run = -1; start = 0; for (i = 0; i < n; i++) if (Math.abs(ks[i]) > 1 / 1.2) { start = i; break; }
    for (m = 0; m <= n; m++) { i = (start + m) % n; var st = m < n && Math.abs(ks[i]) < 1 / 1.2;
      if (st && run < 0) run = m; else if (!st && run >= 0) { if ((m - run) * ds > 0.16) S.push({ s: start + run, e: start + m - 1, len: (m - run) * ds }); run = -1; } }
    S.sort(function (a, b) { return b.len - a.len; });
    // lap simulation
    var v = new Float64Array(n), aL = 0.5, acc = 0.9, brk = 2.4;
    for (i = 0; i < n; i++) v[i] = Math.min(1, Math.sqrt(aL / Math.max(1e-6, Math.abs(km[i]))));
    var vf = Float64Array.from(v), vb = Float64Array.from(v);
    for (var rep = 0; rep < 2; rep++) for (i = 0; i < n; i++) { var pi = (i - 1 + n) % n; vf[i] = Math.min(vf[i], Math.sqrt(vf[pi] * vf[pi] + 2 * acc * ds)); }
    for (rep = 0; rep < 2; rep++) for (i = n - 1; i >= 0; i--) { var ni = (i + 1) % n; vb[i] = Math.min(vb[i], Math.sqrt(vb[ni] * vb[ni] + 2 * brk * ds)); }
    var spd = new Uint8Array(n), vv = new Float64Array(n);
    for (i = 0; i < n; i++) { vv[i] = Math.min(vf[i], vb[i]); spd[i] = vb[i] < vf[i] - 0.01 ? 2 : vv[i] > 0.8 ? 0 : 1; }
    return { n: n, ds: ds, tx: tx, ty: ty, ks: ks, km: km, kw: kw, orient: area > 0 ? 1 : -1, C: C, S: S, v: vv, spd: spd };
  }

  /* ---------- topo field ---------- */
  function topo(ctx, X, PW, PH, rng, levels, cols, lw, hills) {
    var cell = 0.008, nx = Math.ceil(PW / cell) + 1, ny = Math.ceil(PH / cell) + 1, Hh = [], i, j, f = new Float32Array(nx * ny);
    for (i = 0; i < hills; i++) Hh.push([rng() * PW, rng() * PH, rng.range(0.12, 0.38), rng.range(0.4, 1) * (rng() < 0.25 ? -1 : 1)]);
    var p1 = rng() * TAU, p2 = rng() * TAU, mn = 1e9, mx = -1e9;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var x = i * cell, y = j * cell, s = 0.12 * Math.sin(x * 5.1 + p1) * Math.cos(y * 4.3 + p2);
      for (var h = 0; h < Hh.length; h++) { var dx = x - Hh[h][0], dy = y - Hh[h][1]; s += Hh[h][3] * Math.exp(-(dx * dx + dy * dy) / (Hh[h][2] * Hh[h][2])); }
      f[j * nx + i] = s; if (s < mn) mn = s; if (s > mx) mx = s;
    }
    for (var l = 1; l <= levels; l++) {
      var iso = mn + (mx - mn) * l / (levels + 1);
      ctx.beginPath();
      for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
        var a = f[j * nx + i], b = f[j * nx + i + 1], c = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
        var code = (a > iso ? 1 : 0) | (b > iso ? 2 : 0) | (c > iso ? 4 : 0) | (d > iso ? 8 : 0); if (code === 0 || code === 15) continue;
        var x0 = i * cell, y0 = j * cell, e = [];
        var T = function (p, q) { return (iso - p) / (q - p); };
        var top = [x0 + cell * T(a, b), y0], rgt = [x0 + cell, y0 + cell * T(b, c)], bot = [x0 + cell * T(d, c), y0 + cell], lft = [x0, y0 + cell * T(a, d)];
        var segs = { 1: [lft, top], 2: [top, rgt], 3: [lft, rgt], 4: [rgt, bot], 5: [lft, top, rgt, bot], 6: [top, bot], 7: [lft, bot], 8: [lft, bot], 9: [top, bot], 10: [top, rgt, lft, bot], 11: [rgt, bot], 12: [lft, rgt], 13: [top, rgt], 14: [lft, top] }[code];
        for (var q = 0; q < segs.length; q += 2) { ctx.moveTo(X(segs[q][0]), Y(segs[q][1])); ctx.lineTo(X(segs[q + 1][0]), Y(segs[q + 1][1])); }
      }
      ctx.strokeStyle = cols[l % 4 === 0 ? 1 : 0]; ctx.lineWidth = lw * (l % 4 === 0 ? 2 : 1); ctx.stroke();
    }
    function Y(v) { return X.y(v); }
  }

  /* ---------- print grain ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x9e3779b9 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } d[k + 3] = 255; } }
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f2ede3', '#1c1c1c', '#e63b2e', '#f2b705', '#1f5fa8'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), fam = null, i, j;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = weighted(rng, FAMILIES); if (!fam) fam = famPick;
    var chroma = chromaCandidate(palette), u = rng();
    var ed = chroma ? (u < 0.36 ? 'paper' : u < 0.68 ? 'blueprint' : 'chroma') : (u < 0.55 ? 'paper' : 'blueprint');
    var R = roles(palette, rng, ed, chroma);
    var m = Math.round(S * 0.05), U = S - 2 * m, ar = Math.round(W / H * 1000) / 1000, PW = ar >= 1 ? ar * (1 + 0) : 1, PH = ar >= 1 ? 1 : 1 / ar;
    // panel units: panel short side = 1 (aspect from the canvas ratio, resolution independent)
    var px0 = m, py0 = m, Ux = (W - 2 * m) / PW, Uy = (H - 2 * m) / PH;
    var X = function (x) { return px0 + x * Ux; }; X.y = function (y) { return py0 + y * Uy; };
    var Y = X.y, UU = (Ux + Uy) / 2;
    var c = build(fam, rng, PW, PH, 0.0135), P = c.P, n = c.N, w = c.w, sh = c.sh, kw = w * 0.42;
    var A = analyse(P, c.L), ds = A.ds;
    var ptx = function (i, off) { i = ((i % n) + n) % n; return [P[i][0] - A.ty[i] * off, P[i][1] + A.tx[i] * off]; }; // offset along left normal (y-down screen: n=(-ty,tx))
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = R.G; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(px0, py0, W - 2 * m, H - 2 * m); ctx.clip();
    var hair = Math.max(1, UU * 0.0016), T = c.T, tpl = c.tpl;
    function poly(pts, col) { ctx.beginPath(); pts.forEach(function (p, k) { if (k) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    function trackPath(i0, i1) { ctx.beginPath(); for (var k = i0; k <= i1; k++) { var p = P[((k % n) + n) % n]; if (k === i0) ctx.moveTo(X(p[0]), Y(p[1])); else ctx.lineTo(X(p[0]), Y(p[1])); } }
    function loopPath() { trackPath(0, n - 1); ctx.closePath(); }
    function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(X(x), Y(y), r * UU, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
    function line(a, b, col, lw) { ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
    var gridC = R.T1, info = '';

    /* ---- terrain ---- */
    var fid = fam.id;
    if (fid === 'elevation-roller' || fid === 'historic-ring') {
      if (fid === 'historic-ring') { for (i = 0; i < 520; i++) disc(rng() * PW, rng() * PH, rng.range(0.004, 0.009), R.T1); }
      topo(ctx, X, PW, PH, rng, fid === 'historic-ring' ? 10 : 16, [R.T1, R.M2], hair, 7);
    } else if (fid === 'harbour-street') {
      var cs = 0.075, st = 0.016;
      for (var gx = 0; gx < PW; gx += cs) for (var gy = 0; gy < PH; gy += cs) { var bw = cs * rng.range(0.5, 1) - st; if (rng() < 0.85) { ctx.fillStyle = rng() < 0.12 ? R.M2 : R.T1; ctx.fillRect(X(gx + st / 2), Y(gy + st / 2), bw * Ux, (cs - st) * Uy); } }
      var wp = tpl.water.map(T); poly(wp, R.M1);
      ctx.strokeStyle = R.G; ctx.lineWidth = hair * 2; ctx.stroke();
      var e0 = wp[0], e1 = wp[1], ex = e1[0] - e0[0], ey = e1[1] - e0[1], el = Math.hypot(ex, ey), nx = -ey / el, ny = ex / el, h4 = Math.hypot(wp[3][0] - e0[0], wp[3][1] - e0[1]);
      if ((wp[3][0] - e0[0]) * nx + (wp[3][1] - e0[1]) * ny < 0) { nx = -nx; ny = -ny; }
      for (i = 1; i < 12; i++) { var t = i / 12, bx = e0[0] + ex * t, by = e0[1] + ey * t, pl = h4 * rng.range(0.25, 0.45); line([bx, by], [bx + nx * pl, by + ny * pl], R.G, hair * 2.2);
        for (j = 0; j < 3; j++) { if (rng() < 0.6) disc(bx + nx * pl * (0.3 + j * 0.25) + ex / el * 0.01, by + ny * pl * (0.3 + j * 0.25) + ey / el * 0.01, 0.0045, R.light === R.M1 ? R.dark : R.light); } }
      info = 'harbour';
    } else if (fid === 'desert-technical') {
      for (i = 0; i < 46; i++) { var yy = i / 45 * (PH + 0.2) - 0.1, ph = rng() * TAU; ctx.beginPath(); for (j = 0; j <= 60; j++) { var xx = j / 60 * PW; ctx[j ? 'lineTo' : 'moveTo'](X(xx), Y(yy + 0.012 * Math.sin(xx * 9 + ph))); } ctx.strokeStyle = R.T1; ctx.lineWidth = hair; ctx.stroke(); }
    } else if (fid === 'bowl-stadium' || fid === 'technical-ribbon') {
      loopPath(); ctx.fillStyle = R.T1; ctx.fill();
      if (fid === 'bowl-stadium') { var arc = c.arcs.filter(function (a) { return a.flag; })[0] || c.arcs[0];
        for (j = 0; j < 7; j++) { var rr = arc.r - w - sh - 0.02 - j * 0.016; if (rr < 0.02) break; ctx.beginPath(); ctx.arc(X(arc.cx), Y(arc.cy), rr * UU, arc.a0 - 0.5 * Math.sign(arc.da), arc.a0 + arc.da + 0.5 * Math.sign(arc.da), arc.da < 0); ctx.strokeStyle = j % 2 ? R.M2 : R.G; ctx.lineWidth = 0.011 * UU; ctx.lineCap = 'butt'; ctx.stroke(); }
        for (j = 0; j <= 10; j++) { var aa = arc.a0 - 0.5 * Math.sign(arc.da) + (arc.da + Math.sign(arc.da)) * j / 10; line([arc.cx + Math.cos(aa) * 0.02, arc.cy + Math.sin(aa) * 0.02], [arc.cx + Math.cos(aa) * (arc.r - w - sh - 0.01), arc.cy + Math.sin(aa) * (arc.r - w - sh - 0.01)], R.T1, hair * 1.5); }
        ctx.lineCap = 'round'; }
      else { for (i = 0; i < 260; i++) disc(rng() * PW, rng() * PH, 0.003, R.M2); }
    } else if (fid === 'flowing-esses') {
      var cxr = PW / 2, cyr = PH / 2, a0 = rng() * PI;
      for (j = 0; j < 3; j++) { var an = a0 + j * PI / 3, Lr = Math.max(PW, PH) * 0.9, rw = 0.07, ux = Math.cos(an), uy = Math.sin(an), vx = -uy, vy = ux, oo = rng.range(-0.18, 0.18);
        var ccx = cxr + vx * oo, ccy = cyr + vy * oo; poly([[ccx - ux * Lr - vx * rw, ccy - uy * Lr - vy * rw], [ccx + ux * Lr - vx * rw, ccy + uy * Lr - vy * rw], [ccx + ux * Lr + vx * rw, ccy + uy * Lr + vy * rw], [ccx - ux * Lr + vx * rw, ccy - uy * Lr + vy * rw]], R.T1);
        for (i = -40; i < 40; i++) { var q0 = [ccx + ux * i * 0.04, ccy + uy * i * 0.04]; line(q0, [q0[0] + ux * 0.018, q0[1] + uy * 0.018], R.G, hair * 1.6); } }
    } else if (fid === 'coastal-banking' || fid === 'island-parkland') {
      if (fid === 'island-parkland') { ctx.fillStyle = R.T1; ctx.fillRect(0, 0, W, H);
        loopPath(); ctx.strokeStyle = R.G; ctx.lineWidth = 0.17 * UU; ctx.stroke(); ctx.strokeStyle = R.M2; ctx.lineWidth = 0.15 * UU; ctx.stroke(); ctx.strokeStyle = R.G; ctx.lineWidth = 0.13 * UU; ctx.stroke(); ctx.fillStyle = R.G; ctx.fill();
        for (i = 0; i < 320; i++) disc(rng() * PW, rng() * PH, rng.range(0.003, 0.007), R.M2);
        for (i = 0; i < 26; i++) { var yy2 = rng() * PH, xx2 = rng() * PW; line([xx2, yy2], [xx2 + 0.03, yy2], R.G, hair); }
      } else {
        topo(ctx, X, PW, PH, rng, 9, [R.T1, R.M2], hair, 5);
        var side = rng() < 0.5 ? -1 : 1, bb = bbox(P), sea = PH >= PW ? [[0, side < 0 ? bb[1] - 0.03 : bb[3] + 0.03]] : null;
        ctx.beginPath(); var co = [];
        if (PW >= PH) { var xe = side < 0 ? bb[0] - 0.03 : bb[2] + 0.03; for (j = 0; j <= 40; j++) { var yy3 = j / 40 * PH; co.push([xe + side * (0.02 * Math.sin(yy3 * 8)), yy3]); } co.push([side < 0 ? -1 : PW + 1, PH + 1], [side < 0 ? -1 : PW + 1, -1]); }
        else { var ye = side < 0 ? bb[1] - 0.03 : bb[3] + 0.03; for (j = 0; j <= 40; j++) { var xx3 = j / 40 * PW; co.push([xx3, ye + side * (0.02 * Math.sin(xx3 * 8))]); } co.push([PW + 1, side < 0 ? -1 : PH + 1], [-1, side < 0 ? -1 : PH + 1]); }
        poly(co, R.M1); for (j = 1; j < 5; j++) { ctx.beginPath(); co.slice(0, 41).forEach(function (p, k) { var q = PW >= PH ? [p[0] + side * j * 0.022, p[1]] : [p[0], p[1] + side * j * 0.022]; ctx[k ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1])); }); ctx.strokeStyle = R.G; ctx.lineWidth = hair; ctx.stroke(); }
      }
    } else { // temple-of-speed, figure-eight, snail: parkland / speedway geometry
      if (!tpl.cross) { loopPath(); ctx.fillStyle = R.T1; ctx.fill(); }
      for (i = 0; i < (tpl.cross ? 280 : 160); i++) disc(rng() * PW, rng() * PH, rng.range(0.003, 0.006), tpl.cross ? R.T1 : R.M2);
    }
    // FIA coordinate grid
    ctx.globalAlpha = 0.5; ctx.beginPath();
    for (var gx2 = PW / 2 % 0.1; gx2 < PW; gx2 += 0.1) { ctx.moveTo(X(gx2), Y(0)); ctx.lineTo(X(gx2), Y(PH)); }
    for (var gy2 = PH / 2 % 0.1; gy2 < PH; gy2 += 0.1) { ctx.moveTo(X(0), Y(gy2)); ctx.lineTo(X(PW), Y(gy2)); }
    ctx.strokeStyle = fid === 'island-parkland' ? R.G : gridC; ctx.lineWidth = hair * 0.8; ctx.stroke(); ctx.globalAlpha = 1;

    /* ---- runoff on the outside of corners ---- */
    var desert = !!tpl.desert;
    function band(i0, i1, d0, dfun, cols, stripe) {
      var segs = [[], []];
      for (var k = i0; k < i1; k++) {
        var t0 = (k - i0) / (i1 - i0), t1 = (k + 1 - i0) / (i1 - i0), col = stripe ? ((Math.floor(k * ds / stripe) % 2) + 2) % 2 : 0;
        segs[col].push([ptx(k, d0[0]), ptx(k + 1, d0[0]), ptx(k + 1, d0[1] * dfun(t1)), ptx(k, d0[1] * dfun(t0))]);
      }
      segs.forEach(function (sg, ci) { if (!sg.length) return; ctx.beginPath(); sg.forEach(function (q) { ctx.moveTo(X(q[0][0]), Y(q[0][1])); for (var z = 1; z < 4; z++) ctx.lineTo(X(q[z][0]), Y(q[z][1])); ctx.closePath(); }); ctx.fillStyle = cols[ci]; ctx.fill(); });
    }
    A.C.forEach(function (cr) {
      if (Math.abs(cr.turn) < 0.6 || cr.rmin > 0.3) return;
      var side = -cr.sg, va = A.v[cr.a % n], depth = (desert ? 0.05 : 0.022) + 0.04 * va, e = Math.round(0.02 / ds), i0 = cr.s - e, i1 = cr.e + Math.round(0.05 / ds);
      var prof = function (t) { return Math.pow(Math.max(0, Math.sin(PI * t)), 0.35); };
      var base = w + sh, f1 = function (t) { return (base + depth * prof(t)) / base; };
      band(i0, i1, [side * base, side * base], f1, [R.M2, R.M2], 0);
      var f2 = function (t) { return (base + depth * (desert ? 1 : 0.45) * prof(t)) / base; };
      band(i0, i1, [side * base, side * base], f2, desert ? [R.M1, R.G] : [R.T1, R.M1], 0.012);
    });

    /* ---- pit lane ---- */
    var ms = A.S[0] || { s: 0, e: Math.round(n * 0.1), len: 0.2 }, mlen = ms.e - ms.s, pit = null;
    function pitPts(sideS, f0, f1) {
      var a = ms.s + Math.round(mlen * f0), b = ms.s + Math.round(mlen * f1), pts = [], dp = w + sh + 0.012 + w * 0.5, rmp = Math.max(4, Math.round((b - a) * 0.18));
      for (var k = a; k <= b; k++) { var t = Math.min(1, (k - a) / rmp, (b - k) / rmp), sm = t * t * (3 - 2 * t); pts.push({ k: k, o: sideS * dp * sm, full: t >= 1 }); }
      return pts;
    }
    function pitOK(pts) {
      var lim = (w + sh + w * 0.5 + 0.006); lim *= lim;
      for (var q = 0; q < pts.length; q += 3) { var p = ptx(pts[q].k, pts[q].o); for (var k = 0; k < n; k += 2) { var dk = ((k - pts[q].k) % n + n) % n; if (dk < (mlen + 60) || dk > n - 60 - mlen) continue; var dx = P[k][0] - p[0], dy = P[k][1] - p[1]; if (dx * dx + dy * dy < lim) return false; } }
      return true;
    }
    var tries = [[A.orient, 0.06, 0.94], [-A.orient, 0.06, 0.94], [A.orient, 0.2, 0.8], [-A.orient, 0.2, 0.8]];
    for (i = 0; i < tries.length && !pit; i++) { var pp = pitPts(tries[i][0], tries[i][1], tries[i][2]); if (pitOK(pp)) pit = { pts: pp, side: tries[i][0] }; }
    if (pit) {
      ctx.beginPath(); pit.pts.forEach(function (q, k) { var p = ptx(q.k, q.o); ctx[k ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); });
      ctx.strokeStyle = R.E; ctx.lineWidth = (w * 1.0 + sh) * UU; ctx.stroke(); ctx.strokeStyle = R.A; ctx.lineWidth = w * 1.0 * UU; ctx.stroke();
      var full = pit.pts.filter(function (q) { return q.full; });
      if (full.length > 4) {
        var dp2 = w + sh + 0.012 + w * 0.5, gstep = Math.max(1, Math.round(0.011 / ds));
        ctx.beginPath(); full.forEach(function (q, k) { var p = ptx(q.k, pit.side * (w + sh + 0.006)); ctx[k ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); }); ctx.strokeStyle = R.M1; ctx.lineWidth = Math.max(1, 0.003 * UU); ctx.lineCap = 'butt'; ctx.stroke();
        var gb = full.map(function (q) { return ptx(q.k, pit.side * (dp2 + w * 0.5 + 0.004)); }), gt = full.map(function (q) { return ptx(q.k, pit.side * (dp2 + w * 0.5 + 0.02)); }).reverse();
        poly(gb.concat(gt), R.M1);
        for (j = 0; j < full.length; j += gstep) line(ptx(full[j].k, pit.side * (dp2 + w * 0.5 + 0.004)), ptx(full[j].k, pit.side * (dp2 + w * 0.5 + 0.02)), R.G, Math.max(1, 0.0016 * UU));
        ctx.lineCap = 'round';
      }
    }

    /* ---- track ribbon ---- */
    function ribbon(i0, i1, closed, cap) {
      ctx.lineCap = cap || 'round';
      var go = function () { if (closed) loopPath(); else trackPath(i0, i1); };
      go(); ctx.strokeStyle = R.M1; ctx.lineWidth = 2 * (w + sh) * UU; ctx.stroke();
      go(); ctx.strokeStyle = R.E; ctx.lineWidth = 2 * (w + sh * 0.45) * UU; ctx.stroke();
      go(); ctx.strokeStyle = R.A; ctx.lineWidth = 2 * w * UU; ctx.stroke();
      ctx.lineCap = 'round';
    }
    ribbon(0, n - 1, true);
    // banking striations
    var banks = A.C.slice().sort(function (a, b) { return a.rmin - b.rmin; }).slice(0, tpl.bankTop || 0);
    if (fid === 'coastal-banking') banks = A.C.slice().sort(function (a, b) { return Math.abs(b.turn) - Math.abs(a.turn); }).slice(0, 2);
    if (fid === 'snail-switchback') banks = A.C.slice().sort(function (a, b) { return b.rmin - a.rmin; }).slice(0, 1);
    banks.forEach(function (cr) { var stp = Math.max(1, Math.round(0.0075 / ds)); ctx.beginPath(); for (var k = cr.s; k <= cr.e; k += stp) { var a = ptx(k, -w * 0.92), b = ptx(k, w * 0.92); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); } ctx.strokeStyle = R.T1 === R.A ? R.M2 : R.T1; ctx.lineWidth = Math.max(1, 0.0018 * UU); ctx.stroke(); });
    /* ---- kerbs ---- */
    var kl = 0.009;
    A.C.forEach(function (cr) {
      var span = cr.e - cr.s, ka = Math.max(Math.round(span * 0.35), Math.round(0.015 / ds));
      band(cr.a - ka, cr.a + ka, [cr.sg * w, cr.sg * w], function () { return (w + kw) / w; }, [R.L[0] === R.A ? R.E : R.E, R.M2 === R.E ? R.L[1] : R.M2], kl);
      band(cr.a + Math.round(span * 0.15), cr.e + Math.round(0.025 / ds), [-cr.sg * w, -cr.sg * w], function () { return (w + kw) / w; }, [R.E, R.M2 === R.E ? R.L[1] : R.M2], kl);
    });
    /* ---- DRS zones, start line, grid ---- */
    var nd = Math.min(A.S.length, 1 + (rng() < 0.6 ? 1 : 0) + (rng() < 0.25 ? 1 : 0)); if (nd < 1) nd = 1;
    for (j = 0; j < Math.min(nd, A.S.length); j++) {
      var zs = A.S[j], side2 = pit && j === 0 ? -pit.side : -A.orient, dash = Math.max(2, Math.round(0.012 / ds));
      for (var k = zs.s + Math.round((zs.e - zs.s) * 0.12); k < zs.e - (zs.e - zs.s) * 0.12; k += dash * 2) line(ptx(k, side2 * (w + sh + 0.008)), ptx(k + dash, side2 * (w + sh + 0.008)), R.L[0], Math.max(1, 0.0035 * UU));
      var dk0 = zs.s + Math.round((zs.e - zs.s) * 0.08); line(ptx(dk0, side2 * (w + sh + 0.003)), ptx(dk0, side2 * (w + sh + 0.02)), R.L[0], Math.max(1, 0.003 * UU));
    }
    var sl = ms.s + Math.round(mlen * 0.62), nsq = 6, sq = 2 * w / nsq, rows = 2;
    for (var rI = 0; rI < rows; rI++) for (var cI = 0; cI < nsq; cI++) {
      var kk = sl + Math.round(rI * sq / ds), o0 = -w + cI * sq, q1 = ptx(kk, o0), q2 = ptx(kk, o0 + sq), q3 = ptx(kk + Math.max(1, Math.round(sq / ds)), o0 + sq), q4 = ptx(kk + Math.max(1, Math.round(sq / ds)), o0);
      poly([q1, q2, q3, q4], (rI + cI) % 2 ? R.dark : R.light);
    }
    var slots = 10 + 2 * rng.int(0, 5), gs = Math.max(1, Math.round(0.0105 / ds));
    for (j = 0; j < slots; j++) { var kq = sl - Math.round(0.012 / ds) - j * gs, lat = (j % 2 ? 1 : -1) * w * 0.45; line(ptx(kq, lat - w * 0.32), ptx(kq, lat + w * 0.32), R.E, Math.max(1, 0.0022 * UU)); line(ptx(kq, lat - w * 0.32), ptx(kq - Math.round(0.004 / ds), lat - w * 0.32), R.E, Math.max(1, 0.0022 * UU)); }
    /* ---- telemetry racing line ---- */
    var off = new Float64Array(n);
    for (i = 0; i < n; i++) off[i] = w * 0.6 * Math.tanh(0.09 * (1.8 * A.km[i] - 0.8 * A.kw[i]));
    function rline(i0, i1) {
      var cur = -1; ctx.lineWidth = Math.max(1, 0.0034 * UU); ctx.lineCap = 'round';
      for (var k = i0; k <= i1; k++) { var ii = ((k % n) + n) % n, cl = A.spd[ii];
        if (cl !== cur) { if (cur >= 0) { var pz = ptx(ii, off[ii]); ctx.lineTo(X(pz[0]), Y(pz[1])); ctx.strokeStyle = R.L[[0, 2, 1][cur]]; ctx.stroke(); } ctx.beginPath(); var p0 = ptx(ii, off[ii]); ctx.moveTo(X(p0[0]), Y(p0[1])); cur = cl; }
        else { var p1 = ptx(ii, off[ii]); ctx.lineTo(X(p1[0]), Y(p1[1])); } }
      if (cur >= 0) { ctx.strokeStyle = R.L[[0, 2, 1][cur]]; ctx.stroke(); }
    }
    rline(0, n);
    /* ---- over / under bridge ---- */
    if (tpl.cross && c.cp) {
      var best = [], cp = c.cp;
      for (i = 0; i < n; i++) { var d2 = Math.hypot(P[i][0] - cp[0], P[i][1] - cp[1]); best.push(d2); }
      var i1b = 0; for (i = 1; i < n; i++) if (best[i] < best[i1b]) i1b = i;
      var i2b = -1; for (i = 0; i < n; i++) { var dd = Math.min(Math.abs(i - i1b), n - Math.abs(i - i1b)); if (dd > n * 0.1 && (i2b < 0 || best[i] < best[i2b])) i2b = i; }
      var over = rng() < 0.5 ? i1b : i2b, hl = Math.round((w * 5.5 + 0.03) / ds);
      ctx.save(); ctx.translate(0.007 * UU, 0.009 * UU); trackPath(over - hl, over + hl); ctx.strokeStyle = R.dark === R.A ? R.T1 : R.dark; ctx.lineCap = 'butt'; ctx.lineWidth = 2 * (w + sh + 0.006) * UU; ctx.stroke(); ctx.restore();
      ribbon(over - hl, over + hl, false, 'butt'); rline(over - hl, over + hl);
      [-1, 1].forEach(function (sd) { ctx.beginPath(); for (var k = over - hl; k <= over + hl; k++) { var p = ptx(k, sd * (w + sh + 0.003)); ctx[k === over - hl ? 'moveTo' : 'lineTo'](X(p[0]), Y(p[1])); } ctx.strokeStyle = R.A; ctx.lineCap = 'butt'; ctx.lineWidth = Math.max(1.5, 0.004 * UU); ctx.stroke(); });
      [over - hl, over + hl].forEach(function (k) { line(ptx(k, -(w + sh + 0.005)), ptx(k, w + sh + 0.005), R.A, Math.max(1.5, 0.004 * UU)); });
      ctx.lineCap = 'round';
    }
    /* ---- sector ticks & corner pips ---- */
    var secC = [R.L[0], R.L[1], R.L[2]];
    for (j = 0; j < 3; j++) { var ks2 = sl + Math.round(n * j / 3); if (j) line(ptx(ks2, -(w + sh + 0.016)), ptx(ks2, w + sh + 0.016), R.A === R.light && ed === 'blueprint' ? R.light : R.A, Math.max(1.5, 0.0045 * UU));
      for (var dI = 0; dI <= j; dI++) disc(ptx(ks2 + Math.round((0.012 + dI * 0.009) / ds), -A.orient * (w + sh + 0.022))[0], ptx(ks2 + Math.round((0.012 + dI * 0.009) / ds), -A.orient * (w + sh + 0.022))[1], 0.0035, secC[j]); }
    A.C.forEach(function (cr) { var va = A.v[cr.a % n], dep = (Math.abs(cr.turn) >= 0.6 && cr.rmin <= 0.3 ? (desert ? 0.05 : 0.022) + 0.04 * va : 0) + w + sh + 0.012; var p = ptx(cr.a, -cr.sg * dep); disc(p[0], p[1], 0.0042, R.A); disc(p[0], p[1], 0.0018, R.E); });
    ctx.restore();
    /* ---- frame, margin ticks, colour key ---- */
    var fl = Math.max(1, Math.round(S * 0.0014));
    ctx.strokeStyle = R.A; ctx.lineWidth = fl; ctx.strokeRect(px0 - fl / 2, py0 - fl / 2, W - 2 * m + fl, H - 2 * m + fl);
    ctx.beginPath(); var tk = S * 0.008;
    for (var tx = PW / 2 % 0.05; tx < PW; tx += 0.05) { var big = Math.abs(((tx - PW / 2) / 0.25) - Math.round((tx - PW / 2) / 0.25)) < 0.01; ctx.moveTo(X(tx), py0 - fl); ctx.lineTo(X(tx), py0 - fl - tk * (big ? 1.8 : 1)); }
    for (var ty = PH / 2 % 0.05; ty < PH; ty += 0.05) { var big2 = Math.abs(((ty - PH / 2) / 0.25) - Math.round((ty - PH / 2) / 0.25)) < 0.01; ctx.moveTo(px0 - fl, Y(ty)); ctx.lineTo(px0 - fl - tk * (big2 ? 1.8 : 1), Y(ty)); ctx.moveTo(W - m + fl, Y(ty)); ctx.lineTo(W - m + fl + tk * (big2 ? 1.8 : 1), Y(ty)); }
    ctx.lineWidth = fl; ctx.stroke();
    var kcols = R.cols.slice().sort(function (a, b) { return a.l - b.l; }), swW = S * 0.03, swH = Math.max(3, S * 0.011), kx = W - m - swW * kcols.length, ky = H - m * 0.5 - swH / 2;
    kcols.forEach(function (cc, k) { ctx.fillStyle = cc.hex; ctx.fillRect(Math.round(kx + k * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = R.A; ctx.lineWidth = fl; ctx.strokeRect(Math.round(kx) - fl / 2, Math.round(ky) - fl / 2, Math.round(swW * kcols.length) + fl, Math.round(swH) + fl);
    // telemetry trace in the margin: the lap speed profile as a tiny line graph
    ctx.beginPath(); var gw = S * 0.22, gh = m * 0.32, gx0 = m, gy0 = H - m * 0.5 + gh / 2;
    for (k = 0; k <= 200; k++) { var ii2 = (sl + Math.floor(k / 200 * n)) % n; ctx[k ? 'lineTo' : 'moveTo'](gx0 + gw * k / 200, gy0 - gh * A.v[ii2]); }
    ctx.strokeStyle = R.L[0] === R.G ? R.A : R.L[0]; ctx.lineWidth = fl; ctx.stroke();
    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var km = fam.km[0] + (fam.km[1] - fam.km[0]) * ((c.L * 997.13) % 1);
    var turns = A.C.length, drs = Math.max(1, Math.min(nd, A.S.length || 1));
    var tele = km.toFixed(2) + ' km · ' + turns + ' Turns · 3 Sectors · ' + drs + ' DRS Zone' + (drs > 1 ? 's' : '');
    var edName = ed === 'paper' ? 'Paddock Paper' : ed === 'blueprint' ? 'Blueprint Plate' : 'Chroma Circuit';
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: tele, audit: c.audit === 'fallback' ? 'fallback' : 0,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName }, { name: 'Edition', value: edName }, { name: 'Telemetry', value: tele }] };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['apex'] = {
    id: 'apex', name: 'APEX',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
