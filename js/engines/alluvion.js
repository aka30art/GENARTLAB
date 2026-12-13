// ALLUVION — hybrid engine of VIRELITH × RIBBONCURRENT (12 Dec 2026).
//
// Concept: a river-plan engine. VIRELITH contributes the hydrology — a
// downstream current shaped per family (braided, meandering, delta, canyon,
// confluence…), engraved tree/land islands with nested canopy rings, bank
// isobath halos and hairline engraved current filaments. RIBBONCURRENT
// contributes the matter of the water — thick, flat, colour-chunked ribbons
// packed into the field. They are fused at the core, not overlaid:
//   * the flow field is ideal potential flow past every island (uniform
//     flow + R^2/r^2 doublet terms in the local current frame), so ribbon
//     streamlines genuinely part around and hug each island;
//   * islands live inside the ribbon packer's collision test, so every
//     ribbon stops, parts or wraps at an island bank instead of crossing it;
//   * islands and ribbons share one light: ribbons cast a short carved
//     shadow, islands (raised land) cast a longer one over the current.
// Families (forcePattern ids): braided, meander, delta, switchback,
// archipelago, maelstrom, confluence, lagoon, gyre, pointbar, eddy, spring
// (Tidal Gyres, Point Bar Bend, Vortex Street, Artesian Spring added 13 Dec
// 2026 for the 12-family minimum).
// Traits (4): Family, Palette, Packing (always "No-Overlap" — strictly
// collision-free packing, graded Tight / Balanced / Open by the clean
// clearance kept between neighbours), Relief (Engraved / Terraced / Coiled
// island relief + island count).
//
// STRICT NO-OVERLAP (13 Dec 2026): every render is 100% collision-free; the old
// "Layered" two-pass mode (which deliberately overlapped ribbons) is gone.
//   * ribbons: one disc-chain packer; every disc's collision radius covers the
//     whole painted stroke (half-width + the sqrt(r^2+(step/2)^2) mid-segment
//     bulge, and the end cap corner), plus a visible clearance gap between ANY
//     two discs of different ribbons;
//   * self: far-apart parts of one ribbon obey the same gap, and the path's
//     turn rate is capped so the inner edge of a bend can never fold over
//     itself (also for Canyon Switchback, whose snapped headings are steered
//     with that same capped turn rate instead of hard kinks);
//   * islands: collide at their full VISUAL radius (engraved rim stroke
//     included) + bank clearance + ribbon half-width; islands keep a clearance
//     from each other; bank isobath rings stay inside the bank so ripples live
//     on the river bed under the ribbons and never touch a ribbon or an island.
// tools/alluvion-check.js verifies this exactly (geometry + pixel mask).
// Full canvas by construction (opaque ground fill); all geometry in units
// of the short edge S, so every aspect ratio and size match; seeded rng only.
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'braided', name: 'Braided Channel', weight: 0.105 },
    { id: 'meander', name: 'Meander Belt', weight: 0.098 },
    { id: 'delta', name: 'Delta Fan', weight: 0.091 },
    { id: 'switchback', name: 'Canyon Switchback', weight: 0.07 },
    { id: 'archipelago', name: 'Archipelago', weight: 0.105 },
    { id: 'maelstrom', name: 'Maelstrom', weight: 0.063 },
    { id: 'confluence', name: 'Confluence', weight: 0.084 },
    { id: 'lagoon', name: 'Still Lagoon', weight: 0.084 },
    { id: 'gyre', name: 'Tidal Gyres', weight: 0.075 },
    { id: 'pointbar', name: 'Point Bar Bend', weight: 0.075 },
    { id: 'eddy', name: 'Vortex Street', weight: 0.075 },
    { id: 'spring', name: 'Artesian Spring', weight: 0.075 }
  ];
  var SCALES = [
    { name: 'Fine', weight: 0.32, wMin: 0.020, wMax: 0.030 },
    { name: 'Chunky', weight: 0.52, wMin: 0.033, wMax: 0.050 },
    { name: 'Monumental', weight: 0.16, wMin: 0.055, wMax: 0.070 }
  ];
  var RELIEFS = [
    { id: 'engraved', name: 'Engraved', weight: 0.36 },
    { id: 'terraced', name: 'Terraced', weight: 0.34 },
    { id: 'coiled', name: 'Coiled', weight: 0.30 }
  ];
  var GAP_TIGHT = 0.10, GAP_OPEN = 0.14; /* clearance / ribbon gauge thresholds for the Packing trait */
  var VIS = 1.0225; /* widest thing an island draws: its engraved rim stroke (R * 0.045 wide) reaches 1.0225 R */
  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function alpha(hex, a) { var c = rgbOf(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function shuffle(rng, arr) {
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function weightedPick(rng, items) {
    var r = rng(), acc = 0;
    for (var i = 0; i < items.length; i++) { acc += items[i].weight; if (r < acc) return items[i]; }
    return items[items.length - 1];
  }
  var CAP_R = 1.035; /* reserved disc radius factor: covers a square end cap of length 0.25 r (corner = 1.0308 r) */
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function makeBag(rng, cols, ground) {
    var weights = cols.map(function () { return 0.4 + rng() * rng() * 1.5; });
    var tw = weights.reduce(function (a, b) { return a + b; }, 0);
    var bag = [], pos = 0, first = true;
    function refill() {
      bag = [];
      if (first) { cols.forEach(function (c) { bag.push(c, c); }); shuffle(rng, bag); first = false; }
      var tail = [];
      cols.forEach(function (c, i) { var n = Math.max(2, Math.round(24 * weights[i] / tw)); for (var k = 0; k < n; k++) tail.push(c); });
      tail.push(ground);
      shuffle(rng, tail); bag = bag.concat(tail); pos = 0;
    }
    refill();
    return { next: function () { if (pos >= bag.length) refill(); return bag[pos++]; } };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['alluvion'] = {
    id: 'alluvion',
    name: 'ALLUVION',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (f) { return { id: f.id, name: f.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice()
        : ['#14201F', '#2F6F73', '#D9A441', '#C4553B', '#EFE6D2'];
      var paletteName = options.paletteName || 'ALLUVION Reference';
      var W = width, H = height, S = Math.min(W, H), areaF = (W * H) / (S * S);
      var used = new Set();
      function use(c) { used.add(String(c).toUpperCase()); return c; }

      /* ---- palette roles (RIBBONCURRENT ground rule) ---- */
      var sorted = palette.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
      var darkest = sorted[0], lightest = sorted[sorted.length - 1];
      var ground = lumOf(darkest) < 0.25 ? darkest : (lumOf(lightest) > 0.6 ? lightest : darkest);
      var others = palette.filter(function (c) { return c !== ground; });
      if (!others.length) others = [ground];
      var darkGround = ground === darkest;
      var shadowCol = darkest;
      function contrastTo(col) {
        var best = palette[0], bd = -1, l = lumOf(col);
        palette.forEach(function (c) { var d = Math.abs(lumOf(c) - l); if (d > bd) { bd = d; best = c; } });
        return best;
      }

      /* ---- seeded choices ---- */
      var fam = weightedPick(rng, FAMILIES);
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var scale = weightedPick(rng, SCALES);
      /* island-rich families stay legible: Monumental ribbons crowd many small isles */
      if (scale.name === 'Monumental' && (fam.id === 'braided' || fam.id === 'delta')) scale = SCALES[1];
      var relief = weightedPick(rng, RELIEFS);
      rng(); /* legacy Packed/Layered draw — kept so seeds keep their old layout; Layered no longer exists */
      if (options.forceRelief) for (var ri0 = 0; ri0 < RELIEFS.length; ri0++) if (RELIEFS[ri0].id === options.forceRelief) relief = RELIEFS[ri0];
      var ribbonW = S * (scale.wMin + rng() * (scale.wMax - scale.wMin));
      var bank = ribbonW * (0.45 + rng() * 0.3);
      var gapPx = Math.max(S * 0.0026, ribbonW * (0.07 + rng() * 0.09));
      var gapRatio = gapPx / ribbonW;
      var packClass = gapRatio < GAP_TIGHT ? 'Tight' : gapRatio < GAP_OPEN ? 'Balanced' : 'Open';
      var lightAng = -Math.PI * 0.75 + (rng() - 0.5) * 0.9;
      var lX = Math.cos(lightAng), lY = Math.sin(lightAng);
      var shX = -lX * S * 0.0024, shY = -lY * S * 0.0024;

      /* ---- current frame: downstream along the long axis ---- */
      var axisAng = W > H * 1.02 ? 0 : (H > W * 1.02 ? Math.PI / 2 : (rng() < 0.5 ? 0 : Math.PI / 2));
      if (rng() < 0.5) axisAng += Math.PI;
      var tilt = (rng() - 0.5) * 0.36;
      if (fam.id === 'archipelago' || fam.id === 'lagoon') axisAng += tilt;
      var ca = Math.cos(axisAng), sa = Math.sin(axisAng), cx0 = W / 2, cy0 = H / 2;
      var LA = (Math.abs(W * ca) + Math.abs(H * sa)) / 2, LC = (Math.abs(W * sa) + Math.abs(H * ca)) / 2;
      function toGlobal(lx, ly) { return [cx0 + lx * ca - ly * sa, cy0 + lx * sa + ly * ca]; }
      var ph1 = rng() * 6.283, ph2 = rng() * 6.283, ph3 = rng() * 6.283;
      var fr1 = 1.4 + rng() * 2.0, fr2 = 1.4 + rng() * 2.2, fr3 = 0.8 + rng() * 1.4;
      var bAmp = 0.22 + rng() * 0.2, aAmp = 0.5 + rng() * 0.6;
      var mK = 2.3 + rng() * 1.2, mAmp = 1.0 + rng() * 0.6;
      var apex = -LA - S * (0.25 + rng() * 0.2), fan = 1.0 + rng() * 0.3;
      var snapStep = rng() < 0.5 ? Math.PI / 6 : Math.PI / 8;
      var mx = cx0 + (rng() - 0.5) * 0.16 * S, my = cy0 + (rng() - 0.5) * 0.16 * S;
      var mDir = rng() < 0.5 ? -1 : 1, mPull = 0.1 + rng() * 0.18;

      /* ---- islands (VIRELITH land forms) ---- */
      var islands = [], minR = Math.max(ribbonW * 1.7, S * 0.03);
      function mkIsland(x, y, r, flow, fr) { return { x: x, y: y, r: r, rv: r * VIS + S * 0.0006, flow: flow, fr: fr }; }
      function tryIsland(lx, ly, r, noFlow) {
        r = Math.max(r, minR);
        var g = toGlobal(lx, ly);
        if (g[0] < -r * 0.5 || g[0] > W + r * 0.5 || g[1] < -r * 0.5 || g[1] > H + r * 0.5) return false;
        var sep = ribbonW * 2.4 + bank * 2;
        for (var i = 0; i < islands.length; i++) {
          var o = islands[i], dx = o.x - g[0], dy = o.y - g[1];
          if (dx * dx + dy * dy < Math.pow(o.rv + r * VIS + S * 0.0006 + sep, 2)) return false;
        }
        islands.push(mkIsland(g[0], g[1], r, !noFlow, r + bank + ribbonW * 0.35));
        return true;
      }
      function uni() { return [(rng() * 2 - 1) * LA, (rng() * 2 - 1) * LC, 1]; }
      function scatter(count, rMin, rMax, sampler) {
        sampler = sampler || uni;
        for (var t = 0, placed = 0; t < count * 40 && placed < count; t++) {
          var p = sampler();
          if (tryIsland(p[0], p[1], S * (rMin + rng() * (rMax - rMin)) * p[2])) placed++;
        }
      }
      var gyCs = 1, gyPx = 0, gyPy = 0, pbSide = 1, pbDir = 1, pbX = 0, pbY = 0, edLam = 1, edA = 1, edG = 1, edX0 = 0, edV = [], spX = 0, spY = 0, spTw = 0;
      switch (fam.id) {
        case 'gyre': {
          gyCs = S * (0.3 + rng() * 0.14); gyPx = rng() * Math.PI; gyPy = rng() * Math.PI;
          for (var gi = -8; gi <= 8; gi++) for (var gj = -8; gj <= 8; gj++) {
            var glx = (Math.PI / 2 + gi * Math.PI - gyPx) * gyCs / Math.PI, gly = (Math.PI / 2 + gj * Math.PI - gyPy) * gyCs / Math.PI;
            if (Math.abs(glx) > LA + gyCs * 0.3 || Math.abs(gly) > LC + gyCs * 0.3) continue;
            if (rng() < 0.8) tryIsland(glx, gly, gyCs * (0.13 + rng() * 0.07), true);
          }
          break;
        }
        case 'pointbar': {
          pbSide = rng() < 0.5 ? -1 : 1; pbDir = rng() < 0.5 ? -1 : 1;
          pbX = (rng() - 0.5) * LA * 0.8; pbY = pbSide * (LC + S * (0.22 + rng() * 0.45));
          var pbR0 = Math.abs(pbY) - LC;
          tryIsland(pbX, pbY - pbSide * (pbR0 + S * (0.1 + rng() * 0.06)), S * (0.1 + rng() * 0.05));
          scatter(Math.round(5 * areaF), 0.03, 0.07);
          break;
        }
        case 'eddy': {
          edLam = S * (0.42 + rng() * 0.18); edA = edLam * 0.281; edG = 1.1 + rng() * 0.5; edX0 = -LA + S * (0.2 + rng() * 0.1);
          tryIsland(-LA + S * 0.02, 0, S * (0.11 + rng() * 0.04));
          for (var ek = 0; ek < 14; ek++) {
            var exk = edX0 + ek * edLam / 2, eyk = (ek % 2 ? 1 : -1) * edA;
            if (exk > LA + edLam) break;
            edV.push([exk, eyk, ek % 2 ? -1 : 1]);
            if (ek % 2 === 0 || rng() < 0.6) tryIsland(exk, eyk, Math.max(minR, edA * (0.28 + rng() * 0.1)), true);
          }
          break;
        }
        case 'spring': {
          spX = cx0 + (rng() - 0.5) * 0.24 * S; spY = cy0 + (rng() - 0.5) * 0.24 * S; spTw = (0.18 + rng() * 0.32) * (rng() < 0.5 ? -1 : 1);
          islands.push(mkIsland(spX, spY, S * (0.07 + rng() * 0.03), false, 0));
          var spN = 5 + Math.floor(rng() * 4), spR = S * (0.26 + rng() * 0.06), spA = rng() * 6.283;
          for (var sk = 0; sk < spN; sk++) {
            var sgx = spX + Math.cos(spA + sk * 6.283 / spN) * spR, sgy = spY + Math.sin(spA + sk * 6.283 / spN) * spR;
            var sdx = sgx - cx0, sdy = sgy - cy0;
            tryIsland(sdx * ca + sdy * sa, -sdx * sa + sdy * ca, S * (0.035 + rng() * 0.025));
          }
          scatter(Math.round(2 * areaF), 0.03, 0.05);
          break;
        }
        case 'braided': scatter(Math.round(9 * areaF), 0.03, 0.065); break;
        case 'meander':
          for (var j = -6; j <= 6; j++) {
            var u = (Math.PI / 2 + j * Math.PI - ph1) / mK, lx = u * S;
            if (Math.abs(lx) > LA + S * 0.1) continue;
            var sgn = Math.cos(j * Math.PI) > 0 ? 1 : -1, cl = (mAmp / mK) * sgn * S;
            tryIsland(lx, cl - sgn * S * 0.11, S * (0.06 + rng() * 0.04));
            tryIsland(lx, cl - sgn * S * 0.11 + sgn * LC * (0.8 + rng() * 0.3) * (rng() < 0.5 ? 1 : -1), S * (0.04 + rng() * 0.04));
          }
          scatter(Math.round(1.5 * areaF), 0.03, 0.05); break;
        case 'delta':
          scatter(Math.round(11 * areaF), 0.022, 0.05, function () {
            var t = Math.sqrt(rng()); return [-LA + 2 * LA * t, (rng() * 2 - 1) * LC, 0.6 + t * 0.9];
          }); break;
        case 'switchback': scatter(Math.round(5 * areaF), 0.045, 0.09); break;
        case 'archipelago': scatter(Math.round(6 * areaF), 0.035, 0.12); break;
        case 'maelstrom':
          islands.push(mkIsland(mx, my, S * (0.09 + rng() * 0.05), false, 0));
          scatter(Math.round(4 * areaF), 0.03, 0.06); break;
        case 'confluence':
          tryIsland(-LA, 0, S * (0.17 + rng() * 0.05));
          tryIsland(-LA * 0.35, 0, S * (0.06 + rng() * 0.03));
          scatter(Math.round(3 * areaF), 0.03, 0.06, function () { return [(rng() * 1.6 - 0.6) * LA, (rng() * 2 - 1) * LC, 1]; }); break;
        default: scatter(3 + Math.round(areaF * 1.5), 0.08, 0.16);
      }

      /* ---- current field: family base flow + potential flow past islands ---- */
      function baseAngle(x, y) {
        if (fam.id === 'maelstrom') {
          var dx = x - mx, dy = y - my, rr = Math.sqrt(dx * dx + dy * dy) / S;
          return Math.atan2(dy, dx) + mDir * (Math.PI / 2 - mPull) + Math.sin(rr * 7 + ph1) * 0.16;
        }
        if (fam.id === 'spring') {
          var sdx2 = x - spX, sdy2 = y - spY, srr = Math.sqrt(sdx2 * sdx2 + sdy2 * sdy2) / S;
          return Math.atan2(sdy2, sdx2) + spTw + Math.sin(srr * 8 + ph1) * 0.08;
        }
        var ddx = x - cx0, ddy = y - cy0, lx = ddx * ca + ddy * sa, ly = -ddx * sa + ddy * ca, u = lx / S, v = ly / S, t;
        switch (fam.id) {
          case 'braided': t = bAmp * Math.sin(u * fr1 + ph1 + v * 0.9) + bAmp * 0.5 * Math.sin(v * fr2 + ph2 - u * 0.6) + 0.1 * Math.sin((u - v) * fr3 * 2 + ph3); break;
          case 'meander': t = Math.atan(mAmp * Math.cos(u * mK + ph1)) + 0.1 * Math.sin(v * 2.6 + ph2) + 0.05 * Math.sin(u * 5 + ph3); break;
          case 'delta': t = Math.atan2(ly, lx - apex) * fan + 0.1 * Math.sin(v * fr2 * 1.5 + ph2) + 0.05 * Math.sin(u * 4 + ph3); break;
          case 'switchback': t = 0.95 * Math.sin(u * fr1 + ph1) + 0.32 * Math.sin(v * fr2 + ph2); break;
          case 'archipelago': t = aAmp * (Math.sin(u * fr1 + ph1) * 0.62 + Math.cos(v * fr2 + ph2) * 0.52 + Math.sin((u + v) * fr3 + ph3) * 0.34); break;
          case 'confluence':
            var k = 1.2 * clamp((LA * 0.2 - lx) / LA, 0, 1);
            t = Math.atan2(-Math.tanh(ly / (S * 0.2)) * k, 1) + 0.14 * Math.sin(u * 3.1 + ph1) * (1 - k * 0.6); break;
          case 'gyre':
            var gpx = Math.PI * lx / gyCs + gyPx, gpy = Math.PI * ly / gyCs + gyPy;
            t = Math.atan2(-Math.cos(gpx) * Math.sin(gpy), Math.sin(gpx) * Math.cos(gpy)); break;
          case 'pointbar':
            var pdx = lx - pbX, pdy = ly - pbY;
            t = Math.atan2(pdy, pdx) + pbDir * Math.PI / 2 + 0.06 * Math.sin(Math.sqrt(pdx * pdx + pdy * pdy) / S * 9 + ph1); break;
          case 'eddy':
            var evx = 1, evy = 0, rc2 = edA * edA * 0.25;
            for (var ev = 0; ev < edV.length; ev++) {
              var vdx = lx - edV[ev][0], vdy = ly - edV[ev][1], kk2 = edV[ev][2] * edG * edA / (vdx * vdx + vdy * vdy + rc2);
              evx += -vdy * kk2; evy += vdx * kk2;
            }
            t = Math.atan2(evy, evx); break;
          default: t = 0.11 * Math.sin(v * 2.1 + ph1) + 0.06 * Math.sin(u * 3.3 + ph2);
        }
        return t + axisAng;
      }
      function fieldAngle(x, y) {
        var a = baseAngle(x, y), bx = Math.cos(a), by = Math.sin(a), vx = bx, vy = by;
        for (var i = 0; i < islands.length; i++) {
          var I = islands[i];
          if (!I.flow) continue;
          var dx = x - I.x, dy = y - I.y, R = I.fr, lim = 5 * R, r2 = dx * dx + dy * dy;
          if (r2 > lim * lim) continue;
          var R2 = R * R; if (r2 < R2 * 0.36) r2 = R2 * 0.36;
          var rr = Math.sqrt(r2) / R, fade = 1;
          if (rr > 2.5) { var q = (rr - 2.5) / 2.5; fade = 1 - q * q * (3 - 2 * q); }
          var px = dx * bx + dy * by, py = -dx * by + dy * bx, r4 = r2 * r2;
          var pu = -R2 * (px * px - py * py) / r4 * fade, pw = -2 * R2 * px * py / r4 * fade;
          vx += pu * bx - pw * by; vy += pu * by + pw * bx;
        }
        var g = Math.atan2(vy, vx);
        if (fam.id === 'switchback') g = axisAng + Math.round((g - axisAng) / snapStep) * snapStep;
        return g;
      }
      function inIsland(x, y, pad) {
        for (var i = 0; i < islands.length; i++) {
          var I = islands[i], dx = x - I.x, dy = y - I.y, lim = I.rv + pad;
          if (dx * dx + dy * dy < lim * lim) return true;
        }
        return false;
      }

      var bag = makeBag(rng, others, ground);

      /* ---- RIBBONCURRENT disc-chain packer, islands inside the collision test ---- */
      function makePacker() {
        var cs = ribbonW * 0.7, pad = ribbonW * 2.5;
        var gw = Math.ceil((W + 2 * pad) / cs) + 2, gh = Math.ceil((H + 2 * pad) / cs) + 2;
        var buckets = new Array(gw * gh), cap = 4096, n = 0, rPlaced = 0;
        var PX = new Float64Array(cap), PY = new Float64Array(cap), PR = new Float64Array(cap), PI = new Int32Array(cap), PK = new Int32Array(cap);
        function bIndex(x, y) {
          var cx = Math.floor((x + pad) / cs) + 1, cy = Math.floor((y + pad) / cs) + 1;
          cx = clamp(cx, 0, gw - 1); cy = clamp(cy, 0, gh - 1); return cy * gw + cx;
        }
        function add(x, y, r, id, k) {
          if (n >= cap) {
            cap *= 2; var a = new Float64Array(cap); a.set(PX); PX = a; a = new Float64Array(cap); a.set(PY); PY = a;
            a = new Float64Array(cap); a.set(PR); PR = a; var b = new Int32Array(cap); b.set(PI); PI = b; b = new Int32Array(cap); b.set(PK); PK = b;
          }
          PX[n] = x; PY[n] = y; PR[n] = r; PI[n] = id; PK[n] = k;
          var bi = bIndex(x, y); (buckets[bi] || (buckets[bi] = [])).push(n);
          if (r > rPlaced) rPlaced = r; return n++;
        }
        function rollback(to) { while (n > to) { n--; buckets[bIndex(PX[n], PY[n])].pop(); } }
        function collides(x, y, r, id, k, skip, stp) {
          if (inIsland(x, y, bank + r)) return true;
          var range = r + rPlaced + gapPx;
          var c0 = clamp(Math.floor((x - range + pad) / cs) + 1, 0, gw - 1), c1 = clamp(Math.floor((x + range + pad) / cs) + 1, 0, gw - 1);
          var r0 = clamp(Math.floor((y - range + pad) / cs) + 1, 0, gh - 1), r1 = clamp(Math.floor((y + range + pad) / cs) + 1, 0, gh - 1);
          for (var cy = r0; cy <= r1; cy++) for (var cx = c0; cx <= c1; cx++) {
            var bk = buckets[cy * gw + cx]; if (!bk) continue;
            for (var q = 0; q < bk.length; q++) {
              var j = bk[q];
              var ddx = PX[j] - x, ddy = PY[j] - y, lim = r + PR[j] + gapPx;
              if (PI[j] === id) {
                var dk = PK[j] - k; if (dk < 0) dk = -dk;
                if (dk <= skip) {
                  /* path neighbours: fine while the path runs on; if it folds back (chord < 0.8 x arc) the ribbon is bending onto itself */
                  var arc = dk * stp; if (dk > 1 && ddx * ddx + ddy * ddy < 0.64 * arc * arc) return true;
                  continue;
                }
              }
              if (ddx * ddx + ddy * ddy < lim * lim) return true;
            }
          }
          return false;
        }
        return { add: add, rollback: rollback, collides: collides, n: function () { return n; } };
      }
      function packTiers(pk, tiers, budget, out) {
        var totalSteps = 0;
        for (var ti = 0; ti < tiers.length; ti++) {
          var T = tiers[ti]; if (!T.keep) continue;
          var sp = ribbonW * T.grid, cols = Math.max(2, Math.ceil(W / sp)), rows = Math.max(2, Math.ceil(H / sp)), seeds = [];
          for (var gy = 0; gy < rows; gy++) for (var gx = 0; gx < cols; gx++)
            if (rng() < T.keep) seeds.push({ x: (gx + 0.15 + rng() * 0.7) * W / cols, y: (gy + 0.15 + rng() * 0.7) * H / rows });
          shuffle(rng, seeds);
          for (var si = 0; si < seeds.length && totalSteps < budget; si++) {
            var sd = seeds[si], w = ribbonW * (T.wMin + rng() * (T.wMax - T.wMin)), r = w / 2, id = out.length;
            var stp = Math.max(r * 0.5, S * 0.0009);
            /* collision radius = everything the stroke can paint around a path point: the mid-segment bulge
               sqrt(r^2+(stp/2)^2) and the (<= 0.25r) square end-cap corner of Canyon Switchback */
            var rc = Math.max(Math.sqrt(r * r + stp * stp / 4), r * CAP_R), skip = Math.ceil((2 * rc + gapPx) / stp) + 1;
            if (pk.collides(sd.x, sd.y, rc, id, 0, skip, stp)) continue;
            var startN = pk.n(); pk.add(sd.x, sd.y, rc, id, 0);
            var maxStepsR = Math.round(S * T.maxLen * (fam.id === 'lagoon' ? 1.4 : 1) / stp / 2), fwd = [], back = [];
            for (var dirn = 0; dirn < 2; dirn++) {
              var sign = dirn === 0 ? 1 : -1, x = sd.x, y = sd.y, list = dirn === 0 ? fwd : back, prevA = null;
              for (var st = 1; st <= maxStepsR; st++) {
                var a = fieldAngle(x, y);
                if (prevA !== null) {
                  var dA = a - prevA; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
                  var maxTurn = stp / (r * 1.2); /* bend radius >= 1.2 r: the inner edge can never fold over itself */
                  if (fam.id === 'switchback') { a = prevA + clamp(dA, -maxTurn, maxTurn); } /* steer the snapped headings */
                  else if (Math.abs(dA) > maxTurn) break;
                }
                prevA = a;
                var nx = x + Math.cos(a) * stp * sign, ny = y + Math.sin(a) * stp * sign, kk = sign * st;
                if (nx < -r * 1.05 || nx > W + r * 1.05 || ny < -r * 1.05 || ny > H + r * 1.05) {
                  if (!pk.collides(nx, ny, rc, id, kk, skip, stp)) { pk.add(nx, ny, rc, id, kk); list.push({ x: nx, y: ny }); }
                  break;
                }
                if (pk.collides(nx, ny, rc, id, kk, skip, stp)) break;
                pk.add(nx, ny, rc, id, kk); list.push({ x: nx, y: ny }); x = nx; y = ny;
              }
            }
            var pts = back.reverse().concat([{ x: sd.x, y: sd.y }], fwd), lenPx = (pts.length - 1) * stp;
            if (lenPx < w * T.minLen && lenPx < S * 0.5) { pk.rollback(startN); continue; }
            totalSteps += pts.length;
            var chunks = [], idx = 0;
            while (idx < pts.length - 1) {
              var len = Math.max(2, Math.round(w * (T.segMin + rng() * (T.segMax - T.segMin)) / stp));
              var end = Math.min(pts.length - 1, idx + len);
              if (pts.length - 1 - end < Math.max(2, len * 0.4)) end = pts.length - 1;
              var colour = bag.next();
              if (chunks.length && chunks[chunks.length - 1].colour === colour) chunks[chunks.length - 1].to = end;
              else chunks.push({ from: idx, to: end, colour: colour });
              idx = end;
            }
            if (chunks[0].colour === ground) chunks[0].colour = others[id % others.length];
            var lc = chunks[chunks.length - 1]; if (lc.colour === ground) lc.colour = others[(id + 1) % others.length];
            out.push({ pts: pts, chunks: chunks, w: w });
          }
        }
        return out;
      }
      var TIERS = function () {
        return [
          { wMin: 1.5, wMax: 2.1, grid: 3.0, keep: 0.3 + rng() * 0.35, minLen: 7, maxLen: 2.4, segMin: 3, segMax: 8 },
          { wMin: 0.8, wMax: 1.15, grid: 0.95, keep: 1, minLen: 6, maxLen: 2.0, segMin: 3, segMax: 9 },
          { wMin: 0.36, wMax: 0.48, grid: 0.55, keep: 1, minLen: 6, maxLen: 1.5, segMin: 4, segMax: 12 },
          { wMin: 0.16, wMax: 0.22, grid: 0.34, keep: scale.name === 'Fine' ? 0 : 1, minLen: 8, maxLen: 1.0, segMin: 6, segMax: 16 }
        ];
      };
      /* one packer, one shared hash: ribbons of every tier avoid each other, themselves and the islands */
      var layers = [packTiers(makePacker(), TIERS(), 30000, [])];

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = use(ground); ctx.fillRect(0, 0, W, H);
      /* engraved current filaments (VIRELITH hairlines) on the ground */
      var fStep = S * 0.021, fLen = S * 0.0065, fCols = others.map(function () { return []; }), fi2 = 0;
      for (var gy2 = fStep * 0.5; gy2 < H; gy2 += fStep) for (var gx2 = fStep * 0.5; gx2 < W; gx2 += fStep) {
        var x0 = gx2 + (rng() - 0.5) * fStep * 0.8, y0 = gy2 + (rng() - 0.5) * fStep * 0.8;
        if (inIsland(x0, y0, bank * 0.2)) continue; /* hairlines stay on the river bed, off the islands */
        var pl = [x0, y0], xx = x0, yy = y0;
        for (var s2 = 0; s2 < 9; s2++) {
          var aa = fieldAngle(xx, yy); xx += Math.cos(aa) * fLen; yy += Math.sin(aa) * fLen;
          if (inIsland(xx, yy, bank * 0.2)) break; pl.push(xx, yy);
        }
        if (pl.length >= 4) fCols[fi2++ % others.length].push(pl);
      }
      ctx.lineWidth = Math.max(1, S * 0.0012); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      fCols.forEach(function (list, ci) {
        ctx.strokeStyle = alpha(others[ci], darkGround ? 0.34 : 0.42); ctx.beginPath();
        list.forEach(function (pl) { ctx.moveTo(pl[0], pl[1]); for (var q = 2; q < pl.length; q += 2) ctx.lineTo(pl[q], pl[q + 1]); });
        ctx.stroke();
      });
      /* island bank isobaths (VIRELITH engraved elevation rings) */
      ctx.lineWidth = Math.max(1, S * 0.0011);
      islands.forEach(function (I, ii) {
        var nh = 2 + (ii % 2);
        for (var k = 1; k <= nh; k++) {
          ctx.strokeStyle = alpha(others[(ii + k) % others.length], 0.55);
          ctx.beginPath(); ctx.arc(I.x, I.y, I.r + bank * (k / (nh + 0.6)), 0, Math.PI * 2); ctx.stroke();
        }
      });
      function strokePath(pts, from, to) {
        ctx.beginPath(); ctx.moveTo(pts[from].x, pts[from].y);
        for (var p = from + 1; p <= to; p++) ctx.lineTo(pts[p].x, pts[p].y);
        ctx.stroke();
      }
      var squareEnds = fam.id === 'switchback';
      layers.forEach(function (list) {
        /* carved shadow */
        ctx.save(); ctx.translate(shX, shY); ctx.strokeStyle = alpha(shadowCol, darkGround ? 0.55 : 0.32);
        ctx.lineCap = squareEnds ? 'butt' : 'round';
        list.forEach(function (rb) { ctx.lineWidth = rb.w; strokePath(rb.pts, 0, rb.pts.length - 1); });
        ctx.restore();
        list.forEach(function (rb) {
          var pts = rb.pts; ctx.lineWidth = rb.w; ctx.lineCap = 'butt';
          rb.chunks.forEach(function (ch, c) {
            var to = Math.min(pts.length - 1, ch.to + (c < rb.chunks.length - 1 ? 1 : 0));
            ctx.strokeStyle = use(ch.colour); strokePath(pts, ch.from, to);
          });
          var e0 = pts[0], e1 = pts[pts.length - 1];
          [[e0, rb.chunks[0].colour, pts[Math.min(1, pts.length - 1)]], [e1, rb.chunks[rb.chunks.length - 1].colour, pts[Math.max(0, pts.length - 2)]]].forEach(function (e) {
            ctx.fillStyle = e[1];
            if (squareEnds) {
              var ang = Math.atan2(e[0].y - e[2].y, e[0].x - e[2].x);
              ctx.save(); ctx.translate(e[0].x, e[0].y); ctx.rotate(ang); ctx.fillRect(-rb.w * 0.02, -rb.w / 2, rb.w * 0.02 + rb.w * 0.125, rb.w); ctx.restore(); /* cap length 0.25 r: inside the reserved disc */
            } else { ctx.beginPath(); ctx.arc(e[0].x, e[0].y, rb.w / 2, 0, Math.PI * 2); ctx.fill(); }
          });
        });
      });
      /* islands: raised land with long shadow + relief */
      var deckI = 0, deck = shuffle(rng, others.slice());
      function nextDeck() { return deck[deckI++ % deck.length]; }
      islands.forEach(function (I) {
        var R = I.r, x = I.x, y = I.y, fill = nextDeck(), lc = contrastTo(fill);
        ctx.fillStyle = alpha(shadowCol, darkGround ? 0.6 : 0.3);
        ctx.beginPath(); ctx.arc(x + shX * 3.2, y + shY * 3.2, R, 0, Math.PI * 2); ctx.fill();
        if (relief.id === 'engraved') {
          ctx.fillStyle = use(fill); ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
          ctx.save(); ctx.beginPath(); ctx.arc(x, y, R * 0.97, 0, Math.PI * 2); ctx.clip();
          var nr = 3 + Math.floor(rng() * 3);
          ctx.lineWidth = Math.max(1, S * 0.0014);
          for (var q = 1; q <= nr; q++) {
            var st0 = rng() * 6.283;
            ctx.strokeStyle = alpha(q % 2 ? lc : nextDeck(), 0.6);
            ctx.beginPath(); ctx.arc(x + (rng() - 0.5) * R * 0.08, y + (rng() - 0.5) * R * 0.08, R * q / (nr + 1), st0, st0 + 3.8 + rng() * 2.2); ctx.stroke();
          }
          var ns = 6 + Math.floor(rng() * 9);
          for (var s3 = 0; s3 < ns; s3++) {
            var a3 = rng() * 6.283, reach = (0.3 + rng() * 0.55) * R;
            ctx.strokeStyle = alpha(nextDeck(), 0.6);
            ctx.beginPath(); ctx.moveTo(x + Math.cos(a3) * R * 0.12, y + Math.sin(a3) * R * 0.12);
            ctx.quadraticCurveTo(x + Math.cos(a3 + 0.28) * reach * 0.65, y + Math.sin(a3 + 0.28) * reach * 0.65, x + Math.cos(a3) * reach, y + Math.sin(a3) * reach); ctx.stroke();
          }
          var nm = clamp(Math.round(R / S * 300), 8, 70);
          for (var m = 0; m < nm; m++) {
            var a4 = rng() * 6.283, d4 = Math.sqrt(rng()) * R * 0.8, mr = S * (0.0025 + rng() * 0.005);
            ctx.fillStyle = alpha(m % 3 ? nextDeck() : lc, 0.8);
            ctx.beginPath(); ctx.ellipse(x + Math.cos(a4) * d4, y + Math.sin(a4) * d4, mr * (1 + rng()), mr * 0.65, a4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
          ctx.strokeStyle = use(lc); ctx.lineWidth = Math.max(1, R * 0.045);
          ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
        } else if (relief.id === 'terraced') {
          var n = 4 + Math.floor(rng() * 3), prev = null;
          for (var k2 = 0; k2 < n; k2++) {
            var f = k2 / n, rad = R * (1 - f * 0.82), off = f * R * 0.2;
            var tx = x + lX * off, ty = y + lY * off, col = k2 === 0 ? fill : nextDeck();
            if (col === prev) col = nextDeck();
            prev = col;
            if (k2) { ctx.fillStyle = alpha(shadowCol, darkGround ? 0.5 : 0.28); ctx.beginPath(); ctx.arc(tx - lX * S * 0.0022, ty - lY * S * 0.0022, rad, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = use(col); ctx.beginPath(); ctx.arc(tx, ty, rad, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = alpha(contrastTo(col), 0.5); ctx.lineWidth = Math.max(1, S * 0.0011); ctx.stroke();
          }
        } else {
          ctx.fillStyle = ground; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fill();
          var rw = Math.max(S * 0.006, ribbonW * 0.5), g2 = Math.max(S * 0.0022, rw * 0.26);
          ctx.lineWidth = rw; ctx.lineCap = 'butt';
          for (var rad2 = R - rw / 2; rad2 > rw * 0.6; rad2 -= rw + g2) {
            var segL = rw * (3 + rng() * 6), nseg = Math.max(1, Math.round(2 * Math.PI * rad2 / segL)), a0 = rng() * 6.283;
            for (var sgi = 0; sgi < nseg; sgi++) {
              var cc = bag.next(); if (cc === ground) cc = nextDeck();
              ctx.strokeStyle = use(cc); ctx.beginPath();
              ctx.arc(x, y, rad2, a0 + sgi * 2 * Math.PI / nseg, a0 + (sgi + 1) * 2 * Math.PI / nseg + 0.004); ctx.stroke();
            }
          }
          ctx.fillStyle = use(fill); ctx.beginPath(); ctx.arc(x, y, Math.max(rw * 0.5, S * 0.004), 0, Math.PI * 2); ctx.fill();
        }
      });
      /* editorial registration ticks (VIRELITH) */
      ctx.strokeStyle = alpha(contrastTo(ground), 0.6); ctx.lineWidth = Math.max(1, S * 0.0011); ctx.lineCap = 'butt';
      var mm = S * 0.024, tl = S * 0.016;
      [[mm, mm, 1, 1], [W - mm, mm, -1, 1], [mm, H - mm, 1, -1], [W - mm, H - mm, -1, -1]].forEach(function (c) {
        ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0] + c[2] * tl, c[1]); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[0], c[1] + c[3] * tl); ctx.stroke();
      });
      ctx.restore();

      var nRib = layers.reduce(function (a, l) { return a + l.length; }, 0);
      return {
        pattern: fam.name,
        paletteName: paletteName,
        ribbons: nRib, islands: islands.length,
        geometry: options.collectGeometry ? { W: W, H: H, S: S, gap: gapPx, bank: bank, caps: squareEnds ? 'ext' : 'round', capExtW: squareEnds ? 0.125 : 0, layers: layers, islands: islands } : undefined,
        coloursUsed: palette.filter(function (c) { return used.has(String(c).toUpperCase()); }),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Packing', value: 'No-Overlap · ' + packClass },
          { name: 'Relief', value: relief.name + ' · ' + islands.length + (islands.length === 1 ? ' isle' : ' isles') }
        ]
      };
    }
  };
})();
