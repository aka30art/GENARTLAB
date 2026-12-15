// TRACERY — Gothic stained-glass windows and stone tracery, GENARTLAB engine (15 Dec 2026).
//
// Exact architectural geometry, nothing floating: every pointed arch is a true two-centred arch
// (both arc centres on the springing line, offset d = k·half-span, radius half-span + d, apex rise
// sqrt(a² + 2ad)); rose foils are sized from the ring so neighbours and the outer ring kiss
// (foil radius = ring radius · sin(π/n), centre ring solved from tangency); petals and flamboyant
// mouchettes are pointed vesica/dagger forms sampled from their two-arc construction; lancets stand
// on a shared sill with colonnettes, capitals and a tracery head of foils in the stone field.
// Glass is coloured from all five palette colours in mirrored, balanced assignment (never noise),
// with dark lead lines, seeded speckle/streaks and a brighter centre in every pane. Stone is a
// palette colour with block joints. FULL-CANVAS composition: the window wall is photographed
// close and cropped by the frame on every side — arches, roses and lancets run off the edges,
// spandrels are filled with diamond-quarrel glass, the surrounding wall is diaper-patterned
// coursed stone, and there is no margin, sill ledge or letterbox at any aspect ratio.
// Grounds: Paper Wall / Obsidian Wall / Chroma Wall. Printer's colour key as a small overlay
// on the artwork in the bottom corner, ±2-level mono print grain. Traits (exactly 4):
// Family, Palette, Ground, Lights
// (real counts, e.g. "12 Foils · 3 Lancets").
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'great-rose', name: 'Great Rose' },
    { id: 'lancet-pair', name: 'Lancet Pair' },
    { id: 'triple-lancet', name: 'Triple Lancet' },
    { id: 'oculus', name: 'Oculus' },
    { id: 'flamboyant', name: 'Flamboyant' },
    { id: 'plate-tracery', name: 'Plate Tracery' },
    { id: 'wheel-window', name: 'Wheel Window' },
    { id: 'apse-lights', name: 'Apse Lights' },
    { id: 'cloister-arcade', name: 'Cloister Arcade' },
    { id: 'tympanum', name: 'Tympanum' },
    { id: 'seven-sisters', name: 'Seven Sisters' },
    { id: 'broken-arch', name: 'Broken Arch' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }
  function mulberry(seed) { var a = seed | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- exact two-centred pointed arch ----------
     Jambs at x0/x1, apex at apexY, sill at bottomY. Centres on the springing line at cx ± d,
     d = k·a (a = half span); radius R = a + d; rise = sqrt(R² − d²) = a·sqrt(1 + 2k).
     k = 0 round, ~0.3 drop, 1 equilateral, >1 lancet. */
  function archGeom(x0, x1, apexY, bottomY, k) {
    var a = (x1 - x0) / 2, d = k * a, rise = a * Math.sqrt(1 + 2 * k);
    return { x0: x0, x1: x1, cx: (x0 + x1) / 2, a: a, k: k, d: d, R: a + d, rise: rise, apexY: apexY, springY: apexY + rise, bottomY: bottomY };
  }
  function archPath(ctx, g) {
    ctx.beginPath();
    ctx.moveTo(g.x0, g.bottomY);
    ctx.lineTo(g.x0, g.springY);
    ctx.arc(g.cx + g.d, g.springY, g.R, PI, Math.atan2(-g.rise, -g.d) + TAU, false); // left arc to apex
    ctx.arc(g.cx - g.d, g.springY, g.R, Math.atan2(-g.rise, g.d), 0, false);          // right arc to springing
    ctx.lineTo(g.x1, g.bottomY);
    ctx.closePath();
  }
  function archHeadPath(ctx, g) { // only the curved head, jamb to jamb over the apex (for hood moulds)
    ctx.beginPath();
    ctx.moveTo(g.x0, g.springY);
    ctx.arc(g.cx + g.d, g.springY, g.R, PI, Math.atan2(-g.rise, -g.d) + TAU, false);
    ctx.arc(g.cx - g.d, g.springY, g.R, Math.atan2(-g.rise, g.d), 0, false);
  }
  function insetArch(g, t) { return archGeom(g.x0 + t, g.x1 - t, g.apexY + t * 1.18, g.bottomY, g.k); }
  // x-extent of an arch at height y (for placing head foils inside the stone field)
  function archHalfAt(g, y) {
    if (y >= g.springY) return g.a;
    var dy = g.springY - y; if (dy >= g.rise) return 0;
    return Math.sqrt(Math.max(0, g.R * g.R - dy * dy)) - g.d;
  }

  /* ---------- pointed petal / mouchette (two-arc vesica, sampled exactly) ----------
     Runs from radius r1 to r2 along angle ang; half-width profile pointed at both ends;
     lean bends the centreline sideways (0 = petal/soufflet, >0 = flamboyant mouchette). */
  function petalPath(ctx, cx, cy, ang, r1, r2, halfW, lean, asym) {
    var dx = Math.cos(ang), dy = Math.sin(ang), px = -dy, py = dx, N = 26, L = [], Rr = [], i, t, dist, off, w;
    for (i = 0; i <= N; i++) {
      t = i / N; dist = r1 + (r2 - r1) * t;
      off = (lean || 0) * Math.sin(PI * t);
      w = halfW * Math.pow(Math.sin(PI * Math.pow(t, asym || 0.85)), 0.75);
      var bx = cx + dx * dist + px * off, by = cy + dy * dist + py * off;
      L.push([bx + px * w, by + py * w]); Rr.push([bx - px * w, by - py * w]);
    }
    ctx.beginPath();
    for (i = 0; i <= N; i++) ctx[i ? 'lineTo' : 'moveTo'](L[i][0], L[i][1]);
    for (i = N; i >= 0; i--) ctx.lineTo(Rr[i][0], Rr[i][1]);
    ctx.closePath();
  }
  function circlePath(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); }
  function rectPath(ctx, x, y, w, h) { ctx.beginPath(); ctx.rect(x, y, w, h); }

  /* ---------- print grain (bounded strips, ±2 mono) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(16777216 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8, xi = ox & 255; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | xi]; xi = (xi + 1) & 255; if (n) { d[k] += n; d[k + 1] += n; d[k + 2] += n; } } } // Uint8ClampedArray clamps; alpha already 255
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#EDEAE2', '#4B413A', '#708DAF', '#B17B60', '#DCC379'];
    while (palette.length < 5) palette.push(palette[palette.length % Math.max(1, palette.length)]);
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* ---- colour roles ---- */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var darkest = byL[0], lightest = byL[byL.length - 1];
    var mostSat = cols.slice().sort(function (a, b) { return b.s - a.s || b.l - a.l; })[0];
    var mutedMid = cols.slice().sort(function (a, b) { return (a.s + Math.abs(a.l - 128) / 255) - (b.s + Math.abs(b.l - 128) / 255); })[0];
    var groundPick = rng(), groundName, wall, stone;
    if (groundPick < 0.4) { groundName = 'Paper Wall'; wall = lightest.hex; stone = darkest.hex; }
    else if (groundPick < 0.75) { groundName = 'Obsidian Wall'; wall = darkest.hex; stone = (byL[1].l - darkest.l > 34 ? byL[1] : mutedMid).hex; if (stone === wall) stone = lightest.hex; }
    else { groundName = 'Chroma Wall'; wall = mostSat.hex; stone = darkest.hex; if (stone === wall) stone = lightest.hex; }
    var lead = darkest.hex;
    var wallDark = lum(hexRgb(wall)) < 110;
    var jointInk = wallDark ? lightest.hex : darkest.hex;
    // mirrored pane colour sequence: a seeded shuffle of all five, cycled symmetrically
    var seq = [0, 1, 2, 3, 4];
    for (i = 4; i > 0; i--) { j = Math.floor(rng() * (i + 1)); var tq = seq[i]; seq[i] = seq[j]; seq[j] = tq; }
    function paneCol(idx) { return palette[seq[((idx % 5) + 5) % 5]]; }
    function mirrorIdx(i, n) { return Math.min(i, n - 1 - i); }        // row mirror
    function ringIdx(i, n) { return Math.min(i, n - i); }               // ring mirror (i=0 at top)

    var counts = { foils: 0, lancets: 0, arches: 0, lights: 0, spokes: 0 };
    var glazing = ['bands', 'diamonds', 'grid'][Math.floor(rng() * 3)];
    var headStyle = rng() < 0.5 ? 'trefoil' : 'quatrefoil';
    var leadW = Math.max(1.2, S * 0.0038), stoneT = S * 0.02;

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ---- glass pane: flat colour, edge shade, centre glow, seeded speckle/streaks, lead edge ---- */
    function pane(pathFn, idx, cx, cy, r, bbox, rngSrc) {
      var rs = rngSrc || rng;
      pathFn(); ctx.fillStyle = paneCol(idx); ctx.fill();
      if (r > S * 0.028) { // small quarrels/foils stay flat; texture lives in larger panes
        ctx.save(); pathFn(); ctx.clip();
        ctx.globalAlpha = 0.12; ctx.strokeStyle = '#000000'; ctx.lineWidth = Math.max(2, r * 0.34); pathFn(); ctx.stroke(); ctx.globalAlpha = 1;
        if (r > S * 0.03) { // centre glow in soft steps, no hard disc edge
          ctx.fillStyle = '#ffffff';
          [[0.85, 0.035], [0.62, 0.04], [0.4, 0.045], [0.22, 0.04]].forEach(function (st) {
            ctx.globalAlpha = st[1]; circlePath(ctx, cx, cy, r * st[0]); ctx.fill();
          });
          ctx.globalAlpha = 1;
        }
        var bb = bbox || [cx - r, cy - r, r * 2, r * 2];
        var nDot = Math.round(clamp(bb[2] * bb[3] / (S * S) * 1800, 6, 80)), ds = Math.max(1, S * 0.0016);
        for (var q = 0; q < nDot; q++) {
          var x = bb[0] + rs() * bb[2], y = bb[1] + rs() * bb[3];
          ctx.globalAlpha = 0.04 + rs() * 0.06; ctx.fillStyle = rs() < 0.55 ? '#ffffff' : '#000000';
          if (rs() < 0.3) ctx.fillRect(x, y, ds * 0.8, ds * (3 + rs() * 6)); // streak
          else ctx.fillRect(x, y, ds * (0.8 + rs()), ds * (0.8 + rs()));
        }
        ctx.globalAlpha = 1; ctx.restore();
      }
      pathFn(); ctx.strokeStyle = lead; ctx.lineWidth = leadW; ctx.stroke();
    }
    function stoneStroke(pathFn, w) { // stone bar with a bevel highlight
      pathFn(); ctx.strokeStyle = stone; ctx.lineWidth = w; ctx.stroke();
      ctx.globalAlpha = 0.16; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, w * 0.42); pathFn(); ctx.stroke(); ctx.globalAlpha = 1;
      ctx.globalAlpha = 0.28; ctx.strokeStyle = lead; ctx.lineWidth = Math.max(1, leadW * 0.7);
      // hairline edges either side of the bar
      pathFn(); ctx.stroke(); ctx.globalAlpha = 1;
    }
    function stoneFill(pathFn, shade) {
      pathFn(); ctx.fillStyle = stone; ctx.fill();
      if (shade) { ctx.globalAlpha = shade; ctx.fillStyle = '#000000'; pathFn(); ctx.fill(); ctx.globalAlpha = 1; }
    }
    // block joints inside a clipped rect (stone courses on plates / wall)
    function joints(x, y, w, h, courseH, alpha, ink, rs) {
      var r2 = rs || rng, row = 0;
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0026);
      for (var yy = y; yy < y + h; yy += courseH, row++) {
        ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke();
        var bw = courseH * 2.1, off = (row % 2) * bw * 0.5;
        ctx.beginPath();
        for (var xx = x - off; xx < x + w; xx += bw) { ctx.moveTo(xx, yy); ctx.lineTo(xx, Math.min(yy + courseH, y + h)); }
        ctx.stroke();
        // per-block ashlar tone variation (strong enough to read as coursed stone, not flat ground)
        for (xx = x - off; xx < x + w; xx += bw) {
          var v = r2(); if (v < 0.18) continue;
          ctx.globalAlpha = 0.035 + (v - 0.18) * 0.11; ctx.fillStyle = r2() < 0.5 ? '#ffffff' : '#000000';
          ctx.fillRect(xx, yy, bw, Math.min(courseH, y + h - yy));
        }
      }
      ctx.globalAlpha = 1;
    }

    /* ---- diamond-quarrel glass field: fills spandrels / plate fields edge to edge ----
       Batched by colour (5 fills + 1 lead pass), mirrored assignment, muted over stone so the
       tracery in front still leads. Caller clips to the field shape. */
    function quarrelField(x, y, w, h, idx0, alpha, rs) {
      var dw = S * 0.042, dh = dw * 1.55;
      var colsN = Math.ceil(w / dw) + 2, rowsN = Math.ceil(2 * h / dh) + 2, list = [], r, c;
      for (r = 0; r < rowsN; r++) for (c = -colsN; c <= colsN; c++) {
        var qx = x + w / 2 + c * dw + (r % 2 ? dw / 2 : 0), qy = y + h - r * dh * 0.5;
        if (qx < x - dw || qx > x + w + dw || qy < y - dh) continue;
        list.push([qx, qy, idx0 + Math.abs(c) + r]);
      }
      function qp(q) { ctx.moveTo(q[0], q[1] - dh / 2); ctx.lineTo(q[0] + dw / 2, q[1]); ctx.lineTo(q[0], q[1] + dh / 2); ctx.lineTo(q[0] - dw / 2, q[1]); ctx.closePath(); }
      ctx.globalAlpha = alpha;
      for (var cyc = 0; cyc < 5; cyc++) {
        ctx.beginPath();
        list.forEach(function (q) { if (((q[2] % 5) + 5) % 5 === cyc) qp(q); });
        ctx.fillStyle = paneCol(cyc); ctx.fill();
      }
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath(); list.forEach(qp);
      ctx.strokeStyle = lead; ctx.lineWidth = leadW * 0.9; ctx.stroke();
      ctx.globalAlpha = 1;
    }
    /* ---- diaper work on the surrounding wall: small glass diamonds in the stone courses,
       so corner triangles are patterned wall, never flat ground. Drawn before the window. ---- */
    function diaperWall(alpha) {
      var step = S * 0.088, r = S * 0.017, row = 0, list = [];
      for (var y = step * 0.5; y < H + step; y += step, row++)
        for (var x = step * 0.5 + (row % 2 ? step / 2 : 0); x < W + step; x += step)
          list.push([x, y, Math.abs(Math.round((x - W / 2) / step)) + row]);
      ctx.globalAlpha = alpha || 0.42;
      for (var cyc = 0; cyc < 5; cyc++) {
        ctx.beginPath();
        list.forEach(function (q) {
          if (((q[2] % 5) + 5) % 5 !== cyc) return;
          ctx.moveTo(q[0], q[1] - r); ctx.lineTo(q[0] + r * 0.72, q[1]); ctx.lineTo(q[0], q[1] + r); ctx.lineTo(q[0] - r * 0.72, q[1]); ctx.closePath();
        });
        ctx.fillStyle = paneCol(cyc); ctx.fill();
      }
      ctx.globalAlpha = (alpha || 0.42) * 0.95; ctx.strokeStyle = lead; ctx.lineWidth = Math.max(1, leadW * 0.75);
      ctx.beginPath();
      list.forEach(function (q) {
        ctx.moveTo(q[0], q[1] - r); ctx.lineTo(q[0] + r * 0.72, q[1]); ctx.lineTo(q[0], q[1] + r); ctx.lineTo(q[0] - r * 0.72, q[1]); ctx.closePath();
      });
      ctx.stroke(); ctx.globalAlpha = 1;
    }

    /* ---- foil: glass circle in a stone ring, inner ring + centre, optional petal heart ---- */
    function foil(cx, cy, r, idx, opts) {
      opts = opts || {}; counts.foils++;
      pane(function () { circlePath(ctx, cx, cy, r); }, idx, cx, cy, r, null, opts.rngSrc);
      if (r > S * 0.03) {
        var inner = r * 0.6;
        pane(function () { circlePath(ctx, cx, cy, inner); }, idx + 2, cx, cy, inner, null, opts.rngSrc);
        var petals = opts.petals || 6, q;
        for (q = 0; q < petals; q++) {
          var ang = -PI / 2 + q * TAU / petals;
          pane(function () { petalPath(ctx, cx, cy, ang, r * 0.1, inner * 0.94, inner * 0.34, 0, 0.9); },
            idx + 1 + (q % 2), cx + Math.cos(ang) * inner * 0.5, cy + Math.sin(ang) * inner * 0.5, inner * 0.42, null, opts.rngSrc);
        }
        pane(function () { circlePath(ctx, cx, cy, r * 0.17); }, idx + 4, cx, cy, r * 0.17, null, opts.rngSrc);
      } else if (r > S * 0.014) {
        pane(function () { circlePath(ctx, cx, cy, r * 0.52); }, idx + 2, cx, cy, r * 0.52, null, opts.rngSrc);
        pane(function () { circlePath(ctx, cx, cy, r * 0.2); }, idx + 4, cx, cy, r * 0.2, null, opts.rngSrc);
      }
      if (!opts.noRing) stoneStroke(function () { circlePath(ctx, cx, cy, r + (opts.ringT || stoneT * 0.72) / 2); }, opts.ringT || stoneT * 0.72);
    }
    // trefoil / quatrefoil heart inside a lancet head or oculus centre
    function foilHeart(cx, cy, r, idx, rngSrc) {
      var n = headStyle === 'trefoil' ? 3 : 4, q;
      pane(function () { circlePath(ctx, cx, cy, r); }, idx + 1, cx, cy, r, null, rngSrc);
      for (q = 0; q < n; q++) {
        var ang = -PI / 2 + q * TAU / n, d = r * 0.46, pr = r * 0.44;
        pane(function () { circlePath(ctx, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, pr); }, idx + q, cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, pr, null, rngSrc);
      }
      pane(function () { circlePath(ctx, cx, cy, r * 0.2); }, idx + 4, cx, cy, r * 0.2, null, rngSrc);
      stoneStroke(function () { circlePath(ctx, cx, cy, r + stoneT * 0.3); }, stoneT * 0.6);
    }

    /* ---- rose: outer ring, sector fields, tangent foil ring, petal ring, central oculus ---- */
    function drawRose(cx, cy, R, nFoils, idx0) {
      var t = Math.max(S * 0.016, R * 0.055), Rin = R - t, q;
      stoneFill(function () { circlePath(ctx, cx, cy, R); }, 0.06);
      var sinH = Math.sin(PI / nFoils);
      var Rc = Rin / (1 + sinH), rf = Rin * sinH / (1 + sinH);      // foils kiss neighbours + outer ring
      var innerEdge = Rc - rf, oculusR = Math.max(R * 0.17, innerEdge * 0.34);
      // sector fields between radial mullions
      for (q = 0; q < nFoils; q++) {
        var a0 = -PI / 2 + (q - 0.5) * TAU / nFoils, a1 = -PI / 2 + (q + 0.5) * TAU / nFoils;
        (function (a0, a1, q) {
          pane(function () {
            ctx.beginPath(); ctx.arc(cx, cy, Rin, a0, a1); ctx.arc(cx, cy, oculusR, a1, a0, true); ctx.closePath();
          }, idx0 + ringIdx(q, nFoils) + 2, cx + Math.cos((a0 + a1) / 2) * Rin * 0.72, cy + Math.sin((a0 + a1) / 2) * Rin * 0.72, Rin * 0.3);
        })(a0, a1, q);
      }
      // radial stone mullions
      for (q = 0; q < nFoils; q++) {
        var am = -PI / 2 + (q + 0.5) * TAU / nFoils;
        (function (am) {
          stoneStroke(function () { ctx.beginPath(); ctx.moveTo(cx + Math.cos(am) * oculusR * 0.9, cy + Math.sin(am) * oculusR * 0.9); ctx.lineTo(cx + Math.cos(am) * Rin, cy + Math.sin(am) * Rin); }, stoneT * 0.8);
        })(am);
      }
      // petal ring between foils, tips reaching the foil ring's inner edge
      var petalR2 = innerEdge - stoneT * 0.55, petalR1 = oculusR + stoneT * 0.7;
      if (petalR2 - petalR1 > R * 0.08) {
        for (q = 0; q < nFoils; q++) {
          var ap = -PI / 2 + (q + 0.5) * TAU / nFoils;
          var halfW = Math.min((petalR2 - petalR1) * 0.34, petalR2 * sinH * 0.72);
          (function (ap, q, halfW) {
            pane(function () { petalPath(ctx, cx, cy, ap, petalR1, petalR2, halfW, 0, 0.85); },
              idx0 + ringIdx(q, nFoils) + 3, cx + Math.cos(ap) * (petalR1 + petalR2) / 2, cy + Math.sin(ap) * (petalR1 + petalR2) / 2, (petalR2 - petalR1) / 2);
            stoneStroke(function () { petalPath(ctx, cx, cy, ap, petalR1, petalR2, halfW, 0, 0.85); }, stoneT * 0.5);
          })(ap, q, halfW);
        }
      }
      // foil ring (glass radius rf; stone ring sits in the kiss between neighbours)
      for (q = 0; q < nFoils; q++) {
        var af = -PI / 2 + q * TAU / nFoils;
        foil(cx + Math.cos(af) * Rc, cy + Math.sin(af) * Rc, rf * 0.94, idx0 + ringIdx(q, nFoils), { ringT: stoneT * 0.85, petals: 6 });
      }
      // central oculus: petal flower, every colour in turn
      stoneFill(function () { circlePath(ctx, cx, cy, oculusR + stoneT * 0.5); }, 0.05);
      pane(function () { circlePath(ctx, cx, cy, oculusR); }, idx0 + 1, cx, cy, oculusR);
      var nPet = 8;
      for (q = 0; q < nPet; q++) {
        var ao = -PI / 2 + q * TAU / nPet;
        (function (ao, q) {
          pane(function () { petalPath(ctx, cx, cy, ao, oculusR * 0.16, oculusR * 0.92, oculusR * 0.3, 0, 0.9); },
            idx0 + q, cx + Math.cos(ao) * oculusR * 0.55, cy + Math.sin(ao) * oculusR * 0.55, oculusR * 0.4);
        })(ao, q);
      }
      pane(function () { circlePath(ctx, cx, cy, oculusR * 0.2); }, idx0 + 4, cx, cy, oculusR * 0.2);
      stoneStroke(function () { circlePath(ctx, cx, cy, R - t / 2); }, t);
      stoneStroke(function () { circlePath(ctx, cx, cy, oculusR + stoneT * 0.25); }, stoneT * 0.55);
      return { foils: nFoils };
    }

    /* ---- wheel window: straight stone spokes, two tiers of sector panes, hub oculus ---- */
    function drawWheel(cx, cy, R, nSpokes, idx0) {
      var t = Math.max(S * 0.018, R * 0.06), Rin = R - t, hubR = R * 0.2, midR = (hubR + Rin) / 2, q;
      stoneFill(function () { circlePath(ctx, cx, cy, R); }, 0.06);
      for (q = 0; q < nSpokes; q++) {
        var a0 = -PI / 2 + q * TAU / nSpokes, a1 = -PI / 2 + (q + 1) * TAU / nSpokes;
        [[hubR, midR, 0], [midR, Rin, 2]].forEach(function (tier) {
          pane(function () {
            ctx.beginPath(); ctx.arc(cx, cy, tier[1], a0, a1); ctx.arc(cx, cy, tier[0], a1, a0, true); ctx.closePath();
          }, idx0 + ringIdx(q, nSpokes) + tier[2], cx + Math.cos((a0 + a1) / 2) * (tier[0] + tier[1]) / 2, cy + Math.sin((a0 + a1) / 2) * (tier[0] + tier[1]) / 2, (tier[1] - tier[0]) / 2);
        });
      }
      stoneStroke(function () { circlePath(ctx, cx, cy, midR); }, stoneT * 0.85);
      for (q = 0; q < nSpokes; q++) {
        var am = -PI / 2 + q * TAU / nSpokes;
        (function (am) {
          stoneStroke(function () { ctx.beginPath(); ctx.moveTo(cx + Math.cos(am) * hubR * 0.8, cy + Math.sin(am) * hubR * 0.8); ctx.lineTo(cx + Math.cos(am) * Rin, cy + Math.sin(am) * Rin); }, stoneT * 0.95);
          stoneFill(function () { circlePath(ctx, cx + Math.cos(am) * midR, cy + Math.sin(am) * midR, stoneT * 0.85); }, 0.12); // boss
        })(am);
      }
      counts.spokes += nSpokes;
      stoneFill(function () { circlePath(ctx, cx, cy, hubR + stoneT * 0.45); }, 0.05);
      foilHeart(cx, cy, hubR, idx0 + 1);
      stoneStroke(function () { circlePath(ctx, cx, cy, R - t / 2); }, t);
    }

    /* ---- one lancet light: subdivided glass, head foil, stone frame + hood mould ---- */
    function drawLancet(g, idx, opts) {
      opts = opts || {}; counts.lancets++; counts.lights++;
      var style = opts.style || glazing, rs = opts.rngSrc || rng;
      var w = g.x1 - g.x0, hgt = g.bottomY - g.apexY;
      ctx.save(); archPath(ctx, g); ctx.clip();
      if (style === 'diamonds') {
        var dw = clamp(w / 2.4, S * 0.04, S * 0.075), dh = dw * 1.55;
        var colsN = Math.ceil(w / dw) + 2, rowsN = Math.ceil(2 * hgt / dh) + 2, r, c, quarrels = [];
        for (r = 0; r < rowsN; r++) for (c = -colsN; c <= colsN; c++) {
          var ccx = g.cx + c * dw + (r % 2 ? dw / 2 : 0), ccy = g.bottomY - r * dh * 0.5;
          if (ccx < g.x0 - dw || ccx > g.x1 + dw || ccy < g.apexY - dh) continue;
          quarrels.push([ccx, ccy, idx + Math.abs(c) + r]);
        }
        // batched by colour (one fill + one lead pass) — hundreds of quarrels at 4K
        function quarrelPath(q) { ctx.moveTo(q[0], q[1] - dh / 2); ctx.lineTo(q[0] + dw / 2, q[1]); ctx.lineTo(q[0], q[1] + dh / 2); ctx.lineTo(q[0] - dw / 2, q[1]); ctx.closePath(); }
        for (var cyc = 0; cyc < 5; cyc++) {
          ctx.beginPath();
          quarrels.forEach(function (q) { if (((q[2] % 5) + 5) % 5 === cyc) quarrelPath(q); });
          ctx.fillStyle = paneCol(cyc); ctx.fill();
        }
        ctx.beginPath(); quarrels.forEach(quarrelPath);
        ctx.strokeStyle = lead; ctx.lineWidth = leadW; ctx.stroke();
        if (dw > S * 0.055) { // speckle over the whole lattice, clipped to the light
          var nSp = Math.round(clamp(w * hgt / (S * S) * 1400, 20, 260)), ds2 = Math.max(1, S * 0.0016);
          for (var sp2 = 0; sp2 < nSp; sp2++) {
            ctx.globalAlpha = 0.04 + rs() * 0.05; ctx.fillStyle = rs() < 0.55 ? '#ffffff' : '#000000';
            ctx.fillRect(g.x0 + rs() * w, g.apexY + rs() * hgt, ds2 * (0.8 + rs()), ds2 * (0.8 + rs()));
          }
          ctx.globalAlpha = 1;
        }
      } else {
        var paneT = S * 0.105;
        var colN = clamp(Math.round(w / (S * 0.085)), 1, 4); if (style === 'grid') colN = Math.min(4, colN + 1);
        var rows = clamp(Math.round((g.bottomY - g.springY) / paneT) + 1, 4, 24);
        var rowH = (g.bottomY - g.springY) / Math.max(1, rows - 1), r2, c2;
        // head pane above the springing
        pane(function () { rectPath(ctx, g.x0 - 2, g.apexY - 2, w + 4, g.rise + 4); }, idx + 3, g.cx, g.apexY + g.rise * 0.55, w * 0.4, [g.x0, g.apexY, w, g.rise], rs);
        for (r2 = 0; r2 < rows - 1; r2++) for (c2 = 0; c2 < colN; c2++) {
          var px = g.x0 + c2 * w / colN, py = g.springY + r2 * rowH;
          (function (px, py, c2, r2) {
            var mc = opts.mirror ? colN - 1 - c2 : c2;
            pane(function () { rectPath(ctx, px, py, w / colN, rowH + 1); }, idx + r2 + mc * 2,
              px + w / colN / 2, py + rowH / 2, Math.min(w / colN, rowH) * 0.55, [px, py, w / colN, rowH], rs);
          })(px, py, c2, r2);
        }
        // horizontal lead transoms, heavier
        ctx.strokeStyle = lead; ctx.lineWidth = leadW * 1.5; ctx.beginPath();
        for (r2 = 1; r2 < rows - 1; r2++) { ctx.moveTo(g.x0, g.springY + r2 * rowH); ctx.lineTo(g.x1, g.springY + r2 * rowH); }
        ctx.stroke();
      }
      ctx.restore();
      if (opts.headFoil !== false && style !== 'diamonds') {
        var fr = Math.min(g.a * 0.62, g.rise * 0.44, S * 0.115);
        if (fr > S * 0.02) foilHeart(g.cx, g.apexY + g.rise * 0.52, fr, idx + 1, opts.rngSrc);
      }
      // stone frame: jambs + arch, then hood mould with label stops
      stoneStroke(function () { archPath(ctx, g); }, opts.frameT || stoneT * 0.95);
      if (opts.hood !== false) {
        var hg = archGeom(g.x0 - stoneT * 0.85, g.x1 + stoneT * 0.85, g.apexY - stoneT * 1.05, g.bottomY, g.k);
        stoneStroke(function () { archHeadPath(ctx, hg); }, stoneT * 0.55);
        [hg.x0, hg.x1].forEach(function (lx) {
          stoneFill(function () { rectPath(ctx, lx - stoneT * 0.42, hg.springY - stoneT * 0.1, stoneT * 0.84, stoneT * 1.15); }, 0.14);
        });
      }
    }
    // colonnette between lights: shaft, capital at springing, base at sill
    function colonnette(x, springY, bottomY, wdt) {
      stoneFill(function () { rectPath(ctx, x - wdt / 2, springY, wdt, bottomY - springY); }, 0.04);
      ctx.globalAlpha = 0.2; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - wdt * 0.28, springY, wdt * 0.2, bottomY - springY); ctx.globalAlpha = 1;
      stoneFill(function () { // capital: trapezoid flare
        ctx.beginPath(); ctx.moveTo(x - wdt * 0.5, springY + stoneT * 0.9); ctx.lineTo(x + wdt * 0.5, springY + stoneT * 0.9);
        ctx.lineTo(x + wdt * 0.95, springY - stoneT * 0.25); ctx.lineTo(x - wdt * 0.95, springY - stoneT * 0.25); ctx.closePath();
      }, 0.16);
      stoneFill(function () { rectPath(ctx, x - wdt * 0.8, bottomY - stoneT * 0.85, wdt * 1.6, stoneT * 0.85); }, 0.16);
    }

    /* ---- row of lancets inside a stone field, with head foils in the spandrels ---- */
    function lancetRow(x0, x1, apexY, bottomY, n, opts) {
      opts = opts || {};
      var mull = opts.mullion || stoneT * 1.5, avail = x1 - x0;
      var lw = (avail - mull * (n - 1)) / n, kL = opts.k || rng.range(0.65, 1.05);
      // cap the point so the springing stays well above the sill
      var maxRise = (bottomY - apexY) * 0.46, a = lw / 2;
      if (a * Math.sqrt(1 + 2 * kL) > maxRise) kL = Math.max(0.12, (Math.pow(maxRise / a, 2) - 1) / 2);
      var geoms = [], q;
      for (q = 0; q < n; q++) {
        var lx0 = x0 + q * (lw + mull);
        var lift = opts.graduate ? Math.abs(q - (n - 1) / 2) * (opts.graduate) : 0; // apse graduation
        geoms.push(archGeom(lx0, lx0 + lw, apexY + lift, bottomY, kL));
      }
      geoms.forEach(function (g, q) {
        drawLancet(g, (opts.idx0 || 0) + mirrorIdx(q, n), { style: opts.style, headFoil: opts.headFoil, hood: opts.hood, frameT: opts.frameT, mirror: q > (n - 1) / 2 });
      });
      for (q = 0; q < n - 1; q++) colonnette(x0 + (q + 1) * lw + q * mull + mull / 2, geoms[q].springY, bottomY, mull * 0.92);
      return geoms;
    }
    // foils in the stone field above/between lancet heads; positions checked against the arch field
    function headFoils(geoms, field, idx0, big) {
      var q, placed = 0;
      for (q = 0; q < geoms.length - 1; q++) {
        var gx = (geoms[q].x1 + geoms[q + 1].x0) / 2;
        var gy = Math.min(geoms[q].apexY, geoms[q + 1].apexY) + geoms[q].rise * 0.34;
        var r = Math.min((geoms[q + 1].x0 - geoms[q].x1) * 0.5 + geoms[q].a * 0.4, geoms[q].rise * 0.36, S * 0.055);
        var gapHalf = gx - (geoms[q].cx + archHalfAt(geoms[q], gy)); // tangent to the sub-arch curve
        if (gapHalf > 0) r = Math.min(r, gapHalf * 0.96);
        if (field) { var half = archHalfAt(field, gy - r); if (Math.abs(gx - field.cx) + r > half) r = Math.max(0, half - Math.abs(gx - field.cx)); }
        if (r > S * 0.022) { foil(gx, gy, r * 0.92, idx0 + mirrorIdx(q, geoms.length - 1) + 1, { ringT: stoneT * 0.7 }); placed++; }
      }
      if (big && field) { // great circle in the head, tangent-ish to the sub-arches below
        var cx = field.cx, rB = Math.min(field.a * 0.34, (geoms[0].apexY - field.apexY) * 0.62);
        var cyB = field.apexY + rB + stoneT * 0.8;
        if (rB > S * 0.05) { foil(cx, cyB, rB, idx0 + 2, { ringT: stoneT * 0.95, petals: 8 }); placed++; }
      }
      return placed;
    }

    /* ---- panel furniture ---- */
    var BLEED = S * 0.035;
    var M = -BLEED, P = { x: -BLEED, y: -BLEED, w: W + BLEED * 2, h: H + BLEED * 2 };
    var sillY = P.y + P.h; // below the bottom edge: lights are cropped by the frame, no sill band
    function archPanel(cx, w, y, h, kMax, rs) {
      var aP = w / 2, riseT = clamp(h * 0.72, aP * 1.02, aP * Math.sqrt(1 + 2 * kMax));
      var k = Math.max(0.04, (Math.pow(riseT / aP, 2) - 1) / 2);
      var outer = archGeom(cx - w / 2, cx + w / 2, y, y + h, k);
      stoneFill(function () { archPath(ctx, outer); }, 0.05);
      ctx.save(); archPath(ctx, outer); ctx.clip();
      joints(outer.x0, y, w, h, S * 0.085, 0.13, jointInk, rs); ctx.restore();
      var inner = insetArch(outer, stoneT * 1.25);
      stoneFill(function () { archPath(ctx, inner); }, 0.13);
      ctx.save(); archPath(ctx, inner); ctx.clip();
      quarrelField(inner.x0, inner.apexY, inner.x1 - inner.x0, h, 1, 0.5, rs);
      joints(inner.x0, inner.apexY, inner.x1 - inner.x0, h, S * 0.085, 0.08, jointInk, rs); ctx.restore();
      stoneStroke(function () { archPath(ctx, outer); }, stoneT * 0.75);
      var hood = archGeom(outer.x0 - stoneT * 0.9, outer.x1 + stoneT * 0.9, outer.apexY - stoneT * 1.1, outer.bottomY, k);
      stoneStroke(function () { archHeadPath(ctx, hood); }, stoneT * 0.5);
      [hood.x0, hood.x1].forEach(function (lx) {
        stoneFill(function () { rectPath(ctx, lx - stoneT * 0.4, hood.springY - stoneT * 0.1, stoneT * 0.8, stoneT * 1.1); }, 0.16);
      });
      return inner;
    }
    function platePanel(x, y, w, h, solid) {
      stoneFill(function () { rectPath(ctx, x, y, w, h); }, 0.05);
      ctx.save(); rectPath(ctx, x, y, w, h); ctx.clip();
      if (!solid) quarrelField(x, y, w, h, 2, 0.5);
      joints(x, y, w, h, S * 0.085, solid ? 0.2 : 0.09, jointInk); ctx.restore();
      // no inset frame line: the plate itself is cropped by the canvas edges
      return { x: x + stoneT * 0.7, y: y + stoneT * 0.7, w: w - stoneT * 1.4, h: h - stoneT * 1.4 };
    }
    function flankLights(mainCx, mainW) {
      var side = (mainCx - mainW / 2) - M; // from main jamb to beyond the canvas edge
      if (side < S * 0.15) { // buttress pilasters instead, cropped by the edge
        [-1, 1].forEach(function (sgn) {
          var bx = mainCx + sgn * (mainW / 2 + stoneT * 1.5);
          if (bx < -stoneT || bx > W + stoneT) return;
          stoneFill(function () { rectPath(ctx, bx - stoneT * 0.9, P.y, stoneT * 1.8, P.h); }, 0.18);
          ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - stoneT * 0.9, P.y, stoneT * 0.35, P.h); ctx.globalAlpha = 1;
          ctx.save(); rectPath(ctx, bx - stoneT * 0.9, P.y, stoneT * 1.8, P.h); ctx.clip();
          joints(bx - stoneT * 0.9, P.y, stoneT * 1.8, P.h, S * 0.085, 0.22, jointInk); ctx.restore();
        });
        return;
      }
      // flanking lights fill the whole side field: full height, outer jamb off-canvas
      var fw = side + BLEED, fh = P.h, fy = P.y;
      [-1, 1].forEach(function (sgn) {
        var fcx = mainCx + sgn * (mainW / 2 + side / 2);
        var inner = archPanel(fcx, fw, fy, fh, 0.8);
        var g = archGeom(inner.x0 + stoneT * 0.45, inner.x1 - stoneT * 0.45, inner.apexY + inner.rise * 0.14, inner.bottomY - stoneT * 0.4, 0.9);
        drawLancet(g, 1, { style: 'bands', hood: false, mirror: sgn > 0 });
      });
    }
    function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : word === 'Arch' ? 'es' : 's'); }

    /* ---- wall ---- */
    ctx.fillStyle = wall; ctx.fillRect(0, 0, W, H);
    if (groundName === 'Chroma Wall') { ctx.globalAlpha = 0.22; ctx.fillStyle = darkest.hex; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    joints(0, 0, W, H, S * 0.09, groundName === 'Paper Wall' ? 0.2 : 0.24, jointInk);
    diaperWall();

    var lightsTrait = '', q;
    var cx = W / 2;

    if (fam.id === 'great-rose') {
      var archW = Math.min(P.w, P.h * 1.3);
      var inner = archPanel(cx, archW, P.y, P.h, 0.55);
      var R = Math.min(inner.a * 1.0, P.h * 0.45);
      var cy = inner.apexY + R + stoneT * 0.4;
      var nF = R > S * 0.37 ? (rng() < 0.5 ? 12 : 16) : (rng() < 0.5 ? 8 : 12);
      drawRose(cx, cy, R, nF, 0);
      var below = sillY - (cy + R);
      if (below > S * 0.21) {
        var nL = inner.a * 2 > S * 0.62 ? 3 : 2;
        var gs = lancetRow(inner.x0 + stoneT, inner.x1 - stoneT, cy + R + S * 0.03, sillY - stoneT * 0.4, nL, { idx0: 1 });
        headFoils(gs, null, 1, false);
      } else {
        [-0.78, 0.78].forEach(function (f, fi) { // corner roundels under the rose
          foil(cx + f * inner.a, H - S * 0.062, Math.min(S * 0.05, inner.a * 0.15), 3 + fi * 2, { ringT: stoneT * 0.65 });
        });
        flankLights(cx, archW);
      }
      lightsTrait = plural(counts.foils, 'Foil') + (counts.lancets ? ' · ' + plural(counts.lancets, 'Lancet') : ' · Rose Light');
    }
    else if (fam.id === 'lancet-pair' || fam.id === 'triple-lancet' || fam.id === 'flamboyant') {
      var n = fam.id === 'lancet-pair' ? 2 : 3;
      var aw = Math.min(P.w, P.h * (fam.id === 'lancet-pair' ? 1.42 : fam.id === 'triple-lancet' ? 1.58 : 1.6));
      var inn = archPanel(cx, aw, P.y, P.h, 0.5);
      var headFrac = fam.id === 'flamboyant' ? 0.62 : 0.54;
      var apexY = Math.min(inn.apexY + inn.rise * headFrac, sillY - P.h * 0.46);
      var geoms = lancetRow(inn.x0 + stoneT * 1.1, inn.x1 - stoneT * 1.1, apexY, sillY - stoneT * 0.4, n, { idx0: 0 });
      if (fam.id === 'flamboyant') {
        var baseY = apexY + geoms[0].rise * 0.3, headTop = inn.apexY + stoneT * 1.2, len = baseY - headTop;
        // central soufflet + mirrored mouchettes leaning outward, small foils between
        pane(function () { petalPath(ctx, cx, baseY, -PI / 2, 0, len, Math.min(inn.a * 0.2, len * 0.34), 0, 0.8); }, 2, cx, baseY - len / 2, len * 0.4);
        stoneStroke(function () { petalPath(ctx, cx, baseY, -PI / 2, 0, len, Math.min(inn.a * 0.2, len * 0.34), 0, 0.8); }, stoneT * 0.6);
        pane(function () { petalPath(ctx, cx, baseY - len * 0.1, -PI / 2, 0, len * 0.72, Math.min(inn.a * 0.11, len * 0.19), 0, 0.8); }, 4, cx, baseY - len * 0.46, len * 0.3);
        [-1, 1].forEach(function (sgn) {
          [0.4, 0.68].forEach(function (f, fi) {
            var mx = cx + sgn * inn.a * f, mLen = len * (fi ? 0.52 : 0.86), mBase = baseY - len * (fi ? 0.3 : 0.02);
            var hw2 = Math.min(inn.a * 0.17, mLen * 0.32), lean = sgn * mLen * 0.2;
            var room = archHalfAt(inn, mBase - mLen * 0.45) - Math.abs(mx - cx) - stoneT * 0.8;
            if (hw2 + Math.abs(lean) > room) { var sc = Math.max(0.25, room / (hw2 + Math.abs(lean))); hw2 *= sc; lean *= sc; }
            pane(function () { petalPath(ctx, mx, mBase, -PI / 2, 0, mLen, hw2, lean, 0.62); }, fi + 1, mx + lean * 0.5, mBase - mLen / 2, mLen * 0.38);
            stoneStroke(function () { petalPath(ctx, mx, mBase, -PI / 2, 0, mLen, hw2, lean, 0.62); }, stoneT * 0.55);
            pane(function () { petalPath(ctx, mx, mBase - mLen * 0.1, -PI / 2, 0, mLen * 0.68, hw2 * 0.52, lean * 0.72, 0.62); }, fi + 3, mx + lean * 0.42, mBase - mLen * 0.44, mLen * 0.26);
          });
          var fr2 = Math.min(inn.a * 0.13, len * 0.24);
          foil(cx + sgn * inn.a * 0.6, baseY - len * 0.52, fr2, 4, { ringT: stoneT * 0.6 });
        });
        counts.lights += 5;
        lightsTrait = plural(counts.lancets, 'Lancet') + ' · 5 Mouchettes';
      } else {
        headFoils(geoms, inn, 0, fam.id === 'lancet-pair');
        if (fam.id === 'triple-lancet') {
          var rC = Math.min(inn.a * 0.17, (apexY - inn.apexY) * 0.42);
          if (rC > S * 0.035) foil(cx, inn.apexY + rC + stoneT * 0.7, rC, 2, { ringT: stoneT * 0.8, petals: 8 });
        }
        lightsTrait = plural(counts.foils, 'Foil') + ' · ' + plural(counts.lancets, 'Lancet');
      }
      flankLights(cx, aw);
      if (fam.id !== 'flamboyant') lightsTrait = plural(counts.foils, 'Foil') + ' · ' + plural(counts.lancets, 'Lancet');
      else lightsTrait = plural(counts.lancets, 'Lancet') + ' · 5 Mouchettes';
    }
    else if (fam.id === 'oculus' || fam.id === 'wheel-window') {
      var plate = platePanel(P.x, P.y, P.w, P.h);
      var tall = P.h > P.w * 1.28;
      var Rr = tall ? P.w * 0.53 : Math.min(P.w, P.h) * 0.545; // oversized: cropped by the frame
      var ccy = tall ? P.y + Rr * 0.97 : P.y + P.h / 2;
      if (fam.id === 'wheel-window') drawWheel(cx, ccy, Rr, [8, 10, 12][Math.floor(rng() * 3)], 0);
      else {
        // oculus: thick stone ring, tangent foils, great quatrefoil heart, no petal ring
        var t = Math.max(S * 0.026, Rr * 0.1), Rin = Rr - t, nFo = rng() < 0.5 ? 6 : 8;
        stoneFill(function () { circlePath(ctx, cx, ccy, Rr); }, 0.06);
        var sinH = Math.sin(PI / nFo), Rc = Rin / (1 + sinH), rf = Rin * sinH / (1 + sinH), heartR = (Rc - rf) * 0.86;
        for (q = 0; q < nFo; q++) {
          var a0 = -PI / 2 + (q - 0.5) * TAU / nFo, a1 = -PI / 2 + (q + 0.5) * TAU / nFo;
          (function (a0, a1, q) {
            pane(function () { ctx.beginPath(); ctx.arc(cx, ccy, Rin, a0, a1); ctx.arc(cx, ccy, heartR, a1, a0, true); ctx.closePath(); },
              ringIdx(q, nFo) + 2, cx + Math.cos((a0 + a1) / 2) * Rin * 0.78, ccy + Math.sin((a0 + a1) / 2) * Rin * 0.78, Rin * 0.26);
          })(a0, a1, q);
        }
        for (q = 0; q < nFo; q++) {
          var af = -PI / 2 + q * TAU / nFo;
          foil(cx + Math.cos(af) * Rc, ccy + Math.sin(af) * Rc, rf * 0.93, ringIdx(q, nFo), { ringT: stoneT * 0.95, petals: 6 });
        }
        stoneFill(function () { circlePath(ctx, cx, ccy, heartR + stoneT * 0.5); }, 0.05);
        foilHeart(cx, ccy, heartR, 1);
        stoneStroke(function () { circlePath(ctx, cx, ccy, Rr - t / 2); }, t);
      }
      // corner foils punched in the plate, kept clear of the circle
      [[S * 0.055, S * 0.055], [W - S * 0.055, S * 0.055],
       [S * 0.055, H - S * 0.055], [W - S * 0.055, H - S * 0.055]].forEach(function (pt, ci) {
        var d = Math.hypot(pt[0] - cx, pt[1] - ccy), cr = Math.min(S * 0.058, d - Rr - stoneT * 1.1);
        if (cr > S * 0.02) foil(pt[0], pt[1], cr, ci % 2 + 1, { ringT: stoneT * 0.65 });
      });
      if (tall) {
        var gs2 = lancetRow(plate.x - stoneT, plate.x + plate.w + stoneT, ccy + Rr + S * 0.03, sillY - stoneT * 0.4, 2, { idx0: 1 });
        headFoils(gs2, null, 1, false);
      } else if (P.w > P.h * 1.3) {
        [-1, 1].forEach(function (sgn) {
          var fx = cx + sgn * (Rr + (P.w / 2 - Rr) * 0.55);
          var fr3 = Math.min(S * 0.075, (P.w / 2 - Rr) * 0.42);
          if (fr3 > S * 0.024) [-0.3, 0, 0.3].forEach(function (fy, fi) {
            foil(fx, ccy + P.h * fy, fr3, 2 + fi, { ringT: stoneT * 0.65 });
          });
        });
      }
      lightsTrait = fam.id === 'wheel-window'
        ? plural(counts.spokes, 'Spoke') + ' · ' + plural(counts.lancets + 1, 'Light')
        : plural(counts.foils, 'Foil') + ' · ' + plural(counts.lancets + 1, 'Light');
    }
    else if (fam.id === 'plate-tracery') {
      var pl = platePanel(P.x, P.y, P.w, P.h, true);
      ctx.save(); rectPath(ctx, P.x, P.y, P.w, P.h); ctx.clip();
      joints(P.x, P.y, P.w, P.h, S * 0.07, 0.1, jointInk); diaperWall(0.3); ctx.restore(); // heavier plate coursing + diaper work
      var wide = P.w > P.h * 1.15;
      var lw2 = P.w * (wide ? 0.42 : 0.4), gap = P.w * (wide ? 0.1 : 0.13);
      var apexP = P.y + P.h * (wide ? 0.2 : 0.34);
      [-1, 1].forEach(function (sgn) {
        var gx0 = cx + sgn * gap / 2 + (sgn < 0 ? -lw2 : 0);
        var g = archGeom(gx0, gx0 + lw2, apexP, sillY - stoneT * 0.4, 0.85);
        drawLancet(g, sgn < 0 ? 0 : 0, { style: 'diamonds', hood: false, frameT: stoneT * 1.5 });
      });
      colonnette(cx, apexP + lw2 * 0.85, sillY - stoneT * 0.4, gap * 0.55);
      var rTop = wide ? Math.min(P.w * 0.115, P.h * 0.32) : Math.min(P.w * 0.19, P.h * 0.19, S * 0.21);
      foil(cx, P.y + rTop * (wide ? 0.82 : 0.92), rTop, 2, { ringT: stoneT * 1.25, petals: 8 });
      [-1, 1].forEach(function (sgn) {
        var tx = cx + sgn * (gap / 2 + lw2 / 2), tr = Math.min(S * 0.055, P.w * 0.065);
        foilHeart(tx, S * 0.07, tr, 3);
        var sr = Math.min(S * 0.045, P.w * 0.055);
        foil(cx + sgn * (P.w / 2 - S * 0.01), P.y + P.h * 0.42, sr, 4, { ringT: stoneT * 0.6 });
      });
      lightsTrait = plural(counts.foils + 2, 'Foil') + ' · ' + plural(counts.lancets, 'Lancet');
    }
    else if (fam.id === 'apse-lights' || fam.id === 'seven-sisters') {
      var pl2 = platePanel(P.x, P.y, P.w, P.h);
      var nn = fam.id === 'seven-sisters' ? 7 : (P.w / P.h > 1.22 ? 7 : 5);
      var grad = fam.id === 'apse-lights' ? P.h * 0.038 : 0;
      var apexA = pl2.y + S * 0.02 + (nn - 1) / 2 * grad;
      var gsA = lancetRow(pl2.x - stoneT, pl2.x + pl2.w + stoneT, apexA, sillY - stoneT * 0.4, nn,
        { idx0: 0, graduate: grad, mullion: stoneT * (nn === 7 ? 1.15 : 1.5), style: fam.id === 'seven-sisters' && glazing === 'grid' ? 'bands' : glazing });
      headFoils(gsA, null, 0, false);
      lightsTrait = plural(counts.lancets, 'Lancet') + ' · ' + plural(counts.foils, 'Foil');
    }
    else if (fam.id === 'cloister-arcade') {
      var pl3 = platePanel(P.x, P.y, P.w, P.h);
      var colsN = clamp(Math.round(P.w / (S * 0.2)), 3, 7), rowsN = P.h > P.w * 1.05 ? 3 : 2;
      var cellH = pl3.h / rowsN, row;
      for (row = 0; row < rowsN; row++) {
        var ry = pl3.y + row * cellH, bandH = cellH * 0.13;
        if (row > 0) { // stone string course between tiers
          stoneFill(function () { rectPath(ctx, pl3.x - stoneT, ry - stoneT * 0.55, pl3.w + stoneT * 2, stoneT * 1.1); }, 0.2);
        }
        var gsC = lancetRow(pl3.x - stoneT, pl3.x + pl3.w + stoneT, ry + bandH, ry + cellH - stoneT * 0.4, colsN,
          { idx0: row, style: 'bands', hood: false, frameT: stoneT * 0.75, mullion: stoneT * 1.35, k: 0.55 });
        // small foils in the spandrel band between arch heads
        for (q = 0; q < gsC.length - 1; q++) {
          var fx2 = (gsC[q].x1 + gsC[q + 1].x0) / 2, fr4 = Math.min(bandH * 0.42, S * 0.03);
          if (fr4 > S * 0.016) foil(fx2, ry + bandH * 0.86, fr4, mirrorIdx(q, gsC.length - 1) + row + 1, { ringT: stoneT * 0.5 });
        }
      }
      lightsTrait = plural(counts.lancets, 'Arch') + ' · ' + plural(rowsN, 'Tier');
    }
    else if (fam.id === 'tympanum') {
      var R2 = Math.min(P.w * 0.57, P.h * 0.52), cy2 = P.y + R2 * 0.96, t2 = Math.max(S * 0.02, R2 * 0.055), Rin2 = R2 - t2;
      stoneFill(function () { ctx.beginPath(); ctx.arc(cx, cy2, R2, PI, TAU); ctx.closePath(); }, 0.06);
      var nFo2 = rng() < 0.5 ? 7 : 9, sinH2 = Math.sin(PI / (2 * nFo2));
      var Rc2 = Rin2 / (1 + sinH2), rf2 = Rin2 * sinH2 / (1 + sinH2), innerE2 = Rc2 - rf2, hub2 = innerE2 * 0.58;
      for (q = 0; q < nFo2; q++) {
        var b0 = PI + q * PI / nFo2, b1 = PI + (q + 1) * PI / nFo2;
        (function (b0, b1, q) {
          pane(function () { ctx.beginPath(); ctx.arc(cx, cy2, Rin2, b0, b1); ctx.arc(cx, cy2, hub2, b1, b0, true); ctx.closePath(); },
            mirrorIdx(q, nFo2) + 2, cx + Math.cos((b0 + b1) / 2) * Rin2 * 0.74, cy2 + Math.sin((b0 + b1) / 2) * Rin2 * 0.74, Rin2 * 0.24);
        })(b0, b1, q);
      }
      for (q = 0; q <= nFo2; q++) {
        var am2 = PI + q * PI / nFo2;
        (function (am2) {
          stoneStroke(function () { ctx.beginPath(); ctx.moveTo(cx + Math.cos(am2) * hub2 * 0.85, cy2 + Math.sin(am2) * hub2 * 0.85); ctx.lineTo(cx + Math.cos(am2) * Rin2, cy2 + Math.sin(am2) * Rin2); }, stoneT * 0.8);
        })(am2);
      }
      var pet2 = innerE2 - stoneT * 0.5;
      if (pet2 - hub2 > R2 * 0.07) for (q = 0; q < nFo2 - 1; q++) {
        var ap2 = PI + (q + 1) * PI / nFo2, hw3 = Math.min((pet2 - hub2) * 0.32, pet2 * sinH2 * 0.8);
        (function (ap2, q, hw3) {
          pane(function () { petalPath(ctx, cx, cy2, ap2, hub2 + stoneT * 0.5, pet2, hw3, 0, 0.85); },
            mirrorIdx(q, nFo2 - 1) + 3, cx + Math.cos(ap2) * (hub2 + pet2) / 2, cy2 + Math.sin(ap2) * (hub2 + pet2) / 2, (pet2 - hub2) / 2);
          stoneStroke(function () { petalPath(ctx, cx, cy2, ap2, hub2 + stoneT * 0.5, pet2, hw3, 0, 0.85); }, stoneT * 0.45);
        })(ap2, q, hw3);
      }
      for (q = 0; q < nFo2; q++) {
        var af2 = PI + (q + 0.5) * PI / nFo2;
        foil(cx + Math.cos(af2) * Rc2, cy2 + Math.sin(af2) * Rc2, rf2 * 0.93, mirrorIdx(q, nFo2), { ringT: stoneT * 0.8, petals: 6 });
      }
      // central half-oculus over the lintel
      stoneFill(function () { ctx.beginPath(); ctx.arc(cx, cy2, hub2 + stoneT * 0.45, PI, TAU); ctx.closePath(); }, 0.05);
      pane(function () { ctx.beginPath(); ctx.arc(cx, cy2, hub2, PI, TAU); ctx.closePath(); }, 1, cx, cy2 - hub2 * 0.45, hub2 * 0.8);
      for (q = 0; q < 5; q++) {
        var ao2 = PI + (q + 0.5) * PI / 5;
        (function (ao2, q) {
          pane(function () { petalPath(ctx, cx, cy2, ao2, hub2 * 0.14, hub2 * 0.9, hub2 * 0.26, 0, 0.9); },
            q, cx + Math.cos(ao2) * hub2 * 0.52, cy2 + Math.sin(ao2) * hub2 * 0.52, hub2 * 0.36);
        })(ao2, q);
      }
      stoneStroke(function () { ctx.beginPath(); ctx.arc(cx, cy2, R2 - t2 / 2, PI, TAU); }, t2);
      // lintel with a row of small roundels, then twin door lights
      var lintelH = S * 0.055, lintelW = Math.max(R2 * 2, P.w);
      stoneFill(function () { rectPath(ctx, cx - lintelW / 2, cy2, lintelW, lintelH); }, 0.14);
      ctx.save(); rectPath(ctx, cx - lintelW / 2, cy2, lintelW, lintelH); ctx.clip();
      joints(cx - lintelW / 2, cy2, lintelW, lintelH, lintelH, 0.22, jointInk); ctx.restore();
      var nRound = Math.max(5, Math.round(lintelW / (S * 0.11)));
      for (q = 0; q < nRound; q++) {
        var rx = cx - lintelW / 2 + (q + 0.5) * lintelW / nRound;
        pane(function () { circlePath(ctx, rx, cy2 + lintelH / 2, lintelH * 0.3); }, mirrorIdx(q, nRound) + 1, rx, cy2 + lintelH / 2, lintelH * 0.3);
      }
      var doorW = R2 * 2 > P.w * 0.82 ? P.w * 0.46 : R2 * 0.82, doorApex = cy2 + lintelH + S * 0.02;
      var gsD = lancetRow(cx - doorW - stoneT * 0.8, cx + doorW + stoneT * 0.8, doorApex, sillY - stoneT * 0.4, 2, { idx0: 0, style: 'diamonds', k: 0.7 });
      headFoils(gsD, null, 0, false);
      flankLights(cx, R2 * 2);
      lightsTrait = plural(counts.foils, 'Foil') + ' · ' + plural(counts.lancets, 'Lancet');
    }
    else { // broken-arch: one great light, right half slipped along a seeded crack
      var bw3 = Math.min(P.w, P.h * 1.28);
      var seed = Math.floor(rng() * 1e9);
      var crack = [], nSeg = 9, wander = 0;
      for (q = 0; q <= nSeg; q++) {
        wander += rng.range(-S * 0.016, S * 0.016); wander = clamp(wander, -S * 0.05, S * 0.05);
        crack.push([cx + S * 0.03 + wander + (q / nSeg) * S * 0.05, P.y + S * 0.012 + (P.h - S * 0.01) * q / nSeg]);
      }
      var slipX = S * rng.range(0.02, 0.03), slipY = S * rng.range(0.03, 0.045);
      function scene(rs) {
        var innB = archPanel(cx, bw3, P.y, P.h, 0.62, rs);
        var g = archGeom(innB.x0 + stoneT * 1.6, innB.x1 - stoneT * 1.6, innB.apexY + innB.rise * 0.3, sillY - stoneT * 0.4, 0.95);
        drawLancet(g, 0, { style: glazing === 'grid' ? 'bands' : glazing, rngSrc: rs, frameT: stoneT * 1.15 });
        [-1, 1].forEach(function (sgn) {
          var fr5 = Math.min(innB.a * 0.16, S * 0.05);
          foil(cx + sgn * innB.a * 0.58, innB.apexY + innB.rise * 0.3, fr5, 2, { ringT: stoneT * 0.65, rngSrc: rs });
        });
        foil(cx, innB.apexY + S * 0.055, Math.min(innB.a * 0.2, S * 0.06), 4, { ringT: stoneT * 0.8, petals: 8, rngSrc: rs });
      }
      var savedCounts = JSON.parse(JSON.stringify(counts));
      // left of the crack, true; right of the crack, slipped — same seeded scene both passes
      ctx.save(); ctx.beginPath(); ctx.moveTo(-4, -4);
      crack.forEach(function (pt) { ctx.lineTo(pt[0], pt[1]); });
      ctx.lineTo(-4, H + 4); ctx.closePath(); ctx.clip(); scene(mulberry(seed)); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.moveTo(W + 4, -4);
      crack.forEach(function (pt) { ctx.lineTo(pt[0], pt[1]); });
      ctx.lineTo(W + 4, H + 4); ctx.closePath(); ctx.clip(); ctx.translate(slipX, slipY); scene(mulberry(seed)); ctx.restore();
      counts = savedCounts; counts.lancets = 1; counts.foils = 3;
      flankLights(cx, bw3); counts.lancets = 1; counts.foils = 3;
      // the crack itself, and a missing pane where the glass has gone
      ctx.strokeStyle = lead; ctx.lineWidth = leadW * 1.7; ctx.beginPath();
      crack.forEach(function (pt, ci) { ctx[ci ? 'lineTo' : 'moveTo'](pt[0] + slipX / 2, pt[1]); }); ctx.stroke();
      ctx.globalAlpha = 0.32; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, leadW * 0.7); ctx.beginPath();
      crack.forEach(function (pt, ci) { ctx[ci ? 'lineTo' : 'moveTo'](pt[0] + slipX / 2 + leadW * 1.6, pt[1]); }); ctx.stroke(); ctx.globalAlpha = 1;
      var holeC = crack[4], holeR = S * 0.04, hole = [];
      for (q = 0; q < 9; q++) { var ha = q * TAU / 9, hr = holeR * rng.range(0.55, 1.15); hole.push([holeC[0] + Math.cos(ha) * hr, holeC[1] + Math.sin(ha) * hr * 1.25]); }
      ctx.beginPath(); hole.forEach(function (pt, ci) { ctx[ci ? 'lineTo' : 'moveTo'](pt[0], pt[1]); }); ctx.closePath();
      ctx.fillStyle = darkest.hex; ctx.fill(); ctx.strokeStyle = lead; ctx.lineWidth = leadW * 1.4; ctx.stroke();
      // fallen shards and stone on the sill
      for (q = 0; q < 5; q++) {
        var sx = cx + rng.range(-bw3 * 0.3, bw3 * 0.34), sy = H - rng.range(S * 0.012, S * 0.035), ss = S * rng.range(0.02, 0.04), sa = rng() * TAU;
        ctx.beginPath();
        for (var v = 0; v < 3; v++) { var va = sa + v * TAU / 3; ctx[v ? 'lineTo' : 'moveTo'](sx + Math.cos(va) * ss, sy + Math.sin(va) * ss * 0.45); }
        ctx.closePath(); ctx.fillStyle = q < 3 ? paneCol(q + 1) : stone; ctx.fill(); ctx.strokeStyle = lead; ctx.lineWidth = leadW; ctx.stroke();
      }
      lightsTrait = '1 Lancet · Fractured';
    }

    /* ---- printer's colour key + registration mark: small overlay ON the artwork ---- */
    var swW = S * 0.03, swH = S * 0.015, kx = S * 0.014, ky = H - S * 0.032;
    ctx.globalAlpha = 0.55; ctx.fillStyle = darkest.hex;
    ctx.fillRect(kx - S * 0.006, ky - S * 0.006, swW * 5 + S * 0.012, swH + S * 0.012); ctx.globalAlpha = 1;
    palette.forEach(function (hex, ci) { ctx.fillStyle = hex; ctx.fillRect(Math.round(kx + ci * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = jointInk; ctx.lineWidth = Math.max(1, S * 0.0014);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);
    var rgx = W - S * 0.028, rgy = ky + swH / 2, rgr = S * 0.011;
    ctx.beginPath(); ctx.arc(rgx, rgy, rgr, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rgx - rgr * 1.5, rgy); ctx.lineTo(rgx + rgr * 1.5, rgy);
    ctx.moveTo(rgx, rgy - rgr * 1.5); ctx.lineTo(rgx, rgy + rgr * 1.5); ctx.stroke();

    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: wall,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Ground', value: groundName },
        { name: 'Lights', value: lightsTrait }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tracery'] = {
    id: 'tracery', name: 'TRACERY',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
