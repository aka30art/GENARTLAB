// VELUM — luminous translucent kinetic gradient engine for GENARTLAB (13 Dec 2026).
//
// Engine 2 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
// reference boards (Rotations, Spinner, Spirala, Rings, Segment II, 015, 030,
// Cosmic Flower, Gradience, Strokes, Horizons, Coins, Spiral 013, offset
// discs). Principles and visual language only; nothing copied.
//
// Concept: optical silk. Where KAPSULA is flat screenprint geometry, VELUM
// layers crisp-edged geometric veils (sheets, shells, loops, rings, blades,
// discs) 18-60 deep, each filled with a smooth multi-stop linear, radial or
// conical gradient sampled continuously from the palette's hue-ordered
// spectrum. Overlapping alpha (source-over on paper, screen on obsidian)
// builds optical depth, glowing cores and velvety transitions, while every
// silhouette stays razor sharp. Ground is the lightest palette colour
// (Paper Veil, 70%) or the darkest (Obsidian Veil, 30%), laid as a pleated
// silk field — diagonal gradient facets sampled from the spectrum that
// bleed off every edge — and each family's veils are scaled to crop at the
// frame. A tiny registration key (every palette colour) sits in the bottom
// corner and a mono archival grain (+/-2 levels) finishes the print.
//
// Families (12; forcePattern ids in brackets):
//   Rotation Veil [rotation-veil]       Chromatic Spirala [chromatic-spirala]
//   Stadium Prism [stadium-prism]       Slinky Rings [slinky-rings]
//   Stepped Strokes [stepped-strokes]   Horizon Mirrors [horizon-mirrors]
//   Conical Coins [conical-coins]       Offset Echoes [offset-echoes]
//   Silk Pleats [silk-pleats]           Cosmic Lotus [cosmic-lotus]
//   Silk Dunes [silk-dunes]             Torus Veil [torus-veil]
//   (families 9-12 added 13 Dec 2026 for the 12-family minimum)
// Traits (exactly 4): Family, Palette, Ground (Paper Veil / Obsidian Veil),
// Optics (real seeded parameters, e.g. "36 Layers · 140° Sweep").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'rotation-veil', name: 'Rotation Veil', w: 5 },
    { id: 'chromatic-spirala', name: 'Chromatic Spirala', w: 5 },
    { id: 'stadium-prism', name: 'Stadium Prism', w: 5 },
    { id: 'slinky-rings', name: 'Slinky Rings', w: 5 },
    { id: 'stepped-strokes', name: 'Stepped Strokes', w: 5 },
    { id: 'horizon-mirrors', name: 'Horizon Mirrors', w: 5 },
    { id: 'conical-coins', name: 'Conical Coins', w: 5 },
    { id: 'offset-echoes', name: 'Offset Echoes', w: 5 },
    { id: 'silk-pleats', name: 'Silk Pleats', w: 5 },
    { id: 'cosmic-lotus', name: 'Cosmic Lotus', w: 5 },
    { id: 'silk-dunes', name: 'Silk Dunes', w: 5 },
    { id: 'torus-veil', name: 'Torus Veil', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function hexRgb(h) {
    h = String(h).replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) {
    var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
  }
  function hsv(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, h = 0;
    if (d > 1e-6) { if (mx === r) h = ((g - b) / d + 6) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; }
    return [h / 6, mx ? d / mx : 0, mx];
  }
  function css(c, a) {
    var r = Math.round(c[0]), g = Math.round(c[1]), b = Math.round(c[2]);
    return a === undefined || a >= 1 ? 'rgb(' + r + ',' + g + ',' + b + ')' : 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(4) + ')';
  }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ---------- colour roles ---------- */
  function makeColours(palette, ground) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      var v = hsv(c);
      cols.push({ hex: '#' + c.map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c), h: v[0], s: v[1] });
    });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    // spectrum: chromatic inks in hue order, near-greys appended by luminance
    var chroma = inks.filter(function (c) { return c.s >= 0.14; }).sort(function (a, b) { return a.h - b.h; });
    var greys = inks.filter(function (c) { return c.s < 0.14; }).sort(function (a, b) { return a.l - b.l; });
    var spec = chroma.concat(greys);
    // vivid: most contrast against the ground first
    var vivid = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); });
    // glow list: drop inks that nearly vanish into the ground (keeps veils readable)
    var glow = spec.filter(function (c) { return cdist(c.rgb, G.rgb) > 28; });
    if (glow.length < 2) glow = spec.slice();
    return {
      cols: cols, G: G.hex, Grgb: G.rgb, inks: inks, spec: spec.map(function (c) { return c.rgb; }),
      glow: glow.map(function (c) { return c.rgb; }), vivid: vivid.map(function (c) { return c.rgb; }),
      light: byL[byL.length - 1].rgb, dark: byL[0].rgb
    };
  }
  // continuous cyclic sample of a colour list (smoothstep between neighbours)
  function ramp(list, t) {
    var n = list.length; if (n === 1) return list[0].slice();
    var x = ((t % 1) + 1) % 1 * n, i = Math.floor(x), f = x - i;
    f = f * f * (3 - 2 * f);
    return lerp(list[i % n], list[(i + 1) % n], f);
  }
  function addStops(grad, list, t0, span, n, alpha) {
    for (var k = 0; k <= n; k++) grad.addColorStop(k / n, css(ramp(list, t0 + span * k / n), alpha));
    return grad;
  }

  /* ---------- paths ---------- */
  function ellipsePath(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); }
  function rrectPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arc(x + w - r, y + r, r, -HP, 0);
    ctx.lineTo(x + w, y + h - r); ctx.arc(x + w - r, y + h - r, r, 0, HP);
    ctx.lineTo(x + r, y + h); ctx.arc(x + r, y + h - r, r, HP, Math.PI);
    ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    ctx.closePath();
  }
  // stadium (racetrack) centred at cx,cy: half-length L along the axis, end radius R
  function stadiumPath(ctx, cx, cy, L, R, horiz) {
    var s = Math.max(0, L - R);
    ctx.beginPath();
    if (horiz) { ctx.arc(cx + s, cy, R, -HP, HP); ctx.arc(cx - s, cy, R, HP, HP * 3); }
    else { ctx.arc(cx, cy + s, R, 0, Math.PI); ctx.arc(cx, cy - s, R, Math.PI, TAU); }
    ctx.closePath();
  }
  function sectorRing(ctx, cx, cy, ri, ro, a1, a2) {
    ctx.beginPath(); ctx.arc(cx, cy, ro, a1, a2); ctx.arc(cx, cy, Math.max(0, ri), a2, a1, true); ctx.closePath();
  }

  /* ---------- ground wash ---------- */
  function wash(ctx, C, rng, W, H, S, dark) {
    // pleated silk ground: diagonal gradient facets from the spectrum,
    // alternating lit/shaded folds, bleeding off every edge
    ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
    var ang = rng.range(0.42, 0.82) * (rng() < 0.5 ? 1 : -1) + (rng() < 0.5 ? 0 : HP), ph = rng(), span = rng.range(0.5, 1.0);
    var fw = S * rng.range(0.07, 0.11), diag = Math.hypot(W, H), nF = Math.ceil(diag / fw) + 2;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(ang);
    for (var i = -1; i < nF; i++) {
      var x0 = -diag / 2 + i * fw, lit = i % 2 === 0;
      var c0 = ramp(C.glow, ph + i / nF * span), c1 = ramp(C.glow, ph + (i + 1) / nF * span);
      var m0 = dark ? (lit ? 0.46 : 0.08) : (lit ? 0.56 : 0.1);
      var m1 = dark ? (lit ? 0.2 : 0.34) : (lit ? 0.28 : 0.44);
      var g = ctx.createLinearGradient(x0, 0, x0 + fw, 0);
      g.addColorStop(0, css(lerp(C.Grgb, c0, m0)));
      g.addColorStop(1, css(lerp(C.Grgb, c1, m1)));
      ctx.fillStyle = g; ctx.fillRect(x0, -diag / 2, fw + 1, diag);
    }
    ctx.restore();
    var tint = ramp(C.glow, rng()), cx = W * rng.range(0.35, 0.65), cy = H * rng.range(0.35, 0.6);
    var rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(W, H) * 0.62);
    rg.addColorStop(0, css(lerp(C.Grgb, tint, dark ? 0.16 : 0.07), 0.55));
    rg.addColorStop(1, css(C.Grgb, 0));
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }

  /* ================= families ================= */

  // 1. Rotation Veil — sheets fanning around one or two pivots
  function famRotation(ctx, C, rng, W, H, S, dark) {
    var n = rng.int(24, 42), sweepDeg = Math.round(rng.range(95, 230)), sweep = sweepDeg * Math.PI / 180;
    var twin = rng() < 0.35, sheet = rng() < 0.55, cx = W / 2, cy = H / 2, land = W >= H;
    var L = Math.hypot(W, H) * rng.range(0.52, 0.66) * (twin ? 0.85 : 1), T = S * rng.range(0.17, 0.3);
    var off = rng.range(0.12, 0.42), a0 = rng() * TAU, ph = rng(), span = rng.range(0.55, 1.1), grow = rng.range(-0.3, 0.35);
    var sep = S * rng.range(0.16, 0.24);
    var piv = twin ? [[cx - (land ? sep : 0), cy - (land ? 0 : sep), 1], [cx + (land ? sep : 0), cy + (land ? 0 : sep), -1]]
      : [[cx + S * rng.range(-0.06, 0.06), cy + S * rng.range(-0.06, 0.06), rng() < 0.5 ? 1 : -1]];
    var rimCol = dark ? C.light : lerp(C.dark, C.Grgb, 0.35), lw = Math.max(0.6, S * 0.0011);
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), p = piv[twin ? i % 2 : 0], tt = twin ? Math.floor(i / 2) / Math.max(1, Math.floor((n - 1) / 2)) : t;
      var ang = a0 + (twin && p[2] < 0 ? Math.PI : 0) + p[2] * tt * sweep, sc = 1 + grow * (tt - 0.5);
      var l = L * sc, h = T * (0.55 + 0.6 * Math.sin(tt * Math.PI)), x0 = -l * off;
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang);
      var g = ctx.createLinearGradient(x0, 0, x0 + l, 0);
      addStops(g, C.glow, ph + tt * span, 0.7, 6);
      if (sheet) rrectPath(ctx, x0, -h / 2, l, h, h * 0.5); else ellipsePath(ctx, x0 + l / 2, 0, l / 2, h / 2, 0);
      ctx.globalAlpha = (dark ? 0.2 : 0.18) * (0.55 + 0.6 * Math.sin(tt * Math.PI));
      ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = dark ? 0.22 : 0.18; ctx.strokeStyle = css(rimCol); ctx.lineWidth = lw; ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return n + ' Layers · ' + sweepDeg + '° Sweep' + (twin ? ' · Twin Vortex' : '');
  }

  // 2. Chromatic Spirala — eccentrically nested rotating shells inside one silhouette
  function famSpirala(ctx, C, rng, W, H, S, dark) {
    var cx = W / 2 + S * rng.range(-0.03, 0.03), cy = H / 2 + S * rng.range(-0.03, 0.03), oval = rng() < 0.5;
    var R = S * rng.range(0.44, 0.5), rx = Math.max(R, W * rng.range(0.44, 0.52)), ry = Math.max(R * (oval ? 0.92 : 1), H * rng.range(0.44, 0.52));
    var n = rng.int(28, 50), turns = rng.range(0.8, 2.3), e = rng.range(0.6, 0.92), dir = rng() < 0.5 ? 1 : -1;
    var a0 = rng() * TAU, ph = rng(), span = rng.range(0.9, 1.6), tilt = rng.range(0.2, 0.9) * dir, list = C.glow;
    // soft halo / cast shadow
    var hg = ctx.createRadialGradient(cx, cy + R * 0.05, R * 0.92, cx, cy + R * 0.05, R * 1.22);
    hg.addColorStop(0, css(dark ? ramp(list, ph) : C.dark, dark ? 0.32 : 0.18)); hg.addColorStop(1, css(dark ? ramp(list, ph) : C.dark, 0));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ellipsePath(ctx, cx, cy, rx, ry, 0); ctx.clip();
    for (var i = 0; i < n; i++) {
      var t = i / n, r = Math.pow(1 - t, 1.05) * 0.95 + 0.05 * (1 - t), ang = a0 + dir * t * turns * TAU, o = (1 - r) * e;
      var ex = cx + Math.cos(ang) * rx * o, ey = cy + Math.sin(ang) * ry * o, erx = rx * r, ery = ry * r * (1 - 0.1 * Math.sin(t * Math.PI));
      var gx = Math.cos(ang + HP) * Math.max(erx, ery), gy = Math.sin(ang + HP) * Math.max(erx, ery);
      var g = ctx.createLinearGradient(ex - gx, ey - gy, ex + gx, ey + gy);
      addStops(g, list, ph + t * span, 0.32, 5);
      ellipsePath(ctx, ex, ey, erx, ery, tilt * t);
      ctx.globalAlpha = i === 0 ? 1 : (dark ? 0.82 : 0.78); ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = dark ? 0.35 : 0.28; ctx.strokeStyle = css(dark ? C.light : lerp(C.light, ramp(list, ph + t * span), 0.3));
      ctx.lineWidth = Math.max(0.6, S * 0.0012); ctx.stroke();
    }
    // specular glaze across the shell
    var sg = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx * 0.4, cy + ry * 0.6);
    sg.addColorStop(0, css(C.light, dark ? 0.18 : 0.22)); sg.addColorStop(0.5, css(C.light, 0)); sg.addColorStop(1, css(C.dark, dark ? 0.2 : 0.12));
    ctx.globalAlpha = 1; ctx.fillStyle = sg; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.restore();
    ctx.globalAlpha = 1;
    return n + ' Shells · ' + turns.toFixed(1) + ' Turns';
  }

  // 3. Stadium Prism — concentric racetrack bands with phase-shifting conic sheen
  function famStadium(ctx, C, rng, W, H, S, dark) {
    var horiz = W > H * 1.05 ? true : H > W * 1.05 ? false : rng() < 0.5;
    var longD = horiz ? W : H, shortD = horiz ? H : W, cx = W / 2, cy = H / 2;
    var L = longD * rng.range(0.48, 0.55), R = Math.min(shortD * rng.range(0.44, 0.52), L * 0.85);
    var k = rng.int(5, 9), bw = R * rng.range(0.74, 0.86) / k, gap = Math.max(1, S * 0.0035), iri = rng() < 0.6;
    var list = iri ? C.glow : (function () {
      var v = C.glow.slice().sort(function (a, b) { return lum(a) - lum(b); }), o = [];
      for (var i = 0; i < v.length; i++) o.push(i % 2 ? v[v.length - 1 - (i >> 1)] : v[i >> 1]);
      return o.length ? o : v;
    })();
    var a0 = rng() * TAU, ph = rng(), step = rng.range(0.07, 0.19) * (rng() < 0.5 ? 1 : -1);
    // grounded cast shadow
    stadiumPath(ctx, cx + S * 0.012, cy + S * 0.02, L + S * 0.01, R + S * 0.01, horiz);
    ctx.fillStyle = css(dark ? [0, 0, 0] : C.dark, dark ? 0.35 : 0.1); ctx.fill();
    for (var j = 0; j < k; j++) {
      var d = j * bw;
      stadiumPath(ctx, cx, cy, L - d, R - d, horiz);
      var g = ctx.createConicGradient(a0 + j * 0.35, cx, cy);
      addStops(g, list, ph + j * step, iri ? 1 : 2, 12);
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = C.G; ctx.lineWidth = gap; ctx.stroke();
    }
    // core
    stadiumPath(ctx, cx, cy, L - k * bw, R - k * bw, horiz);
    var cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, L - k * bw));
    cg.addColorStop(0, css(lerp(C.Grgb, ramp(list, ph + 0.5), 0.18))); cg.addColorStop(1, C.G);
    ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = C.G; ctx.stroke();
    // chrome glaze
    ctx.save(); stadiumPath(ctx, cx, cy, L, R, horiz); ctx.clip();
    var hl = ctx.createLinearGradient(cx - L, cy - R, cx + L * 0.5, cy + R);
    hl.addColorStop(0, css([255, 255, 255], 0)); hl.addColorStop(0.38, css([255, 255, 255], dark ? 0.12 : 0.2));
    hl.addColorStop(0.46, css([255, 255, 255], 0)); hl.addColorStop(1, css([0, 0, 0], dark ? 0.18 : 0.1));
    ctx.fillStyle = hl; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return k + ' Bands · ' + (iri ? 'Iridescent' : 'Chrome');
  }

  // 4. Slinky Rings — helix stack of tilted translucent ribbon rings
  function famSlinky(ctx, C, rng, W, H, S, dark) {
    var horiz = W > H * 1.15, LW = horiz ? H : W, LH = horiz ? W : H; // local frame: axis vertical
    ctx.save();
    if (horiz) { ctx.translate(W / 2, H / 2); ctx.rotate(-HP); ctx.translate(-LW / 2, -LH / 2); }
    var n = rng.int(14, 28), y0 = LH * rng.range(-0.03, 0.02), y1 = LH * rng.range(0.98, 1.03), sp = (y1 - y0) / (n - 1);
    var rx = LW * rng.range(0.4, 0.5), ry = rx * rng.range(0.24, 0.38), amp = LW * rng.range(0.03, 0.09), freq = rng.range(0.6, 1.6);
    var ph = rng(), span = rng.range(0.6, 1.1), phase = rng() * TAU, lw = Math.max(1.5, Math.min(sp * rng.range(1.0, 1.6), ry * 0.7));
    var list = C.glow, rings = [];
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), w = phase + t * freq * TAU;
      rings.push({ x: LW / 2 + amp * Math.sin(w), y: y0 + i * sp, rx: rx * (0.92 + 0.12 * Math.cos(w)), ry: ry, rot: 0.18 * Math.cos(w), t: t });
    }
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over'; ctx.lineCap = 'butt';
    for (var pass = 0; pass < 2; pass++) {
      for (i = 0; i < n; i++) {
        var q = rings[i], g = ctx.createLinearGradient(q.x - q.rx, 0, q.x + q.rx, 0), c0 = ph + q.t * span;
        addStops(g, list, c0 + (pass ? 0 : 0.12), 0.38, 5);
        ctx.beginPath(); ctx.ellipse(q.x, q.y, q.rx, q.ry, q.rot, pass ? 0 : Math.PI, pass ? Math.PI : TAU);
        ctx.globalAlpha = pass ? (dark ? 0.82 : 0.86) : (dark ? 0.42 : 0.5); ctx.strokeStyle = g; ctx.lineWidth = lw; ctx.stroke();
        if (pass) {
          ctx.beginPath(); ctx.ellipse(q.x, q.y - lw * 0.32, q.rx, q.ry, q.rot, 0.12 * Math.PI, 0.88 * Math.PI);
          ctx.globalAlpha = dark ? 0.55 : 0.45; ctx.strokeStyle = css(C.light); ctx.lineWidth = Math.max(0.6, lw * 0.12); ctx.stroke();
        }
      }
    }
    ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return n + ' Rings · Helix ' + freq.toFixed(1);
  }

  // 5. Stepped Strokes — meandering concentric arc bands meeting stepped gradient columns
  function famStrokes(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), span = rng.range(0.6, 1.0), gap = Math.max(1, S * 0.004);
    // stepped columns (background architecture)
    var m = rng.int(7, 14), cw = W / m, top = rng() < 0.5, zig = rng() < 0.5;
    for (var j = 0; j < m; j++) {
      var u = j / (m - 1), lev = zig ? 1 - Math.abs(u - 0.5) * 2 : u, hcol = H * (0.18 + 0.5 * lev);
      var x0 = Math.round(j * cw), x1 = Math.round((j + 1) * cw), ya = top ? 0 : H - hcol, yb = top ? hcol : H;
      var g = ctx.createLinearGradient(0, ya, 0, yb), c = ramp(list, ph + 0.5 + u * span * 0.6);
      g.addColorStop(top ? 1 : 0, css(c, dark ? 0.75 : 0.62)); g.addColorStop(top ? 0 : 1, css(lerp(c, C.Grgb, 0.85), dark ? 0.75 : 0.62));
      ctx.fillStyle = g; ctx.fillRect(x0 + gap / 2, ya, x1 - x0 - gap, yb - ya);
    }
    // meander of half-turns
    var turns = W > H * 1.3 ? rng.int(2, 3) : rng.int(1, 2), k = rng.int(5, 9), tr = rng.range(1.0, 1.5);
    var Rm = Math.min(W * 0.9 / (2 * turns + tr), H * 0.44 / (1 + tr / 2)), T = Rm * tr, bw = T / k;
    var spanW = 2 * Rm * turns + T, xs = (W - spanW) / 2 + T / 2 + Rm, yc = H * (turns % 2 ? rng.range(0.52, 0.6) : 0.5);
    function bandCol(i) { return ramp(list, ph + i / k * span); }
    function arcPiece(cx, up, i, ri, ro) {
      sectorRing(ctx, cx, yc, ri, ro, up ? Math.PI : 0, up ? TAU : Math.PI);
      var g = ctx.createConicGradient(up ? Math.PI : 0, cx, yc), b = bandCol(i);
      g.addColorStop(0, css(b)); g.addColorStop(0.25, css(lerp(b, C.light, 0.38))); g.addColorStop(0.5, css(b)); g.addColorStop(1, css(b));
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.G; ctx.lineWidth = gap; ctx.stroke();
    }
    function legPiece(xa, xb, down, i) {
      var ya = down ? yc : -2, yb = down ? H + 2 : yc, b = bandCol(i);
      var g = ctx.createLinearGradient(0, yc, 0, down ? H : 0);
      g.addColorStop(0, css(b)); g.addColorStop(1, css(lerp(b, C.dark, dark ? 0.45 : 0.3)));
      ctx.beginPath(); ctx.rect(xa, ya, xb - xa, yb - ya);
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = C.G; ctx.lineWidth = gap; ctx.stroke();
    }
    for (var tI = 0; tI < turns; tI++) {
      var cxT = xs + tI * 2 * Rm, up = tI % 2 === 0;
      for (var i = 0; i < k; i++) {
        var ri = up ? Rm - T / 2 + i * bw : Rm + T / 2 - (i + 1) * bw;
        arcPiece(cxT, up, i, ri, ri + bw);
        if (tI === 0) legPiece(cxT - ri - bw, cxT - ri, true, i);
        if (tI === turns - 1) legPiece(cxT + ri, cxT + ri + bw, up, i);
      }
    }
    return k + ' Bands · ' + turns + (turns > 1 ? ' Turns' : ' Turn') + ' · ' + m + ' Steps';
  }

  // 6. Horizon Mirrors — mirrored luminous domes on a glowing horizon, or a sphere/diamond lattice
  function famHorizon(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), span = rng.range(0.5, 1.0);
    if (rng() < 0.55) {
      var hz = H * rng.range(0.46, 0.56), cnt = W > H * 1.25 ? 2 : 1, ns = rng.int(7, 13);
      var R = Math.min(W / (2 * cnt) * 1.04, hz * 1.02, (H - hz) * 1.02);
      // sky and water
      var sk = ctx.createLinearGradient(0, 0, W, hz * 0.6);
      sk.addColorStop(0, css(lerp(C.Grgb, ramp(list, ph + 0.15), dark ? 0.44 : 0.36))); sk.addColorStop(0.55, css(lerp(C.Grgb, ramp(list, ph + 0.32), dark ? 0.24 : 0.18))); sk.addColorStop(1, css(lerp(C.Grgb, ramp(list, ph + 0.5), dark ? 0.36 : 0.3)));
      ctx.fillStyle = sk; ctx.fillRect(0, 0, W, hz);
      var wt = ctx.createLinearGradient(0, hz, W, H);
      wt.addColorStop(0, css(lerp(C.Grgb, ramp(list, ph + 0.62), dark ? 0.3 : 0.2))); wt.addColorStop(0.5, css(lerp(C.Grgb, ramp(list, ph + 0.8), dark ? 0.34 : 0.26))); wt.addColorStop(1, css(lerp(C.Grgb, ramp(list, ph + 0.95), dark ? 0.46 : 0.38)));
      ctx.fillStyle = wt; ctx.fillRect(0, hz, W, H - hz);
      for (var c = 0; c < cnt; c++) {
        var dx = W / 2 + (cnt === 2 ? (c ? R : -R) : 0);
        for (var mir = 0; mir < 2; mir++) {
          ctx.save(); ctx.beginPath(); if (mir) ctx.rect(0, hz, W, H - hz); else ctx.rect(0, 0, W, hz); ctx.clip();
          ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
          for (var s = 0; s < ns; s++) {
            var t = s / ns, r = R * (1 - t * 0.9), g = ctx.createLinearGradient(0, hz + (mir ? r : -r), 0, hz);
            addStops(g, list, ph + c * 0.27 + t * span + (mir ? 0.18 : 0), 0.3, 4);
            ctx.beginPath(); ctx.arc(dx, hz, r, 0, TAU);
            ctx.globalAlpha = (mir ? 0.48 : 0.62) * (dark ? 0.95 : 1); ctx.fillStyle = g; ctx.fill();
            ctx.globalAlpha = mir ? 0.18 : 0.3; ctx.strokeStyle = css(dark ? C.light : lerp(C.light, C.Grgb, 0.2)); ctx.lineWidth = Math.max(0.6, S * 0.0012); ctx.stroke();
          }
          ctx.restore();
        }
      }
      // glowing razor horizon
      var gh = S * 0.035, hg = ctx.createLinearGradient(0, hz - gh, 0, hz + gh), hc = dark ? C.light : ramp(list, ph);
      hg.addColorStop(0, css(hc, 0)); hg.addColorStop(0.5, css(hc, dark ? 0.4 : 0.28)); hg.addColorStop(1, css(hc, 0));
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = hg; ctx.fillRect(0, hz - gh, W, gh * 2);
      ctx.fillStyle = css(dark ? C.light : C.dark); ctx.fillRect(0, Math.round(hz) - Math.max(1, Math.round(S * 0.0015)), W, Math.max(1, Math.round(S * 0.003)));
      return (cnt * 2) + ' Domes · ' + ns + ' Shells';
    }
    // lattice of nested spheres inside star-spandrel diamonds
    var cols = rng.int(3, 5) + (W > H * 1.3 ? 2 : 0), cs = W / cols, rows = Math.ceil(H / cs) + (Math.ceil(H / cs) % 2 ? 0 : 1);
    var oy = (H - rows * cs) / 2, nest = rng.int(3, 6), wave = rng.range(0.04, 0.12);
    // diamonds at vertices (the spandrel stars)
    for (var vy = 0; vy <= rows; vy++) for (var vx = 0; vx <= cols; vx++) {
      var px = vx * cs, py = oy + vy * cs, dg = ctx.createConicGradient(rng() * TAU, px, py);
      addStops(dg, list, ph + 0.5 + (vx + vy) * wave, 0.5, 6);
      ctx.beginPath(); ctx.moveTo(px, py - cs / 2); ctx.lineTo(px + cs / 2, py); ctx.lineTo(px, py + cs / 2); ctx.lineTo(px - cs / 2, py); ctx.closePath();
      ctx.fillStyle = dg; ctx.fill();
    }
    for (var ry = 0; ry < rows; ry++) for (var rx = 0; rx < cols; rx++) {
      var ccx = (rx + 0.5) * cs, ccy = oy + (ry + 0.5) * cs, base = ph + (rx + ry) * wave;
      for (var q = 0; q < nest; q++) {
        var rr = cs / 2 * (1 - q / nest * 0.86), sg = ctx.createRadialGradient(ccx - rr * 0.3, ccy - rr * 0.35, rr * 0.05, ccx, ccy, rr);
        var cc = ramp(list, base + q / nest * span);
        sg.addColorStop(0, css(lerp(cc, C.light, 0.45))); sg.addColorStop(0.6, css(cc)); sg.addColorStop(1, css(lerp(cc, C.dark, 0.35)));
        ctx.beginPath(); ctx.arc(ccx, ccy, rr - Math.max(0.5, S * 0.001), 0, TAU); ctx.fillStyle = sg; ctx.fill();
      }
    }
    return cols + '×' + rows + ' Lattice · ' + nest + ' Spheres';
  }

  // 7. Conical Coins — metallic / iridescent discs with conic sheen and micro-grooves
  function famCoins(ctx, C, rng, W, H, S, dark) {
    var n = rng.int(3, 6), iri = rng() < 0.45, list = C.glow, ph = rng(), land = W >= H;
    var R0 = S * rng.range(0.3, 0.38), ang = rng.range(-0.35, 0.35) + (land ? 0 : HP), len = Math.max(0, Math.max(W, H) / 2 - R0 * 0.55);
    var cxs = W / 2, cys = H / 2, ux = Math.cos(ang), uy = Math.sin(ang), coins = [];
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0.5 : i / (n - 1), r = R0 * (1.1 - 0.35 * Math.abs(t - 0.5) * 2 + rng.range(-0.08, 0.08));
      var along = (t - 0.5) * 2 * len / Math.max(0.6, Math.abs(Math.cos(ang - (land ? 0 : HP)))) * 0.94, perp = (rng() - 0.5) * S * 0.12;
      coins.push({ x: cxs + ux * along - uy * perp, y: cys + uy * along + ux * perp, r: r, t: t });
    }
    for (i = 0; i < n; i++) {
      var o = coins[i], base = ramp(list, ph + o.t * 0.8);
      // cast shadow
      ctx.beginPath(); ctx.arc(o.x + o.r * 0.05, o.y + o.r * 0.08, o.r * 1.01, 0, TAU);
      ctx.fillStyle = css(dark ? [0, 0, 0] : C.dark, dark ? 0.45 : 0.16); ctx.fill();
      var g = ctx.createConicGradient(rng() * TAU, o.x, o.y);
      if (iri) addStops(g, list, ph + o.t, 2, 16);
      else {
        var lt = lerp(base, C.light, 0.62), dk = lerp(base, C.dark, 0.55), seq = [base, lt, base, dk, base, lt, base, dk, base];
        seq.forEach(function (c, k) { g.addColorStop(k / (seq.length - 1), css(c)); });
      }
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.fillStyle = g; ctx.fill();
      // micro grooves: two batched strokes (light / dark)
      var ng = Math.round(clamp(o.r / (S * 0.0055), 18, 150)), glw = Math.max(0.5, o.r / ng * 0.42);
      for (var par = 0; par < 2; par++) {
        ctx.beginPath();
        for (var k = par; k < ng; k += 2) { var rr = o.r * (0.2 + 0.77 * k / ng); ctx.moveTo(o.x + rr, o.y); ctx.arc(o.x, o.y, rr, 0, TAU); }
        ctx.strokeStyle = css(par ? C.dark : C.light, par ? 0.09 : 0.12); ctx.lineWidth = glw; ctx.stroke();
      }
      // bevelled rim
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r - Math.max(1, S * 0.004), 0, TAU);
      ctx.strokeStyle = css(C.light, 0.55); ctx.lineWidth = Math.max(0.8, S * 0.003); ctx.stroke();
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, TAU); ctx.strokeStyle = css(C.dark, 0.5); ctx.lineWidth = Math.max(0.6, S * 0.0012); ctx.stroke();
      // hub
      var hr = o.r * 0.17, hg = ctx.createConicGradient(rng() * TAU, o.x, o.y);
      addStops(hg, list, ph + o.t + 0.5, 1, 8);
      ctx.beginPath(); ctx.arc(o.x, o.y, hr, 0, TAU); ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = css(C.dark, 0.35); ctx.lineWidth = Math.max(0.6, S * 0.0012); ctx.stroke();
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r * 0.035, 0, TAU); ctx.fillStyle = C.G; ctx.fill();
    }
    return n + ' Coins · ' + (iri ? 'Iridescent' : 'Brushed') + ' Sheen';
  }

  // 8. Offset Echoes — stepped-opacity discs or blades sliding on opposing vectors over a split field
  function famEchoes(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, vl2 = C.vivid.slice(0, Math.max(2, Math.min(4, C.vivid.length))), ph = rng(), field = C.vivid[0], diag = rng() < 0.45, land = W >= H;
    // split field
    ctx.save(); ctx.beginPath();
    if (diag) { ctx.moveTo(W * 0.62, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.38, H); }
    else if (land) ctx.rect(W / 2, 0, W / 2, H); else ctx.rect(0, H / 2, W, H / 2);
    ctx.closePath();
    var fg = ctx.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, css(field));
    fg.addColorStop(0.35, css(lerp(field, ramp(list, ph + 0.3), 0.5)));
    fg.addColorStop(0.7, css(lerp(field, ramp(list, ph + 0.65), 0.5)));
    fg.addColorStop(1, css(lerp(field, C.dark, dark ? 0.25 : 0.35)));
    ctx.fillStyle = fg; ctx.fill(); ctx.restore();
    if (rng() < 0.55) {
      var e = rng.int(9, 16), R = S * rng.range(0.24, 0.32), vx = land ? 1 : 0.25, vy = land ? 0.22 : 1, vl = Math.hypot(vx, vy), lenE = Math.max(W, H) * rng.range(0.32, 0.42);
      vx /= vl; vy /= vl;
      var cA = [W / 2 - (land ? R * 0.9 : -R * 0.35), H / 2 - (land ? -R * 0.3 : R * 0.9)], cB = [W / 2 + (land ? R * 0.9 : -R * 0.35), H / 2 + (land ? -R * 0.3 : R * 0.9)];
      var discs = [{ c: cA, d: -1, col: ph }, { c: cB, d: 1, col: ph + 0.5 }];
      discs.forEach(function (D) {
        for (var s = 0; s < e; s++) {
          var t = s / (e - 1), q = Math.round(t * 5) / 5, x = D.c[0] + D.d * vx * lenE * (1 - t), y = D.c[1] + D.d * vy * lenE * (1 - t);
          var g = ctx.createLinearGradient(x - vx * R, y - vy * R, x + vx * R, y + vy * R);
          addStops(g, list, D.col + t * 0.12, 0.3, 4);
          ellipsePath(ctx, x, y, R * (0.92 + 0.08 * t), R, 0);
          ctx.globalAlpha = s === e - 1 ? 1 : 0.1 + 0.5 * q * q; ctx.fillStyle = g; ctx.fill();
          ctx.globalAlpha = 0.25; ctx.strokeStyle = css(dark ? C.light : C.dark); ctx.lineWidth = Math.max(0.5, S * 0.001); ctx.stroke();
        }
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      return e + ' Echoes · ' + (diag ? 'Diagonal' : 'Split') + ' Field';
    }
    var nb = rng.int(12, 24), sweepDeg = Math.round(rng.range(70, 160)), sweep = sweepDeg * Math.PI / 180;
    var px = W * rng.range(0.18, 0.34), py = H * rng.range(0.66, 0.85), Lb = Math.hypot(W, H) * rng.range(0.68, 0.85), Wb = Lb * rng.range(0.16, 0.26);
    var a0 = -HP - sweep * rng.range(0.2, 0.6);
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    for (var b = 0; b < nb; b++) {
      var tb = b / (nb - 1), qb = Math.round(tb * 6) / 6;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a0 + tb * sweep);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Lb * 0.45, Wb, Lb, 0); ctx.quadraticCurveTo(Lb * 0.55, Wb * 0.18, 0, 0); ctx.closePath();
      var g2 = ctx.createLinearGradient(0, 0, Lb, 0); addStops(g2, list, ph + tb * 0.7, 0.45, 5);
      ctx.globalAlpha = 0.14 + 0.5 * qb; ctx.fillStyle = g2; ctx.fill();
      ctx.globalAlpha = 0.3; ctx.strokeStyle = css(dark ? C.light : C.dark); ctx.lineWidth = Math.max(0.5, S * 0.001); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return nb + ' Blades · ' + sweepDeg + '° Sweep';
  }

  // 9. Silk Pleats — draped accordion sheets, each facet a lit or shaded gradient fold
  function famPleats(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), span = rng.range(0.5, 1.0), horiz = W >= H, LW = horiz ? W : H, LH = horiz ? H : W;
    ctx.save();
    if (!horiz) { ctx.translate(W, 0); ctx.rotate(HP); }
    var sheets = rng.int(2, 3), m = rng.int(14, 26), fw = LW * 1.1 / m, skew = fw * rng.range(0.25, 0.55), totalF = 0;
    var lw = Math.max(0.6, S * 0.0011);
    for (var s = 0; s < sheets; s++) {
      var yc = LH * (sheets === 1 ? 0.5 : 0.2 + 0.6 * s / (sheets - 1)) + LH * rng.range(-0.05, 0.05), T = LH * rng.range(0.52, 0.68);
      var A = LH * rng.range(0.06, 0.14), fr = rng.range(1.2, 2.6) * TAU / LW, p0 = rng() * TAU, x0 = -LW * 0.05 - rng() * fw;
      var c0 = ph + s * 0.33;
      ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
      for (var i = 0; i < m + 1; i++) {
        var xa = x0 + i * fw, xb = xa + fw, sa = i % 2 ? skew : -skew, sb = -sa;
        var ta = yc - T / 2 + A * Math.sin(xa * fr + p0), tb = yc - T / 2 + A * Math.sin(xb * fr + p0);
        var ba = yc + T / 2 + A * 0.7 * Math.sin(xa * fr + p0 + 0.6), bb = yc + T / 2 + A * 0.7 * Math.sin(xb * fr + p0 + 0.6);
        ctx.beginPath(); ctx.moveTo(xa + sa, ta); ctx.lineTo(xb + sb, tb); ctx.lineTo(xb - sb, bb); ctx.lineTo(xa - sa, ba); ctx.closePath();
        var base = ramp(list, c0 + i / m * span), lit = i % 2 === 0;
        var g = ctx.createLinearGradient(xa, 0, xb, 0);
        g.addColorStop(0, css(lit ? lerp(base, C.light, 0.3) : lerp(base, C.dark, 0.2)));
        g.addColorStop(0.55, css(base));
        g.addColorStop(1, css(lit ? base : lerp(base, C.dark, 0.4)));
        ctx.globalAlpha = s === 0 ? 0.92 : (dark ? 0.62 : 0.7); ctx.fillStyle = g; ctx.fill();
        ctx.globalAlpha = dark ? 0.3 : 0.22; ctx.strokeStyle = css(lit ? C.light : C.dark); ctx.lineWidth = lw; ctx.stroke();
        totalF++;
      }
    }
    ctx.restore(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return sheets + ' Sheets · ' + m + ' Pleats';
  }

  // 10. Cosmic Lotus — whorls of translucent gradient petals around a glowing core
  function famLotus(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), cx = W / 2, cy = H / 2 + S * rng.range(-0.02, 0.04);
    var whorls = rng.int(3, 5), np = rng.pick([6, 8, 10, 12]), Rmax = S * rng.range(0.52, 0.6), a0 = rng() * TAU;
    var halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, Rmax * 1.25), hc = ramp(list, ph + 0.5);
    halo.addColorStop(0, css(hc, dark ? 0.35 : 0.18)); halo.addColorStop(1, css(hc, 0));
    ctx.fillStyle = halo; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    var lw = Math.max(0.6, S * 0.0012), petals = 0;
    for (var w = whorls - 1; w >= 0; w--) {
      var t = w / Math.max(1, whorls - 1), L = Rmax * (0.36 + 0.64 * t), wid = L * rng.range(0.3, 0.42) * (w === 0 ? 1.15 : 1), cnt = np + (w % 2 ? 0 : 0);
      for (var i = 0; i < cnt; i++) {
        var a = a0 + (i + (w % 2) * 0.5) * TAU / cnt, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
        var tx = cx + ux * L, ty = cy + uy * L, mx = cx + ux * L * 0.55, my = cy + uy * L * 0.55;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(mx + nx * wid, my + ny * wid, tx, ty);
        ctx.quadraticCurveTo(mx - nx * wid, my - ny * wid, cx, cy); ctx.closePath();
        var g = ctx.createLinearGradient(cx, cy, tx, ty);
        addStops(g, list, ph + t * 0.6 + i / cnt * 0.25, 0.45, 5);
        ctx.globalAlpha = dark ? 0.42 : 0.4 + 0.15 * (1 - t); ctx.fillStyle = g; ctx.fill();
        ctx.globalAlpha = dark ? 0.35 : 0.3; ctx.strokeStyle = css(dark ? C.light : lerp(C.dark, C.Grgb, 0.3)); ctx.lineWidth = lw; ctx.stroke();
        // midrib
        ctx.beginPath(); ctx.moveTo(cx + ux * L * 0.12, cy + uy * L * 0.12); ctx.lineTo(cx + ux * L * 0.9, cy + uy * L * 0.9);
        ctx.globalAlpha = 0.22; ctx.strokeStyle = css(C.light); ctx.stroke();
        petals++;
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    var cr = Rmax * 0.13, cg = ctx.createRadialGradient(cx - cr * 0.3, cy - cr * 0.3, cr * 0.05, cx, cy, cr);
    cg.addColorStop(0, css(C.light)); cg.addColorStop(0.5, css(ramp(list, ph))); cg.addColorStop(1, css(lerp(ramp(list, ph + 0.3), C.dark, 0.3)));
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, TAU); ctx.fillStyle = cg; ctx.fill();
    // stamen ring
    var ns = np * 2;
    for (var k = 0; k < ns; k++) { var aa = a0 + k * TAU / ns; ctx.beginPath(); ctx.arc(cx + Math.cos(aa) * cr * 1.35, cy + Math.sin(aa) * cr * 1.35, cr * 0.09, 0, TAU); ctx.fillStyle = css(ramp(list, ph + k / ns)); ctx.fill(); }
    return whorls + ' Whorls · ' + petals + ' Petals';
  }

  // 11. Silk Dunes — stacked translucent wave sheets receding to a luminous horizon
  function famDunes(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), span = rng.range(0.6, 1.1), n = rng.int(7, 13), top = H * rng.range(0.1, 0.22);
    var sunR = S * rng.range(0.12, 0.2), sx = W * rng.range(0.25, 0.75), sy = top + S * rng.range(-0.02, 0.06);
    var sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, sunR * 2.6), scol = ramp(list, ph + 0.15);
    sg.addColorStop(0, css(lerp(scol, C.light, 0.35), dark ? 0.9 : 0.85)); sg.addColorStop(0.38, css(scol, dark ? 0.6 : 0.5)); sg.addColorStop(1, css(scol, 0));
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    var lw = Math.max(0.8, S * 0.0016), steps = Math.max(64, Math.round(W / 6));
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), yb = top + (H - top) * Math.pow(t, 1.25) * 0.92, A = S * (0.02 + 0.07 * t) * rng.range(0.7, 1.3);
      var f1 = rng.range(1.2, 3.4) * TAU / W * (1.3 - t * 0.5), f2 = f1 * rng.range(1.7, 2.6), p1 = rng() * TAU, p2 = rng() * TAU, sk = rng.range(0.25, 0.55);
      var yAt = function (x) { var s1 = Math.sin(x * f1 + p1); return yb - A * (s1 + sk * Math.sin(x * f2 + p2)) - A * 0.4 * s1 * s1; };
      ctx.beginPath(); ctx.moveTo(-2, H + 2);
      for (var k = 0; k <= steps; k++) { var x = -2 + (W + 4) * k / steps; ctx.lineTo(x, yAt(x)); }
      ctx.lineTo(W + 2, H + 2); ctx.closePath();
      var c = ramp(list, ph + 0.3 + t * span), g = ctx.createLinearGradient(0, yb - A * 1.6, W * 0.45, Math.min(H, yb + (H - top) * 0.45));
      g.addColorStop(0, css(lerp(c, C.light, dark ? 0.15 : 0.25))); g.addColorStop(0.35, css(c)); g.addColorStop(0.75, css(lerp(ramp(list, ph + 0.55 + t * span), dark ? C.dark : C.Grgb, 0.35))); g.addColorStop(1, css(lerp(ramp(list, ph + 0.8 + t * span), dark ? C.dark : C.Grgb, 0.5)));
      ctx.globalAlpha = 0.55 + 0.4 * t; ctx.fillStyle = g; ctx.fill();
      ctx.beginPath();
      for (k = 0; k <= steps; k++) { var x2 = -2 + (W + 4) * k / steps; if (k) ctx.lineTo(x2, yAt(x2)); else ctx.moveTo(x2, yAt(x2)); }
      ctx.globalAlpha = dark ? 0.55 : 0.45; ctx.strokeStyle = css(dark ? C.light : lerp(C.light, c, 0.2)); ctx.lineWidth = lw; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return n + ' Dunes · ' + (sx < W / 3 ? 'West' : sx > W * 2 / 3 ? 'East' : 'Zenith') + ' Sun';
  }

  // 12. Torus Veil — a ring of translucent meridian loops forming a tilted silk torus
  function famTorus(ctx, C, rng, W, H, S, dark) {
    var list = C.glow, ph = rng(), n = rng.int(26, 44), tilt = rng.range(0.85, 1.25), ratio = rng.range(0.3, 0.46), spin = rng() * TAU;
    var ca = Math.cos(tilt), sa = Math.sin(tilt), Rt = 1, r = ratio;
    var exX = Rt + r, exY = (Rt + r) * ca + r * sa, sc = Math.min(W * 0.54 / exX, H * 0.54 / exY), cx = W / 2, cy = H / 2;
    var lw = Math.max(1, S * rng.range(0.007, 0.012)), loops = [];
    for (var i = 0; i < n; i++) { var th = spin + i * TAU / n; loops.push({ th: th, d: Math.sin(th), t: i / n }); }
    loops.sort(function (a, b) { return a.d - b.d; });
    // floor shadow
    var shg = ctx.createRadialGradient(cx, cy + exY * sc * 0.95, 0, cx, cy + exY * sc * 0.95, exX * sc);
    shg.addColorStop(0, css(dark ? [0, 0, 0] : C.dark, dark ? 0.35 : 0.12)); shg.addColorStop(1, css(dark ? [0, 0, 0] : C.dark, 0));
    ctx.save(); ctx.translate(0, cy + exY * sc * 0.95); ctx.scale(1, 0.22); ctx.translate(0, -(cy + exY * sc * 0.95)); ctx.fillStyle = shg; ctx.fillRect(0, 0, W, H * 5); ctx.restore();
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    ctx.lineJoin = 'round';
    loops.forEach(function (q) {
      var ct = Math.cos(q.th), st = Math.sin(q.th), ox = cx + Rt * ct * sc, oy = cy + Rt * st * ca * sc;
      var ux = r * ct * sc, uy = r * st * ca * sc, vy = -r * sa * sc;
      ctx.beginPath();
      for (var k = 0; k <= 48; k++) { var f = k * TAU / 48, px = ox + ux * Math.cos(f), py = oy + uy * Math.cos(f) + vy * Math.sin(f); if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.closePath();
      var g = ctx.createLinearGradient(ox - Math.abs(ux) - 1, oy + vy, ox + Math.abs(ux) + 1, oy - vy);
      addStops(g, list, ph + q.t * 1.4, 0.3, 4);
      var front = (q.d + 1) / 2;
      ctx.globalAlpha = (dark ? 0.16 : 0.13) + 0.1 * front; ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = 0.5 + 0.45 * front; ctx.strokeStyle = g; ctx.lineWidth = lw * (0.7 + 0.7 * front); ctx.stroke();
      ctx.globalAlpha = 0.25 * front; ctx.strokeStyle = css(C.light); ctx.lineWidth = Math.max(0.5, lw * 0.18); ctx.stroke();
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    return n + ' Loops · ' + Math.round(tilt * 180 / Math.PI) + '° Tilt';
  }

  var IMPL = {
    'rotation-veil': famRotation, 'chromatic-spirala': famSpirala, 'stadium-prism': famStadium, 'slinky-rings': famSlinky,
    'stepped-strokes': famStrokes, 'horizon-mirrors': famHorizon, 'conical-coins': famCoins, 'offset-echoes': famEchoes,
    'silk-pleats': famPleats, 'cosmic-lotus': famLotus, 'silk-dunes': famDunes, 'torus-veil': famTorus
  };

  /* ---------- registration key + archival grain ---------- */
  var NOISE = null;
  function noiseTile() {
    if (NOISE) return NOISE;
    NOISE = new Int8Array(256 * 256);
    var s = 0x7f4a7c15 | 0;
    for (var i = 0; i < NOISE.length; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1;
      NOISE[i] = Math.round(v * 2.2);
    }
    return NOISE;
  }
  function grain(ctx, W, H, ox, oy) {
    var T = noiseTile(), strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, i = 0;
      for (var y = 0; y < hh; y++) {
        var row = ((y + y0 + oy) & 255) << 8;
        for (var x = 0; x < W; x++, i += 4) {
          var n = T[row | ((x + ox) & 255)];
          if (n) {
            var r = d[i] + n, g = d[i + 1] + n, b = d[i + 2] + n;
            d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
          }
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, y0);
    }
  }
  function regKey(ctx, C, W, H, S) {
    var cols = C.cols.slice().sort(function (a, b) { return a.l - b.l; });
    var sw = Math.max(3, Math.round(S * 0.0105)), stp = sw + Math.max(2, Math.round(sw * 0.6)), pad = Math.max(2, Math.round(sw * 0.7));
    var kw = cols.length * stp - (stp - sw) + pad * 2, kh = sw + pad * 2, m = Math.max(4, Math.round(S * 0.03));
    var x = W - m - kw, y = H - m - kh;
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = C.G; ctx.fillRect(x, y, kw, kh);
    ctx.fillStyle = css(lerp(C.Grgb, C.vivid[0], 0.5)); ctx.fillRect(x, y + kh, kw, Math.max(1, Math.round(S * 0.0012)));
    for (var i = 0; i < cols.length; i++) { ctx.fillStyle = cols[i].hex; ctx.fillRect(x + pad + i * stp, y + pad, sw, sw); }
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['velum'] = {
    id: 'velum',
    name: 'VELUM',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f3eee4', '#15131c', '#e8513b', '#f2b33d', '#3f7fd0', '#8a5cc7'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var ground = rng() < 0.7 ? 'paper' : 'obsidian', dark = ground === 'obsidian';
      var C = makeColours(palette, ground);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.lineJoin = 'round';
      wash(ctx, C, rng, W, H, S, dark);
      var optics = IMPL[fam.id](ctx, C, rng, W, H, S, dark);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      regKey(ctx, C, W, H, S);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: dark ? 'Obsidian Veil' : 'Paper Veil' },
          { name: 'Optics', value: optics }
        ]
      };
    }
  };
})();
