// TUNNEL — eccentric contour-tunnel engine for GENARTLAB (17 Dec 2026).
//
// Built from the user's four reference images (sent with no text, the chat's
// "create an engine with this as reference" pattern): one large op-art form
// built from many nested outlines of the same shape, each successive contour
// shrunk geometrically toward an eccentric focal point, so the bands compress
// on the focus side and expand on the far side and the flat poster form reads
// as a tunnel/vortex with real depth. Black bands separated by thin white
// lines, one saturated accent core sitting at the focus, flat saturated
// ground. Reference shapes: ellipse with oval core, pentagon-house with the
// core disc at its apex, rounded square with rounded-square core, capsule
// with disc core near the top. Original system, visual language only —
// nothing traced or copied.
//
// Construction: the outer boundary is sampled by polar angle (every family
// shape is star-convex), then each contour is the same boundary scaled about
// the focus point by a geometric progression, so band thickness thins toward
// the core everywhere and thins fastest on the side the focus leans to.
// Disc-core families blend the innermost contours from the scaled shape into
// a true circle around the focus. One full ring band plus the outer rim carry
// the fifth palette colour, so all five colours are in the artwork itself.
// Bands are the darkest colour darkened toward black (near-black on any
// palette, pure darkest returning as the innermost band); echo contours of
// the same shape ripple out through the ground to the frame edges.
// Rare Negative state (~5%): light bands, dark lines, dark ground.
//
// Distinct from RETINAL (continuous domain-warped field, no discrete form),
// GENESIS (flat pattern field re-coloured inside one disc), SPHERA (field of
// tangent spheres), RONDA (flat Bauhaus disc posters) and ORBITAL (celestial
// plates). TUNNEL is a single eccentric contour tunnel — one form, one focus.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): the form is scaled
// to crop at the frame edges at every aspect ratio (1:1, 16:9, 9:16, 4:3,
// 3:4, 7:5, 5:7), ground showing only as corners / one cropped side, the
// focus and core always inside the frame. Form proportions adapt to the
// frame (a wide frame gets a wide form) — that is the poster's own shape,
// not stretching; disc cores stay true circles. Palette roles: darkest =
// bands, lightest = lines, most saturated mid = ground, most contrasting
// remaining mid = core, last mid = ring band + rim. Printer's colour key
// bottom-right, ±2-level mono print grain.
//
// Families (12): Ellipse Tunnel, Pentagon House, Rounded Square, Capsule,
// Triangle Peak, Hexagon, Arch, Teardrop, Diamond, Twin Focus,
// Spiral Focus, Corner Vortex.
// Traits (exactly 4): Family, Palette, Focus (direction + eccentricity,
// rare Negative), Bands (real contour count + core size).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'ellipse-tunnel', name: 'Ellipse Tunnel' },
    { id: 'pentagon-house', name: 'Pentagon House' },
    { id: 'rounded-square', name: 'Rounded Square' },
    { id: 'capsule', name: 'Capsule' },
    { id: 'triangle-peak', name: 'Triangle Peak' },
    { id: 'hexagon', name: 'Hexagon' },
    { id: 'arch', name: 'Arch' },
    { id: 'teardrop', name: 'Teardrop' },
    { id: 'diamond', name: 'Diamond' },
    { id: 'twin-focus', name: 'Twin Focus' },
    { id: 'spiral-focus', name: 'Spiral Focus' },
    { id: 'corner-vortex', name: 'Corner Vortex' }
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
  function hue(c) {
    var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]), d = mx - mi;
    if (!d) return 0;
    var h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    return (h * 60 + 360) % 360;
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

  /* ---------- shape boundaries: radius by polar angle ----------
     Shapes live in unit space (half-extents a, b applied later), star-convex
     about the origin. Polygon shapes give vertices; the radius along a ray
     is the nearest segment intersection. */
  function polyRadius(verts, th) {
    var dx = Math.cos(th), dy = Math.sin(th), best = 1e9;
    for (var i = 0; i < verts.length; i++) {
      var p = verts[i], q = verts[(i + 1) % verts.length];
      var ex = q[0] - p[0], ey = q[1] - p[1];
      var den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-9) continue;
      var t = (p[0] * ey - p[1] * ex) / den;
      var u = (p[0] * dy - p[1] * dx) / den;
      if (t > 0 && u >= -0.001 && u <= 1.001 && t < best) best = t;
    }
    return best;
  }
  function shapeRadius(kind, th) {
    var c = Math.cos(th), s = Math.sin(th);
    switch (kind) {
      case 'ellipse': return 1;
      case 'rounded-square': return Math.pow(Math.pow(Math.abs(c), 5) + Math.pow(Math.abs(s), 5), -0.2);
      case 'capsule': { // stadium, long axis vertical in unit space
        var r = 0.62, hh = 0.38; // cap radius, half straight length (unit b = r+hh = 1)
        var ac = Math.abs(c), as = Math.abs(s);
        if (ac > 1e-6) { var ts = r / ac; if (ts * as <= hh) return ts; }
        // cap circle centre (0, hh) in the ray's quadrant
        var bq = -2 * as * hh, cq = hh * hh - r * r;
        return (-bq + Math.sqrt(Math.max(0, bq * bq - 4 * cq))) / 2;
      }
      case 'house': return polyRadius([[0, -1], [0.92, -0.34], [0.92, 1], [-0.92, 1], [-0.92, -0.34]], th);
      case 'triangle': return polyRadius([[0, -1], [0.98, 0.82], [-0.98, 0.82]], th);
      case 'hexagon': return polyRadius([[1, 0], [0.5, 0.866], [-0.5, 0.866], [-1, 0], [-0.5, -0.866], [0.5, -0.866]], th);
      case 'diamond': return polyRadius([[1, 0], [0, 1], [-1, 0], [0, -1]], th);
      case 'arch': { // semicircular top, straight sides, flat base
        if (s < 0) return 1; // upper half: circle (unit)
        var ac2 = Math.abs(c);
        return Math.min(ac2 > 1e-6 ? 1 / ac2 : 1e9, s > 1e-6 ? 1 / s : 1e9);
      }
      case 'teardrop': { // pointed top (radius 1 at the tip), pinched upper
        // flanks, round base: radius modulated by angle
        var u = Math.max(0, -s);
        return 1 - 0.58 * Math.pow(u, 3) * (1 - Math.pow(u, 6));
      }
      default: return 1;
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#0a0a0a', '#e63c14', '#0e8a9e', '#f2b705', '#faf6eb'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* palette roles */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c), h: hue(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var mids = byL.slice(1, 4);
    var groundC = mids.slice().sort(function (a, b) { return b.s - a.s; })[0];
    var rest = mids.filter(function (c) { return c !== groundC; });
    // core: the remaining mid whose hue is farthest from the ground (accent pop)
    var coreC = rest.slice().sort(function (a, b) {
      var da = Math.min(Math.abs(a.h - groundC.h), 360 - Math.abs(a.h - groundC.h)) * 0.35 + a.s * 220 - (a.s < 0.15 ? 90 : 0);
      var db = Math.min(Math.abs(b.h - groundC.h), 360 - Math.abs(b.h - groundC.h)) * 0.35 + b.s * 220 - (b.s < 0.15 ? 90 : 0);
      return db - da;
    })[0];
    var ringC = rest.filter(function (c) { return c !== coreC; })[0];
    var negative = rng() < 0.05;
    // bands read near-black (or near-white in Negative) on any palette: the
    // darkest colour darkened toward black; the pure darkest returns as the
    // innermost band so every palette colour is present unmixed
    var band = negative ? mixHex(byL[4].hex, '#ffffff', 0.45) : mixHex(byL[0].hex, '#000000', 0.66);
    var bandPure = negative ? byL[4].hex : byL[0].hex;
    var line = negative ? byL[0].hex : byL[4].hex;
    var ground = negative ? byL[0].hex : groundC.hex;
    var core = coreC.hex, ring = ringC.hex;
    var ink = byL[0].hex;

    /* family parameters: shape, focus lean, core type, rotation freedom */
    var P = {
      'ellipse-tunnel': { shape: 'ellipse', lean: [0.34, 0.52], coreType: 'oval', rot: 'free', bands: [36, 46] },
      'pentagon-house': { shape: 'house', lean: [0.68, 0.8], coreType: 'disc', rot: 'upright', bands: [36, 46], leanDir: -PI / 2 },
      'rounded-square': { shape: 'rounded-square', lean: [0.4, 0.58], coreType: 'shape', rot: 'free', bands: [36, 46] },
      'capsule': { shape: 'capsule', lean: [0.42, 0.58], coreType: 'disc', rot: 'upright', bands: [38, 48], leanDir: -PI / 2 },
      'triangle-peak': { shape: 'triangle', lean: [0.55, 0.7], coreType: 'disc', rot: 'upright', bands: [34, 44], leanDir: -PI / 2 },
      'hexagon': { shape: 'hexagon', lean: [0.42, 0.6], coreType: 'shape', rot: 'free', bands: [36, 46] },
      'arch': { shape: 'arch', lean: [0.5, 0.66], coreType: 'disc', rot: 'upright', bands: [48, 58], leanDir: -PI / 2 },
      'teardrop': { shape: 'teardrop', lean: [0.55, 0.72], coreType: 'disc', rot: 'upright', bands: [36, 46], leanDir: -PI / 2 },
      'diamond': { shape: 'diamond', lean: [0.45, 0.62], coreType: 'shape', rot: 'free', bands: [36, 46] },
      'twin-focus': { shape: 'ellipse', lean: [0.3, 0.45], coreType: 'disc', rot: 'none', bands: [32, 40] },
      'spiral-focus': { shape: 'ellipse', lean: [0.3, 0.45], coreType: 'disc', rot: 'free', bands: [46, 56] },
      'corner-vortex': { shape: 'rounded-square', lean: [0.55, 0.72], coreType: 'disc', rot: 'free', bands: [38, 48] }
    }[fam.id];

    var bands = rng.int(P.bands[0], P.bands[1]);
    var lean = rng.range(P.lean[0], P.lean[1]);
    var leanAng = P.leanDir !== undefined ? P.leanDir + rng.range(-0.16, 0.16) : rng.range(0, TAU);
    var rot = P.rot === 'free' ? rng.range(0, TAU) : P.rot === 'upright' ? rng.range(-0.14, 0.14) : 0;
    if (fam.id === 'rounded-square' || fam.id === 'hexagon' || fam.id === 'diamond') {
      var rm = ((rot % (PI / 2)) + PI / 2) % (PI / 2);
      if (rm < 0.24 || rm > PI / 2 - 0.24) rot += 0.32; // keep ground in the corners
    }
    var coreScale = rng.range(0.085, 0.12);       // core size vs form half-extent
    var ringAt = rng.int(Math.floor(bands * 0.35), Math.floor(bands * 0.65));
    var spiralTurns = rng.range(0.7, 1.3) * (rng() < 0.5 ? -1 : 1);
    var groundSide = rng.int(0, 3);              // which side keeps a ground strip

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);

    var N = 360;
    // one tunnel: centre (cx,cy), half-extents (a,b), rotation, focus lean
    function tunnel(cx, cy, a, b, rotA, leanA, leanAmt, shape, coreType) {
      var fx = Math.cos(leanA) * leanAmt * a, fy = Math.sin(leanA) * leanAmt * b;
      var outer = [], corePts = [], k, th;
      var coreR = S * (0.05 + coreScale * 0.28);
      for (k = 0; k < N; k++) {
        th = k / N * TAU;
        var r = shapeRadius(shape, th);
        outer.push([Math.cos(th) * r * a, Math.sin(th) * r * b]);
        if (coreType === 'disc') corePts.push([fx + Math.cos(th) * coreR, fy + Math.sin(th) * coreR]);
        else if (coreType === 'oval') corePts.push([fx + Math.cos(th) * coreR * 0.82, fy + Math.sin(th) * coreR * 1.12]);
        else { var rc = shapeRadius(shape, th); corePts.push([fx + Math.cos(th) * rc * coreR * 1.18, fy + Math.sin(th) * rc * coreR * 1.18]); }
      }
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rotA);
      var lineW = Math.max(1, S * 0.0046);
      /* echo contours rippling out into the ground, so the design reaches
         every edge even where a pointed form leaves corner ground */
      var echoCol = negative ? ring : line; // in Negative, line == ground, so echoes take the ring colour
      var echoTint = mixHex(ground, echoCol, negative ? 0.3 : 0.2);
      for (var e = 44; e >= 1; e--) {
        var esc = Math.pow(1.024, e);
        ctx.beginPath();
        for (k = 0; k <= N; k++) {
          var eo = outer[k % N];
          var ex2 = eo[0] * esc, ey2 = eo[1] * esc; // echoes scale about the form centre, reaching the corners
          if (k === 0) ctx.moveTo(ex2, ey2); else ctx.lineTo(ex2, ey2);
        }
        ctx.closePath();
        if (e <= 18) { ctx.fillStyle = e % 2 ? echoTint : ground; ctx.fill(); }
        ctx.strokeStyle = echoCol; ctx.globalAlpha = 0.6; ctx.lineWidth = lineW;
        ctx.stroke(); ctx.globalAlpha = 1;
      }
      for (var bi = 0; bi <= bands; bi++) {
        var t = bi / bands;                       // 0 outer -> 1 core
        var sEnd = clamp(coreR / (Math.min(a, b) * 0.95), 0.035, 0.22);
        var sc = Math.pow(sEnd, Math.pow(t, 1.12)); // geometric shrink about focus
        // blend scaled-shape contour into the core shape near the centre
        var blend = coreType === 'shape' ? 0 : clamp((t - 0.55) / 0.45, 0, 1);
        blend = blend * blend * (3 - 2 * blend);
        var cfx = fx, cfy = fy;
        if (fam.id === 'spiral-focus') { // focus itself spirals as contours shrink
          var sa = spiralTurns * TAU * t, sr = leanAmt * (1 - t * 0.55);
          cfx = Math.cos(leanA + sa) * sr * a; cfy = Math.sin(leanA + sa) * sr * b;
        }
        ctx.beginPath();
        for (k = 0; k <= N; k++) {
          var o = outer[k % N], cp = corePts[k % N];
          var px = cfx + (o[0] - fx) * sc, py = cfy + (o[1] - fy) * sc;
          if (blend > 0) { px += (cp[0] - px) * blend; py += (cp[1] - py) * blend; }
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        if (bi === bands) { ctx.fillStyle = core; }
        else if (bi === ringAt) { ctx.fillStyle = ring; }
        else if (bi === bands - 1) { ctx.fillStyle = bandPure; }
        else { ctx.fillStyle = band; }
        ctx.fill();
        ctx.strokeStyle = bi === 0 ? ring : line;
        ctx.lineWidth = bi === 0 ? Math.max(2, S * 0.007) : lineW;
        ctx.stroke();
      }
      ctx.restore();
      return { fx: cx + fx * Math.cos(rotA) - fy * Math.sin(rotA), fy: cy + fx * Math.sin(rotA) + fy * Math.cos(rotA) };
    }

    var aspect = W / H;
    if (fam.id === 'twin-focus') {
      // two tunnels splitting the frame along its long axis, cropped hard
      var horiz = W >= H;
      var a2 = horiz ? W * 0.36 : W * 0.64, b2 = horiz ? H * 0.64 : H * 0.36;
      var off = horiz ? W * 0.3 : H * 0.3;
      tunnel(W / 2 - (horiz ? off : 0), H / 2 - (horiz ? 0 : off), a2, b2, rng.range(-0.2, 0.2), leanAng, lean, 'ellipse', 'disc');
      tunnel(W / 2 + (horiz ? off : 0), H / 2 + (horiz ? 0 : off), a2, b2, rng.range(-0.2, 0.2), leanAng + PI, lean, rng() < 0.5 ? 'rounded-square' : 'ellipse', 'disc');
    } else {
      // Form proportions: frame-adapted shapes take the frame's aspect;
      // upright shapes keep theirs. Then scale so the rotated form crosses
      // every edge, with the focus (and core) placed inside the frame —
      // ground survives in the corners, never as a bare edge strip, and echo
      // contours ripple through that ground to the frame edges.
      var upright = P.rot === 'upright';
      var a = upright ? S * 0.57 : W * 0.57;
      var b = upright ? S * 0.57 : H * 0.57;
      if (fam.id === 'corner-vortex') { a *= 1.15; b *= 1.15; }
      var fx0 = Math.cos(leanAng) * lean * a, fy0 = Math.sin(leanAng) * lean * b;
      var cosr = Math.cos(rot), sinr = Math.sin(rot);
      // exact rotated boundary extents, directional (pointed shapes reach
      // less far toward their point than away from it)
      var exR = 0, exL = 0, exD = 0, exU = 0;
      for (var q = 0; q < 180; q++) {
        var th2 = q / 180 * TAU, rr = shapeRadius(P.shape, th2);
        var px2 = Math.cos(th2) * rr * a, py2 = Math.sin(th2) * rr * b;
        var rx2 = px2 * cosr - py2 * sinr, ry2 = px2 * sinr + py2 * cosr;
        exR = Math.max(exR, rx2); exL = Math.min(exL, rx2);
        exD = Math.max(exD, ry2); exU = Math.min(exU, ry2);
      }
      // focus target inside the frame, seeded around the centre
      var tx = W * rng.range(0.38, 0.62), ty = H * rng.range(0.38, 0.62);
      if (upright) { tx = W * rng.range(0.44, 0.56); ty = H * rng.range(0.24, 0.38); }
      if (fam.id === 'corner-vortex') { tx = W * (rng() < 0.5 ? 0.33 : 0.67); ty = H * (rng() < 0.5 ? 0.33 : 0.67); }
      var k = 1, cx = W / 2, cy = H / 2;
      for (var it = 0; it < 14; it++) {
        var ffx = (fx0 * cosr - fy0 * sinr) * k, ffy = (fx0 * sinr + fy0 * cosr) * k;
        cx = tx - ffx; cy = ty - ffy;
        // boundary must cross every edge with margin, so each edge band
        // contains contour variation, never bare ground or one flat band
        var need = Math.max(
          (cx + W * 0.07) / (-exL * k), (W - cx + W * 0.07) / (exR * k),
          (cy + H * 0.07) / (-exU * k), (H - cy + H * 0.07) / (exD * k));
        if (need <= 1.01 || k > 3.6) break;
        k *= Math.min(need * 1.01, 1.6);
      }
      var ffx2 = (fx0 * cosr - fy0 * sinr) * k, ffy2 = (fx0 * sinr + fy0 * cosr) * k;
      cx = tx - ffx2; cy = ty - ffy2;
      tunnel(cx, cy, a * k, b * k, rot, leanAng, lean, P.shape, P.coreType);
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

    var dirs = ['East', 'South-East', 'South', 'South-West', 'West', 'North-West', 'North', 'North-East'];
    var dirName = dirs[Math.round(((leanAng + rot) / (PI / 4)) % 8 + 8) % 8];
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Focus', value: dirName + ' · ' + Math.round(lean * 100) + '% Eccentric' + (negative ? ' · Negative' : '') },
        { name: 'Bands', value: bands + ' Bands · Core ' + Math.round(coreScale * 100) + '%' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tunnel'] = {
    id: 'tunnel', name: 'TUNNEL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
