// SPANDRA — museum-gallery neo-Bauhaus spandrel poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 4 of 8 spun out of KAPSULA's Spandrel Dance family (KAPSULA, TOTEMA, RONDA and SERPENTA
// are unchanged). Pure flat screenprint geometry on Canvas 2D: exact quarter-circle (quarter-ellipse when a
// snapped module is a pixel off square) tiles, concave spandrels (the exact corner leftover between a module
// and its inscribed quarter-circle), multi-band concentric quarter fans, 4-pointed concave pinch stars
// (astroids formed by four tangent quarter-circles), vesica leaf lenses (two opposed quarter-circles),
// pole-tangent nested Bauhaus eyes, half discs and seigaiha scale fans. Every module grid is snapped to
// integer pixels and every tile is a flush rectangle, so seams lock with no anti-aliasing cracks. No
// gradients, blur, shadows, 3D shading or text. Edge-to-edge retrofit (18 Dec 2026): no
// plate margin; the tile grid bleeds past all canvas edges. A printer's colour key (every
// ink) is inset at bottom-right and a +/-2-level mono print grain is applied, so every
// palette colour stays present in the pixels.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Quadrant Waltz [quadrant-waltz]   Arch Cathedral [arch-cathedral]   Pinch Star [pinch-star]
//   Wave Tiling [wave-tiling]         Eye Courtyard [eye-courtyard]     Fan Cascade [fan-cascade]
//   Split Medallion [split-medallion]
//   Petal Vault [petal-vault]   Scallop Zipper [scallop-zipper]
//   Pointed Arcade [pointed-arcade]   Windmill Rosette [windmill-rosette]
//   Checker Weave [checker-weave]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Tiling (real seeded parameters, e.g. "6×4 Grid · 2 Super-Tiles · 5 Motifs · Flush Seams").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'quadrant-waltz', name: 'Quadrant Waltz', w: 5 },
    { id: 'arch-cathedral', name: 'Arch Cathedral', w: 5 },
    { id: 'pinch-star', name: 'Pinch Star', w: 5 },
    { id: 'wave-tiling', name: 'Wave Tiling', w: 5 },
    { id: 'eye-courtyard', name: 'Eye Courtyard', w: 5 },
    { id: 'fan-cascade', name: 'Fan Cascade', w: 5 },
    { id: 'split-medallion', name: 'Split Medallion', w: 5 },
    { id: 'petal-vault', name: 'Petal Vault', w: 5 },
    { id: 'scallop-zipper', name: 'Scallop Zipper', w: 5 },
    { id: 'pointed-arcade', name: 'Pointed Arcade', w: 5 },
    { id: 'windmill-rosette', name: 'Windmill Rosette', w: 5 },
    { id: 'checker-weave', name: 'Checker Weave', w: 5 }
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

  /* ---------- exact spandrel geometry ---------- */
  // A cell is an integer rectangle {x, y, w, h}. Corner k: 0 TL, 1 TR, 2 BR, 3 BL. The quarter centred at corner k
  // opens into the cell over angles [k*90°, k*90°+90°] (canvas y down), radii fx*w, fy*h — a quarter-circle that
  // becomes a quarter-ellipse only when integer snapping makes a module a pixel off square, so arcs always land
  // exactly on the cell's far edges and neighbouring tiles lock flush.
  function corner(c, k) { return k === 0 ? [c.x, c.y] : k === 1 ? [c.x + c.w, c.y] : k === 2 ? [c.x + c.w, c.y + c.h] : [c.x, c.y + c.h]; }
  function Prim(ctx) {
    var g = { ctx: ctx };
    g.rect = function (x, y, w, h, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    g.cell = function (cl, c) { g.rect(cl.x, cl.y, cl.w, cl.h, c); };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.ell = function (x, y, rx, ry, c) { if (rx <= 0.3 || ry <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); };
    g.qe = function (cx, cy, rx, ry, k, c) {
      if (rx <= 0.3 || ry <= 0.3) return; var a0 = k * HP; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.ellipse(cx, cy, rx, ry, 0, a0, a0 + HP); ctx.closePath(); ctx.fill();
    };
    g.quarter = function (cl, k, f, c) { var p = corner(cl, k); g.qe(p[0], p[1], cl.w * f, cl.h * f, k, c); };
    // concave spandrel: the cell minus its full inscribed quarter centred at corner k
    g.spandrel = function (cl, k, c) {
      var p = corner(cl, k), q = corner(cl, (k + 2) % 4), a0 = k * HP;
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(p[0] + Math.cos(a0) * cl.w, p[1] + Math.sin(a0) * cl.h);
      ctx.ellipse(p[0], p[1], cl.w, cl.h, 0, a0, a0 + HP);
      ctx.lineTo(q[0], q[1]); ctx.closePath(); ctx.fill();
    };
    // vesica leaf: intersection of the quarters centred at corners k and k+2
    g.leaf = function (cl, k, c) {
      var p = corner(cl, k), q = corner(cl, (k + 2) % 4), a0 = k * HP, a1 = ((k + 2) % 4) * HP;
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(p[0] + Math.cos(a0) * cl.w, p[1] + Math.sin(a0) * cl.h);
      ctx.ellipse(p[0], p[1], cl.w, cl.h, 0, a0, a0 + HP);
      ctx.ellipse(q[0], q[1], cl.w, cl.h, 0, a1, a1 + HP);
      ctx.closePath(); ctx.fill();
    };
    // 4-pointed concave pinch star (astroid) bounded by four quarter-circles centred at the box corners
    g.star = function (cx, cy, rx, ry, c) {
      if (rx <= 0.3 || ry <= 0.3) return;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy - ry);
      ctx.ellipse(cx + rx, cy - ry, rx, ry, 0, PI, HP, true);
      ctx.ellipse(cx + rx, cy + ry, rx, ry, 0, 3 * HP, PI, true);
      ctx.ellipse(cx - rx, cy + ry, rx, ry, 0, 0, -HP, true);
      ctx.ellipse(cx - rx, cy - ry, rx, ry, 0, HP, 0, true);
      ctx.closePath(); ctx.fill();
    };
    g.diamond = function (cx, cy, rx, ry, c) { if (rx <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy - ry); ctx.lineTo(cx + rx, cy); ctx.lineTo(cx, cy + ry); ctx.lineTo(cx - rx, cy); ctx.closePath(); ctx.fill(); };
    // half disc (ellipse) on edge e of a cell (0 top, 1 right, 2 bottom, 3 left), bulging inward
    g.halfEdge = function (cl, e, f, c) {
      var cx = [cl.x + cl.w / 2, cl.x + cl.w, cl.x + cl.w / 2, cl.x][e], cy = [cl.y, cl.y + cl.h / 2, cl.y + cl.h, cl.y + cl.h / 2][e];
      var rx = e % 2 ? cl.w * f : cl.w / 2 * f, ry = e % 2 ? cl.h / 2 * f : cl.h * f, a0 = [0, HP, PI, -HP][e];
      if (rx <= 0.3 || ry <= 0.3) return;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.ellipse(cx, cy, rx, ry, 0, a0, a0 + PI); ctx.closePath(); ctx.fill();
    };
    // pole-tangent nested Bauhaus eye
    g.eye = function (cx, cy, r, cols, a) {
      var u = Math.cos(a), v = Math.sin(a), n = cols.length;
      for (var i = 0; i < n; i++) { var ri = r * (1 - i * 0.68 / n) * (i ? 0.92 : 1); g.disc(cx + u * (r - ri), cy + v * (r - ri), ri, cols[i]); }
    };
    return g;
  }

  /* ---------- integer module grid filling the panel exactly ---------- */
  function gridIn(B, n) {
    var land = B.w >= B.h, rows, cols, i;
    if (land) { rows = n; cols = Math.max(1, Math.round(B.w / (B.h / n))); } else { cols = n; rows = Math.max(1, Math.round(B.h / (B.w / n))); }
    var xs = [], ys = [];
    for (i = 0; i <= cols; i++) xs.push(Math.round(B.x + i * B.w / cols));
    for (i = 0; i <= rows; i++) ys.push(Math.round(B.y + i * B.h / rows));
    return { cols: cols, rows: rows, xs: xs, ys: ys, u: Math.min(B.w / cols, B.h / rows) };
  }
  function cellAt(G, r, c, s, t) { s = s || 1; t = t || s; return { x: G.xs[c], y: G.ys[r], w: G.xs[c + s] - G.xs[c], h: G.ys[r + t] - G.ys[r] }; }
  function nbCols(M, r, c) {
    var o = [];
    if (r > 0 && M[r - 1][c]) o.push(M[r - 1][c]);
    if (c > 0 && M[r][c - 1]) o.push(M[r][c - 1]);
    if (r > 0 && c > 0 && M[r - 1][c - 1]) o.push(M[r - 1][c - 1]);
    if (r > 0 && M[r - 1][c + 1]) o.push(M[r - 1][c + 1]);
    return o;
  }
  function mat(rows, cols) { var M = []; for (var r = 0; r < rows; r++) { M.push([]); for (var c = 0; c < cols; c++) M[r].push(null); } return M; }
  // paint a single-module spandrel motif
  var MOTIF = { quarter: 'Quarter', spandrel: 'Spandrel', ring: 'Quarter Ring', half: 'Half Disc', leaf: 'Leaf', twin: 'Twin Quarters', fan: 'Fan', star: 'Pinch Star' };
  function motif(g, C, kind, cl, k, bg, A, B2) {
    if (kind === 'quarter') g.quarter(cl, k, 1, A);
    else if (kind === 'spandrel') g.spandrel(cl, k, A);
    else if (kind === 'ring') { g.quarter(cl, k, 1, A); g.quarter(cl, k, 0.62, bg); g.quarter(cl, k, 0.34, B2); }
    else if (kind === 'half') g.halfEdge(cl, k, 1, A);
    else if (kind === 'leaf') { g.leaf(cl, k % 2, A); }
    else if (kind === 'twin') { g.quarter(cl, k, 0.5, A); g.quarter(cl, (k + 2) % 4, 0.5, B2); }
    else if (kind === 'fan') { g.quarter(cl, k, 1, A); g.quarter(cl, k, 0.67, B2); g.quarter(cl, k, 0.34, A); }
    else if (kind === 'star') { g.star(cl.x + cl.w / 2, cl.y + cl.h / 2, cl.w / 2, cl.h / 2, A); }
  }

  /* ================= families ================= */

  // 1. Quadrant Waltz — multi-scale grid of quarters, spandrels and quarter-rings in a rhythmic orientation field
  function famWaltz(g, C, rng, B, S) {
    var n = rng.int(3, 5), G = gridIn(B, n), M = mat(G.rows, G.cols), occ = mat(G.rows, G.cols), r, c, i;
    var fa = rng.range(0.5, 1.1), fb = rng.range(0.3, 0.9), ph = rng() * TAU, ph2 = rng() * TAU, fc = rng.range(0.4, 1.2);
    var all = ['quarter', 'spandrel', 'ring', 'half', 'leaf', 'twin', 'fan'], kinds = ['quarter', 'spandrel'];
    var pool = all.slice(2), nk = rng.int(2, 4);
    for (i = 0; i < nk; i++) kinds.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
    var supers = [], ns = G.cols >= 3 && G.rows >= 3 ? rng.int(1, Math.max(1, Math.floor(G.cols * G.rows / 10))) : 0;
    for (i = 0; i < ns * 6 && supers.length < ns; i++) {
      var sr = rng.int(0, G.rows - 2), sc = rng.int(0, G.cols - 2);
      if (occ[sr][sc] || occ[sr + 1][sc] || occ[sr][sc + 1] || occ[sr + 1][sc + 1]) continue;
      occ[sr][sc] = occ[sr + 1][sc] = occ[sr][sc + 1] = occ[sr + 1][sc + 1] = 1; supers.push({ r: sr, c: sc });
    }
    function orient(r, c) { var t = Math.sin(c * fa + r * fb + ph) + 0.6 * Math.sin(r * fc - c * 0.7 + ph2); return ((Math.floor((t + 1.6) / 3.2 * 4 + c * 0.5) % 4) + 4) % 4; }
    function kindAt(r, c) { var t = Math.sin(c * fa + r * fb + ph); return kinds[(((Math.floor((t + 2) * 2.3) + r + c * 2) % kinds.length) + kinds.length) % kinds.length]; }
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      if (occ[r][c]) continue;
      var cl = cellAt(G, r, c), bg = C.pick(nbCols(M, r, c), { allowGround: rng() < 0.22 }); M[r][c] = bg;
      var A = C.pick([bg]), B2 = C.pick([bg, A], { allowGround: true });
      g.cell(cl, bg); motif(g, C, kindAt(r, c), cl, orient(r, c), bg, A, B2);
    }
    supers.forEach(function (s) {
      var cl = cellAt(G, s.r, s.c, 2), nb = nbCols(M, s.r, s.c).concat(s.c + 2 < G.cols && M[s.r][s.c + 2] ? [M[s.r][s.c + 2]] : []);
      var bg = C.pick(nb), A = C.pick([bg]), B2 = C.pick([bg, A], { allowGround: true }), k = orient(s.r, s.c);
      M[s.r][s.c] = M[s.r + 1][s.c] = M[s.r][s.c + 1] = M[s.r + 1][s.c + 1] = bg;
      g.cell(cl, bg); motif(g, C, pickA(rng, ['ring', 'fan', 'quarter', 'spandrel']), cl, k, bg, A, B2);
    });
    return G.cols + '×' + G.rows + ' Grid · ' + supers.length + ' Super-Tile' + (supers.length === 1 ? '' : 's') + ' · ' + kinds.length + ' Motifs · Flush Seams';
  }

  // 2. Arch Cathedral — tiers of paired quarter-circle vaults, concave pendentives and plinth columns
  function famCathedral(g, C, rng, B, S) {
    var land = B.w >= B.h, T = land ? rng.int(2, 3) : rng.int(3, 4), i, t;
    var rise = rng() < 0.6, wts = [], tot = 0;
    for (t = 0; t < T; t++) { var w = rise ? Math.pow(0.72, t) : 1; wts.push(w); tot += w; }
    var ys = [B.y + B.h], acc = 0;
    for (t = 0; t < T; t++) { acc += wts[t]; ys.push(Math.round(B.y + B.h - B.h * acc / tot)); }
    ys[T] = B.y;
    var V = C.pick([]), Pd = C.pick([V]), Cc = C.pick([V, Pd], { allowGround: true }), V2 = (rng(), C.pick([Pd, Cc])), In = C.pick([V, V2]); // vaults always split: side edges cut through alternating vault halves
    var nested = rng() < 0.6, bays = [], splitV = V2 !== V;
    var base = Math.max(1, Math.round(B.w / ((ys[0] - ys[1]) * rng.range(0.7, 1.05))));
    for (t = 0; t < T; t++) {
      var y0 = ys[t + 1], y1 = ys[t], th = y1 - y0, nb = rise ? Math.max(1, Math.round(base * (1 + t * rng.range(0.5, 1)))) : base;
      nb = Math.max(nb, Math.round(B.w / (th * 1.25)));
      bays.push(nb);
      var wall = t % 2 ? Pd : C.pick([V, Pd, Cc]), Vt = t % 2 ? V2 : V, V2t = t % 2 ? V : V2; // vault halves swap each tier
      g.rect(B.x, y0, B.w, th, wall);
      var cw = Math.max(1, Math.round(B.w / nb * 0.1)), plinth = Math.max(1, Math.round(th * 0.07)), xs = [];
      for (i = 0; i <= nb + 1; i++) xs.push(Math.round(B.x + (i - 0.5) * B.w / nb)); // half-bay offset: edges cut through vault centres, not solid vault halves
      for (i = 0; i < nb + 1; i++) {
        var ax = xs[i] + Math.ceil(cw / 2), bx = xs[i + 1] - Math.floor(cw / 2), aw = bx - ax, mid = Math.round(ax + aw / 2);
        var rx = mid - ax, ry = Math.min(rx * 1.0, (th - plinth) * 0.62), spring = Math.round(y0 + ry);
        // pendentives (wall colour) remain in the two concave spandrels above the vault
        var lc = { x: ax, y: y0, w: mid - ax, h: spring - y0 }, rc = { x: mid, y: y0, w: bx - mid, h: spring - y0 };
        g.cell(lc, wall); g.cell(rc, wall);
        g.qe(mid, spring, mid - ax, spring - y0, 2, Vt); g.qe(mid, spring, bx - mid, spring - y0, 3, V2t);
        g.rect(ax, spring, mid - ax, y1 - plinth - spring, Vt); g.rect(mid, spring, bx - mid, y1 - plinth - spring, V2t);
        if (nested && aw > 8) {
          var f = 0.56, ix = Math.round((mid - ax) * f), iy = Math.round((spring - y0) * f);
          g.qe(mid, spring, ix, iy, 2, In); g.qe(mid, spring, ix, iy, 3, In);
          g.rect(mid - ix, spring, 2 * ix, y1 - plinth - spring, In);
          if ((i + t) % 2 === 0) g.disc(mid, spring, Math.min(ix, iy) * 0.36, splitV ? Vt : V2t);
        }
      }
      // plinth columns, capitals and stylobate band
      g.rect(B.x, y1 - plinth, B.w, plinth, Cc);
      for (i = 0; i <= nb + 1; i++) {
        var cx = xs[i] - Math.floor(cw / 2); g.rect(cx, y0, cw, th, Cc);
        var capW = Math.round(cw * 2.4), capH = Math.max(1, Math.round(plinth * 0.8)), sp = Math.round(y0 + Math.min((xs[1] - xs[0]) / 2 - cw / 2, (th - plinth) * 0.62));
        g.rect(xs[i] - Math.round(capW / 2), sp - capH, capW, capH, Cc);
      }
    }
    return T + ' Tiers · ' + bays.slice().reverse().join('/') + ' Bays · ' + (splitV ? 'Paired Split Vaults' : 'Paired Vaults') + (nested ? ' · Nested Arches' : '') + ' · Plinth Columns';
  }

  // 3. Pinch Star — astroid lattice where four quarter-circles meet around a flat-colour void
  function famStar(g, C, rng, B, S) {
    var n = rng.int(2, 4), G = gridIn(B, n), r, c, layout = pickA(rng, ['Symmetric', 'Staggered', 'Hero']);
    if (layout === 'Hero' && (G.cols < 2 || G.rows < 2)) layout = 'Symmetric';
    var voidKind = pickA(rng, ['Diamond Void', 'Nested Star', 'Eye Void', 'Disc Void']);
    var scheme = pickA(rng, ['Checker', 'Diagonal', 'Radial']);
    var S1 = C.pick([]), S2 = rng() < 0.7 ? C.pick([S1]) : S1, D1 = C.pick([S1, S2]), D2 = rng() < 0.65 ? C.pick([S1, S2, D1], { allowGround: true }) : D1, Vd = C.pick([S1, S2]);
    var cx0 = (G.cols - 1) / 2, cy0 = (G.rows - 1) / 2;
    function starCol(r, c) { var q = scheme === 'Checker' ? (r + c) % 2 : scheme === 'Diagonal' ? ((r + c) % 3 === 0 ? 1 : 0) : Math.round(Math.hypot(c - cx0, r - cy0)) % 2; return q ? S2 : S1; }
    function vCol(r, c) { return (r + c) % 2 ? D2 : D1; }
    function voidAt(x, y, rx, ry, sc) {
      if (voidKind === 'Diamond Void') g.diamond(x, y, rx * 0.36, ry * 0.36, Vd);
      else if (voidKind === 'Nested Star') { g.star(x, y, rx * 0.5, ry * 0.5, Vd); g.diamond(x, y, rx * 0.12, ry * 0.12, sc); }
      else if (voidKind === 'Eye Void') g.eye(x, y, Math.min(rx, ry) * 0.3, [Vd, sc, Vd], -HP);
      else g.disc(x, y, Math.min(rx, ry) * 0.26, Vd);
    }
    var w0 = G.xs[1] - G.xs[0], sh = Math.round(w0 / 2);
    for (r = 0; r < G.rows; r++) {
      var y = G.ys[r], h = G.ys[r + 1] - y, stag = layout === 'Staggered' && r % 2 === 1;
      g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(B.x, y, B.w, h); g.ctx.clip();
      for (c = 0; c < G.cols + (stag ? 1 : 0); c++) {
        var x = stag ? B.x - sh + c * w0 : G.xs[c], w = stag ? w0 : G.xs[c + 1] - G.xs[c];
        var cl = { x: x, y: y, w: w, h: h }, sc = starCol(r, c);
        g.cell(cl, sc);
        for (var k = 0; k < 4; k++) g.quarter(cl, k, 0.5, vCol(r + (k >= 2 ? 1 : 0), c + (k === 1 || k === 2 ? 1 : 0) + (stag ? r : 0)));
        voidAt(x + w / 2, y + h / 2, w / 2, h / 2, sc);
      }
      g.ctx.restore();
    }
    // inner nucleus on full vertex discs
    if (layout !== 'Staggered') for (r = 1; r < G.rows; r++) for (c = 1; c < G.cols; c++) if ((r + c) % 2 === 0) g.disc(G.xs[c], G.ys[r], G.u * 0.14, starCol(r, c));
    var hero = '';
    if (layout === 'Hero') {
      var hr = rng.int(0, G.rows - 2), hc = rng.int(0, G.cols - 2), hcl = cellAt(G, hr, hc, 2), Hs = C.pick([D1, D2]);
      g.cell(hcl, Hs);
      for (var k2 = 0; k2 < 4; k2++) g.quarter(hcl, k2, 0.5, k2 % 2 ? D2 : D1);
      g.quarter(hcl, 0, 0.32, S1); g.quarter(hcl, 2, 0.32, S1); g.quarter(hcl, 1, 0.32, S2); g.quarter(hcl, 3, 0.32, S2);
      voidAt(hcl.x + hcl.w / 2, hcl.y + hcl.h / 2, hcl.w / 2, hcl.h / 2, Hs);
      hero = ' · 2×2 Hero Star';
    }
    return G.cols + '×' + G.rows + ' Star Lattice · ' + layout + ' · ' + scheme + ' · ' + voidKind + hero;
  }

  // 4. Wave Tiling — undulating ribbons of phase-aligned quarter arcs with contrasting concave spandrel fills
  function famWave(g, C, rng, B, S) {
    var land = B.w >= B.h, n = land ? rng.int(4, 6) : rng.int(5, 7), G = gridIn(B, n), r, c;
    var pattern = pickA(rng, ['Scallop', 'Ogee', 'Pointed', 'Mixed']), shift = pickA(rng, ['Aligned', 'Interlocked', 'Drift']);
    var accents = rng() < 0.6, nc = Math.min(C.inks.length + 1, rng.int(3, 4)), seq = [], prev = null, i;
    for (i = 0; i < nc; i++) { prev = C.pick(seq.length ? [seq[seq.length - 1]].concat(i === nc - 1 ? [seq[0]] : []) : [], { allowGround: i > 0 && rng() < 0.3 }); seq.push(prev); }
    var bands = [];
    for (i = 0; i <= G.rows; i++) bands.push(seq[i % seq.length]);
    var Acc = C.pick(seq.slice(0, 2));
    for (r = 0; r < G.rows; r++) {
      var Tc = bands[r], Bc = bands[r + 1], ph = shift === 'Aligned' ? 0 : shift === 'Interlocked' ? r % 2 : Math.floor(r / 2) % 2;
      var rowPat = pattern === 'Mixed' ? pickA(rng, ['Scallop', 'Ogee', 'Pointed']) : pattern;
      for (c = 0; c < G.cols; c++) {
        var cl = cellAt(G, r, c), rising = (c + ph) % 2 === 0, pair = Math.floor((c + ph) / 2);
        var convex = rowPat === 'Scallop' ? true : rowPat === 'Pointed' ? false : pair % 2 === 0 ? rising : !rising;
        var k, fill, qc;
        if (rising) { if (convex) { fill = Tc; k = 2; qc = Bc; } else { fill = Bc; k = 0; qc = Tc; } }
        else { if (convex) { fill = Tc; k = 3; qc = Bc; } else { fill = Bc; k = 1; qc = Tc; } }
        g.cell(cl, fill); g.quarter(cl, k, 1, qc);
        if (accents && (c + r) % 3 === 0) g.quarter(cl, (k + 2) % 4, 0.27, C.dist(Acc, fill) > 30 ? Acc : C.pick([fill, qc]));
      }
    }
    return G.rows + ' Bands · ' + G.cols + ' Cells · ' + pattern + ' Waves · ' + shift + (accents ? ' · Trough Dots' : '');
  }

  // 5. Eye Courtyard — hierarchical square blocks of eye discs, vesica leaves and sweeping spandrels
  function famCourtyard(g, C, rng, B, S) {
    var n = rng.int(4, 6), G = gridIn(B, n), occ = mat(G.rows, G.cols), M = mat(G.rows, G.cols), blocks = [], r, c, s;
    var hs = Math.min(G.rows, G.cols) >= 4 && rng() < 0.55 ? 3 : 2, hr = rng.int(0, G.rows - hs), hc = rng.int(0, G.cols - hs);
    function place(r, c, s) { for (var a = 0; a < s; a++) for (var b = 0; b < s; b++) occ[r + a][c + b] = 1; blocks.push({ r: r, c: c, s: s }); }
    function fits(r, c, s) { if (r + s > G.rows || c + s > G.cols) return false; for (var a = 0; a < s; a++) for (var b = 0; b < s; b++) if (occ[r + a][c + b]) return false; return true; }
    place(hr, hc, hs); blocks[0].hero = 1;
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      if (occ[r][c]) continue;
      s = fits(r, c, 2) && rng() < 0.42 ? 2 : 1; place(r, c, s);
    }
    var nEye = 0, nLeaf = 0;
    blocks.forEach(function (b) {
      var cl = cellAt(G, b.r, b.c, b.s), nb = [];
      for (var a = 0; a < b.s; a++) { if (b.r > 0 && M[b.r - 1][b.c + a]) nb.push(M[b.r - 1][b.c + a]); if (b.c > 0 && M[b.r + a][b.c - 1]) nb.push(M[b.r + a][b.c - 1]); }
      var bg = C.pick(nb, { allowGround: rng() < 0.2 });
      for (var a2 = 0; a2 < b.s; a2++) for (var b2 = 0; b2 < b.s; b2++) M[b.r + a2][b.c + b2] = bg;
      var A = C.pick([bg]), A2 = C.pick([bg, A], { allowGround: true }), A3 = C.pick([A2]), k = rng.int(0, 3);
      g.cell(cl, bg);
      var cx = cl.x + cl.w / 2, cy = cl.y + cl.h / 2, rr = Math.min(cl.w, cl.h) / 2;
      var kind = b.s >= 2 ? (b.hero ? 'eye' : pickA(rng, ['eye', 'leaf', 'quad', 'eye'])) : pickA(rng, ['quarter', 'spandrel', 'leaf', 'half', 'ring', 'eye']);
      if (kind === 'eye') {
        // disc of 4 exact quarters (corners left as concave spandrels), quadrant split, then nested eye
        for (var q = 0; q < 4; q++) g.qe(cx, cy, cl.w / 2, cl.h / 2, q, b.s >= 2 && q % 2 ? A2 : A);
        g.eye(cx, cy, rr * (b.s >= 2 ? 0.72 : 0.6), b.s >= 2 ? [A3, C.pick([A3]), A] : [A2, A], k * HP + PI / 4);
        if (b.s >= 2) for (q = 0; q < 4; q++) g.quarter(cl, q, 0.16, A2);
        nEye++;
      } else if (kind === 'leaf') {
        g.leaf(cl, k % 2, A); g.eye(cx, cy, rr * 0.3, [A2, A3], k * HP); nLeaf++;
        g.quarter(cl, (k % 2) + 1, b.s >= 2 ? 0.34 : 0.4, A2);
      } else if (kind === 'quad') {
        var h2 = { w: cl.w / 2, h: cl.h / 2 };
        [[0, 0, 2], [1, 0, 3], [1, 1, 0], [0, 1, 1]].forEach(function (p, j) { var sc = { x: cl.x + p[0] * h2.w, y: cl.y + p[1] * h2.h, w: h2.w, h: h2.h }; g.spandrel(sc, p[2], j % 2 ? A : A2); });
        g.star(cx, cy, cl.w / 4, cl.h / 4, A3); nEye++;
      } else motif(g, C, kind, cl, k, bg, A, A2);
    });
    return blocks.length + ' Blocks · ' + hs + '×' + hs + ' Hero Eye · ' + nEye + ' Eyes / ' + nLeaf + ' Lenses';
  }

  // 6. Fan Cascade — multi-band concentric quarter fans with dark/light spandrel corners, or a seigaiha scale cascade
  function famFans(g, C, rng, B, S) {
    var mode = rng() < 0.68 ? 'Grid' : 'Scale', nb = rng.int(3, 6), i;
    var spec = C.spectrum.filter(function (h) { return h !== C.G; }), st = rng.int(0, spec.length - 1);
    if (spec.length < 2) spec = C.inks.map(function (c) { return c.hex; }).concat([C.G]);
    function band(j, avoid) { var h = spec[(st + j) % spec.length]; return h === avoid ? spec[(st + j + 1) % spec.length] : h; }
    var dark = C.dark, light = C.light;
    if (mode === 'Grid') {
      var n = rng.int(2, 4), G = gridIn(B, n), flow = pickA(rng, ['Bloom', 'Cascade', 'Rotor', 'Diagonal']), r, c;
      for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
        var cl = cellAt(G, r, c), k = flow === 'Bloom' ? [[2, 3], [1, 0]][r % 2][c % 2] : flow === 'Cascade' ? (r % 2 ? 3 : 0) : flow === 'Rotor' ? (r + c) % 4 : ((r + c) % 2 ? 0 : 2);
        var bg = (r + c) % 2 ? dark : light, prev = bg;
        g.cell(cl, bg);
        for (i = 0; i < nb; i++) { var col = band(i + r + c, prev); if (col === prev) col = C.pick([prev]); g.quarter(cl, k, 1 - i / nb, col); prev = col; }
      }
      return G.cols + '×' + G.rows + ' Grid · ' + nb + '-Band Fans · ' + flow + ' · Dark/Light Spandrels';
    }
    var n2 = rng.int(3, 5), R = Math.max(4, Math.round(Math.min(B.w, B.h) / n2 / 1.0)), stepY = Math.round(R / 2), row = 0, y;
    g.rect(B.x, B.y, B.w, B.h, dark);
    for (y = B.y - R; y <= B.y + B.h + R; y += stepY, row++) {
      var off = row % 2 ? R : 0;
      for (var x = B.x - 2 * R + off; x <= B.x + B.w + 2 * R; x += 2 * R) {
        var prevc = null, ci = Math.round((x - B.x) / (2 * R)) + row;
        for (i = 0; i < nb; i++) { var cc = i === 0 ? (row % 2 ? light : dark) : band(i + ci, prevc); if (cc === prevc) cc = C.pick([prevc]); g.disc(x, y, R * (1 - i / nb), cc); prevc = cc; }
      }
    }
    return nb + '-Band Scale Cascade · ' + row + ' Rows · R ' + R + 'px · Dark/Light Rims';
  }

  // 7. Split Medallion — centred (or twin) medallion in four concave spandrel brackets with quadrant colour splits
  function famMedallion(g, C, rng, B, S) {
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, twin = L / Sh >= 1.55, i, q;
    var oval = !twin && L / Sh > 1.12 && rng() < 0.55, nm = twin ? 2 : 1;
    var ms = twin ? Math.min(Sh, Math.floor(L / 2)) : Sh, ml = oval ? Math.min(L, Math.round(Sh * rng.range(1.12, 1.3))) : ms;
    var tot = ml * nm, start = Math.round((L - tot) / 2);
    var Bg = C.pick([]), Fr = C.pick([Bg]);
    g.rect(B.x, B.y, B.w, B.h, Bg);
    // frieze tiles in the side wings
    var wings = 0;
    if (start > 2) {
      var wn = Math.max(1, Math.round(start / (Sh / rng.int(3, 5)))), rows = Math.max(1, Math.round(Sh / (start / wn)));
      [0, 1].forEach(function (side) {
        var a0 = side ? start + tot : 0, a1 = side ? L : start;
        for (var a = 0; a < wn; a++) for (var b = 0; b < rows; b++) {
          var u0 = Math.round(a0 + a * (a1 - a0) / wn), u1 = Math.round(a0 + (a + 1) * (a1 - a0) / wn), v0 = Math.round(b * Sh / rows), v1 = Math.round((b + 1) * Sh / rows);
          var cl = land ? { x: B.x + u0, y: B.y + v0, w: u1 - u0, h: v1 - v0 } : { x: B.x + v0, y: B.y + u0, w: v1 - v0, h: u1 - u0 };
          var k = ((a + b + side) % 2 ? 0 : 2) + side;
          g.cell(cl, (a + b) % 2 ? Bg : Fr); g.quarter(cl, k % 4, 1, (a + b) % 2 ? Fr : Bg);
        }
      });
      wings = 1;
    }
    var core = pickA(rng, ['Eye Core', 'Pinch Star Core', 'Leaf Cross Core']), nr = rng.int(2, 5), split = pickA(rng, ['2-Ink', '4-Ink']);
    for (var mi = 0; mi < nm; mi++) {
      var p0 = start + mi * ml, cl = land ? { x: B.x + p0, y: B.y, w: ml, h: Sh } : { x: B.x, y: B.y + p0, w: Sh, h: ml };
      var Br = C.pick([Bg]), Q = [C.pick([Br]), null, null, null];
      Q[1] = C.pick([Br, Q[0]]); Q[2] = split === '4-Ink' ? C.pick([Br, Q[1]]) : Q[0]; Q[3] = split === '4-Ink' ? C.pick([Br, Q[2], Q[0]]) : Q[1];
      if (mi) Q.push(Q.shift());
      g.cell(cl, Br);
      var cx = cl.x + cl.w / 2, cy = cl.y + cl.h / 2, rx = cl.w / 2, ry = cl.h / 2;
      for (i = 0; i < nr; i++) {
        var f = 1 - i / (nr + 1.2);
        for (q = 0; q < 4; q++) g.qe(cx, cy, rx * f, ry * f, q, Q[(q + i) % 4]);
      }
      // bracket accents in the four concave spandrels
      var Ac = C.pick([Br]);
      for (q = 0; q < 4; q++) g.quarter(cl, q, 0.15, Ac);
      var cr = Math.min(rx, ry) / (nr + 1.2) * 1.1;
      if (core === 'Eye Core') g.eye(cx, cy, cr, [Br, Q[0], Br], -HP + mi * PI);
      else if (core === 'Pinch Star Core') { g.star(cx, cy, cr, cr, Br); g.disc(cx, cy, cr * 0.18, Ac); }
      else { var lc = { x: cx - cr, y: cy - cr, w: 2 * cr, h: 2 * cr }; g.leaf(lc, 0, Br); g.leaf(lc, 1, Br); g.disc(cx, cy, cr * 0.2, Ac); }
    }
    return (twin ? 'Twin Medallions' : oval ? 'Oval Medallion' : 'Medallion') + ' · ' + split + ' Quadrant Split · ' + nr + ' Concentric Arcs · ' + core + (wings ? ' · Frieze Wings' : '');
  }

  /* ================= 12-family expansion (min12 batch 2) ================= */
  function shrink(cl, f) { return { x: cl.x + cl.w * (1 - f) / 2, y: cl.y + cl.h * (1 - f) / 2, w: cl.w * f, h: cl.h * f }; }

  // 8. Petal Vault — alternating-diagonal vesica leaves meeting as a lattice of four-petal quatrefoils around pinch-star voids
  function famPetal(g, C, rng, B, S) {
    var n = pickA(rng, [2, 3, 4, 4, 5]), G = gridIn(B, n), r, c, dbl = rng() < 0.6, scheme = pickA(rng, ['Block Checker', 'Diagonal Bands', 'Mono Ground']);
    var BG1 = C.pick([]), BG2 = scheme === 'Mono Ground' ? BG1 : C.pick([BG1]), L1 = C.pick([BG1, BG2]), L2 = rng() < 0.6 ? C.pick([BG1, BG2, L1]) : L1, In = C.pick([L1, L2], { allowGround: true });
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      var cl = cellAt(G, r, c), q = scheme === 'Block Checker' ? (Math.floor(r / 2) + Math.floor(c / 2)) % 2 : scheme === 'Diagonal Bands' ? Math.floor((r + c) / 2) % 2 : 0;
      var bg = q ? BG2 : BG1, k = (r + c) % 2 === 0 ? 1 : 0, lc = (r - c + 64) % 4 < 2 ? L1 : L2;
      if (lc === bg) lc = C.pick([bg]);
      g.cell(cl, bg); g.leaf(cl, k, lc);
      if (dbl) g.leaf(shrink(cl, 0.56), k, In === lc ? bg : In);
    }
    var H = C.pick([L1, L2]), St = C.pick([BG1, BG2]), nf = 0, ns = 0;
    for (r = 0; r <= G.rows; r++) for (c = 0; c <= G.cols; c++) {
      var x = G.xs[c], y = G.ys[r];
      if ((r + c) % 2 === 0) { g.disc(x, y, G.u * 0.15, H); g.disc(x, y, G.u * 0.06, St); nf++; }
      else if (r > 0 && c > 0 && r < G.rows && c < G.cols) { g.star(x, y, G.u * 0.2, G.u * 0.2, C.pick([St, BG1, BG2].slice(0, 1).concat([L1]))); ns++; }
    }
    return G.cols + '×' + G.rows + ' Petal Lattice · ' + nf + ' Quatrefoil Hearts · ' + (dbl ? 'Double' : 'Single') + ' Petals · ' + scheme;
  }

  // 9. Scallop Zipper — bands locked together by alternating inward half-disc scallops with concentric half-ring cores
  function famZipper(g, C, rng, B, S) {
    var n = rng.int(3, 6), G = gridIn(B, n), vert = rng() < 0.5, nr = rng.int(1, 3), phase = pickA(rng, ['Aligned', 'Staggered']), r, c, i;
    var NB = vert ? G.cols : G.rows, band = [], prev = null;
    for (i = 0; i <= NB + 1; i++) { prev = C.pick(band.length ? [band[band.length - 1]].concat(band.length > 1 ? [band[band.length - 2]] : []) : [], { allowGround: rng() < 0.3 }); band.push(prev); }
    var Acc = C.pick([band[0], band[1]]);
    function bAt(r, c) { return band[(vert ? c : r) + 1]; }
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) g.cell(cellAt(G, r, c), bAt(r, c));
    var cnt = 0;
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      var cl = cellAt(G, r, c), bi = vert ? c : r, ai = vert ? r : c, ph = phase === 'Staggered' ? bi % 2 : 0;
      // even cells take a scallop from the next band, odd cells from the previous band
      var fromNext = (ai + ph) % 2 === 0, e = vert ? (fromNext ? 1 : 3) : (fromNext ? 2 : 0), col = band[bi + 1 + (fromNext ? 1 : -1)], own = band[bi + 1];
      g.halfEdge(cl, e, 1, col); cnt++;
      for (i = 1; i <= nr; i++) { var f = 1 - i / (nr + 0.8), cc = i % 2 ? (C.dist(Acc, col) > 30 ? Acc : own) : col; g.halfEdge(cl, e, f, cc); }
    }
    return G.cols + '×' + G.rows + ' ' + (vert ? 'Vertical' : 'Horizontal') + ' Scallop Zipper · ' + cnt + ' Scallops · ' + nr + '-Ring Cores · ' + phase;
  }

  // 10. Pointed Arcade — tiers of gothic-Bauhaus pointed arches (exact sixth-arc lancets) with tracery and spandrel oculi
  function pointedPath(ctx, x, yb, w, H, ph) {
    var ys = yb - (H - ph), ry = ph / 0.8660254;
    ctx.beginPath(); ctx.moveTo(x, yb); ctx.lineTo(x, ys);
    ctx.ellipse(x + w, ys, w, ry, 0, PI, PI * 4 / 3);
    ctx.ellipse(x, ys, w, ry, 0, -PI / 3, 0);
    ctx.lineTo(x + w, yb); ctx.closePath();
  }
  function pointed(g, x, yb, w, H, ph, c) { if (w <= 0.6 || H <= 0.6) return; g.ctx.fillStyle = c; pointedPath(g.ctx, x, yb, w, H, Math.min(ph, H)); g.ctx.fill(); }
  function famArcade(g, C, rng, B, S) {
    var land = B.w >= B.h, T = land ? rng.int(1, 2) : rng.int(2, 4), i, t, a, wts = [], tot = 0;
    for (t = 0; t < T; t++) { var q = rng.range(0.8, 1.25); wts.push(q); tot += q; }
    var SP = C.pick([]), Gl = C.pick([SP]), In = C.pick([SP, Gl]), Tr = C.pick([In, Gl], { allowGround: true }), Oc = C.pick([SP, Gl]), K = C.pick([SP]);
    var tracery = pickA(rng, ['Twin Lancet', 'Rose', 'Nested']), y = B.y, bays = 0, oc = 0, sb = Math.round(Math.min(B.w, B.h) * 0.03);
    g.rect(B.x, B.y, B.w, B.h, SP);
    for (t = 0; t < T; t++) {
      var th = t === T - 1 ? B.y + B.h - y : Math.round((B.h - sb * (T - 1)) * wts[t] / tot), n = Math.max(1, Math.round(B.w / (th * rng.range(0.5, 0.72))));
      var bw = B.w / n, col = bw * rng.range(0.12, 0.18), aw = bw - col, ph = aw * 0.87, yb = y + th, H = th - Math.max(2, th * 0.06);
      for (a = 0; a < n; a++) {
        var x = B.x + a * bw + col / 2;
        pointed(g, x, yb, aw, H, ph, Gl);
        var ins = aw * 0.12; pointed(g, x + ins, yb, aw - 2 * ins, H - ins, (aw - 2 * ins) * 0.87, In);
        var iw = aw - 2 * ins, ix = x + ins, ytop = yb - (H - ins);
        if (tracery === 'Twin Lancet' && H > aw * 1.2) {
          var lw = iw * 0.4, lg = iw * 0.07; pointed(g, ix + lg, yb, lw, (H - ins) * 0.62, lw * 0.87, Gl); pointed(g, ix + iw - lg - lw, yb, lw, (H - ins) * 0.62, lw * 0.87, Gl);
          g.disc(ix + iw / 2, ytop + iw * 0.62, iw * 0.2, Tr);
        } else if (tracery === 'Rose' || H <= aw * 1.2) {
          var rr = iw * 0.34, rcx = ix + iw / 2, rcy = ytop + iw * 0.7;
          g.disc(rcx, rcy, rr, Tr); for (i = 0; i < 6; i++) g.disc(rcx + Math.cos(i * PI / 3) * rr * 0.55, rcy + Math.sin(i * PI / 3) * rr * 0.55, rr * 0.3, In); g.disc(rcx, rcy, rr * 0.22, Gl);
        } else { pointed(g, ix + iw * 0.2, yb, iw * 0.6, (H - ins) * 0.75, iw * 0.6 * 0.87, Tr); pointed(g, ix + iw * 0.34, yb, iw * 0.32, (H - ins) * 0.5, iw * 0.32 * 0.87, Gl); }
        bays++;
      }
      for (a = 0; a <= n; a++) {
        var ox = B.x + a * bw, orr = Math.min(bw * 0.2, (H - ph) > 0 ? ph * 0.24 : th * 0.12), oy = yb - H + orr * 1.15;
        if (orr > 1.5) { g.disc(ox, oy, orr, Oc); g.disc(ox, oy, orr * 0.45, SP); oc++; }
      }
      y = yb;
      if (t < T - 1) {
        g.rect(B.x, y, B.w, sb, K);
        var nd = Math.max(2, Math.round(B.w / (sb * 2.2))); for (i = 0; i < nd; i++) g.disc(B.x + (i + 0.5) * B.w / nd, y + sb / 2, sb * 0.26, C.pick([K, SP].slice(0, 1).concat([SP]), { allowGround: true }) );
        y += sb;
      }
    }
    return T + '-Tier Pointed Arcade · ' + bays + ' Lancet Bays · ' + tracery + ' Tracery · ' + oc + ' Oculi';
  }

  // 11. Windmill Rosette — pinwheels of semicircle blades in concentric bands, framed by four concave corner spandrels
  function famWindmill(g, C, rng, B, S) {
    var land = B.w >= B.h, n = rng() < 0.65 ? 1 : 2, G = gridIn(B, n), r, c, ctx = g.ctx, tb = 0, tries = 0;
    while (tries++ < 3 && Math.max(B.w / G.cols, B.h / G.rows) / Math.min(B.w / G.cols, B.h / G.rows) > 1.22) G = gridIn(B, ++n);
    var CS = C.pick([]), CS2 = rng() < 0.5 ? CS : C.pick([CS]), nb = rng.int(1, 3), N = pickA(rng, [4, 5, 6, 8]), Ac = C.pick([CS, CS2]);
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      var cl = cellAt(G, r, c), cx = cl.x + cl.w / 2, cy = cl.y + cl.h / 2, rx = cl.w / 2, ry = cl.h / 2, chir = (r + c) % 2 ? -1 : 1, k;
      var subs = [{ x: cl.x, y: cl.y, w: rx, h: ry }, { x: cx, y: cl.y, w: cl.x + cl.w - cx, h: ry }, { x: cx, y: cy, w: cl.x + cl.w - cx, h: cl.y + cl.h - cy }, { x: cl.x, y: cy, w: rx, h: cl.y + cl.h - cy }];
      g.cell(cl, CS);
      for (k = 0; k < 4; k++) { g.cell(subs[k], k % 2 ? CS2 : CS); g.quarter(subs[k], k, 0.34, Ac); }
      ctx.save(); ctx.translate(cx, cy); rx = Math.min(rx, ry);
      var prevBg = null;
      for (var b = 0; b < nb; b++) {
        var ro = rx * (1 - b / (nb + 0.35)), ri = b === nb - 1 ? 0 : rx * (1 - (b + 1) / (nb + 0.35)), bg = C.pick([CS, CS2, prevBg]); prevBg = bg;
        g.disc(0, 0, ro, bg);
        var A1 = C.pick([bg]), A2 = C.pick([bg, A1]), Nb = N * (b === 0 && nb > 1 ? 2 : 1), off = b * PI / Nb;
        for (var i = 0; i < Nb; i++) {
          var th = off + i * TAU / Nb, rm = (ro + ri) / 2, bl = (ro - ri) / 2;
          var a0 = chir > 0 ? th : th + PI; ctx.fillStyle = i % 2 ? A2 : A1; ctx.beginPath(); ctx.moveTo(Math.cos(th) * rm, Math.sin(th) * rm); ctx.arc(Math.cos(th) * rm, Math.sin(th) * rm, bl, a0, a0 + PI); ctx.closePath(); ctx.fill();
        }
        if (ri > 0) g.disc(0, 0, ri, bg === CS ? CS2 : CS);
        tb += Nb;
      }
      var hub = C.pick([prevBg]); g.disc(0, 0, rx * 0.12, hub); g.disc(0, 0, rx * 0.05, C.pick([hub], { allowGround: true }));
      ctx.restore();
    }
    return G.cols + '×' + G.rows + ' Rosette' + (G.cols * G.rows > 1 ? 's' : '') + ' · ' + N + '-Blade Windmill · ' + nb + ' Bands · ' + tb + ' Blades · Corner Spandrels';
  }

  // 12. Checker Weave — inverting checkerboard where quarters gather into tangent quartered rings on a diagonal lattice
  function famChecker(g, C, rng, B, S) {
    var n = rng.int(4, 7), G = gridIn(B, n), r, c, mode = pickA(rng, ['Even Lattice', 'Diagonal Shift', 'Diamond Shift']), per = rng.int(2, 3);
    var A = C.pick([]), Bc = C.pick([A]), Ac = C.pick([A, Bc]), rings = rng.int(1, 3);
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      var cl = cellAt(G, r, c), bg = (r + c) % 2 ? Bc : A, fg = bg === A ? Bc : A;
      var cls = mode === 'Even Lattice' ? 0 : mode === 'Diagonal Shift' ? Math.floor((r - c + 64) / per) % 2 : Math.floor((Math.abs(r - (G.rows - 1) / 2) + Math.abs(c - (G.cols - 1) / 2)) / per) % 2;
      // the one corner of this cell whose lattice vertex has both indices of parity cls
      var k = -1;
      for (var q = 0; q < 4; q++) { var vr = r + (q >= 2 ? 1 : 0), vc = c + (q === 1 || q === 2 ? 1 : 0); if (vr % 2 === cls && vc % 2 === cls) k = q; }
      g.cell(cl, bg); g.quarter(cl, k, 1, fg);
      for (var i = 1; i <= rings; i++) g.quarter(cl, k, 1 - i / (rings + 1), i % 2 ? (i === rings ? Ac : bg) : fg);
    }
    return G.cols + '×' + G.rows + ' Checker Weave · ' + mode + ' · ' + (rings + 1) + '-Band Quartered Rings';
  }

  var IMPL = {
    'quadrant-waltz': famWaltz, 'arch-cathedral': famCathedral, 'pinch-star': famStar, 'wave-tiling': famWave,
    'eye-courtyard': famCourtyard, 'fan-cascade': famFans, 'split-medallion': famMedallion,
    'petal-vault': famPetal, 'scallop-zipper': famZipper, 'pointed-arcade': famArcade, 'windmill-rosette': famWindmill, 'checker-weave': famChecker
  };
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
  window.GenesisEngines['spandra'] = {
    id: 'spandra',
    name: 'SPANDRA',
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
      var g = Prim(ctx), m = Math.round(S * rng.range(0.06, 0.075)), hair = Math.max(1, Math.round(S * 0.0045));
      var bleed = Math.round(S * 0.09), Bx = { x: -bleed, y: -bleed, w: W + 2 * bleed, h: H + 2 * bleed }; // edge-to-edge: tile grid bleeds past all canvas edges (18 Dec 2026 retrofit)
      ctx.save(); ctx.beginPath(); ctx.rect(Bx.x, Bx.y, Bx.w, Bx.h); ctx.clip();
      var structure = IMPL[fam.id](g, C, rng, Bx, S, hair);
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc in the bottom margin, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // key lists every palette colour incl. ground (no margin to carry it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - S * 0.03, kx = W - S * 0.03 - kr;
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
          { name: 'Tiling', value: structure }
        ]
      };
    }
  };
})();
