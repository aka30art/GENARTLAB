// COLUMN CITY — isometric column field for GENARTLAB (designed in-house
// 8 Dec 2026 from the user's reference image: isometric columns — diamond
// tops at varied heights, thin verticals down, occasional red/yellow
// accent diamonds, dark ground, dense vertical field).
//
// Concept: a full isometric city, not a single row, edge-to-edge: a
// distant skyline district of muted silhouette towers (diamond tops,
// cropped by the top and side edges) stands behind the main field,
// so the city continues past the frame on every side. Columns sit on
// a jittered 2D grid in back-to-front rows; each column is a real
// 3D box —
// a filled diamond top, thin vertical edges dropping to a per-row ground
// line, and on half the columns a centre edge from the diamond's bottom
// vertex. Column heights come from a smooth low-frequency field, so
// heights cluster into districts and skylines instead of scattering
// randomly. Towers (taller, wider), small-top columns and thin antenna
// pins (a single vertical with a tiny diamond, sometimes mid-line) fill
// out the field. Sparse filled accent diamonds sit on some tops, float
// mid-column, and ride the pins; a few columns get accent verticals and
// a few get a small ground diamond at their base. Columns near the frame
// edge may be half-clipped, as in the reference.
//
// This is a FULL standalone engine, deeper than the Genesis pattern
// "Isometric Columns" (a single row of simple columns with verticals to
// a shared base and a disc overlay): a 2D jittered grid with depth rows,
// a smooth height field, four height-profile families, towers, pins,
// mid-column accents, accent verticals and ground diamonds.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Skyline  [skyline]  — dense grid, tall varied towers, strong
//                         height-field contrast
//   Low Rise [lowrise]  — dense grid, short near-uniform heights,
//                         many small tops
//   Spires   [spires]   — sparse grid, very tall thin columns and
//                         many antenna pins
//   Terraces [terraces] — heights quantised into stepped terrace
//                         levels per district
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground fill; the lightest colour draws the lines and most tops; the
// other three colours are accents ordered by saturation (most saturated
// first) and appear as filled accent diamonds (tops, mid-column, pins),
// accent verticals and ground diamonds, via a bag whose first tokens
// hold each accent exactly once, so every colour appears in every
// render. The reference look (dark ground, cream lines/tops, red and
// yellow accents) stays dominant.
//
// Aspect handling: grid counts come from W and H separately (cols from
// W, rows from H, one shared cell size from the short edge), heights
// are fractions of frame height, diamond tops are 2:1 isometric
// (ry = rx * 0.5) in cell space, so landscape and portrait both fill
// the whole canvas with no stretching; the distant skyline, the
// tallest columns and the antenna pins are cropped by the canvas
// edges. No circles are used. Draw ops are count-bounded (grid
// capped at 17 x 12 columns + 55 pins + one skyline tower per
// ~7% of the short edge across the width).
//
// Traits (exactly 4, real): Pattern (family), Palette, Columns
// (main box columns + distant skyline towers actually drawn),
// Height % (mean column height as % of frame height, both layers).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'skyline',  name: 'Skyline' },
    { id: 'lowrise',  name: 'Low Rise' },
    { id: 'spires',   name: 'Spires' },
    { id: 'terraces', name: 'Terraces' },
    /* 12-family minimum upgrade (13 Dec 2026) */
    { id: 'summit',    name: 'Summit' },
    { id: 'canyon',    name: 'Canyon' },
    { id: 'ziggurat',  name: 'Ziggurat' },
    { id: 'wave',      name: 'Rolling Wave' },
    { id: 'setback',   name: 'Setback Towers' },
    { id: 'colonnade', name: 'Colonnade' },
    { id: 'caldera',   name: 'Caldera' },
    { id: 'skybridge', name: 'Skybridges' }
  ];

  var FAM_PARAMS = {
    skyline:  { cols: 13, rows: 9,  hBase: 0.10, hRange: 0.80, hPow: 1.4, pins: 26, tower: 0.08, terraces: 0 },
    lowrise:  { cols: 17, rows: 12, hBase: 0.08, hRange: 0.45, hPow: 1.0, pins: 30, tower: 0.03, terraces: 0 },
    spires:   { cols: 9,  rows: 7,  hBase: 0.30, hRange: 0.62, hPow: 2.0, pins: 55, tower: 0.12, terraces: 0 },
    terraces: { cols: 13, rows: 9,  hBase: 0.16, hRange: 0.68, hPow: 1.0, pins: 22, tower: 0.06, terraces: 4 },
    /* new families: 'shape' replaces the smooth field with a seeded
       analytic skyline; jit scales the column jitter */
    summit:    { cols: 15, rows: 10, hBase: 0.05, hRange: 0.88, hPow: 1, pins: 16, tower: 0.04, terraces: 0, shape: 'summit',  jit: 0.5 },
    canyon:    { cols: 15, rows: 10, hBase: 0.05, hRange: 0.85, hPow: 1, pins: 14, tower: 0.04, terraces: 0, shape: 'canyon',  jit: 0.4 },
    ziggurat:  { cols: 15, rows: 10, hBase: 0.08, hRange: 0.80, hPow: 1, pins: 10, tower: 0.00, terraces: 0, shape: 'ziggurat', jit: 0.12 },
    wave:      { cols: 17, rows: 9,  hBase: 0.10, hRange: 0.62, hPow: 1, pins: 12, tower: 0.00, terraces: 0, shape: 'wave',    jit: 0.1 },
    setback:   { cols: 8,  rows: 6,  hBase: 0.32, hRange: 0.56, hPow: 1.2, pins: 18, tower: 0.00, terraces: 0, shape: 'setback', jit: 0.35 },
    colonnade: { cols: 12, rows: 5,  hBase: 0.14, hRange: 0.66, hPow: 1, pins: 6,  tower: 0.00, terraces: 0, shape: 'colonnade', jit: 0 },
    caldera:   { cols: 15, rows: 10, hBase: 0.06, hRange: 0.84, hPow: 1, pins: 14, tower: 0.04, terraces: 0, shape: 'caldera', jit: 0.45 },
    skybridge: { cols: 10, rows: 7,  hBase: 0.28, hRange: 0.62, hPow: 1.3, pins: 16, tower: 0.10, terraces: 0, shape: 'skybridge', jit: 0.3 }
  };

  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16),
            parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function satOf(hex) {
    var c = rgbOf(hex);
    return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);
  }
  function mixHex(a, b, t) {
    var A = rgbOf(a), B = rgbOf(b), out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(A[i] + (B[i] - A[i]) * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var line = sorted[sorted.length - 1];
    var accents = cols.filter(function (c) { return c !== ground && c !== line; });
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    while (accents.length < 3) accents.push(line);
    return { ground: ground, line: line, accents: accents.slice(0, 3) };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each accent exactly once (shuffled),
     so the first accent diamonds guarantee every accent colour. */
  function makeBag(rng, colours) {
    var bag = shuffle(rng, colours.slice())
      .concat(shuffle(rng, colours.concat(colours, colours)));
    var pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, colours.concat(colours)); pos = 0; }
        return bag[pos++];
      }
    };
  }
  function diamondPath(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
  }
  function vline(ctx, x, y0, y1) {
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['columncity'] = {
    id: 'columncity',
    name: 'COLUMN CITY',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#23211D', '#E8E0C8', '#D94F30', '#E0A83C', '#7A8B6F'];
      var paletteName = options.paletteName || 'COLUMN CITY Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.accents);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var fp = FAM_PARAMS[fam.id];

      var lw = Math.max(1, S * 0.0022);
      var thin = Math.max(1, S * 0.0016);

      /* ---- smooth low-frequency height field: district-scale
         variation, bilinearly interpolated value noise ---- */
      var gw = 4, gh = 4;
      var field = [];
      for (var gy = 0; gy <= gh; gy++) {
        field[gy] = [];
        for (var gx = 0; gx <= gw; gx++) field[gy][gx] = rng();
      }
      function fieldAt(u, v) {
        var x = u * gw, y = v * gh;
        var x0 = Math.min(gw - 1, Math.floor(x)), y0 = Math.min(gh - 1, Math.floor(y));
        var fx = x - x0, fy = y - y0;
        var a = field[y0][x0], b = field[y0][x0 + 1];
        var c = field[y0 + 1][x0], d = field[y0 + 1][x0 + 1];
        return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
      }

      /* ---- grid: counts per axis from W/H, one shared cell size ---- */
      var cols = fp.cols, rows = fp.rows;
      var cellW = W / cols, cellH = H / rows;

      /* ---- new-family skyline shapes (aspect-true, short-edge units) ---- */
      var sh = null;
      if (fp.shape) {
        sh = { cx: rng.range(0.35, 0.65) * W / S, cy: rng.range(0.35, 0.62) * H / S,
               ang: rng.range(-0.5, 0.5), freq: rng.range(1.3, 2.3), ph: rng.range(0, Math.PI * 2),
               sig: rng.range(0.24, 0.34), ring: rng.range(0.30, 0.40), lv: 5 + Math.floor(rng() * 2),
               rowLift: rng() < 0.5 ? 1 : -1 };
      }
      function shapeH(u, v, f, r) {
        var X = u * W / S, Y = v * H / S, dx = X - sh.cx, dy = Y - sh.cy, d, t;
        if (fp.shape === 'summit') {
          d = Math.sqrt(dx * dx + dy * dy);
          return 0.04 + 0.86 * Math.exp(-0.5 * d * d / (sh.sig * sh.sig)) + f * 0.06;
        }
        if (fp.shape === 'canyon') {
          /* a sinuous gorge: low floor, sheer walls rising either side */
          var axis = (W >= H ? (u - 0.5 - 0.16 * Math.sin(v * Math.PI * 2 * sh.freq * 0.5 + sh.ph)) * W / S
                             : (v - 0.5 - 0.16 * Math.sin(u * Math.PI * 2 * sh.freq * 0.5 + sh.ph)) * H / S);
          d = Math.abs(axis);
          t = Math.min(1, Math.max(0, (d - 0.07) / 0.22));
          return 0.05 + 0.82 * t * t * (3 - 2 * t) * (0.75 + 0.25 * f);
        }
        if (fp.shape === 'ziggurat') {
          d = Math.max(Math.abs(dx) * 0.85, Math.abs(dy) * 1.25) + (Math.abs(dx) + Math.abs(dy)) * 0.15;
          var lvl = Math.max(0, sh.lv - 1 - Math.floor(d / 0.11));
          return 0.06 + 0.82 * lvl / (sh.lv - 1);
        }
        if (fp.shape === 'wave') {
          return 0.08 + 0.62 * (0.5 + 0.5 * Math.sin(2 * Math.PI * u * sh.freq * (W / S) * 0.7 + r * 0.55 + sh.ph)) + f * 0.05;
        }
        if (fp.shape === 'colonnade') {
          var k = sh.rowLift > 0 ? 1 - r / Math.max(1, rows - 1) : r / Math.max(1, rows - 1);
          return 0.10 + 0.74 * k;
        }
        if (fp.shape === 'caldera') {
          d = Math.sqrt(dx * dx + dy * dy);
          t = (d - sh.ring) / 0.075;
          return 0.06 + 0.82 * Math.exp(-0.5 * t * t) + (d < sh.ring ? 0.08 : 0) + f * 0.05;
        }
        return fp.hBase + fp.hRange * Math.pow(f, fp.hPow);
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      var colCount = 0;
      var heightSum = 0;
      var accentCol = [];
      for (var ar = 0; ar < rows; ar++) accentCol.push(sh && fp.shape === 'colonnade' ? Math.floor(rng() * cols) : -1);

      /* ---- distant skyline district: muted silhouette towers with
         diamond tops behind the main field, cropped by the top and
         side edges so the city continues past the frame. Heights
         follow the same smooth field (districts), with every third
         tower guaranteed tall enough to exit the top; half-towers
         sit on both side edges. ---- */
      var bgSeed = rng();
      function bgHash(i, salt) {
        var v = Math.sin((i + 1) * 127.1 + salt * 311.7 + bgSeed * 74.7) * 43758.5453;
        return v - Math.floor(v);
      }
      var bgTone = mixHex(P.ground, P.line, 0.22);
      var bgSpacing = S * 0.07;
      var bgCount = Math.max(2, Math.ceil(W / bgSpacing) + 1);
      var bgStep = W / (bgCount - 1);
      var bgTallPhase = Math.floor(bgSeed * 3);
      for (var bi = 0; bi < bgCount; bi++) {
        var bcx = bi * bgStep;
        var bw2 = S * (0.030 + bgHash(bi, 1) * 0.016);
        var brx = bw2 / 2, bry = brx * 0.5;
        var bTop = H * (0.34 - 0.62 * fieldAt(bi / (bgCount - 1), 0.1)
                        + (bgHash(bi, 2) - 0.5) * 0.09);
        if ((bi + bgTallPhase) % 3 === 1)
          bTop = Math.min(bTop, -H * (0.05 + bgHash(bi, 3) * 0.12));
        ctx.beginPath();
        ctx.moveTo(bcx, bTop - bry);
        ctx.lineTo(bcx + brx, bTop);
        ctx.lineTo(bcx + brx, H + 2);
        ctx.lineTo(bcx - brx, H + 2);
        ctx.lineTo(bcx - brx, bTop);
        ctx.closePath();
        ctx.fillStyle = bgTone;
        ctx.fill();
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = thin;
        ctx.strokeStyle = P.line;
        ctx.stroke();
        ctx.globalAlpha = 1;
        /* sparse accent diamond on a visible distant top */
        if (bTop > H * 0.04 && bgHash(bi, 4) < 0.22) {
          diamondPath(ctx, bcx, bTop, brx * 0.42, bry * 0.42);
          ctx.fillStyle = P.accents[Math.floor(bgHash(bi, 5) * 3) % 3];
          ctx.fill();
        }
        colCount++;
        heightSum += Math.min(1.15, (H - bTop) / H);
      }

      /* Setback Towers: an art-deco wedding cake — 2-4 stacked tiers,
         each a narrower box standing on the flat diamond roof of the
         one below; lower roofs are open outlines, the crown is solid */
      function drawSetback(cx, topY, baseY, rx, colColour) {
        var tiers = 2 + Math.floor(rng() * 3), span = baseY - topY;
        var ys = [], rxs = [];
        for (var t = 0; t < tiers; t++) {
          ys.push(topY + span * (t / tiers) * (0.62 + rng() * 0.1));
          rxs.push(rx * (1 - 0.68 * (tiers - 1 - t) / tiers) * (t === tiers - 1 ? 1 : 1));
        }
        /* bottom (widest) tier first */
        for (var k = tiers - 1; k >= 0; k--) {
          var y0 = ys[k], y1 = k === tiers - 1 ? baseY : ys[k + 1], rxk = rx * (0.36 + 0.64 * k / Math.max(1, tiers - 1));
          ctx.lineWidth = lw; ctx.strokeStyle = colColour;
          vline(ctx, cx - rxk, y0, y1);
          vline(ctx, cx + rxk, y0, y1);
          vline(ctx, cx, y0 + rxk * 0.5, y1);
          diamondPath(ctx, cx, y0, rxk, rxk * 0.5);
          if (k === 0) { ctx.fillStyle = rng() < 0.16 ? bag.next() : P.line; ctx.fill(); }
          else {
            ctx.fillStyle = P.ground; ctx.fill(); ctx.stroke();
            /* inner roof ring: the platform the tier above stands on */
            diamondPath(ctx, cx, y0, rxk * 0.62, rxk * 0.31);
            ctx.lineWidth = thin; ctx.stroke();
            if (rng() < 0.18) { diamondPath(ctx, cx - rxk * 0.8, y0, rxk * 0.14, rxk * 0.07); ctx.fillStyle = bag.next(); ctx.fill(); }
          }
        }
        /* mast on the crown */
        if (rng() < 0.4) { ctx.lineWidth = thin; ctx.strokeStyle = P.line; vline(ctx, cx, ys[0] - S * (0.03 + rng() * 0.06), ys[0]); }
      }
      /* Skybridges: an enclosed walkway between neighbouring towers —
         twin rails with an isometric rise, open ground-filled tube */
      function drawBridge(a, b, baseY) {
        var hi = Math.max(a.topY, b.topY);
        var y = hi + (baseY - hi) * (0.12 + rng() * 0.45), g = S * (0.008 + rng() * 0.008);
        var x0 = a.cx + a.rx, x1 = b.cx - b.rx;
        if (x1 - x0 < S * 0.01) return;
        var rise = (rng() - 0.5) * (x1 - x0) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x0, y); ctx.lineTo(x1, y + rise); ctx.lineTo(x1, y + rise + g); ctx.lineTo(x0, y + g); ctx.closePath();
        var acc = rng() < 0.28;
        ctx.fillStyle = acc ? bag.next() : P.ground; ctx.fill();
        ctx.lineWidth = thin; ctx.strokeStyle = P.line; ctx.stroke();
        if (!acc) { /* window mullions */
          var n = Math.max(2, Math.floor((x1 - x0) / (S * 0.012)));
          for (var i = 1; i < n; i++) { var xx = x0 + (x1 - x0) * i / n; vline(ctx, xx, y + rise * i / n, y + rise * i / n + g); }
        }
      }

      /* back rows first so front columns overlap them */
      for (var r = 0; r < rows; r++) {
        var prevCol = null;
        var rowRx = sh ? S * (0.020 + rng() * 0.016) : 0;
        var rowScale = 0.72 + (r / Math.max(1, rows - 1)) * 0.45;
        var baseY = H - (rows - 1 - r) * cellH * 0.18;
        for (var c = 0; c < cols; c++) {
          var u = (c + 0.5) / cols, v = (r + 0.5) / rows;
          var f = fieldAt(u, v);
          var hFrac = fp.hBase + fp.hRange * Math.pow(f, fp.hPow);
          if (fp.terraces) {
            var step = Math.floor(f * fp.terraces) / (fp.terraces - 1);
            hFrac = fp.hBase + fp.hRange * step;
          }
          if (sh) hFrac = Math.max(0.03, shapeH(u, v, f, r));
          var isTower = rng() < fp.tower;
          if (isTower) hFrac = Math.min(0.95, hFrac * 1.15);

          var cx = (c + 0.5) * cellW + (rng() - 0.5) * cellW * 0.5;
          var topY = baseY - hFrac * H * 0.88 + (rng() - 0.5) * H * 0.05;
          if (sh) {
            /* new families: jitter scaled per family so the analytic
               skyline reads (Colonnade and Ziggurat stay near-exact) */
            cx = (c + 0.5) * cellW + (cx - (c + 0.5) * cellW) * fp.jit * 2;
            topY = baseY - hFrac * H * 0.88 + (topY - (baseY - hFrac * H * 0.88)) * (fp.jit * 2);
          }
          /* topY may go negative: the tallest columns exit the top edge */
          var rx = S * (0.014 + rng() * 0.030) * rowScale;
          if (rng() < 0.15) rx *= 0.45; /* small top on a thin column */
          if (isTower) rx *= 1.45;
          if (fp.shape === 'colonnade' || fp.shape === 'ziggurat' || fp.shape === 'wave') rx = rowRx * rowScale;
          if (fp.shape === 'setback') rx = S * (0.05 + rng() * 0.035) * rowScale;
          /* top size comes from the short edge so landscape and
             portrait share proportions; never wider than the cell */
          rx = Math.min(rx, cellW * 0.46);
          var ry = rx * 0.5;

          var colColour = P.line;
          if (rng() < 0.04) colColour = bag.next(); /* accent verticals */
          ctx.lineWidth = lw;
          ctx.strokeStyle = colColour;
          /* verticals run from the top diamond's corners down to the
             ground line; some extend above the top, as in the ref */
          var ext = rng() < 0.20 ? H * (0.02 + rng() * 0.08) : 0;
          if (fp.shape === 'setback') {
            drawSetback(cx, topY, baseY, rx, colColour);
          } else {
          if (fp.shape === 'colonnade') ext = 0;
          vline(ctx, cx - rx, topY - ext, baseY);
          vline(ctx, cx + rx, topY - ext, baseY);
          if (rng() < 0.5 || fp.shape === 'colonnade') vline(ctx, cx, topY + ry, baseY);

          /* filled diamond top: mostly line colour, sometimes accent */
          diamondPath(ctx, cx, topY, rx, ry);
          ctx.fillStyle = rng() < 0.07 ? bag.next() : P.line;
          if (fp.shape === 'colonnade' && c === accentCol[r]) ctx.fillStyle = bag.next();
          ctx.fill();
          }
          if (fp.shape === 'colonnade') {
            /* architrave: a continuous lintel over each row, with a
               thin frieze line just below it */
            if (prevCol) {
              ctx.lineWidth = lw * 1.4; ctx.strokeStyle = P.line;
              ctx.beginPath(); ctx.moveTo(prevCol.cx + prevCol.rx, prevCol.topY); ctx.lineTo(cx - rx, topY); ctx.stroke();
              ctx.lineWidth = thin;
              ctx.beginPath(); ctx.moveTo(prevCol.cx, prevCol.topY + ry * 2.2); ctx.lineTo(cx, topY + ry * 2.2); ctx.stroke();
            }
            prevCol = { cx: cx, rx: rx, topY: topY };
          }
          if (fp.shape === 'skybridge') {
            if (prevCol && rng() < 0.62) drawBridge(prevCol, { cx: cx, rx: rx, topY: topY }, baseY);
            prevCol = { cx: cx, rx: rx, topY: topY };
          }

          /* mid-column accent diamond */
          if (rng() < 0.12) {
            var my = topY + (baseY - topY) * (0.30 + rng() * 0.45);
            var mr = rx * (0.22 + rng() * 0.18);
            diamondPath(ctx, cx, my, mr, mr * 0.5);
            ctx.fillStyle = bag.next();
            ctx.fill();
          }
          /* small ground diamond at the base */
          if (rng() < 0.25) {
            diamondPath(ctx, cx, baseY, rx * 0.75, ry * 0.75);
            ctx.lineWidth = thin;
            ctx.strokeStyle = P.line;
            ctx.stroke();
          }

          colCount++;
          heightSum += (baseY - topY) / H;
        }
      }

      /* ---- antenna pins: single thin verticals with a tiny diamond,
         some mid-line, some accent ---- */
      for (var p = 0; p < fp.pins; p++) {
        var px = rng() * W;
        var pTop = H * (0.03 + rng() * 0.55);
        var pBase = H * (0.98 + rng() * 0.08); /* pins exit the bottom edge */
        var pr = S * (0.008 + rng() * 0.012);
        ctx.lineWidth = thin;
        ctx.strokeStyle = rng() < 0.08 ? bag.next() : P.line;
        if (rng() < 0.5) {
          /* line runs the full height, diamond partway down */
          vline(ctx, px, -H * 0.02, pBase); /* full-height pins exit the top */
          var dy = pTop + (pBase - pTop) * rng();
          diamondPath(ctx, px, dy, pr, pr * 0.5);
          ctx.fillStyle = rng() < 0.35 ? bag.next() : P.line;
          ctx.fill();
        } else {
          vline(ctx, px, pTop, pBase);
          diamondPath(ctx, px, pTop, pr, pr * 0.5);
          ctx.fillStyle = rng() < 0.35 ? bag.next() : P.line;
          ctx.fill();
          if (rng() < 0.35) {
            var dy2 = pTop + (pBase - pTop) * (0.3 + rng() * 0.5);
            diamondPath(ctx, px, dy2, pr * 0.8, pr * 0.4);
            ctx.fillStyle = bag.next();
            ctx.fill();
          }
        }
      }
      ctx.restore();

      var meanHeight = colCount ? Math.round(heightSum / colCount * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Columns', value: String(colCount) },
          { name: 'Height %', value: meanHeight + '%' }
        ]
      };
    }
  };
})();
