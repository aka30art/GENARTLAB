// SPECTRA — refractive chromatic-optics engine for GENARTLAB.
// Rebuilt from scratch 11 Dec 2026 (the original Bauhaus shape-scatter read
// as unfinished: tiny motifs floating in empty ground, stray hairlines, no
// spectral idea at all). See inventory-parts/spectra.md for the research.
//
// Concept: every artwork is a bold hard-edge colour composition (the
// "scene") seen THROUGH a sculptural optical surface. The surface is
// modelled, not faked: each rib / flute / block / ring is a lens with a
// local surface coordinate a ∈ [-1, 1]; a ray through that point is bent
// back into the scene (local image inversion + compression, exactly what
// reeded glass, glass block and Fresnel rings do), and because glass
// disperses light, the red, green and blue channels are bent by slightly
// different amounts (Crown / Flint / Dense Flint glass), so every colour
// boundary splits into a thin spectral fringe while flat colour stays the
// pure palette colour. Surface shading (specular streak on the lit flank,
// groove shadow at every joint) makes the relief read as a physical object.
//
// Pipeline (one renderer, per pixel, row strips ≤ 8 MB):
//   1. Scene: 5 hard-edge compositions built from analytic signed-distance
//      layers (discs, half-planes, rings, band fields) with footprint-aware
//      box-filter coverage, so edges stay razor-sharp at preview and at 4K
//      — including where the optic compresses the scene (footprint × M).
//   2. Optic: Fluted Glass, Fresnel Lens, Glass Block, Prism Ribs (Agam-
//      style two-faced ribs showing two scenes) or Physichromie (Cruz-Diez
//      style chromatic-induction slats: thin fins of a second scene over a
//      ground of the first, with a fin side-wall shadow).
//   3. Pane: Full / Arch / Column / Disc — the optic either covers the whole
//      canvas or is set into the scene as a window with a fine frame line,
//      so raw colour and refracted colour sit side by side.
//   4. Dispersion: per-channel sample offsets ∝ local lens slope (only
//      evaluated near an edge, so flat regions cost one scene sample).
//   5. Finish: seeded triangular dither (±1.5/255) against 8-bit banding.
//
// Every pixel is computed, so the canvas is painted edge to edge at every
// aspect ratio. Composition is in units of the short side (centred), so the
// same seed is the same picture at every size.
//
// Traits (exactly 4, real): Optic, Palette, Glass, Scene.
(function () {
  'use strict';

  function hexRgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function weighted(rng, items) {
    var t = 0, i; for (i = 0; i < items.length; i++) t += items[i][1];
    var r = rng() * t;
    for (i = 0; i < items.length; i++) { r -= items[i][1]; if (r < 0) return items[i][0]; }
    return items[items.length - 1][0];
  }
  function shuffle(rng, a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var OPTICS = [['fluted', 30], ['fresnel', 16], ['block', 18], ['prism', 16], ['physichromie', 20]];
  var OPTIC_NAME = { fluted: 'Fluted Glass', fresnel: 'Fresnel Lens', block: 'Glass Block', prism: 'Prism Ribs', physichromie: 'Physichromie' };
  var SCENES = ['solstice', 'target', 'diagonal', 'arches', 'fields'];
  var SCENE_NAME = { solstice: 'Solstice', target: 'Target', diagonal: 'Diagonal Bands', arches: 'Arches', fields: 'Colour Fields' };
  var GLASS = [['Crown', 0.07, 35], ['Flint', 0.16, 40], ['Dense Flint', 0.28, 25]];

  // ---------- scene: analytic SDF layers ----------
  // layer kinds: 0 disc(cx,cy,r)  1 halfplane(nx,ny,o: inside dot(p,n)>o)
  // 2 ring(cx,cy,r,w)  3 bands(nx,ny,bounds[],cols[]) covering everything
  function disc(cx, cy, r, col) { return { k: 0, cx: cx, cy: cy, r: r, col: col }; }
  function half(nx, ny, o, col) { var l = Math.hypot(nx, ny); return { k: 1, nx: nx / l, ny: ny / l, o: o, col: col }; }
  function ring(cx, cy, r, w, col) { return { k: 2, cx: cx, cy: cy, r: r, w: w, col: col }; }
  function bands(nx, ny, bounds, cols) { var l = Math.hypot(nx, ny); return { k: 3, nx: nx / l, ny: ny / l, b: bounds, cols: cols }; }

  function buildScene(rng, kind, ax, ay, P, roles) {
    // roles: [bg, c1, c2, c3, c4] palette indices
    var focal = 0, L = [], bg = roles[0], c1 = roles[1], c2 = roles[2], c3 = roles[3], c4 = roles[4], i;
    if (kind === 'solstice') {
      var h0 = ay * rng.range(0.05, 0.3) * (rng() < 0.5 ? 1 : 0.4);
      var r = rng.range(0.2, 0.3);
      var cx = rng.range(-0.3, 0.3) * ax; focal = cx;
      L.push(ring(cx, h0 - r * 0.25, r * 1.32, r * 0.05, c4));
      L.push(disc(cx, h0 - r * 0.25, r, c2));
      L.push(half(0, 1, h0, c1));
      var y = h0 + rng.range(0.05, 0.09);
      var cs = [c3, c4, c3];
      for (i = 0; i < 3; i++) { var w = rng.range(0.018, 0.04) * (1 - i * 0.2); L.push({ k: 4, o0: y, o1: y + w, col: cs[i] }); y += w + rng.range(0.035, 0.07); }
    } else if (kind === 'target') {
      var tx = rng.range(-0.25, 0.25) * ax, ty = rng.range(-0.2, 0.2) * ay; focal = tx;
      var R = Math.hypot(ax + Math.abs(tx), ay + Math.abs(ty)) * rng.range(0.75, 1.05);
      var n = rng.int(6, 9), seq = [c1, c2, c3, c4];
      if (rng() < 0.5) seq.reverse();
      for (i = 0; i < n; i++) {
        var rr = R * Math.pow(1 - i / n, 1.12);
        L.push(disc(tx, ty, rr, i === n - 1 ? bg : seq[i % 4]));
      }
    } else if (kind === 'diagonal') {
      var ang = rng.range(0.35, 1.2) * (rng() < 0.5 ? 1 : -1);
      var nx = Math.cos(ang), ny = Math.sin(ang);
      var ext = Math.abs(nx) * ax + Math.abs(ny) * ay;
      var cols = shuffle(rng, [bg, c1, c2, c3, c4]);
      var nb = rng.int(5, 8), bnds = [], wsum = 0, ws = [];
      for (i = 0; i < nb; i++) { ws.push(rng.range(0.6, 1.6)); wsum += ws[i]; }
      var acc = -ext;
      var colseq = [];
      for (i = 0; i < nb; i++) { colseq.push(cols[i % 5]); if (i < nb - 1) { acc += ws[i] / wsum * 2 * ext; bnds.push(acc); } }
      L.push(bands(nx, ny, bnds, colseq));
      var dr = rng.range(0.16, 0.26);
      L.push(disc(rng.range(-0.25, 0.25) * ax, rng.range(-0.2, 0.2) * ay, dr, colseq[Math.floor(nb / 2)] === c1 ? c2 : c1));
      L.push(ring(L[1].cx, L[1].cy, dr * 0.55, dr * 0.12, bg === colseq[0] ? c3 : bg)); focal = L[1].cx;
    } else if (kind === 'arches') {
      var base = ay, acx = rng.range(-0.15, 0.15) * ax; focal = acx;
      var AR = Math.min(ax * 1.15, ay * 1.7) * rng.range(0.85, 1);
      var na = rng.int(5, 8), aseq = [c1, c2, c3, c4];
      shuffle(rng, aseq);
      for (i = 0; i < na; i++) L.push(disc(acx, base, AR * (1 - i / na), i === na - 1 ? bg : aseq[i % 4]));
      var sr = rng.range(0.07, 0.11);
      L.push(disc(acx + rng.range(-0.35, 0.35) * ax, -ay * rng.range(0.45, 0.65), sr, aseq[1]));
    } else { // fields
      var fc = shuffle(rng, [bg, c1, c2, c3, c4]);
      var nf = 5, fb = [], fw = [], fs = 0;
      for (i = 0; i < nf; i++) { fw.push(rng.range(0.6, 1.5)); fs += fw[i]; }
      var fa = -ax;
      for (i = 0; i < nf - 1; i++) { fa += fw[i] / fs * 2 * ax; fb.push(fa); }
      L.push(bands(1, 0, fb, fc));
      var fr = rng.range(0.27, 0.4) * Math.min(1, ax);
      var fx = rng.range(-0.3, 0.3) * ax, fy = rng.range(-0.12, 0.12) * ay; focal = fx;
      // disc colour: the strongest luminance contrast to the field under it
      var jf = 0; while (jf < fb.length && fx > fb[jf]) jf++;
      var under = fc[jf], dcol = fc[(jf + 1) % 5], bestDl = -1;
      fc.forEach(function (ci) { if (ci === under) return; var dl = Math.abs(lum(P[ci]) - lum(P[under])); if (dl > bestDl) { bestDl = dl; dcol = ci; } });
      L.push(disc(fx, fy, fr, dcol));
      L.push(ring(fx, fy, fr * 0.62, fr * 0.07, under));
      var by = fy + fr * rng.range(0.9, 1.3);
      var barCol = fc.filter(function (ci) { return ci !== dcol && ci !== under; })[rng.int(0, 2)];
      L.push({ k: 4, o0: by, o1: by + rng.range(0.025, 0.05), col: barCol });
    }
    return { focal: focal, bg: P[bg], layers: L.map(function (l) {
      if (l.k === 3) l.colRgb = l.cols.map(function (c) { return P[c]; }); else l.rgb = P[l.col];
      return l;
    }) };
  }

  // Evaluates the scene colour at (x,y) with footprint f. Writes into out
  // [r,g,b,edge] where edge = distance to the nearest boundary.
  function evalScene(S, x, y, f, out) {
    var bg = S.bg, r = bg[0], g = bg[1], b = bg[2], edge = 1e9, L = S.layers;
    for (var i = 0; i < L.length; i++) {
      var l = L[i], d, c;
      switch (l.k) {
        case 0: d = Math.hypot(x - l.cx, y - l.cy) - l.r; break;
        case 1: d = l.o - (x * l.nx + y * l.ny); break;
        case 2: d = Math.abs(Math.hypot(x - l.cx, y - l.cy) - l.r) - l.w; break;
        case 4: d = Math.abs(y - (l.o0 + l.o1) * 0.5) - (l.o1 - l.o0) * 0.5; break;
        case 3: {
          var t = x * l.nx + y * l.ny, bb = l.b, j = 0;
          while (j < bb.length && t > bb[j]) j++;
          c = l.colRgb[j];
          var dl = j > 0 ? t - bb[j - 1] : 1e9, du = j < bb.length ? bb[j] - t : 1e9;
          r = c[0]; g = c[1]; b = c[2];
          var dn, nc;
          if (dl < du) { dn = dl; nc = l.colRgb[j - 1]; } else { dn = du; nc = l.colRgb[j + 1]; }
          if (dn < edge) edge = dn;
          if (nc) {
            var w = clamp01(0.5 - dn / f);
            if (w > 0) { r += (nc[0] - r) * w; g += (nc[1] - g) * w; b += (nc[2] - b) * w; }
          }
          continue;
        }
      }
      var ad = d < 0 ? -d : d;
      if (ad < edge) edge = ad;
      var cov = clamp01(0.5 - d / f);
      if (cov > 0) { c = l.rgb; r += (c[0] - r) * cov; g += (c[1] - g) * cov; b += (c[2] - b) * cov; }
    }
    out[0] = r; out[1] = g; out[2] = b; out[3] = edge;
  }

  // box-filter coverage of [x0,x1] by the periodic union of [0,len) + kP
  function periodicCover(x0, x1, len, P) {
    function F(x) { var k = Math.floor(x / P); var m = x - k * P; return k * len + (m < len ? m : len); }
    return (F(x1) - F(x0)) / (x1 - x0);
  }

  function render(ctx, W, H, rng, options) {
    options = options || {};
    var pal = (options.palette && options.palette.length) ? options.palette.slice() : ['#101820', '#F2AA4C', '#E94B3C', '#2D6A8E', '#F5F1E6'];
    var P = pal.map(hexRgb);
    var n = P.length;
    var Smin = Math.min(W, H);
    var ax = W / (2 * Smin), ay = H / (2 * Smin);
    var px = 1 / Smin;

    // ---- roles: ground = darkest or lightest, others shuffled ----
    var order = P.map(function (c, i) { return i; }).sort(function (a, b) { return lum(P[a]) - lum(P[b]); });
    var dark = rng() < 0.6;
    var bgI = dark ? order[0] : order[n - 1];
    var rest = shuffle(rng, order.filter(function (i) { return i !== bgI; }));
    while (rest.length < 4) rest.push(rest[rest.length % Math.max(1, rest.length)] || bgI);
    var roles = [bgI].concat(rest.slice(0, 4));

    var tmp = [0, 0, 0, 0], tmpR = [0, 0, 0, 0], tmpB = [0, 0, 0, 0], tmp2 = [0, 0, 0, 0];
    var spec = 0, shade = 1;
    var res = [0, 0, 0], raw = [0, 0, 0, 0], pxOut = [0, 0, 0];
    var optic, glassPick, disp, sceneKind, sceneKindB, sceneA, sceneB, o, theta, ct, st, pane, pn, frameW, frameCol;
    // Composition search: every candidate (optic + scenes + pane) is probed
    // on a coarse grid with the real pixel shader; the first candidate in
    // which all palette colours are visibly transmitted is kept
    // (deterministic per seed; ≤ 12 candidates, normally the first).
    for (var attempt = 0; attempt < 12; attempt++) {
      optic = options.forcePattern || weighted(rng, OPTICS);
      glassPick = weighted(rng, GLASS.map(function (g) { return [g, g[2]]; }));
      disp = glassPick[1];
      if (optic === 'physichromie') {
        // Cruz-Diez structure: a ground of bold colour fields, the fins carry
        // a second, curved composition so colour "changes" along every fin.
        sceneKind = options.forceScene || rng.pick(['fields', 'diagonal']);
        sceneKindB = rng.pick(['target', 'arches', 'solstice']);
      } else {
        sceneKind = options.forceScene || rng.pick(SCENES);
        sceneKindB = SCENES[(SCENES.indexOf(sceneKind) + rng.int(1, 4)) % SCENES.length];
      }
      sceneA = buildScene(rng, sceneKind, ax, ay, P, roles);
      var roles2 = [roles[0], roles[3], roles[4], roles[1], roles[2]];
      if (optic === 'physichromie') roles2 = [roles[2], roles[4], roles[0], roles[3], roles[1]];
      sceneB = buildScene(rng, sceneKindB, ax, ay, P, roles2);

      // ---- optic parameters (units of short side) ----
      o = { kind: optic };
      theta = 0;
      if (optic === 'fluted') {
        theta = weighted(rng, [[0, 60], [Math.PI / 2, 22], [Math.PI / 4 * (rng() < 0.5 ? 1 : -1), 18]]);
        o.w = 1 / rng.int(12, 30);
        o.M = rng.range(1.8, 3.4);
        o.drift = rng.range(-0.6, 0.6) * o.w;
      } else if (optic === 'fresnel') {
        o.cx = rng.range(-0.35, 0.35) * ax; o.cy = rng.range(-0.3, 0.3) * ay;
        if (rng() < 0.3) { o.cx = (rng() < 0.5 ? -1 : 1) * ax * rng.range(0.6, 1.1); }
        o.w = 1 / rng.int(16, 34);
        o.M = rng.range(1.6, 3);
        o.m0 = rng.range(0.55, 0.85);
      } else if (optic === 'block') {
        o.b = 1 / rng.int(4, 8);
        o.M = rng.range(1.6, 2.8);
        o.g = o.b * rng.range(0.025, 0.045);
        o.ox = rng.range(0, o.b); o.oy = rng.range(0, o.b);
        o.grout = P[roles[0]];
      } else if (optic === 'prism') {
        theta = rng() < 0.75 ? 0 : Math.PI / 2;
        o.w = 1 / rng.int(14, 30);
        o.M = rng.range(1.2, 2.2);
      } else {
        o.N = rng.int(36, 68);
        o.P = 1 / o.N;
        o.fin = o.P * rng.range(0.3, 0.42);
        o.wall = o.P * rng.range(0.1, 0.16);
      }
      ct = Math.cos(theta); st = Math.sin(theta);

      // ---- pane ----
      pane = optic === 'physichromie' ? 'full' : (options.forcePane || weighted(rng, [['full', 44], ['arch', 22], ['column', 18], ['disc', 16]]));
      if (optic === 'fresnel' && pane !== 'full') pane = 'disc';
      pn = {};
      if (pane === 'arch') { pn.hw = Math.min(ax * 0.62, rng.range(0.24, 0.34)); pn.bot = ay * 0.82; pn.top = -ay * 0.82 + pn.hw; if (pn.top > pn.bot - 0.1) pn.top = pn.bot - 0.1; pn.cx = sceneA.focal + rng.range(-0.22, 0.22); pn.cx = Math.max(-(ax - pn.hw - 0.06), Math.min(ax - pn.hw - 0.06, pn.cx)); }
      else if (pane === 'column') { pn.hw = Math.min(ax * rng.range(0.15, 0.26), 0.3); pn.cx = Math.max(-(ax - pn.hw), Math.min(ax - pn.hw, sceneA.focal + pn.hw * rng.range(0.4, 0.9) * (rng() < 0.5 ? -1 : 1))); }
      else if (pane === 'disc') { pn.r = Math.min(ax, ay) * rng.range(0.66, 0.86); pn.cx = optic === 'fresnel' ? o.cx : Math.max(-(ax - pn.r * 0.7), Math.min(ax - pn.r * 0.7, sceneA.focal)); pn.cy = optic === 'fresnel' ? o.cy : 0; if (optic === 'fresnel') { pn.cx = Math.max(-ax + pn.r * 0.55, Math.min(ax - pn.r * 0.55, pn.cx)); o.cx = pn.cx; } }
      frameW = 0.0032 + 0.003 * rng();
      frameCol = P[roles[4]];
      if (probe()) break;
    }
    function paneSdf(x, y) {
      if (pane === 'arch') {
        var dx = Math.abs(x - pn.cx) - pn.hw;
        var dRect = Math.max(dx, y - pn.bot);
        if (y < pn.top) return Math.hypot(x - pn.cx, y - pn.top) - pn.hw;
        return dRect;
      }
      if (pane === 'column') return Math.abs(x - pn.cx) - pn.hw;
      if (pane === 'disc') return Math.hypot(x - pn.cx, y - pn.cy) - pn.r;
      return -1;
    }

    // ---- optic: refracted colour at (x,y) into res ----
    function dispersed(S, sx, sy, dx, dy, f, res) {
      evalScene(S, sx, sy, f, tmp);
      var dl = Math.abs(dx) + Math.abs(dy);
      if (tmp[3] > dl + 2 * f) { res[0] = tmp[0]; res[1] = tmp[1]; res[2] = tmp[2]; return; }
      evalScene(S, sx - dx, sy - dy, f, tmpR);
      evalScene(S, sx + dx, sy + dy, f, tmpB);
      res[0] = tmpR[0]; res[1] = tmp[1]; res[2] = tmpB[2];
    }
    function lensProfile(a, bias) {
      // specular streak on the lit flank + groove shadow at both joints
      var s1 = (a - bias) / 0.13;
      spec = 0.55 * Math.exp(-s1 * s1);
      var e = Math.abs(a);
      shade = 1 - 0.32 * Math.pow(e, 6) - 0.05 * a;
    }
    function opticColour(x, y, res) {
      spec = 0; shade = 1;
      var k, a, s, t, c0, sx, sy;
      if (o.kind === 'fluted' || o.kind === 'prism') {
        s = x * ct + y * st + (o.kind === 'fluted' ? 0 : 0); t = -x * st + y * ct;
        k = Math.floor(s / o.w); c0 = (k + 0.5) * o.w; a = (s - c0) / (o.w * 0.5);
        if (o.kind === 'fluted') {
          var off = -o.M * a * o.w * 0.5 + o.drift * Math.sin(k * 0.7);
          var s2 = c0 + off;
          var dd = disp * o.M * a * o.w * 0.5;
          sx = s2 * ct - t * st; sy = s2 * st + t * ct;
          dispersed(sceneA, sx, sy, dd * ct, dd * st, px * o.M, res);
          lensProfile(a, -0.5);
          // groove: anti-aliased dark joint line
          var gpx = (1 - Math.abs(a)) * o.w * 0.5 / px;
          if (gpx < 1.2) shade *= 0.55 + 0.45 * clamp01(gpx / 1.2);
        } else {
          // two faces: left face shows scene A, right face scene B
          var aw = 2 * px / o.w, shA = 1, shB = 0.8;
          var fa = clamp01(0.5 - a / aw); // coverage of left face
          var sA = c0 + (a + 0.5) * o.w * o.M * 0.5, sB = c0 + (a - 0.5) * o.w * o.M * 0.5;
          var ddp = disp * 0.4 * o.w * o.M * 0.5;
          if (fa > 0) { dispersed(sceneA, sA * ct - t * st, sA * st + t * ct, ddp * ct, ddp * st, px * o.M * 0.5, res); }
          if (fa < 1) {
            dispersed(sceneB, sB * ct - t * st, sB * st + t * ct, ddp * ct, ddp * st, px * o.M * 0.5, tmp2);
            if (fa > 0) { for (var q = 0; q < 3; q++) res[q] = res[q] * shA * fa + tmp2[q] * shB * (1 - fa); }
            else { res[0] = tmp2[0] * shB; res[1] = tmp2[1] * shB; res[2] = tmp2[2] * shB; }
          } else { res[0] *= shA; res[1] *= shA; res[2] *= shA; }
          var ridge = Math.abs(a) / aw, valley = (1 - Math.abs(a)) / aw;
          spec = 0.35 * Math.exp(-ridge * ridge * 2);
          shade = 1 - 0.4 * Math.exp(-valley * valley * 2);
        }
        return;
      }
      if (o.kind === 'fresnel') {
        var dx0 = x - o.cx, dy0 = y - o.cy, r = Math.hypot(dx0, dy0) + 1e-9;
        var ux = dx0 / r, uy = dy0 / r;
        k = Math.floor(r / o.w); c0 = (k + 0.5) * o.w; a = (r - c0) / (o.w * 0.5);
        var r2 = c0 * o.m0 - o.M * a * o.w * 0.5;
        var ddf = disp * o.M * a * o.w * 0.5;
        dispersed(sceneA, o.cx + ux * r2, o.cy + uy * r2, ux * ddf, uy * ddf, px * o.M, res);
        lensProfile(a, -0.45);
        var gpf = (1 - Math.abs(a)) * o.w * 0.5 / px;
        if (gpf < 1.2) shade *= 0.55 + 0.45 * clamp01(gpf / 1.2);
        return;
      }
      if (o.kind === 'block') {
        var bx = x - o.ox, by = y - o.oy;
        var kx = Math.floor(bx / o.b), ky = Math.floor(by / o.b);
        var cx0 = (kx + 0.5) * o.b, cy0 = (ky + 0.5) * o.b;
        var axl = (bx - cx0) / (o.b * 0.5), ayl = (by - cy0) / (o.b * 0.5);
        var hb = o.b * 0.5;
        var ox2 = -o.M * hb * axl, oy2 = -o.M * hb * ayl;
        var ddx = disp * ox2 * 0.5, ddy = disp * oy2 * 0.5;
        dispersed(sceneA, cx0 + o.ox + ox2, cy0 + o.oy + oy2, ddx, ddy, px * o.M, res);
        // moulded bevel: lit top/left rim, shadowed bottom/right rim, a
        // small specular glint, flat clear centre
        var em = Math.max(Math.abs(axl), Math.abs(ayl));
        var rim = clamp01((em - 0.84) / 0.12);
        var lit = (-axl - ayl) > 0 ? 1 : -1;
        if (Math.abs(axl) > Math.abs(ayl)) lit = axl < 0 ? 1 : -1; else lit = ayl < 0 ? 1 : -1;
        spec = lit > 0 ? 0.42 * rim : 0;
        shade = lit < 0 ? 1 - 0.34 * rim : 1;
        var gx = (axl + 0.55) / 0.09, gy = (ayl + 0.55) / 0.09;
        spec += 0.6 * Math.exp(-(gx * gx + gy * gy));
        var gd = Math.min(hb - Math.abs(bx - cx0), hb - Math.abs(by - cy0)) - o.g * 0.5;
        res.grout = clamp01(0.5 - gd / px);
        return;
      }
      // physichromie
      var u0 = x - px * 0.5, u1 = x + px * 0.5;
      var cf = periodicCover(u0, u1, o.fin, o.P);
      var cw = periodicCover(u0 - o.fin, u1 - o.fin, o.wall, o.P);
      evalScene(sceneA, x, y, px, res);
      evalScene(sceneB, x, y, px, tmp2);
      var rest2 = 1 - cf - cw;
      for (var qq = 0; qq < 3; qq++) res[qq] = res[qq] * rest2 + tmp2[qq] * cf + tmp2[qq] * 0.58 * cw;
    }

    function pixelAt(ux, uy, out) {
      var gr = frameCol, gro = o.grout;
          var dP = pane === 'full' ? -1 : paneSdf(ux, uy);
          var R = 0, G = 0, B = 0;
          if (dP < px) {
            res.grout = 0;
            opticColour(ux, uy, res);
            R = res[0] * shade; G = res[1] * shade; B = res[2] * shade;
            if (spec > 0) { R += (255 - R) * spec * 0.55; G += (255 - G) * spec * 0.55; B += (255 - B) * spec * 0.55; }
            if (res.grout) { R += (gro[0] - R) * res.grout; G += (gro[1] - G) * res.grout; B += (gro[2] - B) * res.grout; }
          }
          if (dP > -px) {
            evalScene(sceneA, ux, uy, px, raw);
            var wIn = clamp01(0.5 - dP / px);
            if (dP >= px) { R = raw[0]; G = raw[1]; B = raw[2]; }
            else { R = R * wIn + raw[0] * (1 - wIn); G = G * wIn + raw[1] * (1 - wIn); B = B * wIn + raw[2] * (1 - wIn); }
          }
          if (pane !== 'full') {
            var fc = clamp01(0.5 - (Math.abs(dP) - frameW * 0.5) / px);
            if (fc > 0) { R += (gr[0] - R) * fc; G += (gr[1] - G) * fc; B += (gr[2] - B) * fc; }
          }
          out[0] = R; out[1] = G; out[2] = B;
    }
    function probe() {
      // size-independent: probe with a fixed 400-px footprint so preview
      // and 4K always choose the same candidate
      var pxSave = px; px = 1 / 400;
      try { return probeAt(); } finally { px = pxSave; }
    }
    function probeAt() {
      var PN = 72, cntArr = P.map(function () { return 0; }), tot = 0;
      var stepX = 2 * ax / PN, stepY = 2 * ay / Math.max(8, Math.round(PN * ay / ax));
      for (var yq = -ay + stepY / 2; yq < ay; yq += stepY) for (var xq = -ax + stepX / 2; xq < ax; xq += stepX) {
        pixelAt(xq, yq, pxOut); tot++;
        for (var k = 0; k < n; k++) { var q = P[k]; if (Math.abs(pxOut[0] - q[0]) <= 4 && Math.abs(pxOut[1] - q[1]) <= 4 && Math.abs(pxOut[2] - q[2]) <= 4) cntArr[k]++; }
      }
      for (var k2 = 0; k2 < n; k2++) if (cntArr[k2] < tot * 0.004) return false;
      return true;
    }

    // ---- per-pixel render in row strips ----
    var STRIP = Math.max(1, Math.min(H, Math.floor(2097152 / W)));
    var img = ctx.createImageData(W, Math.min(STRIP, H));
    var data = img.data;
    var seedHash = Math.floor(rng() * 4294967295) >>> 0;
    for (var y0 = 0; y0 < H; y0 += STRIP) {
      var rows = Math.min(STRIP, H - y0);
      if (rows !== img.height) { img = ctx.createImageData(W, rows); data = img.data; }
      var idx = 0;
      for (var yy = 0; yy < rows; yy++) {
        var Y = y0 + yy, uy = (Y + 0.5 - H * 0.5) * px;
        for (var X = 0; X < W; X++) {
          var ux = (X + 0.5 - W * 0.5) * px;
          pixelAt(ux, uy, pxOut);
          var R = pxOut[0], G = pxOut[1], B = pxOut[2];
          // triangular dither
          var hsh = Math.imul((X * 73856093) ^ (Y * 19349663) ^ seedHash, 2654435761) >>> 0;
          var dth = ((hsh & 255) + ((hsh >>> 8) & 255)) / 255 - 1;
          data[idx++] = R + dth * 1.5; data[idx++] = G + dth * 1.5; data[idx++] = B + dth * 1.5; data[idx++] = 255;
        }
      }
      ctx.putImageData(img, 0, y0);
    }

    var paneName = { full: 'Full Pane', arch: 'Arch Window', column: 'Column', disc: 'Disc' }[pane];
    return {
      pattern: OPTIC_NAME[optic],
      paletteName: options.paletteName,
      coloursUsed: pal.slice(),
      density: null, discPercent: null,
      optic: optic, scene: sceneKind, pane: pane,
      traitList: [
        { name: 'Optic', value: OPTIC_NAME[optic] + (pane === 'full' ? '' : ' · ' + paneName) },
        { name: 'Palette', value: options.paletteName },
        { name: 'Glass', value: glassPick[0] },
        { name: 'Scene', value: SCENE_NAME[sceneKind] + (optic === 'prism' || optic === 'physichromie' ? ' / ' + SCENE_NAME[sceneKindB] : '') }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['spectra'] = {
    id: 'spectra', name: 'SPECTRA', supportsExternalPalette: true,
    families: OPTICS.map(function (o) { return { id: o[0], name: OPTIC_NAME[o[0]] }; }),
    traits: { density: false, disc: false }, render: render
  };
})();
