// DIATOMA — microscopy specimen plates of diatoms and radiolaria, GENARTLAB engine (15 Dec 2026).
//
// Biological morphogenesis / natural-history engraving, full-canvas: the specimen plate is the whole frame —
// a monumental hero frustule scaled up and cropped by the edges, over a worked engraved field (sediment strata,
// diagonal hatch, areolae pore dots, expanded microscope reticle rings and crosshair) that reaches every edge,
// with smaller satellite specimens cropped at the corners and long-edge midpoints. Centric discs with exact radial
// ribs, concentric rings and areolae (pore) rows; pennate valves (hero flanked by two cropped valves) with a
// central raphe, nodules and transverse striae; radiolarian lattice shells with radial beams; triangle, crescent
// and star forms; chain colonies with setae; girdle (side) views; twin valves; sieve plates of hexagonal areolae;
// spined spheres; and fossil beds of specimens cropped by the frame in sediment strata. Fine engraved detail
// (hairline ribs, stippled pores, hatch relief on one side) and plate furniture as an overlay on the artwork:
// ruler index ticks flush to all four edges, corner diamonds, and a bottom-edge caption plaque, scale bar and
// printer's colour key — no margin frame, no reserved bands. Grounds are seeded Paper Plate / Obsidian Field /
// Chroma Field. Colour roles
// (ground, ink, shell, pore accent, rim accent) are assigned so all five palette colours carry real area, and
// accent assignment follows the organism's symmetry (rotational sectors, mirrored striae, palindromic chain cells).
// ±2-level mono print grain. Traits (exactly 4): Family, Palette, Ground, Specimen (counted ribs / pores / spines).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'centric-disc', name: 'Centric Disc' },
    { id: 'pennate-valve', name: 'Pennate Valve' },
    { id: 'radiolarian', name: 'Radiolarian' },
    { id: 'chain-colony', name: 'Chain Colony' },
    { id: 'triangle-form', name: 'Triangle Form' },
    { id: 'crescent-form', name: 'Crescent Form' },
    { id: 'spined-sphere', name: 'Spined Sphere' },
    { id: 'sieve-plate', name: 'Sieve Plate' },
    { id: 'girdle-view', name: 'Girdle View' },
    { id: 'twin-valves', name: 'Twin Valves' },
    { id: 'star-colony', name: 'Star Colony' },
    { id: 'fossil-bed', name: 'Fossil Bed' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

  /* ---------- colour roles: G ground, Ink, Shell (main frustule fill), A pore accent, B rim accent ---------- */
  function roles(palette, rng) {
    var seen = {}, cols = [];
    palette.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c), s: sat(c) }); });
    while (cols.length < 5) { var src = cols[cols.length % Math.max(1, cols.length)] || { hex: '#000000', rgb: [0, 0, 0], l: 0, s: 0 }; cols.push({ hex: src.hex, rgb: src.rgb.slice(), l: src.l, s: src.s }); }
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var u = rng(), mode = u < 0.42 ? 'Paper Plate' : u < 0.72 ? 'Obsidian Field' : 'Chroma Field', G;
    if (mode === 'Paper Plate') G = byL[byL.length - 1];
    else if (mode === 'Obsidian Field') G = byL[0];
    else G = cols.slice().sort(function (a, b) { return (b.s - a.s) || (Math.abs(a.l - 128) - Math.abs(b.l - 128)); })[0];
    var rest = cols.filter(function (c) { return c !== G; });
    var Ink = rest.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var r2 = rest.filter(function (c) { return c !== Ink; });
    // shell: the colour a tonal step away from the ground, so the frustule body reads as silica on the plate
    var Shell = r2.slice().sort(function (a, b) { return Math.abs(cdist(a.rgb, G.rgb) - 82) - Math.abs(cdist(b.rgb, G.rgb) - 82); })[0];
    var acc = r2.filter(function (c) { return c !== Shell; });
    var A = acc.slice().sort(function (a, b) { return cdist(b.rgb, Shell.rgb) - cdist(a.rgb, Shell.rgb); })[0]; // pores: furthest from shell
    var B = acc.filter(function (c) { return c !== A; })[0] || A;
    return { G: G.hex, Ink: Ink.hex, Shell: Shell.hex, A: A.hex, B: B.hex, light: byL[byL.length - 1].hex, dark: byL[0].hex, mode: mode };
  }

  /* ---------- print grain (bounded strips, ±2 mono) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } d[k + 3] = 255; } }
      ctx.putImageData(img, 0, y0);
    }
  }

  /* ---------- drawing helpers (local unit space: short side = 1, origin at specimen centre) ---------- */
  function lw(D, w) { return Math.max(w, 0.85 / D.S); }
  function place(D, cx, cy, ang, fn) { var ctx = D.ctx; ctx.save(); ctx.translate(cx * D.S, cy * D.S); if (ang) ctx.rotate(ang); ctx.scale(D.S, D.S); fn(); ctx.restore(); }
  function fillCircle(D, x, y, r, col, a) { var ctx = D.ctx; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; }
  function ring(D, x, y, r, col, w, a) { var ctx = D.ctx; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.globalAlpha = a == null ? 1 : a; ctx.strokeStyle = col; ctx.lineWidth = lw(D, w); ctx.stroke(); ctx.globalAlpha = 1; }
  function segStroke(D, segs, col, w, a) { if (!segs.length) return; var ctx = D.ctx; ctx.beginPath(); for (var i = 0; i < segs.length; i++) { ctx.moveTo(segs[i][0], segs[i][1]); ctx.lineTo(segs[i][2], segs[i][3]); } ctx.globalAlpha = a == null ? 1 : a; ctx.strokeStyle = col; ctx.lineWidth = lw(D, w); ctx.stroke(); ctx.globalAlpha = 1; }
  function dotFill(D, dots, col, a) { if (!dots.length) return; var ctx = D.ctx; ctx.beginPath(); for (var i = 0; i < dots.length; i++) { ctx.moveTo(dots[i][0] + dots[i][2], dots[i][1]); ctx.arc(dots[i][0], dots[i][1], dots[i][2], 0, TAU); } ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; }
  function pore(D, dots, x, y, r) { dots.push([x, y, r]); if (D.counting) D.pores++; }
  function shadow(D, pathFn) { var ctx = D.ctx; ctx.save(); ctx.translate(0.011, 0.015); pathFn(); ctx.globalAlpha = 0.16; ctx.fillStyle = '#000000'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1; }
  function outline(D, pathFn, w, a) { var ctx = D.ctx; pathFn(); ctx.globalAlpha = a == null ? 1 : a; ctx.strokeStyle = D.R.Ink; ctx.lineWidth = lw(D, w || 0.003); ctx.stroke(); ctx.globalAlpha = 1; }
  function rrectPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function hexPath(ctx, x, y, r, a) { ctx.beginPath(); for (var k = 0; k < 6; k++) { var t = a + k * PI / 3; ctx[k ? 'lineTo' : 'moveTo'](x + r * Math.cos(t), y + r * Math.sin(t)); } ctx.closePath(); }
  function diamond(D, x, y, r, col) { var ctx = D.ctx; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.72, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.72, y); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = D.R.Ink; ctx.lineWidth = lw(D, 0.0014); ctx.stroke(); }

  /* outline paths */
  function pennateHalf(a, b, x) { var t = clamp(x / a, -1, 1); return b * Math.pow(Math.max(0, 1 - t * t), 0.58); }
  function pennatePath(ctx, len, wid) {
    var a = len / 2, b = wid / 2, N = 72, i, t;
    ctx.beginPath();
    for (i = 0; i <= N; i++) { t = -1 + 2 * i / N; ctx[i ? 'lineTo' : 'moveTo'](a * t, -b * Math.pow(Math.max(0, 1 - t * t), 0.58)); }
    for (i = N; i >= 0; i--) { t = -1 + 2 * i / N; ctx.lineTo(a * t, b * Math.pow(Math.max(0, 1 - t * t), 0.58)); }
    ctx.closePath();
  }
  function triRadius(R, ang) { return R * (1 + 0.2 * Math.cos(3 * (ang + PI / 2))) / 1.2; }
  function triPath(ctx, R) {
    var N = 180, i, th, r; ctx.beginPath();
    for (i = 0; i <= N; i++) { th = i / N * TAU; r = triRadius(R, th); ctx[i ? 'lineTo' : 'moveTo'](r * Math.cos(th), r * Math.sin(th)); }
    ctx.closePath();
  }
  function crescentGeom(R) { var d = 0.42 * R, r2 = 0.84 * R, tx = (d * d + R * R - r2 * r2) / (2 * d), ty = Math.sqrt(Math.max(0, R * R - tx * tx)); return { d: d, r2: r2, tx: tx, ty: ty }; }
  function crescentPath(ctx, R) {
    var g = crescentGeom(R);
    ctx.beginPath();
    ctx.arc(0, 0, R, Math.atan2(-g.ty, g.tx), Math.atan2(g.ty, g.tx), true);
    ctx.arc(g.d, 0, g.r2, Math.atan2(g.ty, g.tx - g.d), Math.atan2(-g.ty, g.tx - g.d), false);
    ctx.closePath();
  }
  function circlePathFn(ctx, r) { return function () { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); }; }

  /* ---------- centric disc: radial ribs, rings, areolae rows, segmented rim, central rosette ---------- */
  function drawCentric(D, R, o) {
    o = o || {}; var ctx = D.ctx, r = D.R, A = o.swap ? r.B : r.A, B = o.swap ? r.A : r.B;
    var ribs = o.ribs || 48, rows = o.rows || 11, detail = o.detail !== false, i, j, th;
    if (o.spines) { // marginal processes behind the shell, tip nodes in the pore accent
      var tips = [];
      for (i = 0; i < o.spines; i++) {
        th = (i + 0.5) / o.spines * TAU; var ux = Math.cos(th), uy = Math.sin(th), px = -uy, py = ux, bw = R * 0.04, sl = o.spineLen || R * 0.09;
        ctx.beginPath(); ctx.moveTo(ux * R * 0.94 + px * bw, uy * R * 0.94 + py * bw);
        ctx.lineTo(ux * (R + sl), uy * (R + sl)); ctx.lineTo(ux * R * 0.94 - px * bw, uy * R * 0.94 - py * bw); ctx.closePath();
        ctx.fillStyle = B; ctx.fill(); ctx.globalAlpha = 0.55; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0012); ctx.stroke(); ctx.globalAlpha = 1;
        tips.push([ux * (R + sl), uy * (R + sl), Math.max(0.0022, R * 0.024)]);
      }
      dotFill(D, tips, A);
    }
    shadow(D, circlePathFn(ctx, R));
    fillCircle(D, 0, 0, R, r.Shell);
    var rIn = R * 0.9;
    // alternating fascicle shading, exact rotational symmetry
    for (i = 0; i < ribs; i += 2) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, rIn, i / ribs * TAU, (i + 1) / ribs * TAU); ctx.closePath();
      ctx.globalAlpha = 0.045; ctx.fillStyle = r.Ink; ctx.fill();
    }
    ctx.globalAlpha = 1;
    // segmented marginal ring: accents alternate segment by segment
    var seg = Math.max(8, Math.round(ribs / 2)), ticks = [];
    for (i = 0; i < seg; i++) {
      var a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
      ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(0, 0, rIn, a1, a0, true); ctx.closePath();
      ctx.fillStyle = i % 2 ? A : B; ctx.fill();
      ticks.push([Math.cos(a0) * rIn, Math.sin(a0) * rIn, Math.cos(a0) * R, Math.sin(a0) * R]);
    }
    segStroke(D, ticks, r.Ink, 0.0013, 0.6);
    // concentric rings
    [0.2, 0.32, 0.44, 0.56, 0.68, 0.8].forEach(function (f, k) { ring(D, 0, 0, R * f, k === 3 ? A : r.Ink, k === 3 ? 0.0024 : 0.0012, k === 3 ? 0.85 : 0.5); });
    // radial ribs + finer secondary striae between them in the outer field
    var ribSegs = [], fineSegs = [];
    for (i = 0; i < ribs; i++) {
      th = i / ribs * TAU;
      ribSegs.push([Math.cos(th) * R * 0.16, Math.sin(th) * R * 0.16, Math.cos(th) * rIn, Math.sin(th) * rIn]);
      var th2 = (i + 0.5) / ribs * TAU;
      fineSegs.push([Math.cos(th2) * R * 0.5, Math.sin(th2) * R * 0.5, Math.cos(th2) * rIn, Math.sin(th2) * rIn]);
    }
    if (detail) segStroke(D, fineSegs, r.Ink, 0.0008, 0.32);
    segStroke(D, ribSegs, r.Ink, Math.max(0.001, R * 0.0036), 0.78);
    // areolae: pore rows between rings, doubling in the outer field where the sectors widen
    var dotsA = [], dotsB = [];
    for (j = 0; j < rows; j++) {
      var fr = rows === 1 ? 0.55 : 0.26 + (0.84 - 0.26) * j / (rows - 1);
      var mult = detail && fr > 0.52 ? 2 : 1, cnt = ribs * mult;
      var dr = clamp(TAU * R * fr / cnt * 0.21, R * 0.009, R * 0.021);
      for (i = 0; i < cnt; i++) {
        th = (i + 0.5 + (j % 2) * 0.5) / cnt * TAU;
        pore(D, (Math.floor(i / mult) % 4 === 0) ? dotsB : dotsA, Math.cos(th) * R * fr, Math.sin(th) * R * fr, dr);
      }
    }
    dotFill(D, dotsA, A); dotFill(D, dotsB, B);
    // hatch relief: concentric engraved arcs on the lower-right, a ground-colour sheen upper-left
    if (detail) {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rIn, 0, TAU); ctx.clip();
      for (var f2 = 0.3; f2 < 0.9; f2 += 0.055) { ctx.beginPath(); ctx.arc(0, 0, R * f2, PI * 0.06, PI * 0.46); ctx.globalAlpha = 0.15; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0016); ctx.stroke(); }
      for (f2 = 0.36; f2 < 0.88; f2 += 0.07) { ctx.beginPath(); ctx.arc(0, 0, R * f2, PI * 1.08, PI * 1.42); ctx.globalAlpha = 0.3; ctx.strokeStyle = r.G; ctx.lineWidth = lw(D, 0.002); ctx.stroke(); }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    // central area: accent disc, petal rosette, nucleus, pore ring
    fillCircle(D, 0, 0, R * 0.175, B);
    ring(D, 0, 0, R * 0.175, r.Ink, 0.0018, 0.85);
    fillCircle(D, 0, 0, R * 0.12, r.Shell);
    var petals = detail ? 8 : 6;
    for (i = 0; i < petals; i++) {
      th = i / petals * TAU;
      ctx.beginPath(); ctx.ellipse(Math.cos(th) * R * 0.072, Math.sin(th) * R * 0.072, R * 0.045, R * 0.024, th, 0, TAU);
      ctx.fillStyle = A; ctx.fill(); ctx.globalAlpha = 0.6; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.001); ctx.stroke(); ctx.globalAlpha = 1;
    }
    var cDots = [];
    for (i = 0; i < petals * 2; i++) { th = (i + 0.5) / (petals * 2) * TAU; pore(D, cDots, Math.cos(th) * R * 0.148, Math.sin(th) * R * 0.148, Math.max(0.0016, R * 0.011)); }
    dotFill(D, cDots, A);
    fillCircle(D, 0, 0, R * 0.032, B); ring(D, 0, 0, R * 0.032, r.Ink, 0.0012, 0.8);
    ring(D, 0, 0, rIn, r.Ink, 0.0016, 0.8);
    outline(D, circlePathFn(ctx, R), Math.max(0.0022, R * 0.008));
  }

  /* ---------- pennate valve: lens outline, raphe + nodules, transverse striae, pore rows ---------- */
  function drawPennate(D, len, wid, o) {
    o = o || {}; var ctx = D.ctx, r = D.R, A = o.swap ? r.B : r.A, B = o.swap ? r.A : r.B;
    var a = len / 2, b = wid / 2, nPos = o.striaePos || 34, detail = o.detail !== false, i, j;
    var path = function () { pennatePath(ctx, len, wid); };
    shadow(D, path);
    path(); ctx.fillStyle = B; ctx.fill();                       // marginal rim band
    pennatePath(ctx, len * 0.955, wid * 0.84); ctx.fillStyle = r.Shell; ctx.fill();
    // rim segment ticks + marginal pore row, mirrored exactly
    var ticks = [], mDots = [];
    for (i = 0; i < nPos; i++) {
      var x = -a * 0.9 + 1.8 * a * i / (nPos - 1), hw = pennateHalf(a, b, x);
      ticks.push([x, -hw, x, -hw * 0.84]); ticks.push([x, hw * 0.84, x, hw]);
      if (hw > b * 0.25) { pore(D, mDots, x, -hw * 0.92, clamp(wid * 0.011, 0.0014, 0.004)); pore(D, mDots, x, hw * 0.92, clamp(wid * 0.011, 0.0014, 0.004)); }
    }
    segStroke(D, ticks, r.Ink, 0.0011, 0.55); dotFill(D, mDots, A);
    // axial area + hatch relief on the lower half
    pennatePath(ctx, len * 0.94, wid * 0.2); ctx.globalAlpha = 0.4; ctx.fillStyle = A; ctx.fill(); ctx.globalAlpha = 1;
    if (detail) {
      ctx.save(); pennatePath(ctx, len * 0.955, wid * 0.84); ctx.clip();
      var hatch = [];
      for (var hx = -a; hx < a; hx += 0.021) hatch.push([hx, b * 0.08, hx + b * 0.5, b * 0.92]);
      segStroke(D, hatch, r.Ink, 0.001, 0.1);
      ctx.restore();
    }
    // striae: radiate transverse lines both sides of the raphe, pores along each
    var striae = [], dotsA = [], dotsB = [], frs = detail ? [0.26, 0.42, 0.58, 0.74, 0.9] : [0.35, 0.6, 0.85];
    for (i = 0; i < nPos; i++) {
      var sx = -a * 0.88 + 1.76 * a * i / (nPos - 1), shw = pennateHalf(a, b, sx) * 0.84;
      if (shw < b * 0.12) continue;
      var tilt = (sx < 0 ? -1 : 1) * shw * 0.16, rank = Math.round(Math.abs(i - (nPos - 1) / 2));
      [-1, 1].forEach(function (sd) {
        striae.push([sx, sd * b * 0.09, sx + tilt, sd * shw]);
        frs.forEach(function (f) { pore(D, rank % 4 === 0 ? dotsB : dotsA, sx + tilt * f, sd * shw * f, clamp(wid * 0.012, 0.0014, 0.0044)); });
      });
    }
    segStroke(D, striae, r.Ink, 0.0011, 0.62);
    dotFill(D, dotsA, A); dotFill(D, dotsB, B);
    // raphe with central and polar nodules
    segStroke(D, [[-a * 0.9, 0, a * 0.9, 0]], r.Ink, Math.max(0.0016, wid * 0.007), 0.9);
    diamond(D, 0, 0, Math.max(0.008, wid * 0.055), A);
    [-1, 1].forEach(function (sd) {
      fillCircle(D, sd * a * 0.9, 0, Math.max(0.005, wid * 0.032), B);
      ring(D, sd * a * 0.9, 0, Math.max(0.005, wid * 0.032), r.Ink, 0.0012, 0.85);
      fillCircle(D, sd * a * 0.965, 0, Math.max(0.003, wid * 0.018), A);
    });
    outline(D, path, Math.max(0.002, wid * 0.009));
    return striae.length;
  }

  /* ---------- triangle form (Triceratium): three-fold outline, scaled rings, radial ribs ---------- */
  function drawTriangle(D, R, o) {
    o = o || {}; var ctx = D.ctx, r = D.R, A = o.swap ? r.B : r.A, B = o.swap ? r.A : r.B;
    var ribs = o.ribs || 45, detail = o.detail !== false, i, j, th;
    var path = function () { triPath(ctx, R); };
    shadow(D, path);
    path(); ctx.fillStyle = B; ctx.fill();
    triPath(ctx, R * 0.93); ctx.fillStyle = r.Shell; ctx.fill();
    // one sector in relief shading (engraved light), the form itself stays three-fold exact
    ctx.save(); triPath(ctx, R * 0.93); ctx.clip();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, PI * 0.02, PI * 0.62); ctx.closePath();
    ctx.globalAlpha = 0.06; ctx.fillStyle = r.Ink; ctx.fill(); ctx.globalAlpha = 1;
    if (detail) { var hatch = []; for (var hx = -R; hx < R; hx += 0.02) hatch.push([hx, R * 0.1, hx + R * 0.55, R]); segStroke(D, hatch, r.Ink, 0.001, 0.09); }
    ctx.restore();
    [0.78, 0.6, 0.42].forEach(function (f, k) { triPath(ctx, R * f); ctx.globalAlpha = k === 1 ? 0.85 : 0.5; ctx.strokeStyle = k === 1 ? A : r.Ink; ctx.lineWidth = lw(D, k === 1 ? 0.0022 : 0.0012); ctx.stroke(); ctx.globalAlpha = 1; });
    var ribSegs = [];
    for (i = 0; i < ribs; i++) { th = i / ribs * TAU; var rr = triRadius(R * 0.93, th); ribSegs.push([Math.cos(th) * R * 0.15, Math.sin(th) * R * 0.15, Math.cos(th) * rr, Math.sin(th) * rr]); }
    segStroke(D, ribSegs, r.Ink, 0.0012, 0.68);
    var dotsA = [], dotsB = [], rows = detail ? 9 : 5;
    for (j = 0; j < rows; j++) {
      var fr = 0.28 + 0.56 * j / (rows - 1), cnt = ribs;
      for (i = 0; i < cnt; i++) {
        th = (i + 0.5 + (j % 2) * 0.5) / cnt * TAU;
        var rad = triRadius(R, th) * fr, dr = clamp(TAU * rad / cnt * 0.2, R * 0.009, R * 0.02);
        pore(D, (i % 3 === 0) ? dotsB : dotsA, Math.cos(th) * rad, Math.sin(th) * rad, dr);
      }
    }
    dotFill(D, dotsA, A); dotFill(D, dotsB, B);
    // corner processes + nodes at the three vertices
    for (i = 0; i < 3; i++) {
      th = -PI / 2 + i * TAU / 3; var ux = Math.cos(th), uy = Math.sin(th), px = -uy, py = ux;
      ctx.beginPath(); ctx.moveTo(ux * R * 0.97 + px * R * 0.045, uy * R * 0.97 + py * R * 0.045);
      ctx.lineTo(ux * R * 1.09, uy * R * 1.09); ctx.lineTo(ux * R * 0.97 - px * R * 0.045, uy * R * 0.97 - py * R * 0.045); ctx.closePath();
      ctx.fillStyle = B; ctx.fill(); ctx.globalAlpha = 0.6; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0012); ctx.stroke(); ctx.globalAlpha = 1;
      fillCircle(D, ux * R * 0.85, uy * R * 0.85, R * 0.04, A); ring(D, ux * R * 0.85, uy * R * 0.85, R * 0.04, r.Ink, 0.0012, 0.85);
    }
    triPath(ctx, R * 0.21); ctx.fillStyle = B; ctx.fill(); ctx.globalAlpha = 0.85; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0016); ctx.stroke(); ctx.globalAlpha = 1;
    fillCircle(D, 0, 0, R * 0.045, A); ring(D, 0, 0, R * 0.045, r.Ink, 0.0012, 0.85);
    outline(D, path, Math.max(0.0022, R * 0.008));
  }

  /* ---------- crescent form (Eunotia-like): bands and ribs clipped to the crescent, mirror exact ---------- */
  function drawCrescent(D, R, o) {
    o = o || {}; var ctx = D.ctx, r = D.R, A = o.swap ? r.B : r.A, B = o.swap ? r.A : r.B;
    var g = crescentGeom(R), nRibs = o.ribs || 37, detail = o.detail !== false, i, j, th;
    var path = function () { crescentPath(ctx, R); };
    shadow(D, path);
    path(); ctx.fillStyle = r.Shell; ctx.fill();
    ctx.save(); path(); ctx.clip();
    // marginal band along the outer arc
    ctx.beginPath(); ctx.arc(0, 0, R * 0.965, 0, TAU); ctx.globalAlpha = 0.9; ctx.strokeStyle = B; ctx.lineWidth = R * 0.07; ctx.stroke(); ctx.globalAlpha = 1;
    // concentric bands from both centres
    [0.82, 0.66, 0.5].forEach(function (f, k) { ring(D, 0, 0, R * f, k === 1 ? A : r.Ink, k === 1 ? 0.0022 : 0.0012, k === 1 ? 0.85 : 0.5); });
    [1.06, 1.2].forEach(function (f) { ring(D, g.d, 0, g.r2 * f, r.Ink, 0.0011, 0.4); });
    // radial ribs fanning across the crescent
    var ribSegs = [];
    for (i = 0; i < nRibs; i++) { th = PI + (i / (nRibs - 1) - 0.5) * 2.75; ribSegs.push([Math.cos(th) * R * 0.3, Math.sin(th) * R * 0.3, Math.cos(th) * R * 0.99, Math.sin(th) * R * 0.99]); }
    segStroke(D, ribSegs, r.Ink, 0.0012, 0.66);
    // hatch relief along the inner arc
    if (detail) for (var f2 = 1.03; f2 < 1.34; f2 += 0.055) { ctx.beginPath(); ctx.arc(g.d, 0, g.r2 * f2, PI * 0.72, PI * 1.28); ctx.globalAlpha = 0.14; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0015); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // pore rows along the bands, kept inside the crescent; colour mirrored top/bottom
    var dotsA = [], dotsB = [], rows = detail ? 8 : 5;
    for (j = 0; j < rows; j++) {
      var fr = 0.42 + 0.5 * j / (rows - 1), cnt = Math.round(nRibs * 1.6);
      for (i = 0; i < cnt; i++) {
        th = PI + (i / (cnt - 1) - 0.5) * 2.9;
        var x = Math.cos(th) * R * fr, y = Math.sin(th) * R * fr;
        if (Math.hypot(x - g.d, y) < g.r2 * 1.04) continue;
        var rank = Math.round(Math.abs(i - (cnt - 1) / 2));
        pore(D, rank % 4 === 0 ? dotsB : dotsA, x, y, clamp(R * 0.014, 0.0018, 0.006));
      }
    }
    dotFill(D, dotsA, A); dotFill(D, dotsB, B);
    ctx.restore();
    // central nodule on the crescent spine + tip processes
    diamond(D, -R * 0.7, 0, R * 0.075, A);
    [-1, 1].forEach(function (sd) {
      fillCircle(D, g.tx, sd * g.ty, R * 0.038, B); ring(D, g.tx, sd * g.ty, R * 0.038, r.Ink, 0.0012, 0.85);
      segStroke(D, [[g.tx, sd * g.ty, g.tx + R * 0.1, sd * (g.ty + R * 0.06)]], r.Ink, 0.0022, 0.85);
      fillCircle(D, g.tx + R * 0.1, sd * (g.ty + R * 0.06), R * 0.022, A);
    });
    outline(D, path, Math.max(0.0022, R * 0.008));
  }

  /* ---------- radiolarian: three lattice shells, radial beams, outer spines ---------- */
  function drawRadiolarian(D, R, o) {
    var ctx = D.ctx, r = D.R, beams = o.beams || 20, spines = o.spines || 30, i, j, th;
    // outer spines behind the shells
    var tips = [];
    for (i = 0; i < spines; i++) {
      th = i / spines * TAU; var ux = Math.cos(th), uy = Math.sin(th), px = -uy, py = ux, bw = R * 0.035;
      ctx.beginPath(); ctx.moveTo(ux * R * 0.96 + px * bw, uy * R * 0.96 + py * bw);
      ctx.lineTo(ux * R * 1.22, uy * R * 1.22); ctx.lineTo(ux * R * 0.96 - px * bw, uy * R * 0.96 - py * bw); ctx.closePath();
      ctx.fillStyle = r.B; ctx.fill(); ctx.globalAlpha = 0.55; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0012); ctx.stroke(); ctx.globalAlpha = 1;
      tips.push([ux * R * 1.22, uy * R * 1.22, R * 0.026]);
    }
    dotFill(D, tips, r.A);
    shadow(D, circlePathFn(ctx, R));
    // shell bands with open lattice between them (ground shows through)
    fillCircle(D, 0, 0, R, r.Shell);
    fillCircle(D, 0, 0, R * 0.82, r.G);
    fillCircle(D, 0, 0, R * 0.68, r.B);
    fillCircle(D, 0, 0, R * 0.54, r.G);
    fillCircle(D, 0, 0, R * 0.42, r.Shell);
    // fine lattice rings in the open zones
    for (var f = 0.46; f < 0.99; f += 0.055) ring(D, 0, 0, R * f, r.Ink, 0.0009, 0.3);
    // radial beams + nodes where they cross the shells
    var beamSegs = [], nodes = [];
    for (i = 0; i < beams; i++) {
      th = i / beams * TAU;
      beamSegs.push([Math.cos(th) * R * 0.14, Math.sin(th) * R * 0.14, Math.cos(th) * R, Math.sin(th) * R]);
      [0.42, 0.61, 0.91].forEach(function (fr) { nodes.push([Math.cos(th) * R * fr, Math.sin(th) * R * fr, R * 0.02]); });
    }
    segStroke(D, beamSegs, r.Ink, 0.0024, 0.85);
    dotFill(D, nodes, r.A);
    // pore rows on each shell band; hexagonal areolae on the middle shell
    var dotsA = [], dotsB = [];
    [[0.86, 0], [0.91, 1], [0.96, 0], [0.36, 1]].forEach(function (band) {
      var cnt = Math.round(TAU * R * band[0] / 0.034);
      for (i = 0; i < cnt; i++) { th = (i + 0.5 * band[1]) / cnt * TAU; pore(D, band[1] ? dotsB : dotsA, Math.cos(th) * R * band[0], Math.sin(th) * R * band[0], R * 0.024); }
    });
    var hexCnt = beams * 2;
    for (i = 0; i < hexCnt; i++) {
      th = (i + 0.5) / hexCnt * TAU;
      var hx = Math.cos(th) * R * 0.61, hy = Math.sin(th) * R * 0.61;
      hexPath(ctx, hx, hy, R * 0.052, th); ctx.globalAlpha = 0.8; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0012); ctx.stroke(); ctx.globalAlpha = 1;
      pore(D, i % 2 ? dotsB : dotsA, hx, hy, R * 0.018);
    }
    dotFill(D, dotsA, r.A); dotFill(D, dotsB, r.B);
    // central capsule + nucleus
    fillCircle(D, 0, 0, R * 0.2, r.B); ring(D, 0, 0, R * 0.2, r.Ink, 0.0018, 0.85);
    var cDots = [];
    for (i = 0; i < 12; i++) { th = i / 12 * TAU; pore(D, cDots, Math.cos(th) * R * 0.14, Math.sin(th) * R * 0.14, R * 0.016); }
    dotFill(D, cDots, r.A);
    fillCircle(D, 0, 0, R * 0.07, r.A); ring(D, 0, 0, R * 0.07, r.Ink, 0.0014, 0.85);
    ring(D, 0, 0, R * 0.82, r.Ink, 0.0016, 0.8); ring(D, 0, 0, R * 0.68, r.Ink, 0.0016, 0.8);
    ring(D, 0, 0, R * 0.54, r.Ink, 0.0016, 0.8); ring(D, 0, 0, R * 0.42, r.Ink, 0.0016, 0.8);
    outline(D, circlePathFn(ctx, R), Math.max(0.0022, R * 0.008));
  }

  /* ---------- sieve plate: hexagonal areolae lattice inside a segmented rim ---------- */
  function drawSieve(D, R, o) {
    var ctx = D.ctx, r = D.R, ribs = o.ribs || 24, hr = o.hexR || 0.018, i, th;
    shadow(D, circlePathFn(ctx, R));
    fillCircle(D, 0, 0, R, r.Shell);
    var rIn = R * 0.91, seg = ribs, ticks = [];
    for (i = 0; i < seg; i++) {
      var a0 = i / seg * TAU, a1 = (i + 1) / seg * TAU;
      ctx.beginPath(); ctx.arc(0, 0, R, a0, a1); ctx.arc(0, 0, rIn, a1, a0, true); ctx.closePath();
      ctx.fillStyle = i % 2 ? r.A : r.B; ctx.fill();
      ticks.push([Math.cos(a0) * rIn, Math.sin(a0) * rIn, Math.cos(a0) * R, Math.sin(a0) * R]);
    }
    segStroke(D, ticks, r.Ink, 0.0013, 0.6);
    // faint radial ribs under the lattice
    var ribSegs = [];
    for (i = 0; i < ribs; i++) { th = i / ribs * TAU; ribSegs.push([Math.cos(th) * R * 0.13, Math.sin(th) * R * 0.13, Math.cos(th) * rIn, Math.sin(th) * rIn]); }
    segStroke(D, ribSegs, r.Ink, 0.0011, 0.3);
    // hexagonal areolae, pore colour by ring band so the pattern stays rotationally balanced
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, rIn, 0, TAU); ctx.clip();
    var dotsA = [], dotsB = [], areolae = 0;
    ctx.beginPath();
    var dx = Math.sqrt(3) * hr, dy = 1.5 * hr, row = 0;
    for (var y = -rIn; y <= rIn; y += dy, row++) {
      for (var x = -rIn + (row % 2 ? dx / 2 : 0); x <= rIn; x += dx) {
        var dist = Math.hypot(x, y);
        if (dist > rIn - hr * 0.4) continue;
        for (var k = 0; k < 6; k++) { var t = PI / 6 + k * PI / 3; var vx = x + hr * Math.cos(t), vy = y + hr * Math.sin(t); ctx[k ? 'lineTo' : 'moveTo'](vx, vy); }
        ctx.closePath();
        areolae++;
        pore(D, Math.floor(dist / (hr * 2.4)) % 2 ? dotsB : dotsA, x, y, hr * 0.3);
      }
    }
    ctx.globalAlpha = 0.75; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0011); ctx.stroke(); ctx.globalAlpha = 1;
    dotFill(D, dotsA, r.A); dotFill(D, dotsB, r.B);
    // hatch relief lower-right over the lattice
    for (var f = 0.35; f < 0.92; f += 0.06) { ctx.beginPath(); ctx.arc(0, 0, R * f, PI * 0.08, PI * 0.44); ctx.globalAlpha = 0.13; ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0016); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
    fillCircle(D, 0, 0, R * 0.13, r.B); ring(D, 0, 0, R * 0.13, r.Ink, 0.0018, 0.85);
    fillCircle(D, 0, 0, R * 0.05, r.A); ring(D, 0, 0, R * 0.05, r.Ink, 0.0012, 0.85);
    ring(D, 0, 0, rIn, r.Ink, 0.0016, 0.8);
    outline(D, circlePathFn(ctx, R), Math.max(0.0022, R * 0.008));
    return areolae;
  }

  /* ---------- chain colony: linked cells on a shallow arc, crossing setae, palindromic rim colours ---------- */
  function drawChain(D, len, cellH, n, bend) {
    var ctx = D.ctx, r = D.R, cellW = len / n, i, j;
    var centres = [];
    for (i = 0; i < n; i++) {
      var x = -len / 2 + cellW * (i + 0.5), u = x / (len / 2);
      centres.push({ x: x, y: bend * (u * u - 0.33), ang: Math.atan2(bend * 2 * u / (len / 2), 1) });
    }
    // setae from the cell corners, crossing between neighbours (Chaetoceros-like), behind the cells
    var setae = [], tips = [];
    centres.forEach(function (c) {
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sy) {
        var bx = c.x + sx * cellW * 0.42, by = c.y + sy * cellH * 0.46;
        var ex = bx + sx * 0.045, ey = by + sy * cellH * 0.36;
        setae.push([bx, by, ex, ey]); tips.push([ex, ey, 0.0048]);
      }); });
    });
    segStroke(D, setae, r.Ink, 0.0018, 0.8);
    dotFill(D, tips, r.A);
    centres.forEach(function (c, idx) {
      var rim = Math.abs(idx - (n - 1) / 2) % 2 < 1 ? r.B : r.A; // palindromic: mirrored cells share a colour
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.ang);
      var w = cellW * 0.94, h = cellH, cr = Math.min(w, h) * 0.16;
      ctx.save(); ctx.translate(0.01, 0.014); rrectPath(ctx, -w / 2, -h / 2, w, h, cr); ctx.globalAlpha = 0.15; ctx.fillStyle = '#000000'; ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
      rrectPath(ctx, -w / 2, -h / 2, w, h, cr); ctx.fillStyle = r.Shell; ctx.fill();
      rrectPath(ctx, -w / 2, -h / 2, w, h, cr); ctx.globalAlpha = 0.95; ctx.strokeStyle = rim; ctx.lineWidth = 0.013; ctx.stroke(); ctx.globalAlpha = 1;
      // transverse girdle bands + central band
      var bands = [];
      [-0.3, -0.12, 0.12, 0.3].forEach(function (f) { bands.push([-w / 2 + 0.008, h * f, w / 2 - 0.008, h * f]); });
      segStroke(D, bands, r.Ink, 0.0014, 0.72);
      ctx.globalAlpha = 0.52; ctx.fillStyle = rim === r.B ? r.A : r.B; ctx.fillRect(-w / 2 + 0.008, -h * 0.055, w - 0.016, h * 0.11); ctx.globalAlpha = 1;
      // vertical striae + pore grid
      var striae = [], dots = [];
      for (j = 0; j < 5; j++) {
        var sx2 = -w * 0.32 + w * 0.16 * j;
        striae.push([sx2, -h * 0.44, sx2, h * 0.44]);
        [-0.4, -0.27, -0.135, 0, 0.135, 0.27, 0.4].forEach(function (f) { pore(D, dots, sx2 + w * 0.08, h * f, 0.0058); });
      }
      segStroke(D, striae, r.Ink, 0.0012, 0.58);
      dotFill(D, dots, rim === r.B ? r.A : r.B);
      diamond(D, 0, 0, 0.012, rim);
      rrectPath(ctx, -w / 2, -h / 2, w, h, cr); ctx.strokeStyle = r.Ink; ctx.lineWidth = lw(D, 0.0026); ctx.stroke();
      ctx.restore();
    });
    // link bars between neighbouring cells
    var links = [];
    for (i = 0; i + 1 < n; i++) links.push([(centres[i].x + centres[i + 1].x) / 2, (centres[i].y + centres[i + 1].y) / 2 - cellH * 0.2, (centres[i].x + centres[i + 1].x) / 2, (centres[i].y + centres[i + 1].y) / 2 + cellH * 0.2]);
    segStroke(D, links, r.Ink, 0.002, 0.7);
    return setae.length;
  }

  /* ---------- girdle view: the drum from the side, horizontal bands, vertical ribs ---------- */
  function drawGirdle(D, len, h, ribs) {
    var ctx = D.ctx, r = D.R, i;
    function barrelPath() {
      var a = len / 2, b = h / 2, cr = h * 0.14;
      ctx.beginPath();
      ctx.moveTo(-a + cr, -b); ctx.quadraticCurveTo(0, -b * 1.09, a - cr, -b);
      ctx.quadraticCurveTo(a, -b, a, -b + cr); ctx.lineTo(a, b - cr);
      ctx.quadraticCurveTo(a, b, a - cr, b); ctx.quadraticCurveTo(0, b * 1.09, -a + cr, b);
      ctx.quadraticCurveTo(-a, b, -a, b - cr); ctx.lineTo(-a, -b + cr);
      ctx.quadraticCurveTo(-a, -b, -a + cr, -b); ctx.closePath();
    }
    shadow(D, barrelPath);
    barrelPath(); ctx.fillStyle = r.Shell; ctx.fill();
    ctx.save(); barrelPath(); ctx.clip();
    // valve bands top/bottom, girdle bands between
    ctx.fillStyle = r.B; ctx.fillRect(-len / 2, -h / 2 - 0.02, len, h * 0.17); ctx.fillRect(-len / 2, h * 0.33, len, h * 0.19);
    ctx.globalAlpha = 0.55; ctx.fillStyle = r.A; ctx.fillRect(-len / 2, -h * 0.11, len, h * 0.22); ctx.globalAlpha = 1;
    var bandLines = [], fineLines = [];
    [-0.33, -0.11, 0.11, 0.33].forEach(function (f) { bandLines.push([-len / 2, h * f, len / 2, h * f]); });
    [-0.44, -0.22, 0, 0.22, 0.44].forEach(function (f) { fineLines.push([-len / 2, h * f, len / 2, h * f]); });
    segStroke(D, fineLines, r.Ink, 0.0011, 0.35);
    segStroke(D, bandLines, r.Ink, 0.0016, 0.75);
    // vertical ribs, symmetric about the centre, every fourth stronger
    var ribSegs = [], strongSegs = [], dotsA = [], dotsB = [];
    for (i = 0; i < ribs; i++) {
      var x = -len * 0.47 + len * 0.94 * i / (ribs - 1);
      (i % 4 === 0 ? strongSegs : ribSegs).push([x, -h * 0.52, x, h * 0.52]);
      var rank = Math.round(Math.abs(i - (ribs - 1) / 2));
      [-0.465, -0.415, -0.3, -0.165, 0, 0.165, 0.3, 0.415, 0.465].forEach(function (f) {
        pore(D, rank % 4 === 0 ? dotsB : dotsA, x + len * 0.47 / ribs, h * f, 0.006);
      });
    }
    segStroke(D, ribSegs, r.Ink, 0.0013, 0.62);
    segStroke(D, strongSegs, r.Ink, 0.0022, 0.9);
    dotFill(D, dotsA, r.A); dotFill(D, dotsB, r.B);
    // hatch relief in both valve bands, mirrored
    var hatch = [];
    for (var hx = -len / 2; hx < len / 2; hx += 0.02) {
      hatch.push([hx, h * 0.36, hx + h * 0.14, h * 0.52]);
      hatch.push([hx, -h * 0.36, hx + h * 0.14, -h * 0.52]);
    }
    segStroke(D, hatch, r.Ink, 0.0012, 0.22);
    ctx.restore();
    // end caps + central nodules
    [-1, 1].forEach(function (sd) {
      segStroke(D, [[sd * len * 0.465, -h * 0.42, sd * len * 0.465, h * 0.42]], r.Ink, 0.002, 0.8);
      fillCircle(D, sd * len * 0.465, 0, 0.011, r.A); ring(D, sd * len * 0.465, 0, 0.011, r.Ink, 0.0012, 0.85);
    });
    diamond(D, 0, 0, 0.016, r.B);
    outline(D, barrelPath, 0.0032);
  }

  /* ---------- star colony: pennate cells radiating from a hub (Asterionella-like) ---------- */
  function drawStar(D, cells, cellLen, cellWid, rot) {
    var ctx = D.ctx, r = D.R, i;
    for (i = 0; i < cells; i++) {
      ctx.save(); ctx.rotate(rot + i / cells * TAU); ctx.translate(cellLen * 0.52, 0);
      drawPennate(D, cellLen, cellWid, { striaePos: 13, detail: false, swap: i % 2 === 1 });
      ctx.restore();
    }
    var hub = cellLen * 0.2;
    fillCircle(D, 0, 0, hub, r.B); ring(D, 0, 0, hub, r.Ink, 0.0024, 0.9);
    var dots = [];
    for (i = 0; i < cells; i++) { var th = rot + (i + 0.5) / cells * TAU; pore(D, dots, Math.cos(th) * hub * 0.68, Math.sin(th) * hub * 0.68, 0.007); }
    dotFill(D, dots, r.A);
    fillCircle(D, 0, 0, hub * 0.38, r.A); ring(D, 0, 0, hub * 0.38, r.Ink, 0.0014, 0.85);
  }

  /* ---------- fossil bed: smaller specimens in sediment strata, Poisson-ish placement ---------- */
  function drawFossilBed(D, rng) {
    var ctx = D.ctx, r = D.R, PW = D.PW, PH = D.PH, i;
    // sediment strata: wavy bands across the whole frame
    var bandH = 0.13, bi = 0;
    for (var y0 = -bandH; y0 < PH + bandH; y0 += bandH, bi++) {
      ctx.beginPath(); ctx.moveTo(0, y0 * D.S);
      for (var x = 0; x <= PW + 0.06; x += 0.06) ctx.lineTo(x * D.S, (y0 + Math.sin(x * 4.1 + bi * 1.7) * 0.01) * D.S);
      ctx.lineTo(PW * D.S, (y0 + bandH) * D.S); ctx.lineTo(0, (y0 + bandH) * D.S); ctx.closePath();
      ctx.globalAlpha = bi % 2 ? 0.15 : 0.09; ctx.fillStyle = bi % 3 === 0 ? r.A : bi % 3 === 1 ? r.Ink : r.B; ctx.fill();
    }
    ctx.globalAlpha = 1;
    // jittered grid of specimens filling the frame; edge and corner specimens are cropped by it.
    // One larger specimen near the centre. Slight overlaps read as a fossil bed, drawn in grid order.
    var cols = Math.max(3, Math.round(PW / 0.36)), rows = Math.max(3, Math.round(PH / 0.36));
    var placed = [], ci = Math.floor(cols / 2), ri = Math.floor(rows / 2);
    for (var gy = 0; gy < rows; gy++) for (var gx = 0; gx < cols; gx++) {
      var centre = gx === ci && gy === ri;
      placed.push({
        x: (gx + 0.5) * PW / cols + rng.range(-0.045, 0.045),
        y: (gy + 0.5) * PH / rows + rng.range(-0.045, 0.045),
        rad: centre ? rng.range(0.19, 0.215) : rng.range(0.135, 0.185), centre: centre
      });
    }
    var kinds = ['centric', 'pennate', 'triangle', 'centric', 'pennate', 'crescent', 'centric', 'triangle', 'pennate', 'centric', 'pennate', 'triangle'];
    var k0 = Math.floor(rng() * kinds.length);
    placed.forEach(function (p, idx) {
      var kind = p.centre ? 'centric' : kinds[(k0 + idx) % kinds.length], ang = rng.range(0, TAU), swap = idx % 2 === 1;
      if (kind === 'centric') place(D, p.x, p.y, 0, function () { drawCentric(D, p.rad, { ribs: 28, rows: 6, detail: false, swap: swap, spines: p.centre ? 14 : 0, spineLen: p.rad * 0.12 }); });
      else if (kind === 'pennate') place(D, p.x, p.y, ang, function () { drawPennate(D, p.rad * 2.3, p.rad * 1.0, { striaePos: 18, detail: false, swap: swap }); });
      else if (kind === 'triangle') place(D, p.x, p.y, ang, function () { drawTriangle(D, p.rad, { ribs: 27, detail: false, swap: swap }); });
      else place(D, p.x, p.y, ang, function () { drawCrescent(D, p.rad * 1.1, { ribs: 21, detail: false, swap: swap }); });
    });
    // shell fragments: arc shards with rib ticks, anywhere including cropped at the edges
    D.counting = false;
    for (var frags = 0; frags < 9; frags++) {
      var fx = rng.range(0, PW), fy = rng.range(0, PH), fr2 = rng.range(0.04, 0.075);
      var a0 = rng.range(0, TAU), sweep = rng.range(1.4, 2.4);
      (function (fx, fy, fr2, a0, sweep, frags) {
        place(D, fx, fy, 0, function () {
          ctx.beginPath(); ctx.arc(0, 0, fr2, a0, a0 + sweep);
          ctx.globalAlpha = 0.9; ctx.strokeStyle = frags % 2 ? r.A : r.B; ctx.lineWidth = 0.011; ctx.stroke(); ctx.globalAlpha = 1;
          var ticks = [];
          for (var k = 0; k <= 6; k++) { var th = a0 + sweep * k / 6; ticks.push([Math.cos(th) * (fr2 - 0.01), Math.sin(th) * (fr2 - 0.01), Math.cos(th) * (fr2 + 0.01), Math.sin(th) * (fr2 + 0.01)]); }
          segStroke(D, ticks, r.Ink, 0.0014, 0.7);
        });
      })(fx, fy, fr2, a0, sweep, frags);
    }
    D.counting = true;
    return placed.length;
  }

  /* ---------- ground, reticle, plate furniture ---------- */
  function drawGround(D, rng) {
    var ctx = D.ctx, r = D.R, W = D.W, H = D.H, S = D.S, PW = D.PW, PH = D.PH, i;
    ctx.fillStyle = r.G; ctx.fillRect(0, 0, W, H);
    // sediment strata: tonal bands running the full width, edge to edge
    var bandH = 0.115, bi = 0, sAlpha = r.mode === 'Obsidian Field' ? 0.16 : 0.11;
    for (var y0 = -bandH; y0 < PH + bandH; y0 += bandH, bi++) {
      ctx.beginPath(); ctx.moveTo(0, y0 * S);
      for (var x = 0; x <= PW + 0.06; x += 0.06) ctx.lineTo(x * S, (y0 + Math.sin(x * 4.1 + bi * 1.7) * 0.009) * S);
      ctx.lineTo(W, (y0 + bandH) * S); ctx.lineTo(0, (y0 + bandH) * S); ctx.closePath();
      ctx.globalAlpha = bi % 2 ? sAlpha : sAlpha * 0.55;
      ctx.fillStyle = bi % 3 === 0 ? r.A : bi % 3 === 1 ? r.Ink : r.B; ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (r.mode === 'Chroma Field') { // broad tonal rings behind the specimen, past the frame
      for (var f = 0.2; f < 1.1; f += 0.09) { ctx.beginPath(); ctx.arc(W / 2, H / 2, S * f, 0, TAU); ctx.globalAlpha = 0.055; ctx.strokeStyle = r.Ink; ctx.lineWidth = S * 0.02; ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    // engraved diagonal hatch over the whole plate, corner to corner
    ctx.beginPath();
    for (var d = -PH; d < PW; d += 0.045) { ctx.moveTo(d * S, 0); ctx.lineTo((d + PH) * S, H); }
    ctx.globalAlpha = r.mode === 'Paper Plate' ? 0.17 : 0.22; ctx.strokeStyle = r.Ink;
    ctx.lineWidth = Math.max(1, S * 0.0042); ctx.stroke(); ctx.globalAlpha = 1;
    // areolae pore-dot field on an offset grid, reaching every edge
    var dotsA = [], dotsB = [], row = 0;
    for (var gy = 0.045; gy < PH; gy += 0.09, row++)
      for (var gx = 0.045 + (row % 2 ? 0.045 : 0); gx < PW; gx += 0.09)
        (row % 2 ? dotsB : dotsA).push([gx, gy, 0.0062]);
    place(D, 0, 0, 0, function () { dotFill(D, dotsA, r.A, 0.38); dotFill(D, dotsB, r.B, 0.38); });
    // sediment / dust stipple
    var stip = [[], [], []];
    for (i = 0; i < 700; i++) stip[i % 3].push([rng() * PW, rng() * PH, rng.range(0.0011, 0.0027)]);
    place(D, 0, 0, 0, function () {
      dotFill(D, stip[0], r.Ink, r.mode === 'Obsidian Field' ? 0.3 : 0.12);
      dotFill(D, stip[1], r.A, 0.16); dotFill(D, stip[2], r.B, 0.14);
    });
    // microscope reticle: concentric rings expanding past the frame, degree ticks, full crosshair
    var cx = PW / 2, cy = PH / 2, diag = Math.hypot(PW, PH) / 2;
    place(D, cx, cy, 0, function () {
      for (var rr = 0.18; rr < diag + 0.09; rr += 0.09) ring(D, 0, 0, rr, r.Ink, 0.0016, 0.17);
      var ticks = [];
      for (i = 0; i < 72; i++) { var th = i / 72 * TAU, l = i % 18 === 0 ? 0.03 : i % 6 === 0 ? 0.02 : 0.011; ticks.push([Math.cos(th) * (0.63 - l), Math.sin(th) * (0.63 - l), Math.cos(th) * 0.63, Math.sin(th) * 0.63]); }
      segStroke(D, ticks, r.Ink, 0.0014, 0.32);
    });
    ctx.beginPath();
    ctx.moveTo(0, cy * S); ctx.lineTo(W, cy * S);
    ctx.moveTo(cx * S, 0); ctx.lineTo(cx * S, H);
    ctx.globalAlpha = 0.16; ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.0018); ctx.stroke(); ctx.globalAlpha = 1;
  }

  function drawFurniture(D, palette, rng) {
    var ctx = D.ctx, r = D.R, W = D.W, H = D.H, S = D.S, i;
    // microscope-stage ruler ticks flush to all four edges, over the artwork
    ctx.beginPath();
    for (var x = 0.025; x * S < W; x += 0.05) {
      var l = Math.round(x / 0.05) % 5 === 0 ? 0.062 : 0.04;
      ctx.moveTo(x * S, 0); ctx.lineTo(x * S, l * S);
      ctx.moveTo(x * S, H); ctx.lineTo(x * S, H - l * S);
    }
    for (var y = 0.025; y * S < H; y += 0.05) {
      var l2 = Math.round(y / 0.05) % 5 === 0 ? 0.062 : 0.04;
      ctx.moveTo(0, y * S); ctx.lineTo(l2 * S, y * S);
      ctx.moveTo(W, y * S); ctx.lineTo(W - l2 * S, y * S);
    }
    ctx.globalAlpha = 0.5; ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.0035); ctx.stroke(); ctx.globalAlpha = 1;
    // corner diamonds sitting on the frame corners
    [[0.02, 0.02, r.A], [1, 0.02, r.B], [0.02, 1, r.B], [1, 1, r.A]].forEach(function (c) {
      var x = c[0] === 1 ? W - 0.02 * S : c[0] * S, y = c[1] === 1 ? H - 0.02 * S : c[1] * S, d = 0.011 * S;
      ctx.beginPath(); ctx.moveTo(x, y - d); ctx.lineTo(x + d * 0.72, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d * 0.72, y); ctx.closePath();
      ctx.fillStyle = c[2]; ctx.fill(); ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.0012); ctx.stroke();
    });
    // bottom-edge overlay plaque: scale bar left, caption centre, printer's key right — flush to the edge
    var plH = 0.042 * S;
    ctx.globalAlpha = 0.88; ctx.fillStyle = r.G; ctx.fillRect(0, H - plH, W, plH); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(0, H - plH); ctx.lineTo(W, H - plH);
    ctx.globalAlpha = 0.65; ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.0018); ctx.stroke(); ctx.globalAlpha = 1;
    var sbx = 0.022 * S, sby = H - 0.016 * S, sbw = 0.15 * S, sbh = Math.max(3, S * 0.009);
    for (i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? r.A : r.Ink; ctx.fillRect(sbx + sbw * i / 5, sby, sbw / 5, sbh); }
    ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.001); ctx.strokeRect(sbx, sby, sbw, sbh);
    ctx.beginPath();
    for (i = 0; i <= 10; i++) { ctx.moveTo(sbx + sbw * i / 10, sby - (i % 5 === 0 ? 0.008 : 0.0045) * S); ctx.lineTo(sbx + sbw * i / 10, sby); }
    ctx.globalAlpha = 0.7; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.font = '600 ' + Math.max(9, Math.round(S * 0.0145)) + 'px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = r.Ink;
    ctx.fillText('10 \u00b5m', sbx, sby - 0.009 * S);
    var roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][Math.floor(rng() * 12)];
    var fig = 1 + Math.floor(rng() * 24), mag = [200, 400, 600, 1000][Math.floor(rng() * 4)];
    ctx.font = '600 ' + Math.max(10, Math.round(S * 0.017)) + 'px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PL. ' + roman + '  \u00b7  FIG. ' + fig + '  \u00b7  \u00d7' + mag, W / 2, H - plH / 2);
    var swW = S * 0.03, swH = Math.max(4, S * 0.015), kx = W - 0.022 * S - swW * palette.length, ky = H - plH / 2 - swH / 2;
    palette.forEach(function (c, q) { ctx.fillStyle = c; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = r.Ink; ctx.lineWidth = Math.max(1, S * 0.0012);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * palette.length) + 1, Math.round(swH) + 1);
  }

  /* smaller specimens cropped by the frame: four corners, plus the long-edge midpoints when asked.
     Drawn under the hero, so the hero overlaps their inner edges; never counted in the Specimen trait. */
  function fieldSpecimens(D, rng, withMid) {
    var PW = D.PW, PH = D.PH, land = PW >= PH, k0 = Math.floor(rng() * 4);
    var kinds = ['centric', 'pennate', 'triangle', 'crescent'];
    D.counting = false;
    function one(x, y, rad, kind, swap) {
      var ang = Math.atan2(y - PH / 2, x - PW / 2);
      if (kind === 'centric') place(D, x, y, 0, function () { drawCentric(D, rad, { ribs: 24, rows: 5, detail: false, swap: swap, spines: 12, spineLen: rad * 0.14 }); });
      else if (kind === 'pennate') place(D, x, y, ang, function () { drawPennate(D, rad * 2.3, rad * 0.95, { striaePos: 16, detail: false, swap: swap }); });
      else if (kind === 'triangle') place(D, x, y, ang, function () { drawTriangle(D, rad, { ribs: 27, detail: false, swap: swap }); });
      else place(D, x, y, ang + PI, function () { drawCrescent(D, rad * 1.15, { ribs: 21, detail: false, swap: swap }); });
    }
    [[0, 0], [PW, 0], [PW, PH], [0, PH]].forEach(function (c, idx) {
      one(c[0], c[1], rng.range(0.115, 0.145), kinds[(k0 + idx) % 4], idx % 2 === 1);
    });
    if (withMid) {
      var mids = land ? [[0, PH / 2], [PW, PH / 2]] : [[PW / 2, 0], [PW / 2, PH]];
      mids.forEach(function (c, idx) {
        one(c[0], c[1], rng.range(0.16, 0.2), idx ? 'pennate' : 'centric', idx === 1);
      });
    }
    D.counting = true;
  }

  /* ---------- render ---------- */
  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f4efe4', '#1b1b1b', '#f2c230', '#d6432f', '#8c9aa6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern || FAMILIES[i].name === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;
    var R = roles(palette, rng), PW = W / S, PH = H / S;
    var D = { ctx: ctx, W: W, H: H, S: S, PW: PW, PH: PH, R: R, pores: 0, counting: true, specText: null };
    var cx = PW / 2, cy = PH / 2, land = PW >= PH, longDim = Math.max(PW, PH), axis = land ? 0 : PI / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    drawGround(D, rng);
    // field specimens under the hero: corners always, long-edge midpoints too except where the
    // hero itself runs cropped along the long axis (pennate flankers, chain, girdle) or is the field (fossil)
    var fieldMode = fam.id === 'fossil-bed' ? 'none'
      : (fam.id === 'pennate-valve' || fam.id === 'chain-colony' || fam.id === 'girdle-view') ? 'corners' : 'mid';
    if (fieldMode !== 'none') fieldSpecimens(D, rng, fieldMode === 'mid');

    if (fam.id === 'centric-disc') {
      var Rc = rng.range(0.575, 0.605), ribsC = rng.pick([36, 40, 44, 48, 52, 56, 60]);
      place(D, cx, cy, rng.range(0, TAU), function () { drawCentric(D, Rc, { ribs: ribsC, rows: 11, spines: ribsC / 2, spineLen: Rc * rng.range(0.07, 0.1) }); });
      D.specText = function () { return ribsC + ' Ribs · ' + fmt(D.pores) + ' Pores · ' + (ribsC / 2) + ' Processes'; };
    } else if (fam.id === 'pennate-valve') {
      var lenP = longDim * rng.range(1.04, 1.1), widP = rng.range(0.4, 0.46), posP = Math.round(rng.pick([36, 40, 44, 48]) * clamp(lenP, 1, 1.55));
      var striaeP = 0, tiltP = rng.range(-0.05, 0.05);
      // flanking valves first (not counted), cropped by the short-axis edges
      D.counting = false;
      [-1, 1].forEach(function (sd) {
        var off = sd * rng.range(0.37, 0.4), along = -sd * rng.range(0.04, 0.1);
        place(D, cx + (land ? along : off), cy + (land ? off : along), axis + tiltP + sd * 0.035, function () {
          drawPennate(D, longDim * 0.98, rng.range(0.29, 0.33), { striaePos: 24, detail: false, swap: sd > 0 });
        });
      });
      D.counting = true;
      place(D, cx, cy, axis + tiltP, function () { striaeP = drawPennate(D, lenP, widP, { striaePos: posP }); });
      D.specText = function () { return striaeP + ' Striae · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'radiolarian') {
      var Rr = rng.range(0.495, 0.515), beams = rng.pick([16, 20, 24]), spinesR = rng.pick([24, 30, 36]);
      place(D, cx, cy, rng.range(0, TAU), function () { drawRadiolarian(D, Rr, { beams: beams, spines: spinesR }); });
      D.specText = function () { return beams + ' Beams · 3 Shells · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'chain-colony') {
      var lenCh = longDim * rng.range(1.05, 1.12), nCh = clamp(Math.round(lenCh / 0.19), 5, 11), cellH = rng.range(0.62, 0.68), bend = rng.range(0.02, 0.045) * (rng() < 0.5 ? 1 : -1), setae = 0;
      place(D, cx, cy, axis, function () { setae = drawChain(D, lenCh, cellH, nCh, bend); });
      D.specText = function () { return nCh + ' Cells · ' + setae + ' Setae · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'triangle-form') {
      var Rt = rng.range(0.545, 0.575), ribsT = rng.pick([36, 45, 54, 63]);
      place(D, cx, cy + 0.012, rng.pick([0, TAU / 3, 2 * TAU / 3]) + rng.range(-0.05, 0.05), function () { drawTriangle(D, Rt, { ribs: ribsT }); });
      D.specText = function () { return ribsT + ' Ribs · ' + fmt(D.pores) + ' Pores · 3 Corner Processes'; };
    } else if (fam.id === 'crescent-form') {
      var Rcr = rng.range(0.6, 0.63), ribsCr = rng.pick([33, 37, 41]);
      place(D, cx + (land ? Rcr * 0.2 : 0), cy + (land ? 0 : Rcr * 0.2), land ? 0 : PI / 2, function () { drawCrescent(D, Rcr, { ribs: ribsCr }); });
      // smaller companion crescent nested in the hollow, same orientation, accents swapped (not counted)
      D.counting = false;
      place(D, cx + (land ? 0.24 : 0), cy + (land ? 0 : 0.24), land ? 0 : PI / 2, function () { drawCrescent(D, Rcr * 0.55, { ribs: 25, detail: false, swap: true }); });
      D.counting = true;
      D.specText = function () { return ribsCr + ' Ribs · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'spined-sphere') {
      var Rs = rng.range(0.43, 0.45), ribsS = rng.pick([36, 40, 44, 48]), spinesS = rng.pick([24, 28, 32, 36]), spineLen = rng.range(0.15, 0.17);
      place(D, cx, cy, rng.range(0, TAU), function () {
        // long barbed spines behind a centric shell
        var tips = [], barbs = [];
        for (var k = 0; k < spinesS; k++) {
          var th = k / spinesS * TAU, ux = Math.cos(th), uy = Math.sin(th), px = -uy, py = ux, bw = Rs * 0.045;
          ctx.beginPath(); ctx.moveTo(ux * Rs * 0.92 + px * bw, uy * Rs * 0.92 + py * bw);
          ctx.lineTo(ux * (Rs + spineLen), uy * (Rs + spineLen)); ctx.lineTo(ux * Rs * 0.92 - px * bw, uy * Rs * 0.92 - py * bw); ctx.closePath();
          ctx.fillStyle = R.B; ctx.fill(); ctx.globalAlpha = 0.55; ctx.strokeStyle = R.Ink; ctx.lineWidth = lw(D, 0.0012); ctx.stroke(); ctx.globalAlpha = 1;
          tips.push([ux * (Rs + spineLen), uy * (Rs + spineLen), 0.005]);
          [0.45, 0.68].forEach(function (f) {
            var bx = ux * (Rs + spineLen * f), by = uy * (Rs + spineLen * f);
            barbs.push([bx, by, bx + (px * 0.6 - ux * 0.35) * 0.028, by + (py * 0.6 - uy * 0.35) * 0.028]);
            barbs.push([bx, by, bx + (-px * 0.6 - ux * 0.35) * 0.028, by + (-py * 0.6 - uy * 0.35) * 0.028]);
          });
        }
        segStroke(D, barbs, R.Ink, 0.0013, 0.75);
        dotFill(D, tips, R.A);
        drawCentric(D, Rs, { ribs: ribsS, rows: 10 });
      });
      D.specText = function () { return spinesS + ' Spines · ' + ribsS + ' Ribs · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'sieve-plate') {
      var Rsv = rng.range(0.565, 0.595), ribsSv = rng.pick([20, 24, 28]), hexR = rng.range(0.021, 0.024), areolae = 0;
      place(D, cx, cy, rng.range(0, TAU), function () { areolae = drawSieve(D, Rsv, { ribs: ribsSv, hexR: hexR }); });
      D.specText = function () { return fmt(areolae) + ' Areolae · ' + ribsSv + ' Ribs'; };
    } else if (fam.id === 'girdle-view') {
      var lenG = longDim * rng.range(1.05, 1.1), hG = rng.range(0.86, 0.91), ribsG = Math.round(rng.pick([44, 52, 60, 68]) * clamp(lenG, 0.95, 1.6));
      place(D, cx, cy, axis, function () { drawGirdle(D, lenG, hG, ribsG); });
      D.specText = function () { return ribsG + ' Ribs · 5 Bands · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'twin-valves') {
      var Rtw = rng.range(0.42, 0.46), ribsTw = rng.pick([36, 40, 44]), offTw = longDim * 0.31;
      place(D, cx, cy, axis + (land ? -0.13 : 0.13), function () {
        // girdle connectors between the separated valves
        var conn = [];
        [-0.62, -0.25, 0.25, 0.62].forEach(function (f) {
          conn.push([-offTw, f * Rtw * 1.35, offTw, -f * Rtw * 1.35]);
        });
        ctx.save(); ctx.setLineDash([0.012, 0.009]); segStroke(D, conn, R.Ink, 0.0016, 0.55); ctx.restore();
        ctx.save(); ctx.translate(-offTw, 0.06); drawCentric(D, Rtw, { ribs: ribsTw, rows: 9, swap: true, spines: ribsTw / 2, spineLen: Rtw * 0.08 }); ctx.restore();
        ctx.save(); ctx.translate(offTw, -0.06); drawCentric(D, Rtw, { ribs: ribsTw, rows: 9, spines: ribsTw / 2, spineLen: Rtw * 0.08 }); ctx.restore();
      });
      D.specText = function () { return '2 Valves · ' + (ribsTw * 2) + ' Ribs · ' + fmt(D.pores) + ' Pores'; };
    } else if (fam.id === 'star-colony') {
      var cells = rng.pick([10, 12, 14]), cellLen = rng.range(0.575, 0.615), cellWid = rng.range(0.105, 0.12);
      place(D, cx, cy, 0, function () { drawStar(D, cells, cellLen, cellWid, rng.range(0, TAU)); });
      D.specText = function () { return cells + ' Cells · ' + fmt(D.pores) + ' Pores'; };
    } else { // fossil-bed
      var specimens = drawFossilBed(D, rng);
      D.specText = function () { return specimens + ' Specimens · ' + fmt(D.pores) + ' Pores'; };
    }

    drawFurniture(D, palette, rng);
    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: R.G,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Ground', value: R.mode },
        { name: 'Specimen', value: D.specText ? D.specText() : fmt(D.pores) + ' Pores' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['diatoma'] = {
    id: 'diatoma', name: 'DIATOMA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
