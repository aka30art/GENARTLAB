// FINITE INFINITY v3 — faithful flat Bauhaus restoration + gallery upgrade (13 Dec 2026).
// Built directly from the original QUZENU v1 engine (FiniteInfinity_QUZENU_v2.8,
// "FINITE INFINITY — QUZENU Generative Art Engine"): a framed modernist poster —
// flat paper/charcoal ground with Bauhaus colour-block corners, full-bleed
// (18 Dec retrofit: passe-partout margin + double-rule frame removed), one of the same 32 categories (ids "0".."31") and one of the same 3
// fusion accents (Orbit Dot / Baseline Rules / Corner Disc).
// v3 keeps the character 100% flat: every fill and stroke is an exact palette
// ink on a flat ground — no gradients, no shading, no shadows, no fog, no glow.
// What changes versus v1 is craft only: confident Swiss scale (the hero fills
// ~72-84% of the inner field at every aspect ratio, clipped to the field),
// name-true flat geometry (real U-turn hairpins, perspective checker tunnel,
// bulge-warped checker, whirling-square spiral, flower of life, Truchet arcs,
// woven crosshatch ...), a bold-stroke / hairline weight hierarchy, a
// printer's colour key in the bottom margin (replaces v1's floating guarantee
// dots) and ultra-subtle mono print grain (+/-2 levels) so colours stay exact.
// Vanilla Canvas2D, no DOM, all randomness from the supplied rng.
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
  var PI = Math.PI, TAU = PI * 2, HP = PI / 2;

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) { var c = rgb(hex); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function dist(x, y) { var a = rgb(x), b = rgb(y); return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2])); }

  // Ultra-subtle mono print grain (+/-2 levels), identical to KAPSULA/TRAKTA.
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
  window.GenesisEngines['finite-infinity'] = {
    id: 'finite-infinity',
    name: 'Finite Infinity',
    supportsExternalPalette: true,
    families: CATEGORIES.map(function (n, i) { return { id: String(i), name: n }; }),

    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;

      // --- Palette roles (v1 rule, unchanged) -----------------------------
      var supplied = (options.palette && options.palette.length) ? options.palette : FALLBACK;
      var palette = [], seenKey = {};
      supplied.forEach(function (c) {
        var k = String(c).toLowerCase();
        if (!seenKey[k]) { seenKey[k] = true; palette.push(c); }
      });
      var paletteName = options.paletteName ||
        ((options.palette && options.palette.length) ? null : 'Atelier');
      var sorted = palette.slice().sort(function (x, y) { return luminance(y) - luminance(x); });
      var darkest = sorted[sorted.length - 1];
      var bg = luminance(darkest) < 64 ? darkest : sorted[0];
      var ink = (bg === darkest) ? sorted[0] : darkest;
      var groundName = (bg === darkest && sorted.length > 1) ? 'Charcoal Plate' : 'Paper Plate';
      var rest = palette.filter(function (c) { return c !== bg && c !== ink; });
      // Motif colours: drop colours nearly identical to the ground so no
      // stroke disappears; they still print in the colour key.
      var vis = rest.filter(function (c) { return dist(c, bg) > 28; });
      var seq = [ink].concat(vis);
      var a = seq[1] || ink, b = seq[2] || a, d = seq[3] || a;
      function cyc(i) { var n = seq.length; return seq[((i % n) + n) % n]; }
      function acc(i) { // accent cycle without ink when possible
        if (seq.length < 2) return ink;
        var n = seq.length - 1; return seq[1 + (((i % n) + n) % n)];
      }

      // --- Composition (v1 draws, re-ranged for confident Swiss scale) ----
      var ci = rng.int(0, CATEGORIES.length - 1);
      if (options.forcePattern !== undefined && options.forcePattern !== null && CATEGORIES[+options.forcePattern]) ci = +options.forcePattern;
      var fusion = rng.int(0, 2);
      var k = 1.04 + rng() * 0.16;           // hero share: full-bleed, panel overscans canvas
      var jx = rng.range(-1, 1), jy = rng.range(-1, 1);
      var phase = rng.range(0, TAU);
      var flip = rng() < 0.5;

      var F = Math.min(w, h) / 400;           // frame unit (v1: 400-wide poster)
      var m = 0;                              // full-bleed retrofit: no passe-partout margin
      var X = m, Y = m, W = w - 2 * m, H = h - 2 * m;
      var S = Math.min(W, H);
      var u = S / 316;                        // v1 line unit
      var PW = W * k, PH = H * k;
      var PX = X + (W - PW) / 2 + jx * (W - PW) * 0.22;
      var PY = Y + (H - PH) / 2 + jy * (H - PH) * 0.22;
      var cx = PX + PW / 2, cy = PY + PH / 2;
      var Rr = Math.min(PW, PH) / 2;          // radial hero radius
      var BOLD = 6 * u, MED = 3.5 * u, HAIR = Math.max(1, 1.15 * u);

      // --- Flat helpers ----------------------------------------------------
      function fillC(col) { ctx.fillStyle = col; ctx.fill(); }
      function strokeC(col, lw) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, lw); ctx.stroke(); }
      function rect(x, y, rw, rh, col) { ctx.fillStyle = col; ctx.fillRect(x, y, rw, rh); }
      function disc(x, y, r, col) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); fillC(col); }
      function ring(x, y, r, col, lw) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); strokeC(col, lw); }
      function seg(x1, y1, x2, y2, col, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); strokeC(col, lw); }
      function clipRect(x, y, rw, rh) { ctx.beginPath(); ctx.rect(x, y, rw, rh); ctx.clip(); }
      function grid(cell0) { // square-ish cells over the panel
        var cols = Math.max(3, Math.round(PW / cell0)), rows = Math.max(3, Math.round(PH / cell0));
        return { cols: cols, rows: rows, cw: PW / cols, ch: PH / rows };
      }
      function quad(p, col) { ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (var q = 1; q < p.length; q++) ctx.lineTo(p[q][0], p[q][1]); ctx.closePath(); fillC(col); }

      // --- Flat ground + clipped inner field -------------------------------
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      ctx.save();
      clipRect(X, Y, W, H);
      // Full-bleed ground: two opposite Bauhaus colour blocks (seeded flip)
      // so sparse centred motifs still bleed variation to every edge.
      var gbw = Math.max(w * 0.34, S * 0.46), gbh = Math.max(h * 0.34, S * 0.40);
      var gb2 = b === a ? ink : b;
      if (flip) { rect(0, h - gbh, gbw, gbh, a); rect(w - gbw, 0, gbw, gbh, gb2); rect(0, 0, gbw * 0.62, gbh * 0.62, gb2); rect(w - gbw * 0.62, h - gbh * 0.62, gbw * 0.62, gbh * 0.62, a); }
      else { rect(0, 0, gbw, gbh, a); rect(w - gbw, h - gbh, gbw, gbh, gb2); rect(w - gbw * 0.62, 0, gbw * 0.62, gbh * 0.62, gb2); rect(0, h - gbh * 0.62, gbw * 0.62, gbh * 0.62, a); }

      var i, j, row, col, x, y, an, t, g, n, r, r0, pitch, lw, p;

      switch (ci) {
        case 0: { // Concentric Arch Portal — nested arches with legs to a ground rule
          var bw0 = 230, bh0 = 250, sc0 = Math.min(PW / bw0, PH / bh0);
          var base = cy + 116 * sc0, ac = cy - 4 * sc0;
          n = 9; pitch = 11 * sc0;
          for (i = 0; i < n; i++) {
            r = 104 * sc0 - i * pitch;
            ctx.beginPath(); ctx.moveTo(cx - r, base); ctx.lineTo(cx - r, ac);
            ctx.arc(cx, ac, r, PI, 0); ctx.lineTo(cx + r, base);
            strokeC(cyc(i), pitch * 0.6);
          }
          r = 104 * sc0 - n * pitch + pitch * 0.2;
          ctx.beginPath(); ctx.moveTo(cx - r, base); ctx.lineTo(cx - r, ac); ctx.arc(cx, ac, r, PI, 0); ctx.lineTo(cx + r, base); ctx.closePath(); fillC(acc(2));
          rect(cx - 115 * sc0, base, 230 * sc0, 6 * sc0, ink);
          for (i = 0; i < 3; i++) seg(cx - 115 * sc0, base + (13 + i * 6) * sc0, cx + 115 * sc0, base + (13 + i * 6) * sc0, ink, HAIR);
          break;
        }
        case 1: { // Twin Opposing Corner Arches — banded quarter rings from opposite corners
          ctx.save(); clipRect(PX, PY, PW, PH);
          n = 10; var rm = Math.max(PW, PH) * 0.74; pitch = rm / (n + 1.2);
          var corners = flip ? [[PX, PY + PH], [PX + PW, PY]] : [[PX, PY], [PX + PW, PY + PH]];
          for (var sd = 0; sd < 2; sd++) {
            var ox = corners[sd][0], oy = corners[sd][1];
            disc(ox, oy, pitch * 1.25, acc(sd + 1));
            for (i = 0; i < n; i++) ring(ox, oy, pitch * (2 + i), sd ? acc(i + 3) : cyc(i), pitch * 0.58);
          }
          ctx.restore();
          ctx.strokeStyle = ink; ctx.lineWidth = HAIR; ctx.strokeRect(PX, PY, PW, PH);
          break;
        }
        case 2: { // Vertical Hairpin Ribbon — one connected multi-strand ribbon with U-turns
          var px2 = PX + PW * 0.07, pw2 = PW * 0.86; // inset so no strand sits flush on a side edge
          var runs = Math.max(2, Math.min(5, Math.round(pw2 / PH * 3)));
          var colSp = pw2 / runs, Rt = colSp / 2;
          n = 6; var gap = (colSp * 0.78) / n;
          var yt = PY + Rt, yb = PY + PH - Rt;
          for (i = 0; i < n; i++) {
            var dd = (i - (n - 1) / 2) * gap;
            ctx.beginPath();
            var x0 = px2 + colSp / 2;
            ctx.moveTo(x0 + dd, PY - 2);
            var off = dd;
            for (j = 0; j < runs; j++) {
              var xc = px2 + colSp * (j + 0.5);
              var down = (j % 2 === 0);
              ctx.lineTo(xc + off, down ? yb : yt);
              if (j < runs - 1) {
                var xm = xc + colSp / 2;
                var rr = xm - (xc + off);
                if (down) ctx.arc(xm, yb, rr, PI, 0, true); else ctx.arc(xm, yt, rr, PI, TAU, false);
                off = -off;
              } else {
                ctx.lineTo(xc + off, down ? PY + PH + 2 : PY - 2);
              }
            }
            strokeC(cyc(i), gap * 0.64);
          }
          break;
        }
        case 3: { // Horizontal Interference Waves — two superposed wave trains beat into moiré
          ctx.save(); clipRect(PX, PY, PW, PH);
          n = Math.max(18, Math.round(PH / (S * 0.034)));
          pitch = PH / n;
          var k1 = TAU * 3.2 / PW, k2 = TAU * 4.1 / PW;
          for (i = -2; i <= n + 2; i++) {
            ctx.beginPath();
            for (x = PX - 2; x <= PX + PW + 2; x += Math.max(1, PW / 240)) {
              var dx0 = x - PX;
              y = PY + i * pitch + pitch * 1.25 * Math.sin(k1 * dx0 + phase + i * 0.21) + pitch * 0.85 * Math.sin(k2 * dx0 - i * 0.37);
              if (x === PX - 2) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            strokeC(cyc(i), pitch * 0.34);
          }
          ctx.restore();
          break;
        }
        case 4: { // Pinched Dumbbell Constellation — lattice of pinched dumbbells, alternating axes
          g = grid(S * 0.2);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            var hor = (row + col) % 2 === 0;
            var L = (hor ? g.cw : g.ch) * 0.27, rad = Math.min(g.cw, g.ch) * 0.17, q = rad * 0.34;
            var c4 = cyc(row * 2 + col);
            ctx.save(); ctx.translate(x, y); if (!hor) ctx.rotate(HP);
            ctx.beginPath(); ctx.arc(-L, 0, rad, 0, TAU); ctx.moveTo(L + rad, 0); ctx.arc(L, 0, rad, 0, TAU); fillC(c4);
            ctx.beginPath(); ctx.moveTo(-L, -rad * 0.8); ctx.quadraticCurveTo(0, -q, L, -rad * 0.8); ctx.lineTo(L, rad * 0.8); ctx.quadraticCurveTo(0, q, -L, rad * 0.8); ctx.closePath(); fillC(c4);
            ctx.restore();
            if (col < g.cols - 1 && row < g.rows - 1) disc(PX + (col + 1) * g.cw, PY + (row + 1) * g.ch, Math.min(g.cw, g.ch) * 0.035, ink);
          }
          break;
        }
        case 5: { // Quarter-Circle Pinwheel Lattice — 2x2 pinwheel blocks of quarter discs
          g = grid(S * 0.16);
          var gut = Math.max(1, 1.5 * u);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + col * g.cw; y = PY + row * g.ch;
            var blk = Math.floor(row / 2) * 7 + Math.floor(col / 2) * 3;
            var qd = (row % 2) * 2 + (col % 2); // 0 TL,1 TR,2 BL,3 BR within block
            var cellC = cyc(blk), qC = acc(blk + 1);
            if (qC === cellC) qC = cyc(blk + 2);
            rect(x + gut / 2, y + gut / 2, g.cw - gut, g.ch - gut, cellC);
            // pinwheel: rotate anchor corner around the block
            var anc = [[0, 0, 0], [1, 0, HP], [0, 1, -HP], [1, 1, PI]][[0, 1, 2, 3][(qd + (flip ? 1 : 0)) % 4]];
            var ax = x + gut / 2 + anc[0] * (g.cw - gut), ay = y + gut / 2 + anc[1] * (g.ch - gut);
            var qr = Math.min(g.cw, g.ch) - gut;
            ctx.save(); clipRect(x + gut / 2, y + gut / 2, g.cw - gut, g.ch - gut);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.arc(ax, ay, qr, 0, TAU); fillC(qC);
            ctx.restore();
          }
          break;
        }
        case 6: { // Vesica Flower Network — exact flower of life, vesica lenses at every crossing
          r = Rr / 3.05;
          var pts = [[0, 0]];
          for (var ringN = 1; ringN <= 2; ringN++) for (i = 0; i < 6; i++) for (j = 0; j < ringN; j++) {
            var a1 = i * PI / 3, a2 = (i + 2) * PI / 3;
            pts.push([ringN * r * Math.cos(a1) + j * r * Math.cos(a2), ringN * r * Math.sin(a1) + j * r * Math.sin(a2)]);
          }
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 3 * r, 0, TAU); ctx.clip();
          pts.forEach(function (pp, idx) {
            var ringIdx = idx === 0 ? 0 : idx <= 6 ? 1 : 2;
            ring(cx + pp[0], cy + pp[1], r, ringIdx === 0 ? ink : acc(idx), MED);
          });
          ctx.restore();
          ring(cx, cy, 3 * r, ink, BOLD);
          ring(cx, cy, 3 * r + BOLD * 1.6, ink, HAIR);
          disc(cx, cy, r * 0.16, acc(1));
          break;
        }
        case 7: { // Overlapping Striped Discs — row of large striped discs along the long axis
          var horz = PW >= PH;
          n = Math.max(3, Math.min(6, Math.round((horz ? PW / PH : PH / PW) * 1.6 + 1.4)));
          var Lp = horz ? PW : PH, Sp = horz ? PH : PW;
          r = Math.min(Sp / 2, Lp / (2 + (n - 1) * 0.95));
          var stepD = (Lp - 2 * r) / Math.max(1, n - 1);
          for (i = 0; i < n; i++) {
            x = horz ? PX + r + i * stepD : cx; y = horz ? cy : PY + r + i * stepD;
            disc(x, y, r, cyc(i));
            ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
            var sc7 = [bg, acc(i + 1), acc(i + 2)];
            for (j = 0; j < 9; j++) {
              ctx.beginPath(); ctx.arc(x, y, r * (0.22 + j * 0.085), horz ? PI : HP, horz ? TAU : PI * 1.5, false);
              if (!horz) { ctx.beginPath(); ctx.arc(x, y, r * (0.22 + j * 0.085), HP, PI * 1.5, false); }
              strokeC(sc7[j % 3], r * 0.034);
            }
            ctx.restore();
            ring(x, y, r, bg, HAIR * 1.4);
          }
          break;
        }
        case 8: { // Horizon-Split Pinstripe Disc — pinstriped disc split by a horizon bar
          r = Rr * 0.96;
          var hy = cy + r * 0.12;
          seg(PX, hy, PX + PW, hy, ink, HAIR);
          disc(cx, cy, r, ink);
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
          n = 30; var sp8 = 2 * r / n;
          for (i = 0; i < n; i++) {
            y = cy - r + (i + 0.5) * sp8;
            var below = y > hy;
            rect(cx - r, y - sp8 * (below ? 0.16 : 0.24), 2 * r, sp8 * (below ? 0.32 : 0.48), [bg, a, b][i % 3]);
          }
          rect(cx - r, hy - r * 0.07, 2 * r, r * 0.14, b === ink ? a : b);
          ctx.restore();
          rect(PX, hy - HAIR * 1.5, cx - r - PX - r * 0.06, HAIR * 3, ink);
          rect(cx + r * 1.06, hy - HAIR * 1.5, PX + PW - cx - r * 1.06, HAIR * 3, ink);
          break;
        }
        case 9: { // Vertical Bisection Disc — disc bisected, halves shifted, counter pinstripes
          r = Math.min(PW / 2, PH / 2 / 1.18) * 0.98;
          var sh = r * 0.18;
          seg(cx, PY, cx, PY + PH, ink, HAIR);
          for (var half = 0; half < 2; half++) {
            var oy9 = half ? sh : -sh;
            ctx.save(); ctx.beginPath(); ctx.rect(half ? cx : cx - r - 2, cy + oy9 - r - 2, r + 2, 2 * r + 4); ctx.clip();
            disc(cx, cy + oy9, r, half ? a : ink);
            ctx.beginPath(); ctx.arc(cx, cy + oy9, r, 0, TAU); ctx.clip();
            n = 24;
            for (i = 0; i < n; i++) {
              x = cx - r + (i + 0.5) * (2 * r / n);
              rect(x - r * 0.018, cy + oy9 - r, r * 0.036, 2 * r, half ? [ink, bg][i % 2] : [bg, a, b][i % 3]);
            }
            ctx.restore();
          }
          rect(cx - BOLD / 2, cy - r - sh, BOLD, 2 * r + 2 * sh, bg);
          break;
        }
        case 10: { // Layered Radial Curtain — stacked concentric arc layers fanning upward
          var Rmax = Math.min(PW / 2, PH * 0.92);
          var oyc = PY + PH * 0.5 + Math.min(PH * 0.5, Rmax * 0.5);
          n = 22; pitch = Rmax / (n + 1.5);
          disc(cx, oyc, pitch * 1.4, acc(1));
          for (i = 0; i < n; i++) {
            ctx.beginPath(); ctx.arc(cx, oyc, pitch * (2.4 + i), PI, TAU);
            strokeC(cyc(i), pitch * 0.6);
          }
          rect(cx - Rmax, oyc - HAIR, 2 * Rmax, HAIR * 2, ink);
          break;
        }
        case 11: { // Rising Sunburst — rays from a horizon sun, perspective sea lines below
          ctx.save(); clipRect(PX, PY, PW, PH);
          var hz = PY + PH * 0.66, sr = Math.min(PW, PH) * 0.16;
          n = 36;
          for (i = 0; i <= n; i++) {
            an = PI + i * PI / n;
            seg(cx + Math.cos(an) * sr * 1.3, hz + Math.sin(an) * sr * 1.3, cx + Math.cos(an) * PW * 2, hz + Math.sin(an) * PW * 2, cyc(i), MED * 0.9);
          }
          ctx.beginPath(); ctx.arc(cx, hz, sr, PI, TAU); ctx.closePath(); fillC(acc(1));
          rect(PX, hz, PW, BOLD * 0.8, ink);
          var yy = hz + BOLD * 0.8, gp = (PY + PH - hz) / 16;
          for (i = 0; yy < PY + PH; i++) { yy += gp * (0.35 + i * 0.22); seg(PX, yy, PX + PW, yy, i % 3 === 0 ? acc(i) : ink, HAIR * (1 + i * 0.25)); }
          ctx.restore();
          break;
        }
        case 12: { // Serpentine Contour Capsules — contour-outlined capsules on a serpentine envelope
          n = Math.max(5, Math.min(12, Math.round(PW / (S * 0.105))));
          var cw12 = PW / n, capW = cw12 * 0.78;
          for (i = 0; i < n; i++) {
            var env = Math.sin(phase + i / (n - 1) * TAU * 0.9);
            var capH = PH * (0.62 + 0.18 * Math.cos(phase * 0.7 + i * 0.9));
            x = PX + i * cw12 + (cw12 - capW) / 2;
            y = cy - capH / 2 + env * (PH - capH) / 2;
            for (j = 0; j < 3; j++) {
              var ins = j * capW * 0.16 + capW * 0.05;
              var ww = capW - 2 * ins, hh2 = capH - 2 * ins;
              if (ww <= 0 || hh2 <= 0) continue;
              ctx.beginPath();
              ctx.moveTo(x + ins, y + ins + ww / 2);
              ctx.arc(x + ins + ww / 2, y + ins + ww / 2, ww / 2, PI, TAU);
              ctx.lineTo(x + ins + ww, y + ins + hh2 - ww / 2);
              ctx.arc(x + ins + ww / 2, y + ins + hh2 - ww / 2, ww / 2, 0, PI);
              ctx.closePath();
              strokeC(j === 0 ? cyc(i) : acc(i + j), capW * (j === 0 ? 0.1 : 0.06));
            }
          }
          break;
        }
        case 13: { // Variable Horizontal Wave Field — parallel waves, amplitude swelling top to bottom
          ctx.save(); clipRect(PX, PY, PW, PH);
          n = Math.max(16, Math.round(PH / (S * 0.04)));
          pitch = PH / n;
          var kk = TAU * (2 + (flip ? 1 : 0)) / PW;
          for (i = -1; i <= n + 1; i++) {
            t = Math.max(0, Math.min(1, i / n));
            var A13 = pitch * (0.15 + 2.6 * t * t);
            ctx.beginPath();
            for (x = PX - 2; x <= PX + PW + 2; x += Math.max(1, PW / 240)) {
              y = PY + (i + 0.5) * pitch + A13 * Math.sin(kk * (x - PX) + phase);
              if (x === PX - 2) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            strokeC(cyc(i), pitch * (0.32 + 0.2 * t));
          }
          ctx.restore();
          break;
        }
        case 14: { // Horizontal Bar Gradation — geometric thickness progression
          n = Math.max(14, Math.round(PH / (S * 0.045)));
          var ratio = 1.09, tot = 0, ws = [];
          for (i = 0; i < n; i++) { ws.push(Math.pow(ratio, i)); tot += ws[i]; }
          var unit = PH / tot; y = PY;
          for (i = 0; i < n; i++) {
            var hgt = ws[i] * unit;
            var fill = hgt * (0.3 + 0.55 * i / (n - 1));
            var split14 = PX + PW * (0.24 + 0.52 * ((i * 0.618) % 1));
            rect(PX, y + (hgt - fill), split14 - PX, fill, cyc(i));
            rect(split14, y + (hgt - fill), PX + PW - split14, fill, cyc(i + 2));
            y += hgt;
          }
          seg(PX, PY - BOLD, PX + PW * 0.33, PY - BOLD, ink, HAIR);
          break;
        }
        case 15: { // Concentric Target System — banded target, tick ring, crosshairs
          r = Rr * 0.86;
          seg(PX, cy, PX + PW, cy, ink, HAIR); seg(cx, PY, cx, PY + PH, ink, HAIR);
          n = 12;
          for (i = 0; i < n; i++) disc(cx, cy, r * (1 - i / n), i % 2 ? bg : cyc(i >> 1));
          disc(cx, cy, r / n * 0.9, acc(3));
          for (i = 0; i < 72; i++) {
            an = i * TAU / 72; var tl = i % 6 === 0 ? r * 0.1 : r * 0.05;
            seg(cx + Math.cos(an) * r * 1.06, cy + Math.sin(an) * r * 1.06, cx + Math.cos(an) * (r * 1.06 + tl), cy + Math.sin(an) * (r * 1.06 + tl), ink, i % 6 === 0 ? MED * 0.6 : HAIR);
          }
          ring(cx, cy, r * 1.06, ink, HAIR);
          break;
        }
        case 16: { // Alternating Half-Disc Moiré Tiles — half discs with inner moiré arcs
          g = grid(S * 0.15);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            var up = (row % 2 === 0) !== flip;
            var hr = Math.min(g.cw, g.ch) * 0.48;
            var yo = up ? g.ch * 0.22 : -g.ch * 0.22;
            var a0 = up ? PI : 0;
            ctx.beginPath(); ctx.moveTo(x - hr, y + yo); ctx.arc(x, y + yo, hr, a0, a0 + PI); ctx.closePath(); fillC(cyc(row + col));
            for (j = 1; j < 5; j++) { ctx.beginPath(); ctx.arc(x, y + yo, hr * j / 5, a0, a0 + PI); strokeC(bg, Math.max(1, hr * 0.045)); }
          }
          break;
        }
        case 17: { // Expanded Circle-Flower Lattice — staggered rosettes expanding toward centre
          ctx.save(); clipRect(PX, PY, PW, PH);
          var sp17 = S * 0.21, rowsH = sp17 * Math.sqrt(3) / 2;
          var R17 = Math.hypot(PW, PH) / 2;
          for (row = -1; row * rowsH <= PH + rowsH; row++) for (col = -1; col * sp17 <= PW + sp17; col++) {
            x = PX + col * sp17 + (row % 2 ? sp17 / 2 : 0); y = PY + row * rowsH;
            var dn = Math.hypot(x - cx, y - cy) / R17;
            var rr17 = sp17 * (0.2 + 0.26 * (1 - Math.min(1, dn)));
            var cc = cyc(row + col);
            for (j = 0; j < 6; j++) { an = j * PI / 3; ring(x + Math.cos(an) * rr17, y + Math.sin(an) * rr17, rr17, cc, HAIR * 1.6); }
            disc(x, y, rr17 * 0.22, acc(row * 3 + col));
          }
          ctx.restore();
          break;
        }
        case 18: { // Dumbbell and Dot Constellation — molecular lattice: bonded pairs + dots
          g = grid(S * 0.17);
          var nr = Math.min(g.cw, g.ch) * 0.2;
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            if ((col + row) % 2 === 0 && col < g.cols - 1) {
              rect(x, y - nr * 0.35, g.cw, nr * 0.7, ink);
            }
            if ((col + row) % 2 === 1 && row < g.rows - 1 && col === g.cols - 1) rect(x - nr * 0.35, y, nr * 0.7, g.ch, ink);
          }
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            disc(x, y, nr, cyc(row * 3 + col + 1));
            if (row < g.rows - 1 && col < g.cols - 1) disc(x + g.cw / 2, y + g.ch / 2, nr * 0.28, acc(row + col));
          }
          break;
        }
        case 19: { // Parallel-Line Elbow — two interlocking bundles of concentric rounded elbows
          n = 9;
          var bw19 = Math.min(PW, PH) * 0.42; pitch = bw19 / n;
          for (var bnd = 0; bnd < 2; bnd++) {
            ctx.save(); ctx.translate(cx, cy); if (bnd) ctx.rotate(PI); if (flip) ctx.scale(-1, 1);
            var hx = PW / 2, hy2 = PH / 2;
            for (i = 0; i < n; i++) {
              var o = i * pitch + pitch * 0.5;
              var rc = pitch * 1.2 + (n - 1 - i) * pitch;
              // run from left edge along y = -hy2 + o ... turn down at x = hx*0.25 - o
              var xe = hx * 0.12 + (n - 1 - i) * pitch, ye = -hy2 + o;
              ctx.beginPath(); ctx.moveTo(-hx, ye); ctx.lineTo(xe - rc, ye);
              ctx.arc(xe - rc, ye + rc, rc, -HP, 0); ctx.lineTo(xe, hy2 * 0.12);
              strokeC(bnd ? acc(i) : cyc(i), pitch * 0.55);
            }
            ctx.restore();
          }
          break;
        }
        case 20: { // Semicircle Block Mosaic — flat blocks with oriented semicircles
          g = grid(S * 0.16);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + col * g.cw; y = PY + row * g.ch;
            var bc = (row + col) % 4 === 0 ? bg : cyc(row * 2 + col * 3);
            rect(x, y, g.cw + 0.5, g.ch + 0.5, bc);
            var orr = rng.int(0, 3);
            var sc20 = acc(row + col * 2); if (sc20 === bc) sc20 = ink;
            var ccx = x + g.cw / 2, ccy = y + g.ch / 2, sr20 = Math.min(g.cw, g.ch) / 2;
            var ox20 = [0, 0, -1, 1][orr] * g.cw / 2, oy20 = [1, -1, 0, 0][orr] * g.ch / 2;
            var st = [PI, 0, -HP, HP][orr];
            ctx.save(); clipRect(x, y, g.cw, g.ch);
            ctx.beginPath(); ctx.moveTo(ccx + ox20, ccy + oy20); ctx.arc(ccx + ox20, ccy + oy20, sr20, st, st + PI); ctx.closePath(); fillC(sc20);
            ctx.restore();
          }
          break;
        }
        case 21: { // Vertical S-Wave Zebra — filled zebra bands bent by an S envelope
          ctx.save(); clipRect(PX, PY, PW, PH);
          n = Math.max(14, Math.round(PW / (S * 0.04))) | 0; if (n % 2) n++;
          var bwz = PW / n, Az = PW * 0.12, steps = 80;
          var xs = function (xb, yv) { var tt = (yv - PY) / PH; return xb + Az * Math.sin(TAU * tt + phase) * Math.exp(-Math.pow((xb - cx) / (PW * 0.45), 2)); };
          for (i = -2; i < n + 2; i++) {
            if (i % 2 !== 0) continue;
            var xa = PX + i * bwz, xb2 = xa + bwz;
            ctx.beginPath();
            for (j = 0; j <= steps; j++) { y = PY - 2 + (PH + 4) * j / steps; if (j) ctx.lineTo(xs(xa, y), y); else ctx.moveTo(xs(xa, y), y); }
            for (j = steps; j >= 0; j--) { y = PY - 2 + (PH + 4) * j / steps; ctx.lineTo(xs(xb2, y), y); }
            ctx.closePath(); fillC((i / 2) % 4 === 3 ? acc(i) : ink);
          }
          ctx.restore();
          break;
        }
        case 22: { // Perspective Checkerboard Tunnel — flat checker walls receding to a vanishing point
          var vx = PX + PW * (0.5 + jx * 0.08), vy = PY + PH * (0.5 + jy * 0.08);
          n = 9; var fz = 0.76, m22 = 8;
          var rk = function (kk2) { var s2 = Math.pow(fz, kk2); return [vx + (PX - vx) * s2, vy + (PY - vy) * s2, vx + (PX + PW - vx) * s2, vy + (PY + PH - vy) * s2]; };
          var cA = ink, cB = a === ink ? b : a;
          for (var kq = 0; kq < n; kq++) {
            var o1 = rk(kq), i1 = rk(kq + 1);
            var oc = [[o1[0], o1[1]], [o1[2], o1[1]], [o1[2], o1[3]], [o1[0], o1[3]]];
            var ic = [[i1[0], i1[1]], [i1[2], i1[1]], [i1[2], i1[3]], [i1[0], i1[3]]];
            for (var wall = 0; wall < 4; wall++) {
              var A0 = oc[wall], A1 = oc[(wall + 1) % 4], B0 = ic[wall], B1 = ic[(wall + 1) % 4];
              for (j = 0; j < m22; j++) {
                var t0 = j / m22, t1 = (j + 1) / m22;
                quad([[A0[0] + (A1[0] - A0[0]) * t0, A0[1] + (A1[1] - A0[1]) * t0], [A0[0] + (A1[0] - A0[0]) * t1, A0[1] + (A1[1] - A0[1]) * t1],
                  [B0[0] + (B1[0] - B0[0]) * t1, B0[1] + (B1[1] - B0[1]) * t1], [B0[0] + (B1[0] - B0[0]) * t0, B0[1] + (B1[1] - B0[1]) * t0]],
                  (kq + j + wall) % 2 ? cA : cB);
              }
            }
          }
          var ie = rk(n);
          rect(ie[0], ie[1], ie[2] - ie[0], ie[3] - ie[1], bg);
          disc((ie[0] + ie[2]) / 2, (ie[1] + ie[3]) / 2, Math.min(ie[2] - ie[0], ie[3] - ie[1]) * 0.3, acc(2));
          ctx.strokeStyle = ink; ctx.lineWidth = HAIR; ctx.strokeRect(PX, PY, PW, PH);
          break;
        }
        case 23: { // Diamond Compression Field — even hairline field, compressed coloured lines in a rhombus
          var dA = PW * 0.46, dB = PH * 0.46;
          n = Math.max(20, Math.round(PH / (S * 0.03)));
          pitch = PH / n;
          for (i = 0; i <= n; i++) seg(PX, PY + i * pitch, PX + PW, PY + i * pitch, ink, HAIR);
          ctx.save();
          ctx.beginPath(); ctx.moveTo(cx, cy - dB); ctx.lineTo(cx + dA, cy); ctx.lineTo(cx, cy + dB); ctx.lineTo(cx - dA, cy); ctx.closePath();
          fillC(bg); ctx.clip();
          var n2 = n * 2;
          for (i = 0; i <= n2; i++) { y = cy - dB + i * (2 * dB / n2); rect(cx - dA, y - pitch * 0.18, 2 * dA, pitch * 0.36, cyc(i)); }
          ctx.restore();
          ctx.beginPath(); ctx.moveTo(cx, cy - dB); ctx.lineTo(cx + dA, cy); ctx.lineTo(cx, cy + dB); ctx.lineTo(cx - dA, cy); ctx.closePath(); strokeC(ink, MED);
          break;
        }
        case 24: { // Nested Square Spiral — whirling squares; one corner triangle per step forms the spiral
          var half = Rr * 0.98, th = 0.17 * (flip ? -1 : 1), sf = 1 / (Math.cos(Math.abs(th)) + Math.sin(Math.abs(th)));
          var cur = [[-half, -half], [half, -half], [half, half], [-half, half]];
          var squares = [cur];
          for (i = 0; i < 26; i++) {
            var nx = [];
            for (j = 0; j < 4; j++) { var P0 = cur[j], P1 = cur[(j + 1) % 4], tt2 = Math.abs(th) === th ? 0.14 : 0.86;
              nx.push([P0[0] + (P1[0] - P0[0]) * 0.14, P0[1] + (P1[1] - P0[1]) * 0.14]); }
            if (flip) nx = [cur, nx][1].map(function (pp, jj) { var P0 = cur[(jj + 1) % 4], P1 = cur[jj]; return [P0[0] + (P1[0] - P0[0]) * 0.14, P0[1] + (P1[1] - P0[1]) * 0.14]; });
            squares.push(nx); cur = nx;
          }
          ctx.save(); ctx.translate(cx, cy);
          for (i = 0; i < squares.length - 1; i++) {
            var so = squares[i], si = squares[i + 1];
            quad([so[1], si[0], si[1]], acc(i));
          }
          quad(squares[squares.length - 1], ink);
          for (i = 0; i < squares.length; i++) { ctx.beginPath(); ctx.moveTo(squares[i][0][0], squares[i][0][1]); for (j = 1; j < 4; j++) ctx.lineTo(squares[i][j][0], squares[i][j][1]); ctx.closePath(); strokeC(i === 0 ? ink : cyc(i), i === 0 ? BOLD * 0.8 : Math.max(HAIR, MED * 0.55)); }
          ctx.restore();
          break;
        }
        case 25: { // Modular Grid Interruption — square modules shrinking around an interruption
          g = grid(S * 0.085);
          var ix = PX + PW * (0.5 + jx * 0.2), iy = PY + PH * (0.5 + jy * 0.2), ir = Math.min(PW, PH) * 0.32;
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            var dI = Math.hypot(x - ix, y - iy) / ir;
            var sz = dI >= 1 ? 0.86 : 0.86 * Math.max(0, (dI - 0.25) / 0.75);
            if ((row + col) % 3 === 0 && dI >= 1) continue;
            if (sz < 0.06) continue;
            rect(x - g.cw * sz / 2, y - g.ch * sz / 2, g.cw * sz, g.ch * sz, cyc(row * 2 + col));
          }
          ring(ix, iy, ir * 0.25, ink, MED); disc(ix, iy, ir * 0.08, acc(2));
          break;
        }
        case 26: { // Orthogonal Crosshatch — over/under woven threads
          ctx.save(); clipRect(PX, PY, PW, PH);
          var sp26 = S * 0.055, tw = sp26 * 0.62, gp26 = Math.max(1, sp26 * 0.09);
          var nh = Math.ceil(PH / sp26), nv = Math.ceil(PW / sp26);
          var oyh = PY + (PH - nh * sp26) / 2 + sp26 / 2, oxv = PX + (PW - nv * sp26) / 2 + sp26 / 2;
          for (i = 0; i < nh; i++) rect(PX, oyh + i * sp26 - tw / 2, PW, tw, [ink, a][i % 2]);
          for (j = 0; j < nv; j++) {
            x = oxv + j * sp26;
            rect(x - tw / 2 - gp26, PY, tw + 2 * gp26, PH, bg);
            rect(x - tw / 2, PY, tw, PH, [b, d][j % 2]);
            for (i = 0; i < nh; i++) if ((i + j) % 2 === 0) {
              y = oyh + i * sp26;
              rect(x - tw / 2 - gp26, y - tw / 2 - gp26, tw + 2 * gp26, tw + 2 * gp26, bg);
              rect(x - tw / 2 - gp26, y - tw / 2, tw + 2 * gp26, tw, [ink, a][i % 2]);
            }
          }
          ctx.restore();
          break;
        }
        case 27: { // Curved Modular Tessellation — Smith/Truchet quarter-arc tiles, contour banded
          g = grid(S * 0.13);
          ctx.save(); clipRect(PX, PY, PW, PH);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + col * g.cw; y = PY + row * g.ch;
            var ori = rng() < 0.5;
            var cs = Math.min(g.cw, g.ch);
            var cn = ori ? [[x, y, 0], [x + g.cw, y + g.ch, PI]] : [[x + g.cw, y, HP], [x, y + g.ch, -HP]];
            for (var c2 = 0; c2 < 2; c2++) for (j = 0; j < 3; j++) {
              ctx.beginPath(); ctx.arc(cn[c2][0], cn[c2][1], cs * (0.5 + (j - 1) * 0.19), cn[c2][2], cn[c2][2] + HP);
              strokeC(j === 1 ? cyc(row + col + c2) : ink, cs * (j === 1 ? 0.12 : 0.04));
            }
          }
          ctx.restore();
          break;
        }
        case 28: { // Warped Checkerboard — Vasarely bulge: warped flat quads, colour shift in the lens
          var nc = Math.max(10, Math.round(PW / (S * 0.07))), nrw = Math.max(10, Math.round(PH / (S * 0.07)));
          var bx = PX + PW * (0.5 + jx * 0.12), by = PY + PH * (0.5 + jy * 0.12), br = Math.min(PW, PH) * 0.42;
          var warp = function (px, py) {
            var dx = px - bx, dy = py - by, dr = Math.hypot(dx, dy) / br;
            if (dr >= 1 || dr === 0) return [px, py];
            var f = (1 - Math.pow(1 - dr, 2) * 0.0) ; var nd = Math.sin(dr * HP) / dr; return [bx + dx * nd, by + dy * nd];
          };
          var V = [];
          for (row = 0; row <= nrw; row++) { V.push([]); for (col = 0; col <= nc; col++) V[row].push(warp(PX + col * PW / nc, PY + row * PH / nrw)); }
          for (row = 0; row < nrw; row++) for (col = 0; col < nc; col++) {
            var mxp = PX + (col + 0.5) * PW / nc, myp = PY + (row + 0.5) * PH / nrw;
            var inL = Math.hypot(mxp - bx, myp - by) < br;
            var odd = (row + col) % 2;
            quad([V[row][col], V[row][col + 1], V[row + 1][col + 1], V[row + 1][col]], odd ? (inL ? a : ink) : (inL ? (b === a ? bg : b) : bg));
          }
          ctx.strokeStyle = ink; ctx.lineWidth = HAIR; ctx.strokeRect(PX, PY, PW, PH);
          break;
        }
        case 29: { // Outlined Vesica Matrix — lens matrix, alternating orientation, double contour
          g = grid(S * 0.16);
          for (row = 0; row < g.rows; row++) for (col = 0; col < g.cols; col++) {
            x = PX + (col + 0.5) * g.cw; y = PY + (row + 0.5) * g.ch;
            var vert = (row + col) % 2 === 0;
            var Lh = Math.min(g.cw, g.ch) * 0.47;
            for (j = 0; j < 2; j++) {
              var lh = Lh * (1 - j * 0.42), lr = lh * 1.25, dd2 = Math.sqrt(lr * lr - lh * lh);
              var ang = Math.atan2(lh, dd2);
              ctx.save(); ctx.translate(x, y); if (!vert) ctx.rotate(HP);
              ctx.beginPath(); ctx.arc(-dd2, 0, lr, -ang, ang); ctx.arc(dd2, 0, lr, PI - ang, PI + ang); ctx.closePath();
              if (j === 1) fillC(acc(row + col)); else strokeC(cyc(row * 2 + col), MED);
              ctx.restore();
            }
          }
          break;
        }
        case 30: { // Concentric Orbital Grid — orbits, spokes, dot lattice, planets
          r = Rr * 0.97;
          n = 9;
          for (i = 0; i < 12; i++) { an = i * PI / 6; seg(cx, cy, cx + Math.cos(an) * r, cy + Math.sin(an) * r, ink, HAIR); }
          for (i = 1; i <= n; i++) {
            var ro = r * i / n;
            ring(cx, cy, ro, cyc(i), i === n ? BOLD * 0.6 : MED * 0.6);
            var nd30 = 6 * i;
            for (j = 0; j < nd30; j++) { an = j * TAU / nd30 + phase * 0.1; disc(cx + Math.cos(an) * ro, cy + Math.sin(an) * ro, Math.max(1, r * 0.012), ink); }
            if (i % 2 === 0) { an = phase + i * 1.7; disc(cx + Math.cos(an) * ro, cy + Math.sin(an) * ro, r * (0.035 + i * 0.004), acc(i)); }
          }
          disc(cx, cy, r * 0.06, acc(1));
          break;
        }
        case 31: { // Interlocking Circle Rosette — circles through the centre, concentric hairlines
          r = Rr * 0.48;
          n = 12;
          ring(cx, cy, 2 * r + MED * 2.2, ink, HAIR);
          ring(cx, cy, r, ink, HAIR);
          for (i = 0; i < n; i++) { an = i * TAU / n + phase * 0.05; ring(cx + Math.cos(an) * r, cy + Math.sin(an) * r, r, cyc(i), MED); }
          disc(cx, cy, r * 0.12, acc(2));
          break;
        }
      }

      // --- Fusion accent (v1 accents, kept flat, placed in the breathing room)
      var fr = S * 0.04;
      if (fusion === 0) {
        x = X + W - S * 0.075; y = Y + S * 0.075;
        disc(x, y, fr, b === ink ? a : b);
        ring(x, y, fr * 0.5, bg, Math.max(1, fr * 0.22));
      } else if (fusion === 1) {
        for (i = 0; i < 4; i++) {
          y = Y + H - S * 0.06 + i * S * 0.012;
          seg(X + W * 0.1, y, X + W * 0.9, y, [ink, a][i % 2], Math.max(1, S * 0.004));
        }
      } else {
        x = X + S * 0.075; y = Y + S * 0.075;
        disc(x, y, fr * 1.1, a);
        disc(x, y, fr * 0.55, bg);
      }

      ctx.restore(); // un-clip

      // (double-rule plate frame removed in full-bleed retrofit)

      // --- Printer's colour key: one flat swatch per palette colour ---------
      var sw = Math.max(3, Math.round(6 * F)), gapK = Math.max(2, Math.round(3 * F)), bo = Math.max(1, Math.round(0.6 * F));
      var keyY = Math.round(h - 14 * F - sw / 2);
      var keyX = Math.round(X + W - palette.length * (sw + gapK) + gapK);
      palette.forEach(function (c, idx) {
        var kx = keyX + idx * (sw + gapK);
        ctx.fillStyle = ink; ctx.fillRect(kx - bo, keyY - bo, sw + 2 * bo, sw + 2 * bo);
        ctx.fillStyle = c; ctx.fillRect(kx, keyY, sw, sw);
      });
      ctx.restore();

      grain(ctx, w, h, Math.floor(rng() * 256), Math.floor(rng() * 256));

      return {
        pattern: CATEGORIES[ci],
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Category', value: CATEGORIES[ci] },
          { name: 'Palette', value: paletteName },
          { name: 'Fusion', value: FUSIONS[fusion] },
          { name: 'Plate', value: groundName + ' · Scale ' + Math.round(k * 100) + '%' }
        ]
      };
    }
  };
})();
