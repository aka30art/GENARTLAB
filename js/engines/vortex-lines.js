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


  // ---- 12-family minimum (13 Dec 2026): eleven more compositions built
  // only from the original vocabulary — solid / dashed-split / pointillist
  // stripes, solid / segmented / bead / tick vortex rings, the core disc
  // and the paper-grain pass. The original family keeps its exact code
  // path and rng order (byte-identical when forced).
  var NEW_FAMILIES = [
    { id: 'twin', name: 'Twin Vortices' },
    { id: 'spiral', name: 'Spiral Arm' },
    { id: 'field', name: 'Vortex Field' },
    { id: 'chevron', name: 'Chevron Current' },
    { id: 'sunburst', name: 'Sunburst' },
    { id: 'tunnel', name: 'Eccentric Tunnel' },
    { id: 'horizon', name: 'Horizon Rise' },
    { id: 'grid', name: 'Vortex Grid' },
    { id: 'crosshatch', name: 'Crosshatch Weave' },
    { id: 'rosette', name: 'Rosette' },
    { id: 'orbit', name: 'Orbit Chain' }
  ];
  var NEW_IDS = NEW_FAMILIES.map(function (f) { return f.id; });

  function renderFamily(ctx, w, h, rng, options, fam) {
    var famName = NEW_FAMILIES[NEW_IDS.indexOf(fam)].name;
    var shortEdge = Math.min(w, h), TAU = Math.PI * 2;
    var density = rng.range(15, 65), scale = rng.range(40, 110), angle = rng.range(0, 90);
    var texture = rng.range(15, 95), noise = rng.range(5, 45);
    var bg, ink, paletteName;
    if (options.palette && options.palette.length) {
      var sorted = options.palette.slice().sort(function (a, b) { return luminance(b) - luminance(a); });
      var darkest = sorted[sorted.length - 1];
      bg = luminance(darkest) < 64 ? darkest : sorted[0];
      ink = sorted.filter(function (c) { return c !== bg; });
      if (!ink.length) ink = [bg];
      paletteName = options.paletteName || null;
    } else {
      var pal = rng.pick(PALETTES); bg = pal.background; ink = pal.colors.slice(); paletteName = pal.name;
    }
    var used = [];
    function note(c) { if (used.indexOf(c) === -1) used.push(c); }
    note(bg);
    var queue = shuffled(rng, ink);
    function getColour() { var c = queue.length ? queue.shift() : rng.pick(ink); note(c); return c; }
    var pStr = texture / 100, vScale = scale / 100;
    ctx.save(); ctx.globalAlpha = 1; ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    // one stripe of the original three kinds, in the current transform, spanning v0..v1
    function stripe(off, sw, v0, v1, kindBias) {
      ctx.fillStyle = getColour();
      var t = rng() * (kindBias || 1);
      if (t < 0.6) {
        ctx.fillRect(off, v0, sw, v1 - v0);
        /* joined-band seams: a solid stripe running parallel to a frame
           edge still carries cross seams, so the band reaches the edge
           as constructed stripes rather than one flat slab */
        var seamStep = shortEdge * (0.07 + rng() * 0.05), seamW = Math.max(1.2, shortEdge * 0.008);
        for (var seamY = v0 + rng() * seamStep; seamY < v1; seamY += seamStep) {
          ctx.fillStyle = getColour(); ctx.fillRect(off, seamY, sw, seamW);
        }
      }
      else if (t < 0.85) {
        ctx.save(); ctx.beginPath(); ctx.rect(off, v0, sw, v1 - v0); ctx.clip();
        for (var sy = v0; sy < v1;) { var sh = rng() * shortEdge * 0.08 + shortEdge * 0.01; ctx.fillStyle = getColour(); ctx.fillRect(off, sy, sw, sh); sy += sh + rng() * shortEdge * 0.04 + 5; }
        ctx.restore();
      } else {
        var dr = rng() * shortEdge * 0.003 + shortEdge * 0.001, nc = Math.max(1, Math.floor(sw / (dr * 2.5)));
        for (var ci = 0; ci < nc; ci++) { ctx.fillStyle = getColour(); var px = off + ci * sw / nc + dr; ctx.beginPath(); for (var dy = v0; dy < v1; dy += dr * (3 + rng() * 3)) { ctx.moveTo(px + dr, dy); ctx.arc(px, dy, dr * (0.8 + rng() * 0.4), 0, TAU); } ctx.fill(); }
      }
    }
    function stripeField(ang, cx, cy, span, maxW, bias) {
      /* Near-axis fields use a tighter pitch: otherwise one wide band can
         sit parallel to, and completely cover, a frame edge. */
      var axis = Math.min(Math.abs(Math.cos(ang)), Math.abs(Math.sin(ang)));
      var cap = Math.max(0.032, Math.min(maxW || 0.12, axis * 0.5));
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
      for (var off = -span; off < span;) { var sw = rng() * shortEdge * cap + shortEdge * 0.015; stripe(off, sw, -span, span, bias); off += sw + rng() * shortEdge * 0.01; }
      ctx.restore();
    }
    // the original ring stack, optional radius wobble (k petals) and per-ring centre drift
    var ringTotal = 0;
    function vortex(cx, cy, maxR, nRings, opt) {
      opt = opt || {};
      var cur = maxR, dx = opt.dx || 0, dy = opt.dy || 0, wob = opt.wob || 0, pk = opt.petals || 0, ph = rng() * TAU;
      function path(ccx, ccy, r, a0, a1) {
        if (!wob) { ctx.arc(ccx, ccy, r, a0, a1); return; }
        var n = Math.max(24, Math.ceil((a1 - a0) * r / 3));
        for (var q = 0; q <= n; q++) { var a = a0 + (a1 - a0) * q / n, rr = r * (1 + wob * Math.sin(pk * a + ph)); if (q) ctx.lineTo(ccx + rr * Math.cos(a), ccy + rr * Math.sin(a)); else ctx.moveTo(ccx + rr * Math.cos(a), ccy + rr * Math.sin(a)); }
      }
      for (var i = 0; i < nRings; i++) {
        var rw = (maxR / nRings) * (0.4 + rng() * 1.5);
        if (cur - rw < 2) break;
        ringTotal++;
        var f = 1 - cur / maxR, ccx = cx + dx * f, ccy = cy + dy * f, rr = cur - rw / 2, st = rng(), col = getColour();
        if (st < 0.3) { ctx.strokeStyle = col; ctx.lineWidth = rw; ctx.beginPath(); path(ccx, ccy, rr, 0, TAU); ctx.stroke(); }
        else if (st < 0.6) {
          var sc = Math.max(3, Math.floor(TAU * cur / (rng() * 25 + 15))), al = TAU / sc; ctx.lineWidth = rw;
          for (var s = 0; s < sc; s++) { if (rng() < 0.15) continue; ctx.strokeStyle = getColour(); ctx.beginPath(); path(ccx, ccy, rr, s * al, s * al + al * 0.75); ctx.stroke(); }
        } else if (st < 0.85) {
          var bc = Math.floor(TAU * cur / Math.max(3, shortEdge * 0.003)), as = TAU / bc, brd = Math.max(1, rw * (0.2 + rng() * 0.4));
          var bcols = [getColour(), getColour(), getColour()];
          for (var bi = 0; bi < 3; bi++) {
            ctx.fillStyle = bcols[bi]; ctx.beginPath();
            for (var b = bi; b < bc; b += 3) { if (rng() > pStr * 1.2) continue; var th = b * as, ro = rr * (wob ? 1 + wob * Math.sin(pk * th + ph) : 1) + (rng() - 0.5) * rw * 0.3; var px = ccx + ro * Math.cos(th), py = ccy + ro * Math.sin(th); ctx.moveTo(px + brd, py); ctx.arc(px, py, brd, 0, TAU); }
            ctx.fill();
          }
        } else {
          var tc = Math.floor(TAU * cur / (shortEdge * 0.012)), ts = TAU / tc, c2 = [getColour(), getColour()];
          ctx.lineWidth = Math.max(1.5, shortEdge * 0.0015);
          for (var tk = 0; tk < 2; tk++) { ctx.strokeStyle = c2[tk]; ctx.beginPath(); for (var t = tk; t < tc; t += 2) { var ta = t * ts; ctx.moveTo(ccx + (cur - rw) * Math.cos(ta), ccy + (cur - rw) * Math.sin(ta)); ctx.lineTo(ccx + cur * Math.cos(ta), ccy + cur * Math.sin(ta)); } ctx.stroke(); }
        }
        cur -= rw;
      }
      var ex = cx + dx * (1 - cur / maxR), ey = cy + dy * (1 - cur / maxR);
      ctx.beginPath(); ctx.arc(ex, ey, Math.max(2, maxR * 0.04), 0, TAU); ctx.fillStyle = getColour(); ctx.fill();
      ctx.strokeStyle = bg; ctx.lineWidth = Math.max(1, maxR * 0.01); ctx.stroke();
    }
    var diag = Math.hypot(w, h), ang = angle * Math.PI / 180, discPct = 96 * vScale;
    var cx = w * rng.range(0.3, 0.7), cy = h * rng.range(0.3, 0.7), R = shortEdge * 0.48 * vScale;
    var nR = Math.floor(density * 1.5 * vScale);
    if (fam === 'twin') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      var dA = rng() * TAU, sep = shortEdge * rng.range(0.22, 0.32), r1 = shortEdge * rng.range(0.24, 0.34), r2 = r1 * rng.range(0.55, 0.85);
      vortex(w / 2 + Math.cos(dA) * sep, h / 2 + Math.sin(dA) * sep, r1, Math.floor(density * 1.2));
      vortex(w / 2 - Math.cos(dA) * sep, h / 2 - Math.sin(dA) * sep, r2, Math.floor(density * 0.9));
      discPct = 200 * r1 / shortEdge;
    } else if (fam === 'spiral') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      // Archimedean spiral band laid as consecutive arc segments in the ring styles
      var turns = rng.range(4, 9), Rs = Math.min(w, h) * rng.range(0.38, 0.5), bw = Rs / turns, a = 0, segA = rng.range(0.18, 0.4), sty = 0;
      while (true) {
        var r = Rs * (1 - a / (turns * TAU)); if (r < bw * 0.6) break;
        if (Math.floor(a / TAU * 3) !== sty) sty = Math.floor(a / TAU * 3);
        var mode = sty % 3;
        if (mode === 0) { ctx.strokeStyle = getColour(); ctx.lineWidth = bw * 0.82; ctx.beginPath(); for (var q = 0; q <= 8; q++) { var aa = a + segA * q / 8, ra = Rs * (1 - aa / (turns * TAU)); var X = cx + ra * Math.cos(aa), Y = cy + ra * Math.sin(aa); if (q) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); } ctx.stroke(); }
        else if (mode === 1) { ctx.fillStyle = getColour(); ctx.beginPath(); for (var q2 = 0; q2 < 6; q2++) { var ab = a + segA * q2 / 6, rb = Rs * (1 - ab / (turns * TAU)), bx = cx + rb * Math.cos(ab), by = cy + rb * Math.sin(ab); ctx.moveTo(bx + bw * 0.22, by); ctx.arc(bx, by, bw * 0.22, 0, TAU); } ctx.fill(); }
        else { ctx.strokeStyle = getColour(); ctx.lineWidth = Math.max(1.5, shortEdge * 0.0018); ctx.beginPath(); for (var q3 = 0; q3 < 6; q3++) { var at = a + segA * q3 / 6, rt = Rs * (1 - at / (turns * TAU)); ctx.moveTo(cx + (rt - bw * 0.4) * Math.cos(at), cy + (rt - bw * 0.4) * Math.sin(at)); ctx.lineTo(cx + (rt + bw * 0.4) * Math.cos(at), cy + (rt + bw * 0.4) * Math.sin(at)); } ctx.stroke(); }
        ringTotal++;
        a += segA * (Rs / Math.max(r, Rs * 0.15)) * 0.5 + segA * 0.5;
      }
      ctx.beginPath(); ctx.arc(cx, cy, bw * 0.5, 0, TAU); ctx.fillStyle = getColour(); ctx.fill();
      discPct = 200 * Rs / shortEdge;
    } else if (fam === 'field') {
      stripeField(ang, w / 2, h / 2, diag / 2, 0.06);
      var circles = [], tries = 0, maxRr = shortEdge * rng.range(0.16, 0.26);
      while (tries++ < 900 && circles.length < 40) {
        var rr0 = maxRr * Math.pow(rng(), 0.8) + shortEdge * 0.04, px = rng() * w, py = rng() * h, ok = true;
        for (var c = 0; c < circles.length; c++) if (Math.hypot(px - circles[c][0], py - circles[c][1]) < rr0 + circles[c][2] + shortEdge * 0.012) { ok = false; break; }
        if (ok) circles.push([px, py, rr0]);
      }
      circles.forEach(function (cc) { vortex(cc[0], cc[1], cc[2], Math.max(3, Math.floor(density * 0.6 * cc[2] / maxRr))); });
      discPct = 200 * maxRr / shortEdge;
    } else if (fam === 'chevron') {
      // V-shaped stripes: mirror the stripe field about a spine
      var spineV = rng() < 0.5, half = rng.range(0.35, 0.65), tilt = rng.range(0.35, 0.9);
      for (var side = 0; side < 2; side++) {
        ctx.save(); ctx.beginPath();
        if (spineV) ctx.rect(side ? w * half : 0, 0, side ? w * (1 - half) : w * half, h); else ctx.rect(0, side ? h * half : 0, w, side ? h * (1 - half) : h * half);
        ctx.clip();
        var ccx = spineV ? w * half : w / 2, ccy = spineV ? h / 2 : h * half;
        stripeField((spineV ? 0 : Math.PI / 2) + (side ? 1 : -1) * tilt, ccx, ccy, diag);
        ctx.restore();
      }
      vortex(cx, cy, R, nR);
    } else if (fam === 'sunburst') {
      // radial wedges from the vortex centre, each in a stripe style
      var nW = rng.int(18, 48), a0 = rng() * TAU, Rb = diag;
      for (var wi = 0; wi < nW; wi++) {
        var aw0 = a0 + wi * TAU / nW, aw1 = aw0 + TAU / nW;
        ctx.save(); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, Rb, aw0, aw1 + 0.002); ctx.closePath(); ctx.clip();
        ctx.translate(cx, cy); ctx.rotate((aw0 + aw1) / 2 - Math.PI / 2);
        stripe(-Rb * Math.tan(Math.PI / nW) - 2, 2 * Rb * Math.tan(Math.PI / nW) + 4, 0, Rb, wi % 3 === 0 ? 1 : 0.55);
        ctx.restore();
      }
      vortex(cx, cy, R, nR);
    } else if (fam === 'tunnel') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      var Rt = shortEdge * rng.range(0.42, 0.52), dA2 = rng() * TAU, dd = Rt * rng.range(0.35, 0.6);
      vortex(w / 2, h / 2, Rt, Math.floor(density * 1.4), { dx: Math.cos(dA2) * dd, dy: Math.sin(dA2) * dd });
      discPct = 200 * Rt / shortEdge;
    } else if (fam === 'horizon') {
      // horizontal stripe bands; a giant vortex rises from one edge
      stripeField(Math.PI / 2 + (rng() < 0.5 ? -1 : 1) * rng.range(0.1, 0.18), w / 2, h / 2, diag / 2);
      var edge = rng.int(0, 3), hx = edge === 1 ? w : edge === 3 ? 0 : w * rng.range(0.3, 0.7), hy = edge === 0 ? h : edge === 2 ? 0 : h * rng.range(0.3, 0.7);
      var Rh = (edge % 2 === 0 ? Math.max(w * 0.42, h * 0.62) : Math.max(h * 0.42, w * 0.62)) * rng.range(0.85, 1.05);
      vortex(hx, hy, Rh, Math.floor(density * 1.6));
      discPct = 200 * Rh / shortEdge;
    } else if (fam === 'grid') {
      stripeField(ang, w / 2, h / 2, diag / 2, 0.05);
      var gn = rng.int(2, 4), cell = shortEdge / gn, gc = Math.round(w / cell), gr = Math.round(h / cell), cwg = w / gc, chg = h / gr, rg = Math.min(cwg, chg) * rng.range(0.4, 0.47);
      for (var gy = 0; gy < gr; gy++) for (var gx = 0; gx < gc; gx++) vortex((gx + 0.5) * cwg, (gy + 0.5) * chg, rg * ((gx + gy) % 2 ? rng.range(0.75, 1) : 1), Math.floor(density * 0.7));
      discPct = 200 * rg / shortEdge;
    } else if (fam === 'crosshatch') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      // second, perpendicular layer of narrow dashed / beaded stripes with gaps
      ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(ang + Math.PI / 2);
      for (var off2 = -diag / 2; off2 < diag / 2;) { var sw2 = rng() * shortEdge * 0.03 + shortEdge * 0.008; stripe(off2, sw2, -diag / 2, diag / 2, 0.4 + 0.6 * rng()); off2 += sw2 + rng() * shortEdge * 0.05 + shortEdge * 0.015; }
      ctx.restore();
      vortex(cx, cy, R, nR);
    } else if (fam === 'rosette') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      var Rr = shortEdge * rng.range(0.36, 0.44);
      vortex(w / 2, h / 2, Rr, Math.floor(density * 1.3), { wob: rng.range(0.05, 0.12), petals: rng.int(5, 12) });
      discPct = 200 * Rr / shortEdge;
    } else if (fam === 'orbit') {
      stripeField(ang, w / 2, h / 2, diag / 2);
      var ox = w / 2, oy = h / 2, oR = Math.min(w, h) * rng.range(0.3, 0.36), nV = rng.int(6, 11), vr = Math.min(oR * Math.sin(Math.PI / nV) * 0.92, shortEdge * 0.16), o0 = rng() * TAU;
      ctx.strokeStyle = getColour(); ctx.lineWidth = Math.max(2, shortEdge * 0.006); ctx.beginPath(); ctx.arc(ox, oy, oR, 0, TAU); ctx.stroke();
      for (var vi = 0; vi < nV; vi++) { var va = o0 + vi * TAU / nV; vortex(ox + Math.cos(va) * oR, oy + Math.sin(va) * oR, vr * (vi % 2 ? 0.8 : 1), Math.floor(density * 0.5)); }
      vortex(ox, oy, (oR - vr) * 0.75, Math.floor(density * 0.8));
      discPct = 200 * oR / shortEdge;
    }
    // any ink still unused: a solid stripe across one corner
    ink.forEach(function (c, i) { if (used.indexOf(c) === -1) { ctx.fillStyle = c; ctx.save(); ctx.translate(0, h); ctx.rotate(-Math.PI / 4); ctx.fillRect(-diag, shortEdge * (0.04 + i * 0.03), diag * 2, shortEdge * 0.02); ctx.restore(); note(c); } });
    ctx.restore();
    // paper grain: the original per-pixel formula, with sin(idx * 1e-4)
    // advanced by an angle-addition recurrence (resynced every row)
    var str = noise * 0.45, d = 0.0004, cd = Math.cos(d), sd = Math.sin(d);
    for (var y0 = 0; y0 < h; y0 += 256) {
      var rows = Math.min(256, h - y0), img = ctx.getImageData(0, y0, w, rows), D = img.data;
      for (var ry = 0; ry < rows; ry++) {
        var base = ((y0 + ry) * w) * 4, s = Math.sin(base * 0.0001), co = Math.cos(base * 0.0001), j = ry * w * 4, end = j + w * 4;
        for (; j < end; j += 4) {
          var rn = (s * 43758.5453) % 1, nf = (rn - 0.5) * str;
          D[j] += nf; D[j + 1] += nf; D[j + 2] += nf;
          var ns = s * cd + co * sd; co = co * cd - s * sd; s = ns;
        }
      }
      ctx.putImageData(img, 0, y0);
    }
    return {
      density: density, discPercent: discPct, pattern: famName, paletteName: paletteName, coloursUsed: used,
      traitList: [
        { name: 'Pattern', value: famName },
        { name: 'Palette', value: paletteName },
        { name: 'Rings', value: ringTotal },
        { name: 'Disc %', value: Math.round(discPct) + '%' }
      ]
    };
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
    families: [{ id: 'vortex-lines', name: 'Vortex Lines' }].concat(NEW_FAMILIES),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      if (NEW_IDS.indexOf(options.forcePattern) !== -1) return renderFamily(ctx, width, height, rng, options, options.forcePattern);
      if (!options.forcePattern) {
        var famR = rng();
        if (famR >= 1 / 12) return renderFamily(ctx, width, height, rng, options, NEW_IDS[Math.min(10, Math.floor((famR - 1 / 12) * 12))]);
      }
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

      var stripeAxis = Math.min(Math.abs(Math.cos(stripeAngleRad)), Math.abs(Math.sin(stripeAngleRad)));
      var stripeCap = Math.max(0.032, Math.min(0.12, stripeAxis * 0.5));
      while (offset < diagonalBoundary / 2) {
        var stripeWidth = rng() * (shortEdge * stripeCap) + (shortEdge * 0.015);
        ctx.fillStyle = getColour();
        var stripeType = rng();
        if (stripeType < 0.6) {
          // Solid stripe, with joined-band cross seams (see stripe())
          ctx.fillRect(offset, -diagonalBoundary / 2, stripeWidth, diagonalBoundary);
          var seamStep0 = shortEdge * (0.07 + rng() * 0.05), seamW0 = Math.max(1.2, shortEdge * 0.008);
          for (var seamY0 = -diagonalBoundary / 2 + rng() * seamStep0; seamY0 < diagonalBoundary / 2; seamY0 += seamStep0) {
            ctx.fillStyle = getColour(); ctx.fillRect(offset, seamY0, stripeWidth, seamW0);
          }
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
