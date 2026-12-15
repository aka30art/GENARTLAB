// QUASICRYSTAL — exact aperiodic Penrose tiling, GENARTLAB engine (15 Dec 2026).
//
// Fivefold symmetry without periodicity. Every tile comes from Robinson-triangle
// subdivision at the golden ratio phi: a decagonal wheel of 10 golden triangles
// (alternating mirror), a single golden/gnomon wedge, or an off-centre crop of
// the wheel is inflated by the standard rules —
//   colour 0 (golden triangle) A,B,C: P=A+(B-A)/phi -> (0,C,P,B), (1,P,C,A)
//   colour 1 (gnomon): Q=B+(A-B)/phi, R=B+(C-B)/phi -> (1,R,C,A), (1,Q,R,B), (0,R,Q,A)
// so the tiling is mathematically exact: no gaps, no overlaps, no fake pentagons.
// Families vary inflation depth (3-7, +1 on wide formats where the count allows),
// seed configuration, colouring law (tile type, orientation class, inflation
// ancestry / supertile, sector, distance rings) and overlay (matching-rule arcs,
// Ammann bars through tiling vertices in the five edge directions, highlighted
// sun/star vertices, supertile outlines, diffraction spots at exact vertices).
// Full-bleed: the patch is generated beyond all four edges and clipped by the
// frame itself — no margin, no border, no caption band. The rosette medallion
// overflows the short edges with a muted surrounding tiling filling the
// corners; the golden gnomon wedge is placed so the whole frame sits inside
// it. +-2 mono print grain over everything.
// All five palette colours are tile classes in every render. Seeded rng only.
// Traits (exactly 4): Family, Palette, Ground, Order (e.g. "Inflation 5 · 1,240 Tiles").
(function () {
  'use strict';
  var PHI = (1 + Math.sqrt(5)) / 2, TAU = Math.PI * 2, PI = Math.PI;
  // seed: wheel | medallion | offset | gnomon ; law: colouring law ; over: overlay
  var FAMILIES = [
    { id: 'kite-dart', name: 'Penrose Kite & Dart', seed: 'wheel', depth: 5, law: 'kite', over: 'arcs' },
    { id: 'rhombus-p3', name: 'Rhombus P3', seed: 'wheel', depth: 6, law: 'orient', over: 'rhombi' },
    { id: 'decagonal-rosette', name: 'Decagonal Rosette', seed: 'medallion', depth: 5, law: 'sector', over: 'arcs' },
    { id: 'inflation-i', name: 'Inflation I', seed: 'wheel', depth: 4, law: 'super', over: 'super' },
    { id: 'inflation-ii', name: 'Inflation II', seed: 'wheel', depth: 6, law: 'super', over: 'super2' },
    { id: 'inflation-iii', name: 'Inflation III', seed: 'wheel', depth: 7, law: 'orient', over: 'super' },
    { id: 'cartwheel', name: 'Cartwheel', seed: 'offset', depth: 6, law: 'rings', over: 'stars' },
    { id: 'sun-star', name: 'Sun & Star', seed: 'wheel', depth: 5, law: 'mirror', over: 'sunstar' },
    { id: 'ammann-bars', name: 'Ammann Bars', seed: 'wheel', depth: 6, law: 'typemirror', over: 'ammann' },
    { id: 'diffraction', name: 'Diffraction', seed: 'wheel', depth: 6, law: 'orient', over: 'diffraction' },
    { id: 'fivefold-field', name: 'Fivefold Field', seed: 'offset', depth: 7, law: 'orient', over: 'dots' },
    { id: 'golden-gnomon', name: 'Golden Gnomon', seed: 'gnomon', depth: 7, law: 'super', over: 'arcs' }
  ];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }

  /* ---------- exact Robinson-triangle subdivision ---------- */
  function seedTriangles(kind) {
    var tris = [], i, a, B, C;
    if (kind === 'gnomon') {
      // one golden gnomon: apex 108deg at origin, equal sides 1/phi, base 1
      var s = 1 / PHI;
      tris.push({ t: 1, ax: 0, ay: 0, bx: s * Math.cos(-54 * PI / 180), by: s * Math.sin(-54 * PI / 180), cx: s * Math.cos(54 * PI / 180), cy: s * Math.sin(54 * PI / 180), anc: 0, sup: 0 });
      return tris;
    }
    for (i = 0; i < 10; i++) { // decagonal wheel, alternating mirror (the sun/star centre)
      a = i * TAU / 10;
      B = [Math.cos(a), Math.sin(a)]; C = [Math.cos(a + TAU / 10), Math.sin(a + TAU / 10)];
      if (i % 2) { var tmp = B; B = C; C = tmp; }
      tris.push({ t: 0, ax: 0, ay: 0, bx: B[0], by: B[1], cx: C[0], cy: C[1], anc: i, sup: i });
    }
    return tris;
  }
  function subdivide(tris, depth) {
    var cur = tris, step, i, tr, out, px, py, qx, qy, rx, ry;
    for (step = 1; step <= depth; step++) {
      out = [];
      for (i = 0; i < cur.length; i++) {
        tr = cur[i];
        // supertile ancestry: ancestor two levels up (recorded when it is the parent)
        var sup = (step === depth - 1) ? i : tr.sup;
        if (tr.t === 0) {
          px = tr.ax + (tr.bx - tr.ax) / PHI; py = tr.ay + (tr.by - tr.ay) / PHI;
          out.push({ t: 0, ax: tr.cx, ay: tr.cy, bx: px, by: py, cx: tr.bx, cy: tr.by, anc: tr.anc, sup: sup });
          out.push({ t: 1, ax: px, ay: py, bx: tr.cx, by: tr.cy, cx: tr.ax, cy: tr.ay, anc: tr.anc, sup: sup });
        } else {
          qx = tr.bx + (tr.ax - tr.bx) / PHI; qy = tr.by + (tr.ay - tr.by) / PHI;
          rx = tr.bx + (tr.cx - tr.bx) / PHI; ry = tr.by + (tr.cy - tr.by) / PHI;
          out.push({ t: 1, ax: rx, ay: ry, bx: tr.cx, by: tr.cy, cx: tr.ax, cy: tr.ay, anc: tr.anc, sup: sup });
          out.push({ t: 1, ax: qx, ay: qy, bx: rx, by: ry, cx: tr.bx, cy: tr.by, anc: tr.anc, sup: sup });
          out.push({ t: 0, ax: rx, ay: ry, bx: qx, by: qy, cx: tr.ax, cy: tr.ay, anc: tr.anc, sup: sup });
        }
      }
      cur = out;
      if (cur.length > 20000) break; // hard cap, bounded ops at 4K
    }
    return cur;
  }

  /* ---------- print grain (bounded strips) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d32 = new Uint32Array(img.data.buffer), k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k++) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var v = d32[k], r = (v & 255) + n, g = ((v >> 8) & 255) + n, b = ((v >> 16) & 255) + n; d32[k] = 0xff000000 | ((b < 0 ? 0 : b > 255 ? 255 : b) << 16) | ((g < 0 ? 0 : g > 255 ? 255 : g) << 8) | (r < 0 ? 0 : r > 255 ? 255 : r); } } }
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f4efe4', '#1b1b1b', '#f2c230', '#d6432f', '#245b8f'];
    while (palette.length < 5) palette.push(palette[palette.length % Math.max(1, palette.length)]);
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j, k;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* colour roles */
    var rgb = palette.map(hexRgb), lums = rgb.map(lum);
    var byL = [0, 1, 2, 3, 4].sort(function (a, b) { return lums[a] - lums[b]; });
    var ink = palette[byL[0]], light = palette[byL[4]];
    var chromaIdx = [0, 1, 2, 3, 4].sort(function (a, b) { return sat(rgb[b]) - sat(rgb[a]); })
      .filter(function (x) { return x !== byL[0] && x !== byL[4]; })[0];
    if (chromaIdx == null) chromaIdx = byL[2];
    var groundKind, u = rng();
    if (fam.id === 'diffraction') groundKind = u < 0.85 ? 'Obsidian' : 'Chroma';
    else if (fam.seed === 'medallion') groundKind = u < 0.55 ? 'Paper' : 'Chroma';
    else groundKind = u < 0.38 ? 'Paper' : u < 0.72 ? 'Obsidian' : 'Chroma';
    var groundIdx = groundKind === 'Paper' ? byL[4] : groundKind === 'Obsidian' ? byL[0] : chromaIdx;
    var ground = palette[groundIdx];
    // seeded permutation: the five tile classes are the five palette colours
    var perm = [0, 1, 2, 3, 4];
    for (i = 4; i > 0; i--) { j = Math.floor(rng() * (i + 1)); k = perm[i]; perm[i] = perm[j]; perm[j] = k; }
    var classCol = perm.map(function (x) { return palette[x]; });
    var farIdx = [0, 1, 2, 3, 4].sort(function (a, b) { return cdist(rgb[b], rgb[groundIdx]) - cdist(rgb[a], rgb[groundIdx]); })[0];
    // overlay accent: most saturated mid colour — it must read against the
    // tiles themselves now the ground is no longer a visible margin
    var accent = palette[chromaIdx];
    // bar class (4) carries the colour furthest from the ground so the Ammann
    // bars read in every palette; the sun/kite centre carries the saturated
    // mid colour instead of a dark or pale blob
    if (fam.law === 'kite' || fam.law === 'mirror' || fam.law === 'typemirror') {
      var centreIdx = fam.law === 'typemirror' ? farIdx : chromaIdx;
      var ai = perm.indexOf(centreIdx); perm[ai] = perm[4]; perm[4] = centreIdx;
      classCol = perm.map(function (x) { return palette[x]; });
    }
    var hashOff = Math.floor(rng() * 5);
    function blendCol(c, target, t) {
      var cr = hexRgb(c), tr2 = hexRgb(target);
      return 'rgb(' + cr.map(function (val, ci) { return Math.round(tr2[ci] + (val - tr2[ci]) * t); }).join(',') + ')';
    }

    /* full-bleed frame: the tiling is clipped by the canvas edge itself */
    var pcx = W / 2, pcy = H / 2, aspect = Math.max(W, H) / S;
    var depth = fam.depth + ((aspect >= 1.45 && fam.depth <= 6 && fam.seed !== 'medallion') ? 1 : 0);
    if (fam.seed === 'gnomon') depth = aspect > 1.15 ? 10 : 9; // wedge scale is large; keep tile size even
    var rot = (fam.seed === 'wheel' || fam.seed === 'medallion')
      ? Math.floor(rng() * 10) * PI / 5 + rng.range(-0.03, 0.03)
      : rng() * TAU;

    /* patch placement (uniform scale only, never stretched, always past the edges) */
    var offX = 0, offY = 0, scale, bgScale = 0;
    if (fam.seed === 'medallion') {
      scale = S * 0.52; // rosette overflows the short edges; surround fills the rest
      bgScale = Math.hypot(W, H) / 2 * 1.08; // surrounding tiling past every corner
    } else if (fam.seed === 'gnomon') {
      // apex behind the near short edge, bisector along the long axis: the whole
      // frame sits inside the 108deg wedge, base beyond the far edge
      var horiz = W >= H, L = Math.max(W, H), dirSign = rng() < 0.5 ? 1 : -1;
      var aBack = S * 0.52, vOff = rng.range(-0.08, 0.08) * S;
      rot = (horiz ? (dirSign > 0 ? 0 : PI) : (dirSign > 0 ? PI / 2 : -PI / 2)) + rng.range(-0.05, 0.05);
      offX = horiz ? -dirSign * (L / 2 + aBack) : vOff;
      offY = horiz ? vOff : -dirSign * (L / 2 + aBack);
      scale = (L + aBack + S * 0.08) / 0.363; // base plane at 0.363*scale from apex
    } else {
      if (fam.seed === 'offset') {
        var oa = rng() * TAU, om = S * rng.range(0.16, 0.3);
        offX = Math.cos(oa) * om; offY = Math.sin(oa) * om;
      }
      var need = 0;
      [[0, 0], [W, 0], [0, H], [W, H]].forEach(function (c) {
        need = Math.max(need, Math.hypot(c[0] - (pcx + offX), c[1] - (pcy + offY)));
      });
      scale = need * 1.08; // decagon inradius 0.951*scale still covers every corner
    }
    var cosR = Math.cos(rot), sinR = Math.sin(rot);
    function TX(x, y) { return pcx + offX + (x * cosR - y * sinR) * scale; }
    function TY(x, y) { return pcy + offY + (x * sinR + y * cosR) * scale; }

    var tris = subdivide(seedTriangles(fam.seed === 'gnomon' ? 'gnomon' : 'wheel'), depth);
    var tileLeg = scale * Math.pow(PHI, -depth);

    /* transform, classify, cull to the frame (tiles past the edges are clipped) */
    function buildVis(trisList, txFn, tyFn, law) {
      var out = [];
      for (var ii = 0; ii < trisList.length; ii++) {
        var tr = trisList[ii];
        var x1 = txFn(tr.ax, tr.ay), y1 = tyFn(tr.ax, tr.ay), x2 = txFn(tr.bx, tr.by), y2 = tyFn(tr.bx, tr.by), x3 = txFn(tr.cx, tr.cy), y3 = tyFn(tr.cx, tr.cy);
        if (Math.max(x1, x2, x3) < 0 || Math.min(x1, x2, x3) > W || Math.max(y1, y2, y3) < 0 || Math.min(y1, y2, y3) > H) continue;
        var gx = (tr.ax + tr.bx + tr.cx) / 3, gy = (tr.ay + tr.by + tr.cy) / 3;
        var dist = Math.hypot(gx, gy);
        var mirror = ((tr.bx - tr.ax) * (tr.cy - tr.ay) - (tr.by - tr.ay) * (tr.cx - tr.ax)) > 0 ? 1 : 0;
        // orientation class: direction of the longest edge, 5 classes (multiples of 36deg)
        var e = [[tr.bx - tr.ax, tr.by - tr.ay], [tr.cx - tr.bx, tr.cy - tr.by], [tr.ax - tr.cx, tr.ay - tr.cy]], bi = 0, bl = -1;
        for (var jj = 0; jj < 3; jj++) { var el = e[jj][0] * e[jj][0] + e[jj][1] * e[jj][1]; if (el > bl) { bl = el; bi = jj; } }
        var ang = Math.atan2(e[bi][1], e[bi][0]); if (ang < 0) ang += PI;
        var orient = Math.round(ang / (PI / 5)) % 5;
        var cls;
        if (law === 'orient') cls = orient;
        else if (law === 'sector') cls = (tr.anc % 5 + (dist < 0.42 ? 0 : dist < 0.74 ? 1 : 2)) % 5; // sector, woven by radial band
        else if (law === 'rings') cls = Math.floor(dist / 0.072) % 5;
        else if (law === 'typemirror') cls = tr.t * 2 + mirror;
        else if (law === 'super') cls = (((tr.sup * 2654435761) >>> 0) + hashOff) % 5;
        // centre class: exactly the central 10 tiles at any depth (centroid
        // radius phi^-depth) — a fixed radius can contain no centroids at all
        else if (law === 'mirror' || law === 'kite') cls = dist < Math.pow(PHI, -depth) * 1.02 ? 4
          : law === 'mirror' ? tr.t * 2 + mirror : tr.t * 2 + (Math.floor(dist / 0.14) % 2);
        out.push({ x1: x1, y1: y1, x2: x2, y2: y2, x3: x3, y3: y3, t: tr.t, mirror: mirror, cls: cls, dist: dist,
          cx: (x1 + x2 + x3) / 3, cy: (y1 + y2 + y3) / 3, ax: tr.ax, ay: tr.ay, bx: tr.bx, by: tr.by, cxp: tr.cx, cyp: tr.cy });
      }
      return out;
    }
    var vis = buildVis(tris, TX, TY, fam.law);
    // colour-presence guarantee: every class must carry real tile area in the
    // artwork (no printer's key to fall back on). If a law ever leaves a class
    // rare or absent in the visible crop (hash/sector/ring edge cases), a
    // spread of tiles from plentiful classes is recoloured to it. Ammann
    // class 4 is carried by the bars themselves, diffraction by exact spots.
    (function () {
      var pool = fam.seed === 'medallion' ? vis.filter(function (v) { return v.dist <= 0.98; }) : vis;
      var counts = [0, 0, 0, 0, 0], need = Math.max(8, Math.floor(pool.length * 0.015));
      pool.forEach(function (v) { counts[v.cls]++; });
      for (var kk = 0; kk < 5; kk++) {
        if (counts[kk] >= need || (fam.law === 'typemirror' && kk === 4)) continue;
        var stride = Math.max(1, Math.floor(pool.length / (need * 3)));
        for (var ii = kk * 7 % stride; ii < pool.length && counts[kk] < need; ii += stride) {
          if (counts[pool[ii].cls] > need * 3) { counts[pool[ii].cls]--; pool[ii].cls = kk; counts[kk]++; }
        }
      }
    })();
    // rosette surround: same wheel, larger, orientation law, muted toward the ground
    var bgVis = null, tileCount = vis.length;
    if (fam.seed === 'medallion') {
      var bgDepth = depth + (bgScale / scale > 1.9 ? 2 : 1);
      var bgTris = subdivide(seedTriangles('wheel'), bgDepth);
      bgVis = buildVis(bgTris,
        function (x, y) { return pcx + (x * cosR - y * sinR) * bgScale; },
        function (x, y) { return pcy + (x * sinR + y * cosR) * bgScale; }, 'orient');
      tileCount = bgVis.length + vis.filter(function (v) { return v.dist <= 1; }).length;
    }

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ground base (diffraction field / rosette surround blend target), then
       the tiling clipped by the frame itself */
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    var panelBg = fam.over === 'diffraction' ? ink : ground;
    ctx.fillStyle = panelBg; ctx.fillRect(0, 0, W, H);

    function drawFills(list, cols) {
      for (var kk = 0; kk < 5; kk++) {
        ctx.beginPath();
        for (var ii = 0; ii < list.length; ii++) { var vv = list[ii]; if (vv.cls !== kk) continue; ctx.moveTo(vv.x1, vv.y1); ctx.lineTo(vv.x2, vv.y2); ctx.lineTo(vv.x3, vv.y3); ctx.closePath(); }
        ctx.fillStyle = cols[kk]; ctx.fill();
      }
    }
    function drawLeads(list, width, style, alpha) {
      ctx.beginPath();
      var seen = {}, qS2 = S * 0.0008;
      for (var ii = 0; ii < list.length; ii++) {
        var vv = list[ii];
        var ep = [[vv.x1, vv.y1, vv.x2, vv.y2], [vv.x2, vv.y2, vv.x3, vv.y3], [vv.x3, vv.y3, vv.x1, vv.y1]];
        for (var jj = 0; jj < 3; jj++) {
          var e1 = ep[jj], ka = Math.round(e1[0] / qS2) + ',' + Math.round(e1[1] / qS2), kb = Math.round(e1[2] / qS2) + ',' + Math.round(e1[3] / qS2);
          var ek = ka < kb ? ka + '|' + kb : kb + '|' + ka;
          if (seen[ek]) continue; seen[ek] = 1;
          ctx.moveTo(e1[0], e1[1]); ctx.lineTo(e1[2], e1[3]);
        }
      }
      ctx.globalAlpha = alpha; ctx.strokeStyle = style; ctx.lineWidth = width; ctx.stroke(); ctx.globalAlpha = 1;
    }

    var faint = fam.over === 'diffraction';
    // rosette surround first: muted orientation tiling to every corner
    if (bgVis) {
      drawFills(bgVis, classCol.map(function (c) { return blendCol(c, ground, 0.52); }));
      drawLeads(bgVis, Math.max(1, S * 0.0012), ink, 0.32);
      ctx.save(); // medallion disc clipped to its decagon, rim drawn after
      ctx.beginPath();
      for (i = 0; i <= 10; i++) { var ma0 = rot + i * TAU / 10; ctx[i ? 'lineTo' : 'moveTo'](pcx + scale * Math.cos(ma0), pcy + scale * Math.sin(ma0)); }
      ctx.closePath(); ctx.clip();
    }
    // tile fills, batched by class (diffraction colours pre-blended onto the dark
    // field so the fill stays opaque: same look, no full-frame alpha composite)
    var fillCol = faint ? classCol.map(function (c) { return blendCol(c, panelBg, 0.26); }) : classCol;
    var v;
    drawFills(vis, fillCol);
    // seeded speckle inside tiles
    var nDots = depth <= 5 ? 2 : 1;
    ctx.beginPath();
    for (i = 0; i < vis.length; i++) {
      v = vis[i];
      for (j = 0; j < nDots; j++) {
        var r1 = rng(), r2 = rng(); if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
        var dxp = v.x1 + (v.x2 - v.x1) * r1 + (v.x3 - v.x1) * r2, dyp = v.y1 + (v.y2 - v.y1) * r1 + (v.y3 - v.y1) * r2;
        ctx.rect(dxp, dyp, S * 0.0022, S * 0.0022);
      }
    }
    ctx.globalAlpha = faint ? 0.12 : 0.1; ctx.fillStyle = lum(hexRgb(panelBg)) > 118 ? ink : light; ctx.fill(); ctx.globalAlpha = 1;

    // lead lines: every tile edge, crisp (diffraction: pale connecting web)
    var leadW = clamp(tileLeg * 0.05, S * 0.0011, S * 0.0055);
    drawLeads(vis, faint ? leadW * 0.85 : leadW, faint ? light : ink, faint ? 0.38 : 1);

    /* unique vertices + degree (for stars / dots / diffraction / Ammann) */
    var needVerts = ['rhombi', 'ammann', 'diffraction', 'stars', 'sunstar', 'dots'].indexOf(fam.over) >= 0;
    var vmap = {}, verts = [];
    function addVert(x, y) {
      var key = Math.round(x / (S * 0.0008)) + ',' + Math.round(y / (S * 0.0008));
      var o = vmap[key]; if (!o) { o = { x: x, y: y, deg: 0 }; vmap[key] = o; verts.push(o); }
      o.deg++;
    }
    if (needVerts) for (i = 0; i < vis.length; i++) { v = vis[i]; addVert(v.x1, v.y1); addVert(v.x2, v.y2); addVert(v.x3, v.y3); }
    // vertices right up to (and just past) the frame, so overlays reach the edges
    var inPanel = verts.filter(function (o) { return o.x > -S * 0.03 && o.x < W + S * 0.03 && o.y > -S * 0.03 && o.y < H + S * 0.03; });

    /* overlays */
    if (fam.over === 'arcs' || fam.over === 'sunstar') {
      // matching-rule arcs: centred on the apex (vertex opposite the longest edge)
      ctx.beginPath();
      for (i = 0; i < vis.length; i++) {
        v = vis[i];
        var pts = [[v.x1, v.y1], [v.x2, v.y2], [v.x3, v.y3]], ds = [0, 0, 0];
        for (j = 0; j < 3; j++) { var a2 = pts[(j + 1) % 3], b2 = pts[(j + 2) % 3]; ds[j] = Math.hypot(a2[0] - b2[0], a2[1] - b2[1]); }
        var ap = ds[0] >= ds[1] && ds[0] >= ds[2] ? 0 : ds[1] >= ds[2] ? 1 : 2;
        var A = pts[ap], Bp = pts[(ap + 1) % 3], Cp = pts[(ap + 2) % 3];
        var rA = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]) * 0.44;
        var a0 = Math.atan2(Bp[1] - A[1], Bp[0] - A[0]), a1 = Math.atan2(Cp[1] - A[1], Cp[0] - A[0]);
        var sweep = a1 - a0; while (sweep > PI) sweep -= TAU; while (sweep < -PI) sweep += TAU;
        ctx.moveTo(A[0] + rA * Math.cos(a0), A[1] + rA * Math.sin(a0));
        ctx.arc(A[0], A[1], rA, a0, a0 + sweep, sweep < 0);
      }
      ctx.globalAlpha = 1; ctx.strokeStyle = accent; ctx.lineWidth = clamp(tileLeg * 0.034, S * 0.0012, S * 0.0032); ctx.stroke();
    }
    if (fam.over === 'super' || fam.over === 'super2') {
      // supertile outlines two levels up (the inflation hierarchy made visible)
      [depth - 2, depth - 1].forEach(function (lv, li) {
        if (li === 1 && fam.over !== 'super2') return;
        if (lv < 0) return;
        var sup = subdivide(seedTriangles(fam.seed === 'gnomon' ? 'gnomon' : 'wheel'), lv);
        ctx.beginPath();
        for (var q = 0; q < sup.length; q++) {
          var t2 = sup[q];
          ctx.moveTo(TX(t2.ax, t2.ay), TY(t2.ax, t2.ay)); ctx.lineTo(TX(t2.bx, t2.by), TY(t2.bx, t2.by)); ctx.lineTo(TX(t2.cx, t2.cy), TY(t2.cx, t2.cy)); ctx.closePath();
        }
        ctx.globalAlpha = li === 0 ? 1 : 0.55; ctx.strokeStyle = li === 0 ? ink : light;
        ctx.lineWidth = li === 0 ? S * 0.0045 : S * 0.002; ctx.stroke(); ctx.globalAlpha = 1;
      });
    }
    if (fam.over === 'rhombi') {
      // thick/thin rhombus outlines seated on high-degree vertices, edges on the
      // five directions, spread across the whole frame (not clustered centrally)
      var hubCand = inPanel.filter(function (o) { return o.deg >= 7; })
        .sort(function (a, b) { return (b.deg - a.deg) || (Math.hypot(a.x - pcx, a.y - pcy) - Math.hypot(b.x - pcx, b.y - pcy)); });
      var hubs = [];
      [S * 0.17, S * 0.1].forEach(function (minSep) {
        hubCand.forEach(function (o) {
          if (hubs.length >= 16 || hubs.indexOf(o) >= 0) return;
          for (var q = 0; q < hubs.length; q++) if (Math.hypot(hubs[q].x - o.x, hubs[q].y - o.y) < minSep) return;
          hubs.push(o);
        });
      });
      hubs.forEach(function (o, hi) {
        var a3 = rot + (hi % 5) * PI / 5, thin = hi % 2 === 0, spread = thin ? PI / 5 : 2 * PI / 5, L = tileLeg * 2.7;
        var ux = Math.cos(a3) * L, uy = Math.sin(a3) * L, vx2 = Math.cos(a3 + spread) * L, vy2 = Math.sin(a3 + spread) * L;
        ctx.beginPath();
        ctx.moveTo(o.x - (ux + vx2) / 2, o.y - (uy + vy2) / 2);
        ctx.lineTo(o.x + (ux - vx2) / 2, o.y + (uy - vy2) / 2);
        ctx.lineTo(o.x + (ux + vx2) / 2, o.y + (uy + vy2) / 2);
        ctx.lineTo(o.x + (-ux + vx2) / 2, o.y + (-uy + vy2) / 2);
        ctx.closePath();
        ctx.globalAlpha = 0.16; ctx.fillStyle = accent; ctx.fill();
        ctx.globalAlpha = 0.95; ctx.strokeStyle = accent; ctx.lineWidth = S * 0.0042; ctx.stroke();
        ctx.strokeStyle = ink; ctx.lineWidth = S * 0.0015; ctx.stroke(); ctx.globalAlpha = 1;
      });
    }
    if (fam.over === 'ammann') {
      // Ammann bars: five families of straight lines through tiling vertices,
      // along the five edge directions; spacing is the tiling's own (Fibonacci-like)
      var diag = Math.hypot(W, H);
      for (k = 0; k < 5; k++) {
        var ba = rot + k * PI / 5, bnx = -Math.sin(ba), bny = Math.cos(ba);
        var counts = {};
        inPanel.forEach(function (o) {
          var pr = ((o.x - pcx) * bnx + (o.y - pcy) * bny) / S;
          var key = Math.round(pr / 0.002); counts[key] = (counts[key] || 0) + 1;
        });
        var cand = Object.keys(counts).map(function (key) { return { pr: key * 0.002, n: counts[key] }; })
          .filter(function (c) { return c.n >= 4; }).sort(function (a, b) { return b.n - a.n; });
        var chosen = [];
        cand.forEach(function (c) {
          if (chosen.length >= 8) return;
          for (var q = 0; q < chosen.length; q++) if (Math.abs(chosen[q].pr - c.pr) < 0.065) return;
          chosen.push(c);
        });
        ctx.beginPath();
        chosen.forEach(function (c) {
          var cxp = pcx + bnx * c.pr * S, cyp = pcy + bny * c.pr * S;
          ctx.moveTo(cxp - Math.cos(ba) * diag / 2, cyp - Math.sin(ba) * diag / 2);
          ctx.lineTo(cxp + Math.cos(ba) * diag / 2, cyp + Math.sin(ba) * diag / 2);
        });
        // ink casing under an exact-colour core: the bar colour is a real
        // carrier of the fifth palette colour, not sub-pixel side bands
        ctx.globalAlpha = 1; ctx.strokeStyle = ink; ctx.lineWidth = S * 0.0105; ctx.stroke();
        ctx.strokeStyle = classCol[4]; ctx.lineWidth = S * 0.007; ctx.stroke();
      }
    }
    if (fam.over === 'diffraction') {
      // faint tiling + bright spots at exact vertices right to the edges,
      // intensity falloff, tenfold rings reaching past the corners
      var halfDiag = Math.hypot(W, H) / 2;
      [0.18, 0.36, 0.54, 0.72, 0.9].forEach(function (fr) {
        ctx.beginPath(); ctx.arc(pcx + offX, pcy + offY, S * fr, 0, TAU);
        ctx.globalAlpha = 0.15; ctx.strokeStyle = light; ctx.lineWidth = Math.max(1, S * 0.0014); ctx.stroke(); ctx.globalAlpha = 1;
      });
      inPanel.forEach(function (o) {
        o.rn = Math.hypot(o.x - (pcx + offX), o.y - (pcy + offY)) / halfDiag;
        o.rr = S * (0.0034 + 0.0115 * Math.exp(-1.9 * o.rn) * (0.5 + o.deg / 12));
        o.sk = Math.floor(o.rn * 6) % 5;
      });
      // spot colours ordered lightest-first so the centre reads brightest,
      // cycling outward like diffraction rings
      var spotCols = classCol.slice().sort(function (a, b) { return lum(hexRgb(b)) - lum(hexRgb(a)); });
      for (k = 0; k < 5; k++) {
        ctx.beginPath();
        inPanel.forEach(function (o) {
          if (o.sk !== k) return;
          ctx.moveTo(o.x + o.rr, o.y); ctx.arc(o.x, o.y, o.rr, 0, TAU);
        });
        ctx.globalAlpha = 1; ctx.fillStyle = spotCols[k]; ctx.fill(); // exact palette-colour cores
      }
      ctx.beginPath(); // halo on the strongest vertices
      inPanel.forEach(function (o) {
        if (o.deg < 8) return;
        var rr = S * (0.012 + 0.02 * Math.exp(-2.1 * o.rn));
        ctx.moveTo(o.x + rr, o.y); ctx.arc(o.x, o.y, rr, 0, TAU);
      });
      ctx.globalAlpha = 0.16; ctx.fillStyle = light; ctx.fill(); ctx.globalAlpha = 1;
    }
    if (fam.over === 'stars' || fam.over === 'sunstar' || fam.over === 'dots') {
      var minDeg = fam.over === 'dots' ? 8 : 7;
      var starCand = inPanel.filter(function (o) { return o.deg >= minDeg; })
        .sort(function (a, b) { return (b.deg - a.deg) || (Math.hypot(a.x - pcx, a.y - pcy) - Math.hypot(b.x - pcx, b.y - pcy)); });
      var stars = [], starMax = fam.over === 'dots' ? 60 : 20;
      [S * (fam.over === 'dots' ? 0.09 : 0.15), S * 0.06].forEach(function (minSep) {
        starCand.forEach(function (o) {
          if (stars.length >= starMax || stars.indexOf(o) >= 0) return;
          for (var q = 0; q < stars.length; q++) if (Math.hypot(stars[q].x - o.x, stars[q].y - o.y) < minSep) return;
          stars.push(o);
        });
      });
      stars.forEach(function (o) {
        var rr = fam.over === 'dots' ? S * 0.006 : S * 0.017;
        if (fam.over !== 'dots') {
          ctx.beginPath(); ctx.arc(o.x, o.y, rr, 0, TAU);
          ctx.globalAlpha = 0.95; ctx.strokeStyle = accent; ctx.lineWidth = S * 0.0032; ctx.stroke(); ctx.globalAlpha = 1;
        }
        ctx.beginPath(); ctx.arc(o.x, o.y, Math.max(1.5, rr * 0.34), 0, TAU);
        ctx.fillStyle = accent; ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0012); ctx.stroke();
      });
      if (fam.over === 'sunstar') { // the central sun, ringed
        ctx.beginPath(); ctx.arc(pcx + offX, pcy + offY, S * 0.055, 0, TAU);
        ctx.strokeStyle = accent; ctx.lineWidth = S * 0.004; ctx.stroke();
        ctx.beginPath(); ctx.arc(pcx + offX, pcy + offY, S * 0.012, 0, TAU);
        ctx.fillStyle = accent; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = S * 0.0016; ctx.stroke();
      }
    }
    if (fam.seed === 'medallion') { // decagon rim over the surround, clipped by the frame
      ctx.restore(); // pop the medallion clip
      ctx.beginPath();
      for (i = 0; i <= 10; i++) { var ma = rot + i * TAU / 10; ctx[i ? 'lineTo' : 'moveTo'](pcx + scale * 1.045 * Math.cos(ma), pcy + scale * 1.045 * Math.sin(ma)); }
      ctx.globalAlpha = 0.45; ctx.strokeStyle = accent; ctx.lineWidth = S * 0.002; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.beginPath();
      for (i = 0; i <= 10; i++) { ma = rot + i * TAU / 10; ctx[i ? 'lineTo' : 'moveTo'](pcx + scale * Math.cos(ma), pcy + scale * Math.sin(ma)); }
      ctx.strokeStyle = ink; ctx.lineWidth = S * 0.005; ctx.stroke();
      ctx.beginPath();
      for (i = 0; i <= 10; i++) { ma = rot + i * TAU / 10; ctx[i ? 'lineTo' : 'moveTo'](pcx + scale * 0.965 * Math.cos(ma), pcy + scale * 0.965 * Math.sin(ma)); }
      ctx.globalAlpha = 0.8; ctx.strokeStyle = accent; ctx.lineWidth = S * 0.002; ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.restore(); // unclip frame
    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var order = 'Inflation ' + depth + ' \u00b7 ' + tileCount.toLocaleString('en-GB') + ' Tiles';
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      form: groundKind + ' Ground \u00b7 ' + order,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName },
        { name: 'Ground', value: groundKind + ' Ground' }, { name: 'Order', value: order }] };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['quasicrystal'] = {
    id: 'quasicrystal', name: 'QUASICRYSTAL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
