// TROMINA — museum-gallery neo-Bauhaus polyomino mosaic poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 7 of 8 spun out of KAPSULA's Tromino Mosaic family (KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA,
// MONOLITA and PERSPEKT are unchanged). Pure flat screenprint geometry on Canvas 2D: every L-tromino, domino,
// tetromino and polyomino is traced as ONE unified outline of its cell union on an integer-snapped module grid, inset
// by half a razor-uniform hairline channel (or drawn with flush locked seams), with exact circular arcs at convex
// corners and crisp concave fillets at inner elbows. Tiles are graph-coloured (DSATUR) so 4-neighbouring tiles never
// share an ink when the palette allows it. No gradients, blur, shadows, 3D shading or text. A monumental poster panel
// 18 Dec 2026 full-canvas retrofit: mosaics overscan and are cropped by the canvas edge itself (square cells,
// true circles), Tetris Towers stands before a two-tone sky slab; the printer's colour key (every palette colour)
// overlays the artwork bottom-right and a +/-2-level mono print grain is applied.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   L-Tromino Quilt [l-tromino-quilt]   Polyomino Stack [polyomino-stack]   Pixel Life [pixel-life]
//   Stepped Chevron [stepped-chevron]   Corner Brackets [corner-brackets]   Domino Weave [domino-weave]
//   Tetromino Vault [tetromino-vault]
//   Pinwheel Mill [pinwheel-mill]   Basket Weave [basket-weave]
//   Polyomino Mandala [polyomino-mandala]   Cross Quilt [cross-quilt]
//   Tetris Towers [tetris-towers]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Mosaic (real seeded parameters, e.g. "8×8 Golomb · 21 L-Trominoes · Hero Eye · Hairline").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'l-tromino-quilt', name: 'L-Tromino Quilt', w: 5 },
    { id: 'polyomino-stack', name: 'Polyomino Stack', w: 5 },
    { id: 'pixel-life', name: 'Pixel Life', w: 5 },
    { id: 'stepped-chevron', name: 'Stepped Chevron', w: 5 },
    { id: 'corner-brackets', name: 'Corner Brackets', w: 5 },
    { id: 'domino-weave', name: 'Domino Weave', w: 5 },
    { id: 'tetromino-vault', name: 'Tetromino Vault', w: 5 },
    { id: 'pinwheel-mill', name: 'Pinwheel Mill', w: 5 },
    { id: 'basket-weave', name: 'Basket Weave', w: 5 },
    { id: 'polyomino-mandala', name: 'Polyomino Mandala', w: 5 },
    { id: 'cross-quilt', name: 'Cross Quilt', w: 5 },
    { id: 'tetris-towers', name: 'Tetris Towers', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI, BIG = 1e6;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function pickA(rng, a) { return a[Math.min(a.length - 1, Math.floor(rng() * a.length))]; }
  function pickW(rng, a) { return weighted(rng, a.map(function (x) { return { v: x[0], w: x[1] }; })).v; }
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
  function plural(n, s, p) { return n + ' ' + (n === 1 ? s : (p || s + 's')); }

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground, chromaHex) {
    var cols = uniqCols(palette);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : ground === 'chroma' ? (cols.filter(function (c) { return c.hex === chromaHex; })[0] || byL[byL.length - 1]) : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    // tile inks: those that read against the ground / channel colour
    var vis = inks.filter(function (c) { return cdist(c.rgb, G.rgb) >= 28; });
    if (vis.length < 2) vis = inks.slice();
    vis = vis.slice().sort(function (a, b) { return a.l - b.l; });
    return { cols: cols, G: G.hex, Grgb: G.rgb, inks: inks, vis: vis, K: K.hex };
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
  // most contrasting ink against a set of colours (rgb objects), with a small seeded tie-break
  function contrast(C, rng, against, allowGround) {
    var pool = C.vis.concat(allowGround ? [{ hex: C.G, rgb: C.Grgb }] : []), best = null, bs = -1;
    pool.forEach(function (c) {
      var md = 1e9; against.forEach(function (a) { md = Math.min(md, cdist(c.rgb, a.rgb || hexRgb(a))); });
      var s = Math.min(md, 120) + rng() * 18;
      if (s > bs) { bs = s; best = c; }
    });
    return best.hex;
  }

  /* ---------- module grid ---------- */
  function fit(B, cols, rows) {
    // full-bleed (18 Dec 2026): square cells overscan the canvas and the mosaic is
    // clipped by the canvas edge itself, so no ground strip survives on any side
    var u = Math.max(B.w / cols, B.h / rows), x0 = B.x + (B.w - u * cols) / 2, y0 = B.y + (B.h - u * rows) / 2, xs = [], ys = [], i;
    for (i = 0; i <= cols; i++) xs.push(Math.round(x0 + i * u));
    for (i = 0; i <= rows; i++) ys.push(Math.round(y0 + i * u));
    return { cols: cols, rows: rows, u: u, xs: xs, ys: ys };
  }
  function aspectGrid(B, n) {
    return B.w >= B.h ? fit(B, Math.max(1, Math.round(n * B.w / B.h)), n) : fit(B, n, Math.max(1, Math.round(n * B.h / B.w)));
  }
  function even(x) { return Math.max(2, 2 * Math.round(x / 2)); }
  // seam: Hairline / Channel (even pixel widths so insets land on whole pixels) or Flush locked seams
  function seam(rng, S, u, allowed) {
    var name = pickW(rng, allowed), ch;
    if (name === 'Flush') ch = 0;
    else ch = Math.min(even(S * (name === 'Hairline' ? rng.range(0.0055, 0.0075) : rng.range(0.012, 0.017))), even(u * 0.22));
    return { name: name, ch: ch, d: ch / 2, iu: u - ch };
  }
  function centre(G, q) { return [(G.xs[q[1]] + G.xs[q[1] + 1]) / 2, (G.ys[q[0]] + G.ys[q[0] + 1]) / 2]; }

  /* ---------- polyomino shapes ---------- */
  function orients(shape) {
    var out = [], seen = {};
    for (var t = 0; t < 8; t++) {
      var cs = shape.map(function (q) {
        var r = q[0], c = q[1];
        if (t & 4) { var x = r; r = c; c = x; }
        if (t & 1) r = -r; if (t & 2) c = -c;
        return [r, c];
      });
      cs.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      var a0 = cs[0][0], b0 = cs[0][1];
      cs = cs.map(function (q) { return [q[0] - a0, q[1] - b0]; });
      var key = cs.join(';');
      if (!seen[key]) { seen[key] = 1; out.push(cs); }
    }
    return out;
  }
  var SH = {
    O: [[0, 0], [0, 1], [1, 0], [1, 1]], L4: [[0, 0], [1, 0], [2, 0], [2, 1]], T4: [[0, 0], [0, 1], [0, 2], [1, 1]],
    Z4: [[0, 0], [0, 1], [1, 1], [1, 2]], I4: [[0, 0], [0, 1], [0, 2], [0, 3]], L5: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]],
    T5: [[0, 0], [0, 1], [0, 2], [1, 1], [2, 1]], Z5: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], U5: [[0, 0], [0, 2], [1, 0], [1, 1], [1, 2]],
    I3: [[0, 0], [0, 1], [0, 2]], L3: [[0, 0], [0, 1], [1, 0]], D2: [[0, 0], [0, 1]], M1: [[0, 0]]
  };
  var OR = {}; Object.keys(SH).forEach(function (k) { OR[k] = orients(SH[k]); });
  function shuffled(rng, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function newOcc(G) { var o = []; for (var r = 0; r < G.rows; r++) { o.push([]); for (var c = 0; c < G.cols; c++) o[r].push(-1); } return o; }
  function fits(G, occ, r, c, cs) {
    for (var i = 0; i < cs.length; i++) { var rr = r + cs[i][0], cc = c + cs[i][1]; if (rr < 0 || cc < 0 || rr >= G.rows || cc >= G.cols || occ[rr][cc] !== -1) return false; }
    return true;
  }
  function place(occ, pieces, r, c, cs, props) {
    var p = props || {}; p.cells = cs.map(function (q) { return [r + q[0], c + q[1]]; });
    p.cells.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; });
    pieces.push(p); return p;
  }
  // greedy row-major packing of the empty cells inside [r0,r1)x[c0,c1) with a weighted shape bag, then fallbacks
  function pack(G, occ, pieces, rng, bag, fallback, box) {
    box = box || [0, G.rows, 0, G.cols];
    for (var r = box[0]; r < box[1]; r++) for (var c = box[2]; c < box[3]; c++) {
      if (occ[r][c] !== -1) continue;
      var order = bag.map(function (b) { return { b: b, k: Math.pow(rng(), 1 / b[1]) }; }).sort(function (a, b) { return b.k - a.k; }).map(function (x) { return x.b[0]; }).concat(fallback);
      for (var k = 0; k < order.length; k++) {
        var os = shuffled(rng, OR[order[k]]), done = false;
        for (var o = 0; o < os.length; o++) {
          var ok = os[o].every(function (q) { var rr = r + q[0], cc = c + q[1]; return rr >= box[0] && rr < box[1] && cc >= box[2] && cc < box[3]; });
          if (ok && fits(G, occ, r, c, os[o])) { place(occ, pieces, r, c, os[o], { kind: order[k] }); done = true; break; }
        }
        if (done) break;
      }
    }
  }
  function sameN(p, q) { return p.cells.filter(function (o) { return Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) === 1; }).length; }
  function elbow(p) { var best = p.cells[0], bn = -1; p.cells.forEach(function (q) { var n = sameN(p, q); if (n > bn) { bn = n; best = q; } }); return best; }

  /* ---------- unified rounded polyomino outlines ---------- */
  function outline(G, cells, d) {
    var has = {}, out = {}, i;
    cells.forEach(function (q) { has[q[0] + ',' + q[1]] = 1; });
    function H(r, c) { return has[r + ',' + c] === 1; }
    function add(x1, y1, x2, y2) { var k = x1 + ',' + y1; (out[k] = out[k] || []).push([x2, y2, x1, y1]); }
    cells.forEach(function (q) {
      var r = q[0], c = q[1];
      if (!H(r - 1, c)) add(c, r, c + 1, r);
      if (!H(r, c + 1)) add(c + 1, r, c + 1, r + 1);
      if (!H(r + 1, c)) add(c + 1, r + 1, c, r + 1);
      if (!H(r, c - 1)) add(c, r + 1, c, r);
    });
    var loops = [];
    for (;;) {
      var sk = null; for (var k in out) if (out[k].length) { sk = k; break; }
      if (sk === null) break;
      var e = out[sk].pop(), loop = [[e[2], e[3]]], guard = 0;
      while (guard++ < 4096) {
        var nk = e[0] + ',' + e[1];
        if (!out[nk] || !out[nk].length) break;
        if (out[nk].length > 1) { // pinch vertex: take the right turn
          var dx = e[0] - e[2], dy = e[1] - e[3], bi = 0;
          for (i = 0; i < out[nk].length; i++) { var f = out[nk][i]; if ((dx * (f[1] - f[3]) - dy * (f[0] - f[2])) > 0) bi = i; }
          e = out[nk].splice(bi, 1)[0];
        } else e = out[nk].pop();
        loop.push([e[2], e[3]]);
      }
      // drop collinear vertices, convert to pixels and offset inward by d
      var n = loop.length, pts = [];
      for (i = 0; i < n; i++) {
        var a = loop[(i - 1 + n) % n], b = loop[i], c2 = loop[(i + 1) % n];
        var d1x = Math.sign(b[0] - a[0]), d1y = Math.sign(b[1] - a[1]), d2x = Math.sign(c2[0] - b[0]), d2y = Math.sign(c2[1] - b[1]);
        var z = d1x * d2y - d1y * d2x;
        if (z === 0) continue;
        pts.push({ x: G.xs[b[0]] + d * (-d1y - d2y), y: G.ys[b[1]] + d * (d1x + d2x), cv: z > 0 });
      }
      if (pts.length >= 4) loops.push(pts);
    }
    return loops;
  }
  function drawPiece(ctx, G, p, d) {
    var loops = outline(G, p.cells, d);
    ctx.fillStyle = p.col; ctx.beginPath();
    loops.forEach(function (pts) {
      var n = pts.length, i;
      var L = function (a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); };
      var s = pts[n - 1], f = pts[0];
      ctx.moveTo((s.x + f.x) / 2, (s.y + f.y) / 2);
      for (i = 0; i < n; i++) {
        var pv = pts[(i - 1 + n) % n], v = pts[i], nx = pts[(i + 1) % n];
        var r = Math.max(0, Math.min(v.cv ? p.rc : p.rf, L(pv, v) / 2, L(v, nx) / 2));
        if (r > 0.25) ctx.arcTo(v.x, v.y, nx.x, nx.y, r); else ctx.lineTo(v.x, v.y);
      }
      ctx.closePath();
    });
    ctx.fill();
  }

  /* ---------- graph colouring (DSATUR, 4-adjacency hard, diagonal soft) ---------- */
  function colourPieces(pieces, occ, G, C, rng) {
    var n = pieces.length, adj = [], soft = [], i, j;
    for (i = 0; i < n; i++) { adj.push({}); soft.push({}); }
    for (var r = 0; r < G.rows; r++) for (var c = 0; c < G.cols; c++) {
      var a = occ[r][c]; if (a < 0) continue;
      [[0, 1, 1], [1, 0, 1], [1, 1, 0], [1, -1, 0]].forEach(function (dd) {
        var rr = r + dd[0], cc = c + dd[1]; if (rr >= G.rows || cc < 0 || cc >= G.cols) return;
        var b = occ[rr][cc]; if (b < 0 || b === a) return;
        if (dd[2]) { adj[a][b] = 1; adj[b][a] = 1; } else { soft[a][b] = 1; soft[b][a] = 1; }
      });
    }
    var A = adj.map(function (o) { return Object.keys(o).map(Number); }), Sx = soft.map(function (o) { return Object.keys(o).map(Number); });
    var V = C.vis, nv = V.length, col = new Array(n).fill(-1), usage = new Array(nv).fill(0), conflicts = 0;
    for (var step = 0; step < n; step++) {
      var bi = -1, bs = -1, bd = -1;
      for (i = 0; i < n; i++) {
        if (col[i] >= 0) continue;
        var seen = {}, sat = 0;
        A[i].forEach(function (b) { if (col[b] >= 0 && !seen[col[b]]) { seen[col[b]] = 1; sat++; } });
        if (sat > bs || (sat === bs && A[i].length > bd)) { bs = sat; bd = A[i].length; bi = i; }
      }
      var p = pieces[bi], forb = {}, sf = {}, nbr = [];
      A[bi].forEach(function (b) { if (col[b] >= 0) { forb[col[b]] = (forb[col[b]] || 0) + 1; nbr.push(V[col[b]]); } });
      Sx[bi].forEach(function (b) { if (col[b] >= 0) { sf[col[b]] = 1; nbr.push(V[col[b]]); } });
      if (p.fixed != null) { col[bi] = p.fixed; usage[p.fixed]++; continue; }
      var best = -1, sc = -1e9, avg = step / nv;
      for (j = 0; j < nv; j++) {
        if (forb[j]) continue;
        var md = 160; nbr.forEach(function (o) { md = Math.min(md, cdist(V[j].rgb, o.rgb)); });
        var s = Math.min(md, 90) / 90 * 1.6 - (usage[j] - avg) / (avg + 2) * 1.2 + rng() * 0.7 - (sf[j] ? 1.1 : 0);
        if (p.pref != null && nv >= 3 && j === p.pref % nv) s += 3;
        if (s > sc) { sc = s; best = j; }
      }
      if (best < 0) { // no free ink: least-conflicting one
        conflicts++; var bc = 1e9;
        for (j = 0; j < nv; j++) { var q = forb[j] + rng() * 0.5; if (q < bc) { bc = q; best = j; } }
      }
      col[bi] = best; usage[best]++;
    }
    // repair: recolour a clashing neighbour to any ink free around it
    if (conflicts) {
      conflicts = 0;
      for (i = 0; i < n; i++) A[i].forEach(function (b) {
        if (b < i || col[b] !== col[i]) return;
        var fixedOne = [i, b].some(function (x) {
          var used = {}; A[x].forEach(function (y) { used[col[y]] = 1; });
          for (var j2 = 0; j2 < nv; j2++) if (!used[j2]) { col[x] = j2; return true; }
          return false;
        });
        if (!fixedOne) conflicts++;
      });
    }
    pieces.forEach(function (p, k) { p.col = V[col[k]].hex; p.rgb = V[col[k]].rgb; });
    return nv >= 4 ? conflicts : 0;
  }

  /* ================= families ================= */
  // Each family returns { G, occ, pieces, seam, summary, decorate(g) } — pieces carry cells, rc (convex radius) and rf (fillet).

  // 1. L-Tromino Quilt — Golomb divide-and-conquer tiling of 2^k blocks around a hero eye
  function famQuilt(g, C, rng, B, S) {
    var land = B.w >= B.h, a = land ? B.w / B.h : B.h / B.w;
    var opts = [[4, 1, 1.2], [8, 1, 4], [4, 2, 3.5], [4, 3, 0.6]].map(function (o) { var bx = Math.max(o[1], Math.round(a * o[1])); return { bs: o[0], by: o[1], bx: bx, err: Math.abs(bx / o[1] - a) / a, w: o[2] }; });
    var okk = opts.filter(function (o) { return o.err < 0.08; }); if (!okk.length) okk = opts.sort(function (x, y) { return x.err - y.err; }).slice(0, 2);
    var o = weighted(rng, okk), bs = o.bs, nbx = land ? o.bx : o.by, nby = land ? o.by : o.bx;
    var G = fit(B, nbx * bs, nby * bs), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]);
    var style = pickW(rng, [['Rounded Elbows', 4], ['Pill Elbows', 3], ['Soft Corners', 2]]);
    var rcF = style === 'Pill Elbows' ? 0.5 : style === 'Rounded Elbows' ? 0.32 : 0.17, rfF = style === 'Pill Elbows' ? 0.26 : style === 'Rounded Elbows' ? 0.18 : 0.1;
    var heroB = Math.floor(rng() * nbx * nby), nT = 0, dots = 0;
    function rec(r0, c0, size, mr, mc) {
      if (size === 1) return;
      var h = size / 2, qr = mr >= r0 + h ? 1 : 0, qc = mc >= c0 + h ? 1 : 0, tri = [];
      for (var aa = 0; aa < 2; aa++) for (var bb = 0; bb < 2; bb++) if (aa !== qr || bb !== qc) tri.push([r0 + h - 1 + aa, c0 + h - 1 + bb]);
      var p = { cells: tri, kind: 'L3', rc: rcF * sm.iu, rf: rfF * sm.iu };
      tri.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; }); pieces.push(p); nT++;
      for (aa = 0; aa < 2; aa++) for (bb = 0; bb < 2; bb++) {
        if (aa === qr && bb === qc) rec(r0 + aa * h, c0 + bb * h, h, mr, mc);
        else rec(r0 + aa * h, c0 + bb * h, h, r0 + h - 1 + aa, c0 + h - 1 + bb);
      }
    }
    var hero = null, dotPieces = [];
    for (var by = 0; by < nby; by++) for (var bx = 0; bx < nbx; bx++) {
      var isH = by * nbx + bx === heroB, lo = bs >= 4 ? 1 : 0, hi = bs >= 4 ? bs - 2 : bs - 1;
      var mr = by * bs + rng.int(lo, hi), mc = bx * bs + rng.int(lo, hi);
      var p = { cells: [[mr, mc]], kind: isH ? 'hero' : 'dot', rc: BIG, rf: 0 };
      occ[mr][mc] = pieces.length; pieces.push(p);
      if (isH) hero = p; else { dotPieces.push(p); dots++; }
      rec(by * bs, bx * bs, bs, mr, mc);
    }
    var accents = pieces.filter(function (p) { return p.kind === 'L3' && rng() < 0.2; });
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: G.cols + '×' + G.rows + ' Golomb' + (nbx * nby > 1 ? ' (' + nbx * nby + ' Blocks)' : '') + ' · ' + nT + ' L-Trominoes · Hero Eye' + (dots ? ' + ' + plural(dots, 'Dot') : '') + ' · ' + style + ' · ' + sm.name,
      decorate: function () {
        var c = centre(G, hero.cells[0]), iu = sm.iu, ir = contrast(C, rng, [hero.rgb]);
        g.disc(c[0], c[1], iu * 0.33, ir); g.disc(c[0], c[1], iu * 0.15, contrast(C, rng, [hexRgb(ir)], true));
        dotPieces.forEach(function (p) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.14, contrast(C, rng, [p.rgb], true)); });
        accents.forEach(function (p) { var q = centre(G, elbow(p)); g.disc(q[0], q[1], iu * 0.16, contrast(C, rng, [p.rgb])); });
      }
    };
  }

  // 2. Polyomino Stack — L / T / Z / U / I pieces locked edge to edge
  function famStack(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(6, 9)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 3], ['Flush', 1.5]]);
    var bag = [['L4', 4], ['L5', 3], ['T4', 3], ['T5', 2], ['Z4', 3], ['Z5', 1.5], ['U5', 2.5], ['I4', 2], ['I3', 1.5]];
    pack(G, occ, pieces, rng, bag, ['L3', 'I3', 'D2', 'M1']);
    var rcF = rng.range(0.24, 0.44) * (sm.ch ? 1 : 0.6), cnt = { L: 0, T: 0, Z: 0, U: 0, I: 0 }, small = 0;
    pieces.forEach(function (p) { p.rc = p.kind === 'M1' ? BIG : rcF * sm.iu; p.rf = sm.ch ? 0.13 * sm.iu : 0; var k = p.kind[0]; if (p.cells.length >= 4 && cnt[k] != null) cnt[k]++; else small++; });
    var big = pieces.length - small, marks = pieces.filter(function (p) { return p.cells.length >= 4 && rng() < 0.14; });
    var parts = Object.keys(cnt).filter(function (k) { return cnt[k]; }).map(function (k) { return cnt[k] + ' ' + k; });
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: G.cols + '×' + G.rows + ' Grid · ' + big + ' Polyominoes (' + parts.join(' · ') + ')' + (small ? ' · ' + small + ' Fillers' : '') + ' · ' + sm.name,
      decorate: function () { marks.forEach(function (p) { var q = centre(G, elbow(p)); g.disc(q[0], q[1], sm.iu * 0.2, contrast(C, rng, [p.rgb])); }); }
    };
  }

  // 3. Pixel Life — modular strata of dots, domino pills, 2×2 blocks and L-tromino pairs
  function famPixel(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(8, 12)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]);
    var horiz = rng() < 0.6, nT = horiz ? G.rows : G.cols, Ln = horiz ? G.cols : G.rows, iu = sm.iu;
    var cnt = { dot: 0, pill: 0, block: 0, L: 0 }, eyes = [], strata = 0, t0 = 0;
    function put(i0, j0, cs, kind, rc, rf, pref) {
      var cells = cs.map(function (q) { var i = i0 + q[0], j = j0 + q[1]; return horiz ? [i, j] : [j, i]; });
      var p = { cells: cells, kind: kind, rc: rc, rf: rf, pref: pref };
      cells.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; }); pieces.push(p); return p;
    }
    var UNITS = {
      1: [['dot', 1], ['pill2', 2], ['pill3', 3]],
      2: [['disc2', 2], ['block2', 2], ['vpill', 1], ['lpair', 3], ['hpills', 2]],
      3: [['vI3', 1], ['lpair3', 2], ['discdots', 2]]
    };
    function unit(name, i0, j0, flip, pref) {
      var F = function (cs, len) { return flip ? cs.map(function (q) { return [q[0], len - 1 - q[1]]; }) : cs; };
      switch (name) {
        case 'dot': cnt.dot++; return put(i0, j0, [[0, 0]], 'M1', BIG, 0, pref);
        case 'pill2': cnt.pill++; return put(i0, j0, [[0, 0], [0, 1]], 'D2', BIG, 0, pref);
        case 'pill3': cnt.pill++; return put(i0, j0, [[0, 0], [0, 1], [0, 2]], 'I3', BIG, 0, pref);
        case 'disc2': cnt.block++; var p = put(i0, j0, [[0, 0], [0, 1], [1, 0], [1, 1]], 'O', BIG, 0, pref); if (rng() < 0.4) eyes.push(p); return p;
        case 'block2': cnt.block++; return put(i0, j0, [[0, 0], [0, 1], [1, 0], [1, 1]], 'O', 0.3 * iu, 0, pref);
        case 'vpill': cnt.pill++; return put(i0, j0, [[0, 0], [1, 0]], 'D2', BIG, 0, pref);
        case 'hpills': cnt.pill += 2; put(i0, j0, [[0, 0], [0, 1]], 'D2', BIG, 0, pref); return put(i0, j0, [[1, 0], [1, 1]], 'D2', BIG, 0, pref == null ? null : pref + 1);
        case 'lpair': cnt.L += 2; put(i0, j0, F([[0, 0], [0, 1], [1, 0]], 3), 'L3', 0.5 * iu, 0.24 * iu, pref); return put(i0, j0, F([[1, 1], [1, 2], [0, 2]], 3), 'L3', 0.5 * iu, 0.24 * iu, pref == null ? null : pref + 1);
        case 'vI3': cnt.pill++; return put(i0, j0, [[0, 0], [1, 0], [2, 0]], 'I3', BIG, 0, pref);
        case 'lpair3': cnt.L += 2; put(i0, j0, F([[0, 0], [0, 1], [1, 0]], 2), 'L3', 0.5 * iu, 0.24 * iu, pref); return put(i0, j0, F([[1, 1], [2, 0], [2, 1]], 2), 'L3', 0.5 * iu, 0.24 * iu, pref == null ? null : pref + 1);
        case 'discdots': cnt.block++; cnt.dot += 2; p = put(i0, j0, [[0, 0], [0, 1], [1, 0], [1, 1]], 'O', BIG, 0, pref); put(i0, j0, [[2, 0]], 'M1', BIG, 0, null); put(i0, j0, [[2, 1]], 'M1', BIG, 0, null); if (rng() < 0.3) eyes.push(p); return p;
      }
    }
    var LEN = { dot: 1, pill2: 2, pill3: 3, disc2: 2, block2: 2, vpill: 1, lpair: 3, hpills: 2, vI3: 1, lpair3: 2, discdots: 2 };
    while (t0 < nT) {
      var t = Math.min(nT - t0, pickW(rng, [[1, 3], [2, 4], [3, 2]])); strata++;
      var motif = [], mlen = rng.int(1, 3);
      for (var k = 0; k < mlen; k++) motif.push(pickA(rng, UNITS[t]));
      var j = 0, mi = 0, flip = rng() < 0.5, pref = rng.int(0, 7);
      while (j < Ln) {
        var nm = motif[mi % motif.length][0];
        if (LEN[nm] > Ln - j) nm = t === 1 ? (Ln - j >= 2 ? 'pill2' : 'dot') : t === 2 ? (Ln - j >= 2 ? 'block2' : 'vpill') : 'vI3';
        unit(nm, t0, j, flip, (pref + mi) % 8); j += LEN[nm]; mi++;
      }
      t0 += t;
    }
    var parts = [plural(cnt.dot, 'Dot'), plural(cnt.pill, 'Pill'), plural(cnt.block, 'Block'), plural(cnt.L, 'L-Tromino', 'L-Trominoes')].filter(function (s) { return s[0] !== '0'; });
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: (horiz ? 'Horizontal' : 'Vertical') + ' · ' + strata + ' Strata · ' + parts.join(' · ') + ' · ' + sm.name,
      decorate: function () { eyes.forEach(function (p) { var a = centre(G, p.cells[0]), b = centre(G, p.cells[3]); g.disc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (G.u * 2 - sm.ch) * 0.24, contrast(C, rng, [p.rgb])); }); }
    };
  }

  // 4. Stepped Chevron — staircase strips of L-trominoes in diagonal waves, chevrons or diamonds
  function famChevron(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(8, 13)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2], ['Flush', 1]]);
    var mode = pickW(rng, [['Diagonal Waves', 3], ['Chevron', 4], ['Diamond', 3]]), elbows = rng() < 0.45, stepPh = rng.int(1, 2);
    var R = G.rows, Cc = G.cols, land = Cc >= R, regs = [], fr = rng() < 0.5, fc = rng() < 0.5;
    var hr = Math.floor(R / 2), hc = Math.floor(Cc / 2);
    if (mode === 'Diagonal Waves') regs.push({ R: R, C: Cc, f: function (i, j) { return [i, fc ? Cc - 1 - j : j]; } });
    else if (mode === 'Chevron') {
      if (!land) { // fold columns: V chevrons stacked vertically
        regs.push({ R: R, C: hc, f: function (i, j) { return [fr ? R - 1 - i : i, hc - 1 - j]; } });
        regs.push({ R: R, C: Cc - hc, f: function (i, j) { return [fr ? R - 1 - i : i, hc + j]; } });
      } else {
        regs.push({ R: hr, C: Cc, f: function (i, j) { return [hr - 1 - i, fc ? Cc - 1 - j : j]; } });
        regs.push({ R: R - hr, C: Cc, f: function (i, j) { return [hr + i, fc ? Cc - 1 - j : j]; } });
      }
    } else {
      [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(function (q) {
        regs.push({ R: q[0] ? R - hr : hr, C: q[1] ? Cc - hc : hc, f: function (i, j) { return [q[0] ? hr + i : hr - 1 - i, q[1] ? hc + j : hc - 1 - j]; } });
      });
    }
    var nL = 0, nW = 0, nF = 0, iu = sm.iu, rcF = rng.range(0.3, 0.5) * (sm.ch ? 1 : 0.55);
    regs.forEach(function (rg) {
      if (rg.R <= 0 || rg.C <= 0) return;
      var strip = 0;
      for (var s = 0; s <= rg.R + rg.C - 2; s += 2, strip++) {
        var segs = [], cur = [];
        for (var i = 0; i < rg.R; i++) {
          [[i, s + 1 - i], [i, s - i]].forEach(function (q) {
            if (q[1] >= 0 && q[1] < rg.C) cur.push(rg.f(q[0], q[1])); else if (cur.length) { segs.push(cur); cur = []; }
          });
        }
        if (cur.length) segs.push(cur);
        var ph = (strip * stepPh) % 3, ci = 0;
        segs.forEach(function (sg) {
          var pos = 0, first = true;
          while (pos < sg.length) {
            var len = first && ph ? ph : (elbows && rng() < 0.32 && sg.length - pos >= 5 ? 5 : 3);
            first = false; len = Math.min(len, sg.length - pos);
            var cells = sg.slice(pos, pos + len), kind = len === 3 ? 'L3' : len === 5 ? 'W5' : len === 2 ? 'D2' : 'M1';
            if (len === 3) nL++; else if (len === 5) nW++; else nF++;
            var p = { cells: cells, kind: kind, rc: len === 1 ? BIG : rcF * iu, rf: sm.ch ? 0.17 * iu : 0, pref: (strip % 2) * 2 + (ci % 2) };
            cells.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; }); pieces.push(p);
            pos += len; ci++;
          }
        });
      }
    });
    var dots = pieces.filter(function (p) { return p.kind === 'M1'; });
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: mode + ' · ' + G.cols + '×' + G.rows + ' Grid · ' + nL + ' L-Trominoes' + (nW ? ' · ' + plural(nW, 'Stepped Elbow') : '') + ' · ' + sm.name,
      decorate: function () { dots.forEach(function (p) { if (rng() < 0.5) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.16, contrast(C, rng, [p.rgb], true)); } }); }
    };
  }

  // 5. Corner Brackets — nested L-brackets / U-frames around a focal chamber
  function famBrackets(g, C, rng, B, S) {
    var t = rng() < 0.62 ? 1 : 2, n = t === 1 ? rng.int(9, 14) : rng.int(12, 16);
    var G = aspectGrid(B, n), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]), iu = sm.iu;
    var sh = Math.min(G.rows, G.cols), coreMin = Math.max(2, Math.round(sh * rng.range(0.24, 0.4))), K = Math.max(1, Math.floor((sh - coreMin) / (2 * t)));
    var mode = pickW(rng, [['L-Brackets', 4], ['U-Frames', 2], ['Alternating', 3]]), nL = 0, nU = 0;
    for (var k = 0; k < K; k++) {
      var r0 = k * t, c0 = k * t, r1 = G.rows - 1 - k * t, c1 = G.cols - 1 - k * t, Wd = c1 - c0 + 1, Hd = r1 - r0 + 1;
      var useU = mode === 'U-Frames' || (mode === 'Alternating' && k % 2 === 1);
      var canL = Wd >= 2 * t + 2 && Hd >= 2 * t + 2;
      if (!canL) useU = true;
      var cut = function (lo, hi) { return lo + Math.max(0, Math.min(hi - lo, Math.round((hi - lo) * rng.range(0.2, 0.8)))); };
      var cT = cut(c0 + t + 1, c1 - t), cB = cut(c0 + t + 1, c1 - t), cL = cut(r0 + t + 1, r1 - t), cR = cut(r0 + t + 1, r1 - t);
      var vertSplit = Wd >= Hd ? true : false;
      var ids = {}, made = [];
      for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
        var top = r < r0 + t, bot = r > r1 - t, left = c < c0 + t, right = c > c1 - t;
        if (!(top || bot || left || right)) continue;
        var key;
        if (useU) {
          if (vertSplit) key = top ? (c < cT ? 'A' : 'B') : bot ? (c < cB ? 'A' : 'B') : left ? 'A' : 'B';
          else key = left ? (r < cL ? 'A' : 'B') : right ? (r < cR ? 'A' : 'B') : top ? 'A' : 'B';
        } else key = top ? (c < cT ? 'TL' : 'TR') : bot ? (c < cB ? 'BL' : 'BR') : left ? (r < cL ? 'TL' : 'BL') : (r < cR ? 'TR' : 'BR');
        if (!ids[key]) { ids[key] = { cells: [], kind: useU ? 'U' : 'L', rc: rng.range(0.7, 1.0) * iu * t, rf: 0.2 * iu, pref: k % 2 ? 2 : 0 }; made.push(ids[key]); }
        ids[key].cells.push([r, c]);
      }
      made.forEach(function (p) { p.cells.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; }); pieces.push(p); if (useU) nU++; else nL++; });
    }
    var cr0 = K * t, cc0 = K * t, cr1 = G.rows - K * t, cc1 = G.cols - K * t, cw = cc1 - cc0, chh = cr1 - cr0;
    var core = pickW(rng, [['Disc Chamber', 4], ['Tromino Chamber', 3], ['Dot Chamber', 2]]), corePieces = [];
    if (cw <= 0 || chh <= 0) core = 'Open Chamber';
    else if (core === 'Disc Chamber') {
      var p = { cells: [], kind: 'core', rc: BIG, rf: 0 };
      for (r = cr0; r < cr1; r++) for (c = cc0; c < cc1; c++) { p.cells.push([r, c]); occ[r][c] = pieces.length; }
      pieces.push(p); corePieces.push(p);
    } else {
      var before = pieces.length;
      pack(G, occ, pieces, rng, core === 'Tromino Chamber' ? [['L3', 1]] : [['M1', 1]], ['D2', 'M1'], [cr0, cr1, cc0, cc1]);
      for (var q = before; q < pieces.length; q++) { pieces[q].rc = pieces[q].cells.length === 1 ? BIG : 0.5 * iu; pieces[q].rf = 0.24 * iu; corePieces.push(pieces[q]); }
    }
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: plural(K, 'Nested Ring') + (t === 2 ? ' (Double)' : '') + ' · ' + [nL ? plural(nL, 'L-Bracket') : '', nU ? plural(nU, 'U-Frame') : ''].filter(Boolean).join(' · ') + ' · ' + core + ' · ' + sm.name,
      decorate: function () {
        if (core === 'Disc Chamber') {
          var p = corePieces[0], a = centre(G, [cr0, cc0]), b = centre(G, [cr1 - 1, cc1 - 1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
          var R = (Math.min(cw, chh) * G.u - sm.ch) / 2, c1 = contrast(C, rng, [p.rgb]), c2 = contrast(C, rng, [hexRgb(c1)]);
          g.disc(x, y, R * 0.62, c1); g.disc(x, y, R * 0.36, c2); g.disc(x, y, R * 0.14, contrast(C, rng, [hexRgb(c2)], true));
        } else corePieces.forEach(function (p) { if (p.cells.length === 3 && rng() < 0.35) { var q = centre(G, elbow(p)); g.disc(q[0], q[1], iu * 0.16, contrast(C, rng, [p.rgb])); } });
      }
    };
  }

  // 6. Domino Weave — tatami / Aztec / Bauhaus domino-and-tromino interlock with no 4-way crosses
  function famWeave(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(8, 13)), sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2], ['Flush', 1]]), iu = sm.iu;
    var mode = pickW(rng, [['Tatami', 3], ['Aztec', 3], ['Bauhaus', 3]]), R = G.rows, Cc = G.cols, rc0 = (R - 1) / 2, cc0 = (Cc - 1) / 2;
    var pill = rng() < 0.6, best = null;
    function prefH(r, c) {
      if (mode === 'Aztec') return Math.abs(r - rc0) / R > Math.abs(c - cc0) / Cc ? 0.88 : 0.12;
      if (mode === 'Tatami') return Math.floor((r + c) / 3) % 2 ? 0.8 : 0.2;
      return 0.5;
    }
    function cross(occ, vr, vc) {
      if (vr < 1 || vc < 1 || vr >= R || vc >= Cc) return false;
      var a = occ[vr - 1][vc - 1], b = occ[vr - 1][vc], c = occ[vr][vc - 1], d = occ[vr][vc];
      if (a < 0 || b < 0 || c < 0 || d < 0) return false;
      return a !== b && c !== d && a !== c && b !== d;
    }
    function crosses(occ, cells) {
      for (var i = 0; i < cells.length; i++) { var r = cells[i][0], c = cells[i][1]; if (cross(occ, r, c) || cross(occ, r, c + 1) || cross(occ, r + 1, c) || cross(occ, r + 1, c + 1)) return true; }
      return false;
    }
    // depth-first search with seeded candidate order: tatami rule (no 4 tiles meeting at a point) checked as tiles land
    for (var att = 0; att < 4 && !(best && !best.faults); att++) {
      var occ = newOcc(G), pieces = [], steps = 0, budget = 2 + Math.floor(R * Cc / 60), monos = 0;
      var dfs = function (from) {
        var idx = from; while (idx < R * Cc && occ[Math.floor(idx / Cc)][idx % Cc] !== -1) idx++;
        if (idx >= R * Cc) return true;
        if (++steps > 25000) return false;
        var r = Math.floor(idx / Cc), c = idx % Cc, h = rng() < prefH(r, c);
        var cand = h ? [[[0, 0], [0, 1]], [[0, 0], [1, 0]]] : [[[0, 0], [1, 0]], [[0, 0], [0, 1]]];
        if (mode === 'Bauhaus' && rng() < 0.3) cand = shuffled(rng, OR.L3).concat(cand);
        else if (rng() < 0.06) cand = cand.concat(shuffled(rng, OR.L3).slice(0, 2));
        if (monos < budget) cand.push([[0, 0]]);
        for (var k = 0; k < cand.length; k++) {
          var cs = cand[k]; if (!fits(G, occ, r, c, cs)) continue;
          var p = place(occ, pieces, r, c, cs, { kind: cs.length === 2 ? (cs[1][0] ? 'V' : 'H') : cs.length === 3 ? 'L3' : 'M1' });
          if (!crosses(occ, p.cells)) {
            if (cs.length === 1) monos++;
            if (dfs(idx + 1)) return true;
            if (cs.length === 1) monos--;
          }
          p.cells.forEach(function (q) { occ[q[0]][q[1]] = -1; }); pieces.pop();
          if (steps > 25000) return false;
        }
        return false;
      };
      var okT = dfs(0);
      if (okT) best = { occ: occ, pieces: pieces, faults: 0 };
    }
    if (!best) { // herringbone template fallback (tatami by construction)
      var occ2 = newOcc(G), pcs = [];
      for (var r2 = 0; r2 < R; r2++) for (var c2 = 0; c2 < Cc; c2++) {
        if (occ2[r2][c2] !== -1) continue;
        var m4 = ((c2 - r2) % 4 + 4) % 4, cs2 = m4 === 0 && c2 + 1 < Cc && occ2[r2][c2 + 1] === -1 ? [[0, 0], [0, 1]] : m4 === 3 && r2 + 1 < R ? [[0, 0], [1, 0]] : [[0, 0]];
        place(occ2, pcs, r2, c2, cs2, { kind: cs2.length === 2 ? (cs2[1][0] ? 'V' : 'H') : 'M1' });
      }
      var f2 = 0; for (var vr = 1; vr < R; vr++) for (var vc = 1; vc < Cc; vc++) if (cross(occ2, vr, vc)) f2++;
      best = { occ: occ2, pieces: pcs, faults: f2 }; mode = 'Herringbone';
    }
    var nD = 0, nL = 0, nM = 0;
    best.pieces.forEach(function (p) {
      if (p.kind === 'H' || p.kind === 'V') { nD++; p.rc = pill ? BIG : 0.26 * iu; p.pref = p.kind === 'H' ? p.cells[0][0] % 2 : 2 + p.cells[0][1] % 2; }
      else if (p.kind === 'L3') { nL++; p.rc = (pill ? 0.5 : 0.26) * iu; p.rf = sm.ch ? 0.2 * iu : 0; }
      else { nM++; p.rc = BIG; }
      p.rf = p.rf || 0;
    });
    var pips = best.pieces.filter(function (p) { return (p.kind === 'H' || p.kind === 'V') && rng() < 0.1; });
    return {
      G: G, occ: best.occ, pieces: best.pieces, seam: sm, audit: best.faults ? best.faults + ' cross faults' : '',
      summary: mode + ' Weave · ' + G.cols + '×' + G.rows + ' Grid · ' + nD + ' Dominoes' + (nL ? ' · ' + plural(nL, 'L-Tromino', 'L-Trominoes') : '') + ' · ' + plural(best.faults, 'Cross Fault') + ' · ' + sm.name,
      decorate: function () { pips.forEach(function (p) { var q = centre(G, p.cells[rng() < 0.5 ? 0 : 1]); g.disc(q[0], q[1], iu * 0.17, contrast(C, rng, [p.rgb], true)); }); }
    };
  }

  // 7. Tetromino Vault — oversized O / L / J / T / S / Z pieces with circular holes, pill slots, quarter inlays
  function famVault(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(4, 6)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Channel', 3], ['Hairline', 2]]), iu = sm.iu, d = sm.d;
    pack(G, occ, pieces, rng, [['O', 3], ['L4', 4], ['T4', 3], ['Z4', 3], ['I4', 0.8]], ['L3', 'D2', 'M1']);
    var rcF = rng.range(0.28, 0.46);
    pieces.forEach(function (p) { p.rc = p.cells.length === 1 ? BIG : rcF * iu; p.rf = 0.15 * iu; });
    var mode = pickW(rng, [['Circular Holes', 3], ['Pill Slots', 2], ['Quarter Inlays', 2], ['Mixed Cutouts', 3]]), holeG = rng() < 0.6;
    var nT = pieces.filter(function (p) { return p.cells.length === 4; }).length;
    function same(p, r, c) { return r >= 0 && c >= 0 && r < G.rows && c < G.cols && occ[r][c] === pieces.indexOf(p); }
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: G.cols + '×' + G.rows + ' Vault · ' + nT + ' Tetrominoes · ' + mode + (holeG ? ' (Ground)' : ' (Ink)') + ' · ' + sm.name,
      decorate: function () {
        pieces.forEach(function (p, pi) {
          var col = holeG ? C.G : contrast(C, rng, [p.rgb]);
          var m = mode === 'Mixed Cutouts' ? pickA(rng, ['Circular Holes', 'Pill Slots', 'Quarter Inlays']) : mode;
          if (p.cells.length === 1) { var q0 = centre(G, p.cells[0]); g.disc(q0[0], q0[1], iu * 0.2, col); return; }
          if (p.kind === 'O' && m !== 'Quarter Inlays') {
            var a = centre(G, p.cells[0]), b = centre(G, p.cells[3]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
            if (m === 'Circular Holes') g.disc(x, y, G.u * 0.5, col); else g.capsule(a[0], y - iu * 0.2, b[0] - a[0], iu * 0.4, rng() < 0.5 ? 0 : 1, col);
            return;
          }
          if (m === 'Pill Slots') {
            var run = null;
            p.cells.forEach(function (q) {
              [[0, 1], [1, 0]].forEach(function (dd) {
                var len = 1; while (same(p, q[0] + dd[0] * len, q[1] + dd[1] * len)) len++;
                if (len >= 2 && (!run || len > run.len)) run = { q: q, dd: dd, len: len };
              });
            });
            if (run) {
              var s0 = centre(G, run.q), s1 = centre(G, [run.q[0] + run.dd[0] * (run.len - 1), run.q[1] + run.dd[1] * (run.len - 1)]), th = iu * 0.36;
              g.capsule(Math.min(s0[0], s1[0]) - th / 2, Math.min(s0[1], s1[1]) - th / 2, Math.abs(s1[0] - s0[0]) + th, Math.abs(s1[1] - s0[1]) + th, 0, col);
              return;
            }
            m = 'Circular Holes';
          }
          if (m === 'Quarter Inlays') {
            var best = null;
            p.cells.forEach(function (q) {
              [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function (dd) {
                if (!best && !same(p, q[0] + dd[0], q[1]) && !same(p, q[0], q[1] + dd[1])) best = { q: q, dd: dd };
              });
            });
            if (best) {
              var q = best.q, x0 = G.xs[q[1]], x1 = G.xs[q[1] + 1], y0 = G.ys[q[0]], y1 = G.ys[q[0] + 1];
              // pivot at the cell corner opposite the convex corner (pulled in where that side is open)
              var px = best.dd[1] < 0 ? x1 - (same(p, q[0], q[1] + 1) ? 0 : d) : x0 + (same(p, q[0], q[1] - 1) ? 0 : d);
              var py = best.dd[0] < 0 ? y1 - (same(p, q[0] + 1, q[1]) ? 0 : d) : y0 + (same(p, q[0] - 1, q[1]) ? 0 : d);
              var a0 = best.dd[0] < 0 ? (best.dd[1] < 0 ? PI : 1.5 * PI) : (best.dd[1] < 0 ? HP : 0);
              g.quarter(px, py, iu * 0.74, a0, col);
              return;
            }
          }
          var e = centre(G, elbow(p)); g.disc(e[0], e[1], iu * 0.3, col);
        });
      }
    };
  }

  /* ================= 12-family expansion (min12 batch 3) ================= */
  function blockGrid(B, b, nb) { var a = B.w >= B.h ? B.w / B.h : B.h / B.w, L = Math.max(1, Math.round(nb * a)); return B.w >= B.h ? fit(B, L * b, nb * b) : fit(B, nb * b, L * b); }
  function addPiece(occ, pieces, cells, props) { var p = props || {}; p.cells = cells; cells.forEach(function (q) { occ[q[0]][q[1]] = pieces.length; }); pieces.push(p); return p; }

  // 8. Pinwheel Mill — square blocks of nested pinwheel rings (bars of b-1 cells) spinning around disc hubs
  function famPinwheel(g, C, rng, B, S) {
    var b = pickW(rng, [[3, 2], [4, 4], [5, 2], [6, 3]]), nb = b === 3 ? rng.int(3, 5) : b === 4 ? rng.int(2, 4) : b === 5 ? rng.int(2, 3) : rng.int(1, 2);
    var G = blockGrid(B, b, nb), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]), iu = sm.iu;
    var chir = pickW(rng, [['Checker Spin', 3], ['Uniform Spin', 2], ['Counter-Rotating Rings', 2]]), rcF = rng.range(0.3, 0.5), bars = 0, hubs = [];
    for (var br = 0; br < G.rows / b; br++) for (var bc = 0; bc < G.cols / b; bc++) {
      var c0 = chir === 'Checker Spin' ? (br + bc) % 2 : 0;
      for (var lv = 0, s = b; s >= 1; lv++, s -= 2) {
        var r0 = br * b + lv, q0 = bc * b + lv, ch = chir === 'Counter-Rotating Rings' ? (c0 + lv) % 2 : c0;
        if (s === 1) { hubs.push(addPiece(occ, pieces, [[r0, q0]], { kind: 'M1', rc: BIG, rf: 0 })); break; }
        if (s === 2) { hubs.push(addPiece(occ, pieces, [[r0, q0], [r0, q0 + 1], [r0 + 1, q0], [r0 + 1, q0 + 1]], { kind: 'O', rc: BIG, rf: 0 })); break; }
        var L = s - 1, sides = [[], [], [], []], k;
        for (k = 0; k < L; k++) {
          if (!ch) { sides[0].push([r0, q0 + k]); sides[1].push([r0 + k, q0 + s - 1]); sides[2].push([r0 + s - 1, q0 + s - 1 - k]); sides[3].push([r0 + s - 1 - k, q0]); }
          else { sides[0].push([r0, q0 + 1 + k]); sides[1].push([r0 + 1 + k, q0 + s - 1]); sides[2].push([r0 + s - 1, q0 + s - 2 - k]); sides[3].push([r0 + s - 2 - k, q0]); }
        }
        sides.forEach(function (cs, si) { addPiece(occ, pieces, cs, { kind: 'I' + L, rc: L === 1 ? BIG : rcF * iu, rf: 0, pref: lv * 2 + (si % 2) }); bars++; });
      }
    }
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: (G.cols / b) * (G.rows / b) + ' Pinwheels (' + b + '×' + b + ') · ' + bars + ' Bars · ' + chir + ' · ' + sm.name,
      decorate: function () { hubs.forEach(function (p) { var a = centre(G, p.cells[0]), z = centre(G, p.cells[p.cells.length - 1]), x = (a[0] + z[0]) / 2, y = (a[1] + z[1]) / 2, R = (p.cells.length > 1 ? G.u * 2 - sm.ch : iu) / 2, c1 = contrast(C, rng, [{ rgb: p.rgb }]); g.disc(x, y, R * 0.5, c1); g.disc(x, y, R * 0.2, contrast(C, rng, [{ rgb: hexRgb(c1) }], true)); }); }
    };
  }

  // 9. Basket Weave — I-tromino parquet: 3×3 basketweave, basket lattice with spacer bars, or brick twill
  function famBasket(g, C, rng, B, S) {
    var mode = pickW(rng, [['Basketweave', 4], ['Basket Lattice', 3], ['Brick Twill', 2]]), nb = rng.int(3, 5), G, r, c, k;
    if (mode === 'Basketweave') G = blockGrid(B, 3, nb);
    else if (mode === 'Basket Lattice') { var a = B.w >= B.h ? B.w / B.h : B.h / B.w, L = Math.max(1, Math.round(nb * a)); G = B.w >= B.h ? fit(B, L * 4 + 1, nb * 4 + 1) : fit(B, nb * 4 + 1, L * 4 + 1); }
    else G = aspectGrid(B, rng.int(9, 15));
    var occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2], ['Flush', 0.8]]), iu = sm.iu, pill = rng() < 0.55, rc = pill ? BIG : rng.range(0.22, 0.34) * iu, bars = 0, dots = [];
    function bar(cells, pref) { addPiece(occ, pieces, cells, { kind: 'I3', rc: rc, rf: 0, pref: pref }); bars++; }
    if (mode === 'Basketweave') {
      for (r = 0; r < G.rows; r += 3) for (c = 0; c < G.cols; c += 3) for (k = 0; k < 3; k++) { var h = ((r + c) / 3) % 2 === 0; bar(h ? [[r + k, c], [r + k, c + 1], [r + k, c + 2]] : [[r, c + k], [r + 1, c + k], [r + 2, c + k]], k === 1 ? 2 : 0); }
    } else if (mode === 'Basket Lattice') {
      for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
        if (occ[r][c] !== -1) continue;
        var sr = r % 4 === 0, sc = c % 4 === 0;
        if (sr && sc) { dots.push(addPiece(occ, pieces, [[r, c]], { kind: 'M1', rc: BIG, rf: 0, pref: 5 })); }
        else if (sr) bar([[r, c], [r, c + 1], [r, c + 2]], 4);
        else if (sc) bar([[r, c], [r + 1, c], [r + 2, c]], 4);
        else { var hh = (Math.floor(r / 4) + Math.floor(c / 4)) % 2 === 0; for (k = 0; k < 3; k++) bar(hh ? [[r + k, c], [r + k, c + 1], [r + k, c + 2]] : [[r, c + k], [r + 1, c + k], [r + 2, c + k]], k === 1 ? 2 : 0); }
      }
    } else {
      var stp = rng() < 0.5 ? 1 : 2, vert = rng() < 0.4, R = vert ? G.cols : G.rows, Cn = vert ? G.rows : G.cols;
      for (r = 0; r < R; r++) { var o = (r * stp) % 3, cc = 0, cells; var mk = function (i, j) { return vert ? [j, i] : [i, j]; };
        if (o) { cells = []; for (k = 0; k < o && cc < Cn; k++, cc++) cells.push(mk(r, cc)); addPiece(occ, pieces, cells, { kind: cells.length === 1 ? 'M1' : 'D2', rc: BIG, rf: 0 }); if (cells.length === 1) dots.push(pieces[pieces.length - 1]); }
        while (cc < Cn) { cells = []; for (k = 0; k < 3 && cc < Cn; k++, cc++) cells.push(mk(r, cc)); if (cells.length === 3) bar(cells, r % 2); else { addPiece(occ, pieces, cells, { kind: 'D2', rc: BIG, rf: 0 }); if (cells.length === 1) dots.push(pieces[pieces.length - 1]); } }
      }
    }
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: mode + ' · ' + G.cols + '×' + G.rows + ' Grid · ' + bars + ' I-Trominoes · ' + (pill ? 'Pill Bars' : 'Soft Bars') + ' · ' + sm.name,
      decorate: function () { dots.forEach(function (p) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.18, contrast(C, rng, [{ rgb: p.rgb }], true)); }); }
    };
  }

  // 10. Polyomino Mandala — a C4-symmetric polyomino rosette (one packed quadrant turned four times) with mirrored wings
  function famMandala(g, C, rng, B, S) {
    var land = B.w >= B.h, a = land ? B.w / B.h : B.h / B.w, n = 2 * rng.int(4, 7), s = Math.max(0, Math.round((n * a - n) / 2)), h = n / 2, k, i;
    var G = land ? fit(B, n + 2 * s, n) : fit(B, n, n + 2 * s), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]), iu = sm.iu;
    function M(r, c) { return land ? [r, c + s] : [r + s, c]; }
    var bag = [['L3', 4], ['L4', 3], ['T4', 2], ['Z4', 2], ['I3', 2], ['O', 1.2], ['T5', 1], ['U5', 1.5], ['D2', 1]];
    var rcF = rng.range(0.26, 0.45), classes = 1;
    addPiece(occ, pieces, [M(h - 1, h - 1), M(h - 1, h), M(h, h), M(h, h - 1)], { kind: 'hub', rc: BIG, rf: 0, cls: 0 });
    var Gq = { rows: h, cols: h }, oq = newOcc(Gq), pq = []; oq[h - 1][h - 1] = -2;
    pack(Gq, oq, pq, rng, bag, ['L3', 'D2', 'M1']);
    function rot(q) { return [q[1], n - 1 - q[0]]; }
    pq.forEach(function (p) {
      var cs = p.cells, cl = classes++;
      for (k = 0; k < 4; k++) { addPiece(occ, pieces, cs.map(function (q) { return M(q[0], q[1]); }), { kind: p.kind, rc: cs.length === 1 ? BIG : rcF * iu, rf: 0.14 * iu, cls: cl }); cs = cs.map(rot); }
    });
    if (s > 0) {
      var hr = h, Gs = land ? { rows: hr, cols: s } : { rows: s, cols: hr }, os = newOcc(Gs), ps = [];
      pack(Gs, os, ps, rng, bag, ['L3', 'D2', 'M1']);
      ps.forEach(function (p) {
        var cl = classes++;
        [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (f) {
          addPiece(occ, pieces, p.cells.map(function (q) { var r = q[0], c = q[1]; if (land) { if (f[0]) r = n - 1 - r; if (f[1]) c = n + 2 * s - 1 - c; return [r, c]; } if (f[0]) c = n - 1 - c; if (f[1]) r = n + 2 * s - 1 - r; return [r, c]; }), { kind: p.kind, rc: p.cells.length === 1 ? BIG : rcF * iu, rf: 0.14 * iu, cls: cl });
        });
      });
    }
    // symmetric colouring: one ink per class, greedy over class adjacency
    var adj = []; for (i = 0; i < classes; i++) adj.push({});
    for (var r = 0; r < G.rows; r++) for (var c = 0; c < G.cols; c++) { var pa = occ[r][c]; if (pa < 0) continue; [[0, 1], [1, 0]].forEach(function (d) { var rr = r + d[0], cc = c + d[1]; if (rr >= G.rows || cc >= G.cols) return; var pb = occ[rr][cc]; if (pb < 0 || pb === pa) return; var x = pieces[pa].cls, y = pieces[pb].cls; if (x !== y) { adj[x][y] = 1; adj[y][x] = 1; } }); }
    var nv = C.vis.length, ccol = new Array(classes).fill(-1), use = new Array(nv).fill(0), order = []; for (i = 0; i < classes; i++) order.push(i);
    order.sort(function (x, y) { return Object.keys(adj[y]).length - Object.keys(adj[x]).length || x - y; });
    order.forEach(function (cl) {
      var forb = {}; Object.keys(adj[cl]).forEach(function (o) { if (ccol[o] >= 0) forb[ccol[o]] = 1; });
      var best = -1, bs = -1e9; for (var j = 0; j < nv; j++) { var sc = (forb[j] ? -100 : 0) - use[j] * 0.8 + rng() * 0.9; if (sc > bs) { bs = sc; best = j; } }
      ccol[cl] = best; use[best]++;
    });
    pieces.forEach(function (p) { p.fixed = ccol[p.cls]; });
    var deco = {}; for (i = 1; i < classes; i++) if (rng() < 0.22) deco[i] = 1;
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: n + '×' + n + ' C4 Mandala' + (s ? ' + ' + s + '-Column Mirrored Wings' : '') + ' · ' + (classes - 1) + ' Motifs · ' + pieces.length + ' Pieces · ' + sm.name,
      decorate: function () {
        var hub = pieces[0], a0 = centre(G, hub.cells[0]), a2 = centre(G, hub.cells[2]), x = (a0[0] + a2[0]) / 2, y = (a0[1] + a2[1]) / 2, R = (G.u * 2 - sm.ch) / 2, c1 = contrast(C, rng, [{ rgb: hub.rgb }]);
        g.disc(x, y, R * 0.56, c1); g.disc(x, y, R * 0.24, contrast(C, rng, [{ rgb: hexRgb(c1) }], true));
        var cc = {}; pieces.forEach(function (p) { if (!deco[p.cls]) return; if (!cc[p.cls]) cc[p.cls] = contrast(C, rng, [{ rgb: p.rgb }]); var q = centre(G, elbow(p)); g.disc(q[0], q[1], iu * 0.17, cc[p.cls]); });
      }
    };
  }

  // 11. Cross Quilt — a Greek-cross (plus pentomino) lattice locked with L-tromino edge pieces, some crosses split
  function famCross(g, C, rng, B, S) {
    var G = aspectGrid(B, rng.int(9, 15)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2], ['Flush', 1]]), iu = sm.iu;
    var mode = pickW(rng, [['Greek Cross', 3], ['Cross & Bar', 2], ['Cross & Elbow', 2]]), ph = rng.int(0, 4), fl = rng() < 0.5, nX = 0, nS = 0, eyes = [], dots = [];
    var rcF = rng.range(0.24, 0.42) * (sm.ch ? 1 : 0.6), rf = sm.ch ? 0.2 * iu : 0;
    for (var r = 0; r < G.rows; r++) for (var c = 0; c < G.cols; c++) {
      if ((((fl ? 2 * r + c : r + 2 * c) - ph) % 5 + 5) % 5) continue;
      var cs = [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
      if (!fits(G, occ, 0, 0, cs)) continue;
      if (mode !== 'Greek Cross' && rng() < 0.35) {
        nS++;
        var main = mode === 'Cross & Bar' ? (rng() < 0.5 ? [cs[1], cs[0], cs[2]] : [cs[3], cs[0], cs[4]]) : [cs[1], cs[0], cs[4]], rest = cs.filter(function (q) { return main.indexOf(q) < 0; });
        addPiece(occ, pieces, main, { kind: mode === 'Cross & Bar' ? 'I3' : 'L3', rc: mode === 'Cross & Bar' ? BIG : 0.5 * iu, rf: 0.24 * iu, pref: 3 });
        rest.forEach(function (q) { dots.push(addPiece(occ, pieces, [q], { kind: 'M1', rc: BIG, rf: 0 })); });
      } else { var p = addPiece(occ, pieces, cs, { kind: 'X5', rc: rcF * iu, rf: rf, pref: (r + c) % 2 }); nX++; if (rng() < 0.3) eyes.push(p); }
    }
    var before = pieces.length;
    pack(G, occ, pieces, rng, [['L3', 4], ['D2', 1]], ['D2', 'M1']);
    var nL = 0; for (var i = before; i < pieces.length; i++) { var q = pieces[i]; q.rc = q.cells.length === 1 ? BIG : q.cells.length === 2 ? BIG : 0.45 * iu; q.rf = 0.22 * iu; if (q.kind === 'L3') nL++; }
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: mode + ' · ' + G.cols + '×' + G.rows + ' Grid · ' + nX + ' Crosses' + (nS ? ' · ' + nS + ' Split' : '') + ' · ' + nL + ' Edge L-Trominoes · ' + sm.name,
      decorate: function () {
        eyes.forEach(function (p) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.3, contrast(C, rng, [{ rgb: p.rgb }])); });
        dots.forEach(function (p) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.14, contrast(C, rng, [{ rgb: p.rgb }], true)); });
      }
    };
  }

  // 12. Tetris Towers — a staggered skyline of tetromino-stacked towers with beacon caps under a disc sun
  function famTowers(g, C, rng, B, S) {
    // two-tone sky: a Bauhaus backdrop slab behind the skyline, bleeding to the top
    // and side edges (drawn now, before the pieces, so towers stand in front of it)
    var panelW = B.w * rng.range(0.34, 0.58), panelLeft = rng() < 0.5;
    g.rect(panelLeft ? B.x : B.x + B.w - panelW, B.y, panelW, B.h, contrast(C, rng, [{ rgb: C.Grgb }]));
    var G = aspectGrid(B, rng.int(10, 15)), occ = newOcc(G), pieces = [], sm = seam(rng, S, G.u, [['Hairline', 3], ['Channel', 2]]), iu = sm.iu;
    var prof = pickW(rng, [['Skyline', 3], ['Stepped', 2], ['Cascade', 2]]), towers = [], c = 0, R = G.rows, k;
    while (c < G.cols) { var w = Math.min(G.cols - c, rng.int(2, 4)); if (G.cols - c - w === 1) w++; towers.push([c, c + w]); c += w; if (c < G.cols - 2 && rng() < 0.6) c++; }
    var nT = towers.length, rcF = rng.range(0.22, 0.4), nTet = 0, caps = [];
    towers.forEach(function (t, i) {
      var u = nT > 1 ? i / (nT - 1) : 0.5, f = prof === 'Skyline' ? rng.range(0.35, 0.9) : prof === 'Stepped' ? 0.35 + 0.55 * (1 - Math.abs(u - 0.5) * 2) + rng.range(-0.05, 0.05) : 0.92 - 0.55 * u + rng.range(-0.05, 0.05);
      var hgt = Math.max(3, Math.min(R - 3, Math.round(R * f))), r0 = R - hgt, before = pieces.length;
      pack(G, occ, pieces, rng, [['L4', 4], ['T4', 3], ['Z4', 3], ['O', 2.5], ['I4', 2]], ['L3', 'I3', 'D2', 'M1'], [r0, R, t[0], t[1]]);
      for (k = before; k < pieces.length; k++) { var p = pieces[k]; p.rc = p.cells.length === 1 ? BIG : rcF * iu; p.rf = 0.14 * iu; if (p.cells.length === 4) nTet++; }
      var mid = Math.floor((t[0] + t[1] - 1) / 2), capH = t[1] - t[0] >= 3 && r0 >= 3 && rng() < 0.6 ? 2 : 1;
      if (r0 >= capH + 1) { var cs = []; for (k = 1; k <= capH; k++) cs.push([r0 - k, mid]); caps.push(addPiece(occ, pieces, cs, { kind: capH === 1 ? 'M1' : 'D2', rc: BIG, rf: 0 })); }
    });
    var lowest = towers.reduce(function (bst, t) { var tp = R; for (var r = 0; r < R; r++) if (occ[r][t[0]] !== -1) { tp = r; break; } return !bst || tp > bst.tp ? { t: t, tp: tp } : bst; }, null);
    return {
      G: G, occ: occ, pieces: pieces, seam: sm,
      summary: nT + ' Towers · ' + nTet + ' Tetrominoes · ' + prof + ' Profile · ' + caps.length + ' Beacon Caps · ' + sm.name,
      decorate: function () {
        var x = (G.xs[lowest.t[0]] + G.xs[lowest.t[1]]) / 2, top = G.ys[Math.max(0, lowest.tp)], rr = Math.min((top - B.y) * 0.32, G.u * 2.2);
        if (rr > G.u * 0.6) g.disc(x, B.y + (top - B.y) * 0.45, rr, contrast(C, rng, [{ rgb: C.Grgb }]));
        caps.forEach(function (p) { var q = centre(G, p.cells[0]); g.disc(q[0], q[1], iu * 0.16, contrast(C, rng, [{ rgb: p.rgb }], true)); });
      }
    };
  }

  var IMPL = {
    'l-tromino-quilt': famQuilt, 'polyomino-stack': famStack, 'pixel-life': famPixel, 'stepped-chevron': famChevron,
    'corner-brackets': famBrackets, 'domino-weave': famWeave, 'tetromino-vault': famVault,
    'pinwheel-mill': famPinwheel, 'basket-weave': famBasket, 'polyomino-mandala': famMandala, 'cross-quilt': famCross, 'tetris-towers': famTowers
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

  function Prim(ctx) {
    var g = { ctx: ctx };
    g.rect = function (x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.quarter = function (cx, cy, r, a0, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + HP); ctx.closePath(); ctx.fill(); };
    // capsule: axis-aligned stadium (w x h box, rounded fully on the short side)
    g.capsule = function (x, y, w, h, _o, c) {
      var r = Math.min(w, h) / 2; if (r <= 0.3) return;
      ctx.fillStyle = c; ctx.beginPath();
      if (w >= h) { ctx.arc(x + r, y + r, r, HP, 1.5 * PI); ctx.arc(x + w - r, y + r, r, -HP, HP); }
      else { ctx.arc(x + r, y + r, r, PI, TAU); ctx.arc(x + r, y + h - r, r, 0, PI); }
      ctx.closePath(); ctx.fill();
    };
    return g;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tromina'] = {
    id: 'tromina',
    name: 'TROMINA',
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
      var ground = chroma ? (u < 0.36 ? 'paper' : u < 0.68 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var g = Prim(ctx);
      var Bx = { x: 0, y: 0, w: W, h: H }; // full-bleed: the panel IS the canvas (18 Dec 2026 retrofit)
      var F = IMPL[fam.id](g, C, rng, Bx, S);
      var conflicts = colourPieces(F.pieces, F.occ, F.G, C, rng);
      F.pieces.forEach(function (p) { if (p.rf == null) p.rf = 0; drawPiece(ctx, F.G, p, F.seam.d); });
      F.decorate();
      // printer's colour key: every ink as a tiny disc overlaid bottom-right, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // every palette colour incl. ground (no margin shows it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - kr - S * 0.02, kx = W - S * 0.02 - kr;
      for (var i = inks.length - 1; i >= 0; i--) { g.disc(kx, ky, kr, inks[i].hex); kx -= step; }
      g.rect(kx - step * 0.3 - S * 0.04, ky - Math.max(0.5, S * 0.0009), S * 0.04, Math.max(1, S * 0.0018), C.K);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      var audit = [F.audit, conflicts ? conflicts + ' colour conflicts' : ''].filter(Boolean).join(', ');
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: F.summary, audit: audit,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Plate' : ground === 'obsidian' ? 'Obsidian' : 'Chroma Plate' },
          { name: 'Mosaic', value: F.summary }
        ]
      };
    }
  };
})();
