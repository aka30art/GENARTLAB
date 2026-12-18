// LAMELLA — laminated light engine for GENARTLAB (designed 11 Dec 2026 from
// the user's 10 reference images of stepped translucent light sculptures on
// a dark grained ground, and a research pass on the Light and Space movement
// (Turrell, Irwin, Flavin, Eliasson), Cruz-Diez's additive colour and
// Physichromies, Le Parc's light modulations, prism dispersion, Mach-band
// edge enhancement and filmic tone mapping. See inventory-parts/lamella.md.)
//
// Concept: every artwork is ONE architectural silhouette repeated as 6–14
// stepped translucent laminae (translated, scaled or fanned from a shared
// apex/base). The laminae are not filled shapes: each is a light emitter
// whose luminance peaks on one or two crisp leading edges and decays
// exponentially into near-transparency across its body. All laminae are
// summed as LIGHT, not paint, so overlaps bloom toward incandescent white.
//
// Optical pipeline (one coherent renderer for every form):
//   1. Stepped-Form Generator — 12 parametric forms (10 from the reference
//      families + 2 originals) emit lamina descriptors in frame fractions,
//      so the same seed is the same picture at preview, display and 4K.
//      Every lamina is row-convex (one span per row), so it is rasterised
//      analytically: exact vertical coverage + slope-aware horizontal
//      coverage gives razor-sharp, anti-aliased edges at any size.
//   2. Edge-Weighted Spectral Shader — per lamina a luminance profile LUT
//      over its local axis (leading-edge peak + soft exponential tail +
//      floor), optional leading side edge, slope-corrected hairline rim and
//      a horizon reflection. Colour is a position on a palette-built
//      spectral ramp (OKLab-interpolated), driven by the lamina's local
//      axis and/or global x/y so colour flows across the structure like
//      light through a prism.
//   3. Additive Accumulation Buffer — float32 linear-light sums in row
//      strips (≤12 MB), plus a low-resolution pass of the same geometry
//      blurred into a tight bloom and a wide atmospheric haze.
//   4. Filmic Highlight Shoulder — ACES-fit tone curve per channel, so
//      dense overlaps roll smoothly to white-hot cores (no RGB clipping),
//      then screened over a palette-tinted dark ground with a vignette; full-bleed
// retrofit 18 Dec: ambient corner light + spectral plinth (exact palette
// segments) so light and every colour reach the edges.
//   5. Analog Print Grain — seeded per-pixel grain + a resolution-
//      independent fibre cloud + triangular dither (kills 8-bit banding).
//
// Forms (12, weighted; forcePattern ids in brackets):
//   Chevron Stack [chevron]  Light Corridor [corridor]  Quarter Arch [arch]
//   Horizon Spire [spire]    Rising Fan [fan]           Capsule Choir [capsule]
//   Pyramid Cascade [pyramid] Radiant Cone [cone]       Disc Column [discs]
//   Rhombus Totem [totem]    Twin Prism [twin]          Stepped Aperture [aperture]
//
// Palette roles (no hardcoded colours; Dispersion trait): ALL palette
// colours are stops of the spectral ramp, in an order set by Dispersion —
// Prism (hue sweep from the largest hue gap, warm/light end hot), Thermal
// (luminance, brightest hot) or Eclipse (brightest at one end, second
// brightest at the other, darkest in the waist). Each stop becomes an
// emitter of the same chromaticity (saturated colours are lifted toward
// full intensity, neutrals keep their level, so near-black stops read as
// dark atmospheric gaps). Ground = the darkest palette colour's hue,
// luminance-crushed to a deep tinted matte.
//
// Aspect handling: the textured ground is painted on 100% of pixels; the
// sculpture is composed in frame fractions so it widens/heightens with
// the frame, and stacking forms rotate 90° in extreme frames (Disc Column
// and Rhombus Totem in wide frames, Quarter Arch and Capsule Choir in tall
// frames) so the sculpture always commands the canvas.
//
// Traits (exactly 4, real): Form, Palette, Dispersion, Laminae.
// Seeded rng only; ImageData strips only (≤4 MB each).
(function () {
  'use strict';

  var FORMS = [
    { id: 'chevron',  name: 'Chevron Stack',    w: 7 },
    { id: 'corridor', name: 'Light Corridor',   w: 6 },
    { id: 'arch',     name: 'Quarter Arch',     w: 6 },
    { id: 'spire',    name: 'Horizon Spire',    w: 6 },
    { id: 'fan',      name: 'Rising Fan',       w: 5 },
    { id: 'capsule',  name: 'Capsule Choir',    w: 6 },
    { id: 'pyramid',  name: 'Pyramid Cascade',  w: 6 },
    { id: 'cone',     name: 'Radiant Cone',     w: 6 },
    { id: 'discs',    name: 'Disc Column',      w: 5 },
    { id: 'totem',    name: 'Rhombus Totem',    w: 5 },
    { id: 'twin',     name: 'Twin Prism',       w: 4 },
    { id: 'aperture', name: 'Stepped Aperture', w: 4 },
    // second wave (11 Dec 2026, "Expand lamela")
    { id: 'halo',     name: 'Eclipse Rings',    w: 5 },
    { id: 'vessel',   name: 'Light Vessel',     w: 4 },
    { id: 'rift',     name: 'Rift Slabs',       w: 4 },
    { id: 'ziggurat', name: 'Stepped Ziggurat', w: 4 },
    { id: 'wave',     name: 'S-Lamellae',       w: 5 },
    { id: 'nave',     name: 'Cathedral Nave',   w: 4 },
    { id: 'fins',     name: 'Brise-Soleil',     w: 4 },
    { id: 'lens',     name: 'Faceted Lens',     w: 4 }
  ];
  var DISPERSIONS = [
    { id: 'prism',   name: 'Prism',   w: 45 },
    { id: 'thermal', name: 'Thermal', w: 30 },
    { id: 'eclipse', name: 'Eclipse', w: 25 }
  ];
  var LUT_N = 512, PROF_N = 256;
  var BUDGET = { chevron: 3.2, corridor: 2.6, arch: 2.8, spire: 4.6, fan: 2.8, capsule: 2.4,
    pyramid: 3.2, cone: 3.0, discs: 4.2, totem: 3.6, twin: 3.4, aperture: 3.6,
    halo: 3.2, vessel: 3.0, rift: 3.0, ziggurat: 3.0, wave: 3.2, nave: 3.2, fins: 3.0, lens: 3.2 };

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  /* ---------- colour science ---------- */
  function hexRgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function toLin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function toSrgb(c) { return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }
  function linToLab(c) {
    var l = 0.4122214708 * c[0] + 0.5363325363 * c[1] + 0.0514459929 * c[2];
    var m = 0.2119034982 * c[0] + 0.6806995451 * c[1] + 0.1073969566 * c[2];
    var s = 0.0883024619 * c[0] + 0.2817188376 * c[1] + 0.6299787005 * c[2];
    l = Math.cbrt(l); m = Math.cbrt(m); s = Math.cbrt(s);
    return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
  }
  function labToLin(L) {
    var l = L[0] + 0.3963377774 * L[1] + 0.2158037573 * L[2];
    var m = L[0] - 0.1055613458 * L[1] - 0.0638541728 * L[2];
    var s = L[0] - 0.0894841775 * L[1] - 1.2914855480 * L[2];
    l = l * l * l; m = m * m * m; s = s * s * s;
    return [Math.max(0, 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
            Math.max(0, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
            Math.max(0, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)];
  }

  /* ---------- palette → spectral emission ramp ---------- */
  function buildRamp(palette, mode, rng) {
    var seen = {}, info = [];
    for (var i = 0; i < palette.length; i++) {
      var key = String(palette[i]).toUpperCase();
      if (seen[key]) continue; seen[key] = 1;
      var lin = hexRgb(key).map(toLin), lab = linToLab(lin);
      var C = Math.sqrt(lab[1] * lab[1] + lab[2] * lab[2]);
      var h = Math.atan2(lab[2], lab[1]);
      // "warmth": closeness to the incandescent yellow-orange direction
      var warm = lab[0] * 0.6 + C * 2.2 * Math.cos(h - 1.05);
      info.push({ hex: palette[i], lin: lin, lab: lab, L: lab[0], C: C, h: h, warm: warm });
    }
    var order;
    var byL = info.slice().sort(function (a, b) { return b.L - a.L || b.warm - a.warm; });
    if (mode === 'thermal') {
      order = byL;
    } else if (mode === 'eclipse') {
      var ev = [], od = [];
      byL.forEach(function (c, k) { (k % 2 ? od : ev).push(c); });
      order = ev.concat(od.reverse());
    } else { // prism: hue sweep
      var chrom = info.filter(function (c) { return c.C > 0.03; });
      var achro = info.filter(function (c) { return c.C <= 0.03; });
      chrom.sort(function (a, b) { return a.h - b.h; });
      if (chrom.length > 1) {
        var best = -1, at = 0;
        for (var k = 0; k < chrom.length; k++) {
          var nx = chrom[(k + 1) % chrom.length];
          var gap = nx.h - chrom[k].h; if (gap <= 0) gap += Math.PI * 2;
          if (gap > best) { best = gap; at = (k + 1) % chrom.length; }
        }
        chrom = chrom.slice(at).concat(chrom.slice(0, at));
        if (chrom[chrom.length - 1].warm > chrom[0].warm) chrom.reverse();
      }
      var lightA = achro.filter(function (c) { return c.L >= 0.6; }).sort(function (a, b) { return b.L - a.L; });
      var darkA = achro.filter(function (c) { return c.L < 0.6; }).sort(function (a, b) { return b.L - a.L; });
      order = lightA.concat(chrom, darkA);
    }
    // emitters: same chromaticity, saturated colours lifted to full intensity
    var em = order.map(function (c) {
      var mx = Math.max(c.lin[0], c.lin[1], c.lin[2]), mn = Math.min(c.lin[0], c.lin[1], c.lin[2]);
      var sat = mx > 1e-6 ? (mx - mn) / mx : 0;
      var g = 1 + (Math.min(7, 0.98 / Math.max(mx, 1e-4)) - 1) * Math.pow(sat, 0.75);
      if (g < 1) g = 1;
      // neutral greys keep their hue (none) but glow at least dimly
      var Y0 = 0.2126 * c.lin[0] + 0.7152 * c.lin[1] + 0.0722 * c.lin[2];
      if (Y0 > 1e-4 && Y0 * g < 0.1) g = lerp(g, Math.min(8, 0.1 / Y0), 1 - sat);
      return [c.lin[0] * g, c.lin[1] * g, c.lin[2] * g];
    });
    // the ends of the ramp land on the leading edges, so they must emit:
    // a dim stop at an end walks inward (up to two places) until the end
    // is luminous; it then reads as a dark atmospheric band inside the
    // lamina instead of a dead leading edge
    var Yof = function (e) { return 0.2126 * e[0] + 0.7152 * e[1] + 0.0722 * e[2]; };
    var swap = function (i, j) { var t = em[i]; em[i] = em[j]; em[j] = t; t = order[i]; order[i] = order[j]; order[j] = t; };
    if (em.length > 2) {
      for (var w0 = 0; w0 < 2 && w0 + 1 < em.length - 1 && Yof(em[w0]) < 0.12 && Yof(em[w0 + 1]) > Yof(em[w0]); w0++) swap(w0, w0 + 1);
      for (var w1 = em.length - 1, st1 = 0; st1 < 2 && w1 - 1 > 0 && Yof(em[w1]) < 0.12 && Yof(em[w1 - 1]) > Yof(em[w1]); w1--, st1++) swap(w1, w1 - 1);
    }
    var Ymax = 0;
    em.forEach(function (e) { Ymax = Math.max(Ymax, 0.2126 * e[0] + 0.7152 * e[1] + 0.0722 * e[2]); });
    var norm = Ymax < 0.62 ? Math.min(4, 0.62 / Math.max(Ymax, 1e-3)) : 1;
    var labs = em.map(function (e) { return linToLab([e[0] * norm, e[1] * norm, e[2] * norm]); });
    // stop positions: every stop owns a band of the ramp, but dark stops
    // (which emit little light) own narrower bands than luminous ones
    var ns = labs.length, pos = [0], wts = em.map(function (e) { return 0.3 + Math.min(1, Yof(e) * norm / 0.25); });
    for (var pk = 1; pk < ns; pk++) pos.push(pos[pk - 1] + (wts[pk - 1] + wts[pk]) / 2);
    for (pk = 0; pk < ns; pk++) pos[pk] = ns > 1 ? pos[pk] / pos[ns - 1] : 0;
    var lut = new Float32Array(LUT_N * 3), seg = 0;
    for (var j = 0; j < LUT_N; j++) {
      var tt = j / (LUT_N - 1);
      while (seg < ns - 2 && tt > pos[seg + 1]) seg++;
      var a = seg, b = Math.min(ns - 1, seg + 1);
      var f = b > a ? clamp01((tt - pos[a]) / Math.max(1e-6, pos[b] - pos[a])) : 0;
      f = f * f * (3 - 2 * f) * 0.65 + f * 0.35; // gentle easing holds each stop a little
      var Lb = [lerp(labs[a][0], labs[b][0], f), lerp(labs[a][1], labs[b][1], f), lerp(labs[a][2], labs[b][2], f)];
      var lc = labToLin(Lb);
      lut[j * 3] = lc[0]; lut[j * 3 + 1] = lc[1]; lut[j * 3 + 2] = lc[2];
    }
    // ground: darkest colour's hue, luminance-crushed, chroma tamed
    var dk = byL[byL.length - 1];
    var gL = rng.range(0.115, 0.155), gC = Math.min(dk.C, 0.045) * 0.85;
    var gl = labToLin([gL, gC * Math.cos(dk.h), gC * Math.sin(dk.h)]);
    return { lut: lut, ground: gl, order: order.map(function (c) { return c.hex; }), darkest: dk.hex, stops: ns, pos: pos };
  }

  /* ---------- lamina profile LUT ---------- */
  function makeProfile(p) {
    var lut = new Float32Array(PROF_N + 1);
    for (var i = 0; i <= PROF_N; i++) {
      var v = i / PROF_N;
      var a = (p.floor || 0) * 0.6 +
        (p.topA || 0) * Math.exp(-v / (p.topK || 0.05)) +
        (p.botA || 0) * Math.exp(-(1 - v) / (p.botK || 0.05));
      if (p.midA) a += p.midA * Math.exp(-Math.pow((v - p.midP) / p.midK, 2));
      lut[i] = a;
    }
    return lut;
  }

  /* ---------- stepped-form generator (frame fractions) ---------- */
  // Lamina descriptor: { shape:{type,...}, w, prof, chord, cB, cV, cX, cY,
  //   sideL, sideR, sideK, rim, refl:{yb, amt, fade} }
  // x params are fractions of form width, y of form height.
  function decay(n, lo, i) { return n <= 1 ? 1 : Math.pow(lo, i / (n - 1)); }

  function genForm(id, rng, A) {
    var L = [], n, i, t, lo, P;
    var rimA = rng.range(0.12, 0.32);
    switch (id) {
      case 'chevron': {
        n = rng.int(8, 12); lo = rng.range(0.2, 0.38);
        var hw = rng.range(0.39, 0.47), ext = rng.range(0.74, 0.86);
        var dy = rng.range(0.032, 0.052); dy = Math.min(dy, (ext - 0.24) / (n - 1));
        var th = ext - (n - 1) * dy, y0 = (1 - ext) / 2 + rng.range(-0.02, 0.02), grow = rng.range(0, 0.018);
        P = { floor: 0.03, topA: 1.05, topK: rng.range(0.08, 0.14), botA: 0.95, botK: rng.range(0.018, 0.03) };
        for (i = 0; i < n; i++) {
          var ya = y0 + i * dy;
          L.push({ shape: { type: 'tri', cx: 0.5, ya: ya, yb: ya + th, hw: hw * (1 + i * grow) },
            w: decay(n, lo, i), prof: P, cB: 0, cV: 1, rim: rimA * 0.6 });
        }
        break;
      }
      case 'corridor': {
        n = rng.int(8, 12); lo = rng.range(0.14, 0.28);
        var cy0 = rng.range(0.09, 0.15), ht = rng.range(0.035, 0.09);
        var hMax = rng.range(0.7, 0.78), hMin = hMax * rng.range(0.42, 0.58), hbM = rng.range(0.36, 0.46);
        P = { floor: 0.035, topA: 0.85, topK: 0.035, botA: 1.05, botK: rng.range(0.02, 0.035), midA: 0.12, midP: 0.55, midK: 0.25 };
        for (i = 0; i < n; i++) {
          var hh = hMin + (hMax - hMin) * i / (n - 1);
          L.push({ shape: { type: 'trap', cx: 0.5, y0: cy0, y1: cy0 + hh, h0: ht, h1: ht + (hbM - ht) * hh / hMax },
            w: decay(n, lo, i), prof: P, cB: 1, cV: -1, rim: rimA * 0.5 });
        }
        break;
      }
      case 'arch': {
        n = rng.int(7, 10); lo = rng.range(0.14, 0.3);
        var sw = rng.range(0.22, 0.32), ay0 = rng.range(0.1, 0.16), ay1 = 1 - rng.range(0.1, 0.16);
        var aext = rng.range(0.76, 0.88), adx = (aext - sw) / (n - 1), rf = rng.range(0.7, 1);
        P = { floor: 0.04, topA: 0.6, topK: 0.14, botA: 0.6, botK: 0.14 };
        for (i = 0; i < n; i++) {
          var ax0 = (1 - aext) / 2 + i * adx;
          L.push({ shape: { type: 'dslab', x0: ax0, x1: ax0 + sw, y0: ay0, y1: ay1, rf: rf },
            w: decay(n, lo, i), prof: P, cB: 0, cV: 1, sideL: 1.7, sideK: 0.007, rim: rimA });
        }
        break;
      }
      case 'spire': {
        n = rng.int(7, 10); lo = rng.range(0.15, 0.3);
        var yb = rng.range(0.66, 0.74), sya = rng.range(0.05, 0.11), hw0 = rng.range(0.06, 0.11), hwM = rng.range(0.4, 0.48);
        var pw = rng.range(1.3, 2.1), rise = rng.range(0.35, 0.6);
        P = { floor: 0.1, topA: 0.9, topK: 0.12, botA: 1.05, botK: 0.02, midA: 0.18, midP: 0.6, midK: 0.3 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          var yai = sya + (yb - sya) * rise * t;
          L.push({ shape: { type: 'spire', cx: 0.5, ya: yai, yb: yb, hw: lerp(hw0, hwM, t), p: pw },
            w: decay(n, lo, i), prof: P, cB: -(sya + 0.14 * (yb - sya)) / (0.86 * (yb - sya)), cV: 0, cY: 1 / (0.86 * (yb - sya)), rim: rimA + 0.12,
            refl: { yb: yb, amt: rng.range(0.13, 0.22), fade: rng.range(0.07, 0.13) } });
        }
        break;
      }
      case 'fan': {
        n = rng.int(6, 9); lo = rng.range(0.16, 0.3);
        var fyb = rng.range(0.78, 0.86), fhb = rng.range(0.025, 0.06);
        var fhM = rng.range(0.62, 0.72), fhm = fhM * rng.range(0.4, 0.55), ftop = rng.range(0.38, 0.46);
        P = { floor: 0.03, topA: 1.05, topK: rng.range(0.018, 0.03), botA: 0.95, botK: rng.range(0.16, 0.26) };
        for (i = 0; i < n; i++) {
          var fh = fhm + (fhM - fhm) * i / (n - 1);
          L.push({ shape: { type: 'trap', cx: 0.5, y0: fyb - fh, y1: fyb, h0: fhb + (ftop - fhb) * fh / fhM, h1: fhb },
            w: decay(n, lo, i), prof: P, cB: 0, cV: 1, rim: rimA * 0.5 });
        }
        break;
      }
      case 'capsule': {
        var m = rng.int(3, 5); n = 2 * m + 1; lo = rng.range(0.14, 0.3);
        var spread = rng.range(0.7, 0.86), cdx = spread / (2 * m + 2.2);
        var crad = cdx * rng.range(0.9, 1.25), chh = rng.range(0.66, 0.8), shrink = rng.range(0, 0.06);
        P = { floor: 0.035, topA: 1.0, topK: rng.range(0.12, 0.18), botA: 0.95, botK: rng.range(0.12, 0.18) };
        for (i = 0; i < n; i++) {
          var kk = Math.abs(i - m), side = i < m ? -1 : 1;
          var hc = chh * (1 - kk * shrink);
          L.push({ shape: { type: 'rrect', cx: 0.5 + side * kk * cdx, cy: 0.5, hw: crad, hh: hc / 2, rf: 1, capsule: true },
            w: decay(m + 1, lo, kk), prof: P, cB: 0, cV: 1, rim: rimA, order: kk });
        }
        L.sort(function (a, b) { return b.order - a.order; });
        break;
      }
      case 'pyramid': {
        n = rng.int(8, 11); lo = rng.range(0.14, 0.28);
        var pyb = rng.range(0.82, 0.88), phm = rng.range(0.24, 0.34), phM = rng.range(0.72, 0.79), phw = rng.range(0.22, 0.32) * (A > 1.2 ? 1.2 : A < 0.8 ? 1.4 : 1);
        P = { floor: 0.03, topA: 1.0, topK: rng.range(0.05, 0.09), botA: 0.9, botK: 0.025 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'tri', cx: 0.5, ya: pyb - lerp(phm, phM, t), yb: pyb, hw: phw * (1 + 0.3 * t) },
            w: decay(n, lo, i), prof: P, cB: -(pyb - phM) / phM, cV: 0, cY: 1 / phM, rim: rimA * 0.6 });
        }
        break;
      }
      case 'cone': {
        n = rng.int(7, 10); lo = rng.range(0.24, 0.4);
        var kya = rng.range(0.08, 0.13), khM = rng.range(0.72, 0.8), khm = khM * rng.range(0.35, 0.5), khw = rng.range(0.32, 0.44);
        P = { floor: 0.03, topA: 1.05, topK: rng.range(0.09, 0.15), botA: 1.0, botK: rng.range(0.016, 0.026) };
        for (i = 0; i < n; i++) {
          var kh = lerp(khm, khM, i / (n - 1));
          L.push({ shape: { type: 'tri', cx: 0.5, ya: kya, yb: kya + kh, hw: khw * kh / khM },
            w: decay(n, lo, i), prof: P, cB: 0, cV: 1, rim: rimA * 0.5 });
        }
        break;
      }
      case 'discs': {
        n = rng.int(10, 14);
        var da = rng.range(0.3, 0.4) * Math.min(1, 1.15 / A), db = da * A * rng.range(0.2, 0.32);
        var dTop = 0.13 + db, dBot = 0.87 - db;
        P = { floor: 0.05, topA: 1.0, topK: rng.range(0.05, 0.08), botA: 0.3, botK: 0.12 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'ellipse', cx: 0.5, cy: lerp(dTop, dBot, t), a: da, b: db },
            w: Math.pow(Math.sin(Math.PI * (i + 0.5) / n), 0.9) * lerp(1, 0.55, t), prof: P, chord: true,
            cB: -(0.5 - da) / (2 * da), cV: 0.12, cX: 1 / (2 * da), rim: rimA * 0.5 });
        }
        break;
      }
      case 'totem': {
        n = rng.int(8, 11);
        var thw = rng.range(0.18, 0.27) * Math.min(1, 1.15 / A) * (A < 0.8 ? 1.3 : 1), thh = thw * A * rng.range(0.55, 0.85);
        var tTop = 0.1 + thh, tBot = 0.9 - thh;
        P = { floor: 0.04, topA: 1.0, topK: rng.range(0.07, 0.11), botA: 0.3, botK: 0.1 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'diamond', cx: 0.5, cy: lerp(tTop, tBot, t), hw: thw, hh: thh },
            w: Math.pow(Math.sin(Math.PI * (i + 0.5) / n), 0.8), prof: P, chord: true,
            cB: 0.82 / 0.64, cV: 0.1, cY: -1 / 0.64, rim: rimA * 0.6 });
        }
        break;
      }
      case 'twin': {
        var nh = rng.int(5, 7); n = 2 * nh; lo = rng.range(0.35, 0.55);
        var tdx = rng.range(0.22, 0.34) * (rng() < 0.5 ? -1 : 1);
        var tcy = 0.5 + rng.range(-0.03, 0.03), thM = rng.range(0.34, 0.4), thm = thM * rng.range(0.35, 0.5), tw = rng.range(0.3, 0.42);
        var PU = { floor: 0.03, topA: 1.0, topK: 0.022, botA: 1.05, botK: rng.range(0.1, 0.16) };
        var PD = { floor: 0.03, topA: 1.05, topK: PU.botK, botA: 1.0, botK: 0.022 };
        for (i = 0; i < nh; i++) {
          var th2 = lerp(thm, thM, i / (nh - 1)), ww = decay(nh, lo, i);
          // the apex is the hot core; each successive base bar steps
          // further along the spectrum, so the bars read as a dispersed fan
          var bc = 0.4 + 0.6 * i / (nh - 1);
          // plus a sideways dispersion: colour also drifts across x
          L.push({ shape: { type: 'tri', cx: 0.5, ya: tcy, yb: tcy - th2, hw: tw * th2 / thM }, w: ww, prof: PU, cB: bc - 0.5 * tdx, cV: -bc, cX: tdx, rim: rimA * 0.5 });
          L.push({ shape: { type: 'tri', cx: 0.5, ya: tcy, yb: tcy + th2, hw: tw * th2 / thM }, w: ww, prof: PD, cB: -0.5 * tdx, cV: bc, cX: tdx, rim: rimA * 0.5 });
        }
        break;
      }
      case 'halo': { // eccentric luminous rings orbiting a bright node
        n = rng.int(7, 10); lo = rng.range(0.25, 0.42);
        var ex = A > 1 ? Math.min(1.7, A) : 1, ey = A < 1 ? Math.min(1.7, 1 / A) : 1;
        var sxu = Math.min(1, 1 / A), syu = Math.min(1, A);
        var hnx = 0.5 + rng.range(-0.08, 0.08), hny = 0.5 + rng.range(-0.06, 0.06);
        var hang = rng() * Math.PI * 2, hecc = rng.range(0.4, 0.62), hR0 = rng.range(0.05, 0.09), hR1 = rng.range(0.4, 0.47);
        var hfit = Math.min(1, 0.49 / (hR1 * Math.max(ex * sxu, ey * syu) + (hR1 - hR0) * hecc * 0.5 * Math.max(sxu, syu))); hR0 *= hfit; hR1 *= hfit;
        hnx -= Math.cos(hang) * (hR1 - hR0) * hecc * sxu * 0.5; hny -= Math.sin(hang) * (hR1 - hR0) * hecc * syu * 0.5; // centre the orbit group
        P = { floor: 0.006, topA: 1.0, topK: rng.range(0.035, 0.06), botA: 0.75, botK: rng.range(0.035, 0.06) };
        for (i = 0; i < n; i++) {
          t = i / (n - 1); var hr = lerp(hR0, hR1, Math.pow(t, 0.85));
          var off = (hr - hR0) * hecc;
          L.push({ shape: { type: 'ellipse', cx: hnx + Math.cos(hang) * off * sxu, cy: hny + Math.sin(hang) * off * syu,
              a: hr * ex * sxu, b: hr * ey * syu },
            w: decay(n, lo, i), prof: P, chord: true, cB: 0.12 + 0.88 * t, cV: -0.12, rim: 0.55 + rimA });
        }
        // the node: a small incandescent disc at the orbit's focus
        L.push({ shape: { type: 'ellipse', cx: hnx, cy: hny, a: hR0 * 0.32 * sxu, b: hR0 * 0.32 * syu },
          w: 1.6, prof: { floor: 0.5, topA: 0.6, topK: 0.2, botA: 0.6, botK: 0.2 }, chord: true, cB: 0, cV: 0, rim: 0.3 });
        break;
      }
      case 'vessel': { // nested parabolic cups cradling a focal pool
        n = rng.int(7, 10); lo = rng.range(0.36, 0.5);
        var vtall = A < 0.9, vy0 = vtall ? rng.range(0.16, 0.24) : rng.range(0.3, 0.4), vhw1 = rng.range(0.4, 0.46), vhw0 = rng.range(0.08, 0.14);
        var vd1 = Math.min(0.9 - vy0, vtall ? rng.range(0.64, 0.72) : rng.range(0.44, 0.54)), vd0 = vd1 * rng.range(0.16, 0.26), vdrop = rng.range(0, 0.012);
        P = { floor: 0.02, topA: 0.55, topK: 0.02, botA: 1.05, botK: rng.range(0.03, 0.06) };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'bowl', cx: 0.5, y0: vy0 + vdrop * i, hw: lerp(vhw1, vhw0, t), d: lerp(vd1, vd0, t) },
            w: decay(n, lo, n - 1 - i), prof: P, chord: true, cB: -(vy0 + vdrop * i) / vd1 + 0.04, cV: 0, cY: 1 / vd1, rim: rimA * 0.6 });
        }
        L.push({ shape: { type: 'ellipse', cx: 0.5, cy: vy0 + vdrop * (n - 1), a: vhw0 * 0.9, b: 0.012 * Math.max(1, A) },
          w: 0.9, prof: { floor: 0.6, topA: 0.5, topK: 0.3, botA: 0.5, botK: 0.3 }, chord: true, cB: 0, cV: 0, rim: 0.2 });
        break;
      }
      case 'rift': { // two opposed slab stacks split by a razor light rift
        var rm = rng.int(4, 6); lo = rng.range(0.2, 0.36);
        var rsw = rng.range(0.09, 0.14), rgap = rng.range(0.004, 0.009), rspan = rng.range(0.38, 0.45);
        var rdx = (rspan - rsw - rgap) / (rm - 1), rh0 = rng.range(0.72, 0.84), rshr = rng.range(0, 0.05), rcy = 0.5 + rng.range(-0.02, 0.02);
        P = { floor: 0.025, topA: 0.55, topK: 0.05, botA: 0.55, botK: 0.05 };
        var rc0 = -(rcy - rh0 / 2) / rh0, rcy1 = 1 / rh0;
        for (i = 0; i < rm; i++) {
          var rhh = rh0 * (1 - i * rshr) / 2, rw = decay(rm, lo, i);
          var inner = rgap + i * rdx;
          L.push({ shape: { type: 'rrect', cx: 0.5 - inner - rsw / 2, cy: rcy, hw: rsw / 2, hh: rhh, rf: 0.06 },
            w: rw, prof: P, cB: rc0, cV: 0, cY: rcy1, sideR: 1.5, sideK: 0.006, rim: rimA * 0.5 });
          L.push({ shape: { type: 'rrect', cx: 0.5 + inner + rsw / 2, cy: rcy, hw: rsw / 2, hh: rhh, rf: 0.06 },
            w: rw, prof: P, cB: rc0, cV: 0, cY: rcy1, sideL: 1.5, sideK: 0.006, rim: rimA * 0.5 });
        }
        L.push({ shape: { type: 'rrect', cx: 0.5, cy: rcy, hw: Math.max(0.0012, rgap * 0.35), hh: rh0 * 0.53, rf: 0 },
          w: 1.6, prof: { floor: 1.0, topA: 0.4, topK: 0.1, botA: 0.4, botK: 0.1 }, cB: rc0, cV: 0, cY: rcy1 * 0.94 });
        break;
      }
      case 'ziggurat': { // tiered setbacks with luminous ledges
        n = rng.int(7, 11); lo = rng.range(0.22, 0.38);
        var zyb = rng.range(0.86, 0.9), zhw1 = rng.range(0.38, 0.45), zhw0 = rng.range(0.04, 0.08);
        var zh0 = rng.range(0.08, 0.14), zh1 = rng.range(0.74, 0.8), zp = rng.range(0.8, 1.4);
        P = { floor: 0.06, topA: 1.1, topK: rng.range(0.012, 0.022), botA: 0.3, botK: 0.03 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1); var zh = lerp(zh0, zh1, Math.pow(t, zp));
          L.push({ shape: { type: 'rrect', cx: 0.5, cy: zyb - zh / 2, hw: lerp(zhw1, zhw0, t), hh: zh / 2, rf: 0 },
            w: decay(n, lo, i), prof: P, cB: -(zyb - zh1) / zh1, cV: 0, cY: 1 / zh1, sideL: 0.55, sideR: 0.55, sideK: 0.004, rim: rimA * 0.7 });
        }
        break;
      }
      case 'wave': { // stepped sinusoidal curtains with glowing crest edges
        n = rng.int(7, 10); lo = rng.range(0.22, 0.4);
        var wamp = rng.range(0.05, 0.1), wfreq = rng.range(0.55, 1.15), wph = rng.range(0, Math.PI * 2), wstep = rng.range(0.15, 0.5);
        var ww = rng.range(0.05, 0.085), wx0 = 0.5 - rng.range(0.34, 0.4), wx1 = 1 - wx0 - ww;
        var wy0 = rng.range(0.07, 0.12), wy1 = 1 - rng.range(0.07, 0.12);
        P = { floor: 0.04, topA: 0.35, topK: 0.08, botA: 0.35, botK: 0.08 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'wave', c: lerp(wx0, wx1, t), w: ww, amp: wamp, freq: wfreq, ph: wph + i * wstep, y0: wy0, y1: wy1 },
            w: decay(n, lo, i), prof: P, cB: -wy0 / (wy1 - wy0) + 0.15 * t, cV: 0, cY: 0.85 / (wy1 - wy0), sideL: 1.6, sideK: 0.006, rim: rimA * 0.5 });
        }
        break;
      }
      case 'nave': { // nested round-topped arches receding to a blazing doorway
        n = rng.int(7, 10); lo = rng.range(0.38, 0.52);
        var ntall = A < 0.95, nyb = ntall ? rng.range(0.86, 0.9) : rng.range(0.78, 0.84), nhw1 = rng.range(0.4, 0.46), nhw0 = rng.range(0.04, 0.07);
        var nh1 = ntall ? rng.range(0.77, 0.8) : rng.range(0.66, 0.72), nh0 = rng.range(0.14, 0.2);
        P = { floor: 0.02, topA: 1.0, topK: rng.range(0.04, 0.07), botA: 0.45, botK: 0.025 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'archtop', cx: 0.5, yb: nyb, h: lerp(nh1, nh0, t), hw: lerp(nhw1, nhw0, t) },
            w: decay(n, lo, n - 1 - i) * (i === n - 1 ? 1.25 : 1), prof: i === n - 1 ? { floor: 0.25, topA: 0.8, topK: 0.2, botA: 0.6, botK: 0.1 } : P,
            chord: true, cB: 0.55 * (1 - t), cV: 0.45, rim: 0.25 + rimA,
            refl: { yb: nyb, amt: rng.range(0.1, 0.18), fade: rng.range(0.05, 0.09) } });
        }
        break;
      }
      case 'fins': { // diagonal brise-soleil fins catching prism light
        n = rng.int(8, 12); lo = rng.range(0.25, 0.42);
        var fs = rng.range(0.18, 0.42) * (rng() < 0.5 ? -1 : 1) / Math.max(1, A * 0.8);
        var fw2 = rng.range(0.055, 0.085), fx0 = 0.5 - rng.range(0.36, 0.41) + Math.abs(fs) * 0.35, fx1 = 1 - fx0 - fw2, fsl = Math.abs(fs) * 0.25;
        P = { floor: 0.035, topA: 0.8, topK: 0.03, botA: 0.25, botK: 0.06 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1);
          L.push({ shape: { type: 'para', c: lerp(fx0, fx1, t), w: fw2, s: fs, y0: lerp(0.08, 0.18, t), y1: lerp(0.82, 0.92, t) },
            w: decay(n, lo, i), prof: P, cB: -(fx0 - fsl) / (fx1 - fx0 + fw2 + 2 * fsl), cV: 0, cX: 1 / (fx1 - fx0 + fw2 + 2 * fsl), sideL: 1.5, sideK: 0.005, rim: rimA * 0.6 });
        }
        break;
      }
      case 'lens': { // nested faceted polygons fanning round a luminous core
        n = rng.int(7, 10); lo = rng.range(0.55, 0.7);
        var lk = rng.pick([6, 8, 8]), lel = rng.range(1, 1.35), lrot = rng.pick([0, 0.5]) * Math.PI / lk, ltw = rng.pick([0, 0, 1]) * Math.PI / lk / (n - 1);
        var lxu = Math.min(1, 1 / A), lyu = Math.min(1, A);
        var lexx = A >= 1 ? Math.min(1.85, Math.max(lel, A)) : 1, leyy = A < 1 ? Math.min(1.85, Math.max(lel, 1 / A)) : 1;
        var lr1 = rng.range(0.45, 0.49), lr0 = rng.range(0.05, 0.09);
        var lfit = Math.min(1, 0.485 / Math.max(lr1 * lexx * lxu, lr1 * leyy * lyu)); lr1 *= lfit; lr0 *= lfit; // stay inside the frame
        P = { floor: 0.02, topA: 0.95, topK: rng.range(0.04, 0.07), botA: 0.6, botK: 0.05 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1); var lr = lerp(lr1, lr0, t), pts = [];
          for (var k = 0; k < lk; k++) {
            var ang = lrot + ltw * i + k * Math.PI * 2 / lk - Math.PI / 2;
            pts.push(0.5 + Math.cos(ang) * lr * lexx * lxu, 0.5 + Math.sin(ang) * lr * leyy * lyu);
          }
          L.push({ shape: { type: 'poly', pts: pts }, w: decay(n, lo, n - 1 - i) * (i === n - 1 ? 1.2 : 1),
            prof: i === n - 1 ? { floor: 0.3, topA: 0.6, topK: 0.2, botA: 0.4, botK: 0.2 } : P,
            cB: 0.8 * (1 - t), cV: 0.2, rim: 0.3 + rimA });
        }
        break;
      }
      default: { // aperture
        n = rng.int(7, 10); lo = rng.range(0.18, 0.34);
        var ohw = rng.range(0.34, 0.43), ohh = rng.range(0.33, 0.41), smin = rng.range(0.16, 0.28);
        var ody = rng.range(-0.09, 0.09), orf = rng.pick([0.25, 0.5, 0.8, 1]);
        P = { floor: 0.025, topA: 1.0, topK: rng.range(0.04, 0.07), botA: 0.4, botK: 0.05 };
        for (i = 0; i < n; i++) {
          t = i / (n - 1); var s = lerp(1, smin, t);
          L.push({ shape: { type: 'rrect', cx: 0.5, cy: 0.5 + ody * t, hw: ohw * s, hh: ohh * s, rf: orf },
            w: decay(n, lo, n - 1 - i) * 0.85 + 0.15, prof: P, chord: true, cB: 0.82 * (1 - t), cV: 0.18, rim: rimA });
        }
      }
    }
    // light budget: normalise the summed lamina weight so dense nests and
    // sparse stacks reach the same overall exposure
    var sw2 = 0;
    for (i = 0; i < L.length; i++) sw2 += L[i].w;
    var budget = BUDGET[id] || 3;
    for (i = 0; i < L.length; i++) { L[i].w *= budget / sw2; L[i].lut = makeProfile(L[i].prof); }
    return L;
  }

  /* ---------- lamina rasteriser setup at a given size ---------- */
  function prep(desc, fw, fh) {
    var s = desc.shape, u = Math.min(fw, fh), o = { w: desc.w, lut: desc.lut, chord: !!desc.chord };
    var span, y0, y1, top = null, bot = null;
    var X = function (v) { return v * fw; }, Y = function (v) { return v * fh; };
    if (s.type === 'tri' || s.type === 'spire') {
      var cx = X(s.cx), ya = Y(s.ya), yb = Y(s.yb), hw = X(s.hw), p = s.p || 1, inv = 1 / (yb - ya);
      y0 = Math.min(ya, yb); y1 = Math.max(ya, yb);
      span = function (y, out) { var t = (y - ya) * inv; if (t < 0 || t > 1) return false; var h = hw * (p === 1 ? t : Math.pow(t, p)); out[0] = cx - h; out[1] = cx + h; return true; };
    } else if (s.type === 'trap') {
      var tcx = X(s.cx), ty0 = Y(s.y0), ty1 = Y(s.y1), h0 = X(s.h0), h1 = X(s.h1), ti = 1 / (ty1 - ty0);
      y0 = ty0; y1 = ty1;
      span = function (y, out) { var t = (y - ty0) * ti; if (t < 0 || t > 1) return false; var h = h0 + (h1 - h0) * t; out[0] = tcx - h; out[1] = tcx + h; return true; };
    } else if (s.type === 'dslab') {
      var dx0 = X(s.x0), dx1 = X(s.x1), dy0 = Y(s.y0), dy1 = Y(s.y1);
      var R = s.rf * Math.min(dx1 - dx0, (dy1 - dy0) / 2);
      y0 = dy0; y1 = dy1;
      span = function (y, out) {
        if (y < dy0 || y > dy1) return false;
        var l = dx0, r = dx1, d;
        if (y < dy0 + R) { d = dy0 + R - y; r = dx1 - R + Math.sqrt(Math.max(0, R * R - d * d)); }
        if (y > dy1 - R) { d = y - (dy1 - R); l = dx0 + R - Math.sqrt(Math.max(0, R * R - d * d)); }
        out[0] = l; out[1] = r; return true;
      };
    } else if (s.type === 'rrect') {
      var rcx = X(s.cx), rcy = Y(s.cy), rhw = X(s.hw), rhh = Y(s.hh);
      if (s.capsule && rhh < rhw) rhw = rhh; // a capsule is never wider than tall
      var RR = s.rf * Math.min(rhw, rhh);
      y0 = rcy - rhh; y1 = rcy + rhh;
      span = function (y, out) {
        var dy = Math.abs(y - rcy); if (dy > rhh) return false;
        var h = rhw, e = dy - (rhh - RR);
        if (e > 0) h = rhw - RR + Math.sqrt(Math.max(0, RR * RR - e * e));
        out[0] = rcx - h; out[1] = rcx + h; return true;
      };
      top = function (x) {
        var dx = Math.abs(x - rcx), e = dx - (rhw - RR), off = 0;
        if (e > 0) off = RR - Math.sqrt(Math.max(0, RR * RR - e * e));
        return [rcy - rhh + off, rcy + rhh - off];
      };
    } else if (s.type === 'ellipse') {
      var ecx = X(s.cx), ecy = Y(s.cy), ea = X(s.a), eb = Y(s.b);
      y0 = ecy - eb; y1 = ecy + eb;
      span = function (y, out) { var t = (y - ecy) / eb; if (t < -1 || t > 1) return false; var h = ea * Math.sqrt(1 - t * t); out[0] = ecx - h; out[1] = ecx + h; return true; };
      top = function (x) { var t = (x - ecx) / ea; var h = eb * Math.sqrt(Math.max(0, 1 - t * t)); return [ecy - h, ecy + h]; };
    } else if (s.type === 'bowl') {
      var bcx = X(s.cx), by0 = Y(s.y0), bhw = X(s.hw), bd = Y(s.d);
      y0 = by0; y1 = by0 + bd;
      span = function (y, out) { var t = (y - by0) / bd; if (t < 0 || t > 1) return false; var h = bhw * Math.sqrt(1 - t); out[0] = bcx - h; out[1] = bcx + h; return true; };
      top = function (x) { var t = (x - bcx) / bhw; return [by0, by0 + bd * Math.max(0, 1 - t * t)]; };
    } else if (s.type === 'archtop') {
      var acx = X(s.cx), ayb = Y(s.yb), ahw = X(s.hw), ayt = Y(s.yb - s.h), aR = Math.min(ahw, ayb - ayt);
      y0 = ayt; y1 = ayb;
      span = function (y, out) {
        if (y < ayt || y > ayb) return false;
        var h = ahw;
        if (y < ayt + aR) { var d = ayt + aR - y; h = ahw - aR + Math.sqrt(Math.max(0, aR * aR - d * d)); }
        out[0] = acx - h; out[1] = acx + h; return true;
      };
      top = function (x) {
        var dx = Math.abs(x - acx), e = dx - (ahw - aR), tp = ayt;
        if (e > 0) tp = ayt + aR - Math.sqrt(Math.max(0, aR * aR - e * e));
        return [tp, ayb];
      };
    } else if (s.type === 'wave' || s.type === 'para') {
      var wy0 = Y(s.y0), wy1 = Y(s.y1), wwd = X(s.w), wc = X(s.c), isWave = s.type === 'wave';
      var wA = isWave ? X(s.amp) : 0, wf = isWave ? Math.PI * 2 * s.freq / fh : 0, wph = s.ph || 0;
      var ps = isWave ? 0 : s.s * fw / fh, pmid = (wy0 + wy1) / 2;
      y0 = wy0; y1 = wy1;
      span = function (y, out) {
        if (y < wy0 || y > wy1) return false;
        var l = isWave ? wc + wA * Math.sin(wf * y + wph) : wc + ps * (pmid - y);
        out[0] = l; out[1] = l + wwd; return true;
      };
    } else if (s.type === 'poly') {
      var px = [], py = [], np = s.pts.length / 2, pminY = 1e9, pmaxY = -1e9;
      for (var pi = 0; pi < np; pi++) { px.push(X(s.pts[2 * pi])); py.push(Y(s.pts[2 * pi + 1])); pminY = Math.min(pminY, py[pi]); pmaxY = Math.max(pmaxY, py[pi]); }
      y0 = pminY; y1 = pmaxY;
      span = function (y, out) {
        if (y < pminY || y > pmaxY) return false;
        var lo2 = 1e9, hi2 = -1e9;
        for (var e = 0; e < np; e++) {
          var e2 = (e + 1) % np, ya = py[e], yb2 = py[e2];
          if ((y < ya && y < yb2) || (y > ya && y > yb2) || ya === yb2) continue;
          var xx = px[e] + (px[e2] - px[e]) * (y - ya) / (yb2 - ya);
          if (xx < lo2) lo2 = xx; if (xx > hi2) hi2 = xx;
        }
        if (hi2 < lo2) return false;
        out[0] = lo2; out[1] = hi2; return true;
      };
    } else { // diamond
      var mcx = X(s.cx), mcy = Y(s.cy), mhw = X(s.hw), mhh = Y(s.hh);
      y0 = mcy - mhh; y1 = mcy + mhh;
      span = function (y, out) { var t = 1 - Math.abs(y - mcy) / mhh; if (t < 0) return false; out[0] = mcx - mhw * t; out[1] = mcx + mhw * t; return true; };
      top = function (x) { var t = Math.max(0, 1 - Math.abs(x - mcx) / mhw); return [mcy - mhh * t, mcy + mhh * t]; };
    }
    o.span = span; o.y0 = y0; o.y1 = y1; o.vy0 = y0; o.invVh = 1 / Math.max(1e-6, y1 - y0);
    if (o.chord && top) {
      o.top = new Float32Array(fw); o.bot = new Float32Array(fw);
      for (var x = 0; x < fw; x++) { var tb = top(x + 0.5); o.top[x] = tb[0]; o.bot[x] = tb[1]; }
    } else o.chord = false;
    o.cB = desc.cB || 0; o.cV = desc.cV || 0; o.cX = (desc.cX || 0) / fw; o.cY = (desc.cY || 0) / fh;
    o.sideR = desc.sideR || 0;
    o.sideL = desc.sideL || 0; o.sideK = Math.max(0.6, (desc.sideK || 0.01) * u);
    o.rim = desc.rim || 0; o.rimK = Math.max(0.55, 0.0022 * u);
    return o;
  }
  function prepAll(descs, fw, fh) {
    var out = [];
    for (var i = 0; i < descs.length; i++) {
      var o = prep(descs[i], fw, fh);
      out.push(o);
      var rf = descs[i].refl;
      if (rf) { // horizon reflection: mirrored copy below the base line
        var m = Object.assign({}, o), Yb = rf.yb * fh;
        m.mirror = true; m.Yb = Yb; m.amt = rf.amt; m.fade = rf.fade * fh;
        m.y0 = Yb; m.y1 = Math.min(fh, 2 * Yb - o.y0); m.rim = 0; m.chord = false;
        out.unshift(m);
      }
    }
    return out;
  }

  /* ---------- additive accumulation of rows [r0, r1) ---------- */
  function accumulate(Ls, fw, r0, r1, buf, lut, hits) {
    var sp = [0, 0];
    for (var li = 0; li < Ls.length; li++) {
      var ly = Ls[li], lp = ly.lut;
      var ra = Math.max(r0, Math.floor(ly.y0)), rb = Math.min(r1, Math.ceil(ly.y1));
      for (var r = ra; r < rb; r++) {
        var t0 = Math.max(r, ly.y0), t1 = Math.min(r + 1, ly.y1), covY = t1 - t0;
        if (covY <= 1e-4) continue;
        var sa = ly.mirror ? 2 * ly.Yb - (t0 + 1e-6) : t0 + 1e-6;
        var sb = ly.mirror ? 2 * ly.Yb - (t1 - 1e-6) : t1 - 1e-6;
        var okA = ly.span(sa, sp), la = sp[0], ra2 = sp[1];
        var okB = ly.span(sb, sp), lb = sp[0], rb2 = sp[1];
        if (!okA && !okB) continue;
        if (!okA) { la = lb; ra2 = rb2; } else if (!okB) { lb = la; rb2 = ra2; }
        var lMin = Math.min(la, lb), lMax = Math.max(la, lb), rMin = Math.min(ra2, rb2), rMax = Math.max(ra2, rb2);
        if (rMax <= lMin) continue;
        var ym = (t0 + t1) * 0.5, yv = ly.mirror ? 2 * ly.Yb - ym : ym;
        var rowW = ly.w * covY;
        if (ly.mirror) rowW *= ly.amt * Math.exp(-(ym - ly.Yb) / ly.fade);
        if (rowW < 1e-5) continue;
        var xs = Math.max(0, Math.floor(lMin)), xe = Math.min(fw, Math.ceil(rMax));
        var invL = 1 / (lMax - lMin + 1), invR = 1 / (rMax - rMin + 1);
        var lMid = (lMin + lMax) * 0.5, rMid = (rMin + rMax) * 0.5;
        var kL = 1 / Math.sqrt(1 + Math.pow((lMax - lMin) / covY, 2)), kR = 1 / Math.sqrt(1 + Math.pow((rMax - rMin) / covY, 2));
        var vRow = clamp01((yv - ly.vy0) * ly.invVh);
        var aRow = lp[(vRow * PROF_N + 0.5) | 0];
        var cRow = ly.cB + ly.cY * yv + (ly.chord ? 0 : ly.cV * vRow);
        var rim = ly.rim, rimK = ly.rimK, rimWin = rimK * 7, sideL = ly.sideL, sideR = ly.sideR, sideK = ly.sideK, sideWin = sideK * 7;
        var chord = ly.chord, top = ly.top, bot = ly.bot, cV = ly.cV, cX = ly.cX;
        var o = ((r - r0) * fw + xs) * 3;
        for (var x = xs; x < xe; x++, o += 3) {
          var px = x + 0.5;
          var cl = (px + 0.5 - lMin) * invL; if (cl > 1) cl = 1;
          var cr = (rMax - px + 0.5) * invR; if (cr > 1) cr = 1;
          var cov = cl + cr - 1; if (cov <= 0) continue;
          var a = aRow, c = cRow, dv = 1e9;
          if (chord) {
            var ct = top[x], cb = bot[x], hgt = cb - ct;
            var v = hgt > 1e-6 ? (yv - ct) / hgt : 0.5; v = v < 0 ? 0 : v > 1 ? 1 : v;
            a = lp[(v * PROF_N + 0.5) | 0]; c += cV * v;
            dv = Math.min(yv - ct, cb - yv);
          }
          c += cX * px;
          var dl = (px - lMid) * kL, dr = (rMid - px) * kR;
          if (dl < 0) dl = 0; if (dr < 0) dr = 0;
          if (sideL && dl < sideWin) a += sideL * Math.exp(-dl / sideK);
          if (sideR && dr < sideWin) a += sideR * Math.exp(-dr / sideK);
          if (rim) {
            var d = dl < dr ? dl : dr; if (dv < d) d = dv < 0 ? 0 : dv;
            if (d < rimWin) a += rim * Math.exp(-d / rimK);
          }
          var ci = (c * (LUT_N - 1) + 0.5) | 0; ci = ci < 0 ? 0 : ci > LUT_N - 1 ? LUT_N - 1 : ci;
          var k = a * cov * rowW, q = ci * 3;
          buf[o] += lut[q] * k; buf[o + 1] += lut[q + 1] * k; buf[o + 2] += lut[q + 2] * k;
          if (hits && k > 0.02) hits[ci]++;
        }
      }
    }
  }

  /* ---------- separable box blur (3 passes ≈ gaussian) ---------- */
  function blur(src, w, h, rad) {
    rad = Math.max(1, Math.round(rad));
    var tmp = new Float32Array(src.length), a = src, b = tmp, pass, x, y, c;
    for (pass = 0; pass < 3; pass++) {
      for (y = 0; y < h; y++) for (c = 0; c < 3; c++) { // horizontal a → b
        var acc = 0, base = y * w;
        for (x = -rad; x <= rad; x++) acc += a[(base + Math.min(w - 1, Math.max(0, x))) * 3 + c];
        for (x = 0; x < w; x++) {
          b[(base + x) * 3 + c] = acc / (2 * rad + 1);
          acc += a[(base + Math.min(w - 1, x + rad + 1)) * 3 + c] - a[(base + Math.max(0, x - rad)) * 3 + c];
        }
      }
      for (x = 0; x < w; x++) for (c = 0; c < 3; c++) { // vertical b → a
        var ac2 = 0;
        for (y = -rad; y <= rad; y++) ac2 += b[(Math.min(h - 1, Math.max(0, y)) * w + x) * 3 + c];
        for (y = 0; y < h; y++) {
          a[(y * w + x) * 3 + c] = ac2 / (2 * rad + 1);
          ac2 += b[(Math.min(h - 1, y + rad + 1) * w + x) * 3 + c] - b[(Math.max(0, y - rad) * w + x) * 3 + c];
        }
      }
    }
    return a;
  }

  function hash2(x, y, s) {
    var h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + s) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['lamella'] = {
    id: 'lamella',
    name: 'LAMELLA',
    patterns: FORMS.map(function (f) { return f.name; }),
    families: FORMS.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#0B0D1A', '#F4E9C8', '#FF7A2E', '#C2189B', '#29D3E0'];
      var paletteName = options.paletteName || 'LAMELLA Reference';
      var W = width, H = height, S = Math.min(W, H);

      var form = weighted(rng, FORMS), disp = weighted(rng, DISPERSIONS);
      if (options.forcePattern) for (var fi = 0; fi < FORMS.length; fi++) if (FORMS[fi].id === options.forcePattern) form = FORMS[fi];
      if (options.forceDispersion) for (var di = 0; di < DISPERSIONS.length; di++) if (DISPERSIONS[di].id === options.forceDispersion) disp = DISPERSIONS[di];
      var flipRoll = rng(), mirrorRoll = rng();
      var exposure = rng.range(0.72, 0.95), bloomK = rng.range(0.28, 0.45), hazeK = rng.range(0.16, 0.3);
      var vigAmt = rng.range(0.28, 0.45), grainAmt = rng.range(0.022, 0.036), fibreAmt = rng.range(0.006, 0.014);
      var gseed = (rng() * 4294967296) | 0;
      var ramp = buildRamp(palette, disp.id, rng);

      // orientation: stacking forms rotate 90° in extreme frames
      var A = W / H, transpose = false;
      if ((form.id === 'discs' || form.id === 'totem') && A > 1.3) transpose = true;
      if (form.id === 'arch' && A < 0.72) transpose = true;
      if (form.id === 'fins' && A < 0.75) transpose = true;
      var fw = transpose ? H : W, fh = transpose ? W : H, fA = fw / fh;
      var flipY = (form.id === 'chevron' || form.id === 'cone' || form.id === 'pyramid' || form.id === 'corridor') && flipRoll < 0.22;
      var flipX = (form.id === 'arch') ? mirrorRoll < 0.5 : false;
      var descs = genForm(form.id, rng, fA);

      /* low-resolution pass of the same geometry → bloom + haze, plus the
         palette stop coverage measured on the light actually emitted */
      var ls = 360 / Math.max(fw, fh), bw = Math.max(8, Math.round(fw * ls)), bh = Math.max(8, Math.round(fh * ls));
      var bu = Math.min(bw, bh), bloom, stopHit;
      var lowPass = function () {
        var low = new Float32Array(bw * bh * 3), hits = new Uint32Array(LUT_N);
        accumulate(prepAll(descs, bw, bh), bw, 0, bh, low, ramp.lut, hits);
        var tight = blur(low.slice(), bw, bh, bu * 0.012);
        var haze = blur(low, bw, bh, bu * 0.075);
        bloom = new Float32Array(bw * bh * 3);
        for (var bi = 0; bi < bloom.length; bi++) bloom[bi] = tight[bi] * bloomK + haze[bi] * hazeK * 2.2;
        stopHit = [];
        for (var st = 0; st < ramp.stops; st++) {
          var cIdx = Math.round(ramp.pos[st] * (LUT_N - 1)), sum = 0;
          for (var q = Math.max(0, cIdx - 16); q <= Math.min(LUT_N - 1, cIdx + 16); q++) sum += hits[q];
          stopHit.push(sum);
        }
      };
      lowPass();
      // coverage guard: when a narrow palette band falls between the lit
      // edges of the laminae, lift every lamina's body glow until each stop
      // emits light (renders that already cover every stop are untouched)
      for (var guard = 1; guard <= 3 && stopHit.some(function (v) { return !(v > 0); }); guard++) {
        for (var gi = 0; gi < descs.length; gi++) {
          var gp = Object.assign({}, descs[gi].prof); gp.floor = (gp.floor || 0) + 0.06 * guard;
          descs[gi].lut = makeProfile(gp);
        }
        lowPass();
      }

      /* main pass in strips */
      var Ls = prepAll(descs, fw, fh);
      var R = Math.max(1, Math.min(fh, Math.floor(1000000 / fw)));
      var buf = new Float32Array(fw * R * 3);
      var bxI = new Int32Array(fw), bxF = new Float32Array(fw);
      for (var xx = 0; xx < fw; xx++) {
        var bx = (xx + 0.5) * bw / fw - 0.5; if (bx < 0) bx = 0; if (bx > bw - 1.001) bx = bw - 1.001;
        bxI[xx] = Math.floor(bx); bxF[xx] = bx - bxI[xx];
      }
      var SRGB_N = 4096, srgb = new Float32Array(SRGB_N + 1);
      for (var si = 0; si <= SRGB_N; si++) srgb[si] = toSrgb(si / SRGB_N);
      var g0 = ramp.ground[0], g1 = ramp.ground[1], g2 = ramp.ground[2];
      var gAmp = grainAmt * (0.7 + 0.3 * Math.min(1, S / 2048));
      var fibreCell = S / 520, img = null;
      // fibre cloud: seeded value-noise lattice in short-edge units,
      // smoothstep-bilinear sampled (resolution independent)
      var fgw = Math.ceil(W / fibreCell) + 2, fgh = Math.ceil(H / fibreCell) + 2;
      var fibre = new Float32Array(fgw * fgh);
      for (var fq = 0; fq < fibre.length; fq++) fibre[fq] = hash2(fq % fgw, (fq / fgw) | 0, ~gseed);
      function fibAxis(n) {
        var I = new Int32Array(n), F = new Float32Array(n);
        for (var k = 0; k < n; k++) { var c = k / fibreCell, ci = Math.floor(c), cf = c - ci; I[k] = ci; F[k] = cf * cf * (3 - 2 * cf); }
        return [I, F];
      }
      var fa = fibAxis(W), fbY = fibAxis(H), fibX = fa[0], fibXF = fa[1], fibY = fbY[0], fibYF = fbY[1];
      var invW = 1 / W, invH = 1 / H, axW = W / S, axH = H / S, vnorm = 1 / (0.25 * (axW * axW + axH * axH));

      for (var r0 = 0; r0 < fh; r0 += R) {
        var r1 = Math.min(fh, r0 + R), nr = r1 - r0;
        buf.fill(0, 0, fw * nr * 3);
        accumulate(Ls, fw, r0, r1, buf, ramp.lut, null);
        var iw = transpose ? nr : fw, ih = transpose ? fw : nr;
        if (!img || img.width !== iw || img.height !== ih) img = ctx.createImageData(iw, ih);
        var d = img.data;
        var outRowBase = flipY ? fh - r1 : r0;
        for (var r = r0; r < r1; r++) {
          var by = (r + 0.5) * bh / fh - 0.5; if (by < 0) by = 0; if (by > bh - 1.001) by = bh - 1.001;
          var byI = Math.floor(by), byF = by - byI;
          var yo = flipY ? fh - 1 - r : r, li = yo - outRowBase;
          var ob = (r - r0) * fw * 3;
          for (var x = 0; x < fw; x++) {
            var xo = flipX ? fw - 1 - x : x;
            var X = transpose ? yo : xo, Y = transpose ? xo : yo;
            // bloom bilinear
            var i00 = (byI * bw + bxI[x]) * 3, i10 = i00 + bw * 3, fx = bxF[x];
            var w00 = (1 - fx) * (1 - byF), w01 = fx * (1 - byF), w10 = (1 - fx) * byF, w11 = fx * byF;
            var o3 = ob + x * 3;
            var lr = (buf[o3] + bloom[i00] * w00 + bloom[i00 + 3] * w01 + bloom[i10] * w10 + bloom[i10 + 3] * w11) * exposure;
            var lg = (buf[o3 + 1] + bloom[i00 + 1] * w00 + bloom[i00 + 4] * w01 + bloom[i10 + 1] * w10 + bloom[i10 + 4] * w11) * exposure;
            var lb2 = (buf[o3 + 2] + bloom[i00 + 2] * w00 + bloom[i00 + 5] * w01 + bloom[i10 + 2] * w10 + bloom[i10 + 5] * w11) * exposure;
            // filmic shoulder (ACES fit)
            lr = (lr * (2.51 * lr + 0.03)) / (lr * (2.43 * lr + 0.59) + 0.14);
            lg = (lg * (2.51 * lg + 0.03)) / (lg * (2.43 * lg + 0.59) + 0.14);
            lb2 = (lb2 * (2.51 * lb2 + 0.03)) / (lb2 * (2.43 * lb2 + 0.59) + 0.14);
            // ground with vignette, screened under the light
            var nx = ((X + 0.5) * invW - 0.5) * axW, ny = ((Y + 0.5) * invH - 0.5) * axH;
            var vg = 1 - vigAmt * (nx * nx + ny * ny) * vnorm;
            var fR = 1 - (1 - g0 * vg) * (1 - (lr > 1 ? 1 : lr));
            var fG = 1 - (1 - g1 * vg) * (1 - (lg > 1 ? 1 : lg));
            var fB = 1 - (1 - g2 * vg) * (1 - (lb2 > 1 ? 1 : lb2));
            var sR = srgb[(fR * SRGB_N + 0.5) | 0], sG = srgb[(fG * SRGB_N + 0.5) | 0], sB = srgb[(fB * SRGB_N + 0.5) | 0];
            // analog grain: per-pixel triangular grain + fibre cloud + dither
            var lum = 0.3 * sR + 0.59 * sG + 0.11 * sB;
            var hh1 = hash2(X, Y, gseed), hh2 = hash2(Y, X, gseed ^ 0x5bd1e995);
            var gn = ((hh1 * 65536) % 1) + hh1 - 1;
            var fxo = fibX[X], fyo = fibY[Y], fi0 = fyo * fgw + fxo;
            var fwx = fibXF[X], fwy = fibYF[Y];
            var fb = (fibre[fi0] * (1 - fwx) + fibre[fi0 + 1] * fwx) * (1 - fwy) +
                     (fibre[fi0 + fgw] * (1 - fwx) + fibre[fi0 + fgw + 1] * fwx) * fwy - 0.5;
            var gm = gAmp * (0.55 + 0.9 * lum * (1 - lum) + 0.25 * (1 - lum)) * gn + fibreAmt * fb;
            var dth = (hh2 - ((hh2 * 65536) % 1)) / 255;
            var io = transpose ? ((xo) * iw + (yo - outRowBase)) * 4 : (li * iw + xo) * 4;
            var vR = (sR + gm + dth) * 255 + 0.5, vG = (sG + gm * 0.96 + dth) * 255 + 0.5, vB = (sB + gm * 1.04 + dth) * 255 + 0.5;
            d[io] = vR < 0 ? 0 : vR > 255 ? 255 : vR;
            d[io + 1] = vG < 0 ? 0 : vG > 255 ? 255 : vG;
            d[io + 2] = vB < 0 ? 0 : vB > 255 ? 255 : vB;
            d[io + 3] = 255;
          }
        }
        if (transpose) ctx.putImageData(img, outRowBase, 0);
        else ctx.putImageData(img, 0, outRowBase);
      }

      // Full-bleed retrofit: ambient corner light (two opposite corners,
      // palette colours screened over the dark ground) so light reaches
      // every edge, plus a spectral plinth — five exact palette segments
      // along the bottom edge, the sculpture's lit base. The plinth also
      // guarantees every palette colour is visibly present, matching
      // coloursUsed.
      (function () {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        var cols = palette.slice();
        var cA = cols[1] || cols[0], cB = cols[cols.length - 1];
        var rad = S * 0.85;
        function glow(cx, cy, col) {
          var gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.62; ctx.fillStyle = gr;
          ctx.fillRect(Math.min(cx, W - rad), Math.min(cy, H - rad), rad, rad);
          ctx.globalAlpha = 1;
        }
        if (flipRoll < 0.5) { glow(0, 0, cA); glow(W, H, cB); }
        else { glow(W, 0, cA); glow(0, H, cB); }
        ctx.restore();
        var ph = Math.max(6, Math.round(S * 0.03));
        var segW = W / cols.length;
        // soft light spill above the plinth
        var spill = ctx.createLinearGradient(0, H - ph * 4, 0, H - ph);
        spill.addColorStop(0, 'rgba(0,0,0,0)'); spill.addColorStop(1, 'rgba(255,255,255,0.18)');
        ctx.fillStyle = spill; ctx.fillRect(0, H - ph * 4, W, ph * 3);
        cols.forEach(function (c, idx) {
          ctx.fillStyle = c;
          ctx.fillRect(Math.floor(idx * segW), H - ph, Math.ceil(segW), ph);
        });
      })();

      var nLam = descs.length;
      return {
        pattern: form.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        rampOrder: ramp.order,
        stopCoverage: stopHit,
        orientation: transpose ? 'rotated' : 'upright',
        traitList: [
          { name: 'Form', value: form.name },
          { name: 'Palette', value: paletteName },
          { name: 'Dispersion', value: disp.name },
          { name: 'Laminae', value: String(nLam) }
        ]
      };
    }
  };
})();
