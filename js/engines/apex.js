// APEX — museum-gallery motorsport-cartography engine for GENARTLAB (13 Dec 2026), engine #41.
//
// Twelve circuit families distilled from a geometric / cartographic study of the Formula 1 calendar.
// Each circuit is a closed filleted polygon (exact tangent arcs) or dense spline built in template
// space, fitted to the panel for every aspect ratio (rotated for portrait, bounded anisotropic stretch),
// uniformly resampled, lightly smoothed and validated for clearance (no self-overlap; FIGURE-EIGHT
// allows exactly one crossing, drawn as an over/under bridge). Circuits only (13 Dec 2026 follow-up: all
// geographic scenery removed): plain edition ground, FIA coordinate grid, multi-layer asphalt ribbon, two-tone apex / exit kerbs, pit lane with
// pit wall and garages, chequered start line and staggered grid, lap-simulated telemetry racing line
// (throttle / lift / brake inks), sector ticks, DRS dashes and corner pips, colour key, print grain.
// 14 Dec 2026 (fill / race detail / punch): circuits fill the frame (width-derived fit padding, stretch 1.6, infield
// silhouette tint + hatch), sector-coloured shoulders, numbered corners T1..Tn, apex markers, start/finish gantry,
// elevation drop shadow, seeded warp for per-seed variety within each family.
// 18 Dec 2026 full-canvas retrofit: the map sheet bleeds edge to edge — diagonal sector ground zones and the
// FIA grid (minor 0.05 + major 0.25) carry variation to every edge, the circuit fits closer to the edges, and
// coordinate ticks, colour key and telemetry trace overlay inside the sheet (no frame, no margin).
// 14 Dec 2026 (tape measure): standout folds, spring tension law, double-spiral coils, blade twist / flip, tape graduations.
// Traits (exactly 4): Family, Palette, Edition (Blueprint Plate / Paddock Paper / Chroma Circuit),
// Telemetry (e.g. "5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m · Rise 38 m"). Elevation is perspective zoom (higher = wider, bigger, closer), never terrain.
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
    var sec = cols.filter(function (c) { return c !== A && c !== G; }).sort(function (a, b) { return cdist(b.rgb, A.rgb) - cdist(a.rgb, A.rgb); });
    while (sec.length < 3) sec.push(sec[sec.length - 1] || G);
    var sat = function (c) { var mx = Math.max.apply(null, c.rgb), mi = Math.min.apply(null, c.rgb); return mx ? (mx - mi) / mx * (0.4 + mx / 425) : 0; };
    var kerbA = cols.filter(function (c) { return c !== light; }).sort(function (a, b) { return sat(b) - sat(a); })[0] || dark;
    return { SEC: [sec[0].hex, sec[1].hex, sec[2].hex], KB: [light.hex, kerbA.hex], cols: cols, G: G.hex, A: A.hex, T1: T1.hex, M1: M1.hex, M2: M2.hex, dark: dark.hex, light: light.hex,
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

  /* ---------- per-seed variety (14 Dec 2026): smooth seeded warp ---------- */
  function vary(tpl, rng, s, fid) {
    var v = tpl.v, i, k, a = (fid === 'figure-eight' ? 0.05 : 0.09) * s;
    var f1 = rng.range(0.8, 2.2), f2 = rng.range(0.8, 2.2), p1 = rng() * TAU, p2 = rng() * TAU, sq = rng.range(-0.12, 0.12) * s;
    for (i = 0; i < v.length; i++) { var x = v[i][0], y = v[i][1]; v[i][0] = x + a * Math.sin(f1 * PI * y + p1) + sq * y; v[i][1] = y + a * 0.7 * Math.sin(f2 * PI * x + p2); }
  }

  /* ---------- tape-measure tension laws (14 Dec 2026) ----------
   The lap is treated as a tensioned steel tape. (1) Standout: a straight run is rigid like an extended curved blade up to a
   seeded standout length, then buckles into a sharp localised fold (V kink) towards the infield; the run is re-measured from
   the fold. (2) Spring tension: corner fillet radii shrink with the length accumulated since the last release (r * e^(-k s)),
   like a clock spring winding up; a fold or a very tight corner releases it and the next corner whips back wider. Dense spline
   templates get the same law as a sawtooth amplification of their curvature detail. (3) Coil: a seeded Archimedean double
   spiral (two interleaved arms, r = a theta) can replace the middle of the longest run - the blade retracting into its case. */
  var TAPEF = {
    'temple-of-speed': { T: [1.3, 2.2], so: [1.05, 1.4], coil: 0.15, tw: [1, 2] },
    'figure-eight': { T: [2.0, 3.0], so: [0.9, 1.3], coil: 0, tw: [2, 2] },
    'harbour-street': { T: [4.6, 6.0], so: [0.45, 0.65], coil: 0.1, tw: [0, 1] },
    'elevation-roller': { T: [3.0, 4.4], so: [0.6, 0.85], coil: 0.6, tw: [1, 2] },
    'flowing-esses': { T: [2.4, 3.4], so: [0.7, 1.0], coil: 0.25, tw: [3, 4] },
    'bowl-stadium': { T: [1.2, 2.0], so: [0.9, 1.25], coil: 0.4, tw: [1, 1] },
    'desert-technical': { T: [4.0, 5.4], so: [0.5, 0.72], coil: 0.15, tw: [0, 1] },
    'coastal-banking': { T: [2.6, 3.8], so: [0.6, 0.9], coil: 0.35, tw: [1, 2] },
    'technical-ribbon': { T: [3.0, 4.4], so: [0.6, 0.85], coil: 0.1, tw: [3, 5] },
    'island-parkland': { T: [2.0, 3.0], so: [0.7, 1.0], coil: 0.5, tw: [1, 2] },
    'snail-switchback': { T: [3.6, 5.0], so: [0.6, 0.9], coil: 0, tw: [1, 2] },
    'historic-ring': { T: [1.5, 2.5], so: [0.8, 1.2], coil: 0.3, tw: [1, 3] }
  };
  function tension(tpl, rng, s, fid) {
    var F = TAPEF[fid], v = tpl.v, n0 = v.length, i, j, k;
    var T = rng.range(F.T[0], F.T[1]), so = rng.range(F.so[0], F.so[1]), wantCoil = rng() < F.coil, cT = rng.range(1.6, 2.3) * PI, rel = 1 + rng.int(1, 3);
    var hK = clamp(0.06 + 0.024 * T, 0.09, 0.2), bK = hK * rng.range(0.45, 0.6), rf = rng.range(0.008, 0.016);
    tpl.ten = { T: T, so: so, coil: 0, folds: 0, tw: F.tw };
    if (s <= 0) return;
    var cx = 0, cy = 0; for (i = 0; i < n0; i++) { cx += v[i][0]; cy += v[i][1]; } cx /= n0; cy /= n0;
    // (2) spring tension law
    if (n0 <= 40) {
      var acc = 0, whip = false, kT = T * 0.38 * s;
      for (i = 0; i < n0; i++) {
        var q = v[(i + n0 - 1) % n0]; acc += Math.hypot(v[i][0] - q[0], v[i][1] - q[1]);
        if (v[i][2]) { var r0 = v[i][2], r1 = r0 * Math.max(0.32, Math.exp(-kT * acc)); if (whip) { r1 = r0 * 1.3; whip = false; } v[i][2] = r1; if (r1 < 0.045) { acc = 0; whip = true; } }
      }
    } else {
      var Wn = Math.max(3, Math.round(n0 * 0.06)), base = [];
      for (i = 0; i < n0; i++) { var sx = 0, sy = 0; for (j = -Wn; j <= Wn; j++) { var qq = v[(i + j + n0) % n0]; sx += qq[0]; sy += qq[1]; } base.push([sx / (2 * Wn + 1), sy / (2 * Wn + 1)]); }
      for (i = 0; i < n0; i++) { var saw = (i / n0 * rel) % 1, am = 1 + 0.13 * T * s * saw; v[i][0] = base[i][0] + (v[i][0] - base[i][0]) * am; v[i][1] = base[i][1] + (v[i][1] - base[i][1]) * am; }
    }
    // straight runs (no wrap): consecutive segments with almost no change of direction
    var runs = [], st = 0, len = 0;
    function dir(a) { var p0 = v[a], p1 = v[(a + 1) % v.length]; return Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); }
    for (i = 0; i < v.length - 1; i++) {
      var sl = Math.hypot(v[i + 1][0] - v[i][0], v[i + 1][1] - v[i][1]);
      if (i > st) { var dd = Math.abs(Math.atan2(Math.sin(dir(i) - dir(i - 1)), Math.cos(dir(i) - dir(i - 1)))); if (dd > 0.035) { if (len > 0.3) runs.push([st, i, len]); st = i; len = 0; } }
      len += sl;
    }
    if (len > 0.3) runs.push([st, v.length - 1, len]);
    var coilRun = -1;
    if (wantCoil && s >= 0.5) { var best = -1; runs.forEach(function (r, z) { if (r[2] > 0.62 && (best < 0 || r[2] > runs[best][2])) best = z; }); coilRun = best; }
    var folds = 0;
    for (var z = runs.length - 1; z >= 0; z--) {
      var ru = runs[z], a0 = ru[0], a1 = ru[1], A0 = v[a0], A1 = v[a1], L = ru[2], ux = (A1[0] - A0[0]) / L, uy = (A1[1] - A0[1]) / L, nx = -uy, ny = ux;
      var mx = (A0[0] + A1[0]) / 2, my = (A0[1] + A1[1]) / 2; if (nx * (cx - mx) + ny * (cy - my) < 0) { nx = -nx; ny = -ny; }
      var at = function (d) { return [A0[0] + ux * d, A0[1] + uy * d]; }, spans = [];
      if (z === coilRun) {
        var a = rng.range(0.036, 0.042), R = a * cT, d0 = L / 2 - R; if (d0 < 0.06) continue;
        var M = at(L / 2), al = Math.atan2(-uy, -ux) - cT, th, cp = [];
        cp.push([M[0] - R * ux, M[1] - R * uy, 0.03]);
        for (th = cT - 0.11; th > 0.02; th -= 0.11) cp.push([M[0] + a * th * Math.cos(th + al), M[1] + a * th * Math.sin(th + al), 0]);
        for (th = 0.02; th < cT - 0.05; th += 0.11) cp.push([M[0] - a * th * Math.cos(th + al), M[1] - a * th * Math.sin(th + al), 0]);
        cp.push([M[0] + R * ux, M[1] + R * uy, 0.03]); spans.push([d0, L - d0, cp]); tpl.ten.coil = 1;
      } else {
        for (var d = so; d + 2 * bK < L - 0.06 && folds < 4; d += so + 2 * bK) {
          var K0 = at(d), K2 = at(d + 2 * bK), K1 = at(d + bK);
          spans.push([d, d + 2 * bK, [[K0[0], K0[1], 0.012], [K1[0] + nx * hK * s, K1[1] + ny * hK * s, rf], [K2[0], K2[1], 0.012]]]); folds++;
        }
        if (!spans.length) continue;
      }
      // rebuild the run: drop vertices inside each replaced span, insert the span's points in distance order
      var items = [], dist = 0;
      for (k = a0; k <= a1; k++) {
        if (k > a0) dist += Math.hypot(v[k][0] - v[k - 1][0], v[k][1] - v[k - 1][1]);
        var inside = spans.some(function (sp) { return dist >= sp[0] - 1e-9 && dist <= sp[1] + 1e-9; });
        if (!inside || k === a0 || k === a1) items.push([dist, items.length, v[k]]);
      }
      spans.forEach(function (sp) { sp[2].forEach(function (pt, q) { items.push([sp[0] + (sp[1] - sp[0]) * q / Math.max(1, sp[2].length - 1), 1e6 + q, pt]); }); });
      items.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; });
      v.splice.apply(v, [a0, a1 - a0 + 1].concat(items.map(function (it) { return it[2]; })));
    }
    tpl.ten.folds = folds;
  }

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
    var md = 1e9;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var ad2 = cum[j] - cum[i]; ad2 = Math.min(ad2, L - ad2); if (ad2 < 0.12) continue;
      if (cp && Math.hypot(P[i][0] - cp[0], P[i][1] - cp[1]) < 0.1 && Math.hypot(P[j][0] - cp[0], P[j][1] - cp[1]) < 0.1) continue;
      var ex = P[i][0] - P[j][0], ey = P[i][1] - P[j][1], dd = Math.sqrt(ex * ex + ey * ey);
      // a hairpin's two legs converge: only count pairs whose connecting line is roughly perpendicular to both tangents
      var t1x = P[(i + 1) % n][0] - P[(i - 1 + n) % n][0], t1y = P[(i + 1) % n][1] - P[(i - 1 + n) % n][1], t2x = P[(j + 1) % n][0] - P[(j - 1 + n) % n][0], t2y = P[(j + 1) % n][1] - P[(j - 1 + n) % n][1];
      var l1 = Math.hypot(t1x, t1y) || 1, l2 = Math.hypot(t2x, t2y) || 1;
      var c1 = Math.abs((ex * t1x + ey * t1y) / (dd * l1 || 1)), c2 = Math.abs((ex * t2x + ey * t2y) / (dd * l2 || 1));
      if (c1 > 0.5 || c2 > 0.5) continue;
      md = Math.min(md, dd);
    }
    return { cp: cp, X: X, minD: md };
  }

  function build(fam, rng, PW, PH, W0, padP) {
    var portrait = PH > PW * 1.02, fx = rng() < 0.5 ? -1 : 1, fy = rng() < 0.5 ? -1 : 1, res = null, tpl, last;
    function M(p) { var x = p[0], y = p[1]; if (portrait) { var t = x; x = -y; y = t; } return [x * fx, y * fy]; }
    for (var att = 0; att < 8 && !res; att++) {
      var s = att < 6 ? Math.pow(0.75, att) : 0;
      tpl = TPL[fam.id](rng, s);
      vary(tpl, rng, s, fam.id);
      tension(tpl, rng, s, fam.id);
      var w = W0 * tpl.wf, sh = w * 0.3, pad = padP, minC = 2 * (w + sh) + 0.014;
      var tv = tpl.v.map(function (p) { var q = M(p); return [q[0], q[1], p[2], p[3]]; });
      var b0 = bbox(fillet(tv).pts), aw = PW - 2 * pad, ah = PH - 2 * pad;
      var sx = aw / (b0[2] - b0[0]), sy = ah / (b0[3] - b0[1]), sm = Math.min(sx, sy); sx = Math.min(sx, sm * 1.6); sy = Math.min(sy, sm * 1.6);
      var cx = (b0[0] + b0[2]) / 2, cy = (b0[1] + b0[3]) / 2, rs = Math.sqrt(sx * sy);
      var v2 = tv.map(function (p) { return [(p[0] - cx) * sx, (p[1] - cy) * sy, p[2] * rs, p[3]]; });
      var f = fillet(v2), b1 = bbox(f.pts), k = Math.min(1, aw / (b1[2] - b1[0]), ah / (b1[3] - b1[1])), ox = PW / 2 - k * (b1[0] + b1[2]) / 2, oy = PH / 2 - k * (b1[1] + b1[3]) / 2;
      var T = (function (cx, cy, sx, sy, k, ox, oy) { return function (p) { var q = M(p); return [ox + k * (q[0] - cx) * sx, oy + k * (q[1] - cy) * sy]; }; })(cx, cy, sx, sy, k, ox, oy);
      var pts = f.pts.map(function (p) { return [ox + p[0] * k, oy + p[1] * k]; });
      f.arcs.forEach(function (a) { a.cx = ox + a.cx * k; a.cy = oy + a.cy * k; a.r *= k; });
      var rr = resample(pts, 400), Pc = smooth(rr.P, 1), vr = validate(Pc, minC, !!tpl.cross);
      last = { pts: pts, arcs: f.arcs, T: T, tpl: tpl, w: w, sh: sh, audit: att };
      if (vr) { res = last; res.cp = vr.cp; }
      last.ten = tpl.ten;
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
    var m = 0, U = S, ar = Math.round(W / H * 1000) / 1000, PW = ar >= 1 ? ar * (1 + 0) : 1, PH = ar >= 1 ? 1 : 1 / ar;
    // panel units: panel short side = 1 (aspect from the canvas ratio, resolution independent)
    var px0 = m, py0 = m, Ux = (W - 2 * m) / PW, Uy = (H - 2 * m) / PH;
    var X = function (x) { return px0 + x * Ux; }; X.y = function (y) { return py0 + y * Uy; };
    var Y = X.y, UU = (Ux + Uy) / 2;
    var tw = rng(), tgt;
    if (tw < 0.14) tgt = rng.range(0.009, 0.016);
    else if (tw < 0.36) tgt = rng.range(0.013, 0.024);
    else if (tw < 0.72) tgt = rng.range(0.024, 0.04);
    else tgt = rng.range(0.04, 0.06);
    var hw0 = tgt * S / UU / 2, eAmpF = fam.id === 'elevation-roller' ? 1 : Math.min(1, rng.range(0.5, 0.82) * (fam.id === 'historic-ring' || fam.id === 'coastal-banking' ? 1.15 : 1)), eMax = 0.5 * Math.pow(4.4, 0.5 + 0.5 * eAmpF), padP = hw0 * 1.55 * (0.55 + 0.45 * eMax) + 0.008;
    var c = build(fam, rng, PW, PH, 0.0135, padP), P = c.P, n = c.N;
    var A = analyse(P, c.L), ds = A.ds;
    /* ---- elevation as perspective zoom: a smooth seeded height profile along the lap, mapped to a local scale 0.5x-2.2x ---- */
    var ELH = new Float64Array(n), ES = new Float64Array(n), overI = -1, underI = -1;
    (function () {
      var hs = fam.id === 'elevation-roller' ? [3, 4, 5, 2] : [1, 2, 3, 4], ph = [], am = [], q, lo = 1e9, hi = -1e9, v;
      for (q = 0; q < 4; q++) { ph.push(rng() * TAU); am.push(q === 0 ? rng.range(0.75, 1) : rng.range(0.25, 0.65) / (q * 0.5 + 1)); }
      if (fam.id === 'elevation-roller') am = [1, 0.85, 0.7, 0.35];
      var pf = function (t) { var sm = 0; for (var z = 0; z < 4; z++) sm += am[z] * Math.sin(hs[z] * TAU * t + ph[z]); return sm; };
      for (q = 0; q < 512; q++) { v = pf(q / 512); if (v < lo) lo = v; if (v > hi) hi = v; }
      for (q = 0; q < n; q++) ELH[q] = 0.5 + 0.5 * eAmpF * (2 * (pf(q / n) - lo) / (hi - lo) - 1);
      if (c.tpl.cross && c.cp) { // crossovers: the overpass is always the higher of the two crossing sections
        var cpp = c.cp, bd = [], i1b = 0, i2b = -1, z2;
        for (z2 = 0; z2 < n; z2++) { bd.push(Math.hypot(P[z2][0] - cpp[0], P[z2][1] - cpp[1])); if (bd[z2] < bd[i1b]) i1b = z2; }
        for (z2 = 0; z2 < n; z2++) { var dd0 = Math.min(Math.abs(z2 - i1b), n - Math.abs(z2 - i1b)); if (dd0 > n * 0.1 && (i2b < 0 || bd[z2] < bd[i2b])) i2b = z2; }
        if (i2b >= 0) {
          overI = rng() < 0.5 ? i1b : i2b; underI = overI === i1b ? i2b : i1b;
          var bump = function (i0, a2) { for (var z = 0; z < n; z++) { var dq = Math.min(Math.abs(z - i0), n - Math.abs(z - i0)) / (n * 0.07); ELH[z] += a2 * Math.exp(-dq * dq); } };
          bump(overI, 0.3); bump(underI, -0.3);
        }
      }
      for (q = 0; q < n; q++) { ELH[q] = clamp(ELH[q], 0, 1); ES[q] = 0.5 * Math.pow(4.4, ELH[q]); }
    })();
    /* ---- seeded track thickness (varied, bold widths favoured), clamped to the shape's clearance ---- */
    var wB = tgt * S / UU / 2, shF = 0.55, KF = 1 + shF;
    var rr2 = resample(c.pts, 400), vr2 = validate(rr2.P, 0, !!c.tpl.cross), minD = vr2 ? vr2.minD : 0.1;
    var rmin = 1e9, kloc = new Float64Array(n);
    for (i = 0; i < n; i++) { var rL = 1 / Math.max(1e-6, Math.abs(A.ks[i])); if (rL < rmin) rmin = rL; }
    for (i = 0; i < n; i++) { var sm2 = 0; for (j = -3; j <= 3; j++) sm2 += Math.abs(A.ks[(i + j + n) % n]); kloc[i] = sm2 / 7; }
    wB = Math.min(wB, minD * 0.44 / KF);
    wB = Math.max(wB, 0.0028);
    var WH = new Float64Array(n);
    var clr = new Float64Array(n), skipN = Math.max(8, Math.round(0.1 / ds)), cpt = c.cp, crossT = !!c.tpl.cross;
    for (i = 0; i < n; i++) {
      var cm = 1e9, px = P[i][0], py = P[i][1];
      if (!(crossT && cpt && Math.hypot(px - cpt[0], py - cpt[1]) < 0.13)) for (j = 0; j < n; j += 2) { var dj = Math.abs(i - j); dj = Math.min(dj, n - dj); if (dj < skipN) continue; var dxj = P[j][0] - px, dyj = P[j][1] - py, d2j = dxj * dxj + dyj * dyj; if (d2j < cm) cm = d2j; }
      clr[i] = Math.max(Math.sqrt(cm), 0.35 * minD);
    }
    for (i = 0; i < n; i++) {
      var rl = 1 / Math.max(1e-6, kloc[i]), narrow = 1 - 0.2 * clamp((0.14 - rl) / 0.11, 0, 1);
      // elevation scale, capped by the local clearance to other parts of the circuit and by the distance to the frame (the widened outline always fits)
      var edC = (Math.min(P[i][0], PW - P[i][0], P[i][1], PH - P[i][1]) - 0.005) / 1.78;
      WH[i] = Math.max(wB * 0.4 * narrow, Math.min(wB * narrow * ES[i], 0.44 * clr[i] / KF, edC));
    }
    for (var pass = 0; pass < 2; pass++) { var tmp = new Float64Array(n), hw2 = Math.max(1, Math.round(0.03 / ds)); for (i = 0; i < n; i++) { var acc2 = 0; for (j = -hw2; j <= hw2; j++) acc2 += WH[(i + j + n) % n]; tmp[i] = acc2 / (2 * hw2 + 1); } for (i = 0; i < n; i++) WH[i] = Math.min(WH[i], tmp[i]); }
    /* ---- blade twist and flip (tape law 4): the band narrows to its edge-on width through each seeded half twist ---- */
    var TF = TAPEF[fam.id], nTw = rng.int(TF.tw[0], TF.tw[1]), twC = [], slT = A.S[0] ? A.S[0].s + Math.round((A.S[0].e - A.S[0].s) * 0.62) : 0;
    A.S.slice(1).forEach(function (st) { if (twC.length < nTw) twC.push(Math.round((st.s + st.e) / 2)); });
    for (var tq = 1; twC.length < nTw && tq < 12; tq++) { var cand = slT + Math.round(n * ((tq * 0.618034) % 1)), okT = true; twC.forEach(function (t0) { var dt = Math.abs(((cand - t0) % n + n) % n); if (Math.min(dt, n - dt) < n * 0.12) okT = false; }); var dsl = Math.abs(((cand - slT) % n + n) % n); if (Math.min(dsl, n - dsl) < n * 0.08) okT = false; if (okT) twC.push(cand); }
    twC = twC.map(function (t0) { return ((t0 % n) + n) % n; }).sort(function (a, b) { return a - b; });
    var hwT = Math.max(4, Math.round(0.05 / ds)), twF = new Float64Array(n).fill(1);
    twC.forEach(function (t0) { for (var q = -hwT; q <= hwT; q++) { var ph = (q + hwT) / (2 * hwT) * PI, ii = ((t0 + q) % n + n) % n; twF[ii] = Math.min(twF[ii], 0.3 + 0.7 * Math.abs(Math.cos(ph))); } });
    for (i = 0; i < n; i++) WH[i] *= twF[i];
    var w = wB, sh = wB * shF, kw = wB * 0.5, WHi = function (k) { return WH[((k % n) + n) % n]; };
    var HWc = function (k, f) { return WHi(k) * f; }, sc = function (k) { return WHi(k) / wB; }; // sc: local elevation scale (zoom)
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
    // variable-width strip: factors of the local asphalt half-width; side 0 = both, +-1 one side
    function strip(i0, i1, f0, f1, col, side, cap) {
      var L1 = [], L0 = [], k, q, idx = function (z) { return ((z % n) + n) % n; };
      for (k = i0; k <= i1; k++) {
        if (side === 0) { L1.push(ptx(k, HWc(k, f1))); L0.push(ptx(k, -HWc(k, f1))); }
        else if (side > 0) { L1.push(ptx(k, HWc(k, f1))); L0.push(ptx(k, HWc(k, f0))); }
        else { L1.push(ptx(k, -HWc(k, f0))); L0.push(ptx(k, -HWc(k, f1))); }
      }
      ctx.beginPath();
      L1.forEach(function (p, z) { ctx[z ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); });
      for (q = L0.length - 1; q >= 0; q--) ctx.lineTo(X(L0[q][0]), Y(L0[q][1]));
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      if (cap === 'round' && i1 - i0 < n) {
        [i0, i1].forEach(function (e) { var p = P[idx(e)]; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), HWc(e, f1) * UU, 0, TAU); ctx.fillStyle = col; ctx.fill(); });
      }
    }
    var slS = (A.S[0] ? A.S[0].s + Math.round((A.S[0].e - A.S[0].s) * 0.62) : 0), secOf = function (k) { return Math.floor(((((k - slS) % n) + n) % n) / n * 3) % 3; };
    function ribbon(i0, i1, closed, cap) {
      if (closed) { for (var sj = 0; sj < 3; sj++) strip(slS + Math.round(n * sj / 3), slS + Math.round(n * (sj + 1) / 3) + 1, 0, KF, R.SEC[sj], 0); }
      else strip(i0, i1, 0, KF, R.SEC[secOf((i0 + i1) >> 1)], 0, cap);
      strip(i0, i1, 0, 1 + shF * 0.45, R.E, 0, cap);
      strip(i0, i1, 0, 1, R.A, 0, cap);
    }

    /* ---- background: plain edition ground with the FIA coordinate grid (no scenery) ---- */
    var fid = fam.id;
    // sector ground zones: diagonal quadrants tinted, so the map field itself
    // bleeds with variation to every edge (full-bleed sheet, no framed plate)
    var zx = PW * rng.range(0.34, 0.66), zy = PH * rng.range(0.34, 0.66), diag = rng() < 0.5;
    ctx.globalAlpha = 0.32; ctx.fillStyle = R.M1;
    if (diag) { ctx.fillRect(0, 0, X(zx), Y(zy)); ctx.fillRect(X(zx), Y(zy), W - X(zx), H - Y(zy)); }
    else { ctx.fillRect(X(zx), 0, W - X(zx), Y(zy)); ctx.fillRect(0, Y(zy), X(zx), H - Y(zy)); }
    ctx.globalAlpha = 1;
    // FIA coordinate grid: minor 0.05 + major 0.25, edge to edge
    ctx.globalAlpha = 0.55; ctx.beginPath();
    for (var gx2 = PW / 2 % 0.05; gx2 < PW; gx2 += 0.05) { ctx.moveTo(X(gx2), Y(0)); ctx.lineTo(X(gx2), Y(PH)); }
    for (var gy2 = PH / 2 % 0.05; gy2 < PH; gy2 += 0.05) { ctx.moveTo(X(0), Y(gy2)); ctx.lineTo(X(PW), Y(gy2)); }
    ctx.strokeStyle = gridC; ctx.lineWidth = hair; ctx.stroke();
    ctx.globalAlpha = 0.8; ctx.beginPath();
    for (var gx3 = PW / 2 % 0.25; gx3 < PW; gx3 += 0.25) { ctx.moveTo(X(gx3), Y(0)); ctx.lineTo(X(gx3), Y(PH)); }
    for (var gy3 = PH / 2 % 0.25; gy3 < PH; gy3 += 0.25) { ctx.moveTo(X(0), Y(gy3)); ctx.lineTo(X(PW), Y(gy3)); }
    ctx.lineWidth = hair * 1.6; ctx.stroke(); ctx.globalAlpha = 1;
    /* ---- infield: flat poster tint of the circuit silhouette with a fine hatch (graphic only, no scenery) ---- */
    loopPath(); ctx.globalAlpha = 0.26; ctx.fillStyle = R.T1; ctx.fill('nonzero'); ctx.globalAlpha = 1;
    ctx.save(); loopPath(); ctx.clip('nonzero'); ctx.beginPath(); var hs = 0.014, hd = PW + PH;
    for (var hx = -PH; hx < PW; hx += hs) { ctx.moveTo(X(hx), Y(0)); ctx.lineTo(X(hx + PH), Y(PH)); }
    ctx.globalAlpha = 0.32; ctx.strokeStyle = R.T1; ctx.lineWidth = Math.max(1, UU * 0.0018); ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
    /* ---- elevation shadow: offset and softness grow with height, so high sections float ---- */
    var shD = function (k) { k = ((k % n) + n) % n; return 0.002 + 0.034 * ELH[k] * ELH[k] + WH[k] * 0.3; };
    function shadowStrip(i0, i1, f, mul, grow) {
      ctx.beginPath(); var k, p, o, kk;
      for (k = i0; k <= i1; k++) { kk = ((k % n) + n) % n; o = shD(k) * mul; p = ptx(k, HWc(k, f) + grow * ELH[kk] * WH[kk]); ctx[k === i0 ? 'moveTo' : 'lineTo'](X(p[0] + o * 0.55), Y(p[1] + o * 0.83)); }
      for (k = i1; k >= i0; k--) { kk = ((k % n) + n) % n; o = shD(k) * mul; p = ptx(k, -(HWc(k, f) + grow * ELH[kk] * WH[kk])); ctx.lineTo(X(p[0] + o * 0.55), Y(p[1] + o * 0.83)); }
      ctx.closePath(); ctx.fill();
    }
    [[0.75, 0, 0.13], [1, 0.07, 0.12], [1.3, 0.17, 0.1]].forEach(function (g) { ctx.fillStyle = 'rgba(0,0,0,' + g[2] + ')'; shadowStrip(0, n, KF, g[0], g[1]); });
    var pdp = function (k) { return WHi(k) * (KF + 0.6) + 0.012 * sc(k); };
    function bandPts(pts, hwf, col) { var L1 = [], L0 = []; pts.forEach(function (q) { var h = hwf(q.k); L1.push(ptx(q.k, q.o + h)); L0.push(ptx(q.k, q.o - h)); }); poly(L1.concat(L0.reverse()), col); }

    /* ---- pit lane ---- */
    var ms = A.S[0] || { s: 0, e: Math.round(n * 0.1), len: 0.2 }, mlen = ms.e - ms.s, pit = null;
    function pitPts(sideS, f0, f1) {
      var a = ms.s + Math.round(mlen * f0), b = ms.s + Math.round(mlen * f1), pts = [], rmp = Math.max(4, Math.round((b - a) * 0.18));
      for (var k = a; k <= b; k++) { var t = Math.min(1, (k - a) / rmp, (b - k) / rmp), sm = t * t * (3 - 2 * t); pts.push({ k: k, o: sideS * pdp(k) * sm, full: t >= 1 }); }
      return pts;
    }
    function pitOK(pts) {
      var lim = 0;
      for (var z = 0; z < pts.length; z += 2) { var pz = ptx(pts[z].k, pts[z].o * 1.6 + (pts[z].o > 0 ? 1 : -1) * 0.022); if (pz[0] < 0.004 || pz[1] < 0.004 || pz[0] > PW - 0.004 || pz[1] > PH - 0.004) return false; }
      for (var q = 0; q < pts.length; q += 3) { var p = ptx(pts[q].k, pts[q].o); for (var k = 0; k < n; k += 2) { var dk = ((k - pts[q].k) % n + n) % n; if (dk < (mlen + 60) || dk > n - 60 - mlen) continue; var dx = P[k][0] - p[0], dy = P[k][1] - p[1]; var lm = WHi(pts[q].k) * 0.9 + WHi(k) * KF + 0.006; if (dx * dx + dy * dy < lm * lm) return false; } }
      return true;
    }
    var tries = [[A.orient, 0.06, 0.94], [-A.orient, 0.06, 0.94], [A.orient, 0.2, 0.8], [-A.orient, 0.2, 0.8]];
    for (i = 0; i < tries.length && !pit; i++) { var pp = pitPts(tries[i][0], tries[i][1], tries[i][2]); if (pitOK(pp)) pit = { pts: pp, side: tries[i][0] }; }
    if (pit) {
      bandPts(pit.pts, function (k) { return WHi(k) * (0.6 + shF / 2); }, R.E); bandPts(pit.pts, function (k) { return WHi(k) * 0.6; }, R.A);
      var full = pit.pts.filter(function (q) { return q.full; });
      if (full.length > 4) {
        var gstep = Math.max(1, Math.round(0.011 / ds)), gOff = function (k, a2) { return pit.side * (pdp(k) + WHi(k) * 0.5 + a2 * sc(k)); };
        bandPts(full.map(function (q) { return { k: q.k, o: pit.side * (WHi(q.k) * KF + 0.006 * sc(q.k)) }; }), function (k) { return Math.max(0.5 / UU, 0.0015 * sc(k), WHi(k) * 0.11); }, R.M1);
        var gb = full.map(function (q) { return ptx(q.k, gOff(q.k, 0.004)); }), gt = full.map(function (q) { return ptx(q.k, gOff(q.k, 0.02)); }).reverse();
        poly(gb.concat(gt), R.M1);
        ctx.lineCap = 'butt';
        for (j = 0; j < full.length; j += gstep) line(ptx(full[j].k, gOff(full[j].k, 0.004)), ptx(full[j].k, gOff(full[j].k, 0.02)), R.G, Math.max(1, 0.0016 * UU * sc(full[j].k)));
        ctx.lineCap = 'round';
      }
    }

    /* ---- track ribbon ---- */
    ribbon(0, n, true);
    /* ---- tape graduations (zero at the start line, like the hook end): minor / mid / major ticks on the outer shoulder, off-grid diamonds ---- */
    var tSide = -A.orient, tStep = Math.max(1, Math.round(0.0085 / ds)), nT = Math.floor(n / tStep), sl0 = A.S[0] ? A.S[0].s + Math.round((A.S[0].e - A.S[0].s) * 0.62) : 0;
    [[1.27, 0.55], [1.05, 0.75], [0.62, 1]].forEach(function (g, gi) {
      ctx.strokeStyle = gi === 2 ? (lum(hexRgb(R.A)) > 128 ? R.dark : R.light) : R.A; ctx.lineCap = 'butt';
      for (var m2 = 0; m2 < nT; m2++) { var gr = m2 % 10 === 0 ? 2 : m2 % 5 === 0 ? 1 : 0; if (gr !== gi) continue; var kq = sl0 + m2 * tStep, a = ptx(kq, tSide * WHi(kq) * g[0]), b = ptx(kq, tSide * WHi(kq) * KF * 0.985); ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.lineWidth = Math.max(1, Math.max(0.0011, w * 0.07) * sc(kq) * UU * g[1]); ctx.stroke(); }
    });
    for (var m3 = 7; m3 < nT; m3 += 12) { var kd2 = sl0 + m3 * tStep, cD = ptx(kd2, tSide * WHi(kd2) * (1 + KF) / 2), rD = WHi(kd2) * (KF - 1) * 0.42, tx2 = A.tx[((kd2 % n) + n) % n], ty2 = A.ty[((kd2 % n) + n) % n];
      poly([[cD[0] + tx2 * rD, cD[1] + ty2 * rD], [cD[0] - ty2 * rD * 0.8, cD[1] + tx2 * rD * 0.8], [cD[0] - tx2 * rD, cD[1] - ty2 * rD], [cD[0] + ty2 * rD * 0.8, cD[1] - tx2 * rD * 0.8]], R.A); }
    ctx.lineCap = 'round';
    /* ---- lit blade edge: a fine highlight on one edge that swaps sides at every half twist (flip) ---- */
    var litC = lum(hexRgb(R.A)) > 128 ? R.dark : R.light, litS = A.orient, bnds = twC.length ? twC : [0];
    for (var bI = 0; bI < bnds.length; bI++) { var e0 = bnds[bI], e1 = bI + 1 < bnds.length ? bnds[bI + 1] : bnds[0] + n; strip(e0, e1, 0.74, 0.86, litC, twC.length ? (bI % 2 ? -litS : litS) : litS); }
    // banking striations
    var banks = A.C.slice().sort(function (a, b) { return a.rmin - b.rmin; }).slice(0, tpl.bankTop || 0);
    if (fid === 'coastal-banking') banks = A.C.slice().sort(function (a, b) { return Math.abs(b.turn) - Math.abs(a.turn); }).slice(0, 2);
    if (fid === 'snail-switchback') banks = A.C.slice().sort(function (a, b) { return b.rmin - a.rmin; }).slice(0, 1);
    banks.forEach(function (cr) { var stp = Math.max(1, Math.round(0.0075 / ds)); ctx.strokeStyle = R.T1 === R.A ? R.M2 : R.T1; for (var k = cr.s; k <= cr.e; k += Math.max(1, Math.round(0.0075 * sc(k) / ds))) { var a = ptx(k, -WHi(k) * 0.92), b = ptx(k, WHi(k) * 0.92); ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.lineWidth = Math.max(1, Math.max(0.0018, w * 0.1) * sc(k) * UU); ctx.stroke(); } });

    /* ---- kerbs ---- */
    var kl = Math.max(0.009, w * 0.62), kOut = 1 + shF * 0.45 + 0.5;
    function kerb(i0, i1, side, cols) {
      var q = i0, cnt = 0, step, e;
      while (q < i1) { step = Math.max(1, kl * sc(Math.round(q)) / ds); e = Math.min(i1, Math.round(q + step)); if (e <= Math.round(q)) e = Math.round(q) + 1; strip(Math.round(q), e, 1, kOut, cols[cnt % 2], side); q += step; cnt++; }
    }
    A.C.forEach(function (cr) {
      var span = cr.e - cr.s, ka = Math.max(Math.round(span * 0.35), Math.round(0.015 / ds));
      kerb(cr.a - ka, cr.a + ka, cr.sg, R.KB);
      kerb(cr.a + Math.round(span * 0.15), cr.e + Math.round(0.025 / ds), -cr.sg, R.KB);
    });
    /* ---- DRS zones, start line, grid ---- */
    var nd = Math.min(A.S.length, 1 + (rng() < 0.6 ? 1 : 0) + (rng() < 0.25 ? 1 : 0)); if (nd < 1) nd = 1;
    for (j = 0; j < Math.min(nd, A.S.length); j++) {
      var zs = A.S[j], side2 = pit && j === 0 ? -pit.side : -A.orient, dash = 2;
      for (var k = zs.s + Math.round((zs.e - zs.s) * 0.12); k < zs.e - (zs.e - zs.s) * 0.12; k += dash * 2) { dash = Math.max(2, Math.round(0.012 * sc(k) / ds)); var so2 = side2 * (WHi(k) * KF + Math.max(0.008 * sc(k), WHi(k) * 0.55)); line(ptx(k, so2), ptx(k + dash, so2), R.L[0], Math.max(1, Math.max(0.0035, w * 0.26) * sc(k) * UU)); }
      var dk0 = zs.s + Math.round((zs.e - zs.s) * 0.08); line(ptx(dk0, side2 * (WHi(dk0) * KF + 0.003 * sc(dk0))), ptx(dk0, side2 * (WHi(dk0) * KF + Math.max(0.02 * sc(dk0), WHi(dk0) * 1.1))), R.L[0], Math.max(1, Math.max(0.003, w * 0.22) * sc(dk0) * UU));
    }
    var sl = ms.s + Math.round(mlen * 0.62), wS = WHi(sl), sS = sc(sl), nsq = 5, sq = 2 * wS * (1 + shF * 0.45) / nsq, rows = 3, slotC = lum(hexRgb(R.A)) > 128 ? R.dark : R.light;
    for (var rI = 0; rI < rows; rI++) for (var cI = 0; cI < nsq; cI++) {
      var kk = sl + Math.round(rI * sq / ds), o0 = -wS * (1 + shF * 0.45) + cI * sq, q1 = ptx(kk, o0), q2 = ptx(kk, o0 + sq), q3 = ptx(kk + Math.max(1, Math.round(sq / ds)), o0 + sq), q4 = ptx(kk + Math.max(1, Math.round(sq / ds)), o0);
      poly([q1, q2, q3, q4], (rI + cI) % 2 ? R.dark : R.light);
    }
    // start / finish gantry: a bold bar across the full track, past both shoulders
    (function () { var kb = sl - Math.max(1, Math.round(0.003 / ds)), ext = wS * KF + Math.max(0.012 * sS, wS * 0.6), lwB = Math.max(2, Math.max(0.0045 * sS, wS * 0.3) * UU);
      ctx.lineCap = 'butt'; line(ptx(kb, -ext), ptx(kb, ext), slotC === R.light ? R.dark : R.light, lwB * 1.9); line(ptx(kb, -ext), ptx(kb, ext), slotC, lwB); ctx.lineCap = 'round'; })();
    // tape hook at the zero end: a tab with two rivets on the graduated side of the start line
    (function () { var kh = sl - Math.max(1, Math.round(0.003 / ds)), o0 = tSide * WHi(kh) * KF, o1 = tSide * (WHi(kh) * KF + Math.max(0.008, WHi(kh) * 0.55)), dl = Math.max(2, Math.round(Math.max(0.007, WHi(kh) * 0.5) / ds));
      poly([ptx(kh - dl, o0), ptx(kh - dl, o1), ptx(kh + 1, o1), ptx(kh + 1, o0)], R.KB[1]);
      [0.3, 0.7].forEach(function (f) { var pr = ptx(kh - Math.round(dl * 0.5), o0 + (o1 - o0) * f); disc(pr[0], pr[1], Math.max(0.0014, WHi(kh) * 0.1), R.A); }); })();
    var slots = 10 + 2 * rng.int(0, 5), gs = Math.max(1, Math.round(0.0105 / ds));
    var kqs = sl - Math.round(0.012 * sS / ds);
    for (j = 0; j < slots; j++) { var wq = WHi(kqs), lat = (j % 2 ? 1 : -1) * wq * 0.45, sq2 = sc(kqs), lwq = Math.max(1, 0.0022 * UU * sq2); line(ptx(kqs, lat - wq * 0.32), ptx(kqs, lat + wq * 0.32), slotC, lwq); line(ptx(kqs, lat - wq * 0.32), ptx(kqs - Math.round(0.004 * sq2 / ds), lat - wq * 0.32), slotC, lwq); kqs -= Math.max(1, Math.round(0.0105 * sq2 / ds)); }
    /* ---- telemetry racing line ---- */
    var off = new Float64Array(n);
    for (i = 0; i < n; i++) off[i] = WHi(i) * 0.62 * Math.tanh(0.09 * (1.8 * A.km[i] - 0.8 * A.kw[i]));
    function rline(i0, i1) {
      var a0 = i0, cur = A.spd[((i0 % n) + n) % n], k, ii;
      function hk(z) { return Math.max(0.5 / UU, 0.0017 * sc(z), WHi(z) * 0.15); }
      function emit(s0, e0, cl) {
        var L1 = [], L0 = [], z, col = R.L[[0, 2, 1][cl]];
        for (z = s0; z <= e0; z++) { ii = ((z % n) + n) % n; L1.push(ptx(ii, off[ii] + hk(ii))); L0.push(ptx(ii, off[ii] - hk(ii))); }
        poly(L1.concat(L0.reverse()), col);
        [s0, e0].forEach(function (z2) { var i3 = ((z2 % n) + n) % n, pp = ptx(i3, off[i3]); disc(pp[0], pp[1], hk(i3), col); });
      }
      for (k = i0 + 1; k <= i1; k++) { ii = ((k % n) + n) % n; var cl = A.spd[ii]; if (cl !== cur) { emit(a0, k, cur); a0 = k; cur = cl; } }
      emit(a0, i1, cur);
    }
    rline(0, n);
    /* ---- over / under bridge ---- */
    if (tpl.cross && c.cp && overI >= 0) {
      var over = overI >= 0 ? overI : 0, hl = Math.round((WHi(over) * 7 + 0.03) / ds); // painter's order: the higher crossing section is repainted last
      ctx.fillStyle = R.dark === R.A ? R.T1 : R.dark; shadowStrip(over - hl, over + hl, KF, 1, 0);
      ribbon(over - hl, over + hl, false, 'butt'); rline(over - hl, over + hl);
      [-1, 1].forEach(function (sd) { ctx.beginPath(); for (var k = over - hl; k <= over + hl; k++) { var p = ptx(k, sd * (WHi(k) * KF + 0.003)); ctx[k === over - hl ? 'moveTo' : 'lineTo'](X(p[0]), Y(p[1])); } ctx.strokeStyle = R.A; ctx.lineCap = 'butt'; ctx.lineWidth = Math.max(1.5, 0.004 * UU); ctx.stroke(); });
      [over - hl, over + hl].forEach(function (k) { line(ptx(k, -(WHi(k) * KF + 0.005)), ptx(k, WHi(k) * KF + 0.005), R.A, Math.max(1.5, 0.004 * UU)); });
      ctx.lineCap = 'round';
    }
    /* ---- sector ticks & corner pips ---- */
    var secC = R.SEC;
    for (j = 0; j < 3; j++) { var ks2 = sl + Math.round(n * j / 3); if (j) line(ptx(ks2, -(WHi(ks2) * KF + Math.max(0.016 * sc(ks2), WHi(ks2) * 0.9))), ptx(ks2, WHi(ks2) * KF + Math.max(0.016 * sc(ks2), WHi(ks2) * 0.9)), R.A === R.light && ed === 'blueprint' ? R.light : R.A, Math.max(1.5, 0.0045 * UU * sc(ks2)));
      for (var dI = 0; dI <= j; dI++) disc(ptx(ks2 + Math.round((0.012 + dI * 0.009) * sc(ks2) / ds), -A.orient * (WHi(ks2) * KF + Math.max(0.022 * sc(ks2), WHi(ks2) * 1.1)))[0], ptx(ks2 + Math.round((0.012 + dI * 0.009) * sc(ks2) / ds), -A.orient * (WHi(ks2) * KF + Math.max(0.022 * sc(ks2), WHi(ks2) * 1.1)))[1], 0.0035 * sc(ks2), secC[j]); }
    A.C.forEach(function (cr) { var dep = WHi(cr.a) * KF + Math.max(0.012 * sc(cr.a), WHi(cr.a) * 0.7); var p = ptx(cr.a, -cr.sg * dep); disc(p[0], p[1], 0.0042 * sc(cr.a), R.A); disc(p[0], p[1], 0.0018 * sc(cr.a), R.E); });
    /* ---- apex markers on the racing line ---- */
    A.C.forEach(function (cr) { var apR = Math.max(0.0035 * sc(cr.a), WHi(cr.a) * 0.32), p = ptx(cr.a, off[((cr.a % n) + n) % n]); disc(p[0], p[1], apR, R.A); disc(p[0], p[1], apR * 0.55, R.KB[0] === R.A ? R.KB[1] : R.KB[0]); });
    /* ---- numbered corners (T1, T2 ...) in race order from the start line, placed only where they fit ---- */
    var ordered = A.C.slice().sort(function (a, b) { return ((a.a - sl) % n + n) % n - ((b.a - sl) % n + n) % n; }).slice(0, 24);
    if (ordered.length > 10) { var keepL = ordered.slice(1).sort(function (a, b) { return Math.abs(b.turn) - Math.abs(a.turn); }).slice(0, 8); keepL.push(ordered[0]); ordered.forEach(function (cr, q) { cr.num = q + 1; }); ordered = ordered.filter(function (cr) { return keepL.indexOf(cr) >= 0; }); }
    else ordered.forEach(function (cr, q) { cr.num = q + 1; });
    var fsP = clamp(0.021 + w * 0.25, 0.021, 0.03), placed = [], labTxt = lum(hexRgb(R.A)) > 128 ? R.dark : R.light;
    ctx.font = '700 ' + Math.max(6, Math.round(fsP * UU)) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ordered.forEach(function (cr, q) {
      var fsq = fsP * sc(cr.a); ctx.font = '700 ' + Math.max(6, Math.round(fsq * UU)) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
      var txt = 'T' + cr.num, tw2 = ctx.measureText(txt).width / UU + fsq * 0.55, th2 = fsq * 1.15, base = WHi(cr.a) * (1 + shF * 0.45 + 0.5) + 0.006;
      var cands = [-cr.sg, cr.sg], ok = null;
      for (var ci = 0; ci < 2 && !ok; ci++) for (var ex2 = 0; ex2 < 3 && !ok; ex2++) {
        var dd = base + th2 * 0.75 + ex2 * th2 * 0.6, p = ptx(cr.a, cands[ci] * dd), x0 = p[0] - tw2 / 2, y0 = p[1] - th2 / 2;
        if (x0 < 0.006 || y0 < 0.006 || x0 + tw2 > PW - 0.006 || y0 + th2 > PH - 0.006) continue;
        var clear = true, rad = Math.hypot(tw2, th2) / 2;
        for (var k = 0; k < n && clear; k += 3) { var dx = P[k][0] - p[0], dy = P[k][1] - p[1], need = rad + WHi(k) * KF + 0.003; if (dx * dx + dy * dy < need * need) clear = false; }
        for (k = 0; k < placed.length && clear; k++) if (Math.abs(placed[k][0] - p[0]) < (tw2 + placed[k][2]) / 2 + 0.004 && Math.abs(placed[k][1] - p[1]) < th2 + 0.004) clear = false;
        if (clear) ok = [p[0], p[1], tw2];
      }
      if (!ok) return; placed.push(ok);
      var bx = X(ok[0] - tw2 / 2), by = Y(ok[1] - th2 / 2), bw = tw2 * UU, bh = th2 * UU, rr = bh * 0.28;
      ctx.beginPath(); ctx.moveTo(bx + rr, by); ctx.arcTo(bx + bw, by, bx + bw, by + bh, rr); ctx.arcTo(bx + bw, by + bh, bx, by + bh, rr); ctx.arcTo(bx, by + bh, bx, by, rr); ctx.arcTo(bx, by, bx + bw, by, rr); ctx.closePath();
      ctx.fillStyle = R.A; ctx.fill(); ctx.fillStyle = labTxt; ctx.fillText(txt, X(ok[0]), Y(ok[1]) + bh * 0.04);
    });
    ctx.restore();
    /* ---- coordinate ticks, colour key, telemetry trace: overlaid inside the
       full-bleed sheet (no frame, no margin) ---- */
    var fl = Math.max(1, Math.round(S * 0.0014));
    ctx.beginPath(); var tk = S * 0.008;
    for (var tx = PW / 2 % 0.05; tx < PW; tx += 0.05) { var big = Math.abs(((tx - PW / 2) / 0.25) - Math.round((tx - PW / 2) / 0.25)) < 0.01, tl = tk * (big ? 1.8 : 1); ctx.moveTo(X(tx), 0); ctx.lineTo(X(tx), tl); ctx.moveTo(X(tx), H); ctx.lineTo(X(tx), H - tl); }
    for (var ty = PH / 2 % 0.05; ty < PH; ty += 0.05) { var big2 = Math.abs(((ty - PH / 2) / 0.25) - Math.round((ty - PH / 2) / 0.25)) < 0.01, tl2 = tk * (big2 ? 1.8 : 1); ctx.moveTo(0, Y(ty)); ctx.lineTo(tl2, Y(ty)); ctx.moveTo(W, Y(ty)); ctx.lineTo(W - tl2, Y(ty)); }
    ctx.strokeStyle = R.A; ctx.globalAlpha = 0.8; ctx.lineWidth = fl; ctx.stroke(); ctx.globalAlpha = 1;
    var kcols = R.cols.slice().sort(function (a, b) { return a.l - b.l; }), swW = S * 0.03, swH = Math.max(3, S * 0.011), kx = W - S * 0.02 - swW * kcols.length, ky = H - S * 0.02 - swH;
    kcols.forEach(function (cc, k) { ctx.fillStyle = cc.hex; ctx.fillRect(Math.round(kx + k * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = R.A; ctx.lineWidth = fl; ctx.strokeRect(Math.round(kx) - fl / 2, Math.round(ky) - fl / 2, Math.round(swW * kcols.length) + fl, Math.round(swH) + fl);
    // telemetry trace overlaid bottom-left: the lap speed profile as a tiny line graph
    var gw = S * 0.22, gh = S * 0.03, gx0 = S * 0.02, gy0 = H - S * 0.02;
    ctx.globalAlpha = 0.75; ctx.fillStyle = R.G; ctx.fillRect(gx0 - S * 0.006, gy0 - gh - S * 0.006, gw + S * 0.012, gh + S * 0.012); ctx.globalAlpha = 1;
    ctx.beginPath();
    for (k = 0; k <= 200; k++) { var ii2 = (sl + Math.floor(k / 200 * n)) % n; ctx[k ? 'lineTo' : 'moveTo'](gx0 + gw * k / 200, gy0 - gh * A.v[ii2]); }
    ctx.strokeStyle = R.L[0] === R.G ? R.A : R.L[0]; ctx.lineWidth = fl; ctx.stroke();
    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var km = fam.km[0] + (fam.km[1] - fam.km[0]) * ((c.L * 997.13) % 1);
    var turns = A.C.length, drs = Math.max(1, Math.min(nd, A.S.length || 1));
    var tn = c.ten || { T: 2, so: 0.9 }, tN = tn.T, som = 1.8 + (tn.so - 0.45) / 0.95 * 2.5;
    var hmn = 1, hmx = 0; for (i = 0; i < n; i++) { if (ELH[i] < hmn) hmn = ELH[i]; if (ELH[i] > hmx) hmx = ELH[i]; } var rise = Math.round(4 + (hmx - hmn) * 85);
    var tele = km.toFixed(2) + ' km · ' + turns + ' Turns · Tension ' + tN.toFixed(1) + ' N · Standout ' + som.toFixed(1) + ' m · Rise ' + rise + ' m';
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
