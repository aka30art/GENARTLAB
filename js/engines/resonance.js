/*
 * RESONANCE — pure art engine extracted from RESONANCE.html
 * Universal Genesis adapter: no UI, no download, no controls, no document.
 *
 * Original composition preserved: a full base layer of geometric modules
 * (12 layouts -- 7 original + Harmonic Series, Standing Wave, Beat Frequency,
 * Spectrum Bars, Concentric Chamber added in the 12-family minimum batch 5 --
 * x 16 motifs, rings/wave paths, print texture/grain) plus a
 * sparse overlay layer of motif islands (<=40% bounding-box area) drawn
 * at 60% opacity. The original used two canvases and two seeds; here the
 * overlay is drawn directly onto the same ctx with alpha scaled by 0.6
 * (see inventory-parts/resonance.md for the one compositing difference),
 * and both layers draw from the single supplied seeded rng stream.
 *
 * External palette (supportsExternalPalette: true): when options.palette
 * is supplied it replaces the internal palettes in BOTH layers. The
 * lightest colour is the background / light role, the darkest is the ink
 * role, and module base fills cycle through every palette colour in
 * order so all colours are used visibly; motif accent roles also cycle.
 */
(function () {
  'use strict';

  var PALETTES = [
    { name: 'Atelier', c: ['#EDEAE2', '#F8F7F4', '#4B413A', '#708DAF', '#B17B60', '#DCC379'] },
    { name: 'Harbor Mist', c: ['#2F3A45', '#6A7C89', '#CED4D9', '#4F594A', '#A4584A', '#E1D8C9'] },
    { name: 'Spice Route', c: ['#EAE2D6', '#54463A', '#DDA64A', '#B4543E', '#7C9A7F', '#F4F0E9'] },
    { name: 'Nocturne', c: ['#1F222B', '#2C364F', '#5B697A', '#DDE2E7', '#674B59'] },
    { name: 'Quarry', c: ['#D9D7D3', '#F3F3F2', '#8C8C8C', '#414141', '#C6A48D', '#8FA39A'] },
    { name: 'ESOR', c: ['#495251', '#6E7774', '#B1374A', '#D16371', '#E9C8C1', '#F2E9E7'] },
    { name: 'Earthenware', c: ['#F0EBE0', '#FBF8F3', '#493D34', '#745A6A', '#C27352', '#8F9274'] },
    { name: 'Night Market', c: ['#21293B', '#5D7593', '#DDAF41', '#AA5441', '#5A483B', '#EAE3D9'] },
    { name: 'Forest Floor', c: ['#2E3A33', '#546D5D', '#9BAA9E', '#8E423A', '#EDECE7'] },
    { name: 'Stonewash', c: ['#EAE5D8', '#F6F4EE', '#4D627B', '#A59CB1', '#51453F', '#F0C4AC'] },
    { name: 'Midnight Study', c: ['#2B2523', '#7B383F', '#3E5641', '#6D635C', '#EFEAE2'] },
    { name: 'Coastal Fog', c: ['#E4E0D8', '#F7F5F1', '#5F554C', '#8AAEA9', '#9BB0C7'] },
    { name: 'Burnt Sienna', c: ['#6B3B2F', '#4A4543', '#C06C59', '#EED8CD', '#F3EFEA'] },
    { name: 'Winter Pine', c: ['#24312A', '#4A6055', '#D6B05D', '#594A42', '#EAE6DA'] },
    { name: 'Faded Tapestry', c: ['#E8E1D3', '#51483D', '#C99FA3', '#9FA8C7', '#7C8B7A'] },
    { name: 'Hearthside', c: ['#423E3B', '#756F6C', '#B95F44', '#C9A85A', '#EDE7DF'] },
    { name: 'Misty Morning', c: ['#E9EAEB', '#F7F7F8', '#464C59', '#B8C4D0', '#C1BBD4'] },
    { name: 'Old Library', c: ['#202533', '#4D4038', '#8A3B45', '#3C6A5A', '#B08C4A', '#E4DCD0'] },
    { name: 'Botanist', c: ['#E8E1D3', '#5B472E', '#5E694A', '#9FAA90', '#F5F2EC'] },
    { name: 'City Rain', c: ['#292D33', '#1E2024', '#525A65', '#D9C378', '#D6D9DC'] },
    { name: 'Sandstone & Shale', c: ['#EAE4D7', '#F4F1EA', '#5A5954', '#6B584C', '#9EB2BF', '#D1A38B'] },
    { name: 'Deep Harbor', c: ['#253840', '#3E535C', '#939CA1', '#B24C41', '#CED6DA', '#4A433F'] },
    { name: 'Vineyard', c: ['#5C3740', '#7A6C5F', '#EDE8DE', '#8D835C', '#D4AFB6'] },
    { name: 'Charcoal & Ochre', c: ['#222224', '#3A3A3D', '#5F5F61', '#D1D1D1', '#E4B43B'] },
    { name: 'Worn Leather', c: ['#EBE4D9', '#4F3F2F', '#7A6652', '#F6F3ED', '#6E807C', '#A4B4C4'] },
    { name: 'Smoked Paprika', c: ['#332E2D', '#8C4334', '#CC6E4F', '#7A6F68', '#EAE4DE'] },
    { name: 'Iron & Ivy', c: ['#2D3234', '#315444', '#9BA99F', '#5A524C', '#D4D6D5'] },
    { name: 'North Sea', c: ['#283C48', '#5B788A', '#8A98A1', '#DBCFBB', '#F0F2F3'] },
    { name: 'Dried Flowers', c: ['#F1ECE2', '#FAF8F5', '#B19CA8', '#A9B0A3', '#D4BF7D', '#554B40'] },
    { name: "Scribe's Desk", c: ['#4A3F35', '#3B516F', '#E9E3D8', '#793D44', '#777068'] }
  ];
  var LAYOUTS = ['Orthogonal', 'Recursive', 'Staggered', 'Golden Ratio', 'Pi Division', 'Log Spiral / Fibonacci', 'Tertiary Grid'];
  // 12-family minimum (batch 5): five acoustic layouts. The overlay layer keeps
  // picking from the original seven so existing families stay byte-identical.
  var ALL_LAYOUTS = LAYOUTS.concat(['Harmonic Series', 'Standing Wave', 'Beat Frequency', 'Spectrum Bars', 'Concentric Chamber']);
  var PATTERNS = ['Vertical stripes + dot column', 'Diagonal triangle + corner arc', 'Solid circle + concentric rings', 'Three bars + striped panel', 'Abstract face', '5×5 dot grid', '4×4 line grid + centre dot', '4×4 checkerboard diagonals', 'Sweeping arc + bar', 'Diagonal stripes + corner dots', 'Four-quadrant split', 'Cross bars + light rectangle', 'Double frame', 'Hourglass division', 'Offset brickwork + circle', 'Concentric square target'];
  var LAYER_OPACITY = 0.60;
  var FORCE_LAYOUT = null; // set per render() from options.forcePattern (a LAYOUTS name)

  // Alpha multiplier for the overlay layer (1 = base, 0.6 = overlay).
  var ALPHA = 1;
  // External-palette colours already used as a module/island base fill.
  var USED_BASE = {};

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function unique(list) {
    var seen = {}, out = [];
    list.forEach(function (c) { if (!seen[c]) { seen[c] = true; out.push(c); } });
    return out;
  }
  function luminance(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return 0.5;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16) / 255;
    var g = parseInt(h.slice(2, 4), 16) / 255;
    var b = parseInt(h.slice(4, 6), 16) / 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function fillPoly(g, p, col, a) {
    g.save(); g.globalAlpha = (a === undefined ? 1 : a) * ALPHA; g.fillStyle = col;
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    g.closePath(); g.fill(); g.restore();
  }
  function strokeRect(g, x, y, w, h, col, lw) {
    g.strokeStyle = col; g.lineWidth = lw; g.strokeRect(x, y, w, h);
  }
  function circle(g, x, y, rad, col, fill, lw) {
    g.beginPath(); g.arc(x, y, Math.max(1, rad), 0, Math.PI * 2);
    if (fill === false) { g.strokeStyle = col; g.lineWidth = lw || 4; g.stroke(); }
    else { g.fillStyle = col; g.fill(); }
  }

  // One geometric module. `colors` roles as in the original:
  // [0]=background, [1]=light, [2]=ink, [3]=a, [4]=b, [5]=c.
  // opts.baseColour (external palette only) forces the module base fill
  // to the next cycled palette colour instead of a random pick.
  function drawPattern(g, box, colors, rng, pattern, opts) {
    opts = opts || {};
    var x = box.x, y = box.y, w = box.w, h = box.h;
    if (w < 2 || h < 2) return;
    var ink = colors[2] || '#222';
    var light = colors[1] || colors[0];
    var a = colors[3] || colors[4] || colors[0];
    var b = colors[4] || colors[2] || colors[0];
    var c = colors[5] || colors[1] || colors[0];
    // module base and optional soft gradient (50% chance)
    if (opts.gradients && !opts.baseColour && rng() < 0.5) {
      var gr = g.createLinearGradient(x, y, x + w, y + h);
      gr.addColorStop(0, opts.baseColour || rng.pick(colors));
      gr.addColorStop(1, rng.pick(colors));
      g.fillStyle = gr;
    } else {
      g.fillStyle = opts.baseColour || rng.pick(colors);
    }
    g.fillRect(x, y, w, h);
    var s = Math.min(w, h), cx = x + w / 2, cy = y + h / 2, i, ix, iy;
    switch (pattern) {
      case 0: { // NOTE: stripes inherit the base fillStyle, as in the original.
        var sw = w / 7;
        for (i = 0; i < 4; i++) g.fillRect(x + i * sw * 1.35, y, sw * 0.62, h);
        for (i = 0; i < 4; i++) circle(g, x + w * 0.79, y + h * (0.25 + i * 0.16), Math.min(w, h) * 0.025, light);
        break;
      }
      case 1:
        fillPoly(g, [[x, y], [x + w, y], [x, y + h]], a);
        g.beginPath(); g.arc(x + w, y, s * 0.38, Math.PI / 2, Math.PI);
        g.lineTo(x + w, y); g.closePath(); g.fillStyle = ink; g.fill();
        g.fillStyle = c; g.fillRect(x + w * 0.58, y + h * 0.65, w * 0.24, h * 0.13);
        break;
      case 2:
        circle(g, cx, cy, s * 0.48, a);
        [0.36, 0.25, 0.14].forEach(function (q, j) {
          circle(g, cx, cy, s * q, j % 2 ? light : ink, false, Math.max(2, s * 0.018));
        });
        break;
      case 3:
        g.fillStyle = ink; g.fillRect(x + w * 0.08, y, w * 0.23, h);
        g.fillStyle = a; g.fillRect(x + w * 0.39, y, w * 0.23, h);
        g.fillStyle = b; g.fillRect(x + w * 0.7, y, w * 0.23, h);
        for (var yy = y + h * 0.1; yy < y + h; yy += Math.max(4, h * 0.09)) {
          g.fillRect(x + w * 0.39, yy, w * 0.23, Math.max(1, h * 0.025));
        }
        circle(g, x + w * 0.815, cy, s * 0.15, light);
        break;
      case 4:
        g.fillStyle = a; g.fillRect(x + w * 0.12, y + h * 0.12, w * 0.76, h * 0.76);
        circle(g, x + w * 0.58, y + h * 0.43, s * 0.12, light);
        circle(g, x + w * 0.58, y + h * 0.43, s * 0.045, ink);
        g.beginPath(); g.ellipse(x + w * 0.57, y + h * 0.68, w * 0.2, h * 0.07, -0.08, 0, Math.PI);
        g.fillStyle = ink; g.fill();
        fillPoly(g, [[x + w * 0.23, y + h * 0.12], [x + w * 0.43, y + h * 0.12], [x + w * 0.32, y + h * 0.5]], b);
        break;
      case 5: {
        var d = Math.min(w, h) / 9;
        for (iy = 0; iy < 5; iy++) for (ix = 0; ix < 5; ix++) {
          circle(g, x + w * (0.14 + ix * 0.18), y + h * (0.14 + iy * 0.18),
            Math.max(1, d * 0.13), ((ix + iy) % 3 === 0) ? light : ink);
        }
        break;
      }
      case 6: {
        g.strokeStyle = ink; g.lineWidth = Math.max(1, s * 0.008);
        for (i = 1; i < 4; i++) {
          g.beginPath();
          g.moveTo(x + w * i / 4, y); g.lineTo(x + w * i / 4, y + h);
          g.moveTo(x, y + h * i / 4); g.lineTo(x + w, y + h * i / 4);
          g.stroke();
        }
        circle(g, cx, cy, s * 0.055, light);
        break;
      }
      case 7: {
        for (iy = 0; iy < 4; iy++) for (ix = 0; ix < 4; ix++) {
          var xx = x + ix * w / 4, yq = y + iy * h / 4, ww = w / 4, hh = h / 4;
          g.fillStyle = (ix + iy) % 2 ? a : light; g.fillRect(xx, yq, ww, hh);
          fillPoly(g, [[xx, yq], [xx + ww, yq], [xx + ww, yq + hh]], (ix + iy) % 2 ? ink : b, 0.7);
        }
        if (opts.baseColour) circle(g, cx, cy, s * 0.09, opts.baseColour);
        break;
      }
      case 8: {
        circle(g, x + w * 0.42, y + h * 0.58, s * 0.42, a);
        circle(g, x + w * 0.42, y + h * 0.58, s * 0.27, b);
        g.fillStyle = light; g.fillRect(x + w * 0.53, y + h * 0.1, w * 0.16, h * 0.8);
        g.fillStyle = ink; g.fillRect(x, y + h * 0.77, w, h * 0.035);
        break;
      }
      case 9: {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        g.strokeStyle = ink; g.lineWidth = Math.max(2, s * 0.025);
        for (i = -h; i < w + h; i += s * 0.12) {
          g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i - h, y + h); g.stroke();
        }
        for (iy = 0; iy < 4; iy++) for (ix = 0; ix < 4; ix++) {
          circle(g, x + w * 0.82 + ix * s * 0.025, y + h * 0.78 + iy * s * 0.025, s * 0.008, light);
        }
        g.restore();
        break;
      }
      case 10: {
        fillPoly(g, [[x, y], [cx, cy], [x, y + h]], a);
        fillPoly(g, [[x, y], [x + w, y], [cx, cy]], b);
        fillPoly(g, [[x + w, y], [x + w, y + h], [cx, cy]], light);
        fillPoly(g, [[x, y + h], [x + w, y + h], [cx, cy]], ink);
        circle(g, x + w * 0.76, y + h * 0.75, s * 0.055, c);
        if (opts.baseColour) circle(g, cx, cy, s * 0.09, opts.baseColour);
        break;
      }
      case 11:
        g.fillStyle = ink;
        g.fillRect(cx - s * 0.07, y, s * 0.14, h);
        g.fillRect(x, cy - s * 0.07, w, s * 0.14);
        g.fillStyle = light; g.fillRect(cx - s * 0.22, cy - s * 0.14, s * 0.44, s * 0.28);
        break;
      case 12:
        strokeRect(g, x + w * 0.1, y + h * 0.1, w * 0.8, h * 0.8, ink, Math.max(2, s * 0.025));
        strokeRect(g, x + w * 0.2, y + h * 0.2, w * 0.6, h * 0.6, a, Math.max(2, s * 0.018));
        break;
      case 13:
        fillPoly(g, [[x, y], [x + w, y], [cx, cy]], a);
        fillPoly(g, [[x, y + h], [x + w, y + h], [cx, cy]], ink);
        g.fillStyle = light; g.fillRect(x, cy - h * 0.035, w, h * 0.07);
        break;
      case 14: {
        var bw = w / 5, bh = h / 5;
        for (iy = 0; iy < 5; iy++) for (ix = 0; ix < 5; ix++) {
          g.fillStyle = (iy % 2 ? ix % 2 === 0 : ix % 2 === 1) ? a : light;
          g.fillRect(x + ix * bw, y + iy * bh, bw * 0.96, bh * 0.96);
        }
        circle(g, cx, cy, s * 0.25, ink);
        if (opts.baseColour) circle(g, cx, cy, s * 0.11, opts.baseColour);
        break;
      }
      case 15: {
        var q = 0.78;
        for (i = 0; i < 4; i++) {
          strokeRect(g, x + w * (1 - q) / 2, y + h * (1 - q) / 2, w * q, h * q,
            i % 2 ? light : ink, Math.max(2, s * 0.018));
          q *= 0.72;
        }
        fillPoly(g, [[cx, cy - s * 0.25], [cx + s * 0.25, cy + s * 0.1], [cx - s * 0.15, cy + s * 0.2]], a);
        break;
      }
    }
    // selective accent ring
    if (opts.ring && rng() < 0.42) {
      var rx = x + w * rng.range(0.25, 0.75);
      var ry = y + h * rng.range(0.25, 0.75);
      var rr = s * rng.range(0.12, 0.32);
      circle(g, rx, ry, rr, ink, false, Math.max(2, s * 0.018));
      if (rng() < 0.65) circle(g, rx, ry, rr * 0.62, light, false, Math.max(1, s * 0.009));
    }
  }

  function getRects(layout, W, H, rng) {
    var out = [];
    function rec(x, y, w, h, depth, ratioMode) {
      if (depth <= 0 || w < 0.075 * W || h < 0.075 * H || (ratioMode === 'random' && rng() < 0.2)) {
        out.push({ x: x, y: y, w: w, h: h }); return;
      }
      var vertical = w >= h;
      var ratio = ratioMode === 'gold' ? 0.618034
        : ratioMode === 'pi' ? 0.14159
        : ratioMode === 'random' ? rng.pick([0.5, 0.33, 0.618, 0.14159]) : 0.5;
      if (ratioMode === 'random' && rng() < 0.5) ratio = 1 - ratio;
      var q = clamp(ratio, 0.12, 0.88);
      if (vertical) {
        rec(x, y, w * q, h, depth - 1, ratioMode);
        rec(x + w * q, y, w * (1 - q), h, depth - 1, ratioMode);
      } else {
        rec(x, y, w, h * q, depth - 1, ratioMode);
        rec(x, y + h * q, w, h * (1 - q), depth - 1, ratioMode);
      }
    }
    if (layout === 'Recursive' || layout === 'Golden Ratio' || layout === 'Pi Division') {
      rec(0, 0, W, H,
        layout === 'Golden Ratio' ? 4 : layout === 'Pi Division' ? 5 : 5,
        layout === 'Recursive' ? 'random' : layout === 'Golden Ratio' ? 'gold' : 'pi');
    } else if (layout === 'Staggered') {
      var ratios = rng.pick([[0.2, 0.3, 0.5], [0.4, 0.2, 0.4], [0.3, 0.45, 0.25], [0.25, 0.25, 0.5]]);
      var x = 0;
      ratios.forEach(function (qq) {
        var w = W * qq, n = rng.int(Math.max(2, Math.round(3 * Math.sqrt(H / W))), Math.max(3, Math.round(8 * Math.sqrt(H / W)))), yy = 0;
        for (var i = 0; i < n; i++) {
          var h = i === n - 1 ? H - yy : H / n * rng.range(0.65, 1.35);
          h = Math.min(h, H - yy);
          out.push({ x: x, y: yy, w: w, h: h }); yy += h;
        }
        x += w;
      });
    } else if (layout === 'Log Spiral / Fibonacci') {
      /* Rotating square spiral that tiles the frame exactly: each step
         cuts the largest square from the remaining rectangle, cycling
         the cut end so the squares wind inward. */
      var lx = 0, ly = 0, lw = W, lh = H, dir = 0;
      for (var i = 0; i < 12 && lw > 4 && lh > 4; i++) {
        if (lw >= lh) {
          if (dir % 2 === 0) { out.push({ x: lx, y: ly, w: lh, h: lh }); lx += lh; }
          else out.push({ x: lx + lw - lh, y: ly, w: lh, h: lh });
          lw -= lh;
        } else {
          if (dir % 2 === 0) { out.push({ x: lx, y: ly, w: lw, h: lw }); ly += lw; }
          else out.push({ x: lx, y: ly + lh - lw, w: lw, h: lw });
          lh -= lw;
        }
        dir++;
      }
      if (lw > 4 && lh > 4) out.push({ x: lx, y: ly, w: lw, h: lh });
    } else if (layout === 'Tertiary Grid') {
      // Aspect: grid dims scale with sqrt(aspect) (3x3 at 1:1, e.g. 4x2
      // at 16:9, 2x4 at 9:16) so cells keep near-square proportions.
      var tCols = Math.max(2, Math.round(3 * Math.sqrt(W / H)));
      var tRows = Math.max(2, Math.round(3 / Math.sqrt(W / H)));
      var cw = W / tCols, rh = H / tRows, used = [];
      for (var u = 0; u < tCols * tRows; u++) used.push(false);
      for (var j = 0; j < tRows; j++) for (var i2 = 0; i2 < tCols; i2++) {
        var k = j * tCols + i2;
        if (used[k]) continue;
        var ww = 1, hh = 1;
        if (i2 < tCols - 1 && !used[k + 1] && rng() < 0.5) ww = 2;
        if (j < tRows - 1 && !used[k + tCols] && rng() < 0.33) hh = 2;
        for (var y2 = 0; y2 < hh; y2++) for (var x2 = 0; x2 < ww; x2++) used[(j + y2) * tCols + i2 + x2] = true;
        out.push({ x: i2 * cw, y: j * rh, w: ww * cw, h: hh * rh });
      }
    } else if (layout === 'Harmonic Series' || layout === 'Standing Wave' || layout === 'Beat Frequency' || layout === 'Spectrum Bars' || layout === 'Concentric Chamber') {
      // 12-family minimum (batch 5): acoustic / harmonic rectangle layouts.
      // Work in (long, short) axis coordinates so every layout follows the
      // frame's long edge, then map back to x/y.
      var horiz = W >= H, LL = horiz ? W : H, SS = horiz ? H : W;
      var put = function (a, b, la, lb) { out.push(horiz ? { x: a, y: b, w: la, h: lb } : { x: b, y: a, w: lb, h: la }); };
      if (layout === 'Harmonic Series') {
        // overtone ladder: band n is 1/n wide and divided into n equal partials
        var N = clamp(Math.round(rng.int(5, 6) * Math.sqrt(LL / SS)), 4, 9), wsum = 0, hw = [];
        for (var n = 1; n <= N; n++) { hw.push(1 / Math.pow(n, 0.72)); wsum += hw[n - 1]; }
        if (rng() < 0.5) hw.reverse();
        var pa = 0;
        hw.forEach(function (wq, k) {
          var la = LL * wq / wsum, parts = Math.round(Math.pow(1 / wq, 1 / 0.72));
          for (var m = 0; m < parts; m++) put(pa, SS * m / parts, la, SS / parts);
          pa += la;
        });
      } else if (layout === 'Standing Wave') {
        // node / antinode bands: antinodes swell into wide bands of few large
        // cells, nodes pinch into narrow bands of many small cells
        var modes = rng.int(2, 4), M = clamp(Math.round(rng.int(9, 13) * Math.sqrt(LL / SS)), 8, 22), ph = rng() < 0.5 ? 0 : 0.5, amps = [], asum = 0;
        for (var k = 0; k < M; k++) { var A = Math.abs(Math.sin(Math.PI * modes * ((k + 0.5) / M + ph / modes))); amps.push(A); asum += 0.22 + A; }
        var pb = 0;
        amps.forEach(function (A) {
          var la = LL * (0.22 + A) / asum, cells = Math.max(1, Math.round((1 - A) * 5) + 1);
          for (var m = 0; m < cells; m++) put(pb, SS * m / cells, la, SS / cells);
          pb += la;
        });
      } else if (layout === 'Beat Frequency') {
        // two near-equal periods superposed: their interference beats into a
        // rhythmic grid of wide, narrow and sliver cells on both axes
        var beats = function (len) {
          var p1 = Math.min(W, H) / rng.int(4, 6), p2 = p1 * rng.range(1.12, 1.3), set = [0, len];
          for (var t = p1; t < len; t += p1) set.push(t);
          for (var t2 = p2 * rng.range(0.3, 0.7); t2 < len; t2 += p2) set.push(t2);
          set.sort(function (a, b) { return a - b; });
          var o = [0];
          for (var i = 1; i < set.length; i++) if (set[i] - o[o.length - 1] > p1 * 0.16 || i === set.length - 1) o.push(set[i]);
          if (o[o.length - 1] - o[o.length - 2] < p1 * 0.16 && o.length > 2) o.splice(o.length - 2, 1);
          return o;
        };
        var bx = beats(W), by = beats(H);
        for (var j = 0; j < by.length - 1; j++) for (var i = 0; i < bx.length - 1; i++) out.push({ x: bx[i], y: by[j], w: bx[i + 1] - bx[i], h: by[j + 1] - by[j] });
      } else if (layout === 'Spectrum Bars') {
        // equaliser: each frequency bin is a solid level bar topped by a
        // column of discrete meter segments
        var B = clamp(Math.round(rng.int(8, 11) * Math.sqrt(LL / SS)), 7, 18), f1 = rng.range(1.5, 3), f2 = rng.range(4, 7), q1 = rng() * 6, q2 = rng() * 6, segs = rng.int(3, 5);
        for (var bi = 0; bi < B; bi++) {
          var t = (bi + 0.5) / B, lev = clamp(0.2 + 0.45 * Math.abs(Math.sin(t * f1 + q1)) + 0.25 * Math.abs(Math.sin(t * f2 + q2)), 0.15, 0.85);
          var a0 = LL * bi / B, la = LL / B, barL = SS * lev, rest = SS - barL;
          put(a0, rest, la, barL);
          for (var sgi = 0; sgi < segs; sgi++) put(a0, rest * sgi / segs, la, rest / segs);
        }
      } else {
        // Concentric Chamber: nested rectangular frames like the modes of a
        // resonant room, each frame cut into wall panels around a core
        var K = rng.int(3, 4), th = Math.min(W, H) / (2 * K + rng.range(1.6, 2.6)), fx = 0, fy = 0, fw = W, fh = H;
        for (var ki = 0; ki < K; ki++) {
          var tk = th * (ki === 0 ? 1 : rng.range(0.75, 1.1));
          var segT = Math.max(1, Math.round(fw / (Math.min(W, H) * 0.42))), segS = Math.max(1, Math.round((fh - 2 * tk) / (Math.min(W, H) * 0.42)));
          for (var s1 = 0; s1 < segT; s1++) { out.push({ x: fx + fw * s1 / segT, y: fy, w: fw / segT, h: tk }); out.push({ x: fx + fw * s1 / segT, y: fy + fh - tk, w: fw / segT, h: tk }); }
          for (var s2 = 0; s2 < segS; s2++) { var hh2 = (fh - 2 * tk) / segS; out.push({ x: fx, y: fy + tk + hh2 * s2, w: tk, h: hh2 }); out.push({ x: fx + fw - tk, y: fy + tk + hh2 * s2, w: tk, h: hh2 }); }
          fx += tk; fy += tk; fw -= 2 * tk; fh -= 2 * tk;
        }
        out.push({ x: fx, y: fy, w: fw, h: fh });
      }
    } else { // Orthogonal
      // Aspect: cols/rows scale with sqrt(aspect) so module proportions
      // and total module count stay close to the square 6x9 grid.
      var cols = Math.max(3, Math.round(6 * Math.sqrt(W / H))), rows = Math.max(3, Math.round(9 / Math.sqrt(W / H))), cw2 = W / cols, rh2 = H / rows, used2 = [];
      for (var u2 = 0; u2 < cols * rows; u2++) used2.push(false);
      for (var j2 = 0; j2 < rows; j2++) for (var i3 = 0; i3 < cols; i3++) {
        var k2 = j2 * cols + i3;
        if (used2[k2]) continue;
        var ww2 = 1, hh2 = 1;
        if (i3 < cols - 1 && rng() < 0.4) ww2 += 1 + (rng() < 0.25 ? 1 : 0);
        if (j2 < rows - 1 && rng() < 0.3) hh2 += 1 + (rng() < 0.2 ? 1 : 0);
        ww2 = Math.min(ww2, cols - i3); hh2 = Math.min(hh2, rows - j2);
        for (var y3 = 0; y3 < hh2; y3++) for (var x3 = 0; x3 < ww2; x3++) used2[(j2 + y3) * cols + i3 + x3] = true;
        out.push({ x: i3 * cw2, y: j2 * rh2, w: ww2 * cw2, h: hh2 * rh2 });
      }
    }
    return out;
  }

  function drawWaves(g, colors, rng, W, H, mode) {
    if (mode === 'off' || mode === 'rings') return;
    var n = rng.int(2, 5);
    for (var j = 0; j < n; j++) {
      var y = H * rng.range(0.15, 0.85);
      var amp = H * rng.range(0.025, 0.12);
      var freq = rng.range(1, 4) * Math.sqrt(W / H); // wavelength follows short edge
      var phase = rng() * 6.28;
      g.beginPath();
      for (var x = 0; x <= W; x += W / 180) {
        var yy = y + Math.sin(x / W * Math.PI * 2 * freq + phase) * amp;
        if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.strokeStyle = rng.pick(colors.slice(1));
      g.globalAlpha = 0.65;
      g.lineWidth = rng.range(Math.min(W, H) * 0.002, Math.min(W, H) * 0.009);
      g.stroke(); g.globalAlpha = 1;
    }
  }

  function drawAnchorRings(g, colors, rng, W, H, mode) {
    if (mode === 'off' || mode === 'waves') return;
    var n = rng.int(3, 8);
    for (var i = 0; i < n; i++) {
      var x = rng() * W, y = rng() * H;
      var rad = Math.min(W, H) * rng.range(0.025, 0.11);
      g.strokeStyle = rng.pick(colors.slice(1));
      g.globalAlpha = 0.85;
      g.lineWidth = Math.max(2, Math.min(W, H) * 0.004);
      var rings = rng.int(1, 3);
      for (var j = 0; j < rings; j++) {
        g.beginPath(); g.arc(x, y, rad * (1 + j * 0.28), 0, Math.PI * 2); g.stroke();
      }
      g.globalAlpha = 1;
      circle(g, x, y, Math.max(2, rad * 0.06), rng.pick(colors));
    }
  }

  function grain(g, W, H, rng, texture, lightColour, darkColour) {
    if (texture === 'clean') return;
    g.save();
    var count = Math.round(W * H * (Math.max(W, H) > 1000 ? 0.012 : 0.018));
    for (var i = 0; i < count; i++) {
      var v = rng() > 0.667;
      g.globalAlpha = v ? 0.015 : 0.03;
      g.fillStyle = v ? lightColour : darkColour;
      g.fillRect(rng() * W, rng() * H, 1, 1);
    }
    g.restore();
  }

  function microDetail(g, box, colors, rng) {
    var x = box.x, y = box.y, w = box.w, h = box.h, s = Math.min(w, h);
    if (s < 34) return;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (rng() < 0.58) {
      var side = rng.pick(['left', 'right', 'top', 'bottom']);
      var count = rng.int(3, 7);
      g.strokeStyle = rng.pick([colors[2] || '#222', colors[3] || colors[1], colors[4] || colors[0]]);
      g.globalAlpha = 0.48 * ALPHA;
      g.lineWidth = Math.max(1, s * 0.004);
      for (var i = 0; i < count; i++) {
        var q = (i + 1) / (count + 1);
        g.beginPath();
        if (side === 'left') { g.moveTo(x + w * 0.06, y + h * q); g.lineTo(x + w * rng.range(0.12, 0.34), y + h * q); }
        else if (side === 'right') { g.moveTo(x + w * 0.66, y + h * q); g.lineTo(x + w * 0.94, y + h * q); }
        else if (side === 'top') { g.moveTo(x + w * q, y + h * 0.06); g.lineTo(x + w * q, y + h * 0.26); }
        else { g.moveTo(x + w * q, y + h * 0.72); g.lineTo(x + w * q, y + h * 0.94); }
        g.stroke();
      }
    }
    if (rng() < 0.48) {
      var cx = x + w * rng.range(0.2, 0.8), cy = y + h * rng.range(0.2, 0.8);
      var rad = s * rng.range(0.025, 0.085);
      g.globalAlpha = 0.58 * ALPHA;
      g.strokeStyle = rng.pick(colors.slice(1));
      g.lineWidth = Math.max(1, s * 0.004);
      var rings = rng.int(2, 4);
      for (var k = 0; k < rings; k++) {
        g.beginPath(); g.arc(cx, cy, rad * (1 + k * 0.48), 0, Math.PI * 2); g.stroke();
      }
    }
    if (rng() < 0.42) {
      var dx = x + w * rng.range(0.12, 0.72), dy = y + h * rng.range(0.12, 0.72);
      var step = Math.max(4, s * 0.045), n = rng.int(2, 5);
      g.fillStyle = colors[2] || '#222';
      g.globalAlpha = 0.5 * ALPHA;
      for (var j = 0; j < n; j++) for (var i2 = 0; i2 < n; i2++) {
        if (rng() < 0.72) g.fillRect(dx + i2 * step, dy + j * step, Math.max(1, s * 0.008), Math.max(1, s * 0.008));
      }
    }
    g.restore();
  }

  function printFinish(g, W, H, rng, colors, texture, lightColour, darkColour) {
    if (texture === 'clean') return;
    g.save();
    var marks = rng.int(7, 14);
    g.globalAlpha = texture === 'grain' ? 0.16 : 0.11;
    g.strokeStyle = colors[2] || '#222';
    g.lineWidth = Math.max(1, Math.min(W, H) * 0.0012);
    for (var i = 0; i < marks; i++) {
      var x = rng() * W, y = rng() * H, len = Math.min(W, H) * rng.range(0.004, 0.016);
      g.beginPath();
      if (rng() < 0.5) { g.moveTo(x - len, y); g.lineTo(x + len, y); }
      else { g.moveTo(x, y - len); g.lineTo(x, y + len); }
      g.stroke();
    }
    var flecks = Math.round(W * H * (Math.max(W, H) > 1000 ? 0.000018 : 0.00006));
    for (var j = 0; j < flecks; j++) {
      g.globalAlpha = rng.range(0.025, 0.10);
      g.fillStyle = rng() < 0.65 ? lightColour : darkColour;
      var z = rng.range(1, Math.min(W, H) * 0.0012);
      g.fillRect(rng() * W, rng() * H, z, z);
    }
    g.restore();
  }

  // Map an external palette onto the original colour roles.
  // Lightest = background/light, darkest = ink; accents cycle per module.
  function externalRoles(palette) {
    var sorted = palette.slice().sort(function (p, q) { return luminance(q) - luminance(p); });
    var lightest = sorted[0];
    var second = sorted.length > 1 ? sorted[1] : lightest;
    var darkest = sorted[sorted.length - 1];
    return { lightest: lightest, second: second, darkest: darkest };
  }

  function renderLayer(g, width, height, rng, external, overlayMode) {
    var W = width, H = height;
    // Original random-mode order: palette, layout, rings mode, texture, density.
    var pal = external ? null : rng.pick(PALETTES);
    var layout = overlayMode ? rng.pick(LAYOUTS) : rng.pick(ALL_LAYOUTS);
    if (FORCE_LAYOUT && !overlayMode) layout = FORCE_LAYOUT; /* shell one-per-family export: base layer only */
    var mode = rng.pick(['mixed', 'rings', 'waves', 'off']);
    var texture = rng.pick(['full', 'grain', 'clean']);
    var density = rng.pick(['low', 'medium', 'high']);
    var amount = density === 'low' ? 0.6 : density === 'high' ? 1.5 : 1;

    var roles = external ? externalRoles(external) : null;
    var cycleOffset = external ? rng.int(0, external.length - 1) : 0;
    function cycled(i) { return external[(cycleOffset + i) % external.length]; }
    // Static role array (waves/rings/micro-detail picks) and per-module
    // array whose accent roles a/b/c cycle through the external palette.
    var colors = external
      ? [roles.lightest, roles.second, roles.darkest, cycled(0), cycled(1), cycled(2)]
      : pal.c;
    function moduleColors(i) {
      if (!external) return colors;
      return [roles.lightest, roles.second, roles.darkest, cycled(i * 3), cycled(i * 3 + 1), cycled(i * 3 + 2)];
    }
    var grainLight = external ? roles.lightest : '#fff';
    var grainDark = external ? roles.darkest : '#000';

    if (!overlayMode) {
      g.globalAlpha = 1;
      g.fillStyle = colors[0];
      g.fillRect(0, 0, W, H);
    }
    var rects = getRects(layout, W, H, rng);

    if (overlayMode) {
      var shuffled = rects.slice();
      for (var i = shuffled.length - 1; i > 0; i--) {
        var j = rng.int(0, i);
        var tmp = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = tmp;
      }
      var budget = W * H * 0.40, used = 0, island = 0;
      for (var idx = 0; idx < shuffled.length; idx++) {
        var box = shuffled[idx];
        if (used >= budget) break;
        if (rng() < 0.32) {
          var scale = rng.range(0.38, 0.82);
          var w = box.w * scale, h = box.h * scale;
          var area = w * h, remaining = budget - used;
          if (area > remaining) {
            var shrink = Math.sqrt(remaining / area);
            w *= shrink; h *= shrink;
          }
          if (w < 8 || h < 8) continue;
          var x = clamp(box.x + rng() * Math.max(0, box.w - w), 0, W - w);
          var y = clamp(box.y + rng() * Math.max(0, box.h - h), 0, H - h);
          var b = { x: x, y: y, w: w, h: h };
          var pattern = rng.int(0, PATTERNS.length - 1);
          if (((y <= 1 || y + h >= H - 1) && w > W * 0.3) || ((x <= 1 || x + w >= W - 1) && h > H * 0.3))
            pattern = [7, 14][pattern % 2];
          g.save();
          g.beginPath(); g.rect(x, y, w, h); g.clip();
          g.globalAlpha = ALPHA;
          drawPattern(g, b, moduleColors(island), rng, pattern, {
            gradients: texture === 'full',
            ring: mode === 'mixed' || mode === 'rings',
            baseColour: external ? cycled(island) : null
          });
          if (Math.min(w, h) > 45 && rng() < 0.72) microDetail(g, b, moduleColors(island), rng);
          g.strokeStyle = colors[2] || '#222';
          g.globalAlpha = 0.62 * ALPHA;
          g.lineWidth = Math.max(1, Math.min(W, H) * 0.0018);
          g.strokeRect(x, y, w, h);
          g.restore();
          used += w * h;
          island++;
        }
      }
    } else {
      var sorted = rects.slice().sort(function (p, q) { return (q.w * q.h) - (p.w * p.h); });
      var focal = sorted[0];
      sorted.forEach(function (box, index) {
        if (external) USED_BASE[cycled(index)] = true;
        // Density repair 18 Dec 2026: amount 0.6/1/1.5 must differ.
        // Fractional part = seeded chance of one extra motif pass;
        // sparse (0.6) leaves ~40% of modules base-only.
        var reps = Math.floor(amount) + (rng() < (amount - Math.floor(amount)) ? 1 : 0);
        for (var r2 = 0; r2 < reps; r2++) {
          var inset = r2 === 0 ? 0 : Math.min(box.w, box.h) * 0.08;
          var b = { x: box.x + inset, y: box.y + inset, w: box.w - inset * 2, h: box.h - inset * 2 };
          var pattern = rng.int(0, PATTERNS.length - 1);
          /* A module spanning a large share of a frame edge must use a
             motif that reaches that edge (checker / brick /
             diagonal stripes), not a centred motif on a flat base. */
          var spansEdge = ((box.y <= 1 || box.y + box.h >= H - 1) && box.w > W * 0.3) ||
                          ((box.x <= 1 || box.x + box.w >= W - 1) && box.h > H * 0.3);
          if (spansEdge) pattern = [7, 14][pattern % 2];
          g.globalAlpha = 1;
          drawPattern(g, b, moduleColors(index), rng, pattern, {
            gradients: texture === 'full',
            ring: mode === 'mixed' || mode === 'rings',
            baseColour: external ? cycled(index) : null
          });
          if (index > 0 && Math.min(b.w, b.h) > 38 &&
              rng() < (index < Math.max(4, Math.floor(sorted.length * 0.28)) ? 0.58 : 0.22)) {
            microDetail(g, b, moduleColors(index), rng);
          }
        }
        g.strokeStyle = colors[2] || '#222';
        g.globalAlpha = index === 0 ? 0.9 : 0.62;
        g.lineWidth = Math.max(1, Math.min(W, H) * (index === 0 ? 0.004 : 0.0022));
        g.strokeRect(box.x, box.y, box.w, box.h);
        g.globalAlpha = 1;
      });
      if (focal && Math.min(focal.w, focal.h) > 90 && rng() < 0.72) {
        g.save();
        g.beginPath(); g.rect(focal.x, focal.y, focal.w, focal.h); g.clip();
        g.globalAlpha = 0.28;
        g.strokeStyle = colors[1] || '#fff';
        g.lineWidth = Math.max(1, Math.min(W, H) * 0.002);
        g.strokeRect(focal.x + focal.w * 0.08, focal.y + focal.h * 0.08, focal.w * 0.84, focal.h * 0.84);
        g.restore();
      }
      if (texture === 'full' && rng() < 0.5) {
        g.save();
        g.globalAlpha = 0.12;
        g.fillStyle = rng.pick(colors.slice(1));
        if (rng() < 0.5) {
          g.beginPath(); g.arc(rng() * W, rng() * H, Math.min(W, H) * rng.range(0.12, 0.3), 0, Math.PI * 2); g.fill();
        } else {
          g.translate(W / 2, H / 2); g.rotate(rng() * Math.PI);
          g.fillRect(-W * 0.7, -H * 0.025, W * 1.4, H * 0.05);
        }
        g.restore();
      }
      drawAnchorRings(g, colors, rng, W, H, mode);
      drawWaves(g, colors, rng, W, H, mode);
      printFinish(g, W, H, rng, colors, texture, grainLight, grainDark);
      grain(g, W, H, rng, texture, grainLight, grainDark);
    }

    return {
      layout: layout,
      mode: mode,
      texture: texture,
      densityAmount: amount,
      paletteName: external ? null : pal.name,
      colours: external ? external.slice() : pal.c.slice()
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['resonance'] = {
    id: 'resonance',
    name: 'RESONANCE',
    supportsExternalPalette: true,
    traits: { density: true, disc: false },
    families: ALL_LAYOUTS.map(function (n) { return { id: n, name: n }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      FORCE_LAYOUT = (options.forcePattern && ALL_LAYOUTS.indexOf(options.forcePattern) >= 0) ? options.forcePattern : null;
      var external = (options.palette && options.palette.length) ? options.palette.slice() : null;
      USED_BASE = {};
      ALPHA = 1;
      ctx.globalAlpha = 1;
      var base = renderLayer(ctx, width, height, rng, external, false);
      ALPHA = LAYER_OPACITY;
      ctx.globalAlpha = LAYER_OPACITY;
      var overlay = renderLayer(ctx, width, height, rng, external, true);
      ALPHA = 1;
      ctx.globalAlpha = 1;
      if (external) {
        // Guarantee every external colour is visibly used: layouts with
        // few modules (e.g. Log Spiral) cannot cycle a large palette
        // through module bases alone, so any colour that never got a
        // base fill is drawn as an anchor ring (existing geometry
        // language of this engine). No-op for typical 5-6 colour palettes.
        external.forEach(function (col) {
          var x = rng.range(width * 0.1, width * 0.9);
          var y = rng.range(height * 0.1, height * 0.9);
          var rad = Math.min(width, height) * rng.range(0.034, 0.052);
          ctx.globalAlpha = 1;
          circle(ctx, x, y, rad, col, false, Math.max(2, Math.min(width, height) * 0.006));
          circle(ctx, x, y, Math.max(2.5, rad * 0.24), col);
        });
      }
      return {
        // Original density amount: 0.6 sparse / 1 balanced / 1.5 dense
        // (drives 1 or 2 motif passes per module, as in the original).
        density: base.densityAmount,
        discPercent: null,
        pattern: base.layout,
        paletteName: external ? (options.paletteName || null) : base.paletteName,
        coloursUsed: external ? external.slice() : unique(base.colours.concat(overlay.colours)),
        traitList: [
          { name: 'Layout', value: base.layout },
          { name: 'Palette', value: external ? (options.paletteName || null) : base.paletteName },
          { name: 'Density', value: base.densityAmount },
          { name: 'Texture', value: base.texture }
        ]
      };
    }
  };
})();
