// APEIRON — luminous infinity engine for GENARTLAB (designed 12 Dec 2026 as a
// fusion of LAMELLA and FINITE INFINITY at the user's request: "combine
// Lamela & FINITE infinity and create brand new engines").
//
// Concept: apeiron (Greek, "the boundless"). FINITE INFINITY's mathematical
// systems — perspective tunnels, nested square spirals, concentric arch
// portals, target wells, modular grids, sunbursts, vesica networks,
// checkerboard tunnels, rosettes — are rebuilt as RECURSIONS that converge
// on a mathematical limit point/line, and every element of the recursion is
// a LAMELLA light lamina: a convex emitter whose luminance peaks on crisp,
// directionally lit leading edges and decays exponentially into a
// translucent body, summed as LIGHT so that the limit of the recursion
// (where the laminae crowd together) blooms toward incandescence.
// Depth through the recursion walks the palette's spectral ramp, so the
// infinity is literally a dispersion of the palette.
//
// Renderer (one coherent optical pipeline for all families):
//   1. Recursion generators emit laminae in short-side units (frame centre
//      origin), self-similar: rim and body decay lengths scale with each
//      lamina's recursion scale.
//   2. Laminae are intersections of half-planes, an optional round
//      primitive (disc / vertical capsule) and an optional circular hole,
//      rasterised analytically with exact signed-distance anti-aliasing.
//      Per row only the pixels inside the glow window of an emitting edge
//      are visited (closed-form intervals), which keeps 4K renders fast.
//   3. Glow = sum of per-edge rim + body exponentials (LUT), lit by one
//      global light direction; colour = spectral ramp position by depth,
//      plus an inward chromatic fringe (dispersion inside each lamina).
//   4. Additive float32 strips + low-res bloom/haze of the same geometry,
//      auto-exposure metered on the low-res pass (size independent).
//   5. ACES filmic shoulder, palette-tinted dark ground + vignette, analog
//      grain + fibre + dither (shared with LAMELLA).
//
// Families (12; forcePattern ids in brackets):
//   Infinite Corridor [corridor]   Whirling Polygons [whirl]
//   Recursive Portal [portal]      Eccentric Well [well]
//   Modular Recursion [lattice]    Zeno Sunburst [sunburst]
//   Vesica Lattice [vesica]        Checker Abyss [abyss]
//   Golden Pinwheel [golden]       Horizon Compression [horizon]
//   Toroidal Rosette [rosette]     Sierpinski Cascade [sierpinski]
// Traits (exactly 4): Family, Palette, Dispersion, Depth.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'corridor', name: 'Infinite Corridor', w: 6 },
    { id: 'whirl', name: 'Whirling Polygons', w: 6 },
    { id: 'portal', name: 'Recursive Portal', w: 5 },
    { id: 'well', name: 'Eccentric Well', w: 5 },
    { id: 'lattice', name: 'Modular Recursion', w: 5 },
    { id: 'sunburst', name: 'Zeno Sunburst', w: 5 },
    { id: 'vesica', name: 'Vesica Lattice', w: 5 },
    { id: 'abyss', name: 'Checker Abyss', w: 5 },
    { id: 'golden', name: 'Golden Pinwheel', w: 5 },
    { id: 'horizon', name: 'Horizon Compression', w: 5 },
    { id: 'rosette', name: 'Toroidal Rosette', w: 5 },
    { id: 'sierpinski', name: 'Sierpinski Cascade', w: 5 }
  ];
  var DISPERSIONS = [
    { id: 'prism', name: 'Prism', w: 45 },
    { id: 'thermal', name: 'Thermal', w: 30 },
    { id: 'eclipse', name: 'Eclipse', w: 25 }
  ];
  // auto-exposure target (low-res p99 → this value) per family
  var TARGET = { corridor: 0.85, whirl: 0.9, portal: 0.8, well: 0.95, lattice: 0.9, sunburst: 0.95,
    vesica: 1.0, abyss: 0.9, golden: 0.9, horizon: 0.85, rosette: 0.9, sierpinski: 0.9 };
  var LUT_N = 512, PHI = (1 + Math.sqrt(5)) / 2, TAU = Math.PI * 2;
  var EXP = new Float32Array(1540);
  for (var ei = 0; ei < EXP.length; ei++) EXP[ei] = Math.exp(-ei / 256);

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


  /* ---------- lamina builders (short-side units, centre origin, y down) ---------- */
  var G = null; // generation context (render is synchronous)
  function lit(nx, ny) { var d = nx * G.lx + ny * G.ly; return d > 0 ? d * d : 0; }
  function O(extra) { var o = Object.assign({}, G.base); for (var k in extra) o[k] = extra[k]; return o; }
  function ksc(s) { return Math.max(0.3, Math.sqrt(s)); }
  function finish(d, o, box) {
    d.box = box; d.k = o.k; d.kb = o.kb; d.floor = o.floor || 0; d.gain = o.gain == null ? 1 : o.gain;
    d.c0 = o.c0 || 0; d.gx = o.gx || 0; d.gy = o.gy || 0; d.fr = o.fr || 0; d.kf = o.kf || 0.04;
    return d;
  }
  function poly(pts, o) {
    var n = pts.length / 2, cx = 0, cy = 0, i;
    for (i = 0; i < n; i++) { cx += pts[2 * i]; cy += pts[2 * i + 1]; }
    cx /= n; cy /= n;
    var hp = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (i = 0; i < n; i++) {
      var ax = pts[2 * i], ay = pts[2 * i + 1], bx = pts[(2 * i + 2) % (2 * n)], by = pts[(2 * i + 3) % (2 * n)];
      x0 = Math.min(x0, ax); x1 = Math.max(x1, ax); y0 = Math.min(y0, ay); y1 = Math.max(y1, ay);
      var tx = bx - ax, ty = by - ay, len = Math.sqrt(tx * tx + ty * ty);
      if (len < 1e-9) continue;
      var nx = ty / len, ny = -tx / len;
      if (nx * ((ax + bx) / 2 - cx) + ny * ((ay + by) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      var l = lit(nx, ny);
      hp.push([nx, ny, nx * ax + ny * ay, o.rim * (o.ra + o.rb * l), o.body * l]);
    }
    return finish({ hp: hp, rd: null, hole: null }, o, [x0, y0, x1, y1]);
  }
  function round(cx, cy0, cy1, R, o) {
    var d = { hp: o.hps || [], rd: { cx: cx, cy0: cy0, cy1: cy1, R: R, w: o.rim, wb: o.body * 0.5, ra: o.ra, rb: o.rb },
      hole: o.hole ? { Rin: o.hole, w: o.holeW == null ? o.rim * 0.6 : o.holeW } : null };
    var box = [cx - R, cy0 - R, cx + R, cy1 + R];
    if (o.box) box = [Math.max(box[0], o.box[0]), Math.max(box[1], o.box[1]), Math.min(box[2], o.box[2]), Math.min(box[3], o.box[3])];
    return finish(d, o, box);
  }
  function rectPts(cx, cy, ex, ey, rot) {
    var c = Math.cos(rot), s = Math.sin(rot), p = [], k = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (var i = 0; i < 4; i++) { var x = k[i][0] * ex, y = k[i][1] * ey; p.push(cx + x * c - y * s, cy + x * s + y * c); }
    return p;
  }
  function tri01(a) { var t = ((a / Math.PI) % 2 + 2) % 2; return Math.abs(t - 1); }
  function swapXY(d) {
    d.hp = d.hp.map(function (h) { return [h[1], h[0], h[2], h[3], h[4]]; });
    if (d.rd) { var r = d.rd, t = r.cx; r.cx = r.cy0; r.cy0 = t; r.cy1 = t; }
    d.box = [d.box[1], d.box[0], d.box[3], d.box[2]]; t = d.gx; d.gx = d.gy; d.gy = t;
    return d;
  }
  function flipX(d) {
    d.hp = d.hp.map(function (h) { return [-h[0], h[1], h[2], h[3], h[4]]; });
    if (d.rd) d.rd.cx = -d.rd.cx;
    d.box = [-d.box[2], d.box[1], -d.box[0], d.box[3]]; d.gx = -d.gx;
    return d;
  }


  // ramp equalisation: keep each lamina's depth ORDER but re-space the ramp
  // positions by cumulative emitted-edge weight (≈ visible perimeter), so
  // the deep, tiny laminae at the limit don't starve the far end of the
  // ramp and every palette stop carries a real share of the light
  function equalise(descs, hx, hy) {
    var idx = [], tot = 0, i;
    for (i = 0; i < descs.length; i++) {
      var b = descs[i].box, w = Math.max(0, Math.min(b[2], hx) - Math.max(b[0], -hx)), h = Math.max(0, Math.min(b[3], hy) - Math.max(b[1], -hy));
      var bwd = Math.max(1e-6, b[2] - b[0]), bht = Math.max(1e-6, b[3] - b[1]), vis = Math.sqrt(Math.min(1, (w * h) / (bwd * bht)));
      var wt = (w + h) * vis * vis * (descs[i].gain == null ? 1 : descs[i].gain) + 1e-4;
      descs[i].wt = wt;
      idx.push([descs[i].c0, wt, i]); tot += wt;
    }
    idx.sort(function (a, b) { return a[0] - b[0] || a[2] - b[2]; });
    var acc = 0;
    for (i = 0; i < idx.length; i++) { var d = descs[idx[i][2]], u = (acc + idx[i][1] * 0.5) / tot * 1.2 - 0.1; d.c0 = u < 0 ? 0 : u > 1 ? 1 : u; acc += idx[i][1]; }
    // inward dispersion fringe bridges each lamina to the next one's colour
    for (i = 0; i < idx.length - 1; i++) { var a0 = descs[idx[i][2]], a1 = descs[idx[i + 1][2]]; a0.fr = Math.max(a0.fr, a1.c0 - a0.c0); a0.kf = Math.max(a0.kf, a0.kb * 1.2); }
  }

  function genFamily(id, rng, hx, hy) {
    var L = [], n, i, j, s, r, depth = 0, K = G.rimK, KB = G.bodyK;
    var diag = Math.sqrt(hx * hx + hy * hy);
    switch (id) {
      case 'corridor': {
        r = rng.range(0.8, 0.87);
        var vx = rng.range(-0.32, 0.32) * hx, vy = rng.range(-0.3, 0.22) * hy;
        var tw = rng() < 0.35 ? rng.range(0.018, 0.04) * (rng() < 0.5 ? -1 : 1) : 0;
        var inset = rng.range(0.955, 0.985);
        n = Math.min(34, Math.ceil(Math.log(0.01) / Math.log(r)));
        for (i = 0; i < n; i++) {
          s = Math.pow(r, i);
          L.push(poly(rectPts(vx * (1 - s), vy * (1 - s), hx * s * inset, hy * s * inset, tw * i),
            O({ c0: i / (n - 1), k: K * ksc(s), kb: KB * s, floor: i % 2 ? 0 : 0.012, fr: 0.05 })));
        }
        depth = n; break;
      }
      case 'whirl': {
        var mm = weighted(rng, [{ v: 3, w: 2 }, { v: 4, w: 5 }, { v: 5, w: 2 }, { v: 6, w: 2 }]).v;
        var th = rng.range(0.08, 0.17) * (TAU / mm) * (rng() < 0.5 ? -1 : 1);
        var q = Math.cos(Math.PI / mm) / Math.cos(Math.PI / mm - Math.abs(th));
        var R0 = diag * 1.02 / Math.cos(Math.PI / mm), wx = rng.range(-0.08, 0.08), wy = rng.range(-0.08, 0.08);
        var rot0 = rng() * TAU;
        n = Math.min(46, Math.ceil(Math.log(0.007 / R0) / Math.log(q)));
        for (i = 0; i < n; i++) {
          var Rr = R0 * Math.pow(q, i), ang = rot0 + th * i, pts = [];
          for (j = 0; j < mm; j++) pts.push(wx + Rr * Math.cos(ang + TAU * j / mm), wy + Rr * Math.sin(ang + TAU * j / mm));
          L.push(poly(pts, O({ c0: i / (n - 1), k: K * ksc(Rr / R0), kb: KB * 0.7 * Rr, fr: 0.06 })));
        }
        depth = n; break;
      }
      case 'portal': {
        r = rng.range(0.76, 0.85);
        var cols = (hx / hy) > 1.25 ? Math.max(2, Math.round(hx * 2 / 0.8)) : 1;
        var hw0 = cols === 1 ? Math.max(hx * 1.04, hy * 0.9) : (hx * 2 / cols) * 0.54;
        var base0 = hy * 1.04, top0 = -hy * 1.02;
        var pvx = rng.range(-0.15, 0.15) * hx, pvy = rng.range(-0.05, 0.3) * hy;
        n = Math.min(24, Math.ceil(Math.log(0.015) / Math.log(r)));
        for (j = 0; j < cols; j++) {
          var axj = cols === 1 ? rng.range(-0.08, 0.08) * hx : -hx + (j + 0.5) * (2 * hx / cols);
          for (i = 0; i < n; i++) {
            s = Math.pow(r, i);
            var pcx = pvx + (axj - pvx) * s, pb = pvy + (base0 - pvy) * s, pt = pvy + (top0 - pvy) * s, phw = hw0 * s;
            if (pb - pt < phw * 1.05) break;
            L.push(round(pcx, pt + phw, pb, phw, O({ hps: [[0, 1, pb, 0.1, 0]], c0: i / (n - 1), k: K * ksc(s), kb: KB * 1.4 * s,
              floor: i % 2 ? 0.0 : 0.014, fr: 0.06 })));
          }
        }
        depth = n; break;
      }
      case 'well': {
        var q2 = rng.range(0.84, 0.895), ex = rng.range(-0.32, 0.32) * hx, ey = rng.range(-0.32, 0.32) * hy;
        var R1 = diag * 1.02, band = rng.range(0.35, 0.6);
        n = Math.min(44, Math.ceil(Math.log(0.006 / R1) / Math.log(q2)));
        for (i = 0; i < n; i++) {
          s = Math.pow(q2, i);
          var rr = R1 * s, ccx = ex * (1 - s), ccy = ey * (1 - s);
          if (i % 2 === 0) L.push(round(ccx, ccy, ccy, rr, O({ hole: rr * (1 - (1 - q2) * band * 1.6), c0: i / (n - 1), k: K * ksc(s),
            kb: KB * 0.5 * rr, floor: 0.035, fr: 0.08, kf: 0.03 * rr })));
          else L.push(round(ccx, ccy, ccy, rr, O({ c0: i / (n - 1), k: K * ksc(s), kb: KB * 0.25 * rr, rim: 0.8 })));
        }
        depth = n; break;
      }
      case 'lattice': {
        var m = rng.int(3, 5), cs = 1 / m, nc = Math.ceil(hx * 2 / cs - 1e-6), nr = Math.ceil(hy * 2 / cs - 1e-6);
        var gx0 = -nc * cs / 2, gy0 = -nr * cs / 2, gpx = rng.range(-0.4, 0.4) * hx, gpy = rng.range(-0.4, 0.4) * hy;
        var lr = rng.range(0.7, 0.79), dd = rng.int(5, 7), gut = cs * rng.range(0.04, 0.08), ca = rng() * TAU;
        var pmin = 1e9, pmax = -1e9, cells = [];
        for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) {
          var ccx2 = gx0 + (i + 0.5) * cs, ccy2 = gy0 + (j + 0.5) * cs, pr = ccx2 * Math.cos(ca) + ccy2 * Math.sin(ca);
          pmin = Math.min(pmin, pr); pmax = Math.max(pmax, pr); cells.push([ccx2, ccy2, pr, rng()]);
        }
        cells.forEach(function (c) {
          var pn = pmax > pmin ? (c[2] - pmin) / (pmax - pmin) : 0.5, dia = c[3] < 0.13, solid = c[3] > 0.9;
          var ox = (gpx - c[0]) * 0.4, oy = (gpy - c[1]) * 0.4, lim = cs * 0.3;
          ox = Math.max(-lim, Math.min(lim, ox)); oy = Math.max(-lim, Math.min(lim, oy));
          var vpx = c[0] + ox, vpy = c[1] + oy, half = cs / 2 - gut / 2;
          for (var t = 0; t < dd; t++) {
            var sc2 = Math.pow(lr, t), px = vpx + (c[0] - vpx) * sc2, py = vpy + (c[1] - vpy) * sc2, hh = half * sc2;
            var pts2 = dia && t > 0 ? [px, py - hh, px + hh, py, px, py + hh, px - hh, py] : rectPts(px, py, hh, hh, 0);
            L.push(poly(pts2, O({ c0: 0.6 * pn + 0.4 * t / (dd - 1), k: K * 0.85 * ksc(sc2 * cs * 2), kb: KB * hh * 1.6,
              floor: solid && t === 0 ? 0.07 : (t === 0 ? 0.006 : 0), fr: 0.05 })));
          }
        });
        depth = dd; break;
      }
      case 'sunburst': {
        var full = rng() < 0.3;
        var sx = full ? rng.range(-0.15, 0.15) * hx : rng.range(-0.35, 0.35) * hx, sy = full ? rng.range(-0.15, 0.15) * hy : hy + 0.01;
        var a0 = full ? rng() * TAU : Math.PI, span = full ? TAU : Math.PI;
        var maxR = 0;
        [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]].forEach(function (p) { maxR = Math.max(maxR, Math.hypot(p[0] - sx, p[1] - sy)); });
        var rho = rng.range(0.05, 0.08), g = rng.range(1.4, 1.62), k0 = full ? 3 : 2, radii = [rho];
        while (radii[radii.length - 1] < maxR * 1.02 && radii.length < 12) radii.push(radii[radii.length - 1] * g);
        var nj = radii.length - 1;
        L.push(round(sx, sy, sy, rho * 0.94, O({ c0: 0, floor: 0.06, k: K, kb: KB * rho * 2 })));
        for (j = 0; j < nj; j++) {
          var cnt = Math.min(512, Math.pow(2, j + k0)), ra = radii[j], rb = radii[j + 1];
          for (var c = 0; c < cnt; c++) {
            var t0 = a0 + span * c / cnt, t1 = a0 + span * (c + 1) / cnt;
            var qp = [sx + ra * Math.cos(t0), sy + ra * Math.sin(t0), sx + rb * Math.cos(t0), sy + rb * Math.sin(t0),
              sx + rb * Math.cos(t1), sy + rb * Math.sin(t1), sx + ra * Math.cos(t1), sy + ra * Math.sin(t1)];
            var bx0 = Math.min(qp[0], qp[2], qp[4], qp[6]), bx1 = Math.max(qp[0], qp[2], qp[4], qp[6]);
            var by0 = Math.min(qp[1], qp[3], qp[5], qp[7]), by1 = Math.max(qp[1], qp[3], qp[5], qp[7]);
            if (bx1 < -hx || bx0 > hx || by1 < -hy || by0 > hy) continue;
            var fa = (c + 0.5) / cnt, on = (c + j) % 2 === 0;
            var cc = full ? tri01(fa * TAU) : fa;
            L.push(poly(qp, O({ c0: Math.min(1, cc * 0.88 + 0.12 * j / Math.max(1, nj - 1)), k: K * ksc(ra / maxR + 0.3),
              kb: KB * (rb - ra) * 0.8, floor: on ? 0.03 : 0, rim: on ? 1 : 0.45, body: on ? G.base.body : 0.08, fr: 0.06 })));
          }
        }
        depth = nj; break;
      }
      case 'vesica': {
        var a = rng.range(0.24, 0.34), tx = rng.range(-0.3, 0.3) * hx, ty = rng.range(-0.3, 0.3) * hy;
        var rowH = a * Math.sqrt(3) / 2, fjj = Math.round(ty / rowH), fii = Math.round((tx - fjj * a / 2) / a);
        var Fx = fii * a + fjj * a / 2, Fy = fjj * rowH, md = 0;
        [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]].forEach(function (p) { md = Math.max(md, Math.hypot(p[0] - Fx, p[1] - Fy)); });
        var rad = a * rng.range(1.3, 1.9), levels = rng.int(3, 4);
        for (var lv = 0; lv < levels; lv++) {
          var sp = a / Math.pow(2, lv), lim2 = lv === 0 ? 1e9 : rad / Math.pow(2, lv - 1), rh = sp * Math.sqrt(3) / 2;
          var jmax = Math.ceil((hy + sp + Math.abs(Fy)) / rh) + 1;
          for (j = -jmax; j <= jmax; j++) {
            var imax = Math.ceil((hx + sp + Math.abs(Fx)) / sp) + Math.abs(j) + 1;
            for (i = -imax; i <= imax; i++) {
              var px2 = Fx + i * sp + j * sp / 2, py2 = Fy + j * rh;
              if (px2 < -hx - sp || px2 > hx + sp || py2 < -hy - sp || py2 > hy + sp) continue;
              var dF = Math.hypot(px2 - Fx, py2 - Fy);
              if (dF > lim2 + 1e-6) continue;
              L.push(round(px2, py2, py2, sp, O({ c0: Math.min(1, dF / md * 1.15), rim: 0.75, k: K * ksc(sp / a), kb: KB * 0.35 * sp, fr: 0.05 })));
            }
          }
        }
        depth = levels; break;
      }
      case 'abyss': {
        var avx = rng.range(-0.25, 0.25) * hx, avy = rng.range(-0.25, 0.25) * hy, q3 = rng.range(0.82, 0.88);
        n = Math.min(30, Math.ceil(Math.log(0.02) / Math.log(q3)));
        var mS = rng.int(4, 7), mF = Math.max(2, Math.round(mS * hx / hy));
        var walls = [[-hx, hy, hx, hy, mF], [-hx, -hy, hx, -hy, mF], [-hx, -hy, -hx, hy, mS], [hx, -hy, hx, hy, mS]];
        var P = function (s, X, Y) { return [avx + (X - avx) * s, avy + (Y - avy) * s]; };
        walls.forEach(function (w, wi) {
          for (var c = 0; c < w[4]; c++) {
            var u0 = c / w[4], u1 = (c + 1) / w[4];
            var Ax = w[0] + (w[2] - w[0]) * u0, Ay = w[1] + (w[3] - w[1]) * u0, Bx = w[0] + (w[2] - w[0]) * u1, By = w[1] + (w[3] - w[1]) * u1;
            for (var k = 0; k < n; k++) {
              var s0 = Math.pow(q3, k), s1 = Math.pow(q3, k + 1);
              var p1 = P(s0, Ax, Ay), p2 = P(s0, Bx, By), p3 = P(s1, Bx, By), p4 = P(s1, Ax, Ay);
              var on = (k + c + wi) % 2 === 0;
              L.push(poly([p1[0], p1[1], p2[0], p2[1], p3[0], p3[1], p4[0], p4[1]], O({ c0: k / (n - 1), k: K * ksc(s0),
                kb: KB * 0.6 * s0, floor: on ? 0.045 : 0, rim: on ? 0.9 : 0.35, body: on ? G.base.body : 0.05, fr: 0.05 })));
            }
          }
        });
        depth = n; break;
      }
      case 'golden': {
        var port = hy > hx, HX = port ? hy : hx, HY = port ? hx : hy;
        var gw = Math.max(HX * 2, PHI * HY * 2), gh = gw / PHI;
        var x0 = -HX - (gw - HX * 2) * rng(), y0 = -HY - (gh - HY * 2) * rng(), w = gw, h = gh, dir = 0;
        var GL = [], echoes = rng.int(2, 4);
        n = 0;
        while (n < 20) {
          var sq = Math.min(w, h); if (sq < 0.004) break;
          while (((dir % 2) === 0) !== (w >= h)) dir = (dir + 1) % 4;
          var qx, qy, kx, ky;
          if (dir === 0) { qx = x0; qy = y0; kx = x0 + sq; ky = y0 + sq; x0 += sq; w -= sq; }
          else if (dir === 1) { qx = x0; qy = y0; kx = x0; ky = y0 + sq; y0 += sq; h -= sq; }
          else if (dir === 2) { qx = x0 + w - sq; qy = y0; kx = qx; ky = y0; w -= sq; }
          else { qx = x0; qy = y0 + h - sq; kx = x0 + sq; ky = qy; h -= sq; }
          var sqhp = [[-1, 0, -qx, 0.25, 0], [1, 0, qx + sq, 0.25, 0], [0, -1, -qy, 0.25, 0], [0, 1, qy + sq, 0.25, 0]];
          GL.push({ n: n, qx: qx, qy: qy, sq: sq, kx: kx, ky: ky, hp: sqhp });
          dir = (dir + 1) % 4; n++;
        }
        GL.forEach(function (gq) {
          var cz = gq.n / Math.max(1, n - 1), sc3 = gq.sq / gw;
          L.push(poly(rectPts(gq.qx + gq.sq / 2, gq.qy + gq.sq / 2, gq.sq / 2, gq.sq / 2, 0), O({ c0: cz, rim: 0.35, body: 0.1, k: K * ksc(sc3), kb: KB * gq.sq * 0.4 })));
          for (var e = 0; e < echoes; e++) {
            var Rr2 = gq.sq * (1 - 0.13 * e);
            L.push(round(gq.kx, gq.ky, gq.ky, Rr2, O({ hps: gq.hp, c0: Math.min(1, cz + 0.05 * e), rim: 1 - 0.2 * e, k: K * ksc(sc3), kb: KB * Rr2 * 0.6,
              floor: e === 0 ? 0.02 : 0, fr: 0.07 })));
          }
        });
        if (port) L.forEach(swapXY);
        if (rng() < 0.5) L.forEach(flipX);
        depth = n; break;
      }
      case 'horizon': {
        var hv = rng.range(-0.2, 0.2) * hy, q4 = rng.range(0.7, 0.79), asp = rng.range(0.55, 1.2), rows = 0;
        [-1, 1].forEach(function (side) {
          var D0 = (side > 0 ? hy - hv : hy + hv) + 0.02, k = 0, nk = Math.ceil(Math.log(0.006 / (D0 * (1 - q4))) / Math.log(q4));
          rows = Math.max(rows, nk);
          for (k = 0; k < nk; k++) {
            var hk = D0 * Math.pow(q4, k) * (1 - q4), ym = hv + side * D0 * Math.pow(q4, k) * (1 + q4) / 2, hh = hk / 2 * 0.97;
            var dw = hh * asp, step = 2 * dw, ph = (k % 2) * dw + (side > 0 ? 0.13 : 0) % step;
            for (var x = -hx - step + ph; x < hx + step; x += step) {
              L.push(poly([x, ym - hh, x + dw, ym, x, ym + hh, x - dw, ym], O({ c0: Math.min(1, k / Math.max(1, nk - 1) + 0.04 * Math.sin(x * 3)),
                k: K * ksc(hk / 0.15), kb: KB * hh * 1.2, floor: (k % 2) ? 0.02 : 0, fr: 0.06 })));
            }
          }
        });
        depth = rows; break;
      }
      case 'sierpinski': {
        // Sierpinski cascade: the plane tiled by a triangular lattice; every
        // upward cell recurses into the gasket's inverted holes, every
        // downward cell is itself the first hole, so the recursion runs edge
        // to edge and converges on countless limit points at once
        var up = rng() < 0.5 ? 1 : -1, a3 = rng.range(0.62, 0.95), hT = a3 * Math.sqrt(3) / 2;
        var ins = rng.range(0.8, 0.92), twist = rng() < 0.4 ? rng.range(0.05, 0.12) * (rng() < 0.5 ? -1 : 1) : 0;
        var minSide = rng.range(0.042, 0.055), maxLv = 0, pad = 0.02, ox3 = rng() * a3, oy3 = rng() * hT, ga = rng() * TAU;
        var hole = function (t, l) {
          var gx = (t[0] + t[2] + t[4]) / 3, gy = (t[1] + t[3] + t[5]) / 3, rot = twist * (l + 1), cr = Math.cos(rot), sr = Math.sin(rot), hp2 = [];
          for (var q = 0; q < 6; q += 2) { var dx = (t[q] - gx) * ins, dy = (t[q + 1] - gy) * ins; hp2.push(gx + dx * cr - dy * sr, gy + dx * sr + dy * cr); }
          var sd = Math.hypot(t[2] - t[0], t[3] - t[1]), pos = 0.5 + 0.5 * Math.sin((gx * Math.cos(ga) + gy * Math.sin(ga)) * 2.2);
          L.push(poly(hp2, O({ c0: l + 1 + 0.6 * pos, k: K * ksc(sd), kb: KB * sd * 0.45, floor: sd < 0.2 ? (l % 2 ? 0.01 : 0.025) : 0, fr: 0.06 })));
          if (l + 1 > maxLv) maxLv = l + 1;
        };
        var sub = function (t, l) {
          var x0 = Math.min(t[0], t[2], t[4]), x1 = Math.max(t[0], t[2], t[4]), y0 = Math.min(t[1], t[3], t[5]), y1 = Math.max(t[1], t[3], t[5]);
          if (x1 < -hx - pad || x0 > hx + pad || y1 < -hy - pad || y0 > hy + pad) return;
          var sd = Math.hypot(t[2] - t[0], t[3] - t[1]);
          if (sd * 0.5 < minSide || l > 7) return;
          var m = [(t[0] + t[2]) / 2, (t[1] + t[3]) / 2, (t[2] + t[4]) / 2, (t[3] + t[5]) / 2, (t[4] + t[0]) / 2, (t[5] + t[1]) / 2];
          hole(m, l);
          sub([t[0], t[1], m[0], m[1], m[4], m[5]], l + 1);
          sub([m[0], m[1], t[2], t[3], m[2], m[3]], l + 1);
          sub([m[4], m[5], m[2], m[3], t[4], t[5]], l + 1);
        };
        var nrow = Math.ceil((2 * hy + 2 * hT) / hT) + 1, ncol = Math.ceil((2 * hx + 2 * a3) / a3) + 2;
        for (j = 0; j < nrow; j++) {
          var yb = up * (-hy - hT + oy3 + j * hT), yt = yb - up * hT, sh = (j % 2) * a3 / 2;
          for (i = 0; i < ncol; i++) {
            var xl = -hx - a3 * 1.5 + ox3 + sh + i * a3;
            sub([xl, yb, xl + a3, yb, xl + a3 / 2, yt], 0);
            var dn = [xl + a3 / 2, yt, xl + a3 * 1.5, yt, xl + a3, yb];
            if (Math.max(dn[0], dn[2]) > -hx - pad && Math.min(dn[0], dn[2]) < hx + pad && Math.max(yb, yt) > -hy - pad && Math.min(yb, yt) < hy + pad) hole(dn, -1);
          }
        }
        L.forEach(function (d) { d.c0 = Math.min(1, d.c0 / (maxLv + 0.6)); });
        depth = maxLv + 1; break;
      }
      default: { // rosette
        var rox = rng.range(-0.12, 0.12) * hx, roy = rng.range(-0.12, 0.12) * hy;
        var N = rng.pick([12, 14, 16, 18, 20, 24]), Rc0 = rng.range(0.16, 0.24), rf = rng.range(0.85, 1.15), sg = rng.range(0.46, 0.58);
        var rot1 = rng() * TAU, md2 = 0;
        [[-hx, -hy], [hx, -hy], [hx, hy], [-hx, hy]].forEach(function (p) { md2 = Math.max(md2, Math.hypot(p[0] - rox, p[1] - roy)); });
        var lvMin = 0; while (Rc0 * Math.pow(sg, lvMin) * Math.abs(1 - rf) < md2 && Rc0 * Math.pow(sg, lvMin) < md2 * 1.2 && lvMin > -3) lvMin--;
        var lvs = 0;
        for (var l2 = lvMin; l2 < 8; l2++) {
          var Rc = Rc0 * Math.pow(sg, l2); if (Rc < 0.008) break;
          lvs++;
          for (j = 0; j < N; j++) {
            var an = rot1 + TAU * j / N + l2 * Math.PI / N;
            L.push(round(rox + Rc * Math.cos(an), roy + Rc * Math.sin(an), roy + Rc * Math.sin(an), Rc * rf,
              O({ c0: tri01(an), rim: 0.6, k: K * ksc(Rc / Rc0), kb: KB * 0.18 * Math.min(Rc, 0.22), fr: 0.05 })));
          }
        }
        depth = lvs; break;
      }
    }
    return { laminae: L, depth: depth };
  }

  /* ---------- prepare laminae for a pixel grid ---------- */
  function prepAll(descs, fw, fh, Aw, minK) {
    var sc = fw / Aw, ox = fw / 2, oy = fh / 2, out = [];
    for (var i = 0; i < descs.length; i++) {
      var d = descs[i], b = d.box;
      var y0 = Math.max(0, b[1] * sc + oy - 2), y1 = Math.min(fh, b[3] * sc + oy + 2);
      var x0 = Math.max(0, b[0] * sc + ox - 2), x1 = Math.min(fw, b[2] * sc + ox + 2);
      if (y1 <= y0 || x1 <= x0) continue;
      var nh = d.hp.length, kp = Math.max(minK, d.k * sc), kbp = Math.max(minK, d.kb * sc);
      var o = { nh: nh, NX: new Float64Array(nh), NY: new Float64Array(nh), C: new Float64Array(nh), B: new Float64Array(nh),
        W: new Float64Array(nh), WB: new Float64Array(nh), WIN: new Float64Array(nh),
        ik: 1 / kp, ikb: 1 / kbp, x0: x0, x1: x1, y0: y0, y1: y1, floor: d.floor, gain: d.gain, full: d.floor > 0 };
      var winR = 6 * kp, winB = 6 * kbp;
      for (var e = 0; e < nh; e++) {
        var h = d.hp[e];
        o.NX[e] = h[0]; o.NY[e] = h[1]; o.C[e] = h[2] * sc + h[0] * ox + h[1] * oy; o.W[e] = h[3]; o.WB[e] = h[4];
        o.WIN[e] = h[4] > 0 ? Math.max(winR, winB) : h[3] > 0 ? winR : 0;
      }
      if (d.rd) {
        var r = d.rd;
        o.rd = true; o.cx = r.cx * sc + ox; o.cy0 = r.cy0 * sc + oy; o.cy1 = r.cy1 * sc + oy; o.R = r.R * sc;
        o.rw = r.w; o.rwb = r.wb; o.ra = r.ra; o.rb = r.rb;
        o.rwin = r.wb > 0 ? Math.max(winR, winB) : r.w > 0 ? winR : 0;
        if (d.hole) { o.hole = true; o.Rin = d.hole.Rin * sc; o.hw = d.hole.w; o.hwin = d.hole.w > 0 ? winR : 0; }
      }
      o.gxp = d.gx / sc; o.gyp = d.gy / sc; o.cc = d.c0 - o.gxp * ox - o.gyp * oy; o.fr = d.fr; o.ikf = 1 / Math.max(0.5, d.kf * sc);
      out.push(o);
    }
    return out;
  }

  /* ---------- additive accumulation of rows [r0, r1) ---------- */
  function accumulate(Ls, fw, r0, r1, buf, lut, hits, lx, ly) {
    var iv = new Float64Array(96), tmp = [];
    for (var li = 0; li < Ls.length; li++) {
      var L = Ls[li], nh = L.nh, NX = L.NX, NY = L.NY, C = L.C, B = L.B, W = L.W, WB = L.WB, WIN = L.WIN;
      var ik = L.ik, ikb = L.ikb, floor = L.floor, gain = L.gain, isR = !!L.rd, isH = !!L.hole;
      var cx = L.cx, R = L.R, rw = L.rw, rwb = L.rwb, ra = L.ra, rb = L.rb, rwin = L.rwin, Rin = L.Rin, hw = L.hw, hwin = L.hwin;
      var ra0 = Math.max(r0, Math.floor(L.y0)), rb0 = Math.min(r1, Math.ceil(L.y1));
      for (var r = ra0; r < rb0; r++) {
        var py = r + 0.5, lo = L.x0, hi = L.x1, e, dys = 0, dy2 = 0, ok = true;
        for (e = 0; e < nh; e++) {
          var Be = C[e] - NY[e] * py, nx = NX[e]; B[e] = Be;
          if (nx > 1e-9) { var t = (Be + 0.5) / nx; if (t < hi) hi = t; }
          else if (nx < -1e-9) { var t2 = (Be + 0.5) / nx; if (t2 > lo) lo = t2; }
          else if (Be < -0.5) { ok = false; break; }
        }
        if (!ok) continue;
        if (isR) {
          dys = py < L.cy0 ? py - L.cy0 : py > L.cy1 ? py - L.cy1 : 0; dy2 = dys * dys;
          var Rr = R + 0.5; if (dy2 >= Rr * Rr) continue;
          var aa = Math.sqrt(Rr * Rr - dy2); if (cx - aa > lo) lo = cx - aa; if (cx + aa < hi) hi = cx + aa;
        }
        if (lo >= hi) continue;
        var ni = 0, fullRow = L.full;
        if (!fullRow) {
          for (e = 0; e < nh; e++) {
            if (!(WIN[e] > 0)) continue;
            var thr = B[e] - WIN[e], nx2 = NX[e];
            if (nx2 > 1e-9) { iv[ni++] = Math.max(lo, thr / nx2); iv[ni++] = hi; }
            else if (nx2 < -1e-9) { iv[ni++] = lo; iv[ni++] = Math.min(hi, thr / nx2); }
            else if (B[e] < WIN[e]) { fullRow = true; break; }
          }
          if (!fullRow && isR && rwin > 0) {
            var Ri = R - rwin;
            if (Ri <= 0 || dy2 >= Ri * Ri) fullRow = true;
            else { var a2 = Math.sqrt(Ri * Ri - dy2); iv[ni++] = lo; iv[ni++] = Math.min(hi, cx - a2); iv[ni++] = Math.max(lo, cx + a2); iv[ni++] = hi; }
          }
          if (!fullRow && isH && hwin > 0) {
            var Ro = Rin + hwin;
            if (dy2 < Ro * Ro) {
              var a3 = Math.sqrt(Ro * Ro - dy2), hb = Rin - 0.5, bb = dy2 < hb * hb ? Math.sqrt(hb * hb - dy2) : 0;
              iv[ni++] = Math.max(lo, cx - a3); iv[ni++] = Math.min(hi, cx - bb); iv[ni++] = Math.max(lo, cx + bb); iv[ni++] = Math.min(hi, cx + a3);
            }
          }
        }
        if (fullRow) {
          ni = 0;
          if (isH && Rin > 0.5 && dy2 < (Rin - 0.5) * (Rin - 0.5)) {
            var b4 = Math.sqrt((Rin - 0.5) * (Rin - 0.5) - dy2);
            iv[ni++] = lo; iv[ni++] = Math.min(hi, cx - b4); iv[ni++] = Math.max(lo, cx + b4); iv[ni++] = hi;
          } else { iv[ni++] = lo; iv[ni++] = hi; }
        } else if (ni > 2) { // sort + merge
          tmp.length = 0;
          for (var q = 0; q < ni; q += 2) if (iv[q + 1] > iv[q]) tmp.push([iv[q], iv[q + 1]]);
          tmp.sort(function (u, v) { return u[0] - v[0]; });
          ni = 0;
          for (q = 0; q < tmp.length; q++) {
            if (ni && tmp[q][0] <= iv[ni - 1] + 1) { if (tmp[q][1] > iv[ni - 1]) iv[ni - 1] = tmp[q][1]; }
            else { iv[ni++] = tmp[q][0]; iv[ni++] = tmp[q][1]; }
          }
        }
        var cRow = L.cc + L.gyp * py, gxp = L.gxp, fr = L.fr, ikf = L.ikf, o0 = (r - r0) * fw;
        for (var s = 0; s < ni; s += 2) {
          var xs = Math.max(0, Math.floor(iv[s])), xe = Math.min(fw, Math.ceil(iv[s + 1]));
          for (var x = xs; x < xe; x++) {
            var px = x + 0.5, dmin = 1e9, g = floor, d, dd, tt;
            for (e = 0; e < nh; e++) {
              d = B[e] - NX[e] * px; if (d < dmin) dmin = d;
              if (d < WIN[e]) {
                dd = d > 0 ? d : 0;
                if (W[e]) { tt = dd * ik; if (tt < 6) g += W[e] * EXP[(tt * 256) | 0]; }
                if (WB[e]) { tt = dd * ikb; if (tt < 6) g += WB[e] * EXP[(tt * 256) | 0]; }
              }
            }
            if (isR) {
              var dx = px - cx, rr = Math.sqrt(dx * dx + dy2);
              d = R - rr; if (d < dmin) dmin = d;
              if (d < rwin) {
                dd = d > 0 ? d : 0;
                var dl = (dx * lx + dys * ly) / (rr + 1e-6), f = ra + rb * (dl > 0 ? dl * dl : 0), gg = 0;
                tt = dd * ik; if (tt < 6) gg += rw * EXP[(tt * 256) | 0];
                tt = dd * ikb; if (tt < 6) gg += rwb * EXP[(tt * 256) | 0];
                g += gg * f;
              }
              if (isH) {
                d = rr - Rin; if (d < dmin) dmin = d;
                if (d < hwin) { tt = (d > 0 ? d : 0) * ik; if (tt < 6) g += hw * EXP[(tt * 256) | 0]; }
              }
            }
            var cov = dmin + 0.5; if (cov <= 0) continue; if (cov > 1) cov = 1;
            var c = cRow + gxp * px;
            if (fr) { var fd = dmin * ikf; c += fr * (fd > 1 ? 1 : fd > 0 ? fd : 0); }
            var ci = (c * (LUT_N - 1) + 0.5) | 0; ci = ci < 0 ? 0 : ci > LUT_N - 1 ? LUT_N - 1 : ci;
            var k = g * cov * gain, qq = ci * 3, ob = (o0 + x) * 3;
            buf[ob] += lut[qq] * k; buf[ob + 1] += lut[qq + 1] * k; buf[ob + 2] += lut[qq + 2] * k;
            if (hits && k > 0.02) hits[ci]++;
          }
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
  window.GenesisEngines['apeiron'] = {
    id: 'apeiron',
    name: 'APEIRON',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice()
        : ['#0B0D1A', '#F4E9C8', '#FF7A2E', '#C2189B', '#29D3E0'];
      var paletteName = options.paletteName || 'APEIRON Reference';
      var W = width, H = height, S = Math.min(W, H), Aw = W / S, Ah = H / S;
      var fam = weighted(rng, FAMILIES), disp = weighted(rng, DISPERSIONS);
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      if (options.forceDispersion) for (var di = 0; di < DISPERSIONS.length; di++) if (DISPERSIONS[di].id === options.forceDispersion) disp = DISPERSIONS[di];
      var la = rng.range(-0.95, 0.95);
      var bloomK = rng.range(0.3, 0.45), hazeK = rng.range(0.16, 0.28), expoJit = rng.range(0.9, 1.06);
      var vigAmt = rng.range(0.28, 0.42), grainAmt = rng.range(0.022, 0.034), fibreAmt = rng.range(0.006, 0.012);
      var gseed = (rng() * 4294967296) | 0;
      var ramp = buildRamp(palette, disp.id, rng);
      G = { lx: Math.sin(la), ly: -Math.cos(la), rimK: rng.range(0.0022, 0.0034), bodyK: rng.range(0.07, 0.12) };
      G.base = { rim: 1, ra: 0.32, rb: 1.0, body: rng.range(0.16, 0.26), k: G.rimK, kb: G.bodyK };
      var gen = genFamily(fam.id, rng, Aw / 2, Ah / 2), descs = gen.laminae;
      equalise(descs, Aw / 2, Ah / 2);
      G = null;

      /* low-res pass → bloom, haze, stop coverage, auto exposure */
      var ls = 360 / Math.max(W, H), bw = Math.max(8, Math.round(W * ls)), bh = Math.max(8, Math.round(H * ls));
      var bu = Math.min(bw, bh), lx = Math.sin(la), ly = -Math.cos(la);
      var low, hits, stopHit;
      var lowPass = function () {
        low = new Float32Array(bw * bh * 3); hits = new Uint32Array(LUT_N);
        accumulate(prepAll(descs, bw, bh, Aw, 0.5), bw, 0, bh, low, ramp.lut, hits, lx, ly);
        stopHit = [];
        for (var st = 0; st < ramp.stops; st++) {
          var cIdx = Math.round(ramp.pos[st] * (LUT_N - 1)), sum = 0;
          for (var q = Math.max(0, cIdx - 16); q <= Math.min(LUT_N - 1, cIdx + 16); q++) sum += hits[q];
          stopHit.push(sum);
        }
      };
      lowPass();
      // coverage guard: a palette stop with too little light pulls the
      // nearest well-lit lamina (by colour distance / weight) onto it
      var moved = {};
      for (var guard = 0; guard < 8; guard++) {
        var tot = 0; stopHit.forEach(function (v) { tot += v; });
        var weak = -1, wv = 1e9;
        for (var sq = 0; sq < stopHit.length; sq++) if (stopHit[sq] < tot * 0.006 && stopHit[sq] < wv) { wv = stopHit[sq]; weak = sq; }
        if (weak < 0) break;
        var pw = ramp.pos[weak], best = -1, bs = 1e9;
        for (var dj = 0; dj < descs.length; dj++) {
          var dsc = Math.abs(descs[dj].c0 - pw) / (descs[dj].wt || 1e-4);
          if (!moved[dj] && Math.abs(descs[dj].c0 - pw) > 0.004 && dsc < bs) { bs = dsc; best = dj; }
        }
        if (best < 0) break;
        moved[best] = 1; descs[best].c0 = pw; descs[best].fr = Math.min(descs[best].fr, 0.03);
        lowPass();
      }
      var lowY = [];
      for (var li2 = 0; li2 < bw * bh; li2 += 3) lowY.push(0.2126 * low[li2 * 3] + 0.7152 * low[li2 * 3 + 1] + 0.0722 * low[li2 * 3 + 2]);
      lowY.sort(function (p, q) { return p - q; });
      var p99 = lowY[Math.floor(lowY.length * 0.995)] || 1;
      var exposure = Math.max(0.25, Math.min(1.25, (TARGET[fam.id] || 0.9) / Math.max(p99, 1e-3))) * expoJit;
      var tight = blur(low.slice(), bw, bh, bu * 0.01), haze = blur(low, bw, bh, bu * 0.07);
      var bloom = new Float32Array(bw * bh * 3);
      for (var bi = 0; bi < bloom.length; bi++) bloom[bi] = tight[bi] * bloomK + haze[bi] * hazeK * 2.2;
      /* main pass in strips */
      var Ls = prepAll(descs, W, H, Aw, 0.5);
      var RS = Math.max(1, Math.min(H, Math.floor(1000000 / W)));
      var buf = new Float32Array(W * RS * 3);
      var bxI = new Int32Array(W), bxF = new Float32Array(W);
      for (var xx = 0; xx < W; xx++) {
        var bx = (xx + 0.5) * bw / W - 0.5; if (bx < 0) bx = 0; if (bx > bw - 1.001) bx = bw - 1.001;
        bxI[xx] = Math.floor(bx); bxF[xx] = bx - bxI[xx];
      }
      var SRGB_N = 4096, srgb = new Float32Array(SRGB_N + 1);
      for (var si = 0; si <= SRGB_N; si++) srgb[si] = toSrgb(si / SRGB_N);
      var g0 = ramp.ground[0], g1 = ramp.ground[1], g2 = ramp.ground[2];
      var gAmp = grainAmt * (0.7 + 0.3 * Math.min(1, S / 2048));
      var fibreCell = S / 520, img = null;
      var fgw = Math.ceil(W / fibreCell) + 2, fgh = Math.ceil(H / fibreCell) + 2;
      var fibre = new Float32Array(fgw * fgh);
      for (var fq = 0; fq < fibre.length; fq++) fibre[fq] = hash2(fq % fgw, (fq / fgw) | 0, ~gseed);
      function fibAxis(n) {
        var I = new Int32Array(n), F = new Float32Array(n);
        for (var k = 0; k < n; k++) { var c = k / fibreCell, ci = Math.floor(c), cf = c - ci; I[k] = ci; F[k] = cf * cf * (3 - 2 * cf); }
        return [I, F];
      }
      var fa = fibAxis(W), fbY = fibAxis(H), fibX = fa[0], fibXF = fa[1], fibY = fbY[0], fibYF = fbY[1];
      var invW = 1 / W, invH = 1 / H, vnorm = 1 / (0.25 * (Aw * Aw + Ah * Ah));
      for (var r0 = 0; r0 < H; r0 += RS) {
        var r1 = Math.min(H, r0 + RS), nr = r1 - r0;
        buf.fill(0, 0, W * nr * 3);
        accumulate(Ls, W, r0, r1, buf, ramp.lut, null, lx, ly);
        if (!img || img.height !== nr) img = ctx.createImageData(W, nr);
        var d = img.data;
        for (var Y = r0; Y < r1; Y++) {
          var by = (Y + 0.5) * bh / H - 0.5; if (by < 0) by = 0; if (by > bh - 1.001) by = bh - 1.001;
          var byI = Math.floor(by), byF = by - byI, ob = (Y - r0) * W * 3;
          var ny = ((Y + 0.5) * invH - 0.5) * Ah, fyo = fibY[Y], fwy = fibYF[Y];
          for (var X = 0; X < W; X++) {
            var i00 = (byI * bw + bxI[X]) * 3, i10 = i00 + bw * 3, fx = bxF[X];
            var w00 = (1 - fx) * (1 - byF), w01 = fx * (1 - byF), w10 = (1 - fx) * byF, w11 = fx * byF, o3 = ob + X * 3;
            var lr = (buf[o3] + bloom[i00] * w00 + bloom[i00 + 3] * w01 + bloom[i10] * w10 + bloom[i10 + 3] * w11) * exposure;
            var lg = (buf[o3 + 1] + bloom[i00 + 1] * w00 + bloom[i00 + 4] * w01 + bloom[i10 + 1] * w10 + bloom[i10 + 4] * w11) * exposure;
            var lb = (buf[o3 + 2] + bloom[i00 + 2] * w00 + bloom[i00 + 5] * w01 + bloom[i10 + 2] * w10 + bloom[i10 + 5] * w11) * exposure;
            lr = (lr * (2.51 * lr + 0.03)) / (lr * (2.43 * lr + 0.59) + 0.14);
            lg = (lg * (2.51 * lg + 0.03)) / (lg * (2.43 * lg + 0.59) + 0.14);
            lb = (lb * (2.51 * lb + 0.03)) / (lb * (2.43 * lb + 0.59) + 0.14);
            var nx = ((X + 0.5) * invW - 0.5) * Aw, vg = 1 - vigAmt * (nx * nx + ny * ny) * vnorm;
            var fR = 1 - (1 - g0 * vg) * (1 - (lr > 1 ? 1 : lr));
            var fG = 1 - (1 - g1 * vg) * (1 - (lg > 1 ? 1 : lg));
            var fB = 1 - (1 - g2 * vg) * (1 - (lb > 1 ? 1 : lb));
            var sR = srgb[(fR * SRGB_N + 0.5) | 0], sG = srgb[(fG * SRGB_N + 0.5) | 0], sB = srgb[(fB * SRGB_N + 0.5) | 0];
            var lum = 0.3 * sR + 0.59 * sG + 0.11 * sB;
            var hh1 = hash2(X, Y, gseed), hh2 = hash2(Y, X, gseed ^ 0x5bd1e995);
            var gn = ((hh1 * 65536) % 1) + hh1 - 1;
            var fi0 = fyo * fgw + fibX[X], fwx = fibXF[X];
            var fb = (fibre[fi0] * (1 - fwx) + fibre[fi0 + 1] * fwx) * (1 - fwy) + (fibre[fi0 + fgw] * (1 - fwx) + fibre[fi0 + fgw + 1] * fwx) * fwy - 0.5;
            var gm = gAmp * (0.55 + 0.9 * lum * (1 - lum) + 0.25 * (1 - lum)) * gn + fibreAmt * fb;
            var dth = (hh2 - ((hh2 * 65536) % 1)) / 255;
            var io = ((Y - r0) * W + X) * 4;
            var vR = (sR + gm + dth) * 255 + 0.5, vG = (sG + gm * 0.96 + dth) * 255 + 0.5, vB = (sB + gm * 1.04 + dth) * 255 + 0.5;
            d[io] = vR < 0 ? 0 : vR > 255 ? 255 : vR; d[io + 1] = vG < 0 ? 0 : vG > 255 ? 255 : vG;
            d[io + 2] = vB < 0 ? 0 : vB > 255 ? 255 : vB; d[io + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, r0);
      }
      /* Spectral limit arcs: the recursion's limit point made visible
         as concentric lamina arcs rising from the frame foot, one arc
         per palette colour in solid pigment. The additive glow ramp
         alone shifts saturated colours toward white/grey, so these
         arcs carry each palette colour visibly in every render. */
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.lineWidth = Math.max(2, S * 0.016);
      palette.forEach(function (col, i) {
        ctx.strokeStyle = col;
        ctx.beginPath();
        ctx.arc(W / 2, H, S * (0.055 + i * 0.025), Math.PI, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), rampOrder: ramp.order,
        stopCoverage: stopHit, laminae: descs.length,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Dispersion', value: disp.name },
          { name: 'Depth', value: gen.depth + ' levels' }
        ]
      };
    }
  };
})();
