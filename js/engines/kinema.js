// KINEMA — dancing blocks engine for GENARTLAB (19 Dec 2026).
//
// Restore of the missing ChatGPT-era KINEMA (Dancing Blocks) candidate:
// animated blocks/cylinders on 2x2-8x8 grids, background patterns,
// speed/height controls, batch export. The original code attachment never
// downloaded, so this is an ORIGINAL implementation from that recorded
// spec only — no original code copied. Animation becomes a frozen phase:
// each render is one frame of the dance, height of every block/cylinder
// driven by a seeded phase field (wave, spiral, ring, cascade...), so a
// batch export reads as frames of the same choreography.
//
// Isometric blocks (top + two shaded sides) and cylinders (elliptical cap
// + body) on a full-canvas patterned stage: background pattern families
// (dots, diagonals, rings, checker...) fill edge to edge in every ratio,
// the iso floor diamond is scaled to the frame, contact shadows ground
// every column. All five palette colours appear (faces cycle the ramp,
// stage + colour key guarantee the extremes). Rare Sync state (~5%):
// every column locked to the same crest height. Seeded rng only, no
// Math.random, bounded ops at 4K (max 8x8=64 columns).
//
// Families (12): Dancing Blocks, Cylinder Chorus, Wave Grid, Spiral Lift,
// Ring Dance, Diagonal Cascade, Twin Peaks, Checker Rise, Ripple Field,
// Staircase Waltz, Soloist, Full Company.
// Traits (exactly 4): Family, Palette, Grid (counted columns, n x n),
// Phase (degrees + mean height %, rare Sync appended).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'dancing-blocks', name: 'Dancing Blocks', shape: 'block', field: 'wave' },
    { id: 'cylinder-chorus', name: 'Cylinder Chorus', shape: 'cyl', field: 'wave' },
    { id: 'wave-grid', name: 'Wave Grid', shape: 'mix', field: 'wave2' },
    { id: 'spiral-lift', name: 'Spiral Lift', shape: 'block', field: 'spiral' },
    { id: 'ring-dance', name: 'Ring Dance', shape: 'cyl', field: 'ring' },
    { id: 'diagonal-cascade', name: 'Diagonal Cascade', shape: 'block', field: 'diag' },
    { id: 'twin-peaks', name: 'Twin Peaks', shape: 'mix', field: 'peaks' },
    { id: 'checker-rise', name: 'Checker Rise', shape: 'block', field: 'checker' },
    { id: 'ripple-field', name: 'Ripple Field', shape: 'cyl', field: 'ripple' },
    { id: 'staircase-waltz', name: 'Staircase Waltz', shape: 'block', field: 'stair' },
    { id: 'soloist', name: 'Soloist', shape: 'mix', field: 'solo' },
    { id: 'full-company', name: 'Full Company', shape: 'mix', field: 'company' }
  ];
  var TAU = Math.PI * 2;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#101018', '#28418c', '#c33', '#e8a33d', '#f4efe2'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var ramp = cols.slice().sort(function (a, b) { return a.l - b.l; }).map(function (c) { return c.hex; });
    var accent = cols.slice().sort(function (a, b) { return b.s - a.s; })[0].hex;
    var ink = ramp[0], paper = ramp[4];

    var sync = rng() < 0.05;
    var phase = rng.range(0, TAU);
    var n = 2 + Math.floor(rng() * 7); // 2x2 .. 8x8, original spec range
    if (fam.id === 'soloist') n = Math.max(n, 5);
    if (fam.id === 'full-company') n = 8;
    var bgKind = Math.floor(rng() * 4); // dots / diagonals / rings / checker stage
    var speed = rng.range(0.7, 1.6);    // original speed control, as phase rate
    var heightScale = rng.range(0.75, 1.25); // original height control

    // Height field 0..1 per column (frozen dance frame).
    function field(u, v) { // u,v in 0..1 grid space
      var dx = u - 0.5, dy = v - 0.5, r = Math.hypot(dx, dy) * 2;
      switch (fam.field) {
        case 'wave': return 0.5 + 0.5 * Math.sin((u * 2.2 + v * 0.8) * Math.PI * speed + phase);
        case 'wave2': return 0.5 + 0.5 * Math.sin(u * Math.PI * 3 * speed + phase) * Math.cos(v * Math.PI * 2 + phase * 0.7);
        case 'spiral': return 0.5 + 0.5 * Math.sin(Math.atan2(dy, dx) * 2 + r * 5 * speed - phase);
        case 'ring': return 0.5 + 0.5 * Math.sin(r * Math.PI * 3 * speed - phase);
        case 'diag': return clamp(((u + v) / 2) * 1.4 - 0.2 + 0.25 * Math.sin(phase + (u - v) * 4), 0, 1);
        case 'peaks': {
          var a = Math.exp(-((u - 0.3) * (u - 0.3) + (v - 0.35) * (v - 0.35)) * 14);
          var b = Math.exp(-((u - 0.72) * (u - 0.72) + (v - 0.68) * (v - 0.68)) * 14);
          return clamp(Math.max(a, b) * (0.75 + 0.25 * Math.sin(phase)), 0, 1);
        }
        case 'checker': return ((Math.round(u * (n - 1)) + Math.round(v * (n - 1))) % 2) ? 0.85 : 0.2 + 0.15 * Math.sin(phase);
        case 'ripple': return 0.5 + 0.5 * Math.sin(r * Math.PI * 5 * speed - phase) * Math.exp(-r * 0.8);
        case 'stair': return clamp(Math.round((u * 0.7 + v * 0.3) * 5) / 5 + 0.08 * Math.sin(phase), 0, 1);
        case 'solo': return clamp(Math.exp(-(dx * dx + dy * dy) * 18) * 1.1 + 0.12, 0, 1);
        case 'company': return 0.5 + 0.5 * Math.sin((u + v) * Math.PI * 2 * speed + phase) * Math.sin((u - v) * Math.PI * 2 - phase);
        default: return 0.5;
      }
    }

    // ---- Stage: full-canvas background pattern ---------------------------
    ctx.fillStyle = ink; ctx.fillRect(0, 0, W, H);
    ctx.save();
    if (bgKind === 0) { // dot grid
      ctx.fillStyle = ramp[1];
      var step = S / 18, rr = Math.max(1.5, S * 0.006);
      ctx.beginPath();
      for (var y = step / 2; y < H + step; y += step) for (var x = step / 2; x < W + step; x += step) { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, TAU); }
      ctx.fill();
    } else if (bgKind === 1) { // diagonal bands
      ctx.strokeStyle = ramp[1]; ctx.lineWidth = Math.max(2, S * 0.012);
      ctx.beginPath();
      for (var d = -H; d < W + H; d += S / 9) { ctx.moveTo(d, 0); ctx.lineTo(d + H, H); }
      ctx.stroke();
    } else if (bgKind === 2) { // concentric rings from centre
      ctx.strokeStyle = ramp[1]; ctx.lineWidth = Math.max(2, S * 0.01);
      for (var rad = S * 0.12; rad < Math.hypot(W, H) / 2 + S * 0.12; rad += S * 0.12) {
        ctx.beginPath(); ctx.arc(W / 2, H / 2, rad, 0, TAU); ctx.stroke();
      }
    } else { // checker, low contrast
      var cs = S / 12;
      ctx.fillStyle = ramp[1];
      ctx.beginPath();
      for (var cy = 0; cy * cs < H; cy++) for (var cx = 0; cx * cs < W; cx++)
        if ((cx + cy) % 2) ctx.rect(cx * cs, cy * cs, cs + 0.5, cs + 0.5);
      ctx.fill();
    }
    ctx.restore();

    // ---- Iso geometry -----------------------------------------------------
    // Tile width chosen so the n x n diamond spans ~94% of the short edge
    // (and fits the long edge), leaving headroom for column heights.
    var maxH = S * 0.34 * heightScale;
    var tw = Math.min(W * 0.96 / n, (H * 0.92 - maxH) * 2 / n);
    tw = Math.max(tw, S * 0.04);
    var th = tw / 2;
    var originX = W / 2, originY = (H - (n * th + maxH)) / 2 + maxH;
    function iso(i2, j2) { return [originX + (i2 - j2) * tw / 2, originY + (i2 + j2) * th / 2]; }

    // Floor diamond (stage floor, lighter than backdrop, accent rim).
    var c0 = iso(-0.5, -0.5), c1 = iso(n - 0.5, -0.5), c2 = iso(n - 0.5, n - 0.5), c3 = iso(-0.5, n - 0.5);
    ctx.beginPath(); ctx.moveTo(c0[0], c0[1]); ctx.lineTo(c1[0], c1[1]); ctx.lineTo(c2[0], c2[1]); ctx.lineTo(c3[0], c3[1]); ctx.closePath();
    ctx.fillStyle = ramp[1]; ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = Math.max(2, S * 0.006); ctx.stroke();
    // Floor grid lines.
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0025); ctx.globalAlpha = 0.55;
    ctx.beginPath();
    for (i = 0; i <= n; i++) {
      var a = iso(i - 0.5, -0.5), b = iso(i - 0.5, n - 0.5), c = iso(-0.5, i - 0.5), e = iso(n - 0.5, i - 0.5);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(e[0], e[1]);
    }
    ctx.stroke(); ctx.globalAlpha = 1;

    // Columns back-to-front (painter order by i+j).
    var cells = [];
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) cells.push([i, j]);
    cells.sort(function (p, q) { return (p[0] + p[1]) - (q[0] + q[1]); });
    var topCols = [ramp[2], ramp[3], ramp[4], accent];
    var heightSum = 0, drawn = 0;
    cells.forEach(function (cell, idx) {
      var ci = cell[0], cj = cell[1];
      var u = n === 1 ? 0.5 : ci / (n - 1), v = n === 1 ? 0.5 : cj / (n - 1);
      var h01 = sync ? 0.92 : clamp(field(u, v), 0.04, 1);
      var h = h01 * maxH;
      heightSum += h01; drawn++;
      var p = iso(ci, cj), px = p[0], py = p[1];
      var shape = fam.shape === 'mix' ? ((ci + cj) % 2 ? 'cyl' : 'block') : fam.shape;
      var top = topCols[(ci * 3 + cj * 5 + idx) % topCols.length];
      // Contact shadow.
      ctx.fillStyle = ink; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.ellipse(px + tw * 0.08, py + th * 0.12, tw * 0.42, th * 0.42, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
      if (shape === 'block') {
        var hw = tw * 0.42, hh = th * 0.42;
        // left face (ramp[1]), right face (ramp[2] or accent alternate), top
        ctx.fillStyle = ramp[1];
        ctx.beginPath(); ctx.moveTo(px - hw, py - hh - h); ctx.lineTo(px, py - h); ctx.lineTo(px, py); ctx.lineTo(px - hw, py - hh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = (ci + cj) % 3 === 0 ? accent : ramp[2];
        ctx.beginPath(); ctx.moveTo(px + hw, py - hh - h); ctx.lineTo(px, py - h); ctx.lineTo(px, py); ctx.lineTo(px + hw, py - hh); ctx.closePath(); ctx.fill();
        ctx.fillStyle = top;
        ctx.beginPath(); ctx.moveTo(px, py - 2 * hh - h); ctx.lineTo(px + hw, py - hh - h); ctx.lineTo(px, py - h); ctx.lineTo(px - hw, py - hh - h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0022);
        ctx.beginPath(); ctx.moveTo(px, py - 2 * hh - h); ctx.lineTo(px + hw, py - hh - h); ctx.lineTo(px + hw, py - hh); ctx.lineTo(px, py); ctx.lineTo(px - hw, py - hh); ctx.lineTo(px - hw, py - hh - h); ctx.closePath(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px - hw, py - hh - h); ctx.lineTo(px, py - h); ctx.lineTo(px + hw, py - hh - h); ctx.stroke();
      } else {
        var rx = tw * 0.34, ry = th * 0.34;
        ctx.fillStyle = (ci + cj) % 3 === 0 ? accent : ramp[2];
        ctx.beginPath();
        ctx.moveTo(px - rx, py - h); ctx.lineTo(px - rx, py); ctx.ellipse(px, py, rx, ry, 0, Math.PI, 0, true);
        ctx.lineTo(px + rx, py - h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = ramp[1]; // shaded half
        ctx.beginPath();
        ctx.moveTo(px - rx, py - h); ctx.lineTo(px - rx, py); ctx.ellipse(px, py, rx, ry, 0, Math.PI, Math.PI * 0.5, true);
        ctx.lineTo(px, py - h); ctx.closePath(); ctx.fill();
        ctx.fillStyle = top;
        ctx.beginPath(); ctx.ellipse(px, py - h, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, S * 0.0022);
        ctx.beginPath(); ctx.ellipse(px, py - h, rx, ry, 0, 0, TAU); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(px - rx, py - h); ctx.lineTo(px - rx, py); ctx.moveTo(px + rx, py - h); ctx.lineTo(px + rx, py); ctx.stroke();
      }
    });

    // Stage frame: accent perimeter band with ink ticks, flush to all
    // four edges (full-canvas rule; pattern alone can leave an edge bare).
    var fb = Math.max(6, S * 0.018);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, fb); ctx.fillRect(0, H - fb, W, fb);
    ctx.fillRect(0, 0, fb, H); ctx.fillRect(W - fb, 0, fb, H);
    ctx.fillStyle = ink;
    var tick = fb * 2.2;
    ctx.beginPath();
    for (var tx = tick; tx < W; tx += tick * 2) { ctx.rect(tx, 0, fb * 0.7, fb); ctx.rect(tx, H - fb, fb * 0.7, fb); }
    for (var ty = tick; ty < H; ty += tick * 2) { ctx.rect(0, ty, fb, fb * 0.7); ctx.rect(W - fb, ty, fb, fb * 0.7); }
    ctx.fill();

    // Printer's colour key, bottom-right.
    var swW = Math.max(10, S * 0.026), swH = Math.max(4, S * 0.015);
    var kx = W - swW * 5 - S * 0.03, ky = H - swH - S * 0.03;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.35;
    ctx.fillRect(Math.round(kx) + 3, Math.round(ky) + 3, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    ramp.forEach(function (hex, q) { ctx.fillStyle = hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = paper; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);

    var meanH = Math.round(100 * heightSum / Math.max(1, drawn));
    var phaseDeg = Math.round(((phase % TAU) + TAU) % TAU * 180 / Math.PI);
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ink,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Grid', value: n + '×' + n + ' · ' + drawn + ' Columns' },
        { name: 'Phase', value: phaseDeg + '° · Height ' + meanH + '%' + (sync ? ' · Sync' : '') }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['kinema'] = {
    id: 'kinema', name: 'KINEMA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
