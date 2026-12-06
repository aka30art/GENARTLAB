// STRATAFIELD — original stratified-landform generative engine for
// GENARTLAB (designed in-house 6 Dec 2026).
//
// Concept: an invented terrain read as a flat colour plate. A seeded
// analytic heightfield — layered directional waves plus one landform
// feature (ridge, basin, delta fan, or a rare radial eclipse crater) —
// is sliced into eleven equal-area elevation bands, then worked over
// with thousands of short directional strokes that follow the contour
// tangent of the terrain, shaded by which side of the slope faces a
// seeded light direction. Sparse contour lines at three thresholds sit
// on top. Hierarchy: landform silhouette in the bands, stroke texture
// as the middle register, contour lines as the quiet detail.
//
// Originality boundary: this engine takes only general principles that
// are common property in generative art — a hash/seed as a coordinate
// in a parameter space, terrain elevation mapped to colour, many small
// strokes accumulating into a landform, and zoom / frequency /
// chromaticity as named traits. The heightfield, landform families,
// band construction, stroke logic, palette roles and trait definitions
// below are original to GENARTLAB; no existing collection's algorithm,
// composition, palette or output is copied or adapted.
//
// Families (4; Eclipse is rare, ~6% of unforced renders):
//   Ridge   — a bent main ridge with a parallel secondary ridge
//   Basin   — a rimmed depression
//   Delta   — a fan of carved channels spreading from one edge
//   Eclipse — radial crater: raised rim, sunken centre, crescent bite
//
// Palette roles (no hardcoded colours): the five palette colours are
// ordered by luminance and cycled through the eleven elevation bands
// (seeded rotation), so adjacent strata always differ and every colour
// owns at least two bands. Bands are equal-area by construction
// (quantile thresholds over the sampled heightfield), so every colour
// covers a substantial share of the frame in every render. Strokes take
// the colour of a neighbouring stratum — one step up on the lit side of
// a slope, one step down on the shadow side, occasionally two — so the
// texture is always visible against its own band. Contour lines use
// the darkest colour at reduced alpha. Flat, hard-edged colour only;
// alpha is used solely for stroke/contour layering over the bands.
//
// Aspect handling: terrain coordinates are measured in short-edge
// units from the frame centre, so the landform is never stretched; a
// wider frame simply reveals more terrain to the sides and a taller
// frame more above and below. Band-grid and stroke counts are
// normalised by area, so op counts stay bounded at every ratio.
//
// Traits (exactly 4, real): Terrain (family), Palette, Frequency
// (Low/Standard/High — the actual wave-frequency and stroke-density
// driver), Zoom (Close/Standard/Far — the actual terrain scale driver).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'ridge',   name: 'Ridge' },
    { id: 'basin',   name: 'Basin' },
    { id: 'delta',   name: 'Delta' },
    { id: 'eclipse', name: 'Eclipse' }
  ];
  var BANDS = 11;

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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['stratafield'] = {
    id: 'stratafield',
    name: 'STRATAFIELD',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F4EFE4', '#1C2733', '#C8552E', '#2E7D74', '#D9A441'];
      var paletteName = options.paletteName || 'STRATAFIELD Reference';

      /* family roll: Eclipse rare (~6%), the rest share the remainder */
      var roll = rng();
      var fam = roll < 0.06 ? FAMILIES[3]
              : FAMILIES[Math.floor((roll - 0.06) / 0.94 * 3)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }

      var W = width, H = height;
      var S = Math.min(W, H);
      var aspect = W / H;

      /* strata sequence: palette ordered dark -> light, seeded rotation */
      var strata = palette.slice().sort(function (a, b) {
        return lumOf(a) - lumOf(b);
      });
      var rotation = Math.floor(rng() * strata.length);
      /* polish: adjacent bands must differ in luminance by a real step.
         Reorder the (rotated) dark->light cycle greedily by maximum
         luminance distance, so neighbours never sit side by side in
         luminance; every colour still owns >= 2 of the 11 bands. */
      var bandOrder = (function () {
        var rot = strata.slice(rotation).concat(strata.slice(0, rotation));
        var order = [rot[0]], rest = rot.slice(1);
        while (rest.length) {
          var last = order[order.length - 1], bi = 0, bd = -1;
          for (var k = 0; k < rest.length; k++) {
            var d = Math.abs(lumOf(rest[k]) - lumOf(last));
            if (d > bd) { bd = d; bi = k; }
          }
          order.push(rest.splice(bi, 1)[0]);
        }
        return order;
      })();
      function bandColour(band) {
        return bandOrder[band % bandOrder.length];
      }
      var ink = strata[0];

      /* Frequency and Zoom are real drivers, rolled once per render */
      var freqRoll = rng();
      var frequency = freqRoll < 0.25 ? 'Low'
                    : freqRoll < 0.75 ? 'Standard' : 'High';
      var freqMul = frequency === 'Low' ? 0.62
                  : frequency === 'High' ? 1.65 : 1.0;
      var zoomRoll = rng();
      var zoom = zoomRoll < 0.3 ? 'Close'
               : zoomRoll < 0.72 ? 'Standard' : 'Far';
      var zoomMul = zoom === 'Close' ? 0.62
                  : zoom === 'Far' ? 1.55 : 1.0;

      /* ---------- seeded heightfield parameters ---------- */
      var waves = [];
      var waveAmp = [0.30, 0.20, 0.13, 0.08, 0.05];
      for (var wi = 0; wi < waveAmp.length; wi++) {
        var wAng = rng() * Math.PI * 2;
        waves.push({
          dx: Math.cos(wAng), dy: Math.sin(wAng),
          freq: (2.2 + wi * 2.1 + rng() * 1.4) * freqMul,
          phase: rng() * Math.PI * 2,
          amp: waveAmp[wi]
        });
      }
      var lightAng = rng() * Math.PI * 2;
      var lightX = Math.cos(lightAng), lightY = Math.sin(lightAng);

      /* landform feature parameters (world units, short edge = 1) */
      var feat = {
        ang: rng() * Math.PI,                 /* ridge direction */
        bendAmp: 0.05 + rng() * 0.11,
        bendFreq: 2.4 + rng() * 2.2,
        bendPhase: rng() * Math.PI * 2,
        ridgeWidth: 0.13 + rng() * 0.08,
        secondSide: rng() < 0.5 ? -1 : 1,
        secondOff: 0.3 + rng() * 0.16,
        cx: (rng() - 0.5) * 0.34,             /* basin / eclipse centre */
        cy: (rng() - 0.5) * 0.34,
        radius: 0.30 + rng() * 0.12,
        squash: 0.78 + rng() * 0.4,           /* basin ellipticity */
        apexAng: rng() * Math.PI * 2,         /* delta fan direction */
        channels: 4 + Math.floor(rng() * 2),
        fanSpread: 0.85 + rng() * 0.5,
        chanPhase: rng() * Math.PI * 2,
        biteAng: rng() * Math.PI * 2          /* eclipse crescent offset */
      };

      function featureHeight(x, y) {
        var h = 0, d, r, along, perp;
        if (fam.id === 'ridge') {
          var ca = Math.cos(feat.ang), sa = Math.sin(feat.ang);
          along = x * ca + y * sa;
          perp = -x * sa + y * ca
               - feat.bendAmp * Math.sin(along * feat.bendFreq + feat.bendPhase);
          d = perp / feat.ridgeWidth;
          h += 1.15 * Math.exp(-d * d);
          d = (perp - feat.secondSide * feat.secondOff) / (feat.ridgeWidth * 0.62);
          h += 0.5 * Math.exp(-d * d);
          h -= 0.18 * Math.abs(perp);          /* gentle fall to the edges */
        } else if (fam.id === 'basin') {
          var ex = (x - feat.cx) / feat.squash, ey = y - feat.cy;
          r = Math.sqrt(ex * ex + ey * ey);
          d = r / (feat.radius * 1.05);
          h -= 1.05 * Math.exp(-d * d);        /* depression */
          d = (r - feat.radius * 1.32) / 0.085;
          h += 0.58 * Math.exp(-d * d);        /* raised rim */
        } else if (fam.id === 'delta') {
          /* apex sits off-frame on the seeded side; channels fan inward */
          var ax = -Math.cos(feat.apexAng) * 0.85;
          var ay = -Math.sin(feat.apexAng) * 0.85;
          var vx = x - ax, vy = y - ay;
          r = Math.sqrt(vx * vx + vy * vy);
          var ang = Math.atan2(vy, vx) - feat.apexAng;
          while (ang > Math.PI) ang -= Math.PI * 2;
          while (ang < -Math.PI) ang += Math.PI * 2;
          var best = 1e9;
          for (var ci = 0; ci < feat.channels; ci++) {
            var spread = feat.channels === 1 ? 0
              : -feat.fanSpread / 2
                + feat.fanSpread * ci / (feat.channels - 1);
            var wobble = 0.07 * Math.sin(r * 3.1 + feat.chanPhase + ci * 1.7);
            var dd = Math.abs(ang - spread - wobble) * Math.max(r, 0.12);
            if (dd < best) best = dd;
          }
          var reach = clamp(1.25 - r * 0.42, 0.25, 1);
          d = best / 0.055; /* polish: Delta channel carve slightly wider */
          h -= 0.95 * Math.exp(-d * d) * reach;         /* carved channel */
          d = (best - 0.075) / 0.035;
          h += 0.30 * Math.exp(-d * d) * reach;         /* levee banks */
          h += 0.34 * clamp(1 - r * 0.55, -0.4, 1);     /* fan slope */
        } else { /* eclipse: radial crater with a crescent bite */
          var dx = x - feat.cx, dy = y - feat.cy;
          r = Math.sqrt(dx * dx + dy * dy);
          d = (r - feat.radius) / 0.065;
          h += 0.95 * Math.exp(-d * d);                 /* rim ring */
          d = r / (feat.radius * 0.82);
          h -= 0.8 * Math.exp(-d * d);                  /* sunken centre */
          d = r / (feat.radius * 1.8);
          h += 0.34 * Math.exp(-d * d);                 /* outer apron */
          var bx = feat.cx + Math.cos(feat.biteAng) * feat.radius * 0.55;
          var by = feat.cy + Math.sin(feat.biteAng) * feat.radius * 0.55;
          var bdx = x - bx, bdy = y - by;
          d = Math.sqrt(bdx * bdx + bdy * bdy) / (feat.radius * 0.62);
          h -= 0.58 * Math.exp(-d * d);                 /* crescent bite (polish: deeper) */
        }
        return h;
      }

      /* world coords: short-edge units from centre, scaled by Zoom */
      function heightAt(px, py) {
        var x = (px - W / 2) / S * zoomMul;
        var y = (py - H / 2) / S * zoomMul;
        var h = featureHeight(x, y);
        for (var i = 0; i < waves.length; i++) {
          var w = waves[i];
          h += w.amp * Math.sin((x * w.dx + y * w.dy) * w.freq * Math.PI
                                + w.phase);
        }
        return h;
      }

      /* ---------- sample grid, quantile band thresholds ---------- */
      var ny = 80;
      var nx = clamp(Math.round(ny * aspect), 44, 168);
      var grid = new Float64Array(nx * ny);
      var sorted = new Float64Array(nx * ny);
      var gx, gy, idx;
      for (gy = 0; gy < ny; gy++) {
        for (gx = 0; gx < nx; gx++) {
          var hv = heightAt((gx + 0.5) * W / nx, (gy + 0.5) * H / ny);
          grid[gy * nx + gx] = hv;
          sorted[gy * nx + gx] = hv;
        }
      }
      sorted.sort();
      var thresholds = [];
      for (var bi = 1; bi < BANDS; bi++)
        thresholds.push(sorted[Math.floor(sorted.length * bi / BANDS)]);
      function bandOf(h) {
        var lo = 0, hi = thresholds.length;
        while (lo < hi) {
          var mid = (lo + hi) >> 1;
          if (h < thresholds[mid]) hi = mid; else lo = mid + 1;
        }
        return lo;
      }

      /* ---------- elevation bands: scanline runs of equal band ---------- */
      var cellW = W / nx, cellH = H / ny;
      for (gy = 0; gy < ny; gy++) {
        var runStart = 0;
        var runBand = bandOf(grid[gy * nx]);
        for (gx = 1; gx <= nx; gx++) {
          var b = gx < nx ? bandOf(grid[gy * nx + gx]) : -1;
          if (b !== runBand) {
            ctx.fillStyle = bandColour(runBand);
            /* +1px overlap so no hairline gaps at print size */
            ctx.fillRect(runStart * cellW, gy * cellH,
                         (gx - runStart) * cellW + 1, cellH + 1);
            runStart = gx;
            runBand = b;
          }
        }
      }

      /* ---------- directional strokes along contour tangents ---------- */
      var targetStrokes = Math.round(4600
        * (frequency === 'Low' ? 0.72 : frequency === 'High' ? 1.3 : 1));
      var cols = Math.max(24, Math.round(Math.sqrt(targetStrokes * aspect)));
      var rows = Math.max(24, Math.round(targetStrokes / cols));
      var spacingX = W / cols, spacingY = H / rows;
      var spacing = Math.min(spacingX, spacingY);
      var eps = S * 0.006;
      ctx.lineCap = 'round';
      for (var sy = 0; sy < rows; sy++) {
        for (var sx = 0; sx < cols; sx++) {
          var px = (sx + 0.12 + rng() * 0.76) * spacingX;
          var py = (sy + 0.12 + rng() * 0.76) * spacingY;
          var hC = heightAt(px, py);
          var gradX = (heightAt(px + eps, py) - heightAt(px - eps, py));
          var gradY = (heightAt(px, py + eps) - heightAt(px, py - eps));
          var slope = Math.sqrt(gradX * gradX + gradY * gradY);
          /* negative space: thin out strokes on flat, low ground */
          var band = bandOf(hC);
          var keepP = 0.42 + clamp(slope * 2.2, 0, 0.50) /* polish: thin strokes on flat ground more aggressively */
                    + (band >= BANDS - 3 ? 0.08 : 0);
          if (rng() > keepP) continue;
          /* contour tangent = gradient rotated 90 degrees */
          var tang = Math.atan2(gradY, gradX) + Math.PI / 2
                   + (rng() - 0.5) * 0.22;
          var len = spacing * (1.15 + rng() * 1.25)
                  * (0.72 + clamp(slope * 1.1, 0, 0.65));
          /* light/shadow side logic: lit slopes step up a stratum,
             shadow slopes step down; sometimes two steps */
          var lit = (gradX * lightX + gradY * lightY) > 0;
          var shift = (lit ? 1 : -1) * (rng() < 0.22 ? 2 : 1);
          ctx.strokeStyle = bandColour(band + shift);
          ctx.globalAlpha = 0.62 + rng() * 0.38;
          ctx.lineWidth = Math.max(1, spacing * (0.13 + rng() * 0.1));
          var hx = Math.cos(tang) * len / 2, hy = Math.sin(tang) * len / 2;
          ctx.beginPath();
          ctx.moveTo(px - hx, py - hy);
          ctx.lineTo(px + hx, py + hy);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;

      /* ---------- contour lines at three thresholds (marching squares) -- */
      var contourBands = [2, 5, 8];
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1, S * 0.0022); /* polish: contour weight up */
      for (var ci2 = 0; ci2 < contourBands.length; ci2++) {
        var level = thresholds[contourBands[ci2]];
        ctx.globalAlpha = 0.45 + ci2 * 0.1; /* polish: contour alpha 0.45-0.65 */
        ctx.beginPath();
        for (gy = 0; gy < ny - 1; gy++) {
          for (gx = 0; gx < nx - 1; gx++) {
            var h00 = grid[gy * nx + gx],     h10 = grid[gy * nx + gx + 1];
            var h01 = grid[(gy + 1) * nx + gx], h11 = grid[(gy + 1) * nx + gx + 1];
            var pts = [];
            /* edge crossings, linearly interpolated */
            if ((h00 < level) !== (h10 < level))
              pts.push([(gx + (level - h00) / (h10 - h00)) * cellW,
                        (gy + 0.5) * cellH]);
            if ((h10 < level) !== (h11 < level))
              pts.push([(gx + 1.5) * cellW,
                        (gy + 0.5 + (level - h10) / (h11 - h10)) * cellH]);
            if ((h01 < level) !== (h11 < level))
              pts.push([(gx + (level - h01) / (h11 - h01)) * cellW,
                        (gy + 1.5) * cellH]);
            if ((h00 < level) !== (h01 < level))
              pts.push([(gx + 0.5) * cellW,
                        (gy + 0.5 + (level - h00) / (h01 - h00)) * cellH]);
            if (pts.length >= 2) {
              ctx.moveTo(pts[0][0], pts[0][1]);
              ctx.lineTo(pts[1][0], pts[1][1]);
              if (pts.length === 4) {
                ctx.moveTo(pts[2][0], pts[2][1]);
                ctx.lineTo(pts[3][0], pts[3][1]);
              }
            }
          }
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      /* quiet plate border, inset from the frame edge */
      var inset = S * 0.014;
      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = Math.max(1, S * 0.0022);
      ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
      ctx.globalAlpha = 1;

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Terrain', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Frequency', value: frequency },
          { name: 'Zoom', value: zoom }
        ]
      };
    }
  };
})();
