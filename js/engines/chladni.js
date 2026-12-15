// CHLADNI — cymatic nodal sand patterns on a vibrating plate, GENARTLAB engine (15 Dec 2026).
//
// Acoustic nodal geometry: the plate IS the full frame — artwork bleeds to all four edges at every aspect
// ratio, no margin, no letterbox. Square/rectangular families map the mode field over the whole W×H frame
// with the mode numbers rescaled per aspect (n × √aspect, m ÷ √aspect, parity preserved where the family
// needs it) so nodal cells keep their proportions instead of stretching. The circular plate is a true disc
// in physical coordinates whose diameter exceeds the frame diagonal, so the disc is cropped by the frame on
// every side and rings/sectors, phase tints and sand reach every edge and corner. The plate is driven at a
// bow / centre post / corner clamp sitting on the plate at an edge or corner, cropped naturally by the frame.
// It vibrates in a real standing-wave mode and thousands of sand grains collect on the nodal lines where the
// plate is still, exactly as in Ernst Chladni's 1787 experiments. Square/rectangular modes use the classic
// plate formula
//   f(x,y) = cos(nπx)·cos(mπy) − c·cos(mπx)·cos(nπy)   (integer modes n≠m, c = ±1 for a pure mode)
// Circular modes use a Bessel-like field f(r,θ) ≈ cos(k·r − φ)·cos(mθ) with amplitude vanishing at the centre
// for sector modes, giving nodal rings crossed by nodal diameters. Degenerate Pair superposes both signs of c
// (sand settles on the union of the two nodal figures); Twin Modes sums two different modes.
// Sand is rejection-sampled with density ∝ exp(−(f/σ)²) plus a sparse drift floor, so grains visibly pile on
// the nodal lines and thin out across the antinodes, right out to the frame edges. Beneath the grains a smooth
// sampled field tints the two antinode phases in opposite palette colours (sign of f, strength boosted when a
// tint sits close to the plate colour) and lays a dust film along the nodes, so the plate is never flat
// between the lines. Presentation is engraved ON the plate: inset pinstripe frame, mode-division ticks along
// the edges, corner screws, riveted label chips (CHLADNI / mode / family) in the ground colour, and the
// printer's colour key as a thin full-width strip overlaid on the very bottom edge, artwork underneath.
// Grounds seeded: Paper (lightest), Obsidian (darkest) or Vivid chroma when contrast allows — the ground
// colour lives in the label chips, pinstripe, screw rings and minority grains. ±2-level mono print grain in
// bounded strips. Traits (exactly 4): Family, Palette, Ground, Mode.
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'square-plate', name: 'Square Plate' },
    { id: 'circular-plate', name: 'Circular Plate' },
    { id: 'twin-modes', name: 'Twin Modes' },
    { id: 'bowed-edge', name: 'Bowed Edge' },
    { id: 'centre-drive', name: 'Centre Drive' },
    { id: 'corner-drive', name: 'Corner Drive' },
    { id: 'rectangular-plate', name: 'Rectangular Plate' },
    { id: 'degenerate-pair', name: 'Degenerate Pair' },
    { id: 'high-mode', name: 'High Mode' },
    { id: 'low-mode', name: 'Low Mode' },
    { id: 'sand-drift', name: 'Sand Drift' },
    { id: 'silent-node', name: 'Silent Node' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function rgbHex(c) { return '#' + c.map(function (v) { return ('0' + clamp(Math.round(v), 0, 255).toString(16)).slice(-2); }).join(''); }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

  /* ---------- colour roles: G ground, P plate, S sand, T1/T2 antinode phase tints (a permutation of the 5) ---------- */
  function roles(palette, rng) {
    var seen = {}, cols = [];
    palette.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; cols.push({ hex: rgbHex(c), rgb: c, l: lum(c), s: sat(c) }); });
    while (cols.length < 5) cols.push(cols[cols.length % Math.max(1, cols.length)] || { hex: '#000000', rgb: [0, 0, 0], l: 0, s: 0 });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var paper = byL[byL.length - 1], obsidian = byL[0];
    var vivid = cols.slice().sort(function (a, b) { return b.s - a.s; })[0];
    var vividOK = vivid.s > 0.38 && vivid !== paper && vivid !== obsidian &&
      cols.some(function (c) { return c !== vivid && cdist(c.rgb, vivid.rgb) > 95; });
    var u = rng(), ground, gName;
    if (vividOK && u > 0.8) { ground = vivid; gName = 'Vivid'; }
    else if (u > 0.42) { ground = obsidian; gName = 'Obsidian'; }
    else { ground = paper; gName = 'Paper'; }
    // choose plate + sand to maximise plate/ground and (especially) sand/plate contrast, with seeded jitter
    var best = null;
    cols.forEach(function (P) {
      if (P === ground) return;
      cols.forEach(function (S) {
        if (S === ground || S === P) return;
        var tints = cols.filter(function (c) { return c !== ground && c !== P && c !== S; });
        var score = 1.15 * cdist(P.rgb, ground.rgb) + 2.05 * cdist(S.rgb, P.rgb) +
          0.35 * cdist(tints[0].rgb, tints[1].rgb) + 0.25 * cdist(tints[0].rgb, P.rgb) + 0.25 * cdist(tints[1].rgb, P.rgb) +
          rng() * 36;
        if (!best || score > best.score) best = { score: score, P: P, S: S, T: tints };
      });
    });
    var ink = cols.slice().sort(function (a, b) { return (cdist(b.rgb, ground.rgb) + 0.9 * Math.abs(b.l - ground.l)) - (cdist(a.rgb, ground.rgb) + 0.9 * Math.abs(a.l - ground.l)); })[0];
    var plateInk = cols.slice().sort(function (a, b) { return cdist(b.rgb, best.P.rgb) - cdist(a.rgb, best.P.rgb); })[0];
    return { G: ground, P: best.P, S: best.S, T1: best.T[0], T2: best.T[1], cols: byL, gName: gName, ink: ink, plateInk: plateInk };
  }

  /* ---------- mode fields. u,v in [0,1] across the full frame. ---------- */
  var COS_T = {};
  function cosTab(k) { // cos(kπt) lookup table, t in [0,1]: rejection sampling evaluates the field ~10^5 times
    if (!COS_T[k]) {
      var t = new Float64Array(2049);
      for (var i = 0; i <= 2048; i++) t[i] = Math.cos(k * PI * i / 2048);
      COS_T[k] = t;
    }
    return COS_T[k];
  }
  function sqField(n, m, c) { // classic square-plate mode: cos(nπx)cos(mπy) − c·cos(mπx)cos(nπy)
    var tn = cosTab(n), tm = cosTab(m);
    return function (u, v) {
      var iu = clamp((u * 2048) | 0, 0, 2048), iv = clamp((v * 2048) | 0, 0, 2048);
      return tn[iu] * tm[iv] - c * tm[iu] * tn[iv];
    };
  }
  // Bessel-like circular field in physical disc coordinates: x=(u−½)·sx, y=(v−½)·sy, so circles stay true
  // at any aspect and r=1 is the disc rim, which sits beyond the frame corners (the disc overflows the frame).
  function circField(rings, sectors, rot, sx, sy) {
    var k = PI * (rings + 0.42), phi = 0.42 * PI;
    return function (u, v) {
      var x = (u - 0.5) * sx, y = (v - 0.5) * sy, r = Math.sqrt(x * x + y * y);
      var amp = sectors === 0 ? 1 - 0.18 * r : (0.22 + 0.78 * Math.pow(r, Math.min(1, sectors * 0.38))) * (1 - 0.22 * r);
      var ang = sectors === 0 ? 1 : Math.cos(sectors * Math.atan2(y, x) + rot);
      return Math.cos(k * Math.pow(r, 0.96) - phi) * ang * amp;
    };
  }
  function normalised(f) { // scale so max |f| ≈ 1 over the full frame
    var mx = 0.0001, i, j;
    for (i = 0; i <= 56; i++) for (j = 0; j <= 56; j++) {
      var a = Math.abs(f(i / 56, j / 56)); if (a > mx) mx = a;
    }
    return function (u, v) { return f(u, v) / mx; };
  }
  function pickPair(rng, lo, hi) {
    var n = rng.int(lo, hi), m = rng.int(lo, hi), guard = 0;
    while (m === n && guard++ < 20) m = rng.int(lo, hi);
    if (m === n) m = n === hi ? n - 1 : n + 1;
    return [n, m];
  }

  // Returns the mode for a family: shape, field f (tint sign), node(u,v)=distance-to-node measure,
  // mode numbers a×b (already rescaled for the frame aspect), drive marker {type,u,v,ang}, sand parameters.
  function buildMode(fid, rng, aspect) {
    aspect = clamp(aspect || 1, 0.4, 2.5);
    var M = { shape: 'square', sigmaF: 1, floor: 0.02, grainF: 1, countF: 1, tintA: 0.38, dustA: 0.42, drift: null };
    var p, n, m;
    var sqA = Math.sqrt(aspect);
    // Rescale a mode pair for the frame aspect so nodal cells keep their proportions (density preserved):
    // n along the width scales with √aspect, m along the height with 1/√aspect. parity=1 keeps each
    // number's even/odd character (Centre Drive even modes, Bowed Edge even×odd).
    function adj(n0, m0, parity) {
      function one(k, s) {
        var v = Math.round(k * s);
        if (parity && ((v - k) % 2 !== 0)) v += (v < k * s ? 1 : -1);
        if (v < 1) v = parity && k % 2 === 0 ? 2 : 1;
        return v;
      }
      var n2 = one(n0, sqA), m2 = one(m0, 1 / sqA);
      if (n2 === m2 && n0 !== m0) { if (aspect >= 1) n2 += parity ? 2 : 1; else m2 += parity ? 2 : 1; }
      return [n2, m2];
    }
    function finish(f, node) {
      M.f = normalised(f);
      M.nodeUsesF = !node;
      M.node = node ? (function (nd) { // normalise the node measure on the same scale as f
        var mx = 0.0001, i, j;
        for (i = 0; i <= 40; i++) for (j = 0; j <= 40; j++) { var a = Math.abs(f(i / 40, j / 40)); if (a > mx) mx = a; }
        return function (u, v) { return nd(u, v) / mx; };
      })(node) : function (u, v) { return Math.abs(M.f(u, v)); };
      M.sigma = 0.0115 * Math.sqrt(M.a * M.a + M.b * M.b) * M.sigmaF;
      return M;
    }
    function edgeDrive() { // seeded edge point (bow/clamp), avoiding corners
      var side = rng.int(0, 3), t = rng.range(0.3, 0.7);
      var pts = [[t, 0], [1, t], [t, 1], [0, t]], angs = [PI / 2, PI, -PI / 2, 0];
      return { type: 'bow', u: pts[side][0], v: pts[side][1], ang: angs[side] };
    }
    if (fid === 'circular-plate') {
      M.shape = 'circle';
      M.a = rng.int(1, 5); // nodal rings
      var q = rng();
      M.b = q < 0.16 ? 0 : q < 0.3 ? rng.int(2, 3) : rng.int(3, 8); // nodal diameters (sectors)
      var rot = rng() * TAU, ang = rng() * TAU;
      // frame size in short-edge units; disc radius 0.52×diagonal so the rim lies beyond every corner
      var wS = aspect >= 1 ? aspect : 1, hS = aspect >= 1 ? 1 : 1 / aspect;
      var Rd = 0.52 * Math.sqrt(wS * wS + hS * hS);
      M.discR = Rd; // in short-edge units, for the engraved guide rings
      // bow where the seeded rim direction meets the frame edge, pressing inward
      var dx = Math.cos(ang), dy = Math.sin(ang);
      var tHit = Math.min(Math.abs(dx) > 1e-6 ? (wS / 2) / Math.abs(dx) : 1e9,
                          Math.abs(dy) > 1e-6 ? (hS / 2) / Math.abs(dy) : 1e9);
      M.drive = { type: 'bow', u: 0.5 + dx * tHit / wS, v: 0.5 + dy * tHit / hS, ang: ang + PI };
      M.label = 'RINGS ' + M.a + ' · SECTORS ' + M.b;
      return finish(circField(M.a, M.b, rot, wS / Rd, hS / Rd));
    }
    if (fid === 'rectangular-plate') {
      M.shape = 'rect';
      var land = aspect >= 1, aspLong = land ? aspect : 1 / aspect;
      var base = rng.int(2, 4), along = Math.max(2, Math.round(base * aspLong) + rng.int(-1, 1));
      if (along === base) along = base + 1; // rectangular cells even in a square frame
      n = land ? along : base; m = land ? base : along;
      M.a = n; M.b = m;
      var f1 = sqField(n, m, rng() < 0.5 ? 1 : -1), f2 = sqField(Math.max(1, n - 1), m + 1, 1);
      M.drive = edgeDrive();
      return finish(function (u, v) { return f1(u, v) + 0.38 * f2(u, v); });
    }
    if (fid === 'twin-modes') {
      p = adj.apply(null, pickPair(rng, 2, 6).concat(0));
      var p2 = adj.apply(null, pickPair(rng, 2, 7).concat(0));
      if (p2[0] === p[0] && p2[1] === p[1]) p2[0] += 1;
      M.a = p[0]; M.b = p[1]; M.label = 'MODES ' + p[0] + '×' + p[1] + ' + ' + p2[0] + '×' + p2[1];
      var g1 = sqField(p[0], p[1], rng() < 0.5 ? 1 : -1), g2 = sqField(p2[0], p2[1], rng() < 0.5 ? 1 : -1);
      M.drive = edgeDrive(); M.sigmaF = 0.78;
      return finish(function (u, v) { return g1(u, v) + 0.85 * g2(u, v); });
    }
    if (fid === 'degenerate-pair') {
      p = adj.apply(null, pickPair(rng, 2, 6).concat(0)); M.a = p[0]; M.b = p[1];
      var fp = sqField(p[0], p[1], 1), fm = sqField(p[0], p[1], -1);
      M.drive = edgeDrive(); M.countF = 1.15;
      return finish(fp, function (u, v) { return Math.min(Math.abs(fp(u, v)), Math.abs(fm(u, v))); });
    }
    if (fid === 'bowed-edge') {
      // one mode even, one odd, so the bowed edge midpoint is an antinode the bow can drive
      var ev = rng.pick([2, 4, 6]), od = rng.pick([1, 3, 5, 7]);
      if (rng() < 0.5) { n = ev; m = od; } else { n = od; m = ev; }
      p = adj(n, m, 1); M.a = p[0]; M.b = p[1];
      var side = rng.int(0, 3);
      var pts = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]], angs = [PI / 2, PI, -PI / 2, 0];
      M.drive = { type: 'bow', u: pts[side][0], v: pts[side][1], ang: angs[side], big: true };
      return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
    }
    if (fid === 'centre-drive') {
      p = rng.pick([[2, 4], [4, 2], [2, 6], [6, 2], [4, 6], [6, 4], [4, 8], [8, 4]]);
      p = adj(p[0], p[1], 1); M.a = p[0]; M.b = p[1];
      M.drive = { type: 'centre', u: 0.5, v: 0.5, ang: 0 };
      return finish(sqField(p[0], p[1], -1)); // c = −1: the two terms add at the centre post
    }
    if (fid === 'corner-drive') {
      p = adj.apply(null, pickPair(rng, 2, 6).concat(0)); M.a = p[0]; M.b = p[1];
      var cx = rng() < 0.5 ? 0 : 1, cy = rng() < 0.5 ? 0 : 1;
      M.drive = { type: 'corner', u: cx, v: cy, ang: Math.atan2(0.5 - cy, 0.5 - cx) };
      return finish(sqField(p[0], p[1], (rng() < 0.5 ? 1 : -1) * rng.range(0.3, 0.65)));
    }
    if (fid === 'high-mode') {
      p = adj.apply(null, pickPair(rng, 7, 11).concat(0)); M.a = p[0]; M.b = p[1];
      M.drive = edgeDrive(); M.grainF = 0.78; M.countF = 1.35; M.tintA = 0.34; M.sigmaF = 0.88;
      return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
    }
    if (fid === 'low-mode') {
      p = rng.pick([[1, 2], [2, 1], [1, 3], [3, 1], [2, 3], [3, 2], [1, 4], [4, 1], [3, 4], [4, 3]]);
      p = adj(p[0], p[1], 0); M.a = p[0]; M.b = p[1];
      M.drive = edgeDrive(); M.grainF = 1.5; M.countF = 0.85; M.sigmaF = 1.3; M.tintA = 0.42;
      return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
    }
    if (fid === 'sand-drift') {
      p = adj.apply(null, pickPair(rng, 3, 6).concat(0)); M.a = p[0]; M.b = p[1];
      M.drive = edgeDrive(); M.sigmaF = 1.55; M.floor = 0.055; M.countF = 1.1;
      var da = rng() * TAU;
      M.drift = { dx: Math.cos(da), dy: Math.sin(da) };
      return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
    }
    if (fid === 'silent-node') {
      // rare quiet state: sparse sand and faint tints, but the field still reaches every edge
      p = rng.pick([[2, 3], [3, 2], [1, 2], [2, 1], [3, 4], [1, 3]]);
      p = adj(p[0], p[1], 0); M.a = p[0]; M.b = p[1];
      M.drive = edgeDrive(); M.sigmaF = 0.8; M.floor = 0.022; M.grainF = 1.35; M.countF = 0.36;
      M.tintA = 0.24; M.dustA = 0.34; M.quiet = true;
      return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
    }
    // square-plate (default)
    p = adj.apply(null, pickPair(rng, 2, 7).concat(0)); M.a = p[0]; M.b = p[1];
    M.drive = edgeDrive();
    return finish(sqField(p[0], p[1], rng() < 0.5 ? 1 : -1));
  }

  /* ---------- print grain (±2 mono, bounded strips) ---------- */
  var NOISE = null;
  function printGrain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var nz = NOISE[row | ((x + ox) & 255)]; if (nz) { var r = d[k] + nz, g = d[k + 1] + nz, b = d[k + 2] + nz; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } } } // alpha untouched: the plate fill made the frame opaque
      ctx.putImageData(img, 0, y0);
    }
  }

  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fmtInt(v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f4efe4', '#1b1b1b', '#f2c230', '#d6432f', '#8c9aa6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;
    var R = roles(palette, rng);

    /* ---- plate geometry: the plate is the full frame, edge to edge ---- */
    var M = buildMode(fam.id, rng, W / H);
    var keyH = Math.max(5, S * 0.015); // printer's colour key strip overlaid on the bottom edge
    var plateBot = H - keyH;           // plate area above the key strip (hardware/labels sit above it)
    var cxp = W / 2, cyp = H / 2;
    var ink = R.ink.hex, plateInk = R.plateInk.hex;

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ---- plate body, full bleed ---- */
    ctx.fillStyle = R.P.hex; ctx.fillRect(0, 0, W, H);

    /* ---- antinode field: sampled sign tint + nodal dust film, smoothed upscale, edge to edge ---- */
    var fScale = Math.min(384 / W, 384 / H);
    var fw = Math.max(64, Math.round(W * fScale)), fh = Math.max(64, Math.round(H * fScale));
    var plateRgb = R.P.rgb, t1 = R.T1.rgb, t2 = R.T2.rgb, sandRgb = R.S.rgb;
    // boost a tint's strength when it sits close to the plate colour, so both phases always read
    var tintA1 = clamp(M.tintA * clamp(58 / Math.max(cdist(t1, plateRgb), 18), 1, 1.9), M.tintA, 0.66);
    var tintA2 = clamp(M.tintA * clamp(58 / Math.max(cdist(t2, plateRgb), 18), 1, 1.9), M.tintA, 0.66);
    var dustSigma = M.sigma * 1.25;
    function fieldPixel(u, v, out) {
      var f = M.f(u, v), nd = M.nodeUsesF ? Math.abs(f) : M.node(u, v), af = Math.min(1, Math.abs(f));
      var tint = f >= 0 ? t1 : t2;
      var a = (f >= 0 ? tintA1 : tintA2) * Math.sqrt(af) * (0.55 + 0.45 * af);
      var r = plateRgb[0] + (tint[0] - plateRgb[0]) * a;
      var g = plateRgb[1] + (tint[1] - plateRgb[1]) * a;
      var b = plateRgb[2] + (tint[2] - plateRgb[2]) * a;
      // relief shading by phase so the field reads even when a tint sits close to the plate colour
      var shade = (f >= 0 ? 0.1 : -0.1) * af;
      if (shade > 0) { r += shade * (255 - r); g += shade * (255 - g); b += shade * (255 - b); }
      else { r += shade * r; g += shade * g; b += shade * b; }
      var q = nd / dustSigma, dust = q > 3 ? 0 : M.dustA * Math.exp(-q * q);
      out[0] = r + (sandRgb[0] - r) * dust;
      out[1] = g + (sandRgb[1] - g) * dust;
      out[2] = b + (sandRgb[2] - b) * dust;
      return out;
    }
    var drewField = false;
    if (typeof document !== 'undefined' && document.createElement) {
      try {
        var fc = document.createElement('canvas'); fc.width = fw; fc.height = fh;
        var fx = fc.getContext('2d'), img = fx.createImageData(fw, fh), d = img.data, k = 0;
        var cbuf = [0, 0, 0];
        for (j = 0; j < fh; j++) for (i = 0; i < fw; i++, k += 4) {
          fieldPixel((i + 0.5) / fw, (j + 0.5) / fh, cbuf);
          d[k] = cbuf[0]; d[k + 1] = cbuf[1]; d[k + 2] = cbuf[2]; d[k + 3] = 255;
        }
        fx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(fc, 0, 0, W, H);
        fc.width = 0; // release the offscreen
        drewField = true;
      } catch (e) { drewField = false; }
    }
    if (!drewField) { // fallback: coarse cells, still full bleed
      var cell = Math.max(6, S / 160);
      for (var gy = 0; gy < H; gy += cell) for (var gx = 0; gx < W; gx += cell) {
        ctx.fillStyle = rgbHex(fieldPixel((gx + cell / 2) / W, (gy + cell / 2) / H, [0, 0, 0]));
        ctx.fillRect(gx, gy, cell + 1, cell + 1);
      }
    }
    // plate sheen + gentle vignette over the field, so the surface reads as a physical plate to the edges
    var lg = ctx.createLinearGradient(0, 0, W, H);
    lg.addColorStop(0, 'rgba(255,255,255,0.09)'); lg.addColorStop(0.3, 'rgba(255,255,255,0)');
    lg.addColorStop(0.78, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.13)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    var vg = ctx.createRadialGradient(W / 2, H * 0.46, S * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.82);
    vg.addColorStop(0, 'rgba(255,255,255,0.05)'); vg.addColorStop(0.62, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.11)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    /* ---- engraved frame on the plate: pinstripe, mode ticks / guide rings ---- */
    var pin = S * 0.014;
    ctx.strokeStyle = R.G.hex; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1.5, S * 0.0035);
    ctx.strokeRect(pin, pin, W - 2 * pin, plateBot - 2 * pin);
    ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.4; ctx.lineWidth = Math.max(1, S * 0.0012);
    ctx.strokeRect(pin * 1.55, pin * 1.55, W - 3.1 * pin, plateBot - 3.1 * pin);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(1, S * 0.0014);
    ctx.beginPath();
    if (M.shape === 'circle') {
      // faint engraved guide rings (the disc rim itself is beyond the frame) + radial sector ticks on the outer ring
      var RdPx = M.discR * S;
      ctx.setLineDash([S * 0.012, S * 0.009]);
      [0.68, 0.92].forEach(function (fr) { ctx.moveTo(cxp + RdPx * fr, cyp); ctx.arc(cxp, cyp, RdPx * fr, 0, TAU); });
      ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath();
      var nTick = Math.max(12, M.b * 4);
      for (i = 0; i < nTick; i++) {
        var ta = i / nTick * TAU;
        ctx.moveTo(cxp + Math.cos(ta) * RdPx * 0.885, cyp + Math.sin(ta) * RdPx * 0.885);
        ctx.lineTo(cxp + Math.cos(ta) * RdPx * 0.955, cyp + Math.sin(ta) * RdPx * 0.955);
      }
    } else {
      var tickL = S * 0.011;
      for (i = 1; i < M.a * 2; i++) { // top + bottom edges: divisions of mode a
        var tx = W * i / (M.a * 2), tl = tickL * (i % 2 === 0 ? 1 : 0.62);
        ctx.moveTo(tx, 0); ctx.lineTo(tx, tl);
        ctx.moveTo(tx, plateBot); ctx.lineTo(tx, plateBot - tl);
      }
      for (j = 1; j < M.b * 2; j++) { // left + right edges: divisions of mode b
        var ty = plateBot * j / (M.b * 2), tl2 = tickL * (j % 2 === 0 ? 1 : 0.62);
        ctx.moveTo(0, ty); ctx.lineTo(tl2, ty);
        ctx.moveTo(W, ty); ctx.lineTo(W - tl2, ty);
      }
    }
    ctx.stroke(); ctx.globalAlpha = 1;

    /* ---- sand grains: rejection-sampled onto the nodal lines, out to every edge ---- */
    var areaF = clamp((W * H) / (S * S), 0.45, 1.9);
    var target = Math.round(clamp(11800 * areaF * M.countF, 900, 15000));
    // grain colour weights: mostly sand, minority phase tints + ground, weighted by contrast against the plate
    var grainCols = [
      { hex: R.S.hex, w: 0.56 },
      { hex: R.T1.hex, w: 0.17 * clamp(cdist(R.T1.rgb, plateRgb) / 130, 0.2, 1) },
      { hex: R.T2.hex, w: 0.17 * clamp(cdist(R.T2.rgb, plateRgb) / 130, 0.2, 1) },
      { hex: R.G.hex, w: 0.14 * clamp(cdist(R.G.rgb, plateRgb) / 130, 0.15, 1) }
    ];
    var wSum = grainCols.reduce(function (a, c) { return a + c.w; }, 0);
    grainCols.forEach(function (c) { c.w /= wSum; });
    function pickGrainCol(u) {
      var acc = 0;
      for (var q = 0; q < grainCols.length; q++) { acc += grainCols[q].w; if (u < acc) return q; }
      return 0;
    }
    var buckets = {}; // key colourIdx*3+alphaBucket -> [x,y,r,...]
    var streaks = {}; // drift grains drawn as short strokes, key colourIdx -> [x1,y1,x2,y2,w,...]
    var placed = 0, attempts = 0, maxAttempts = target * 60 + 20000;
    var sigma = M.sigma;
    while (placed < target && attempts < maxAttempts) {
      attempts++;
      var u = rng(), v = rng();
      var nd = M.node(u, v), qq = nd / sigma;
      var p = qq > 3.2 ? M.floor : M.floor + (1 - M.floor) * Math.exp(-qq * qq);
      if (rng() > p) continue;
      var onNode = nd < sigma * 1.4;
      var gx2 = u * W, gy2 = v * H;
      var ci = pickGrainCol(rng());
      var r = S * rng.range(0.00075, 0.00165) * M.grainF * (onNode ? 1.18 : 0.82);
      var alphaB = onNode ? (rng() < 0.75 ? 2 : 1) : (rng() < 0.6 ? 0 : 1);
      if (M.drift && rng() < 0.22) { // drifted grain: displaced down-drift, drawn as a streak
        var dist = S * (0.003 + 0.026 * rng() * rng());
        var ex = gx2 + M.drift.dx * dist, ey = gy2 + M.drift.dy * dist;
        if (ex < 1 || ex > W - 1 || ey < 1 || ey > H - 1) continue;
        var sk = ci;
        if (!streaks[sk]) streaks[sk] = [];
        streaks[sk].push(gx2, gy2, ex, ey, Math.max(1, r * 1.5));
      } else {
        var bk = ci * 3 + alphaB;
        if (!buckets[bk]) buckets[bk] = [];
        buckets[bk].push(gx2, gy2, Math.max(0.6, r));
      }
      placed++;
    }
    var alphaVals = [0.42, 0.68, 0.96];
    Object.keys(buckets).forEach(function (bk) {
      var ci = Math.floor(bk / 3), ab = bk % 3, arr = buckets[bk];
      ctx.beginPath();
      for (var q = 0; q < arr.length; q += 3) {
        ctx.moveTo(arr[q] + arr[q + 2], arr[q + 1]);
        ctx.arc(arr[q], arr[q + 1], arr[q + 2], 0, TAU);
      }
      ctx.globalAlpha = alphaVals[ab];
      ctx.fillStyle = grainCols[ci].hex;
      ctx.fill();
    });
    Object.keys(streaks).forEach(function (sk) {
      var arr = streaks[sk];
      ctx.strokeStyle = grainCols[sk].hex; ctx.globalAlpha = 0.45;
      for (var q = 0; q < arr.length; q += 5) {
        ctx.beginPath(); ctx.moveTo(arr[q], arr[q + 1]); ctx.lineTo(arr[q + 2], arr[q + 3]);
        ctx.lineWidth = arr[q + 4]; ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;

    /* ---- hardware on the plate: corner screws, drive marker at edge/corner/centre ---- */
    function screw(x, y, r, ang) {
      ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, TAU);
      ctx.fillStyle = R.G.hex; ctx.fill();
      ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.7; ctx.lineWidth = Math.max(1, r * 0.16); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
      ctx.fillStyle = R.S.hex; ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - Math.cos(ang) * r * 0.72, y - Math.sin(ang) * r * 0.72);
      ctx.lineTo(x + Math.cos(ang) * r * 0.72, y + Math.sin(ang) * r * 0.72);
      ctx.strokeStyle = plateInk; ctx.lineWidth = Math.max(1, r * 0.3); ctx.stroke();
    }
    var screwR = S * 0.0085, screwIn = S * 0.032;
    [[screwIn, screwIn], [W - screwIn, screwIn],
     [screwIn, plateBot - screwIn], [W - screwIn, plateBot - screwIn]
    ].forEach(function (c) { screw(c[0], c[1], screwR, rng() * TAU); });

    // drive marker, logically tied to the family; edge/corner drives sit on the plate at the frame edge
    var drv = M.drive;
    var dxp = drv.u * W, dyp = drv.v * H;
    if (drv.type === 'centre') {
      var pr = S * 0.02;
      ctx.beginPath(); ctx.arc(dxp, dyp, pr * 1.7, 0, TAU);
      ctx.strokeStyle = R.S.hex; ctx.lineWidth = Math.max(1.5, S * 0.0022); ctx.stroke();
      ctx.beginPath(); ctx.arc(dxp, dyp, pr, 0, TAU);
      ctx.fillStyle = R.T2.hex; ctx.fill();
      ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.75; ctx.lineWidth = Math.max(1, S * 0.0014); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(dxp, dyp, pr * 0.38, 0, TAU);
      ctx.fillStyle = R.S.hex; ctx.fill();
    } else if (drv.type === 'corner') {
      var cs = S * 0.068, sx = drv.u === 0 ? 1 : -1, sy = drv.v === 0 ? 1 : -1;
      var cornerX = drv.u === 0 ? 0 : W, cornerY = drv.v === 0 ? 0 : plateBot;
      ctx.beginPath();
      ctx.moveTo(cornerX, cornerY);
      ctx.lineTo(cornerX + sx * cs, cornerY);
      ctx.lineTo(cornerX, cornerY + sy * cs);
      ctx.closePath();
      ctx.fillStyle = R.S.hex; ctx.fill();
      ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1.2, S * 0.0016); ctx.stroke(); ctx.globalAlpha = 1;
      screw(cornerX + sx * cs * 0.3, cornerY + sy * cs * 0.3, screwR * 0.9, rng() * TAU);
    } else { // bow pressing on the plate at the frame edge, wedge + hairs cropped by the edge
      var bowIn = S * 0.042;
      if (drv.u < 0.001) dxp = bowIn; else if (drv.u > 0.999) dxp = W - bowIn;
      if (drv.v < 0.001) dyp = bowIn; else if (drv.v > 0.999) dyp = plateBot - bowIn;
      dxp = clamp(dxp, bowIn, W - bowIn); dyp = clamp(dyp, bowIn, plateBot - bowIn);
      var bs = S * (drv.big ? 0.052 : 0.04);
      var outX = dxp - Math.cos(drv.ang) * bs * 0.5, outY = dyp - Math.sin(drv.ang) * bs * 0.5;
      ctx.save();
      ctx.translate(outX, outY); ctx.rotate(drv.ang);
      ctx.beginPath(); // bow wedge pointing into the plate
      ctx.moveTo(bs * 0.62, 0); ctx.lineTo(-bs * 0.4, -bs * 0.34); ctx.lineTo(-bs * 0.4, bs * 0.34); ctx.closePath();
      ctx.fillStyle = R.T2.hex; ctx.fill();
      ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1.2, S * 0.0016); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath(); // bow hairs trailing out through the frame edge
      for (i = -2; i <= 2; i++) { ctx.moveTo(-bs * 0.4, i * bs * 0.13); ctx.lineTo(-bs * 0.95, i * bs * 0.2); }
      ctx.strokeStyle = R.S.hex; ctx.lineWidth = Math.max(1, S * 0.0013); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(dxp, dyp, S * 0.011, 0, TAU);
      ctx.strokeStyle = R.S.hex; ctx.lineWidth = Math.max(1.5, S * 0.002); ctx.stroke();
      ctx.beginPath(); ctx.arc(dxp, dyp, S * 0.0035, 0, TAU);
      ctx.fillStyle = R.S.hex; ctx.fill();
    }

    /* ---- riveted label chips on the plate + printer's colour key on the bottom edge ---- */
    var font = '"Helvetica Neue", Helvetica, Arial, sans-serif';
    var labelSize = Math.max(8, S * 0.019);
    var chipH = labelSize * 1.9, chipPadX = labelSize * 0.85;
    function chip(text, weight, rightEdge, y) {
      ctx.font = weight + ' ' + Math.round(labelSize) + 'px ' + font;
      var tw = ctx.measureText(text).width, cw = tw + chipPadX * 2;
      var x = rightEdge === null ? S * 0.058 : rightEdge - cw;
      ctx.globalAlpha = 0.82; ctx.fillStyle = R.G.hex;
      rrect(ctx, x, y, cw, chipH, S * 0.008); ctx.fill();
      ctx.globalAlpha = 0.55; ctx.strokeStyle = plateInk; ctx.lineWidth = Math.max(1, S * 0.0012); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = ink;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x + cw / 2, y + chipH / 2 + labelSize * 0.04);
      // rivets
      ctx.fillStyle = R.S.hex;
      [x + chipPadX * 0.42, x + cw - chipPadX * 0.42].forEach(function (rx) {
        ctx.beginPath(); ctx.arc(rx, y + chipH / 2, Math.max(1.2, S * 0.0028), 0, TAU); ctx.fill();
      });
    }
    chip('C H L A D N I', '700', null, S * 0.016);
    chip(M.label || ('MODE ' + M.a + ' × ' + M.b), '500', W - S * 0.058, S * 0.016);
    chip(fam.name.toUpperCase(), '500', null, plateBot - S * 0.016 - chipH);
    // colour key strip overlaid on the very bottom edge: every palette colour, artwork underneath
    var segW = W / R.cols.length;
    R.cols.forEach(function (c, q) {
      ctx.fillStyle = c.hex;
      ctx.fillRect(Math.floor(q * segW), Math.round(plateBot), Math.ceil(segW) + 1, Math.ceil(keyH) + 1);
    });
    ctx.strokeStyle = plateInk; ctx.globalAlpha = 0.7; ctx.lineWidth = Math.max(1, S * 0.0012);
    ctx.beginPath(); ctx.moveTo(0, plateBot + 0.5); ctx.lineTo(W, plateBot + 0.5); ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.restore();
    printGrain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));

    return {
      pattern: fam.name,
      paletteName: paletteName,
      coloursUsed: palette.slice(),
      ground: R.G.hex,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Ground', value: R.gName + ' · ' + R.G.hex.toUpperCase() },
        { name: 'Mode', value: 'Mode ' + M.a + '×' + M.b + ' · ' + fmtInt(placed) + ' Grains' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['chladni'] = {
    id: 'chladni', name: 'CHLADNI',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
