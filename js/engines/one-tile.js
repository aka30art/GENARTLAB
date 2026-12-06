// ONE TILE — Truchet / aperiodic tiling engine for GENARTLAB
// (designed 6 Dec 2026 from the GART study, inventory-parts/gart-173-study.md
// §7 proposal 3: "one tile, turned at random — a small set of tile rules
// producing long wandering paths and a whole that never periodically repeats").
//
// Concept: a single tile rule, applied cell by cell across the frame with
// seeded rotations, so the local pattern is strict and the global picture
// never settles into a repeating period. Truchet arcs join into long
// wandering paths; the aperiodic-flavoured families arrange two tile
// shapes by seeded non-periodic rules (a Sturmian / Beatty word), so local
// clusters recur but the whole never repeats.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Truchet Arcs [arcs]       — every cell holds the same two quarter-circle
//                                arcs, each cell rotated by a seeded rng
//                                choice so arcs join into long wandering paths
//   Multi-scale  [multiscale] — some cells recursively subdivide into
//                                smaller Truchet cells before tiling
//   Hat Field    [hat]        — two tile shapes arranged by a seeded
//                                Sturmian word along the tiling walk
//   Penrose Stars [penrose]   — rhombus tiles in two angles arranged by a
//                                seeded rule, with 5-fold-ish star motifs
//                                at seeded centres
//
// HONESTY NOTE: Hat Field and Penrose Stars are aperiodic-FLAVOURED
// original systems inspired by the hat tiling (David Smith, 2022) and
// Penrose tilings — they use seeded non-periodic sequences and rhombus
// geometry to get the same "local clusters recur, the whole never repeats"
// feel. They do NOT implement the exact hat substitution mathematics or
// exact Penrose kite-and-dart / rhombus substitution, and must not be
// described as literal hat or Penrose tilings.
//
// Palette roles (no hardcoded colours): the lightest colour is the ground
// fill; the other four colours cycle through the tile fills via a bag
// whose first tokens hold each colour exactly once, so every colour
// appears in every render: ground as fill, four bag colours as tile fills.
// Arcs and outlines are drawn in ink (darkest) so the paths read.
//
// Aspect handling: cell counts are computed per axis from W and H
// separately (cols from W, rows from H), so landscape and portrait both
// fill the frame; arc radii use the smaller cell side, so circles stay
// true circles — no stretching, no cropping.
//
// Traits (exactly 4, real): Tile (family), Palette, Scale (cells across
// the long edge), Drift % (% of tiles rotated/flipped away from the base
// orientation). Seeded rng only; no DOM, offscreen canvas or ImageData;
// flat fills/strokes only, low-alpha overlays OK. Draw ops are
// count-bounded (a few thousand at most at 4096px).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'arcs',       name: 'Truchet Arcs' },
    { id: 'multiscale', name: 'Multi-scale' },
    { id: 'hat',        name: 'Hat Field' },
    { id: 'penrose',    name: 'Penrose Stars' }
  ];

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
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[sorted.length - 1];
    var ink = sorted[0];
    var tiles = cols.filter(function (c) { return c !== ground; });
    if (tiles.length < 4) tiles = cols.slice();
    if (!tiles.length) tiles = [ink];
    return { ground: ground, ink: ink, tiles: tiles };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each tile colour exactly once (shuffled),
     so the first tiles guarantee every colour; later tokens repeat. */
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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['one-tile'] = {
    id: 'one-tile',
    name: 'ONE TILE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F7F3EA', '#2E4A6B', '#C96A5A', '#E0A458', '#7FB3B0'];
      var paletteName = options.paletteName || 'ONE TILE Reference';
      var W = width, H = height;
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.tiles);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- grid: cells across the long edge, per-axis counts ---- */
      var scale = 8 + Math.floor(rng() * 9); /* 8-16 cells across long edge */
      var L = Math.max(W, H);
      var cell = L / scale;
      var cols = Math.max(1, Math.round(W / cell));
      var rows = Math.max(1, Math.round(H / cell));
      var cw = W / cols, ch = H / rows;
      var r = Math.min(cw, ch) / 2; /* arc radius: true circles */
      var scaleOut = Math.max(cols, rows);

      /* drift bookkeeping: tiles rotated/flipped away from base orientation */
      var tiles = 0, drifted = 0;
      function note(rot) { tiles++; if (rot !== 0) drifted++; }

      /* ---- Sturmian (Beatty) word: w(n) in {0,1}, non-periodic for
         irrational slope; seeded alpha/beta make it a fresh word per render.
         Used by Hat Field and Penrose Stars as the aperiodic-flavoured rule. */
      var alpha = 0.25 + rng() * 0.5;
      var beta = rng();
      function sturm(n) {
        return Math.floor((n + 1) * alpha + beta) - Math.floor(n * alpha + beta);
      }

      /* ---- shared tile painters ---- */
      function fillCell(x, y, w, h) {
        ctx.fillStyle = bag.next();
        ctx.fillRect(x, y, w, h);
      }
      /* two quarter-circle arcs in one cell, rotation 0-1.
         Base (rot 0): arcs centred on top-left and bottom-right corners.
         (The classic two-arc Truchet tile has only two distinct
         orientations; a 180-degree turn maps it onto itself, so the
         rotation is a coin flip and Drift % stays honest.)
         Arc endpoints sit on the shared cell edges at the same distance
         from the corner in both neighbours, so arcs join across cells
         into continuous paths whatever the cell aspect. */
      function truchetCell(x, y, w, h, rot, rad) {
        note(rot);
        var corners = [
          [x, y], [x + w, y], [x + w, y + h], [x, y + h]
        ];
        var pair = rot === 0 ? [0, 2] : [1, 3];
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(1, rad * 0.14);
        for (var k = 0; k < 2; k++) {
          var c = corners[pair[k]];
          /* start angle from the corner toward the first adjacent edge;
             a +90deg sweep lands on the second adjacent edge */
          var a0 = pair[k] * Math.PI / 2;
          ctx.beginPath();
          ctx.arc(c[0], c[1], rad, a0, a0 + Math.PI / 2);
          ctx.stroke();
        }
      }
      function rot2() { return Math.floor(rng() * 4); }
      function rotT() { return Math.floor(rng() * 2); }

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      if (fam.id === 'arcs') {
        for (var ry = 0; ry < rows; ry++) {
          for (var cx = 0; cx < cols; cx++) {
            var x = cx * cw, y = ry * ch;
            fillCell(x, y, cw, ch);
            truchetCell(x, y, cw, ch, rotT(), r);
          }
        }
      } else if (fam.id === 'multiscale') {
        for (var my = 0; my < rows; my++) {
          for (var mx = 0; mx < cols; mx++) {
            var mx0 = mx * cw, my0 = my * ch;
            if (rng() < 0.35) {
              /* subdivide into 2x2 smaller Truchet cells */
              var sw = cw / 2, sh = ch / 2, sr = r / 2;
              for (var sy = 0; sy < 2; sy++) {
                for (var sx = 0; sx < 2; sx++) {
                  var sx0 = mx0 + sx * sw, sy0 = my0 + sy * sh;
                  fillCell(sx0, sy0, sw, sh);
                  truchetCell(sx0, sy0, sw, sh, rotT(), sr);
                }
              }
            } else {
              fillCell(mx0, my0, cw, ch);
              truchetCell(mx0, my0, cw, ch, rotT(), r);
            }
          }
        }
      } else if (fam.id === 'hat') {
        /* two tile shapes: square (word 0) and hat-ish notched hexagon
           (word 1), arranged by the Sturmian word along the tiling walk,
           each rotated by a seeded quarter-turn. */
        var hatPts = [
          [0.18, 0.04], [0.82, 0.04], [0.98, 0.34], [0.70, 0.58],
          [0.86, 0.96], [0.14, 0.96], [0.02, 0.62], [0.30, 0.36]
        ];
        var n = Math.floor(rng() * 1000);
        for (var hy = 0; hy < rows; hy++) {
          for (var hx = 0; hx < cols; hx++, n++) {
            var hx0 = hx * cw, hy0 = hy * ch;
            var rot = rot2();
            note(rot);
            var isHat = sturm(n) === 1;
            ctx.save();
            ctx.translate(hx0 + cw / 2, hy0 + ch / 2);
            ctx.rotate(rot * Math.PI / 2);
            ctx.translate(-cw / 2, -ch / 2);
            ctx.beginPath();
            if (isHat) {
              ctx.moveTo(hatPts[0][0] * cw, hatPts[0][1] * ch);
              for (var hp = 1; hp < hatPts.length; hp++)
                ctx.lineTo(hatPts[hp][0] * cw, hatPts[hp][1] * ch);
              ctx.closePath();
            } else {
              ctx.rect(cw * 0.08, ch * 0.08, cw * 0.84, ch * 0.84);
            }
            ctx.fillStyle = bag.next();
            ctx.fill();
            ctx.strokeStyle = P.ink;
            ctx.lineWidth = Math.max(1, r * 0.08);
            ctx.stroke();
            ctx.restore();
          }
        }
      } else { /* penrose: rhombus tiles in two angles + star motifs */
        var n2 = Math.floor(rng() * 1000);
        for (var py = 0; py < rows; py++) {
          for (var px = 0; px < cols; px++, n2++) {
            var px0 = px * cw, py0 = py * ch;
            /* thin rhombus (36 deg) when the word says 1, thick (72 deg) else;
               orientation steps of 36 deg by seeded choice */
            var thin = sturm(n2) === 1;
            var ang = thin ? Math.PI / 5 : Math.PI * 2 / 5; /* acute angle */
            var ori = Math.floor(rng() * 5) * Math.PI / 5;
            note(ori === 0 ? 0 : 1);
            var s = Math.min(cw, ch) * 0.62;
            var d1 = s * Math.cos(ang / 2), d2 = s * Math.sin(ang / 2);
            var ccx = px0 + cw / 2, ccy = py0 + ch / 2;
            ctx.beginPath();
            for (var v = 0; v < 4; v++) {
              var va = ori + v * Math.PI / 2;
              var vx = ccx + Math.cos(va) * (v % 2 === 0 ? d1 : d2);
              var vy = ccy + Math.sin(va) * (v % 2 === 0 ? d1 : d2);
              if (v === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
            }
            ctx.closePath();
            ctx.fillStyle = bag.next();
            ctx.fill();
            ctx.strokeStyle = P.ink;
            ctx.lineWidth = Math.max(1, r * 0.07);
            ctx.stroke();
          }
        }
        /* star motifs: 5 thin rhombi radiating from seeded centres */
        var stars = 3 + Math.floor(rng() * 3);
        for (var st = 0; st < stars; st++) {
          var scx = W * (0.12 + rng() * 0.76), scy = H * (0.12 + rng() * 0.76);
          var srad = Math.min(cw, ch) * (1.1 + rng() * 0.5);
          var baseA = rng() * Math.PI * 2;
          for (var arm = 0; arm < 5; arm++) {
            var aa = baseA + arm * Math.PI * 2 / 5;
            var dA = srad * 0.62, dB = srad * 0.24;
            ctx.beginPath();
            ctx.moveTo(scx, scy);
            ctx.lineTo(scx + Math.cos(aa - 0.32) * dB, scy + Math.sin(aa - 0.32) * dB);
            ctx.lineTo(scx + Math.cos(aa) * dA, scy + Math.sin(aa) * dA);
            ctx.lineTo(scx + Math.cos(aa + 0.32) * dB, scy + Math.sin(aa + 0.32) * dB);
            ctx.closePath();
            ctx.fillStyle = bag.next();
            ctx.fill();
            ctx.strokeStyle = P.ink;
            ctx.lineWidth = Math.max(1, r * 0.07);
            ctx.stroke();
          }
        }
      }

      ctx.restore();

      var driftPct = tiles ? Math.round(drifted / tiles * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Tile', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Scale', value: scaleOut },
          { name: 'Drift %', value: driftPct + '%' }
        ]
      };
    }
  };
})();
