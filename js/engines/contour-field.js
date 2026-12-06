// Contour Field — pure art engine extracted from contour_field_engine.html
// Original: SVG path generation (makeField). Adapted to synchronous Canvas2D
// drawing on a width x height canvas. No UI, no DOM, no downloads.
// Aspect: contour radii are elliptical (sx from width, sy from height),
// centres/extents use w and h separately; stroke scale is area-based.
(function () {
  'use strict';

  // Original internal palettes (A30), kept only as fallback when no external
  // palette is supplied. First colour was the background in the original.
  var PALETTES = [
    ["Atelier",["#EDEAE2","#F8F7F4","#4B413A","#708DAF","#B17B60","#DCC379"]],
    ["Harbor Mist",["#2F3A45","#6A7C89","#CED4D9","#4F594A","#A4584A","#E1D8C9"]],
    ["Spice Route",["#EAE2D6","#54463A","#DDA64A","#B4543E","#7C9A7F","#F4F0E9"]],
    ["Nocturne",["#1F222B","#2C364F","#5B697A","#DDE2E7","#674B59"]],
    ["Quarry",["#D9D7D3","#F3F3F2","#8C8C8C","#414141","#C6A48D","#8FA39A"]],
    ["ESOR",["#495251","#6E7774","#B1374A","#D16371","#E9C8C1","#F2E9E7"]],
    ["Earthenware",["#F0EBE0","#FBF8F3","#493D34","#745A6A","#C27352","#8F9274"]],
    ["Night Market",["#21293B","#5D7593","#DDAF41","#AA5441","#5A483B","#EAE3D9"]],
    ["Forest Floor",["#2E3A33","#546D5D","#9BAA9E","#8E423A","#EDECE7"]],
    ["Stonewash",["#EAE5D8","#F6F4EE","#4D627B","#A59CB1","#51453F","#F0C4AC"]],
    ["Midnight Study",["#2B2523","#7B383F","#3E5641","#6D635C","#EFEAE2"]],
    ["Coastal Fog",["#E4E0D8","#F7F5F1","#5F554C","#8AAEA9","#9BB0C7"]],
    ["Burnt Sienna",["#6B3B2F","#4A4543","#C06C59","#EED8CD","#F3EFEA"]],
    ["Winter Pine",["#24312A","#4A6055","#D6B05D","#594A42","#EAE6DA"]],
    ["Faded Tapestry",["#E8E1D3","#51483D","#C99FA3","#9FA8C7","#7C8B7A"]],
    ["Hearthside",["#423E3B","#756F6C","#B95F44","#C9A85A","#EDE7DF"]],
    ["Misty Morning",["#E9EAEB","#F7F7F8","#464C59","#B8C4D0","#C1BBD4"]],
    ["Old Library",["#202533","#4D4038","#8A3B45","#3C6A5A","#B08C4A","#E4DCD0"]],
    ["Botanist",["#E8E1D3","#5B472E","#5E694A","#9FAA90","#F5F2EC"]],
    ["City Rain",["#292D33","#1E2024","#525A65","#D9C378","#D6D9DC"]],
    ["Sandstone & Shale",["#EAE4D7","#F4F1EA","#5A5954","#6B584C","#9EB2BF","#D1A38B"]],
    ["Deep Harbor",["#253840","#3E535C","#939CA1","#B24C41","#CED6DA","#4A433F"]],
    ["Vineyard",["#5C3740","#7A6C5F","#EDE8DE","#8D835C","#D4AFB6"]],
    ["Charcoal & Ochre",["#222224","#3A3A3D","#5F5F61","#D1D1D1","#E4B43B"]],
    ["Worn Leather",["#EBE4D9","#4F3F2F","#7A6652","#F6F3ED","#6E807C","#A4B4C4"]],
    ["Smoked Paprika",["#332E2D","#8C4334","#CC6E4F","#7A6F68","#EAE4DE"]],
    ["Iron & Ivy",["#2D3234","#315444","#9BA99F","#5A524C","#D4D6D5"]],
    ["North Sea",["#283C48","#5B788A","#8A98A1","#DBCFBB","#F0F2F3"]],
    ["Dried Flowers",["#F1ECE2","#FAF8F5","#B19CA8","#A9B0A3","#D4BF7D","#554B40"]],
    ["Scribe's Desk",["#4A3F35","#3B516F","#E9E3D8","#793D44","#777068"]]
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
  // Original accent rule: red/rust tones prioritised when present.
  function isRed(hex) {
    var c = rgb(hex);
    return c[0] > 100 && c[0] > c[1] * 1.23 && c[0] > c[2] * 1.15;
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
  window.GenesisEngines['contour-field'] = {
    id: 'contour-field',
    name: 'Contour Field',
    supportsExternalPalette: true,
    // Original has no named Density parameter and no disc: do not fake either.
    traits: { density: false, disc: false },

    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var w = width, h = height;
      var bg, ink, paletteName;

      if (options.palette && options.palette.length) {
        // External palette (GENARTLAB palette adjustment): darkest colour
        // is the ground when the palette has a genuinely dark colour
        // (preserving the original dark-ground palettes); otherwise the
        // lightest colour is the ground. Every other colour is ink.
        var sorted = options.palette.slice().sort(function (a, b) {
          return luminance(b) - luminance(a);
        });
        var darkest = sorted[sorted.length - 1];
        bg = luminance(darkest) < 64 ? darkest : sorted[0];
        ink = sorted.filter(function (c) { return c !== bg; });
        // Repeated palette slots (Matte/Pastel) may leave another copy of
        // the ground colour in ink; that is intentional weighting.
        if (!ink.length) ink = [bg];
        paletteName = options.paletteName || null;
      } else {
        var pal = rng.pick(PALETTES);
        bg = pal[1][0];               // original: first colour = background
        ink = pal[1].slice(1);
        paletteName = pal[0];
      }

      var used = [];
      function note(colour) { if (used.indexOf(colour) === -1) used.push(colour); }
      note(bg);

      var reds = ink.filter(isRed);
      var accent = reds.length ? rng.pick(reds) : rng.pick(ink);

      // Guarantee every ink colour appears visibly: the first main paths
      // cycle through a shuffled queue of all ink colours; after that the
      // original random pick / accent cadence takes over.
      var queue = shuffled(rng, ink);

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Stroke widths were 1.1-3.2px on a 900-1600px SVG that was then
      // scaled for PNG export, so scale them with canvas size.
      var sw = Math.sqrt(w * h) / 1000; // area scale; = size/1000 at 1:1

      // Main contour field (original makeField, first system).
      var n = rng.int(38, 67); // original: floor(rand(38,68))
      var cx = rng.range(w * 0.24, w * 0.76);
      var cy = rng.range(h * 0.22, h * 0.78);
      var sx = rng.range(w * 0.12, w * 0.28);
      var sy = rng.range(h * 0.10, h * 0.24);
      var rot = rng.range(-1.2, 1.2);
      var phase = rng.range(0, Math.PI * 2);
      var warp = rng.range(0.04, 0.18);
      var cosRot = Math.cos(rot), sinRot = Math.sin(rot);

      for (var j = 0; j < n; j++) {
        var t = j / (n - 1), steps = 180;
        ctx.beginPath();
        for (var i = 0; i <= steps; i++) {
          var u = i / steps * Math.PI * 2;
          // NOTE: original re-rolled rand(2.5,4.8) and the bend amount for
          // every point; preserved faithfully (now from rng).
          var base = 1 + t * 2.3;
          var ripple = 1 + warp * Math.sin(u * rng.range(2.5, 4.8) + phase + j * 0.12)
                         + 0.045 * Math.sin(u * 7 - phase);
          var x = Math.cos(u) * sx * base * ripple;
          var y = Math.sin(u) * sy * base * ripple;
          var bend = Math.sin(u * 2 + phase) * rng.range(0.015, 0.08) * Math.sqrt(w * h);
          x += bend * Math.cos(u * 1.3);
          y += bend * Math.sin(u * 1.1);
          var xx = cx + x * cosRot - y * sinRot;
          var yy = cy + x * sinRot + y * cosRot;
          if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
        }
        var colour;
        if (queue.length) colour = queue.shift();
        else colour = (j % Math.floor(rng.range(7, 13)) === 0) ? accent : rng.pick(ink);
        note(colour);
        ctx.strokeStyle = colour;
        ctx.lineWidth = rng.range(1.1, 3.2) * sw;
        ctx.globalAlpha = rng.range(0.62, 0.96);
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Secondary drifting contour system (original second system).
      var cx2 = rng.range(w * 0.08, w * 0.92);
      var cy2 = rng.range(h * 0.08, h * 0.92);
      var rx = rng.range(w * 0.08, w * 0.18);
      var ry = rng.range(h * 0.06, h * 0.16);
      // Original loop condition re-rolled floor(rand(10,22)) each iteration.
      for (var j2 = 0; j2 < Math.floor(rng.range(10, 22)); j2++) {
        var steps2 = 240, rad = 1 + j2 * 0.075;
        ctx.beginPath();
        for (var i2 = 0; i2 <= steps2; i2++) {
          var a = i2 / steps2 * Math.PI * 2;
          var r = rad * (1 + 0.13 * Math.sin(a * 3 + phase) + 0.05 * Math.cos(a * 8 + j2));
          var x2 = cx2 + Math.cos(a) * rx * r;
          var y2 = cy2 + Math.sin(a) * ry * r;
          if (i2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
        }
        var colour2 = (j2 % 6 === 0) ? accent : rng.pick(ink);
        note(colour2);
        ctx.strokeStyle = colour2;
        ctx.lineWidth = rng.range(1, 2.5) * sw;
        ctx.globalAlpha = rng.range(0.45, 0.82);
        ctx.lineCap = 'butt'; // original SVG default for this system
        ctx.stroke();
      }

      // Small solid accent bars interrupting the line field.
      // Original loop condition re-rolled floor(rand(3,8)) each iteration.
      ctx.globalAlpha = 1;
      ctx.strokeStyle = accent;
      note(accent);
      ctx.lineCap = 'square';
      for (var m = 0; m < Math.floor(rng.range(3, 8)); m++) {
        var mx = rng.range(w * 0.05, w * 0.95);
        var my = rng.range(h * 0.05, h * 0.95);
        var len = rng.range(Math.sqrt(w * h) * 0.012, Math.sqrt(w * h) * 0.045);
        ctx.lineWidth = rng.range(4, 10) * sw;
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx + len, my + rng.range(-5, 5) * sw);
        ctx.stroke();
      }

      ctx.restore();

      return {
        density: null,
        discPercent: null,
        pattern: 'Contour Field',
        paletteName: paletteName,
        coloursUsed: used,
        traitList: [
          { name: 'Contours', value: n },
          { name: 'Palette', value: paletteName },
          { name: 'Warp', value: Number(warp.toFixed(2)) },
          { name: 'Rotation', value: Math.round(rot * 180 / Math.PI) + '°' }
        ]
      };
    }
  };
})();
