// SECTIONAL — original architectural-section generative engine for
// GENARTLAB (designed in-house 6 Dec 2026).
//
// Concept: an architectural cutaway / section drawing read as abstract
// art. One recognisable building silhouette stands on a horizon ground
// line under a sun/moon disc, with generous paper negative space around
// it. Inside the silhouette the section is exposed: stacked storeys,
// rooms, voids and shadow openings, stair flights with landings, arches
// and columns, slab edges and a distinct roofline. Composition hierarchy
// first — silhouette, then storey structure, then room/void rhythm, then
// small section details (window slits, railings, datum lines, ground
// hatching) — so it reads as a sophisticated elevation, never as a grid
// of equal modules: bay widths, storey heights, setbacks and void
// placement all vary continuously from the seeded rng.
//
// Families (4):
//   Tower Section    — tall stacked section, circulation core with zigzag
//                      flights, stepped setbacks, low side annex
//   Arcade Section   — repeated arches / colonnade over two or three
//                      levels, wider centre arch, attic block on the roof
//   Stair Section    — monumental staircase section: stepped mass,
//                      flights and landings, rooms under the stair, a
//                      pavilion room at the top landing
//   Pavilion Section — low wide pavilion, overhanging roof slab on
//                      slender columns, open void around room blocks;
//                      stacks into terraced levels in portrait frames
//
// Palette roles (no hardcoded colours): lightest colour = sky / paper
// ground and void openings; darkest = structure ink (slabs, columns,
// outlines, ground line) and shadow voids; the three remaining accents
// fill rooms, arches, roof fascias and the disc, assigned in a seeded
// cycle so every accent fills multiple rooms in every family. Flat,
// hard-edged solid colour only.
//
// Aspect handling: building width and height are computed per axis from
// the frame (tower taller and narrower in portrait, pavilion and arcade
// wider in landscape, pavilion stacking in portrait, arch count and
// storey count following the available width/height), the horizon sits
// lower in portrait, and the disc is a true circle at every ratio.
// Nothing is stretched or cropped.
//
// Traits (exactly 4, real): Structure (family), Palette, Storeys (the
// actual storey / landing-level count drawn), Void % (void and opening
// area — paper and shadow openings, open colonnade, stepped/setback
// open area inside the envelope — as a percentage of the building
// envelope area, accumulated from the geometry actually drawn).
// Seeded rng only; bounded op counts.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'tower',    name: 'Tower Section' },
    { id: 'arcade',   name: 'Arcade Section' },
    { id: 'stair',    name: 'Stair Section' },
    { id: 'pavilion', name: 'Pavilion Section' }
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
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ink = sorted[0];
    var paper = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [ink];
    return { paper: paper, ink: ink, accents: accents };
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['sectional'] = {
    id: 'sectional',
    name: 'SECTIONAL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F4EFE4', '#1C2733', '#C8552E', '#2E7D74', '#D9A441'];
      var paletteName = options.paletteName || 'SECTIONAL Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }

      var W = width, H = height;
      var S = Math.min(W, H);
      var aspect = W / H;
      var portrait = aspect < 0.85;
      var landscape = aspect > 1.18;
      var P = buildRoles(palette);

      /* accent cycle: seeded start, then round-robin so every accent
         fills multiple rooms in every family */
      var accentIdx = Math.floor(rng() * P.accents.length);
      function nextAccent() {
        var c = P.accents[accentIdx % P.accents.length];
        accentIdx++;
        return c;
      }

      /* void accounting: envelope = building bounding area, void =
         opening area accumulated as openings are drawn */
      var stats = { envelope: 0, voidArea: 0 };

      var t = Math.max(2, S * 0.008);        /* ink line / column weight */
      var slab = Math.max(3, S * 0.015);     /* slab edge weight */

      /* ---------- drawing primitives (flat solid colour) ---------- */
      function rect(x, y, w, h, col) {
        if (w <= 0 || h <= 0) return;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, w, h);
      }
      function line(x1, y1, x2, y2, col, wgt) {
        ctx.strokeStyle = col;
        ctx.lineWidth = wgt || t;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      function circle(cx, cy, r, col) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      function ring(cx, cy, r, col, wgt) {
        ctx.strokeStyle = col;
        ctx.lineWidth = wgt || t;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      function archPath(x, y, w, h) {
        var r = w / 2;
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + r);
        ctx.arc(x + r, y + r, r, Math.PI, 0);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
      }
      function arch(x, y, w, h, col) {
        archPath(x, y, w, h);
        ctx.fillStyle = col;
        ctx.fill();
      }
      function archOutline(x, y, w, h, col, wgt) {
        archPath(x, y, w, h);
        ctx.strokeStyle = col;
        ctx.lineWidth = wgt || t;
        ctx.stroke();
      }
      /* stepped staircase profile filling a flight box, ascending
         towards dir (+1 right, -1 left); solid mass under the treads */
      function flight(x, y, w, h, dir, col, steps) {
        var sw = w / steps, sh = h / steps, i, sx;
        ctx.fillStyle = col;
        ctx.beginPath();
        if (dir > 0) {
          ctx.moveTo(x, y + h);
          for (i = 0; i < steps; i++) {
            sx = x + i * sw;
            ctx.lineTo(sx, y + h - (i + 1) * sh);
            ctx.lineTo(sx + sw, y + h - (i + 1) * sh);
          }
          ctx.lineTo(x + w, y + h);
        } else {
          ctx.moveTo(x + w, y + h);
          for (i = 0; i < steps; i++) {
            sx = x + w - i * sw;
            ctx.lineTo(sx, y + h - (i + 1) * sh);
            ctx.lineTo(sx - sw, y + h - (i + 1) * sh);
          }
          ctx.lineTo(x, y + h);
        }
        ctx.closePath();
        ctx.fill();
      }
      function railing(x1, y1, x2, y2, posts) {
        line(x1, y1, x2, y2, P.ink, Math.max(1.5, t * 0.7));
        for (var i = 0; i <= posts; i++) {
          var f = posts === 0 ? 0 : i / posts;
          var px = x1 + (x2 - x1) * f, py = y1 + (y2 - y1) * f;
          line(px, py, px, py + S * 0.028, P.ink, Math.max(1.5, t * 0.55));
        }
      }

      /* plan room/opening types for n bays: mostly accent rooms, a
         seeded share of paper voids and shadow openings, shuffled so
         void placement varies; accent rooms always stay the majority */
      function planTypes(n, voidRatio, shadowRatio) {
        var nVoid = Math.round(n * voidRatio);
        var nShadow = Math.round(n * shadowRatio);
        var minAccent = Math.min(n, Math.max(1, Math.ceil(n * 0.45)));
        while (n - nVoid - nShadow < minAccent) {
          if (nVoid >= nShadow && nVoid > 0) nVoid--; else if (nShadow > 0) nShadow--;
          else break;
        }
        var types = [], i;
        for (i = 0; i < n - nVoid - nShadow; i++) types.push('room');
        for (i = 0; i < nVoid; i++) types.push('void');
        for (i = 0; i < nShadow; i++) types.push('shadow');
        for (i = types.length - 1; i > 0; i--) {
          var j = Math.floor(rng() * (i + 1));
          var tmp = types[i]; types[i] = types[j]; types[j] = tmp;
        }
        return types;
      }
      function weights(n, lo, hi) {
        var w = [], sum = 0, i;
        for (i = 0; i < n; i++) { w.push(lo + rng() * (hi - lo)); sum += w[i]; }
        for (i = 0; i < n; i++) w[i] /= sum;
        return w;
      }

      /* one room/opening cell with section detail; counts openings */
      function cell(x, y, w, h, type, detail) {
        var col = type === 'room' ? nextAccent()
                : type === 'void' ? P.paper : P.ink;
        rect(x, y, w, h, col);
        if (type !== 'room') stats.voidArea += w * h;
        if (!detail || w < S * 0.03 || h < S * 0.03) return;
        var r = rng();
        var contrast = type === 'void' ? P.ink : P.paper;
        if (r < 0.34) { /* window slit */
          var ww = w * (0.16 + rng() * 0.2), wh = h * (0.34 + rng() * 0.3);
          rect(x + w * (0.14 + rng() * 0.5), y + h * 0.18, ww, wh, contrast);
        } else if (r < 0.5) { /* round window, true circle */
          var cr = Math.min(w, h) * (0.13 + rng() * 0.08);
          circle(x + w * (0.3 + rng() * 0.4), y + h * (0.32 + rng() * 0.3),
                 cr, contrast);
        } else if (r < 0.62 && type === 'room') { /* inner door arch */
          var dw = w * 0.3, dh = h * 0.62;
          arch(x + w * 0.35, y + h - dh, dw, dh, P.ink);
        }
      }

      /* subdivide a storey band into varied bays over an ink structure
         field (slabs/columns show through the gaps) */
      function storeyRooms(x, y, w, h, bayCount, voidRatio) {
        rect(x, y, w, h, P.ink);
        var gap = Math.max(2, t * 0.9);
        var innerX = x + gap, innerW = w - gap * 2;
        var innerY = y + slab * 0.55, innerH = h - slab * 1.1;
        if (innerW <= 0 || innerH <= 0) return;
        var n = Math.max(1, bayCount);
        var ws = weights(n, 0.68, 1.55);
        var types = planTypes(n, voidRatio, 0.14);
        var cx = innerX;
        for (var i = 0; i < n; i++) {
          var bw = innerW * ws[i];
          var cellW = bw - (i < n - 1 ? gap : 0);
          cell(cx, innerY, Math.max(1, cellW), innerH, types[i], true);
          cx += bw;
        }
      }

      /* roof slab with overhang and accent fascia */
      function roofSlab(x, y, w, over) {
        rect(x - over, y, w + over * 2, slab, P.ink);
        rect(x - over, y + slab, w + over * 2, slab * 0.55, nextAccent());
      }

      /* ---------- layout: envelope adapts per axis ---------- */
      var horizon = H * (portrait ? 0.885 : landscape ? 0.845 : 0.865)
                  + (rng() - 0.5) * H * 0.02;
      var availH = horizon - H * 0.07;
      var bw, bh, storeys;
      if (fam.id === 'tower') {
        bw = Math.min(W * (portrait ? 0.60 : 0.50), H * 0.68);
        var tall = portrait ? 2.25 : landscape ? 1.18 : 1.68;
        bh = Math.min(availH, bw * tall * (0.94 + rng() * 0.12));
        var targetStorey = clamp(bw * 0.27, H * 0.085, H * 0.17);
        storeys = clamp(Math.round(bh / targetStorey), 4, 10);
      } else if (fam.id === 'arcade') {
        bw = Math.min(W * (portrait ? 0.80 : 0.85), H * 1.55);
        bh = Math.min(availH, H * (portrait ? 0.60 : landscape ? 0.52 : 0.55)
                      * (0.95 + rng() * 0.1));
        storeys = portrait ? 3 : (rng() < 0.45 ? 3 : 2);
      } else if (fam.id === 'stair') {
        bw = Math.min(W * (portrait ? 0.82 : 0.86), H * 1.5);
        bh = Math.min(availH, H * (portrait ? 0.68 : landscape ? 0.58 : 0.62)
                      * (0.95 + rng() * 0.1));
        storeys = portrait ? 6 + Math.floor(rng() * 2)
                : landscape ? 4 + Math.floor(rng() * 2)
                : 5 + Math.floor(rng() * 2);
      } else { /* pavilion: low and wide, stacking in portrait */
        bw = Math.min(W * (portrait ? 0.82 : 0.87), H * 1.62);
        bh = Math.min(availH, H * (portrait ? 0.62 : landscape ? 0.36 : 0.46)
                      * (0.95 + rng() * 0.1));
        storeys = portrait ? 3 + Math.floor(rng() * 2)
                : landscape ? (rng() < 0.35 ? 2 : 1) : 2;
      }
      var margin = W * 0.055;
      var bx = clamp(W / 2 - bw / 2 + (rng() - 0.5) * W * 0.07,
                     margin, Math.max(margin, W - margin - bw));
      var by = horizon - bh;
      stats.envelope = bw * bh;

      /* ---------- paper, disc, sky datum ---------- */
      rect(0, 0, W, H, P.paper);

      var discSide = bx + bw / 2 < W / 2 ? 1 : -1;
      if (rng() < 0.25) discSide = -discSide;
      var discR = S * (0.062 + rng() * 0.045);
      var discX = discSide < 0 ? W * (0.14 + rng() * 0.1)
                               : W * (0.86 - rng() * 0.1);
      discX = clamp(discX, discR + margin * 0.6, W - discR - margin * 0.6);
      var discY = H * (0.15 + rng() * 0.14);
      if (fam.id !== 'tower') /* keep the disc clear of a wide roofline */
        discY = Math.min(discY, by - discR * 0.45);
      discY = clamp(discY, discR + H * 0.04, horizon - discR);
      circle(discX, discY, discR, nextAccent());
      ring(discX, discY, discR * 1.22, P.ink, Math.max(1.5, t * 0.75));
      circle(discX, discY, Math.max(2, discR * 0.12), P.ink);

      /* sparse architectural datum lines in the empty sky */
      var datumN = 2 + Math.floor(rng() * 2);
      for (var di = 0; di < datumN; di++) {
        var dy = H * (0.1 + rng() * 0.3);
        var dLen = W * (0.08 + rng() * 0.14);
        var dx = discSide < 0 ? W * 0.9 - dLen : W * 0.1;
        if (dy > by - S * 0.03 && dx + dLen > bx && dx < bx + bw) continue;
        line(dx, dy, dx + dLen, dy, P.ink, Math.max(1.5, t * 0.55));
        rect(dx + dLen + t, dy - t * 0.8, t * 1.6, t * 1.6, nextAccent());
      }

      /* ---------- families ---------- */
      function drawTower() {
        var roofH = bh * 0.075;
        var bodyH = bh - roofH;
        var annexDir = rng() < 0.5 ? -1 : 1;
        var mainW = bw * (0.74 + rng() * 0.08);
        var mainX = annexDir > 0 ? bx : bx + bw - mainW;
        var annexW = bw - mainW + mainW * 0.06;
        var annexX = annexDir > 0 ? bx + bw - annexW : bx;
        var annexStoreys = Math.min(2, storeys - 2);
        var heights = weights(storeys, 0.85, 1.22);
        var coreDir = rng() < 0.5 ? -1 : 1;
        var coreW = mainW * 0.17;
        var stairDir = rng() < 0.5 ? -1 : 1;
        var y = by + roofH;
        var topX = mainX, topW = mainW;
        for (var i = 0; i < storeys; i++) {
          var sh = bodyH * heights[i];
          var fromTop = storeys - 1 - i;
          /* stepped setbacks near the top shape the silhouette */
          var inset = fromTop === 0 ? mainW * 0.20
                    : fromTop === 1 ? mainW * 0.09 : 0;
          var sx = mainX + (annexDir > 0 ? inset : 0);
          var sw = mainW - inset;
          if (inset > 0) stats.voidArea += inset * sh;
          if (i === 0) { topX = sx; topW = sw; }
          var roomsX = coreDir < 0 ? sx + coreW : sx;
          var roomsW = sw - coreW;
          var bays = clamp(Math.round(roomsW / (sh * 0.95)), 2, 4);
          storeyRooms(roomsX, y, roomsW, sh, bays, 0.16 + rng() * 0.22);
          /* circulation core: paper void with a zigzag flight per storey */
          var coreX = coreDir < 0 ? sx : sx + sw - coreW;
          rect(coreX, y, coreW, sh, P.ink);
          var pad = Math.max(2, t * 0.8);
          rect(coreX + pad, y + slab * 0.55, coreW - pad * 2,
               sh - slab * 1.1, P.paper);
          stats.voidArea += (coreW - pad * 2) * (sh - slab * 1.1) * 0.72;
          var flightDir = (i % 2 === 0 ? stairDir : -stairDir);
          flight(coreX + pad, y + sh * 0.3, coreW - pad * 2, sh * 0.62,
                 flightDir, P.ink, 5);
          rect(coreX + pad, y + sh * 0.3 - slab * 0.5, coreW - pad * 2,
               slab * 0.5, nextAccent());
          y += sh;
        }
        /* low annex wing at the base */
        var annexH = bodyH * (annexStoreys / storeys) * 1.02;
        var annexY = horizon - annexH;
        /* open sky above the annex inside the envelope */
        stats.voidArea += Math.max(0, annexW - mainW * 0.06) *
                          Math.max(0, annexY - (by + roofH));
        var aHeights = weights(annexStoreys, 0.9, 1.1);
        var ay = annexY;
        for (var a = 0; a < annexStoreys; a++) {
          var ash = annexH * aHeights[a];
          storeyRooms(annexX, ay, annexW, ash,
                      clamp(Math.round(annexW / (ash * 0.95)), 1, 2),
                      0.1 + rng() * 0.18);
          ay += ash;
        }
        roofSlab(annexX, annexY - slab * 1.55, annexW, S * 0.012);
        /* roofline variants on the tower top */
        var variant = Math.floor(rng() * 3);
        if (variant === 0) { /* flat slab + stair bulkhead room */
          roofSlab(topX, by + roofH - slab * 1.55, topW, S * 0.016);
          var bulkW = topW * (0.3 + rng() * 0.18);
          var bulkX = topX + (rng() < 0.5 ? topW * 0.08 : topW - bulkW - topW * 0.08);
          rect(bulkX, by, bulkW, roofH - slab * 1.55, nextAccent());
          rect(bulkX, by, bulkW, slab * 0.7, P.ink);
          rect(bulkX + bulkW * 0.38, by + roofH * 0.32, bulkW * 0.24,
               roofH * 0.4, P.paper);
        } else if (variant === 1) { /* stepped parapet + railing terrace */
          roofSlab(topX, by + roofH - slab * 1.55, topW, S * 0.016);
          rect(topX + topW * 0.18, by + roofH * 0.3, topW * 0.64,
               roofH * 0.7 - slab * 1.55, P.ink);
          rect(topX + topW * 0.18, by + roofH * 0.3, topW * 0.64,
               slab * 0.6, nextAccent());
          railing(topX + S * 0.01, by + roofH - slab * 2.6,
                  topX + topW - S * 0.01, by + roofH - slab * 2.6, 6);
        } else { /* pitched cap */
          ctx.fillStyle = nextAccent();
          ctx.beginPath();
          ctx.moveTo(topX - S * 0.014, by + roofH);
          ctx.lineTo(topX + topW / 2, by);
          ctx.lineTo(topX + topW + S * 0.014, by + roofH);
          ctx.closePath();
          ctx.fill();
          line(topX - S * 0.014, by + roofH, topX + topW / 2, by, P.ink, t);
          line(topX + topW / 2, by, topX + topW + S * 0.014, by + roofH,
               P.ink, t);
          circle(topX + topW / 2, by + roofH * 0.58,
                 Math.min(topW, roofH) * 0.16, P.paper);
        }
      }

      function drawArcade() {
        var atticH = bh * 0.16;
        var bodyY = by + atticH;
        var bodyH = bh - atticH;
        var levelWeights = [];
        var li;
        for (li = 0; li < storeys; li++)
          levelWeights.push(li === storeys - 1 ? 1.28 : 0.92 + rng() * 0.16);
        var lwSum = 0;
        for (li = 0; li < storeys; li++) lwSum += levelWeights[li];
        var groundLevelH = bodyH * levelWeights[storeys - 1] / lwSum;
        var archCount = clamp(Math.round(bw / (groundLevelH * 0.74)), 3, 9);
        var totalArches = archCount * storeys;
        var types = planTypes(totalArches, 0.24, 0.16);
        var typeIdx = 0;
        var y = bodyY;
        for (li = 0; li < storeys; li++) {
          var lh = bodyH * levelWeights[li] / lwSum;
          rect(bx, y, bw, lh, P.ink);
          rect(bx, y, bw, slab * 0.8, P.ink);
          var archY = y + slab * 1.15;
          var archH = lh - slab * 1.7;
          var gap = Math.max(3, bw * 0.018);
          var ws = [];
          var wSum = 0, ai;
          for (ai = 0; ai < archCount; ai++) {
            var centre = archCount % 2 === 1 && ai === (archCount - 1) / 2;
            ws.push(centre ? 1.38 : 0.86 + rng() * 0.26);
            wSum += ws[ai];
          }
          var availW = bw - gap * (archCount + 1);
          var ax = bx + gap;
          for (ai = 0; ai < archCount; ai++) {
            var aw = availW * ws[ai] / wSum;
            var type = types[typeIdx++];
            var col = type === 'room' ? nextAccent()
                    : type === 'void' ? P.paper : P.ink;
            arch(ax, archY, aw, archH, col);
            if (type !== 'room') stats.voidArea += aw * archH * 0.94;
            /* inner arch line + capital ticks: section detail */
            var inset = Math.min(aw, archH) * 0.13;
            archOutline(ax + inset, archY + inset, aw - inset * 2,
                        archH - inset,
                        type === 'void' ? P.ink : P.paper,
                        Math.max(1.5, t * 0.6));
            if (type === 'room' && rng() < 0.5)
              circle(ax + aw / 2, archY + aw * 0.5,
                     Math.min(aw, archH) * 0.11, P.paper);
            rect(ax - gap * 0.32, archY + aw * 0.42, gap * 0.64,
                 slab * 0.55, nextAccent());
            ax += aw + gap;
          }
          /* entablature band between levels */
          rect(bx - S * 0.008, y + lh - slab * 0.55, bw + S * 0.016,
               slab * 0.55, P.ink);
          y += lh;
        }
        /* roof: slab, accent fascia, central attic room with arch */
        roofSlab(bx, bodyY - slab * 1.55, bw, S * 0.016);
        var atticW = bw * (0.3 + rng() * 0.14);
        var atticX = bx + (bw - atticW) / 2 + (rng() - 0.5) * bw * 0.08;
        rect(atticX, by + slab * 0.6, atticW, atticH - slab * 2.1, P.ink);
        var aPad = Math.max(2, t);
        cell(atticX + aPad, by + slab * 0.6 + aPad, atticW - aPad * 2,
             atticH - slab * 2.1 - aPad * 2, 'room', false);
        arch(atticX + atticW * 0.4, by + atticH * 0.34, atticW * 0.2,
             atticH * 0.42, P.paper);
        rect(atticX - S * 0.01, by, atticW + S * 0.02, slab * 0.6, P.ink);
        stats.voidArea += Math.max(0, bw - atticW) * atticH * 0.92;
        /* stepped parapet shoulders */
        rect(bx + bw * 0.04, bodyY - slab * 2.6, bw * 0.16, slab * 1.05,
             nextAccent());
        rect(bx + bw * 0.8, bodyY - slab * 2.6, bw * 0.16, slab * 1.05,
             nextAccent());
      }

      function drawStair() {
        var dir = rng() < 0.5 ? -1 : 1; /* ascending towards dir */
        var topRoomH = bh * 0.2;
        var bodyH = bh - topRoomH;
        var levelH = bodyH / storeys;
        var stepsPerFlight = 5 + Math.floor(rng() * 3);
        var i;
        for (i = 0; i < storeys; i++) {
          /* i = 0 is the top level; mass narrows as it rises */
          var frac = storeys === 1 ? 1
                   : 1 - (storeys - 1 - i) * (0.6 / (storeys - 1));
          var lw = bw * frac;
          var lx = dir > 0 ? bx + bw - lw : bx;
          var ly = by + topRoomH + i * levelH;
          stats.voidArea += (bw - lw) * levelH; /* stepped open area */
          var bays = clamp(Math.round(lw / (levelH * 1.05)), 1, 4);
          storeyRooms(lx, ly, lw, levelH, bays, 0.12 + rng() * 0.2);
          /* landing slab on the exposed terrace edge */
          var terraceW = bw * (0.6 / Math.max(1, storeys - 1));
          var tx = dir > 0 ? lx - terraceW : lx + lw;
          if (i < storeys - 1)
            rect(tx, ly + levelH - slab * 0.6, terraceW, slab * 0.6,
                 nextAccent());
        }
        /* monumental flight along the stepped diagonal */
        var diagX1 = dir > 0 ? bx : bx + bw;
        var diagX2 = dir > 0 ? bx + bw * 0.4 : bx + bw * 0.6;
        var diagY1 = horizon;
        var diagY2 = by + topRoomH;
        var flightSteps = storeys * stepsPerFlight;
        var sw = Math.abs(diagX2 - diagX1) / flightSteps;
        var sh = (diagY1 - diagY2) / flightSteps;
        for (i = 0; i < flightSteps; i++) {
          var fx = dir > 0 ? diagX1 + i * sw : diagX1 - (i + 1) * sw;
          var fy = diagY1 - (i + 1) * sh;
          rect(fx, fy, sw + 1, sh + slab * 0.4, P.ink);
          rect(fx, fy, sw + 1, Math.max(2, slab * 0.32),
               i % stepsPerFlight === 0 ? nextAccent() : P.paper);
        }
        /* balustrade above the flight */
        var railOff = S * 0.045;
        railing(diagX1, diagY1 - railOff, diagX2, diagY2 - railOff,
                storeys * 2);
        /* entrance arch at the foot of the stair */
        var doorW = Math.min(bw * 0.11, levelH * 0.72);
        var doorX = dir > 0 ? bx + bw * 0.045 : bx + bw - bw * 0.045 - doorW;
        arch(doorX, horizon - levelH * 0.82, doorW, levelH * 0.82, P.ink);
        archOutline(doorX + doorW * 0.16, horizon - levelH * 0.82 + doorW * 0.16,
                    doorW * 0.68, levelH * 0.82 - doorW * 0.16, P.paper,
                    Math.max(1.5, t * 0.6));
        /* pavilion room at the top landing */
        var roomW = bw * 0.38;
        var roomX = dir > 0 ? bx + bw - roomW : bx;
        stats.voidArea += (bw - roomW) * topRoomH * 0.92;
        rect(roomX, by + slab * 1.6, roomW, topRoomH - slab * 1.6, P.ink);
        var rPad = Math.max(2, t);
        cell(roomX + rPad, by + slab * 1.6 + rPad, roomW * 0.58,
             topRoomH - slab * 1.6 - rPad * 2, 'room', true);
        cell(roomX + roomW * 0.62, by + slab * 1.6 + rPad,
             roomW * 0.38 - rPad, topRoomH - slab * 1.6 - rPad * 2,
             'void', false);
        roofSlab(roomX, by, roomW, S * 0.018);
        /* slender column at the open edge of the top landing */
        var colX = dir > 0 ? bx + bw * 0.4 : bx + bw * 0.6 - t * 1.4;
        rect(colX, by + slab * 1.6, t * 1.4, topRoomH - slab * 1.6, P.ink);
      }

      function drawPavilion() {
        var pergolaH = bh * 0.07;
        var bodyY = by + pergolaH;
        var bodyH = bh - pergolaH;
        var levelWeights = weights(storeys, 0.92, 1.18);
        stats.voidArea += bw * pergolaH * 0.85;
        var y = bodyY;
        var topX = bx, topW = bw;
        for (var li = 0; li < storeys; li++) {
          var lh = bodyH * levelWeights[li];
          /* terraced stacking: upper levels step back, alternating */
          var shrink = li * bw * (portrait ? 0.055 : 0.03);
          var lw = bw - shrink * 2;
          var lx = bx + shrink + (li % 2 === 0 ? 0 : bw * 0.018);
          if (lx + lw > bx + bw) lx = bx + bw - lw;
          if (li === 0) { topX = lx; topW = lw; }
          stats.voidArea += (bw - lw) * lh;
          /* overhanging roof slab of this level */
          roofSlab(lx, y, lw, S * 0.02);
          var innerY = y + slab * 1.55;
          var floorY = y + lh - slab * 0.7;
          var innerH = floorY - innerY;
          /* room blocks set back behind the colonnade, open void
             between them */
          var blocks = storeys === 1 ? 6 : portrait ? 3 : 4;
          var ws = weights(blocks, 0.75, 1.45);
          var gapTotal = lw * (0.3 + rng() * 0.12);
          var blockAreaW = lw - gapTotal;
          var cx = lx + gapTotal / (blocks + 1);
          var blockArea = 0;
          for (var bi = 0; bi < blocks; bi++) {
            var blockW = blockAreaW * ws[bi];
            var blockH = innerH * (0.68 + rng() * 0.32);
            var blockY = floorY - blockH;
            cell(cx, blockY, blockW, blockH, 'room', true);
            rect(cx, blockY, blockW, slab * 0.5, P.ink);
            blockArea += blockW * blockH;
            cx += blockW + gapTotal / (blocks + 1);
          }
          stats.voidArea += Math.max(0, lw * innerH - blockArea);
          /* slender columns on the front plane, in the open gaps */
          var cols = blocks + 1;
          for (var ci = 0; ci < cols; ci++) {
            var colX = lx + (lw - t * 1.3) * ci / (cols - 1);
            rect(colX, innerY, t * 1.3, innerH, P.ink);
            rect(colX - t * 0.7, innerY, t * 2.7, slab * 0.55,
                 nextAccent());
          }
          /* floor slab */
          rect(lx - S * 0.012, floorY, lw + S * 0.024, slab * 0.7, P.ink);
          y += lh;
        }
        /* pergola beams or bulkhead above the top slab */
        if (rng() < 0.55) {
          var beams = 5 + Math.floor(rng() * 4);
          for (var pi = 0; pi < beams; pi++) {
            var px = topX + topW * (0.06 + 0.88 * pi / (beams - 1));
            rect(px, by, t * 1.2, pergolaH, P.ink);
          }
          rect(topX + topW * 0.03, by, topW * 0.94, slab * 0.5,
               nextAccent());
        } else {
          var bulkW = topW * (0.24 + rng() * 0.14);
          var bulkX = topX + topW * (rng() < 0.5 ? 0.08 : 0.68);
          rect(bulkX, by, bulkW, pergolaH, nextAccent());
          rect(bulkX, by, bulkW, slab * 0.55, P.ink);
          railing(topX + S * 0.01, bodyY - S * 0.032,
                  topX + topW - S * 0.01, bodyY - S * 0.032, 7);
        }
        /* entrance steps down to the horizon */
        var stepW = bw * 0.34;
        var stepX = bx + (bw - stepW) / 2 + (rng() - 0.5) * bw * 0.2;
        rect(stepX, horizon - slab * 0.55, stepW, slab * 0.55, nextAccent());
        rect(stepX - S * 0.014, horizon - slab * 0.28,
             stepW + S * 0.028, slab * 0.28, P.ink);
      }

      if (fam.id === 'tower') drawTower();
      else if (fam.id === 'arcade') drawArcade();
      else if (fam.id === 'stair') drawStair();
      else drawPavilion();

      /* ---------- horizon, plinth, ground hatching ---------- */
      rect(bx - S * 0.02, horizon - slab * 0.5, bw + S * 0.04, slab * 0.5,
           P.ink);
      line(W * 0.045, horizon, W * 0.955, horizon, P.ink, t * 1.15);
      rect(bx - S * 0.03, horizon + slab * 0.45, bw + S * 0.06,
           Math.max(2, slab * 0.3), nextAccent());
      var hatches = 9 + Math.floor(rng() * 5);
      for (var hi = 0; hi < hatches; hi++) {
        var hx = bx + bw * hi / (hatches - 1);
        line(hx, horizon + slab * 0.9, hx - S * 0.018,
             horizon + slab * 0.9 + S * 0.022, P.ink,
             Math.max(1.5, t * 0.6));
      }
      /* one quiet ground datum line in the paper below */
      var gy = Math.min(H - S * 0.03, horizon + H * 0.055);
      line(W * 0.12, gy, W * (0.34 + rng() * 0.2), gy, P.ink,
           Math.max(1.5, t * 0.5));

      var voidPct = clamp(Math.round(100 * stats.voidArea / stats.envelope),
                          1, 95);
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Structure', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Storeys', value: String(storeys) },
          { name: 'Void %', value: voidPct + '%' }
        ]
      };
    }
  };
})();
