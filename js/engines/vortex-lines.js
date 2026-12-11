// Vortex Lines — pure art engine extracted from VORTEX_LINES.html
// Original: seeded Canvas2D (calculateSeedParameters + renderGenerativeArt).
// No UI, no DOM, no downloads. Paper-grain overlay uses ctx.getImageData /
// putImageData on the supplied ctx only (no offscreen canvas needed).
(function () {
  'use strict';

  // Original internal palettes (A30), kept only as fallback when no external
  // palette is supplied. `background` was the ground colour in the original.
  var PALETTES = [
    { name: "Atelier", background: "#EDEAE2", colors: ["#F8F7F4", "#4B413A", "#708DAF", "#B17B60", "#DCC379"] },
    { name: "Harbor Mist", background: "#2F3A45", colors: ["#6A7C89", "#CED4D9", "#4F594A", "#A4584A", "#E1D8C9"] },
    { name: "Spice Route", background: "#EAE2D6", colors: ["#54463A", "#DDA64A", "#B4543E", "#7C9A7F", "#F4F0E9"] },
    { name: "Nocturne", background: "#1F222B", colors: ["#2C364F", "#5B697A", "#DDE2E7", "#674B59"] },
    { name: "Quarry", background: "#D9D7D3", colors: ["#F3F3F2", "#8C8C8C", "#414141", "#C6A48D", "#8FA39A"] },
    { name: "ESOR", background: "#495251", colors: ["#6E7774", "#B1374A", "#D16371", "#E9C8C1", "#F2E9E7"] },
    { name: "Earthenware", background: "#F0EBE0", colors: ["#FBF8F3", "#493D34", "#745A6A", "#C27352", "#8F9274"] },
    { name: "Night Market", background: "#21293B", colors: ["#5D7593", "#DDAF41", "#AA5441", "#5A483B", "#EAE3D9"] },
    { name: "Forest Floor", background: "#2E3A33", colors: ["#546D5D", "#9BAA9E", "#8E423A", "#EDECE7"] },
    { name: "Stonewash", background: "#EAE5D8", colors: ["#F6F4EE", "#4D627B", "#A59CB1", "#51453F", "#F0C4AC"] },
    { name: "Midnight Study", background: "#2B2523", colors: ["#7B383F", "#3E5641", "#6D635C", "#EFEAE2"] },
    { name: "Coastal Fog", background: "#E4E0D8", colors: ["#F7F5F1", "#5F554C", "#8AAEA9", "#9BB0C7"] },
    { name: "Burnt Sienna", background: "#6B3B2F", colors: ["#4A4543", "#C06C59", "#EED8CD", "#F3EFEA"] },
    { name: "Winter Pine", background: "#24312A", colors: ["#4A6055", "#D6B05D", "#594A42", "#EAE6DA"] },
    { name: "Faded Tapestry", background: "#E8E1D3", colors: ["#51483D", "#C99FA3", "#9FA8C7", "#7C8B7A"] },
    { name: "Hearthside", background: "#423E3B", colors: ["#756F6C", "#B95F44", "#C9A85A", "#EDE7DF"] },
    { name: "Misty Morning", background: "#E9EAEB", colors: ["#F7F7F8", "#464C59", "#B8C4D0", "#C1BBD4"] },
    { name: "Old Library", background: "#202533", colors: ["#4D4038", "#8A3B45", "#3C6A5A", "#B08C4A", "#E4DCD0"] },
    { name: "Botanist", background: "#E8E1D3", colors: ["#5B472E", "#5E694A", "#9FAA90", "#F5F2EC"] },
    { name: "City Rain", background: "#292D33", colors: ["#1E2024", "#525A65", "#D9C378", "#D6D9DC"] },
    { name: "Sandstone & Shale", background: "#EAE4D7", colors: ["#F4F1EA", "#5A5954", "#6B584C", "#9EB2BF", "#D1A38B"] },
    { name: "Deep Harbor", background: "#253840", colors: ["#3E535C", "#939CA1", "#B24C41", "#CED6DA", "#4A433F"] },
    { name: "Vineyard", background: "#5C3740", colors: ["#7A6C5F", "#EDE8DE", "#8D835C", "#D4AFB6"] },
    { name: "Charcoal & Ochre", background: "#222224", colors: ["#3A3A3D", "#5F5F61", "#D1D1D1", "#E4B43B"] },
    { name: "Worn Leather", background: "#EBE4D9", colors: ["#4F3F2F", "#7A6652", "#F6F3ED", "#6E807C", "#A4B4C4"] },
    { name: "Smoked Paprika", background: "#332E2D", colors: ["#8C4334", "#CC6E4F", "#7A6F68", "#EAE4DE"] },
    { name: "Iron & Ivy", background: "#2D3234", colors: ["#315444", "#9BA99F", "#5A524C", "#D4D6D5"] },
    { name: "North Sea", background: "#283C48", colors: ["#5B788A", "#8A98A1", "#DBCFBB", "#F0F2F3"] },
    { name: "Dried Flowers", background: "#F1ECE2", colors: ["#FAF8F5", "#B19CA8", "#A9B0A3", "#D4BF7D", "#554B40"] },
    { name: "Scribe's Desk", background: "#4A3F35", colors: ["#3B516F", "#E9E3D8", "#793D44", "#777068"] }
  ];

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = rgb(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function shuffled(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = rng.int(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['vortex-lines'] = {
    id: 'vortex-lines',
    name: 'Vortex Lines',
    supportsExternalPalette: true,
    // Original has a real Density parameter (ring layers) and a real central
    // vortex disc whose diameter is set by scale: both traits are honest.
    traits: { density: true, disc: true },

    // Vortex Lines has one composition type (no discrete modes): a single family.
    families: [{ id: 'vortex-lines', name: 'Vortex Lines' }],
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;
      // Aspect: diagonal stripes span the full diagonal at any ratio;
      // stripe/dot/tick scale follows the short edge (= w at 1:1) so
      // stripe count adapts to aspect; vortex rings stay circular
      // (radius from min(w,h)) and are never stretched into ellipses.
      var shortEdge = Math.min(w, h);

      // Seed DNA parameters (original calculateSeedParameters). Drawn as
      // continuous values over the original ranges instead of the original
      // integer quantisation, to avoid duplicate compositions.
      var density = rng.range(15, 65);        // original int 15-64 layers
      var centerX = rng.range(20, 80);        // %
      var centerY = rng.range(20, 80);        // %
      var scale = rng.range(40, 110);         // %
      var angle = rng.range(0, 90);           // degrees
      var texture = rng.range(15, 95);        // pointillism %
      var noise = rng.range(5, 60);           // paper grain %

      var bg, ink, paletteName;
      if (options.palette && options.palette.length) {
        // External palette (GENARTLAB palette adjustment): darkest colour
        // is the ground when the palette has a genuinely dark colour
        // (preserving the original dark-ground palettes); otherwise the
        // lightest colour is the ground. Every other colour is used.
        var sorted = options.palette.slice().sort(function (a, b) {
          return luminance(b) - luminance(a);
        });
        var darkest = sorted[sorted.length - 1];
        bg = luminance(darkest) < 64 ? darkest : sorted[0];
        ink = sorted.filter(function (c) { return c !== bg; });
        if (!ink.length) ink = [bg];
        paletteName = options.paletteName || null;
      } else {
        var pal = rng.pick(PALETTES);
        bg = pal.background;
        ink = pal.colors.slice();
        paletteName = pal.name;
      }

      var used = [];
      function note(colour) { if (used.indexOf(colour) === -1) used.push(colour); }
      note(bg);

      // Guarantee every ink colour appears visibly: the first colour picks
      // (the large background stripes) cycle through a shuffled queue of all
      // ink colours; after that the original random pick takes over.
      var queue = shuffled(rng, ink);
      function getColour() {
        var c = queue.length ? queue.shift() : rng.pick(ink);
        note(c);
        return c;
      }

      var vortexCX = w * (centerX / 100);
      var vortexCY = h * (centerY / 100);
      var vortexScale = scale / 100;
      var stripeAngleRad = (angle * Math.PI) / 180;
      var pointillismStrength = texture / 100;
      var paperNoiseStr = noise;

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 1. Background multi-coloured diagonal stripes.
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(stripeAngleRad);
      var diagonalBoundary = Math.sqrt(w * w + h * h);
      var offset = -diagonalBoundary / 2;

      while (offset < diagonalBoundary / 2) {
        var stripeWidth = rng() * (shortEdge * 0.12) + (shortEdge * 0.015);
        ctx.fillStyle = getColour();
        var stripeType = rng();
        if (stripeType < 0.6) {
          // Solid stripe
          ctx.fillRect(offset, -diagonalBoundary / 2, stripeWidth, diagonalBoundary);
        } else if (stripeType < 0.85) {
          // Multi-split dashed stripe
          ctx.save();
          ctx.beginPath();
          ctx.rect(offset, -diagonalBoundary / 2, stripeWidth, diagonalBoundary);
          ctx.clip();
          var subOffsetY = -diagonalBoundary / 2;
          while (subOffsetY < diagonalBoundary / 2) {
            var subH = rng() * (shortEdge * 0.08) + (shortEdge * 0.01);
            var subGap = rng() * (shortEdge * 0.04) + 5;
            ctx.fillStyle = getColour();
            ctx.fillRect(offset, subOffsetY, stripeWidth, subH);
            subOffsetY += subH + subGap;
          }
          ctx.restore();
        } else {
          // Pointillist stripe (row of beads/dots)
          ctx.save();
          var dotRadius = rng() * (shortEdge * 0.003) + (shortEdge * 0.001);
          var colsCount = Math.floor(stripeWidth / (dotRadius * 2.5));
          for (var colIdx = 0; colIdx < colsCount; colIdx++) {
            ctx.fillStyle = getColour();
            var posX = offset + (colIdx * stripeWidth / colsCount) + dotRadius;
            var dotY = -diagonalBoundary / 2;
            while (dotY < diagonalBoundary / 2) {
              ctx.beginPath();
              ctx.arc(posX, dotY, dotRadius * (0.8 + rng() * 0.4), 0, Math.PI * 2);
              ctx.fill();
              dotY += dotRadius * (3 + rng() * 3);
            }
          }
          ctx.restore();
        }
        offset += stripeWidth + (rng() * (shortEdge * 0.01));
      }
      ctx.restore();

      // 2. Central vortex / spiral concentric rings.
      var maxBaseRadius = Math.min(w, h) * 0.48 * vortexScale;
      var numRings = Math.floor(density * 1.5 * vortexScale);
      var currentR = maxBaseRadius;

      for (var i = 0; i < numRings; i++) {
        var ringWidth = (maxBaseRadius / numRings) * (0.4 + rng() * 1.5);
        if (currentR - ringWidth < 2) break;

        var primaryColor = getColour();
        var ringStyle = rng();

        if (ringStyle < 0.3) {
          // Simple solid colourful band
          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = ringWidth;
          ctx.beginPath();
          ctx.arc(vortexCX, vortexCY, currentR - ringWidth / 2, 0, Math.PI * 2);
          ctx.stroke();
        } else if (ringStyle < 0.6) {
          // Segmented/dashed arcs
          var segmentsCount = Math.floor(Math.PI * 2 * currentR / (rng() * 25 + 15));
          var arcLength = (Math.PI * 2) / segmentsCount;
          for (var s = 0; s < segmentsCount; s++) {
            if (rng() < 0.15) continue; // random empty dashes
            ctx.beginPath();
            ctx.strokeStyle = getColour();
            ctx.lineWidth = ringWidth;
            var startAngle = s * arcLength;
            var endAngle = startAngle + arcLength * 0.75;
            ctx.arc(vortexCX, vortexCY, currentR - ringWidth / 2, startAngle, endAngle);
            ctx.stroke();
          }
        } else if (ringStyle < 0.85) {
          // Pointillistic ring (tiny beads/pearls)
          var beadCount = Math.floor(Math.PI * 2 * currentR / (Math.max(3, shortEdge * 0.003)));
          var angleStep = (Math.PI * 2) / beadCount;
          var beadRadius = Math.max(1, ringWidth * (0.2 + rng() * 0.4));
          for (var b = 0; b < beadCount; b++) {
            if (rng() > pointillismStrength * 1.2) continue;
            var theta = b * angleStep + (rng() * 0.01);
            var rOffset = (rng() - 0.5) * ringWidth * 0.3;
            var px = vortexCX + (currentR - ringWidth / 2 + rOffset) * Math.cos(theta);
            var py = vortexCY + (currentR - ringWidth / 2 + rOffset) * Math.sin(theta);
            ctx.beginPath();
            ctx.fillStyle = getColour();
            ctx.arc(px, py, beadRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Dual-colour radial tick ring
          var tickCount = Math.floor(Math.PI * 2 * currentR / (shortEdge * 0.012));
          var tickAngleStep = (Math.PI * 2) / tickCount;
          var innerR = currentR - ringWidth;
          var outerR = currentR;
          for (var t = 0; t < tickCount; t++) {
            var tickAngle = t * tickAngleStep;
            ctx.beginPath();
            ctx.strokeStyle = getColour();
            ctx.lineWidth = Math.max(1.5, shortEdge * 0.0015);
            ctx.moveTo(vortexCX + innerR * Math.cos(tickAngle), vortexCY + innerR * Math.sin(tickAngle));
            ctx.lineTo(vortexCX + outerR * Math.cos(tickAngle), vortexCY + outerR * Math.sin(tickAngle));
            ctx.stroke();
          }
        }
        currentR -= ringWidth;
      }

      // 3. Central core mini-circle.
      ctx.beginPath();
      ctx.arc(vortexCX, vortexCY, maxBaseRadius * 0.04, 0, Math.PI * 2);
      ctx.fillStyle = getColour();
      ctx.fill();
      ctx.strokeStyle = bg;
      ctx.lineWidth = maxBaseRadius * 0.01;
      ctx.stroke();

      ctx.restore();

      // 4. Paper noise texture overlay (original formula, deterministic).
      if (paperNoiseStr > 0) {
        // Strip-wise (256 rows at a time) with the identical per-pixel
        // formula via the global index: a full-frame ImageData at
        // 4096x4096 is a 64MB array on top of the 64MB canvas (iOS).
        var stripH = 256;
        for (var y0 = 0; y0 < h; y0 += stripH) {
          var rows = Math.min(stripH, h - y0);
          var noiseData = ctx.getImageData(0, y0, w, rows);
          var data = noiseData.data;
          var baseIdx = y0 * w * 4;
          for (var j = 0; j < data.length; j += 4) {
            var idx = baseIdx + j;
            var randNoise = (Math.sin(idx * 0.0001) * 43758.5453) % 1;
            var noiseFactor = (randNoise - 0.5) * paperNoiseStr * 0.45;
            data[j] = Math.min(255, Math.max(0, data[j] + noiseFactor));
            data[j + 1] = Math.min(255, Math.max(0, data[j + 1] + noiseFactor));
            data[j + 2] = Math.min(255, Math.max(0, data[j + 2] + noiseFactor));
          }
          ctx.putImageData(noiseData, 0, y0);
          noiseData = null; data = null;
        }
      }

      return {
        density: density,
        // Vortex disc diameter as % of canvas: 2 * 0.48 * scale.
        discPercent: 96 * vortexScale,
        pattern: 'Vortex Lines',
        paletteName: paletteName,
        coloursUsed: used,
        traitList: [
          { name: 'Density', value: Math.round(density) },
          { name: 'Palette', value: paletteName },
          { name: 'Disc %', value: Math.round(96 * vortexScale) + '%' },
          { name: 'Stripe Angle', value: Math.round(angle) + '°' }
        ]
      };
    }
  };
})();
