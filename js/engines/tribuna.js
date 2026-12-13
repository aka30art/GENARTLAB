// TRIBUNA — Bauhaus x Brutalist x architect-blueprint stadium engine for GENARTLAB (13 Dec 2026), engine #42.
//
// Twelve stadium families distilled from real sports-architecture archetypes (English terrace grounds, cantilever
// bowls, arch-crowned bowls, cricket ovals, ballparks, tennis centre courts, velodromes, Olympic track stadia,
// retractable roofs, the Roman amphitheatre ring, ice arenas and horseshoe stands). Each stadium is built once as
// geometry (field shape, tier offsets with heights, core, roof type) and drawn as an architect's plate:
// PLAN (concrete tier rings with seat rows, vomitories, radial ribs, dashed roof edge, pitch markings),
// SECTION (stepped raked tiers with 45-degree cut hatching, cores, cantilever / gable / spanning roofs),
// ELEVATION (board-marked concrete facade, piers, slab bands, family features) or a COMPOSITE SHEET of all three.
// Bauhaus layer behind: asymmetric grid, flat colour field, disc and bars; blueprint layer: module grid, centre
// lines with axis bubbles, dimension lines, scale bar, north point; brutalist flat offset shadows; print grain.
// Traits (exactly 4): Family, Palette, Drawing (Plan / Section / Elevation / Composite Sheet), Capacity.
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
    var du = rng(), drawing = du < 0.36 ? 'plan' : du < 0.58 ? 'section' : du < 0.76 ? 'elevation' : 'sheet';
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

    /* ---- drawing boxes ---- */
    var inset = S * 0.035, D = { x: area.x + inset, y: area.y + inset, w: area.w - 2 * inset, h: area.h - 2 * inset };
    var boxes = [];
    if (drawing === 'plan') boxes.push(['plan', D]);
    else if (D.h > D.w * 1.15 && drawing !== 'sheet') { var hh1 = D.h * 0.5, g3 = S * 0.03; if (drawing === 'section') boxes.push(['half', { x: D.x, y: D.y, w: D.w, h: hh1 - g3 / 2 }], ['elevation', { x: D.x, y: D.y + hh1 + g3 / 2, w: D.w, h: hh1 - g3 / 2 }]); else boxes.push(['plan', { x: D.x, y: D.y, w: D.w, h: D.h * 0.58 }], ['elevation', { x: D.x, y: D.y + D.h * 0.58 + g3, w: D.w, h: D.h * 0.42 - g3 }]); }
    else if (drawing === 'section') boxes.push(['half', D]);
    else if (drawing === 'elevation') boxes.push(['elevation', D]);
    else if (D.w >= D.h * 1.15) { var pwid = D.w * 0.56, gap = S * 0.03; boxes.push(['plan', { x: D.x, y: D.y, w: pwid, h: D.h }], ['section', { x: D.x + pwid + gap, y: D.y, w: D.w - pwid - gap, h: D.h * 0.48 }], ['elevation', { x: D.x + pwid + gap, y: D.y + D.h * 0.54, w: D.w - pwid - gap, h: D.h * 0.46 }]); }
    else { var phh = D.h * 0.54, gap2 = S * 0.03; boxes.push(['plan', { x: D.x, y: D.y, w: D.w, h: phh }], ['section', { x: D.x, y: D.y + phh + gap2, w: D.w, h: (D.h - phh - gap2) * 0.5 }], ['elevation', { x: D.x, y: D.y + phh + gap2 + (D.h - phh - gap2) * 0.52, w: D.w, h: (D.h - phh - gap2) * 0.48 }]); }
    var shOff = S * 0.012, single = boxes.length === 1;
    boxes.forEach(function (b) { if (b[0] === 'plan') drawPlan(b[1]); else if (b[0] === 'section') drawSection(b[1], false); else if (b[0] === 'half') drawSection(b[1], false, true); else drawSection(b[1], true); });

    /* ================= PLAN ================= */
    function drawPlan(box) {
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
      var sc = Math.min(bw / (2 * ex), bh / (2 * ey)), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      var L = function (fpx) { return S * fpx / sc; };
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
      var so = shOff / sc, sox = rot ? so : so, soy = rot ? -so : so; // shadow to screen lower-right
      function fillPath(fn, col, ox, oy) { ctx.save(); if (ox) ctx.translate(ox, oy); ctx.beginPath(); fn(); ctx.fillStyle = col; ctx.fill('evenodd'); ctx.restore(); }
      function ring(d0, d1) { return function () { shapePath(ctx, f, d1); shapePath(ctx, f, d0); }; }
      // dash-dot centre lines with axis bubbles
      ctx.save(); ctx.setLineDash([L(0.02), L(0.006), L(0.002), L(0.006)]); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0013);
      ctx.beginPath(); ctx.moveTo(-ex * 1.02, 0); ctx.lineTo(ex * 1.02, 0); ctx.moveTo(0, -ey * 1.02); ctx.lineTo(0, ey * 1.02); ctx.stroke(); ctx.restore();
      [[ex * 1.02 + L(0.012), 0], [-ex * 1.02 - L(0.012), 0], [0, -ey * 1.02 - L(0.012)], [0, ey * 1.02 + L(0.012)]].forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], L(0.011), 0, TAU); ctx.fillStyle = R.G; ctx.fill(); ctx.lineWidth = L(0.002); ctx.strokeStyle = R.K; ctx.stroke(); ctx.beginPath(); ctx.arc(p[0], p[1], L(0.0035), 0, TAU); ctx.fillStyle = R.K; ctx.fill(); });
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
      // dimension lines (overall length / width)
      var dl = (geo.kind === 'fan') ? [1.45, 1.35] : [ex - 0.08, ey - 0.08];
      dim(-dl[0] + 0.02, -ey + 0.03, dl[0] - 0.02, -ey + 0.03, L); dim(ex - 0.03, -dl[1] + 0.02, ex - 0.03, dl[1] - 0.02, L);
      ctx.restore();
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

    /* ================= SECTION / ELEVATION ================= */
    function drawSection(box, elev, half) {
      var sides = geo.sec, e = geo.e, X = 0, Z = 0;
      sides.forEach(function (s) { X = Math.max(X, e + s.core.d + s.core.w + 0.14); Z = Math.max(Z, s.rz + 0.06); });
      if (geo.span === 'arch') Z = Math.max(Z, 1.15); if (geo.span === 'masts') Z = Math.max(Z, Z + 0.3); if (geo.span === 'saddle' || geo.span === 'dome') Z += 0.14; if (geo.span === 'velarium') Z += 0.1; if (geo.span === 'truss') Z += 0.12;
      if (geo.elev === 'terrace' || geo.elev === 'brick') Z = Math.max(Z, 0.75);
      if (elev) X = X + (!geo.field ? 0.4 : geo.field.k === 'ell' ? geo.field.a - geo.field.b : (geo.field.hw || 1) - e) * 0.6;
      var xl0 = half ? e * 0.45 : X, sc = Math.min(box.w / (X + xl0), box.h / (Z + 0.14)), cx = box.x + box.w / 2 + (half ? (xl0 - X) * sc / 2 : 0), gy = box.y + box.h / 2 + (Z * sc) / 2 - 0.04 * sc;
      var L = function (q) { return S * q / sc; };
      ctx.save(); if (half) { ctx.beginPath(); ctx.rect(box.x - S * 0.02, box.y - S * 0.02, box.w + S * 0.04, box.h + S * 0.04); ctx.clip(); } ctx.translate(cx, gy); ctx.scale(sc, -sc);
      var so = shOff / sc;
      function polyFill(pts, col, hatch, sh) {
        if (sh) { ctx.beginPath(); pts.forEach(function (p, k) { ctx[k ? 'lineTo' : 'moveTo'](p[0] + so, p[1] - so); }); ctx.closePath(); ctx.fillStyle = R.shadow; ctx.fill(); }
        ctx.beginPath(); pts.forEach(function (p, k) { ctx[k ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
        if (hatch) { ctx.save(); ctx.clip(); var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }); ctx.globalAlpha = 0.45; hatchClip(x0, y0, x1, y1, L(0.007), R.onC, L(0.0011), 0); ctx.globalAlpha = 1; ctx.restore(); }
        ctx.beginPath(); pts.forEach(function (p, k) { ctx[k ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.closePath(); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0026); ctx.stroke();
      }
      // earth band + ground
      ctx.save(); ctx.beginPath(); ctx.rect(-X, -0.05, 2 * X, 0.05); ctx.clip(); ctx.globalAlpha = 0.6; hatchClip(-X, -0.05, X, 0, L(0.009), R.K, L(0.0012), 1); ctx.globalAlpha = 1; ctx.restore();
      if (!elev) {
        ctx.fillStyle = R.A1; ctx.fillRect(-e, -0.018, 2 * e, 0.018);
        sides.forEach(function (sd, si) {
          ctx.save(); ctx.scale(si ? 1 : -1, 1); ctx.translate(e, 0);
          var c = sd.core;
          // columns under raked tiers
          sd.t.forEach(function (t, ix) { if (!ix) return; ctx.beginPath(); for (var q = 0.25; q < 1; q += 0.37) { var x = t[0] + (t[1] - t[0]) * q; ctx.moveTo(x, 0); ctx.lineTo(x, t[2] + (t[3] - t[2]) * q - 0.03); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.004); ctx.stroke(); });
          polyFill([[c.d, 0], [c.d, c.z], [c.d + c.w, c.z], [c.d + c.w, 0]], R.C, true, true);
          sd.t.forEach(function (t, ix) {
            var n = Math.max(4, Math.round((t[1] - t[0]) / 0.028)), pts = [], th = 0.028;
            pts.push(ix || t[2] > 0.05 ? [t[0], t[2] - th] : [t[0], 0]); pts.push([t[0], t[2]]);
            for (var q = 1; q <= n; q++) { var x = t[0] + (t[1] - t[0]) * q / n, z = t[2] + (t[3] - t[2]) * q / n; pts.push([x - (t[1] - t[0]) / n, z]); pts.push([x, z]); }
            if (ix || t[2] > 0.05) pts.push([t[1], t[3] - th * 2.2]); else pts.push([t[1], 0]);
            polyFill(pts, ix === sd.t.length - 1 && ix ? R.A2 : R.C, true, true);
            ctx.fillStyle = R.K; ctx.fillRect(t[1], t[3] - th * 1.2, c.d - t[1] + 0.001, th * 0.9);
          });
          // roofs
          if (sd.roof === 'cantilever') { var rb = c.d + c.w, rt = sd.tip; polyFill([[rb + 0.02, sd.rz], [rb + 0.02, sd.rz + 0.06], [rt, sd.rz + 0.012], [rt, sd.rz - 0.004]], R.K, false, true);
            ctx.beginPath(); ctx.moveTo(rb + 0.02, sd.rz + 0.06); ctx.lineTo(rb + 0.13, 0); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.002); ctx.stroke(); ctx.fillStyle = R.K; ctx.fillRect(rb + 0.11, 0, 0.04, 0.02); }
          else if (sd.roof === 'gable') { var r0 = sd.tip, r1 = c.d + c.w, rz = sd.rz, mid = (r0 + r1) / 2; ctx.beginPath(); ctx.moveTo(r0, 0); ctx.lineTo(r0, rz); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.004); ctx.stroke();
            polyFill([[r0 - 0.02, rz], [mid, rz + 0.07], [r1 + 0.02, rz]], R.A1, false, true); ctx.beginPath(); for (var q2 = 0; q2 <= 8; q2++) { var x2 = r0 + (r1 - r0) * q2 / 8; ctx.moveTo(x2, rz); ctx.lineTo(x2, rz + 0.07 * (1 - Math.abs(x2 - mid) / ((r1 - r0) / 2))); } ctx.strokeStyle = R.onA1; ctx.lineWidth = L(0.0014); ctx.stroke(); }
          ctx.restore();
        });
        var top = Math.max(sides[0].core.z, sides[1].core.z), xl = -(e + sides[0].core.d + sides[0].core.w), xr = e + sides[1].core.d + sides[1].core.w;
        if (geo.span === 'arch') { ctx.beginPath(); ctx.arc(0, 1.08, 0.04, 0, TAU); ctx.fillStyle = R.A1; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.003); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 1.04); ctx.lineTo(-e - sides[0].tip, sides[0].rz); ctx.moveTo(0, 1.04); ctx.lineTo(e + sides[1].tip, sides[1].rz); ctx.lineWidth = L(0.0016); ctx.stroke(); }
        if (geo.span === 'dome' || geo.span === 'saddle' || geo.span === 'shell') { var hgt = geo.span === 'shell' ? 0.06 : 0.14; ctx.beginPath(); ctx.moveTo(xl, top); ctx.quadraticCurveTo(0, top + hgt * 2, xr, top); ctx.lineTo(xr, top + 0.04); ctx.quadraticCurveTo(0, top + hgt * 2 + 0.06, xl, top + 0.04); ctx.closePath(); ctx.fillStyle = R.K; ctx.fill();
          ctx.beginPath(); for (var q3 = 1; q3 < 24; q3++) { var u = q3 / 24, x3 = xl + (xr - xl) * u, zb = top + hgt * 2 * 2 * u * (1 - u) * 1; ctx.moveTo(x3, zb); ctx.lineTo(x3, zb - 0.045); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0014); ctx.stroke(); }
        if (geo.span === 'truss') { var tz = top + 0.02; ctx.fillStyle = R.K; ctx.fillRect(xl - 0.03, tz, xr - xl + 0.06, 0.012); ctx.fillRect(xl - 0.03, tz + 0.09, xr - xl + 0.06, 0.012); ctx.beginPath(); for (var q4 = 0; q4 < 30; q4++) { var xa = xl + (xr - xl) * q4 / 30, xb = xl + (xr - xl) * (q4 + 1) / 30; ctx.moveTo(xa, tz); ctx.lineTo(xb, tz + 0.1); ctx.lineTo(xb, tz); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke(); }
        if (geo.span === 'masts') [-1, 1].forEach(function (s) { var sd = sides[s < 0 ? 0 : 1], xm = s * (e + sd.core.d + sd.core.w + 0.05); ctx.fillStyle = R.K; ctx.fillRect(xm - 0.012, 0, 0.024, sd.rz + 0.32); ctx.beginPath(); ctx.moveTo(xm, sd.rz + 0.32); ctx.lineTo(s * (e + sd.tip), sd.rz); ctx.moveTo(xm, sd.rz + 0.32); ctx.lineTo(xm + s * 0.12, 0); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke(); ctx.beginPath(); ctx.arc(xm, sd.rz + 0.32, 0.025, 0, TAU); ctx.fillStyle = R.A1; ctx.fill(); });
        if (geo.span === 'velarium') { ctx.save(); ctx.setLineDash([L(0.008), L(0.005)]); ctx.beginPath(); [-1, 1].forEach(function (s) { var sd = sides[s < 0 ? 0 : 1], xm = s * (e + sd.core.d + sd.core.w * 0.5); ctx.moveTo(xm, sd.core.z + 0.1); ctx.lineTo(s * e * 0.4, sd.core.z - 0.12); }); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke(); ctx.restore(); [-1, 1].forEach(function (s) { var sd = sides[s < 0 ? 0 : 1]; ctx.fillStyle = R.K; ctx.fillRect(s * (e + sd.core.d + sd.core.w * 0.5) - 0.006, sd.core.z, 0.012, 0.1); }); }
        // level datums
        sides[1].t.forEach(function (t) { var z = t[3]; ctx.beginPath(); ctx.moveTo(X - 0.02, z); ctx.lineTo(X - 0.06, z + 0.025); ctx.lineTo(X - 0.10, z); ctx.closePath(); ctx.fillStyle = R.K; ctx.fill(); });
      } else drawFacade(X, Z, L, polyFill);
      if (half) { ctx.save(); ctx.setLineDash([L(0.02), L(0.006), L(0.002), L(0.006)]); ctx.beginPath(); ctx.moveTo(0, -0.05); ctx.lineTo(0, Z); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0016); ctx.stroke(); ctx.restore(); }
      // ground line + dimension
      ctx.fillStyle = R.K; ctx.fillRect(-X, -0.006, 2 * X, 0.012);
      ctx.save(); ctx.scale(1, -1); dim(half ? 0 : -X + 0.04, 0.09, X - 0.04, 0.09, L); ctx.restore();
      ctx.restore();
    }
    function drawFacade(X, Z, L, polyFill) {
      var sides = geo.sec, kind = geo.elev, Xo = X - 0.16, top = Math.max(sides[0].core.z, sides[1].core.z), levels = [];
      sides[1].t.forEach(function (t) { levels.push(t[3]); });
      function board(x0, y0, x1, y1) { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip(); ctx.beginPath(); for (var z = y0; z < y1; z += 0.012) { ctx.moveTo(x0, z); ctx.lineTo(x1, z); } ctx.globalAlpha = 0.22; ctx.strokeStyle = R.onC; ctx.lineWidth = L(0.0009); ctx.stroke(); ctx.globalAlpha = 1; ctx.restore(); }
      function mass(x0, x1, z1, col) { polyFill([[x0, 0], [x0, z1], [x1, z1], [x1, 0]], col || R.C, false, true); board(x0, 0, x1, z1); }
      function bays(x0, x1, z0, z1, n, arch) { var w = (x1 - x0) / n; for (var b = 0; b < n; b++) { var bx = x0 + b * w + w * 0.18, bw = w * 0.64, h = z1 - z0; ctx.beginPath(); if (arch) { ctx.moveTo(bx, z0 + h * 0.12); ctx.lineTo(bx, z0 + h * 0.62); ctx.arc(bx + bw / 2, z0 + h * 0.62, bw / 2, PI, 0, true); ctx.lineTo(bx + bw, z0 + h * 0.12); ctx.closePath(); } else ctx.rect(bx, z0 + h * 0.15, bw, h * 0.7); ctx.fillStyle = R.K; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = R.shadow; ctx.fillRect(bx, z0, bw * 0.4, h); ctx.restore(); } }
      if (kind === 'pavilions') {
        var xs = -Xo, n = 5, hs = [0.18, 0.3, 0.42, 0.26, 0.34]; for (var p = 0; p < n; p++) { var w = (2 * Xo) / n * 0.88, x0 = -Xo + p * (2 * Xo) / n; mass(x0, x0 + w, hs[p], p === 2 ? R.A2 : R.C); bays(x0, x0 + w, 0.02, hs[p] - 0.04, 4, false); polyFill([[x0 - 0.03, hs[p]], [x0 + w / 2, hs[p] + 0.08], [x0 + w + 0.03, hs[p]]], R.K, false, false); }
        return;
      }
      if (kind === 'terrace') { mass(-Xo, -Xo * 0.1, 0.24); mass(Xo * 0.05, Xo, 0.36, R.C); bays(-Xo, -Xo * 0.1, 0.02, 0.22, 7, false); bays(Xo * 0.05, Xo, 0.02, 0.34, 8, false);
        polyFill([[-Xo - 0.03, 0.24], [-Xo * 0.55, 0.32], [-Xo * 0.1 + 0.03, 0.24]], R.A1, false, false); polyFill([[Xo * 0.05 - 0.03, 0.36], [Xo * 0.52, 0.44], [Xo + 0.03, 0.36]], R.A1, false, false);
        [-Xo - 0.08, Xo + 0.08].forEach(function (x) { ctx.beginPath(); ctx.moveTo(x - 0.03, 0); ctx.lineTo(x, 0.68); ctx.lineTo(x + 0.03, 0); for (var z = 0; z < 0.66; z += 0.05) { ctx.moveTo(x - 0.03 * (1 - z / 0.68), z); ctx.lineTo(x + 0.03 * (1 - (z + 0.05) / 0.68), z + 0.05); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0018); ctx.stroke(); ctx.fillStyle = R.K; ctx.fillRect(x - 0.06, 0.66, 0.12, 0.06); ctx.fillStyle = R.A2; ctx.fillRect(x - 0.05, 0.67, 0.1, 0.025); });
        return; }
      if (kind === 'brick') { mass(-Xo, Xo * 0.35, top); mass(Xo * 0.35, Xo, 0.16, R.A2); bays(-Xo, Xo * 0.35, 0.02, top * 0.45, 9, true); bays(-Xo, Xo * 0.35, top * 0.5, top - 0.03, 12, false);
        [-Xo * 0.8, Xo * 0.1, Xo * 0.75].forEach(function (x) { ctx.fillStyle = R.K; ctx.fillRect(x - 0.008, 0, 0.016, 0.72); ctx.fillRect(x - 0.06, 0.68, 0.12, 0.06); ctx.fillStyle = R.A1; ctx.fillRect(x - 0.05, 0.69, 0.1, 0.03); }); return; }
      if (kind === 'horseshoe') { var steps = 6; for (var s2 = 0; s2 < steps; s2++) { var xx = Xo * (1 - s2 / steps), zz = top * (0.35 + 0.65 * (1 - s2 / steps)); } mass(-Xo, Xo * 0.55, top); bays(-Xo, Xo * 0.55, 0.02, top - 0.03, 10, true); mass(Xo * 0.68, Xo * 0.86, top * 1.5, R.K); ctx.fillStyle = R.A1; ctx.fillRect(Xo * 0.7, top * 0.9, Xo * 0.14, top * 0.5); return; }
      if (kind === 'saddle') { ctx.beginPath(); ctx.moveTo(-Xo, 0); ctx.lineTo(-Xo, top + 0.16); ctx.quadraticCurveTo(0, top - 0.12, Xo, top + 0.16); ctx.lineTo(Xo, 0); ctx.closePath(); ctx.fillStyle = R.C; ctx.fill(); ctx.save(); ctx.clip(); ctx.beginPath(); for (var x4 = -Xo; x4 < Xo; x4 += 0.03) { ctx.moveTo(x4, 0); ctx.lineTo(x4, 1); } ctx.strokeStyle = R.onC; ctx.globalAlpha = 0.35; ctx.lineWidth = L(0.0012); ctx.stroke(); ctx.globalAlpha = 1; ctx.restore(); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.003); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-Xo - 0.03, top + 0.18); ctx.quadraticCurveTo(0, top - 0.1, Xo + 0.03, top + 0.18); ctx.lineWidth = L(0.012); ctx.strokeStyle = R.K; ctx.stroke(); ctx.fillStyle = R.A2; ctx.fillRect(-Xo * 0.6, 0.02, Xo * 1.2, 0.05); return; }
      mass(-Xo, Xo, top);
      if (kind === 'arcade') { var nl = 3, hl = top * 0.8 / nl; for (var l = 0; l < nl; l++) bays(-Xo, Xo, l * hl, (l + 1) * hl, 16, true); ctx.fillStyle = R.K; for (l = 1; l <= nl; l++) ctx.fillRect(-Xo, l * hl - 0.006, 2 * Xo, 0.012); ctx.fillStyle = R.A2; ctx.fillRect(-Xo, top * 0.84, 2 * Xo, top * 0.1); bays(-Xo, Xo, top * 0.84, top * 0.94, 24, false); }
      else {
        var lv = levels.slice(0, 3); lv.forEach(function (z) { ctx.fillStyle = R.K; ctx.fillRect(-Xo - 0.02, z, 2 * Xo + 0.04, 0.016); });
        bays(-Xo, Xo, 0.02, (lv[0] || top) - 0.01, 14, false); if (lv.length > 1) bays(-Xo, Xo, lv[0] + 0.02, lv[1] - 0.01, 18, kind === 'fins');
        if (kind === 'fins') { ctx.beginPath(); for (var f2 = -Xo; f2 <= Xo; f2 += 0.035) { ctx.moveTo(f2, top * 0.55); ctx.lineTo(f2, top); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.004); ctx.stroke(); }
        if (kind === 'frame') { ctx.save(); ctx.beginPath(); ctx.rect(-Xo, top * 0.6, 2 * Xo, top * 0.4); ctx.clip(); ctx.beginPath(); for (var q = -2; q < 2; q += 0.07) { ctx.moveTo(q, top * 0.6); ctx.lineTo(q + 0.2, top); ctx.moveTo(q + 0.2, top * 0.6); ctx.lineTo(q, top); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0018); ctx.stroke(); ctx.restore(); }
        if (kind === 'helix') [-Xo - 0.06, -Xo * 0.45, Xo * 0.45, Xo + 0.06].forEach(function (x, ix) { var w = 0.1; polyFill([[x - w, 0], [x - w, top + 0.08], [x + w, top + 0.08], [x + w, 0]], ix % 2 ? R.A2 : R.C, false, true); ctx.save(); ctx.beginPath(); ctx.rect(x - w, 0, 2 * w, top + 0.08); ctx.clip(); ctx.beginPath(); for (var z = -0.2; z < top + 0.2; z += 0.06) { ctx.moveTo(x - w, z); ctx.lineTo(x + w, z + 0.05); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.004); ctx.stroke(); ctx.restore(); });
        if (kind === 'helix' || kind === 'arch' || kind === 'masts') { polyFill([[-Xo - 0.05, top], [-Xo - 0.05, top + 0.05], [Xo + 0.05, top + 0.05], [Xo + 0.05, top]], R.K, false, false); }
        if (kind === 'helix') { ctx.beginPath(); for (var q5 = -Xo; q5 < Xo; q5 += 0.08) { ctx.moveTo(q5, top); ctx.lineTo(q5 + 0.04, top + 0.05); ctx.lineTo(q5 + 0.08, top); } ctx.strokeStyle = R.G; ctx.lineWidth = L(0.0014); ctx.stroke(); }
        if (kind === 'arch') { var ah = Z - 0.1; ctx.beginPath(); for (var q6 = 0; q6 <= 40; q6++) { var u = q6 / 20 - 1; ctx.lineTo(u * Xo * 0.85, ah * (1 - u * u)); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.016); ctx.stroke(); ctx.strokeStyle = R.A1; ctx.lineWidth = L(0.008); ctx.stroke(); ctx.beginPath(); for (var q7 = 1; q7 < 14; q7++) { var u2 = q7 / 7 - 1; ctx.moveTo(u2 * Xo * 0.85, ah * (1 - u2 * u2)); ctx.lineTo(u2 * Xo * 0.95, top + 0.05); } ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0012); ctx.stroke(); }
        if (kind === 'masts') { [-1, -0.5, 0, 0.5, 1].forEach(function (u) { var x = u * Xo * 0.92; ctx.fillStyle = R.K; ctx.fillRect(x - 0.01, top, 0.02, 0.34); ctx.beginPath(); ctx.moveTo(x, top + 0.34); ctx.lineTo(x - 0.16, top + 0.05); ctx.moveTo(x, top + 0.34); ctx.lineTo(x + 0.16, top + 0.05); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.0014); ctx.stroke(); ctx.beginPath(); ctx.arc(x, top + 0.34, 0.022, 0, TAU); ctx.fillStyle = R.A1; ctx.fill(); }); }
        if (kind === 'rails') { ctx.beginPath(); ctx.moveTo(-Xo, top); ctx.quadraticCurveTo(0, top + 0.2, Xo, top); ctx.lineTo(Xo, top + 0.03); ctx.quadraticCurveTo(0, top + 0.24, -Xo, top + 0.03); ctx.closePath(); ctx.fillStyle = R.A1; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = L(0.003); ctx.stroke(); ctx.fillStyle = R.K; ctx.fillRect(-Xo - 0.12, top + 0.02, 2 * Xo + 0.24, 0.016); }
      }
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
    var drName = { plan: 'Plan', section: 'Section', elevation: 'Elevation', sheet: 'Composite Sheet' }[drawing];
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: drName + ' · ' + capS,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName }, { name: 'Drawing', value: drName }, { name: 'Capacity', value: capS }] };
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
