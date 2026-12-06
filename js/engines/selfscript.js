// SELFSCRIPT — original self-describing neural / code-grid engine
// for GENARTLAB (added 6 Dec 2026, reference-alignment round).
//
// Principles taken (systems only, no artwork, code or names copied):
// from Wavelength (Kaleb Johnston) — brain electrical activity as
// seeded-noise agents with chaos, population and passes; from Quine
// (Larva Labs) — code as composition, self-replication across
// generations, and rare Perfect / Pseudo states. SELFSCRIPT is its
// own system: a code-listing-like cell grid that literally encodes
// the artwork's own parameters, with neural agent trails branching
// and sparking between node clusters over / through the listing.
//
// The listing: square cells (size from the frame's short axis, count
// adapts per axis, never stretched) form token rows with indent
// levels, block structure, blank rows and a line-number gutter of
// dots. Cells are abstract glyphs only — bars, blocks, brackets,
// dots, vertical bars, equals pairs, slashes, hollow squares,
// pluses — never real code text or letters. The frame is split
// along its long axis into generation panels: the same base listing
// replicated panel to panel, mutating more each generation (glyph
// shifts, cells toggling, colours rotating) at a rate driven by
// Chaos. 1 / 3 / 5 / 7 generations are the common states.
//
// Self-description (readable by the system, drawn as a 4-row header
// band across the top of the frame, cell = one symbol):
//   row 0: generation code in binary blocks (1/3/5/7, Perfect = 8,
//          Pseudo = 9) + an 8-bit checksum (gen XOR chaos byte XOR
//          agents byte XOR palette rotation), then bitstream cells;
//   row 1: Chaos as an 8-bit byte (filled block = 1, hollow = 0)
//          plus a proportional filled bar of the same value;
//   row 2: Agents (the actual drawn trail count) as an 8-bit byte
//          plus a proportional bar (count / 96);
//   row 3: the palette index pattern — repeating cells coloured
//          palette[(i + rotation) mod 5] whose segment height is
//          (index + 1) / 5 of the cell, so index and colour agree.
// Body cells also carry the parameter bitstream: each token cell's
// glyph family is chosen from the cycling nibbles of
// [generation | chaos byte | agents byte | rotation | checksum].
//
// Rare states (~4% each in the weighted family pool; the four
// generation counts share the remaining ~92%):
//   Perfect Self-Mirror — two generation panels, the second an exact
//     mirror of the first; agents, clusters and the focal ignition
//     point are mirrored about the frame's long-axis centre line.
//   Pseudo Drift — five generation panels whose rows phase-shift
//     further each generation while agents spiral outward from the
//     focal point and never converge: asymmetric, endless drift.
//
// Neural layer: agent trails start at node clusters / the focal
// ignition point / frame entries, steer by a seeded value-noise
// field blended with attraction to a target cluster, and branch
// (branches are real extra trails and are counted in Agents).
// Density hierarchy: listing cells and sparks concentrate near the
// focal point and clusters and thin out into a seeded quiet zone
// (negative space). Chaos drives mutation rate, trail curl, cell
// jitter, branch probability and spark density.
//
// Palette roles (no hardcoded colours): darkest = ground filling
// the whole frame; lightest = ink (focal core, lead trails, header
// bits); the three middle colours are accents. A shuffled colour
// bag assigns cell / agent colours and the header palette row draws
// every palette colour solidly, so all 5 colours are always
// visibly used. Flat hard-edged fills/strokes (alpha only, no
// gradients). Seeded rng only; no DOM, offscreens or ImageData;
// bounded op counts (~1.5k draw calls, <9k path ops, any size).
//
// Aspect handling: cell size comes from the short axis; column and
// row counts adapt per axis so cells stay square and the panels
// tile the full frame at every ratio. Generation panels split the
// long axis (side by side in landscape/square, stacked bands in
// portrait); trails, clusters and the focal point span the frame.
//
// Traits (exactly 4, real): Generation (e.g. "3-Generation",
// "Perfect Self-Mirror", "Pseudo Drift"), Palette, Agents (actual
// number of agent trails drawn, branches and mirrors included),
// Chaos % (5–95%, drives mutation / curl / jitter / branching).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'gen1',    name: '1-Generation',        panels: 1, code: 1, weight: 24 },
    { id: 'gen3',    name: '3-Generation',        panels: 3, code: 3, weight: 26 },
    { id: 'gen5',    name: '5-Generation',        panels: 5, code: 5, weight: 23 },
    { id: 'gen7',    name: '7-Generation',        panels: 7, code: 7, weight: 19 },
    { id: 'perfect', name: 'Perfect Self-Mirror', panels: 2, code: 8, weight: 4 },
    { id: 'pseudo',  name: 'Pseudo Drift',        panels: 5, code: 9, weight: 4 }
  ];

  /* ---------- colour helpers ---------- */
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
    var c = rgbOf(hex), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var ink = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [ink];
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    return { ground: ground, ink: ink, accents: accents, all: cols.slice() };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  /* deterministic 0..1 hash: lets Perfect mirror cells/sparks exactly */
  function hash01(a, b, salt) {
    var v = Math.sin(a * 127.1 + b * 311.7 + salt * 74.7) * 43758.5453;
    return v - Math.floor(v);
  }

  /* shuffled colour bag: every non-ground colour recurs regularly */
  function makeBag(rng, P) {
    var pool = [P.ink, P.ink, P.accents[0], P.accents[0],
                pickC(P.accents, 1), pickC(P.accents, 1), pickC(P.accents, 2)];
    var bag = [];
    return function () {
      if (!bag.length) {
        bag = pool.slice();
        for (var i = bag.length - 1; i > 0; i--) {
          var j = Math.floor(rng() * (i + 1)), t = bag[i];
          bag[i] = bag[j]; bag[j] = t;
        }
      }
      return bag.pop();
    };
  }

  /* seeded value-noise field (wrapping lattice, bilinear) */
  function makeNoise(rng) {
    var N = 16, grid = [], i;
    for (i = 0; i < (N + 1) * (N + 1); i++) grid.push(rng());
    function at(ix, iy) { return grid[((iy % N) * (N + 1)) + (ix % N)]; }
    return function (x, y) {
      var ix = Math.floor(x), iy = Math.floor(y);
      var fx = x - ix, fy = y - iy;
      var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      var a = at(ix, iy), b = at(ix + 1, iy), c = at(ix, iy + 1), d = at(ix + 1, iy + 1);
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
    };
  }

  function bitsOf(value, n) {
    var bits = [];
    for (var i = n - 1; i >= 0; i--) bits.push((value >> i) & 1);
    return bits;
  }

  /* ---------- glyph cells (abstract, never letters) ---------- */
  function drawGlyph(ctx, x, y, cell, glyph, colour, a) {
    var p = cell * 0.14, w = cell - 2 * p, cx = x + cell / 2, cy = y + cell / 2;
    ctx.fillStyle = alpha(colour, a);
    ctx.strokeStyle = alpha(colour, a);
    ctx.lineWidth = Math.max(1, cell * 0.13);
    if (glyph === 0) {            /* token bar */
      ctx.fillRect(x + p, cy - cell * 0.16, w, cell * 0.32);
    } else if (glyph === 1) {     /* block */
      ctx.fillRect(x + p, y + p, w, w);
    } else if (glyph === 2 || glyph === 3) { /* bracket [ or ] */
      var bx = glyph === 2 ? x + cell * 0.34 : x + cell * 0.66;
      var dir = glyph === 2 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(bx + dir * cell * 0.18, y + p);
      ctx.lineTo(bx, y + p); ctx.lineTo(bx, y + cell - p);
      ctx.lineTo(bx + dir * cell * 0.18, y + cell - p);
      ctx.stroke();
    } else if (glyph === 4) {     /* dot */
      ctx.beginPath(); ctx.arc(cx, cy, cell * 0.17, 0, Math.PI * 2); ctx.fill();
    } else if (glyph === 5) {     /* vertical bar */
      ctx.fillRect(cx - cell * 0.13, y + p, cell * 0.26, w);
    } else if (glyph === 6) {     /* equals pair */
      ctx.fillRect(x + p, cy - cell * 0.24, w, cell * 0.15);
      ctx.fillRect(x + p, cy + cell * 0.09, w, cell * 0.15);
    } else if (glyph === 7) {     /* slash */
      ctx.beginPath();
      ctx.moveTo(x + p, y + cell - p); ctx.lineTo(x + cell - p, y + p);
      ctx.stroke();
    } else if (glyph === 8) {     /* hollow square */
      ctx.strokeRect(x + p, y + p, w, w);
    } else {                      /* plus / spark */
      ctx.fillRect(cx - cell * 0.07, y + p, cell * 0.14, w);
      ctx.fillRect(x + p, cy - cell * 0.07, w, cell * 0.14);
    }
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['selfscript'] = {
    id: 'selfscript',
    name: 'SELFSCRIPT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#0B1026', '#F4F1DE', '#E07A5F', '#3D8BFD', '#81B29A'];
      var paletteName = options.paletteName || 'SELFSCRIPT Reference';
      var W = width, H = height, short = Math.min(W, H);
      var portrait = H > W;

      /* family: weighted pool, Perfect / Pseudo ~4% each */
      var roll = rng() * 100, fam = FAMILIES[0], acc = 0, fi;
      for (fi = 0; fi < FAMILIES.length; fi++) {
        acc += FAMILIES[fi].weight;
        if (roll < acc) { fam = FAMILIES[fi]; break; }
      }
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }
      var perfect = fam.id === 'perfect', pseudo = fam.id === 'pseudo';
      var panels = fam.panels;
      var chaos = 0.05 + rng() * 0.90;
      var chaosByte = Math.round(chaos * 255);
      var rotation = Math.floor(rng() * 5);
      var P = buildRoles(palette);
      var noise = makeNoise(rng);
      var noiseSeed = rng() * 16;

      /* geometry: square cells from the short axis, counts adapt */
      var rowsTarget = Math.round(28 + rng() * 8);
      var cell = short / rowsTarget;
      var headerRows = 4, headerH = headerRows * cell;
      var bodyH = H - headerH;
      var panelW = portrait ? W : W / panels;
      var panelH = portrait ? bodyH / panels : bodyH;
      var cols = Math.max(4, Math.floor(panelW / cell));
      var rows = Math.max(4, Math.floor(panelH / cell));
      var headerCols = Math.max(8, Math.floor(W / cell));

      /* focal ignition point + quiet zone (negative space) */
      var focal = perfect
        ? [W / 2, headerH + bodyH * (0.38 + rng() * 0.24)]
        : [W * (0.30 + rng() * 0.40), headerH + bodyH * (0.28 + rng() * 0.44)];
      var quiet = [W - focal[0] + (rng() - 0.5) * W * 0.2,
                   headerH + bodyH - (focal[1] - headerH) + (rng() - 0.5) * bodyH * 0.2];
      var quietR = short * (0.34 + rng() * 0.22);

      /* node clusters (mirrored pairs in Perfect) */
      var clusters = [], ci;
      var clusterCount = 5 + Math.floor(rng() * 4);
      for (ci = 0; ci < clusterCount; ci++) {
        var ca = rng() * Math.PI * 2, cr = short * (0.16 + rng() * 0.55);
        var cxp = clamp(focal[0] + Math.cos(ca) * cr * (portrait ? 0.7 : 1.25),
                        short * 0.06, W - short * 0.06);
        var cyp = clamp(focal[1] + Math.sin(ca) * cr,
                        headerH + short * 0.05, H - short * 0.06);
        if (perfect) cxp = Math.min(cxp, W / 2 - short * 0.08);
        clusters.push([cxp, cyp]);
        if (perfect) clusters.push([W - cxp, cyp]);
      }

      /* ---------- plan agents first: header must encode the count ---------- */
      var bag = makeBag(rng, P);
      var planned = Math.min(52, Math.round(
        15 + panels * 3 + chaos * 26 + rng() * 8));
      if (perfect) planned = Math.ceil(planned / 2); /* mirrored after */
      if (pseudo) planned = Math.round(planned * 0.55); /* spirals are long */
      var agents = [];

      function steerPath(x, y, ang, steps, target, curl) {
        var pts = [[x, y]], s;
        var stepLen = short * (0.018 + rng() * 0.010);
        for (s = 0; s < steps; s++) {
          var n = noise(x / short * 3.2 + noiseSeed, y / short * 3.2);
          var noiseAng = n * Math.PI * 2 * (1.2 + chaos * 2.2);
          var want = ang;
          if (target) want = Math.atan2(target[1] - y, target[0] - x);
          var diff = want - ang;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          ang += diff * 0.10 + (noiseAng - ang) * 0.03 * curl
                 + (rng() - 0.5) * chaos * 0.55;
          x += Math.cos(ang) * stepLen;
          y += Math.sin(ang) * stepLen;
          if (x < -short * 0.05 || x > W + short * 0.05 ||
              y < headerH * 0.4 || y > H + short * 0.05) break;
          pts.push([x, y]);
        }
        return pts;
      }

      var ai;
      for (ai = 0; ai < planned; ai++) {
        var start, target = null, ang0;
        var mode = rng();
        if (pseudo) {
          /* endless drift: spiral outward from the focal point */
          ang0 = rng() * Math.PI * 2;
          var pts = [], px = focal[0], py = focal[1];
          var rad = short * 0.03, steps = Math.round(20 + rng() * 26 + chaos * 16);
          for (var ps = 0; ps < steps; ps++) {
            ang0 += 0.10 + chaos * 0.16 + (rng() - 0.5) * 0.10;
            rad += short * (0.006 + rng() * 0.007);
            px = focal[0] + Math.cos(ang0) * rad * (portrait ? 0.8 : 1.3);
            py = focal[1] + Math.sin(ang0) * rad;
            if (px < -short * 0.05 || px > W + short * 0.05 ||
                py < headerH * 0.4 || py > H + short * 0.05) break;
            pts.push([px, py]);
          }
          if (pts.length > 3)
            agents.push({ pts: pts, colour: bag(), w: 0.7 + rng() * 0.9 });
          continue;
        }
        if (mode < 0.30) {           /* ignite at the focal point */
          start = focal;
          target = clusters[Math.floor(rng() * clusters.length)];
        } else if (mode < 0.85) {    /* cluster to cluster */
          start = clusters[Math.floor(rng() * clusters.length)];
          target = clusters[Math.floor(rng() * clusters.length)];
          if (target === start) target = focal;
        } else {                     /* enter from a frame edge */
          var edge = Math.floor(rng() * 3);
          start = edge === 0 ? [0, headerH + rng() * bodyH]
                : edge === 1 ? [W, headerH + rng() * bodyH]
                : [rng() * W, H];
          target = clusters[Math.floor(rng() * clusters.length)];
        }
        if (perfect && start[0] > W / 2) start = [W - start[0], start[1]];
        ang0 = Math.atan2(target[1] - start[1], target[0] - start[0])
               + (rng() - 0.5) * 1.2;
        var path = steerPath(start[0], start[1], ang0,
          Math.round(14 + rng() * 22 + chaos * 12), target, 1);
        if (path.length > 3)
          agents.push({ pts: path, colour: bag(), w: 0.7 + rng() * 0.9 });
        /* branching: a real extra trail, counted in Agents */
        if (path.length > 10 && rng() < 0.16 + chaos * 0.28) {
          var bi = Math.floor(path.length * (0.45 + rng() * 0.3));
          var bp = path[bi];
          var bang = Math.atan2(path[bi][1] - path[bi - 1][1],
                                path[bi][0] - path[bi - 1][0])
                     + (rng() < 0.5 ? -1 : 1) * (0.6 + rng() * 0.7);
          var bpath = steerPath(bp[0], bp[1], bang,
            Math.round(8 + rng() * 14), focal, 1.4);
          if (bpath.length > 3)
            agents.push({ pts: bpath, colour: bag(), w: 0.5 + rng() * 0.6 });
        }
      }
      /* polish: cap total agents at ~60 so high-chaos renders stay readable */
      if (agents.length > 60) agents.length = 60;
      if (perfect) { /* mirror every trail: exact self-mirror */
        var mirrored = agents.map(function (a) {
          return { pts: a.pts.map(function (p) { return [W - p[0], p[1]]; }),
                   colour: a.colour, w: a.w };
        });
        agents = agents.concat(mirrored);
      }
      if (agents.length > 60) agents.length = 60; /* polish: cap after mirroring too */
      var agentCount = agents.length;
      var checksum = (fam.code ^ chaosByte ^ agentCount ^ rotation) & 255;

      /* parameter bitstream: body glyph families cycle its nibbles */
      var streamBits = bitsOf(fam.code, 4).concat(bitsOf(chaosByte, 8),
        bitsOf(agentCount & 255, 8), bitsOf(rotation, 3), bitsOf(checksum, 8));
      function nibbleAt(idx) {
        var v = 0;
        for (var k = 0; k < 4; k++)
          v = (v << 1) | streamBits[(idx + k) % streamBits.length];
        return v;
      }

      /* ---------- base listing (one generation, replicated) ---------- */
      var gutter = cols >= 7 ? 1 : 0;
      var rowIndent = [], rowBlank = [], indent = 0, blockLeft = 0, r, c;
      for (r = 0; r < rows; r++) {
        if (blockLeft-- <= 0) {
          indent = Math.floor(rng() * 3);
          blockLeft = 3 + Math.floor(rng() * 5);
          rowBlank.push(r > 0 && rng() < 0.35);
        } else rowBlank.push(rng() < 0.06);
        rowIndent.push(indent);
      }
      var cellBag = makeBag(rng, P);
      var base = []; /* base[r][c] = {glyph, colour} or null */
      for (r = 0; r < rows; r++) {
        var rowCells = [], tokLeft = 0, gapLeft = 0;
        for (c = 0; c < cols; c++) {
          var inToken = false;
          if (!rowBlank[r] && c >= gutter + rowIndent[r]) {
            if (tokLeft > 0) { inToken = true; tokLeft--; }
            else if (gapLeft > 0) { gapLeft--; }
            else {
              tokLeft = 1 + Math.floor(rng() * 6);
              gapLeft = 1 + Math.floor(rng() * 3);
              inToken = true; tokLeft--;
            }
          }
          if (!inToken) { rowCells.push(null); continue; }
          var nib = nibbleAt(r * cols + c);
          var glyph = nib % 10 === 9 ? 9
            : [0, 0, 0, 1, 4, 2, 3, 5, 6, 7][nib % 10];
          if (rng() < chaos * 0.18) glyph = Math.floor(rng() * 10);
          rowCells.push({ glyph: glyph, colour: cellBag() });
        }
        base.push(rowCells);
      }

      /* ---------- draw ---------- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* generation panels: tint + separators, tile the body area */
      var g;
      for (g = 0; g < panels; g++) {
        var px0 = portrait ? 0 : g * panelW;
        var py0 = portrait ? headerH + g * panelH : headerH;
        ctx.fillStyle = alpha(pickC(P.accents, g),
          0.05 + 0.10 * (panels > 1 ? g / (panels - 1) : 0));
        ctx.fillRect(px0, py0, panelW, panelH);
        if (g > 0) {
          ctx.strokeStyle = alpha(P.ink, 0.45); /* polish: panel separators more legible */
          ctx.lineWidth = Math.max(1, short * 0.0022);
          ctx.beginPath();
          if (portrait) { ctx.moveTo(0, py0); ctx.lineTo(W, py0); }
          else { ctx.moveTo(px0, headerH); ctx.lineTo(px0, H); }
          ctx.stroke();
        }
      }

      /* listing cells per generation, mutating as generations pass */
      for (g = 0; g < panels; g++) {
        var ox = (portrait ? 0 : g * panelW) + (panelW - cols * cell) / 2;
        var oy = (portrait ? headerH + g * panelH : headerH)
                 + (panelH - rows * cell) / 2;
        var mut = panels > 1 ? chaos * (0.05 + 0.30 * g / (panels - 1)) : 0;
        /* indent guides */
        ctx.strokeStyle = alpha(P.ink, 0.13);
        ctx.lineWidth = Math.max(1, cell * 0.05);
        for (var ig = 0; ig < 3; ig++) {
          var gx = ox + (gutter + ig) * cell - cell * 0.18;
          ctx.beginPath(); ctx.moveTo(gx, oy); ctx.lineTo(gx, oy + rows * cell);
          ctx.stroke();
        }
        for (r = 0; r < rows; r++) {
          /* Pseudo: rows phase-shift further each generation */
          var drift = pseudo ? ((r * (0.16 + chaos * 0.3) * (g + 1)) % 1) * cell : 0;
          for (c = 0; c < cols; c++) {
            var cc = (perfect && g === 1) ? cols - 1 - c : c;
            var cellDef = base[r][cc];
            var x = ox + c * cell + drift, y = oy + r * cell;
            if (gutter && c === 0) {
              /* line-number gutter: row index as binary dot position */
              var bit = (r >> (g % 3)) & 1;
              ctx.fillStyle = alpha(pickC(P.accents, g), 0.75);
              ctx.beginPath();
              ctx.arc(x + cell / 2, y + cell * (bit ? 0.32 : 0.68),
                      cell * 0.11, 0, Math.PI * 2);
              ctx.fill();
              continue;
            }
            var active = !!cellDef, glyph = cellDef ? cellDef.glyph : 4;
            var colour = cellDef ? cellDef.colour : P.ink;
            if (!perfect && g > 0 && rng() < mut) { /* mutation */
              var m = rng();
              if (m < 0.35) active = !active;
              else if (m < 0.75) glyph = (glyph + 1 + Math.floor(rng() * 4)) % 10;
              else colour = pickC(P.accents, g + c);
            }
            if (!active) continue;
            /* density hierarchy: focal / cluster boost, quiet zone */
            var mx = x + cell / 2, my = y + cell / 2;
            var dFocal = Math.sqrt((mx - focal[0]) * (mx - focal[0]) +
                                   (my - focal[1]) * (my - focal[1]));
            var qx = (perfect && g === 1) ? W - mx : mx;
            var dQuiet = Math.sqrt((qx - quiet[0]) * (qx - quiet[0]) +
                                   (my - quiet[1]) * (my - quiet[1]));
            var keep = 1.06 - (dFocal / (short * 1.15)) * 0.42
                       - (dQuiet < quietR ? 0.55 * (1 - dQuiet / quietR) : 0);
            var keepRoll = perfect ? hash01(r, cc, 1) : rng();
            if (keepRoll > keep) continue;
            var jx = ((perfect ? hash01(r, cc, 2) : rng()) - 0.5)
                     * chaos * cell * 0.22 * (perfect && g === 1 ? -1 : 1);
            var jy = ((perfect ? hash01(r, cc, 3) : rng()) - 0.5)
                     * chaos * cell * 0.22;
            var a = clamp(0.45 + keep * 0.55, 0.45, 1); /* polish: glyph alpha floor 0.45 */
            drawGlyph(ctx, x + jx, y + jy, cell, glyph, colour, a);
          }
        }
      }

      /* ---------- self-description header band ---------- */
      var hx0 = (W - headerCols * cell) / 2;
      ctx.fillStyle = alpha(P.ink, 0.08);
      ctx.fillRect(0, 0, W, headerH);
      ctx.strokeStyle = alpha(P.ink, 0.5);
      ctx.lineWidth = Math.max(1, short * 0.0025);
      ctx.beginPath(); ctx.moveTo(0, headerH); ctx.lineTo(W, headerH); ctx.stroke();

      function bitRow(row, bits, colour, startCol) {
        for (var i = 0; i < bits.length && startCol + i < headerCols; i++) {
          var x = hx0 + (startCol + i) * cell, y = row * cell;
          if (bits[i]) drawGlyph(ctx, x, y, cell, 1, colour, 1);
          else drawGlyph(ctx, x, y, cell, 8, colour, 0.8);
        }
        return startCol + bits.length;
      }
      function propBar(row, frac, colour, startCol) {
        var avail = headerCols - startCol - 1;
        if (avail < 2) return;
        var bw = avail * cell * clamp(frac, 0, 1);
        ctx.fillStyle = alpha(colour, 0.9);
        ctx.fillRect(hx0 + startCol * cell + cell * 0.14,
                     row * cell + cell * 0.34, bw, cell * 0.32);
        ctx.strokeStyle = alpha(colour, 0.45);
        ctx.lineWidth = Math.max(1, cell * 0.06);
        ctx.strokeRect(hx0 + startCol * cell + cell * 0.14,
                       row * cell + cell * 0.34, avail * cell, cell * 0.32);
      }
      /* row markers: bracket glyphs opening each header row */
      for (r = 0; r < headerRows; r++)
        drawGlyph(ctx, hx0, r * cell, cell, 2, P.ink, 0.9);
      var next = bitRow(0, bitsOf(fam.code, 4), P.ink, 1);
      next = bitRow(0, bitsOf(checksum, 8), pickC(P.accents, 0), next + 1);
      for (c = next + 1; c < headerCols; c++) /* bitstream filler */
        drawGlyph(ctx, hx0 + c * cell, 0, cell,
                  [0, 4, 6, 5][nibbleAt(c) % 4], pickC(P.accents, c), 0.75);
      next = bitRow(1, bitsOf(chaosByte, 8), pickC(P.accents, 1), 1);
      propBar(1, chaos, pickC(P.accents, 1), next + 1);
      next = bitRow(2, bitsOf(agentCount & 255, 8), pickC(P.accents, 2), 1);
      propBar(2, agentCount / 96, pickC(P.accents, 2), next + 1);
      /* palette index pattern: colour and segment height agree */
      for (c = 1; c < headerCols; c++) {
        var idx = (c - 1 + rotation) % 5;
        var segH = cell * (idx + 1) / 5;
        ctx.fillStyle = palette[idx];
        ctx.fillRect(hx0 + c * cell + cell * 0.16,
                     3 * cell + (cell - segH) / 2, cell * 0.68, segH);
      }

      /* ---------- synapse links between nearest clusters ---------- */
      ctx.lineWidth = Math.max(1, short * 0.0018);
      for (ci = 0; ci < clusters.length; ci++) {
        var best = -1, bestD = Infinity, cj;
        for (cj = 0; cj < clusters.length; cj++) {
          if (cj === ci) continue;
          var dd = Math.pow(clusters[ci][0] - clusters[cj][0], 2) +
                   Math.pow(clusters[ci][1] - clusters[cj][1], 2);
          if (dd < bestD) { bestD = dd; best = cj; }
        }
        if (best > ci) {
          ctx.strokeStyle = alpha(pickC(P.accents, ci), 0.4);
          ctx.beginPath();
          ctx.moveTo(clusters[ci][0], clusters[ci][1]);
          ctx.lineTo(clusters[best][0], clusters[best][1]);
          ctx.stroke();
        }
      }

      /* ---------- agent trails + sparks ---------- */
      for (ai = 0; ai < agents.length; ai++) {
        var ag = agents[ai];
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.strokeStyle = alpha(ag.colour, 0.22);
        ctx.lineWidth = Math.max(1.5, short * 0.009 * ag.w);
        ctx.beginPath();
        ag.pts.forEach(function (p, i) {
          if (i % 2 === 1 && i !== ag.pts.length - 1) return;
          if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
        });
        ctx.stroke();
        ctx.strokeStyle = alpha(ag.colour, 0.95);
        ctx.lineWidth = Math.max(1, short * 0.0038 * ag.w);
        ctx.beginPath();
        ag.pts.forEach(function (p, i) {
          if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
        });
        ctx.stroke();
        var end = ag.pts[ag.pts.length - 1];
        ctx.fillStyle = ag.colour;
        ctx.beginPath();
        ctx.arc(end[0], end[1], Math.max(1.5, short * 0.005 * ag.w),
                0, Math.PI * 2);
        ctx.fill();
        /* sparks along the trail, denser with chaos */
        var sparkEvery = Math.max(5, Math.round(12 - chaos * 7)); /* polish: cap spark density */
        for (var sp = sparkEvery; sp < ag.pts.length; sp += sparkEvery) {
          var sparkKey = perfect ? ai % (agents.length / 2) : ai;
          if ((perfect ? hash01(sparkKey, sp, 4) : rng()) < 0.35) continue;
          var spp = ag.pts[sp];
          var sr = short * (0.006 + (perfect ? hash01(sparkKey, sp, 5) : rng()) * 0.008);
          ctx.strokeStyle = alpha(P.ink, 0.85);
          ctx.lineWidth = Math.max(1, short * 0.002);
          ctx.beginPath();
          ctx.moveTo(spp[0] - sr, spp[1]); ctx.lineTo(spp[0] + sr, spp[1]);
          ctx.moveTo(spp[0], spp[1] - sr); ctx.lineTo(spp[0], spp[1] + sr);
          ctx.stroke();
        }
      }

      /* ---------- node clusters ---------- */
      var satSpecs = null;
      for (ci = 0; ci < clusters.length; ci++) {
        var cp = clusters[ci];
        if (!(perfect && ci % 2 === 1)) {
          satSpecs = [];
          var satCount = 3 + Math.floor(rng() * 5);
          for (var s0 = 0; s0 < satCount; s0++)
            satSpecs.push([rng() * Math.PI * 2, short * (0.03 + rng() * 0.05)]);
        }
        var sats = satSpecs.length;
        ctx.strokeStyle = alpha(pickC(P.accents, ci), 0.65);
        ctx.lineWidth = Math.max(1, short * 0.002);
        ctx.beginPath();
        ctx.arc(cp[0], cp[1], short * 0.022, 0, Math.PI * 2);
        ctx.stroke();
        for (var si = 0; si < sats; si++) {
          var sa = (perfect && ci % 2 === 1)
            ? Math.PI - satSpecs[si][0] : satSpecs[si][0];
          var sd = satSpecs[si][1];
          var sx = cp[0] + Math.cos(sa) * sd, sy = cp[1] + Math.sin(sa) * sd;
          ctx.strokeStyle = alpha(pickC(P.accents, ci + si), 0.5);
          ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(sx, sy); ctx.stroke();
          ctx.fillStyle = pickC(P.accents, ci + si);
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.5, short * 0.006), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = P.ink;
        ctx.beginPath();
        ctx.arc(cp[0], cp[1], Math.max(2, short * 0.009), 0, Math.PI * 2);
        ctx.fill();
      }

      /* ---------- focal ignition ---------- */
      var rings = 3 + Math.round(chaos * 3);
      for (var ri = 1; ri <= rings; ri++) {
        ctx.strokeStyle = alpha(pickC(P.accents, ri), 0.85 - ri * 0.1);
        ctx.lineWidth = Math.max(1.5, short * 0.004);
        ctx.beginPath();
        ctx.arc(focal[0], focal[1], short * 0.028 * ri, 0, Math.PI * 2);
        ctx.stroke();
      }
      var ticks = 12 + Math.round(chaos * 10);
      ctx.strokeStyle = alpha(P.ink, 0.9);
      ctx.lineWidth = Math.max(1, short * 0.0025);
      var tickSpec = null;
      for (var ti = 0; ti < ticks; ti++) {
        if (!(perfect && ti % 2 === 1))
          tickSpec = [(ti / ticks) * Math.PI * 2 + rng() * 0.15,
                      short * (0.02 + rng() * 0.035)];
        var ta = (perfect && ti % 2 === 1) ? Math.PI - tickSpec[0] : tickSpec[0];
        var tr0 = short * 0.030 * (rings + 0.4);
        var tr1 = tr0 + tickSpec[1];
        ctx.beginPath();
        ctx.moveTo(focal[0] + Math.cos(ta) * tr0, focal[1] + Math.sin(ta) * tr0);
        ctx.lineTo(focal[0] + Math.cos(ta) * tr1, focal[1] + Math.sin(ta) * tr1);
        ctx.stroke();
      }
      ctx.fillStyle = P.ink;
      ctx.beginPath();
      ctx.arc(focal[0], focal[1], Math.max(2.5, short * 0.016), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pickC(P.accents, 0);
      ctx.beginPath();
      ctx.arc(focal[0], focal[1], Math.max(1.5, short * 0.008), 0, Math.PI * 2);
      ctx.fill();

      /* thin frame rule on the edge itself */
      ctx.strokeStyle = alpha(P.ink, 0.55);
      ctx.lineWidth = Math.max(1.5, short * 0.003);
      ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2,
                     W - ctx.lineWidth, H - ctx.lineWidth);
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Generation', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Agents', value: String(agentCount) },
          { name: 'Chaos %', value: Math.round(chaos * 100) + '%' }
        ]
      };
    }
  };
})();
