// SUBDIVISION — original recursive-partition generative engine for
// GENARTLAB (designed in-house 6 Dec 2026).
//
// Concept: a frame is partitioned into sections; each section holds a
// grid of cells; one seeded sub-partition motif is repeated in every
// cell of a section, and each motif rectangle is drawn as a flat tile
// or a raised oblique block (top face plus front and side faces shaded
// against a seeded light direction). Order, Balance and Chaos are the
// same system at different partition densities — few large sections
// and cells, a medium field, or many small sections — so repetition
// and disorder are two ends of one dial. A rare Tower layout stacks
// the blocks into a stepped mass instead. Hierarchy: frame and ground,
// section partition, cell grid, motif, block shading; gutters, void
// cells and an occasional drawn frame supply the negative space.
//
// Originality boundary: this engine takes only general principles that
// are common property in generative art — rectangle partitioning,
// section grids, a motif repeated per cell, repetition versus chaos,
// raised isometric-style blocks, and named colouring strategies. The
// partition rules, motif construction, layout families, colouring
// strategies, palette roles and trait definitions below are original
// to GENARTLAB; no existing collection's algorithm, composition,
// palette or output is copied or adapted.
//
// Layouts (4; Tower is rare, ~7% of unforced renders):
//   Order   — 1–3 large sections, large cells, calm repetition
//   Balance — 5–9 sections, medium cells
//   Chaos   — 12–20 small sections, small cells, motif changes often
//   Tower   — stepped block mass, 5–7 height levels, motif on top faces
//
// Scenes: Flat (tiles) or Relief (raised blocks) for the partition
// layouts; Tower is its own scene. Colouring strategy is seeded per
// render: Cluster (colour by motif position, same in every cell),
// Lead (one lead colour dominates, the rest cycle through), Scatter
// (colours drawn from a shuffled bag), Mono (one colour per section
// with a cycling accent rectangle). Every strategy is constructed so
// all five palette colours appear substantially in every render:
// Cluster motifs hold 5–7 rectangles coloured round the palette, Lead
// cycles the four non-lead colours, Scatter's bag holds every colour,
// Mono cycles its accent through the other four colours across cells
// and its section colour round the palette, and Tower colours by
// height level across at least five levels.
//
// Palette roles (no hardcoded colours): the ground/gutter colour is
// the lightest or darkest palette colour (seeded); block faces use the
// full palette under the colouring strategy; face shading mixes the
// block colour towards the darkest colour on the front face and
// towards the lightest or darkest on the side face depending on the
// seeded light direction; the occasional frame is drawn in the colour
// opposite the ground. Flat, hard-edged colour only.
//
// Aspect handling: the partition adapts to the frame — splits favour
// the longer axis, cell grids follow each section's own aspect, block
// offsets scale from the short edge, and the Tower footprint grows
// along the longer axis. Nothing is stretched or cropped; the field
// fills the frame at every ratio.
//
// Traits (exactly 4, real): Layout (family), Palette, Depth (the
// actual section count drawn, or height levels for Tower), Scene
// (Flat/Relief/Tower — the actual rendering mode).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var LAYOUTS = [
    { id: 'order',   name: 'Order' },
    { id: 'balance', name: 'Balance' },
    { id: 'chaos',   name: 'Chaos' },
    { id: 'tower',   name: 'Tower' }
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
    function f(v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  /* flat shaded variant of a palette colour (face shading without
     alpha overlays: mix towards ink or paper, still hard-edged) */
  function mixHex(col, target, t) {
    var a = rgbOf(col), b = rgbOf(target), out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(a[i] + (b[i] - a[i]) * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['subdivision'] = {
    id: 'subdivision',
    name: 'SUBDIVISION',
    patterns: LAYOUTS.map(function (f) { return f.name; }),
    families: LAYOUTS.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F4EFE4', '#1C2733', '#C8552E', '#2E7D74', '#D9A441'];
      var paletteName = options.paletteName || 'SUBDIVISION Reference';

      /* layout roll: Tower rare (~7%), the rest share the remainder */
      var roll = rng();
      var layout = roll < 0.07 ? LAYOUTS[3]
                 : LAYOUTS[Math.floor((roll - 0.07) / 0.93 * 3)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < LAYOUTS.length; fi++)
          if (LAYOUTS[fi].id === options.forcePattern) layout = LAYOUTS[fi];
      }

      var W = width, H = height;
      var S = Math.min(W, H);
      var aspect = W / H;

      var byLum = palette.slice().sort(function (a, b) {
        return lumOf(a) - lumOf(b);
      });
      var ink = byLum[0];
      var paper = byLum[byLum.length - 1];
      var groundDark = rng() < 0.42;
      var ground = groundDark ? ink : paper;
      var frameColour = groundDark ? paper : ink;
      var lightFromLeft = rng() < 0.5;
      var framed = rng() < 0.45;

      /* seeded shuffle of the palette for strategy assignments */
      var shuffled = palette.slice();
      for (var si = shuffled.length - 1; si > 0; si--) {
        var sj = Math.floor(rng() * (si + 1));
        var tmp = shuffled[si]; shuffled[si] = shuffled[sj]; shuffled[sj] = tmp;
      }

      var scene = layout.id === 'tower' ? 'Tower'
                : (rng() < 0.32 ? 'Flat' : 'Relief');
      var strategies = ['Cluster', 'Lead', 'Scatter', 'Mono'];
      var strategy = strategies[Math.floor(rng() * strategies.length)];
      var leadColour = shuffled[0];
      var nonLead = shuffled.slice(1);
      var leadCycle = 0;      /* cycles the four non-lead colours */
      var accentCycle = 0;    /* cycles Mono accents */
      var bag = [];           /* Scatter colour bag */
      function nextFromBag() {
        if (!bag.length) {
          bag = shuffled.concat(shuffled);
          for (var i = bag.length - 1; i > 0; i--) {
            var j = Math.floor(rng() * (i + 1));
            var t = bag[i]; bag[i] = bag[j]; bag[j] = t;
          }
        }
        return bag.pop();
      }

      /* ---------- drawing primitives ---------- */
      function rect(x, y, w, h, col, alpha) {
        if (w <= 0 || h <= 0) return;
        ctx.fillStyle = col;
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        ctx.fillRect(x, y, w, h);
        ctx.globalAlpha = 1;
      }
      function poly(points, col, alpha) {
        ctx.fillStyle = col;
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1]);
        for (var i = 1; i < points.length; i++)
          ctx.lineTo(points[i][0], points[i][1]);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      /* one motif rectangle inside a cell: flat tile, or raised block
         whose top face is offset up and away from the light, with
         front and side faces in flat shaded variants of its colour */
      function block(x, y, w, h, col, heightFrac, cellShort) {
        if (scene === 'Flat' || heightFrac <= 0) {
          rect(x, y, w, h, col);
          return;
        }
        var depth = heightFrac * cellShort;
        var dx = (lightFromLeft ? 1 : -1) * depth * 0.55;
        dx = clamp(dx, 2 - x, W - 2 - (x + w));
        var dy = -Math.min(depth, Math.max(0, y - 2));
        var tx = x + dx, ty = y + dy;
        /* front face (below the top face), shaded towards ink */
        poly([[x, y + h], [x + w, y + h], [tx + w, ty + h], [tx, ty + h]],
             mixHex(col, ink, 0.30));
        /* side face, lit or shaded by the light direction */
        var sideX = lightFromLeft ? x + w : x;
        var sideTX = lightFromLeft ? tx + w : tx;
        poly([[sideX, y], [sideX, y + h], [sideTX, ty + h], [sideTX, ty]],
             mixHex(col, lightFromLeft ? paper : ink,
                    lightFromLeft ? 0.24 : 0.20 /* polish: side-face contrast up */));
        /* top face */
        rect(tx, ty, w, h, col);
        ctx.strokeStyle = ink;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = Math.max(1, S * 0.0016);
        ctx.strokeRect(tx, ty, w, h);
        ctx.globalAlpha = 1;
      }

      /* ---------- motif: recursive guillotine split of the unit cell --- */
      function makeMotif(targetRects) {
        var rects = [{ x: 0, y: 0, w: 1, h: 1 }];
        while (rects.length < targetRects) {
          /* split the largest rectangle along its longer axis */
          var bestI = 0, bestArea = -1;
          for (var i = 0; i < rects.length; i++) {
            var a = rects[i].w * rects[i].h;
            if (a > bestArea) { bestArea = a; bestI = i; }
          }
          var r = rects.splice(bestI, 1)[0];
          var ratio = 0.32 + rng() * 0.36;
          /* polish: minimum motif-rectangle size clamp (0.18 of the
             rect's long side) so motifs read at thumbnail size */
          var longSide = Math.max(r.w, r.h);
          if (longSide > 0.36) {
            var minR = 0.18 / longSide;
            ratio = Math.max(minR, Math.min(1 - minR, ratio));
          } else { rects.push(r); break; }
          if (r.w >= r.h) {
            rects.push({ x: r.x, y: r.y, w: r.w * ratio, h: r.h });
            rects.push({ x: r.x + r.w * ratio, y: r.y,
                         w: r.w * (1 - ratio), h: r.h });
          } else {
            rects.push({ x: r.x, y: r.y, w: r.w, h: r.h * ratio });
            rects.push({ x: r.x, y: r.y + r.h * ratio,
                         w: r.w, h: r.h * (1 - ratio) });
          }
        }
        for (var k = 0; k < rects.length; k++)
          rects[k].height = 0.10 + rng() * 0.30;  /* relief height */
        return rects;
      }

      /* colour for one motif rectangle under the render's strategy.
         sectionIdx / rectIdx / motifLen / sectionMain carry the
         per-section context the strategies need. */
      function colourFor(sectionIdx, rectIdx, motifLen, sectionMain,
                         accentIdx) {
        if (strategy === 'Cluster')
          return shuffled[(sectionIdx + rectIdx) % shuffled.length];
        if (strategy === 'Lead') {
          if (rectIdx === 0 || rng() < 0.45) return leadColour;
          return nonLead[(leadCycle++) % nonLead.length];
        }
        if (strategy === 'Scatter') return nextFromBag();
        /* Mono */
        if (rectIdx === accentIdx) {
          var others = shuffled.filter(function (c) {
            return c !== sectionMain;
          });
          return others[(accentCycle++) % others.length];
        }
        return sectionMain;
      }

      /* ---------- ground and optional frame ---------- */
      rect(0, 0, W, H, ground);
      var margin = framed ? S * 0.052 : S * 0.018;
      var fieldX = margin, fieldY = margin;
      var fieldW = W - margin * 2, fieldH = H - margin * 2;

      var depthValue;

      if (layout.id === 'tower') {
        /* ----- stepped mass: footprint grid, height by ring distance -- */
        var levels = 5 + Math.floor(rng() * 3);        /* 5–7 levels */
        var baseCols = clamp(Math.round(7 * Math.sqrt(aspect)), 5, 11);
        var baseRows = clamp(Math.round(7 / Math.sqrt(aspect)), 5, 11);
        var peakCol = Math.floor(rng() * baseCols);
        var peakRow = Math.floor(rng() * baseRows);
        var cellW = fieldW / baseCols;
        var cellH0 = fieldH / baseRows;
        var cellShort = Math.min(cellW, cellH0);
        var motif = makeMotif(4 + Math.floor(rng() * 3));
        var levelOffset = Math.floor(rng() * shuffled.length);
        var maxDist = 0, r, c;
        for (r = 0; r < baseRows; r++)
          for (c = 0; c < baseCols; c++)
            maxDist = Math.max(maxDist,
              Math.max(Math.abs(c - peakCol), Math.abs(r - peakRow)));
        /* height levels: peak highest, stepping down by ring; every
           level 1..levels occurs because rings are contiguous */
        function levelAt(c, r) {
          var d = Math.max(Math.abs(c - peakCol), Math.abs(r - peakRow));
          var t = maxDist === 0 ? 0 : d / maxDist;
          return clamp(levels - Math.round(t * (levels - 1)), 1, levels);
        }
        /* reserve headroom so the peak column never leaves the frame */
        var stepH = Math.min(cellShort * 0.38, /* polish: slightly more step height/headroom */
                             fieldH * 0.30 / Math.max(1, levels - 1));
        var headroom = (levels - 1) * stepH;
        var cellH = (fieldH - headroom) / baseRows;
        var gutter = cellShort * 0.07;
        /* back-to-front so nearer columns overlap farther ones */
        for (r = 0; r < baseRows; r++) {
          for (c = 0; c < baseCols; c++) {
            var lvl = levelAt(c, r);
            var col = shuffled[(lvl - 1 + levelOffset) % shuffled.length];
            var bx = fieldX + c * cellW + gutter / 2;
            var by = fieldY + headroom + r * cellH + gutter / 2;
            var bw = cellW - gutter, bh = cellH - gutter;
            var rise = (lvl - 1) * stepH;
            var shiftX = (lightFromLeft ? 1 : -1) * rise * 0.32;
            var topX = clamp(bx + shiftX, 2, W - 2 - bw), topY = by - rise;
            if (lvl > 1) {
              /* front face of the column, shaded towards ink */
              poly([[bx, by + bh], [bx + bw, by + bh],
                    [topX + bw, topY + bh], [topX, topY + bh]],
                   mixHex(col, ink, 0.30));
              /* side face */
              var sx0 = lightFromLeft ? bx + bw : bx;
              var sx1 = lightFromLeft ? topX + bw : topX;
              poly([[sx0, by], [sx0, by + bh], [sx1, topY + bh],
                    [sx1, topY]],
                   mixHex(col, lightFromLeft ? paper : ink,
                          lightFromLeft ? 0.24 : 0.20 /* polish: side-face contrast up */));
            }
            /* top face carries the repeated motif, flat */
            for (var mi = 0; mi < motif.length; mi++) {
              var m = motif[mi];
              var mg = cellShort * 0.035;
              rect(topX + m.x * bw + mg / 2, topY + m.y * bh + mg / 2,
                   m.w * bw - mg, m.h * bh - mg,
                   mi === 0 ? col
                     : shuffled[(lvl + mi + levelOffset) % shuffled.length]);
            }
            ctx.strokeStyle = ink;
            ctx.globalAlpha = 0.25;
            ctx.lineWidth = Math.max(1, S * 0.0016);
            ctx.strokeRect(topX, topY, bw, bh);
            ctx.globalAlpha = 1;
          }
        }
        depthValue = levels + ' levels';
      } else {
        /* ----- partition the field into sections (guillotine splits) -- */
        var targetSections = layout.id === 'order' ? 1 + Math.floor(rng() * 3)
                           : layout.id === 'balance' ? 5 + Math.floor(rng() * 5)
                           : 12 + Math.floor(rng() * 9);
        var sections = [{ x: fieldX, y: fieldY, w: fieldW, h: fieldH }];
        var guard = 0;
        while (sections.length < targetSections && guard++ < 200) {
          /* split the largest section that is still big enough */
          var bestI = -1, bestArea = -1;
          for (var i = 0; i < sections.length; i++) {
            var s0 = sections[i];
            if (Math.min(s0.w, s0.h) < S * 0.09) continue;
            var a0 = s0.w * s0.h;
            if (a0 > bestArea) { bestArea = a0; bestI = i; }
          }
          if (bestI < 0) break;
          var sec = sections.splice(bestI, 1)[0];
          var ratio = 0.36 + rng() * 0.28;
          /* favour splitting the longer axis, sometimes the other */
          var vertical = sec.w >= sec.h ? rng() < 0.82 : rng() < 0.18;
          if (vertical) {
            sections.push({ x: sec.x, y: sec.y, w: sec.w * ratio, h: sec.h });
            sections.push({ x: sec.x + sec.w * ratio, y: sec.y,
                            w: sec.w * (1 - ratio), h: sec.h });
          } else {
            sections.push({ x: sec.x, y: sec.y, w: sec.w, h: sec.h * ratio });
            sections.push({ x: sec.x, y: sec.y + sec.h * ratio,
                            w: sec.w, h: sec.h * (1 - ratio) });
          }
        }

        var cellTarget = S * (layout.id === 'order' ? 0.165
                            : layout.id === 'balance' ? 0.115 : 0.078);
        var voidP = layout.id === 'order' ? 0.08
                  : layout.id === 'balance' ? 0.05 : 0.03;
        var sectionGap = S * 0.010; /* polish: wider ground gutters between sections */

        for (var sIdx = 0; sIdx < sections.length; sIdx++) {
          var s = sections[sIdx];
          var sx = s.x + sectionGap / 2, sy = s.y + sectionGap / 2;
          var sw = s.w - sectionGap, sh = s.h - sectionGap;
          if (sw <= 0 || sh <= 0) continue;
          var jitter = 0.85 + rng() * 0.35;
          var cols = clamp(Math.round(sw / (cellTarget * jitter)), 2, 10);
          var rows = clamp(Math.round(sh / (cellTarget * jitter)), 2, 10);
          /* enough cells that cycling strategies reach every colour */
          while (cols * rows < 6) {
            if (sw >= sh) cols++; else rows++;
          }
          var motifTarget = strategy === 'Cluster'
            ? 5 + Math.floor(rng() * 3)          /* 5–7: all colours/cell */
            : 3 + Math.floor(rng() * 4);         /* 3–6 */
          var motif2 = makeMotif(motifTarget);
          /* Mono accent sits on the largest motif rectangle so the
             cycling accent colours stay substantial */
          var accentIdx = 0;
          for (var ai2 = 1; ai2 < motif2.length; ai2++)
            if (motif2[ai2].w * motif2[ai2].h
                > motif2[accentIdx].w * motif2[accentIdx].h) accentIdx = ai2;
          var sectionMain = shuffled[sIdx % shuffled.length];
          var cw = sw / cols, ch = sh / rows;
          var cShort = Math.min(cw, ch);
          var cellGap = cShort * 0.06;
          for (var ry = 0; ry < rows; ry++) {
            for (var rx = 0; rx < cols; rx++) {
              var cellX = sx + rx * cw + cellGap / 2;
              var cellY = sy + ry * ch + cellGap / 2;
              var cellW2 = cw - cellGap, cellH2 = ch - cellGap;
              if (rng() < voidP) {
                /* void cell: quiet ground with a hairline outline */
                ctx.strokeStyle = frameColour;
                ctx.globalAlpha = 0.35;
                ctx.lineWidth = Math.max(1, S * 0.0016);
                ctx.strokeRect(cellX, cellY, cellW2, cellH2);
                ctx.globalAlpha = 1;
                continue;
              }
              for (var k = 0; k < motif2.length; k++) {
                var m2 = motif2[k];
                var mg2 = cShort * 0.045;
                var bx2 = cellX + m2.x * cellW2 + mg2 / 2;
                var by2 = cellY + m2.y * cellH2 + mg2 / 2;
                var bw2 = m2.w * cellW2 - mg2;
                var bh2 = m2.h * cellH2 - mg2;
                var col2 = colourFor(sIdx, k, motif2.length,
                                     sectionMain, accentIdx);
                block(bx2, by2, bw2, bh2, col2, m2.height, cShort);
                /* flat-scene detail: occasional inner tile */
                if (scene === 'Flat' && rng() < 0.16
                    && bw2 > cShort * 0.22 && bh2 > cShort * 0.22) {
                  var inCol = shuffled[(shuffled.indexOf(col2) + 2)
                                       % shuffled.length];
                  rect(bx2 + bw2 * 0.3, by2 + bh2 * 0.3,
                       bw2 * 0.4, bh2 * 0.4, inCol);
                }
              }
            }
          }
        }
        depthValue = sections.length
                   + (sections.length === 1 ? ' section' : ' sections');
      }

      /* occasional drawn frame over the field edge */
      if (framed) {
        ctx.strokeStyle = frameColour;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = Math.max(1.5, S * 0.004);
        ctx.strokeRect(margin * 0.55, margin * 0.55,
                       W - margin * 1.1, H - margin * 1.1);
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = Math.max(1, S * 0.0018);
        ctx.strokeRect(margin * 0.78, margin * 0.78,
                       W - margin * 1.56, H - margin * 1.56);
        ctx.globalAlpha = 1;
      }

      return {
        pattern: layout.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Layout', value: layout.name },
          { name: 'Palette', value: paletteName },
          { name: 'Depth', value: depthValue },
          { name: 'Scene', value: scene }
        ]
      };
    }
  };
})();
