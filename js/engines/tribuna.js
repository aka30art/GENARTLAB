// TRIBUNA — aerial stadium engine for GENARTLAB (13 Dec 2026), engine #42, v4.
//
// v3 (13 Dec 2026): only stadiums seen from above, no surroundings. v4 (user: "Always only one stadium centered in the
// middle" and "Inspiration should come out of real build stadiums"): every output is exactly ONE whole stadium, never
// cropped, with its bounding-box centre on the canvas centre, scaled to fill the canvas generously at every
// aspect ratio. 18 Dec 2026 full-canvas retrofit: the Bauhaus/blueprint/concrete field bleeds edge to edge
// (diagonal corner cells), the stadium fits the full canvas, and title elements overlay the bottom corners. The 12 families are based on real built stadiums with distinctive aerial forms: Braga quarry stands,
// San Siro helix ramp towers, Wembley arch, Beijing Bird's Nest lattice, Allianz Arena cushions, Al Janoub sail shell,
// London 2012 Velodrome saddle roof, Munich Olympiastadion tent canopy, Mercedes-Benz Stadium petal roof, Maracana ring
// canopy, Sapporo Dome, SoFi canopy. Tiers, roofs, ribs and pitch markings are offset bands of the footprint; band
// thicknesses vary strongly and each tier takes a different palette colour. Backgrounds: Bauhaus colour field, blueprint
// grid or board-marked concrete. Four compositions, all one centred stadium: Full Plate, Blueprint Overlay, Bauhaus Field,
// Concrete Ground. Family ids are unchanged from v1-v3.
// Traits (exactly 4): Family, Palette, Composition, Capacity.
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'english-terrace', name: 'Quarry Stands', w: 5, cap: [30000, 70000] },
    { id: 'cantilever-bowl', name: 'Helix Towers', w: 5, cap: [40000, 80000] },
    { id: 'arch-crown', name: 'Arch Crown', w: 5, cap: [45000, 90000] },
    { id: 'cricket-oval', name: 'Woven Nest', w: 5, cap: [60000, 110000] },
    { id: 'diamond-park', name: 'Cushion Skin', w: 5, cap: [35000, 85000] },
    { id: 'centre-court', name: 'Sail Shell', w: 5, cap: [12000, 30000] },
    { id: 'velodrome', name: 'Saddle Velodrome', w: 5, cap: [20000, 60000] },
    { id: 'olympic-track', name: 'Tent Canopy', w: 5, cap: [50000, 90000] },
    { id: 'retractable-roof', name: 'Petal Aperture', w: 5, cap: [40000, 75000] },
    { id: 'colosseum-ring', name: 'Ring Canopy', w: 5, cap: [45000, 85000] },
    { id: 'ice-arena', name: 'Silver Dome', w: 5, cap: [15000, 45000] },
    { id: 'horseshoe-stand', name: 'Canopy Cloud', w: 5, cap: [30000, 80000] }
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
  function ell(a, b, n) { return polar(n || 220, function (t) { return [a * Math.cos(t), b * Math.sin(t)]; }); }
  function rrect(hw, hh, r, n) {
    var out = [], k, c = [[hw - r, hh - r, 0], [-(hw - r), hh - r, PI / 2], [-(hw - r), -(hh - r), PI], [hw - r, -(hh - r), 1.5 * PI]];
    c.forEach(function (q) { for (k = 0; k <= n; k++) { var a = q[2] + PI / 2 * k / n; out.push([q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)]); } });
    return out;
  }
  function supell(a, b, n) { return polar(280, function (t) { var c = Math.cos(t), s = Math.sin(t); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / n)]; }); }
  function lens(L, W, n) { // pointed hull: two sine arcs meeting at sharp tips on the long axis
    var out = [], k, u, x, y;
    for (k = 0; k <= n; k++) { u = k / n; x = -L / 2 + L * u; y = W / 2 * Math.pow(Math.sin(PI * u), 0.85); out.push([x, -y]); }
    for (k = n; k >= 0; k--) { u = k / n; x = -L / 2 + L * u; y = W / 2 * Math.pow(Math.sin(PI * u), 0.85); out.push([x, y]); }
    return out;
  }
  function rectPts(hw, hh) { return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]; }
  function outerOf(B) { var t = B.tiers[B.tiers.length - 1]; return B.pw / 2 + (t ? t.d1 + (t.over || 0) : 0); }

  GEN['english-terrace'] = function (rng) { // Quarry Stands (Estadio Municipal de Braga): two facing stands, open ends
    var L = rng.range(1.15, 1.4), ph = rng.range(0.3, 0.36);
    var pitch = body(rectPts(L / 2, ph), true, true, 0, [], { ribs: 0 });
    return { bodies: [pitch], join: 'miter', kind: 'quarry', L: L, ph: ph, rock: rng() < 0.5 ? 1 : -1,
      st1: mkTiers(rng, rng.int(2, 3), rng.range(0.26, 0.44), { roof: rng() < 0.6 ? 'ring' : null }),
      st2: mkTiers(rng, rng.int(2, 3), rng.range(0.22, 0.4), { roof: rng() < 0.5 ? 'ring' : null }) };
  };
  GEN['cantilever-bowl'] = function (rng) { // Helix Towers (San Siro): rounded-rectangle bowl, four corner spiral ramp towers, roof beams
    var hw = rng.range(1.05, 1.25), hh = rng.range(0.72, 0.86);
    var B = body(rrect(hw, hh, rng.range(0.22, 0.36), 14), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.26, 0.46), { roof: 'ring' }), { ribs: 72 });
    return { bodies: [B], join: 'round', kind: 'helix', hw: hw, hh: hh, out: outerOf(B), beams: rng.int(9, 13) };
  };
  GEN['arch-crown'] = function (rng) { // Arch Crown (Wembley): elliptical bowl, ring roof, one giant arch leaning over
    var a = rng.range(1.15, 1.3), b = rng.range(0.86, 0.98);
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.26, 0.46), { roof: 'ring' }), { ribs: 80 });
    return { bodies: [B], join: 'round', kind: 'arch', a: a, b: b, out: outerOf(B), tilt: rng.range(-0.25, 0.25), rise: rng.range(0.55, 0.8) };
  };
  GEN['cricket-oval'] = function (rng) { // Woven Nest (Beijing National Stadium): elliptical bowl wrapped in an interwoven steel lattice
    var a = rng.range(1.2, 1.35), b = rng.range(0.9, 1.02);
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.24, 0.42), null), { ribs: 40 });
    return { bodies: [B], join: 'round', kind: 'nest', a: a, b: b, out: outerOf(B), strands: rng.int(22, 30), twist: rng.range(0.9, 1.5) * (rng() < 0.5 ? 1 : -1) };
  };
  GEN['diamond-park'] = function (rng) { // Cushion Skin (Allianz Arena): lozenge-cushioned elliptical shell
    var a = rng.range(1.2, 1.35), b = rng.range(0.9, 1.02);
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, 3, rng.range(0.34, 0.56), null), { ribs: 0 });
    return { bodies: [B], join: 'round', kind: 'cushion', a: a, b: b, out: outerOf(B), cols: rng.int(44, 60) };
  };
  GEN['centre-court'] = function (rng) { // Sail Shell (Al Janoub): pointed dhow-hull shell with a central ridge
    var L = rng.range(2.2, 2.6), W = rng.range(1.25, 1.5);
    var B = body(lens(L, W * 0.78, 90), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.26, 0.46), { roof: 'ring' }), { ribs: 60 });
    return { bodies: [B], join: 'miter', kind: 'sail', L: L, W: W, pleats: rng.int(14, 22) };
  };
  GEN['velodrome'] = function (rng) { // Saddle Velodrome (London 2012 Velodrome): banked track under a saddle roof
    var a = rng.range(1.15, 1.3), b = rng.range(0.7, 0.82), pw = rng.range(0.16, 0.22);
    var B = body(ell(a, b, 240), true, false, pw, mkTiers(rng, rng.int(1, 2), rng.range(0.16, 0.3), null), { ribs: 90 });
    return { bodies: [B], join: 'round', kind: 'saddle', a: a, b: b, pw: pw, out: outerOf(B), seams: rng.int(16, 24) };
  };
  GEN['olympic-track'] = function (rng) { // Tent Canopy (Munich Olympiastadion): open bowl under acrylic tent membranes on masts
    var a = rng.range(1.25, 1.4), b = rng.range(0.85, 0.98);
    var pts = polar(200, function (t) { return [a * Math.cos(t), b * Math.sin(t)]; }).filter(function (p, i, arr) { return true; });
    // horseshoe-like: open at one end by dashing outer tiers
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.22, 0.4), { broken: true, segs: 1, gapOne: true }), { ribs: 60 });
    B.tiers.forEach(function (t) { if (t.brk) { t.brk.n = 1; t.brk.duty = rng.range(0.62, 0.78); } });
    return { bodies: [B], join: 'round', kind: 'tent', a: a, b: b, out: outerOf(B), tents: rng.int(7, 10) };
  };
  GEN['retractable-roof'] = function (rng) { // Petal Aperture (Mercedes-Benz Stadium, Atlanta): eight-petal pinwheel roof
    var a = rng.range(1.05, 1.2), b = rng.range(0.92, 1.05);
    var B = body(supell(a, b, rng.range(3.2, 4.2)), true, true, 0, mkTiers(rng, 2, rng.range(0.2, 0.34), null), { ribs: 64 });
    return { bodies: [B], join: 'round', kind: 'petal', a: a, b: b, out: outerOf(B), open: rng.range(0.12, 0.42), spin: rng.range(0.25, 0.6) * (rng() < 0.5 ? 1 : -1) };
  };
  GEN['colosseum-ring'] = function (rng) { // Ring Canopy (Maracana): oval bowl under a flat ring roof with radial cables
    var a = rng.range(1.2, 1.35), b = rng.range(0.95, 1.08);
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.26, 0.44), { roof: 'ring' }), { ribs: 70, cable: 0 });
    B.tiers[B.tiers.length - 1].over = rng.range(0.16, 0.3);
    return { bodies: [B], join: 'round', kind: 'ring', a: a, b: b, spokes: rng.int(56, 80) };
  };
  GEN['ice-arena'] = function (rng) { // Silver Dome (Sapporo Dome): domed shell with a curved ridge and panel seams, rink inside
    var hw = rng.range(1.2, 1.35), hh = rng.range(0.78, 0.9);
    var B = body(supell(hw, hh, rng.range(2.6, 3.2)), true, true, 0, mkTiers(rng, 2, rng.range(0.14, 0.26), null), { ribs: 40 });
    return { bodies: [B], join: 'round', kind: 'dome', hw: hw, hh: hh, out: outerOf(B), seams: rng.int(12, 18) };
  };
  GEN['horseshoe-stand'] = function (rng) { // Canopy Cloud (SoFi Stadium): vast translucent canopy with a wavy rim over an oval bowl
    var a = rng.range(1.0, 1.12), b = rng.range(0.72, 0.82);
    var B = body(ell(a, b), true, true, 0, mkTiers(rng, rng.int(2, 3), rng.range(0.18, 0.3), null), { ribs: 60 });
    return { bodies: [B], join: 'round', kind: 'cloud', a: a, b: b, out: outerOf(B), ext: rng.range(0.34, 0.5), wave: rng.range(0.04, 0.09), lobes: rng.int(5, 8), ph: rng() * TAU };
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
    (st.extra || []).forEach(function (p) { var x = c * p[0] - s * p[1], y = s * p[0] + c * p[1], m = p[2] || 0.03; if (x - m < x0) x0 = x - m; if (x + m > x1) x1 = x + m; if (y - m < y0) y0 = y - m; if (y + m > y1) y1 = y + m; });
    return [x0, x1, y0, y1];
  }
  function addExtras(st) {
    var ex = [], k, B = st.bodies[0];
    function ring(a, b, m) { for (k = 0; k < 48; k++) { var t = k / 48 * TAU; ex.push([a * Math.cos(t), b * Math.sin(t), m]); } }
    if (st.kind === 'quarry') { var A = st.rock > 0 ? st.st1 : st.st2, Bs = st.rock > 0 ? st.st2 : st.st1, la = A[A.length - 1], lb = Bs[Bs.length - 1];
      var ya = st.ph + la.d1 + (la.over || 0) + 0.2, yb = st.ph + lb.d1 + (lb.over || 0) + 0.03;
      [-1, 1].forEach(function (q) { ex.push([q * (st.L / 2 + 0.12), st.rock * ya, 0.02]); ex.push([q * (st.L / 2 + 0.02), -st.rock * yb, 0.02]); }); }
    if (st.kind === 'helix') { var tr = 0.2, off = st.out * 0.62 + tr * 0.55; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { ex.push([q[0] * (st.hw + off * 0.55), q[1] * (st.hh + off * 0.75), tr + 0.03]); }); }
    if (st.kind === 'arch') { var span = st.a + st.out + 0.12, rise = st.rise * (st.b + st.out), ct = Math.cos(st.tilt), sn = Math.sin(st.tilt); [[-span, 0], [span, 0], [0, -rise - 0.06], [0, -rise * 0.5]].forEach(function (p) { ex.push([p[0] * ct - p[1] * sn, p[0] * sn + p[1] * ct, 0.1]); }); }
    if (st.kind === 'tent') { for (k = 0; k <= 8; k++) { var um = -0.95 + 1.9 * k / 8; ex.push([um * st.a * 1.12, -Math.sqrt(Math.max(0, 1 - um * um)) * (st.b + st.out * 0.55) - 0.74, 0.03]); } }
    if (st.kind === 'cloud') { var ca = st.a + st.out + st.ext, cb = st.b + st.out + st.ext * 0.9; ring(ca * (1 + st.wave), cb * (1 + st.wave), 0.03); }
    st.extra = ex; return st;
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
    var vu = rng(), view = vu < 0.28 ? 'full' : vu < 0.52 ? 'blueprint' : vu < 0.76 ? 'bauhaus' : 'concrete';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt'; ctx.setLineDash([]);
    ctx.fillStyle = R.G; ctx.fillRect(0, 0, W, H);

    // full-bleed field (18 Dec 2026 retrofit): no margin, no framed plate; the
    // title elements overlay the bottom corners and no longer shrink the stadium
    var m = 0, px0 = 0, py0 = 0, pw = W, ph = H;
    var bandH = Math.round(Math.min(pw, ph) * 0.12), band = { x: 0, y: H - bandH, w: W, h: bandH }, area = { x: 0, y: 0, w: W, h: H };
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
    // diagonal corner cells: the colour field bleeds with variation to every edge
    rect(area.x, area.y, gx[0] - area.x, gy[0] - area.y, R.A2);
    rect(gx[1], gy[1], area.x + area.w - gx[1], area.y + area.h - gy[1], R.A2);
    ctx.globalAlpha = 0.55;
    rect(gx[1], area.y, area.x + area.w - gx[1], gy[0] - area.y, R.C);
    rect(area.x, gy[1], gx[0] - area.x, area.y + area.h - gy[1], R.C);
    ctx.globalAlpha = 1;
    var cnr = rng.int(0, 3), bx0 = cnr & 1 ? gx[1] : area.x, bx1 = cnr & 1 ? area.x + area.w : gx[0], by0 = cnr & 2 ? gy[1] : area.y, by1 = cnr & 2 ? area.y + area.h : gy[0];
    if (rng() < 0.5) { if (cnr & 2) { by0 = gy[0]; by1 = area.y + area.h; } else { by0 = area.y; by1 = gy[1]; } }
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


    if (view === 'concrete') { // board-marked concrete: horizontal shutter boards with tie-hole pairs
      ctx.save(); ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
      var bhh = S * 0.075; ctx.strokeStyle = R.K; ctx.globalAlpha = 0.28; ctx.lineWidth = hair * 1.4; ctx.beginPath();
      for (var cyy = py0 + bhh; cyy < py0 + ph; cyy += bhh) { ctx.moveTo(px0, cyy); ctx.lineTo(px0 + pw, cyy); }
      ctx.stroke(); ctx.globalAlpha = 0.4;
      for (var cyy2 = py0 + bhh / 2, row = 0; cyy2 < py0 + ph; cyy2 += bhh, row++) for (var cxx = px0 + S * 0.08 + (row % 2) * S * 0.2; cxx < px0 + pw; cxx += S * 0.4) { ctx.beginPath(); ctx.arc(cxx, cyy2, S * 0.004, 0, TAU); ctx.moveTo(cxx + S * 0.018 + S * 0.004, cyy2); ctx.arc(cxx + S * 0.018, cyy2, S * 0.004, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore();
    }
    if (view === 'bauhaus') { // bolder Bauhaus field: big half-disc and quarter circle in the corners
      ctx.save(); ctx.beginPath(); ctx.rect(px0, py0, pw, ph); ctx.clip();
      var bq = rng.int(0, 3), qx = bq & 1 ? px0 + pw : px0, qy = bq & 2 ? py0 + ph : py0, qr = Math.min(pw, ph) * rng.range(0.42, 0.6);
      ctx.beginPath(); ctx.moveTo(qx, qy); ctx.arc(qx, qy, qr, 0, TAU); ctx.fillStyle = R.C; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
      var ox2 = bq & 1 ? px0 : px0 + pw, oy2 = bq & 2 ? py0 : py0 + ph;
      ctx.beginPath(); ctx.arc(ox2, oy2, Math.min(pw, ph) * rng.range(0.25, 0.38), 0, TAU); ctx.fillStyle = R.A1; ctx.fill();
      ctx.restore();
    }
    /* ---- exactly one stadium, whole and centred on the canvas centre ---- */
    var insts = [], st, pl;
    st = addExtras(finish(GEN[fam.id](rng))); var th0 = rng() * TAU, al = rng() < 0.6;
    var pad = S * 0.015, ccx = W / 2, ccy = H / 2;
    var hw = Math.min(ccx - pad, W - pad - ccx), hh = Math.min(ccy - pad, H - pad - ccy);
    pl = place(st, { x: ccx - hw, y: ccy - hh, w: 2 * hw, h: 2 * hh }, view === 'blueprint' ? 0.9 : 0.965, al, th0, 0, 0);
    insts.push({ st: st, tf: pl });
    var hatch = null, hatchG = null;
    try { var tile = document.createElement('canvas'); tile.width = tile.height = 12; var tx = tile.getContext('2d'); tx.strokeStyle = R.G; tx.lineWidth = 1.7; tx.beginPath(); tx.moveTo(-2, 14); tx.lineTo(14, -2); tx.moveTo(-8, 8); tx.lineTo(8, -8); tx.moveTo(4, 20); tx.lineTo(20, 4); tx.stroke(); hatch = ctx.createPattern(tile, 'repeat'); hatchG = hatch; tile.width = 0; } catch (e) { hatch = null; }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  /* ---------- family features inspired by real stadiums (unit space, inside the stadium transform) ---------- */
  function ellPath(a, b) { var p = new Path2D(); p.ellipse(0, 0, a, b, 0, 0, TAU); return p; }
  function drawFeature(st, X) {
    var K = R.K, lw = X.L(Math.max(1, S * 0.0016)), lr = X.L(Math.max(0.8, S * 0.001)), i, k, t, B = st.bodies[0];
    var col = function (ix) { return R.tc[((ix % R.tc.length) + R.tc.length) % R.tc.length]; };
    var pitchCol = R[B.fillSlot];
    ctx.setLineDash([]); ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    function shadowRect(x, y, w, h) { ctx.fillStyle = R.shadow; ctx.fillRect(x + X.sx, y + X.sy, w, h); }
    if (st.kind === 'quarry') {
      var L2 = st.L / 2, ph = st.ph;
      [[1, st.st1], [-1, st.st2]].forEach(function (pair) {
        var sgn = pair[0], T = pair[1];
        T.forEach(function (tr) {
          var ya = ph + tr.d0, yb = ph + tr.d1, c = col(tr.ci), yA = sgn > 0 ? ya : -yb, hgt = yb - ya, xl = -L2, w = st.L;
          if (tr.roof) yb = ph + tr.d1 + (tr.over || 0), hgt = yb - ya, yA = sgn > 0 ? ya : -yb;
          shadowRect(xl, yA, w, hgt);
          ctx.fillStyle = K; ctx.fillRect(xl, yA, w, hgt);
          ctx.fillStyle = c; ctx.fillRect(xl + lw, yA + lw, w - 2 * lw, hgt - 2 * lw);
          if (tr.roof && hatchG) { ctx.save(); ctx.beginPath(); ctx.rect(xl, yA, w, hgt); ctx.clip(); try { hatchG.setTransform(new DOMMatrix().scale((S * 0.011 / 12) / X.sc)); ctx.fillStyle = hatchG; ctx.fillRect(xl, yA, w, hgt); } catch (e) {} ctx.restore(); }
          else if (!tr.solid) for (i = 1; i < tr.rows; i++) { var yy = ya + (yb - ya) * i / tr.rows; yy = sgn > 0 ? yy : -yy; ctx.fillStyle = K; ctx.globalAlpha = 0.5; ctx.fillRect(xl, yy - lr / 2, w, lr); ctx.globalAlpha = 1; }
          // vomitory gaps
          ctx.fillStyle = K; for (k = 1; k < 6; k++) { var vx = xl + w * k / 6; ctx.fillRect(vx - lr * 1.5, yA, lr * 3, hgt); }
        });
      });
      // rock face behind one stand
      var T0 = st.rock > 0 ? st.st1 : st.st2, last = T0[T0.length - 1], ry = ph + last.d1 + (last.over || 0) + 0.02, rh = 0.16;
      ctx.beginPath(); var n = 26; for (k = 0; k <= n; k++) { var xx = -L2 - 0.1 + (st.L + 0.2) * k / n, yy2 = ry + rh * (0.45 + 0.55 * Math.abs(Math.sin(k * 2.3 + st.rock))); ctx.lineTo(xx, st.rock > 0 ? yy2 : -yy2); }
      for (k = n; k >= 0; k--) { var xx2 = -L2 - 0.1 + (st.L + 0.2) * k / n; ctx.lineTo(xx2, st.rock > 0 ? ry : -ry); }
      ctx.closePath(); ctx.fillStyle = col(5); ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = K; ctx.stroke();
      ctx.beginPath(); for (k = 1; k < n; k += 2) { var xx3 = -L2 - 0.1 + (st.L + 0.2) * k / n; ctx.moveTo(xx3, st.rock > 0 ? ry : -ry); ctx.lineTo(xx3 + 0.03, st.rock > 0 ? ry + rh * 0.7 : -(ry + rh * 0.7)); } ctx.lineWidth = lr; ctx.stroke();
    } else if (st.kind === 'helix') {
      // roof beams across the bowl
      ctx.save(); ctx.clip(B.path); ctx.strokeStyle = K; ctx.globalAlpha = 0.35; ctx.lineWidth = lr * 1.4; ctx.beginPath();
      for (k = 0; k < st.beams; k++) { var xb = -st.hw + 2 * st.hw * (k + 0.5) / st.beams; ctx.moveTo(xb, -st.hh - 1); ctx.lineTo(xb, st.hh + 1); }
      ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
      var tr = 0.2, off = st.out * 0.62 + tr * 0.55;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q, qi) {
        var cx = q[0] * (st.hw + off * 0.55), cy = q[1] * (st.hh + off * 0.75);
        ctx.beginPath(); ctx.arc(cx + X.sx, cy + X.sy, tr, 0, TAU); ctx.fillStyle = R.shadow; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, tr, 0, TAU); ctx.fillStyle = col(qi + 1); ctx.fill(); ctx.lineWidth = lw * 1.3; ctx.strokeStyle = K; ctx.stroke();
        ctx.beginPath(); for (t = 0; t < 2.6 * TAU; t += 0.12) { var rr = tr * 0.88 * (1 - t / (2.9 * TAU)), px = cx + rr * Math.cos(t + qi), py = cy + rr * Math.sin(t + qi); if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
        ctx.lineWidth = lr * 2.2; ctx.strokeStyle = K; ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, tr * 0.16, 0, TAU); ctx.fillStyle = K; ctx.fill();
      });
    } else if (st.kind === 'arch') {
      var span = st.a + st.out + 0.12, rise = st.rise * (st.b + st.out), aw = 0.075;
      ctx.save(); ctx.rotate(st.tilt);
      ctx.beginPath(); ctx.moveTo(-span, 0); ctx.quadraticCurveTo(0, -2 * rise, span, 0); ctx.lineWidth = aw + 2 * lw; ctx.strokeStyle = K; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-span, 0); ctx.quadraticCurveTo(0, -2 * rise, span, 0); ctx.lineWidth = aw; ctx.strokeStyle = col(2); ctx.stroke();
      ctx.beginPath(); for (k = 1; k < 28; k++) { var u = k / 28, qx = (1 - u) * (1 - u) * -span + u * u * span, qy = 2 * (1 - u) * u * (-2 * rise); ctx.moveTo(qx, qy - aw * 0.5); ctx.lineTo(qx + (u - 0.5) * aw * 0.9, qy + aw * 0.5); } ctx.lineWidth = lr; ctx.strokeStyle = K; ctx.stroke();
      [-1, 1].forEach(function (q) { ctx.beginPath(); ctx.arc(q * span, 0, aw * 1.1, 0, TAU); ctx.fillStyle = K; ctx.fill(); });
      ctx.restore();
    } else if (st.kind === 'nest') {
      var oa = st.a + st.out, ob = st.b + st.out, N = st.strands;
      ctx.save(); var ring = ellPath(oa, ob); ring.addPath(B.path); ctx.clip(ring, 'evenodd');
      [1, -1].forEach(function (dir, di) {
        ctx.beginPath();
        for (k = 0; k < N; k++) { var a0 = k / N * TAU, a1 = a0 + dir * st.twist; ctx.moveTo(oa * Math.cos(a0), ob * Math.sin(a0)); ctx.lineTo(oa * Math.cos(a1), ob * Math.sin(a1)); }
        ctx.lineWidth = (di ? 0.03 : 0.045); ctx.strokeStyle = di ? col(3) : K; ctx.globalAlpha = di ? 0.95 : 0.9; ctx.stroke();
      });
      ctx.globalAlpha = 1; ctx.restore();
      ctx.lineWidth = lw * 1.4; ctx.strokeStyle = K; ctx.stroke(ellPath(oa, ob));
    } else if (st.kind === 'cushion') {
      var T = B.tiers, nc = st.cols;
      ctx.save();
      T.forEach(function (tr, ti) {
        var dm = (tr.d0 + tr.d1) / 2, aa = st.a + dm, bb = st.b + dm, th = tr.d1 - tr.d0;
        var smp = []; for (k = 0; k < nc; k++) { var an = k / nc * TAU; smp.push([aa * Math.cos(an), bb * Math.sin(an), an]); }
        smp.forEach(function (p, ix) {
          var an = p[2], nx = Math.cos(an), ny = Math.sin(an), tx = -Math.sin(an), ty = Math.cos(an), wl = Math.hypot(aa * ty, bb * tx) * TAU / nc * 0.5, hl = th * 0.5;
          // local tangent approx
          var gx = -aa * Math.sin(an), gy = bb * Math.cos(an), gl = Math.hypot(gx, gy); tx = gx / gl; ty = gy / gl; nx = ty; ny = -tx;
          ctx.beginPath(); ctx.moveTo(p[0] + tx * wl, p[1] + ty * wl); ctx.lineTo(p[0] + nx * hl, p[1] + ny * hl); ctx.lineTo(p[0] - tx * wl, p[1] - ty * wl); ctx.lineTo(p[0] - nx * hl, p[1] - ny * hl); ctx.closePath();
          ctx.fillStyle = col(tr.ci + (ix % 3 === 0 ? 1 : 0)); ctx.fill(); ctx.lineWidth = lr * 1.3; ctx.strokeStyle = K; ctx.stroke();
        });
      });
      ctx.restore();
    } else if (st.kind === 'sail') {
      var hl = st.L / 2 + 0.0;
      ctx.save(); ctx.clip(B.path);
      ctx.beginPath(); for (k = 0; k < st.pleats; k++) { var xp = -st.L / 2 + st.L * (k + 0.5) / st.pleats; ctx.moveTo(xp, -st.W); ctx.quadraticCurveTo(xp + 0.08, 0, xp, st.W); }
      ctx.lineWidth = lr * 1.3; ctx.strokeStyle = K; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
      ctx.beginPath(); ctx.moveTo(-st.L / 2 - 0.02, 0); ctx.lineTo(st.L / 2 + 0.02, 0); ctx.lineWidth = 0.035; ctx.strokeStyle = K; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-st.L / 2, 0); ctx.lineTo(st.L / 2, 0); ctx.lineWidth = 0.02; ctx.strokeStyle = col(4); ctx.stroke();
    } else if (st.kind === 'saddle') {
      var oa2 = st.a + st.out, ob2 = st.b + st.out;
      ctx.save(); ctx.clip(ellPath(oa2, ob2));
      ctx.fillStyle = col(1); ctx.globalAlpha = 0.55; ctx.fill(ellPath(oa2, ob2)); ctx.globalAlpha = 1;
      ctx.beginPath(); for (k = 0; k <= st.seams; k++) { var xs = -oa2 + 2 * oa2 * k / st.seams, bend = (k / st.seams - 0.5) * 0.9; ctx.moveTo(xs, -ob2 - 0.1); ctx.quadraticCurveTo(xs + bend, 0, xs, ob2 + 0.1); }
      ctx.lineWidth = lr * 1.6; ctx.strokeStyle = K; ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); for (k = 1; k < 7; k++) { var ys = -ob2 + 2 * ob2 * k / 7; ctx.moveTo(-oa2, ys); ctx.quadraticCurveTo(0, ys * 0.55, oa2, ys); } ctx.lineWidth = lr; ctx.strokeStyle = col(3); ctx.stroke();
      ctx.restore();
      ctx.lineWidth = lw * 1.4; ctx.strokeStyle = K; ctx.stroke(ellPath(oa2, ob2));
    } else if (st.kind === 'tent') {
      var side = 1, base = st.b + st.out * 0.55;
      for (k = 0; k < st.tents; k++) {
        var u0 = -0.92 + 1.84 * k / st.tents, u1 = -0.92 + 1.84 * (k + 1) / st.tents, um = (u0 + u1) / 2;
        var yA = -Math.sqrt(Math.max(0, 1 - u0 * u0)) * base, yB = -Math.sqrt(Math.max(0, 1 - u1 * u1)) * base, yM = -Math.sqrt(Math.max(0, 1 - um * um)) * base;
        var tipx = um * st.a * 1.12, tipy = yM - 0.42 - 0.1 * Math.cos(um * 3);
        ctx.beginPath(); ctx.moveTo(u0 * st.a, yA); ctx.quadraticCurveTo(u0 * st.a * 1.05, (yA + tipy) / 2 - 0.05, tipx, tipy); ctx.quadraticCurveTo(u1 * st.a * 1.05, (yB + tipy) / 2 - 0.05, u1 * st.a, yB); ctx.quadraticCurveTo(um * st.a, yM + 0.25, u0 * st.a, yA); ctx.closePath();
        ctx.fillStyle = col(k + 1); ctx.globalAlpha = 0.88; ctx.fill(); ctx.globalAlpha = 1; ctx.lineWidth = lw; ctx.strokeStyle = K; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(u0 * st.a, yA); ctx.lineTo(tipx, tipy); ctx.moveTo(u1 * st.a, yB); ctx.lineTo(tipx, tipy); ctx.lineWidth = lr; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tipx, tipy); ctx.lineTo(tipx * 1.04, tipy - 0.2); ctx.lineWidth = lr * 1.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(tipx * 1.04, tipy - 0.2, 0.018, 0, TAU); ctx.fillStyle = K; ctx.fill();
      }
    } else if (st.kind === 'petal') {
      var oa3 = st.a + st.out, ob3 = st.b + st.out, np = 8, rin = st.open;
      ctx.save(); ctx.clip(ellPath(oa3 * 0.99, ob3 * 0.99));
      for (k = 0; k < np; k++) {
        var a0 = k / np * TAU, a1 = (k + 1) / np * TAU, am = (a0 + a1) / 2;
        var ox0 = Math.cos(a0 + st.spin) * rin * st.a, oy0 = Math.sin(a0 + st.spin) * rin * st.b;
        ctx.beginPath(); ctx.moveTo(ox0, oy0);
        ctx.lineTo(oa3 * 1.1 * Math.cos(a0), ob3 * 1.1 * Math.sin(a0));
        ctx.lineTo(oa3 * 1.1 * Math.cos(a1), ob3 * 1.1 * Math.sin(a1));
        ctx.lineTo(Math.cos(a1 + st.spin) * rin * st.a, Math.sin(a1 + st.spin) * rin * st.b);
        ctx.closePath(); ctx.fillStyle = col(k % 2 ? 1 : 3); ctx.fill(); ctx.lineWidth = lw * 1.2; ctx.strokeStyle = K; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ox0, oy0); ctx.lineTo(oa3 * Math.cos(am), ob3 * Math.sin(am)); ctx.lineWidth = lr; ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, 0, rin * st.a, rin * st.b, st.spin, 0, TAU); ctx.lineWidth = lw * 1.5; ctx.strokeStyle = K; ctx.stroke();
    } else if (st.kind === 'ring') {
      var T2 = B.tiers, rt = T2[T2.length - 1], r0 = rt.d0, r1 = rt.d1 + (rt.over || 0);
      ctx.save();
      ctx.beginPath(); for (k = 0; k < st.spokes; k++) { var an2 = k / st.spokes * TAU, c2 = Math.cos(an2), s2 = Math.sin(an2); ctx.moveTo((st.a + r0) * c2 * 1.0, (st.b + r0) * s2); ctx.lineTo((st.a + r1) * c2, (st.b + r1) * s2); }
      ctx.lineWidth = lr * 1.2; ctx.strokeStyle = K; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
    } else if (st.kind === 'dome') {
      var oa4 = st.hw + st.out, ob4 = st.hh + st.out;
      ctx.save(); ctx.clip(ellPath(oa4, ob4));
      ctx.fillStyle = col(2); ctx.globalAlpha = 0.42; ctx.fillRect(-oa4, -ob4, 2 * oa4, 2 * ob4); ctx.globalAlpha = 1;
      ctx.beginPath(); for (k = 1; k < st.seams; k++) { var xd = -oa4 + 2 * oa4 * k / st.seams; ctx.moveTo(xd, -ob4); ctx.quadraticCurveTo(xd * 0.7, 0, xd, ob4); } ctx.lineWidth = lr * 1.3; ctx.strokeStyle = K; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); for (k = 1; k < 6; k++) { var yd = -ob4 + 2 * ob4 * k / 6; ctx.moveTo(-oa4, yd); ctx.lineTo(oa4, yd); } ctx.lineWidth = lr; ctx.strokeStyle = K; ctx.globalAlpha = 0.4; ctx.stroke(); ctx.globalAlpha = 1;
      // curved ridge separating the sliding half
      ctx.beginPath(); ctx.moveTo(-oa4 * 0.1, -ob4); ctx.bezierCurveTo(oa4 * 0.35, -ob4 * 0.4, -oa4 * 0.3, ob4 * 0.4, oa4 * 0.12, ob4); ctx.lineWidth = 0.03; ctx.strokeStyle = K; ctx.stroke();
      ctx.restore();
      ctx.lineWidth = lw * 1.5; ctx.strokeStyle = K; ctx.stroke(ellPath(oa4, ob4));
    } else if (st.kind === 'cloud') {
      var ca = st.a + st.out + st.ext, cb = st.b + st.out + st.ext * 0.9, cp = new Path2D(), M = 240;
      for (k = 0; k <= M; k++) { var ac = k / M * TAU, rr2 = 1 + st.wave * Math.sin(st.lobes * ac + st.ph); var px2 = ca * rr2 * Math.cos(ac), py2 = cb * rr2 * Math.sin(ac); if (k) cp.lineTo(px2, py2); else cp.moveTo(px2, py2); }
      cp.closePath();
      ctx.save(); ctx.translate(X.sx, X.sy); ctx.fillStyle = R.shadow; ctx.fill(cp); ctx.restore();
      ctx.fillStyle = col(4); ctx.globalAlpha = 0.5; ctx.fill(cp); ctx.globalAlpha = 1;
      ctx.save(); ctx.clip(cp);
      ctx.beginPath(); var gs = 0.11; for (var gx2 = -ca - 0.2; gx2 < ca + 0.2; gx2 += gs) { ctx.moveTo(gx2, -cb - 0.2); ctx.lineTo(gx2 + cb, cb + 0.2); ctx.moveTo(gx2, -cb - 0.2); ctx.lineTo(gx2 - cb, cb + 0.2); }
      ctx.lineWidth = lr * 1.2; ctx.strokeStyle = K; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
      ctx.lineWidth = lw * 1.6; ctx.strokeStyle = K; ctx.stroke(cp);
      // oculus over the pitch
      ctx.lineWidth = lw * 1.2; ctx.stroke(ellPath(st.a * 0.92, st.b * 0.92));
    }
  }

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
      var smp, sg = B.region ? areaSign(B.pts) : 0, d0 = T.length ? T[0].d0 : 0, d1 = T.length ? T[T.length - 1].d1 : 0;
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
      drawFeature(it.st, X);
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


    /* ---- title overlay: Bauhaus bars, scale bar, north point, colour key ---- */
    var bh = band.h, by = H - bh * 0.92, bxx = S * 0.02;
    ctx.fillStyle = R.A1; ctx.fillRect(bxx, by, bh * 0.6, bh * 0.6); ctx.beginPath(); ctx.arc(bxx + bh * 0.3, by + bh * 0.3, bh * 0.22, 0, TAU); ctx.fillStyle = R.K; ctx.fill();
    var tx = bxx + bh * 0.8, lens = [rng.range(0.14, 0.3), rng.range(0.08, 0.2), rng.range(0.1, 0.24)];
    lens.forEach(function (l, ix) { ctx.fillStyle = ix === 1 ? R.A2 : R.K; ctx.fillRect(tx, by + ix * bh * 0.22, Math.min(band.w * 0.4, band.w * l), bh * (ix ? 0.1 : 0.14)); });
    var sbx = W * 0.5 - band.w * 0.08, sbw = band.w * 0.16, sby = H - bh * 0.42; for (k = 0; k < 5; k++) { ctx.fillStyle = k % 2 ? R.G : R.K; ctx.fillRect(sbx + k * sbw / 5, sby, sbw / 5, bh * 0.1); } ctx.strokeStyle = R.K; ctx.lineWidth = hair; ctx.strokeRect(sbx, sby, sbw, bh * 0.1);
    var nx = sbx + sbw + bh * 0.45, ny = H - bh * 0.36; ctx.beginPath(); ctx.arc(nx, ny, bh * 0.26, 0, TAU); ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, S * 0.002); ctx.stroke(); ctx.beginPath(); ctx.moveTo(nx, ny - bh * 0.26); ctx.lineTo(nx + bh * 0.1, ny + bh * 0.16); ctx.lineTo(nx, ny + bh * 0.06); ctx.closePath(); ctx.fillStyle = R.K; ctx.fill();
    var kcols = R.cols.slice().sort(function (a, b) { return a.l - b.l; }), swW = Math.max(6, band.w * 0.04), swH = Math.max(5, bh * 0.34), kx = W - S * 0.02 - swW * kcols.length, ky = H - bh * 0.55;
    kcols.forEach(function (cc, ix) { ctx.fillStyle = cc.hex; ctx.fillRect(Math.round(kx + ix * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, S * 0.0014); ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * kcols.length) + 1, Math.round(swH) + 1);
    ctx.restore();

    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var cap = fam.cap[0] + (fam.cap[1] - fam.cap[0]) * rng(); cap = Math.round(cap / 50) * 50;
    var scales = ['1:500', '1:750', '1:1000', '1:1250'], scl = scales[Math.min(3, Math.floor(cap / 30000))];
    var tn = 0; insts[0].st.bodies.forEach(function (B) { tn = Math.max(tn, B.tiers.length); });
    if (st.kind === 'quarry') tn = Math.max(st.st1.length, st.st2.length);
    var capS = fmtInt(cap) + ' Seats · ' + tn + ' Tier' + (tn > 1 ? 's' : '') + ' · ' + scl;
    var vName = { full: 'Full Plate', blueprint: 'Blueprint Overlay', bauhaus: 'Bauhaus Field', concrete: 'Concrete Ground' }[view];
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: vName + ' · ' + capS,
      layout: { count: insts.length, cx: pl.cx, cy: pl.cy, x0: pl.cx - pl.hx, x1: pl.cx + pl.hx, y0: pl.cy - pl.hy, y1: pl.cy + pl.hy, bandTop: band.y },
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
