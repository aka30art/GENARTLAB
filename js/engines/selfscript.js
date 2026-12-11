// SELFSCRIPT — self-describing cellular-program engine for GENARTLAB.
// Rebuilt from scratch 11 Dec 2026. The previous version read as nonsense:
// a code-listing of random abstract glyphs with "neural" noise-agent
// trails scribbled over it — nothing on the canvas followed a rule a
// viewer could read. See inventory-parts/selfscript.md.
//
// Principle (from 1960s computer-art formalism — Vera Molnár's systematic
// variations, Manfred Mohr's rule-made drawings, plotter and punch-card
// sheets, Wolfram's elementary cellular automata, Larva Labs' Quine idea of
// a work that contains its own program — principles only, nothing copied):
// the artwork IS the output of a deterministic program, and the program is
// printed on the sheet as its legend, so the picture visibly encodes its
// own rule.
//
// Sheet anatomy (cell grid, square cells, centred so partial cells at the
// frame edges are symmetric — the grid runs edge to edge at every ratio):
//   * Rule header  — the complete rule table: every neighbourhood icon
//     with its output cell beneath, coloured exactly as that rule entry is
//     coloured in the field; a binary register of the rule / code number;
//     a hairline divider.
//   * Field        — the evolved program, one glyph per live cell.
//   * Left gutter  — generation ruler (tick every row, longer every 4th,
//     a bar every 16th).
//   * Right gutter — checksum column: row population parity.
//
// Programs (forcePattern ids):
//   Elementary [elementary]  k=2 r=1 rule (curated, ≥4 firing entries);
//                            each live cell is coloured by the rule entry
//                            that produced it (the legend shows the key).
//   Totalistic [totalistic]  k=3 totalistic code (sum 0..6 → state), cells
//                            coloured by state × (changed | persisted).
//   Parity Bloom [parity]    2-D XOR rule (von Neumann or Moore stencil)
//                            from a small seed; colour = birth generation
//                            mod 4, so the self-similar bloom shows its
//                            growth rings.
// Seeds: Single Cell / Random Row / Sparse Seeds (elementary, totalistic).
// Layout: Cascade (time runs down) or Mirror (time runs up and down from a
// central seed row) for 1-D programs.
// Syntax (glyph set): Blocks, Dots, Runs (merged pill bars), Punch (punch-
// card slots).
//
// Palette: ground = darkest or lightest (whichever gives the 4 inks the
// best contrast); the 4 inks key the rule entries / states / growth rings
// and also draw the header, ruler and checksum, so all 5 colours are used.
// Traits (exactly 4): Program, Palette, Rule, Syntax.
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  function hexRgb(h) { h = String(h).replace('#', ''); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function relLum(rgb) { return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]); }
  function contrast(a, b) { var x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function weighted(rng, items) { var t = 0, i; for (i = 0; i < items.length; i++) t += items[i][1]; var r = rng() * t; for (i = 0; i < items.length; i++) { r -= items[i][1]; if (r < 0) return items[i][0]; } return items[items.length - 1][0]; }

  // curated elementary rules with ≥ 4 firing entries and rich structure
  // (even rules only: an odd rule fires on the empty neighbourhood and
  // floods the background every other row, which reads as noise)
  var RULES = [30, 54, 62, 86, 90, 94, 106, 110, 118, 122, 126, 150, 182];
  var LEFTWARD = { 106: 1, 110: 1 };
  function popcount(n) { var c = 0; while (n) { c += n & 1; n >>= 1; } return c; }

  function roundRectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5); ctx.closePath();
  }

  function render(ctx, W, H, rng, options) {
    options = options || {};
    var pal = (options.palette && options.palette.length) ? options.palette.slice() : ['#F1ECE2', '#1D1D1F', '#D1462F', '#2F6F9F', '#E0A526'];
    var P = pal.map(hexRgb);
    var n = P.length;
    var S = Math.min(W, H);

    // ---- palette: ground = extreme with best worst-case ink contrast ----
    var byL = pal.map(function (c, i) { return i; }).sort(function (a, b) { return relLum(P[a]) - relLum(P[b]); });
    function minC(g) { var m = Infinity; for (var i = 0; i < n; i++) if (i !== g) m = Math.min(m, contrast(P[i], P[g])); return m; }
    var gI = minC(byL[0]) >= minC(byL[n - 1]) * (rng() < 0.5 ? 0.8 : 1.25) ? byL[0] : byL[n - 1];
    var inks = byL.filter(function (i) { return i !== gI; }).sort(function (a, b) { return contrast(P[b], P[gI]) - contrast(P[a], P[gI]); });
    while (inks.length < 4) inks.push(inks[inks.length - 1]);
    var ground = pal[gI];
    var key = inks.map(function (i) { return pal[i]; }); // key[0] = strongest ink

    var program = options.forcePattern || weighted(rng, [['elementary', 46], ['totalistic', 30], ['parity', 24]]);
    var syntax = options.forceSyntax || weighted(rng, [['blocks', 30], ['dots', 22], ['runs', 26], ['punch', 22]]);

    // ---- grid ----
    var across = rng.int(44, 70);
    var c = S / across;
    var cols = Math.ceil(W / c), rows = Math.ceil(H / c);
    if ((cols - W / c) % 2) cols++;
    if ((rows - H / c) % 2) rows++;
    var gx0 = (W - cols * c) / 2, gy0 = (H - rows * c) / 2;
    var gutL = 3, gutR = 2;
    // header runs on its own coarser grid (hs × cell) so the printed rule
    // reads at a glance: rows = blank, icons, outputs, blank, register
    var hs = Math.max(1, Math.min(3, Math.floor((cols - gutL - gutR) / 33)));
    var headRows = 5 * hs + 1;
    var fc0 = gutL, fcols = cols - gutL - gutR;
    var fr0 = headRows + 1, frows = rows - fr0;

    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);

    // ---- run the program ----
    // grid[r][x] = 0 (dead) or ink index 1..4 (colour key)
    var grid = [], ruleLabel = '', legend = null, i, x, y;
    var layout = 'cascade', seedMode = '';
    function blankRow() { var a = new Array(fcols); for (var q = 0; q < fcols; q++) a[q] = 0; return a; }
    if (program === 'elementary' || program === 'totalistic') {
      layout = rng() < 0.3 ? 'mirror' : 'cascade';
      seedMode = weighted(rng, [['single', 42], ['block', 34], ['sparse', 24]]);
      var steps = layout === 'mirror' ? Math.ceil(frows / 2) + 1 : frows;
      var state = new Array(fcols);
      for (x = 0; x < fcols; x++) state[x] = 0;
      var mid = Math.floor(fcols / 2);
      var rule = 0, code = [];
      var best = null;
      for (var tryN = 0; tryN < 40; tryN++) {
        var st0 = state.slice();
        if (program === 'elementary') {
          rule = rng.pick(RULES);
        } else {
          code = [0]; for (i = 1; i < 7; i++) code.push(rng.int(0, 2));
          if (code.every(function (v, j) { return j === 0 || v === code[1]; })) continue;
        }
        if (seedMode === 'single') st0[program === 'elementary' && LEFTWARD[rule] ? fcols - 3 : mid] = program === 'totalistic' ? rng.int(1, 2) : 1;
        else if (seedMode === 'block') { var bwid = Math.max(6, Math.floor(fcols * rng.range(0.12, 0.3))); for (x = mid - (bwid >> 1); x < mid + (bwid >> 1); x++) st0[x] = rng() < 0.5 ? (program === 'totalistic' ? rng.int(1, 2) : 1) : 0; st0[mid] = 1; }
        else if (seedMode === 'random') for (x = 0; x < fcols; x++) st0[x] = rng() < 0.5 ? (program === 'totalistic' ? rng.int(1, 2) : 1) : 0;
        else { var ns = rng.int(3, 6); for (i = 0; i < ns; i++) st0[Math.floor((i + 0.5) / ns * fcols)] = program === 'totalistic' ? rng.int(1, 2) : 1; }
        var rowsOut = [], fired = [], cur = st0, seen = {}, distinct = 0, live = 0;
        for (var t = 0; t < steps; t++) {
          var keyRow = blankRow();
          var nxt = new Array(fcols);
          for (x = 0; x < fcols; x++) {
            var l = cur[(x - 1 + fcols) % fcols], m0 = cur[x], r0 = cur[(x + 1) % fcols];
            if (program === 'elementary') {
              var pat = (l << 2) | (m0 << 1) | r0;
              nxt[x] = (rule >> pat) & 1;
            } else nxt[x] = code[l + m0 + r0];
          }
          rowsOut.push(cur);
          var h = cur.join('');
          if (!seen[h]) { seen[h] = 1; distinct++; }
          for (x = 0; x < fcols; x++) if (cur[x]) live++;
          fired.push(t === 0 ? null : null);
          cur = nxt;
        }
        var density = live / (steps * fcols);
        var score = (distinct / steps) * (density > 0.08 && density < 0.75 ? 1 : 0.2);
        // every ink must key something: ≥ 4 distinct firing entries
        // (elementary) or all four state × change classes (totalistic)
        var cls = {};
        for (var tt = 1; tt < rowsOut.length; tt++) {
          var pr = rowsOut[tt - 1], rw0 = rowsOut[tt];
          for (x = 0; x < fcols; x++) {
            if (!rw0[x]) continue;
            var kk = program === 'elementary' ? ((pr[(x - 1 + fcols) % fcols] << 2) | (pr[x] << 1) | pr[(x + 1) % fcols]) : (rw0[x] * 2 + (rw0[x] === pr[x] ? 0 : 1));
            cls[kk] = (cls[kk] || 0) + 1;
          }
        }
        var nCls = Object.keys(cls).filter(function (q) { return cls[q] >= Math.max(3, live * 0.01); }).length;
        if (nCls < 4) score *= 0.05;
        if (!best || score > best.score) best = { score: score, rows: rowsOut, rule: rule, code: code.slice(), seed: st0 };
        if (score > 0.6) break;
      }
      rule = best.rule; code = best.code;
      // colour key per cell
      var counts = {};
      var keyed = best.rows.map(function (row, t) {
        var out = blankRow();
        for (x = 0; x < fcols; x++) {
          if (!row[x]) continue;
          if (t === 0) { out[x] = 1; continue; }
          var prev = best.rows[t - 1];
          if (program === 'elementary') {
            var pt = (prev[(x - 1 + fcols) % fcols] << 2) | (prev[x] << 1) | prev[(x + 1) % fcols];
            out[x] = 'p' + pt; counts['p' + pt] = (counts['p' + pt] || 0) + 1;
          } else {
            var tag = 's' + row[x] + (row[x] === prev[x] ? 'k' : 'n');
            out[x] = tag; counts[tag] = (counts[tag] || 0) + 1;
          }
        }
        return out;
      });
      // rank tags by frequency → inks round-robin, so every ink is used
      var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || (a < b ? -1 : 1); });
      var tagInk = {};
      if (program === 'totalistic') {
        // state 1 → inks 1/3, state 2 → inks 2/4 (persisted / newly changed)
        tagInk = { s1k: 1, s1n: 3, s2k: 2, s2n: 4 };
      } else tags.forEach(function (tg, j) { tagInk[tg] = (j % 4) + 1; });
      keyed = keyed.map(function (row) { return row.map(function (v) { return v === 0 ? 0 : v === 1 ? 1 : tagInk[v]; }); });
      if (layout === 'mirror') {
        var half = keyed, full = [];
        var centre = Math.floor(frows / 2);
        for (y = 0; y < frows; y++) { var dt = Math.abs(y - centre); full.push(half[Math.min(dt, half.length - 1)]); }
        grid = full;
      } else grid = keyed;
      if (program === 'elementary') {
        ruleLabel = 'Rule ' + rule;
        legend = { kind: 'elem', entries: [] };
        for (i = 7; i >= 0; i--) legend.entries.push({ pat: i, out: (rule >> i) & 1, ink: tagInk['p' + i] || 1 });
        legend.bits = rule; legend.nbits = 8;
      } else {
        var num = 0; for (i = 6; i >= 0; i--) num = num * 3 + code[i];
        ruleLabel = 'Code ' + num;
        legend = { kind: 'tot', code: code, bits: num, nbits: 12 };
      }
    } else {
      // 2-D parity bloom
      var moore = rng() < 0.45;
      var motif = rng.pick([[[0, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[0, 0], [0, 1]]]);
      var reach = Math.min(fcols, frows);
      var Tmin = Math.floor(reach * 0.36), Tmax = Math.floor(reach * 0.62);
      // XOR rules are linear: generation T is a superposition of seed copies
      // set by T's binary digits, so 3–4 set bits give a rich self-similar
      // bloom (1 bit = sparse copies, many bits = noise)
      var cands = [];
      for (var tc = Tmin; tc <= Tmax; tc++) { var pc = popcount(tc); if (pc === 3 || pc === 4) cands.push(tc); }
      if (!cands.length) cands.push(Tmax);
      var T = cands[cands.length - 1];
      var targetDensity = rng.range(0.16, 0.3), bestScore = Infinity, bestT = T, snap = null;
      // simulate on an unbounded-equivalent padded lattice (no edge
      // truncation, so superposition stays exact), then crop to the field
      var pad = T + 3, PW = fcols + 2 * pad, PH = frows + 2 * pad;
      var A = new Uint8Array(PW * PH), B = new Uint8Array(PW * PH), born = new Int16Array(PW * PH).fill(-1);
      var cy0 = pad + Math.floor(frows / 2), cx0 = pad + Math.floor(fcols / 2);
      // one seed per square tile along the long axis (linear rule: the
      // blooms superpose exactly, so long frames become a symmetric quilt)
      var nSeeds = Math.max(1, Math.round(Math.max(fcols, frows) / Math.min(fcols, frows)));
      var seedsAt = [];
      for (var si = 0; si < nSeeds; si++) {
        var f = (si + 0.5) / nSeeds;
        seedsAt.push(fcols >= frows ? [pad + Math.floor(fcols * f), cy0] : [cx0, pad + Math.floor(frows * f)]);
      }
      seedsAt.forEach(function (sp) { motif.forEach(function (p) { var o = (sp[1] + p[1]) * PW + sp[0] + p[0]; A[o] ^= 1; born[o] = 0; }); });
      for (var g = 1; g <= T; g++) {
        var lo = Math.max(1, Math.min(cy0, cx0) - g - 2);
        var y0b = 1, y1b = PH - 2, x0b = 1, x1b = PW - 2;
        void lo;
        for (y = y0b; y <= y1b; y++) {
          var o0 = y * PW;
          for (x = x0b; x <= x1b; x++) {
            var o1 = o0 + x;
            var sN = A[o1 - PW] + A[o1 + PW] + A[o1 - 1] + A[o1 + 1];
            if (moore) sN += A[o1 - PW - 1] + A[o1 - PW + 1] + A[o1 + PW - 1] + A[o1 + PW + 1];
            var v = sN & 1;
            B[o1] = v;
            if (v && born[o1] < 0) born[o1] = g;
          }
        }
        var tmpA = A; A = B; B = tmpA;
        if (cands.indexOf(g) >= 0) {
          var liveN = 0;
          for (y = 0; y < frows; y++) { var bb = (y + pad) * PW + pad; for (x = 0; x < fcols; x++) liveN += A[bb + x]; }
          var dScore = Math.abs(liveN / (fcols * frows) - targetDensity) * (1 + 0.1 * rng());
          if (dScore < bestScore) { bestScore = dScore; bestT = g; snap = { A: A.slice(), born: born.slice() }; }
        }
      }
      T = bestT; A = snap.A; born = snap.born;
      // growth rings: first-birth generation quantised into 4 keyed bands
      var ringW = Math.max(2, Math.round(T / rng.int(6, 10)));
      grid = [];
      for (y = 0; y < frows; y++) {
        var out = new Array(fcols), base = (y + pad) * PW + pad;
        for (x = 0; x < fcols; x++) out[x] = A[base + x] ? ((Math.floor(Math.max(0, born[base + x]) / ringW) % 4) + 1) : 0;
        grid.push(out);
      }
      ruleLabel = (moore ? 'Moore' : 'Von Neumann') + ' XOR · ' + T + ' gen';
      legend = { kind: 'parity', moore: moore, bits: T, nbits: 10 };
      layout = 'bloom';
    }

    // ---- glyph drawing ----
    var inset = c * (syntax === 'punch' ? 0.22 : 0.14);
    function cellX(col) { return gx0 + col * c; }
    function cellY(row) { return gy0 + row * c; }
    function glyph(col, row, ink) {
      var x0 = cellX(col), y0 = cellY(row);
      ctx.fillStyle = key[ink - 1];
      ctx.beginPath();
      if (syntax === 'dots') ctx.arc(x0 + c / 2, y0 + c / 2, c * 0.36, 0, TAU);
      else if (syntax === 'punch') roundRectPath(ctx, x0 + c * 0.3, y0 + c * 0.12, c * 0.4, c * 0.76, c * 0.12);
      else ctx.rect(x0 + inset, y0 + inset, c - 2 * inset, c - 2 * inset);
      ctx.fill();
    }
    // field
    for (y = 0; y < frows; y++) {
      var row = grid[y]; if (!row) continue;
      if (syntax === 'runs') {
        x = 0;
        while (x < fcols) {
          if (!row[x]) { x++; continue; }
          var ink0 = row[x], x1 = x;
          while (x1 + 1 < fcols && row[x1 + 1] === ink0) x1++;
          ctx.fillStyle = key[ink0 - 1]; ctx.beginPath();
          roundRectPath(ctx, cellX(fc0 + x) + inset, cellY(fr0 + y) + inset, (x1 - x + 1) * c - 2 * inset, c - 2 * inset, (c - 2 * inset) / 2);
          ctx.fill();
          x = x1 + 1;
        }
      } else for (x = 0; x < fcols; x++) if (row[x]) glyph(fc0 + x, fr0 + y, row[x]);
    }

    // ---- header: the program printed as its own legend ----
    var lw = Math.max(1, c * 0.08);
    var hc = c * hs, hin = inset * hs, hfcols = Math.floor((cols - gutL - gutR) / hs);
    var hx0 = cellX(fc0) + ((cols - gutL - gutR) - hfcols * hs) * c / 2, hy0 = gy0;
    function hX(col) { return hx0 + col * hc; }
    function hY(row) { return hy0 + row * hc; }
    var hlw = lw * Math.sqrt(hs);
    function hollow(col, row, colr) {
      ctx.strokeStyle = colr; ctx.lineWidth = hlw;
      ctx.strokeRect(hX(col) + hin + hlw / 2, hY(row) + hin + hlw / 2, hc - 2 * hin - hlw, hc - 2 * hin - hlw);
    }
    function solid(col, row, colr) { ctx.fillStyle = colr; ctx.fillRect(hX(col) + hin, hY(row) + hin, hc - 2 * hin, hc - 2 * hin); }
    var hdrInk = key[0];
    var units = [];
    if (legend.kind === 'elem') {
      // 8 icons × (3 cells + 1 gap)
      var span = 8 * 4 - 1, start = Math.max(0, Math.floor((hfcols - span) / 2));
      legend.entries.forEach(function (e, j) {
        var cx = start + j * 4;
        for (var b = 0; b < 3; b++) { if ((e.pat >> (2 - b)) & 1) solid(cx + b, 1, hdrInk); else hollow(cx + b, 1, hdrInk); }
        if (e.out) solid(cx + 1, 2, key[e.ink - 1]); else hollow(cx + 1, 2, key[3]);
      });
      units = [start, span];
    } else if (legend.kind === 'tot') {
      // 7 sums: sum shown as a bar of 0..6 pips, output state beneath
      var span2 = 7 * 4 - 1, st2 = Math.max(0, Math.floor((hfcols - span2) / 2));
      for (var sIdx = 6; sIdx >= 0; sIdx--) {
        var cx2 = st2 + (6 - sIdx) * 4;
        // pips: sum in base-3 across the 3 cells (cell value = min(2, remaining))
        var rem = sIdx;
        for (var b2 = 0; b2 < 3; b2++) { var v = Math.min(2, rem); rem -= v; if (v === 2) solid(cx2 + b2, 1, hdrInk); else if (v === 1) { ctx.fillStyle = hdrInk; ctx.fillRect(hX(cx2 + b2) + hin, hY(1) + hc / 2, hc - 2 * hin, hc / 2 - hin); hollow(cx2 + b2, 1, hdrInk); } else hollow(cx2 + b2, 1, hdrInk); }
        var o = legend.code[sIdx];
        if (o === 0) hollow(cx2 + 1, 2, key[3]); else { solid(cx2 + 1, 2, key[o - 1]); }
      }
      // state-change key: persisted vs newly changed inks
      units = [st2, span2];
    } else {
      // stencil icon (3×3) → XOR → output, centred
      var sx = Math.floor(hfcols / 2) - 4;
      for (var yy2 = 0; yy2 < 3; yy2++) for (var xx2 = 0; xx2 < 3; xx2++) {
        var on = legend.moore ? !(xx2 === 1 && yy2 === 1) : ((xx2 === 1) !== (yy2 === 1));
        var hrow = yy2 < 1 ? 1 : yy2 === 1 ? 2 : 3;
        if (on) solid(sx + xx2, hrow, hdrInk); else hollow(sx + xx2, hrow, key[3]);
      }
      // ⊕ operator: ring + cross, then output cells keyed by growth ring
      var ox = hX(sx + 4) + hc / 2, oy = hY(2) + hc / 2;
      ctx.strokeStyle = hdrInk; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(ox, oy, hc * 0.34, 0, TAU);
      ctx.moveTo(ox - hc * 0.34, oy); ctx.lineTo(ox + hc * 0.34, oy); ctx.moveTo(ox, oy - hc * 0.34); ctx.lineTo(ox, oy + hc * 0.34); ctx.stroke();
      for (var k4 = 0; k4 < 4; k4++) solid(sx + 6 + k4, 2, key[k4]);
      units = [sx, 10];
    }
    // register: rule/code/generation number in binary, centred on row 4
    var nb = legend.nbits, rs = Math.floor((hfcols - (nb * 2 - 1)) / 2);
    for (i = 0; i < nb; i++) {
      var bit = (legend.bits >> (nb - 1 - i)) & 1;
      var colr = key[1 + (i % 3)];
      if (bit) solid(rs + i * 2, 4, colr); else hollow(rs + i * 2, 4, key[3]);
    }
    // divider hairline across the full width
    ctx.fillStyle = hdrInk;
    ctx.fillRect(0, cellY(headRows) + c * 0.5 - lw / 2, W, lw);

    // ---- left gutter: generation ruler ----
    for (y = 0; y < frows; y++) {
      var ty = cellY(fr0 + y) + c / 2;
      var len = (y % 16 === 0) ? c * 1.6 : (y % 4 === 0) ? c * 0.9 : c * 0.45;
      ctx.fillStyle = (y % 16 === 0) ? key[1] : key[2];
      ctx.fillRect(cellX(gutL) - c * 0.3 - len, ty - lw / 2, len, lw);
    }
    // ---- right gutter: checksum (row population parity) ----
    for (y = 0; y < frows; y++) {
      var pop = 0, rw2 = grid[y]; if (!rw2) continue;
      for (x = 0; x < fcols; x++) if (rw2[x]) pop++;
      if (pop & 1) solid(cols - gutR + 0, fr0 + y, key[3]);
      else { ctx.fillStyle = key[3]; ctx.fillRect(cellX(cols - gutR) + c * 0.3, cellY(fr0 + y) + c / 2 - lw / 2, c * 0.4, lw); }
    }
    ctx.restore();
    void units;

    var PROGRAM_NAME = { elementary: 'Elementary', totalistic: 'Totalistic', parity: 'Parity Bloom' };
    var SYNTAX_NAME = { blocks: 'Blocks', dots: 'Dots', runs: 'Runs', punch: 'Punch' };
    var SEED_NAME = { single: 'Single Cell', block: 'Random Block', random: 'Random Row', sparse: 'Sparse Seeds' };
    var progVal = PROGRAM_NAME[program] + (layout === 'mirror' ? ' · Mirror' : '') + (seedMode ? ' · ' + SEED_NAME[seedMode] : '');
    return {
      pattern: PROGRAM_NAME[program], paletteName: options.paletteName,
      coloursUsed: pal.slice(), density: fcols * frows, discPercent: null,
      traitList: [
        { name: 'Program', value: progVal },
        { name: 'Palette', value: options.paletteName },
        { name: 'Rule', value: ruleLabel },
        { name: 'Syntax', value: SYNTAX_NAME[syntax] }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['selfscript'] = {
    id: 'selfscript', name: 'SELFSCRIPT', supportsExternalPalette: true,
    families: [{ id: 'elementary', name: 'Elementary' }, { id: 'totalistic', name: 'Totalistic' }, { id: 'parity', name: 'Parity Bloom' }],
    traits: { density: true, disc: false }, render: render
  };
})();
