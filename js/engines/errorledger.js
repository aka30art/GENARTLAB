// ERRORLEDGER — pixel / dither engine for GENARTLAB (18 Dec 2026).
//
// Inspired by mankidev/codixel (MIT, github.com/mankidev/codixel), a pixel-art
// skill whose core lessons are: use dither ONLY where two colour bands meet
// (flat bands + a dither strip, never dither everywhere, never a smooth
// blur), shift hue along a ramp, give forms a selective outline with rim
// light on the lit side, and build from a field function mapped through a
// palette. Those PATTERNS are adopted here; the implementation is original
// (no codixel code or text copied) and combined with the classic dither
// canon: Bayer ordered matrices, Floyd-Steinberg and Atkinson error
// diffusion, halftone screens, pixel sorting and macroblock displacement.
//
// Every family computes a procedural luminance field on a coarse cell grid
// (one value per pixel-cell, codixel's field idea), then quantises it to the
// five palette colours sorted as a luminance ramp. Most families quantise as
// flat bands with a Bayer dither strip only near band boundaries, so the
// image stays crisp posterised pixel art instead of grainy mush. Cells are
// drawn as hard squares (halftone family: hard dots), scaled so the grid is
// ~84 cells on the short edge at any output size — the same artwork reads at
// phone width and at 4096. A one-cell perforated ledger margin (dark cells,
// light ticks, accent corners) frames every output like a print register.
//
// Distinct from PHOSPHOR (dotted point-cloud strands on black, channel split),
// GRID SIGNAL (signal/broadcast grid compositions), SPHERA (smooth tangent
// spheres with crescent bands) and OVERPRINT (riso intersection replay; its
// halftone family is an occluder construction, here the screen IS the image).
// Nothing else in the lab quantises a field through real dither algorithms.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): the cell grid
// covers the frame edge to edge in every family and ratio. All five palette
// colours appear in every render (field normalised across the full ramp,
// margin + colour key guarantee the extremes). Rare Ledger Error state (~5%):
// one vertical slice is offset and band-inverted, a torn page in the ledger.
// Seeded rng only, no Math.random, no ImageData, bounded ops at 4K
// (~84x150 cells worst case).
//
// Families (12): Bayer Cascade, Error Diffusion, Atkinson Drift, Halftone
// Screen, Pixel Sort Falls, Dither Monolith, Checker Interference, Glyph
// Rain, Threshold Landscape, Quantised Orbs, Scanline Static, Datamosh
// Blocks.
// Traits (exactly 4): Family, Palette, Grid (counted cells across x down),
// Density (mean quantised level % + mean quantisation error %, rare
// Ledger Error appended).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'bayer-cascade', name: 'Bayer Cascade' },
    { id: 'error-diffusion', name: 'Error Diffusion' },
    { id: 'atkinson-drift', name: 'Atkinson Drift' },
    { id: 'halftone-screen', name: 'Halftone Screen' },
    { id: 'pixel-sort-falls', name: 'Pixel Sort Falls' },
    { id: 'dither-monolith', name: 'Dither Monolith' },
    { id: 'checker-interference', name: 'Checker Interference' },
    { id: 'glyph-rain', name: 'Glyph Rain' },
    { id: 'threshold-landscape', name: 'Threshold Landscape' },
    { id: 'quantised-orbs', name: 'Quantised Orbs' },
    { id: 'scanline-static', name: 'Scanline Static' },
    { id: 'datamosh-blocks', name: 'Datamosh Blocks' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

  // Bayer ordered-dither matrices (classic recursive construction).
  var BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var BAYER8 = [];
  (function () {
    for (var y = 0; y < 8; y++) for (var x = 0; x < 8; x++) {
      var q = BAYER4[(y >> 1) * 4 + (x >> 1)] * 4 + BAYER4[(y & 1) * 4 + (x & 1)];
      BAYER8.push(q);
    }
  })();
  function bayer(x, y, big) {
    return big ? (BAYER8[(y & 7) * 8 + (x & 7)] + 0.5) / 64 : (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#101018', '#28418c', '#c33', '#e8a33d', '#f4efe2'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, x, y;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    // Palette ramp: five colours sorted dark -> light (codixel ramp idea;
    // hue shifts naturally along the palette's own luminance order).
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var ramp = cols.slice().sort(function (a, b) { return a.l - b.l; }).map(function (c) { return c.hex; });
    var accent = cols.slice().sort(function (a, b) { return b.s - a.s; })[0].hex;
    var ink = ramp[0], paper = ramp[4];

    var ledgerError = rng() < 0.05;

    // Cell grid: ~84 cells on the short edge, square cells, full coverage.
    var cell = Math.max(4, S / 84);
    var colsN = Math.ceil(W / cell), rowsN = Math.ceil(H / cell);
    cell = Math.max(W / colsN, H / rowsN);
    colsN = Math.ceil(W / cell); rowsN = Math.ceil(H / cell);
    var N = colsN * rowsN;
    var field = new Float32Array(N);      // luminance 0..1 per cell
    var level = new Int8Array(N);         // quantised ramp index 0..4
    var direct = null;                    // optional direct ramp index override (-1 = none)

    // Seeded field parameters (fixed draw order for every family).
    var p1 = rng.range(0, TAU), p2 = rng.range(0, TAU), p3 = rng.range(0, TAU);
    var fx = rng.range(1.2, 3.2), fy = rng.range(1.2, 3.2);
    var cx0 = rng.range(0.3, 0.7), cy0 = rng.range(0.3, 0.7);
    var warp = rng.range(0.4, 1.6);
    var seedA = Math.floor(rng() * 1e9), seedB = Math.floor(rng() * 1e9);

    function hash2(a, b, s) {
      var h = (a * 374761393 + b * 668265263 + s) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    function noise(u, v, s) { // value noise, bilinear, u/v in lattice units
      var iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
      var su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
      var a = hash2(iu, iv, s), b = hash2(iu + 1, iv, s), c = hash2(iu, iv + 1, s), d = hash2(iu + 1, iv + 1, s);
      return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
    }
    function fbm(u, v, s) {
      return 0.55 * noise(u, v, s) + 0.3 * noise(u * 2.13 + 7, v * 2.13 + 3, s + 101) + 0.15 * noise(u * 4.7 + 13, v * 4.7 + 9, s + 202);
    }

    // ---- field generators (u,v in 0..1 across frame; aspect-corrected ax,ay) ----
    var aspect = W / H;
    function baseField(kind) {
      for (y = 0; y < rowsN; y++) for (x = 0; x < colsN; x++) {
        var u = x / Math.max(1, colsN - 1), v = y / Math.max(1, rowsN - 1);
        var ax = (u - cx0) * (aspect > 1 ? aspect : 1), ay = (v - cy0) * (aspect > 1 ? 1 : 1 / aspect);
        var r = Math.sqrt(ax * ax + ay * ay), ang = Math.atan2(ay, ax);
        var val = 0;
        if (kind === 'cascade') {
          var terrace = Math.floor((v * 7 + Math.sin(u * 5 + p1) * 0.35));
          val = 1 - v * 0.85 + 0.28 * Math.sin((u * fx + terrace * 0.14) * TAU + p1) + 0.35 * fbm(u * 4, v * 4, seedA);
        } else if (kind === 'radial') {
          val = 1 - r * 1.5 + 0.45 * fbm(u * 5 + p1, v * 5, seedA) + 0.18 * Math.sin(ang * 3 + p2);
        } else if (kind === 'drift') {
          val = 0.5 + 0.55 * Math.sin((u * fx + warp * fbm(u * 3, v * 3, seedB)) * TAU + p1) * Math.cos((v * fy) * PI + p2) + 0.3 * fbm(u * 6, v * 6, seedA);
        } else if (kind === 'halftone') {
          val = 1 - r * 1.35 + 0.3 * Math.sin(u * TAU * 1.5 + p1) + 0.35 * fbm(u * 4, v * 4, seedA);
        } else if (kind === 'checker') {
          var s1 = Math.sin((u * 26 + v * 9) * PI + p1) > 0 ? 1 : 0;
          var s2 = Math.sin((u * 9 - v * 23) * PI + p2) > 0 ? 1 : 0;
          var ring = 0.5 + 0.5 * Math.sin(r * 34 - p3);
          val = (s1 ^ s2) * 0.55 + ring * 0.45 + 0.25 * fbm(u * 5, v * 5, seedA);
        } else if (kind === 'landscape') {
          var horizon = 0.42 + 0.1 * Math.sin(u * TAU * 0.8 + p1);
          if (v < horizon) { // sky bands + pixel sun
            var sd = Math.sqrt(Math.pow((u - cx0) * aspect, 2) + Math.pow(v - horizon + 0.16, 2));
            val = 0.55 + (horizon - v) * 0.9 + (sd < 0.13 ? 0.55 : 0) + 0.12 * fbm(u * 7, v * 7, seedA);
          } else { // ridged terrain falling to dark foreground
            var ridge = fbm(u * 6, 3.3, seedB) * 0.5 + fbm(u * 14, 8.1, seedA) * 0.2;
            var t = (v - horizon) / Math.max(0.01, 1 - horizon);
            var layer = Math.floor(t * 4 + ridge * 1.6); // stepped ridge layers
            val = 0.7 - layer * 0.22 + ridge * 0.26 + 0.24 * noise(u * 26, v * 26, seedA);
          }
        } else if (kind === 'orbs') {
          val = 0.02 + 0.2 * fbm(u * 4, v * 4, seedA) + 0.08 * (1 - v); // dithered room
          var orbs = [[cx0, cy0, 0.36], [clamp(cx0 - 0.36, 0.18, 0.82), clamp(cy0 + 0.34, 0.2, 0.8), 0.19], [clamp(cx0 + 0.38, 0.18, 0.82), clamp(cy0 - 0.34, 0.2, 0.8), 0.15], [clamp(cx0 + 0.36, 0.18, 0.82), clamp(cy0 + 0.38, 0.2, 0.82), 0.11]];
          for (var oi = 0; oi < orbs.length; oi++) {
            var o = orbs[oi], dx = (u - o[0]) * (aspect > 1 ? aspect : 1), dy = (v - o[1]) * (aspect > 1 ? 1 : 1 / aspect);
            var d2 = (dx * dx + dy * dy) / (o[2] * o[2]);
            if (d2 < 1) {
              var nz = Math.sqrt(1 - d2);
              var lam = clamp((-dx / o[2]) * -0.55 + (-dy / o[2]) * -0.45 + nz * 0.72, 0, 1); // lit upper-left
              val = Math.max(val, 0.15 + lam * 0.95);
            }
          }
        } else { // generic flowing field
          val = 0.5 + 0.4 * Math.sin((u * fx + v * fy) * TAU + warp * fbm(u * 3, v * 3, seedB) * 4 + p1) + 0.35 * fbm(u * 5, v * 5, seedA);
        }
        field[y * colsN + x] = val;
      }
      // Normalise across the full ramp so all five colours are earned.
      var mn = 1e9, mx = -1e9;
      for (i = 0; i < N; i++) { if (field[i] < mn) mn = field[i]; if (field[i] > mx) mx = field[i]; }
      var span = Math.max(1e-6, mx - mn);
      for (i = 0; i < N; i++) field[i] = (field[i] - mn) / span;
    }

    // ---- quantisers ----
    var errSum = 0;
    function quantiseBands(stripWidth, big) {
      // Codixel rule: flat bands; Bayer dither only in a strip where bands meet.
      for (y = 0; y < rowsN; y++) for (x = 0; x < colsN; x++) {
        var idx = y * colsN + x, t = clamp(field[idx], 0, 1) * 4;
        var lo = Math.min(3, Math.floor(t)), frac = t - lo;
        var lv;
        if (frac < 0.5 - stripWidth) lv = lo;
        else if (frac > 0.5 + stripWidth) lv = lo + 1;
        else lv = (frac - (0.5 - stripWidth)) / (2 * stripWidth) > bayer(x, y, big) ? lo + 1 : lo;
        if (t >= 4) lv = 4;
        level[idx] = lv;
        errSum += Math.abs(field[idx] - lv / 4);
      }
    }
    function quantiseDiffuse(atkinson) {
      var work = new Float32Array(field);
      for (y = 0; y < rowsN; y++) for (x = 0; x < colsN; x++) {
        var idx = y * colsN + x, old = clamp(work[idx], 0, 1);
        var lv = Math.round(old * 4), e = old - lv / 4;
        level[idx] = lv; errSum += Math.abs(e);
        if (atkinson) { // Atkinson: 6 neighbours, 1/8 each (2/8 of error discarded)
          var taps = [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]];
          for (var ti = 0; ti < 6; ti++) {
            var nx = x + taps[ti][0], ny = y + taps[ti][1];
            if (nx >= 0 && nx < colsN && ny < rowsN) work[ny * colsN + nx] += e / 8;
          }
        } else { // Floyd-Steinberg: 7/16 3/16 5/16 1/16
          if (x + 1 < colsN) work[idx + 1] += e * 7 / 16;
          if (y + 1 < rowsN) {
            if (x > 0) work[idx + colsN - 1] += e * 3 / 16;
            work[idx + colsN] += e * 5 / 16;
            if (x + 1 < colsN) work[idx + colsN + 1] += e * 1 / 16;
          }
        }
      }
    }

    // ---- family construction ----
    var halftoneDots = false;
    if (fam.id === 'bayer-cascade') { baseField('cascade'); quantiseBands(0.3, true); }
    else if (fam.id === 'error-diffusion') { baseField('radial'); quantiseDiffuse(false); }
    else if (fam.id === 'atkinson-drift') { baseField('drift'); quantiseDiffuse(true); }
    else if (fam.id === 'halftone-screen') { baseField('halftone'); halftoneDots = true; quantiseBands(0.22, false); }
    else if (fam.id === 'checker-interference') { baseField('checker'); quantiseBands(0.18, false); }
    else if (fam.id === 'threshold-landscape') { baseField('landscape'); quantiseBands(0.16, false); }
    else if (fam.id === 'quantised-orbs') { baseField('orbs'); quantiseBands(0.14, false); }
    else if (fam.id === 'pixel-sort-falls') {
      baseField('radial');
      // Sort each column segment (between seeded thresholds) by luminance:
      // bright cells cascade to the top of each fall, dark pool below.
      for (x = 0; x < colsN; x++) {
        var y0 = 0;
        while (y0 < rowsN) {
          var len = 8 + Math.floor(hash2(x, y0, seedA) * rowsN * 0.55);
          var y1 = Math.min(rowsN, y0 + len), seg = [];
          for (y = y0; y < y1; y++) seg.push(field[y * colsN + x]);
          seg.sort(function (a, b) { return b - a; });
          for (y = y0; y < y1; y++) field[y * colsN + x] = seg[y - y0];
          y0 = y1;
        }
      }
      quantiseBands(0.1, false);
    } else if (fam.id === 'dither-monolith') {
      baseField('cascade'); // banded sky
      // Stepped slab silhouette with selective outline + rim light (codixel selout).
      direct = new Int8Array(N).fill(-1);
      var mw = rng.range(0.34, 0.5), mh = rng.range(0.55, 0.78);
      var mx0 = (1 - mw) / 2 + rng.range(-0.06, 0.06), my0 = 1 - mh;
      for (y = 0; y < rowsN; y++) for (x = 0; x < colsN; x++) {
        var u = x / colsN, v = y / rowsN, idx = y * colsN + x;
        var step = Math.floor(v * 9) * 0.012; // slab widens in steps toward base
        var inside = u > mx0 - step && u < mx0 + mw + step && v > my0;
        if (inside) {
          var shade = clamp(0.75 - (u - mx0) / mw * 0.7 - (v - my0) * 0.25, 0, 1);
          field[idx] = 0.05 + shade * 0.62 + 0.1 * Math.sin(v * 40 + p1) + 0.12 * fbm(u * 8, v * 8, seedB);
          var edgeL = u < mx0 - step + 1.6 / colsN, edgeT = v < my0 + 1.6 / rowsN;
          if (edgeL || edgeT) direct[idx] = 4;               // rim light, lit side
          else if (u > mx0 + mw + step - 1.6 / colsN) direct[idx] = 0; // shade outline
        }
      }
      quantiseBands(0.14, false);
      for (i = 0; i < N; i++) if (direct[i] >= 0) level[i] = direct[i];
    } else if (fam.id === 'glyph-rain') {
      direct = new Int8Array(N).fill(0);
      // Columns of abstract 3x5 pixel glyphs, density falling with depth.
      var gw = 4, gh = 6;
      for (var gx = 0; gx + gw <= colsN; gx += gw) {
        var speed = hash2(gx, 7, seedA), head = hash2(gx, 13, seedB);
        for (var gy = 0; gy + gh <= rowsN; gy += gh) {
          var v = gy / rowsN;
          var on = hash2(gx, gy, seedA) < 0.25 + 0.65 * Math.abs(Math.sin(head * TAU + v * (2 + speed * 3)));
          if (!on) continue;
          var bits = Math.floor(hash2(gx * 3, gy * 5, seedB) * 32768);
          var lvBase = 1 + Math.floor(hash2(gx, gy, seedB) * 3); // 1..3
          for (var by = 0; by < 5; by++) for (var bx = 0; bx < 3; bx++) {
            if (bits & (1 << (by * 3 + bx))) {
              var li = (gy + by) * colsN + gx + bx;
              direct[li] = (by === 0 && hash2(gx, gy + by, seedA) > 0.6) ? 4 : lvBase;
              field[li] = direct[li] / 4;
            }
          }
        }
      }
      for (i = 0; i < N; i++) { level[i] = direct[i]; errSum += Math.abs(field[i] - level[i] / 4); }
    } else if (fam.id === 'scanline-static') {
      baseField('drift');
      for (y = 0; y < rowsN; y++) {
        var shift = (y % 7 === 0) ? Math.floor(hash2(y, 3, seedA) * 14 - 7) : 0;
        var rowCopy = field.slice(y * colsN, (y + 1) * colsN);
        for (x = 0; x < colsN; x++) {
          var sx = ((x + shift) % colsN + colsN) % colsN;
          var val = rowCopy[sx];
          if (hash2(x, y, seedB) > 0.93) val = hash2(x * 7, y * 11, seedA); // static burst
          if (y % 3 === 2) val *= 0.55; // scanline darkening
          field[y * colsN + x] = val;
        }
      }
      quantiseBands(0.12, false);
    } else { // datamosh-blocks
      baseField('radial');
      var bs = 4; // macroblock size in cells
      var src = new Float32Array(field);
      for (var byy = 0; byy < rowsN; byy += bs) for (var bxx = 0; bxx < colsN; bxx += bs) {
        var dxb = Math.floor(hash2(bxx, byy, seedA) * 5 - 2) * bs;
        var dyb = Math.floor(hash2(bxx, byy, seedB) * 3 - 1) * bs;
        var flat = hash2(bxx * 3, byy * 3, seedA) > 0.85; // some blocks flatten to one level
        var sum = 0, cnt = 0;
        for (y = byy; y < Math.min(rowsN, byy + bs); y++) for (x = bxx; x < Math.min(colsN, bxx + bs); x++) { sum += src[y * colsN + x]; cnt++; }
        var mean = cnt ? sum / cnt : 0;
        for (y = byy; y < Math.min(rowsN, byy + bs); y++) for (x = bxx; x < Math.min(colsN, bxx + bs); x++) {
          var sx2 = clamp(x + dxb, 0, colsN - 1), sy2 = clamp(y + dyb, 0, rowsN - 1);
          field[y * colsN + x] = flat ? mean : src[sy2 * colsN + sx2];
        }
      }
      quantiseBands(0.1, false);
    }

    // Rare Ledger Error: one vertical slice offset + band-inverted.
    if (ledgerError) {
      var sliceX = Math.floor(colsN * rng.range(0.2, 0.75)), sliceW = Math.max(3, Math.floor(colsN * 0.07));
      var off = Math.floor(rowsN * rng.range(0.08, 0.2));
      var copy = new Int8Array(level);
      for (y = 0; y < rowsN; y++) for (x = sliceX; x < Math.min(colsN, sliceX + sliceW); x++) {
        level[y * colsN + x] = 4 - copy[((y + off) % rowsN) * colsN + x];
      }
    }

    // ---- draw cells, grouped by ramp colour (hard squares / hard dots) ----
    ctx.fillStyle = ink; ctx.fillRect(0, 0, W, H);
    var densitySum = 0;
    if (halftoneDots) {
      // Rotated screen: dot radius from field, colour from quantised level.
      var ang2 = rng.range(0.2, 0.6), ca = Math.cos(ang2), sa = Math.sin(ang2);
      for (var lv2 = 1; lv2 <= 4; lv2++) {
        ctx.fillStyle = ramp[lv2]; ctx.beginPath();
        for (y = 0; y < rowsN; y++) for (x = 0; x < colsN; x++) {
          var idx2 = y * colsN + x;
          if (level[idx2] !== lv2) continue;
          var rr = cell * 0.72 * clamp(field[idx2], 0.08, 1);
          var px = (x + 0.5) * cell, py = (y + 0.5) * cell;
          // screen rotation wobble keeps dots on a diagonal lattice feel
          px += Math.sin((x * ca + y * sa) * 0.9) * cell * 0.08;
          ctx.moveTo(px + rr, py); ctx.arc(px, py, rr, 0, TAU);
        }
        ctx.fill();
      }
      for (i = 0; i < N; i++) densitySum += level[i] / 4;
    } else {
      for (var lv3 = 0; lv3 <= 4; lv3++) {
        ctx.fillStyle = ramp[lv3]; ctx.beginPath();
        for (y = 0; y < rowsN; y++) {
          var runStart = -1;
          for (x = 0; x <= colsN; x++) {
            var onCell = x < colsN && level[y * colsN + x] === lv3;
            if (onCell && runStart < 0) runStart = x;
            if (!onCell && runStart >= 0) {
              ctx.rect(runStart * cell, y * cell, (x - runStart) * cell + 0.5, cell + 0.5);
              runStart = -1;
            }
          }
        }
        ctx.fill();
      }
      for (i = 0; i < N; i++) densitySum += level[i] / 4;
    }

    // Perforated ledger margin: dark border cells, light ticks, accent corners.
    ctx.fillStyle = ink; ctx.beginPath();
    for (x = 0; x < colsN; x++) { ctx.rect(x * cell, 0, cell + 0.5, cell + 0.5); ctx.rect(x * cell, (rowsN - 1) * cell, cell + 0.5, cell + 0.5); }
    for (y = 0; y < rowsN; y++) { ctx.rect(0, y * cell, cell + 0.5, cell + 0.5); ctx.rect((colsN - 1) * cell, y * cell, cell + 0.5, cell + 0.5); }
    ctx.fill();
    ctx.fillStyle = ramp[1]; ctx.beginPath();
    for (x = 0; x < colsN; x += 2) { ctx.rect(x * cell, 0, cell + 0.5, cell + 0.5); ctx.rect((x + 1) * cell, (rowsN - 1) * cell, cell + 0.5, cell + 0.5); }
    for (y = 0; y < rowsN; y += 2) { ctx.rect(0, (y + 1) * cell, cell + 0.5, cell + 0.5); ctx.rect((colsN - 1) * cell, y * cell, cell + 0.5, cell + 0.5); }
    ctx.fill();
    ctx.fillStyle = paper; ctx.beginPath();
    for (x = 2; x < colsN - 2; x += 4) {
      ctx.rect((x + 0.25) * cell, cell * 0.25, cell * 0.5, cell * 0.5);
      ctx.rect((x + 0.25) * cell, (rowsN - 1 + 0.25) * cell, cell * 0.5, cell * 0.5);
    }
    for (y = 2; y < rowsN - 2; y += 4) {
      ctx.rect(cell * 0.25, (y + 0.25) * cell, cell * 0.5, cell * 0.5);
      ctx.rect((colsN - 1 + 0.25) * cell, (y + 0.25) * cell, cell * 0.5, cell * 0.5);
    }
    ctx.fill();
    ctx.fillStyle = accent;
    [[0, 0], [colsN - 1, 0], [0, rowsN - 1], [colsN - 1, rowsN - 1]].forEach(function (c) {
      ctx.fillRect(c[0] * cell, c[1] * cell, cell + 0.5, cell + 0.5);
    });

    // Printer's colour key, bottom-right, pixel style (over the margin).
    var swW = Math.max(cell, S * 0.026), swH = Math.max(3, S * 0.015);
    var kx = W - cell * 1.6 - swW * 5, ky = H - cell * 1.6 - swH;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.35;
    ctx.fillRect(Math.round(kx) + 3, Math.round(ky) + 3, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    ramp.forEach(function (hex, q) { ctx.fillStyle = hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);

    var density = Math.round(100 * densitySum / N);
    var errPct = Math.round(100 * errSum / N);
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ink,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Grid', value: colsN + '×' + rowsN + ' Cells' },
        { name: 'Density', value: density + '% · Error ' + errPct + '%' + (ledgerError ? ' · Ledger Error' : '') }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['errorledger'] = {
    id: 'errorledger', name: 'ERRORLEDGER',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
