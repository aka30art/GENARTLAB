// SPHERA — op-art sphere-grid engine for GENARTLAB (17 Dec 2026).
//
// Built from the user's reference image (sent with no text, the chat's
// "create an engine with this as reference" pattern): a print/poster grid of
// tangent spheres on a dark ground, four-point star gaps between them, each
// sphere built from offset concentric crescent arcs in a chromatic sequence
// (red-orange-yellow-white in the reference) so the disc glows like a lit
// 3D ball, a stack of white lens "eyes" along the light axis, a coloured
// crescent rim, half-discs cropped by the frame, and the highlight direction
// waving through the field — top rows lit from below, middle rows from the
// side, bottom rows from above. Original system, visual language only —
// nothing traced or copied.
//
// Construction: every sphere is a stack of filled circles internally tangent
// at the highlight pole (radius shrinks exactly as fast as the centre walks
// toward the light), so the chromatic bands are thick crescents on the
// shadow side and converge to nothing at the highlight pole, ending in a
// large pale core that nearly touches the rim — the reference's glowing
// ball. A stack of lens/vesica eyes in the core colour sits along the axis
// on the shadow side of the core, separated by the arc bands. The rim is a
// full disc in the most saturated mid colour, shifted a touch shadow-ward
// so it shows as a crescent. The light direction is a smooth seeded field
// over the grid (wave, radial, vortex, checker...), never random per disc.
//
// Distinct from RETINAL (one continuous domain-warped scalar field, per-pixel
// analytic edges — no discrete objects), GENESIS (flat hard-edged pattern
// field re-coloured inside one disc), SPECTRA (a scene seen through a
// refractive optic), VELUM (translucent gradient veils), RONDA (flat
// Bauhaus disc posters, explicitly no 3D shading), ORBITAL (celestial
// plates; its spheres are individual planets, not a tangent field) and
// LUNAR GRID (flat eclipse discs, one crescent each, no arc stack, no core,
// no eyes). SPHERA is a field of identical tangent spheres whose only
// variation is the light field rolling through them.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): the grid extends
// past all four edges at every aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4,
// 7:5, 5:7), edge spheres cropped by the frame, uniform scale from the
// short edge, circles true, nothing stretched. Palette roles: darkest
// colour = star-gap ground, three mids ordered by luminance = the chromatic
// arc sequence (pure colours kept as whole bands, mixes between), lightest
// = glowing core and lens eyes, most saturated mid = crescent rim. Rare
// Inverted state (~5%): light ground, sequence reversed, dark core.
// Printer's colour key overlaid bottom-right, ±2-level mono print grain.
//
// Families (12): Wave Field, Radial Sun, Diagonal Drift, Hex Pack,
// Offset Rows, Giant Orbs, Dense Field, Checker Poles, Vortex,
// Eclipse Rim, Twin Axis, Breathing Scale.
// Traits (exactly 4): Family, Palette, Light (field + base angle, rare
// Inverted), Spheres (real counted spheres drawn + arc layers).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'wave-field', name: 'Wave Field' },
    { id: 'radial-sun', name: 'Radial Sun' },
    { id: 'diagonal-drift', name: 'Diagonal Drift' },
    { id: 'hex-pack', name: 'Hex Pack' },
    { id: 'offset-rows', name: 'Offset Rows' },
    { id: 'giant-orbs', name: 'Giant Orbs' },
    { id: 'dense-field', name: 'Dense Field' },
    { id: 'checker-poles', name: 'Checker Poles' },
    { id: 'vortex', name: 'Vortex' },
    { id: 'eclipse-rim', name: 'Eclipse Rim' },
    { id: 'twin-axis', name: 'Twin Axis' },
    { id: 'breathing-scale', name: 'Breathing Scale' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }
  function mixHex(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b), out = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * t); out += ('0' + v.toString(16)).slice(-2); }
    return out;
  }

  /* ---------- print grain (bounded strips) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(8388608 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } } }
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#14201c', '#d71e14', '#f06e0a', '#fabe14', '#faf6eb'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* palette roles */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var inverted = rng() < 0.05;
    var ground = inverted ? byL[4].hex : byL[0].hex;
    var core = inverted ? byL[0].hex : byL[4].hex;
    var mids = inverted ? [byL[3].hex, byL[2].hex, byL[1].hex] : [byL[1].hex, byL[2].hex, byL[3].hex];
    var rim = byL.slice(1, 4).sort(function (a, b) { return b.s - a.s; })[0].hex;
    var ink = byL[0].hex;

    /* chromatic arc sequence: pure palette colours kept as whole bands,
       mixes between them, ending in the pure core colour */
    function buildSequence(n) {
      var stops = [mids[0], mids[1], mids[2], core], seq = [], k;
      for (k = 0; k <= n; k++) {
        var t = Math.pow(k / n, 1.35), x = t * (stops.length - 1);
        var si = Math.min(Math.floor(x), stops.length - 2), f = x - si;
        // snap to the pure stop colour when close, so every palette colour
        // appears as a full band, not only as a mix
        if (f < 0.3) seq.push(stops[si]);
        else if (f > 0.7) seq.push(stops[si + 1]);
        else seq.push(mixHex(stops[si], stops[si + 1], f));
      }
      seq[0] = mids[0]; seq[n] = core;
      return seq;
    }

    /* family parameters */
    var P = {
      'wave-field':      { pitch: [0.25, 0.29], arcs: [9, 11], eyes: 1,    rimW: 0.05, gap: 1.03 },
      'radial-sun':      { pitch: [0.24, 0.28], arcs: [9, 11], eyes: 1,    rimW: 0.05, gap: 1.03 },
      'diagonal-drift':  { pitch: [0.24, 0.28], arcs: [8, 10], eyes: 1,    rimW: 0.045,  gap: 1.03 },
      'hex-pack':        { pitch: [0.23, 0.27], arcs: [9, 11], eyes: 0.85, rimW: 0.05, gap: 1.03 },
      'offset-rows':     { pitch: [0.25, 0.29], arcs: [8, 10], eyes: 1,    rimW: 0.045,  gap: 1.03 },
      'giant-orbs':      { pitch: [0.48, 0.58], arcs: [11, 13], eyes: 1.15, rimW: 0.04, gap: 1.03 },
      'dense-field':     { pitch: [0.145, 0.17], arcs: [6, 8], eyes: 0.55, rimW: 0.06, gap: 1.03 },
      'checker-poles':   { pitch: [0.25, 0.29], arcs: [8, 10], eyes: 1,    rimW: 0.05, gap: 1.03 },
      'vortex':          { pitch: [0.24, 0.28], arcs: [9, 11], eyes: 1,    rimW: 0.05, gap: 1.03 },
      'eclipse-rim':     { pitch: [0.26, 0.3],  arcs: [5, 7],  eyes: 0.7,  rimW: 0.13,  gap: 1.015 },
      'twin-axis':       { pitch: [0.25, 0.29], arcs: [9, 11], eyes: 1,    rimW: 0.05, gap: 1.03 },
      'breathing-scale': { pitch: [0.25, 0.29], arcs: [8, 10], eyes: 0.9,  rimW: 0.045,  gap: 1.03 }
    }[fam.id];
    var pitch = rng.range(P.pitch[0], P.pitch[1]);
    var arcs = rng.int(P.arcs[0], P.arcs[1]);
    var seq = buildSequence(arcs);
    var baseAng = rng.range(0, TAU);
    var phase = rng.range(0, TAU);
    var waveFreq = rng.range(2.2, 3.4);
    var inward = rng() < 0.5;
    var coreR = fam.id === 'eclipse-rim' ? rng.range(0.4, 0.46) : rng.range(0.45, 0.52);
    var rot = (fam.id === 'diagonal-drift' || fam.id === 'vortex') ? rng.range(-0.09, 0.09) : 0;
    var ox = rng.range(-0.3, 0.3) * pitch, oy = rng.range(-0.3, 0.3) * pitch;
    var lightName = {
      'wave-field': 'Wave', 'radial-sun': inward ? 'Radial In' : 'Radial Out',
      'diagonal-drift': 'Diagonal', 'hex-pack': 'Wave', 'offset-rows': 'Alternating',
      'giant-orbs': 'Wave', 'dense-field': 'Wave', 'checker-poles': 'Checker',
      'vortex': 'Vortex', 'eclipse-rim': 'Radial In', 'twin-axis': 'Mirrored',
      'breathing-scale': 'Diagonal Wave'
    }[fam.id];

    var cosr = Math.abs(Math.cos(rot)), sinr = Math.abs(Math.sin(rot));
    var ex = (W / 2 * cosr + H / 2 * sinr) / S + pitch;
    var ey = (W / 2 * sinr + H / 2 * cosr) / S + pitch;

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(S, S); ctx.rotate(rot);

    /* light direction field: smooth over the grid, seeded */
    function lightAng(x, y, col, row) {
      switch (fam.id) {
        case 'radial-sun': return Math.atan2(y, x) + (inward ? PI : 0);
        case 'eclipse-rim': return Math.atan2(y, x) + PI;
        case 'vortex': return Math.atan2(y, x) + PI / 2;
        case 'diagonal-drift': return baseAng + (x + y) * waveFreq * 0.55;
        case 'hex-pack': return baseAng + Math.sin(x * waveFreq + phase) * 1.8;
        case 'offset-rows': return baseAng + ((row % 2 + 2) % 2 ? PI : 0) + Math.sin(y * 1.4 + phase) * 0.35;
        case 'checker-poles': return baseAng + (((col + row) % 2 + 2) % 2) * PI;
        case 'twin-axis': return baseAng + (x < 0 ? -1 : 1) * (0.7 + Math.abs(x) * 0.9) + Math.sin(y * waveFreq * 0.7 + phase) * 0.5;
        case 'breathing-scale': return baseAng + Math.sin((x - y) * waveFreq * 0.6 + phase) * 1.7;
        default: return baseAng + Math.sin(y * waveFreq + phase) * 1.9; // wave-field, giant-orbs, dense-field
      }
    }

    var count = 0;
    function sphere(cx, cy, R, ang) {
      var hx = Math.cos(ang), hy = Math.sin(ang), px = -hy, py = hx;
      var inner = R * (1 - P.rimW);
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
      /* crescent rim: full disc shifted shadow-ward */
      ctx.fillStyle = rim;
      ctx.beginPath(); ctx.arc(cx - hx * R * P.rimW * 0.9, cy - hy * R * P.rimW * 0.9, R, 0, TAU); ctx.fill();
      /* arc stack: circles internally tangent at the highlight pole */
      var walk = inner - coreR * R;
      for (var k = 0; k <= arcs; k++) {
        var t = k / arcs;
        var r = inner - walk * t, o = walk * t;
        ctx.fillStyle = seq[k];
        ctx.beginPath(); ctx.arc(cx + hx * o, cy + hy * o, r, 0, TAU); ctx.fill();
      }
      /* lens eyes along the axis, shadow side of the core */
      if (P.eyes > 0) {
        var nEyes = 6;
        ctx.fillStyle = core;
        for (var e = 0; e < nEyes; e++) {
          var et = e / (nEyes - 1);
          var along = R * (-0.5 + 0.55 * et) * P.eyes;
          var halfw = R * (0.3 + 0.24 * et) * P.eyes;
          var bulge = R * 0.072;
          ctx.beginPath();
          ctx.ellipse(cx + hx * along, cy + hy * along, bulge, halfw, ang, 0, TAU);
          ctx.fill();
        }
        /* arc boundaries redrawn over the eye stack, so the lenses are
           separated by the chromatic bands as in the reference */
        for (var b = Math.max(1, arcs - 5); b < arcs; b++) {
          var bt = b / arcs;
          ctx.strokeStyle = seq[b]; ctx.lineWidth = R * 0.017;
          ctx.beginPath(); ctx.arc(cx + hx * walk * bt, cy + hy * walk * bt, inner - walk * bt, 0, TAU); ctx.stroke();
        }
        ctx.fillStyle = core;
        /* core again over the nearest eyes, so the stack dives into the glow */
        ctx.beginPath(); ctx.arc(cx + hx * walk, cy + hy * walk, coreR * R, 0, TAU); ctx.fill();
      }
      ctx.restore();
      count++;
    }

    var hex = fam.id === 'hex-pack';
    var rowStep = hex ? pitch * 0.8660254 : pitch;
    var cols = Math.ceil((ex * 2) / pitch) + 2, rows = Math.ceil((ey * 2) / rowStep) + 2;
    for (j = 0; j < rows; j++) {
      for (i = 0; i < cols; i++) {
        var x = -ex + ox + i * pitch, y = -ey + oy + j * rowStep;
        if (hex && j % 2) x += pitch / 2;
        if (fam.id === 'offset-rows' && j % 2) x += pitch / 2;
        var R = pitch / 2 * P.gap;
        if (fam.id === 'breathing-scale') {
          R *= 0.86 + 0.22 * (0.5 + 0.5 * Math.sin(x * waveFreq + phase) * Math.cos(y * waveFreq * 0.8 - phase));
        }
        sphere(x, y, R, lightAng(x, y, i, j));
      }
    }

    ctx.restore();

    /* printer's colour key, bottom-right, over the artwork */
    var swW = S * 0.026, swH = Math.max(3, S * 0.015);
    var kx = W - S * 0.018 - swW * 5, ky = H - S * 0.018 - swH;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.28;
    ctx.fillRect(Math.round(kx) + S * 0.004, Math.round(ky) + S * 0.005, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    byL.forEach(function (c, q) { ctx.fillStyle = c.hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);
    ctx.globalAlpha = 1;

    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));

    var deg = Math.round(((baseAng * 180 / PI) % 360 + 360) % 360);
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Light', value: lightName + ' · ' + deg + '°' + (inverted ? ' · Inverted' : '') },
        { name: 'Spheres', value: count + ' Spheres · ' + arcs + ' Arcs' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['sphera'] = {
    id: 'sphera', name: 'SPHERA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
