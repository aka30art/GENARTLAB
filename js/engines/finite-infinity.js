// Finite Infinity — pure art engine extracted from
// FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html
// ("FINITE INFINITY — QUZENU Generative Art Engine", header version 2.6).
// Original: Canvas2D framed geometric poster, 400x500, one of 32 named
// categories plus one of 3 "fusion" accents, drawn inside a clipped inner
// rectangle (42,42,316,416) with a double-rule frame. No UI, no DOM, no
// downloads, no batch/ZIP/SVG/collage/naming code in this module.
(function () {
  'use strict';

  var CATEGORIES = [
    'Concentric Arch Portal', 'Twin Opposing Corner Arches',
    'Vertical Hairpin Ribbon', 'Horizontal Interference Waves',
    'Pinched Dumbbell Constellation', 'Quarter-Circle Pinwheel Lattice',
    'Vesica Flower Network', 'Overlapping Striped Discs',
    'Horizon-Split Pinstripe Disc', 'Vertical Bisection Disc',
    'Layered Radial Curtain', 'Rising Sunburst',
    'Serpentine Contour Capsules', 'Variable Horizontal Wave Field',
    'Horizontal Bar Gradation', 'Concentric Target System',
    'Alternating Half-Disc Moiré Tiles', 'Expanded Circle-Flower Lattice',
    'Dumbbell and Dot Constellation', 'Parallel-Line Elbow',
    'Semicircle Block Mosaic', 'Vertical S-Wave Zebra',
    'Perspective Checkerboard Tunnel', 'Diamond Compression Field',
    'Nested Square Spiral', 'Modular Grid Interruption',
    'Orthogonal Crosshatch', 'Curved Modular Tessellation',
    'Warped Checkerboard', 'Outlined Vesica Matrix',
    'Concentric Orbital Grid', 'Interlocking Circle Rosette'
  ];

  // Original fusion accents 0/1/2 were unnamed; these names only describe
  // the accent actually drawn (orbit dot / baseline rules / corner disc).
  var FUSIONS = ['Orbit Dot', 'Baseline Rules', 'Corner Disc'];

  // One original palette (A30 "Atelier", in original role order) kept only
  // as fallback when no external palette is supplied. The original 110
  // internal palettes (A30 Original 30, Vibrant Neon 30, SPECTRA Chromatic
  // Atlas 20, SPECTRA Chromatic Anomalies 30) are removed: the universal
  // external palette replaces them.
  var FALLBACK = ['#EDEAE2', '#F8F7F4', '#4B413A', '#708DAF', '#B17B60', '#DCC379'];

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = rgb(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['finite-infinity'] = {
    id: 'finite-infinity',
    name: 'Finite Infinity',
    supportsExternalPalette: true,

    families: CATEGORIES.map(function (n, i) { return { id: String(i), name: n }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;

      // --- Palette roles -------------------------------------------------
      // Original role order was bg=p[0], a=p[1], ink=p[2]||p[1],
      // b=p[3]||p[2], d=p[4]||p[1] (a sixth colour was never used).
      // Universal palettes are not authored in that order, so roles are
      // reassigned for ground/contrast identity (house convention, as in
      // Vortex Lines): darkest colour is the ground when
      // the palette has a genuinely dark colour (luminance < 64), keeping
      // dark-ground pieces dark; otherwise the lightest colour is the
      // ground. Ink (frame + lead motif colour) is the opposite extreme,
      // so frame/motif contrast against the ground is maximal. Every
      // remaining colour, in supplied order, follows ink in the motif
      // colour cycle (a, b, d, then any further colours), so all unique
      // palette colours are used naturally; a guarantee accent below
      // covers sparse categories that would otherwise miss one.
      var supplied = (options.palette && options.palette.length)
        ? options.palette : FALLBACK;
      var palette = [];
      var seenKey = {};
      supplied.forEach(function (c) {
        var k = String(c).toLowerCase();
        if (!seenKey[k]) { seenKey[k] = true; palette.push(c); }
      });
      var paletteName = options.paletteName ||
        ((options.palette && options.palette.length) ? null : 'Atelier');

      var sorted = palette.slice().sort(function (x, y) {
        return luminance(y) - luminance(x);
      });
      var darkest = sorted[sorted.length - 1];
      var bg = luminance(darkest) < 64 ? darkest : sorted[0];
      var ink = (bg === darkest) ? sorted[0] : darkest;
      var rest = palette.filter(function (c) { return c !== bg && c !== ink; });
      var seq = [ink].concat(rest); // motif cycle: ink, a, b, d, ...
      var a = seq[1] || ink;
      var b = seq[2] || ink;        // original fallback b = ink
      var d = seq[3] || a;          // original fallback d = a

      var used = {};
      function note(colour) { used[String(colour).toLowerCase()] = colour; }
      function cyc(i) {
        var n = seq.length;
        return seq[((i % n) + n) % n];
      }

      // --- Composition parameters (original ranges) ----------------------
      var ci = rng.int(0, CATEGORIES.length - 1);
      if (options.forcePattern !== undefined && options.forcePattern !== null && CATEGORIES[+options.forcePattern]) ci = +options.forcePattern; /* shell one-per-family export (id = index) */
      var fusion = rng.int(0, 2);
      // Inner clipped rectangle: original margin 42 on a 400-wide canvas,
      // applied to the short edge so the frame/margin identity holds at
      // every aspect ratio while the inner field fills width x height.
      var m = Math.min(w, h) * (42 / 400);
      var X = m, Y = m, W = w - 2 * m, H = h - 2 * m;
      var sx = W / 316, sy = H / 416;      // original inner field 316x416
      var s = Math.min(sx, sy);            // undistorted-element scale
      var cx = X + W * (0.32 + rng() * 0.36);
      var cy = Y + H * (0.30 + rng() * 0.40);
      var radiusFrac = 0.23 + rng() * 0.12;
      var R = Math.min(W, H) * radiusFrac;
      // Original line-width rhythm was a deterministic function of the
      // coordinates and the numeric seed; the seed terms become two
      // rng-drawn phases so the supplied rng reproduces the piece.
      var rhythmSeed = rng.range(0, 997);
      var waveSeed = rng.range(0, 31);

      function lw(v) { return Math.max(1, v * s); }

      // --- Drawing helpers (original rect/circle/line/wave) --------------
      function rect(x, y, rw, rh, col) {
        ctx.fillStyle = col; note(col);
        ctx.fillRect(x, y, rw, rh);
      }
      function circle(x, y, rr, col, outline) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.5, rr), 0, Math.PI * 2);
        if (outline) {
          ctx.strokeStyle = col; note(col);
          ctx.lineWidth = lw(4);
          ctx.stroke();
        } else {
          ctx.fillStyle = col; note(col);
          ctx.fill();
        }
      }
      function line(x, y, xx, yy, col, widthPx) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(xx, yy);
        ctx.strokeStyle = col; note(col);
        var rhythm = 0.92 + 0.16 * (0.5 + 0.5 *
          Math.sin((x + xx + y + yy + rhythmSeed) * 0.035 / Math.max(s, 0.001)));
        ctx.lineWidth = Math.max(1, (widthPx || 3) * s * rhythm);
        ctx.stroke();
      }
      function wave(yy, amp, phase, col) {
        ctx.beginPath();
        var step = Math.max(1, W / 158); // original step 2 over 316
        for (var xx = X; xx <= X + W; xx += step) {
          var q = yy + Math.sin((xx - X) / (8 * sx) + phase) * amp;
          if (xx === X) ctx.moveTo(xx, q); else ctx.lineTo(xx, q);
        }
        ctx.strokeStyle = col; note(col);
        ctx.lineWidth = Math.max(1,
          3 * s * (0.94 + 0.12 * (0.5 + 0.5 * Math.sin(phase + waveSeed))));
        ctx.stroke();
      }
      function strokePath(col, widthPx) {
        ctx.strokeStyle = col; note(col);
        ctx.lineWidth = lw(widthPx);
        ctx.stroke();
      }
      function fillPath(col) {
        ctx.fillStyle = col; note(col);
        ctx.fill();
      }
      // Grid counts adapt to aspect so cells keep roughly their original
      // proportions instead of stretching: cols scale with sqrt of the
      // aspect change relative to the original 316x416 field, rows inverse.
      function gridCounts(cols0, rows0) {
        var k = Math.sqrt((W / H) / (316 / 416));
        return {
          cols: Math.max(3, Math.round(cols0 * k)),
          rows: Math.max(3, Math.round(rows0 / k))
        };
      }
      // Wave/bar row counts grow when the field is taller (relative to
      // width) than the original portrait field, keeping row spacing
      // proportional; at wider ratios the original count/spacing fractions
      // already fill the height.
      function tallRows(rows0) {
        var t = (H / W) / (416 / 316);
        return Math.max(rows0, Math.min(64, Math.round(rows0 * t)));
      }

      // --- Ground + clipped inner field ----------------------------------
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg; note(bg);
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(X, Y, W, H);
      ctx.clip();

      var i, j, row, col, xx, yy, an, g, t;

      switch (ci) {
        case 0: // Concentric Arch Portal
          for (i = 0; i < 9; i++) {
            ctx.beginPath();
            ctx.arc(cx, cy + R * 0.35, R * (1 - i * 0.085), Math.PI, 0);
            strokePath(cyc(i), 6);
          }
          break;
        case 1: // Twin Opposing Corner Arches
          for (var side = 0; side < 2; side++) {
            for (i = 0; i < 7; i++) {
              ctx.beginPath();
              ctx.arc(side ? X + W : X, Y + H / 2, (35 + i * 15) * s,
                side ? Math.PI / 2 : Math.PI * 1.5,
                side ? Math.PI * 1.5 : Math.PI / 2, side === 0);
              strokePath(cyc(i), 5);
            }
          }
          break;
        case 2: // Vertical Hairpin Ribbon
          for (i = 0; i < 8; i++) {
            xx = cx + (i - 3.5) * (W * 22 / 316);
            ctx.beginPath();
            ctx.moveTo(xx, Y);
            ctx.bezierCurveTo(xx + 70 * sx, Y + H * (100 / 416),
              xx - 70 * sx, Y + H * (300 / 416), xx, Y + H);
            strokePath(cyc(i), 7);
          }
          break;
        case 3: // Horizontal Interference Waves
        case 13: { // Variable Horizontal Wave Field
          var rows = tallRows(ci === 3 ? 27 : 24);
          var span = ci === 3 ? 0.027 * 26 : 0.032 * 23;
          var amp0 = ci === 3 ? 5 : 5;
          var amp1 = ci === 3 ? 5 + 26 * 0.45 : 5 + 23 * 0.6;
          for (i = 0; i < rows; i++) {
            t = rows > 1 ? i / (rows - 1) : 0;
            wave(Y + H * (0.15 + span * t),
              (amp0 + (amp1 - amp0) * t) * sy,
              i * (ci === 3 ? 0.23 : 0.22), cyc(i));
          }
          break;
        }
        case 4: // Pinched Dumbbell Constellation
          for (i = 0; i < 7; i++) {
            xx = cx + (i - 3) * 28 * sx;
            circle(xx, cy, 19 * s, cyc(i));
            circle(xx + 28 * sx, cy, 19 * s, cyc(i + 1));
          }
          break;
        case 5: // Quarter-Circle Pinwheel Lattice
          for (i = 0; i < 4; i++) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(i * Math.PI / 2);
            ctx.beginPath();
            ctx.arc(0, 0, R, 0, Math.PI / 2);
            ctx.lineTo(0, 0);
            fillPath(cyc(i));
            ctx.restore();
          }
          break;
        case 6: // Vesica Flower Network
          for (i = 0; i < 8; i++) {
            ctx.beginPath();
            ctx.ellipse(cx + Math.cos(i * Math.PI / 4) * R * 0.45,
              cy + Math.sin(i * Math.PI / 4) * R * 0.45,
              R * 0.48, R * 0.22, i * Math.PI / 4, 0, Math.PI * 2);
            strokePath(cyc(i), 5);
          }
          break;
        case 7: // Overlapping Striped Discs
          for (i = 0; i < 5; i++) {
            var dx = cx + (-42 + i * 32) * sx;
            circle(dx, cy, 48 * s, cyc(i));
            for (j = 0; j < 9; j++) {
              ctx.beginPath();
              ctx.arc(dx, cy, (13 + j * 4) * s, Math.PI, Math.PI * 2);
              strokePath([bg, a, b][j % 3], 2);
            }
          }
          break;
        case 8: // Horizon-Split Pinstripe Disc
          circle(cx, cy, R, ink);
          for (i = 0; i < 24; i++) {
            yy = cy - R + i * R * 2 / 24;
            line(cx - R, yy, cx + R, yy, [bg, a, b][i % 3], 2);
          }
          rect(cx - R, cy, R * 2, R * 0.13, b);
          break;
        case 9: // Vertical Bisection Disc
          circle(cx, cy, R, ink);
          for (i = 0; i < 24; i++) {
            xx = cx - R + i * R * 2 / 24;
            line(xx, cy - R, xx, cy + R, [bg, a, b][i % 3], 2);
          }
          break;
        case 10: // Layered Radial Curtain
          for (i = 0; i < 24; i++) {
            ctx.beginPath();
            ctx.arc(cx, cy, (18 + i * 7) * s, Math.PI * 1.05, Math.PI * 1.95);
            strokePath(cyc(i), 4);
          }
          break;
        case 11: // Rising Sunburst
          for (i = 0; i < 32; i++) {
            an = -Math.PI + i * Math.PI / 32;
            line(cx, cy, cx + Math.cos(an) * R * 1.6,
              cy + Math.sin(an) * R * 1.6, cyc(i), 3);
          }
          break;
        case 12: // Serpentine Contour Capsules
          for (i = 0; i < 7; i++) {
            var capW = Math.min(24 * sx, W * 36 / 316 * 0.8);
            var capH = H * (200 / 416);
            ctx.beginPath();
            if (ctx.roundRect) {
              ctx.roundRect(cx + (-110 + i * 36) * sx, cy - capH / 2,
                capW, capH, capW / 2);
            } else {
              ctx.rect(cx + (-110 + i * 36) * sx, cy - capH / 2, capW, capH);
            }
            strokePath(cyc(i), 6);
          }
          break;
        case 14: { // Horizontal Bar Gradation
          var barRows = tallRows(26);
          var spacing = H * 0.62 / Math.max(1, barRows - 1);
          for (i = 0; i < barRows; i++) {
            t = barRows > 1 ? i / (barRows - 1) : 0;
            rect(X, Y + H * 0.18 + i * spacing, W,
              spacing * (0.48 + 0.96 * t), cyc(i));
          }
          break;
        }
        case 15: // Concentric Target System
          for (i = 0; i < 13; i++) {
            circle(cx, cy, R * (1 - i * 0.065),
              i % 2 ? bg : cyc(i), true);
          }
          break;
        case 16: // Alternating Half-Disc Moiré Tiles
          g = gridCounts(5, 5);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              xx = X + (col + 0.5) * W / g.cols;
              yy = Y + (row + 0.5) * H / g.rows;
              ctx.beginPath();
              ctx.arc(xx, yy,
                Math.min(W / g.cols, H / g.rows) * 0.48,
                Math.PI * (row % 2), Math.PI * (row % 2 + 1));
              fillPath(cyc(row + col));
            }
          }
          break;
        case 17: // Expanded Circle-Flower Lattice
          for (i = 0; i < 8; i++) {
            an = i * Math.PI / 4;
            ctx.beginPath();
            ctx.ellipse(cx + Math.cos(an) * 25 * s,
              cy + Math.sin(an) * 25 * s, 80 * s, 32 * s, an, 0, Math.PI * 2);
            strokePath(cyc(i), 5);
          }
          break;
        case 18: // Dumbbell and Dot Constellation
          for (i = 0; i < 5; i++) {
            circle(cx + (-90 + i * 45) * sx, cy, 12 * s, cyc(i));
            circle(cx + (-90 + i * 45) * sx, cy + 45 * sy, 5 * s, d);
          }
          break;
        case 19: // Parallel-Line Elbow
          for (i = 0; i < 7; i++) {
            xx = X + (40 + i * 35) * sx;
            yy = Y + (60 + i * 50) * sy;
            line(xx, yy, xx + 100 * sx, yy, cyc(i), 6);
            line(xx + 100 * sx, yy, xx + 100 * sx, yy + 80 * sy, cyc(i), 6);
          }
          break;
        case 20: { // Semicircle Block Mosaic
          g = gridCounts(5, 5);
          var blockCycle = [bg].concat(seq);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              xx = X + col * W / g.cols;
              yy = Y + row * H / g.rows;
              rect(xx, yy, W / g.cols, H / g.rows,
                blockCycle[(row + col) % blockCycle.length]);
              ctx.beginPath();
              ctx.arc(xx + W / g.cols / 2, yy + H / g.rows / 2,
                Math.min(W / g.cols, H / g.rows) * 0.47,
                Math.PI, Math.PI * 2);
              fillPath([d, a, ink][(row + col) % 3]);
            }
          }
          break;
        }
        case 21: // Vertical S-Wave Zebra
          for (i = 0; i < 11; i++) {
            xx = cx + (i - 5) * (W * 19 / 316);
            ctx.beginPath();
            ctx.moveTo(xx, Y);
            ctx.bezierCurveTo(xx + 65 * sx, cy, xx - 65 * sx, cy, xx, Y + H);
            strokePath(cyc(i), 6);
          }
          break;
        case 22: // Perspective Checkerboard Tunnel
          g = gridCounts(6, 8);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              rect(X + col * W / g.cols, Y + row * H / g.rows,
                W / g.cols, H / g.rows, (row + col) % 2 ? ink : a);
            }
          }
          break;
        case 23: // Diamond Compression Field
          for (i = 0; i < 15; i++) {
            yy = Y + H * (0.15 + 0.6 * i / 14);
            var halfW = R + i * 5 * sx;
            line(cx - halfW, yy, cx + halfW, yy, cyc(i), 4);
          }
          break;
        case 24: // Nested Square Spiral
          for (i = 0; i < 9; i++) {
            var half = Math.max(1, R - i * 9 * s);
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(Math.PI / 4);
            ctx.strokeStyle = cyc(i); note(cyc(i));
            ctx.lineWidth = lw(5);
            ctx.strokeRect(-half, -half, 2 * half, 2 * half);
            ctx.restore();
          }
          break;
        case 25: // Modular Grid Interruption
          g = gridCounts(6, 8);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              if ((row + col) % 3 !== 0) {
                rect(X + col * W / g.cols, Y + row * H / g.rows,
                  W / g.cols - Math.max(1, sx), H / g.rows - Math.max(1, sy),
                  cyc(row * 2 + col));
              }
            }
          }
          break;
        case 26: { // Orthogonal Crosshatch
          // Line counts adapt per axis so spacing stays at its original
          // scale (316/18 horizontally, 416/18 vertically) and the long
          // edge simply gets more lines.
          var vLines = Math.max(6, Math.round(W / ((316 / 18) * s)));
          var hLines = Math.max(6, Math.round(H / ((416 / 18) * s)));
          for (i = 0; i < hLines; i++) {
            line(X, Y + i * H / hLines, X + W, Y + i * H / hLines,
              [ink, a][i % 2], 3);
          }
          for (i = 0; i < vLines; i++) {
            line(X + i * W / vLines, Y, X + i * W / vLines, Y + H,
              [b, d][i % 2], 3);
          }
          break;
        }
        case 27: // Curved Modular Tessellation
          g = gridCounts(6, 8);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              ctx.beginPath();
              ctx.ellipse(X + (col + 0.5) * W / g.cols,
                Y + (row + 0.5) * H / g.rows,
                W / g.cols * (31 / (316 / 6)), H / g.rows * (19 / (416 / 8)),
                (row + col) * 0.2, 0, Math.PI * 2);
              strokePath(cyc(row + col), 5);
            }
          }
          break;
        case 28: // Warped Checkerboard
          g = gridCounts(6, 8);
          for (row = 0; row < g.rows; row++) {
            for (col = 0; col < g.cols; col++) {
              xx = X + col * W / g.cols;
              yy = Y + row * H / g.rows;
              rect(xx, yy, W / g.cols, H / g.rows,
                (row + col) % 2 ? ink : bg);
              circle(xx + W / g.cols / 2, yy + H / g.rows / 2,
                Math.min(W / g.cols, H / g.rows) * 0.46,
                (row + col) % 2 ? a : b);
            }
          }
          break;
        case 29: // Outlined Vesica Matrix
          for (i = 0; i < 9; i++) {
            ctx.beginPath();
            ctx.ellipse(cx, cy, (25 + i * 17) * s, (60 + i * 22) * s,
              i * 0.12, 0, Math.PI * 2);
            strokePath(cyc(i), 5);
          }
          break;
        case 30: // Concentric Orbital Grid
          for (i = 0; i < 8; i++) {
            var rr = (18 + i * 21) * s;
            circle(cx, cy, rr, cyc(i), true);
            for (j = 0; j < 12; j++) {
              an = j * Math.PI / 6;
              circle(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr,
                Math.max(1.5, 3 * s), d);
            }
          }
          break;
        case 31: // Interlocking Circle Rosette
          for (i = 0; i < 10; i++) {
            ctx.beginPath();
            ctx.ellipse(cx, cy, (35 + i * 18) * s, (35 + i * 18) * s,
              Math.PI / 4, 0, Math.PI * 2);
            strokePath(cyc(i), 5);
          }
          break;
      }

      // --- Fusion accent (original, positions as field fractions) --------
      if (fusion === 0) {
        circle(X + W * 0.78, Y + H * 0.22, 16 * s, b);
        circle(X + W * 0.78, Y + H * 0.22, 8 * s, bg, true);
      } else if (fusion === 1) {
        for (i = 0; i < 4; i++) {
          yy = Y + H * (0.78 + i * 0.025);
          line(X + W * 0.1, yy, X + W * 0.9, yy, [ink, a][i % 2], 2);
        }
      } else {
        circle(X + W * 0.18, Y + H * 0.2, 18 * s, a);
        circle(X + W * 0.18, Y + H * 0.2, 9 * s, bg);
      }

      // --- Palette guarantee ---------------------------------------------
      // Sparse categories (e.g. the two-colour checkerboard, the 4-quarter
      // pinwheel) cannot naturally reach every colour of a large palette.
      // Any colour not yet drawn is added as a small disc in a row along
      // the bottom of the inner field, in the same accent language as the
      // fusion dot/disc, ringed in the ground colour so it stays visible
      // over any motif. No non-palette colours are introduced anywhere;
      // there is no alpha/grain blending in this engine.
      var missing = palette.filter(function (c) {
        return !used[String(c).toLowerCase()];
      });
      missing.forEach(function (c, idx) {
        var gx = X + (18 + idx * 22) * s;
        var gy = Y + H - 18 * s;
        circle(gx, gy, 7 * s, c);
        ctx.beginPath();
        ctx.arc(gx, gy, 7 * s, 0, Math.PI * 2);
        ctx.strokeStyle = bg; note(bg);
        ctx.lineWidth = Math.max(1, 1.5 * s);
        ctx.stroke();
      });

      ctx.restore(); // un-clip

      // --- Double-rule frame (original insets 14 / 21 on 400 width) ------
      var frameScale = Math.min(w, h) / 400;
      ctx.strokeStyle = ink; note(ink);
      ctx.lineWidth = Math.max(1, 3 * frameScale);
      ctx.strokeRect(14 * frameScale, 14 * frameScale,
        w - 28 * frameScale, h - 28 * frameScale);
      ctx.lineWidth = Math.max(1, 1 * frameScale);
      ctx.strokeRect(21 * frameScale, 21 * frameScale,
        w - 42 * frameScale, h - 42 * frameScale);
      ctx.restore();

      return {
        pattern: CATEGORIES[ci],
        paletteName: paletteName,
        coloursUsed: palette.filter(function (c) {
          return used[String(c).toLowerCase()];
        }),
        traitList: [
          { name: 'Category', value: CATEGORIES[ci] },
          { name: 'Palette', value: paletteName },
          { name: 'Fusion', value: FUSIONS[fusion] },
          { name: 'Radius', value: Math.round(radiusFrac * 100) + '%' }
        ]
      };
    }
  };
})();
