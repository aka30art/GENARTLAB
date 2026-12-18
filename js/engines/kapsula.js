// KAPSULA — neo-Bauhaus modular poster engine for GENARTLAB (13 Dec 2026).
//
// Engine 1 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
// reference boards (Bauhaus Neue, Vivido, Bene, Circular, Tubes, Juggle,
// Bauhaus Eye, Rhythm, 099, Serpent, Arial, Pixel Life, Perspektiva,
// Woodland, Trees). Principles and visual language only; nothing copied.
//
// Concept: the flat-colour screenprint, edge-to-edge. Every form is exact
// geometry drawn as crisp vector fills on Canvas 2D: pills and capsules
// with true circular end-caps, discs in exact tangency, external-tangent
// hulls (cast shadow wedges, extruded cylinders), concave fillet bridges
// (fillet circle externally tangent to both discs), quarter-circle
// spandrels and rounded-corner monoliths separated by uniform hairline
// channels. The composition fills the whole canvas: the integer module
// grid is sized from the short edge and overscans the long axis, so
// tiles lock seamlessly and are cropped by the canvas edge; panel
// families use the full canvas as their panel, with forms (stripe bars,
// rings, towers, suns, plaza tiles) bleeding off the edges. A printer's
// registration key of tiny discs (every ink of the palette) sits in a
// small ground pill overlaid bottom-right, then a fine mono print grain
// (+/-2 levels) is applied, so every palette colour stays present.
//
// Families (12; forcePattern ids in brackets):
//   Capsule Totem [capsule-totem]     Circular Lock [circular-lock]
//   Serpent Chain [serpent-chain]     Spandrel Dance [spandrel-dance]
//   Monolith Blocks [monolith-blocks] Perspektiva Grid [perspektiva-grid]
//   Tromino Mosaic [tromino-mosaic]   Horizon Totem [horizon-totem]
//   Aperture Targets [aperture-targets] Diagonal Weave [diagonal-weave]
//   Ziggurat Steps [ziggurat-steps]   Rainbow Arches [rainbow-arches]
//   (families 9-12 added 13 Dec 2026 for the 12-family minimum)
// Traits (exactly 4): Family, Palette, Ground (Paper / Obsidian),
// Structure (real seeded parameters, e.g. "3×2 Grid · Tight").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'capsule-totem', name: 'Capsule Totem', w: 5 },
    { id: 'circular-lock', name: 'Circular Lock', w: 5 },
    { id: 'serpent-chain', name: 'Serpent Chain', w: 5 },
    { id: 'spandrel-dance', name: 'Spandrel Dance', w: 5 },
    { id: 'monolith-blocks', name: 'Monolith Blocks', w: 5 },
    { id: 'perspektiva-grid', name: 'Perspektiva Grid', w: 5 },
    { id: 'tromino-mosaic', name: 'Tromino Mosaic', w: 5 },
    { id: 'horizon-totem', name: 'Horizon Totem', w: 5 },
    { id: 'aperture-targets', name: 'Aperture Targets', w: 5 },
    { id: 'diagonal-weave', name: 'Diagonal Weave', w: 5 },
    { id: 'ziggurat-steps', name: 'Ziggurat Steps', w: 5 },
    { id: 'rainbow-arches', name: 'Rainbow Arches', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function shuffle(rng, a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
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

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    // K: the ink with most contrast to the ground (ink black on paper, light on obsidian)
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var usage = new Map();
    inks.forEach(function (c) { usage.set(c, 0); });
    usage.set(G, 0);
    function hexOf(x) { return typeof x === 'string' ? x : x.hex; }
    function find(h) { for (var i = 0; i < cols.length; i++) if (cols[i].hex === h) return cols[i]; return null; }
    // pick an ink unlike every excluded colour, preferring the least used
    function pick(excl, opts) {
      opts = opts || {};
      var ex = (excl || []).map(function (e) { return typeof e === 'string' ? find(e) : e; }).filter(Boolean);
      var pool = (opts.allowGround ? inks.concat([G]) : inks).filter(function (c) { return ex.indexOf(c) < 0; });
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
    function use(c) { var o = typeof c === 'string' ? find(c) : c; if (o) usage.set(o, usage.get(o) + 1); return hexOf(c); }
    var ordered = inks.slice().sort(function (a, b) { return cdist(a.rgb, G.rgb) - cdist(b.rgb, G.rgb); });
    return { cols: cols, G: G.hex, Grgb: G.rgb, inks: inks, K: K.hex, pick: pick, use: use, ordered: ordered.map(hexOf), unused: function () { return inks.filter(function (c) { return usage.get(c) === 0; }).map(hexOf); } };
  }

  /* ---------- geometry primitives ---------- */
  function P(ctx) {
    var g = { ctx: ctx };
    g.rect = function (x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    g.disc = function (x, y, r, c) { if (r <= 0) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.rrectPath = function (x, y, w, h, r) {
      var m = Math.min(w, h) / 2, rr = Array.isArray(r) ? r : [r, r, r, r];
      var a = Math.min(rr[0], m), b = Math.min(rr[1], m), c = Math.min(rr[2], m), d = Math.min(rr[3], m);
      ctx.beginPath();
      ctx.moveTo(x + a, y); ctx.lineTo(x + w - b, y);
      if (b > 0) ctx.arc(x + w - b, y + b, b, -HP, 0); else ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h - c);
      if (c > 0) ctx.arc(x + w - c, y + h - c, c, 0, HP); else ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + d, y + h);
      if (d > 0) ctx.arc(x + d, y + h - d, d, HP, Math.PI); else ctx.lineTo(x, y + h);
      ctx.lineTo(x, y + a);
      if (a > 0) ctx.arc(x + a, y + a, a, Math.PI, Math.PI * 1.5); else ctx.lineTo(x, y);
      ctx.closePath();
    };
    g.rrect = function (x, y, w, h, r, c) { ctx.fillStyle = c; g.rrectPath(x, y, w, h, r); ctx.fill(); };
    g.capsule = function (x, y, w, h, c) { g.rrect(x, y, w, h, Math.min(w, h) / 2, c); };
    // quarter disc (pie) centred at a corner, sweeping from angle a0
    g.quarter = function (cx, cy, r, a0, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + HP); ctx.closePath(); ctx.fill(); };
    g.half = function (cx, cy, r, a0, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + Math.PI); ctx.closePath(); ctx.fill(); };
    // convex hull of two discs (exact external tangents)
    g.hullPath = function (x1, y1, r1, x2, y2, r2) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
      ctx.beginPath();
      if (d <= Math.abs(r1 - r2) + 1e-6) { var big = r1 >= r2; ctx.arc(big ? x1 : x2, big ? y1 : y2, Math.max(r1, r2), 0, TAU); return; }
      var th = Math.atan2(dy, dx), al = Math.acos((r1 - r2) / d);
      ctx.arc(x1, y1, r1, th + al, th + TAU - al, false);
      ctx.arc(x2, y2, r2, th - al, th + al, false);
      ctx.closePath();
    };
    g.hull = function (x1, y1, r1, x2, y2, r2, c) { ctx.fillStyle = c; g.hullPath(x1, y1, r1, x2, y2, r2); ctx.fill(); };
    // one-sided tangent wedge (cast shadow) between two discs: centre line to one external tangent
    g.wedge = function (x1, y1, r1, x2, y2, r2, side, c) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
      var a = th + side * al;
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
      ctx.lineTo(x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
    };
    function shortArc(cx, cy, r, a0, a1) {
      var d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      ctx.arc(cx, cy, r, a0, a0 + d, d < 0);
    }
    // concave fillet bridge between two discs: fillet circles of radius f
    // externally tangent to both. Returns false when no bridge exists.
    g.bridge = function (x1, y1, r1, x2, y2, r2, f, c) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = r1 + f, b = r2 + f;
      if (d >= a + b || d <= Math.abs(a - b)) return false;
      var ux = dx / d, uy = dy / d, nx = -uy, ny = ux, t = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - t * t));
      if (h <= f * 1.01) return false;
      ctx.fillStyle = c; ctx.beginPath();
      var sides = [1, -1];
      ctx.moveTo(x1, y1);
      for (var s = 0; s < 2; s++) {
        var sg = sides[s], fx = x1 + ux * t + nx * h * sg, fy = y1 + uy * t + ny * h * sg;
        var t1x = x1 + (fx - x1) * r1 / a, t1y = y1 + (fy - y1) * r1 / a, t2x = x2 + (fx - x2) * r2 / b, t2y = y2 + (fy - y2) * r2 / b;
        if (s === 0) { ctx.lineTo(t1x, t1y); shortArc(fx, fy, f, Math.atan2(t1y - fy, t1x - fx), Math.atan2(t2y - fy, t2x - fx)); ctx.lineTo(x2, y2); }
        else { ctx.lineTo(t2x, t2y); shortArc(fx, fy, f, Math.atan2(t2y - fy, t2x - fx), Math.atan2(t1y - fy, t1x - fx)); }
      }
      ctx.closePath(); ctx.fill();
      return true;
    };
    g.tri = function (pts, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fill(); };
    g.clip = function (x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); };
    g.unclip = function () { ctx.restore(); };
    return g;
  }

  /* ---------- layout: full-bleed integer module grid ---------- */
  // n = module count on the short axis; the module size comes from the
  // short edge and the grid overscans the long axis, centred, so edge
  // tiles are cropped by the canvas (no poster margin). The mFrac
  // argument is retained at call sites for rng-order stability and
  // no longer insets anything.
  function grid(W, H, S, mFrac, n) {
    var u = S / n;
    var cols = Math.max(1, Math.ceil(W / u - 1e-9));
    var rows = Math.max(1, Math.ceil(H / u - 1e-9));
    var gw = u * cols, gh = u * rows;
    var x0 = Math.round((W - gw) / 2), y0 = Math.round((H - gh) / 2);
    var xs = [], ys = [], i;
    for (i = 0; i <= cols; i++) xs.push(Math.round(x0 + i * u));
    for (i = 0; i <= rows; i++) ys.push(Math.round(y0 + i * u));
    return { cols: cols, rows: rows, u: u, xs: xs, ys: ys, x: xs[0], y: ys[0], w: xs[cols] - xs[0], h: ys[rows] - ys[0] };
  }
  function panel(W, H, S, mFrac) {
    /* the panel is the whole canvas, edge-to-edge */
    return { x: 0, y: 0, w: W, h: H };
  }

  /* ================= families ================= */

  // 1. Capsule Totem
  function famTotem(g, C, rng, W, H, S) {
    var n = rng() < 0.7 ? 2 : 3, G = grid(W, H, S, rng.range(0.07, 0.085), n);
    var occ = [], tiles = [], r, c, i;
    for (r = 0; r < G.rows; r++) { occ.push([]); for (c = 0; c < G.cols; c++) occ[r].push(-1); }
    // 1-2 long pills spanning two modules
    var spans = Math.min(G.rows * G.cols >= 6 ? (rng() < 0.5 ? 2 : 1) : 1, 3);
    for (i = 0; i < 40 && spans > 0; i++) {
      var vert = rng() < 0.5, rr = rng.int(0, G.rows - (vert ? 2 : 1)), cc = rng.int(0, G.cols - (vert ? 1 : 2));
      if (rr < 0 || cc < 0) continue;
      var r2 = rr + (vert ? 1 : 0), c2 = cc + (vert ? 0 : 1);
      if (occ[rr][cc] >= 0 || occ[r2][c2] >= 0) continue;
      occ[rr][cc] = occ[r2][c2] = tiles.length; tiles.push({ r: rr, c: cc, r2: r2, c2: c2, span: vert ? 'v' : 'h' }); spans--;
    }
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) if (occ[r][c] < 0) { occ[r][c] = tiles.length; tiles.push({ r: r, c: c, r2: r, c2: c }); }
    var kinds = shuffle(rng, ['arch', 'pair', 'stripes', 'quarter', 'eye', 'half', 'pair', 'arch', 'stripes', 'eye', 'quarter', 'half']);
    var stripesUsed = 0;
    tiles.forEach(function (t, ti) {
      var x = G.xs[t.c], y = G.ys[t.r], w = G.xs[t.c2 + 1] - x, h = G.ys[t.r2 + 1] - y, u = Math.min(w, h);
      var nb = [];
      tiles.forEach(function (o) { if (o.bg && !(o.r > t.r2 + 1 || o.r2 < t.r - 1 || o.c > t.c2 + 1 || o.c2 < t.c - 1)) nb.push(o.bg); });
      var bg = t.bg = C.pick(nb), A = C.pick([bg]), B = C.pick([bg, A]);
      g.rect(x, y, w, h, bg);
      if (t.span) {
        // full pill with exact tangent end-cap disc, contrasting
        var v = t.span === 'v', pr = u / 2;
        g.capsule(x, y, w, h, A);
        var ex = v ? x + pr : (rng() < 0.5 ? x + pr : x + w - pr), ey = v ? (rng() < 0.5 ? y + pr : y + h - pr) : y + pr;
        g.disc(ex, ey, pr, B);
        g.disc(ex, ey, pr * 0.42, C.pick([B, A]));
        // pill window at the other end
        var ox = v ? x + pr : x + w - (ex - x), oy = v ? y + h - (ey - y) : y + pr;
        g.disc(ox, oy, pr * 0.42, bg);
        return;
      }
      var k = kinds[ti % kinds.length];
      if (k === 'stripes' && stripesUsed++ > 0) k = 'eye';
      if (k === 'arch') {
        var dir = rng.int(0, 3), cx = x + w / 2, cy = y + h / 2;
        g.ctx.save(); g.ctx.translate(cx, cy); g.ctx.rotate(dir * HP);
        g.rrect(-u / 2, -u / 2, u, u, [u / 2, u / 2, 0, 0], A);
        g.disc(0, 0, u * 0.3, B);
        g.ctx.restore();
      } else if (k === 'pair') {
        var s = rng() < 0.5 ? 1 : -1, q = u / 4, rd = u * 0.235;
        var x1 = x + q, y1 = y + (s > 0 ? q : 3 * q), x2 = x + 3 * q, y2 = y + (s > 0 ? 3 * q : q);
        g.wedge(x1, y1, rd, x2, y2, rd, rng() < 0.5 ? 1 : -1, C.pick([bg]));
        g.disc(x1, y1, rd, A); g.disc(x2, y2, rd, B);
      } else if (k === 'stripes') {
        var ns = rng.int(5, 7), sh = h / (2 * ns - 1);
        for (i = 0; i < ns; i++) g.rect(x, Math.round(y + i * 2 * sh), w, Math.round(sh), A);
        if (rng() < 0.6) g.disc(x + w / 2, y + h / 2, u * 0.26, B);
      } else if (k === 'quarter') {
        var cn = rng.int(0, 3), qx = cn === 1 || cn === 2 ? x + w : x, qy = cn >= 2 ? y + h : y;
        g.quarter(qx, qy, u, [0, HP, Math.PI, -HP][cn], A);
        var ox2 = cn === 1 || cn === 2 ? x + u * 0.2 : x + w - u * 0.2, oy2 = cn >= 2 ? y + u * 0.2 : y + h - u * 0.2;
        g.disc(ox2, oy2, u * 0.13, B);
      } else if (k === 'half') {
        var e = rng.int(0, 3), hx = [x + w / 2, x + w, x + w / 2, x][e], hy = [y, y + h / 2, y + h, y + h / 2][e];
        g.half(hx, hy, u / 2, [0, HP, Math.PI, -HP][e], A);
        g.half(hx, hy, u * 0.24, [0, HP, Math.PI, -HP][e], B);
        g.disc(x + w / 2 + [0, -1, 0, 1][e] * u * 0.3, y + h / 2 + [1, 0, -1, 0][e] * u * 0.3, u * 0.1, C.pick([bg, A]));
      } else {
        var ang = rng() * TAU;
        g.disc(x + w / 2, y + h / 2, u * 0.44, A);
        g.disc(x + w / 2 + Math.cos(ang) * u * 0.12, y + h / 2 + Math.sin(ang) * u * 0.12, u * 0.24, B);
        g.disc(x + w / 2 + Math.cos(ang) * u * 0.2, y + h / 2 + Math.sin(ang) * u * 0.2, u * 0.08, C.pick([B]));
      }
    });
    return G.cols + '×' + G.rows + ' Grid · ' + (tiles.length < G.cols * G.rows ? (G.cols * G.rows - tiles.length) + (G.cols * G.rows - tiles.length > 1 ? ' Pills' : ' Pill') : 'Tight');
  }

  // 2. Circular Lock
  function famLock(g, C, rng, W, H, S) {
    var B = panel(W, H, S, rng.range(0.07, 0.085)), land = B.w >= B.h;
    var L = land ? B.w : B.h, Sh = land ? B.h : B.w;
    var nL = L / Sh > 1.55 ? 3 : (L / Sh > 1.12 ? 2 : (rng() < 0.5 ? 2 : 3));
    var bg = C.pick([C.G]), Kc = C.use(C.K) === bg ? C.pick([bg]) : C.K;
    g.rect(B.x, B.y, B.w, B.h, bg);
    g.clip(B.x, B.y, B.w, B.h);
    // split backdrop: one colour block behind half the panel
    var split = C.pick([bg, Kc]);
    if (land) g.rect(B.x, B.y + B.h * rng.range(0.55, 0.7), B.w, B.h, split); else g.rect(B.x + B.w * rng.range(0.55, 0.7), B.y, B.w, B.h, split);
    var R, centres = [], i, diag = nL === 3 && L / Sh < 1.3;
    if (diag) {
      R = Sh * 0.235;
      for (i = 0; i < 3; i++) centres.push([0.28 + 0.22 * i, i === 1 ? 0.5 : (i === 0 ? 0.3 : 0.7)]);
      centres = centres.map(function (p) { return [p[0] * L, p[1] * Sh]; });
      // keep lobes inside the short axis
      centres = centres.map(function (p, k) { return [Sh * 0.05 + R + k * (L - 2 * R - Sh * 0.1) / 2, k === 1 ? Sh / 2 : (k === 0 ? R + Sh * 0.06 : Sh - R - Sh * 0.06)]; });
    } else {
      R = Math.min(Sh * rng.range(0.34, 0.4), (L - Sh * 0.08) / (nL * 2 + (nL - 1) * 0.35));
      var gap = (L - nL * 2 * R) / (nL + 1) * 0.55, span = nL * 2 * R + (nL - 1) * gap, s0 = (L - span) / 2 + R;
      var zig = Math.min(Sh / 2 - R - Sh * 0.05, Sh * 0.09) * (rng() < 0.5 ? 1 : -1);
      for (i = 0; i < nL; i++) centres.push([s0 + i * (2 * R + gap), Sh / 2 + (nL > 1 ? (i % 2 ? -zig : zig) : 0)]);
    }
    var map = function (p) { return land ? [B.x + p[0], B.y + p[1]] : [B.x + p[1], B.y + p[0]]; };
    var pc = centres.map(map);
    // 3-stripe Bauhaus colour-bar ribbon running through the housing
    // and out of both opposite edges (the lock is mounted on the bar)
    var stripe = true, sc = [];
    {
      var tgt = pc[rng.int(0, pc.length - 1)], sw = R * 0.24;
      rng(); /* keep the old fromStart draw for rng-order stability */
      for (i = 0; i < 3; i++) sc.push(C.pick(sc.concat([bg, Kc])));
      for (i = 0; i < 3; i++) {
        if (land) { var sx = tgt[0] - 1.5 * sw + i * sw; g.rect(sx, B.y - 2, sw + 0.5, B.h + 4, sc[i]); }
        else { var sy = tgt[1] - 1.5 * sw + i * sw; g.rect(B.x - 2, sy, B.w + 4, sw + 0.5, sc[i]); }
      }
    }
    // housing: lobes + fillet bridges + spine capsule
    var hr = R * 1.0;
    for (i = 0; i < pc.length; i++) g.disc(pc[i][0], pc[i][1], hr, Kc);
    for (i = 0; i + 1 < pc.length; i++) {
      if (!g.bridge(pc[i][0], pc[i][1], hr, pc[i + 1][0], pc[i + 1][1], hr, R * 0.55, Kc)) g.hull(pc[i][0], pc[i][1], hr * 0.6, pc[i + 1][0], pc[i + 1][1], hr * 0.6, Kc);
    }
    // cradles: each lobe a different Bauhaus treatment
    var treat = shuffle(rng, ['eye', 'ring', 'split', 'eye', 'cradle']);
    for (i = 0; i < pc.length; i++) {
      var x = pc[i][0], y = pc[i][1], a = rng.int(0, 3) * HP + (rng() < 0.5 ? Math.PI / 4 : 0), A = C.pick([Kc]), Bc = C.pick([Kc, A]);
      var t = treat[i % treat.length];
      if (t === 'eye') {
        g.disc(x, y, R * 0.78, bg === A ? split : bg);
        g.disc(x + Math.cos(a) * R * 0.14, y + Math.sin(a) * R * 0.14, R * 0.64, A);
        g.disc(x + Math.cos(a) * R * 0.36, y + Math.sin(a) * R * 0.36, R * 0.2, Kc);
      } else if (t === 'ring') {
        g.disc(x, y, R * 0.8, A); g.disc(x, y, R * 0.56, Kc); g.disc(x, y, R * 0.36, Bc);
      } else if (t === 'split') {
        g.half(x, y, R * 0.8, a, A); g.half(x, y, R * 0.8, a + Math.PI, Bc);
        g.disc(x, y, R * 0.18, Kc);
      } else {
        // pill window cutout cradling a mini disc
        var pw = R * 1.1, ph = R * 0.5, v = rng() < 0.5;
        g.capsule(x - (v ? ph : pw) / 2, y - (v ? pw : ph) / 2, v ? ph : pw, v ? pw : ph, bg);
        g.disc(x + (v ? 0 : pw / 2 - ph / 2), y + (v ? pw / 2 - ph / 2 : 0), ph * 0.42, A);
      }
    }
    // mini discs in the bridges' necks
    for (i = 0; i + 1 < pc.length; i++) {
      var mx = (pc[i][0] + pc[i + 1][0]) / 2, my = (pc[i][1] + pc[i + 1][1]) / 2;
      g.disc(mx, my, R * 0.13, C.pick([Kc]));
    }
    g.unclip();
    return nL + '-Lobe Housing · ' + (stripe ? 'Stripe Bar' : 'Pure Lock');
  }

  // 3. Serpent Chain
  function famSerpent(g, C, rng, W, H, S) {
    var variant = rng() < 0.42 ? 'snake' : rng() < 0.72 ? 'meander' : 'rings';
    if (variant === 'rings') return famRings(g, C, rng, W, H, S);
    var n = variant === 'snake' ? rng.int(3, 5) : rng.int(3, 5), G = grid(W, H, S, rng.range(0.07, 0.085), n);
    var bg = C.pick([C.G]), bg2 = C.pick([bg]);
    g.rect(G.x, G.y, G.w, G.h, bg);
    g.clip(G.x, G.y, G.w, G.h);
    // bold diagonal colour band behind the chain, corner to corner:
    // it crosses every canvas edge in a wide segment, so the ground
    // itself bleeds (the chain alone never reaches the edges)
    {
      var bandDir = rng() < 0.5 ? 1 : -1;
      rng.range(0, 0.4); /* keep the old ground-block draw */
      var bcx = W / 2, bcy = H / 2;
      var bang = Math.atan2(H, W) * bandDir;
      var bwid = S * rng.range(0.34, 0.46), blen = Math.hypot(W, H) + bwid;
      g.ctx.save();
      g.ctx.translate(bcx, bcy); g.ctx.rotate(bang);
      g.rect(-blen / 2, -bwid / 2, blen, bwid, bg2);
      g.ctx.restore();
    }
    var u = G.u, cx = function (c) { return (G.xs[c] + G.xs[c + 1]) / 2; }, cy = function (r) { return (G.ys[r] + G.ys[r + 1]) / 2; };
    var path = [], land = G.cols >= G.rows, i, r, c;
    if (variant === 'snake') {
      var lines = land ? G.rows : G.cols, len = land ? G.cols : G.rows;
      for (i = 0; i < lines; i++) {
        var fwd = i % 2 === 0;
        for (var j = 0; j < len; j++) { var jj = fwd ? j : len - 1 - j; path.push(land ? [jj, i] : [i, jj]); }
      }
    } else {
      // long self-avoiding grid walk (Warnsdorff heuristic), best of several tries
      var best = [];
      for (var tr = 0; tr < 24; tr++) {
        var seen = {}, p = [[rng.int(0, G.cols - 1), rng.int(0, G.rows - 1)]];
        seen[p[0][0] + ',' + p[0][1]] = 1;
        for (;;) {
          var cur = p[p.length - 1], opts = [];
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var nx = cur[0] + d[0], ny = cur[1] + d[1];
            if (nx < 0 || ny < 0 || nx >= G.cols || ny >= G.rows || seen[nx + ',' + ny]) return;
            var deg = 0;
            [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (e) { var ax = nx + e[0], ay = ny + e[1]; if (ax >= 0 && ay >= 0 && ax < G.cols && ay < G.rows && !seen[ax + ',' + ay]) deg++; });
            opts.push({ p: [nx, ny], s: deg + rng() * 0.9 });
          });
          if (!opts.length) break;
          opts.sort(function (a, b) { return a.s - b.s; });
          p.push(opts[0].p); seen[opts[0].p[0] + ',' + opts[0].p[1]] = 1;
        }
        if (p.length > best.length) best = p;
      }
      path = best;
    }
    var pts = path.map(function (q) { return [cx(q[0]), cy(q[1])]; });
    // extend the ends to bleed off the panel edge where they touch it
    function bleed(a, b) {
      var dx = a[0] - b[0], dy = a[1] - b[1];
      if (!dx && !dy) return a;
      if (variant === 'snake') return [a[0] + Math.sign(dx) * u, a[1] + Math.sign(dy) * u];
      return a;
    }
    if (pts.length > 1 && variant === 'snake') { pts[0] = bleed(pts[0], pts[1]); pts[pts.length - 1] = bleed(pts[pts.length - 1], pts[pts.length - 2]); }
    var lw = u * 0.6, body = (C.K !== bg && C.K !== bg2) ? C.use(C.K) : C.pick([bg, bg2]), ctx = g.ctx;
    ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = body;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length - 1; i++) ctx.arcTo(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], u / 2);
    ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); ctx.stroke();
    // joint discs at every bend (on the elbow arc midpoint)
    var joints = 0, jc = [C.pick([body]), C.pick([body])], core = C.pick([body, jc[0], jc[1]]);
    for (i = 1; i < pts.length - 1; i++) {
      var ax = pts[i - 1][0] - pts[i][0], ay = pts[i - 1][1] - pts[i][1], bx = pts[i + 1][0] - pts[i][0], by = pts[i + 1][1] - pts[i][1];
      if (Math.abs(ax * by - ay * bx) < 1e-6) continue;
      var la = Math.hypot(ax, ay), lb = Math.hypot(bx, by), mxv = ax / la + bx / lb, myv = ay / la + by / lb, ml = Math.hypot(mxv, myv);
      // elbow arc centre is at u/2*sqrt2 along the bisector; arc midpoint u/2 back toward the corner
      var k = u / 2 * Math.SQRT2 - u / 2, jx = pts[i][0] + mxv / ml * k, jy = pts[i][1] + myv / ml * k;
      g.disc(jx, jy, lw * 0.62, jc[joints % 2]);
      g.disc(jx, jy, lw * 0.24, core);
      joints++;
    }
    // end studs
    [pts[0], pts[pts.length - 1]].forEach(function (e) { g.disc(e[0], e[1], lw * 0.5, core); });
    g.unclip();
    return (variant === 'snake' ? (land ? G.rows : G.cols) + '-Row Serpent' : path.length + '-Step Meander') + ' · ' + joints + ' Joints';
  }
  function famRings(g, C, rng, W, H, S) {
    var B = panel(W, H, S, rng.range(0.07, 0.085)), land = B.w >= B.h, Sh = Math.min(B.w, B.h), L = Math.max(B.w, B.h);
    var bg = C.pick([C.G]), bg2 = C.pick([bg]);
    g.rect(B.x, B.y, B.w, B.h, bg);
    g.clip(B.x, B.y, B.w, B.h);
    if (land) g.rect(B.x + B.w / 2, B.y, B.w / 2, B.h, bg2); else g.rect(B.x, B.y + B.h / 2, B.w, B.h / 2, bg2);
    var ctx = g.ctx, R = Sh * 0.34, lw = R * 0.44, n = L / Sh > 1.5 ? 3 : 2, cols = [];
    var cs = [], i;
    /* monumental rings: outer extent (R + lw/2 = 0.415 Sh) plus the
       alternating centre offset (0.10 Sh) crops every ring system
       past the short edges, and the step crops the end rings past
       the long edges — the interlock continues off-canvas */
    var step = R * 1.42;
    for (i = 0; i < n; i++) { var a = (L - step * (n - 1)) / 2 + i * step, b = Sh / 2 + (i % 2 ? 1 : -1) * Sh * 0.10; cs.push(land ? [B.x + a, B.y + b] : [B.x + b, B.y + a]); }
    for (i = 0; i < n; i++) cols.push(C.pick(cols.concat([bg, bg2])));
    // rings alternate: U-ring (open toward the panel edge) / O-ring; interlocked by re-drawing the first ring over the second at one crossing
    function ring(k) {
      ctx.lineWidth = lw; ctx.strokeStyle = cols[k]; ctx.lineCap = 'butt'; ctx.beginPath();
      var x = cs[k][0], y = cs[k][1];
      if (k % 2 === 1) {
        // rounded U: semicircle + straight legs running off the panel edge
        var dir = land ? (k % 4 === 1 ? -1 : 1) : (k % 4 === 1 ? -1 : 1), ext = L;
        if (land) { ctx.moveTo(x - R, y + dir * -0.001); ctx.arc(x, y, R, Math.PI, 0, dir < 0); ctx.moveTo(x - R, y); ctx.lineTo(x - R, y - dir * ext); ctx.moveTo(x + R, y); ctx.lineTo(x + R, y - dir * ext); }
        else { ctx.arc(x, y, R, HP, -HP, dir > 0); ctx.moveTo(x, y - R); ctx.lineTo(x - dir * ext, y - R); ctx.moveTo(x, y + R); ctx.lineTo(x - dir * ext, y + R); }
      } else ctx.arc(x, y, R, 0, TAU);
      ctx.stroke();
    }
    for (i = 0; i < n; i++) ring(i);
    // over-under: previous ring passes over the next at one crossing
    for (i = 0; i + 1 < n; i++) {
      var mx = (cs[i][0] + cs[i + 1][0]) / 2, my = (cs[i][1] + cs[i + 1][1]) / 2, ang = Math.atan2(cs[i + 1][1] - cs[i][1], cs[i + 1][0] - cs[i][0]) + HP;
      var d = Math.hypot(cs[i + 1][0] - cs[i][0], cs[i + 1][1] - cs[i][1]) / 2, off = Math.sqrt(Math.max(0, R * R - d * d));
      var px = mx + Math.cos(ang) * off, py = my + Math.sin(ang) * off;
      ctx.save(); ctx.beginPath(); ctx.arc(px, py, lw * 1.05, 0, TAU); ctx.clip(); ring(i); ctx.restore();
    }
    // joint discs on ring crests
    var jc = C.pick(cols), jn = 0;
    for (i = 0; i < n; i++) { if (i % 2 === 0) { var aa = land ? -HP : Math.PI; g.disc(cs[i][0] + Math.cos(aa) * R, cs[i][1] + Math.sin(aa) * R, lw * 0.62, jc); g.disc(cs[i][0] + Math.cos(aa) * R, cs[i][1] + Math.sin(aa) * R, lw * 0.26, C.pick([jc])); jn++; } }
    g.unclip();
    return n + ' Interlocked Rings · ' + jn + ' Joints';
  }

  // 4. Spandrel Dance
  function famSpandrel(g, C, rng, W, H, S) {
    var n = rng.int(3, 4), G = grid(W, H, S, rng.range(0.07, 0.085), n);
    var fa = rng.range(0.5, 1.1), fb = rng.range(0.3, 0.9), ph = rng() * TAU, ph2 = rng() * TAU, fc = rng.range(0.4, 1.2);
    var bgs = [], r, c, kinds = ['quarter', 'spandrel', 'half', 'quarter', 'disc', 'spandrel', 'twin'];
    for (r = 0; r < G.rows; r++) { bgs.push([]); for (c = 0; c < G.cols; c++) {
      var x = G.xs[c], y = G.ys[r], w = G.xs[c + 1] - x, h = G.ys[r + 1] - y, u = Math.min(w, h);
      var t = Math.sin(c * fa + r * fb + ph) + 0.6 * Math.sin(r * fc - c * 0.7 + ph2);
      var orient = ((Math.floor((t + 1.6) / 3.2 * 4 + c * 0.5) % 4) + 4) % 4;
      var nb = []; if (r) nb.push(bgs[r - 1][c]); if (c) nb.push(bgs[r][c - 1]); if (r && c) nb.push(bgs[r - 1][c - 1]); if (r && c + 1 < G.cols) nb.push(bgs[r - 1][c + 1]);
      var bg = C.pick(nb, { allowGround: rng() < 0.2 }); bgs[r].push(bg);
      var A = C.pick([bg]), k = kinds[(((Math.floor((t + 2) * 2.3) + r + c * 2) % kinds.length) + kinds.length) % kinds.length];
      g.rect(x, y, w, h, bg);
      var corners = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], a0 = [0, HP, Math.PI, -HP];
      var cp = corners[orient];
      if (k === 'quarter') g.quarter(cp[0], cp[1], u, a0[orient], A);
      else if (k === 'spandrel') { g.rect(x, y, w, h, A); g.quarter(cp[0], cp[1], u, a0[orient], bg); g.disc(corners[(orient + 2) % 4][0] + (orient === 0 || orient === 3 ? -1 : 1) * u * 0.18 * (orient === 0 || orient === 1 ? 1 : 1) * 0, corners[(orient + 2) % 4][1], 0, A); }
      else if (k === 'half') { var e = orient, hx = [x + w / 2, x + w, x + w / 2, x][e], hy = [y, y + h / 2, y + h, y + h / 2][e]; g.half(hx, hy, u / 2, a0[e], A); }
      else if (k === 'twin') { g.quarter(cp[0], cp[1], u / 2, a0[orient], A); var op = corners[(orient + 2) % 4]; g.quarter(op[0], op[1], u / 2, a0[(orient + 2) % 4], A); }
      else { g.disc(x + w / 2, y + h / 2, u / 2, A); g.disc(x + w / 2, y + h / 2, u * 0.2, C.pick([A])); }
    } }
    // counter-discs floating on a few seams + one focal accent disc spanning 2×2
    var nCounter = Math.max(1, Math.round(G.cols * G.rows / 9));
    for (var i = 0; i < nCounter; i++) {
      var ci = rng.int(1, G.cols - 1), ri = rng.int(1, G.rows - 1);
      g.disc(G.xs[ci], G.ys[ri], G.u * 0.16, C.pick([bgs[ri - 1][ci - 1], bgs[ri][ci]]));
    }
    var fc2 = rng.int(0, G.cols - 2), fr = rng.int(0, G.rows - 2), fx = G.xs[fc2 + 1], fy = G.ys[fr + 1], ac = C.pick([bgs[fr][fc2], bgs[fr + 1][fc2 + 1]]);
    g.disc(fx, fy, G.u * 0.92, ac);
    g.disc(fx, fy, G.u * 0.42, C.pick([ac]));
    return G.cols + '×' + G.rows + ' Spandrels · Wave';
  }

  // 5. Monolith Blocks
  function famMonolith(g, C, rng, W, H, S) {
    var n = rng.int(3, 5), G = grid(W, H, S, rng.range(0.07, 0.085), n), ch = Math.max(1, Math.round(S * rng.range(0.006, 0.01)));
    g.rect(G.x, G.y, G.w, G.h, C.G);
    var occ = [], blocks = [], r, c;
    for (r = 0; r < G.rows; r++) { occ.push([]); for (c = 0; c < G.cols; c++) occ[r].push(-1); }
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      if (occ[r][c] >= 0) continue;
      var opts = [[2, 2, 3], [1, 2, 3], [2, 1, 3], [1, 1, 2], [1, 3, 1], [3, 1, 1]].filter(function (o) {
        for (var dr = 0; dr < o[1]; dr++) for (var dc = 0; dc < o[0]; dc++) { if (r + dr >= G.rows || c + dc >= G.cols || occ[r + dr][c + dc] >= 0) return false; }
        return true;
      }).map(function (o) { return { o: o, w: o[2] }; });
      var o = weighted(rng, opts).o;
      for (var dr = 0; dr < o[1]; dr++) for (var dc = 0; dc < o[0]; dc++) occ[r + dr][c + dc] = blocks.length;
      blocks.push({ r: r, c: c, cw: o[0], rh: o[1] });
    }
    var style = rng.int(0, 2);
    blocks.forEach(function (b, bi) {
      var x = G.xs[b.c] + ch / 2, y = G.ys[b.r] + ch / 2, w = G.xs[b.c + b.cw] - G.xs[b.c] - ch, h = G.ys[b.r + b.rh] - G.ys[b.r] - ch;
      var nb = [];
      blocks.forEach(function (o, oi) { if (oi < bi && o.col && !(o.r > b.r + b.rh || o.r + o.rh < b.r || o.c > b.c + b.cw || o.c + o.cw < b.c)) nb.push(o.col); });
      var col = b.col = C.pick(nb), R = G.u * 0.5, m = Math.min(w, h) / 2, rr;
      if (style === 0) rr = [R, R, R, R];
      else if (style === 1) { var on = rng.int(0, 3); rr = [0, 0, 0, 0]; rr[on] = Math.min(m * 2, G.u); rr[(on + 2) % 4] = rng() < 0.5 ? Math.min(m * 2, G.u) : 0; }
      else rr = [0, 1, 2, 3].map(function () { return rng() < 0.55 ? Math.min(m * 2, G.u) : 0; });
      g.rrect(x, y, w, h, rr, col);
      b.x = x; b.y = y; b.w = w; b.h = h;
    });
    // 1-2 bold cutouts in the biggest blocks
    blocks.forEach(function (b, k) { b.k = k; b.jit = rng(); });
    var big = blocks.slice().sort(function (a, b2) { return (b2.w * b2.h - a.w * a.h) || (b2.jit - a.jit) || (a.k - b2.k); });
    var cuts = Math.min(big.length, rng() < 0.5 ? 1 : 2);
    for (var i = 0; i < cuts; i++) {
      var b = big[i], cx = b.x + b.w / 2, cy = b.y + b.h / 2, mm = Math.min(b.w, b.h);
      if (Math.abs(b.w - b.h) < 2) { g.disc(cx, cy, mm * 0.3, C.G); g.disc(cx, cy, mm * 0.14, C.pick([b.col])); }
      else { var v = b.h > b.w, pw = (v ? b.h : b.w) * 0.55, ph = mm * 0.36; g.capsule(cx - (v ? ph : pw) / 2, cy - (v ? pw : ph) / 2, v ? ph : pw, v ? pw : ph, C.pick([b.col], { allowGround: true })); }
    }
    return G.cols + '×' + G.rows + ' Modules · ' + blocks.length + ' Blocks';
  }

  // 6. Perspektiva Grid
  function famPerspektiva(g, C, rng, W, H, S) {
    var n = rng.int(3, 4), G = grid(W, H, S, rng.range(0.07, 0.085), n), L = rng.int(3, 5);
    var bg = C.pick([C.G], { allowGround: rng() < 0.35 }), bg2 = C.pick([bg]);
    g.rect(G.x, G.y, G.w, G.h, bg);
    var fxr = rng.range(0.15, 0.85), fyr = rng.range(0.15, 0.85), fx = G.x + G.w * fxr, fy = G.y + G.h * fyr;
    var checker = rng() < 0.45;
    var ramp = [], i;
    // layer colours step through the palette; core is the deepest-contrast ink
    var core = C.pick([bg]);
    for (i = 0; i < L; i++) ramp.push(C.pick([i ? ramp[i - 1] : bg, core].concat(i > 1 ? [ramp[i - 2]] : [])));
    var cells = [], r, c;
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) cells.push([r, c]);
    var maxD = Math.hypot(G.w, G.h);
    cells.forEach(function (q) {
      var r = q[0], c = q[1], x = G.xs[c], y = G.ys[r], w = G.xs[c + 1] - x, h = G.ys[r + 1] - y, u = Math.min(w, h);
      if (checker && (r + c) % 2) g.rect(x, y, w, h, bg2);
      var cx = x + w / 2, cy = y + h / 2, dx = fx - cx, dy = fy - cy, dd = Math.hypot(dx, dy) || 1;
      var pull = (0.35 + 0.65 * Math.min(1, dd / (maxD * 0.45))) * u * 0.32 / L, ux = dx / dd * pull, uy = dy / dd * pull, rr = u * 0.5; /* tangent discs: caps meet every tile edge, incl. the canvas edge */
      var px = cx, py = cy;
      for (var k = 0; k < L; k++) {
        var rk = rr * (1 - k * 0.7 / L), nx = px + ux, ny = py + uy, col = k === L - 1 ? core : ramp[k];
        g.hull(px, py, rk, nx, ny, rk, col);
        px = nx; py = ny;
      }
    });
    return G.cols + '×' + G.rows + ' Grid · ' + L + '-Layer · ' + (fyr < 0.4 ? 'Upper' : fyr > 0.6 ? 'Lower' : 'Centre') + (fxr < 0.4 ? '-Left' : fxr > 0.6 ? '-Right' : '') + ' Focus';
  }

  // 7. Tromino Mosaic
  function famTromino(g, C, rng, W, H, S) {
    if (rng() < 0.3) return famBars(g, C, rng, W, H, S);
    var n = rng.int(3, 5), G = grid(W, H, S, rng.range(0.07, 0.085), n), ch = Math.max(1, Math.round(S * 0.007));
    g.rect(G.x, G.y, G.w, G.h, C.G);
    var occ = [], pieces = [], r, c;
    for (r = 0; r < G.rows; r++) { occ.push([]); for (c = 0; c < G.cols; c++) occ[r].push(-1); }
    var shapes = [[[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [1, -1]]];
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      if (occ[r][c] >= 0) continue;
      var cand = shuffle(rng, shapes.slice()).concat(rng() < 0.5 ? [[[0, 0], [0, 1]], [[0, 0], [1, 0]]] : [[[0, 0], [1, 0]], [[0, 0], [0, 1]]]).concat([[[0, 0]]]);
      for (var k = 0; k < cand.length; k++) {
        var sh = cand[k], okk = sh.every(function (d) { var rr = r + d[0], cc = c + d[1]; return rr < G.rows && cc >= 0 && cc < G.cols && occ[rr][cc] < 0; });
        if (!okk) continue;
        if (sh.length < 3 && k < 4 && rng() < 0.0) continue;
        sh.forEach(function (d) { occ[r + d[0]][c + d[1]] = pieces.length; });
        pieces.push({ cells: sh.map(function (d) { return [r + d[0], c + d[1]]; }) });
        break;
      }
    }
    var cut = 0;
    pieces.forEach(function (p, pi) {
      var nb = [];
      p.cells.forEach(function (q) { [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var rr = q[0] + d[0], cc = q[1] + d[1]; if (rr >= 0 && cc >= 0 && rr < G.rows && cc < G.cols) { var o = pieces[occ[rr][cc]]; if (o !== p && o.col) nb.push(o.col); } }); });
      if (p.cells.length === 1) {
        // negative-space corner cutout: a disc on the ground
        var q = p.cells[0], x = G.xs[q[1]], y = G.ys[q[0]], w = G.xs[q[1] + 1] - x, h = G.ys[q[0] + 1] - y;
        p.col = C.G; cut++;
        g.disc(x + w / 2, y + h / 2, Math.min(w, h) / 2 - ch / 2, C.pick(nb.concat([C.G])));
        return;
      }
      var col = p.col = C.pick(nb);
      p.cells.forEach(function (q) {
        var r0 = q[0], c0 = q[1], same = function (dr, dc) { var rr = r0 + dr, cc = c0 + dc; return rr >= 0 && cc >= 0 && rr < G.rows && cc < G.cols && occ[rr][cc] === pi; };
        var x0 = G.xs[c0] + (same(0, -1) ? 0 : ch / 2), x1 = G.xs[c0 + 1] - (same(0, 1) ? 0 : ch / 2);
        var y0 = G.ys[r0] + (same(-1, 0) ? 0 : ch / 2), y1 = G.ys[r0 + 1] - (same(1, 0) ? 0 : ch / 2);
        g.rect(x0, y0, x1 - x0, y1 - y0, col);
      });
      // L elbow accent: small disc at the elbow cell of some trominoes
      if (p.cells.length === 3 && rng() < 0.22) {
        var e = p.cells.filter(function (q) { return p.cells.filter(function (o) { return Math.abs(o[0] - q[0]) + Math.abs(o[1] - q[1]) === 1; }).length === 2; })[0];
        if (e) g.disc((G.xs[e[1]] + G.xs[e[1] + 1]) / 2, (G.ys[e[0]] + G.ys[e[0] + 1]) / 2, G.u * 0.22, C.pick([col]));
      }
    });
    return G.cols + '×' + G.rows + ' L-Tiling · ' + cut + (cut === 1 ? ' Cutout' : ' Cutouts');
  }
  function famBars(g, C, rng, W, H, S) {
    var n = rng.int(5, 9), B = panel(W, H, S, rng.range(0.07, 0.085)), ch = Math.max(1, Math.round(S * 0.008));
    var land = B.w >= B.h, rows = land ? n : Math.round(n * B.h / B.w), bh = B.h / rows;
    g.rect(B.x, B.y, B.w, B.h, C.G);
    var prev = [];
    for (var r = 0; r < rows; r++) {
      var y = Math.round(B.y + r * bh) + ch / 2, h = Math.round(B.y + (r + 1) * bh) - Math.round(B.y + r * bh) - ch;
      var k = rng.int(2, 4), cutsArr = [];
      for (var i = 1; i < k; i++) cutsArr.push(rng.range(0.12, 0.88));
      cutsArr.sort(); var edges = [0].concat(cutsArr, [1]), cur = [];
      for (i = 0; i < k; i++) {
        var x0 = B.x + edges[i] * B.w + (i ? ch / 2 : 0), x1 = B.x + edges[i + 1] * B.w - (i < k - 1 ? ch / 2 : 0);
        if (x1 - x0 < h) continue;
        var col = C.pick(prev.concat(cur));
        cur.push(col);
        var rr = [i ? h / 2 : 0, i < k - 1 ? h / 2 : 0, i < k - 1 ? h / 2 : 0, i ? h / 2 : 0];
        g.rrect(x0, y, x1 - x0, h, rr, col);
      }
      prev = cur;
    }
    return rows + ' Split Bands · Vibes';
  }

  // 8. Horizon Totem
  function famHorizon(g, C, rng, W, H, S) {
    var B = panel(W, H, S, rng.range(0.07, 0.085));
    var sky = C.pick([C.G], { allowGround: rng() < 0.25 }), sun = C.pick([sky]), mount = C.pick([sky, sun]), land = C.pick([sky, mount]);
    g.rect(B.x, B.y, B.w, B.h, sky);
    g.clip(B.x, B.y, B.w, B.h);
    var hz = B.y + B.h * rng.range(0.5, 0.6), mn = Math.min(B.w, B.h), sr = mn * rng.range(0.27, 0.34);
    var sx = B.x + B.w * rng.range(0.3, 0.7), sy = hz - sr * rng.range(0.15, 0.55);
    // counterweight totem tower behind the sun, cropped by the top
    // edge (a slab continuing off-canvas) with a disc window and
    // band stripes, so the sky itself carries a form to the edge
    var cwLeft = sx > B.x + B.w / 2, cwW = B.w * rng.range(0.12, 0.18), cwx = cwLeft ? B.x + B.w * 0.08 : B.x + B.w * 0.92 - cwW, cwc = C.pick([sky, sun]);
    rng.range(0.3, 0.42); /* keep the old tower-height draw */
    g.rect(cwx, B.y - 2, cwW, hz - B.y + 4, cwc);
    g.disc(cwx + cwW / 2, B.y + B.h * 0.16, cwW * 0.3, C.pick([cwc, sky]));
    g.rect(cwx, B.y + B.h * 0.30, cwW, Math.max(2, S * 0.014), C.pick([cwc]));
    g.rect(cwx, B.y + B.h * 0.36, cwW, Math.max(2, S * 0.014), C.pick([cwc]));
    g.disc(sx, sy, sr, sun);
    if (rng() < 0.55) g.disc(sx, sy, sr * 0.38, C.pick([sun]));
    // diagonal mountain / prism wedge
    var fromLeft = rng() < 0.5, peakX = fromLeft ? B.x + B.w * rng.range(0.42, 0.62) : B.x + B.w * rng.range(0.38, 0.58), peakY = hz - B.h * rng.range(0.3, 0.42);
    if (fromLeft) g.tri([B.x - 1, hz + 1, peakX, peakY, peakX + (hz - peakY) * 1.1, hz + 1], mount);
    else g.tri([B.x + B.w + 1, hz + 1, peakX, peakY, peakX - (hz - peakY) * 1.1, hz + 1], mount);
    g.tri(fromLeft ? [peakX, peakY, peakX + (hz - peakY) * 1.1, hz + 1, peakX, hz + 1] : [peakX, peakY, peakX - (hz - peakY) * 1.1, hz + 1, peakX, hz + 1], C.pick([mount, sky]));
    g.rect(B.x, hz, B.w, B.h, land);
    // rows of sharp triangles receding toward the horizon (geometric, back to front)
    var rows = rng.int(3, 5), q = rng.range(1.25, 1.45), tot = 0, hts = [], i;
    for (i = 0; i < rows; i++) { hts.push(Math.pow(q, i)); tot += Math.pow(q, i); }
    var avail = B.y + B.h - hz, yb = hz, treeCols = [C.pick([land]), C.pick([land])];
    for (i = 0; i < rows; i++) {
      var th = hts[i] / tot * avail * 1.45, base = yb + hts[i] / tot * avail, tw = Math.max(th * rng.range(0.55, 0.72), B.w / 18), off = (i % 2) * tw / 2;
      var col = treeCols[i % 2];
      for (var x = B.x - tw + off; x < B.x + B.w + tw; x += tw) g.tri([x, base + 1, x + tw / 2, base - th, x + tw, base + 1], col);
      g.rect(B.x, base, B.w, (hts[i + 1] || 0) / tot * avail + 1, land);
      yb = base;
    }
    g.unclip();
    return rows + ' Tree Rows · ' + (sy + sr > hz ? 'Setting Sun' : 'High Sun');
  }

  // 9. Aperture Targets — concentric Bauhaus target / aperture rings on the module grid
  function famTargets(g, C, rng, W, H, S) {
    var n = rng.int(2, 3), G = grid(W, H, S, rng.range(0.07, 0.085), n), rings = rng.int(3, 5);
    var drift = rng() * TAU, kinds = shuffle(rng, ['target', 'drift', 'aperture', 'half', 'target', 'drift', 'aperture', 'split']);
    var bgs = [], r, c, apert = 0;
    for (r = 0; r < G.rows; r++) { bgs.push([]); for (c = 0; c < G.cols; c++) {
      var x = G.xs[c], y = G.ys[r], w = G.xs[c + 1] - x, h = G.ys[r + 1] - y, u = Math.min(w, h), cx = x + w / 2, cy = y + h / 2;
      var nb = []; if (r) nb.push(bgs[r - 1][c]); if (c) nb.push(bgs[r][c - 1]);
      var bg = C.pick(nb, { allowGround: rng() < 0.25 }); bgs[r].push(bg);
      g.rect(x, y, w, h, bg);
      var k = kinds[(r * G.cols + c + r) % kinds.length], R = u * 0.44, prev = bg, a = drift + (r * 0.9 - c * 1.3);
      var q = rng.int(0, 3), col, i;
      if (k === 'half') {
        var hx = [cx, x + w, cx, x][q], hy = [y, cy, y + h, cy][q];
        for (i = 0; i < rings + 1; i++) { col = C.pick([prev, bg]); g.half(hx, hy, u / 2 * (1 - i / (rings + 1)), [0, HP, Math.PI, -HP][q], col); prev = col; }
        g.half(hx, hy, u / 2 / (rings + 1) * 0.55, [0, HP, Math.PI, -HP][q], bg);
        continue;
      }
      for (i = 0; i < rings; i++) {
        var rk = R * (1 - i / rings), off = k === 'drift' ? (R - rk) * 0.5 : 0;
        col = C.pick([prev, bg]);
        if (k === 'split' && i % 2 === 1) { g.half(cx, cy, rk, q * HP, col); g.half(cx, cy, rk, q * HP + Math.PI, C.pick([col, prev])); }
        else g.disc(cx + Math.cos(a) * off, cy + Math.sin(a) * off, rk, col);
        prev = col;
      }
      var cr = R / rings * 0.55, ex = k === 'drift' ? Math.cos(a) * R * 0.5 * (1 - 1 / rings) : 0, ey = k === 'drift' ? Math.sin(a) * R * 0.5 * (1 - 1 / rings) : 0;
      g.disc(cx + ex, cy + ey, cr, C.pick([prev]));
      if (k === 'aperture') {
        // a quadrant shutter cut back to the tile ground, with a pupil disc on its corner
        g.quarter(cx, cy, R * 1.02, q * HP, bg);
        g.disc(cx, cy, cr * 0.8, C.pick([bg]));
        apert++;
      }
    } }
    // registration crosshair studs on the seams
    var st = Math.max(1, Math.round(G.cols * G.rows / 4));
    for (var s2 = 0; s2 < st && G.cols > 1 && G.rows > 1; s2++) {
      var ci = rng.int(1, G.cols - 1), ri = rng.int(1, G.rows - 1);
      g.disc(G.xs[ci], G.ys[ri], G.u * 0.07, C.pick([bgs[ri - 1][ci - 1], bgs[ri][ci]]));
    }
    return G.cols + '×' + G.rows + ' Targets · ' + rings + ' Rings' + (apert ? ' · ' + apert + (apert > 1 ? ' Apertures' : ' Aperture') : '');
  }

  // 10. Diagonal Weave — staggered Swiss 45° bars woven over/under
  function famWeave(g, C, rng, W, H, S) {
    var B = panel(W, H, S, rng.range(0.07, 0.085)), Sh = Math.min(B.w, B.h);
    var bg = C.pick([C.G], { allowGround: rng() < 0.45 });
    g.rect(B.x, B.y, B.w, B.h, bg);
    g.clip(B.x, B.y, B.w, B.h);
    var nS = rng.int(5, 8), p = Sh / nS * Math.SQRT2 * 0.72, bw = p * rng.range(0.6, 0.76), ctx = g.ctx;
    var nA = rng() < 0.5 ? 2 : 3, ca = [], cb = [], i, j;
    for (i = 0; i < nA; i++) ca.push(C.pick(ca.concat([bg])));
    for (i = 0; i < nA; i++) cb.push(C.pick(cb.concat([bg]).concat(ca)));
    var dirn = rng() < 0.5 ? 1 : -1, ext = Math.hypot(B.w, B.h) / 2 + p * 2, m = Math.ceil(ext / p) + 1;
    var basket = rng() < 0.4, stud = C.pick([bg]);
    var colA = function (i) { return ca[((i % nA) + nA) % nA]; }, colB = function (j) { return cb[((j % nA) + nA) % nA]; };
    var over = function (i, j) { return basket ? ((Math.floor(i / 2) + Math.floor(j / 2)) % 2 === 0) : ((i + j) % 2 === 0); };
    ctx.save(); ctx.translate(B.x + B.w / 2, B.y + B.h / 2); ctx.rotate(dirn * Math.PI / 4);
    for (i = -m; i <= m; i++) g.rect(i * p - bw / 2, -ext, bw, ext * 2, colA(i));
    for (j = -m; j <= m; j++) g.rect(-ext, j * p - bw / 2, ext * 2, bw, colB(j));
    for (i = -m; i <= m; i++) for (j = -m; j <= m; j++) if (over(((i % 4) + 4) % 4, ((j % 4) + 4) % 4)) g.rect(i * p - bw / 2, j * p - bw / 2, bw, bw, colA(i));
    // open-weave studs in the gaps
    var studs = 0;
    for (i = -m; i <= m; i++) for (j = -m; j <= m; j++) if (((i * 3 + j * 5) % 7 + 7) % 7 === 0) { g.disc(i * p + p / 2, j * p + p / 2, (p - bw) * 0.32, stud); studs++; }
    ctx.restore();
    g.unclip();
    return nS + '-Bar ' + (basket ? 'Basket' : 'Plain') + ' Weave · ' + (nA * 2) + ' Inks';
  }

  // 11. Ziggurat Steps — stepped pyramid totems with stair spines and a sun disc
  function famZiggurat(g, C, rng, W, H, S) {
    var B = panel(W, H, S, rng.range(0.07, 0.085)), land = B.w >= B.h * 1.05;
    var sky = C.pick([C.G], { allowGround: rng() < 0.3 }), floorC = C.pick([sky]);
    g.rect(B.x, B.y, B.w, B.h, sky);
    g.clip(B.x, B.y, B.w, B.h);
    var base = B.y + B.h * rng.range(0.8, 0.86), nz = land ? (B.w / B.h > 1.5 ? 3 : rng.int(2, 3)) : rng.int(1, 2);
    var sun = C.pick([sky, floorC]), sr = Math.min(B.w, B.h) * rng.range(0.13, 0.19), sx = B.x + B.w * rng.range(0.2, 0.8), sy = sr * 0.55; /* sun cropped by the top edge */
    rng.range(0.16, 0.3); /* keep the old sun-height draw */
    g.disc(sx, sy, sr, sun);
    if (rng() < 0.6) { var rc = C.pick([sun, sky]), nr = rng.int(3, 4); for (var q = 1; q <= nr; q++) { var stripeY = sy + sr * (q / (nr + 1) * 2 - 1) - sr * 0.06; if (stripeY > S * 0.035) g.rect(sx - sr * 1.4, stripeY, sr * 2.8, sr * 0.12, sky); } g.disc(sx, sy, sr * 0.34, rc); } /* stripes never erase the sun segment cropped by the top edge */
    g.rect(B.x, base, B.w, B.h, floorC);
    var order = [], i;
    for (i = 0; i < nz; i++) order.push(i);
    var slot = B.w / nz, centreIdx = (nz - 1) / 2, zs = [];
    for (i = 0; i < nz; i++) {
      var big = nz === 1 ? 1 : 1 - Math.abs(i - centreIdx) / Math.max(1, centreIdx) * 0.32;
      var bwid = Math.min(slot * (nz === 1 ? 0.86 : 1.12), B.w * 0.9) * big, ht = (base - B.y) * rng.range(0.52, 0.66) * big;
      zs.push({ cx: B.x + slot * (i + 0.5), w: bwid, h: ht, big: big });
    }
    zs.sort(function (a, b) { return a.big - b.big; });
    var totalSteps = 0;
    zs.forEach(function (z) {
      var ns = rng.int(4, 7), sh = z.h / ns, inset = z.w * (0.5 - 0.11) / ns, ca = C.pick([sky, floorC]), cb = C.pick([sky, ca, floorC]), stairC = C.pick([ca, cb]);
      totalSteps += ns;
      for (var s = 0; s < ns; s++) {
        var ww = z.w - 2 * inset * s, yy = base - sh * (s + 1);
        g.rect(z.cx - ww / 2, yy, ww, sh + 1, s % 2 ? cb : ca);
      }
      // shrine on the summit: a half disc
      var topW = z.w - 2 * inset * (ns - 1);
      g.half(z.cx, base - z.h, topW * 0.3, Math.PI, cb === ca ? stairC : (ns % 2 ? cb : ca));
      // central stair spine: treads
      var spW = Math.max(topW * 0.32, z.w * 0.07), nt = ns * 2;
      g.rect(z.cx - spW / 2, base - z.h, spW, z.h, stairC);
      for (var t = 0; t < nt; t += 2) g.rect(z.cx - spW / 2, base - z.h + t * z.h / nt, spW, z.h / nt * 0.5, C.pick([stairC]));
    });
    // paved plaza in front of the ziggurats: tile columns with
    // alternating inks running to the bottom edge, coursing lines
    // across them (the floor field bleeds, it is not a flat strip)
    var fl = rng.int(2, 3);
    var plazaCols = Math.max(4, Math.round(B.w / (S * 0.14)));
    var plazaA = C.pick([floorC, sky]), plazaB = C.pick([floorC, plazaA, sky]); /* plaza inks contrast the sky too, so side edges read */
    for (i = 0; i < plazaCols; i++) {
      if (i % 2 === 0) g.rect(B.x + B.w * i / plazaCols, base, B.w / plazaCols + 1, B.y + B.h - base + 2, plazaA);
    }
    for (i = 1; i <= fl; i++) g.rect(B.x, base + (B.y + B.h - base) * i / (fl + 1), B.w, Math.max(1, S * 0.004), plazaB);
    g.unclip();
    return nz + (nz > 1 ? ' Ziggurats' : ' Ziggurat') + ' · ' + totalSteps + ' Steps';
  }

  // 12. Rainbow Arches — nested Bauhaus arch portals and semicircle rainbows
  function famArches(g, C, rng, W, H, S) {
    var n = rng.int(2, 4), G = grid(W, H, S, rng.range(0.07, 0.085), n), bands = rng.int(3, 5), ctx = g.ctx;
    var occ = [], tiles = [], r, c, i;
    for (r = 0; r < G.rows; r++) { occ.push([]); for (c = 0; c < G.cols; c++) occ[r].push(-1); }
    for (r = 0; r < G.rows; r++) for (c = 0; c < G.cols; c++) {
      if (occ[r][c] >= 0) continue;
      var span = null, roll = rng();
      if (roll < 0.38 && c + 1 < G.cols && occ[r][c + 1] < 0) span = 'h';
      else if (roll < 0.62 && r + 1 < G.rows && occ[r + 1][c] < 0) span = 'v';
      var t = { r: r, c: c, r2: r + (span === 'v' ? 1 : 0), c2: c + (span === 'h' ? 1 : 0), span: span };
      occ[t.r][t.c] = occ[t.r2][t.c2] = tiles.length; tiles.push(t);
    }
    var ph = rng() * TAU, rain = 0;
    tiles.forEach(function (t) {
      var x = G.xs[t.c], y = G.ys[t.r], w = G.xs[t.c2 + 1] - x, h = G.ys[t.r2 + 1] - y;
      var nb = [];
      tiles.forEach(function (o) { if (o.bg && !(o.r > t.r2 + 1 || o.r2 < t.r - 1 || o.c > t.c2 + 1 || o.c2 < t.c - 1)) nb.push(o.bg); });
      var bg = t.bg = C.pick(nb, { allowGround: rng() < 0.2 }), prev = bg, col;
      g.rect(x, y, w, h, bg);
      ctx.save(); ctx.translate(x + w / 2, y + h / 2);
      var flip = Math.sin(t.c * 1.1 + t.r * 0.7 + ph) > 0;
      if (t.span) {
        // true semicircle rainbow: radius = short side, anchored on the long edge
        ctx.rotate((t.span === 'h' ? 0 : HP) + (flip ? Math.PI : 0));
        var u = Math.min(w, h);
        for (i = 0; i < bands; i++) { col = C.pick([prev, bg]); g.half(0, u / 2, u * (1 - i / (bands + 0.6)), Math.PI, col); prev = col; }
        g.half(0, u / 2, u * (1 - bands / (bands + 0.6)), Math.PI, bg);
        g.disc(0, u / 2, u * 0.09, C.pick([bg]));
        rain++;
      } else {
        // nested arch portal (rounded doorway bands), rotated in quarter turns
        ctx.rotate((Math.floor((Math.sin(t.c * 0.8 - t.r * 1.2 + ph) + 1) * 2) % 4) * HP);
        var s = Math.min(w, h), bwid = s / 2 / (bands + 0.8);
        for (i = 0; i < bands; i++) {
          var d = i * bwid, ww = s - 2 * d; col = C.pick([prev, bg]);
          g.rrect(-s / 2 + d, -s / 2 + d, ww, s - d, [ww / 2, ww / 2, 0, 0], col); prev = col;
        }
        var dd = bands * bwid, w2 = s - 2 * dd;
        g.rrect(-s / 2 + dd, -s / 2 + dd, w2, s - dd, [w2 / 2, w2 / 2, 0, 0], bg);
        g.disc(0, -s / 2 + dd + w2 / 2, w2 * 0.22, C.pick([bg, prev]));
      }
      ctx.restore();
    });
    return G.cols + '×' + G.rows + ' Grid · ' + bands + ' Bands · ' + rain + (rain === 1 ? ' Rainbow' : ' Rainbows');
  }

  var IMPL = {
    'capsule-totem': famTotem, 'circular-lock': famLock, 'serpent-chain': famSerpent, 'spandrel-dance': famSpandrel,
    'monolith-blocks': famMonolith, 'perspektiva-grid': famPerspektiva, 'tromino-mosaic': famTromino, 'horizon-totem': famHorizon,
    'aperture-targets': famTargets, 'diagonal-weave': famWeave, 'ziggurat-steps': famZiggurat, 'rainbow-arches': famArches
  };

  /* ---------- registration key + print grain ---------- */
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
  window.GenesisEngines['kapsula'] = {
    id: 'kapsula',
    name: 'KAPSULA',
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
      var ground = rng() < 0.62 ? 'paper' : 'obsidian';
      var C = makeColours(palette, rng, ground);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var g = P(ctx);
      var structure = IMPL[fam.id](g, C, rng, W, H, S);
      // printer's registration key: every ink as a tiny disc in a
      // small ground pill overlaid bottom-right (no bottom margin
      // any more — the artwork bleeds to the edge under it)
      var inks = C.inks.slice().sort(function (a, b) { return a.l - b.l; });
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var keyW = step * inks.length + S * 0.055, keyH = kr * 3.4;
      var keyX = W - S * 0.018 - keyW, keyY = H - S * 0.018 - keyH;
      g.capsule(keyX, keyY, keyW, keyH, C.G);
      var ky = keyY + keyH / 2, kx = keyX + keyW - kr * 1.9;
      for (var i = inks.length - 1; i >= 0; i--) { g.disc(kx, ky, kr, inks[i].hex); kx -= step; }
      g.rect(kx - step * 0.3 - S * 0.03, ky - Math.max(0.5, S * 0.0009), S * 0.03, Math.max(1, S * 0.0018), C.K);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper' : 'Obsidian' },
          { name: 'Structure', value: structure }
        ]
      };
    }
  };
})();
