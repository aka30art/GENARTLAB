// FINITE INFINITY v2 — museum-grade framed geometric plates (13 Dec 2026).
// Identity kept from the QUZENU original (FiniteInfinity_QUZENU_v2.8): a
// framed modernist geometric poster — passe-partout margin, double-rule
// frame, one of 32 named categories (same ids "0".."31" and names) plus one
// of 3 fusion accents (Orbit Dot / Baseline Rules / Corner Disc).
// v2 rebuilds every category as an edge-to-edge, mathematically exact plate:
// tonal ground wash -> hairline construction under-structure (12-column
// module grid, golden construction circles, diagonals) -> shaded hero
// geometry (contour-banded ribbons, true perspective, Truchet 2-colouring,
// whirling squares, flower-of-life lenses, bulge-warped Vasarely checkers,
// two-source interference, ...) -> crisp hairline detail -> fusion accent ->
// inset mat bevel + sparse print grain -> double-rule frame, crop marks and
// an exact printer's colour key. Nocturne (dark ground) / Ivory Plate (light
// ground). Vanilla Canvas2D, no DOM, all randomness from the supplied rng.
(function () {
  'use strict';

  var CATEGORIES = [
    'Concentric Arch Portal', 'Twin Opposing Corner Arches',
    'Vertical Hairpin Ribbon', 'Horizontal Interference Waves',
    'Pinched Dumbbell Constellation', 'Quarter-Circle Pinwheel Lattice',
    'Vesica Flower Network', 'Overlapping Striped Discs',
    'Horizon-Split Pinstripe Disc', 'Vertical Bisection Disc',
    'Layered Radial Curtain', 'Rising Sunburst',
    'Serpentine Contour Capsules', 'Variable Horizontal Wave Field',
    'Horizontal Bar Gradation', 'Concentric Target System',
    'Alternating Half-Disc Moiré Tiles', 'Expanded Circle-Flower Lattice',
    'Dumbbell and Dot Constellation', 'Parallel-Line Elbow',
    'Semicircle Block Mosaic', 'Vertical S-Wave Zebra',
    'Perspective Checkerboard Tunnel', 'Diamond Compression Field',
    'Nested Square Spiral', 'Modular Grid Interruption',
    'Orthogonal Crosshatch', 'Curved Modular Tessellation',
    'Warped Checkerboard', 'Outlined Vesica Matrix',
    'Concentric Orbital Grid', 'Interlocking Circle Rosette'
  ];
  var FUSIONS = ['Orbit Dot', 'Baseline Rules', 'Corner Disc'];
  var FALLBACK = ['#EDEAE2', '#F8F7F4', '#4B413A', '#708DAF', '#B17B60', '#DCC379'];
  var TAU = Math.PI * 2, PI = Math.PI;

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function css(c, al) {
    var s = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]);
    return (al === undefined || al >= 1) ? 'rgb(' + s + ')' : 'rgba(' + s + ',' + al + ')';
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['finite-infinity'] = {
    id: 'finite-infinity',
    name: 'Finite Infinity',
    supportsExternalPalette: true,
    families: CATEGORIES.map(function (n, i) { return { id: String(i), name: n }; }),

    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;
      var supplied = (options.palette && options.palette.length) ? options.palette : FALLBACK;
      var palette = [], seen = {};
      supplied.forEach(function (c) { var k = String(c).toLowerCase(); if (!seen[k]) { seen[k] = 1; palette.push(c); } });
      var paletteName = options.paletteName || ((options.palette && options.palette.length) ? null : 'Atelier');
      var cols = palette.map(function (hx) { var a = rgb(hx); a.hex = hx; return a; });
      var sorted = cols.slice().sort(function (x, y) { return lum(y) - lum(x); });
      var lightest = sorted[0], darkest = sorted[sorted.length - 1];

      // --- seeded composition parameters ---------------------------------
      var ci = rng.int(0, CATEGORIES.length - 1);
      if (options.forcePattern !== undefined && options.forcePattern !== null && CATEGORIES[+options.forcePattern]) ci = +options.forcePattern;
      var fusion = rng.int(0, 2);
      var cxf = 0.32 + rng() * 0.36, cyf = 0.30 + rng() * 0.40, radiusFrac = 0.23 + rng() * 0.12;
      // Ground: Nocturne (darkest) when the palette owns a genuinely dark
      // colour (seeded 60%, forced when the palette is dark overall),
      // otherwise Ivory Plate (lightest). Ink is the opposite extreme.
      var night = lum(darkest) < 64 ? (lum(lightest) < 150 ? true : rng() < 0.6) : false;
      var bg = night ? darkest : lightest, ink = night ? lightest : darkest;
      if (cols.length === 1) ink = night ? [255, 255, 255] : [0, 0, 0];
      var rest = cols.filter(function (c) { return c !== bg && c !== ink; });
      var seq = [ink].concat(rest);
      var a = seq[1] || ink, b = seq[2] || a, d = seq[3] || b;
      function cyc(i) { var n = seq.length; return seq[((i % n) + n) % n]; }
      function cycA(i) { // accents only (no ink) when available
        if (rest.length === 0) return ink;
        var n = rest.length; return rest[((i % n) + n) % n];
      }
      var vivid = rest.length ? rest : [ink];

      // --- geometry (original margin 42/400 of the short edge) -----------
      var fs = Math.min(w, h) / 400;
      var m = 42 * fs, X = m, Y = m, W = w - 2 * m, H = h - 2 * m;
      var S = Math.min(W, H), L = Math.max(W, H), u = S / 316;
      var cx = X + W * cxf, cy = Y + H * cyf;
      var R = S * (radiusFrac + 0.07);
      var hw = Math.max(1, 0.55 * u);             // hairline
      var off = Math.max(1, 2.6 * u);              // drop offset
      var shadowCss = night ? 'rgba(0,0,0,0.42)' : css(darkest, 0.2);
      var BLACK = [0, 0, 0];

      // --- drawing helpers -----------------------------------------------
      function fillC(col, al) { ctx.fillStyle = typeof col === 'string' ? col : css(col, al); ctx.fill(); }
      function strokeC(col, lwid, al) { ctx.strokeStyle = typeof col === 'string' ? col : css(col, al); ctx.lineWidth = Math.max(0.6, lwid); ctx.stroke(); }
      function drop(build, lwid, k) { // offset shadow pass for a path
        ctx.save(); ctx.translate(off * (k || 1), off * (k || 1)); build();
        if (lwid) { ctx.strokeStyle = shadowCss; ctx.lineWidth = lwid; ctx.stroke(); } else { ctx.fillStyle = shadowCss; ctx.fill(); }
        ctx.restore();
      }
      function circ(x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r), 0, TAU); }
      function sphere(x, y, r, col, noDrop) {
        if (!noDrop) drop(function () { circ(x, y, r); });
        var g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.04, x, y, r * 1.02);
        g.addColorStop(0, css(mix(col, lightest, 0.55)));
        g.addColorStop(0.5, css(col));
        g.addColorStop(1, css(mix(col, darkest, 0.5)));
        circ(x, y, r); ctx.fillStyle = g; ctx.fill();
      }
      // parallel contour bands along any path (stroke-width stacking):
      // n lines of thickness lt evenly spread over 'total' width.
      function contour(build, n, total, lt, colFn, bodyFn, cap) {
        ctx.lineCap = cap || 'butt'; ctx.lineJoin = 'round';
        drop(build, total + lt, 1.4);
        build();
        for (var k = n; k >= 1; k--) {
          var wk = total * k / n;
          ctx.strokeStyle = css(colFn(k)); ctx.lineWidth = wk + lt; ctx.stroke();
          ctx.strokeStyle = css(bodyFn(k)); ctx.lineWidth = Math.max(0.5, wk - lt); ctx.stroke();
        }
        ctx.lineCap = 'butt';
      }
      function poly(pts, close) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var q = 1; q < pts.length; q++) ctx.lineTo(pts[q][0], pts[q][1]);
        if (close) ctx.closePath();
      }
      function lensPath(x, y, len, wid, ang) { // vesica via quadratic arcs
        var c = Math.cos(ang), s = Math.sin(ang), hl = len / 2;
        ctx.beginPath();
        ctx.moveTo(x - c * hl, y - s * hl);
        ctx.quadraticCurveTo(x - s * wid, y + c * wid, x + c * hl, y + s * hl);
        ctx.quadraticCurveTo(x + s * wid, y - c * wid, x - c * hl, y - s * hl);
        ctx.closePath();
      }
      function tone(col, t) { return mix(col, bg, t); }
      var body = night ? mix(bg, BLACK, 0.15) : bg;

      // --- ground + passe-partout ------------------------------------------
      ctx.save();
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (ctx.setLineDash) ctx.setLineDash([]);
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      ctx.fillStyle = css(bg); ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath(); ctx.rect(X, Y, W, H); ctx.clip();
      var gw = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.72);
      if (night) { gw.addColorStop(0, css(mix(bg, a, 0.13))); gw.addColorStop(0.55, css(mix(bg, a, 0.04))); gw.addColorStop(1, css(mix(bg, BLACK, 0.35))); }
      else { gw.addColorStop(0, css(mix(bg, [255, 255, 255], 0.35))); gw.addColorStop(0.6, css(bg)); gw.addColorStop(1, css(mix(bg, mix(darkest, a, 0.3), 0.09))); }
      ctx.fillStyle = gw; ctx.fillRect(X, Y, W, H);

      // --- construction under-structure (hairline) -------------------------
      (function () {
        var al = night ? 0.1 : 0.085, q;
        ctx.strokeStyle = css(ink, al); ctx.lineWidth = hw;
        ctx.beginPath();
        var colsN = 12, mod = W / colsN, rowsN = Math.max(4, Math.round(H / mod));
        for (q = 1; q < colsN; q++) { ctx.moveTo(X + q * mod, Y); ctx.lineTo(X + q * mod, Y + H); }
        for (q = 1; q < rowsN; q++) { ctx.moveTo(X, Y + q * H / rowsN); ctx.lineTo(X + W, Y + q * H / rowsN); }
        ctx.moveTo(X, Y); ctx.lineTo(X + W, Y + H); ctx.moveTo(X + W, Y); ctx.lineTo(X, Y + H);
        ctx.stroke();
        ctx.beginPath();
        [0.618, 1, 1.618, 2.618].forEach(function (k) { ctx.moveTo(cx + R * k, cy); ctx.arc(cx, cy, R * k, 0, TAU); });
        ctx.moveTo(X, cy); ctx.lineTo(X + W, cy); ctx.moveTo(cx, Y); ctx.lineTo(cx, Y + H);
        ctx.strokeStyle = css(ink, al * 1.25); ctx.stroke();
      })();

      var i, j, k, t, x, y, row, col, an, n;

      switch (ci) {
        case 0: { // Concentric Arch Portal — banded portal arches with legs, floor, receding depth
          var ax = clamp(cx, X + W * 0.35, X + W * 0.65), yS = clamp(cy, Y + H * 0.3, Y + H * 0.55);
          var yF = Y + H * 0.9, Ro = Math.min(W * 0.47, (yS - Y) * 0.96 + W * 0.1);
          n = 8 + rng.int(0, 3);
          var bw = Ro / (n + 1.2);
          ctx.fillStyle = css(mix(body, darkest, night ? 0.25 : 0.06)); ctx.fillRect(X, yF, W, H);
          ctx.beginPath();
          for (k = -12; k <= 12; k++) { ctx.moveTo(ax + k * W * 0.012, yS + (yF - yS) * 0.4); ctx.lineTo(ax + k * W * 0.16, Y + H); }
          strokeC(ink, hw, 0.22);
          for (k = 1; k < 6; k++) { ctx.beginPath(); y = yF + (Y + H - yF) * (k * k) / 36; ctx.moveTo(X, y); ctx.lineTo(X + W, y); strokeC(ink, hw, 0.18); }
          var arch = function (r) { return function () { ctx.beginPath(); ctx.moveTo(ax - r, yF); ctx.lineTo(ax - r, yS); ctx.arc(ax, yS, r, PI, 0); ctx.lineTo(ax + r, yF); }; };
          var rin = Ro - (n - 1) * bw - bw * 0.5;
          var dg = ctx.createLinearGradient(0, yS - rin, 0, yF);
          dg.addColorStop(0, css(mix(bg, a, 0.25))); dg.addColorStop(1, css(mix(bg, darkest, night ? 0.4 : 0.15)));
          arch(rin)(); ctx.closePath(); ctx.fillStyle = dg; ctx.fill();
          for (k = 1; k < 7; k++) { var rk = rin * Math.pow(0.78, k); ctx.beginPath(); ctx.moveTo(ax - rk, yF - (yF - yS) * (1 - Math.pow(0.78, k)) * 0.5); ctx.lineTo(ax - rk, yS); ctx.arc(ax, yS, rk, PI, 0); ctx.lineTo(ax + rk, yF - (yF - yS) * (1 - Math.pow(0.78, k)) * 0.5); strokeC(ink, hw, 0.35); }
          for (i = 0; i < n; i++) {
            var ri = Ro - i * bw, cc = cyc(i);
            drop(arch(ri), bw * 0.72);
            arch(ri)(); strokeC(cc, bw * 0.72);
            arch(ri - bw * 0.3)(); strokeC(mix(cc, lightest, 0.4), hw, 0.8);
            arch(ri + bw * 0.34)(); strokeC(mix(cc, darkest, 0.5), hw, 0.9);
          }
          ctx.beginPath(); ctx.moveTo(X, yF); ctx.lineTo(X + W, yF); strokeC(ink, hw * 2);
          for (k = 1; k < 7; k++) { ctx.beginPath(); ctx.arc(ax, yS, Ro + k * bw * 1.1, PI, 0); strokeC(cyc(k), hw, 0.35); }
          break;
        }
        case 1: { // Twin Opposing Corner Arches — banded rings from opposite corners, overlapping
          var flip = rng() < 0.5, D = Math.hypot(W, H) * 0.66;
          var A1 = flip ? [X, Y] : [X, Y + H], B1 = flip ? [X + W, Y + H] : [X + W, Y];
          n = 9 + rng.int(0, 4);
          var g1 = D / n;
          [A1, B1].forEach(function (P, sI) {
            for (var q = n - 1; q >= 0; q--) {
              var rq = (q + 0.5) * g1, colq = sI ? cyc(q + 2) : cyc(q);
              var bp = function () { circ(P[0], P[1], rq); };
              if (sI) drop(bp, g1 * 0.62);
              bp(); strokeC(colq, g1 * 0.62);
              circ(P[0], P[1], rq - g1 * 0.24); strokeC(mix(colq, lightest, 0.45), hw, 0.7);
            }
            var cg = ctx.createRadialGradient(P[0], P[1], 0, P[0], P[1], g1 * 0.55);
            cg.addColorStop(0, css(mix(ink, lightest, 0.3))); cg.addColorStop(1, css(ink));
            circ(P[0], P[1], g1 * 0.5); ctx.fillStyle = cg; ctx.fill();
          });
          break;
        }
        case 2: { // Vertical Hairpin Ribbon — contour-banded U-turn ribbons, alternating direction
          var nh = Math.max(2, Math.round(W / H * 2.3)), sp = W / nh, r0 = sp * 0.36;
          var amp = sp * 0.12, ph = rng() * TAU, fr = 1.5 + rng() * 1.5;
          n = 8 + rng.int(0, 5);
          for (var hp = 0; hp < nh; hp++) {
            (function (hp) {
              var xc = X + sp * (hp + 0.5), up = hp % 2 === 1;
              var yT = up ? Y + H * (0.16 + rng() * 0.1) : Y + H * (0.74 + rng() * 0.1);
              var sw = function (yy) { return amp * Math.sin((yy - Y) / H * PI * fr + ph + hp); };
              var build = function () {
                ctx.beginPath();
                var y0 = up ? Y + H + 20 * u : Y - 20 * u, st = (yT - y0) / 40, q;
                for (q = 0; q <= 40; q++) { var yy = y0 + st * q; if (q === 0) ctx.moveTo(xc - r0 + sw(yy), yy); else ctx.lineTo(xc - r0 + sw(yy), yy); }
                for (q = 1; q < 24; q++) { var aa = PI + q / 24 * PI * (up ? 1 : -1); ctx.lineTo(xc + Math.cos(aa) * r0 + sw(yT), yT + Math.sin(aa) * r0); }
                for (q = 0; q <= 40; q++) { var y2 = yT - st * q; ctx.lineTo(xc + r0 + sw(y2), y2); }
              };
              contour(build, n, r0 * 1.85, Math.max(0.8, r0 * 1.85 / n * 0.3), function (kk) { return cyc(kk + hp * 2); }, function (kk) { return mix(body, cyc(kk + hp * 2), 0.12); });
            })(hp);
          }
          break;
        }
        case 3: { // Horizontal Interference Waves — two-source interference displacing a full line field
          var s1 = [cx - W * 0.22, cy - H * 0.1], s2 = [cx + W * 0.2, cy + H * 0.12];
          n = Math.round(H / (S * 0.02)); var gap = H / n, kw = TAU / (S * (0.07 + rng() * 0.04)), A3 = gap * 1.7;
          for (k = 1; k < 7; k++) { circ(s1[0], s1[1], k * TAU / kw * 1.5); strokeC(ink, hw, 0.12); circ(s2[0], s2[1], k * TAU / kw * 1.5); strokeC(ink, hw, 0.12); }
          var steps = 200;
          for (i = -1; i <= n + 1; i++) {
            var y0 = Y + i * gap;
            ctx.beginPath();
            for (j = 0; j <= steps; j++) {
              x = X + W * j / steps;
              var d1 = Math.hypot(x - s1[0], y0 - s1[1]), d2 = Math.hypot(x - s2[0], y0 - s2[1]);
              var e1 = Math.exp(-d1 / (S * 0.9)), e2 = Math.exp(-d2 / (S * 0.9));
              y = y0 + A3 * (Math.sin(kw * d1) * e1 + Math.sin(kw * d2) * e2);
              if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            var lc = cyc(Math.floor((i + 1) / 3));
            ctx.save(); ctx.translate(off * 0.5, off * 0.5); strokeC(shadowCss, gap * 0.42); ctx.restore();
            strokeC(lc, gap * 0.42); strokeC(mix(lc, lightest, 0.5), hw * 0.8, 0.6);
          }
          break;
        }
        case 4: case 18: { // 4 Pinched Dumbbell Constellation / 18 Dumbbell and Dot Constellation
          var stars = Math.round(W * H / (S * S) * 140);
          for (k = 0; k < stars; k++) { circ(X + rng() * W, Y + rng() * H, (0.6 + rng() * 1.6) * u); fillC(k % 4 ? ink : cycA(k), 0.25 + rng() * 0.5); }
          var dumb = function (A, B, r, col) {
            var dx = B[0] - A[0], dy = B[1] - A[1], Ld = Math.hypot(dx, dy) || 1, nx = -dy / Ld, ny = dx / Ld, an0 = Math.atan2(dy, dx);
            var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, nw = r * 0.42;
            var build = function () {
              ctx.beginPath(); ctx.moveTo(A[0] + nx * r, A[1] + ny * r);
              ctx.quadraticCurveTo(mx + nx * nw, my + ny * nw, B[0] + nx * r, B[1] + ny * r);
              ctx.arc(B[0], B[1], r, an0 + PI / 2, an0 - PI / 2, true);
              ctx.quadraticCurveTo(mx - nx * nw, my - ny * nw, A[0] - nx * r, A[1] - ny * r);
              ctx.arc(A[0], A[1], r, an0 - PI / 2, an0 + PI / 2, true); ctx.closePath();
            };
            drop(build);
            var lg = ctx.createLinearGradient(mx + nx * r, my + ny * r, mx - nx * r, my - ny * r);
            lg.addColorStop(0, css(mix(col, lightest, 0.45))); lg.addColorStop(0.45, css(col)); lg.addColorStop(1, css(mix(col, darkest, 0.5)));
            build(); ctx.fillStyle = lg; ctx.fill(); strokeC(mix(col, darkest, 0.55), hw, 0.8);
            circ(A[0] - r * 0.3, A[1] - r * 0.35, r * 0.18); fillC(lightest, 0.35); circ(B[0] - r * 0.3, B[1] - r * 0.35, r * 0.18); fillC(lightest, 0.35);
          };
          if (ci === 4) {
            n = 5 + rng.int(0, 3);
            var horiz = W >= H, P0 = horiz ? [X + W * 0.06, cy] : [cx, Y + H * 0.06], P1 = horiz ? [X + W * 0.94, cy] : [cx, Y + H * 0.94];
            var pts = [];
            for (i = 0; i < n; i++) {
              t = i / (n - 1); var wv = Math.sin(t * PI * 1.6 + cxf * 5) * S * 0.16;
              pts.push([P0[0] + (P1[0] - P0[0]) * t + (horiz ? 0 : wv), P0[1] + (P1[1] - P0[1]) * t + (horiz ? wv : 0)]);
            }
            poly(pts); strokeC(ink, hw, 0.5);
            var segL = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) / (n - 1);
            pts.forEach(function (p, q) {
              var tw = q * 0.55 + cyf * 4, rr = segL * (0.3 + 0.12 * Math.sin(q / (n - 1) * PI));
              var hl = segL * 0.62;
              circ(p[0], p[1], rr * 2.1); strokeC(cyc(q), hw, 0.4);
              dumb([p[0] - Math.cos(tw) * hl, p[1] - Math.sin(tw) * hl], [p[0] + Math.cos(tw) * hl, p[1] + Math.sin(tw) * hl], rr, cyc(q));
            });
          } else {
            var spc = S / (5 + rng.int(0, 2)), nc = Math.ceil(W / spc) + 1, nr = Math.ceil(H / spc) + 1;
            var ox = X + (W - (nc - 1) * spc) / 2, oy = Y + (H - (nr - 1) * spc) / 2;
            ctx.beginPath();
            for (i = 0; i < nc; i++) { ctx.moveTo(ox + i * spc, Y); ctx.lineTo(ox + i * spc, Y + H); }
            for (j = 0; j < nr; j++) { ctx.moveTo(X, oy + j * spc); ctx.lineTo(X + W, oy + j * spc); }
            strokeC(ink, hw, 0.16);
            for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) {
              x = ox + i * spc; y = oy + j * spc;
              var rq = rng(), cq = cyc(i + j * 2);
              if (rq < 0.5) { var hz = rng() < 0.5; dumb([x, y], [x + (hz ? spc : 0), y + (hz ? 0 : spc)], spc * 0.17, cq); }
              else if (rq < 0.62) { circ(x, y, spc * 0.34); strokeC(cycA(i + j), hw, 0.7); sphere(x, y, spc * 0.13, cycA(i + j + 1)); }
              else { circ(x, y, spc * 0.05); fillC(d); }
            }
          }
          break;
        }
        case 5: { // Quarter-Circle Pinwheel Lattice
          var c5 = S / (4 + rng.int(0, 2)), n5c = Math.ceil(W / c5 / 2) * 2 + 2, n5r = Math.ceil(H / c5 / 2) * 2 + 2;
          var o5x = cx - Math.round((cx - X) / c5 / 2) * 2 * c5 - 2 * c5, o5y = cy - Math.round((cy - Y) / c5 / 2) * 2 * c5 - 2 * c5;
          for (row = 0; row < n5r + 2; row++) for (col = 0; col < n5c + 2; col++) {
            x = o5x + col * c5; y = o5y + row * c5;
            if (x > X + W || y > Y + H || x + c5 < X || y + c5 < Y) continue;
            var blk = (Math.floor(col / 2) + Math.floor(row / 2)) % 2;
            var qx = (col % 2 === 0) ? x + c5 : x, qy = (row % 2 === 0) ? y + c5 : y;
            if (blk) { qx = (col % 2 === 0) ? x : x + c5; qy = (row % 2 === 0) ? y : y + c5; }
            ctx.fillStyle = css(tone(cyc(col + row * 3 + 1), night ? 0.8 : 0.85)); ctx.fillRect(x, y, c5, c5);
            var qc = cyc(((row % 2) * 2 + (col % 2)) + blk * 2);
            var g5 = ctx.createRadialGradient(qx, qy, 0, qx, qy, c5);
            g5.addColorStop(0, css(mix(qc, lightest, 0.25))); g5.addColorStop(1, css(mix(qc, darkest, 0.25)));
            ctx.beginPath(); ctx.moveTo(qx, qy); ctx.arc(qx, qy, c5, 0, TAU); ctx.closePath();
            ctx.save(); ctx.beginPath(); ctx.rect(x, y, c5, c5); ctx.clip();
            circ(qx, qy, c5); ctx.fillStyle = g5; ctx.fill();
            for (k = 1; k < 4; k++) { circ(qx, qy, c5 * k / 4); strokeC(bg, hw, 0.45); }
            ctx.restore();
            ctx.strokeStyle = css(ink, 0.25); ctx.lineWidth = hw; ctx.strokeRect(x, y, c5, c5);
          }
          for (k = 0; k < 4; k++) {
            ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * PI / 2 + 0.2);
            var bq = function () { ctx.beginPath(); ctx.moveTo(R * 0.08, -R * 0.02); ctx.arc(R * 0.08, -R * 0.02, R * 0.92, 0, PI / 2); ctx.closePath(); };
            drop(bq, 0, 2); bq(); fillC(cyc(k)); strokeC(mix(cyc(k), lightest, 0.5), hw);
            ctx.restore();
          }
          sphere(cx, cy, R * 0.07, ink);
          break;
        }
        case 6: { // Vesica Flower Network — flower-of-life lattice, petals filled inside the flower
          var r6 = R * (0.42 + rng() * 0.12), hx6 = r6 * Math.sqrt(3) / 2;
          var nI = Math.ceil(W / r6) + 4, nJ = Math.ceil(H / hx6) + 4, P6 = [];
          for (j = -nJ; j <= nJ; j++) for (i = -nI; i <= nI; i++) {
            x = cx + (i + (j % 2 ? 0.5 : 0)) * r6; y = cy + j * hx6;
            if (x > X - r6 * 1.2 && x < X + W + r6 * 1.2 && y > Y - r6 * 1.2 && y < Y + H + r6 * 1.2) P6.push([x, y]);
          }
          var bigR = R * 1.25;
          var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, bigR * 1.3);
          halo.addColorStop(0, css(mix(bg, a, 0.18))); halo.addColorStop(1, css(mix(bg, a, 0)));
          circ(cx, cy, bigR * 1.3); ctx.fillStyle = halo; ctx.fill();
          P6.forEach(function (p) {
            [0, PI / 3, 2 * PI / 3].forEach(function (aq) {
              var q = [p[0] + Math.cos(aq) * r6, p[1] + Math.sin(aq) * r6];
              var mxp = (p[0] + q[0]) / 2, myp = (p[1] + q[1]) / 2, dd = Math.hypot(mxp - cx, myp - cy);
              var lp = function () { ctx.beginPath(); ctx.arc(p[0], p[1], r6, aq - PI / 3, aq + PI / 3); ctx.arc(q[0], q[1], r6, aq + 2 * PI / 3, aq + 4 * PI / 3); ctx.closePath(); };
              if (dd < bigR) {
                var pc = cyc(Math.round(dd / (r6 * 0.5)) + (aq > 1 ? 1 : 0));
                lp(); var lg6 = ctx.createLinearGradient(p[0], p[1], q[0], q[1]);
                lg6.addColorStop(0, css(mix(pc, darkest, 0.3))); lg6.addColorStop(0.5, css(mix(pc, lightest, 0.2))); lg6.addColorStop(1, css(mix(pc, darkest, 0.3)));
                ctx.fillStyle = lg6; ctx.fill(); strokeC(mix(pc, darkest, 0.5), hw);
              } else if (dd < bigR * 1.9) { lp(); fillC(cyc(Math.round(dd / r6)), 0.12 * (1.9 - dd / bigR)); }
            });
            circ(p[0], p[1], r6); strokeC(ink, hw, 0.28);
          });
          circ(cx, cy, bigR + r6 * 0.15); strokeC(ink, hw * 2.4); circ(cx, cy, bigR + r6 * 0.32); strokeC(ink, hw, 0.6);
          break;
        }
        case 7: { // Overlapping Striped Discs
          n = 4 + rng.int(0, 2);
          var hz7 = W >= H, Rd = Math.min(S * 0.4, L / (n * 0.95));
          for (i = 0; i < n; i++) {
            t = (i + 0.5) / n;
            x = hz7 ? X + W * t : cx + (t - 0.5) * W * 0.35; y = hz7 ? cy + (t - 0.5) * H * 0.35 : Y + H * t;
            var rr7 = Rd * (0.85 + 0.3 * Math.sin(t * PI)), c7 = cyc(i), sa = [0, PI / 2, PI / 4, -PI / 4][i % 4];
            drop(function () { circ(x, y, rr7); }, 0, 2.2);
            ctx.save(); circ(x, y, rr7); ctx.clip();
            ctx.fillStyle = css(c7); ctx.fillRect(x - rr7, y - rr7, rr7 * 2, rr7 * 2);
            ctx.translate(x, y); ctx.rotate(sa);
            var per = rr7 / (5 + (i % 3) * 2);
            ctx.beginPath();
            for (y = -rr7; y < rr7; y += per) ctx.rect(-rr7, y, rr7 * 2, per * 0.45);
            fillC(cyc(i + 1 + (seq.length > 2 ? 1 : 0)));
            ctx.rotate(-sa);
            ctx.beginPath(); ctx.rect(-rr7, 0, rr7 * 2, rr7); fillC(cyc(i + 2), 0.92);
            ctx.beginPath(); for (k = 1; k < 7; k++) { ctx.moveTo(rr7 * k / 7, 0); ctx.arc(0, 0, rr7 * k / 7, 0, PI); } strokeC(bg, hw * 1.6, 0.8);
            var sh7 = ctx.createRadialGradient(-rr7 * 0.35, -rr7 * 0.4, rr7 * 0.1, 0, 0, rr7);
            sh7.addColorStop(0, css(lightest, 0.22)); sh7.addColorStop(0.6, css(lightest, 0)); sh7.addColorStop(1, css(darkest, 0.35));
            ctx.fillStyle = sh7; ctx.fillRect(-rr7, -rr7, rr7 * 2, rr7 * 2);
            ctx.restore();
            x = hz7 ? X + W * t : cx + (t - 0.5) * W * 0.35; y = hz7 ? cy + (t - 0.5) * H * 0.35 : Y + H * t;
            circ(x, y, rr7); strokeC(mix(c7, lightest, 0.5), hw * 1.4);
            circ(x, y, rr7 * 1.08); strokeC(ink, hw, 0.35);
          }
          break;
        }
        case 8: { // Horizon-Split Pinstripe Disc
          var yH = clamp(cy, Y + H * 0.42, Y + H * 0.62), sx8 = clamp(cx, X + W * 0.3, X + W * 0.7), sy8 = yH - R * 0.18;
          for (k = 0; k < 40; k++) { y = yH - (yH - Y) * Math.pow(k / 40, 1.5); ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X + W, y); strokeC(ink, hw, 0.14); }
          var sea = ctx.createLinearGradient(0, yH, 0, Y + H); sea.addColorStop(0, css(mix(bg, b, 0.35))); sea.addColorStop(1, css(mix(bg, darkest, night ? 0.5 : 0.2)));
          ctx.fillStyle = sea; ctx.fillRect(X, yH, W, Y + H - yH);
          ctx.save(); ctx.beginPath(); ctx.rect(X, Y, W, yH - Y); ctx.clip();
          sphere(sx8, sy8, R, ink, false);
          ctx.beginPath(); n = 24;
          for (i = 0; i < n; i++) { t = i / n; y = sy8 - R + 2 * R * t; var th = R * 2 / n * (0.08 + 0.7 * t * t); ctx.rect(sx8 - R, y, 2 * R, th); }
          fillC(bg);
          ctx.beginPath(); for (i = 0; i < n; i += 2) { y = sy8 - R + 2 * R * i / n + R * 0.04; ctx.moveTo(sx8 - R, y); ctx.lineTo(sx8 + R, y); } ctx.save(); circ(sx8, sy8, R); ctx.clip(); strokeC(a, hw * 1.5, 0.9); ctx.restore();
          ctx.restore();
          for (i = 0; i < 18; i++) {
            t = i / 18; y = yH + (Y + H - yH) * Math.pow(t, 1.4) + 2 * u; var hwid = R * (1 - t * 0.7) * (0.6 + 0.4 * Math.sin(i * 1.7));
            var sh8 = Math.sin(i * 2.1 + cxf * 9) * R * 0.12 * t;
            ctx.fillStyle = css(i % 2 ? a : ink); ctx.fillRect(sx8 - hwid + sh8, y, hwid * 2, Math.max(1, (Y + H - yH) / 40 * (1 + t)));
          }
          ctx.fillStyle = css(b); ctx.fillRect(X, yH - R * 0.04, W, R * 0.08);
          ctx.fillStyle = css(mix(b, lightest, 0.5)); ctx.fillRect(X, yH - R * 0.04, W, hw);
          break;
        }
        case 9: { // Vertical Bisection Disc
          n = Math.round(W / (S * 0.03));
          for (i = 0; i <= n; i++) { x = X + W * i / n; ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x, Y + H); strokeC(cyc(i), hw, 0.18); }
          var shift = R * (0.1 + rng() * 0.08);
          ctx.fillStyle = css(mix(bg, a, 0.22)); ctx.fillRect(cx, Y, X + W - cx, H);
          [0, 1].forEach(function (side) {
            var oy = side ? shift : -shift * 0.3;
            ctx.save(); ctx.beginPath(); ctx.rect(side ? cx + u * 2 : cx - R * 1.2, Y, R * 1.2 - u * 2, H); ctx.clip();
            drop(function () { circ(cx, cy + oy, R); }, 0, 2);
            sphere(cx, cy + oy, R, side ? a : ink, true);
            var ns = 26, ww = 2 * R / ns;
            for (var q = 0; q < ns; q++) { if ((q + side) % 2) continue; ctx.save(); circ(cx, cy + oy, R); ctx.clip(); ctx.fillStyle = css(side ? cyc(q + 2) : cycA(q), 0.9); ctx.fillRect(cx - R + q * ww, cy + oy - R, ww * 0.55, 2 * R); ctx.restore(); }
            circ(cx, cy + oy, R); strokeC(mix(side ? a : ink, lightest, 0.4), hw * 1.4);
            ctx.restore();
          });
          ctx.beginPath(); ctx.moveTo(cx, Y); ctx.lineTo(cx, Y + H); strokeC(ink, hw * 1.5, 0.7);
          break;
        }
        case 10: { // Layered Radial Curtain — folded concentric drapery layers
          var ccx = cx, ccy = clamp(cy + R * 0.7, Y + H * 0.6, Y + H * 1.02);
          var far = Math.max(Math.hypot(ccx - X, ccy - Y), Math.hypot(X + W - ccx, ccy - Y), Math.hypot(ccx - X, Y + H - ccy), Math.hypot(X + W - ccx, Y + H - ccy)) * 1.08;
          n = 16 + rng.int(0, 8); var folds = 9 + rng.int(0, 8);
          for (i = 0; i < n; i++) {
            var rI = far * (1 - i / n * 0.92), fa = 0.05 * (1 - i / n) + 0.015, phI = i * 0.45;
            var lay = function (sc) { ctx.beginPath(); for (var q = 0; q <= 240; q++) { var aa = q / 240 * TAU, rr = rI * sc * (1 + fa * Math.sin(folds * aa + phI)); if (q === 0) ctx.moveTo(ccx + Math.cos(aa) * rr, ccy + Math.sin(aa) * rr); else ctx.lineTo(ccx + Math.cos(aa) * rr, ccy + Math.sin(aa) * rr); } ctx.closePath(); };
            lay(1.015); fillC(shadowCss);
            var lc10 = cyc(i), g10 = ctx.createRadialGradient(ccx, ccy, rI * 0.75, ccx, ccy, rI * 1.05);
            g10.addColorStop(0, css(mix(lc10, lightest, 0.18))); g10.addColorStop(1, css(mix(lc10, darkest, 0.35)));
            lay(1); ctx.fillStyle = g10; ctx.fill(); strokeC(mix(lc10, lightest, 0.5), hw, 0.6);
          }
          sphere(ccx, ccy, far * 0.07, ink);
          break;
        }
        case 11: { // Rising Sunburst
          var yh = Y + H * (0.6 + rng() * 0.12), scx = clamp(cx, X + W * 0.3, X + W * 0.7), far11 = Math.hypot(W, H);
          n = 28 + 2 * rng.int(0, 6);
          for (i = 0; i < n; i++) {
            var a0 = PI + i * PI / n, a1 = a0 + PI / n, rc = i % 2 ? cyc(i >> 1) : mix(bg, cyc(i >> 1), 0.25);
            var g11 = ctx.createRadialGradient(scx, yh, 0, scx, yh, far11);
            g11.addColorStop(0, css(rc)); g11.addColorStop(1, css(mix(rc, bg, 0.45)));
            ctx.beginPath(); ctx.moveTo(scx, yh); ctx.arc(scx, yh, far11, a0, a1); ctx.closePath(); ctx.fillStyle = g11; ctx.fill();
          }
          for (k = 1; k < 9; k++) { ctx.beginPath(); ctx.arc(scx, yh, R * 0.7 * Math.pow(1.45, k), PI, TAU); strokeC(ink, hw, 0.3); }
          for (k = 5; k >= 0; k--) { ctx.beginPath(); ctx.arc(scx, yh, R * 0.62 * (0.4 + k * 0.12), PI, TAU); ctx.closePath(); fillC(k % 2 ? ink : cycA(k)); }
          var seaH = Y + H - yh;
          ctx.fillStyle = css(mix(bg, darkest, night ? 0.3 : 0.08)); ctx.fillRect(X, yh, W, seaH);
          for (i = 0; i < 22; i++) {
            t = i / 22; y = yh + seaH * t * t;
            ctx.fillStyle = css(cyc(i), 0.85); ctx.fillRect(X, y, W, Math.max(1, seaH / 60 * (1 + 3 * t)));
            var rw = R * 0.62 * (1 - t * 0.5) * (0.5 + 0.5 * Math.abs(Math.sin(i * 1.3)));
            ctx.fillStyle = css(ink); ctx.fillRect(scx - rw, y + seaH / 90, rw * 2, Math.max(1, seaH / 70));
          }
          ctx.fillStyle = css(ink); ctx.fillRect(X, yh, W, Math.max(1, 1.6 * u));
          break;
        }
        case 12: { // Serpentine Contour Capsules — boustrophedon capsule meander, contour banded
          var nc12 = Math.max(3, Math.round(W / (S * 0.3))), cs = W / nc12, yt = Y + H * 0.1 + cs * 0.5, yb = Y + H * 0.9 - cs * 0.5;
          var b12 = function () {
            ctx.beginPath(); ctx.moveTo(X + cs * 0.5, Y - 30 * u);
            for (var q = 0; q < nc12; q++) {
              var xq = X + cs * (q + 0.5), down = q % 2 === 0;
              ctx.lineTo(xq, down ? yb : yt);
              if (q < nc12 - 1) ctx.arc(xq + cs / 2, down ? yb : yt, cs / 2, PI, 0, down);
              else ctx.lineTo(xq, down ? Y + H + 30 * u : Y - 30 * u);
            }
          };
          n = 7 + rng.int(0, 4);
          contour(b12, n, cs * 0.86, cs * 0.86 / n * 0.28, function (kk) { return cyc(kk); }, function (kk) { return mix(body, cyc(kk), 0.08); });
          b12(); strokeC(lightest, hw, 0.4);
          break;
        }
        case 13: { // Variable Horizontal Wave Field — chirped, growing strata
          n = Math.max(18, Math.round(H / (S * 0.045))); var sp13 = H / n, ph13 = rng() * TAU, chirp = 1 + rng() * 2;
          var bnd = function (i2) {
            var pts = [], A13 = sp13 * (0.2 + 1.6 * i2 / n);
            for (var q = 0; q <= 160; q++) { var xq = X + W * q / 160, tq = q / 160; pts.push([xq, Y + i2 * sp13 + A13 * Math.sin(TAU * (1.5 * tq + chirp * tq * tq) + ph13 + i2 * 0.22)]); }
            return pts;
          };
          for (i = -1; i <= n + 1; i++) {
            var bp = bnd(i), cc13 = cyc(i), ytop = Y + i * sp13;
            poly(bp); ctx.lineTo(X + W, Y + H + 10); ctx.lineTo(X, Y + H + 10); ctx.closePath();
            var g13 = ctx.createLinearGradient(0, ytop - sp13, 0, ytop + sp13 * 2);
            g13.addColorStop(0, css(mix(cc13, lightest, 0.22))); g13.addColorStop(1, css(mix(cc13, darkest, 0.28)));
            ctx.save(); ctx.translate(0, -off); fillC(shadowCss); ctx.restore();
            poly(bp); ctx.lineTo(X + W, Y + H + 10); ctx.lineTo(X, Y + H + 10); ctx.closePath(); ctx.fillStyle = g13; ctx.fill();
            poly(bp); strokeC(mix(cc13, lightest, 0.55), hw, 0.7);
          }
          break;
        }
        case 14: { // Horizontal Bar Gradation — geometric thickness gradation with shifted window
          n = Math.max(22, Math.round(H / (S * 0.03))); var per14 = H / n, w1 = X + W * (0.3 + rng() * 0.2), w2 = w1 + W * (0.18 + rng() * 0.15);
          for (i = 0; i <= n; i++) {
            t = i / n; var th14 = per14 * (0.08 + 0.84 * Math.pow(t, 1.3));
            var c14 = cyc(Math.floor(t * seq.length * 1.999));
            [[X, w1, 0], [w1, w2, 1], [w2, X + W, 0]].forEach(function (sg) {
              var yy = Y + i * per14 + (sg[2] ? per14 * 0.5 : 0), cc = sg[2] ? cyc(Math.floor(t * seq.length * 1.999) + 1) : c14;
              ctx.fillStyle = shadowCss; ctx.fillRect(sg[0] + off * 0.6, yy + off * 0.6, sg[1] - sg[0], th14);
              ctx.fillStyle = css(cc); ctx.fillRect(sg[0], yy, sg[1] - sg[0], th14);
              ctx.fillStyle = css(mix(cc, lightest, 0.5), 0.7); ctx.fillRect(sg[0], yy, sg[1] - sg[0], Math.min(hw, th14 * 0.3));
            });
          }
          [w1, w2].forEach(function (xx) { ctx.beginPath(); ctx.moveTo(xx, Y); ctx.lineTo(xx, Y + H); strokeC(ink, hw, 0.6); });
          break;
        }
        case 15: { // Concentric Target System
          var far15 = Math.hypot(W, H);
          for (k = 1; k < 40; k++) { circ(cx, cy, R * 0.22 * k); strokeC(ink, hw, 0.13); }
          ctx.beginPath(); ctx.moveTo(X, cy); ctx.lineTo(X + W, cy); ctx.moveTo(cx, Y); ctx.lineTo(cx, Y + H); strokeC(ink, hw, 0.5);
          var tgt = function (tx, ty, tr, nn, o) {
            drop(function () { circ(tx, ty, tr); }, 0, 2);
            for (var q = 0; q < nn; q++) { var rq = tr * (1 - q / nn); circ(tx, ty, rq); fillC(q % 2 ? mix(bg, cyc(q + o), 0.15) : cyc(q / 2 + o)); circ(tx, ty, rq); strokeC(mix(cyc(q + o), darkest, 0.4), hw, 0.6); }
            var sh = ctx.createRadialGradient(tx - tr * 0.3, ty - tr * 0.35, 0, tx, ty, tr);
            sh.addColorStop(0, css(lightest, 0.18)); sh.addColorStop(0.7, css(lightest, 0)); sh.addColorStop(1, css(darkest, 0.25));
            circ(tx, ty, tr); ctx.fillStyle = sh; ctx.fill();
          };
          tgt(cx, cy, R * 1.12, 12 + rng.int(0, 4), 0);
          ctx.beginPath();
          for (k = 0; k < 180; k++) { an = k / 180 * TAU; var tl = k % 10 === 0 ? 0.12 : k % 5 === 0 ? 0.07 : 0.035; ctx.moveTo(cx + Math.cos(an) * R * 1.2, cy + Math.sin(an) * R * 1.2); ctx.lineTo(cx + Math.cos(an) * R * (1.2 + tl), cy + Math.sin(an) * R * (1.2 + tl)); }
          strokeC(ink, hw);
          circ(cx, cy, R * 1.2); strokeC(ink, hw * 1.4);
          for (k = 0; k < 3; k++) { var tx = X + W * rng(), ty = Y + H * rng(); if (Math.hypot(tx - cx, ty - cy) < R * 1.7) continue; tgt(tx, ty, R * (0.18 + rng() * 0.16), 6, k + 1); }
          void far15;
          break;
        }
        case 16: { // Alternating Half-Disc Moiré Tiles
          var c16 = S / (4 + rng.int(0, 2)), n16c = Math.ceil(W / c16), n16r = Math.ceil(H / c16);
          var o16x = X + (W - n16c * c16) / 2, o16y = Y + (H - n16r * c16) / 2;
          for (row = 0; row < n16r; row++) for (col = 0; col < n16c; col++) {
            x = o16x + col * c16; y = o16y + row * c16;
            ctx.fillStyle = css(tone(cyc(row + col + 1), (row + col) % 2 ? 0.9 : 0.78)); ctx.fillRect(x, y, c16, c16);
            var upw = (row + (col % 2)) % 2, hx = x + c16 / 2, hy = upw ? y + c16 * 0.75 : y + c16 * 0.25, hr = c16 * 0.48;
            var hc = cyc(row * 2 + col);
            ctx.save(); ctx.beginPath(); ctx.rect(x, y, c16, c16); ctx.clip();
            drop(function () { ctx.beginPath(); ctx.arc(hx, hy, hr, upw ? PI : 0, upw ? TAU : PI); ctx.closePath(); });
            ctx.beginPath(); ctx.arc(hx, hy, hr, upw ? PI : 0, upw ? TAU : PI); ctx.closePath(); fillC(hc);
            ctx.beginPath(); for (k = 1; k < 14; k++) { ctx.moveTo(hx + hr * k / 14, hy); ctx.arc(hx, hy, hr * k / 14, 0, upw ? -PI : PI, upw); } strokeC(bg, hw * 1.2, 0.75);
            ctx.beginPath(); var hy2 = upw ? y : y + c16; for (k = 1; k < 18; k++) { ctx.moveTo(hx + hr * k / 12, hy2); ctx.arc(hx, hy2, hr * k / 12, 0, upw ? PI : -PI, !upw); } strokeC(cycA(row + col + 2), hw, 0.45);
            ctx.restore();
          }
          break;
        }
        case 17: { // Expanded Circle-Flower Lattice
          var sp17 = S / (3.2 + rng() * 1.2), nk = 6 + 2 * rng.int(0, 1);
          var n17c = Math.ceil(W / sp17) + 2, n17r = Math.ceil(H / (sp17 * 0.866)) + 2;
          for (row = -1; row < n17r; row++) for (col = -1; col < n17c; col++) {
            x = X + (col + (row % 2 ? 0.5 : 0)) * sp17; y = Y + row * sp17 * 0.866;
            var ex = 1 - 0.45 * smooth(Math.hypot(x - cx, y - cy) / (S * 0.9)), rf = sp17 * 0.3 * ex, fc = cyc(row + col);
            for (k = 0; k < nk; k++) {
              an = k / nk * TAU + (row + col) * 0.2;
              circ(x + Math.cos(an) * rf * 0.62, y + Math.sin(an) * rf * 0.62, rf); strokeC(fc, Math.max(hw, rf * 0.09));
              circ(x + Math.cos(an) * rf * 0.62, y + Math.sin(an) * rf * 0.62, rf * 0.88); strokeC(cycA(row + col + k), hw, 0.5);
            }
            sphere(x, y, rf * 0.28, cycA(row * 3 + col + 1));
            circ(x, y, rf * 1.75); strokeC(ink, hw, 0.18);
          }
          break;
        }

        case 19: { // Parallel-Line Elbow — orthogonal bundles with concentric rounded elbows
          var nb = 3 + rng.int(0, 1), gs = S / 6.5;
          for (var bI = 0; bI < nb; bI++) {
            var pts19 = [], hzs = rng() < 0.5, px = hzs ? X - gs : X + gs * (1 + rng.int(0, Math.max(1, Math.floor(W / gs) - 2))), py = hzs ? Y + gs * (1 + rng.int(0, Math.max(1, Math.floor(H / gs) - 2))) : Y - gs;
            pts19.push([px, py]);
            for (k = 0; k < 7; k++) {
              if ((k % 2 === 0) === hzs) px = clamp(px + gs * (1 + rng.int(0, 2)) * (k === 0 ? 1 : (rng() < 0.5 ? 1 : -1)), X + W * 0.12, X + W * 0.88);
              else py = clamp(py + gs * (1 + rng.int(0, 2)) * (k === 0 ? 1 : (rng() < 0.5 ? 1 : -1)), Y + H * 0.12, Y + H * 0.88);
              pts19.push([px, py]);
            }
            var lastP = pts19[pts19.length - 1], prevP = pts19[pts19.length - 2];
            if (lastP[0] === prevP[0]) pts19.push([lastP[0], lastP[1] > cy ? Y + H + gs : Y - gs]); else pts19.push([lastP[0] > cx ? X + W + gs : X - gs, lastP[1]]);
            n = 6 + rng.int(0, 4);
            (function (pp, bI) { contour(function () { poly(pp); }, n, gs * 0.92, gs * 0.92 / n * 0.42, function (kk) { return cyc(kk + bI * 3); }, function () { return body; }); })(pts19, bI);
          }
          break;
        }
        case 20: { // Semicircle Block Mosaic — quadtree blocks with oriented semicircles
          var c20 = S / (3 + rng.int(0, 2)), n20c = Math.ceil(W / c20), n20r = Math.ceil(H / c20), all20 = [bg].concat(seq);
          var o20x = X + (W - n20c * c20) / 2, o20y = Y + (H - n20r * c20) / 2;
          var block = function (bx, by, bs, depth) {
            if (depth < 2 && rng() < 0.35) { var hs = bs / 2; block(bx, by, hs, depth + 1); block(bx + hs, by, hs, depth + 1); block(bx, by + hs, hs, depth + 1); block(bx + hs, by + hs, hs, depth + 1); return; }
            var ia = rng.int(0, all20.length - 1), ib = (ia + 1 + rng.int(0, all20.length - 2)) % all20.length, ic = (ib + 1) % all20.length;
            ctx.fillStyle = css(all20[ia]); ctx.fillRect(bx, by, bs, bs);
            var o = rng.int(0, 3), mx2 = bx + bs / 2, my2 = by + bs / 2;
            var ccx2 = [mx2, bx + bs, mx2, bx][o], ccy2 = [by + bs, my2, by, my2][o], a0 = [PI, PI / 2, 0, -PI / 2][o];
            ctx.save(); ctx.beginPath(); ctx.rect(bx, by, bs, bs); ctx.clip();
            drop(function () { ctx.beginPath(); ctx.arc(ccx2, ccy2, bs * 0.48, a0, a0 + PI); ctx.closePath(); });
            ctx.beginPath(); ctx.arc(ccx2, ccy2, bs * 0.48, a0, a0 + PI); ctx.closePath(); fillC(all20[ib]);
            ctx.beginPath(); ctx.arc(ccx2, ccy2, bs * 0.24, a0, a0 + PI); ctx.closePath(); fillC(all20[ic]);
            ctx.beginPath(); ctx.arc(ccx2, ccy2, bs * 0.36, a0, a0 + PI); strokeC(all20[ia], hw * 1.2, 0.7);
            ctx.beginPath(); ctx.arc(ccx2, ccy2, bs * 0.6, a0, a0 + PI); strokeC(all20[ib], hw, 0.6);
            ctx.restore();
            ctx.strokeStyle = css(darkest, 0.35); ctx.lineWidth = hw; ctx.strokeRect(bx, by, bs, bs);
          };
          for (row = 0; row < n20r; row++) for (col = 0; col < n20c; col++) block(o20x + col * c20, o20y + row * c20, c20, 0);
          break;
        }
        case 21: { // Vertical S-Wave Zebra — filled zebra bands bent by an S envelope
          n = Math.max(20, Math.round(W / (S * 0.032))); n += n % 2;
          var A21 = W / n * (2.5 + rng() * 2), f21 = 1 + rng.int(0, 1), ph21 = rng() * TAU;
          var xb = function (i2, yy) { var x0 = X + W * i2 / n, env = Math.exp(-Math.pow((x0 - cx) / (W * 0.35), 2)); return x0 + A21 * env * Math.sin(PI * f21 * (yy - Y) / H * 2 + ph21) * (0.6 + 0.4 * Math.sin((yy - Y) / H * PI)); };
          for (i = -2; i < n + 2; i++) {
            var L21 = [], R21 = [];
            for (k = 0; k <= 60; k++) { y = Y - 5 + (H + 10) * k / 60; L21.push([xb(i, y), y]); R21.push([xb(i + 1, y), y]); }
            var zc = i % 2 ? cyc(Math.floor(i / 2) + 1) : ink;
            if (seq.length > 1 && i % 2 === 0) zc = ink;
            poly(L21.concat(R21.reverse()), true); fillC(i % 2 ? zc : ink);
            poly(L21); strokeC(mix(zc, lightest, 0.4), hw, 0.5);
          }
          break;
        }
        case 22: { // Perspective Checkerboard Tunnel — true receding rings, four checkered walls, fog
          var vx = cx, vy = cy, K = 26, kz = 0.22, segs = 8;
          var ring = function (kk) { var s = 1 / (1 + kk * kz), e = 6 * u; return [[vx + (X - e - vx) * s, vy + (Y - e - vy) * s], [vx + (X + W + e - vx) * s, vy + (Y - e - vy) * s], [vx + (X + W + e - vx) * s, vy + (Y + H + e - vy) * s], [vx + (X - e - vx) * s, vy + (Y + H + e - vy) * s]]; };
          var wallC = [[ink, cycA(0)], [cycA(1), mix(bg, cycA(1), 0.3)], [ink, cycA(2)], [cycA(3), mix(bg, cycA(3), 0.3)]];
          var fogC = night ? bg : mix(bg, lightest, 0.3);
          for (k = 0; k < K; k++) {
            var r0r = ring(k), r1r = ring(k + 1);
            for (var wI = 0; wI < 4; wI++) {
              var p0 = r0r[wI], p1 = r0r[(wI + 1) % 4], q0 = r1r[wI], q1 = r1r[(wI + 1) % 4];
              for (j = 0; j < segs; j++) {
                var t0 = j / segs, t1 = (j + 1) / segs;
                ctx.beginPath();
                ctx.moveTo(p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0); ctx.lineTo(p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1);
                ctx.lineTo(q0[0] + (q1[0] - q0[0]) * t1, q0[1] + (q1[1] - q0[1]) * t1); ctx.lineTo(q0[0] + (q1[0] - q0[0]) * t0, q0[1] + (q1[1] - q0[1]) * t0); ctx.closePath();
                fillC(mix(wallC[wI][(k + j) % 2], fogC, Math.pow(k / K, 0.8) * 0.85));
              }
            }
            poly(r0r, true); strokeC(ink, hw, 0.25 * (1 - k / K));
          }
          var cr = ring(K); poly(cr, true);
          var lgt = ctx.createRadialGradient(vx, vy, 0, vx, vy, S / (1 + K * kz));
          lgt.addColorStop(0, css(mix(lightest, [255, 255, 255], 0.4))); lgt.addColorStop(1, css(fogC)); ctx.fillStyle = lgt; ctx.fill();
          ctx.beginPath(); [[X, Y], [X + W, Y], [X + W, Y + H], [X, Y + H]].forEach(function (p) { ctx.moveTo(p[0], p[1]); ctx.lineTo(vx, vy); }); strokeC(ink, hw, 0.35);
          break;
        }
        case 23: { // Diamond Compression Field — line field squeezed through a rhombic lens
          var Rw = R * 1.25, Rh = R * 1.55; n = Math.round(H / (S * 0.014));
          var line23 = function (y0) { ctx.beginPath(); for (var q = 0; q <= 220; q++) { var xq = X + W * q / 220, dd = Math.abs(xq - cx) / Rw + Math.abs(y0 - cy) / Rh, yq = y0 - (y0 - cy) * 0.62 * smooth((1 - dd) * 1.6); if (q === 0) ctx.moveTo(xq, yq); else ctx.lineTo(xq, yq); } };
          var gap23 = H / n;
          for (i = 0; i <= n; i++) { line23(Y + i * gap23); strokeC(ink, gap23 * 0.32, 0.75); }
          var dm = function (sc) { ctx.beginPath(); ctx.moveTo(cx, cy - Rh * sc); ctx.lineTo(cx + Rw * sc, cy); ctx.lineTo(cx, cy + Rh * sc); ctx.lineTo(cx - Rw * sc, cy); ctx.closePath(); };
          drop(function () { dm(1); }, hw * 3, 1.5);
          ctx.save(); dm(1); ctx.clip();
          dm(1); fillC(mix(bg, a, 0.12));
          for (i = 0; i <= n; i++) { line23(Y + i * gap23); strokeC(cyc(Math.floor(Math.abs(i - n / 2) / 2) + 1), gap23 * 0.5); }
          ctx.restore();
          for (k = 1; k <= 6; k++) { dm(k / 6 * 1.0 + (k > 5 ? 0.06 : 0)); strokeC(k === 6 ? ink : cyc(k), k === 6 ? hw * 2.5 : hw, k === 6 ? 1 : 0.6); }
          dm(1.12); strokeC(ink, hw, 0.6);
          break;
        }
        case 24: { // Nested Square Spiral — tiled whirling squares (rotated inscribed nests)
          var nt = 1 + rng.int(0, 1), T = S / nt, n24c = Math.ceil(W / T), n24r = Math.ceil(H / T);
          var o24x = X + (W - n24c * T) / 2, o24y = Y + (H - n24r * T) / 2, th24 = (6 + rng() * 6) * PI / 180, sc24 = 1 / (Math.cos(th24) + Math.sin(th24));
          for (row = 0; row < n24r; row++) for (col = 0; col < n24c; col++) {
            ctx.save(); ctx.translate(o24x + (col + 0.5) * T, o24y + (row + 0.5) * T);
            var dir = (row + col) % 2 ? 1 : -1, half24 = T / 2;
            for (k = 0; k < 60 && half24 > 0.6; k++) {
              var cc24 = k % 2 ? mix(bg, cyc(k >> 1), 0.1) : cyc(k >> 1);
              ctx.beginPath(); ctx.rect(-half24, -half24, half24 * 2, half24 * 2); fillC(cc24);
              strokeC(darkest, hw * 0.8, 0.35);
              ctx.rotate(th24 * dir); half24 *= sc24;
            }
            ctx.restore();
          }
          break;
        }
        case 25: { // Modular Grid Interruption — precise module grid with a vortex interruption
          var c25 = S / (8 + rng.int(0, 4)), n25c = Math.ceil(W / c25), n25r = Math.ceil(H / c25), g25 = c25 * 0.12, Ri = R * 1.1;
          var o25x = X + (W - n25c * c25) / 2, o25y = Y + (H - n25r * c25) / 2;
          for (row = 0; row < n25r; row++) for (col = 0; col < n25c; col++) {
            x = o25x + (col + 0.5) * c25; y = o25y + (row + 0.5) * c25;
            var dd25 = Math.hypot(x - cx, y - cy) / Ri, inside = dd25 < 1, sz = c25 - g25;
            ctx.save(); ctx.translate(x, y);
            if (inside) { sz *= 0.25 + 0.75 * smooth(dd25); ctx.rotate((1 - dd25) * PI * 0.6); }
            var cc25 = inside ? cyc(Math.floor(dd25 * 5) + 1) : ((row * 7 + col * 3) % 5 === 0 ? cycA(row + col) : mix(bg, ink, ((row + col) % 2 ? 0.1 : 0.18)));
            ctx.fillStyle = shadowCss; ctx.fillRect(-sz / 2 + off * 0.5, -sz / 2 + off * 0.5, sz, sz);
            ctx.fillStyle = css(cc25); ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
            ctx.fillStyle = css(lightest, 0.25); ctx.fillRect(-sz / 2, -sz / 2, sz, Math.max(0.6, hw * 0.8));
            ctx.restore();
          }
          circ(cx, cy, Ri); strokeC(ink, hw * 1.5, 0.7); circ(cx, cy, Ri * 1.05); strokeC(ink, hw, 0.35);
          break;
        }
        case 26: { // Orthogonal Crosshatch — over/under woven threads
          var sp26 = S / (22 + rng.int(0, 10)), nv = Math.ceil(W / sp26) + 1, nhz = Math.ceil(H / sp26) + 1, tw26 = sp26 * 0.62;
          var vcol = function (q) { return [b, d][q % 2]; }, hcol = function (q) { return [ink, a][q % 2]; };
          var vth = function (q) { return tw26 * (0.55 + 0.45 * Math.abs(Math.sin(q * 0.31 + cxf * 7))); };
          for (i = 0; i < nv; i++) { x = X + i * sp26; ctx.fillStyle = css(vcol(i)); ctx.fillRect(x - vth(i) / 2, Y, vth(i), H); }
          for (j = 0; j < nhz; j++) { y = Y + j * sp26; var hth = tw26 * (0.55 + 0.45 * Math.abs(Math.cos(j * 0.27 + cyf * 7)));
            ctx.fillStyle = shadowCss; ctx.fillRect(X, y - hth / 2 + off * 0.5, W, hth);
            ctx.fillStyle = css(hcol(j)); ctx.fillRect(X, y - hth / 2, W, hth);
            ctx.fillStyle = css(lightest, 0.22); ctx.fillRect(X, y - hth / 2, W, Math.max(0.6, hth * 0.15)); }
          for (j = 0; j < nhz; j++) for (i = 0; i < nv; i++) {
            if ((i + j) % 2) continue;
            x = X + i * sp26; y = Y + j * sp26; var vt = vth(i);
            ctx.fillStyle = shadowCss; ctx.fillRect(x - vt / 2 + off * 0.5, y - sp26 / 2, vt, sp26);
            ctx.fillStyle = css(vcol(i)); ctx.fillRect(x - vt / 2, y - sp26 / 2 - 0.5, vt, sp26 + 1);
            ctx.fillStyle = css(lightest, 0.2); ctx.fillRect(x - vt / 2, y - sp26 / 2, Math.max(0.6, vt * 0.15), sp26);
          }
          break;
        }
        case 27: { // Curved Modular Tessellation — 2-coloured Smith-Truchet tiles with contour arcs
          var c27 = S / (5 + rng.int(0, 3)), n27c = Math.ceil(W / c27), n27r = Math.ceil(H / c27);
          var o27x = X + (W - n27c * c27) / 2, o27y = Y + (H - n27r * c27) / 2;
          for (row = 0; row < n27r; row++) for (col = 0; col < n27c; col++) {
            x = o27x + col * c27; y = o27y + row * c27;
            var o27 = rng() < 0.5 ? 0 : 1, zone = Math.floor(Math.hypot(x + c27 / 2 - cx, y + c27 / 2 - cy) / (R * 0.9));
            var pairA = cyc(zone), pairB = mix(bg, cyc(zone + 1), night ? 0.55 : 0.75);
            var cA = o27 ? [[x, y], [x + c27, y + c27]] : [[x + c27, y], [x, y + c27]];
            var par = (col + row + (o27 ? 0 : 1)) % 2;
            ctx.fillStyle = css(par ? pairA : pairB); ctx.fillRect(x, y, c27, c27);
            ctx.save(); ctx.beginPath(); ctx.rect(x, y, c27, c27); ctx.clip();
            cA.forEach(function (p) {
              circ(p[0], p[1], c27 / 2); fillC(par ? pairB : pairA);
              for (var q = -2; q <= 2; q++) { circ(p[0], p[1], c27 / 2 + q * c27 * 0.07); strokeC(q === 0 ? ink : cycA(zone + q + 2), q === 0 ? hw * 2.2 : hw, q === 0 ? 1 : 0.7); }
            });
            ctx.restore();
          }
          break;
        }
        case 28: { // Warped Checkerboard — Vasarely bulge lens over a checker with discs
          var nc28 = 12 + rng.int(0, 6), c28 = W / nc28, nr28 = Math.ceil(H / c28) + 1, Rb = R * 1.5;
          var wp = function (px, py) { var dx = px - cx, dy = py - cy, r = Math.hypot(dx, dy); if (r < Rb && r > 0) { var s = Math.pow(r / Rb, 0.55) * Rb / r; return [cx + dx * s, cy + dy * s]; } return [px, py]; };
          var cell28 = function (x0, y0, cw) { var pts = [], q; for (q = 0; q < 4; q++) pts.push(wp(x0 + cw * q / 4, y0)); for (q = 0; q < 4; q++) pts.push(wp(x0 + cw, y0 + cw * q / 4)); for (q = 0; q < 4; q++) pts.push(wp(x0 + cw - cw * q / 4, y0 + cw)); for (q = 0; q < 4; q++) pts.push(wp(x0, y0 + cw - cw * q / 4)); return pts; };
          var oy28 = Y + (H - nr28 * c28) / 2;
          for (row = 0; row < nr28; row++) for (col = 0; col < nc28; col++) {
            x = X + col * c28; y = oy28 + row * c28; var odd = (row + col) % 2;
            poly(cell28(x, y, c28), true); fillC(odd ? ink : bg); ctx.lineWidth = Math.max(0.5, hw * 0.5); ctx.strokeStyle = css(odd ? ink : bg); ctx.stroke();
            var dp = [];
            for (k = 0; k < 20; k++) { an = k / 20 * TAU; dp.push(wp(x + c28 / 2 + Math.cos(an) * c28 * 0.4, y + c28 / 2 + Math.sin(an) * c28 * 0.4)); }
            poly(dp, true); fillC(odd ? cycA(row + col) : cycA(row + col + 1));
          }
          var sh28 = ctx.createRadialGradient(cx - Rb * 0.35, cy - Rb * 0.4, Rb * 0.05, cx, cy, Rb);
          sh28.addColorStop(0, css([255, 255, 255], 0.28)); sh28.addColorStop(0.55, css([255, 255, 255], 0)); sh28.addColorStop(0.92, css(BLACK, 0.28)); sh28.addColorStop(1, css(BLACK, 0));
          circ(cx, cy, Rb); ctx.fillStyle = sh28; ctx.fill(); circ(cx, cy, Rb); strokeC(ink, hw, 0.5);
          break;
        }
        case 29: { // Outlined Vesica Matrix — contour-outlined lenses alternating orientation + offset hairline matrix
          var c29 = S / (3 + rng.int(0, 2)), n29c = Math.ceil(W / c29) + 1, n29r = Math.ceil(H / c29) + 1;
          var o29x = X + (W - (n29c - 1) * c29) / 2 - c29 / 2, o29y = Y + (H - (n29r - 1) * c29) / 2 - c29 / 2;
          for (row = 0; row <= n29r; row++) for (col = 0; col <= n29c; col++) { lensPath(o29x + col * c29, o29y + row * c29, c29 * 1.0, c29 * 0.5, (row + col) % 2 ? 0 : PI / 2); strokeC(ink, hw, 0.25); }
          n = 6 + rng.int(0, 2);
          for (row = 0; row < n29r; row++) for (col = 0; col < n29c; col++) {
            x = o29x + (col + 0.5) * c29; y = o29y + (row + 0.5) * c29; var ang29 = (row + col) % 2 ? PI / 2 : 0;
            drop(function () { lensPath(x, y, c29 * 0.92, c29 * 0.62, ang29); });
            lensPath(x, y, c29 * 0.92, c29 * 0.62, ang29); fillC(mix(bg, cyc(row + col), 0.18));
            for (k = n; k >= 1; k--) { lensPath(x, y, c29 * 0.92 * k / n, c29 * 0.62 * k / n, ang29); strokeC(cyc(k + row + col), Math.max(hw, c29 * 0.012)); }
            lensPath(x, y, c29 * 0.92 / n, c29 * 0.62 / n, ang29); fillC(cycA(row * 2 + col));
          }
          break;
        }
        case 30: { // Concentric Orbital Grid — polar grid, dot lattice, orbiting spheres
          var far30 = Math.max(Math.hypot(cx - X, cy - Y), Math.hypot(X + W - cx, cy - Y), Math.hypot(cx - X, Y + H - cy), Math.hypot(X + W - cx, Y + H - cy));
          n = 10 + rng.int(0, 4); var step30 = far30 / n, spokes = 24 + 12 * rng.int(0, 1);
          ctx.beginPath(); for (k = 0; k < spokes; k++) { an = k / spokes * TAU; ctx.moveTo(cx + Math.cos(an) * step30 * 0.6, cy + Math.sin(an) * step30 * 0.6); ctx.lineTo(cx + Math.cos(an) * far30, cy + Math.sin(an) * far30); } strokeC(ink, hw, 0.18);
          for (i = 1; i <= n; i++) {
            var rr30 = i * step30, thick = i % 3 === 0;
            circ(cx, cy, rr30); strokeC(thick ? cyc(i / 3) : ink, thick ? step30 * 0.12 : hw, thick ? 1 : 0.35);
            var dr = step30 * (0.035 + 0.05 * Math.sin(i / n * PI));
            for (k = 0; k < spokes; k++) { an = k / spokes * TAU; circ(cx + Math.cos(an) * rr30, cy + Math.sin(an) * rr30, dr); fillC(k % 2 ? d : cycA(i)); }
          }
          for (i = 0; i < 5; i++) { var ri30 = (2 + rng.int(0, n - 3)) * step30, ai = rng() * TAU, pr = step30 * (0.18 + rng() * 0.2); var pxx = cx + Math.cos(ai) * ri30, pyy = cy + Math.sin(ai) * ri30; circ(pxx, pyy, pr * 1.7); strokeC(ink, hw, 0.5); sphere(pxx, pyy, pr, cycA(i)); }
          sphere(cx, cy, step30 * 0.45, ink);
          break;
        }
        case 31: { // Interlocking Circle Rosette — layered rosettes with ribbon-lined circles
          var nR = 12 + 2 * rng.int(0, 4), far31 = Math.hypot(W, H) * 0.5;
          var rosette = function (rr, nn, wid, o, al) {
            for (var q = 0; q < nn; q++) { var aq = q / nn * TAU + o; var px2 = cx + Math.cos(aq) * rr, py2 = cy + Math.sin(aq) * rr;
              circ(px2, py2, rr); strokeC(cyc(q), wid, al); circ(px2, py2, rr); strokeC(bg, Math.max(0.6, wid * 0.28), al); }
          };
          rosette(far31 * 0.62, nR * 2, hw * 1.4, PI / nR / 2, 0.45);
          for (k = 0; k < 8; k++) { circ(cx, cy, R * 0.25 * k); strokeC(ink, hw, 0.15); }
          drop(function () { circ(cx, cy, R * 1.1); }, R * 0.03);
          rosette(R * 0.55, nR, Math.max(hw * 2, R * 0.035), 0, 1);
          rosette(R * 0.3, nR / 2, Math.max(hw * 1.5, R * 0.022), PI / nR, 1);
          sphere(cx, cy, R * 0.08, cycA(1));
          circ(cx, cy, R * 1.12); strokeC(ink, hw * 2);
          break;
        }
      }

      // --- fusion accent ---------------------------------------------------
      var fu = Math.max(1, u);
      if (fusion === 0) {
        var ox0 = X + W * 0.8, oy0 = Y + H * 0.2;
        ctx.save(); ctx.translate(ox0, oy0); ctx.rotate(-0.4); ctx.beginPath(); ctx.ellipse(0, 0, 30 * fu, 10 * fu, 0, 0, TAU); strokeC(ink, hw, 0.7); ctx.restore();
        sphere(ox0, oy0, 11 * fu, b); circ(ox0, oy0, 5 * fu); strokeC(bg, hw * 1.2);
        sphere(ox0 + Math.cos(2.2) * 30 * fu * 0.92, oy0 + Math.sin(2.2) * 12 * fu, 3 * fu, a, true);
      } else if (fusion === 1) {
        for (i = 0; i < 5; i++) {
          y = Y + H * (0.84 + i * 0.022); var lwid = (2.6 - i * 0.4) * fu;
          ctx.fillStyle = shadowCss; ctx.fillRect(X + W * 0.1 + off * 0.4, y + off * 0.4, W * 0.8, lwid);
          ctx.fillStyle = css([ink, a][i % 2]); ctx.fillRect(X + W * 0.1, y, W * 0.8, lwid);
        }
        ctx.beginPath(); for (i = 0; i <= 20; i++) { x = X + W * (0.1 + 0.8 * i / 20); ctx.moveTo(x, Y + H * 0.83); ctx.lineTo(x, Y + H * 0.83 - (i % 5 ? 3 : 7) * fu); } strokeC(ink, hw);
      } else {
        var ox2 = X + W * 0.18, oy2 = Y + H * 0.2;
        circ(ox2, oy2, 30 * fu); strokeC(ink, hw, 0.6); circ(ox2, oy2, 25 * fu); strokeC(ink, hw, 0.35);
        sphere(ox2, oy2, 19 * fu, a); circ(ox2, oy2, 9 * fu); fillC(bg); circ(ox2, oy2, 9 * fu); strokeC(darkest, hw, 0.4);
      }

      // --- mat bevel + print grain (inside field) -------------------------
      var bev = Math.max(2, 7 * u);
      var bt = ctx.createLinearGradient(0, Y, 0, Y + bev); bt.addColorStop(0, night ? 'rgba(0,0,0,0.45)' : css(darkest, 0.18)); bt.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bt; ctx.fillRect(X, Y, W, bev);
      var bl = ctx.createLinearGradient(X, 0, X + bev, 0); bl.addColorStop(0, night ? 'rgba(0,0,0,0.45)' : css(darkest, 0.18)); bl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bl; ctx.fillRect(X, Y, bev, H);
      var gn = Math.round(W * H / 160), gsz = Math.max(1, Math.round(S / 1300));
      ctx.fillStyle = night ? 'rgba(255,255,255,0.05)' : css(darkest, 0.06);
      for (k = 0; k < gn; k++) ctx.fillRect(X + rng() * W, Y + rng() * H, gsz, gsz);
      ctx.fillStyle = night ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.12)';
      for (k = 0; k < gn / 2; k++) ctx.fillRect(X + rng() * W, Y + rng() * H, gsz, gsz);
      ctx.restore(); // un-clip

      // --- mat edge, double-rule frame, crop marks, colour key ------------
      ctx.strokeStyle = css(ink, 0.55); ctx.lineWidth = Math.max(1, 0.8 * fs); ctx.strokeRect(X, Y, W, H);
      ctx.strokeStyle = css(night ? lightest : [255, 255, 255], night ? 0.18 : 0.55); ctx.lineWidth = Math.max(1, 0.8 * fs);
      ctx.beginPath(); ctx.moveTo(X + W + fs, Y + fs); ctx.lineTo(X + W + fs, Y + H + fs); ctx.lineTo(X + fs, Y + H + fs); ctx.stroke();
      ctx.strokeStyle = css(ink);
      ctx.lineWidth = Math.max(1, 3 * fs); ctx.strokeRect(14 * fs, 14 * fs, w - 28 * fs, h - 28 * fs);
      ctx.lineWidth = Math.max(1, 1 * fs); ctx.strokeRect(21 * fs, 21 * fs, w - 42 * fs, h - 42 * fs);
      ctx.beginPath();
      [[X, Y, -1, -1], [X + W, Y, 1, -1], [X + W, Y + H, 1, 1], [X, Y + H, -1, 1]].forEach(function (c) {
        ctx.moveTo(c[0] + c[2] * 4 * fs, c[1]); ctx.lineTo(c[0] + c[2] * 15 * fs, c[1]);
        ctx.moveTo(c[0], c[1] + c[3] * 4 * fs); ctx.lineTo(c[0], c[1] + c[3] * 15 * fs);
      });
      ctx.lineWidth = Math.max(1, 0.6 * fs); ctx.stroke();
      var q0 = Math.max(3, Math.round(6 * fs)), gq = Math.max(1, Math.round(2.5 * fs)), ky = Math.round(h - 31.5 * fs - q0 / 2);
      var kx = Math.round(X + W - cols.length * (q0 + gq) + gq);
      cols.forEach(function (c, idx) {
        var sx = kx + idx * (q0 + gq);
        ctx.fillStyle = css(c); ctx.fillRect(sx, ky, q0, q0);
        if (c === bg) { ctx.strokeStyle = css(ink, 0.6); ctx.lineWidth = 1; ctx.strokeRect(sx - 0.5, ky - 0.5, q0 + 1, q0 + 1); }
      });
      ctx.fillStyle = css(ink); ctx.fillRect(Math.round(X), Math.round(ky + q0 / 2), Math.round(W * 0.1), Math.max(1, Math.round(0.8 * fs)));
      ctx.restore();

      var ground = night ? 'Nocturne' : 'Ivory Plate';
      return {
        pattern: CATEGORIES[ci],
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Category', value: CATEGORIES[ci] },
          { name: 'Palette', value: paletteName },
          { name: 'Fusion', value: FUSIONS[fusion] },
          { name: 'Plate', value: ground + ' · Radius ' + Math.round(R / S * 100) + '%' }
        ]
      };
    }
  };
})();
