// TRIBUNA — Bauhaus x Brutalist x architect-blueprint AERIAL stadium engine for GENARTLAB (13 Dec 2026), engine #42.
// v2 (13 Dec 2026): reworked into a bird's-eye view. The stadium is seen from straight above (concrete tier rings,
// seat rows, vomitories, roof edges / sliding panels, masts, pitch markings, brutalist flat shadows) and embedded in
// its surroundings: board-marked concrete plaza, ring road with dashed centre line and kerbside cars, approach roads,
// a FAN PARK (promenade with fan stream, stripy stall tents and marquees, fountain, big screen with stage and crowd,
// ferris wheel, carousel, lawn and trees), car + coach park, a rail line with station platform and train, lawns,
// ponds and scattered trees. Bauhaus colour field, disc and bars sit behind as land-use blocks; the Masterplan view
// adds the blueprint overlay (structural grid with axis bubbles, dimension chains, security perimeters, zone
// outlines, hatched fan park, spot levels).
// Twelve stadium families (English terrace ground, cantilever bowl, arch crown, cricket oval, ballpark, centre court,
// velodrome, Olympic track stadium, retractable roof, colosseum ring, ice arena, horseshoe stand) keep their ids.
// Traits (exactly 4): Family, Palette, View (Aerial Close / Aerial with Fan Park / Aerial Masterplan), Capacity.
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'english-terrace', name: 'English Terrace Ground', w: 5, cap: [18000, 42000] },
    { id: 'cantilever-bowl', name: 'Cantilever Bowl', w: 5, cap: [55000, 80000] },
    { id: 'arch-crown', name: 'Arch Crown', w: 5, cap: [60000, 90000] },
    { id: 'cricket-oval', name: 'Cricket Oval', w: 5, cap: [24000, 100000] },
    { id: 'diamond-park', name: 'Diamond Ballpark', w: 5, cap: [35000, 56000] },
    { id: 'centre-court', name: 'Centre Court', w: 5, cap: [10000, 24000] },
    { id: 'velodrome', name: 'Banked Velodrome', w: 5, cap: [3000, 6000] },
    { id: 'olympic-track', name: 'Olympic Track Stadium', w: 5, cap: [50000, 80000] },
    { id: 'retractable-roof', name: 'Retractable Roof', w: 5, cap: [40000, 72000] },
    { id: 'colosseum-ring', name: 'Colosseum Ring', w: 5, cap: [45000, 80000] },
    { id: 'ice-arena', name: 'Ice Arena', w: 5, cap: [12000, 21000] },
    { id: 'horseshoe-stand', name: 'Horseshoe Stand', w: 5, cap: [30000, 102000] }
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

  /* ---------- shapes (local units, origin = field centre, pitch half-length ~ 1) ---------- */
  function rrPath(ctx, hw, hh, r) {
    r = Math.max(0, Math.min(r, hw, hh));
    ctx.moveTo(-hw + r, -hh); ctx.lineTo(hw - r, -hh); if (r) ctx.arc(hw - r, -hh + r, r, -PI / 2, 0);
    ctx.lineTo(hw, hh - r); if (r) ctx.arc(hw - r, hh - r, r, 0, PI / 2);
    ctx.lineTo(-hw + r, hh); if (r) ctx.arc(-hw + r, hh - r, r, PI / 2, PI);
    ctx.lineTo(-hw, -hh + r); if (r) ctx.arc(-hw + r, -hh + r, r, PI, 1.5 * PI); ctx.closePath();
  }
  function shapePath(ctx, sh, d) {
    if (sh.k === 'ell') { ctx.moveTo(sh.a + d, 0); ctx.ellipse(0, 0, Math.max(1e-4, sh.a + d), Math.max(1e-4, sh.b + d), 0, 0, TAU); ctx.closePath(); }
    else rrPath(ctx, sh.hw + d, sh.hh + d, sh.r + d);
  }
  function perim(sh, n) {
    var out = [], k;
    if (sh.k === 'ell') { for (k = 0; k < n; k++) { var t = (k + 0.5) / n * TAU, c = Math.cos(t), s = Math.sin(t), nx = sh.b * c, ny = sh.a * s, l = Math.hypot(nx, ny); out.push({ x: sh.a * c, y: sh.b * s, nx: nx / l, ny: ny / l }); } return out; }
    var hw = sh.hw, hh = sh.hh, r = Math.min(sh.r, hw, hh), sx = hw - r, sy = hh - r;
    var S = [['L', -sx, -hh, 1, 0, 2 * sx, 0, -1], ['A', sx, -sy, -PI / 2], ['L', hw, -sy, 0, 1, 2 * sy, 1, 0], ['A', sx, sy, 0], ['L', sx, hh, -1, 0, 2 * sx, 0, 1], ['A', -sx, sy, PI / 2], ['L', -hw, sy, 0, -1, 2 * sy, -1, 0], ['A', -sx, -sy, PI]];
    var lens = S.map(function (g) { return g[0] === 'L' ? g[5] : r * PI / 2; }), tot = lens.reduce(function (a, b) { return a + b; }, 0);
    for (k = 0; k < n; k++) {
      var s2 = (k + 0.5) / n * tot, j = 0; while (j < 7 && s2 > lens[j]) { s2 -= lens[j]; j++; }
      var g = S[j];
      if (g[0] === 'L') out.push({ x: g[1] + g[3] * s2, y: g[2] + g[4] * s2, nx: g[6], ny: g[7] });
      else { var a = g[3] + (r ? s2 / r : 0); out.push({ x: g[1] + r * Math.cos(a), y: g[2] + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) }); }
    }
    return out;
  }

  /* ---------- stadium geometry per family ---------- */
  // tiers: [d0, d1, z0, z1] = plan offset band outward from the field edge + section heights (1 unit ~ 52 m)
  function side(t, o) { o = o || {}; var last = t[t.length - 1], cw = o.cw || 0.07, cz = o.cz || last[3] + 0.05;
    return { t: t, core: { d: last[1], w: cw, z: cz }, roof: o.roof || 'cantilever', tip: o.tip !== undefined ? o.tip : t[0][0] - 0.02, rz: o.rz || cz + 0.035 }; }
  var GEO = {};
  GEO['english-terrace'] = function (rng) {
    var main = [[0.06, 0.27, 0.02, 0.12], [0.22, 0.47, 0.16, 0.34]], kop = [[0.06, rng.range(0.42, 0.56), 0.01, 0.2]], end1 = [[0.06, rng.range(0.22, 0.3), 0.01, 0.09]], end2 = [[0.06, rng.range(0.28, 0.4), 0.01, 0.13]];
    return { kind: 'stands', field: { k: 'rr', hw: 1.07, hh: 0.72, r: 0 }, pitch: 'football', stands: { S: main, N: kop, E: end1, W: end2 }, tiersN: 2,
      sec: [side(kop, { roof: 'gable', cw: 0.03 }), side(main, { roof: 'gable' })], e: 0.72, elev: 'terrace' };
  };
  GEO['cantilever-bowl'] = function (rng) {
    var t = [[0.05, 0.32, 0.02, 0.15], [0.3, 0.6, 0.19, 0.38], [0.56, 0.86, 0.42, 0.62]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.07, hh: 0.72, r: rng.range(0.12, 0.3) }, pitch: 'football', tiers: t, roof: [0.0, 0.95], roofKind: 'truss', towers: 4 + 2 * rng.int(0, 2),
      sec: [side(t), side(t)], e: 0.72, elev: 'helix', tiersN: 3 };
  };
  GEO['arch-crown'] = function (rng) {
    var t = [[0.05, 0.3, 0.02, 0.14], [0.27, 0.55, 0.18, 0.34], [0.52, 0.82, 0.38, 0.56]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.07, hh: 0.72, r: rng.range(0.1, 0.25) }, pitch: 'football', tiers: t, roof: [0.15, 0.9], roofKind: 'cable', arch: rng.range(-0.5, 0.5),
      sec: [side(t, { roof: 'cantilever' }), side(t, { roof: 'cantilever' })], e: 0.72, span: 'arch', elev: 'arch', tiersN: 3 };
  };
  GEO['cricket-oval'] = function (rng) {
    var t = [[0.04, 0.3, 0.01, 0.13], [0.33, 0.55, 0.16, 0.3]];
    return { kind: 'bowl', field: { k: 'ell', a: 1, b: 0.86 }, pitch: 'cricket', tiers: t, segments: 6 + rng.int(0, 3), roof: [0.25, 0.6], roofKind: 'segment',
      sec: [side([[0.04, 0.38, 0.01, 0.15]], { roof: 'gable', cw: 0.04 }), side(t, { roof: 'cantilever' })], e: 0.86, elev: 'pavilions', tiersN: 2 };
  };
  GEO['diamond-park'] = function (rng) {
    var g = [[0.04, 0.24, 0.02, 0.1], [0.22, 0.42, 0.14, 0.28], [0.4, 0.58, 0.31, 0.46]];
    return { kind: 'fan', pitch: 'baseball', tiers: g, wall: [rng.range(1.3, 1.5), rng.range(1.45, 1.6), rng.range(1.25, 1.45)],
      sec: [side(g, { roof: 'cantilever', tip: 0.2 }), side([[0.05, 0.3, 0.03, 0.12]], { roof: 'none', cw: 0.03 })], e: 0.5, elev: 'brick', tiersN: 3 };
  };
  GEO['centre-court'] = function (rng) {
    var t = [[0.05, 0.3, 0.02, 0.2], [0.32, 0.55, 0.24, 0.48]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.0, hh: 0.62, r: 0.03 }, pitch: 'tennis', tiers: t, roof: [-0.25, 0.62], roofKind: 'slats', octo: true,
      sec: [side(t, { roof: 'none' }), side(t, { roof: 'none' })], e: 0.62, span: 'shell', elev: 'fins', tiersN: 2 };
  };
  GEO['velodrome'] = function (rng) {
    var t = [[0.04, 0.26, 0.04, 0.17]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.0, hh: 0.44, r: 0.44 }, pitch: 'velodrome', tiers: t, roof: [-0.6, 0.38], roofKind: 'ribs',
      sec: [side(t, { roof: 'none', cz: 0.2 }), side(t, { roof: 'none', cz: 0.2 })], e: 0.44, span: 'saddle', elev: 'saddle', tiersN: 1 };
  };
  GEO['olympic-track'] = function (rng) {
    var t = [[0.05, 0.34, 0.02, 0.15], [0.38, 0.72, 0.2, 0.42]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.68, hh: 0.88, r: 0.88 }, pitch: 'athletics', tiers: t, roof: [0.1, 0.78], roofKind: 'cable', masts: 10 + 2 * rng.int(0, 3),
      sec: [side(t), side(t)], e: 0.88, span: 'masts', elev: 'masts', tiersN: 2 };
  };
  GEO['retractable-roof'] = function (rng) {
    var t = [[0.05, 0.3, 0.02, 0.14], [0.28, 0.56, 0.18, 0.37], [0.52, 0.8, 0.4, 0.6]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.08, hh: 0.74, r: 0.22 }, pitch: 'football', tiers: t, roof: [0.0, 0.85], roofKind: 'rails', open: rng.range(0.15, 0.85),
      sec: [side(t, { roof: 'none' }), side(t, { roof: 'none' })], e: 0.74, span: 'dome', elev: 'rails', tiersN: 3 };
  };
  GEO['colosseum-ring'] = function (rng) {
    var t = [[0.04, 0.24, 0.04, 0.16], [0.26, 0.48, 0.19, 0.32], [0.5, 0.7, 0.35, 0.47], [0.72, 0.82, 0.5, 0.56]];
    return { kind: 'bowl', field: { k: 'ell', a: 1.0, b: 0.62 }, pitch: 'arena', tiers: t, roof: [0.82, 0.92], roofKind: 'wall', ribs: 56 + 4 * rng.int(0, 5),
      sec: [side(t, { roof: 'none', cw: 0.08, cz: 0.66 }), side(t, { roof: 'none', cw: 0.08, cz: 0.66 })], e: 0.62, span: 'velarium', elev: 'arcade', tiersN: 4 };
  };
  GEO['ice-arena'] = function (rng) {
    var t = [[0.05, 0.3, 0.03, 0.22], [0.33, 0.55, 0.27, 0.46]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.0, hh: 0.43, r: 0.28 }, pitch: 'ice', tiers: t, roof: [-0.5, 0.7], roofKind: 'spaceframe', box: true,
      sec: [side(t, { roof: 'none' }), side(t, { roof: 'none' })], e: 0.43, span: 'truss', elev: 'frame', tiersN: 2 };
  };
  GEO['horseshoe-stand'] = function (rng) {
    var t = [[0.05, 0.34, 0.02, 0.16], [0.36, 0.66, 0.2, 0.4]];
    return { kind: 'bowl', field: { k: 'rr', hw: 1.07, hh: 0.72, r: 0.72 }, pitch: 'football', tiers: t, roof: [0.3, 0.7], roofKind: 'cantilever', open: true,
      sec: [side(t), side(t)], e: 0.72, elev: 'horseshoe', tiersN: 2 };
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

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f1ece2', '#161616', '#d8342a', '#f0b416', '#2457a6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), fam = null, i, j, k;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = weighted(rng, FAMILIES); if (!fam) fam = famPick;
    var R = roles(palette, rng), geo = GEO[fam.id](rng);
    var du = rng(), view = du < 0.2 ? 'close' : du < 0.68 ? 'park' : 'master';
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

    /* ---- the aerial fills the whole drawing area (full bleed inside the frame) ---- */
    var shOff = S * 0.012;
    drawPlan({ x: area.x, y: area.y, w: area.w, h: area.h });

    /* ================= PLAN ================= */
    function drawPlan(box) {
      ctx.save(); ctx.beginPath(); ctx.rect(box.x, box.y, box.w, box.h); ctx.clip();
      var ex, ey, f = geo.field, dmax = 0;
      if (geo.kind === 'fan') { ex = 1.7; ey = 1.45; }
      else {
        var tl = geo.kind === 'stands' ? [].concat(geo.stands.N, geo.stands.S, geo.stands.E, geo.stands.W) : geo.tiers;
        tl.forEach(function (t) { dmax = Math.max(dmax, t[1]); });
        if (geo.roof) dmax = Math.max(dmax, geo.roof[1]);
        var fw = f.k === 'ell' ? f.a : f.hw, fh = f.k === 'ell' ? f.b : f.hh;
        ex = fw + dmax + 0.16 + (geo.towers ? 0.12 : 0) + (geo.masts ? 0.14 : 0); ey = fh + dmax + 0.16 + (geo.towers ? 0.12 : 0) + (geo.masts ? 0.14 : 0);
        if (geo.arch !== undefined) ex += 0.2;
      }
      var rot = (box.w >= box.h) !== (ex >= ey) ? PI / 2 : 0, bw = rot ? box.h : box.w, bh = rot ? box.w : box.h;
      var fr = view === 'close' ? 0.9 : view === 'park' ? 0.6 : 0.55, sc = Math.min(bw / (2 * (ex + 0.62) / fr), bh / (2 * (ey + 0.62) / fr)), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      var L = function (fpx) { return S * fpx / sc; };
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
      var so = shOff * 1.5 / sc, sox = so, soy = rot ? -so : so, VX = bw / (2 * sc), VY = bh / (2 * sc); // shadow to screen lower-right
      function fillPath(fn, col, ox, oy) { ctx.save(); if (ox) ctx.translate(ox, oy); ctx.beginPath(); fn(); ctx.fillStyle = col; ctx.fill('evenodd'); ctx.restore(); }
      function ring(d0, d1) { return function () { shapePath(ctx, f, d1); shapePath(ctx, f, d0); }; }
      drawSurroundings(VX, VY, ex, ey, L, so);
      var tierCol = function (ix) { return ix % 2 ? R.C : R.C; };
      if (geo.kind === 'bowl') {
        var tiers = geo.tiers, dOut = tiers[tiers.length - 1][1];
        ctx.save();
        if (geo.open) { ctx.beginPath(); ctx.rect(-10, -10, 10 + f.hw * 0.62, 20); ctx.clip(); }
        // brutalist offset shadow of the whole mass
        fillPath(function () { shapePath(ctx, f, dOut + 0.03); shapePath(ctx, f, 0); }, R.shadow, sox, soy);
        // concourse ring (dark band between tiers) + tiers
        fillPath(ring(0.02, dOut + 0.03), R.K);
        var segN = geo.segments || 0, segs = segN ? perim(f, segN) : null;
        tiers.forEach(function (t, ix) {
          ctx.save();
          fillPath(ring(t[0], t[1]), R.C);
          // highlighted stand (Bauhaus colour block in one quadrant)
          if (ix === tiers.length - 1 || ix === 0) { ctx.save(); ctx.beginPath(); shapePath(ctx, f, t[1]); shapePath(ctx, f, t[0]); ctx.clip('evenodd'); ctx.beginPath(); var q = ix ? 1 : -1; ctx.rect(q > 0 ? 0 : -10, q > 0 ? -10 : 0, 10, 10); ctx.fillStyle = ix ? R.A2 : R.A1; ctx.fill(); ctx.restore(); }
          // seat rows (board-marked concrete)
          var nr = Math.max(3, Math.round((t[1] - t[0]) / 0.035)); ctx.beginPath();
          for (k = 1; k < nr; k++) shapePath(ctx, f, t[0] + (t[1] - t[0]) * k / nr);
          ctx.strokeStyle = R.onC; ctx.globalAlpha = 0.35; ctx.lineWidth = L(0.0011); ctx.stroke(); ctx.globalAlpha = 1;
          ctx.beginPath(); shapePath(ctx, f, t[0]); shapePath(ctx, f, t[1]); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0028); ctx.stroke();
          ctx.restore();
        });
        // radial ribs / vomitories
        var nrib = geo.ribs || (f.k === 'ell' ? 40 : 36), P = perim(f, nrib);
        ctx.save(); ctx.beginPath(); shapePath(ctx, f, dOut + 0.03); shapePath(ctx, f, 0.02); ctx.clip('evenodd'); ctx.beginPath();
        P.forEach(function (p) { ctx.moveTo(p.x - p.nx * 0.1, p.y - p.ny * 0.1); ctx.lineTo(p.x + p.nx * 2, p.y + p.ny * 2); });
        ctx.strokeStyle = R.K; ctx.lineWidth = L(geo.ribs ? 0.004 : 0.0018); ctx.stroke();
        var vom = perim(f, Math.round(nrib / 3)); vom.forEach(function (p) { var d = tiers[0][0] + (tiers[0][1] - tiers[0][0]) * 0.55, w2 = 0.035; ctx.save(); ctx.translate(p.x + p.nx * d, p.y + p.ny * d); ctx.rotate(Math.atan2(p.ny, p.nx)); ctx.fillStyle = R.K; ctx.fillRect(-w2, -w2 * 0.6, 2 * w2, 1.2 * w2); ctx.restore(); });
        if (segs) { ctx.beginPath(); segs.forEach(function (p) { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.nx * 2, p.y + p.ny * 2); }); ctx.strokeStyle = R.G; ctx.lineWidth = 0.05; ctx.stroke(); }
        ctx.restore();
        // roof
        drawRoofPlan(f, tiers, dOut);
        ctx.restore();
        if (geo.open) { // open end: scoreboard monolith + low terrace
          var xo = f.hw * 0.62; fillPath(function () { ctx.rect(f.hw + 0.25, -f.hh * 0.5, 0.12, f.hh); }, R.shadow, sox, soy);
          fillPath(function () { ctx.rect(f.hw + 0.25, -f.hh * 0.5, 0.12, f.hh); }, R.K); fillPath(function () { ctx.rect(f.hw + 0.27, -f.hh * 0.42, 0.08, f.hh * 0.84); }, R.A1);
          fillPath(function () { ctx.rect(f.hw + 0.06, -f.hh * 0.75, 0.12, f.hh * 1.5); }, R.C);
          seg(xo, -f.hh - dOut - 0.03, xo, -f.hh, R.K, L(0.003)); seg(xo, f.hh, xo, f.hh + dOut + 0.03, R.K, L(0.003));
        }
        if (geo.towers) { var tw = perim(f, geo.towers); tw.forEach(function (p, ix) { if (Math.abs(p.nx) < 0.3 || Math.abs(p.ny) < 0.3) { p = { x: (ix % 2 ? 1 : -1) * f.hw * 0.7, y: (ix < geo.towers / 2 ? -1 : 1) * f.hh, nx: 0, ny: ix < geo.towers / 2 ? -1 : 1 }; } helix(p.x + p.nx * (dOut + 0.13), p.y + p.ny * (dOut + 0.13), 0.1); }); }
        if (geo.masts) { var ms = perim(f, geo.masts); ctx.beginPath(); ms.forEach(function (p) { var q = dOut + 0.12; ctx.moveTo(p.x + p.nx * q, p.y + p.ny * q); ctx.lineTo(p.x + p.nx * geo.roof[0], p.y + p.ny * geo.roof[0]); }); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke(); ms.forEach(function (p) { var q = dOut + 0.12; ctx.beginPath(); ctx.arc(p.x + p.nx * q, p.y + p.ny * q, 0.03, 0, TAU); ctx.fillStyle = R.A1; ctx.fill(); ctx.lineWidth = L(0.002); ctx.strokeStyle = R.K; ctx.stroke(); }); }
        if (geo.arch !== undefined) { var aa = geo.arch, ca = Math.cos(aa), sa = Math.sin(aa), al = Math.min(f.hw + dOut + 0.16, (f.hh + dOut + 0.16) / Math.max(0.2, Math.abs(sa)));
          ctx.beginPath(); for (k = -10; k <= 10; k++) { var u = k / 10 * al * 0.9; ctx.moveTo(u * ca, u * sa); var pp = perim(f, 1); } ctx.stroke();
          ctx.beginPath(); for (k = -8; k <= 8; k++) { var uu = k / 8 * al * 0.8; ctx.moveTo(uu * ca, uu * sa); ctx.lineTo(uu * ca - sa * (f.hh + 0.15), uu * sa + ca * (f.hh + 0.15)); ctx.moveTo(uu * ca, uu * sa); ctx.lineTo(uu * ca + sa * (f.hh + 0.15), uu * sa - ca * (f.hh + 0.15)); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0012); ctx.stroke();
          ctx.save(); ctx.rotate(aa); fillPath(function () { ctx.rect(-al, -0.035, 2 * al, 0.07); }, R.shadow, so, so); fillPath(function () { ctx.rect(-al, -0.035, 2 * al, 0.07); }, R.A1); ctx.lineWidth = L(0.003); ctx.strokeStyle = R.K; ctx.strokeRect(-al, -0.035, 2 * al, 0.07);
          [-al, al].forEach(function (x) { ctx.beginPath(); ctx.arc(x, 0, 0.07, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); }); ctx.restore(); }
        drawPitch(geo.pitch, f);
      } else if (geo.kind === 'stands') {
        var hw = f.hw, hh = f.hh, st = geo.stands, rects = [];
        ['N', 'S', 'E', 'W'].forEach(function (sd) {
          st[sd].forEach(function (t, ix) {
            var r;
            if (sd === 'N') r = [-hw * 0.92, -hh - t[1], hw * 1.84, t[1] - t[0]]; else if (sd === 'S') r = [-hw * 0.92, hh + t[0], hw * 1.84, t[1] - t[0]];
            else if (sd === 'E') r = [hw + t[0], -hh * 0.86, t[1] - t[0], hh * 1.72]; else r = [-hw - t[1], -hh * 0.86, t[1] - t[0], hh * 1.72];
            rects.push({ r: r, sd: sd, ix: ix, t: t });
          });
        });
        rects.forEach(function (o) { fillPath(function () { ctx.rect(o.r[0], o.r[1], o.r[2], o.r[3]); }, R.shadow, sox, soy); });
        rects.forEach(function (o, n) {
          var r = o.r; fillPath(function () { ctx.rect(r[0], r[1], r[2], r[3]); }, (o.sd === 'N') ? R.A2 : (o.sd === 'S' && o.ix === 1) ? R.A1 : R.C);
          var vert = o.sd === 'E' || o.sd === 'W', nr = Math.max(3, Math.round((vert ? r[2] : r[3]) / 0.03)); ctx.beginPath();
          for (k = 1; k < nr; k++) { if (vert) { ctx.moveTo(r[0] + r[2] * k / nr, r[1]); ctx.lineTo(r[0] + r[2] * k / nr, r[1] + r[3]); } else { ctx.moveTo(r[0], r[1] + r[3] * k / nr); ctx.lineTo(r[0] + r[2], r[1] + r[3] * k / nr); } }
          ctx.globalAlpha = 0.35; ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0011); ctx.stroke(); ctx.globalAlpha = 1;
          // crush barriers / gangways
          ctx.beginPath(); var ng = 6; for (k = 1; k < ng; k++) { if (vert) { ctx.moveTo(r[0], r[1] + r[3] * k / ng); ctx.lineTo(r[0] + r[2], r[1] + r[3] * k / ng); } else { ctx.moveTo(r[0] + r[2] * k / ng, r[1]); ctx.lineTo(r[0] + r[2] * k / ng, r[1] + r[3]); } }
          ctx.strokeStyle = R.K; ctx.lineWidth = L(0.003); ctx.stroke(); ctx.lineWidth = L(0.003); ctx.strokeRect(r[0], r[1], r[2], r[3]);
        });
        // gable roofs (dashed overhead) per side
        ctx.save(); ctx.setLineDash([L(0.012), L(0.006)]); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0018);
        ['N', 'S', 'E', 'W'].forEach(function (sd) { var b = rects.filter(function (o) { return o.sd === sd; }), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; b.forEach(function (o) { x0 = Math.min(x0, o.r[0]); y0 = Math.min(y0, o.r[1]); x1 = Math.max(x1, o.r[0] + o.r[2]); y1 = Math.max(y1, o.r[1] + o.r[3]); });
          ctx.strokeRect(x0 - 0.02, y0 - 0.02, x1 - x0 + 0.04, y1 - y0 + 0.04); ctx.beginPath(); if (sd === 'E' || sd === 'W') { ctx.moveTo((x0 + x1) / 2, y0); ctx.lineTo((x0 + x1) / 2, y1); } else { ctx.moveTo(x0, (y0 + y1) / 2); ctx.lineTo(x1, (y0 + y1) / 2); } ctx.stroke(); });
        ctx.restore();
        // floodlight pylons in the four corners
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var x = c[0] * (hw + 0.22), y = c[1] * (hh + 0.22), s2 = 0.06;
          fillPath(function () { ctx.rect(x - s2, y - s2, 2 * s2, 2 * s2); }, R.shadow, sox, soy); fillPath(function () { ctx.rect(x - s2, y - s2, 2 * s2, 2 * s2); }, R.K);
          ctx.beginPath(); ctx.moveTo(x - s2, y - s2); ctx.lineTo(x + s2, y + s2); ctx.moveTo(x + s2, y - s2); ctx.lineTo(x - s2, y + s2); ctx.strokeStyle = R.G; ctx.lineWidth = L(0.002); ctx.stroke();
          ctx.save(); ctx.setLineDash([L(0.004), L(0.004)]); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x * 0.3, y * 0.3); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0012); ctx.stroke(); ctx.restore(); });
        fillPath(function () { ctx.rect(-hw, -hh, 2 * hw, 2 * hh); }, R.K);
        drawPitch('football', { k: 'rr', hw: hw - 0.02, hh: hh - 0.02, r: 0 });
      } else { // diamond ballpark (home plate at bottom, fan opening upwards)
        var Hx = 0, Hy = 0.95, wl = geo.wall, g = geo.tiers;
        function wallR(a) { var t = (a + 3 * PI / 4) / (PI / 2); t = Math.max(0, Math.min(1, t)); return t < 0.5 ? wl[0] + (wl[1] - wl[0]) * Math.sin(t * PI) : wl[2] + (wl[1] - wl[2]) * Math.sin(t * PI); }
        function fieldPath(grow) { ctx.moveTo(Hx, Hy + grow); for (k = 0; k <= 60; k++) { var a = -3 * PI / 4 - 0.02 + (PI / 2 + 0.04) * k / 60, rr = wallR(a) + grow; ctx.lineTo(Hx + rr * Math.cos(a), Hy + rr * Math.sin(a)); } ctx.closePath(); }
        var tl2 = 0.9, poly = function () { ctx.beginPath(); ctx.moveTo(Hx - tl2 * 0.98, Hy - tl2 * 0.98); ctx.lineTo(Hx, Hy + 0.08); ctx.lineTo(Hx + tl2 * 0.98, Hy - tl2 * 0.98); };
        ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
        ctx.save(); ctx.translate(sox, soy); poly(); ctx.strokeStyle = R.shadow; ctx.lineWidth = 2 * g[g.length - 1][1] + 0.08; ctx.stroke(); ctx.restore();
        for (k = g.length - 1; k >= 0; k--) { poly(); ctx.strokeStyle = R.K; ctx.lineWidth = 2 * g[k][1] + 0.08 + L(0.005); ctx.stroke(); poly(); ctx.strokeStyle = k === g.length - 1 ? R.A2 : R.C; ctx.lineWidth = 2 * g[k][1] + 0.08; ctx.stroke(); poly(); ctx.strokeStyle = R.K; ctx.lineWidth = 2 * g[k][0] + 0.08; ctx.stroke(); }
        // bleachers beyond the outfield wall
        ctx.beginPath(); for (k = 0; k <= 30; k++) { var a2 = -2.4 + 0.75 * k / 30, r2 = wallR(a2) + 0.06; ctx.lineTo(Hx + r2 * Math.cos(a2), Hy + r2 * Math.sin(a2)); } for (k = 30; k >= 0; k--) { var a3 = -2.4 + 0.75 * k / 30, r3 = wallR(a3) + 0.3; ctx.lineTo(Hx + r3 * Math.cos(a3), Hy + r3 * Math.sin(a3)); } ctx.closePath(); ctx.fillStyle = R.C; ctx.fill(); ctx.lineWidth = L(0.003); ctx.strokeStyle = R.K; ctx.stroke();
        ctx.save(); var sa2 = -1.1; ctx.translate(Hx + (wallR(sa2) + 0.2) * Math.cos(sa2), Hy + (wallR(sa2) + 0.2) * Math.sin(sa2)); ctx.rotate(sa2 + PI / 2); fillPath(function () { ctx.rect(-0.22, -0.05, 0.44, 0.1); }, R.K); fillPath(function () { ctx.rect(-0.19, -0.025, 0.38, 0.05); }, R.A1); ctx.restore();
        ctx.beginPath(); fieldPath(0.025); ctx.fillStyle = R.K; ctx.fill(); ctx.beginPath(); fieldPath(0); ctx.fillStyle = R.A1; ctx.fill();
        // mown stripes
        ctx.save(); ctx.beginPath(); fieldPath(0); ctx.clip(); ctx.globalAlpha = 0.18; for (k = -12; k < 12; k += 2) { ctx.save(); ctx.translate(Hx, Hy); ctx.rotate(-PI / 4); ctx.fillStyle = R.onA1; ctx.fillRect(k * 0.09, -3, 0.09, 3); ctx.restore(); } ctx.globalAlpha = 1; ctx.restore();
        var bd = 0.355, mx = Hx, my = Hy - bd * 0.7071 * 0.98;
        ctx.beginPath(); ctx.moveTo(Hx, Hy); ctx.arc(Hx, Hy, 0.6, -3 * PI / 4, -PI / 4); ctx.closePath(); ctx.fillStyle = R.C; ctx.fill();
        ctx.beginPath(); ctx.moveTo(Hx, Hy); ctx.lineTo(Hx + bd * 0.7071, Hy - bd * 0.7071); ctx.lineTo(Hx, Hy - bd * 1.4142); ctx.lineTo(Hx - bd * 0.7071, Hy - bd * 0.7071); ctx.closePath(); ctx.fillStyle = R.A1; ctx.fill();
        ctx.beginPath(); ctx.moveTo(Hx, Hy); ctx.lineTo(Hx + 1.4 * Math.cos(-PI / 4), Hy + 1.4 * Math.sin(-PI / 4)); ctx.moveTo(Hx, Hy); ctx.lineTo(Hx + 1.4 * Math.cos(-3 * PI / 4), Hy + 1.4 * Math.sin(-3 * PI / 4)); ctx.strokeStyle = R.onA1; ctx.lineWidth = L(0.003); ctx.stroke();
        [[0, 0], [bd * 0.7071, -bd * 0.7071], [0, -bd * 1.4142], [-bd * 0.7071, -bd * 0.7071]].forEach(function (p) { ctx.fillStyle = R.G; ctx.fillRect(Hx + p[0] - 0.018, Hy + p[1] - 0.018, 0.036, 0.036); });
        ctx.beginPath(); ctx.arc(mx, my, 0.04, 0, TAU); ctx.fillStyle = R.C; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.002); ctx.stroke();
        [-2.6, -2.0, -1.15, -0.55, 0.3, 2.85].forEach(function (a) { var rr = a > 0 ? 0.75 : wallR(a) + 0.38; var x = Hx + rr * Math.cos(a), y = Hy + rr * Math.sin(a); ctx.beginPath(); ctx.arc(x, y, 0.035, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, 0.014, 0, TAU); ctx.fillStyle = R.A2; ctx.fill(); });
      }
      if (view === 'master') drawMasterOverlay(VX, VY, ex, ey, L);
      ctx.restore(); ctx.restore();
    }
    function helix(x, y, r) { var Lw = ctx.lineWidth; ctx.beginPath(); ctx.arc(x + shOff * 0.0, y, r, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); ctx.beginPath(); for (var a = 0; a < TAU * 3; a += 0.2) { var rr = r * (0.25 + 0.65 * a / (TAU * 3)); ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } ctx.strokeStyle = R.A1; ctx.lineWidth = r * 0.12; ctx.stroke(); ctx.lineWidth = Lw; }
    function dim(x0, y0, x1, y1, L) {
      var a = Math.atan2(y1 - y0, x1 - x0), t = L(0.008); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      [[x0, y0], [x1, y1]].forEach(function (p) { ctx.moveTo(p[0] - Math.cos(a + PI / 4) * t, p[1] - Math.sin(a + PI / 4) * t); ctx.lineTo(p[0] + Math.cos(a + PI / 4) * t, p[1] + Math.sin(a + PI / 4) * t); ctx.moveTo(p[0] - Math.cos(a + PI / 2) * t * 1.6, p[1] - Math.sin(a + PI / 2) * t * 1.6); ctx.lineTo(p[0] + Math.cos(a + PI / 2) * t * 1.6, p[1] + Math.sin(a + PI / 2) * t * 1.6); });
      ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke();
      var mx = (x0 + x1) / 2, my = (y0 + y1) / 2; ctx.save(); ctx.translate(mx, my); ctx.rotate(a); ctx.fillStyle = R.K; ctx.fillRect(-t * 3, -t * 1.6, t * 6, t * 0.9); ctx.fillRect(-t * 2, -t * 0.4, t * 4, t * 0.5); ctx.restore();
    }
    function drawRoofPlan(f, tiers, dOut) {
      var r0 = geo.roof[0], r1 = geo.roof[1], kind = geo.roofKind, L = function (q) { return S * q / ctx.getTransform().a * 1; };
      var sc0 = Math.hypot(ctx.getTransform().a, ctx.getTransform().b), Lr = function (q) { return S * q / sc0; };
      ctx.save(); ctx.strokeStyle = R.K;
      if (kind === 'slats' || kind === 'spaceframe' || kind === 'ribs') {
        var ex2 = (f.k === 'ell' ? f.a : f.hw) + r1, ey2 = (f.k === 'ell' ? f.b : f.hh) + r1;
        ctx.beginPath(); if (geo.box) ctx.rect(-ex2, -ey2, 2 * ex2, 2 * ey2); else shapePath(ctx, f, r1); ctx.lineWidth = Lr(0.004); ctx.stroke();
        ctx.save(); ctx.beginPath(); if (geo.box) ctx.rect(-ex2, -ey2, 2 * ex2, 2 * ey2); else shapePath(ctx, f, r1); ctx.clip(); ctx.setLineDash([Lr(0.01), Lr(0.005)]); ctx.beginPath();
        if (kind === 'spaceframe') { for (var t = -3; t < 3; t += 0.16) { ctx.moveTo(t, -2); ctx.lineTo(t + 4, 2); ctx.moveTo(t, 2); ctx.lineTo(t + 4, -2); } }
        else if (kind === 'ribs') { for (var t2 = -ex2; t2 < ex2; t2 += 0.11) { ctx.moveTo(t2, -ey2); ctx.lineTo(t2, ey2); } }
        else { var op = 0.35; for (var t3 = -ex2; t3 < ex2; t3 += Math.abs(t3) < f.hw * op ? 0.2 : 0.045) { ctx.moveTo(t3, -ey2); ctx.lineTo(t3, ey2); } }
        ctx.lineWidth = Lr(0.0014); ctx.stroke(); ctx.restore();
      } else if (kind === 'rails') {
        var ext = (f.hw + dOut) * 1.35, op2 = geo.open, half = (f.hh + r0 * 0.5);
        ctx.beginPath(); ctx.moveTo(-ext, -half); ctx.lineTo(ext, -half); ctx.moveTo(-ext, half); ctx.lineTo(ext, half); ctx.lineWidth = Lr(0.0035); ctx.stroke();
        var pw2 = f.hw * 1.05, gapw = op2 * f.hw * 1.6;
        [-1, 1].forEach(function (s) { var x0 = s < 0 ? -gapw / 2 - pw2 : gapw / 2; ctx.save(); ctx.beginPath(); ctx.rect(x0, -half, pw2, 2 * half); ctx.globalAlpha = 0.55; ctx.fillStyle = R.shadow; ctx.fill(); ctx.globalAlpha = 1; ctx.clip(); ctx.beginPath(); for (var q = x0; q < x0 + pw2; q += 0.05) { ctx.moveTo(q, -half); ctx.lineTo(q + 0.2, half); } ctx.strokeStyle = R.K; ctx.lineWidth = Lr(0.0012); ctx.stroke(); ctx.restore(); ctx.lineWidth = Lr(0.004); ctx.strokeRect(x0, -half, pw2, 2 * half); });
      } else if (kind !== 'wall') {
        ctx.setLineDash([Lr(0.012), Lr(0.006)]); ctx.beginPath(); shapePath(ctx, f, r0); ctx.lineWidth = Lr(0.003); ctx.stroke(); ctx.setLineDash([]);
        var P2 = perim(f, kind === 'segment' ? 16 : 28); ctx.beginPath(); P2.forEach(function (p) { ctx.moveTo(p.x + p.nx * r0, p.y + p.ny * r0); ctx.lineTo(p.x + p.nx * r1, p.y + p.ny * r1); }); ctx.lineWidth = Lr(0.0014); ctx.stroke();
      } else { ctx.beginPath(); shapePath(ctx, f, r1); shapePath(ctx, f, r0); ctx.fillStyle = R.K; ctx.fill('evenodd'); }
      ctx.restore();
    }
    function drawPitch(kind, f) {
      var sc0 = Math.hypot(ctx.getTransform().a, ctx.getTransform().b), Lr = function (q) { return S * q / sc0; }, lc = R.onA1, lw = Lr(0.0022);
      ctx.save(); ctx.beginPath(); shapePath(ctx, f, 0); ctx.fillStyle = R.A1; ctx.fill(); ctx.clip();
      ctx.strokeStyle = lc; ctx.fillStyle = lc; ctx.lineWidth = lw;
      function box(x, y, w, h) { ctx.strokeRect(x, y, w, h); }
      if (kind === 'football') {
        var hw = 0.98, hh = 0.63; ctx.globalAlpha = 0.16; for (var s = -hw; s < hw; s += 0.14) ctx.fillRect(s, -hh, 0.07, 2 * hh); ctx.globalAlpha = 1;
        box(-hw, -hh, 2 * hw, 2 * hh); ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, hh); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, TAU); ctx.stroke();
        [-1, 1].forEach(function (s) { var x = s * hw; box(s < 0 ? x : x - 0.31, -0.38, 0.31, 0.76); box(s < 0 ? x : x - 0.1, -0.17, 0.1, 0.34); ctx.beginPath(); ctx.arc(x - s * 0.21, 0, 0.17, s < 0 ? -0.93 : PI - 0.93, s < 0 ? 0.93 : PI + 0.93); ctx.stroke(); });
      } else if (kind === 'athletics') {
        var lanes = 8, lw2 = 0.0232, ri = 0.695, st2 = 0.8;
        ctx.beginPath(); rrPath(ctx, st2 + ri + lanes * lw2, ri + lanes * lw2, ri + lanes * lw2); ctx.fillStyle = R.A1; ctx.fill();
        ctx.beginPath(); for (var l = 0; l <= lanes; l++) rrPath(ctx, st2 + ri + l * lw2, ri + l * lw2, ri + l * lw2); ctx.strokeStyle = lc; ctx.lineWidth = Lr(0.0012); ctx.stroke();
        ctx.beginPath(); rrPath(ctx, st2 + ri, ri, ri); ctx.fillStyle = R.A2; ctx.fill(); ctx.strokeStyle = R.onA2; ctx.lineWidth = lw;
        box(-0.98 * 0.98, -0.6, 1.92, 1.2); ctx.beginPath(); ctx.moveTo(0, -0.6); ctx.lineTo(0, 0.6); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.16, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.arc(-st2 - ri * 0.55, 0, 0.05, 0, TAU); ctx.arc(st2 + ri * 0.55, 0, 0.05, 0, TAU); ctx.fillStyle = R.C; ctx.fill();
      } else if (kind === 'cricket') {
        ctx.globalAlpha = 0.14; for (var c = -1; c < 1; c += 0.12) ctx.fillRect(c, -1, 0.06, 2); ctx.globalAlpha = 1;
        ctx.save(); ctx.setLineDash([Lr(0.01), Lr(0.006)]); ctx.beginPath(); ctx.ellipse(0, 0, 0.42, 0.38, 0, 0, TAU); ctx.stroke(); ctx.restore();
        ctx.beginPath(); ctx.ellipse(0, 0, f.a - 0.04, f.b - 0.04, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = R.C; ctx.fillRect(-0.15, -0.035, 0.3, 0.07); ctx.strokeStyle = R.onC; ctx.beginPath(); ctx.moveTo(-0.115, -0.035); ctx.lineTo(-0.115, 0.035); ctx.moveTo(0.115, -0.035); ctx.lineTo(0.115, 0.035); ctx.stroke();
        ctx.fillStyle = R.G; ctx.fillRect(-f.a + 0.02, -0.08, 0.03, 0.16); ctx.fillRect(f.a - 0.05, -0.08, 0.03, 0.16);
      } else if (kind === 'tennis') {
        var cw = 0.65, ch = 0.3; ctx.fillStyle = R.A2; ctx.fillRect(-cw, -ch, 2 * cw, 2 * ch); ctx.strokeStyle = R.onA2;
        box(-cw, -ch, 2 * cw, 2 * ch); box(-cw, -ch * 0.75, 2 * cw, 1.5 * ch); ctx.beginPath(); ctx.moveTo(-0.35, -ch * 0.75); ctx.lineTo(-0.35, ch * 0.75); ctx.moveTo(0.35, -ch * 0.75); ctx.lineTo(0.35, ch * 0.75); ctx.moveTo(-0.35, 0); ctx.lineTo(0.35, 0); ctx.stroke();
        ctx.lineWidth = Lr(0.004); ctx.strokeStyle = R.K; ctx.beginPath(); ctx.moveTo(0, -ch - 0.04); ctx.lineTo(0, ch + 0.04); ctx.stroke();
      } else if (kind === 'velodrome') {
        ctx.fillStyle = R.C; ctx.beginPath(); shapePath(ctx, f, 0); shapePath(ctx, f, -0.13); ctx.fill('evenodd');
        ctx.beginPath(); for (var b = 1; b < 7; b++) shapePath(ctx, f, -0.13 * b / 7); ctx.strokeStyle = R.onC; ctx.globalAlpha = 0.3; ctx.lineWidth = Lr(0.001); ctx.stroke(); ctx.globalAlpha = 1;
        [[-0.12, R.K], [-0.1, R.A2], [-0.05, R.K]].forEach(function (q) { ctx.beginPath(); shapePath(ctx, f, q[0]); ctx.strokeStyle = q[1]; ctx.lineWidth = Lr(0.003); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(0.2, -f.hh); ctx.lineTo(0.2, -f.hh + 0.13); ctx.strokeStyle = R.K; ctx.lineWidth = Lr(0.006); ctx.stroke();
      } else if (kind === 'ice') {
        ctx.strokeStyle = R.onA1; ctx.lineWidth = Lr(0.006); ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(0, 1); ctx.stroke();
        ctx.strokeStyle = R.A2; ctx.beginPath(); ctx.moveTo(-0.25, -1); ctx.lineTo(-0.25, 1); ctx.moveTo(0.25, -1); ctx.lineTo(0.25, 1); ctx.stroke();
        ctx.lineWidth = lw; ctx.strokeStyle = R.onA1; ctx.beginPath(); ctx.moveTo(-0.89, -1); ctx.lineTo(-0.89, 1); ctx.moveTo(0.89, -1); ctx.lineTo(0.89, 1); ctx.stroke();
        [[0, 0], [-0.69, -0.22], [-0.69, 0.22], [0.69, -0.22], [0.69, 0.22]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 0.15, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(p[0], p[1], 0.012, 0, TAU); ctx.fill(); });
      } else if (kind === 'arena') {
        ctx.globalAlpha = 0.55; ctx.beginPath(); for (var y = -0.5; y <= 0.5; y += 0.1) { ctx.moveTo(-0.85, y); ctx.lineTo(0.85, y); } ctx.stroke(); ctx.globalAlpha = 1;
        ctx.lineWidth = Lr(0.0035); ctx.strokeRect(-0.8, -0.05, 1.6, 0.1); ctx.beginPath(); ctx.ellipse(0, 0, f.a - 0.06, f.b - 0.06, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
      ctx.beginPath(); shapePath(ctx, f, 0); ctx.strokeStyle = R.K; ctx.lineWidth = Lr(0.003); ctx.stroke();
    }

    /* ================= AERIAL SURROUNDINGS: plaza, ring road, fan park, car / coach parks, rail, trees ================= */
    var ENV = null;
    function drawSurroundings(VX, VY, ex, ey, L, so) {
      var f = geo.field, full = view !== 'close', i, k, n;
      var rr = f && f.r !== undefined ? f.r / (f.hh || 1) : 0.3;
      var fp = (f && f.k === 'ell') ? { k: 'ell', a: ex, b: ey } : { k: 'rr', hw: ex, hh: ey, r: Math.min(ex, ey) * (geo.kind === 'stands' ? 0.08 : geo.kind === 'fan' ? 0.55 : Math.min(0.62, 0.14 + rr * 0.6)) };
      function off(d) { return fp.k === 'ell' ? { k: 'ell', a: fp.a + d, b: fp.b + d } : { k: 'rr', hw: fp.hw + d, hh: fp.hh + d, r: fp.r + d }; }
      function inFP(x, y, d) {
        if (fp.k === 'ell') { var a = fp.a + d, b = fp.b + d; return x * x / (a * a) + y * y / (b * b) < 1; }
        var hw = fp.hw + d, hh = fp.hh + d, r = fp.r + d, qx = Math.abs(x) - (hw - r), qy = Math.abs(y) - (hh - r);
        if (qx < 0 || qy < 0) return Math.abs(x) < hw && Math.abs(y) < hh; return qx * qx + qy * qy < r * r;
      }
      var occ = [], zones = [], lawns = [], EXr = ex + 0.62, EYr = ey + 0.62, roadW = 0.12;
      function hit(x, y, r) { for (var q = 0; q < occ.length; q++) { var o = occ[q]; if (x > o[0] - r && x < o[2] + r && y > o[1] - r && y < o[3] + r) return true; } return false; }
      function free(x, y, r) { return !inFP(x, y, 0.62 + r) && !hit(x, y, r); }
      function addOcc(x0, y0, x1, y1) { occ.push([Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)]); }
      var sides = [{ n: 'E', dep: VX - EXr, a: 0, inner: EXr, hl: VY }, { n: 'W', dep: VX - EXr, a: PI, inner: EXr, hl: VY }, { n: 'N', dep: VY - EYr, a: -PI / 2, inner: EYr, hl: Math.min(EXr, VX) }, { n: 'S', dep: VY - EYr, a: PI / 2, inner: EYr, hl: Math.min(EXr, VX) }];
      sides.forEach(function (sd) { sd.c = Math.cos(sd.a); sd.sn = Math.sin(sd.a); sd.area = sd.dep * sd.hl; });
      function wp(sd, u, v) { return [sd.c * (u + sd.inner) - sd.sn * v, sd.sn * (u + sd.inner) + sd.c * v]; }
      function ocS(sd, u0, u1, v0, v1) { var p = wp(sd, u0, v0), q = wp(sd, u1, v1); addOcc(p[0], p[1], q[0], q[1]); }
      function inSide(sd, fn) { ctx.save(); ctx.rotate(sd.a); ctx.translate(sd.inner, 0); fn(); ctx.restore(); }
      var order = sides.slice().sort(function (a, b) { return b.area - a.area; });
      if (rng() < 0.35 && order[1].dep > 0.7) { var tq = order[0]; order[0] = order[1]; order[1] = tq; }
      var sw = rng() < 0.5, fanS = null, carS = null, railS = null;
      if (full) { fanS = order[0]; carS = order[1].dep >= 0.4 ? order[1] : null; if (order[2].dep >= 0.55 && rng() < 0.8) railS = order[2]; }
      else if (order[0].dep >= 0.38) carS = order[0];
      var lw = function (q) { return L(q); };
      var col = function () { return R.cols[Math.floor(rng() * R.cols.length)].hex; };
      function box(x, y, w, h, fill, ol) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); if (ol) { ctx.strokeStyle = R.K; ctx.lineWidth = ol; ctx.strokeRect(x, y, w, h); } }
      function shadowBox(x, y, w, h) { ctx.fillStyle = R.shadow; ctx.fillRect(x + so, y + so, w, h); }
      function disc(x, y, r, fill, ol) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); if (ol) { ctx.strokeStyle = R.K; ctx.lineWidth = ol; ctx.stroke(); } }
      function tree(x, y, r, onLawn) {
        disc(x + so * 0.9, y + so * 0.9, r, R.shadow); disc(x, y, r, R.K); disc(x - r * 0.08, y - r * 0.08, r * 0.8, onLawn ? (rng() < 0.5 ? R.A2 : R.C) : (rng() < 0.7 ? R.A1 : R.A2));
      }
      var lwH = lw(0.0016), lwM = lw(0.0028);

      /* ---- fan park (canonical frame: u outward from the ring road, v lateral) ---- */
      function fanPark(sd) {
        var D = Math.min(sd.dep - 0.1, 3.2), hw = Math.min(sd.hl - 0.12, D * 1.4 + 0.3, 2.4), u0 = 0.06, mir = rng() < 0.5 ? 1 : -1, j, q;
        ctx.fillStyle = R.shadow; ctx.fillRect(u0 + so, -hw + so, D - u0, 2 * hw);
        box(u0, -hw, D - u0, 2 * hw, R.C, lwM);
        ctx.save(); ctx.beginPath(); ctx.rect(u0, -hw, D - u0, 2 * hw); ctx.clip();
        ctx.beginPath(); for (j = u0; j < D; j += 0.2) { ctx.moveTo(j, -hw); ctx.lineTo(j, hw); } for (j = 0; j <= hw; j += 0.2) { ctx.moveTo(u0, j); ctx.lineTo(D, j); ctx.moveTo(u0, -j); ctx.lineTo(D, -j); }
        ctx.globalAlpha = 0.22; ctx.strokeStyle = R.K; ctx.lineWidth = lwH; ctx.stroke(); ctx.globalAlpha = 1;
        if (view === 'master') { ctx.globalAlpha = 0.28; hatchClip(u0, -hw, D, hw, 0.05, R.K, lwH, 0); ctx.globalAlpha = 1; }
        // central promenade (ground colour, kerbed) with a stream of fans
        box(u0, -0.15, D - u0, 0.3, R.G, 0); ctx.strokeStyle = R.K; ctx.lineWidth = lwM; ctx.beginPath(); ctx.moveTo(u0, -0.15); ctx.lineTo(D, -0.15); ctx.moveTo(u0, 0.15); ctx.lineTo(D, 0.15); ctx.stroke();
        for (j = u0 + 0.05; j < D * 0.9; j += 0.055) { disc(j + (rng() - 0.5) * 0.02, (rng() - 0.5) * 0.24, 0.011, R.K); }
        // stall rows: stripy tents / marquees either side of the promenade
        var rowsU = [], su = u0 + 0.1;
        for (q = 0; q < 2; q++) { var sg = q ? 1 : -1; for (var rv = 0; rv < Math.max(2, Math.min(7, Math.floor((hw - 0.3) / 0.2))); rv++) { var vv = sg * (0.32 + rv * 0.2); for (j = su; j < D * 0.46; j += 0.17) { var tw = rv ? 0.12 : 0.13, th = 0.085, fill = [R.A1, R.A2, R.K, R.G][Math.floor(rng() * 4)]; if (rng() < 0.1) continue; shadowBox(j, vv - th / 2, tw, th); box(j, vv - th / 2, tw, th, fill, lwH * 1.2); ctx.beginPath(); ctx.moveTo(j, vv); ctx.lineTo(j + tw, vv); ctx.strokeStyle = fill === R.K ? R.C : R.K; ctx.lineWidth = lwH; ctx.stroke(); } } }
        // long marquees
        for (q = 0; q < 2; q++) { var mv = (q ? 1 : -1) * 0.78, mx = su + 0.1; if (D * 0.46 - mx > 0.5) { shadowBox(mx, mv - 0.08, 0.5, 0.16); box(mx, mv - 0.08, 0.5, 0.16, q ? R.A2 : R.A1, lwM); ctx.beginPath(); ctx.moveTo(mx, mv); ctx.lineTo(mx + 0.5, mv); ctx.strokeStyle = R.K; ctx.lineWidth = lwH; ctx.stroke(); } }
        // fountain disc
        var fu = D * 0.5, fr0 = Math.min(0.2, hw * 0.12); disc(fu, 0, fr0 * 1.6, R.G, lwM); disc(fu, 0, fr0 * 1.1, R.A2, lwH * 1.5); disc(fu, 0, fr0 * 0.4, R.K, 0);
        // big screen, stage and the crowd in front of it
        var sU = D - 0.14, sh = Math.min(1.3, hw * 0.75);
        shadowBox(sU - 0.12, -sh / 2, 0.2, sh); box(sU - 0.12, -sh / 2, 0.12, sh, R.C, lwM); box(sU, -sh / 2, 0.05, sh, R.K, 0); box(sU + 0.012, -sh / 2 + 0.05, 0.026, sh - 0.1, R.A1, 0);
        var cu0 = D * 0.58, cu1 = sU - 0.22; ctx.save(); ctx.beginPath(); ctx.moveTo(cu0, -sh * 0.2); ctx.lineTo(cu1, -sh * 0.65); ctx.lineTo(cu1, sh * 0.65); ctx.lineTo(cu0, sh * 0.2); ctx.closePath(); ctx.clip();
        for (j = cu0; j < cu1; j += 0.052) for (q = -sh; q < sh; q += 0.052) { var rv2 = rng(); if (rv2 < 0.88) disc(j + (rng() - 0.5) * 0.03, q + (rng() - 0.5) * 0.03, 0.0125, rv2 < 0.5 ? R.K : rv2 < 0.74 ? R.A2 : R.A1); }
        ctx.restore();
        // ferris wheel + carousel
        if (D > 1.4 && hw > 1.0) {
          var wu = D * 0.3, wv = mir * Math.min(hw * 0.6, hw - 0.4), wr = Math.min(0.26, hw * 0.2);
          disc(wu + so * 1.4, wv + so * 1.4, wr + 0.02, R.shadow); ctx.beginPath(); ctx.arc(wu + so * 1.4, wv + so * 1.4, wr, 0, TAU); ctx.strokeStyle = R.shadow; ctx.lineWidth = lwM * 1.4; ctx.stroke();
          ctx.beginPath(); ctx.arc(wu, wv, wr, 0, TAU); ctx.strokeStyle = R.K; ctx.lineWidth = lwM * 1.3; ctx.stroke(); ctx.beginPath(); ctx.arc(wu, wv, wr * 0.55, 0, TAU); ctx.lineWidth = lwH; ctx.stroke();
          ctx.beginPath(); for (q = 0; q < 12; q++) { ctx.moveTo(wu, wv); ctx.lineTo(wu + wr * Math.cos(q * TAU / 12), wv + wr * Math.sin(q * TAU / 12)); } ctx.lineWidth = lwH; ctx.stroke();
          for (q = 0; q < 12; q++) disc(wu + wr * Math.cos(q * TAU / 12), wv + wr * Math.sin(q * TAU / 12), 0.026, q % 2 ? R.A1 : R.A2, lwH);
          disc(wu, wv, 0.04, R.K);
          var cu = D * 0.3, cv = -mir * Math.min(hw * 0.6, hw - 0.4); disc(cu, cv, 0.17, R.A2, lwM); disc(cu, cv, 0.1, R.G, lwH); disc(cu, cv, 0.03, R.K);
        }
        // lawn disc with trees
        if (D > 1.1 && hw > 0.9) { var lu = D * 0.74, lv = -mir * hw * 0.62; if (Math.abs(lv) > 0.45) { disc(lu, lv, 0.3, R.A1, lwM); disc(lu, lv, 0.19, R.A2, lwH); for (q = 0; q < 6; q++) tree(lu + 0.34 * Math.cos(q), lv + 0.34 * Math.sin(q), 0.04, false); } }
        ctx.restore();
        // flag poles along the edge
        for (j = u0 + 0.1; j < D; j += 0.3) { disc(j, -hw - 0.0, 0.012, R.K); disc(j, hw, 0.012, R.K); }
        ocS(sd, 0.0, D + 0.04, -hw - 0.03, hw + 0.03);
        var a0 = wp(sd, 0, -hw), a1 = wp(sd, D, hw); zones.push([Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.max(a0[0], a1[0]), Math.max(a0[1], a1[1])]);
      }

      /* ---- car and coach park ---- */
      function carPark(sd) {
        var D = Math.min(sd.dep - 0.1, 2.4), hw = Math.min(sd.hl - 0.12, 2.6), u0 = 0.08, j, q;
        ctx.fillStyle = R.shadow; ctx.fillRect(u0 + so, -hw + so, D - u0, 2 * hw);
        box(u0, -hw, D - u0, 2 * hw, R.C, lwM);
        ctx.save(); ctx.beginPath(); ctx.rect(u0, -hw, D - u0, 2 * hw); ctx.clip();
        var coach = full && D > 0.9;
        var cu = u0 + 0.06;
        if (coach) { for (q = -hw + 0.18; q < hw - 0.3; q += 0.17) { if (Math.abs(q) < 0.15) continue; shadowBox(cu, q, 0.3, 0.1); box(cu, q, 0.3, 0.1, rng() < 0.5 ? R.A2 : R.A1, lwH * 1.2); box(cu + 0.2, q + 0.012, 0.08, 0.076, R.G, 0); } cu += 0.4; }
        for (j = cu; j < D - 0.2; j += 0.36) {
          ctx.beginPath(); ctx.moveTo(j + 0.18, -hw); ctx.lineTo(j + 0.18, hw); ctx.strokeStyle = R.K; ctx.globalAlpha = 0.45; ctx.lineWidth = lwH; ctx.stroke(); ctx.globalAlpha = 1;
          for (var side2 = 0; side2 < 2; side2++) for (q = -hw + 0.07; q < hw - 0.07; q += 0.066) {
            if (Math.abs(q) < 0.12) continue; var rv = rng(); if (rv < 0.2) continue;
            var cuu = side2 ? j + 0.18 + 0.012 : j + 0.18 - 0.012 - 0.09, fillc = col(); if (fillc === R.C) fillc = R.K;
            ctx.fillStyle = R.shadow; ctx.fillRect(cuu + so * 0.7, q + so * 0.7, 0.09, 0.045); ctx.fillStyle = fillc; ctx.fillRect(cuu, q, 0.09, 0.045); ctx.fillStyle = R.K; ctx.fillRect(cuu + (side2 ? 0.035 : 0.03), q + 0.004, 0.022, 0.037);
          }
        }
        ctx.restore();
        ocS(sd, 0.0, D + 0.04, -hw - 0.03, hw + 0.03);
        var a0 = wp(sd, 0, -hw), a1 = wp(sd, D, hw); zones.push([Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.max(a0[0], a1[0]), Math.max(a0[1], a1[1])]);
      }

      /* ---- rail line with station platform and a train ---- */
      function railLine(sd) {
        var D = sd.dep, hl = sd.hl + 1, ru = D - 0.14, j;
        var lhw = Math.min(sd.hl - 0.12, 2.6); ctx.fillStyle = R.shadow; ctx.fillRect(0.08 + so, -lhw + so, D - 0.5, 2 * lhw); box(0.08, -lhw, D - 0.5, 2 * lhw, R.A1, lwM);
        ctx.fillStyle = R.shadow; ctx.fillRect(D - 0.34 + so, -0.62 + so, 0.2, 1.24);
        ctx.beginPath(); for (j = -hl; j < hl; j += 0.045) { ctx.moveTo(ru - 0.05, j); ctx.lineTo(ru + 0.05, j); } ctx.strokeStyle = R.K; ctx.lineWidth = lwH * 1.4; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ru - 0.03, -hl); ctx.lineTo(ru - 0.03, hl); ctx.moveTo(ru + 0.03, -hl); ctx.lineTo(ru + 0.03, hl); ctx.lineWidth = lwM; ctx.stroke();
        box(D - 0.34, -0.62, 0.2, 1.24, R.C, lwM); box(D - 0.3, -0.56, 0.1, 1.12, R.A2, lwH); ctx.beginPath(); for (j = -0.5; j <= 0.5; j += 0.1) { ctx.moveTo(D - 0.3, j); ctx.lineTo(D - 0.2, j); } ctx.strokeStyle = R.K; ctx.lineWidth = lwH; ctx.stroke();
        var tv = -0.95 - rng() * 0.2; for (var c = 0; c < 6; c++) { var y0 = tv + c * 0.4; ctx.fillStyle = R.shadow; ctx.fillRect(ru - 0.027 + so, y0 + so, 0.054, 0.37); box(ru - 0.027, y0, 0.054, 0.37, c % 3 === 0 ? R.A1 : R.C, lwH * 1.2); box(ru - 0.015, y0 + 0.04, 0.03, 0.29, R.K, 0); }
        ocS(sd, 0.08, D + 0.05, -hl, hl); var l0 = wp(sd, 0.08, -lhw), l1 = wp(sd, D - 0.42, lhw); lawns.push([Math.min(l0[0], l1[0]), Math.min(l0[1], l1[1]), Math.max(l0[0], l1[0]), Math.max(l0[1], l1[1])]);
      }

      /* ---- layout draw order ---- */
      sides.forEach(function (sd) { if (sd === fanS && sd.dep >= 0.4) inSide(sd, function () { fanPark(sd); }); else if (sd === carS) inSide(sd, function () { carPark(sd); }); else if (sd === railS) inSide(sd, function () { railLine(sd); }); });
      // lawn on the remaining sides
      sides.forEach(function (sd) { if (sd === fanS || sd === carS || sd === railS || sd.dep < 0.4) return; var D = Math.min(sd.dep - 0.12, 3), hw = Math.min(sd.hl - 0.12, 2.6);
        inSide(sd, function () { ctx.fillStyle = R.shadow; ctx.fillRect(0.08 + so, -hw + so, D - 0.08, 2 * hw); box(0.08, -hw, D - 0.08, 2 * hw, R.A1, lwM); if (D > 0.7) { ctx.beginPath(); ctx.ellipse(D * 0.55, 0, Math.min(D * 0.28, 0.5), Math.min(hw * 0.25, 0.3), 0, 0, TAU); ctx.fillStyle = R.A2; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = lwM; ctx.stroke(); } });
        var a0 = wp(sd, 0.08, -hw), a1 = wp(sd, D, hw); lawns.push([Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.max(a0[0], a1[0]), Math.max(a0[1], a1[1])]);
        ocS(sd, 0.08, D, -hw, hw); });

      /* ---- plaza (board-marked concrete), ring road, approach roads, promenades ---- */
      ctx.save(); ctx.fillStyle = R.shadow; ctx.beginPath(); shapePath(ctx, off(0.3), 0); ctx.translate(so * 1.4, so * 1.4); ctx.fill(); ctx.restore();
      ctx.beginPath(); shapePath(ctx, fp, 0.3); ctx.fillStyle = R.C; ctx.fill();
      ctx.beginPath(); for (k = 1; k < 6; k++) shapePath(ctx, fp, 0.05 * k); ctx.globalAlpha = 0.28; ctx.strokeStyle = R.K; ctx.lineWidth = lwH; ctx.stroke(); ctx.globalAlpha = 1;
      var gates = perim(off(0), 16); ctx.beginPath(); gates.forEach(function (g) { ctx.moveTo(g.x, g.y); ctx.lineTo(g.x + g.nx * 0.3, g.y + g.ny * 0.3); }); ctx.globalAlpha = 0.55; ctx.lineWidth = lwH * 1.3; ctx.stroke(); ctx.globalAlpha = 1;
      gates.forEach(function (g, gi) { if (gi % 2) return; for (var q2 = 0.05; q2 < 0.3; q2 += 0.07) disc(g.x + g.nx * q2 + g.ny * 0.015, g.y + g.ny * q2 - g.nx * 0.015, 0.009, R.K); });
      ctx.beginPath(); shapePath(ctx, fp, 0.3); ctx.strokeStyle = R.K; ctx.lineWidth = lwM * 1.4; ctx.stroke();
      // ring road: asphalt in ink, dashed centre line
      ctx.beginPath(); shapePath(ctx, fp, 0.4); ctx.strokeStyle = R.K; ctx.lineWidth = roadW; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.save(); ctx.setLineDash([0.07, 0.06]); ctx.beginPath(); shapePath(ctx, fp, 0.4); ctx.strokeStyle = R.G; ctx.lineWidth = lwH * 1.4; ctx.stroke(); ctx.restore();
      function approach(sd) { inSide(sd, function () { var e = sd.dep + 1; ctx.fillStyle = R.K; ctx.fillRect(-0.7, -roadW / 2, e + 0.7, roadW); ctx.save(); ctx.setLineDash([0.07, 0.06]); ctx.beginPath(); ctx.moveTo(-0.7, 0); ctx.lineTo(e, 0); ctx.strokeStyle = R.G; ctx.lineWidth = lwH * 1.4; ctx.stroke(); ctx.restore(); }); ocS(sd, -0.7, sd.dep + 1, -roadW / 2 - 0.02, roadW / 2 + 0.02); }
      function promenade(sd, u1, w) { inSide(sd, function () { ctx.fillStyle = R.C; ctx.fillRect(-0.75, -w, u1 + 0.75, 2 * w); ctx.strokeStyle = R.K; ctx.lineWidth = lwM; ctx.beginPath(); ctx.moveTo(-0.75, -w); ctx.lineTo(u1, -w); ctx.moveTo(-0.75, w); ctx.lineTo(u1, w); ctx.stroke();
        ctx.beginPath(); for (var z = -0.62; z < -0.2; z += 0.045) { ctx.moveTo(z, -w); ctx.lineTo(z, w); } ctx.lineWidth = lwH * 1.6; ctx.stroke(); }); ocS(sd, -0.75, u1, -w, w); }
      sides.forEach(function (sd) {
        if (sd === fanS && sd.dep >= 0.4) promenade(sd, 0.12, 0.3);
        else if (sd === railS) promenade(sd, sd.dep - 0.34, 0.13);
        else if (sd === carS) { approach(sd); }
        else approach(sd);
      });
      if (sides.indexOf(carS) < 0 || true) { /* road stubs already placed per side */ }

      /* ---- trees (grid-jittered scatter avoiding every zone) and kerbside cars ---- */
      var step = 0.2, dens = view === 'close' ? 0.62 : 0.34;
      for (var gx = -VX; gx < VX; gx += step) for (var gy = -VY; gy < VY; gy += step) {
        var x = gx + rng() * step, y = gy + rng() * step, r = 0.04 + rng() * 0.04, pk = rng(), onL = false;
        for (k = 0; k < lawns.length; k++) { var lq = lawns[k]; if (x > lq[0] && x < lq[2] && y > lq[1] && y < lq[3]) onL = true; }
        var hitO = hit(x, y, r), inP = inFP(x, y, 0.62 + r);
        if (pk < (onL ? 0.8 : dens) && !inP && (onL ? !lawnBlocked(x, y, r) : !hitO)) tree(x, y, r, onL);
      }
      function lawnBlocked(x, y, r) { return inFP(x, y, 0.62 + r); }
      var kerb = perim(off(0.53), Math.round(4 * (ex + ey) / 0.1));
      kerb.forEach(function (g) { var rv = rng(), cc = col(); if (rv < 0.3 || hit(g.x, g.y, 0.02) || Math.abs(g.x) > VX || Math.abs(g.y) > VY) return; if (cc === R.G) cc = R.K; ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(Math.atan2(g.nx, -g.ny)); ctx.fillStyle = R.shadow; ctx.fillRect(-0.045 + so * 0.6, -0.022 + so * 0.6, 0.09, 0.044); ctx.fillStyle = cc; ctx.fillRect(-0.045, -0.022, 0.09, 0.044); ctx.fillStyle = R.K; ctx.fillRect(-0.012, -0.018, 0.024, 0.036); ctx.restore(); });
      ENV = { fp: fp, off: off, zones: zones, EXr: EXr, EYr: EYr };
    }

    /* ---- masterplan overlay: structural grid, dimension chains, security perimeter, zone outlines, spot levels ---- */
    function drawMasterOverlay(VX, VY, ex, ey, L) {
      var i, e = ENV; ctx.save();
      ctx.strokeStyle = R.K; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
      ctx.setLineDash([L(0.02), L(0.006), L(0.002), L(0.006)]); ctx.lineWidth = L(0.0013); ctx.beginPath();
      [-ex, 0, ex].forEach(function (x) { ctx.moveTo(x, -VY + 0.1); ctx.lineTo(x, VY - 0.1); }); [-ey, 0, ey].forEach(function (y) { ctx.moveTo(-VX + 0.1, y); ctx.lineTo(VX - 0.1, y); }); ctx.stroke();
      ctx.setLineDash([L(0.012), L(0.007)]); ctx.lineWidth = L(0.0018); ctx.beginPath(); ctx.rect(-VX + 0.07, -VY + 0.07, 2 * VX - 0.14, 2 * VY - 0.14); shapePath(ctx, e.fp, 0.78); ctx.stroke();
      ctx.setLineDash([L(0.004), L(0.005)]); ctx.lineWidth = L(0.0013); ctx.beginPath(); shapePath(ctx, e.fp, 1.12); shapePath(ctx, e.fp, 1.46); ctx.stroke();
      ctx.setLineDash([L(0.016), L(0.006)]); ctx.lineWidth = L(0.0024); ctx.beginPath(); e.zones.forEach(function (z) { ctx.rect(z[0], z[1], z[2] - z[0], z[3] - z[1]); }); ctx.stroke(); ctx.setLineDash([]);
      // axis bubbles on the structural lines
      function bubble(x, y) { ctx.beginPath(); ctx.arc(x, y, L(0.012), 0, TAU); ctx.fillStyle = R.G; ctx.fill(); ctx.lineWidth = L(0.002); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, L(0.0042), 0, TAU); ctx.fillStyle = R.K; ctx.fill(); }
      [-ex, 0, ex].forEach(function (x) { bubble(x, -VY + 0.1); bubble(x, VY - 0.1); }); [-ey, 0, ey].forEach(function (y) { bubble(-VX + 0.1, y); bubble(VX - 0.1, y); });
      // dimension chains + extension lines
      ctx.setLineDash([L(0.004), L(0.004)]); ctx.lineWidth = L(0.0011); ctx.beginPath(); [-ex, ex].forEach(function (x) { ctx.moveTo(x, -VY + 0.1); ctx.lineTo(x, -ey - 0.65); }); [-ey, ey].forEach(function (y) { ctx.moveTo(VX - 0.1, y); ctx.lineTo(ex + 0.65, y); }); ctx.stroke(); ctx.setLineDash([]);
      dim(-ex, -VY + 0.34, ex, -VY + 0.34, L); dim(VX - 0.34, -ey, VX - 0.34, ey, L); dim(-ex, -VY + 0.5, 0, -VY + 0.5, L);
      // spot levels
      for (i = 0; i < 12; i++) { var x = (rng() * 2 - 1) * (VX - 0.3), y = (rng() * 2 - 1) * (VY - 0.3); if (!(Math.abs(x) < ex + 0.7 && Math.abs(y) < ey + 0.7) && !(function () { for (var q = 0; q < e.zones.length; q++) { var z = e.zones[q]; if (x > z[0] && x < z[2] && y > z[1] && y < z[3]) return true; } return false; })()) { ctx.beginPath(); ctx.arc(x, y, L(0.006), 0, TAU); ctx.moveTo(x - L(0.011), y); ctx.lineTo(x + L(0.011), y); ctx.moveTo(x, y - L(0.011)); ctx.lineTo(x, y + L(0.011)); ctx.lineWidth = L(0.0014); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, L(0.006), 0, PI / 2); ctx.lineTo(x, y); ctx.fillStyle = R.K; ctx.fill(); } }
      ctx.restore();
    }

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
    var capS = fmtInt(cap) + ' Seats · ' + geo.tiersN + ' Tier' + (geo.tiersN > 1 ? 's' : '') + ' · ' + scl;
    var drName = { close: 'Aerial Close', park: 'Aerial with Fan Park', master: 'Aerial Masterplan' }[view];
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: drName + ' · ' + capS,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName }, { name: 'View', value: drName }, { name: 'Capacity', value: capS }] };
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
