// CHAINLIFT — skip-hire yard engine for GENARTLAB (17 Dec 2026).
//
// Built from the user's direction: "highly sophisticated engine based of skip
// hire company" (a Middlesbrough/Teesside skip-hire firm was the reference
// world: yellow skips, chain-lift truck carrying six stacked skips, 2-12 yard
// domestic/builders skips, roll-on roll-off containers, own waste transfer
// yard with sorting/recycling, same-day delivery). This is an ORIGINAL engine
// inspired by the industry, not the company: no name, logo, phone number,
// branding, copied imagery or text anywhere — signage is abstract plates.
//
// The subject is the working yard as a composed poster scene: real skip
// geometry (trapezoidal profile with sloped ends, rolled rim, pressed ribs,
// vertical stiffeners, lifting lugs, skids, oblique top opening with load),
// chain-lift trucks (cab, chassis, hydraulic A-arms, chains landing exactly
// on the lugs, stabilisers, nested stack of six), RoRo containers on hooklift
// subframes, sorting bays with stockpiles, a transfer shed with conveyor and
// excavator, weighbridge, fencing, light masts and an industrial skyline.
// Layered depth (sky strata, skyline, fence, mid yard, hero, cropped
// foreground), one consistent light (upper left, shadows falling right),
// posterised sky bands, concrete slab ground with painted bays, tyre arcs,
// puddles and gravel. Load material is abstracted texture: rubble chunks,
// timber planks, soil, green waste, mixed.
//
// Distinct from SUBURBAN (flat aerial interchange over a housing suburb),
// COLUMN CITY / MONOLITH (abstract column fields), TRIBUNA (one stadium from
// above) and APEX (F1 circuit): CHAINLIFT is ground-level industrial
// machinery and containers in a working yard, one family a top-down yard
// plan. Nothing else in the lab draws vehicles, plant or containers.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): sky strata, skyline,
// fencing and slab ground run past all four edges at every aspect ratio
// (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7), uniform scale from the short edge,
// heroes sized from both half-extents so nothing stretches; portrait ratios
// stack the scene vertically with a cropped foreground skip.
// Palette roles: lightest = sky paper / glass / plates, second-lightest =
// lower sky + concrete light, mid = yard concrete, second-darkest = skyline /
// shed / cab, darkest = ink (outlines, shadows, tyres); most saturated
// usable colour = fleet colour (the skips), second saturated = stripe /
// beacon / signs. Skip colour comes from the palette, never fixed yellow, so
// A30 OG, Blue & White, Blue & Yellow and sports sets all stay coherent.
// Rare Golden Hour (~6%): low sun disc, warm sky, long shadows, mast glow.
// Printer's colour key bottom-right, +-2-level mono print grain.
//
// Families (12): Yard Stacks, Chain-Lift Delivery, Six-Skip Load, RoRo
// Exchange, Sorting Bays, Transfer Station, Builders Row, Size Lineup,
// Excavator Loading, Weighbridge Queue, Dawn Shift, Aerial Yard Plan.
// Traits (exactly 4): Family, Palette, Fleet (real counted skips, trucks and
// machines drawn), Load (dominant load material + mean fullness of the loaded
// skips drawn; Golden Hour appended when it occurs).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'yard-stacks', name: 'Yard Stacks' },
    { id: 'chain-lift-delivery', name: 'Chain-Lift Delivery' },
    { id: 'six-skip-load', name: 'Six-Skip Load' },
    { id: 'roro-exchange', name: 'RoRo Exchange' },
    { id: 'sorting-bays', name: 'Sorting Bays' },
    { id: 'transfer-station', name: 'Transfer Station' },
    { id: 'builders-row', name: 'Builders Row' },
    { id: 'size-lineup', name: 'Size Lineup' },
    { id: 'excavator-loading', name: 'Excavator Loading' },
    { id: 'weighbridge-queue', name: 'Weighbridge Queue' },
    { id: 'dawn-shift', name: 'Dawn Shift' },
    { id: 'aerial-yard-plan', name: 'Aerial Yard Plan' }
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
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#e8e0cc', '#5c6b3c', '#8a9a5b', '#c9b18c', '#33402a'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* ---------- palette roles ---------- */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var ink = byL[0].hex, deep = byL[1].hex, mid = byL[2].hex, soft = byL[3].hex, paper = byL[4].hex;
    // fleet colour: most saturated colour that can carry a skip body against
    // sky and concrete (not near-white, not near-black); second saturated is
    // the stripe/beacon/sign colour. Falls back through the luminance ladder.
    var bySat = cols.slice().sort(function (a, b) { return b.s - a.s; });
    var fleet = null, fleet2 = null;
    for (i = 0; i < bySat.length; i++) {
      if (bySat[i].l > 28 && bySat[i].l < 208) { if (!fleet) fleet = bySat[i].hex; else if (!fleet2 && bySat[i].hex !== fleet) fleet2 = bySat[i].hex; }
    }
    if (!fleet) fleet = mid;
    if (!fleet2) fleet2 = (fleet === deep) ? mid : deep;
    var concrete = mixHex(mid, soft, 0.45), concreteDk = mixHex(mid, deep, 0.4);
    var glass = mixHex(soft, paper, 0.35), steel = mixHex(deep, ink, 0.35);

    /* ---------- seeded state ---------- */
    var golden = rng() < 0.06;
    var dawn = fam.id === 'dawn-shift';
    var lowSun = golden || dawn;
    var flip = rng() < 0.5 ? -1 : 1;              // hero facing
    var warm = rng.range(0, 1);                    // sky warmth within palette
    var counts = { skips: 0, trucks: 0, machines: 0 };
    var loadSum = 0, loadN = 0, loadKinds = {};
    var LOAD_NAMES = { rubble: 'Rubble', timber: 'Timber', soil: 'Soil', green: 'Green Waste', mixed: 'Mixed', aggregate: 'Aggregate', scrap: 'Scrap Metal' };
    function noteLoad(kind, frac) {
      if (!kind || kind === 'empty') return;
      loadSum += frac; loadN++; loadKinds[kind] = (loadKinds[kind] || 0) + 1;
    }
    var ax = W / (2 * S), ay = H / (2 * S);       // half-extents, unit space
    var portrait = ay > ax + 0.05;
    var horizon = -ay * (portrait ? 0.34 : 0.22); // ground line of the far yard
    var heroW = Math.min(ax * 1.66, ay * 2.05);   // hero truck/container width

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = paper; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(S, S);

    /* ---------- small drawing helpers (unit space) ---------- */
    function poly(pts, fill, alpha) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill; ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    function line(x1, y1, x2, y2, col, w, alpha, dash) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.strokeStyle = col; ctx.lineWidth = w;
      ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    function rect(x, y, w, h, fill, alpha) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
    }
    function rr(x, y, w, h, r, fill, alpha) {
      r = Math.min(r, w / 2, h / 2);
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill; ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    function disc(x, y, r, fill, alpha) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    function ell(x, y, rx, ry, fill, alpha) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = fill;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    // ground shadow: soft elongated ellipse falling right (light upper-left)
    function gShadow(cx, baseY, w, strength) {
      var len = lowSun ? 0.34 : 0.16;
      ell(cx + w * len * 0.5, baseY + w * 0.012, w * (0.52 + len * 0.5), w * 0.035, ink, strength == null ? 0.22 : strength);
      ell(cx + w * len * 0.32, baseY + w * 0.008, w * 0.46, w * 0.026, ink, (strength == null ? 0.22 : strength) * 0.8);
    }
    function speckle(x0, y0, x1, y1, n, cols2, rMin, rMax, alpha) {
      for (var k = 0; k < n; k++) {
        ctx.globalAlpha = alpha * rng.range(0.5, 1); ctx.fillStyle = rng.pick(cols2);
        var r = rng.range(rMin, rMax);
        ctx.fillRect(rng.range(x0, x1), rng.range(y0, y1), r, r * rng.range(0.5, 1));
      }
      ctx.globalAlpha = 1;
    }
    // abstract sign plate: colour block + stencil bars, never letters/branding
    function signPlate(x, y, w, h, col) {
      rect(x, y, w, h, paper); rect(x, y, w, h * 0.34, col);
      rect(x + w * 0.12, y + h * 0.5, w * 0.76, h * 0.11, ink, 0.75);
      rect(x + w * 0.12, y + h * 0.7, w * 0.52, h * 0.11, ink, 0.55);
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.0022;
      ctx.strokeRect(x, y, w, h); ctx.globalAlpha = 1;
    }
    function birds(n, yBase) {
      ctx.strokeStyle = ink; ctx.lineWidth = 0.0026; ctx.globalAlpha = 0.65;
      for (var k = 0; k < n; k++) {
        var bx = rng.range(-ax, ax), by = yBase + rng.range(-0.05, 0.09), bw = rng.range(0.012, 0.026);
        ctx.beginPath();
        ctx.moveTo(bx - bw, by); ctx.quadraticCurveTo(bx - bw * 0.4, by - bw * 0.55, bx, by);
        ctx.quadraticCurveTo(bx + bw * 0.4, by - bw * 0.55, bx + bw, by); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* ---------- backdrop: sky strata, skyline, fence, slab ground ---------- */
    function sky() {
      var top = -ay - 0.02, bot = horizon + 0.02, bh = 0.014, band = 0;
      for (var y = top; y < bot; y += bh, band++) {
        var t = clamp((y - top) / (bot - top), 0, 1);
        var c = lowSun
          ? mixHex(mixHex(deep, soft, 0.38), mixHex(fleet, paper, 0.55), Math.pow(t, 1.35))
          : mixHex(mixHex(soft, paper, 0.25 + warm * 0.4), mixHex(paper, soft, 0.15), t);
        if (band % 2) c = mixHex(c, lowSun ? ink : mid, 0.2); // posterised strata
        rect(-ax - 0.02, y, ax * 2 + 0.04, bh + 0.002, c);
      }
      // cirrus streaks spanning the width (also guarantee top/side edge fill);
      // the first always crosses the top edge band in a contrasting tone
      rr(-ax - 0.02, top + 0.022, ax * 2 + 0.04, 0.011, 0.005,
        lowSun ? mixHex(fleet, paper, 0.55) : mixHex(soft, mid, 0.55), 0.75);
      rr(-ax - 0.02, top + 0.042, ax * rng.range(1.1, 1.7), 0.007, 0.004, paper, 0.6);
      var streaks = 7;
      for (var k = 0; k < streaks; k++) {
        var sy = top + (bot - top) * (k + rng.range(0.1, 0.7)) / streaks;
        var sx = rng.range(-ax * 0.7, ax * 0.2), sw = rng.range(ax * 0.9, ax * 1.9);
        rr(sx, sy, sw, rng.range(0.008, 0.02), 0.01, lowSun ? mixHex(fleet, paper, 0.7) : paper, rng.range(0.35, 0.7));
        rr(sx + sw * 0.15, sy + 0.016, sw * 0.55, 0.007, 0.004, lowSun ? mixHex(fleet, paper, 0.45) : soft, 0.4);
      }
      if (lowSun) { // low sun disc + halo, side follows hero facing
        var sunX = flip * ax * rng.range(0.18, 0.4), sunY = horizon - ay * rng.range(0.14, 0.24), sunR = 0.07;
        disc(sunX, sunY, sunR * 1.7, fleet, 0.1); disc(sunX, sunY, sunR * 1.3, fleet, 0.15);
        disc(sunX, sunY, sunR, mixHex(fleet, paper, 0.35));
        disc(sunX, sunY, sunR * 0.82, mixHex(fleet, paper, 0.62));
      }
      birds(rng.int(3, 7), -ay + ay * rng.range(0.16, 0.3));
    }
    function skyline(baseY, colFar, colNear) {
      // far industrial silhouette: warehouses, silos, chimney, gantry crane
      var x = -ax - 0.05;
      while (x < ax + 0.05) {
        var w = rng.range(0.14, 0.34), h = rng.range(0.05, 0.13), kind = rng();
        if (kind < 0.55) { // warehouse, pitched or sawtooth roof
          rect(x, baseY - h, w, h, colFar);
          if (rng() < 0.5) poly([[x - 0.008, baseY - h], [x + w / 2, baseY - h - h * 0.42], [x + w + 0.008, baseY - h]], colFar);
          else for (var t2 = 0; t2 < 3; t2++) poly([[x + w * t2 / 3, baseY - h], [x + w * (t2 + 1) / 3, baseY - h - h * 0.3], [x + w * (t2 + 1) / 3, baseY - h]], colFar);
          for (var wn = 0; wn < Math.floor(w / 0.035); wn++)
            rect(x + 0.014 + wn * 0.035, baseY - h * rng.range(0.45, 0.7), 0.016, 0.02, paper, lowSun ? 0.75 : 0.4);
        } else if (kind < 0.72) { // silo pair
          var sr = w * 0.16;
          [0.25, 0.62].forEach(function (f) {
            rect(x + w * f - sr, baseY - h * 1.5, sr * 2, h * 1.5, colFar);
            ell(x + w * f, baseY - h * 1.5, sr, sr * 0.45, colFar);
            line(x + w * f - sr, baseY - h * 0.75, x + w * f + sr, baseY - h * 0.75, colNear, 0.003, 0.5);
          });
        } else if (kind < 0.9) { // chimney + smoke
          var cw = 0.026;
          poly([[x + w / 2 - cw, baseY], [x + w / 2 - cw * 0.62, baseY - h * 2.1], [x + w / 2 + cw * 0.62, baseY - h * 2.1], [x + w / 2 + cw, baseY]], colFar);
          rect(x + w / 2 - cw * 0.7, baseY - h * 2.1, cw * 1.4, 0.014, fleet2, 0.85);
          for (var sm = 0; sm < 4; sm++)
            ell(x + w / 2 + 0.02 + sm * 0.045, baseY - h * 2.1 - 0.02 - sm * 0.016, 0.026 + sm * 0.014, 0.013 + sm * 0.006, paper, 0.32 - sm * 0.05);
        } else { // gantry crane
          var gh = h * 1.7;
          line(x + 0.02, baseY, x + 0.02, baseY - gh, colNear, 0.009);
          line(x + w - 0.02, baseY, x + w - 0.02, baseY - gh, colNear, 0.009);
          line(x - 0.03, baseY - gh, x + w + 0.03, baseY - gh, colNear, 0.011);
          line(x + 0.02, baseY - gh * 0.55, x + w - 0.02, baseY - gh, colNear, 0.0035, 0.7);
          var tx = x + w * rng.range(0.3, 0.7);
          rect(tx - 0.016, baseY - gh - 0.012, 0.032, 0.02, colNear);
          line(tx, baseY - gh, tx, baseY - gh * rng.range(0.45, 0.7), colNear, 0.003);
          rect(tx - 0.02, baseY - gh * 0.62, 0.04, 0.026, colNear);
        }
        x += w + rng.range(0.005, 0.05);
      }
      // light masts
      var masts = Math.max(2, Math.round(ax * 3));
      for (var m = 0; m < masts; m++) {
        var mx = -ax + (m + rng.range(0.25, 0.75)) * (ax * 2 / masts), mh = rng.range(0.19, 0.27);
        line(mx, baseY, mx, baseY - mh, colNear, 0.005);
        line(mx - 0.028, baseY - mh, mx + 0.028, baseY - mh, colNear, 0.006);
        [-0.02, 0, 0.02].forEach(function (o) { disc(mx + o, baseY - mh + 0.008, 0.006, lowSun ? mixHex(fleet, paper, 0.6) : paper, lowSun ? 1 : 0.75); });
        if (lowSun) ell(mx, baseY - mh + 0.01, 0.055, 0.03, fleet, 0.2);
      }
    }
    function fence(baseY, h, col) {
      // palisade/mesh fence running past both edges
      rect(-ax - 0.02, baseY - h, ax * 2 + 0.04, h, col, 0.16);
      line(-ax - 0.02, baseY - h, ax + 0.02, baseY - h, col, 0.004, 0.85);
      line(-ax - 0.02, baseY - h * 0.45, ax + 0.02, baseY - h * 0.45, col, 0.0026, 0.5);
      ctx.save(); ctx.beginPath(); ctx.rect(-ax - 0.02, baseY - h, ax * 2 + 0.04, h); ctx.clip();
      ctx.strokeStyle = col; ctx.globalAlpha = 0.34; ctx.lineWidth = 0.0016;
      ctx.beginPath();
      for (var fx = -ax - h; fx < ax + h; fx += 0.024) {
        ctx.moveTo(fx, baseY); ctx.lineTo(fx + h, baseY - h);
        ctx.moveTo(fx + h, baseY); ctx.lineTo(fx, baseY - h);
      }
      ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
      for (var px = -ax - 0.01; px < ax + 0.02; px += 0.17) {
        rect(px - 0.004, baseY - h - 0.008, 0.008, h + 0.008, col, 0.95);
        disc(px, baseY - h - 0.01, 0.005, col);
      }
    }
    function ground() {
      var top = horizon, bot = ay + 0.02;
      // concrete slabs, posterised bands darkening toward viewer
      var bh = 0.055, band = 0;
      for (var y = top; y < bot; y += bh, band++) {
        var t = clamp((y - top) / (bot - top), 0, 1);
        var c = mixHex(mixHex(soft, concrete, 0.35), concreteDk, t * 0.7);
        if (lowSun) c = mixHex(c, fleet, 0.1 + t * 0.06);
        if (band % 2) c = mixHex(c, ink, 0.05);
        rect(-ax - 0.02, y, ax * 2 + 0.04, bh + 0.002, c);
      }
      // expansion joints: horizontals spacing out, verticals converging
      var jy = top + 0.03, gap = 0.035;
      while (jy < bot) { line(-ax - 0.02, jy, ax + 0.02, jy, ink, 0.0022, 0.28); jy += gap; gap *= 1.32; }
      for (var vx = -6; vx <= 6; vx++) {
        var bx = vx * ax * 0.34;
        line(bx * 0.55, top, bx, bot, ink, 0.0022, 0.24);
      }
      // painted bay lines + worn hatch (fleet stripe colour, scuffed)
      var bayY = horizon + (ay - horizon) * rng.range(0.42, 0.58);
      for (var bx2 = -ax - 0.1; bx2 < ax + 0.1; bx2 += 0.34) {
        line(bx2, bayY, bx2 - 0.05, ay + 0.02, fleet2, 0.007, 0.5);
      }
      line(-ax - 0.02, bayY, ax + 0.02, bayY, paper, 0.006, 0.55, [0.05, 0.035]);
      // tyre arcs
      for (var ta = 0; ta < 5; ta++) {
        ctx.strokeStyle = ink; ctx.globalAlpha = rng.range(0.05, 0.11); ctx.lineWidth = rng.range(0.008, 0.014);
        ctx.beginPath();
        ctx.ellipse(rng.range(-ax, ax), rng.range(horizon + 0.12, ay), rng.range(0.25, 0.6), rng.range(0.05, 0.11),
          rng.range(-0.25, 0.25), rng.range(0, 3), rng.range(3.4, 5.6));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // puddles reflecting sky + fleet colour
      var pud = rng.int(2, 4);
      for (var p = 0; p < pud; p++) {
        var px2 = rng.range(-ax * 0.9, ax * 0.9), py2 = rng.range(horizon + (ay - horizon) * 0.35, ay - 0.04);
        var pr = rng.range(0.04, 0.095);
        ell(px2, py2, pr, pr * 0.2, mixHex(soft, paper, 0.5), 0.55);
        ell(px2 - pr * 0.25, py2 - pr * 0.05, pr * 0.55, pr * 0.1, paper, 0.65);
        line(px2 - pr * 0.5, py2 + pr * 0.06, px2 + pr * 0.35, py2 + pr * 0.06, fleet, 0.005, 0.55);
        line(px2 - pr * 0.2, py2 + pr * 0.13, px2 + pr * 0.55, py2 + pr * 0.13, fleet2, 0.004, 0.45);
      }
      speckle(-ax, horizon + 0.02, ax, ay, Math.round(900 * ax * ay * 2.2), [ink, deep, paper, mid], 0.0016, 0.0042, 0.35);
      line(-ax - 0.02, ay - 0.011, ax + 0.02, ay - 0.011, paper, 0.006, 0.4, [0.055, 0.04]); // worn yard edge marking
      // drain grate foreground
      var gx = rng.range(-ax * 0.7, ax * 0.7), gy = ay - rng.range(0.05, 0.12);
      rect(gx, gy, 0.11, 0.02, steel, 0.9);
      for (var gs = 0; gs < 7; gs++) line(gx + 0.01 + gs * 0.014, gy + 0.003, gx + 0.01 + gs * 0.014, gy + 0.017, ink, 0.004, 0.8);
    }
    function backdrop() {
      sky();
      skyline(horizon + 0.015, mixHex(deep, soft, lowSun ? 0.05 : 0.42), mixHex(deep, ink, 0.25));
      ground();
      fence(horizon + 0.055, 0.075, mixHex(deep, ink, 0.3));
    }

    /* ---------- load material texture (abstracted fills) ---------- */
    function loadTexture(kind, x0, y0, x1, y1, density) {
      var k, n = Math.round(density * (x1 - x0) * (y1 - y0) * 900);
      n = clamp(n, 8, 420);
      if (kind === 'rubble' || kind === 'aggregate' || kind === 'mixed') {
        var tones = [mid, deep, soft, mixHex(mid, paper, 0.4), mixHex(deep, ink, 0.3)];
        for (k = 0; k < n; k++) {
          var cx = rng.range(x0, x1), cy = rng.range(y0, y1), r = rng.range(0.006, 0.02);
          var pts = [];
          for (var q = 0; q < 5; q++) { var a = q / 5 * TAU + rng.range(-0.3, 0.3); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.72]); }
          poly(pts, rng.pick(tones), rng.range(0.75, 1));
          line(cx - r * 0.5, cy - r * 0.3, cx + r * 0.2, cy - r * 0.45, paper, 0.002, 0.5);
        }
      }
      if (kind === 'timber' || kind === 'mixed') {
        var planks = kind === 'timber' ? Math.round(n * 0.22) : Math.round(n * 0.08);
        for (k = 0; k < planks; k++) {
          var px = rng.range(x0, x1), py = rng.range(y0, y1), pl = rng.range(0.07, 0.2), pa = rng.range(-0.5, 0.5);
          ctx.save(); ctx.translate(px, py); ctx.rotate(pa);
          rect(-pl / 2, -0.009, pl, 0.018, rng.pick([soft, mixHex(soft, deep, 0.35), mixHex(mid, paper, 0.3)]));
          line(-pl / 2, 0, pl / 2, 0, deep, 0.002, 0.55);
          disc(pl / 2 - 0.008, 0, 0.005, mixHex(soft, paper, 0.5));
          ctx.restore();
        }
      }
      if (kind === 'soil') {
        for (k = 0; k < 5; k++) {
          ctx.strokeStyle = mixHex(deep, ink, 0.2); ctx.globalAlpha = 0.35; ctx.lineWidth = 0.004;
          ctx.beginPath();
          var sy = y0 + (y1 - y0) * (k + 0.5) / 5;
          ctx.moveTo(x0, sy);
          ctx.bezierCurveTo(x0 + (x1 - x0) * 0.3, sy - 0.014, x0 + (x1 - x0) * 0.7, sy + 0.014, x1, sy - 0.006);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        speckle(x0, y0, x1, y1, n, [deep, ink, soft], 0.002, 0.006, 0.7);
      }
      if (kind === 'green') {
        ctx.lineWidth = 0.0026;
        for (k = 0; k < n; k++) {
          var gx = rng.range(x0, x1), gy = rng.range(y0, y1), gr = rng.range(0.008, 0.024);
          ctx.strokeStyle = rng.pick([mid, deep, mixHex(mid, fleet, 0.4), mixHex(deep, mid, 0.5)]);
          ctx.globalAlpha = rng.range(0.55, 0.95);
          ctx.beginPath(); ctx.arc(gx, gy, gr, rng.range(0, 3), rng.range(3.4, 6.2)); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        speckle(x0, y0, x1, y1, Math.round(n * 0.5), [fleet2, soft, mid], 0.002, 0.005, 0.8);
      }
      if (kind === 'scrap') {
        for (k = 0; k < n; k++) {
          var sx = rng.range(x0, x1), sy2 = rng.range(y0, y1), sl = rng.range(0.03, 0.11), sa = rng.range(0, PI);
          line(sx, sy2, sx + Math.cos(sa) * sl, sy2 + Math.sin(sa) * sl * 0.5, rng.pick([steel, deep, fleet2, soft]), rng.range(0.003, 0.007), 0.9);
        }
      }
    }
    // heaped load mound inside a container opening; returns nothing
    function loadHeap(kind, cx, rimY, w, frac, depthX, depthY) {
      if (!kind || kind === 'empty' || frac <= 0.02) return;
      var peak = 0.01 + frac * w * 0.105;
      var pts = [[cx - w * 0.47, rimY + 0.004]];
      var steps = 9;
      for (var k = 1; k < steps; k++) {
        var t = k / steps;
        var mound = Math.sin(t * PI) * peak * rng.range(0.72, 1.12);
        pts.push([cx - w * 0.47 + w * 0.94 * t + depthX * 0.4, rimY - mound + depthY * 0.35]);
      }
      pts.push([cx + w * 0.47 + depthX, rimY + depthY + 0.004]);
      pts.push([cx + w * 0.47, rimY + 0.006]);
      var base = kind === 'soil' ? mixHex(deep, mid, 0.35) : kind === 'green' ? mixHex(mid, deep, 0.45)
        : kind === 'timber' ? mixHex(soft, deep, 0.4) : mixHex(mid, deep, 0.45);
      poly(pts, base);
      ctx.save(); ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.closePath(); ctx.clip();
      loadTexture(kind, cx - w * 0.48, rimY - peak - 0.01, cx + w * 0.5 + depthX, rimY + 0.01, 1);
      // lit crest
      ctx.strokeStyle = paper; ctx.globalAlpha = 0.4; ctx.lineWidth = 0.0035;
      ctx.beginPath(); pts.slice(0, steps + 1).forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.stroke();
      ctx.restore(); ctx.globalAlpha = 1;
    }

    /* ---------- the skip: trapezoidal, ribbed, lugged, oblique opening ---------- */
    // skip(cx, baseY, w, opts) opts: col, load kind, frac, hRatio, shadow,
    // stripe, plate, tilt (radians, for suspended). Returns lug points.
    function skip(cx, baseY, w, o) {
      o = o || {};
      var col = o.col || fleet, h = w * (o.hRatio || 0.4), topY = baseY - h;
      var dX = w * 0.052, dY = -h * 0.2;                 // oblique depth axis
      var tw = w / 2, bw = w * 0.43;                    // top / bottom half-widths
      if (o.shadow !== false) gShadow(cx, baseY, w * 1.04, o.shadowAlpha);
      ctx.save();
      if (o.tilt) { ctx.translate(cx, baseY - h * 0.5); ctx.rotate(o.tilt); ctx.translate(-cx, -(baseY - h * 0.5)); }
      var dark = mixHex(col, ink, 0.34), darker = mixHex(col, ink, 0.52), lite = mixHex(col, paper, 0.34);
      // far end face (right, in shade)
      poly([[cx + tw, topY], [cx + tw + dX, topY + dY], [cx + bw + dX, baseY + dY], [cx + bw, baseY]], dark);
      // opening: interior + far rim
      poly([[cx - tw, topY], [cx - tw + dX, topY + dY], [cx + tw + dX, topY + dY], [cx + tw, topY]], mixHex(col, ink, 0.62));
      loadHeap(o.load, cx, topY, w, o.frac == null ? 0.6 : o.frac, dX, dY);
      line(cx - tw + dX, topY + dY, cx + tw + dX, topY + dY, lite, Math.max(0.004, h * 0.045));
      // front body trapezoid
      poly([[cx - tw, topY], [cx + tw, topY], [cx + bw, baseY], [cx - bw, baseY]], col);
      // lit left end slope, shaded right end slope
      poly([[cx - tw, topY], [cx - tw + w * 0.075, topY], [cx - bw + w * 0.06, baseY], [cx - bw, baseY]], lite, 0.55);
      poly([[cx + tw - w * 0.09, topY], [cx + tw, topY], [cx + bw, baseY], [cx + bw - w * 0.075, baseY]], dark, 0.65);
      // pressed horizontal ribs following the taper
      [0.3, 0.58].forEach(function (t) {
        var ry = topY + h * t, rw = tw + (bw - tw) * t;
        line(cx - rw + 0.004, ry, cx + rw - 0.004, ry, dark, Math.max(0.003, h * 0.032), 0.62);
        line(cx - rw + 0.004, ry + h * 0.045, cx + rw - 0.004, ry + h * 0.045, lite, Math.max(0.002, h * 0.025), 0.65);
      });
      // vertical stiffeners
      [-0.3, -0.1, 0.1, 0.3].forEach(function (f) {
        line(cx + w * f, topY + h * 0.06, cx + w * f * 0.8, baseY - h * 0.05, dark, Math.max(0.0025, w * 0.008), 0.45);
        line(cx + w * f + w * 0.012, topY + h * 0.06, cx + w * f * 0.8 + w * 0.012, baseY - h * 0.05, lite, Math.max(0.0018, w * 0.005), 0.4);
      });
      // fleet stripe along the lower body
      if (o.stripe !== false) {
        var sy = baseY - h * 0.16, sw2 = tw + (bw - tw) * 0.84;
        poly([[cx - sw2, sy], [cx + sw2, sy], [cx + bw, baseY - h * 0.06], [cx - bw, baseY - h * 0.06]],
          o.stripeCol || fleet2, 0.92);
      }
      // scuffs + rust weep under the rim (wear, kept subtle)
      for (var sc = 0; sc < 7; sc++) {
        var sx = cx + rng.range(-tw * 0.85, tw * 0.85), sy3 = rng.range(topY + h * 0.12, baseY - h * 0.12);
        line(sx, sy3, sx + rng.range(-0.03, 0.03), sy3 + rng.range(-0.006, 0.012), paper, 0.0018, rng.range(0.12, 0.3));
      }
      for (var ru = 0; ru < 4; ru++) {
        var rx = cx + rng.range(-tw * 0.9, tw * 0.9);
        line(rx, topY + h * 0.05, rx + rng.range(-0.004, 0.004), topY + h * rng.range(0.2, 0.42), mixHex(col, ink, 0.55), 0.0035, 0.28);
      }
      // rolled rim: thick lit edge over the top + down both slopes
      ctx.strokeStyle = lite; ctx.lineWidth = Math.max(0.005, h * 0.07); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - tw, topY + h * 0.1); ctx.lineTo(cx - tw, topY);
      ctx.lineTo(cx + tw, topY); ctx.lineTo(cx + tw, topY + h * 0.1); ctx.stroke();
      ctx.strokeStyle = dark; ctx.lineWidth = Math.max(0.0025, h * 0.03);
      ctx.beginPath(); ctx.moveTo(cx - tw, topY + h * 0.13); ctx.lineTo(cx + tw, topY + h * 0.13); ctx.stroke();
      // corner castings
      rect(cx - tw - w * 0.012, topY - h * 0.045, w * 0.045, h * 0.11, darker);
      rect(cx + tw - w * 0.033, topY - h * 0.045, w * 0.045, h * 0.11, darker);
      // abstract fleet plate (bars only, no text)
      if (o.plate !== false && w > 0.16) {
        var pw = w * 0.25, ph = h * 0.26, px = cx - pw / 2, py = topY + h * 0.36;
        rect(px, py, pw, ph, paper, 0.94);
        rect(px, py, pw, ph * 0.3, o.stripeCol || fleet2);
        rect(px + pw * 0.1, py + ph * 0.48, pw * 0.8, ph * 0.13, ink, 0.8);
        rect(px + pw * 0.1, py + ph * 0.72, pw * 0.55, ph * 0.13, ink, 0.6);
      }
      // skids / feet
      rect(cx - bw * 0.92, baseY - h * 0.035, bw * 0.5, h * 0.045, darker);
      rect(cx + bw * 0.42, baseY - h * 0.035, bw * 0.5, h * 0.045, darker);
      // lifting lugs: plate + hole at each end, near and far
      var lugY = topY + h * 0.2;
      var lugs = { nearL: [cx - tw * 0.94, lugY], nearR: [cx + tw * 0.94, lugY],
                   farL: [cx - tw * 0.94 + dX, lugY + dY], farR: [cx + tw * 0.94 + dX, lugY + dY],
                   topY: topY, baseY: baseY, h: h, w: w };
      [lugs.nearL, lugs.nearR].forEach(function (L) {
        poly([[L[0] - w * 0.026, L[1] + h * 0.09], [L[0], L[1] - h * 0.07], [L[0] + w * 0.026, L[1] + h * 0.09]], darker);
        disc(L[0], L[1], Math.max(0.004, w * 0.013), paper);
        disc(L[0], L[1], Math.max(0.002, w * 0.007), ink);
      });
      ctx.restore();
      counts.skips++;
      noteLoad(o.load, o.frac == null ? 0.6 : o.frac);
      return lugs;
    }
    // nested stack of empty skips (each sits into the one below)
    function skipStack(cx, baseY, w, n, o) {
      o = o || {};
      var h = w * (o.hRatio || 0.4), step = h * 0.34, last = null;
      gShadow(cx, baseY, w * 1.05, o.shadowAlpha);
      for (var k = 0; k < n; k++) {
        var shade = k % 2 ? mixHex(o.col || fleet, ink, 0.16) : mixHex(o.col || fleet, paper, 0.07);
        if (k === n - 1 && o.topCol) shade = o.topCol;
        last = skip(cx + rng.range(-0.004, 0.004), baseY - step * k, w, {
          col: shade, load: 'empty', shadow: false, hRatio: o.hRatio,
          stripeCol: o.stripeCol, stripe: k === 0 || k === n - 1, plate: k === 0 || k === n - 1
        });
      }
      return last;
    }
    // chain: dashed core + alternating link ellipses, hook at the lug
    function chain(x1, y1, x2, y2, slack) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 0.001;
      var mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + (slack || 0);
      ctx.strokeStyle = steel; ctx.lineWidth = 0.0032; ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.globalAlpha = 1;
      var links = clamp(Math.round(len / 0.013), 3, 56);
      for (var k = 0; k <= links; k++) {
        var t = k / links, u = 1 - t;
        var px = u * u * x1 + 2 * u * t * mx + t * t * x2;
        var py = u * u * y1 + 2 * u * t * my + t * t * y2;
        var ang = Math.atan2(2 * u * (my - y1) + 2 * t * (y2 - my), 2 * u * (mx - x1) + 2 * t * (x2 - mx));
        ctx.save(); ctx.translate(px, py); ctx.rotate(ang + (k % 2 ? PI / 2 : 0));
        ctx.strokeStyle = k % 2 ? deep : steel; ctx.lineWidth = 0.0024;
        ctx.beginPath(); ctx.ellipse(0, 0, 0.0048, 0.0028, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }
      disc(x2, y2, 0.005, steel); // hook pin through the lug
    }
    function wheel(x, y, r, hubCol) {
      disc(x, y, r, ink);
      disc(x, y, r * 0.82, mixHex(ink, deep, 0.45));
      // tread blocks
      ctx.strokeStyle = mixHex(ink, paper, 0.18); ctx.lineWidth = Math.max(0.002, r * 0.09);
      for (var k = 0; k < 12; k++) {
        var a = k / 12 * TAU;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86);
        ctx.lineTo(x + Math.cos(a + 0.18) * r * 0.98, y + Math.sin(a + 0.18) * r * 0.98);
        ctx.stroke();
      }
      disc(x, y, r * 0.52, hubCol || soft);
      disc(x, y, r * 0.4, mixHex(hubCol || soft, ink, 0.25));
      for (var b = 0; b < 6; b++) {
        var ba = b / 6 * TAU + 0.3;
        disc(x + Math.cos(ba) * r * 0.3, y + Math.sin(ba) * r * 0.3, r * 0.07, ink, 0.85);
      }
      disc(x, y, r * 0.14, steel);
      ctx.strokeStyle = paper; ctx.globalAlpha = 0.35; ctx.lineWidth = Math.max(0.002, r * 0.07);
      ctx.beginPath(); ctx.arc(x, y, r * 0.9, PI * 1.05, PI * 1.55); ctx.stroke(); ctx.globalAlpha = 1;
    }
    /* ---------- stockpile + sorting bay ---------- */
    function pile(cx, baseY, w, h, kind) {
      gShadow(cx, baseY, w, 0.18);
      var pts = [[cx - w / 2, baseY]];
      var steps = 12;
      for (var k = 1; k < steps; k++) {
        var t = k / steps;
        pts.push([cx - w / 2 + w * t, baseY - Math.sin(Math.pow(t, 0.85) * PI) * h * rng.range(0.9, 1.05)]);
      }
      pts.push([cx + w / 2, baseY]);
      var base = kind === 'soil' ? mixHex(deep, mid, 0.3) : kind === 'green' ? mixHex(mid, deep, 0.4)
        : kind === 'aggregate' ? mixHex(soft, mid, 0.5) : mixHex(mid, deep, 0.4);
      poly(pts, base);
      // shaded right flank + lit left flank
      poly([[cx, baseY - h], [cx + w / 2, baseY], [cx + w * 0.08, baseY]], ink, 0.16);
      poly([[cx - w / 2, baseY], [cx, baseY - h], [cx - w * 0.1, baseY]], paper, 0.14);
      ctx.save(); ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.closePath(); ctx.clip();
      loadTexture(kind === 'aggregate' ? 'aggregate' : kind, cx - w / 2, baseY - h, cx + w / 2, baseY, 0.8);
      // scree lines down the flanks
      for (var s2 = 0; s2 < 7; s2++) {
        var sx = cx + rng.range(-w * 0.1, w * 0.1);
        line(sx, baseY - h * rng.range(0.75, 0.95), sx + rng.range(-w * 0.3, w * 0.3), baseY - 0.005, ink, 0.0022, 0.22);
      }
      ctx.restore();
      speckle(cx - w * 0.62, baseY - 0.012, cx + w * 0.62, baseY + 0.014, 46, [deep, mid, soft], 0.0016, 0.004, 0.7);
    }
    function bay(cx, baseY, w, h, kind, signCol) {
      // concrete push-wall bay in oblique: back wall, side walls, pile inside
      var dX = w * 0.1, dY = -h * 0.34, wall = mixHex(mid, soft, 0.3), wallDk = mixHex(mid, deep, 0.35);
      pile(cx + dX * 0.4, baseY - h * 0.28, w * 0.92, h * 1.5, kind);
      // side walls
      poly([[cx - w / 2, baseY], [cx - w / 2 + dX, baseY + dY], [cx - w / 2 + dX, baseY + dY - h], [cx - w / 2, baseY - h]], wallDk);
      poly([[cx + w / 2, baseY], [cx + w / 2 + dX, baseY + dY], [cx + w / 2 + dX, baseY + dY - h], [cx + w / 2, baseY - h]], mixHex(wallDk, ink, 0.18));
      // front wall with panel seams + top coping
      rect(cx - w / 2, baseY - h, w, h, wall);
      rect(cx - w / 2 - 0.006, baseY - h - 0.012, w + 0.012, 0.014, mixHex(wall, paper, 0.4));
      for (var px = 1; px < 4; px++) line(cx - w / 2 + w * px / 4, baseY - h, cx - w / 2 + w * px / 4, baseY, ink, 0.0022, 0.3);
      line(cx - w / 2, baseY - h * 0.5, cx + w / 2, baseY - h * 0.5, ink, 0.002, 0.22);
      speckle(cx - w / 2, baseY - h, cx + w / 2, baseY, 60, [deep, mid, ink], 0.0014, 0.0032, 0.4);
      // scuffed base + colour-coded sign plate (abstract)
      rect(cx - w / 2, baseY - h * 0.16, w, h * 0.16, ink, 0.18);
      signPlate(cx - w * 0.14, baseY - h * 0.82, w * 0.28, h * 0.52, signCol || fleet2);
      noteLoad(kind, rng.range(0.5, 0.95));
    }

    /* ---------- chain-lift truck ---------- */
    // modes: stack (nested skips on bed), single (one loaded skip), empty,
    // lift (skip suspended on chains over the bed), arms (arms raised, no
    // skip — caller draws the ground skip and chains to the returned tips).
    function truck(cx, groundY, w, o) {
      o = o || {};
      var dir = o.dir || flip, cabCol = o.cabCol || mixHex(deep, ink, 0.2);
      var wheelR = w * 0.054, chassisY = -w * 0.138, bedY = chassisY - w * 0.014;
      gShadow(cx, groundY, w * 1.02, 0.26);
      ctx.save(); ctx.translate(cx, groundY); ctx.scale(dir, 1);
      var skipW = w * 0.58, skipCx = -w * 0.17;
      var armTips = null, lugs = null;
      // far-side arm (behind everything, darker, offset up-left in local space)
      function arm(pivotX, tipX, tipY, col, lw) {
        var px = pivotX, py = chassisY + w * 0.01;
        // hydraulic ram from chassis to arm mid
        var mx2 = (px + tipX) / 2, my2 = (py + tipY) / 2;
        line(px + (tipX > px ? -w * 0.09 : w * 0.09), chassisY + w * 0.02, mx2, my2, steel, lw * 0.55);
        line(px + (tipX > px ? -w * 0.09 : w * 0.09), chassisY + w * 0.02,
          px + (mx2 - px) * 0.55, py + (my2 - py) * 0.55, mixHex(soft, paper, 0.4), lw * 0.34);
        // tapered arm beam
        var dx = tipX - px, dy = tipY - py, len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len, ny = dx / len, bw2 = lw / 2, tw2 = lw * 0.3;
        poly([[px + nx * bw2, py + ny * bw2], [tipX + nx * tw2, tipY + ny * tw2],
              [tipX - nx * tw2, tipY - ny * tw2], [px - nx * bw2, py - ny * bw2]], col);
        disc(px, py, lw * 0.62, mixHex(col, ink, 0.3));
        disc(px, py, lw * 0.3, steel);
        disc(tipX, tipY, lw * 0.42, mixHex(col, ink, 0.35));
        return [tipX, tipY];
      }
      var liftH = o.mode === 'lift' ? w * 0.34 : o.mode === 'arms' ? w * 0.3 : w * 0.2;
      var tipY = bedY - liftH, tipShift = o.tipShift || 0; // arms rotated rearward for delivery
      var farTipF = arm(w * 0.1, skipCx + skipW * 0.42 + tipShift, tipY - w * 0.035, mixHex(cabCol, ink, 0.45), w * 0.032);
      var farTipR = arm(-w * 0.44, skipCx - skipW * 0.42 + tipShift, tipY - w * 0.035, mixHex(cabCol, ink, 0.45), w * 0.032);
      // chassis + bed rails + side guard
      rect(-w * 0.5, chassisY, w * 0.98, w * 0.036, steel);
      rect(-w * 0.5, bedY, w * 0.68, w * 0.016, mixHex(steel, ink, 0.3));
      for (var rv = 0; rv < 9; rv++) disc(-w * 0.46 + rv * w * 0.11, chassisY + w * 0.018, w * 0.006, soft, 0.7);
      line(-w * 0.02, -w * 0.075, w * 0.3, -w * 0.075, steel, w * 0.012);
      line(-w * 0.02, -w * 0.075, -w * 0.02, chassisY + w * 0.03, steel, w * 0.01);
      line(w * 0.3, -w * 0.075, w * 0.3, chassisY + w * 0.03, steel, w * 0.01);
      // fuel tank + toolbox + exhaust stack behind cab
      rr(w * 0.02, -w * 0.115, w * 0.17, w * 0.062, w * 0.03, mixHex(soft, deep, 0.35));
      line(w * 0.06, -w * 0.115, w * 0.06, -w * 0.053, ink, 0.003, 0.4);
      line(w * 0.14, -w * 0.115, w * 0.14, -w * 0.053, ink, 0.003, 0.4);
      rect(-w * 0.34, -w * 0.11, w * 0.13, w * 0.055, mixHex(deep, ink, 0.2));
      rect(w * 0.165, -w * 0.36, w * 0.026, w * 0.24, steel);
      for (var eh = 0; eh < 5; eh++) disc(w * 0.178, -w * 0.33 + eh * w * 0.035, w * 0.005, ink, 0.6);
      rect(w * 0.16, -w * 0.375, w * 0.036, w * 0.018, mixHex(steel, ink, 0.4));
      // stabiliser legs (down when lifting)
      if (o.mode === 'lift' || o.mode === 'arms') {
        [[-w * 0.42], [w * 0.08]].forEach(function (sx) {
          line(sx[0], chassisY + w * 0.02, sx[0] - w * 0.05, -w * 0.012, mixHex(cabCol, ink, 0.2), w * 0.02);
          rect(sx[0] - w * 0.085, -w * 0.016, w * 0.07, w * 0.014, steel);
        });
      }
      // load on bed / suspended
      if (o.mode === 'stack') {
        var n = o.stackN || 6, sh = skipW * 0.34, step = sh * 0.23;
        for (var k = 0; k < n; k++) {
          lugs = skip(skipCx + rng.range(-0.003, 0.003), bedY - step * k, skipW, {
            col: k % 2 ? mixHex(fleet, ink, 0.15) : fleet, load: 'empty',
            shadow: false, hRatio: 0.34, stripe: k === 0 || k === n - 1, plate: k === 0 || k === n - 1
          });
        }
      } else if (o.mode === 'single') {
        lugs = skip(skipCx, bedY, skipW, { load: o.load || 'mixed', frac: o.frac == null ? 0.75 : o.frac, shadow: false, hRatio: 0.38 });
      } else if (o.mode === 'lift') {
        var suspBase = bedY - w * 0.16;
        lugs = skip(skipCx, suspBase, skipW, {
          load: o.load || 'rubble', frac: o.frac == null ? 0.8 : o.frac,
          shadow: false, hRatio: 0.38, tilt: rng.range(-0.02, 0.02)
        });
        ell(skipCx + w * 0.04, bedY + w * 0.01, skipW * 0.5, w * 0.02, ink, 0.3); // shadow on bed
      }
      // cab (front, +x local)
      var cabX0 = w * 0.2, cabX1 = w * 0.5, cabTop = -w * 0.345, cabBot = -w * 0.062;
      poly([[cabX0, cabBot], [cabX0, cabTop + w * 0.02], [cabX0 + w * 0.03, cabTop],
            [cabX1 - w * 0.085, cabTop], [cabX1 - w * 0.015, cabTop + w * 0.13],
            [cabX1, cabTop + w * 0.2], [cabX1, cabBot]], cabCol);
      poly([[cabX0, cabBot], [cabX0, cabTop + w * 0.02], [cabX0 + w * 0.045, cabTop + w * 0.02],
            [cabX0 + w * 0.045, cabBot]], mixHex(cabCol, ink, 0.3)); // shaded rear pillar
      // windscreen + side glass with reflection slash
      poly([[cabX0 + w * 0.055, cabTop + w * 0.028], [cabX1 - w * 0.095, cabTop + w * 0.028],
            [cabX1 - w * 0.04, cabTop + w * 0.135], [cabX0 + w * 0.055, cabTop + w * 0.135]], glass);
      poly([[cabX0 + w * 0.09, cabTop + w * 0.135], [cabX0 + w * 0.17, cabTop + w * 0.028],
            [cabX0 + w * 0.21, cabTop + w * 0.028], [cabX0 + w * 0.13, cabTop + w * 0.135]], paper, 0.55);
      line(cabX0 + w * 0.19, cabTop + w * 0.028, cabX0 + w * 0.19, cabTop + w * 0.135, mixHex(cabCol, ink, 0.35), w * 0.008);
      // door seam, handle, fleet stripe, steps
      ctx.strokeStyle = mixHex(cabCol, ink, 0.45); ctx.lineWidth = 0.0028; ctx.globalAlpha = 0.8;
      ctx.strokeRect(cabX0 + w * 0.045, cabTop + w * 0.02, w * 0.19, (cabBot - cabTop) - w * 0.045);
      ctx.globalAlpha = 1;
      rect(cabX0 + w * 0.19, cabTop + w * 0.17, w * 0.035, w * 0.012, ink, 0.8);
      rect(cabX0, -w * 0.145, cabX1 - cabX0, w * 0.032, fleet2);
      rect(cabX0 + w * 0.02, -w * 0.1, w * 0.1, w * 0.014, steel);
      rect(cabX0 + w * 0.02, -w * 0.072, w * 0.1, w * 0.014, steel);
      // grille, bumper, headlight, mirror, beacon, sun visor
      for (var gr = 0; gr < 3; gr++) line(cabX1 - w * 0.055, cabTop + w * (0.21 + gr * 0.028), cabX1 - w * 0.008, cabTop + w * (0.21 + gr * 0.028), ink, w * 0.009, 0.55);
      rect(cabX1 - w * 0.03, cabBot - w * 0.028, w * 0.045, w * 0.045, mixHex(steel, ink, 0.25));
      rr(cabX1 - w * 0.062, cabTop + w * 0.185, w * 0.045, w * 0.032, w * 0.01, mixHex(fleet, paper, 0.65));
      line(cabX1 - w * 0.07, cabTop + w * 0.05, cabX1 - w * 0.015, cabTop + w * 0.035, ink, w * 0.008);
      rr(cabX1 - w * 0.028, cabTop + w * 0.02, w * 0.02, w * 0.075, w * 0.008, ink);
      poly([[cabX1 - w * 0.13, cabTop - w * 0.004], [cabX1 - w * 0.02, cabTop + w * 0.018],
            [cabX1 - w * 0.035, cabTop + w * 0.042], [cabX1 - w * 0.13, cabTop + w * 0.02]], mixHex(cabCol, ink, 0.25));
      if (o.beacon !== false) {
        ell(cabX0 + w * 0.07, cabTop - w * 0.016, w * 0.045, w * 0.02, fleet2, lowSun ? 0.5 : 0.28);
        rr(cabX0 + w * 0.055, cabTop - w * 0.03, w * 0.03, w * 0.03, w * 0.012, fleet2);
        rect(cabX0 + w * 0.052, cabTop - w * 0.004, w * 0.036, w * 0.008, ink);
      }
      // rear chevron board + lights + mudflaps
      rect(-w * 0.515, -w * 0.16, w * 0.02, w * 0.1, paper);
      for (var ch = 0; ch < 3; ch++)
        poly([[-w * 0.515, -w * 0.16 + ch * w * 0.036], [-w * 0.495, -w * 0.142 + ch * w * 0.036],
              [-w * 0.495, -w * 0.124 + ch * w * 0.036], [-w * 0.515, -w * 0.142 + ch * w * 0.036]], fleet2);
      rect(-w * 0.512, -w * 0.055, w * 0.016, w * 0.03, fleet2);
      // wheels + mudguards
      [[-w * 0.4], [-w * 0.245], [w * 0.375]].forEach(function (wx) {
        ctx.strokeStyle = mixHex(cabCol, ink, 0.35); ctx.lineWidth = w * 0.016;
        ctx.beginPath(); ctx.arc(wx[0], -wheelR, wheelR * 1.22, PI * 1.02, PI * 1.98); ctx.stroke();
        wheel(wx[0], -wheelR, wheelR, soft);
      });
      rect(-w * 0.475, -w * 0.075, w * 0.012, w * 0.07, ink, 0.85); // mudflap
      // near arms + chains over the load
      var nearTipF = arm(w * 0.13, skipCx + skipW * 0.46 + tipShift, tipY, cabCol, w * 0.038);
      var nearTipR = arm(-w * 0.47, skipCx - skipW * 0.46 + tipShift, tipY, cabCol, w * 0.038);
      if (lugs && (o.mode === 'lift' || o.mode === 'single')) {
        chain(farTipR[0], farTipR[1], lugs.farL[0], lugs.farL[1], 0);
        chain(farTipF[0], farTipF[1], lugs.farR[0], lugs.farR[1], 0);
        chain(nearTipR[0], nearTipR[1], lugs.nearL[0], lugs.nearL[1], 0);
        chain(nearTipF[0], nearTipF[1], lugs.nearR[0], lugs.nearR[1], 0);
      } else if (o.mode === 'stack' || o.mode === 'empty') {
        // chains stowed: short slack loops from arm tips
        chain(nearTipR[0], nearTipR[1], nearTipR[0] + w * 0.05, nearTipR[1] + w * 0.09, w * 0.02);
        chain(nearTipF[0], nearTipF[1], nearTipF[0] - w * 0.05, nearTipF[1] + w * 0.09, w * 0.02);
      }
      ctx.restore();
      counts.trucks++;
      function toWorld(p) { return [cx + dir * p[0], groundY + p[1]]; }
      return { tips: { nearL: toWorld(nearTipR), nearR: toWorld(nearTipF), farL: toWorld(farTipR), farR: toWorld(farTipF) },
               bedY: groundY + bedY, skipCx: cx + dir * skipCx, skipW: skipW };
    }

    /* ---------- RoRo container + hooklift ---------- */
    function container(cx, baseY, w, o) {
      o = o || {};
      var col = o.col || fleet, h = w * 0.27, dX = w * 0.04, dY = -h * 0.22;
      if (o.shadow !== false) gShadow(cx, baseY, w * 1.02, o.shadowAlpha);
      var dark = mixHex(col, ink, 0.32), lite = mixHex(col, paper, 0.3);
      // rear door end face (right)
      poly([[cx + w / 2, baseY - h], [cx + w / 2 + dX, baseY - h + dY], [cx + w / 2 + dX, baseY + dY], [cx + w / 2, baseY]], dark);
      [0.3, 0.62].forEach(function (f) {
        line(cx + w / 2 + dX * f, baseY - h + dY * f, cx + w / 2 + dX * f, baseY + dY * f, mixHex(dark, ink, 0.4), 0.004);
      });
      // top opening + load
      poly([[cx - w / 2, baseY - h], [cx - w / 2 + dX, baseY - h + dY], [cx + w / 2 + dX, baseY - h + dY], [cx + w / 2, baseY - h]], mixHex(col, ink, 0.6));
      loadHeap(o.load, cx, baseY - h, w * 0.98, o.frac == null ? 0.7 : o.frac, dX, dY);
      // long side with vertical ribs
      rect(cx - w / 2, baseY - h, w, h, col);
      var ribs = Math.max(8, Math.round(w / 0.045));
      for (var k = 0; k <= ribs; k++) {
        var rx = cx - w / 2 + w * k / ribs;
        line(rx, baseY - h + 0.006, rx, baseY - 0.006, dark, Math.max(0.003, w * 0.007), 0.75);
        line(rx + w * 0.008, baseY - h + 0.006, rx + w * 0.008, baseY - 0.006, lite, Math.max(0.002, w * 0.004), 0.55);
      }
      rect(cx - w / 2, baseY - h, w, h * 0.09, lite);                    // top rail
      rect(cx - w / 2, baseY - h * 0.14, w, h * 0.14, dark);            // bottom rail
      rect(cx - w / 2, baseY - h * 0.52, w, h * 0.13, o.stripeCol || fleet2, 0.92); // fleet stripe
      if (w > 0.2) { // abstract plate
        var pw = w * 0.22, ph = h * 0.34;
        rect(cx - pw / 2, baseY - h * 0.86, pw, ph, paper, 0.94);
        rect(cx - pw / 2, baseY - h * 0.86, pw, ph * 0.3, o.stripeCol || fleet2);
        rect(cx - pw * 0.4, baseY - h * 0.86 + ph * 0.5, pw * 0.8, ph * 0.14, ink, 0.8);
      }
      // front hook bar + corner posts + rear rollers
      line(cx - w / 2 + w * 0.02, baseY - h, cx - w / 2 + w * 0.02, baseY - h - h * 0.16, steel, Math.max(0.005, w * 0.012));
      disc(cx - w / 2 + w * 0.02, baseY - h - h * 0.17, Math.max(0.006, w * 0.014), steel);
      rect(cx - w / 2 - 0.004, baseY - h, w * 0.02, h, dark);
      rect(cx + w / 2 - w * 0.016, baseY - h, w * 0.02, h, dark);
      disc(cx + w * 0.42, baseY + 0.004, Math.max(0.008, w * 0.02), ink);
      disc(cx + w * 0.42, baseY + 0.004, Math.max(0.004, w * 0.009), steel);
      counts.skips++;
      noteLoad(o.load, o.frac == null ? 0.7 : o.frac);
      return { hook: [cx - w / 2 + w * 0.02, baseY - h - h * 0.17], topY: baseY - h, h: h };
    }
    function hooklift(cx, groundY, w, o) {
      o = o || {};
      var dir = o.dir || flip, cabCol = o.cabCol || mixHex(deep, ink, 0.2);
      var wheelR = w * 0.054, chassisY = -w * 0.138;
      gShadow(cx, groundY, w * 1.05, 0.26);
      ctx.save(); ctx.translate(cx, groundY); ctx.scale(dir, 1);
      // tilted subframe rails (rear pivot low, front raised)
      var tilt = o.tilt == null ? 0.3 : o.tilt;
      var pivX = -w * 0.46, pivY = chassisY - w * 0.01;
      ctx.save(); ctx.translate(pivX, pivY); ctx.rotate(-tilt);
      rect(0, -w * 0.018, w * 0.72, w * 0.02, steel);
      for (var rl = 0; rl < 6; rl++) disc(w * 0.06 + rl * w * 0.12, -w * 0.026, w * 0.011, mixHex(steel, ink, 0.3));
      ctx.restore();
      // container riding the subframe, rear rollers at the pivot
      var contW = w * 0.78;
      ctx.save(); ctx.translate(pivX, pivY); ctx.rotate(-tilt);
      container(contW / 2 + w * 0.01, -w * 0.032, contW, {
        load: o.load || 'mixed', frac: o.frac == null ? 0.72 : o.frac, shadow: false,
        col: o.contCol || mixHex(fleet, ink, 0.08)
      });
      ctx.restore();
      // hook arm: curved jib from subframe front over the container hook bar
      var frontX = pivX + Math.cos(tilt) * w * 0.68, frontY = pivY - Math.sin(tilt) * w * 0.68;
      // container hook-bar point, rotated with the subframe about the pivot
      var hRelX = w * 0.01 + contW * 0.02, hRelY = -w * 0.032 - contW * 0.27 * 1.17;
      var hookX = pivX + hRelX * Math.cos(tilt) + hRelY * Math.sin(tilt);
      var hookY = pivY - hRelX * Math.sin(tilt) + hRelY * Math.cos(tilt);
      ctx.strokeStyle = mixHex(cabCol, ink, 0.15); ctx.lineWidth = w * 0.034; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(w * 0.14, chassisY);
      ctx.quadraticCurveTo(hookX + w * 0.34, hookY - w * 0.13, hookX, hookY);
      ctx.stroke();
      disc(hookX, hookY, w * 0.02, steel); disc(hookX, hookY, w * 0.009, ink);
      line(w * 0.05, chassisY + w * 0.01, frontX - w * 0.08, frontY + w * 0.05, steel, w * 0.016); // lift ram
      line(w * 0.05, chassisY + w * 0.01, (w * 0.05 + frontX) / 2, (chassisY + frontY) / 2, mixHex(soft, paper, 0.4), w * 0.01);
      // chassis, tank, cab (compact reuse of truck language)
      rect(-w * 0.5, chassisY, w * 0.98, w * 0.036, steel);
      rr(w * 0.04, -w * 0.115, w * 0.15, w * 0.06, w * 0.03, mixHex(soft, deep, 0.35));
      var cabX0 = w * 0.22, cabX1 = w * 0.5, cabTop = -w * 0.345, cabBot = -w * 0.062;
      poly([[cabX0, cabBot], [cabX0, cabTop + w * 0.02], [cabX0 + w * 0.03, cabTop],
            [cabX1 - w * 0.085, cabTop], [cabX1 - w * 0.015, cabTop + w * 0.13],
            [cabX1, cabTop + w * 0.2], [cabX1, cabBot]], cabCol);
      poly([[cabX0 + w * 0.05, cabTop + w * 0.028], [cabX1 - w * 0.095, cabTop + w * 0.028],
            [cabX1 - w * 0.04, cabTop + w * 0.135], [cabX0 + w * 0.05, cabTop + w * 0.135]], glass);
      poly([[cabX0 + w * 0.085, cabTop + w * 0.135], [cabX0 + w * 0.16, cabTop + w * 0.028],
            [cabX0 + w * 0.2, cabTop + w * 0.028], [cabX0 + w * 0.125, cabTop + w * 0.135]], paper, 0.55);
      rect(cabX0, -w * 0.145, cabX1 - cabX0, w * 0.032, fleet2);
      rect(cabX0 + w * 0.02, -w * 0.1, w * 0.09, w * 0.014, steel);
      rect(cabX1 - w * 0.03, cabBot - w * 0.028, w * 0.045, w * 0.045, mixHex(steel, ink, 0.25));
      rr(cabX1 - w * 0.062, cabTop + w * 0.185, w * 0.045, w * 0.032, w * 0.01, mixHex(fleet, paper, 0.65));
      line(cabX1 - w * 0.07, cabTop + w * 0.05, cabX1 - w * 0.015, cabTop + w * 0.035, ink, w * 0.008);
      rr(cabX1 - w * 0.028, cabTop + w * 0.02, w * 0.02, w * 0.075, w * 0.008, ink);
      ell(cabX0 + w * 0.06, cabTop - w * 0.016, w * 0.045, w * 0.02, fleet2, lowSun ? 0.5 : 0.28);
      rr(cabX0 + w * 0.045, cabTop - w * 0.03, w * 0.03, w * 0.03, w * 0.012, fleet2);
      // rear stabiliser roller bar touching ground
      line(-w * 0.46, chassisY + w * 0.02, -w * 0.54, -w * 0.014, steel, w * 0.018);
      disc(-w * 0.545, -w * 0.014, w * 0.02, ink);
      [[-w * 0.38], [-w * 0.23], [w * 0.375]].forEach(function (wx) {
        ctx.strokeStyle = mixHex(cabCol, ink, 0.35); ctx.lineWidth = w * 0.016;
        ctx.beginPath(); ctx.arc(wx[0], -wheelR, wheelR * 1.22, PI * 1.02, PI * 1.98); ctx.stroke();
        wheel(wx[0], -wheelR, wheelR, soft);
      });
      ctx.restore();
      counts.trucks++;
      return {};
    }

    /* ---------- excavator / wheel loader / conveyor / shed ---------- */
    function excavator(cx, groundY, w, o) {
      o = o || {};
      var dir = o.dir || flip, bodyCol = o.col || mixHex(fleet, deep, 0.35);
      gShadow(cx, groundY, w * 0.95, 0.26);
      ctx.save(); ctx.translate(cx, groundY); ctx.scale(dir, 1);
      // tracks
      rr(-w * 0.3, -w * 0.14, w * 0.58, w * 0.14, w * 0.07, ink);
      rr(-w * 0.27, -w * 0.115, w * 0.52, w * 0.09, w * 0.045, mixHex(ink, deep, 0.5));
      for (var tp = 0; tp < 13; tp++) line(-w * 0.28 + tp * w * 0.045, -w * 0.138, -w * 0.28 + tp * w * 0.045, -w * 0.004, deep, w * 0.008, 0.8);
      for (var rl = 0; rl < 5; rl++) disc(-w * 0.2 + rl * w * 0.1, -w * 0.07, w * 0.032, steel);
      disc(-w * 0.24, -w * 0.07, w * 0.045, mixHex(steel, ink, 0.3));
      disc(w * 0.22, -w * 0.07, w * 0.045, mixHex(steel, ink, 0.3));
      rect(-w * 0.16, -w * 0.185, w * 0.34, w * 0.05, mixHex(bodyCol, ink, 0.3)); // slew ring / frame
      // upper body + counterweight
      poly([[-w * 0.34, -w * 0.185], [-w * 0.36, -w * 0.36], [-w * 0.3, -w * 0.44],
            [w * 0.1, -w * 0.44], [w * 0.16, -w * 0.185]], bodyCol);
      poly([[-w * 0.36, -w * 0.36], [-w * 0.3, -w * 0.44], [-w * 0.2, -w * 0.44], [-w * 0.24, -w * 0.185], [-w * 0.34, -w * 0.185]], mixHex(bodyCol, ink, 0.28));
      for (var vn = 0; vn < 4; vn++) line(-w * 0.14 + vn * w * 0.045, -w * 0.42, -w * 0.14 + vn * w * 0.045, -w * 0.3, ink, w * 0.01, 0.45); // vents
      rect(-w * 0.34, -w * 0.27, w * 0.46, w * 0.035, fleet2); // stripe
      // cab with glass, guard bars, beacon, handrail
      poly([[w * 0.02, -w * 0.44], [w * 0.02, -w * 0.66], [w * 0.2, -w * 0.66], [w * 0.24, -w * 0.44]], mixHex(bodyCol, ink, 0.12));
      poly([[w * 0.045, -w * 0.63], [w * 0.185, -w * 0.63], [w * 0.215, -w * 0.47], [w * 0.045, -w * 0.47]], glass);
      poly([[w * 0.07, -w * 0.47], [w * 0.13, -w * 0.63], [w * 0.16, -w * 0.63], [w * 0.1, -w * 0.47]], paper, 0.5);
      for (var gb = 0; gb < 3; gb++) line(w * (0.08 + gb * 0.05), -w * 0.64, w * (0.1 + gb * 0.05), -w * 0.46, ink, w * 0.007, 0.55);
      rr(w * 0.05, -w * 0.7, w * 0.032, w * 0.032, w * 0.012, fleet2);
      line(-w * 0.3, -w * 0.47, w * 0.0, -w * 0.47, steel, w * 0.008);
      line(-w * 0.3, -w * 0.47, -w * 0.3, -w * 0.44, steel, w * 0.008);
      // boom, stick, bucket (pose jittered, bucket ends over +x)
      var foot = [w * 0.14, -w * 0.4];
      var elbow = [w * rng.range(0.36, 0.44), -w * rng.range(0.72, 0.82)];
      var wrist = [w * rng.range(0.66, 0.76), -w * rng.range(0.42, 0.52)];
      function beam(p, q, lw, col) {
        var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
        var nx = -dy / len, ny = dx / len;
        poly([[p[0] + nx * lw / 2, p[1] + ny * lw / 2], [q[0] + nx * lw * 0.32, q[1] + ny * lw * 0.32],
              [q[0] - nx * lw * 0.32, q[1] - ny * lw * 0.32], [p[0] - nx * lw / 2, p[1] - ny * lw / 2]], col);
        disc(p[0], p[1], lw * 0.55, mixHex(col, ink, 0.3)); disc(p[0], p[1], lw * 0.26, steel);
      }
      beam(foot, elbow, w * 0.11, bodyCol);
      beam(elbow, wrist, w * 0.075, mixHex(bodyCol, ink, 0.08));
      // hydraulic cylinders
      line(w * 0.02, -w * 0.3, (foot[0] + elbow[0]) / 2, (foot[1] + elbow[1]) / 2, steel, w * 0.028);
      line(w * 0.02, -w * 0.3, foot[0] + (elbow[0] - foot[0]) * 0.28, foot[1] + (elbow[1] - foot[1]) * 0.28, mixHex(soft, paper, 0.4), w * 0.018);
      line(elbow[0] - w * 0.06, elbow[1] + w * 0.05, (elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2, steel, w * 0.02);
      disc(elbow[0], elbow[1], w * 0.045, mixHex(bodyCol, ink, 0.3)); disc(elbow[0], elbow[1], w * 0.02, steel);
      disc(wrist[0], wrist[1], w * 0.035, mixHex(bodyCol, ink, 0.3)); disc(wrist[0], wrist[1], w * 0.016, steel);
      // bucket: curled shell + teeth + load spilling
      var bx = wrist[0], by = wrist[1];
      poly([[bx - w * 0.02, by], [bx + w * 0.13, by + w * 0.03], [bx + w * 0.15, by + w * 0.14],
            [bx + w * 0.05, by + w * 0.2], [bx - w * 0.06, by + w * 0.13]], mixHex(bodyCol, ink, 0.35));
      poly([[bx + w * 0.005, by + w * 0.02], [bx + w * 0.115, by + w * 0.045], [bx + w * 0.12, by + w * 0.12],
            [bx + w * 0.04, by + w * 0.16]], mixHex(ink, deep, 0.4));
      for (var th = 0; th < 4; th++)
        poly([[bx + w * (0.02 + th * 0.035), by + w * 0.185], [bx + w * (0.045 + th * 0.035), by + w * 0.185],
              [bx + w * (0.032 + th * 0.035), by + w * 0.235]], steel);
      ctx.restore();
      counts.machines++;
      return { bucket: [cx + dir * (bx + w * 0.05), groundY + by + w * 0.22], wrist: [cx + dir * bx, groundY + by] };
    }
    function loader(cx, groundY, w, o) {
      o = o || {};
      var dir = o.dir || flip, bodyCol = o.col || mixHex(fleet, deep, 0.3);
      gShadow(cx, groundY, w * 0.95, 0.26);
      ctx.save(); ctx.translate(cx, groundY); ctx.scale(dir, 1);
      var wr = w * 0.11;
      // rear body + counterweight + exhaust
      poly([[-w * 0.42, -w * 0.16], [-w * 0.44, -w * 0.42], [-w * 0.36, -w * 0.5],
            [-w * 0.05, -w * 0.5], [-w * 0.02, -w * 0.16]], bodyCol);
      poly([[-w * 0.44, -w * 0.42], [-w * 0.36, -w * 0.5], [-w * 0.26, -w * 0.5], [-w * 0.3, -w * 0.16], [-w * 0.42, -w * 0.16]], mixHex(bodyCol, ink, 0.28));
      for (var vn = 0; vn < 3; vn++) line(-w * 0.2 + vn * w * 0.04, -w * 0.47, -w * 0.2 + vn * w * 0.04, -w * 0.36, ink, w * 0.009, 0.45);
      rect(-w * 0.42, -w * 0.3, w * 0.38, w * 0.032, fleet2);
      rect(-w * 0.12, -w * 0.62, w * 0.024, w * 0.13, steel);
      // cab
      poly([[-w * 0.16, -w * 0.5], [-w * 0.14, -w * 0.78], [w * 0.08, -w * 0.78], [w * 0.12, -w * 0.5]], mixHex(bodyCol, ink, 0.1));
      poly([[-w * 0.115, -w * 0.75], [w * 0.06, -w * 0.75], [w * 0.09, -w * 0.54], [-w * 0.115, -w * 0.54]], glass);
      poly([[-w * 0.08, -w * 0.54], [-w * 0.02, -w * 0.75], [w * 0.01, -w * 0.75], [-w * 0.05, -w * 0.54]], paper, 0.5);
      rr(-w * 0.1, -w * 0.815, w * 0.03, w * 0.03, w * 0.011, fleet2);
      // front frame + lift arms raised to bucket
      poly([[w * 0.02, -w * 0.16], [w * 0.05, -w * 0.42], [w * 0.3, -w * 0.42], [w * 0.32, -w * 0.16]], mixHex(bodyCol, ink, 0.18));
      var pivot = [w * 0.08, -w * 0.44], bTop = [w * 0.52, -w * rng.range(0.62, 0.72)];
      var dx = bTop[0] - pivot[0], dy = bTop[1] - pivot[1], len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len, lw = w * 0.07;
      poly([[pivot[0] + nx * lw / 2, pivot[1] + ny * lw / 2], [bTop[0] + nx * lw * 0.3, bTop[1] + ny * lw * 0.3],
            [bTop[0] - nx * lw * 0.3, bTop[1] - ny * lw * 0.3], [pivot[0] - nx * lw / 2, pivot[1] - ny * lw / 2]], bodyCol);
      line(w * 0.16, -w * 0.2, (pivot[0] + bTop[0]) / 2, (pivot[1] + bTop[1]) / 2, steel, w * 0.024);
      disc(pivot[0], pivot[1], w * 0.04, mixHex(bodyCol, ink, 0.3));
      // bucket tipped, load spilling from lip
      var bx = bTop[0], by = bTop[1];
      poly([[bx - w * 0.03, by - w * 0.05], [bx + w * 0.16, by + w * 0.02], [bx + w * 0.17, by + w * 0.13],
            [bx + w * 0.02, by + w * 0.16], [bx - w * 0.05, by + w * 0.05]], mixHex(bodyCol, ink, 0.35));
      poly([[bx, by - w * 0.02], [bx + w * 0.14, by + w * 0.035], [bx + w * 0.145, by + w * 0.11], [bx + w * 0.02, by + w * 0.125]], mixHex(ink, deep, 0.4));
      // wheels (big, deep tread) + mudguards + steps
      [[-w * 0.28], [w * 0.24]].forEach(function (wx) {
        ctx.strokeStyle = mixHex(bodyCol, ink, 0.3); ctx.lineWidth = w * 0.02;
        ctx.beginPath(); ctx.arc(wx[0], -wr, wr * 1.18, PI * 1.05, PI * 1.95); ctx.stroke();
        wheel(wx[0], -wr, wr, mixHex(bodyCol, paper, 0.25));
      });
      rect(-w * 0.06, -w * 0.24, w * 0.09, w * 0.014, steel);
      rect(-w * 0.06, -w * 0.17, w * 0.09, w * 0.014, steel);
      ctx.restore();
      counts.machines++;
      return { bucket: [cx + dir * (bx + w * 0.15), groundY + by + w * 0.14] };
    }
    function conveyor(x1, y1, x2, y2, wdt) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len;
      // support legs
      [0.18, 0.55, 0.88].forEach(function (t) {
        var lx = x1 + dx * t, ly = y1 + dy * t;
        line(lx, ly, lx - 0.03, ly + Math.abs(ly) * 0 + (horizon + (ay - horizon) * 0.62 - ly), steel, 0.008, 0.9);
        line(lx, ly, lx + 0.03, horizon + (ay - horizon) * 0.62, steel, 0.008, 0.9);
      });
      // truss chords + diagonals
      line(x1 + nx * wdt, y1 + ny * wdt, x2 + nx * wdt, y2 + ny * wdt, steel, 0.007);
      line(x1 - nx * wdt, y1 - ny * wdt, x2 - nx * wdt, y2 - ny * wdt, steel, 0.007);
      var seg = Math.max(6, Math.round(len / 0.045));
      for (var k = 0; k < seg; k++) {
        var t0 = k / seg, t1 = (k + 1) / seg;
        line(x1 + dx * t0 + nx * wdt, y1 + dy * t0 + ny * wdt, x1 + dx * t1 - nx * wdt, y1 + dy * t1 - ny * wdt, deep, 0.0035, 0.8);
        line(x1 + dx * t0 - nx * wdt, y1 + dy * t0 - ny * wdt, x1 + dx * t1 + nx * wdt, y1 + dy * t1 + ny * wdt, deep, 0.0035, 0.55);
      }
      // belt + load stream on it + head drum
      line(x1, y1, x2, y2, ink, wdt * 1.15);
      for (var b = 0; b < seg * 2; b++) {
        var bt = rng.range(0.02, 0.98);
        disc(x1 + dx * bt + rng.range(-0.006, 0.006), y1 + dy * bt - wdt * 0.7, rng.range(0.004, 0.009), rng.pick([mid, deep, soft]));
      }
      disc(x2, y2, wdt * 1.15, steel); disc(x2, y2, wdt * 0.5, ink);
      disc(x1, y1, wdt * 1.05, steel); disc(x1, y1, wdt * 0.45, ink);
    }
    function shed(cx, baseY, w, h, o) {
      o = o || {};
      var wall = mixHex(soft, mid, 0.35), roof = mixHex(deep, mid, 0.3);
      gShadow(cx, baseY, w * 1.02, 0.2);
      // side wall (oblique) + front wall
      var dX = w * 0.09, dY = -h * 0.16;
      poly([[cx + w / 2, baseY], [cx + w / 2 + dX, baseY + dY], [cx + w / 2 + dX, baseY + dY - h * 0.82], [cx + w / 2, baseY - h * 0.82]], mixHex(wall, ink, 0.22));
      rect(cx - w / 2, baseY - h * 0.82, w, h * 0.82, wall);
      // cladding lines
      for (var cl = 0; cl < Math.round(w / 0.035); cl++)
        line(cx - w / 2 + cl * 0.035, baseY - h * 0.82, cx - w / 2 + cl * 0.035, baseY, ink, 0.002, 0.18);
      // pitched roof with ridge, rooflights, gutter
      poly([[cx - w / 2 - 0.02, baseY - h * 0.82], [cx, baseY - h], [cx + w / 2 + 0.02, baseY - h * 0.82]], roof);
      poly([[cx, baseY - h], [cx + w / 2 + 0.02, baseY - h * 0.82], [cx + w / 2 + dX, baseY - h * 0.82 + dY], [cx + dX, baseY - h + dY]], mixHex(roof, ink, 0.25));
      for (var rf = 0; rf < 4; rf++) {
        var rx = cx - w * 0.36 + rf * w * 0.2;
        poly([[rx, baseY - h * 0.9], [rx + w * 0.11, baseY - h * 0.9], [rx + w * 0.13, baseY - h * 0.845], [rx + w * 0.02, baseY - h * 0.845]], mixHex(soft, paper, 0.5), 0.85);
      }
      line(cx - w / 2 - 0.02, baseY - h * 0.82, cx + w / 2 + 0.02, baseY - h * 0.82, steel, 0.008);
      // open bay: dark interior with container + pile silhouettes, lit rim
      var bayW = w * 0.52, bayH = h * 0.62, bayX = cx - w * 0.42, bayY = baseY - bayH;
      rect(bayX, bayY, bayW, bayH, mixHex(ink, deep, 0.25));
      ctx.save(); ctx.beginPath(); ctx.rect(bayX, bayY, bayW, bayH); ctx.clip();
      rect(bayX, bayY, bayW, bayH * 0.3, ink, 0.55);
      container(bayX + bayW * 0.52, baseY - 0.004, bayW * 0.82, { load: o.load || 'mixed', frac: 0.65, shadow: false, col: mixHex(fleet, ink, 0.3) });
      pile(bayX + bayW * 0.16, baseY - 0.002, bayW * 0.4, bayH * 0.42, 'rubble');
      // interior light strips
      for (var il = 0; il < 3; il++) rect(bayX + bayW * (0.12 + il * 0.32), bayY + bayH * 0.06, bayW * 0.18, 0.008, mixHex(fleet, paper, 0.6), 0.95);
      ctx.restore();
      ctx.strokeStyle = steel; ctx.lineWidth = 0.007; ctx.strokeRect(bayX, bayY, bayW, bayH);
      // roller door beside the bay, slats + windows
      var doorX = cx + w * 0.18, doorW = w * 0.26, doorH = h * 0.58;
      rect(doorX, baseY - doorH, doorW, doorH, mixHex(soft, deep, 0.3));
      for (var sl = 0; sl < 9; sl++) line(doorX, baseY - doorH + sl * doorH / 9, doorX + doorW, baseY - doorH + sl * doorH / 9, ink, 0.0024, 0.35);
      for (var dw = 0; dw < 3; dw++) rect(doorX + doorW * (0.1 + dw * 0.32), baseY - doorH * 0.88, doorW * 0.2, doorH * 0.12, glass, 0.9);
      signPlate(cx + w * 0.2, baseY - h * 0.78, w * 0.24, h * 0.13, fleet2);
      // columns + bollards
      [-0.48, 0.14, 0.48].forEach(function (f) { rect(cx + w * f - 0.006, baseY - h * 0.82, 0.012, h * 0.82, steel); });
      [-0.44, 0.12, 0.44].forEach(function (f) {
        rect(cx + w * f - 0.009, baseY - 0.055, 0.018, 0.055, fleet2);
        rect(cx + w * f - 0.009, baseY - 0.055, 0.018, 0.012, ink, 0.7);
      });
    }
    function hoarding(baseY, h) {
      // site hoarding panels past both edges, poster plates abstract
      rect(-ax - 0.02, baseY - h, ax * 2 + 0.04, h, mixHex(deep, mid, 0.35));
      for (var px = -ax - 0.02; px < ax + 0.04; px += 0.16) {
        line(px, baseY - h, px, baseY, ink, 0.003, 0.4);
        rect(px + 0.008, baseY - h + 0.01, 0.144, 0.012, paper, 0.35);
      }
      line(-ax - 0.02, baseY - h, ax + 0.02, baseY - h, steel, 0.006);
      var posters = Math.max(3, Math.round(ax * 5));
      for (var p = 0; p < posters; p++) {
        var pxx = -ax + (p + rng.range(0.15, 0.6)) * (ax * 2 / posters);
        signPlate(pxx, baseY - h * rng.range(0.78, 0.9), 0.07, h * 0.46, rng.pick([fleet, fleet2, mid]));
      }
      speckle(-ax, baseY - h * 0.2, ax, baseY, 120, [ink, deep], 0.0016, 0.0036, 0.5);
    }
    function dust(x, y, n, spread) {
      for (var k = 0; k < n; k++)
        ell(x + rng.range(-spread, spread), y + rng.range(-spread * 0.4, spread * 0.4),
          rng.range(0.014, 0.04), rng.range(0.008, 0.02), mixHex(soft, paper, 0.4), rng.range(0.14, 0.3));
    }
    function fallingLoad(x, yTop, yBot, kind) {
      var n = 26;
      for (var k = 0; k < n; k++) {
        var t = Math.pow(rng(), 0.7);
        disc(x + rng.range(-0.016, 0.016) * (0.4 + t), yTop + (yBot - yTop) * t,
          rng.range(0.003, 0.008), rng.pick([mid, deep, soft, ink]), rng.range(0.6, 1));
      }
      dust(x, yBot, 5, 0.05);
    }

    /* ---------- scene furniture ---------- */
    function worker(x, groundY, h, dir) {
      // yard worker for scale: hi-vis stripe, hard hat, boots (abstract figure)
      gShadow(x, groundY, h * 0.5, 0.22);
      var legY = groundY - h * 0.46, hipY = groundY - h * 0.52, shY = groundY - h * 0.8;
      line(x - h * 0.07, hipY, x - h * 0.09, groundY - h * 0.03, ink, h * 0.085);
      line(x + h * 0.07, hipY, x + h * 0.1, groundY - h * 0.03, ink, h * 0.085);
      rect(x - h * 0.15, groundY - h * 0.035, h * 0.13, h * 0.035, ink);
      rect(x + h * 0.05, groundY - h * 0.035, h * 0.13, h * 0.035, ink);
      poly([[x - h * 0.13, hipY], [x - h * 0.11, shY], [x + h * 0.11, shY], [x + h * 0.13, hipY]], fleet2);
      rect(x - h * 0.125, groundY - h * 0.66, h * 0.25, h * 0.05, paper, 0.9);
      rect(x - h * 0.12, groundY - h * 0.56, h * 0.24, h * 0.04, paper, 0.75);
      line(x + dir * h * 0.11, shY + h * 0.03, x + dir * h * 0.2, hipY + h * 0.04, mixHex(fleet2, ink, 0.25), h * 0.07);
      line(x - dir * h * 0.11, shY + h * 0.03, x - dir * h * 0.17, hipY + h * 0.02, mixHex(fleet2, ink, 0.35), h * 0.07);
      disc(x, groundY - h * 0.885, h * 0.085, mixHex(soft, deep, 0.35));
      ctx.fillStyle = paper; ctx.beginPath();
      ctx.arc(x, groundY - h * 0.9, h * 0.1, PI, TAU); ctx.fill();
      rect(x - h * 0.13, groundY - h * 0.915, h * 0.26, h * 0.028, paper);
    }
    function gy(f) { return horizon + (ay - horizon) * f; }
    function cone(x, y, s) {
      gShadow(x, y, s * 1.1, 0.2);
      poly([[x - s * 0.42, y], [x - s * 0.1, y - s], [x + s * 0.1, y - s], [x + s * 0.42, y]], fleet2);
      poly([[x - s * 0.27, y - s * 0.42], [x + s * 0.27, y - s * 0.42], [x + s * 0.2, y - s * 0.66], [x - s * 0.2, y - s * 0.66]], paper);
      rect(x - s * 0.55, y - s * 0.07, s * 1.1, s * 0.07, mixHex(fleet2, ink, 0.3));
    }
    function foregroundSkip(side) {
      var w = Math.min(ax * 0.92, 0.55);
      skip(side * (ax + w * 0.16), ay + 0.1, w, {
        load: rng.pick(['rubble', 'mixed', 'timber']), frac: rng.range(0.55, 0.9),
        col: mixHex(fleet, ink, 0.1), shadow: false
      });
    }
    function backStacks(yBase, scale, n) {
      for (var k = 0; k < n; k++) {
        var x = -ax + (k + rng.range(0.2, 0.8)) * (ax * 2 / n);
        if (rng() < 0.72) skipStack(x, yBase + rng.range(-0.008, 0.012), scale * rng.range(0.85, 1.15), rng.int(2, 5), { shadowAlpha: 0.14 });
        else skip(x, yBase, scale, { load: rng.pick(['mixed', 'soil', 'green', 'empty']), frac: rng.range(0.3, 0.85), shadowAlpha: 0.14 });
      }
    }
    function roadBand(yTop) {
      rect(-ax - 0.02, yTop, ax * 2 + 0.04, ay - yTop + 0.02, mixHex(deep, ink, 0.45));
      rect(-ax - 0.02, yTop, ax * 2 + 0.04, 0.014, soft, 0.8); // kerb
      line(-ax - 0.02, yTop + (ay - yTop) * 0.55, ax + 0.02, yTop + (ay - yTop) * 0.55, paper, 0.008, 0.85, [0.07, 0.055]);
      line(-ax - 0.02, ay - 0.011, ax + 0.02, ay - 0.011, paper, 0.007, 0.75, [0.06, 0.04]); // painted edge line
      speckle(-ax, yTop + 0.02, ax, ay, 260, [soft, mid, ink], 0.0016, 0.0038, 0.5);
    }

    /* ---------- the twelve families ---------- */
    var LOAD_KINDS = ['rubble', 'timber', 'soil', 'green', 'mixed'];
    function scene() {
      var id = fam.id, k;
      if (id === 'aerial-yard-plan') { aerial(); return; }
      backdrop();
      if (id === 'yard-stacks') {
        backStacks(gy(0.15), 0.17, Math.max(4, Math.round(ax * 7)));
        // mid rows of nested stacks, receding sizes
        var rows = portrait ? 3 : 2;
        for (var r = 0; r < rows; r++) {
          var yB = gy(0.3 + r * 0.17), sc = 0.19 + r * 0.06;
          var n = Math.max(3, Math.round(ax * 2 / (sc * 1.22)));
          for (k = 0; k < n; k++) {
            var x = -ax + (k + 0.5) * (ax * 2 / n) + rng.range(-0.02, 0.02);
            if (rng() < 0.22) skip(x, yB, sc * 1.05, { load: rng.pick(LOAD_KINDS), frac: rng.range(0.4, 0.9) });
            else skipStack(x, yB, sc * rng.range(0.9, 1.05), rng.int(3, 6));
          }
        }
        truck(flip * ax * 0.14, gy(0.88), heroW * 0.86, { mode: 'empty', dir: flip });
        foregroundSkip(-flip);
      } else if (id === 'chain-lift-delivery') {
        backStacks(gy(0.15), 0.17, Math.max(4, Math.round(ax * 6)));
        hoarding(gy(0.3), 0.13);
        var gY = gy(0.8), tw = Math.min(heroW, ax * 1.88 / 1.72);
        var skipW = tw * 0.58, gapD = tw * 0.14, spanD = tw + gapD + skipW;
        var truckCx = flip * (spanD / 2 - tw / 2), skipCx = -flip * (spanD / 2 - skipW / 2);
        var lugs = skip(skipCx, gY - 0.02, skipW, { load: 'empty', frac: 0, hRatio: 0.38 });
        dust(skipCx, gY, 6, skipW * 0.4);
        var tr = truck(truckCx, gY, tw, { mode: 'arms', dir: flip, tipShift: -tw * 0.17 });
        chain(tr.tips.farL[0], tr.tips.farL[1], lugs.farL[0], lugs.farL[1], 0);
        chain(tr.tips.farR[0], tr.tips.farR[1], lugs.farR[0], lugs.farR[1], 0);
        chain(tr.tips.nearL[0], tr.tips.nearL[1], lugs.nearL[0], lugs.nearL[1], 0);
        chain(tr.tips.nearR[0], tr.tips.nearR[1], lugs.nearR[0], lugs.nearR[1], 0);
        cone(skipCx - flip * skipW * 0.66, gy(0.92), 0.055);
        cone(flip * ax * 0.82, gy(0.92), 0.06);
        if (portrait) foregroundSkip(flip);
      } else if (id === 'six-skip-load') {
        backStacks(gy(0.15), 0.2, Math.max(4, Math.round(ax * 6)));
        var gY2 = gy(0.72);
        roadBand(gy(0.74));
        truck(-flip * ax * 0.68, gy(0.34), heroW * 0.42, { mode: 'single', dir: flip, load: 'mixed', frac: 0.7, beacon: false });
        var hero = truck(flip * ax * 0.05, gY2, heroW * 1.02, { mode: 'stack', stackN: 6, dir: flip });
        dust(hero.skipCx - flip * heroW * 0.4, gY2, 7, 0.09);
        // speed streaks in the fence line
        for (k = 0; k < 6; k++)
          line(-flip * ax, gy(0.3) + k * 0.045, -flip * ax * rng.range(0.2, 0.55), gy(0.3) + k * 0.045, paper, 0.004, 0.35);
        if (portrait) foregroundSkip(-flip);
      } else if (id === 'roro-exchange') {
        backStacks(gy(0.15), 0.2, Math.max(4, Math.round(ax * 6)));
        pile(-flip * ax * 0.78, gy(0.34), 0.34, 0.13, 'aggregate');
        var gY3 = gy(0.8);
        hooklift(flip * ax * 0.08, gY3, heroW * 1.04, { dir: flip, tilt: rng.range(0.26, 0.36), load: rng.pick(LOAD_KINDS), frac: rng.range(0.6, 0.9) });
        container(-flip * ax * 0.72, gy(0.97), Math.min(ax * 0.95, 0.58), { load: rng.pick(LOAD_KINDS), frac: rng.range(0.4, 0.85), col: mixHex(fleet, ink, 0.18) });
        cone(flip * ax * 0.86, gy(0.93), 0.058);
        cone(-flip * ax * 0.2, gy(0.95), 0.05);
      } else if (id === 'sorting-bays') {
        var kinds = ['rubble', 'timber', 'green', 'soil', 'scrap', 'aggregate'];
        var nb = portrait ? 2 : 3, bw = ax * 2 / nb * 0.92;
        for (k = 0; k < nb; k++) {
          var bx = -ax + (k + 0.5) * (ax * 2 / nb);
          bay(bx, gy(0.42), bw, 0.13, kinds[(k + rng.int(0, 2)) % kinds.length], [fleet, fleet2, mid][k % 3]);
        }
        if (portrait) for (k = 0; k < 2; k++)
          bay(-ax + (k + 0.5) * ax, gy(0.62), ax * 0.92, 0.12, kinds[(k + 3) % kinds.length], [fleet2, fleet][k]);
        var ld = loader(-flip * ax * 0.34, gy(0.88), heroW * 0.62, { dir: flip });
        var heroSkip = skip(flip * ax * 0.52, gy(0.9), Math.min(ax * 0.85, 0.52), { load: 'rubble', frac: 0.72, hRatio: 0.42 });
        fallingLoad(ld.bucket[0], ld.bucket[1], heroSkip.topY - 0.01, 'rubble');
        pile(flip * ax * 0.88, gy(0.66), 0.3, 0.11, 'soil');
      } else if (id === 'transfer-station') {
        shed(-flip * ax * 0.3, gy(0.52), Math.min(ax * 1.45, 1.0), ay * 0.6, { load: 'mixed' });
        pile(flip * ax * 0.8, gy(0.58), 0.4, 0.16, 'aggregate');
        container(flip * ax * 0.42, gy(0.66), Math.min(ax * 0.78, 0.5), { load: 'aggregate', frac: 0.55, col: mixHex(fleet, ink, 0.15) });
        conveyor(flip * ax * 0.78, gy(0.52), flip * ax * 0.42, gy(0.3), 0.02);
        fallingLoad(flip * ax * 0.42, gy(0.31), gy(0.5), 'aggregate');
        var ex = excavator(-flip * ax * 0.44, gy(0.9), heroW * 0.56, { dir: flip });
        var hs = skip(flip * ax * 0.4, gy(0.93), Math.min(ax * 0.8, 0.5), { load: 'mixed', frac: 0.8, hRatio: 0.42 });
        fallingLoad(ex.bucket[0], ex.bucket[1], hs.topY - 0.01, 'mixed');
      } else if (id === 'builders-row') {
        hoarding(gy(0.34), 0.17);
        var n2 = ax < 0.66 ? 3 : 4, sw = ax * 2 / n2 * 0.94;
        for (k = 0; k < n2; k++) {
          var sx2 = -ax + (k + 0.5) * (ax * 2 / n2);
          skip(sx2, gy(0.72) + (k % 2) * 0.012, sw, {
            load: LOAD_KINDS[(k + rng.int(0, 4)) % LOAD_KINDS.length],
            frac: rng.range(0.45, 0.95), hRatio: rng.range(0.36, 0.46),
            col: k % 2 ? mixHex(fleet, ink, 0.13) : fleet
          });
        }
        // plank stack + cones + mixer drum in front
        var px3 = -flip * ax * 0.62, py3 = gy(0.88);
        for (k = 0; k < 6; k++) rect(px3 - 0.14 + rng.range(-0.008, 0.008), py3 - 0.016 * (k + 1), 0.28, 0.014, k % 2 ? soft : mixHex(soft, deep, 0.3));
        cone(flip * ax * 0.3, gy(0.9), 0.06); cone(flip * ax * 0.72, gy(0.86), 0.05);
        var mx3 = flip * ax * 0.58, my3 = gy(0.92);
        gShadow(mx3, my3, 0.24, 0.22);
        // wheelbarrow: tray, load, wheel, legs, handles
        poly([[mx3 - flip * 0.11, my3 - 0.085], [mx3 + flip * 0.1, my3 - 0.085],
              [mx3 + flip * 0.06, my3 - 0.03], [mx3 - flip * 0.07, my3 - 0.03]], mixHex(fleet, ink, 0.15));
        loadHeap('soil', mx3, my3 - 0.082, 0.19, 0.55, 0.01, -0.012);
        noteLoad('soil', 0.55);
        wheel(mx3 + flip * 0.085, my3 - 0.026, 0.026, soft);
        line(mx3 - flip * 0.05, my3 - 0.035, mx3 - flip * 0.055, my3, steel, 0.008);
        line(mx3 - flip * 0.09, my3 - 0.07, mx3 - flip * 0.17, my3 - 0.045, steel, 0.007);
        line(mx3 + flip * 0.02, my3 - 0.035, mx3 + flip * 0.085, my3 - 0.026, steel, 0.007);
        foregroundSkip(-flip);
      } else if (id === 'size-lineup') {
        hoarding(gy(0.3), 0.14);
        // 2, 4, 6, 8, 10, 12 yard progression; two rows when the frame is narrow
        var sizes = [2, 4, 6, 8, 10, 12];
        var rowSets = ax < 0.66 ? [[2, 4, 6], [8, 10, 12]] : [sizes];
        rowSets.forEach(function (row, ri) {
          var widths = row.map(function (s) { return 0.155 + s * 0.0155; });
          var total = widths.reduce(function (a, b) { return a + b; }, 0) + (row.length - 1) * 0.055;
          var scaleF = (ax * 1.78) / total;
          var x = -ax * 0.89, baseY = rowSets.length > 1 ? gy(0.52 + ri * 0.3) : gy(0.76);
          line(-ax * 0.92, baseY + 0.05, ax * 0.92, baseY + 0.05, ink, 0.003, 0.65);
          row.forEach(function (s, idx) {
            var w = widths[idx] * scaleF, hR = 0.54 - s * 0.017;
            var cx = x + w / 2, gi = sizes.indexOf(s);
            skip(cx, baseY, w, {
              load: gi % 2 ? LOAD_KINDS[gi % LOAD_KINDS.length] : 'empty',
              frac: rng.range(0.4, 0.8), hRatio: hR,
              col: gi % 2 ? mixHex(fleet, ink, 0.12) : fleet
            });
            for (var pip = 0; pip < s / 2; pip++)
              disc(cx - (s / 2 - 1) * 0.013 + pip * 0.026, baseY + 0.05, 0.0065, fleet2);
            line(cx - w / 2, baseY + 0.035, cx - w / 2, baseY + 0.065, ink, 0.003, 0.65);
            x += w + 0.055 * scaleF;
          });
          worker(ax * 0.9, baseY, 0.15, -1);
        });
        cone(-ax * 0.88, gy(0.95), 0.055);
      } else if (id === 'excavator-loading') {
        backStacks(gy(0.15), 0.2, Math.max(4, Math.round(ax * 6)));
        pile(-flip * ax * 0.8, gy(0.44), 0.5, 0.2, 'rubble');
        truck(flip * ax * 0.72, gy(0.36), heroW * 0.44, { mode: 'empty', dir: -flip, beacon: false });
        var ex2 = excavator(-flip * ax * 0.36, gy(0.86), heroW * 0.72, { dir: flip });
        var hs2 = skip(flip * ax * 0.42, gy(0.9), Math.min(ax * 0.95, 0.58), { load: 'rubble', frac: 0.85, hRatio: 0.44 });
        fallingLoad(ex2.bucket[0], ex2.bucket[1], hs2.topY - 0.01, 'rubble');
        cone(-flip * ax * 0.85, gy(0.94), 0.058);
        if (portrait) foregroundSkip(flip);
      } else if (id === 'weighbridge-queue') {
        backStacks(gy(0.15), 0.2, Math.max(4, Math.round(ax * 6)));
        var gY4 = gy(0.8);
        // weighbridge plate: flush steel deck, edge lines, corner markers
        var plateW = heroW * 1.18, plateX = flip * ax * 0.02;
        poly([[plateX - plateW / 2, gY4 + 0.012], [plateX + plateW / 2, gY4 + 0.012],
              [plateX + plateW / 2 + 0.05, gY4 + 0.075], [plateX - plateW / 2 + 0.05, gY4 + 0.075]], mixHex(steel, soft, 0.25));
        ctx.strokeStyle = fleet2; ctx.lineWidth = 0.006; ctx.globalAlpha = 0.9;
        ctx.beginPath(); ctx.moveTo(plateX - plateW / 2, gY4 + 0.012); ctx.lineTo(plateX + plateW / 2, gY4 + 0.012);
        ctx.lineTo(plateX + plateW / 2 + 0.05, gY4 + 0.075); ctx.lineTo(plateX - plateW / 2 + 0.05, gY4 + 0.075);
        ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
        for (var pl = 1; pl < 6; pl++)
          line(plateX - plateW / 2 + plateW * pl / 6, gY4 + 0.014, plateX - plateW / 2 + plateW * pl / 6 + 0.05, gY4 + 0.073, ink, 0.0026, 0.4);
        truck(plateX, gY4, heroW, { mode: 'single', dir: flip, load: rng.pick(LOAD_KINDS), frac: rng.range(0.65, 0.95) });
        truck(-flip * ax * 0.74, gy(0.4), heroW * 0.44, { mode: 'stack', stackN: rng.int(3, 5), dir: flip, beacon: false });
        // kiosk + barrier + traffic light
        var kx = flip * ax * 0.84, ky = gy(0.78);
        gShadow(kx, ky, 0.2, 0.22);
        rect(kx - 0.075, ky - 0.24, 0.15, 0.24, mixHex(soft, mid, 0.3));
        poly([[kx - 0.09, ky - 0.24], [kx, ky - 0.3], [kx + 0.09, ky - 0.24]], mixHex(deep, mid, 0.3));
        rect(kx - 0.055, ky - 0.21, 0.11, 0.09, glass);
        rect(kx - 0.055, ky - 0.1, 0.11, 0.07, mixHex(deep, ink, 0.2));
        signPlate(kx - 0.05, ky - 0.245, 0.1, 0.028, fleet2);
        var barX = flip * ax * 0.62, barY = gy(0.84);
        rect(barX - 0.018, barY - 0.13, 0.036, 0.13, steel);
        ctx.save(); ctx.translate(barX, barY - 0.13); ctx.rotate(flip * -1.12);
        for (var bs = 0; bs < 6; bs++) rect(flip * bs * 0.055 - (flip < 0 ? 0.055 : 0), -0.011, 0.055, 0.022, bs % 2 ? paper : fleet2);
        ctx.restore();
        var tlX = -flip * ax * 0.6, tlY = gy(0.86);
        line(tlX, tlY, tlX, tlY - 0.22, steel, 0.01);
        rr(tlX - 0.024, tlY - 0.34, 0.048, 0.13, 0.012, ink);
        disc(tlX, tlY - 0.305, 0.014, fleet2);
        disc(tlX, tlY - 0.262, 0.014, mixHex(fleet, paper, 0.4), 0.45);
        disc(tlX, tlY - 0.219, 0.014, mixHex(mid, paper, 0.3));
        ell(tlX, tlY - 0.219, 0.04, 0.028, mid, 0.3);
      } else if (id === 'dawn-shift') {
        // silhouetted stacks against the low sun, hero lift rim-lit
        backStacks(gy(0.18), 0.22, Math.max(4, Math.round(ax * 6)));
        skipStack(-flip * ax * 0.72, gy(0.52), 0.4, 5, { col: mixHex(fleet, ink, 0.35) });
        skipStack(flip * ax * 0.8, gy(0.46), 0.34, 4, { col: mixHex(fleet, ink, 0.45) });
        truck(flip * ax * 0.02, gy(0.84), heroW * 1.02, { mode: 'lift', dir: flip, load: 'mixed', frac: 0.7 });
        // long light streaks across the concrete
        for (k = 0; k < 5; k++)
          line(flip * ax, gy(0.62) + k * 0.07, -flip * ax * rng.range(0.1, 0.6), gy(0.68) + k * 0.07, mixHex(fleet, paper, 0.5), 0.006, 0.3);
        foregroundSkip(-flip);
      }
    }

    /* ---------- Aerial Yard Plan (top-down) ---------- */
    function skipTop(cx, cy, w, h, col, load) {
      rect(cx - w / 2 + 0.008, cy - h / 2 + 0.01, w, h, ink, 0.25); // shadow
      rect(cx - w / 2, cy - h / 2, w, h, col);
      ctx.strokeStyle = ink; ctx.lineWidth = 0.004; ctx.globalAlpha = 0.55;
      ctx.strokeRect(cx - w / 2, cy - h / 2, w, h); ctx.globalAlpha = 1;
      rect(cx - w / 2, cy - h / 2, w, h * 0.14, mixHex(col, paper, 0.35));
      var ix = cx - w * 0.42, iy = cy - h * 0.36, iw = w * 0.84, ih = h * 0.72;
      rect(ix, iy, iw, ih, load && load !== 'empty' ? mixHex(soft, mid, 0.42) : mixHex(col, ink, 0.55));
      if (load && load !== 'empty') {
        ctx.save(); ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
        loadTexture(load, ix, iy, ix + iw, iy + ih, 0.9);
        ctx.restore();
        noteLoad(load, rng.range(0.45, 0.9));
      }
      [[-0.46, -0.42], [0.46, -0.42], [-0.46, 0.42], [0.46, 0.42]].forEach(function (f) {
        disc(cx + w * f[0], cy + h * f[1], Math.max(0.005, w * 0.03), steel);
      });
      counts.skips++;
    }
    function aerial() {
      // yard slab filling the frame, slab joints, painted circulation
      rect(-ax - 0.02, -ay - 0.02, ax * 2 + 0.04, ay * 2 + 0.04, mixHex(paper, soft, 0.48));
      for (var gx = -ax; gx < ax; gx += 0.16) line(gx, -ay, gx, ay, ink, 0.0022, 0.22);
      for (var gy2 = -ay; gy2 < ay; gy2 += 0.16) line(-ax, gy2, ax, gy2, ink, 0.0022, 0.22);
      speckle(-ax, -ay, ax, ay, Math.round(1400 * ax * ay * 2.2), [ink, deep, paper, mid], 0.0016, 0.004, 0.32);
      // perimeter fence + gate
      var fx = ax - 0.045, fy = ay - 0.045;
      ctx.strokeStyle = mixHex(deep, ink, 0.3); ctx.lineWidth = 0.006; ctx.globalAlpha = 0.9;
      ctx.strokeRect(-fx, -fy, fx * 2, fy * 2); ctx.globalAlpha = 1;
      for (var fp = -fx; fp <= fx; fp += 0.09) { disc(fp, -fy, 0.005, deep); disc(fp, fy, 0.005, deep); }
      for (var fp2 = -fy; fp2 <= fy; fp2 += 0.09) { disc(-fx, fp2, 0.005, deep); disc(fx, fp2, 0.005, deep); }
      // road along the bottom edge with dashes + direction arrows
      var roadY = ay - 0.13;
      rect(-ax - 0.02, roadY, ax * 2 + 0.04, 0.15, mixHex(deep, ink, 0.45));
      line(-ax, roadY + 0.065, ax, roadY + 0.065, paper, 0.007, 0.85, [0.06, 0.045]);
      [-0.55, 0.05, 0.6].forEach(function (f) {
        var arx = f * ax * 1.4;
        poly([[arx, roadY + 0.1], [arx + 0.05, roadY + 0.1], [arx + 0.05, roadY + 0.085],
              [arx + 0.1, roadY + 0.105], [arx + 0.05, roadY + 0.125], [arx + 0.05, roadY + 0.11], [arx, roadY + 0.11]], paper, 0.8);
      });
      // sorting bays along the top: walled cells, pile discs, sign colours
      var kinds = ['rubble', 'timber', 'green', 'soil', 'aggregate'];
      var nb = Math.max(3, Math.round(ax * 5)), bw = (fx * 2) / nb;
      for (var k = 0; k < nb; k++) {
        var bx = -fx + k * bw;
        rect(bx + 0.006, -fy + 0.006, bw - 0.012, 0.2, mixHex(soft, paper, 0.2));
        ctx.strokeStyle = steel; ctx.lineWidth = 0.007; ctx.strokeRect(bx + 0.006, -fy + 0.006, bw - 0.012, 0.2);
        var pcx = bx + bw / 2, pcy = -fy + 0.105, pr = Math.min(bw * 0.36, 0.085);
        disc(pcx + 0.008, pcy + 0.01, pr, ink, 0.22);
        disc(pcx, pcy, pr, kinds[k % kinds.length] === 'green' ? mixHex(mid, deep, 0.4) : mixHex(mid, deep, 0.35));
        ctx.save(); ctx.beginPath(); ctx.arc(pcx, pcy, pr, 0, TAU); ctx.clip();
        loadTexture(kinds[k % kinds.length], pcx - pr, pcy - pr, pcx + pr, pcy + pr, 0.9);
        ctx.restore();
        disc(pcx - pr * 0.3, pcy - pr * 0.35, pr * 0.32, paper, 0.28);
        rect(bx + bw * 0.32, -fy + 0.185, bw * 0.36, 0.016, [fleet, fleet2, mid][k % 3]);
        noteLoad(kinds[k % kinds.length], rng.range(0.5, 0.9));
      }
      // transfer shed roof (left) with ridge + skylights
      var shedW = Math.min(ax * 0.85, 0.52), shedH = Math.min(ay * 0.62, 0.44);
      var shedX = -fx + 0.02, shedY = -fy + 0.26;
      rect(shedX + 0.012, shedY + 0.014, shedW, shedH, ink, 0.25);
      rect(shedX, shedY, shedW, shedH, mixHex(deep, ink, 0.22));
      rect(shedX, shedY, shedW, shedH / 2, mixHex(deep, mid, 0.32));
      line(shedX, shedY + shedH / 2, shedX + shedW, shedY + shedH / 2, ink, 0.005, 0.6);
      for (var sk = 0; sk < 4; sk++)
        rect(shedX + shedW * (0.08 + sk * 0.24), shedY + shedH * 0.16, shedW * 0.15, shedH * 0.16, mixHex(soft, paper, 0.55), 0.9);
      for (var cl2 = 0; cl2 < 8; cl2++)
        line(shedX + shedW * cl2 / 8, shedY, shedX + shedW * cl2 / 8, shedY + shedH, ink, 0.002, 0.25);
      signPlate(shedX + shedW * 0.3, shedY + shedH * 0.72, shedW * 0.4, shedH * 0.18, fleet2);
      // rows of skips in painted bays (right + centre)
      var rowY = shedY + 0.02;
      for (var r = 0; r < 3; r++) {
        var y = rowY + r * 0.17;
        if (y > roadY - 0.14) break;
        line(shedX + shedW + 0.03, y - 0.065, fx - 0.02, y - 0.065, fleet2, 0.005, 0.65);
        for (var sx = shedX + shedW + 0.12; sx < fx - 0.1; sx += 0.24) {
          skipTop(sx, y, 0.2, 0.11, rng() < 0.25 ? mixHex(fleet, ink, 0.16) : fleet,
            rng() < 0.3 ? 'empty' : rng.pick(LOAD_KINDS));
        }
      }
      // RoRo containers parked along the right fence
      for (var rc = 0; rc < 2; rc++) {
        var rcx = fx - 0.09, rcy = shedY + shedH + 0.16 + rc * 0.3;
        if (rcy > roadY - 0.12) break;
        rect(rcx - 0.055 + 0.008, rcy - 0.13 + 0.01, 0.11, 0.26, ink, 0.25);
        rect(rcx - 0.055, rcy - 0.13, 0.11, 0.26, mixHex(fleet, ink, 0.12));
        for (var rb = 0; rb < 7; rb++) line(rcx - 0.055, rcy - 0.13 + rb * 0.037, rcx + 0.055, rcy - 0.13 + rb * 0.037, ink, 0.003, 0.4);
        rect(rcx - 0.055, rcy - 0.02, 0.11, 0.035, fleet2, 0.9);
        counts.skips++;
      }
      // chain-lift truck from above, mid-yard, six-stack on the bed
      var tx = flip * ax * 0.18, ty = roadY - 0.17, tw = Math.min(ax * 1.15, 0.72), th = tw * 0.24;
      ctx.save(); ctx.translate(tx, ty); ctx.scale(flip, 1);
      rect(-tw / 2 + 0.01, -th / 2 + 0.012, tw, th, ink, 0.28);
      rect(-tw / 2, -th / 2, tw * 0.68, th, mixHex(deep, ink, 0.3));       // bed
      for (var st = 0; st < 3; st++)
        rect(-tw * 0.47 + st * 0.012, -th * 0.42 + st * 0.008, tw * 0.58, th * 0.84 - st * 0.016,
          st % 2 ? mixHex(fleet, ink, 0.18) : fleet);
      counts.skips += 6;
      rect(tw * 0.2, -th / 2, tw * 0.3, th, mixHex(deep, fleet, 0.3));    // cab
      rect(tw * 0.38, -th * 0.4, tw * 0.09, th * 0.8, glass);             // windscreen
      rect(tw * 0.24, -th * 0.42, tw * 0.1, th * 0.84, mixHex(deep, ink, 0.2));
      disc(tw * 0.27, 0, 0.012, fleet2);                                  // beacon
      [[-tw * 0.38, -th * 0.58], [-tw * 0.2, -th * 0.58], [tw * 0.36, -th * 0.58],
       [-tw * 0.38, th * 0.46], [-tw * 0.2, th * 0.46], [tw * 0.36, th * 0.46]].forEach(function (wp) {
        rect(wp[0] - tw * 0.045, wp[1], tw * 0.09, th * 0.16, ink);
      });
      line(-tw * 0.44, -th * 0.44, tw * 0.16, -th * 0.44, mixHex(deep, ink, 0.3), 0.008); // arms
      line(-tw * 0.44, th * 0.44, tw * 0.16, th * 0.44, mixHex(deep, ink, 0.3), 0.008);
      ctx.restore();
      counts.trucks++;
      // weighbridge + kiosk near the gate
      var wbX = -fx + 0.16, wbY = roadY - 0.09;
      rect(wbX - 0.14, wbY - 0.045, 0.28, 0.09, mixHex(steel, soft, 0.3));
      ctx.strokeStyle = fleet2; ctx.lineWidth = 0.005; ctx.strokeRect(wbX - 0.14, wbY - 0.045, 0.28, 0.09);
      rect(wbX + 0.17, wbY - 0.05, 0.07, 0.07, mixHex(deep, mid, 0.3));
      rect(wbX + 0.185, wbY - 0.035, 0.04, 0.04, glass);
      // trees outside the fence corners + compass rose
      [[-ax + 0.02, -ay + 0.02], [ax - 0.02, -ay + 0.03], [ax - 0.03, roadY - 0.02]].forEach(function (tp) {
        disc(tp[0] + 0.01, tp[1] + 0.012, 0.045, ink, 0.22);
        disc(tp[0], tp[1], 0.045, mixHex(mid, deep, 0.4));
        disc(tp[0] - 0.014, tp[1] - 0.014, 0.026, mixHex(mid, soft, 0.4));
        disc(tp[0], tp[1], 0.008, deep);
      });
      var compX = fx - 0.07, compY = roadY - 0.09;
      disc(compX, compY, 0.038, paper, 0.85);
      poly([[compX, compY - 0.034], [compX + 0.009, compY], [compX, compY + 0.034], [compX - 0.009, compY]], fleet2);
      poly([[compX - 0.034, compY], [compX, compY - 0.009], [compX + 0.034, compY], [compX, compY + 0.009]], deep, 0.8);
      disc(compX, compY, 0.006, ink);
    }

    scene();

    /* ---------- light wash, vignette, colour key, grain ---------- */
    if (lowSun) rect(-ax - 0.02, -ay - 0.02, ax * 2 + 0.04, ay * 2 + 0.04, fleet, 0.07);
    var vg = ctx.createRadialGradient(0, 0, Math.min(ax, ay) * 0.55, 0, 0, Math.max(ax, ay) * 1.25);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    var inkRgb = hexRgb(ink);
    vg.addColorStop(1, 'rgba(' + inkRgb[0] + ',' + inkRgb[1] + ',' + inkRgb[2] + ',0.16)');
    ctx.fillStyle = vg; ctx.fillRect(-ax - 0.02, -ay - 0.02, ax * 2 + 0.04, ay * 2 + 0.04);
    ctx.restore();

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

    var fleetTrait = counts.skips + (counts.skips === 1 ? ' Skip · ' : ' Skips · ') + counts.trucks + (counts.trucks === 1 ? ' Truck' : ' Trucks') +
      (counts.machines ? ' · ' + counts.machines + (counts.machines === 1 ? ' Machine' : ' Machines') : '');
    var domKind = null, domN = 0;
    Object.keys(loadKinds).forEach(function (k2) { if (loadKinds[k2] > domN) { domN = loadKinds[k2]; domKind = k2; } });
    var loadTrait = domKind
      ? LOAD_NAMES[domKind] + ' · ' + Math.round(100 * loadSum / Math.max(1, loadN)) + '% Full'
      : 'Empty · Ready';
    if (golden) loadTrait += ' · Golden Hour';
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: concrete,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Fleet', value: fleetTrait },
        { name: 'Load', value: loadTrait }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['chainlift'] = {
    id: 'chainlift', name: 'CHAINLIFT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
