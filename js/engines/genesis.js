// Genesis — pure art engine extracted from the Genesis Engine space we built
// (~/workspace/ts-spaces/genesis-engine/index.html, duplicate-proof version),
// expanded 6 Dec 2026 at the user's request ("bit repetitive... the art
// works on a way of optic illusions kind of"): the 7 original pattern
// systems (Scales, Vortex, Pill Bars, Zigzag Rings, Lens Columns,
// Triangles, Warped Grid) plus 12 optical-illusion families (Café Wall,
// Hermann Grid, Fraser Spiral, Peripheral Drift, Moiré, Hering Lines,
// Zöllner Lines, Ebbinghaus, Ponzo, Orbison Checker, Kanizsa Contour,
// Pinna Rings) plus 5 reference-image patterns (6 Dec 2026, from the
// user's reference images: Eclipse Discs, Nested Diamonds, Isometric
// Columns, Sun Disc Lines, Chevron Lines) = 24 patterns, all in the
// disc re-colouring the field elements inside it, flat hard-edged, no
// gradients or texture. Seeded variation axes (warp amount, twist
// direction, colour-cycle inversion, shape variant) vary every pattern so
// the same pattern rarely looks the same twice.
// No UI, no DOM, no downloads, no Math.random: all randomness comes from
// the supplied seeded rng (continuous disc centre/size, phase, rotation
// and element scale, as in the original).
//
// Universal palette roles (original Genesis rule): frame/background =
// lightest colour; field elements cycle round-robin through ALL remaining
// colours in palette order; disc elements cycle through the same colours
// with the start shifted by one, so every colour appears in both zones and
// the disc reads as re-coloured field. Element outlines (grout) use the
// background colour.
//
// Aspect handling: full-bleed field overscans every edge (18 Dec retrofit); colour-block ground + printer's key; the field fills
// the remaining W x H rect. The disc stays a true circle — its diameter is
// Disc % of the SHORT field edge — and its centre is a fraction of each
// axis. Pattern element size is set from the short edge / density and
// element counts adapt per axis (more columns in landscape, more rows in
// portrait), so nothing is stretched or cropped.
(function () {
  'use strict';

  var MODES = [
    { id: 'scales',    name: 'Scales' },
    { id: 'vortex',    name: 'Vortex' },
    { id: 'pill',      name: 'Pill Bars' },
    { id: 'zigzag',    name: 'Zigzag Rings' },
    { id: 'lens',      name: 'Lens Columns' },
    { id: 'triangles', name: 'Triangles' },
    { id: 'warped',    name: 'Warped Grid' },
    /* optical-illusion families (added 6 Dec 2026) */
    { id: 'cafewall',  name: 'Café Wall' },
    { id: 'hermann',   name: 'Hermann Grid' },
    { id: 'fraser',    name: 'Fraser Spiral' },
    { id: 'drift',     name: 'Peripheral Drift' },
    { id: 'moire',     name: 'Moiré' },
    { id: 'hering',    name: 'Hering Lines' },
    { id: 'zollner',   name: 'Zöllner Lines' },
    { id: 'ebbinghaus', name: 'Ebbinghaus' },
    { id: 'ponzo',     name: 'Ponzo' },
    { id: 'orbison',   name: 'Orbison Checker' },
    { id: 'kanizsa',   name: 'Kanizsa Contour' },
    { id: 'pinna',     name: 'Pinna Rings' },
    /* reference-image patterns (added 6 Dec 2026, user's images) */
    { id: 'eclipse',   name: 'Eclipse Discs' },
    { id: 'nested',    name: 'Nested Diamonds' },
    { id: 'columns',   name: 'Isometric Columns' },
    { id: 'sundisc',   name: 'Sun Disc Lines' },
    { id: 'chevron',   name: 'Chevron Lines' }
  ];

  function lumOf(hex) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return 0.2126 * f(parseInt(h.slice(0, 2), 16)) +
           0.7152 * f(parseInt(h.slice(2, 4), 16)) +
           0.0722 * f(parseInt(h.slice(4, 6), 16));
  }
  function buildRoles(cols) {
    var bi = 0;
    for (var i = 1; i < cols.length; i++) if (lumOf(cols[i]) > lumOf(cols[bi])) bi = i;
    var rest = [];
    for (var j = 0; j < cols.length; j++) if (j !== bi) rest.push(cols[j]);
    if (!rest.length) rest = [cols[bi]];
    var disc = rest.slice(1).concat(rest.slice(0, 1));
    return { bg: cols[bi], field: rest, disc: disc, stroke: cols[bi] };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }

  /* ---------- geometry helpers (original) ---------- */
  function circlePath(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); }
  function inDisc(x, y, d) { var dx = x - d.cx, dy = y - d.cy; return dx * dx + dy * dy <= d.r * d.r; }
  function rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  /* Pattern systems. F = field rect {x, y, w, h, short}; P = colour roles;
     S = short canvas edge in px (stroke scaling, as original S/1024);
     d = disc geometry; prm = artwork parameters. Formulas are the
     original's, with counts/extents adapted per axis. */

  /* 1 — SCALES: offset rows of overlapping circles; inside the disc the
     rows twist into a spiral bloom around a tiny background centre. */
  function drawScales(ctx, F, P, S, rng, d, prm) {
    var cell = F.short / prm.density * prm.scaleF;
    var r = cell * 0.58;
    var stepY = cell * 0.60;
    var sw = prm.stroke * (S / 1024);
    var twist = (0.4 + prm.variation / 45) * (0.6 + prm.warp) * prm.twistDir;
    var jit = prm.variation / 100 * 0.10;
    var rows = Math.ceil(F.h / stepY) + 3;
    var cols = Math.ceil(F.w / cell) + 3;
    var fi = 0, di = 0;
    ctx.lineWidth = sw; ctx.strokeStyle = P.stroke;
    for (var row = rows; row >= -1; row--) {
      var y = F.y - r + row * stepY + prm.phaseY * stepY;
      var off = (row % 2) * cell * 0.5;
      for (var c = -1; c < cols; c++) {
        var x = F.x - r + c * cell + off + prm.phaseX * cell;
        var jr = r * (1 + (rng() - 0.5) * jit);
        var distC = Math.hypot(x - d.cx, y - d.cy);
        ctx.beginPath();
        if (distC < d.r) {
          var ang = Math.atan2(y - d.cy, x - d.cx) + (1 - distC / d.r) * twist + prm.rotation * 0.6;
          ctx.arc(d.cx + Math.cos(ang) * distC, d.cy + Math.sin(ang) * distC, jr, 0, Math.PI * 2);
          ctx.fillStyle = pickC(P.disc, di++);
        } else {
          ctx.arc(x, y, jr, 0, Math.PI * 2);
          ctx.fillStyle = pickC(P.field, fi++);
        }
        ctx.fill();
        if (sw > 0.05) ctx.stroke();
      }
    }
    /* tiny heart of the bloom */
    circlePath(ctx, d.cx, d.cy, r * 0.30); ctx.fillStyle = P.bg; ctx.fill();
    circlePath(ctx, d.cx, d.cy, r * 0.13); ctx.fillStyle = pickC(P.disc, di); ctx.fill();
  }

  /* 2 — VORTEX: dot grid (far) grows into scales (near), then a spiral
     vortex of overlapping crescent scales around a large background hole. */
  function drawVortex(ctx, F, P, S, rng, d, prm) {
    var cell = F.short / prm.density * 1.12 * prm.scaleF;
    var sw = Math.max(0.6, prm.stroke * (S / 1024));
    var holeR = d.r * 0.44, outerR = d.r * 1.04;
    var fi = 0, di = 0;
    ctx.lineWidth = sw; ctx.strokeStyle = P.stroke;
    var nx = Math.ceil(F.w / cell) + 2;
    var ny = Math.ceil(F.h / (cell * 0.86)) + 2;
    for (var gy = -1; gy < ny; gy++) {
      for (var gx = -1; gx < nx; gx++) {
        var x = F.x + gx * cell + ((gy % 2) ? cell * 0.5 : 0) + prm.phaseX * cell;
        var y = F.y + gy * cell * 0.86 + prm.phaseY * cell;
        var dist = Math.hypot(x - d.cx, y - d.cy);
        if (dist < outerR * 0.92) continue;
        var t = Math.min(1, Math.max(0, (outerR * 1.55 - dist) / (outerR * 0.63)));
        var rad = cell * (0.30 + 0.34 * t);
        circlePath(ctx, x, y, rad);
        ctx.fillStyle = pickC(P.field, fi++); ctx.fill();
        if (t > 0.45) ctx.stroke();
      }
    }
    /* vortex rings of crescent scales, outer first */
    var ringStep = cell * 0.52;
    var spin = prm.variation / 100 * 1.4 * prm.twistDir * (0.6 + prm.warp);
    for (var rr = outerR; rr > holeR * 0.9; rr -= ringStep) {
      var ringIdx = Math.round((outerR - rr) / ringStep);
      var count = Math.max(6, Math.floor((Math.PI * 2 * rr) / (cell * 0.92)));
      var pr = rr * 0.34 + cell * 0.30;
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + ringIdx * (0.42 + spin * 0.35) + prm.rotation;
        circlePath(ctx, d.cx + Math.cos(a) * rr, d.cy + Math.sin(a) * rr, pr);
        ctx.fillStyle = pickC(P.disc, di++); ctx.fill();
        ctx.lineWidth = sw; ctx.strokeStyle = P.stroke; ctx.stroke();
      }
    }
    /* the background hole */
    circlePath(ctx, d.cx, d.cy, holeR); ctx.fillStyle = P.bg; ctx.fill();
  }

  /* 3 — PILL BARS: segmented vertical pills in alternating columns,
     dots in the gaps; redrawn clipped inside the disc with the colour
     cycle shifted, so the disc zone reads differently. Column/segment
     counts scale with each axis so pill size stays true. */
  function drawPillLayer(ctx, F, S, prm, pillColors, pillStart, dotColors, dotStart, segPhase) {
    var cols = Math.max(4, Math.round(prm.density * F.w / F.short));
    var colW = F.w / cols;
    var segs = Math.max(3, Math.round(prm.density * 0.45 * F.h / F.short));
    var period = F.h / segs;
    var gap = (F.short * 0.014 + prm.stroke * (S / 1024) * 1.6) * prm.scaleF;
    var pillW = Math.min(colW * 0.82, colW * 0.54 * prm.scaleF);
    var idx = pillStart;
    for (var c = 0; c < cols; c++) {
      var cx = F.x + (c + 0.5) * colW;
      var off = (c % 2) * period * 0.5 + segPhase * period;
      for (var k = -1; k <= segs; k++) {
        var y0 = F.y + k * period + off + gap / 2;
        rrPath(ctx, cx - pillW / 2, y0, pillW, period - gap, pillW / 2);
        ctx.fillStyle = pickC(pillColors, idx++); ctx.fill();
      }
    }
    var dr = colW * 0.17, di = dotStart;
    for (var c2 = 1; c2 < cols; c2++) {
      for (var k2 = 0; k2 <= segs; k2++) {
        circlePath(ctx, F.x + c2 * colW + prm.phaseX * colW * 0.5, F.y + k2 * period, dr);
        ctx.fillStyle = pickC(dotColors, di++); ctx.fill();
      }
    }
  }
  function drawPill(ctx, F, P, S, rng, d, prm) {
    drawPillLayer(ctx, F, S, prm, P.field, 0, P.disc, 0, prm.phaseY);
    ctx.save();
    circlePath(ctx, d.cx, d.cy, d.r); ctx.clip();
    /* the disc layer's segment phase is shifted by the rotation, so the
       pills inside the disc visibly misalign with the field's pills */
    drawPillLayer(ctx, F, S, prm, P.disc, 0, P.field, 0, prm.phaseY + prm.rotation / (Math.PI * 2));
    ctx.restore();
  }

  /* 4 — ZIGZAG RINGS: concentric stepped rings around the disc centre;
     the same rings redrawn inside the disc with the shifted cycle. */
  function zigRingPath(ctx, cx, cy, r, step, rot) {
    var teeth = Math.max(5, Math.round(r / step * 1.6));
    var seg = 200;
    ctx.beginPath();
    for (var i = 0; i <= seg; i++) {
      var th = (i / seg) * Math.PI * 2;
      var frac = ((th / (Math.PI * 2)) * teeth + rot) % 1;
      var tri = frac < 0.5 ? frac * 2 : 2 - frac * 2;
      var rad = r + (tri - 0.5) * step * 1.05;
      var x = cx + Math.cos(th) * rad, y = cy + Math.sin(th) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function drawZigzagPass(ctx, F, d, prm, colors, rot) {
    var step = F.short / (prm.density * 1.15) * prm.scaleF;
    var maxR = Math.hypot(Math.max(d.cx - F.x, F.x + F.w - d.cx),
                          Math.max(d.cy - F.y, F.y + F.h - d.cy)) + step * 2;
    var idx = 0, ci = 0;
    for (var r = maxR - prm.phaseX * step; r > step * 0.4; r -= step, idx++) {
      if (idx % 2 === 0) {
        zigRingPath(ctx, d.cx, d.cy, r, step, rot);
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      }
    }
  }
  function drawZigzag(ctx, F, P, S, rng, d, prm) {
    var rot = ((prm.variation / 100) * 0.9 + rng() * 0.15) * prm.twistDir + prm.rotation / (Math.PI * 2);
    drawZigzagPass(ctx, F, d, prm, P.field, rot);
    ctx.save();
    circlePath(ctx, d.cx, d.cy, d.r); ctx.clip();
    drawZigzagPass(ctx, F, d, prm, P.disc, rot + prm.phaseY * 0.5);
    ctx.restore();
  }

  /* 5 — LENS COLUMNS: vesica lenses in columns, exponentially finer
     left -> right; an elliptical disc zone re-colours the lenses inside.
     Column widths start from the short edge and decay across the full
     width; lens height follows the field height. */
  function lensPath(ctx, cx, cy, w, h) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - h / 2);
    ctx.quadraticCurveTo(cx + w / 2, cy, cx, cy + h / 2);
    ctx.quadraticCurveTo(cx - w / 2, cy, cx, cy - h / 2);
    ctx.closePath();
  }
  function drawLensLayer(ctx, F, prm, colors, xOffFrac, yOffFrac) {
    var baseW = F.short * 2.3 / prm.density * prm.scaleF;
    var decay = 0.93 - prm.variation / 100 * 0.07 - prm.warp * 0.06;
    var x = F.x - baseW * 0.18 + xOffFrac * baseW, w = baseW, colIdx = 0, ci = 0;
    while (x < F.x + F.w && w > F.short * 0.0035) {
      var h = Math.min(F.h * 1.02, Math.max(F.h * 0.055, w * 6.2));
      var off = (colIdx % 2) * h * 0.5 + yOffFrac * h;
      ctx.fillStyle = pickC(colors, ci++);
      for (var y = F.y - h + off; y < F.y + F.h + h; y += h) {
        lensPath(ctx, x + w / 2, y + h / 2, w * 0.94, h * 0.995);
        ctx.fill();
      }
      x += w; w *= decay; colIdx++;
    }
  }
  function drawLens(ctx, F, P, S, rng, d, prm) {
    drawLensLayer(ctx, F, prm, P.field, prm.phaseX, prm.phaseY);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(d.cx, d.cy, d.r * 1.22, d.r * 0.90, 0, 0, Math.PI * 2); ctx.clip();
    /* disc layer phase-shifted by the rotation, so its lenses sit
       visibly offset from the field's lenses inside the ellipse */
    drawLensLayer(ctx, F, prm, P.disc, prm.phaseX + prm.rotation / (Math.PI * 2), prm.phaseY + 0.5);
    ctx.restore();
  }

  /* 6 — TRIANGLES: half-square grid whose diagonals follow the diamond
     geometry around the centre; a diamond mask flips the middle to the
     shifted colour cycle, leaving background diamond holes. Cell counts
     adapt per axis so cells stay near-square. */
  function drawTriPass(ctx, F, prm, colors, ox, oy) {
    var n0 = Math.max(4, Math.round(prm.density * 0.78));
    var nx = Math.max(4, Math.round(n0 * F.w / F.short));
    var ny = Math.max(4, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var midx = (nx - 1) / 2, midy = (ny - 1) / 2;
    var ci = 0;
    var ccx = F.x + F.w / 2 + ox, ccy = F.y + F.h / 2 + oy;
    for (var gy = 0; gy < ny; gy++) {
      for (var gx = 0; gx < nx; gx++) {
        var cdx = gx - midx, cdy = gy - midy;
        var ring = Math.max(Math.abs(cdx), Math.abs(cdy));
        var x = F.x + gx * sx, y = F.y + gy * sy;
        var TL = [x, y], TR = [x + sx, y], BL = [x, y + sy], BR = [x + sx, y + sy];
        var tris;
        if (cdx * cdy > 0) tris = [[TL, TR, BL], [TR, BR, BL]];      /* TR-BL diagonal */
        else               tris = [[TL, TR, BR], [TL, BL, BR]];      /* TL-BR diagonal */
        var d0 = Math.hypot((tris[0][0][0] + tris[0][1][0] + tris[0][2][0]) / 3 - ccx,
                            (tris[0][0][1] + tris[0][1][1] + tris[0][2][1]) / 3 - ccy);
        var d1 = Math.hypot((tris[1][0][0] + tris[1][1][0] + tris[1][2][0]) / 3 - ccx,
                            (tris[1][0][1] + tris[1][1][1] + tris[1][2][1]) / 3 - ccy);
        var pickNear = (Math.round(ring) % 2 === 0);
        var t = (pickNear ? (d0 <= d1 ? tris[0] : tris[1]) : (d0 <= d1 ? tris[1] : tris[0]));
        if (cdx === 0 && cdy === 0) t = tris[0];
        ctx.beginPath();
        ctx.moveTo(t[0][0], t[0][1]); ctx.lineTo(t[1][0], t[1][1]); ctx.lineTo(t[2][0], t[2][1]);
        ctx.closePath();
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      }
    }
  }
  function drawTriangles(ctx, F, P, S, rng, d, prm) {
    var tn = Math.max(4, Math.round(prm.density * 0.78)), ts = F.short / tn;
    drawTriPass(ctx, F, prm, P.field, 0, 0);
    var hd = d.r * 1.38 * prm.scaleF;
    var mcx = d.cx + (prm.phaseX - 0.5) * ts, mcy = d.cy + (prm.phaseY - 0.5) * ts;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(mcx, mcy - hd); ctx.lineTo(mcx + hd, mcy);
    ctx.lineTo(mcx, mcy + hd); ctx.lineTo(mcx - hd, mcy);
    ctx.closePath(); ctx.clip();
    /* inside the diamond the diagonal geometry is re-centred by the
       phase, so the disc zone's triangles break differently */
    drawTriPass(ctx, F, prm, P.disc, (prm.phaseX - 0.5) * 2 * ts, (prm.phaseY - 0.5) * 2 * ts);
    ctx.restore();
    /* solid heart diamond, tilted by the rotation, scaled by scaleF */
    var ha = Math.sin(prm.rotation) * 0.35, hs = ts * 0.52 * prm.scaleF;
    ctx.beginPath();
    for (var q = 0; q < 4; q++) {
      var qa = ha - Math.PI / 2 + q * Math.PI / 2;
      var qx = d.cx + Math.cos(qa) * hs, qy = d.cy + Math.sin(qa) * hs;
      if (q === 0) ctx.moveTo(qx, qy); else ctx.lineTo(qx, qy);
    }
    ctx.closePath(); ctx.fillStyle = pickC(P.disc, Math.floor(P.disc.length / 2)); ctx.fill();
  }

  /* 7 — WARPED GRID: checker field pushed through a fisheye + swirl
     warp centred on the disc; cells inside the disc take the shifted
     colour cycle, the rest cycle through the field colours. The warp
     space extends per axis (u/v ranges follow the aspect) and cell
     counts adapt so cells stay near-square. */
  function drawWarped(ctx, F, P, S, rng, d, prm) {
    var N0 = Math.max(10, Math.round(prm.density * 1.7 / prm.scaleF));
    var Nx = Math.max(6, Math.round(N0 * F.w / F.short));
    var Ny = Math.max(6, Math.round(N0 * F.h / F.short));
    var ax = F.w / F.short, ay = F.h / F.short;
    var fx = ((d.cx - F.x) / F.w * 2 - 1) * ax + (prm.phaseX - 0.5) * 0.3;
    var fy = ((d.cy - F.y) / F.h * 2 - 1) * ay + (prm.phaseY - 0.5) * 0.3;
    var swirl = prm.variation / 100 * 1.15 * prm.twistDir * (0.4 + prm.warp * 1.2);
    function warp(u, v) {
      var px = u - fx, py = v - fy;
      var r = Math.hypot(px, py);
      var th = Math.atan2(py, px) + prm.rotation * 0.35 + swirl * Math.max(0, 1 - r / 1.6);
      var r2 = Math.pow(r, 0.60) * 1.12;
      return [fx + Math.cos(th) * r2, fy + Math.sin(th) * r2];
    }
    function toPx(p) {
      return [F.x + (p[0] / ax + 1) / 2 * F.w, F.y + (p[1] / ay + 1) / 2 * F.h];
    }
    var fi = 0, di = 0;
    for (var gy = 0; gy < Ny; gy++) {
      for (var gx = 0; gx < Nx; gx++) {
        var u0 = -ax + 2 * ax * gx / Nx, u1 = -ax + 2 * ax * (gx + 1) / Nx;
        var v0 = -ay + 2 * ay * gy / Ny, v1 = -ay + 2 * ay * (gy + 1) / Ny;
        var corners = [toPx(warp(u0, v0)), toPx(warp(u1, v0)),
                       toPx(warp(u1, v1)), toPx(warp(u0, v1))];
        var cp = toPx(warp((u0 + u1) / 2, (v0 + v1) / 2));
        var checker = ((gx + gy) % 2 === 0);
        var inside = inDisc(cp[0], cp[1], d);
        var col = null;
        if (checker) col = inside ? pickC(P.disc, di++) : pickC(P.field, fi++);
        else if (inside && rng() < 0.30) col = pickC(P.disc, di++); /* sparse flecks inside the tunnel */
        if (!col) continue;
        ctx.beginPath();
        ctx.moveTo(corners[0][0], corners[0][1]);
        ctx.lineTo(corners[1][0], corners[1][1]);
        ctx.lineTo(corners[2][0], corners[2][1]);
        ctx.lineTo(corners[3][0], corners[3][1]);
        ctx.closePath();
        ctx.fillStyle = col; ctx.fill();
        ctx.lineWidth = 1; ctx.strokeStyle = col; ctx.stroke();
      }
    }
  }

  /* ---------- optical-illusion families (added 6 Dec 2026) ----------
     Same DNA: generative field filling the frame, redrawn inside the
     disc with the shifted colour cycle and a phase offset, so the disc
     zone re-colours/misaligns. Every element cycles through the colour
     list, so all palette colours appear in both zones. Variation axes:
     prm.warp (0-1 illusion strength), prm.twistDir (+/-1), prm.variant
     (0-2 shape variant), phase/rotation/scaleF as before. Element
     counts are bounded (density-driven, per-axis) for 4K performance. */
  function discOverlay(ctx, d, fn) {
    ctx.save();
    circlePath(ctx, d.cx, d.cy, d.r); ctx.clip();
    fn();
    ctx.restore();
  }
  function line(ctx, x0, y0, x1, y1, w, col) {
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
  }

  /* 8 — CAFÉ WALL: offset brick rows with mortar gaps; straight rows
     look slanted. Brick width/row offset/mortar vary; variant = brick
     corner radius (square / soft / pill). */
  function cafePass(ctx, F, P, S, prm, colors, phase) {
    var rows = Math.max(5, Math.round(prm.density * 0.62 * F.h / F.short));
    var rowH = F.h / rows;
    var brickW = rowH * (1.7 + prm.warp * 1.1) * prm.scaleF;
    var mortar = Math.max(1, rowH * (0.05 + prm.stroke * 0.02));
    var rad = prm.variant === 0 ? 0 : (prm.variant === 1 ? rowH * 0.14 : rowH * 0.42);
    var ci = 0;
    for (var r = -1; r <= rows; r++) {
      var y = F.y + r * rowH + phase * rowH;
      var off = ((r % 2 + 2) % 2) * brickW * (0.32 + prm.warp * 0.3) + prm.phaseX * brickW;
      for (var x = F.x - brickW + off; x < F.x + F.w; x += brickW) {
        rrPath(ctx, x + mortar / 2, y + mortar / 2, brickW - mortar, rowH - mortar, rad);
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      }
    }
  }
  function drawCafeWall(ctx, F, P, S, rng, d, prm) {
    cafePass(ctx, F, P, S, prm, P.field, prm.phaseY);
    discOverlay(ctx, d, function () { cafePass(ctx, F, P, S, prm, P.disc, prm.phaseY + 0.5); });
  }

  /* 9 — HERMANN GRID: colour squares separated by background streets,
     scintillating dots at the intersections (variant: dot / ring /
     diamond). Street width and dot size vary with warp. */
  function hermannPass(ctx, F, P, S, prm, colors, phase) {
    var n0 = Math.max(5, Math.round(prm.density * 0.58));
    var nx = Math.max(4, Math.round(n0 * F.w / F.short));
    var ny = Math.max(4, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var street = Math.min(sx, sy) * (0.14 + prm.warp * 0.16);
    var ci = 0, gx, gy;
    for (gy = 0; gy < ny; gy++) for (gx = 0; gx < nx; gx++) {
      var x = F.x + gx * sx + street / 2 + (phase - 0.5) * street;
      var y = F.y + gy * sy + street / 2;
      ctx.fillStyle = pickC(colors, ci++);
      ctx.fillRect(x, y, sx - street, sy - street);
    }
    var dr = street * (0.30 + prm.warp * 0.22);
    for (gy = 1; gy < ny; gy++) for (gx = 1; gx < nx; gx++) {
      var cx = F.x + gx * sx + (phase - 0.5) * street, cy = F.y + gy * sy;
      ctx.fillStyle = pickC(colors, ci++);
      if (prm.variant === 1) {
        circlePath(ctx, cx, cy, dr); ctx.fill();
        circlePath(ctx, cx, cy, dr * 0.45); ctx.fillStyle = P.bg; ctx.fill();
      } else if (prm.variant === 2) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - dr); ctx.lineTo(cx + dr, cy);
        ctx.lineTo(cx, cy + dr); ctx.lineTo(cx - dr, cy);
        ctx.closePath(); ctx.fill();
      } else { circlePath(ctx, cx, cy, dr); ctx.fill(); }
    }
  }
  function drawHermann(ctx, F, P, S, rng, d, prm) {
    hermannPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { hermannPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5); });
  }

  /* 10 — FRASER SPIRAL: concentric rings of twisted arc segments read
     as a spiral that is not there. Segment tilt/twist direction, ring
     spacing and segment length vary. Rings centred on the disc. */
  function fraserPass(ctx, F, P, S, prm, colors, phase) {
    var step = F.short / (prm.density * 0.95) * prm.scaleF;
    var maxR = Math.hypot(Math.max(d0x(F, prm), F.x + F.w - d0x(F, prm)),
                          Math.max(d0y(F, prm), F.y + F.h - d0y(F, prm))) + step;
    var cx = d0x(F, prm), cy = d0y(F, prm);
    var ci = 0, ring = 0;
    for (var r = step * 0.8; r < maxR; r += step, ring++) {
      var count = Math.max(8, Math.floor(Math.PI * 2 * r / (step * (1.5 + prm.warp))));
      var tilt = (0.35 + prm.warp * 0.45) * prm.twistDir;
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + ring * 0.22 * prm.twistDir + phase;
        var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        var segL = step * (0.85 + prm.variant * 0.22);
        var ta = a + Math.PI / 2 + tilt;
        line(ctx, x - Math.cos(ta) * segL / 2, y - Math.sin(ta) * segL / 2,
             x + Math.cos(ta) * segL / 2, y + Math.sin(ta) * segL / 2,
             step * 0.42, pickC(colors, ci++));
      }
    }
    circlePath(ctx, cx, cy, step * 0.34); ctx.fillStyle = pickC(colors, ci); ctx.fill();
  }
  function d0x(F, prm) { return F.x + F.w * prm.discX; }
  function d0y(F, prm) { return F.y + F.h * prm.discY; }
  function drawFraser(ctx, F, P, S, rng, d, prm) {
    fraserPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { fraserPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.35 * prm.twistDir); });
  }

  /* 11 — PERIPHERAL DRIFT: grid of segmented ring clusters that seem
     to move in peripheral vision. Segment count, ring count (variant)
     and rotation step vary; cluster counts adapt per axis. */
  function driftPass(ctx, F, P, S, prm, colors, phase) {
    var n0 = Math.max(3, Math.round(prm.density * 0.34));
    var nx = Math.max(3, Math.round(n0 * F.w / F.short));
    var ny = Math.max(3, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var R = Math.min(sx, sy) * 0.46 * prm.scaleF;
    var rings = 2 + prm.variant;
    var ci = 0;
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      var cx = F.x + (gx + 0.5) * sx, cy = F.y + (gy + 0.5) * sy;
      for (var ring = 0; ring < rings; ring++) {
        var rr = R * (1 - ring * 0.30);
        var segs = 10 + Math.round(prm.warp * 8) + ring * 2;
        for (var i = 0; i < segs; i++) {
          var a0 = (i / segs) * Math.PI * 2 + ring * (0.5 + prm.warp) * prm.twistDir + phase;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, a0, a0 + (Math.PI * 2 / segs) * 0.72);
          ctx.lineWidth = R * 0.20; ctx.strokeStyle = pickC(colors, ci++); ctx.stroke();
        }
      }
      circlePath(ctx, cx, cy, R * 0.10); ctx.fillStyle = pickC(colors, ci++); ctx.fill();
    }
  }
  function drawDrift(ctx, F, P, S, rng, d, prm) {
    driftPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { driftPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.6 * prm.twistDir); });
  }

  /* 12 — MOIRÉ: two interference systems (variant: offset concentric
     rings / crossed line gratings / ring + grating). Offset and angle
     vary with warp/rotation; line counts bounded. */
  function moirePass(ctx, F, P, S, prm, colors, phase) {
    var step = F.short / (prm.density * 1.55) * prm.scaleF;
    var lw = Math.max(1, step * (0.22 + prm.stroke * 0.05));
    var ci = 0;
    var cx = d0x(F, prm), cy = d0y(F, prm);
    var maxR = Math.hypot(F.w, F.h) * 0.62;
    function rings(ox, oy) {
      for (var r = step; r < maxR; r += step) {
        circlePath(ctx, cx + ox, cy + oy, r);
        ctx.lineWidth = lw; ctx.strokeStyle = pickC(colors, ci++); ctx.stroke();
      }
    }
    function grating(angle, off) {
      var diag = Math.hypot(F.w, F.h);
      var ux = Math.cos(angle), uy = Math.sin(angle);
      for (var t = -diag / 2 + off; t < diag / 2; t += step) {
        var mx = F.x + F.w / 2 - uy * t, my = F.y + F.h / 2 + ux * t;
        line(ctx, mx - ux * diag / 2, my - uy * diag / 2,
             mx + ux * diag / 2, my + uy * diag / 2, lw, pickC(colors, ci++));
      }
    }
    var off = F.short * (0.05 + prm.warp * 0.13) * prm.twistDir;
    if (prm.variant === 0) { rings(-off, 0); rings(off, off * 0.4); }
    else if (prm.variant === 1) {
      grating(prm.rotation + phase, 0);
      grating(prm.rotation + phase + 0.10 + prm.warp * 0.30, step * 0.5);
    } else { rings(0, 0); grating(prm.rotation + phase, step * 0.5); }
  }
  function drawMoire(ctx, F, P, S, rng, d, prm) {
    moirePass(ctx, F, P, S, prm, P.field, 0);
    discOverlay(ctx, d, function () { moirePass(ctx, F, P, S, prm, P.disc, 0.07 * prm.twistDir); });
  }

  /* 13 — HERING LINES: radiating lines make two straight parallel
     bars look bowed. Ray count, bar orientation (variant: vertical /
     horizontal / diagonal pair) and bar spacing vary. */
  function heringPass(ctx, F, P, S, prm, colors, phase) {
    var cx = d0x(F, prm), cy = d0y(F, prm);
    var rays = Math.round(prm.density * (2.2 + prm.warp * 1.6));
    var diag = Math.hypot(F.w, F.h);
    var ci = 0;
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2 + phase;
      line(ctx, cx, cy, cx + Math.cos(a) * diag * 0.6, cy + Math.sin(a) * diag * 0.6,
           Math.max(1, F.short * 0.004 * prm.stroke), pickC(colors, ci++));
    }
    var gap = F.short * (0.13 + prm.warp * 0.10);
    var bw = F.short * 0.016 * prm.scaleF;
    var ang = prm.variant === 0 ? 0 : (prm.variant === 1 ? Math.PI / 2 : prm.rotation);
    var ux = Math.cos(ang), uy = Math.sin(ang);
    for (var s = -1; s <= 1; s += 2) {
      var mx = cx - uy * gap * s, my = cy + ux * gap * s;
      line(ctx, mx - ux * diag * 0.55, my - uy * diag * 0.55,
           mx + ux * diag * 0.55, my + uy * diag * 0.55, bw, P.bg);
      line(ctx, mx - ux * diag * 0.55, my - uy * diag * 0.55,
           mx + ux * diag * 0.55, my + uy * diag * 0.55, bw * 0.45, pickC(colors, ci++));
    }
    circlePath(ctx, cx, cy, F.short * 0.022); ctx.fillStyle = pickC(colors, ci); ctx.fill();
  }
  function drawHering(ctx, F, P, S, rng, d, prm) {
    heringPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { heringPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.12 * prm.twistDir); });
  }

  /* 14 — ZÖLLNER LINES: parallel lines with alternating short cross
     hatches look tilted. Line angle, hatch angle/length (warp) and
     variant (hatches one side / both / chevron) vary. */
  function zollnerPass(ctx, F, P, S, prm, colors, phase) {
    var step = F.short / (prm.density * 0.72) * prm.scaleF;
    var diag = Math.hypot(F.w, F.h);
    var ang = prm.rotation + phase;
    var ux = Math.cos(ang), uy = Math.sin(ang);
    var lw = Math.max(1.2, step * 0.10 * prm.stroke * 0.7);
    var ci = 0, row = 0;
    for (var t = -diag / 2; t < diag / 2; t += step, row++) {
      var mx = F.x + F.w / 2 - uy * t, my = F.y + F.h / 2 + ux * t;
      line(ctx, mx - ux * diag / 2, my - uy * diag / 2,
           mx + ux * diag / 2, my + uy * diag / 2, lw, pickC(colors, ci++));
      var hatchA = ang + (0.55 + prm.warp * 0.5) * (row % 2 ? 1 : -1) * prm.twistDir;
      var hx = Math.cos(hatchA), hy = Math.sin(hatchA);
      var hl = step * (0.34 + prm.warp * 0.22);
      for (var u = -diag / 2; u < diag / 2; u += step * 0.9) {
        var px = mx + ux * u, py = my + uy * u;
        if (px < F.x - step || px > F.x + F.w + step || py < F.y - step || py > F.y + F.h + step) continue;
        var s0 = prm.variant === 0 ? 0 : -hl / 2;
        line(ctx, px + hx * s0, py + hy * s0, px + hx * (s0 + hl), py + hy * (s0 + hl),
             lw * 0.8, pickC(colors, ci++));
        if (prm.variant === 2)
          line(ctx, px - hx * s0, py - hy * s0, px - hx * (s0 + hl), py - hy * (s0 + hl),
               lw * 0.8, pickC(colors, ci++));
      }
    }
  }
  function drawZollner(ctx, F, P, S, rng, d, prm) {
    zollnerPass(ctx, F, P, S, prm, P.field, 0);
    discOverlay(ctx, d, function () { zollnerPass(ctx, F, P, S, prm, P.disc, 0.05 * prm.twistDir); });
  }

  /* 15 — EBBINGHAUS: equal centre circles look different sizes inside
     rings of large vs small neighbours. Cluster grid adapts per axis;
     neighbour size ratio (warp) and count (variant) vary. */
  function ebbingPass(ctx, F, P, S, prm, colors, phase) {
    var n0 = Math.max(3, Math.round(prm.density * 0.30));
    var nx = Math.max(3, Math.round(n0 * F.w / F.short));
    var ny = Math.max(3, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var cell = Math.min(sx, sy);
    var centreR = cell * 0.13 * prm.scaleF;
    var neigh = 5 + prm.variant;
    var ci = 0;
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      var cx = F.x + (gx + 0.5) * sx, cy = F.y + (gy + 0.5) * sy;
      var big = ((gx + gy) % 2 === 0);
      var nr = centreR * (big ? (1.7 + prm.warp * 0.9) : (0.45 + prm.warp * 0.2));
      var orbit = centreR + nr + cell * 0.045;
      for (var i = 0; i < neigh; i++) {
        var a = (i / neigh) * Math.PI * 2 + phase + (big ? 0 : 0.4) * prm.twistDir;
        circlePath(ctx, cx + Math.cos(a) * orbit, cy + Math.sin(a) * orbit, nr);
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      }
      circlePath(ctx, cx, cy, centreR);
      ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      circlePath(ctx, cx, cy, centreR * 0.4);
      ctx.fillStyle = P.bg; ctx.fill();
    }
  }
  function drawEbbinghaus(ctx, F, P, S, rng, d, prm) {
    ebbingPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { ebbingPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.5 * prm.twistDir); });
  }

  /* 16 — PONZO: equal bars between converging lines look different
     lengths. Convergence point, bar count and orientation (variant:
     vertical/horizontal/diagonal) vary; bars span the field. */
  function ponzoPass(ctx, F, P, S, prm, colors, phase) {
    var cx = F.x + F.w / 2, cy = F.y + F.h / 2;
    var ang = prm.variant === 0 ? -Math.PI / 2
            : (prm.variant === 1 ? 0 : prm.rotation);
    var ux = Math.cos(ang), uy = Math.sin(ang);       /* toward vanishing point */
    var vx = -uy, vy = ux;                            /* across */
    var reach = Math.hypot(F.w, F.h) * 0.62;
    var spread = F.short * (0.30 + prm.warp * 0.22);
    var ci = 0, s;
    for (s = -1; s <= 1; s += 2) {
      line(ctx, cx - ux * reach + vx * spread * s, cy - uy * reach + vy * spread * s,
           cx + ux * reach + vx * spread * 0.06 * s, cy + uy * reach + vy * spread * 0.06 * s,
           Math.max(1.2, F.short * 0.006 * prm.stroke), pickC(colors, ci++));
    }
    /* inner converging pair for depth */
    for (s = -1; s <= 1; s += 2) {
      line(ctx, cx - ux * reach + vx * spread * 0.45 * s, cy - uy * reach + vy * spread * 0.45 * s,
           cx + ux * reach + vx * spread * 0.03 * s, cy + uy * reach + vy * spread * 0.03 * s,
           Math.max(1, F.short * 0.0035 * prm.stroke), pickC(colors, ci++));
    }
    var bars = Math.max(4, Math.round(prm.density * 0.42));
    var barLen = F.short * (0.34 + prm.warp * 0.14) * prm.scaleF;
    var bw = F.short * 0.020 * prm.scaleF;
    for (var i = 0; i < bars; i++) {
      var t = -0.42 + (i / Math.max(1, bars - 1)) * 0.84 + (phase - 0.5) * 0.05;
      var mx = cx + ux * reach * t * 1.15, my = cy + uy * reach * t * 1.15;
      line(ctx, mx - vx * barLen / 2, my - vy * barLen / 2,
           mx + vx * barLen / 2, my + vy * barLen / 2, bw, pickC(colors, ci++));
      circlePath(ctx, mx, my, bw * 0.55); ctx.fillStyle = P.bg; ctx.fill();
    }
  }
  function drawPonzo(ctx, F, P, S, rng, d, prm) {
    ponzoPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { ponzoPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5); });
  }

  /* 17 — ORBISON CHECKER: checker squares over radiating lines look
     warped/tilted. Square tilt alternates; ray density and tilt
     (warp) vary; variant = square / diamond / rounded cells. */
  function orbisonPass(ctx, F, P, S, prm, colors, phase) {
    var cx = d0x(F, prm), cy = d0y(F, prm);
    var diag = Math.hypot(F.w, F.h);
    var ci = 0;
    var rays = Math.round(prm.density * 2.6);
    for (var i = 0; i < rays; i++) {
      var a = (i / rays) * Math.PI * 2 + phase;
      line(ctx, cx, cy, cx + Math.cos(a) * diag * 0.6, cy + Math.sin(a) * diag * 0.6,
           Math.max(1, F.short * 0.0035 * prm.stroke), pickC(colors, ci++));
    }
    var n0 = Math.max(5, Math.round(prm.density * 0.52));
    var nx = Math.max(4, Math.round(n0 * F.w / F.short));
    var ny = Math.max(4, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var cell = Math.min(sx, sy);
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      if ((gx + gy) % 2) continue;
      var x = F.x + (gx + 0.5) * sx, y = F.y + (gy + 0.5) * sy;
      var tilt = ((gx % 2) ? 1 : -1) * (0.10 + prm.warp * 0.22) * prm.twistDir;
      var hs = cell * 0.40 * prm.scaleF;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt + (prm.variant === 1 ? Math.PI / 4 : 0));
      ctx.fillStyle = pickC(colors, ci++);
      if (prm.variant === 2) { rrPath(ctx, -hs, -hs, hs * 2, hs * 2, hs * 0.45); ctx.fill(); }
      else ctx.fillRect(-hs, -hs, hs * 2, hs * 2);
      ctx.restore();
    }
  }
  function drawOrbison(ctx, F, P, S, rng, d, prm) {
    orbisonPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { orbisonPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.1 * prm.twistDir); });
  }

  /* 18 — KANIZSA CONTOUR: pac-man inducers imply bright shapes that
     are not drawn. Inducer grid adapts per axis; wedge angle (warp)
     and implied shape orientation (variant) vary. */
  function kanizsaPass(ctx, F, P, S, prm, colors, phase) {
    var n0 = Math.max(3, Math.round(prm.density * 0.34));
    var nx = Math.max(3, Math.round(n0 * F.w / F.short));
    var ny = Math.max(3, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var R = Math.min(sx, sy) * 0.40 * prm.scaleF;
    var wedge = 0.55 + prm.warp * 0.55;
    var ci = 0;
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      var cx = F.x + (gx + 0.5) * sx, cy = F.y + (gy + 0.5) * sy;
      /* wedge faces the implied shape centre of each 2x2 block */
      var bx = (gx % 2) ? -1 : 1, by = (gy % 2) ? -1 : 1;
      var face = Math.atan2(by, bx) + phase * 0.15 * prm.twistDir +
                 (prm.variant === 2 ? Math.PI / 4 : 0);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, R, face + wedge / 2, face - wedge / 2 + Math.PI * 2);
      ctx.closePath();
      ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      if (prm.variant === 1) {
        circlePath(ctx, cx, cy, R * 0.16); ctx.fillStyle = P.bg; ctx.fill();
      }
    }
  }
  function drawKanizsa(ctx, F, P, S, rng, d, prm) {
    kanizsaPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { kanizsaPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 1); });
  }

  /* 19 — PINNA RINGS: concentric rings of tilted diamonds/squares
     seem to rotate against each other. Tilt alternates per ring;
     ring spacing, tilt (warp) and cell shape (variant) vary. */
  function pinnaPass(ctx, F, P, S, prm, colors, phase) {
    var cx = d0x(F, prm), cy = d0y(F, prm);
    var step = F.short / (prm.density * 0.85) * prm.scaleF;
    var maxR = Math.hypot(Math.max(cx - F.x, F.x + F.w - cx),
                          Math.max(cy - F.y, F.y + F.h - cy)) + step;
    var ci = 0, ring = 0;
    for (var r = step * 0.9; r < maxR; r += step, ring++) {
      var count = Math.max(8, Math.floor(Math.PI * 2 * r / (step * 1.05)));
      var tilt = (ring % 2 ? 1 : -1) * (0.35 + prm.warp * 0.4) * prm.twistDir;
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2 + ring * 0.18 + phase;
        var x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        var hs = step * 0.34;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a + tilt);
        ctx.fillStyle = pickC(colors, ci++);
        if (prm.variant === 0) ctx.fillRect(-hs, -hs * 0.62, hs * 2, hs * 1.24);
        else if (prm.variant === 1) {
          ctx.beginPath();
          ctx.moveTo(0, -hs); ctx.lineTo(hs, 0); ctx.lineTo(0, hs); ctx.lineTo(-hs, 0);
          ctx.closePath(); ctx.fill();
        } else { circlePath(ctx, 0, 0, hs * 0.8); ctx.fill(); }
        ctx.restore();
      }
    }
    circlePath(ctx, cx, cy, step * 0.30); ctx.fillStyle = pickC(colors, ci); ctx.fill();
  }
  function drawPinna(ctx, F, P, S, rng, d, prm) {
    pinnaPass(ctx, F, P, S, prm, P.field, prm.rotation);
    discOverlay(ctx, d, function () { pinnaPass(ctx, F, P, S, prm, P.disc, prm.rotation + 0.3 * prm.twistDir); });
  }

  /* ---------- reference-image patterns (added 6 Dec 2026) ----------
     From the user's five reference images. Same DNA as the rest:
     generative field filling the frame, redrawn inside the disc with
     the shifted colour cycle + phase offset. Every element cycles
     through the colour list, so all palette colours appear in both
     zones. Variation axes: prm.warp, prm.twistDir, prm.variant,
     phase/rotation/scaleF as before. */

  /* 20 — ECLIPSE DISCS: grid of dark discs, each with an offset accent
     crescent; the crescent direction sweeps across the field, and a
     seeded central block of discs is fully accent-coloured. */
  function eclipsePass(ctx, F, P, S, prm, colors, phase, rng) {
    var n0 = Math.max(6, Math.round(prm.density * 0.62));
    var nx = Math.max(6, Math.round(n0 * F.w / F.short));
    var ny = Math.max(6, Math.round(n0 * F.h / F.short));
    var sx = F.w / nx, sy = F.h / ny;
    var cell = Math.min(sx, sy);
    var r = cell * 0.42 * prm.scaleF;
    var ci = 0;
    /* seeded central block of fully-accent discs */
    var bw = 2 + Math.floor(rng() * 2), bh = 2;
    var bx0 = Math.max(1, Math.floor(nx * (0.30 + prm.phaseX * 0.28)) - Math.floor(bw / 2));
    var by0 = Math.max(1, Math.floor(ny * (0.22 + prm.phaseY * 0.28)) - 1);
    var baseAng = prm.rotation + phase;
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      var cx = F.x + (gx + 0.5) * sx, cy = F.y + (gy + 0.5) * sy;
      var inBlock = gx >= bx0 && gx < bx0 + bw && gy >= by0 && gy < by0 + bh;
      if (inBlock) {
        circlePath(ctx, cx, cy, r * 1.04);
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
        continue;
      }
      var ang = baseAng + ((gx / nx) + (gy / ny)) * (0.5 + prm.warp * 1.3) * prm.twistDir;
      var ox = Math.cos(ang) * r * 0.24, oy = Math.sin(ang) * r * 0.24;
      circlePath(ctx, cx + ox, cy + oy, r);
      ctx.fillStyle = pickC(colors, ci + 1); ctx.fill();
      circlePath(ctx, cx, cy, r);
      ctx.fillStyle = pickC(colors, ci); ctx.fill();
      ci += 2;
    }
  }
  function drawEclipse(ctx, F, P, S, rng, d, prm) {
    eclipsePass(ctx, F, P, S, prm, P.field, prm.phaseX, rng);
    discOverlay(ctx, d, function () { eclipsePass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5, rng); });
  }

  /* 21 — NESTED DIAMONDS: tiled cells of concentric diamond outlines;
     one seeded cell is drawn entirely in a single accent colour. */
  function nestedPass(ctx, F, P, S, prm, colors, phase) {
    var n0 = Math.max(2, Math.round(prm.density * 0.26));
    var nx = Math.max(2, Math.round(n0 * F.w / F.short));
    var ny = Math.max(2, Math.round(n0 * F.h / F.short));
    var cw = F.w / nx, ch = F.h / ny;
    var rings = 7 + prm.variant * 2;
    var ax = Math.floor((0.15 + prm.phaseX * 0.7) * nx);
    var ay = Math.floor((0.15 + prm.phaseY * 0.7) * ny);
    var lw = Math.max(1, Math.min(cw, ch) * 0.028 * prm.stroke);
    var ci = 0;
    for (var gy = 0; gy < ny; gy++) for (var gx = 0; gx < nx; gx++) {
      var cx = F.x + (gx + 0.5) * cw, cy = F.y + (gy + 0.5) * ch;
      var accent = (gx === ax && gy === ay);
      for (var k = 1; k <= rings; k++) {
        var t = k / rings;
        var rx = cw * 0.48 * Math.pow(t, 1 + prm.warp * 0.5);
        var ry = ch * 0.48 * Math.pow(t, 1 + prm.warp * 0.5);
        ctx.beginPath();
        ctx.moveTo(cx, cy - ry); ctx.lineTo(cx + rx, cy);
        ctx.lineTo(cx, cy + ry); ctx.lineTo(cx - rx, cy);
        ctx.closePath();
        ctx.lineWidth = lw;
        ctx.strokeStyle = accent ? pickC(colors, 1) : pickC(colors, ci++);
        ctx.stroke();
      }
    }
  }
  function drawNested(ctx, F, P, S, rng, d, prm) {
    nestedPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { nestedPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5); });
  }

  /* 22 — ISOMETRIC COLUMNS: diamond tops at seeded heights with thin
     verticals dropping to the field base; a few small accent diamonds
     sit mid-column. */
  function columnsPass(ctx, F, P, S, prm, colors, phase, rng) {
    var cols = Math.max(6, Math.round(prm.density * 0.85 * F.w / F.short));
    var colW = F.w / cols;
    var ci = 0;
    /* darkest field colour as the column line ink */
    var ink = colors[0];
    for (var i = 0; i < colors.length; i++) if (lumOf(colors[i]) < lumOf(ink)) ink = colors[i];
    for (var c = 0; c < cols; c++) {
      var cx = F.x + (c + 0.5) * colW;
      var topY = F.y + F.h * (0.04 + rng() * 0.42) + phase * F.h * 0.05;
      var rx = colW * (0.36 + rng() * 0.14) * prm.scaleF;
      var ry = rx * 0.5;
      line(ctx, cx - rx, topY, cx - rx, F.y + F.h, Math.max(1, colW * 0.03), ink);
      line(ctx, cx + rx, topY, cx + rx, F.y + F.h, Math.max(1, colW * 0.03), ink);
      ctx.beginPath();
      ctx.moveTo(cx, topY - ry); ctx.lineTo(cx + rx, topY);
      ctx.lineTo(cx, topY + ry); ctx.lineTo(cx - rx, topY);
      ctx.closePath();
      ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      if (rng() < 0.30 + prm.warp * 0.25) {
        var my = topY + (F.y + F.h - topY) * (0.35 + rng() * 0.4);
        var mr = rx * (0.28 + rng() * 0.2);
        ctx.beginPath();
        ctx.moveTo(cx, my - mr * 0.5); ctx.lineTo(cx + mr, my);
        ctx.lineTo(cx, my + mr * 0.5); ctx.lineTo(cx - mr, my);
        ctx.closePath();
        ctx.fillStyle = pickC(colors, ci++); ctx.fill();
      }
    }
  }
  function drawColumns(ctx, F, P, S, rng, d, prm) {
    columnsPass(ctx, F, P, S, prm, P.field, prm.phaseX, rng);
    discOverlay(ctx, d, function () { columnsPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5, rng); });
  }

  /* 23 — SUN DISC LINES: perspective lines bent between two opposite
     corners; a large solid sun disc sits over them, with the lines
     redrawn across it in the background colour. */
  function sunPass(ctx, F, P, S, prm, colors, phase) {
    var flip = prm.twistDir < 0;
    var ax = flip ? F.x + F.w : F.x, ay = F.y;
    var bx = flip ? F.x : F.x + F.w, by = F.y + F.h;
    var n = Math.max(10, Math.round(prm.density * 1.6));
    var lw = Math.max(1, F.short * 0.004 * prm.stroke);
    var ci = 0;
    function rays(cx0, cy0, ex, ey, over) {
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        var tx = ex[0] + (ex[1] - ex[0]) * t, ty = ey[0] + (ey[1] - ey[0]) * t;
        var mx = cx0 + (tx - cx0) * 0.5 + (phase - 0.5) * F.short * 0.12;
        var my = cy0 + (ty - cy0) * 0.5 + (phase - 0.5) * F.short * 0.12;
        ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(mx, my); ctx.lineTo(tx, ty);
        ctx.lineWidth = lw; ctx.strokeStyle = over ? P.bg : pickC(colors, ci++); ctx.stroke();
      }
    }
    rays(ax, ay, [bx, F.x + F.w], [by, F.y], false);
    rays(bx, by, [F.x, ax], [F.y, F.y + F.h], false);
    var sunX = F.x + F.w * prm.discX, sunY = F.y + F.h * prm.discY;
    var sunR = F.short * (0.24 + prm.warp * 0.12) * prm.scaleF;
    circlePath(ctx, sunX, sunY, sunR);
    ctx.fillStyle = pickC(colors, 2); ctx.fill();
    ctx.save();
    circlePath(ctx, sunX, sunY, sunR); ctx.clip();
    rays(ax, ay, [bx, F.x + F.w], [by, F.y], true);
    rays(bx, by, [F.x, ax], [F.y, F.y + F.h], true);
    ctx.restore();
  }
  function drawSunDisc(ctx, F, P, S, rng, d, prm) {
    sunPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { sunPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5); });
  }

  /* 24 — CHEVRON LINES: stacked parallel chevrons whose lengths form
     a pointed silhouette; apex drifts down the field with warp. */
  function chevronPass(ctx, F, P, S, prm, colors, phase) {
    var rows = Math.max(8, Math.round(prm.density * 1.05 * F.h / F.short));
    var rowH = F.h / rows;
    var dir = prm.twistDir;
    var ci = 0;
    for (var r = 0; r < rows; r++) {
      var y = F.y + (r + 0.5) * rowH;
      var prof = Math.sin(Math.PI * (r + 0.5) / rows);
      var len = F.w * (0.12 + 0.78 * prof) * prm.scaleF;
      var apexX = F.x + F.w * 0.5 + dir * (F.w * 0.18 * (0.3 + prm.warp * 0.7) * Math.sin(r * 0.35 + phase * 6));
      var armH = rowH * (1.1 + prm.warp * 0.8);
      var parallels = 2 + (prm.variant % 2);
      for (var p = 0; p < parallels; p++) {
        var off = (p - (parallels - 1) / 2) * rowH * 0.34;
        var lw = Math.max(1, rowH * 0.09 * prm.stroke);
        ctx.beginPath();
        ctx.moveTo(apexX - dir * len, y - armH + off);
        ctx.lineTo(apexX, y + off);
        ctx.lineTo(apexX - dir * len, y + armH + off);
        ctx.lineWidth = lw; ctx.strokeStyle = pickC(colors, ci++); ctx.stroke();
      }
    }
  }
  function drawChevron(ctx, F, P, S, rng, d, prm) {
    chevronPass(ctx, F, P, S, prm, P.field, prm.phaseX);
    discOverlay(ctx, d, function () { chevronPass(ctx, F, P, S, prm, P.disc, prm.phaseX + 0.5); });
  }

  var DRAW = { scales: drawScales, vortex: drawVortex, pill: drawPill, zigzag: drawZigzag,
               lens: drawLens, triangles: drawTriangles, warped: drawWarped,
               cafewall: drawCafeWall, hermann: drawHermann, fraser: drawFraser,
               drift: drawDrift, moire: drawMoire, hering: drawHering,
               zollner: drawZollner, ebbinghaus: drawEbbinghaus, ponzo: drawPonzo,
               orbison: drawOrbison, kanizsa: drawKanizsa, pinna: drawPinna,
               eclipse: drawEclipse, nested: drawNested, columns: drawColumns,
               sundisc: drawSunDisc, chevron: drawChevron };

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['genesis'] = {
    id: 'genesis',
    name: 'Genesis',
    patterns: MODES.map(function (m) { return m.name; }),
    families: MODES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#D8CFA6', '#22221E', '#E8491D']; // original reference DNA fallback
      var paletteName = options.paletteName || 'Genesis Reference';

      /* Artwork parameters, drawn from the seeded rng in the original's
         ranges: pattern, density 10-22, disc 35-65% of the field,
         continuous centre/phase/rotation/scale, variation, grout stroke.
         Expansion axes (6 Dec 2026): warp 0-1 illusion strength, twist
         direction, colour-cycle inversion, shape variant 0-2. */
      var mode = MODES[Math.floor(rng() * MODES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var mi = 0; mi < MODES.length; mi++)
          if (MODES[mi].id === options.forcePattern) mode = MODES[mi];
      }
      var prm = {
        density: 10 + Math.floor(rng() * 13),
        discSize: 0.35 + rng() * 0.30,
        discX: 0.36 + rng() * 0.28,
        discY: 0.36 + rng() * 0.28,
        phaseX: rng(),
        phaseY: rng(),
        rotation: rng() * Math.PI * 2,
        scaleF: 0.88 + rng() * 0.24,
        variation: Math.floor(rng() * 71),
        stroke: 0.75 + rng() * 1.75,
        warp: rng(),
        twistDir: rng() < 0.5 ? -1 : 1,
        invert: rng() < 0.5,
        variant: Math.floor(rng() * 3)
      };
      var P = buildRoles(palette);
      if (prm.invert) { /* reverse cycle order in both zones */
        P.field = P.field.slice().reverse();
        P.disc = P.field.slice(1).concat(P.field.slice(0, 1));
      }

      var shortEdge = Math.min(width, height);
      var m = -shortEdge * 0.07; // full-bleed retrofit: field overscans every edge
      var F = { x: m, y: m, w: width - 2 * m, h: height - 2 * m };
      F.short = Math.min(F.w, F.h);
      var d = {
        cx: F.x + F.w * prm.discX,
        cy: F.y + F.h * prm.discY,
        r: F.short * prm.discSize / 2
      };

      ctx.fillStyle = P.bg; ctx.fillRect(0, 0, width, height);
      // Full-bleed ground: two opposite colour blocks in the field colours
      // farthest from the ground, behind the pattern (sparse optical
      // families still reach every edge; field families paint over them).
      (function () {
        var bgL = lumOf(P.bg);
        var ranked = P.field.slice().sort(function (x, y) {
          return Math.abs(lumOf(y) - bgL) - Math.abs(lumOf(x) - bgL);
        });
        var gbw = Math.max(width * 0.34, shortEdge * 0.46);
        var gbh = Math.max(height * 0.34, shortEdge * 0.40);
        ctx.fillStyle = ranked[0];
        if (prm.twistDir < 0) ctx.fillRect(0, height - gbh, gbw, gbh); else ctx.fillRect(0, 0, gbw, gbh);
        ctx.fillStyle = ranked[1] || ranked[0];
        if (prm.twistDir < 0) ctx.fillRect(width - gbw, 0, gbw, gbh); else ctx.fillRect(width - gbw, height - gbh, gbw, gbh);
      })();
      ctx.save();
      ctx.beginPath(); ctx.rect(F.x, F.y, F.w, F.h); ctx.clip();
      DRAW[mode.id](ctx, F, P, shortEdge, rng, d, prm);
      ctx.restore();
      // Printer's colour key (lab standard): every palette colour exact.
      (function () {
        var sw = Math.max(3, Math.round(shortEdge * 0.016)), gap = Math.max(2, Math.round(shortEdge * 0.008));
        var bo = Math.max(1, Math.round(shortEdge * 0.002));
        var kx = width - palette.length * (sw + gap) - Math.round(shortEdge * 0.02);
        var ky = height - sw - Math.round(shortEdge * 0.035);
        palette.forEach(function (c, idx) {
          ctx.fillStyle = P.field[0]; ctx.fillRect(kx + idx * (sw + gap) - bo, ky - bo, sw + 2 * bo, sw + 2 * bo);
          ctx.fillStyle = c; ctx.fillRect(kx + idx * (sw + gap), ky, sw, sw);
        });
      })();

      return {
        pattern: mode.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: mode.name },
          { name: 'Palette', value: paletteName },
          { name: 'Density', value: prm.density },
          { name: 'Disc %', value: Math.round(prm.discSize * 100) + '%' }
        ]
      };
    }
  };
})();
