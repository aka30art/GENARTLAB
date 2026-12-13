// TRIBUNA — sculptural aerial stadium engine for GENARTLAB (13 Dec 2026), engine #42, v3.
//
// v3 (13 Dec 2026, user: "make it just stadiums, don't be shackled by usual shapes"): only stadiums seen from above, no
// surroundings at all. Each stadium is a sculptural footprint (centreline strip or filled pitch region) whose seating
// tiers, concourse gaps, roof canopies, ribs, masts and pitch markings are exact offset bands of that footprint
// (stroked round / mitre / bevel joins), so every strange form still reads as a pitch ringed by tiers: spiral, crescent,
// star, interlocking rings, stepped cross, lozenge, twisted ring, superellipse, petal, nested bowls, broken shards,
// amoeba. Tier and roof band thicknesses vary strongly, each tier takes a different palette colour, flat Brutalist
// offset shadows fall on the tier below, and the Bauhaus colour field, disc and bars plus the blueprint module grid
// sit behind. Four compositions: Bleed Close (cropped by the frame), Full Plate, Twin Cluster (2-3 stadiums stacked as a
// collage) and Blueprint Overlay (axis lines, dimension chains, bubbles, construction circles, crop marks).
// Family ids are unchanged from v1 / v2; the names follow the new shapes.
// Traits (exactly 4): Family, Palette, Composition, Capacity.
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'english-terrace', name: 'Spiral Bowl', w: 5, cap: [30000, 70000] },
    { id: 'cantilever-bowl', name: 'Crescent Stand', w: 5, cap: [40000, 80000] },
    { id: 'arch-crown', name: 'Star Bowl', w: 5, cap: [45000, 90000] },
    { id: 'cricket-oval', name: 'Interlocking Rings', w: 5, cap: [60000, 110000] },
    { id: 'diamond-park', name: 'Stepped Ziggurat', w: 5, cap: [35000, 85000] },
    { id: 'centre-court', name: 'Lozenge Cauldron', w: 5, cap: [12000, 30000] },
    { id: 'velodrome', name: 'Twisted Ring', w: 5, cap: [20000, 60000] },
    { id: 'olympic-track', name: 'Superellipse Bowl', w: 5, cap: [50000, 90000] },
    { id: 'retractable-roof', name: 'Petal Bowl', w: 5, cap: [40000, 75000] },
    { id: 'colosseum-ring', name: 'Nested Bowls', w: 5, cap: [45000, 85000] },
    { id: 'ice-arena', name: 'Cantilever Shards', w: 5, cap: [15000, 45000] },
    { id: 'horseshoe-stand', name: 'Amoeba Bowl', w: 5, cap: [30000, 80000] }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function weighted(rng, list) { var t = 0, i; for (i = 0; i < list.length; i++) t += list[i].w; var r = rng() * t; for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; } return list[list.length - 1]; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx * (mx / 255) : 0; }
  function hx(c) { return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function uniqCols(p) { var seen = {}, out = []; p.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; out.push({ hex: hx(c), rgb: c, l: lum(c), s: sat(c) }); }); return out; }
  function fmtInt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------- colour roles ---------- */
  function roles(palette, rng) {
    var cols = uniqCols(palette), byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var vivid = cols.filter(function (c) { return c.l > 50 && c.l < 215 && c.s > 0.35; }).sort(function (a, b) { return b.s - a.s; });
    var u = rng(), ed = u < 0.42 ? 'paper' : u < 0.74 ? 'blueprint' : (vivid.length && cols.length >= 4 ? 'bauhaus' : 'paper');
    var G = ed === 'paper' ? byL[byL.length - 1] : ed === 'blueprint' ? byL[0] : vivid[0];
    var o = cols.filter(function (c) { return c !== G; }); if (!o.length) o = [G];
    var K = o.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var rest = o.filter(function (c) { return c !== K; }).sort(function (a, b) { return b.s - a.s; }); if (!rest.length) rest = [K];
    var A1 = rest[0], A2 = rest[1] || K, C = rest[2] || (rest[1] ? rest[0] : K);
    if (rng() < 0.4 && rest[1]) { var t = A1; A1 = A2; A2 = t; }
    var dark = byL[0];
    var shadow = G === dark ? 'rgba(0,0,0,0.42)' : 'rgba(' + dark.rgb.join(',') + ',0.62)';
    function far(cl, cands) { return cands.slice().sort(function (a, b) { return cdist(b.rgb, cl.rgb) - cdist(a.rgb, cl.rgb); })[0].hex; }
    return { ed: ed, cols: cols, G: G.hex, K: K.hex, A1: A1.hex, A2: A2.hex, C: C.hex, shadow: shadow, dark: dark.hex, light: byL[byL.length - 1].hex,
      onA1: far(A1, [G, K]), onC: far(C, [G, K]), onA2: far(A2, [G, K]), Co: C, A1o: A1, A2o: A2, Go: G, Ko: K };
  }

  /* ---------- geometry helpers ---------- */
  function polar(n, fn) { var out = [], k; for (k = 0; k < n; k++) { var t = k / n * TAU, r = fn(t); out.push([r[0] !== undefined ? r[0] : 0, r[1] !== undefined ? r[1] : 0]); } return out; }
  function perimOf(pts, closed) { var L = 0, i, n = pts.length; for (i = 0; i < n - (closed ? 0 : 1); i++) { var a = pts[i], b = pts[(i + 1) % n]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } return L; }
  function areaSign(pts) { var a = 0, i, n = pts.length; for (i = 0; i < n; i++) { var p = pts[i], q = pts[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a >= 0 ? 1 : -1; }
  function along(pts, closed, count) {
    var n = pts.length, cum = [0], i, tot = 0, edges = n - (closed ? 0 : 1);
    for (i = 0; i < edges; i++) { var a = pts[i], b = pts[(i + 1) % n]; tot += Math.hypot(b[0] - a[0], b[1] - a[1]); cum.push(tot); }
    var out = [], k, e = 0;
    for (k = 0; k < count; k++) {
      var s = (closed ? (k + 0.5) / count : (k + 0.5) / count) * tot; while (e < edges - 1 && cum[e + 1] < s) e++;
      var p0 = pts[e], p1 = pts[(e + 1) % n], el = Math.max(1e-9, cum[e + 1] - cum[e]), u = (s - cum[e]) / el, tx = (p1[0] - p0[0]) / el, ty = (p1[1] - p0[1]) / el;
      out.push({ x: p0[0] + (p1[0] - p0[0]) * u, y: p0[1] + (p1[1] - p0[1]) * u, tx: tx, ty: ty });
    }
    return out;
  }
  // tiers, inner -> outer: {d0, d1, ci (colour slot), rows, solid, roof, over, brk}
  function mkTiers(rng, n, total, o) {
    o = o || {}; var w = [], sum = 0, i, tiers = [], gaps = [], gsum = 0;
    for (i = 0; i < n; i++) { w.push(0.18 + Math.pow(rng(), 2.2) * 3); sum += w[i]; gaps.push(rng.range(0.012, 0.05)); gsum += gaps[i]; }
    var inner = rng.range(0, 0.05), cur = inner, avail = Math.max(0.1, total - gsum - inner), ci = rng.int(0, 5);
    for (i = 0; i < n; i++) {
      var t = w[i] / sum * avail; ci = (ci + 1 + rng.int(0, 1)) % 7;
      var tier = { d0: cur, d1: cur + t, ci: ci, rows: Math.max(1, Math.min(7, Math.round(t / 0.045))), solid: t < 0.09 || rng() < 0.3 };
      if (o.broken && (i >= n - 2 || rng() < 0.4)) tier.brk = { n: o.segs ? o.segs + rng.int(0, 3) : rng.int(5, 12), duty: o.gapOne ? 0.8 : rng.range(0.55, 0.85), off: rng() };
      tiers.push(tier); cur = tier.d1 + gaps[i];
    }
    if (o.roof) { var ri = rng() < 0.65 ? n - 1 : Math.max(0, n - 2), rt = tiers[ri]; rt.roof = o.roof; rt.over = rng.range(0.04, 0.26); if (o.roof === 'panels' || o.roof === 'shards') rt.brk = { n: o.roof === 'shards' ? rng.int(4, 8) : rng.int(10, 22), duty: o.roof === 'shards' ? rng.range(0.55, 0.78) : rng.range(0.62, 0.86), off: rng() }; }
    return tiers;
  }
  function body(pts, closed, region, pw, tiers, o) { o = o || {}; var B = { pts: pts, closed: closed, region: region, pw: pw, tiers: tiers, ribs: o.ribs === undefined ? 56 : o.ribs, masts: o.masts || 0, cable: o.cable || 0, fillSlot: o.fillSlot || 'A1', marks: o.marks === undefined ? true : o.marks, gapG: !!o.gapG }; return B; }
  var GEN = {};
  GEN['english-terrace'] = function (rng) { // Spiral Bowl: a pitch strip coiling round itself
    var pw = rng.range(0.14, 0.26), tiers = mkTiers(rng, rng.int(1, 3), rng.range(0.2, 0.46), { roof: rng() < 0.5 ? 'ring' : null }), dOut = tiers[tiers.length - 1].d1 + (tiers[tiers.length - 1].over || 0);
    var turns = rng.range(1.5, 2.3), sp = pw + 2 * dOut + rng.range(0.06, 0.16), r0 = sp * rng.range(0.35, 0.6), pts = [], th;
    for (th = 0; th <= turns * TAU; th += 0.07) { var r = r0 + sp * th / TAU; pts.push([r * Math.cos(th), r * Math.sin(th)]); }
    return { bodies: [body(pts, false, false, pw, tiers, { ribs: 90, gapG: rng() < 0.4 })], join: 'round' };
  };
  GEN['cantilever-bowl'] = function (rng) { // Crescent Stand: pitch shaped like a moon, tiers wrap the horns
    var phi = rng.range(0.35, 0.85), r2 = rng.range(0.74, 0.88), c = rng.range(0.38, 0.62), x = (1 - r2 * r2 + c * c) / (2 * c), y = Math.sqrt(Math.max(0.001, 1 - x * x)), pts = [], k;
    var a0 = Math.atan2(y, x), n1 = 90;
    for (k = 0; k <= n1; k++) { var a = a0 + (TAU - 2 * a0) * k / n1; pts.push([Math.cos(a), Math.sin(a)]); }
    pts = pts.concat(innerArc(c, r2, x, y, n1));
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 4), rng.range(0.32, 0.8), { roof: rng() < 0.6 ? 'ring' : 'panels' }), { ribs: 70, masts: rng() < 0.4 ? 9 : 0 })], join: rng() < 0.5 ? 'round' : 'miter' };
  };
  function innerArc(c, r2, x, y, n) { // arc of circle (centre (c,0), radius r2) from (x,-y) round the left side to (x,y)
    var a0 = Math.atan2(-y, x - c), a1 = Math.atan2(y, x - c), out = [], k; if (a0 < a1) a0 += TAU; // go decreasing angle through PI
    for (k = 0; k <= n; k++) { var a = a0 + (a1 - a0) * k / n; out.push([c + r2 * Math.cos(a), r2 * Math.sin(a)]); } return out;
  }
  GEN['arch-crown'] = function (rng) { // Star Bowl
    var k = rng.int(5, 9), ratio = rng.range(0.38, 0.66), pts = [], i;
    for (i = 0; i < 2 * k; i++) { var a = i * PI / k + (rng() - 0.5) * 0.06, r = (i % 2 ? ratio : 1) * (1 + (rng() - 0.5) * 0.12); pts.push([r * Math.cos(a), r * Math.sin(a)]); }
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 4), rng.range(0.22, 0.6), { roof: rng() < 0.5 ? 'shards' : null }), { ribs: 80, masts: k })], join: 'miter' };
  };
  GEN['cricket-oval'] = function (rng) { // Interlocking Rings
    var n = rng.int(3, 4), R0 = 0.55, bodies = [], weave = [], i, cs = [], mx = 0;
    for (i = 0; i < n; i++) { var cx = (i - (n - 1) / 2) * R0 * 1.3, cy = (i % 2 ? 1 : -1) * R0 * 0.55; cs.push([cx, cy]); }
    for (i = 0; i < n; i++) {
      var pw = rng.range(0.1, 0.2), tiers = mkTiers(rng, rng.int(1, 3), rng.range(0.14, 0.3), { roof: rng() < 0.3 ? 'ring' : null }), pts = polar(150, function (t) { return [cs[i][0] + R0 * Math.cos(t), cs[i][1] + R0 * Math.sin(t)]; });
      var B = body(pts, true, false, pw, tiers, { ribs: 46, gapG: rng() < 0.4 }); B.cc = cs[i]; bodies.push(B);
    }
    for (i = 0; i < n - 1; i++) { var a = cs[i], b = cs[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), h = Math.sqrt(Math.max(0, R0 * R0 - d * d / 4)), mxp = (a[0] + b[0]) / 2, myp = (a[1] + b[1]) / 2, s = i % 2 ? 1 : -1;
      weave.push({ a: i, x: mxp + s * h * (-dy / d), y: myp + s * h * (dx / d), r: 0.42 }); }
    return { bodies: bodies, join: 'round', weave: weave };
  };
  GEN['diamond-park'] = function (rng) { // Stepped Ziggurat: a stepped cross seen from above
    var aw = rng.range(0.28, 0.5), L = [rng.range(0.7, 1.4), rng.range(0.7, 1.4), rng.range(0.7, 1.4), rng.range(0.7, 1.4)];
    for (var q = 0; q < 4; q++) if (rng() < 0.28) L[q] = aw;
    var pts = [[-aw, -L[0]], [aw, -L[0]], [aw, -aw], [L[1], -aw], [L[1], aw], [aw, aw], [aw, L[2]], [-aw, L[2]], [-aw, aw], [-L[3], aw], [-L[3], -aw], [-aw, -aw]];
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 5), rng.range(0.3, 0.9), { roof: rng() < 0.4 ? 'ring' : null }), { ribs: 54, gapG: rng() < 0.5 })], join: 'miter' };
  };
  GEN['centre-court'] = function (rng) { // Lozenge Cauldron
    var a = 1, b = rng.range(0.5, 0.76), ch = rng.range(0, 0.22), pts = [[0, -b], [a * (1 - ch), -b * ch * 0.5], [a, 0], [a * (1 - ch), b * ch * 0.5], [0, b], [-a * (1 - ch), b * ch * 0.5], [-a, 0], [-a * (1 - ch), -b * ch * 0.5]];
    if (ch < 0.05) pts = [[0, -b], [a, 0], [0, b], [-a, 0]];
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.4, 0.9), { roof: rng() < 0.5 ? 'ring' : null }), { ribs: 40, cable: rng() < 0.5 ? 9 : 0 })], join: rng() < 0.5 ? 'bevel' : 'miter' };
  };
  GEN['velodrome'] = function (rng) { // Twisted Ring
    var k = rng.int(2, 4), ph = rng() * TAU, amp = rng.range(0.22, 0.38), sq = rng.range(0.65, 1), pw = rng.range(0.12, 0.22);
    var pts = polar(320, function (t) { var r = 1 + amp * Math.cos(k * t + ph) + 0.09 * Math.cos((k + 1) * t * 2 + ph * 0.5); return [r * Math.cos(t), r * Math.sin(t) * sq]; });
    var tiers = mkTiers(rng, rng.int(1, 3), rng.range(0.14, 0.34), { roof: rng() < 0.4 ? 'ring' : null }), pk = 0.18;
    return { bodies: [body(pts, true, false, pw, tiers, { ribs: 110, masts: rng() < 0.5 ? 12 : 0 })], join: 'round' };
  };
  GEN['olympic-track'] = function (rng) { // Superellipse Bowl
    var nn = rng.range(3, 6), a = rng.range(1.35, 1.6), b = rng.range(0.75, 1), pts = polar(280, function (t) { var c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / nn), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / nn)]; });
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 4), rng.range(0.28, 0.7), { roof: 'ring' }), { ribs: 100, masts: rng.int(8, 16), cable: 12 })], join: 'round' };
  };
  GEN['retractable-roof'] = function (rng) { // Petal Bowl
    var k = rng.int(5, 8), amp = rng.range(0.28, 0.4), pts = polar(300, function (t) { var r = 1 + amp * Math.cos(k * t); return [r * Math.cos(t), r * Math.sin(t)]; });
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 4), rng.range(0.16, 0.4), { roof: 'panels' }), { ribs: 80, cable: 14 })], join: 'round' };
  };
  GEN['colosseum-ring'] = function (rng) { // Nested Bowls
    var n = rng.int(3, 4), bodies = [], i, ph = [rng() * TAU, rng() * TAU], ox = 0, oy = 0, fills = ['A1', 'A2', 'C', 'A1'];
    for (i = 0; i < n; i++) {
      var rad = 1 - i * (0.74 / n), step = 0.74 / n, jx = rng.range(-0.06, 0.06), jy = rng.range(-0.06, 0.06); ox += jx; oy += jy;
      var pts = polar(220, function (t) { var r = rad * (1 + 0.09 * Math.cos(2 * t + ph[0]) + 0.05 * Math.cos(3 * t + ph[1])); return [ox + r * Math.cos(t), oy + r * Math.sin(t) * 0.86]; });
      var tiers = mkTiers(rng, rng.int(1, 2), Math.max(0.1, step * 0.56), { roof: i === 0 && rng() < 0.4 ? 'ring' : null });
      bodies.push(body(pts, true, true, 0, tiers, { ribs: i < 2 ? 70 : 0, fillSlot: fills[i % 4], marks: i === n - 1, gapG: rng() < 0.4 }));
    }
    return { bodies: bodies, join: 'round' };
  };
  GEN['ice-arena'] = function (rng) { // Cantilever Shards
    var n = rng.int(7, 10), pts = [], i, ang = []; for (i = 0; i < n; i++) ang.push((i + rng.range(-0.3, 0.3)) / n * TAU);
    for (i = 0; i < n; i++) { var r = rng.range(0.55, 1.25); pts.push([r * Math.cos(ang[i]), r * Math.sin(ang[i]) * 0.8]); }
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(3, 4), rng.range(0.4, 0.9), { broken: true, roof: 'shards' }), { ribs: 0, cable: 7 })], join: 'miter' };
  };
  GEN['horseshoe-stand'] = function (rng) { // Amoeba Bowl: lopsided blob, outer tiers broken open on one side
    var p = [rng() * TAU, rng() * TAU, rng() * TAU], a = [rng.range(0.14, 0.26), rng.range(0.08, 0.18), rng.range(0.05, 0.12)], pts = polar(300, function (t) { var r = 1 + a[0] * Math.cos(2 * t + p[0]) + a[1] * Math.cos(3 * t + p[1]) + a[2] * Math.cos(5 * t + p[2]); return [r * Math.cos(t) * 1.15, r * Math.sin(t) * 0.88]; });
    return { bodies: [body(pts, true, true, 0, mkTiers(rng, rng.int(2, 4), rng.range(0.3, 0.75), { broken: true, gapOne: true, segs: 1, roof: rng() < 0.5 ? 'panels' : null }), { ribs: 0, masts: 0 })], join: 'round' };
  };

  /* ---------- print grain ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.4); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } d[k + 3] = 255; } }
      ctx.putImageData(img, 0, y0);
    }
  }


  function mkPath(B) { var p = new Path2D(), pts = B.pts, i; p.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); if (B.closed) p.closePath(); return p; }
  function finish(st) {
    st.bodies.forEach(function (B) {
      B.path = mkPath(B); B.P = perimOf(B.pts, B.closed); B.broken = false; var mx = 0;
      B.tiers.forEach(function (t) { if (t.brk) { var sg = B.P / t.brk.n; t.dash = [sg * t.brk.duty, sg * (1 - t.brk.duty)]; t.dOff = t.brk.off * sg; B.broken = true; } mx = Math.max(mx, t.d1 + (t.over || 0)); });
      B.dOut = mx; B.margin = B.pw / 2 + mx + 0.05;
    });
    return st;
  }
  function extent(st, th) {
    var c = Math.cos(th), s = Math.sin(th), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    st.bodies.forEach(function (B) { var m = B.margin, pts = B.pts, i; for (i = 0; i < pts.length; i += (pts.length > 160 ? 2 : 1)) { var x = c * pts[i][0] - s * pts[i][1], y = s * pts[i][0] + c * pts[i][1]; if (x - m < x0) x0 = x - m; if (x + m > x1) x1 = x + m; if (y - m < y0) y0 = y - m; if (y + m > y1) y1 = y + m; } });
    return [x0, x1, y0, y1];
  }
  function place(st, box, fit, aligned, th0, jx, jy) {
    var th = th0, best = -1, k, ex;
    if (aligned) { for (k = 0; k < 36; k++) { var t = k * PI / 36, e2 = extent(st, t), sc2 = Math.min(box.w / (e2[1] - e2[0]), box.h / (e2[3] - e2[2])); if (sc2 > best + 1e-9) { best = sc2; th = t; } } }
    ex = extent(st, th); var sc = Math.min(box.w / (ex[1] - ex[0]), box.h / (ex[3] - ex[2])) * fit;
    return { th: th, sc: sc, qx: (ex[0] + ex[1]) / 2, qy: (ex[2] + ex[3]) / 2, cx: box.x + box.w / 2 + jx, cy: box.y + box.h / 2 + jy, hx: (ex[1] - ex[0]) / 2 * sc, hy: (ex[3] - ex[2]) / 2 * sc };
  }
  function inkOnHex(R, hex) { var c = hexRgb(hex); return cdist(c, hexRgb(R.K)) >= cdist(c, hexRgb(R.G)) ? R.K : R.G; }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f1ece2', '#161616', '#d8342a', '#f0b416', '#2457a6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), fam = null, i, j, k;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = weighted(rng, FAMILIES); if (!fam) fam = famPick;
    var R = roles(palette, rng);
    var tc = R.cols.map(function (c) { return c.hex; }).filter(function (h) { return h !== R.G; }); if (tc.length < 3) tc.push(R.G);
    for (i = tc.length - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); var tq = tc[i]; tc[i] = tc[j]; tc[j] = tq; }
    R.tc = tc;
    var vu = rng(), view = vu < 0.25 ? 'close' : vu < 0.55 ? 'full' : vu < 0.8 ? 'twin' : 'blueprint';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.setLineDash([]);
    ctx.fillStyle = R.G; ctx.fillRect(0, 0, W, H);

    var m = Math.round(S * 0.045), px0 = m, py0 = m, pw = W - 2 * m, ph = H - 2 * m;
    var bandH = Math.round(Math.min(pw, ph) * 0.12), band = { x: px0, y: py0 + ph - bandH, w: pw, h: bandH }, area = { x: px0, y: py0, w: pw, h: ph - bandH };
    var hair = Math.max(1, S * 0.0012);
    function seg(x0, y0, x1, y1, col, lw) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
    function rect(x, y, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); }
    function hatchClip(x0, y0, x1, y1, sp, col, lw, ang) { // assumes current clip set; draws diagonal lines covering bbox
      ctx.beginPath(); var dx = x1 - x0, dy = y1 - y0, L = dx + dy;
      if (ang) { for (var t = -dy; t < dx; t += sp) { ctx.moveTo(x0 + t, y0); ctx.lineTo(x0 + t + dy, y1); } }
      else { for (var t2 = 0; t2 < L; t2 += sp) { ctx.moveTo(x0 + t2, y0); ctx.lineTo(x0 + t2 - dy, y1); } }
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke();
    }

    /* ---- Bauhaus layer: asymmetric grid, colour field, disc, bars ---- */
    ctx.save(); ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
    var gx = [area.x + area.w * rng.range(0.16, 0.34), area.x + area.w * rng.range(0.64, 0.84)], gy = [area.y + area.h * rng.range(0.16, 0.34), area.y + area.h * rng.range(0.64, 0.84)];
    var cnr = rng.int(0, 3), bx0 = cnr & 1 ? gx[1] : area.x, bx1 = cnr & 1 ? area.x + area.w : gx[0], by0 = cnr & 2 ? gy[1] : area.y, by1 = cnr & 2 ? area.y + area.h : gy[0];
    if (rng() < 0.5) { by0 = area.y; by1 = area.y + area.h; }
    rect(bx0, by0, bx1 - bx0, by1 - by0, R.A2);
    var dcx = gx[rng.int(0, 1)], dcy = gy[rng.int(0, 1)], dr = Math.min(area.w, area.h) * rng.range(0.2, 0.34);
    ctx.beginPath(); ctx.arc(dcx, dcy, dr, 0, TAU); ctx.fillStyle = R.A1; ctx.fill();
    if (rng() < 0.55) { ctx.save(); ctx.beginPath(); ctx.rect(dcx - dr, dcy, 2 * dr, dr); ctx.clip(); ctx.beginPath(); ctx.arc(dcx, dcy, dr, 0, TAU); ctx.fillStyle = R.C; ctx.fill(); ctx.restore(); }
    var vbx = gx[rng.int(0, 1)] + (rng() - 0.5) * S * 0.04; rect(vbx, area.y, S * rng.range(0.012, 0.03), area.h, R.K);
    var hby = gy[rng.int(0, 1)]; rect(area.x, hby, area.w * rng.range(0.3, 0.7), S * rng.range(0.006, 0.014), R.K);
    /* ---- blueprint module grid ---- */
    var mod = S * 0.05; ctx.globalAlpha = R.ed === 'blueprint' ? 0.22 : 0.16; ctx.beginPath();
    for (var gxx = px0 + (pw / 2) % mod; gxx < px0 + pw; gxx += mod) { ctx.moveTo(gxx, py0); ctx.lineTo(gxx, py0 + ph); }
    for (var gyy = py0 + (ph / 2) % mod; gyy < py0 + ph; gyy += mod) { ctx.moveTo(px0, gyy); ctx.lineTo(px0 + pw, gyy); }
    ctx.strokeStyle = R.K; ctx.lineWidth = hair; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();


    /* ---- the stadiums: nothing but stadiums, full bleed inside the frame ---- */
    var nInst = view === 'twin' ? (rng() < 0.45 ? 3 : 2) : 1, insts = [], st, pl;
    var corner = [rng() < 0.5 ? -1 : 1, rng() < 0.5 ? -1 : 1];
    for (i = 0; i < nInst; i++) {
      st = finish(GEN[fam.id](rng)); var th0 = rng() * TAU, al = rng() < 0.6, jx = (rng() - 0.5), jy = (rng() - 0.5);
      if (view === 'close') pl = place(st, area, 1.4, al, th0, jx * area.w * 0.2, jy * area.h * 0.2);
      else if (view === 'full') pl = place(st, area, 0.94, al, th0, 0, 0);
      else if (view === 'blueprint') pl = place(st, area, 0.8, al, th0, 0, 0);
      else if (i === 0) pl = place(st, area, 1.0, al, th0, -corner[0] * area.w * 0.08, -corner[1] * area.h * 0.08);
      else { var sz = i === 1 ? 0.52 : 0.4, sgx = i === 1 ? corner[0] : -corner[0], sgy = i === 1 ? corner[1] : -corner[1], bw = area.w * sz, bh = area.h * sz;
        pl = place(st, { x: area.x + area.w / 2 + sgx * area.w * (0.5 - sz / 2) - bw / 2 + sgx * area.w * 0.04, y: area.y + area.h / 2 + sgy * area.h * (0.5 - sz / 2) - bh / 2 + sgy * area.h * 0.04, w: bw, h: bh }, 0.96, al, th0, 0, 0); }
      insts.push({ st: st, tf: pl });
    }
    var hatch = null;
    try { var tile = document.createElement('canvas'); tile.width = tile.height = 12; var tx = tile.getContext('2d'); tx.strokeStyle = R.G; tx.lineWidth = 1.7; tx.beginPath(); tx.moveTo(-2, 14); tx.lineTo(14, -2); tx.moveTo(-8, 8); tx.lineTo(8, -8); tx.moveTo(4, 20); tx.lineTo(20, 4); tx.stroke(); hatch = ctx.createPattern(tile, 'repeat'); tile.width = 0; } catch (e) { hatch = null; }
    ctx.save(); ctx.beginPath(); ctx.rect(area.x, area.y, area.w, area.h); ctx.clip();
    function lineW(p2, w, col, dash, doff, noRound) { ctx.lineWidth = w; ctx.strokeStyle = col; if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = doff || 0; ctx.lineCap = 'butt'; } else { ctx.setLineDash([]); ctx.lineCap = noRound ? 'butt' : 'round'; } ctx.stroke(p2); }
    function drawBody(B, st, X) {
      var p2 = B.path, e = B.pw / 2, T = B.tiers, k, t, i, L = X.L;
      var W2 = function (d) { return B.pw + 2 * d; }, lwI = L(Math.max(1, S * 0.0016)), lwR = L(Math.max(0.8, S * 0.0009)), gapCol = B.gapG ? R.G : R.K, fillCol = R[B.fillSlot];
      ctx.lineJoin = st.join; ctx.miterLimit = 4;
      for (k = T.length - 1; k >= 0; k--) {
        t = T[k]; var dash = t.dash || null, tcol = R.tc[t.ci % R.tc.length], dE = t.d1 + (t.over || 0);
        ctx.save(); ctx.translate(X.sx, X.sy); lineW(p2, W2(dE) + 2 * lwI, R.shadow, dash, t.dOff); ctx.restore();
        if (t.roof) {
          var rim = L(S * 0.0042);
          if (dash) { lineW(p2, W2(t.d1) + 2 * lwI, R.K, null); lineW(p2, W2(t.d1), tcol, null); }
          lineW(p2, W2(dE) + 2 * (lwI + rim), R.K, dash, t.dOff); lineW(p2, W2(dE) + 2 * rim, tcol, dash, t.dOff); lineW(p2, W2(dE), R.K, dash, t.dOff);
          if (hatch) { try { hatch.setTransform(new DOMMatrix().scale((S * 0.011 / 12) / X.sc)); lineW(p2, W2(dE), hatch, dash, t.dOff); } catch (e2) { /* solid roof */ } }
        } else {
          lineW(p2, W2(t.d1) + 2 * lwI, R.K, dash, t.dOff); lineW(p2, W2(t.d1), tcol, dash, t.dOff);
          if (!t.solid) for (i = 1; i < t.rows; i++) { var dd = t.d1 - (t.d1 - t.d0) * i / t.rows; ctx.globalAlpha = 0.5; lineW(p2, W2(dd) + 2 * lwR, R.K, dash, t.dOff); ctx.globalAlpha = 1; lineW(p2, W2(dd), tcol, dash, t.dOff); }
        }
        lineW(p2, W2(t.d0), gapCol, null);
      }
      var smp, sg = B.region ? areaSign(B.pts) : 0, d0 = T[0].d0, d1 = T[T.length - 1].d1;
      if (B.ribs && !B.broken) {
        smp = along(B.pts, B.closed, B.ribs); ctx.beginPath();
        smp.forEach(function (s) { var nx = s.ty, ny = -s.tx; (B.region ? [sg] : [1, -1]).forEach(function (q) { ctx.moveTo(s.x + nx * q * (e + d0), s.y + ny * q * (e + d0)); ctx.lineTo(s.x + nx * q * (e + d1), s.y + ny * q * (e + d1)); }); });
        ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.strokeStyle = R.K; ctx.globalAlpha = 0.65; ctx.lineWidth = lwR * 1.7; ctx.stroke(); ctx.globalAlpha = 1;
      }
      // pitch
      if (B.region) { lineW(p2, 2 * lwI, R.K, null); ctx.fillStyle = fillCol; ctx.fill(p2); } else { lineW(p2, B.pw + 2 * lwI, R.K, null); lineW(p2, B.pw, fillCol, null); }
      var lc = inkOnHex(R, fillCol);
      if (B.marks) {
        if (B.region) {
          var pts = along(B.pts, true, 140), cx = 0, cy = 0; pts.forEach(function (p) { cx += p.x; cy += p.y; }); cx /= pts.length; cy /= pts.length;
          var sxx = 0, sxy = 0, syy = 0; pts.forEach(function (p) { var dx = p.x - cx, dy = p.y - cy; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; });
          var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(ang), sa = Math.sin(ang), u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
          pts.forEach(function (p) { var u = (p.x - cx) * ca + (p.y - cy) * sa, v = -(p.x - cx) * sa + (p.y - cy) * ca; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; });
          var ins = Math.min(u1 - u0, v1 - v0) * 0.05;
          ctx.save(); ctx.clip(p2); lineW(p2, 2 * ins + 2 * lwR, lc, null); lineW(p2, 2 * ins, fillCol, null);
          ctx.translate(cx, cy); ctx.rotate(ang);
          var cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, sw = (u1 - u0) / 12; ctx.globalAlpha = 0.14; ctx.fillStyle = lc; for (var uu = u0, q = 0; uu < u1; uu += sw, q++) if (q % 2) ctx.fillRect(uu, v0, sw, v1 - v0); ctx.globalAlpha = 1;
          ctx.strokeStyle = lc; ctx.lineWidth = lwR * 1.5; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(cu, v0); ctx.lineTo(cu, v1); ctx.stroke();
          ctx.beginPath(); ctx.arc(cu, cv, Math.min(u1 - u0, v1 - v0) * 0.17, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cu, cv, lwR * 2.2, 0, TAU); ctx.fillStyle = lc; ctx.fill();
          var bl = (u1 - u0) * 0.15, bh = (v1 - v0) * 0.5; ctx.strokeRect(u0 + ins, cv - bh / 2, bl, bh); ctx.strokeRect(u1 - ins - bl, cv - bh / 2, bl, bh); ctx.strokeRect(u0 + ins, cv - bh * 0.25, bl * 0.4, bh * 0.5); ctx.strokeRect(u1 - ins - bl * 0.4, cv - bh * 0.25, bl * 0.4, bh * 0.5);
          ctx.restore();
        } else {
          var N = Math.max(8, Math.round(B.P / 0.28)); smp = along(B.pts, B.closed, N); ctx.beginPath();
          smp.forEach(function (s) { var nx = s.ty, ny = -s.tx; ctx.moveTo(s.x - nx * e * 0.8, s.y - ny * e * 0.8); ctx.lineTo(s.x + nx * e * 0.8, s.y + ny * e * 0.8); });
          ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.strokeStyle = lc; ctx.globalAlpha = 0.7; ctx.lineWidth = lwR * 1.2; ctx.stroke(); ctx.globalAlpha = 1;
          lineW(p2, lwR * 1.8, lc, [0.05, 0.04], 0, true);
          var s0 = along(B.pts, B.closed, 1)[0]; ctx.beginPath(); ctx.arc(s0.x, s0.y, e * 0.45, 0, TAU); ctx.lineWidth = lwR * 1.6; ctx.setLineDash([]); ctx.strokeStyle = lc; ctx.stroke();
        }
      }
      if (B.cable && B.closed) { var cn = B.cable * 2, cp = along(B.pts, true, cn); ctx.beginPath(); for (i = 0; i < B.cable; i++) for (var dj = -1; dj <= 1; dj++) { var a = cp[i], b = cp[(i + B.cable + dj + cn) % cn]; ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); } ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.strokeStyle = lc; ctx.globalAlpha = 0.5; ctx.lineWidth = lwR; ctx.stroke(); ctx.globalAlpha = 1; }
      if (B.masts) {
        smp = along(B.pts, B.closed, B.masts); var rr = L(S * 0.0075), dm = e + B.dOut + rr * 1.6;
        smp.forEach(function (s) { (B.region ? [sg] : [1, -1]).forEach(function (q) { var nx = s.ty * q, ny = -s.tx * q, mx = s.x + nx * dm, my = s.y + ny * dm; ctx.beginPath(); ctx.moveTo(s.x + nx * (e + d1), s.y + ny * (e + d1)); ctx.lineTo(mx, my); ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.strokeStyle = R.K; ctx.lineWidth = lwR * 1.3; ctx.stroke(); ctx.beginPath(); ctx.arc(mx, my, rr, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); ctx.beginPath(); ctx.arc(mx, my, rr * 0.5, 0, TAU); ctx.fillStyle = fillCol; ctx.fill(); }); });
      }
    }
    insts.forEach(function (it) {
      var tf = it.tf, c = Math.cos(-tf.th), s = Math.sin(-tf.th), ox = S * 0.011, oy = S * 0.011;
      var X = { sc: tf.sc, L: function (px) { return px / tf.sc; }, sx: (c * ox - s * oy) / tf.sc, sy: (s * ox + c * oy) / tf.sc };
      ctx.save(); ctx.translate(tf.cx, tf.cy); ctx.scale(tf.sc, tf.sc); ctx.translate(-tf.qx, -tf.qy); ctx.rotate(tf.th);
      it.st.bodies.forEach(function (B) { drawBody(B, it.st, X); });
      (it.st.weave || []).forEach(function (wv) { ctx.save(); ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, 0, TAU); ctx.clip(); drawBody(it.st.bodies[wv.a], it.st, X); ctx.restore(); });
      ctx.restore();
    });
    ctx.setLineDash([]); ctx.lineDashOffset = 0; ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    /* ---- blueprint overlay: axes, construction circles, dimension chains, bubbles, crop marks ---- */
    if (view === 'blueprint') {
      var t0 = insts[0].tf, bcx = t0.cx, bcy = t0.cy, bhx = t0.hx, bhy = t0.hy, lw = Math.max(1, S * 0.0014), ar = Math.max(bhx, bhy);
      ctx.save(); ctx.strokeStyle = R.K; ctx.lineWidth = lw;
      ctx.setLineDash([S * 0.02, S * 0.006, S * 0.002, S * 0.006]); ctx.beginPath(); ctx.moveTo(bcx, area.y); ctx.lineTo(bcx, area.y + area.h); ctx.moveTo(area.x, bcy); ctx.lineTo(area.x + area.w, bcy); ctx.stroke();
      ctx.setLineDash([S * 0.012, S * 0.007]); ctx.beginPath(); [-1, 1].forEach(function (q) { ctx.moveTo(bcx + q * bhx, area.y); ctx.lineTo(bcx + q * bhx, area.y + area.h); ctx.moveTo(area.x, bcy + q * bhy); ctx.lineTo(area.x + area.w, bcy + q * bhy); }); ctx.stroke();
      ctx.globalAlpha = 0.5; ctx.setLineDash([S * 0.004, S * 0.005]); ctx.beginPath(); [0.3, 0.55, 0.8, 1.05, 1.3].forEach(function (f) { ctx.moveTo(bcx + ar * f, bcy); ctx.arc(bcx, bcy, ar * f, 0, TAU); }); for (k = 0; k < 24; k++) { var a = k * TAU / 24; ctx.moveTo(bcx + Math.cos(a) * ar * 0.3, bcy + Math.sin(a) * ar * 0.3); ctx.lineTo(bcx + Math.cos(a) * ar * 1.4, bcy + Math.sin(a) * ar * 1.4); } ctx.stroke(); ctx.globalAlpha = 1; ctx.setLineDash([]);
      function bub(x, y) { ctx.beginPath(); ctx.arc(x, y, S * 0.012, 0, TAU); ctx.fillStyle = R.G; ctx.fill(); ctx.lineWidth = lw * 1.4; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, S * 0.0042, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); }
      [-1, 0, 1].forEach(function (q) { bub(bcx + q * bhx, area.y + S * 0.026); bub(bcx + q * bhx, area.y + area.h - S * 0.026); bub(area.x + S * 0.026, bcy + q * bhy); bub(area.x + area.w - S * 0.026, bcy + q * bhy); });
      function dimS(x0, y0, x1, y1) { var a = Math.atan2(y1 - y0, x1 - x0), tk = S * 0.008; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); [[x0, y0], [x1, y1]].forEach(function (p) { ctx.moveTo(p[0] - Math.cos(a + PI / 4) * tk, p[1] - Math.sin(a + PI / 4) * tk); ctx.lineTo(p[0] + Math.cos(a + PI / 4) * tk, p[1] + Math.sin(a + PI / 4) * tk); ctx.moveTo(p[0] - Math.cos(a + PI / 2) * tk * 1.6, p[1] - Math.sin(a + PI / 2) * tk * 1.6); ctx.lineTo(p[0] + Math.cos(a + PI / 2) * tk * 1.6, p[1] + Math.sin(a + PI / 2) * tk * 1.6); }); ctx.lineWidth = lw * 1.3; ctx.stroke(); ctx.save(); ctx.translate((x0 + x1) / 2, (y0 + y1) / 2); ctx.rotate(a); ctx.fillStyle = R.K; ctx.fillRect(-tk * 3, -tk * 1.6, tk * 6, tk * 0.9); ctx.fillRect(-tk * 2, -tk * 0.4, tk * 4, tk * 0.5); ctx.restore(); }
      dimS(bcx - bhx, area.y + S * 0.065, bcx + bhx, area.y + S * 0.065); dimS(bcx - bhx, area.y + S * 0.065 + S * 0.03, bcx, area.y + S * 0.065 + S * 0.03); dimS(area.x + S * 0.065, bcy - bhy, area.x + S * 0.065, bcy + bhy);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { var x = bcx + q[0] * bhx, y = bcy + q[1] * bhy, m2 = S * 0.03; ctx.beginPath(); ctx.moveTo(x + q[0] * m2 * 0.3, y); ctx.lineTo(x + q[0] * m2, y); ctx.moveTo(x, y + q[1] * m2 * 0.3); ctx.lineTo(x, y + q[1] * m2); ctx.lineWidth = lw * 1.6; ctx.stroke(); });
      for (k = 0; k < 10; k++) { var sx2 = area.x + rng() * area.w, sy2 = area.y + rng() * area.h; ctx.beginPath(); ctx.arc(sx2, sy2, S * 0.006, 0, TAU); ctx.moveTo(sx2 - S * 0.011, sy2); ctx.lineTo(sx2 + S * 0.011, sy2); ctx.moveTo(sx2, sy2 - S * 0.011); ctx.lineTo(sx2, sy2 + S * 0.011); ctx.lineWidth = lw; ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();


    /* ---- title band: Bauhaus bars, scale bar, north point, colour key ---- */
    ctx.fillStyle = R.K; ctx.fillRect(band.x, band.y, band.w, Math.max(2, S * 0.006));
    var bh = band.h, by = band.y + bh * 0.3, bxx = band.x;
    ctx.fillStyle = R.A1; ctx.fillRect(bxx, by, bh * 0.6, bh * 0.6); ctx.beginPath(); ctx.arc(bxx + bh * 0.3, by + bh * 0.3, bh * 0.22, 0, TAU); ctx.fillStyle = R.K; ctx.fill();
    var tx = bxx + bh * 0.8, lens = [rng.range(0.14, 0.3), rng.range(0.08, 0.2), rng.range(0.1, 0.24)];
    lens.forEach(function (l, ix) { ctx.fillStyle = ix === 1 ? R.A2 : R.K; ctx.fillRect(tx, by + ix * bh * 0.22, Math.min(band.w * 0.4, band.w * l), bh * (ix ? 0.1 : 0.14)); });
    var sbx = band.x + band.w * 0.5, sbw = band.w * 0.16, sby = by + bh * 0.2; for (k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? R.G : R.K; ctx.fillRect(sbx + k * sbw / 5, sby, sbw / 5, bh * 0.1); } ctx.strokeStyle = R.K; ctx.lineWidth = hair; ctx.strokeRect(sbx, sby, sbw, bh * 0.1);
    var nx = sbx + sbw + bh * 0.5, ny = by + bh * 0.3; ctx.beginPath(); ctx.arc(nx, ny, bh * 0.26, 0, TAU); ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, S * 0.002); ctx.stroke(); ctx.beginPath(); ctx.moveTo(nx, ny - bh * 0.26); ctx.lineTo(nx + bh * 0.1, ny + bh * 0.16); ctx.lineTo(nx, ny + bh * 0.06); ctx.closePath(); ctx.fillStyle = R.K; ctx.fill();
    var kcols = R.cols.slice().sort(function (a, b) { return a.l - b.l; }), swW = Math.max(6, band.w * 0.04), swH = Math.max(5, bh * 0.34), kx = band.x + band.w - swW * kcols.length, ky = by + bh * 0.08;
    kcols.forEach(function (cc, ix) { ctx.fillStyle = cc.hex; ctx.fillRect(Math.round(kx + ix * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, S * 0.0014); ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * kcols.length) + 1, Math.round(swH) + 1);
    var fl = Math.max(1, Math.round(S * 0.0016)); ctx.strokeStyle = R.K; ctx.lineWidth = fl; ctx.strokeRect(px0 - fl / 2, py0 - fl / 2, pw + fl, ph + fl);
    ctx.restore();

    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var cap = fam.cap[0] + (fam.cap[1] - fam.cap[0]) * rng(); cap = Math.round(cap / 50) * 50;
    var scales = ['1:500', '1:750', '1:1000', '1:1250'], scl = scales[Math.min(3, Math.floor(cap / 30000))];
    var tn = 0; insts[0].st.bodies.forEach(function (B) { tn = Math.max(tn, B.tiers.length); });
    var capS = fmtInt(cap) + ' Seats · ' + tn + ' Tier' + (tn > 1 ? 's' : '') + ' · ' + scl;
    var vName = { close: 'Bleed Close', full: 'Full Plate', twin: 'Twin Cluster', blueprint: 'Blueprint Overlay' }[view];
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: vName + ' · ' + capS,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName }, { name: 'Composition', value: vName }, { name: 'Capacity', value: capS }] };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tribuna'] = {
    id: 'tribuna', name: 'TRIBUNA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
