// PERSPEKT — museum-gallery neo-Bauhaus optical perspective poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 6 of 8 spun out of KAPSULA's Perspektiva Grid family (KAPSULA, TOTEMA, RONDA, SERPENTA,
// SPANDRA and MONOLITA are unchanged). Pure flat screenprint geometry on Canvas 2D: exact one-point projective,
// oblique and isometric vector quads / trapezoids / facets painted back-to-front with a hairline same-colour edge
// seal (no anti-aliasing cracks between adjacent quads), every face (top / left / right / floor / wall / sky) a
// hard-edged flat palette ink. No gradients, blur, shadows, fog or text. A monumental poster panel (~85–88% of the
// 18 Dec 2026 full-canvas retrofit: the composition bleeds edge to edge — backdrop colour fields, nearest
// corridor/tunnel/stepwell frames cropped by the canvas, brick courses and converging floor seams carry variation
// to every edge; the printer's colour key (every palette colour) overlays the artwork bottom-right, with grain.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Vanishing Corridor [vanishing-corridor]   Iso Slabs [iso-slabs]             Stairwell Fold [stairwell-fold]
//   Ribbon Tunnel [ribbon-tunnel]             Perspective Check [perspective-check]
//   Portal Frames [portal-frames]             Horizon Runway [horizon-runway]
//   Penrose Tribar [penrose-tribar]   Stepwell Pit [stepwell-pit]
//   Two-Point Facade [two-point-facade]   Cube Cluster [cube-cluster]
//   Spiral Stairwell [spiral-stairwell]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Projection (real seeded parameters, e.g. "1-Point · 9 Bays · Off-Centre Aperture · Ribbed Frames").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'vanishing-corridor', name: 'Vanishing Corridor', w: 5 },
    { id: 'iso-slabs', name: 'Iso Slabs', w: 5 },
    { id: 'stairwell-fold', name: 'Stairwell Fold', w: 5 },
    { id: 'ribbon-tunnel', name: 'Ribbon Tunnel', w: 5 },
    { id: 'perspective-check', name: 'Perspective Check', w: 5 },
    { id: 'portal-frames', name: 'Portal Frames', w: 5 },
    { id: 'horizon-runway', name: 'Horizon Runway', w: 5 },
    { id: 'penrose-tribar', name: 'Penrose Tribar', w: 5 },
    { id: 'stepwell-pit', name: 'Stepwell Pit', w: 5 },
    { id: 'two-point-facade', name: 'Two-Point Facade', w: 5 },
    { id: 'cube-cluster', name: 'Cube Cluster', w: 5 },
    { id: 'spiral-stairwell', name: 'Spiral Stairwell', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function pickA(rng, a) { return a[Math.min(a.length - 1, Math.floor(rng() * a.length))]; }
  function hexRgb(h) {
    h = String(h).replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) {
    var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
  }
  function uniqCols(palette) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    return cols;
  }

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground, chromaHex) {
    var cols = uniqCols(palette);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : ground === 'chroma' ? (cols.filter(function (c) { return c.hex === chromaHex; })[0] || byL[byL.length - 1]) : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var usage = new Map();
    inks.forEach(function (c) { usage.set(c, 0); });
    usage.set(G, 0);
    function find(h) { for (var i = 0; i < cols.length; i++) if (cols[i].hex === h) return cols[i]; return null; }
    function pick(excl, opts) {
      opts = opts || {};
      var ex = (excl || []).map(function (e) { return typeof e === 'string' ? find(e) : e; }).filter(Boolean);
      var pool = (opts.allowGround ? inks.concat([G]) : inks).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.concat([G]).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.slice();
      var best = null, bs = -1e9;
      pool.forEach(function (c) {
        var md = 255;
        ex.forEach(function (e) { md = Math.min(md, cdist(c.rgb, e.rgb)); });
        var s = Math.min(md, 70) / 70 * 2.2 - usage.get(c) * 0.55 + rng() * 0.9;
        if (s > bs) { bs = s; best = c; }
      });
      usage.set(best, usage.get(best) + 1);
      return best.hex;
    }
    // ink sequence ordered by hue then luminance (for rainbow fan bands)
    function hue(c) {
      var r = c.rgb[0] / 255, g = c.rgb[1] / 255, b = c.rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (d < 0.06) return 7 + c.l / 255;
      var h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return h;
    }
    var spectrum = cols.slice().sort(function (a, b) { return hue(a) - hue(b); }).map(function (c) { return c.hex; });
    return { cols: cols, G: G.hex, inks: inks, K: K.hex, pick: pick, spectrum: spectrum, dark: byL[0].hex, light: byL[byL.length - 1].hex, dist: function (a, b) { return cdist(hexRgb(a), hexRgb(b)); } };
  }
  function chromaCandidate(palette) {
    var cols = uniqCols(palette);
    if (cols.length < 3) return null;
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; }), best = null, bv = 0;
    cols.forEach(function (c) {
      if (c === byL[0] || c === byL[byL.length - 1] || c.l < 55 || c.l > 225) return;
      var mx = Math.max.apply(null, c.rgb), mi = Math.min.apply(null, c.rgb), viv = mx ? (mx - mi) / mx * (mx / 255) : 0;
      var far = cols.filter(function (o) { return o !== c && cdist(o.rgb, c.rgb) >= 60; }).length;
      if (viv >= 0.45 && far >= 2 && viv > bv) { bv = viv; best = c; }
    });
    return best ? best.hex : null;
  }


  /* ---------- flat projective geometry ---------- */
  function Prim(ctx) {
    var g = { ctx: ctx, bg: '#000000' };
    function snap(x, y, w, h) { var X = Math.round(x), Y = Math.round(y); return [X, Y, Math.round(x + w) - X, Math.round(y + h) - Y]; }
    g.rect = function (x, y, w, h, c) { var s = snap(x, y, w, h); if (s[2] <= 0 || s[3] <= 0) return; ctx.fillStyle = c; ctx.fillRect(s[0], s[1], s[2], s[3]); };
    g.trace = function (p) { ctx.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]); ctx.closePath(); };
    // flat polygon + 1px same-colour edge seal: later (nearer) faces overlap earlier ones by half a pixel, so
    // adjacent quads never show a background crack.
    g.poly = function (p, c) {
      if (!p || p.length < 3) return;
      ctx.beginPath(); g.trace(p); ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.stroke();
    };
    g.holed = function (outer, hole, c) {
      ctx.beginPath(); g.trace(outer); g.trace(hole.slice().reverse()); ctx.fillStyle = c; ctx.fill('evenodd');
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.lineJoin = 'round'; ctx.beginPath(); g.trace(outer); ctx.stroke(); ctx.beginPath(); g.trace(hole); ctx.stroke();
    };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.clipRect = function (x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); };
    g.clipPoly = function (p) { ctx.save(); ctx.beginPath(); g.trace(p); ctx.clip(); };
    g.unclip = function () { ctx.restore(); };
    return g;
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function hash2(i, j, s) { var h = Math.imul(i | 0, 374761393) ^ Math.imul(j | 0, 668265263) ^ s; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function arcPts(cx, cy, r, a0, a1, n) { var p = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
  // free-standing projected block: front face + the side face that faces the vanishing point (+ top below eye level)
  function block(g, Pj, Vx, X0, X1, Yt, z, d, front, side, top) {
    var fl = Pj(X0, 0, z), fr = Pj(X1, 0, z), tl = Pj(X0, Yt, z), tr = Pj(X1, Yt, z);
    if (Vx > fr[0]) g.poly([fr, tr, Pj(X1, Yt, z + d), Pj(X1, 0, z + d)], side);
    if (Vx < fl[0]) g.poly([fl, tl, Pj(X0, Yt, z + d), Pj(X0, 0, z + d)], side);
    if (Yt < 1 && top) g.poly([tl, tr, Pj(X1, Yt, z + d), Pj(X0, Yt, z + d)], top);
    g.poly([fl, fr, tr, tl], front);
  }
  // fan a convex polygon to its centre V, each wedge coloured by its edge direction (top / right / bottom / left)
  function facetFan(g, pts, V, cols) {
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], mx = (a[0] + b[0]) / 2 - V[0], my = (a[1] + b[1]) / 2 - V[1];
      var ang = Math.atan2(my, mx), k = Math.round(((ang + PI * 2.5) % TAU) / HP) % 4; // 0 top, 1 right, 2 bottom, 3 left
      g.poly([a, b, V], cols[k]);
    }
  }

  /* ---------- full-bleed backdrop field (18 Dec 2026 retrofit) ----------
     Sky/wall families stand on a seeded Bauhaus colour field (vertical slab,
     top-cropped disc, or stepped blocks) plus a counterweight block on the
     opposite side, so the ground itself bleeds with variation to every edge. */
  function field(g, C, rng, B, sky, excl) {
    g.rect(B.x, B.y, B.w, B.h, sky);
    var ex = [sky].concat(excl || []);
    function toneNot(extra) {
      var pool = C.cols.filter(function (c) { return ex.concat(extra).indexOf(c.hex) < 0; });
      if (!pool.length) pool = C.cols.filter(function (c) { return c.hex !== sky && extra.indexOf(c.hex) < 0; });
      if (!pool.length) pool = C.cols.filter(function (c) { return c.hex !== sky; });
      return pool.length ? pool[rng.int(0, pool.length - 1)].hex : sky;
    }
    var tone = toneNot([]), tone2 = toneNot([tone]);
    var mode = pickA(rng, ['Slab', 'Disc', 'Steps']), mn = Math.min(B.w, B.h), left = rng() < 0.5;
    if (mode === 'Slab') {
      var w = B.w * rng.range(0.3, 0.52);
      g.rect(left ? B.x : B.x + B.w - w, B.y, w, B.h * rng.range(0.58, 0.8), tone);
    } else if (mode === 'Disc') {
      var r = mn * rng.range(0.2, 0.3);
      g.disc(B.x + B.w * (left ? rng.range(0.18, 0.4) : rng.range(0.6, 0.82)), B.y + r * rng.range(0.25, 0.5), r, tone);
    } else {
      var w1 = B.w * rng.range(0.42, 0.68);
      g.rect(left ? B.x : B.x + B.w - w1, B.y, w1, B.h * rng.range(0.34, 0.55), tone);
    }
    // counterweight blocks low on both sides, staggered heights
    var tone3 = toneNot([tone, tone2]);
    var wl = B.w * rng.range(0.2, 0.34), yl = B.y + B.h * rng.range(left ? 0.5 : 0.42, left ? 0.62 : 0.54);
    var wr = B.w * rng.range(0.2, 0.34), yr = B.y + B.h * rng.range(left ? 0.42 : 0.5, left ? 0.54 : 0.62);
    g.rect(B.x, yl, wl, B.y + B.h - yl, left ? tone2 : tone3);
    g.rect(B.x + B.w - wr, yr, wr, B.y + B.h - yr, left ? tone3 : tone2);
    return tone;
  }

  /* ================= families ================= */

  // 1. Vanishing Corridor — one-point hallway of foreshortened floor / ceiling / wall bays onto a focal aperture
  function famCorridor(g, C, rng, B, S) {
    var off = rng() < 0.55, fx = off ? pickA(rng, [0.32, 0.38, 0.62, 0.68]) + rng.range(-0.03, 0.03) : 0.5;
    var fy = off && rng() < 0.4 ? pickA(rng, [0.4, 0.6]) : rng.range(0.46, 0.54);
    var V = [B.x + B.w * fx, B.y + B.h * fy], N = rng.int(6, 11), kB = rng.range(0.13, 0.24), i;
    var sc = []; for (i = 0; i <= N; i++) sc.push(1 / (1 + i * (1 / kB - 1) / N));
    // full-bleed: the nearest bay is cropped by the canvas edge (camera inside the
    // corridor); the second bay's frame lands just inside every edge
    var dx = B.w * rng.range(0.004, 0.016), dy = B.h * rng.range(0.004, 0.016), s1 = sc[1];
    var X0 = V[0] + (B.x + dx - V[0]) / s1, X1 = V[0] + (B.x + B.w - dx - V[0]) / s1;
    var Y0 = V[1] + (B.y + dy - V[1]) / s1, Y1 = V[1] + (B.y + B.h - dy - V[1]) / s1;
    function fr(s) { return [V[0] + (X0 - V[0]) * s, V[1] + (Y0 - V[1]) * s, V[0] + (X1 - V[0]) * s, V[1] + (Y1 - V[1]) * s]; }
    var scheme = pickA(rng, ['Alternating Bays', 'Ribbed Frames', 'Stepped Ramp']);
    var A = { c: C.pick([]), f: null, l: null, r: null };
    A.f = C.pick([A.c]); A.l = C.pick([A.c, A.f]); A.r = C.pick([A.c, A.f, A.l]);
    var Bs = { c: C.pick([A.c, A.l, A.r]), f: C.pick([A.f, A.l, A.r]), l: C.pick([A.l, A.c, A.f]), r: C.pick([A.r, A.c, A.f]) };
    var rib = C.pick([A.c, A.f, A.l, A.r]), seq = C.spectrum, so = rng.int(0, seq.length - 1);
    function bay(f, s) {
      g.rect(f[0], f[1], f[2] - f[0], V[1] - f[1], s.c); g.rect(f[0], V[1], f[2] - f[0], f[3] - V[1], s.f);
      g.poly([[f[0], f[1]], [f[0], f[3]], V], s.l); g.poly([[f[2], f[1]], [f[2], f[3]], V], s.r);
    }
    for (i = 0; i < N; i++) {
      if (scheme === 'Ribbed Frames') {
        g.rect.apply(null, (function (f) { return [f[0], f[1], f[2] - f[0], f[3] - f[1], rib]; })(fr(sc[i])));
        bay(fr(sc[i] + (sc[i + 1] - sc[i]) * 0.22), i % 2 ? Bs : A);
      } else if (scheme === 'Stepped Ramp') {
        var q = function (o) { return seq[(so + i + o) % seq.length]; };
        bay(fr(sc[i]), { c: q(0), r: q(1), f: q(2), l: q(3) });
      } else bay(fr(sc[i]), i % 2 ? Bs : A);
    }
    var bk = fr(sc[N]), bw = bk[2] - bk[0], bh = bk[3] - bk[1], Bk = C.pick([A.c, A.f, A.l, A.r], { allowGround: true });
    g.rect(bk[0], bk[1], bw, bh, Bk);
    var focal = pickA(rng, ['Sun Aperture', 'Monolith Door', 'Nested Aperture']), F1 = C.pick([Bk]), F2 = C.pick([Bk, F1]);
    g.clipRect(bk[0], bk[1], bw, bh);
    if (focal === 'Sun Aperture') { var sr = Math.min(bw, bh) * 0.36, scy = bk[1] + bh * 0.62; g.disc(bk[0] + bw / 2, scy, sr, F1); g.rect(bk[0], scy + sr * 0.35, bw, bh, F2); g.rect(bk[0], scy + sr * 0.12, bw, sr * 0.09, F2); }
    else if (focal === 'Monolith Door') { var dw = bw * 0.3, dh = bh * 0.74; g.rect(bk[0] + (bw - dw) / 2, bk[3] - dh, dw, dh, F1); g.rect(bk[0] + (bw - dw) / 2 + dw * 0.62, bk[3] - dh, dw * 0.38, dh, F2); }
    else { for (var k = 1; k <= 4; k++) { var t = k * 0.15, c = k % 2 ? F1 : (k === 2 ? F2 : Bk); g.rect(bk[0] + bw * t / 2 * 1.6, bk[1] + bh * t / 2 * 1.6, bw * (1 - t * 1.6), bh * (1 - t * 1.6), c); } }
    g.unclip();
    return '1-Point · ' + N + ' Bays · ' + (off ? 'Off-Centre' : 'Centred') + ' Aperture · ' + scheme + ' · ' + focal;
  }

  // 2. Iso Slabs — axonometric field or plinth of extruded 3-face blocks with flat top / left / right inks
  function famIso(g, C, rng, B, S) {
    var iso = rng() < 0.5, r = iso ? 0.5774 : 0.5, hz = rng.range(0.75, 1.15), plinth = rng() < 0.5;
    var hType = pickA(rng, ['Terraces', 'Ziggurats', 'Stair Blocks', 'Pyramid Field']), seed = rng.int(1, 1e9), i, j;
    var sky = g.bg, T = C.pick([sky]), L = C.pick([sky, T]), R = C.pick([sky, T, L]), T2 = C.pick([T, L, R]);
    var band = rng() < 0.5, Hm = rng.int(3, 6), per = rng.int(5, 8), a, ox, oy, n = 0;
    function hf(i, j) {
      var u = ((i % per) + per) % per, v = ((j % per) + per) % per, c = (per - 1) / 2;
      if (hType === 'Terraces') return Math.floor((((i + 2 * j) % (per * 2)) + per * 2) % (per * 2) / 2) % (Hm + 1);
      if (hType === 'Ziggurats') return Math.max(0, Hm - Math.round(Math.max(Math.abs(u - c), Math.abs(v - c)) * Hm / (c + 0.5)));
      if (hType === 'Pyramid Field') return Math.max(0, Math.round(Hm - (Math.abs(u - c) + Math.abs(v - c)) * Hm / (c + 1)));
      return Math.floor(hash2(Math.floor(i / 2), Math.floor(j / 2), seed) * (Hm + 1));
    }
    field(g, C, rng, B, sky, [T, L, R, T2]);
    var cells = [];
    if (plinth) {
      n = rng.int(5, 9); a = Math.max(B.w * rng.range(1.25, 1.55), B.h * 1.05) / (2 * n);
      ox = B.x + B.w / 2 + (rng() - 0.5) * B.w * 0.1; oy = B.y + B.h * rng.range(0.2, 0.3) + Hm * a * hz * 0.5;
      if (C.inks.length >= 3 && rng() < 0.8) g.disc(B.x + B.w * (rng() < 0.5 ? 0.24 : 0.76), Math.max(B.y + B.h * 0.16, oy - a), Math.min(B.w, B.h) * rng.range(0.1, 0.16), C.pick([sky, T]));
      var cc = (n - 1) / 2;
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        var h = hType === 'Stair Blocks' ? hf(i, j) : Math.max(0, Math.round(Hm - Math.max(Math.abs(i - cc), Math.abs(j - cc)) * Hm / (cc + 0.5)));
        if (hType === 'Terraces') h = Math.min(Hm, Math.max(0, Math.floor((i + j) / 2) - 1)) ; 
        if (hType === 'Pyramid Field') h = Math.max(0, Math.round(Hm - (Math.abs(i - cc) + Math.abs(j - cc)) * Hm / (cc + 1)));
        cells.push([i, j, h]);
      }
    } else {
      a = S * rng.range(0.06, 0.09); ox = B.x + B.w * rng(); oy = B.y - a * 3;
      var dMin = Math.floor((B.x - ox) / a) - 2, dMax = Math.ceil((B.x + B.w - ox) / a) + 2;
      var sMin = Math.floor((B.y - oy) / (a * r)) - 2, sMax = Math.ceil((B.y + B.h - oy + (Hm + 1) * a * hz) / (a * r)) + 2;
      for (var s = sMin; s <= sMax; s++) for (var d = dMin; d <= dMax; d++) { if ((s + d) & 1) continue; i = (s + d) / 2; j = (s - d) / 2; cells.push([i, j, hf(i, j)]); }
    }
    cells.sort(function (p, q) { return (p[0] + p[1]) - (q[0] + q[1]) || p[0] - q[0]; });
    function P(i, j, z) { return [ox + (i - j) * a, oy + (i + j) * a * r - z * a * hz]; }
    var zb = -Math.ceil(B.h * 2 / (a * hz)) - 4;
    cells.forEach(function (q) {
      var i = q[0], j = q[1], h = q[2];
      g.poly([P(i, j + 1, zb), P(i + 1, j + 1, zb), P(i + 1, j + 1, h), P(i, j + 1, h)], L);
      g.poly([P(i + 1, j, zb), P(i + 1, j + 1, zb), P(i + 1, j + 1, h), P(i + 1, j, h)], R);
      g.poly([P(i, j, h), P(i + 1, j, h), P(i + 1, j + 1, h), P(i, j + 1, h)], band && h % 2 ? T2 : T);
    });
    return (iso ? 'Isometric 30°' : 'Dimetric 2:1') + ' · ' + (plinth ? n + '×' + n + ' Plinth' : 'Open Field') + ' · ' + hType + ' · ' + (Hm + 1) + ' Levels' + (band ? ' · Level Banding' : '');
  }

  // 3. Stairwell Fold — oblique flights of flat treads / risers folding across the poster, with orb or landing arch
  function famStairs(g, C, rng, B, S) {
    var Fl = B.h / B.w > 1.15 ? (rng() < 0.75 ? 2 : 3) : B.h / B.w > 0.8 ? (rng() < 0.5 ? 2 : 1) : 1, i, k;
    var wall = g.bg, Sd = C.pick([wall]), Tr = C.pick([wall, Sd]), Rr = C.pick([wall, Sd, Tr]), T2 = C.pick([Tr, Rr, Sd]);
    var banded = rng() < 0.45, n = rng.int(7, 12), ang = rng.range(28, 46) * PI / 180, eL = S * rng.range(0.14, 0.24);
    var accent = pickA(rng, ['Floating Orb', 'Landing Arch', 'Twin Orbs']), Ac = C.pick([wall, Sd]), Ac2 = C.pick([wall, Ac]);
    field(g, C, rng, B, wall, [Sd, Tr, Rr, Ac, Ac2]);
    var cx = B.x + B.w / 2, bh = B.h / Fl;
    // accent on the wall (stairs overlap it)
    if (accent === 'Landing Arch') { var aw = Math.min(B.w, bh) * 0.34, ah = aw * 1.5, ax = B.x + B.w * (Fl % 2 ? 0.2 : 0.7), ay = B.y + Math.min(bh * 0.08, B.h * 0.05); g.poly([[ax, ay + ah]].concat(arcPts(ax + aw / 2, ay + aw / 2, aw / 2, PI, TAU, 24)).concat([[ax + aw, ay + ah]]), Ac); var iw = aw * 0.56; g.poly([[ax + (aw - iw) / 2, ay + ah]].concat(arcPts(ax + aw / 2, ay + aw / 2 + (aw - iw) / 2, iw / 2, PI, TAU, 20)).concat([[ax + (aw + iw) / 2, ay + ah]]), Ac2); }
    else { var orr = Math.min(B.w, bh) * rng.range(0.1, 0.15), oxx = B.x + B.w * (Fl % 2 ? 0.24 : 0.74), oyy = B.y + Math.min(bh, B.h) * 0.24; g.disc(oxx, oyy, orr, Ac); g.disc(oxx + orr * 0.28, oyy - orr * 0.28, orr * 0.42, Ac2); if (accent === 'Twin Orbs') g.disc(oxx + (Fl % 2 ? 1 : -1) * orr * 2.6, oyy + orr * 1.2, orr * 0.55, Ac2); }
    for (var f = 0; f < Fl; f++) {
      var mir = (Fl - 1 - f) % 2 === 1, yT = B.y + f * bh, yB = yT + bh, e = [-Math.cos(ang) * eL, -Math.sin(ang) * eL];
      var xs = B.x - B.w * 0.04, xe = B.x + B.w + Math.abs(e[0]) * 0.5, ys = yB + bh * 0.04, ye = yT + Math.abs(e[1]) * (f ? 0.55 : 0.75);
      var run = (xe - xs) / n, rise = (ys - ye) / n;
      if (mir) { g.ctx.save(); g.ctx.translate(2 * cx, 0); g.ctx.scale(-1, 1); }
      var prof = [[xs, B.y + B.h + 4], [xs, ys]];
      for (k = 0; k < n; k++) {
        var xk = xs + k * run, yk = ys - k * rise, top = yk - rise, A = [xk, yk], Bp = [xk, top], Cp = [xk + run, top];
        g.poly([A, Bp, [Bp[0] + e[0], Bp[1] + e[1]], [A[0] + e[0], A[1] + e[1]]], Rr);
        g.poly([Bp, Cp, [Cp[0] + e[0], Cp[1] + e[1]], [Bp[0] + e[0], Bp[1] + e[1]]], banded && k % 2 ? T2 : Tr);
        prof.push(Bp, Cp);
      }
      prof.push([xe, B.y + B.h + 4]);
      g.poly(prof, Sd);
      // brick courses in the stairwell wall below the flight, bleeding to the bottom edge
      g.clipPoly(prof);
      var courseH = Math.max(6, B.h * 0.055), segW = B.w * 0.17, row = 0;
      for (var cy2 = B.y + B.h + 4 - courseH; cy2 > yB - bh * 0.5; cy2 -= courseH, row++) {
        for (var cx2 = xs - segW + (row % 2) * segW / 2, si = 0; cx2 < xe; cx2 += segW, si++) {
          if ((si + row) % 2) g.rect(cx2, cy2, segW, courseH, T2);
        }
      }
      g.unclip();
      if (mir) g.ctx.restore();
    }
    return 'Oblique ' + Math.round(ang * 180 / PI) + '° · ' + Fl + (Fl > 1 ? ' Folded Flights' : ' Flight') + ' · ' + n + ' Steps · ' + accent + (banded ? ' · Banded Treads' : '');
  }

  // 4. Ribbon Tunnel — concentric foreshortened rectangular / octagonal / arched frames telescoping to a focal eye
  function famTunnel(g, C, rng, B, S) {
    var shape = pickA(rng, ['Rectangular', 'Octagonal', 'Arched']), off = rng() < 0.5, i, k;
    var V = [B.x + B.w * (off ? rng.range(0.32, 0.68) : 0.5), B.y + B.h * (off ? rng.range(0.34, 0.66) : 0.5)];
    var qq0 = rng.range(0.76, 0.84);
    // full-bleed: outer frame cropped by the canvas on every side; the second
    // frame's boundary lands just inside every edge (asymmetric half-extents,
    // so an off-centre eye still bleeds all round)
    var hwL = (V[0] - B.x - B.w * 0.01) / qq0, hwR = (B.x + B.w * 0.99 - V[0]) / qq0;
    var hhT = (V[1] - B.y - B.h * 0.01) / qq0, hhB = (B.y + B.h * 0.99 - V[1]) / qq0;
    var hw = Math.min(hwL, hwR), hh = Math.min(hhT, hhB), base;
    if (shape === 'Rectangular') base = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    else if (shape === 'Octagonal') { var c = 0.36; base = [[-1 + c, -1], [1 - c, -1], [1, -1 + c], [1, 1 - c], [1 - c, 1], [-1 + c, 1], [-1, 1 - c], [-1, -1 + c]]; }
    else base = [[-1, 1]].concat(arcPts(0, 0, 1, PI, TAU, 22)).concat([[1, 1]]);
    var N = rng.int(9, 15), q = qq0, tw = rng() < 0.35 ? (rng() < 0.5 ? -1 : 1) * rng.range(1.5, 4) * PI / 180 : 0;
    var mode = pickA(rng, ['Faceted', 'Banded', 'Rim & Facet']), seq = [], fac = [];
    var fA = [C.pick([]), null, null, null]; fA[1] = C.pick([fA[0]]); fA[2] = C.pick([fA[0], fA[1]]); fA[3] = C.pick([fA[0], fA[1], fA[2]]);
    var fB = fA.map(function (c, ii) { return C.pick([c, fA[(ii + 1) % 4], fA[(ii + 3) % 4]]); });
    function notCols(ex) { var pool = C.cols.filter(function (c) { return ex.indexOf(c.hex) < 0; }); return pool.length ? pool[rng.int(0, pool.length - 1)].hex : C.pick(ex); }
    var prev = null;
    for (k = 0; k < 4; k++) { var nc = mode === 'Rim & Facet' ? notCols((k % 2 ? fB : fA).concat(prev ? [prev] : [])) : C.pick(prev ? [prev] : []); seq.push(nc); prev = nc; }
    function ringPts(s, rot) { var cs = Math.cos(rot), sn = Math.sin(rot); return base.map(function (p) { var rx = p[0] * cs - p[1] * sn, ry = p[0] * sn + p[1] * cs; return [V[0] + rx * (rx < 0 ? hwL : hwR) * s, V[1] + ry * (ry < 0 ? hhT : hhB) * s]; }); }
    var s = 1;
    for (k = 0; k < N; k++) {
      var pts = ringPts(s, k * tw);
      if (mode === 'Banded') g.poly(pts, seq[k % seq.length]);
      else if (mode === 'Faceted') facetFan(g, pts, V, k % 2 ? fB : fA);
      else { if (k % 2) g.poly(pts, seq[(k >> 1) % 2]); else facetFan(g, pts, V, (k >> 1) % 2 ? fB : fA); }
      s *= mode === 'Rim & Facet' && k % 2 ? 0.94 : q;
    }
    var inner = ringPts(s, N * tw), rIn = Math.min(hw, hh) * s * 0.9, E0 = C.pick([]), E1 = C.pick([E0]), E2 = C.pick([E0, E1]);
    g.poly(inner, E0); g.disc(V[0], V[1], rIn * 0.78, E1); g.disc(V[0], V[1], rIn * 0.4, E2);
    return shape + ' · ' + N + ' Frames · ' + (off ? 'Off-Centre' : 'Centred') + ' Eye · ' + mode + (tw ? ' · ' + (tw > 0 ? 'Clockwise' : 'Counter') + ' Twist' : '');
  }

  // floor / ceiling checker plane in one-point perspective (dir +1 floor below horizon, -1 ceiling above)
  function checkPlane(g, B, S, yh, Vx, yEdge, dir, nc, A, Bc, Hc, phase) {
    var f = Math.abs(yEdge - yh), c = (B.w / f) / nc, minH = Math.max(2, S * 0.006), z = 1 - c * phase, k = 0;
    var top = dir > 0 ? yh : yEdge, ht = Math.abs(yEdge - yh);
    g.rect(B.x, top, B.w, ht, A);
    var zEnd = z; while (f * c / (zEnd * zEnd) > minH && k < 400) { zEnd += c; k++; }
    var yEnd = yh + dir * f / zEnd;
    if (dir > 0) g.rect(B.x, yh - 1, B.w, yEnd - yh + 1, Hc); else g.rect(B.x, yEnd, B.w, yh - yEnd + 1, Hc);
    var nCells = 0;
    for (var r = 0; z < zEnd; r++, z += c) {
      var z1 = Math.min(z + c, zEnd), y0 = yh + dir * f / Math.max(z, 1e-3), y1 = yh + dir * f / z1;
      var m0 = Math.floor((B.x - Vx) * z1 / f / c) - 1, m1 = Math.ceil((B.x + B.w - Vx) * z1 / f / c) + 1;
      for (var m = m0; m < m1; m++) {
        if (((m + r) & 1) === 0) continue;
        var xa = m * c, xb = (m + 1) * c;
        g.poly([[Vx + xa * f / z, y0], [Vx + xb * f / z, y0], [Vx + xb * f / z1, y1], [Vx + xa * f / z1, y1]], Bc); nCells++;
      }
    }
    return nCells;
  }

  // 5. Perspective Check — foreshortened op-art checker planes anchored by a sun disc or monolith
  function famCheck(g, C, rng, B, S) {
    var mode = pickA(rng, ['Horizon', 'Chasm', 'Curved Warp']), sky = g.bg, A = C.pick([sky]), Bc = C.pick([A, sky]), Hc = C.pick([A, Bc]);
    var anchor = pickA(rng, ['Sun Disc', 'Monolith', 'Halo Sun']), nc = rng.int(6, 11), Vx = B.x + B.w * rng.range(0.3, 0.7), yh;
    var Sc = C.pick([sky, A]), Sc2 = C.pick([Sc, sky]), M1 = C.pick([A, Bc]), M2 = C.pick([M1, A]);
    field(g, C, rng, B, sky, [A, Bc, Sc, Sc2, M1, M2]);
    if (mode === 'Curved Warp') {
      var V = [B.x + B.w * rng.range(0.35, 0.65), B.y + B.h * rng.range(0.35, 0.65)], Rm = Math.hypot(Math.max(V[0] - B.x, B.x + B.w - V[0]), Math.max(V[1] - B.y, B.y + B.h - V[1])) + 4;
      var ns = rng.int(8, 14) * 2, qq = rng.range(0.78, 0.86), sw = rng.range(0.15, 0.55) * (rng() < 0.5 ? -1 : 1), rMin = S * rng.range(0.07, 0.12), r0 = Rm, kk = 0;
      g.disc(V[0], V[1], Rm, A);
      while (r0 > rMin && kk < 60) {
        var r1 = r0 * qq;
        for (var sI = kk & 1; sI < ns; sI += 2) {
          var a0 = sI * TAU / ns + kk * sw * TAU / ns, a1 = a0 + TAU / ns, a0b = a0 + sw * TAU / ns, a1b = a1 + sw * TAU / ns;
          g.poly(arcPts(V[0], V[1], r0, a0, a1, 6).concat(arcPts(V[0], V[1], r1, a1b, a0b, 6)), Bc);
        }
        r0 = r1; kk++;
      }
      g.disc(V[0], V[1], r0 + 1, Sc); g.disc(V[0], V[1], r0 * 0.55, Sc2);
      return 'Polar Warp · ' + ns + ' Sectors · ' + kk + ' Rings · ' + (Math.abs(sw) > 0.35 ? 'Strong' : 'Gentle') + ' Spiral · Eye Sun';
    }
    var cells = 0;
    if (mode === 'Horizon') {
      yh = B.y + B.h * rng.range(0.32, 0.5);
      var sr = Math.min(B.w * 0.3, (yh - B.y) * 0.85, S * 0.32);
      if (anchor !== 'Monolith') { g.disc(Vx, yh, sr, Sc); if (anchor === 'Halo Sun') { g.disc(Vx, yh, sr * 0.78, sky); g.disc(Vx, yh, sr * 0.62, Sc2); } }
      cells = checkPlane(g, B, S, yh, Vx, B.y + B.h, 1, nc, A, Bc, Hc, rng());
    } else {
      yh = B.y + B.h * rng.range(0.45, 0.55);
      var A2 = C.pick([A, Bc]), B2 = C.pick([A2, A]);
      cells = checkPlane(g, B, S, yh, Vx, B.y + B.h, 1, nc, A, Bc, Hc, rng()) + checkPlane(g, B, S, yh, Vx, B.y, -1, nc, A2, B2, Hc, rng());
      if (anchor !== 'Monolith') { var sr2 = Math.min(B.w, B.h) * rng.range(0.1, 0.16); g.disc(Vx, yh, sr2, Sc); g.disc(Vx, yh, sr2 * 0.5, Sc2); }
    }
    if (anchor === 'Monolith') {
      var f = B.y + B.h - yh, Pj = function (X, Y, z) { return [Vx + X * f / z, yh + (1 - Y) * f / z]; }, cw = (B.w / f) / nc;
      var zm = rng.range(2.2, 3.6), Xm = (rng() < 0.5 ? -1 : 1) * rng.range(0.4, 1.6) * cw * nc * 0.12, wm = cw * rng.range(1.2, 2.2);
      block(g, Pj, Vx, Xm - wm / 2, Xm + wm / 2, rng.range(1.8, 2.8) * (mode === 'Chasm' ? 0.9 : 1), zm, wm * 0.6, M1, M2, M2);
    }
    return '1-Point ' + (mode === 'Chasm' ? 'Floor & Ceiling Chasm' : 'Floor & Sky') + ' · ' + nc + '-Square Rank · ' + cells + ' Cells · ' + anchor;
  }

  // convex polygon reveal faces (inner jambs / soffits) between front and back outlines, culled toward V
  function reveal(g, fp, bp, V, inner, colFor) {
    var n = fp.length, cx = 0, cy = 0, i;
    for (i = 0; i < n; i++) { cx += fp[i][0] / n; cy += fp[i][1] / n; }
    for (i = 0; i < n; i++) {
      var a = fp[i], b = fp[(i + 1) % n], ex = b[0] - a[0], ey = b[1] - a[1], nx = ey, ny = -ex;
      if ((cx - a[0]) * nx + (cy - a[1]) * ny > 0) { nx = -nx; ny = -ny; } // outward normal
      var side = (V[0] - a[0]) * nx + (V[1] - a[1]) * ny; // > 0: V outside this edge
      if (inner ? side > 0 : side <= 0) continue;
      g.poly([a, b, bp[(i + 1) % n], bp[i]], colFor(nx, ny));
    }
  }

  // 6. Portal Frames — 4–8 portal slabs marching back in one-point / oblique perspective, colonnade style
  function famPortals(g, C, rng, B, S) {
    var N = rng.int(4, 8), shape = pickA(rng, ['Rectangular', 'Arched', 'Round', 'Mixed']), obl = rng() < 0.5, i, k;
    var yh = B.y + B.h * rng.range(0.4, 0.56), Vx = B.x + B.w * (obl ? (rng() < 0.5 ? rng.range(0.2, 0.32) : rng.range(0.68, 0.8)) : rng.range(0.47, 0.53));
    var sky = g.bg, Fl = C.pick([sky]), Fl2 = C.pick([Fl, sky]), Rv = C.pick([]), So = C.pick([Rv]), Sd = C.pick([Rv, So]);
    var Hp = rng.range(2.4, 3.2), z0 = rng.range(2.2, 3.2), f = (yh - B.y) / (Hp - 1) * z0 * rng.range(0.78, 0.9), Wp = B.w * (obl ? rng.range(0.5, 0.66) : rng.range(0.7, 0.86)) * z0 / f;
    var wa = Wp * rng.range(0.58, 0.72), ha = Hp * rng.range(0.74, 0.86), gap = Wp * rng.range(0.42, 0.7), t = gap * rng.range(0.22, 0.4);
    var Xo = obl ? (Vx < B.x + B.w / 2 ? 1 : -1) * ((Math.abs(Vx - B.x - B.w / 2) + B.w * 0.18) * z0 / f) : 0;
    function Pj(X, Y, z) { return [Vx + X * f / z, yh + (1 - Y) * f / z]; }
    var V = [Vx, yh];
    field(g, C, rng, B, sky, [Fl, Fl2]);
    g.rect(B.x, yh, B.w, B.y + B.h - yh, Fl);
    // converging floor seams: alternating wedges from the bottom edge to the vanishing point
    g.clipRect(B.x, yh, B.w, B.y + B.h - yh);
    var nW = rng.int(7, 11);
    for (var wi = 0; wi < nW; wi++) if (wi % 2) g.poly([[B.x + B.w * wi / nW, B.y + B.h + 2], [B.x + B.w * (wi + 1) / nW, B.y + B.h + 2], [Vx, yh]], Fl2);
    g.unclip();
    var stripes = rng() < 0.6;
    if (stripes) for (k = 0; k <= N; k++) { var za = z0 + k * gap + t, zb2 = z0 + (k + 0.5) * gap + t; var ya = yh + f / za, yb = yh + f / zb2; g.rect(B.x, yb, B.w, ya - yb, Fl2); }
    var zFar = z0 + N * gap, Fc = C.pick([sky, Fl]);
    var sunR = Math.min(B.w, B.h) * 0.09; g.disc(Vx, yh - sunR * 0.2, sunR, Fc);
    var seq = C.spectrum, so = rng.int(0, seq.length - 1), shapes = ['Rectangular', 'Arched', 'Round'];
    function holeWorld(sh) {
      var hb = 0, X0 = Xo - wa / 2, X1 = Xo + wa / 2;
      if (sh === 'Rectangular') return [[X0, ha], [X1, ha], [X1, hb], [X0, hb]];
      if (sh === 'Arched') { var rr = wa / 2, pts = [[X0, hb]]; for (var q = 0; q <= 16; q++) { var a = PI - PI * q / 16; pts.push([Xo + Math.cos(a) * rr, ha - rr + Math.sin(a) * rr]); } pts.push([X1, hb]); return pts.reverse(); }
      var R = Math.min(wa, ha) / 2, cy = ha * 0.55, p2 = []; for (q = 0; q < 32; q++) { var b = -q * TAU / 32; p2.push([Xo + Math.cos(b) * R, cy + Math.sin(b) * R]); } return p2;
    }
    function colFor(nx, ny) { return Math.abs(nx) > Math.abs(ny) ? Sd : So; }
    for (i = N - 1; i >= 0; i--) {
      var z = z0 + i * gap, sh = shape === 'Mixed' ? shapes[(i + so) % 3] : shape, Fc2 = seq[(so + i) % seq.length];
      if (Fc2 === Sd || Fc2 === So) Fc2 = seq[(so + i + 1) % seq.length];
      var ow = [[Xo - Wp / 2, Hp], [Xo + Wp / 2, Hp], [Xo + Wp / 2, 0], [Xo - Wp / 2, 0]];
      var of = ow.map(function (p) { return Pj(p[0], p[1], z); }), ob = ow.map(function (p) { return Pj(p[0], p[1], z + t); });
      reveal(g, of, ob, V, false, function () { return Rv; });
      var hw = holeWorld(sh), hf2 = hw.map(function (p) { return Pj(p[0], p[1], z); }), hb2 = hw.map(function (p) { return Pj(p[0], p[1], z + t); });
      g.clipPoly(hf2); reveal(g, hf2, hb2, V, true, colFor); g.unclip();
      g.holed(of, hf2, Fc2);
    }
    return (obl ? 'Oblique' : '1-Point') + ' · ' + N + ' Portals · ' + shape + ' Apertures' + (stripes ? ' · Banded Floor' : '');
  }

  // 7. Horizon Runway — converging radial stripes + exponentially spaced cross-bands toward a sun or twin monoliths
  function famRunway(g, C, rng, B, S) {
    var high = rng() < 0.4, yh = B.y + B.h * (high ? rng.range(0.24, 0.36) : rng.range(0.5, 0.64)), Vx = B.x + B.w * rng.range(0.4, 0.6), k;
    var sky = g.bg, A = C.pick([sky]), Bc = C.pick([A, sky]), Cb = C.pick([A, Bc]), Su = C.pick([sky, A]), Su2 = C.pick([Su, sky]);
    var anchor = high ? pickA(rng, ['Twin Monoliths', 'Rising Sun']) : pickA(rng, ['Rising Sun', 'Rising Sun', 'Twin Monoliths']);
    var skyMode = pickA(rng, ['Plain Sky', 'Halo Rings', 'Sky Bands']);
    field(g, C, rng, B, sky, [A, Bc, Cb, Su, Su2]);
    var sr = Math.min(B.w * 0.36, (yh - B.y) * 0.92, S * 0.38);
    if (skyMode === 'Halo Rings') { for (k = 4; k >= 1; k--) g.disc(Vx, yh, sr * (1 + k * 0.28), k % 2 ? Su2 : sky); }
    else if (skyMode === 'Sky Bands') { for (k = 0; k < 7; k++) { var yy = yh - (yh - B.y) * (1 - Math.pow(0.7, k + 1)); g.rect(B.x, yy - (yh - B.y) * 0.03 * Math.pow(0.7, k), B.w, (yh - B.y) * 0.06 * Math.pow(0.7, k), Su2); } }
    if (anchor === 'Rising Sun') {
      g.disc(Vx, yh, sr, Su);
      for (k = 0; k < 5; k++) { var by = yh - sr * (0.08 + k * 0.17), bt = sr * 0.045 * (5 - k) / 5 + 1; g.rect(Vx - sr, by - bt / 2, sr * 2, bt, sky); }
    }
    var f = B.y + B.h - yh, nr = rng.int(8, 14) * 2, Wb = (B.w + Math.abs(Vx - B.x - B.w / 2) * 2) * rng.range(1.2, 1.8), yb = B.y + B.h + 4;
    g.rect(B.x, yh, B.w, B.y + B.h - yh + 1, A);
    var sl = (yb - yh) / f, x0 = Vx - Wb / 2 * sl, dx = Wb * sl / nr, extra = Math.ceil(nr * 1.5);
    for (k = -extra; k < nr + extra; k += 2) g.poly([[Vx, yh], [x0 + k * dx, yb], [x0 + (k + 1) * dx, yb]], Bc);
    var rho = rng.range(0.68, 0.8), minH = Math.max(2, S * 0.005), y = B.y + B.h, nb = 0, woven = rng() < 0.5, ph = rng.range(0.3, 1);
    var yk = yh + f * ph;
    while (yk - yh > minH * 3 && nb < 40) {
      var y2 = yh + (yk - yh) * rho, th = (yk - y2) * 0.36;
      if (woven) {
        g.clipRect(B.x, yk - th, B.w, th); g.rect(B.x, yk - th, B.w, th, Bc);
        for (k = -extra + 1; k < nr + extra; k += 2) g.poly([[Vx, yh], [x0 + k * dx, yb], [x0 + (k + 1) * dx, yb]], A);
        g.unclip();
      } else g.rect(B.x, yk - th, B.w, th, Cb);
      yk = y2; nb++;
    }
    g.rect(B.x, yh, B.w, yk - yh, Cb);
    if (anchor === 'Twin Monoliths') {
      var Pj = function (X, Y, z) { return [Vx + X * f / z, yh + (1 - Y) * f / z]; }, zm = rng.range(1.8, 3), half = (B.w / f) * rng.range(0.16, 0.26) * zm, wm = half * rng.range(0.35, 0.55);
      var M1 = C.pick([A, sky]), M2 = C.pick([M1, A]), hm = Math.max(2.2, (yh - B.y) / f * zm * rng.range(1.05, 1.5) + 1);
      block(g, Pj, Vx, -half - wm, -half, hm, zm, wm, M1, M2, M2); block(g, Pj, Vx, half, half + wm, hm, zm, wm, M1, M2, M2);
      if (rng() < 0.6) g.disc(Vx, yh - (yh - B.y) * 0.45, Math.min(half * f / zm * 0.6, (yh - B.y) * 0.3), Su);
    }
    return (high ? 'High' : 'Low') + ' Horizon · ' + nr + ' Radial Stripes · ' + nb + (woven ? ' Woven' : '') + ' Cross-Bands · ' + anchor + (skyMode !== 'Plain Sky' ? ' · ' + skyMode : '');
  }

  /* ================= 12-family expansion (min12 batch 3) ================= */
  function isoP(ox, oy, a) { return function (x, y, z) { return [ox + (x - y) * 0.8660254 * a, oy + (x + y) * 0.5 * a - z * a]; }; }
  function cubeFaces(g, P, x, y, z, s, T, L, R, vis) {
    var o = (1 - s) / 2, x0 = x + o, y0 = y + o, z0 = z + o, x1 = x0 + s, y1 = y0 + s, z1 = z0 + s;
    if (!vis || vis[0]) g.poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], R);
    if (!vis || vis[1]) g.poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], L);
    if (!vis || vis[2]) g.poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], T);
  }
  function cubeHex(P, x, y, z, s) { var o = (1 - s) / 2, x0 = x + o, y0 = y + o, z0 = z + o, x1 = x0 + s, y1 = y0 + s, z1 = z0 + s; return [P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), P(x1, y0, z1)]; }

  // 8. Penrose Tribar — Reutersvärd / Penrose impossible triangle built from isometric cubes with a cyclic overlap
  function famTribar(g, C, rng, B, S) {
    var sky = g.bg, ctx = g.ctx, n = rng.int(3, 6), mode = pickA(rng, ['Solid Tribar', 'Reutersvärd Cubes', 'Banded Arms']), i;
    var T = C.pick([sky]), L = C.pick([sky, T]), R = C.pick([sky, T, L]), T2 = C.pick([T, L, R]), L2 = C.pick([L, T2, R]), R2 = C.pick([R, T2, L2]);
    var arms = [[T, L, R], [L, R, T], [R, T, L]];
    if (mode === 'Banded Arms') arms = [[T, L, R], [T2, L2, R2], [C.pick([T, T2]), C.pick([L, L2]), C.pick([R, R2])]];
    var bgMode = pickA(rng, ['Sun Disc', 'Horizon Split', 'Halo Rings']), Su = C.pick([sky, T, L, R]);
    var tone = field(g, C, rng, B, sky, [T, L, R, T2, L2, R2, Su]);
    var k = B.w / B.h > 1.5 ? 2 : 1, cw = B.w / k;
    var cubes = []; for (i = 0; i < n; i++) cubes.push([i, 0, 0, 0]); for (i = 0; i < n; i++) cubes.push([n, i, 0, 1]); for (i = 0; i < n; i++) cubes.push([n, n, i, 2]);
    var P1 = isoP(0, 0, 1), xs = [], ys = [];
    cubes.forEach(function (c) { cubeHex(P1, c[0], c[1], c[2], 1).forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    var bx0 = Math.min.apply(null, xs), bx1 = Math.max.apply(null, xs), by0 = Math.min.apply(null, ys), by1 = Math.max.apply(null, ys);
    var a = Math.min(cw * 0.8 / (bx1 - bx0), B.h * 0.8 / (by1 - by0)), s = mode === 'Reutersvärd Cubes' ? rng.range(0.8, 0.88) : 1;
    if (bgMode === 'Horizon Split') {
      var gy3 = B.y + B.h * rng.range(0.55, 0.7), gA = C.pick([sky, Su, tone]), gB = C.pick([sky, Su, gA, tone]), nSeg = rng.int(3, 5);
      for (var gi = 0; gi < nSeg; gi++) g.rect(B.x + B.w * gi / nSeg, gy3, B.w / nSeg + 1, B.y + B.h - gy3, gi % 2 ? gB : gA);
    }
    for (var t = 0; t < k; t++) {
      var ccx = B.x + cw * (t + 0.5), ccy = B.y + B.h / 2, flip = t % 2 === 1;
      if (bgMode === 'Sun Disc') g.disc(ccx, ccy + (flip ? -1 : 1) * a * n * 0.1, a * n * rng.range(0.75, 0.95), Su);
      else if (bgMode === 'Halo Rings') for (var h = 3; h >= 1; h--) g.disc(ccx, ccy, a * n * (0.55 + h * 0.22), h % 2 ? Su : sky);
      var P = isoP(ccx - (bx0 + bx1) / 2 * a, ccy - (by0 + by1) / 2 * a, a);
      ctx.save(); if (flip) { ctx.translate(0, 2 * ccy); ctx.scale(1, -1); }
      var cc = function (c, idx) { var f = arms[c[3]]; if (mode === 'Reutersvärd Cubes' && idx % 2) f = [T2, L2, R2]; return f; };
      cubes.forEach(function (c, idx) { var f = cc(c, idx); cubeFaces(g, P, c[0], c[1], c[2], s, f[0], f[1], f[2]); });
      var hx = cubeHex(P, cubes[1][0], cubes[1][1], cubes[1][2], s);
      ctx.save(); ctx.beginPath(); ctx.rect(B.x - 10, B.y - 10, B.w + 20, B.h + 20); g.trace(hx); ctx.clip('evenodd');
      var f0 = cc(cubes[0], 0); cubeFaces(g, P, 0, 0, 0, s, f0[0], f0[1], f0[2]); ctx.restore();
      ctx.restore();
    }
    return 'Isometric 30° · ' + (k > 1 ? 'Twin Inverted Tribars · ' : '') + n + '-Cube Arms · ' + mode + ' · ' + bgMode;
  }

  // 9. Stepwell Pit — top-down one-point descent into a square stepwell: treads, lit risers, zigzag flights, pool
  function famStepwell(g, C, rng, B, S) {
    var off = rng() < 0.5, V = [B.x + B.w * (off ? rng.range(0.4, 0.6) : 0.5), B.y + B.h * (off ? rng.range(0.4, 0.6) : 0.5)], i, j;
    var N = rng.int(5, 9), q = rng.range(0.74, 0.84), tf = rng.range(0.82, 0.9), zig = rng() < 0.7, m = rng.int(3, 6);
    // full-bleed: the outermost level is cropped by the canvas; the second level's
    // tread boundary lands just inside every edge
    var s2 = tf * q, dx2 = B.w * rng.range(0.004, 0.016), dy2 = B.h * rng.range(0.004, 0.016);
    var EX0 = V[0] + (B.x + dx2 - V[0]) / s2, EX1 = V[0] + (B.x + B.w - dx2 - V[0]) / s2;
    var EY0 = V[1] + (B.y + dy2 - V[1]) / s2, EY1 = V[1] + (B.y + B.h - dy2 - V[1]) / s2;
    function fr(s) { return [[V[0] + (EX0 - V[0]) * s, V[1] + (EY0 - V[1]) * s], [V[0] + (EX1 - V[0]) * s, V[1] + (EY0 - V[1]) * s], [V[0] + (EX1 - V[0]) * s, V[1] + (EY1 - V[1]) * s], [V[0] + (EX0 - V[0]) * s, V[1] + (EY1 - V[1]) * s]]; }
    var Ta = C.pick([]), Tb = C.pick([Ta]), W = [C.pick([Ta, Tb]), null, null, null]; W[1] = C.pick([W[0], Ta, Tb]); W[2] = C.pick([W[0], W[1], Ta, Tb]); W[3] = C.pick([W[1], W[2], Ta, Tb]);
    var s = 1, flights = 0;
    for (i = 0; i < N; i++) {
      var o = fr(s), tread = i % 2 ? Tb : Ta; g.poly(o, tread);
      var a = fr(s * tf), b = fr(s * tf * q);
      for (j = 0; j < 4; j++) {
        var A0 = a[j], A1 = a[(j + 1) % 4], B0 = b[j], B1 = b[(j + 1) % 4];
        g.poly([A0, A1, B1, B0], W[j]);
        if (zig && (j + i) % 2 === 0) { var Z = []; for (var t = 0; t < m; t++) { var u0 = (t + 0.15) / m, u1 = (t + 0.85) / m; Z = [lerp(lerp(B0, B1, u0), lerp(A0, A1, u0), 0.04), lerp(lerp(A0, A1, (u0 + u1) / 2), lerp(B0, B1, (u0 + u1) / 2), 0.1), lerp(lerp(B0, B1, u1), lerp(A0, A1, u1), 0.04)]; g.poly(Z, tread); flights++; } }
      }
      s *= tf * q;
    }
    var pool = fr(s), Pw = C.pick([Ta, Tb]), Rp = C.pick([Pw]), pk = pickA(rng, ['Ripple Pool', 'Moon Pool', 'Lotus Pool']); g.poly(pool, Pw);
    if (pk === 'Ripple Pool') { for (j = 1; j <= 3; j++) { g.poly(fr(s * (1 - j * 0.2)), j % 2 ? Rp : Pw); } }
    else { var pr = Math.min(pool[1][0] - pool[0][0], pool[2][1] - pool[1][1]) * 0.32; g.disc(V[0], V[1], pr, Rp); if (pk === 'Lotus Pool') for (j = 0; j < 6; j++) g.disc(V[0] + Math.cos(j * PI / 3) * pr * 0.62, V[1] + Math.sin(j * PI / 3) * pr * 0.62, pr * 0.34, Pw); g.disc(V[0], V[1], pr * 0.3, C.pick([Rp, Pw])); }
    return 'Top-Down 1-Point · ' + N + ' Levels · ' + (zig ? flights + ' Zigzag Flights' : 'Plain Risers') + ' · ' + pk + (off ? ' · Off-Centre' : '');
  }

  // 10. Two-Point Facade — a building corner in two-point perspective, louvre bands converging on twin vanishing points
  function famTwoPoint(g, C, rng, B, S) {
    var sky = g.bg, low = rng() < 0.6, yh = B.y + B.h * (low ? rng.range(0.72, 0.9) : rng.range(0.1, 0.28)), i, k;
    var xc = B.x + B.w * rng.range(0.38, 0.62), VL = [B.x - B.w * rng.range(0.4, 1.1), yh], VR = [B.x + B.w + B.w * rng.range(0.4, 1.1), yh];
    var yTop = B.y + B.h * (low ? rng.range(0.06, 0.2) : rng.range(0.34, 0.5)), yBot = low ? B.y + B.h + 4 : B.y + B.h * rng.range(1.15, 1.4);
    var WL = C.pick([sky]), WR = C.pick([sky, WL]), FL = C.pick([WL, sky]), FR = C.pick([WR, sky, FL]), So = C.pick([FL, FR, WL]), Mu = C.pick([WL, WR]);
    field(g, C, rng, B, sky, [WL, WR, FL, FR, So, Mu]);
    if (C.inks.length >= 3) g.disc(B.x + B.w * (rng() < 0.5 ? 0.2 : 0.8), B.y + B.h * (low ? 0.12 : 0.1), Math.min(B.w, B.h) * rng.range(0.07, 0.12), C.pick([sky, WL, WR]));
    function at(V, y, x) { return y + (V[1] - y) * (x - xc) / (V[0] - xc); }
    var xl = B.x - 4, xr = B.x + B.w + 4;
    function face(V, x2, yt, yb) { return [[xc, yt], [x2, at(V, yt, x2)], [x2, at(V, yb, x2)], [xc, yb]]; }
    g.poly(face(VL, xl, yTop, yBot), WL); g.poly(face(VR, xr, yTop, yBot), WR);
    var nf = rng.int(7, 14), fh = (yBot - yTop) / nf, fin = rng.range(0.28, 0.42), soff = rng.range(0.1, 0.18), mode = pickA(rng, ['Horizontal Louvres', 'Brise-Soleil Grid', 'Stacked Bands']);
    for (k = 0; k < nf; k++) {
      var y0 = yTop + k * fh + fh * 0.2, y1 = y0 + fh * fin, ys = low ? y1 + fh * soff : y0 - fh * soff;
      if (mode === 'Stacked Bands' && k % 2) continue;
      if (low) { g.poly(face(VL, xl, y1, ys), So); g.poly(face(VR, xr, y1, ys), So); } else { g.poly(face(VL, xl, ys, y0), So); g.poly(face(VR, xr, ys, y0), So); }
      g.poly(face(VL, xl, y0, y1), FL); g.poly(face(VR, xr, y0, y1), FR);
    }
    var nm = 0, D = B.w * rng.range(0.25, 0.5), md = D * rng.range(0.3, 0.55), mw = Math.max(1.5, Math.min(B.w, B.h) * (mode === 'Brise-Soleil Grid' ? 0.016 : 0.008));
    [VL, VR].forEach(function (V) {
      for (var d = md; d < D * 40; d += md) {
        var f = d / (d + D), x = xc + (V[0] - xc) * f, sc = 1 - f; if ((V === VL && x < xl) || (V === VR && x > xr) || mw * sc < 0.6) break;
        var w = mw * sc; g.poly([[x - w, at(V, yTop, x - w)], [x + w, at(V, yTop, x + w)], [x + w, at(V, yBot, x + w)], [x - w, at(V, yBot, x - w)]], Mu); nm++;
      }
    });
    var pt = fh * 0.35, Pa = C.pick([WL, WR, sky]); g.poly(face(VL, xl, yTop - pt, yTop), Pa); g.poly(face(VR, xr, yTop - pt, yTop), Pa);
    var cw = Math.max(2, Math.min(B.w, B.h) * 0.012); g.rect(xc - cw / 2, yTop - pt, cw, yBot - yTop + pt, C.pick([WL, WR, Pa]));
    return 'Two-Point · ' + (low ? 'Low' : 'High') + ' Eye Level · ' + nf + ' ' + mode + ' · ' + nm + ' Mullions';
  }

  // 11. Cube Cluster — a floating isometric polycube sculpture with hidden-face culling and flat three-ink faces
  function famCubes(g, C, rng, B, S) {
    var sky = g.bg, k = B.w / B.h > 1.5 ? 2 : 1, cw = B.w / k, tot = 0, t, i;
    var T = C.pick([sky]), L = C.pick([sky, T]), R = C.pick([sky, T, L]), T2 = C.pick([T, L, R]), L2 = C.pick([L, T2]), R2 = C.pick([R, T2, L2]);
    var faceMode = pickA(rng, ['Flat Faces', 'Checker Cubes', 'Inset Tiles']), floor = rng() < 0.5, In = C.pick([T, L, R]);
    field(g, C, rng, B, sky, [T, L, R, T2, L2, R2]);
    var N = rng.int(3, 5);
    for (t = 0; t < k; t++) {
      var Nn = t ? Math.max(3, N - 1) : N, occ = {}, list = [], c0 = Math.floor(Nn / 2), target = Math.round(Nn * Nn * Nn * rng.range(0.3, 0.48));
      var key = function (x, y, z) { return x + ',' + y + ',' + z; };
      occ[key(c0, c0, c0)] = 1; list.push([c0, c0, c0]);
      var guard = 0;
      while (list.length < target && guard++ < 5000) {
        var b = list[Math.floor(rng() * list.length)], d = pickA(rng, [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]), nx = b[0] + d[0], ny = b[1] + d[1], nz = b[2] + d[2];
        if (nx < 0 || ny < 0 || nz < 0 || nx >= Nn || ny >= Nn || nz >= Nn || occ[key(nx, ny, nz)]) continue;
        occ[key(nx, ny, nz)] = 1; list.push([nx, ny, nz]);
      }
      list.sort(function (p, q) { return (p[0] + p[1] + p[2]) - (q[0] + q[1] + q[2]) || p[2] - q[2]; });
      var a = Math.min(cw * 0.78 / (2 * 0.8660254 * Nn), B.h * 0.78 / (2 * Nn)) * (t ? 0.8 : 1), ccx = B.x + cw * (t + 0.5), ccy = B.y + B.h * 0.5;
      var P = isoP(ccx, ccy - Nn * 0.5 * a + Nn * a * 0.5 - (Nn * a) * 0.0, a), P0 = P(Nn / 2, Nn / 2, Nn / 2), dx = ccx - P0[0], dy = ccy - P0[1];
      P = isoP(ccx + dx, ccy - Nn * 0.5 * a + Nn * a * 0.5 + dy, a);
      if (t === 0 && C.inks.length >= 3) g.disc(ccx, ccy - Nn * a * 0.35, Nn * a * rng.range(0.6, 0.85), C.pick([sky, T]));
      if (floor) { var Fl = C.pick([sky, T, L, R]); g.poly([P(-0.5, -0.5, 0), P(Nn + 0.5, -0.5, 0), P(Nn + 0.5, Nn + 0.5, 0), P(-0.5, Nn + 0.5, 0)], Fl); }
      list.forEach(function (c) {
        var vis = [!occ[key(c[0] + 1, c[1], c[2])], !occ[key(c[0], c[1] + 1, c[2])], !occ[key(c[0], c[1], c[2] + 1)]], alt = faceMode === 'Checker Cubes' && (c[0] + c[1] + c[2]) % 2;
        cubeFaces(g, P, c[0], c[1], c[2], 1, alt ? T2 : T, alt ? L2 : L, alt ? R2 : R, vis);
        if (faceMode === 'Inset Tiles' && vis[2]) { var x0 = c[0] + 0.3, y0 = c[1] + 0.3, z1 = c[2] + 1; g.poly([P(x0, y0, z1), P(x0 + 0.4, y0, z1), P(x0 + 0.4, y0 + 0.4, z1), P(x0, y0 + 0.4, z1)], In); }
      });
      tot += list.length;
    }
    return 'Isometric 30° · ' + tot + ' Cubes · ' + N + '³ Lattice · ' + faceMode + (floor ? ' · Floor Plate' : ' · Floating') + (k > 1 ? ' · Twin Clusters' : '');
  }

  // 12. Spiral Stairwell — looking down a helical stair: log-spiral treads with nosings, a handrail and a deep eye
  function famSpiral(g, C, rng, B, S) {
    var V = [B.x + B.w * rng.range(0.42, 0.58), B.y + B.h * rng.range(0.42, 0.58)], i;
    var R0 = Math.hypot(Math.max(V[0] - B.x, B.x + B.w - V[0]), Math.max(V[1] - B.y, B.y + B.h - V[1])) * 1.5, qt = rng.range(0.5, 0.66), m = rng.int(10, 16), cwise = rng() < 0.5 ? 1 : -1;
    var rMin = S * rng.range(0.025, 0.04), seq = C.spectrum.slice(), so = rng.int(0, seq.length - 1), Nn = C.pick([]), Rl = C.pick([Nn]), bal = rng() < 0.55, Bl = C.pick([Rl]);
    var A1 = C.pick([Nn, Rl]), A2 = C.pick([Nn, Rl, A1]), mode = pickA(rng, ['Two-Tone', 'Spectrum Turns']);
    function Rf(ph) { return R0 * Math.pow(qt, ph / TAU); }
    var th0 = rng() * TAU, steps = 0, ph = 0, dth = TAU / m;
    g.rect(B.x, B.y, B.w, B.h, A1);
    while (Rf(ph) * qt > rMin && steps < 400) {
      var p0 = ph, p1 = ph + dth, pts = [], j, sub = 6;
      for (j = 0; j <= sub; j++) { var pp = p0 + (p1 - p0) * j / sub, a = th0 + cwise * pp, r = Rf(pp); pts.push([V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r]); }
      for (j = sub; j >= 0; j--) { pp = p0 + (p1 - p0) * j / sub; a = th0 + cwise * pp; r = Rf(pp) * qt; pts.push([V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r]); }
      var turn = Math.floor(steps / m), col = mode === 'Two-Tone' ? (steps % 2 ? A2 : A1) : seq[(so + turn + (steps % 2) * 2) % seq.length];
      if (col === Nn) col = steps % 2 ? A1 : A2;
      g.poly(pts, col);
      var nq = []; for (j = 0; j <= 3; j++) { pp = p0 + dth * 0.14 * j / 3; a = th0 + cwise * pp; nq.push([V[0] + Math.cos(a) * Rf(pp), V[1] + Math.sin(a) * Rf(pp)]); }
      for (j = 3; j >= 0; j--) { pp = p0 + dth * 0.14 * j / 3; a = th0 + cwise * pp; r = Rf(pp) * qt; nq.push([V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r]); }
      g.poly(nq, Nn);
      var rl = []; for (j = 0; j <= sub; j++) { pp = p0 + (p1 - p0) * j / sub; a = th0 + cwise * pp; rl.push([V[0] + Math.cos(a) * Rf(pp) * qt, V[1] + Math.sin(a) * Rf(pp) * qt]); }
      for (j = sub; j >= 0; j--) { pp = p0 + (p1 - p0) * j / sub; a = th0 + cwise * pp; rl.push([V[0] + Math.cos(a) * Rf(pp) * qt * 1.07, V[1] + Math.sin(a) * Rf(pp) * qt * 1.07]); }
      g.poly(rl, Rl);
      if (bal) { a = th0 + cwise * (p0 + dth / 2); r = Rf(p0 + dth / 2) * qt * 1.15; g.disc(V[0] + Math.cos(a) * r, V[1] + Math.sin(a) * r, Rf(p0) * 0.02, Bl); }
      ph = p1; steps++;
    }
    var re = Rf(ph) * qt * 1.02, E1 = C.pick([Rl]); g.disc(V[0], V[1], re, E1); g.disc(V[0], V[1], re * 0.55, C.pick([E1])); g.disc(V[0], V[1], re * 0.22, C.pick([E1, Rl]));
    return 'Top-Down Helix · ' + m + ' Steps/Turn · ' + Math.max(1, Math.round(steps / m)) + ' Turns · ' + (cwise > 0 ? 'Clockwise' : 'Counter-Clockwise') + ' · ' + mode + (bal ? ' · Balusters' : '');
  }

  var IMPL = {
    'vanishing-corridor': famCorridor, 'iso-slabs': famIso, 'stairwell-fold': famStairs, 'ribbon-tunnel': famTunnel,
    'perspective-check': famCheck, 'portal-frames': famPortals, 'horizon-runway': famRunway,
    'penrose-tribar': famTribar, 'stepwell-pit': famStepwell, 'two-point-facade': famTwoPoint, 'cube-cluster': famCubes, 'spiral-stairwell': famSpiral
  };
  var SKY_FAMS = { 'iso-slabs': 1, 'stairwell-fold': 1, 'perspective-check': 1, 'portal-frames': 1, 'horizon-runway': 1, 'penrose-tribar': 1, 'two-point-facade': 1, 'cube-cluster': 1 };
  /* ---------- print grain ---------- */
  var NOISE = null;
  function noiseTile() {
    if (NOISE) return NOISE;
    NOISE = new Int8Array(256 * 256);
    var s = 0x9e3779b9 | 0;
    for (var i = 0; i < NOISE.length; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1;
      NOISE[i] = Math.round(v * 2.2);
    }
    return NOISE;
  }
  function grain(ctx, W, H, ox, oy) {
    var T = noiseTile(), strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, i = 0;
      for (var y = 0; y < hh; y++) {
        var row = ((y + y0 + oy) & 255) << 8;
        for (var x = 0; x < W; x++, i += 4) {
          var n = T[row | ((x + ox) & 255)];
          if (n) {
            var r = d[i] + n, g = d[i + 1] + n, b = d[i + 2] + n;
            d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
          }
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, y0);
    }
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['perspekt'] = {
    id: 'perspekt',
    name: 'PERSPEKT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f2ede3', '#1c1c1c', '#e63b2e', '#f2b705', '#1f5fa8'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.34 ? 'paper' : u < 0.64 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var g = Prim(ctx);
            var Bx = { x: 0, y: 0, w: W, h: H }; // full-bleed: the panel IS the canvas (18 Dec 2026 retrofit)
      // channel / sky colour: the ground, or (for open compositions with enough inks) a mid ink plate
      g.bg = SKY_FAMS[fam.id] && C.inks.length >= 3 && rng() < 0.45 ? C.pick([C.G]) : C.G;
      ctx.save(); ctx.beginPath(); ctx.rect(Bx.x, Bx.y, Bx.w, Bx.h); ctx.clip();
      var structure = IMPL[fam.id](g, C, rng, Bx, S);
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc overlaid bottom-right, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // every palette colour incl. ground (no margin shows it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - kr - S * 0.02, kx = W - S * 0.02 - kr;
      for (var i = inks.length - 1; i >= 0; i--) { g.disc(kx, ky, kr, inks[i].hex); kx -= step; }
      g.rect(kx - step * 0.3 - S * 0.04, ky - Math.max(0.5, S * 0.0009), S * 0.04, Math.max(1, S * 0.0018), C.K);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: structure,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Plate' : ground === 'obsidian' ? 'Obsidian' : 'Chroma Plate' },
          { name: 'Projection', value: structure }
        ]
      };
    }
  };
})();
