// MONOLITH — pure art engine extracted from
// MONOLITH_Structural_Intelligence_v1.3_4K_SVG.html
// ("MONOLITH — Structural Intelligence", title says v1.2).
//
// Original tech note: despite the filename, the artwork is drawn with
// Canvas2D in a 1200x1200 logical space; the "SVG export" is only an SVG
// wrapper around an embedded PNG raster, not vector geometry. So there is
// no SVG path geometry to replay — the Canvas2D drawing logic below is the
// original geometry, adapted to the universal adapter.
//
// Extracted: the 30 internal palettes (fallback only), 5 orbital systems,
// 5 frame families, the 24 five-level trait draws (L[0..23]) and all of
// drawFrame / drawAssembly / the background grid + tick ring.
// Shell left out: page layout, plate counter, system/palette labels,
// Generate / Export PNG 4K / Export SVG buttons and export code, and the
// in-artwork plate inscription text ('M-0001' / 'ORBITAL STUDY / ..'),
// which was serial/shell text. No UI, no DOM, no downloads.
//
// Aspect handling: drawing happens in original units where the SHORT edge
// is 1200 units, scaled uniformly by min(width,height)/1200, so circles,
// capsules, bolts and line weights are never distorted at any ratio. The
// instrument fills the whole canvas edge-to-edge: perimeter instrument
// modules (corner L-assemblies and mid-edge modules, ink blocks with
// ground/accent cells and bolts) sit flush on all four edges, the
// background grid and centreline axis run to the edges, frame motifs
// adapt to the rectangle (corner panels/assemblies at the real corners,
// modular-rail counts grow with the long edge), and the circular
// orbital assembly stays centred and undistorted, unclipped, so large
// assemblies and the lattice/polar systems crop at the canvas edge.
// The accent cells in the perimeter modules cycle every accent colour
// on sizeable elements, so all palette colours are present in pixels.
(function () {
  'use strict';

  // Original internal palettes, kept only as fallback when no external
  // palette is supplied. Role order in the original: [name, ink, ground,
  // accent?] — most are dark ink on light ground, a few are inverted.
  var PALETTES = [
    ['Forest + Leaf', '#064734', '#E0FFC2'], ['Plum + Milk', '#381932', '#FFF3E6'],
    ['Cherry + Alabaster', '#890149', '#F3F3E7'], ['Wine Red + Light Sand', '#7F011F', '#F5EBD0'],
    ['Royal Blue + Light Cream', '#014BAA', '#F8F3F0'], ['Orange + Milk', '#EC5E27', '#FDFDF1'],
    ['Midnight Indigo + Vanilla', '#282B4A', '#EEEBDA'],
    ['Royal Plum + Mint Mist + Vanilla Cream', '#593C8F', '#A8D5BA', '#FAF6EE'],
    ['Cobalt Blue + Tangerine + Cream Linen', '#185ADB', '#FF8A3D', '#F5F1E8'],
    ['Sky Blue + Blush Pink + Warm Ivory', '#315C4C', '#F2A7B5', '#FFF7E8'],
    ['Golden Yellow + Electric Violet + Soft Ivory', '#FFD84D', '#7357D8', '#F8F7F2'],
    ['Coral Red + Cornflower Blue + Buttercream', '#E94B4B', '#5B7CFA', '#FFE7A3'],
    ['Cyprus + Sand', '#004643', '#F0EDE5'], ['Night + Imperial', '#000F08', '#FB3640'],
    ['Ghost + Persian', '#F7F7FF', '#27187E'], ['Night + Kiwi', '#222222', '#89E900'],
    ['Coffee + Ecru', '#6F4E37', '#C2B280'], ['Light Almond + Deep Charcoal', '#EEE5DA', '#262424'],
    ['Olive Gold + Off White', '#B5B25C', '#F9F9F9'], ['Dutch White + Wine', '#EFDFBB', '#722F37'],
    ['Bright Orange + Deep Olive Green', '#FBA002', '#313B2F'],
    ['Burnt Copper + Sea Mist', '#A0430A', '#DFE8E6'],
    ['Soft Ivory + Tropical Teal', '#EFE9E0', '#0F9E99'],
    ['Paynes Grey + Pearl', '#536878', '#EAE0C8'], ['Slate Blue + Frost', '#526A7A', '#E7EEF0'],
    ['Moss Green + Parchment', '#667653', '#F1E6CF'], ['Dusty Rose + Espresso', '#C78383', '#352521'],
    ['Aubergine + Pale Pink', '#49243F', '#F2DCE4'], ['Mustard + Ink', '#D5A62E', '#20252B'],
    ['Petrol Blue + Warm Stone', '#1F6268', '#D9D0C2']
  ];

  // 12-family minimum (batch 6): seven systems appended after the original five.
  var SYSTEMS = ['Concentric Orbit', 'Eccentric Orbit', 'Orbital Lattice', 'Binary Orbit', 'Fractured Orbit',
    'Planetary Gear', 'Gimbal Orbit', 'Spiral Orbit', 'Trinary Orbit', 'Epicyclic Orbit', 'Polar Lattice', 'Escapement Orbit'];
  var FRAMES = ['Orbital Bezel', 'Instrument Panel', 'Corner Assemblies', 'Interlocking Arcs', 'Modular Rails'];

  function slugId(n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function luminance(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function validHex(c) {
    return typeof c === 'string' && /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(c.trim());
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['monolith'] = {
    id: 'monolith',
    name: 'MONOLITH',
    supportsExternalPalette: true,
    // one-per-family export: the twelve orbital systems; options.forcePattern = slug of the name
    families: SYSTEMS.map(function (n) { return { id: slugId(n), name: n }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};

      // ---- Palette roles -------------------------------------------------
      // Original identity: one ink/structure colour (k), one ground/paper
      // colour (p), optional accent (a, defaulting to p). For an external
      // palette the lightest colour is the ground and the darkest is the
      // ink (the majority polarity of the original palettes, and maximum
      // contrast); every remaining colour joins the accent cycle in
      // supplied order, so all palette colours are used. Accent elements
      // sit mostly on ink (capsule panels, core, bolts, panel cells), so
      // even a pale accent stays visible. With 2 colours there is no
      // accent colour and a = ground, exactly as the original.
      var k, p, accents, paletteName, supplied = null;
      if (options.palette && options.palette.length) {
        var seen = {}, unique = [];
        options.palette.forEach(function (c) {
          if (validHex(c) && !seen[c]) { seen[c] = true; unique.push(c); }
        });
        if (unique.length) supplied = unique;
      }
      if (supplied) {
        var darkI = 0, lightI = 0;
        supplied.forEach(function (c, i) {
          if (luminance(c) < luminance(supplied[darkI])) darkI = i;
          if (luminance(c) > luminance(supplied[lightI])) lightI = i;
        });
        if (lightI === darkI && supplied.length > 1) lightI = darkI === 0 ? 1 : 0;
        k = supplied[darkI];
        p = supplied[lightI];
        accents = supplied.filter(function (c, i) { return i !== darkI && i !== lightI; });
        paletteName = options.paletteName || null;
      } else {
        var pal = rng.pick(PALETTES);
        k = pal[1]; p = pal[2];
        // Original: a = pal[3] || p. Note the 3-colour originals list the
        // accent second and ground third, so pal[3] is actually the pale
        // ground tone used as accent; preserved faithfully in fallback.
        accents = pal[3] ? [pal[3]] : [];
        paletteName = pal[0];
      }

      // Accent cycle + coverage tracking. `prominent` records accents used
      // on sizeable elements; any accent never used prominently gets a
      // guarantee-pass instrument cell along the bottom frame (below).
      var accentCursor = 0, prominent = {};
      function accent(isProminent) {
        if (!accents.length) return p;
        var c = accents[accentCursor % accents.length];
        accentCursor++;
        if (isProminent) prominent[c] = true;
        return c;
      }

      // ---- Random draws (original order: system, frame, 24 traits) ------
      var sys = rng.int(0, SYSTEMS.length - 1);
      if (options.forcePattern) SYSTEMS.forEach(function (n, i) { if (slugId(n) === options.forcePattern) sys = i; });
      var fr = rng.int(0, 4);
      var L = [];
      for (var li = 0; li < 24; li++) L.push(rng.int(0, 4));
      // L indices (original destructuring order):
      // 0 complex, 1 thick, 2 density (unused in original), 3 scale,
      // 4 rec, 5 connect, 6 sym, 7 interrupt, 8 negative, 9 detail,
      // 10 geometry, 11 focal, 12 integration, 13 mass, 14 interaction
      // (unused in original), 15 depth, 16 mechanical, 17 hierarchy,
      // 18 filament, 19 frameInt, 20 cutaway, 21 tension, 22 strata,
      // 23 print. Density/interaction are drawn but drive nothing in the
      // source, so they are not reported as traits.

      // ---- Unit space ----------------------------------------------------
      var u = Math.min(width, height) / 1200;
      var WU = width / u, HU = height / u; // one of these is 1200
      var CX = WU / 2, CY = HU / 2;

      var g = ctx;
      function ln(x, y, X, Y, c, w) {
        g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y);
        g.strokeStyle = c; g.lineWidth = (w === undefined ? 1 : w); g.stroke();
      }
      function circ(x, y, r, c, w, fill) {
        g.beginPath(); g.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
        if (fill) { g.fillStyle = c; g.fill(); }
        else { g.strokeStyle = c; g.lineWidth = (w === undefined ? 1 : w); g.stroke(); }
      }
      function ell(x, y, rx, ry, c, w, rot, s, e) {
        g.beginPath();
        g.ellipse(x, y, Math.max(1, rx), Math.max(1, ry), rot || 0,
          s === undefined ? 0 : s, e === undefined ? Math.PI * 2 : e);
        g.strokeStyle = c; g.lineWidth = (w === undefined ? 1 : w); g.stroke();
      }
      function rc(x, y, w, h, c, fill, lw) {
        if (fill) { g.fillStyle = c; g.fillRect(x, y, w, h); }
        else { g.strokeStyle = c; g.lineWidth = (lw === undefined ? 1 : lw); g.strokeRect(x, y, w, h); }
      }
      function poly(points, c, stroke, lw) {
        g.beginPath(); g.moveTo(points[0][0], points[0][1]);
        points.slice(1).forEach(function (q) { g.lineTo(q[0], q[1]); });
        g.closePath(); g.fillStyle = c; g.fill();
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
      }
      function band(x, y, r, ri, a, b, c) {
        g.beginPath(); g.arc(x, y, r, a, b); g.arc(x, y, ri, b, a, true);
        g.closePath(); g.fillStyle = c; g.fill();
      }
      function hatch(x, y, w, h, c, step) {
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        for (var d = -h; d < w; d += step) ln(x + d, y + h, x + d + h, y, c, 0.8);
        g.restore();
      }
      function bolt(x, y, r, c) {
        circ(x, y, r, c, 1, true);
        // Original inner ring was hard-coded '#fff' (non-palette). Replaced
        // with the contrasting role colour: ground, or ink when the bolt
        // itself is ground-coloured (2-colour palettes).
        circ(x, y, r * 0.4, c === p ? k : p, 0.7);
      }
      function capsule(x, y, w, h, angle, detail) {
        g.save(); g.translate(x, y); g.rotate(angle);
        poly([[-w * 0.5, -h * 0.5], [-w * 0.24, -h * 0.5], [w * 0.5, -h * 0.23],
              [w * 0.5, h * 0.5], [-w * 0.5, h * 0.5]], k);
        // Inner panel: ground in the original; accent cycle when the
        // palette has accent colours (sizeable, on ink, always visible).
        rc(-w * 0.32, -h * 0.29, w * 0.16, h * 0.58, accent(true), true);
        rc(-w * 0.04, -h * 0.27, w * 0.48, h * 0.54, k, false, 1.2);
        if (detail > 1) { ln(w * 0.04, 0, w * 0.37, 0, p, 2); circ(w * 0.28, 0, 2, p, 1, true); }
        if (detail > 2) { bolt(-w * 0.39, 0, 2.5, accent(false)); bolt(w * 0.4, -h * 0.31, 2.5, accent(false)); }
        g.restore();
      }

      function drawFrame(f) {
        var lw = [1, 1.5, 2.4, 4, 6][L[1]];
        rc(45, 45, WU - 90, HU - 90, k, false, lw);
        rc(64, 64, WU - 128, HU - 128, k, false, 1);
        if (f === 0) { // Orbital Bezel
          ell(CX, CY, 548, 548, k, lw); ell(CX, CY, 532, 532, k, 1);
          for (var i = 0; i < 160; i++) {
            var t = i * Math.PI / 80, d = i % 10 === 0 ? 19 : i % 5 === 0 ? 10 : 4;
            ln(CX + Math.cos(t) * 521, CY + Math.sin(t) * 521,
               CX + Math.cos(t) * (521 + d), CY + Math.sin(t) * (521 + d),
               k, i % 10 === 0 ? 1.8 : 0.7);
          }
        }
        if (f === 1) { // Instrument Panel: corner panels at real corners
          for (var j = 0; j < 4; j++) {
            var x = j % 2 ? WU - 82 - 282 : 82, y = j > 1 ? HU - 82 - 78 : 82;
            rc(x, y, 282, 78, k, true);
            for (var i2 = 0; i2 < 7; i2++) {
              rc(x + 12 + i2 * 36, y + 12, 23, 9, i2 % 3 === 0 ? accent(true) : p, true);
            }
            ln(x + 12, y + 38, x + 263, y + 38, p, 2);
            ln(x + 12, y + 55, x + 188, y + 55, p, 1);
          }
          rc(CX - 135, 82, 270, 24, p, true);
          rc(CX - 135, HU - 106, 270, 24, p, true);
        }
        if (f === 2) { // Corner Assemblies at real corners
          [[80, 80, 1, 1], [WU - 80, 80, -1, 1], [80, HU - 80, 1, -1], [WU - 80, HU - 80, -1, -1]]
            .forEach(function (cnr) {
              g.save(); g.translate(cnr[0], cnr[1]); g.scale(cnr[2], cnr[3]);
              poly([[0, 0], [155, 0], [155, 13], [34, 13], [34, 125], [20, 125], [20, 34], [0, 34]], k);
              rc(46, 27, 67, 38, p, true);
              bolt(137, 27, 5, accent(false));
              g.restore();
            });
        }
        if (f === 3) { // Interlocking Arcs
          for (var i3 = 0; i3 < 4; i3++) {
            g.save(); g.translate(CX, CY); g.rotate(i3 * Math.PI / 2);
            ell(0, 0, 545, 545, k, lw, 0, -0.3, 0.3);
            band(0, 0, 550, 534, -0.24, 0.24, p);
            g.restore();
          }
        }
        if (f === 4) { // Modular Rails: counts adapt to each edge length
          var nTop = Math.max(2, Math.round((WU - 272) / 130) + 1);
          var stepX = nTop > 1 ? (WU - 272) / (nTop - 1) : 0;
          for (var i4 = 0; i4 < nTop; i4++) {
            rc(80 + i4 * stepX, 80, 112, 17, k, true);
            rc(80 + i4 * stepX, HU - 97, 112, 17, k, true);
          }
          var nSide = Math.max(2, Math.round((HU - 370) / 134) + 1);
          var stepY = nSide > 1 ? (HU - 370) / (nSide - 1) : 0;
          for (var i5 = 0; i5 < nSide; i5++) {
            rc(80, 185 + i5 * stepY, 17, 85, k, true);
            rc(WU - 97, 185 + i5 * stepY, 17, 85, k, true);
          }
        }
        if (L[19] >= 2) {
          for (var i6 = 0; i6 < 8; i6++) {
            var t6 = i6 * Math.PI / 4;
            ln(CX + Math.cos(t6) * 508, CY + Math.sin(t6) * 508,
               CX + Math.cos(t6) * 470, CY + Math.sin(t6) * 470, k, lw);
            circ(CX + Math.cos(t6) * 470, CY + Math.sin(t6) * 470, 4, accent(false), 1, true);
          }
        }
      }

      // Centreline axis for non-square formats only (aspect adaptation):
      // an instrument axis with scale ticks along the long dimension,
      // drawn behind the assembly so the orbital structure overpaints it.
      function drawAxis() {
        var i, pos;
        if (WU > HU * 1.08) {
          ln(0, CY, WU, CY, k, 1);
          for (i = 0, pos = CX; pos < WU - 40; i++, pos = CX + i * 51) {
            ln(pos, CY - (i % 5 === 0 ? 12 : 6), pos, CY + (i % 5 === 0 ? 12 : 6), k, 0.8);
            if (i > 0) ln(CX - i * 51, CY - (i % 5 === 0 ? 12 : 6), CX - i * 51, CY + (i % 5 === 0 ? 12 : 6), k, 0.8);
          }
          bolt(96, CY, 4, accent(false)); bolt(WU - 96, CY, 4, accent(false));
        } else if (HU > WU * 1.08) {
          ln(CX, 0, CX, HU, k, 1);
          for (i = 0, pos = CY; pos < HU - 40; i++, pos = CY + i * 51) {
            ln(CX - (i % 5 === 0 ? 12 : 6), pos, CX + (i % 5 === 0 ? 12 : 6), pos, k, 0.8);
            if (i > 0) ln(CX - (i % 5 === 0 ? 12 : 6), CY - i * 51, CX + (i % 5 === 0 ? 12 : 6), CY - i * 51, k, 0.8);
          }
          bolt(CX, 96, 4, accent(false)); bolt(CX, HU - 96, 4, accent(false));
        }
      }

      // Perimeter instrument modules flush on all four edges: corner
      // L-assemblies plus mid-edge modules (count grows with edge
      // length), ink blocks carrying ground/accent cells and bolts.
      // The accent cells cycle every accent colour prominently.
      function moduleCells(x, y, len, vertical) {
        var n = Math.max(1, Math.floor((len - 16) / 52));
        for (var i = 0; i < n; i++) {
          var off = 12 + i * 52;
          var col = i % 2 ? p : accent(true);
          if (vertical) rc(x + 11, y + off, 12, 34, col, true);
          else rc(x + off, y + 11, 34, 12, col, true);
        }
      }
      function drawPerimeter() {
        var t = 34, armL = 210, armS = 160, modL = 150;
        // corner L-assemblies
        [[0, 0, 1, 1], [WU, 0, -1, 1], [0, HU, 1, -1], [WU, HU, -1, -1]]
          .forEach(function (cnr) {
            g.save(); g.translate(cnr[0], cnr[1]); g.scale(cnr[2], cnr[3]);
            rc(0, 0, armL, t, k, true);
            rc(0, 0, t, armS, k, true);
            moduleCells(0, 0, armL, false);
            moduleCells(0, t, armS - t, true);
            bolt(17, 17, 5, p);
            bolt(armL - 22, 17, 4, p);
            bolt(17, armS - 18, 4, p);
            g.restore();
          });
        // mid-edge modules
        function mids(edgeLen) { return Math.max(1, Math.round(edgeLen / 560) - 1); }
        var i, c;
        var nTop = mids(WU);
        for (i = 1; i <= nTop; i++) {
          c = WU * i / (nTop + 1);
          rc(c - modL / 2, 0, modL, t, k, true);
          moduleCells(c - modL / 2, 0, modL, false);
          bolt(c + modL / 2 - 17, 17, 4, p);
          rc(c - modL / 2, HU - t, modL, t, k, true);
          moduleCells(c - modL / 2, HU - t, modL, false);
          bolt(c + modL / 2 - 17, HU - 17, 4, p);
        }
        var nSide = mids(HU);
        for (i = 1; i <= nSide; i++) {
          c = HU * i / (nSide + 1);
          rc(0, c - modL / 2, t, modL, k, true);
          moduleCells(0, c - modL / 2, modL, true);
          bolt(17, c + modL / 2 - 17, 4, p);
          rc(WU - t, c - modL / 2, t, modL, k, true);
          moduleCells(WU - t, c - modL / 2, modL, true);
          bolt(WU - 17, c + modL / 2 - 17, 4, p);
        }
      }

      var ringsDrawn = 0;
      function drawAssembly() {
        var complex = L[0], thick = L[1], scale = L[3], rec = L[4],
            connect = L[5], sym = L[6], interrupt = L[7], negative = L[8],
            detail = L[9], geometry = L[10], focal = L[11], integration = L[12],
            mass = L[13], depth = L[15], mechanical = L[16], hierarchy = L[17],
            filament = L[18], cutaway = L[20], tension = L[21], strata = L[22],
            print = L[23];
        var lw = [0.8, 1.3, 2.2, 3.7, 6][thick];
        var sc = [0.78, 0.9, 1, 1.13, 1.27][scale];
        var base = [340, 380, 420, 460, 500][negative] * sc; // 19 Dec polish: assembly was ~54% of frame, modal ground 73.5%
        var ox = CX, oy = CY;
        if (sys === 1) { ox += rng.range(-65, 65); oy += rng.range(-50, 50); }
        if (sys === 3) { ox = CX - base * 0.34; oy = CY + base * 0.07; }
        if (sys === 4) { ox += rng.range(-25, 25); oy += rng.range(-25, 25); }
        var ex = [1, 1.05, 1.15, 1.28, 1.42][geometry];
        var inner = base * 0.34;
        var struts = [4, 6, 8, 12, 16][integration];
        var i, t, x, y;

        for (i = 0; i < struts; i++) {
          t = i * Math.PI * 2 / struts + (sym >= 3 ? 0.12 : 0);
          ln(ox + Math.cos(t) * inner * 0.82, oy + Math.sin(t) * inner * 0.82,
             ox + Math.cos(t) * base * 1.04, oy + Math.sin(t) * base * 1.04,
             k, Math.max(0.7, lw * (integration >= 3 ? 1.1 : 0.45)));
        }

        var rings = [2, 3, 5, 7, 9][complex];
        ringsDrawn = rings;
        for (i = 0; i < rings; i++) {
          var r = base * (0.43 + i * 0.083);
          var rx = r * (sys === 1 ? 1.12 : 1), ry = r * (sys === 1 ? 1.12 : ex);
          var start = (interrupt >= 2 && i % 2) ? rng.range(0.25, 0.9) : 0;
          var end = (interrupt >= 2 && i % 2) ? Math.PI * 2 - rng.range(0.3, 0.9) : Math.PI * 2;
          if (sys === 4) {
            var st = rng.range(0, 6.28);
            ell(ox, oy, rx, ry, k, lw, 0, st, st + rng.range(2.9, 5.3));
          } else {
            ell(ox, oy, rx, ry, k, i % 3 === 0 ? lw * 1.8 : Math.max(0.6, lw * 0.65), 0, start, end);
          }
          if (rec >= 2 && i % 2 === 0) {
            for (var j = 1; j < rec; j++) {
              ell(ox, oy, rx - j * 5, ry - j * 5, k, Math.max(0.5, lw * 0.45), 0, start, end);
            }
          }
        }

        var blocks = [2, 3, 4, 6, 8][mass];
        for (i = 0; i < blocks; i++) {
          t = i * Math.PI * 2 / blocks + (sym === 4 ? rng.range(-0.15, 0.15) : 0);
          var br = base * 0.9;
          x = ox + Math.cos(t) * br; y = oy + Math.sin(t) * br;
          var bw = [30, 43, 59, 79, 102][mass] * sc;
          var bh = [12, 16, 22, 29, 37][mass] * sc;
          band(ox, oy, br + bh / 2, br - bh / 2, t - 0.18, t + 0.18, k);
          capsule(x, y, bw, bh, t + Math.PI / 2, mechanical);
          if (mass >= 2) {
            var jx = ox + Math.cos(t) * (br - bh * 1.2);
            var jy = oy + Math.sin(t) * (br - bh * 1.2);
            ln(jx, jy, x, y, k, lw * 1.3);
            bolt(jx, jy, 3.5, accent(false));
          }
        }

        var hubs = [1, 2, 3, 4, 6][focal];
        var coreR = base * [0.22, 0.25, 0.28, 0.31, 0.34][hierarchy] * 0.9;
        circ(ox, oy, coreR, k, lw * 1.6, true);
        circ(ox, oy, coreR * 0.88, p, 1.5);
        circ(ox, oy, coreR * 0.7, k, lw);
        circ(ox, oy, coreR * 0.51, p, 1);
        circ(ox, oy, coreR * 0.38, k, lw * 0.8);
        circ(ox, oy, coreR * 0.2, accent(true), 1, true);
        for (i = 0; i < 12; i++) {
          t = i * Math.PI / 6;
          bolt(ox + Math.cos(t) * coreR * 0.79, oy + Math.sin(t) * coreR * 0.79, 2.5, accent(false));
        }
        for (i = 1; i < hubs; i++) {
          t = i * Math.PI * 2 / (hubs - 1) + (sys === 1 ? 0.35 : 0);
          var hr2 = base * (0.37 + (i % 2) * 0.16);
          x = ox + Math.cos(t) * hr2; y = oy + Math.sin(t) * hr2;
          var hr = base * (0.065 + hierarchy * 0.009);
          ln(ox, oy, x, y, k, lw * 1.2);
          circ(x, y, hr, k, lw, true);
          circ(x, y, hr * 0.72, p, 1);
          circ(x, y, hr * 0.3, accent(true), 1, true);
          if (integration >= 2) {
            var mx = (ox + x) / 2, my = (oy + y) / 2;
            rc(mx - 8, my - 8, 16, 16, k, true);
            rc(mx - 4, my - 4, 8, 8, p, true);
            bolt(x, y, 3, accent(false));
          }
        }

        if (sys === 3) { // Binary Orbit secondary body
          var bx = ox + base * 1.05, by = oy + base * 0.12, brr = base * 0.39;
          ell(bx, by, brr, brr * ex, k, lw, 0, 0.2, Math.PI * 2);
          band(bx, by, brr * 0.97, brr * 0.78, -0.3, 2.3, accent(true));
          circ(bx, by, brr * 0.25, k, lw, true);
          circ(bx, by, brr * 0.16, p, 1);
          circ(bx, by, brr * 0.08, accent(true), 1, true);
          ln(ox + base * 0.25, oy + base * 0.08, bx - brr * 0.75, by - brr * 0.18, k, lw * 2);
          ln(ox + base * 0.25, oy + base * 0.08, bx - brr * 0.75, by - brr * 0.18, p, Math.max(0.6, lw * 0.4));
          bolt(bx - brr * 0.75, by - brr * 0.18, 5, accent(false));
          for (i = 0; i < 4; i++) {
            t = 0.35 + i * 0.55;
            ln(bx + Math.cos(t) * brr * 0.68, by + Math.sin(t) * brr * 0.68,
               bx + Math.cos(t) * brr * 0.88, by + Math.sin(t) * brr * 0.88, k, 2);
          }
        }

        if (sys === 2) { // Orbital Lattice: counts/extent adapt to frame
          var step = base * 0.29;
          var nx = Math.max(2, Math.ceil((WU / 2) / step));
          var ny = Math.max(2, Math.ceil((HU / 2) / step));
          for (i = -nx; i <= nx; i++) {
            ln(ox + i * step, 0, ox + i * step, HU, k,
               i === 0 ? lw * 1.7 : Math.max(0.7, lw * 0.55));
          }
          for (i = -ny; i <= ny; i++) {
            ln(0, oy + i * step, WU, oy + i * step, k,
               i === 0 ? lw * 1.7 : Math.max(0.7, lw * 0.55));
          }
          for (i = -nx; i <= nx; i++) {
            for (var jj = -ny; jj <= ny; jj++) {
              if ((i + jj) % 2 === 0) circ(ox + i * step, oy + jj * step, 4, p, 1, true);
            }
          }
        }

        var bridges = [0, 2, 4, 7, 11][connect] + [0, 1, 2, 4, 6][integration];
        for (i = 0; i < bridges; i++) {
          t = i * Math.PI * 2 / bridges;
          var r1 = base * (0.39 + (i % 3) * 0.1), r2 = base * (0.78 + (i % 2) * 0.19);
          var x1 = ox + Math.cos(t) * r1, y1 = oy + Math.sin(t) * r1;
          var x2 = ox + Math.cos(t) * r2, y2 = oy + Math.sin(t) * r2;
          ln(x1, y1, x2, y2, k, Math.max(0.7, lw * (integration >= 3 ? 1.2 : 0.65)));
          circ(x1, y1, [2, 3, 4, 5, 7][mechanical], p, 1, true);
          rc(x2 - 5, y2 - 5, 10, 10, k, true);
          rc(x2 - 2, y2 - 2, 4, 4, accent(false), true);
          if (integration >= 3) {
            g.save(); g.translate((x1 + x2) / 2, (y1 + y2) / 2); g.rotate(t);
            rc(-11, -7, 22, 14, k, true);
            rc(-6, -3, 12, 6, p, true);
            g.restore();
          }
        }

        var chambers = [0, 1, 2, 4, 6][cutaway];
        for (i = 0; i < chambers; i++) {
          t = i * Math.PI * 2 / chambers + 0.18;
          var cr = base * (0.49 + (i % 2) * 0.27);
          x = ox + Math.cos(t) * cr; y = oy + Math.sin(t) * cr;
          var cw = base * (0.1 + cutaway * 0.016);
          var ch = cw * (0.55 + (i % 3) * 0.15);
          g.save(); g.translate(x, y); g.rotate(t + Math.PI / 2);
          poly([[-cw / 2, -ch / 2], [-cw * 0.27, -ch / 2], [cw / 2, -ch * 0.24],
                [cw / 2, ch / 2], [-cw / 2, ch / 2]], p, k, 1.4);
          rc(-cw * 0.31, -ch * 0.27, cw * 0.2, ch * 0.54, k, true);
          if (cutaway >= 2) hatch(-cw * 0.08, -ch * 0.32, cw * 0.53, ch * 0.64, accent(true), Math.max(5, 12 - cutaway));
          if (cutaway >= 3) { circ(cw * 0.2, 0, Math.min(cw, ch) * 0.22, k, 1); ln(cw * 0.08, 0, cw * 0.33, 0, k, 1); }
          if (cutaway >= 4) {
            rc(-cw * 0.4, -ch * 0.39, cw * 0.8, ch * 0.78, k, false, 1.3);
            bolt(-cw * 0.36, -ch * 0.3, 2, accent(false));
            bolt(cw * 0.36, ch * 0.3, 2, accent(false));
          }
          g.restore();
        }

        var ticks = [0, 8, 18, 32, 52][detail];
        for (i = 0; i < ticks; i++) {
          t = i * Math.PI * 2 / ticks;
          var tr = base * (0.99 + (i % 3) * 0.055);
          var tlen = [3, 5, 8, 12, 17][detail];
          ln(ox + Math.cos(t) * tr, oy + Math.sin(t) * tr,
             ox + Math.cos(t) * (tr + tlen), oy + Math.sin(t) * (tr + tlen),
             k, i % 4 === 0 ? lw : Math.max(0.5, lw * 0.45));
          if (detail >= 3 && i % 3 === 0) {
            bolt(ox + Math.cos(t) * tr, oy + Math.sin(t) * tr, 2, p);
          }
        }

        var fn = [0, 3, 7, 13, 22][filament];
        for (i = 0; i < fn; i++) {
          t = i * Math.PI * 2 / Math.max(1, fn);
          var frad = base * (0.51 + (i % 4) * 0.12);
          x = ox + Math.cos(t) * frad; y = oy + Math.sin(t) * frad;
          var X = ox + Math.cos(t + 0.24) * frad * 1.13;
          var Y = oy + Math.sin(t + 0.24) * frad * 1.13;
          ln(x, y, X, Y, k, Math.max(0.5, lw * 0.3));
          if (filament >= 3) circ(X, Y, 2, p, 1, true);
        }

        for (i = 0; i < [0, 8, 16, 26, 42][strata]; i++) {
          t = i * 2.399;
          var sr = base * (1.07 + (i % 3) * 0.055);
          circ(ox + Math.cos(t) * sr, oy + Math.sin(t) * sr,
               [1, 1.4, 1.8, 2.2, 2.8][strata], k, 1, true);
        }

        if (tension >= 2) {
          for (i = 0; i < 4 + tension; i++) {
            t = i * Math.PI * 2 / (4 + tension);
            var tnr = base * (1.03 - (tension - 1) * 0.022);
            ln(ox + Math.cos(t) * tnr, oy + Math.sin(t) * tnr,
               ox + Math.cos(t) * (tnr + 15 + tension * 4),
               oy + Math.sin(t) * (tnr + 15 + tension * 4), k, lw * 0.7);
          }
        }

        if (depth >= 2) {
          for (i = 0; i < [0, 2, 4, 7, 11][depth]; i++) {
            t = i * 2.399;
            var dr = base * (0.55 + (i % 3) * 0.16);
            x = ox + Math.cos(t) * dr; y = oy + Math.sin(t) * dr;
            var dw = base * 0.085, dh = base * 0.04;
            g.save(); g.translate(x, y); g.rotate(t);
            rc(-dw / 2, -dh / 2, dw, dh, k, true);
            rc(-dw * 0.32, -dh * 0.24, dw * 0.64, dh * 0.48, p, true);
            g.restore();
          }
        }

        if (print >= 2) {
          // Print texture: ink at low alpha over ground (inherent alpha
          // blending of palette colours, as in the original).
          g.save();
          g.globalAlpha = print === 4 ? 0.2 : 0.1;
          var pn = [0, 32, 65][print - 2];
          for (i = 0; i < pn; i++) {
            rc(rng.range(100, WU - 100), rng.range(100, HU - 100),
               rng.range(2, 8), rng.range(1, 3), k, true);
          }
          g.restore();
        }
      }

      // ---- 12-family minimum (batch 6): seven further orbital systems ----
      // Each new system is a complete orbital assembly in the same
      // instrument language (ink k on ground p, accent cycle on ink, bolts,
      // capsules, the 24-level L traits driving thickness, scale, detail,
      // ticks, strata, tension and print texture), but with its own
      // structural mechanism replacing the concentric ring stack.
      function gearPath(x, y, r, teeth, th, rot) {
        g.beginPath();
        for (var i = 0; i < teeth; i++) {
          var a0 = rot + i * Math.PI * 2 / teeth, s = Math.PI * 2 / teeth;
          var pts = [[a0, r], [a0 + s * 0.18, r + th], [a0 + s * 0.48, r + th], [a0 + s * 0.66, r]];
          for (var q = 0; q < 4; q++) {
            var px = x + Math.cos(pts[q][0]) * pts[q][1], py = y + Math.sin(pts[q][0]) * pts[q][1];
            if (i === 0 && q === 0) g.moveTo(px, py); else g.lineTo(px, py);
          }
          g.arc(x, y, r, a0 + s * 0.66, a0 + s, false);
        }
        g.closePath();
      }
      function coreStack(ox, oy, coreR, lw) {
        circ(ox, oy, coreR, k, lw * 1.6, true);
        circ(ox, oy, coreR * 0.88, p, 1.5);
        circ(ox, oy, coreR * 0.7, k, lw);
        circ(ox, oy, coreR * 0.51, p, 1);
        circ(ox, oy, coreR * 0.38, k, lw * 0.8);
        circ(ox, oy, coreR * 0.2, accent(true), 1, true);
        for (var i = 0; i < 12; i++) {
          var t = i * Math.PI / 6;
          bolt(ox + Math.cos(t) * coreR * 0.79, oy + Math.sin(t) * coreR * 0.79, 2.5, accent(false));
        }
      }
      function miniHub(x, y, hr, lw) {
        circ(x, y, hr, k, lw, true);
        circ(x, y, hr * 0.72, p, 1);
        circ(x, y, hr * 0.3, accent(true), 1, true);
      }
      function finishNew(ox, oy, base, lw, detail, strata, tension, print, filament) {
        var i, t;
        // every accent colour as a solid bezel segment on the rim (sizeable, ink-outlined)
        accents.forEach(function (c, ai) { var a0 = -Math.PI / 2 + (ai - (accents.length - 1) / 2) * 0.3 - 0.12; band(ox, oy, base * 1.065 + 14, base * 1.065, a0, a0 + 0.24, c); prominent[c] = true; });
        var ticks = [0, 8, 18, 32, 52][detail];
        for (i = 0; i < ticks; i++) {
          t = i * Math.PI * 2 / ticks;
          var tr = base * (1.08 + (i % 3) * 0.04), tlen = [3, 5, 8, 12, 17][detail];
          ln(ox + Math.cos(t) * tr, oy + Math.sin(t) * tr, ox + Math.cos(t) * (tr + tlen), oy + Math.sin(t) * (tr + tlen), k, i % 4 === 0 ? lw : Math.max(0.5, lw * 0.45));
        }
        for (i = 0; i < [0, 8, 16, 26, 42][strata]; i++) {
          t = i * 2.399;
          var sr = base * (1.16 + (i % 3) * 0.045);
          circ(ox + Math.cos(t) * sr, oy + Math.sin(t) * sr, [1, 1.4, 1.8, 2.2, 2.8][strata], k, 1, true);
        }
        if (tension >= 2) {
          for (i = 0; i < 4 + tension; i++) {
            t = i * Math.PI * 2 / (4 + tension) + 0.2;
            var tnr = base * 1.12;
            ln(ox + Math.cos(t) * tnr, oy + Math.sin(t) * tnr, ox + Math.cos(t) * (tnr + 15 + tension * 4), oy + Math.sin(t) * (tnr + 15 + tension * 4), k, lw * 0.7);
          }
        }
        var fn = [0, 3, 7, 13, 22][filament];
        for (i = 0; i < fn; i++) {
          t = i * Math.PI * 2 / Math.max(1, fn) + 0.11;
          var frad = base * (1.02 + (i % 4) * 0.035);
          ln(ox + Math.cos(t) * frad, oy + Math.sin(t) * frad, ox + Math.cos(t + 0.16) * frad * 1.06, oy + Math.sin(t + 0.16) * frad * 1.06, k, Math.max(0.5, lw * 0.3));
          if (filament >= 3) circ(ox + Math.cos(t + 0.16) * frad * 1.06, oy + Math.sin(t + 0.16) * frad * 1.06, 2, k, 1, true);
        }
        if (print >= 2) {
          g.save();
          g.globalAlpha = print === 4 ? 0.2 : 0.1;
          var pn = [0, 32, 65][print - 2];
          for (i = 0; i < pn; i++) rc(rng.range(100, WU - 100), rng.range(100, HU - 100), rng.range(2, 8), rng.range(1, 3), k, true);
          g.restore();
        }
      }
      function drawAssemblyNew() {
        var complex = L[0], thick = L[1], scale = L[3], rec = L[4],
            connect = L[5], sym = L[6], negative = L[8], detail = L[9],
            focal = L[11], integration = L[12], mass = L[13], mechanical = L[16],
            hierarchy = L[17], filament = L[18], cutaway = L[20], tension = L[21],
            strata = L[22], print = L[23];
        var lw = [0.8, 1.3, 2.2, 3.7, 6][thick];
        var sc = [0.78, 0.9, 1, 1.13, 1.27][scale];
        var base = [340, 380, 420, 460, 500][negative] * sc; // 19 Dec polish: assembly was ~54% of frame, modal ground 73.5%
        var ox = CX, oy = CY, i, j, t, x, y, r;
        var coreR = base * [0.22, 0.25, 0.28, 0.31, 0.34][hierarchy] * 0.9;
        var sid = SYSTEMS[sys];

        if (sid === 'Planetary Gear') {
          // sun gear + 3-5 meshing planet gears inside an internal ring gear,
          // carrier plate joining the planet axles
          var m = [5, 6, 7, 8, 9][mechanical] * sc;
          var Rr = base * 0.98, nP = [3, 3, 4, 4, 5][mass];
          var rs = Rr * [0.34, 0.38, 0.42, 0.3, 0.36][complex], rp = (Rr - rs) / 2 - m * 0.6;
          var zr = Math.round(Rr / m * 1.2), zs = Math.max(12, Math.round(rs / m * 1.2)), zp = Math.max(9, Math.round(rp / m * 1.2));
          // ring gear: solid ink annulus with inward teeth
          circ(ox, oy, Rr + base * 0.13, k, 1, true);
          circ(ox, oy, Rr + base * 0.1, p, 1.4);
          for (i = 0; i < 24; i++) { t = i * Math.PI / 12; bolt(ox + Math.cos(t) * (Rr + base * 0.065), oy + Math.sin(t) * (Rr + base * 0.065), 3, i % 6 === 0 ? accent(true) : p); }
          gearPath(ox, oy, Rr - m * 1.8, zr, m * 1.8, 0.05); g.fillStyle = p; g.fill();
          g.strokeStyle = k; g.lineWidth = Math.max(0.7, lw * 0.5); g.stroke();
          ell(ox, oy, Rr - m * 3.2, Rr - m * 3.2, k, Math.max(0.6, lw * 0.4));
          var phase = rng.range(0, 6.28), rc0 = rs + rp + m * 0.6;
          // carrier plate
          g.beginPath();
          for (i = 0; i < nP; i++) { t = phase + i * Math.PI * 2 / nP; g.lineTo(ox + Math.cos(t) * rc0, oy + Math.sin(t) * rc0); }
          g.closePath(); g.strokeStyle = k; g.lineWidth = Math.max(6, rp * 0.32); g.lineJoin = 'round'; g.stroke(); g.lineJoin = 'miter';
          for (i = 0; i < nP; i++) {
            t = phase + i * Math.PI * 2 / nP;
            x = ox + Math.cos(t) * rc0; y = oy + Math.sin(t) * rc0;
            gearPath(x, y, rp - m * 0.9, zp, m * 1.8, -t * rs / rp + (zp % 2 ? Math.PI / zp : 0));
            g.fillStyle = k; g.fill();
            circ(x, y, rp * 0.72, p, Math.max(1, lw * 0.6));
            for (j = 0; j < 5; j++) { var tt = j * Math.PI * 2 / 5 + t; circ(x + Math.cos(tt) * rp * 0.45, y + Math.sin(tt) * rp * 0.45, rp * 0.11, p, 1, true); }
            miniHub(x, y, rp * 0.26, lw);
            if (detail >= 2) capsule(ox + Math.cos(t + Math.PI / nP) * rc0 * 0.62, oy + Math.sin(t + Math.PI / nP) * rc0 * 0.62, base * 0.11, base * 0.045, t + Math.PI / nP + Math.PI / 2, mechanical);
          }
          gearPath(ox, oy, rs - m * 0.9, zs, m * 1.8, phase);
          g.fillStyle = k; g.fill();
          circ(ox, oy, rs * 0.8, p, Math.max(1, lw * 0.7));
          coreStack(ox, oy, Math.min(coreR, rs * 0.7), lw);
          ringsDrawn = 2 + nP;
        } else if (sid === 'Gimbal Orbit') {
          // three or four nested gimbal rings, each turned on the pivot axis
          // of the ring outside it; pivots are bolted capsule bearings
          var nG = [3, 3, 4, 4, 4][complex], rot = rng.range(-0.4, 0.4), ax = rng.range(0, Math.PI);
          var wid = base * 0.065;
          for (i = 0; i < nG; i++) {
            r = base * (1 - i * 0.2);
            var tilt = [1, 0.42, 0.78, 0.3][i] , axA = ax + i * Math.PI / 2;
            // ring band: two concentric ellipses, ink filled band
            g.save(); g.translate(ox, oy); g.rotate(axA + rot);
            g.beginPath(); g.ellipse(0, 0, r, Math.max(8, r * tilt), 0, 0, Math.PI * 2); g.ellipse(0, 0, r - wid, Math.max(4, r * tilt - wid), 0, 0, Math.PI * 2, true);
            g.fillStyle = k; g.fill('evenodd');
            g.beginPath(); g.ellipse(0, 0, r - wid * 0.5, Math.max(6, r * tilt - wid * 0.5), 0, 0, Math.PI * 2);
            g.strokeStyle = p; g.lineWidth = 1; g.setLineDash([wid * 0.5, wid * 0.4]); g.stroke(); g.setLineDash([]);
            if (rec >= 2) ell(0, 0, r + 6, r * tilt + 6, k, Math.max(0.5, lw * 0.45));
            // pivot bearings on the major axis
            for (j = 0; j < 2; j++) {
              var sx = j ? r - wid * 0.5 : -(r - wid * 0.5);
              capsule(sx, 0, wid * 2.2, wid * 1.1, Math.PI / 2, mechanical);
              bolt(sx, 0, 4, accent(false));
            }
            // inner pivot pins joining the next ring (perpendicular axis)
            ln(0, -(r * tilt - wid), 0, -(r * tilt - wid - base * 0.06), k, lw * 1.4);
            ln(0, r * tilt - wid, 0, r * tilt - wid - base * 0.06, k, lw * 1.4);
            g.restore();
          }
          // rotor at the centre with spin axis
          var ar = ax + rot + nG * Math.PI / 2;
          ln(ox - Math.cos(ar) * base * 0.62, oy - Math.sin(ar) * base * 0.62, ox + Math.cos(ar) * base * 0.62, oy + Math.sin(ar) * base * 0.62, k, lw * 1.8);
          g.save(); g.translate(ox, oy); g.rotate(ar); hatch(-coreR * 1.5, -coreR * 0.3, coreR * 3, coreR * 0.6, k, 6); g.restore();
          coreStack(ox, oy, coreR, lw);
          ringsDrawn = nG;
        } else if (sid === 'Spiral Orbit') {
          // an Archimedean spiral track from core to rim; capsules ride it at
          // equal arc-length stations, perpendicular ticks mark the pitch
          var turns = [2.5, 3, 3.5, 4, 4.5][complex], r0 = coreR * 1.25, r1 = base * 1.04;
          var a0 = rng.range(0, 6.28), dirS = rng() < 0.5 ? 1 : -1, N = Math.round(turns * 140);
          var pitch = (r1 - r0) / turns;
          function spP(f, off) { var th = a0 + dirS * f * turns * Math.PI * 2, rr = r0 + f * (r1 - r0) + (off || 0); return [ox + Math.cos(th) * rr, oy + Math.sin(th) * rr, th]; }
          for (i = 0; i < 12; i++) {
            t = i * Math.PI / 6 + a0;
            ln(ox + Math.cos(t) * coreR, oy + Math.sin(t) * coreR, ox + Math.cos(t) * r1, oy + Math.sin(t) * r1, k, Math.max(0.5, lw * 0.35));
          }
          [[-pitch * 0.2, lw * 1.8], [pitch * 0.2, Math.max(0.7, lw * 0.6)], [0, Math.max(0.5, lw * 0.35)]].forEach(function (cfg) {
            g.beginPath();
            for (var q = 0; q <= N; q++) { var pp = spP(q / N, cfg[0]); if (q) g.lineTo(pp[0], pp[1]); else g.moveTo(pp[0], pp[1]); }
            g.strokeStyle = k; g.lineWidth = cfg[1]; g.stroke();
          });
          var nT = Math.round(turns * 36);
          for (i = 0; i <= nT; i++) { var a1 = spP(i / nT, -pitch * 0.2), b1 = spP(i / nT, pitch * 0.2); ln(a1[0], a1[1], b1[0], b1[1], k, i % 6 === 0 ? lw : 0.7); }
          var nC = [4, 5, 7, 9, 11][mass];
          for (i = 0; i < nC; i++) {
            var f = (i + 0.6) / (nC + 0.4), pp = spP(f, 0), pq = spP(f + 0.002, 0);
            var sz = 0.7 + f * 0.6;
            capsule(pp[0], pp[1], base * 0.13 * sz, base * 0.055 * sz, Math.atan2(pq[1] - pp[1], pq[0] - pp[0]), mechanical);
          }
          var tip = spP(1, 0); miniHub(tip[0], tip[1], base * 0.06, lw); bolt(tip[0], tip[1], 3, accent(false));
          coreStack(ox, oy, coreR, lw);
          ringsDrawn = Math.round(turns);
        } else if (sid === 'Trinary Orbit') {
          // three equal sub-assemblies on a triangle, a common orbit ring
          // through their centres, triple link arms meeting a central hub
          var rT = base * 0.6, ph = rng.range(0, 6.28) + (sym >= 2 ? 0 : 0.2), subR = base * 0.36;
          ell(ox, oy, rT, rT, k, lw * 1.6);
          ell(ox, oy, rT + subR * 0.18, rT + subR * 0.18, k, Math.max(0.5, lw * 0.4));
          ell(ox, oy, rT - subR * 0.18, rT - subR * 0.18, k, Math.max(0.5, lw * 0.4));
          g.beginPath();
          for (i = 0; i < 3; i++) { t = ph + i * Math.PI * 2 / 3; g.lineTo(ox + Math.cos(t) * rT, oy + Math.sin(t) * rT); }
          g.closePath(); g.strokeStyle = k; g.lineWidth = Math.max(0.7, lw * 0.5); g.setLineDash([10, 7]); g.stroke(); g.setLineDash([]);
          for (i = 0; i < 3; i++) {
            t = ph + i * Math.PI * 2 / 3;
            x = ox + Math.cos(t) * rT; y = oy + Math.sin(t) * rT;
            ln(ox, oy, x, y, k, lw * 2.2); ln(ox, oy, x, y, p, Math.max(0.6, lw * 0.5));
            var rn = [2, 2, 3, 3, 4][complex];
            for (j = 0; j < rn; j++) ell(x, y, subR * (1 - j * 0.2), subR * (1 - j * 0.2), k, j === 0 ? lw * 1.5 : Math.max(0.6, lw * 0.6), 0, j % 2 ? 0.4 : 0, j % 2 ? Math.PI * 2 - 0.4 : Math.PI * 2);
            band(x, y, subR * 0.97, subR * 0.8, t + 0.5, t + 2.4, accent(true));
            circ(x, y, subR * 0.34, k, 1, true); circ(x, y, subR * 0.24, p, 1); circ(x, y, subR * 0.11, accent(true), 1, true);
            for (j = 0; j < 6; j++) { var tj = j * Math.PI / 3 + t; bolt(x + Math.cos(tj) * subR * 0.29, y + Math.sin(tj) * subR * 0.29, 2, accent(false)); }
            // Lagrange-style marker between neighbours
            var tm = t + Math.PI / 3, mx = ox + Math.cos(tm) * rT, my = oy + Math.sin(tm) * rT;
            rc(mx - 9, my - 9, 18, 18, k, true); rc(mx - 4, my - 4, 8, 8, accent(false), true);
            if (mass >= 2) capsule(ox + Math.cos(t) * rT * 0.45, oy + Math.sin(t) * rT * 0.45, base * 0.12, base * 0.05, t + Math.PI / 2, mechanical);
          }
          coreStack(ox, oy, coreR * 0.7, lw);
          ringsDrawn = 3 + 3 * [2, 2, 3, 3, 4][complex];
        } else if (sid === 'Epicyclic Orbit') {
          // Ptolemaic deferent with epicycles riding on it, and the traced
          // epitrochoid rosette of a point on the epicycles
          var Rd = base * 0.68, nE = [5, 6, 7, 8, 9][connect], re = base * [0.2, 0.22, 0.24, 0.26, 0.28][mass];
          var kk = nE + 1, ph2 = rng.range(0, 6.28), dpt = re * 0.92;
          g.beginPath();
          for (i = 0; i <= 720; i++) {
            t = i / 720 * Math.PI * 2;
            var px2 = ox + Math.cos(t + ph2) * Rd + Math.cos(kk * t + ph2) * dpt, py2 = oy + Math.sin(t + ph2) * Rd + Math.sin(kk * t + ph2) * dpt;
            if (i) g.lineTo(px2, py2); else g.moveTo(px2, py2);
          }
          g.strokeStyle = k; g.lineWidth = Math.max(0.8, lw * 0.75); g.stroke();
          ell(ox, oy, Rd, Rd, k, lw * 2);
          ell(ox, oy, Rd + re + 8, Rd + re + 8, k, Math.max(0.5, lw * 0.4));
          ell(ox, oy, Math.max(4, Rd - re - 8), Math.max(4, Rd - re - 8), k, Math.max(0.5, lw * 0.4));
          for (i = 0; i < nE; i++) {
            t = ph2 + i * Math.PI * 2 / nE;
            x = ox + Math.cos(t) * Rd; y = oy + Math.sin(t) * Rd;
            var ep = kk * (i * Math.PI * 2 / nE) + ph2;
            ell(x, y, re, re, k, i % 2 ? Math.max(0.7, lw * 0.6) : lw * 1.2);
            ln(x, y, x + Math.cos(ep) * re, y + Math.sin(ep) * re, k, lw);
            circ(x + Math.cos(ep) * dpt, y + Math.sin(ep) * dpt, re * 0.16, k, 1, true);
            circ(x + Math.cos(ep) * dpt, y + Math.sin(ep) * dpt, re * 0.08, accent(true), 1, true);
            circ(x, y, 6, k, 1, true); bolt(x, y, 3, accent(false));
            if (rec >= 2) ell(x, y, re * 0.6, re * 0.6, k, Math.max(0.5, lw * 0.4));
          }
          for (i = 0; i < [4, 6, 8, 12, 16][integration]; i++) {
            t = ph2 + (i + 0.5) * Math.PI * 2 / [4, 6, 8, 12, 16][integration];
            ln(ox + Math.cos(t) * coreR, oy + Math.sin(t) * coreR, ox + Math.cos(t) * (Rd - re - 8), oy + Math.sin(t) * (Rd - re - 8), k, Math.max(0.7, lw * 0.5));
          }
          coreStack(ox, oy, coreR, lw);
          ringsDrawn = 1 + nE;
        } else if (sid === 'Polar Lattice') {
          // a polar graticule (concentric rings + radial meridians) that
          // spans the whole frame, nodes on alternate intersections
          var stepR = base * [0.18, 0.2, 0.22, 0.25, 0.28][negative > 2 ? 4 : complex];
          var nR = Math.ceil(Math.hypot(WU, HU) / 2 / stepR), nM = [12, 16, 24, 24, 36][integration];
          for (i = 1; i <= nR; i++) ell(ox, oy, i * stepR, i * stepR, k, i % 3 === 0 ? lw * 1.6 : Math.max(0.6, lw * 0.5));
          for (i = 0; i < nM; i++) {
            t = i * Math.PI * 2 / nM;
            ln(ox + Math.cos(t) * stepR, oy + Math.sin(t) * stepR, ox + Math.cos(t) * nR * stepR, oy + Math.sin(t) * nR * stepR, k, i % (nM / 4) === 0 ? lw * 1.7 : Math.max(0.6, lw * 0.5));
          }
          for (i = 1; i <= nR; i++) for (j = 0; j < nM; j++) {
            if ((i + j) % 2) continue;
            t = j * Math.PI * 2 / nM;
            circ(ox + Math.cos(t) * i * stepR, oy + Math.sin(t) * i * stepR, 4, (i % 3 === 0 && j % 3 === 0) ? accent(false) : k, 1, true);
          }
          // sector cells: a few cells of the graticule filled as instrument tiles
          var nCell = [3, 4, 6, 8, 10][mass];
          for (i = 0; i < nCell; i++) {
            var ri = 1 + (i * 7) % 3 + 1, mj = (i * 5 + 2) % nM;
            var tA = mj * Math.PI * 2 / nM, tB = (mj + 1) * Math.PI * 2 / nM;
            band(ox, oy, (ri + 1) * stepR - 3, ri * stepR + 3, tA + 0.012, tB - 0.012, i % 2 ? k : accent(true));
          }
          for (i = 0; i < 4; i++) { t = i * Math.PI / 2; capsule(ox + Math.cos(t) * stepR * 1.5, oy + Math.sin(t) * stepR * 1.5, base * 0.12, base * 0.05, t + Math.PI / 2, mechanical); }
          ell(ox, oy, base, base, k, lw * 2.2);
          coreStack(ox, oy, Math.min(coreR, stepR * 0.9), lw);
          ringsDrawn = nR;
        } else { // Escapement Orbit
          // clockwork: an escape wheel with hooked teeth, the pallet anchor
          // straddling it on its pivot, and a balance wheel with hairspring
          var Re = base * 0.62, zE = [15, 20, 24, 30, 36][complex], hk = Re * 0.16;
          var ang0 = rng.range(0, 6.28), side = rng() < 0.5 ? 1 : -1;
          var bcx = ox + side * base * 0.78, bcy = oy - base * 0.62, Rb = base * 0.42;
          ox = ox - side * base * 0.22; oy = oy + base * 0.18;
          g.beginPath();
          for (i = 0; i < zE; i++) {
            var tA2 = ang0 + i * Math.PI * 2 / zE, sA = Math.PI * 2 / zE;
            var p0 = [ox + Math.cos(tA2) * Re, oy + Math.sin(tA2) * Re];
            var p1 = [ox + Math.cos(tA2 + sA * 0.12) * (Re + hk), oy + Math.sin(tA2 + sA * 0.12) * (Re + hk)];
            var p2 = [ox + Math.cos(tA2 + sA * 0.3) * (Re + hk * 0.9), oy + Math.sin(tA2 + sA * 0.3) * (Re + hk * 0.9)];
            if (i) g.lineTo(p0[0], p0[1]); else g.moveTo(p0[0], p0[1]);
            g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]);
            g.lineTo(ox + Math.cos(tA2 + sA) * Re, oy + Math.sin(tA2 + sA) * Re);
          }
          g.closePath(); g.fillStyle = k; g.fill();
          circ(ox, oy, Re * 0.86, p, 1, true);
          var nSp = [4, 5, 5, 6, 6][integration];
          for (i = 0; i < nSp; i++) {
            t = ang0 + i * Math.PI * 2 / nSp;
            g.save(); g.translate(ox, oy); g.rotate(t);
            rc(coreR * 0.8, -Re * 0.05, Re * 0.86 - coreR * 0.8, Re * 0.1, k, true);
            g.restore();
            band(ox, oy, Re * 0.8, Re * 0.66, t + 0.25, t + Math.PI * 2 / nSp - 0.25, i % 2 ? k : accent(true));
          }
          ell(ox, oy, Re * 0.86, Re * 0.86, k, lw);
          // anchor (pallet fork) on its pivot above the wheel
          var apx = ox + Math.cos(-Math.PI / 2 + side * 0.15) * (Re + hk * 2.6), apy = oy + Math.sin(-Math.PI / 2 + side * 0.15) * (Re + hk * 2.6);
          var spanA = Math.PI * 2 / zE * 3.5, base0 = Math.atan2(apy - oy, apx - ox);
          [-1, 1].forEach(function (sd) {
            var ta = base0 + sd * spanA, ex = ox + Math.cos(ta) * (Re + hk * 0.55), ey = oy + Math.sin(ta) * (Re + hk * 0.55);
            ln(apx, apy, ex, ey, k, Math.max(8, base * 0.04));
            g.save(); g.translate(ex, ey); g.rotate(ta); rc(-hk * 0.45, -hk * 0.22, hk * 0.9, hk * 0.44, accent(true), true); rc(-hk * 0.45, -hk * 0.22, hk * 0.9, hk * 0.44, k, false, 1.2); g.restore();
          });
          ln(apx, apy, bcx, bcy, k, Math.max(4, base * 0.018));
          miniHub(apx, apy, base * 0.07, lw); bolt(apx, apy, 3, accent(false));
          // balance wheel + hairspring
          circ(bcx, bcy, Rb, k, 1, true); circ(bcx, bcy, Rb * 0.86, p, 1, true);
          for (i = 0; i < 3; i++) { t = i * Math.PI * 2 / 3 + 0.3; ln(bcx, bcy, bcx + Math.cos(t) * Rb * 0.88, bcy + Math.sin(t) * Rb * 0.88, k, Math.max(3, lw * 1.4)); }
          for (i = 0; i < 8; i++) { t = i * Math.PI / 4; bolt(bcx + Math.cos(t) * Rb * 0.93, bcy + Math.sin(t) * Rb * 0.93, 3, accent(false)); }
          g.beginPath();
          for (i = 0; i <= 600; i++) { var hf = i / 600, th2 = hf * Math.PI * 2 * 6, hr2 = Rb * (0.12 + hf * 0.6); var hx = bcx + Math.cos(th2) * hr2, hy = bcy + Math.sin(th2) * hr2; if (i) g.lineTo(hx, hy); else g.moveTo(hx, hy); }
          g.strokeStyle = k; g.lineWidth = Math.max(0.6, lw * 0.35); g.stroke();
          miniHub(bcx, bcy, Rb * 0.12, lw);
          if (cutaway >= 2) hatch(ox - Re * 0.3, oy + Re * 0.92 + hk * 1.6, Re * 0.6, base * 0.06, k, 6);
          coreStack(ox, oy, coreR * 0.85, lw);
          ringsDrawn = 2 + nSp;
          ox = CX; oy = CY;
        }
        finishNew(ox, oy, base, lw, detail, strata, tension, print, filament);
      }

      // ---- Compose (original generate() order) ---------------------------
      g.save();
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = p;
      g.fillRect(0, 0, width, height);
      g.scale(u, u);

      // Background grid (original: 90..1110 step 51, ink at alpha 0.045 —
      // inherent alpha blending), extended edge-to-edge.
      g.save();
      g.globalAlpha = 0.045;
      var gx0 = CX - Math.ceil(CX / 51) * 51;
      var gy0 = CY - Math.ceil(CY / 51) * 51;
      var gx, gy;
      for (gx = gx0; gx <= WU; gx += 51) ln(gx, 0, gx, HU, k, 0.6);
      for (gy = gy0; gy <= HU; gy += 51) ln(0, gy, WU, gy, k, 0.6);
      g.restore();

      drawFrame(fr);
      drawAxis();

      /* assembly unclipped: large systems crop at the canvas edge */
      if (sys >= 5) drawAssemblyNew(); else drawAssembly();
      if (L[19] >= 1) {
        for (var ci = 0; ci < 4; ci++) {
          var ct = ci * Math.PI / 2;
          ln(CX + Math.cos(ct) * 440, CY + Math.sin(ct) * 440,
             CX + Math.cos(ct) * 465, CY + Math.sin(ct) * 465, k, 1.2);
        }
      }

      // Outer tick ring (original: 48 ticks at r=520).
      for (var ti = 0; ti < 48; ti++) {
        var tt = ti * Math.PI / 24, tlen2 = ti % 4 === 0 ? 12 : 4;
        ln(CX + Math.cos(tt) * 520, CY + Math.sin(tt) * 520,
           CX + Math.cos(tt) * (520 + tlen2), CY + Math.sin(tt) * (520 + tlen2),
           k, ti % 4 === 0 ? 1.4 : 0.65);
      }

      drawPerimeter();

      // Guarantee pass: any accent colour not yet used on a sizeable
      // element appears as an instrument cell (ink-outlined, like the
      // Instrument Panel cells) centred along the bottom frame. This only
      // fires when the drawn structure offered too few prominent accent
      // slots for the palette size.
      var missing = accents.filter(function (c) { return !prominent[c]; });
      if (missing.length) {
        var cellW = Math.min(40, (WU - 200) / missing.length - 6);
        var totalW = missing.length * (cellW + 6) - 6;
        var startX = CX - totalW / 2;
        missing.forEach(function (c, idx) {
          var cellX = startX + idx * (cellW + 6);
          rc(cellX, HU - 62, cellW, 14, c, true);
          rc(cellX, HU - 62, cellW, 14, k, false, 1);
          prominent[c] = true;
        });
      }

      g.restore();

      var coloursUsed = supplied ? supplied.slice()
        : [k, p].concat(accents.filter(function (c) { return c !== k && c !== p; }));

      return {
        pattern: SYSTEMS[sys],
        paletteName: paletteName,
        coloursUsed: coloursUsed,
        traitList: [
          { name: 'System', value: SYSTEMS[sys] },
          { name: 'Palette', value: paletteName },
          { name: 'Frame', value: FRAMES[fr] },
          { name: 'Rings', value: ringsDrawn }
        ]
      };
    }
  };
})();
