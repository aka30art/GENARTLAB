// CREASE — origami crease patterns and folded-paper tessellations, GENARTLAB engine (15 Dec 2026).
//
// Paper engineering as picture: exact flat-foldable crease systems filling the whole canvas
// edge-to-edge at every aspect ratio — no margin, no letterbox, no inset sheet. Tessellations are
// phase-offset so facets are clipped mid-facet at every frame edge; the monumental single-sheet
// families (crane base, square twist, unfolded crane) keep their square, scaled just past the
// short edge, and a pleated field of expanding, slowly twisting square rings carries the crease
// pattern out to the remaining frame. The seeded paper stock (Studio Paper / Obsidian / Chroma
// Field) sets the speckle and shading depth. Facets tile exactly (shared vertices, clipped at the
// frame) and are flat-filled from all five palette colours with a light-direction gradient for
// fold depth: each facet carries a preferred tone from its fold orientation, then a greedy pass
// over the facet adjacency graph guarantees neighbouring facets differ and keeps every colour
// prominent by area. Mountain creases are solid and heavier, valley creases dashed and lighter,
// structural creases boldest; a few fold-direction ticks, paper speckle, a tiny printer's colour
// key overlaid on the artwork and ±2-level mono print grain finish the print.
//
// Families: Miura Fold (parallelogram zigzag grid), Waterbomb Base (square grid, diagonal facets),
// Yoshimura Buckling (diamond buckling triangulation), Twist Fold (grid of twist units), Herringbone
// Tessellation (chevron pleat columns), Diamond Tessellation (harlequin diamonds split by a fold),
// Pleat Fan (radiating pleats with arc boundaries), Crane Base (bird-base crease pattern, monumental
// square in a pleat field), Hyperbolic Paraboloid (concentric curved creases with twisted radial
// pleats), Square Twist (one monumental twist in a pleat field), Mountain Valley (the M/V assignment
// itself is the picture: motif rings), Unfolded Crane (seeded bilaterally-symmetric complex crease
// pattern, monumental square in a pleat field).
// Traits (exactly 4): Family, Palette, Paper, Folds (real facet / mountain / valley counts).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'miura-fold', name: 'Miura Fold' },
    { id: 'waterbomb-base', name: 'Waterbomb Base' },
    { id: 'yoshimura-buckling', name: 'Yoshimura Buckling' },
    { id: 'twist-fold', name: 'Twist Fold' },
    { id: 'herringbone-tessellation', name: 'Herringbone Tessellation' },
    { id: 'diamond-tessellation', name: 'Diamond Tessellation' },
    { id: 'pleat-fan', name: 'Pleat Fan' },
    { id: 'crane-base', name: 'Crane Base' },
    { id: 'hyperbolic-paraboloid', name: 'Hyperbolic Paraboloid' },
    { id: 'square-twist', name: 'Square Twist' },
    { id: 'mountain-valley', name: 'Mountain Valley' },
    { id: 'unfolded-crane', name: 'Unfolded Crane' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mod5(v) { return ((v % 5) + 5) % 5; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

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

  /* ---------- geometry helpers ---------- */
  function polyArea(pts) { var a = 0; for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
  function clipPoly(pts, r) { // Sutherland–Hodgman against the sheet rect
    var out = pts;
    var edges = [
      function (p) { return p[0] >= r.x; }, function (p) { return p[0] <= r.x + r.w; },
      function (p) { return p[1] >= r.y; }, function (p) { return p[1] <= r.y + r.h; }
    ];
    var inter = [
      function (a, b) { var t = (r.x - a[0]) / (b[0] - a[0]); return [r.x, a[1] + (b[1] - a[1]) * t]; },
      function (a, b) { var t = (r.x + r.w - a[0]) / (b[0] - a[0]); return [r.x + r.w, a[1] + (b[1] - a[1]) * t]; },
      function (a, b) { var t = (r.y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, r.y]; },
      function (a, b) { var t = (r.y + r.h - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, r.y + r.h]; }
    ];
    for (var e = 0; e < 4 && out.length; e++) {
      var inp = out; out = [];
      for (var i = 0; i < inp.length; i++) {
        var cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length], cin = edges[e](cur), pin = edges[e](prev);
        if (cin) { if (!pin) out.push(inter[e](prev, cur)); out.push(cur); }
        else if (pin) out.push(inter[e](prev, cur));
      }
    }
    return out;
  }
  function clipSeg(a, b, r) { // Liang–Barsky; returns [p,q] or null
    var dx = b[0] - a[0], dy = b[1] - a[1], t0 = 0, t1 = 1;
    var ps = [-dx, dx, -dy, dy], qs = [a[0] - r.x, r.x + r.w - a[0], a[1] - r.y, r.y + r.h - a[1]];
    for (var i = 0; i < 4; i++) {
      if (Math.abs(ps[i]) < 1e-12) { if (qs[i] < 0) return null; }
      else { var t = qs[i] / ps[i]; if (ps[i] < 0) { if (t > t1) return null; if (t > t0) t0 = t; } else { if (t < t0) return null; if (t < t1) t1 = t; } }
    }
    return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
  }
  function ptKey(p) { return Math.round(p[0]) + ',' + Math.round(p[1]); }
  function segKey(a, b) { var ka = ptKey(a), kb = ptKey(b); return ka < kb ? ka + '|' + kb : kb + '|' + ka; }

  /* ---------- sheet builder: facets + creases in pixel space ---------- */
  function Builder(sheet, phase, accentRank) {
    this.sheet = sheet; this.phase = phase; this.accent = accentRank;
    this.facets = []; this.creases = []; this.bold = []; this._seen = {};
  }
  Builder.prototype.facet = function (pts, t, s) {
    this.facets.push({ pts: pts, t: mod5(t + this.phase), s: s == null ? 0.5 : s });
  };
  Builder.prototype.crease = function (a, b, type) {
    var k = segKey(a, b); if (this._seen[k]) return; this._seen[k] = 1;
    this.creases.push({ a: a, b: b, type: type });
  };
  Builder.prototype.polyCrease = function (pts, type, close) {
    for (var i = 0; i + 1 < pts.length; i++) this.crease(pts[i], pts[i + 1], type);
    if (close && pts.length > 2) this.crease(pts[pts.length - 1], pts[0], type);
  };
  Builder.prototype.boldLine = function (pts, type, close) { this.bold.push({ pts: pts, type: type, close: !!close }); };

  /* annulus triangulation between two star-shaped rings (points CCW around cx,cy) */
  function annulus(B, cx, cy, outer, inner, tBase, sBase) {
    function ring(pts) {
      var r = pts.map(function (p) { return { p: p, a: Math.atan2(p[1] - cy, p[0] - cx) }; });
      r.sort(function (u, v) { return u.a - v.a; }); return r;
    }
    var O = ring(outer), I = ring(inner), no = O.length, ni = I.length;
    var i = 0, j = 0, sub = 0, guard = 0;
    // start both rings at their smallest angle; walk by next polar angle
    while ((i < ni || j < no) && guard++ < (ni + no) * 2 + 4) {
      var ip = I[i % ni].p, op = O[j % no].p;
      var ia = (i + 1 <= ni) ? I[(i + 1) % ni].a + (i + 1 >= ni ? TAU : 0) : 1e9;
      var oa = (j + 1 <= no) ? O[(j + 1) % no].a + (j + 1 >= no ? TAU : 0) : 1e9;
      if (i >= ni) ia = 1e9; if (j >= no) oa = 1e9;
      if (ia <= oa) { B.facet([ip, I[(i + 1) % ni].p, op], tBase + sub, sBase + (sub % 2 ? 0.28 : -0.05)); B.crease(ip, op, sub % 2 ? 'V' : 'M'); i++; }
      else { B.facet([ip, O[(j + 1) % no].p, op], tBase + sub, sBase + (sub % 2 ? 0.28 : -0.05)); B.crease(ip, op, sub % 2 ? 'V' : 'M'); j++; }
      sub++;
    }
  }
  function ringPts(cx, cy, r, rot, mids) {
    var pts = [];
    for (var k = 0; k < 4; k++) {
      var a = rot + k * PI / 2;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      if (mids) { var a2 = a + PI / 4; pts.push([cx + r * Math.cos(PI / 4) * Math.cos(a2), cy + r * Math.cos(PI / 4) * Math.sin(a2)]); }
    }
    return pts;
  }

  /* square ring: subdiv points per side, rotated about the centre */
  function squareRing(cx, cy, h, rot, sub) {
    var pts = [], c = Math.cos(rot), sn = Math.sin(rot);
    for (var side = 0; side < 4; side++) for (var q = 0; q < sub; q++) {
      var t = -1 + 2 * q / sub, lx, ly;
      if (side === 0) { lx = t * h; ly = -h; } else if (side === 1) { lx = h; ly = t * h; }
      else if (side === 2) { lx = -t * h; ly = h; } else { lx = -h; ly = -t * h; }
      pts.push([cx + lx * c - ly * sn, cy + lx * sn + ly * c]);
    }
    return pts;
  }
  /* pleated surround field: expanding square rings, slowly twisting, triangulated exactly
     between rings and clipped at the frame, so a monumental square sheet fills any aspect.
     The first ring is the sheet boundary itself (subdiv matches its boundary vertices, so
     adjacency colouring holds across the seam); later rings subdivide finer. */
  function pleatSurround(B, cx, cy, h0, sub, rng, pw, ph, tBase) {
    var maxH = Math.hypot(pw, ph) / 2 * 1.06;
    var twist = (rng() < 0.5 ? -1 : 1) * rng.range(0.05, 0.09);
    var h = h0, rot = 0, ring = 0, prev = squareRing(cx, cy, h, 0, sub);
    B.polyCrease(prev, 'M', true);
    while (h < maxH && ring < 8) {
      var hNext = h * 1.2; rot += twist; ring++;
      var next = squareRing(cx, cy, hNext, rot, Math.max(sub, 10));
      annulus(B, cx, cy, next, prev, tBase + ring * 2, ring % 2 ? 0.58 : 0.42);
      B.polyCrease(next, ring % 2 ? 'V' : 'M', true);
      prev = next; h = hNext;
    }
  }

  /* ---------- family builders ---------- */
  function build(fid, B, rng, S) {
    var sh = B.sheet, px = sh.x, py = sh.y, pw = sh.w, ph = sh.h;
    var mono = 1 + 0.35 * (Math.max(pw, ph) / S - 1); // monumental squares grow with aspect, cropped by the short axis
    var i, j, k;
    function counts(target) { return [Math.max(2, Math.round(pw / (target * S))), Math.max(2, Math.round(ph / (target * S)))]; }

    if (fid === 'miura-fold') {
      var c = counts(rng.range(0.10, 0.12)), nx = c[0], ny = c[1], cw = pw / nx, ch = ph / ny, shift = cw * rng.range(0.36, 0.46);
      var ox = -rng() * cw, oy = -rng() * ch;
      function V(ii, jj) { return [px + ox + ii * cw + (jj % 2 ? shift : 0) - shift / 2, py + oy + jj * ch]; }
      for (j = -1; j <= ny; j++) for (i = -1; i <= nx; i++) {
        B.facet([V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], 2 * i + 3 * j, j % 2 ? 0.78 : 0.3);
      }
      for (j = -1; j <= ny + 1; j++) for (i = -1; i <= nx; i++) B.crease(V(i, j), V(i + 1, j), j % 2 ? 'V' : 'M');
      for (j = -1; j <= ny; j++) for (i = -1; i <= nx + 1; i++) B.crease(V(i, j), V(i, j + 1), (i + j) % 2 ? 'M' : 'V');

    } else if (fid === 'waterbomb-base') {
      var c2 = counts(rng.range(0.135, 0.16)), nx2 = c2[0], ny2 = c2[1], cw2 = pw / nx2, ch2 = ph / ny2;
      var ox2 = -rng() * cw2, oy2 = -rng() * ch2;
      function G(ii, jj) { return [px + ox2 + ii * cw2, py + oy2 + jj * ch2]; }
      for (j = -1; j <= ny2; j++) for (i = -1; i <= nx2; i++) {
        var tl = G(i, j), tr = G(i + 1, j), br = G(i + 1, j + 1), bl = G(i, j + 1), ctr = [px + ox2 + (i + 0.5) * cw2, py + oy2 + (j + 0.5) * ch2];
        if ((i + j) % 2 === 0) {
          B.facet([tl, tr, ctr], 2 * i + 3 * j, 0.85); B.facet([tr, br, ctr], 2 * i + 3 * j + 1, 0.45);
          B.facet([br, bl, ctr], 2 * i + 3 * j + 2, 0.2); B.facet([bl, tl, ctr], 2 * i + 3 * j + 3, 0.6);
          B.crease(tl, ctr, 'V'); B.crease(tr, ctr, 'V'); B.crease(br, ctr, 'V'); B.crease(bl, ctr, 'V');
        } else if (i % 2 === 0) {
          B.facet([tl, tr, br], 2 * i + 3 * j, 0.7); B.facet([tl, br, bl], 2 * i + 3 * j + 2, 0.3);
          B.crease(tl, br, 'M');
        } else {
          B.facet([tl, tr, bl], 2 * i + 3 * j + 1, 0.65); B.facet([tr, br, bl], 2 * i + 3 * j + 3, 0.35);
          B.crease(tr, bl, 'M');
        }
      }
      for (j = -1; j <= ny2 + 1; j++) for (i = -1; i <= nx2; i++) B.crease(G(i, j), G(i + 1, j), j % 2 ? 'M' : 'V');
      for (i = -1; i <= nx2 + 1; i++) for (j = -1; j <= ny2; j++) B.crease(G(i, j), G(i, j + 1), i % 2 ? 'V' : 'M');

    } else if (fid === 'yoshimura-buckling') {
      var nx3 = Math.max(3, Math.round(pw / (rng.range(0.15, 0.175) * S))), ny3 = Math.max(3, Math.round(ph / (rng.range(0.095, 0.115) * S)));
      var cw3 = pw / nx3, ch3 = ph / ny3, ox3 = -rng() * cw3, oy3 = -rng() * ch3;
      function Y(ii, jj) { return [px + ox3 + ii * cw3 + (jj % 2 ? cw3 / 2 : 0) - cw3 / 4, py + oy3 + jj * ch3]; }
      for (j = -1; j <= ny3; j++) for (i = -1; i <= nx3; i++) {
        var t0 = Y(i, j), t1 = Y(i + 1, j), b0 = Y(i, j + 1), b1 = Y(i + 1, j + 1);
        if (j % 2 === 0) { // bottom row shifted right: split t1-b0
          B.facet([t0, t1, b0], 2 * i + 3 * j, 0.82); B.facet([t1, b1, b0], 2 * i + 3 * j + 2, 0.28);
          B.crease(t1, b0, 'M');
        } else {
          B.facet([t0, t1, b1], 2 * i + 3 * j + 1, 0.75); B.facet([t0, b1, b0], 2 * i + 3 * j + 3, 0.35);
          B.crease(t0, b1, 'M');
        }
        B.crease(t0, b0, 'V'); B.crease(t1, b1, 'V');
      }
      for (j = -1; j <= ny3 + 1; j++) for (i = -1; i <= nx3; i++) B.crease(Y(i, j), Y(i + 1, j), j % 2 ? 'V' : 'M');

    } else if (fid === 'twist-fold') {
      var nx4 = Math.max(1, Math.round(pw / (0.34 * S))), ny4 = Math.max(1, Math.round(ph / (0.34 * S)));
      var uw = pw / nx4, uh = ph / ny4, alpha = rng.range(0.3, 0.44), ox4 = -rng() * uw, oy4 = -rng() * uh;
      for (j = -1; j <= ny4; j++) for (i = -1; i <= nx4; i++) {
        var ux = px + ox4 + i * uw, uy = py + oy4 + j * uh, cx = ux + uw / 2, cy = uy + uh / 2;
        var outer = [[ux, uy], [cx, uy], [ux + uw, uy], [ux + uw, cy], [ux + uw, uy + uh], [cx, uy + uh], [ux, uy + uh], [ux, cy]];
        var rot = ((i + j) % 2 ? -alpha : alpha) + PI / 4;
        var inner = ringPts(cx, cy, Math.min(uw, uh) * 0.34, rot, false);
        annulus(B, cx, cy, outer, inner, 2 * i + 3 * j, 0.42);
        B.facet(inner, B.accent - B.phase, 0.9);
        B.polyCrease(inner, 'M', true);
        B.polyCrease(outer, 'V', true);
      }

    } else if (fid === 'herringbone-tessellation') {
      var c5 = counts(rng.range(0.105, 0.12)), nx5 = c5[0], ny5 = c5[1], cw5 = pw / nx5, ch5 = ph / ny5, d5 = cw5 * 0.42;
      var ox5 = -rng() * cw5, oy5 = -rng() * ch5;
      function Hb(ii, jj) { return [px + ox5 + ii * cw5 + (jj % 2 ? (ii % 2 ? d5 : -d5) : 0), py + oy5 + jj * ch5]; }
      for (j = -1; j <= ny5; j++) for (i = -1; i < nx5 + 1; i++) {
        var a = Hb(i, j), b = Hb(i + 1, j), cc = Hb(i + 1, j + 1), dd = Hb(i, j + 1);
        B.facet([a, b, cc, dd], 2 * i + 3 * j + 1, i % 2 ? 0.8 : 0.3);
        B.crease(a, dd, i % 2 ? 'M' : 'V'); B.crease(b, cc, (i + 1) % 2 ? 'M' : 'V');
      }
      for (j = -1; j <= ny5 + 1; j++) for (i = -1; i < nx5 + 1; i++) B.crease(Hb(i, j), Hb(i + 1, j), j % 2 ? 'V' : 'M');

    } else if (fid === 'diamond-tessellation') {
      var nx6 = Math.max(3, Math.round(pw / (rng.range(0.16, 0.19) * S))), dw = pw / nx6;
      var ny6 = Math.max(3, Math.round(ph / (0.115 * S))), dh = 2 * ph / ny6;
      var ox6 = -rng() * dw, oy6 = -rng() * dh / 2;
      for (j = -1; j <= ny6 + 1; j++) for (i = -2; i <= nx6 + 1; i++) {
        var cx6 = px + ox6 + i * dw + (j % 2 ? dw / 2 : 0), cy6 = py + oy6 + j * dh / 2;
        var L = [cx6 - dw / 2, cy6], R = [cx6 + dw / 2, cy6], T = [cx6, cy6 - dh / 2], Bt = [cx6, cy6 + dh / 2];
        B.facet([L, T, R], 2 * i + 3 * j, 0.84); B.facet([L, R, Bt], 2 * i + 3 * j + 2, 0.26);
        B.crease(L, T, 'M'); B.crease(T, R, 'M'); B.crease(R, Bt, 'M'); B.crease(Bt, L, 'M');
        B.crease(L, R, 'V');
      }

    } else if (fid === 'pleat-fan') {
      var mode = rng.int(0, 2), fc;
      if (mode === 0) fc = [px + pw / 2, py + ph + 0.015 * S];
      else if (mode === 1) fc = [px + pw / 2, py - 0.015 * S];
      else fc = [rng() < 0.5 ? px : px + pw, py + ph];
      var corners = [[px, py], [px + pw, py], [px + pw, py + ph], [px, py + ph]];
      var angs = corners.map(function (p) { return Math.atan2(p[1] - fc[1], p[0] - fc[0]); });
      var a0 = Math.min.apply(null, angs), a1 = Math.max.apply(null, angs);
      if (a1 - a0 > PI) { a0 = -PI; a1 = 0; } // safety, fan modes keep span < PI
      var Rmax = Math.max.apply(null, corners.map(function (p) { return Math.hypot(p[0] - fc[0], p[1] - fc[1]); })) * 1.02;
      var nSec = Math.max(14, Math.round((a1 - a0) / 0.08));
      var nRing = clamp(Math.round(Rmax / (0.17 * S)) + Math.floor(rng() * 3) - 1, 6, 12), r0 = 0.055 * S;
      function FP(r, a) { return [fc[0] + r * Math.cos(a), fc[1] + r * Math.sin(a)]; }
      function rad(rr) { return r0 + (Rmax - r0) * Math.pow(rr / nRing, 0.92); }
      for (var ring = 0; ring < nRing; ring++) for (var sec = 0; sec < nSec; sec++) {
        var sa = a0 + (a1 - a0) * sec / nSec, sb = a0 + (a1 - a0) * (sec + 1) / nSec, sm = (sa + sb) / 2;
        var ra = rad(ring), rb = rad(ring + 1);
        B.facet([FP(ra, sa), FP(ra, sm), FP(ra, sb), FP(rb, sb), FP(rb, sm), FP(rb, sa)], 2 * sec + 3 * ring, sec % 2 ? 0.82 : 0.28);
        B.crease(FP(ra, sa), FP(rb, sa), sec % 2 ? 'M' : 'V');
        if (sec === nSec - 1) B.crease(FP(ra, sb), FP(rb, sb), 'M');
      }
      for (ring = 1; ring <= nRing; ring++) {
        var arc = []; for (k = 0; k <= nSec * 2; k++) arc.push(FP(rad(ring), a0 + (a1 - a0) * k / (nSec * 2)));
        B.polyCrease(arc, ring % 2 ? 'V' : 'M', false);
      }
      var hub = []; for (k = 0; k <= nSec * 2; k++) hub.push(FP(r0, a0 + (a1 - a0) * k / (nSec * 2)));
      B.facet(hub.concat([fc]), B.accent, 0.9);
      B.polyCrease(hub, 'M', false);

    } else if (fid === 'crane-base') {
      var half = 0.53 * S * mono, cx7 = px + pw / 2, cy7 = py + ph / 2;
      var O = [0, 0], Q = [0.5, 0], A = [1, 0], Rr = [1, 0.5], Bb = [1, 1], Pp = [0.5, 0.5], Ss = [0.739, 0.306];
      var kk = 0.55;
      function sc(p) { return [p[0] * kk, p[1] * kk]; }
      var oct = [
        { pts: [O, Q, A, Rr, Bb, Pp], S: Ss },
        { pts: [O, sc(Q), sc(A), sc(Rr), sc(Bb), sc(Pp)], S: sc(Ss) }
      ];
      var transforms = [];
      [1, -1].forEach(function (sx) { [1, -1].forEach(function (sy) { transforms.push([sx, sy, 0]); transforms.push([sx, sy, 1]); }); });
      transforms.forEach(function (tr) {
        function TP(p) { var x = tr[2] ? p[1] : p[0], y = tr[2] ? p[0] : p[1]; return [cx7 + tr[0] * x * half, cy7 + tr[1] * y * half]; }
        var out = oct[0].pts.map(TP), inn = oct[1].pts.map(TP), so = TP(oct[0].S), si = TP(oct[1].S);
        var sub = 0;
        function tri(a, b, c) { B.facet([a, b, c], sub * 2, sub % 2 ? 0.8 : 0.3); sub++; }
        // inner octant fan around si: O, Q, A, R, B, P
        for (var q = 0; q < 6; q++) tri(inn[q], inn[(q + 1) % 6], si);
        // Band between inner (scaled 0.55) and outer octant: heptagon A-R-B-P-B2-R2-A2
        // (the axis/diagonal chains are collinear, so Q and P2 drop out), fanned from R2.
        // Indices: 0=O, 1=Q, 2=A, 3=R, 4=B, 5=P.
        tri(inn[3], inn[2], out[2]); tri(inn[3], out[2], out[3]); tri(inn[3], out[3], out[4]);
        tri(inn[3], out[4], out[5]); tri(inn[3], out[5], inn[4]);
        B.crease(inn[0], out[2], 'M'); B.crease(inn[0], out[5], 'M');
        // creases: every facet edge, typed by a symmetry-safe hash of its midpoint
        var startF = B.facets.length - 11;
        for (var f = startF; f < B.facets.length; f++) {
          var pts = B.facets[f].pts;
          for (var e = 0; e < pts.length; e++) {
            var a2 = pts[e], b2 = pts[(e + 1) % pts.length];
            var mx = Math.abs((a2[0] + b2[0]) / 2 - cx7) / half, my = Math.abs((a2[1] + b2[1]) / 2 - cy7) / half;
            var lo = Math.min(mx, my), hi = Math.max(mx, my);
            var onAxis = lo < 0.02 || Math.abs(mx - my) < 0.02;
            var hash = Math.round(lo * 40) * 7 + Math.round(hi * 40) * 13;
            B.crease(a2, b2, onAxis ? 'M' : (hash % 2 ? 'V' : 'M'));
          }
        }
      });

      pleatSurround(B, cx7, cy7, half, 4, rng, pw, ph, 1);

    } else if (fid === 'hyperbolic-paraboloid') {
      var cx8 = px + pw / 2 + rng.range(-0.05, 0.05) * S, cy8 = py + ph / 2 + rng.range(-0.05, 0.05) * S;
      var corners8 = [[px, py], [px + pw, py], [px + pw, py + ph], [px, py + ph]];
      var R8 = Math.max.apply(null, corners8.map(function (p) { return Math.hypot(p[0] - cx8, p[1] - cy8); })) * 1.02;
      var nSec8 = rng.int(36, 44), nRing8 = rng.int(8, 10), r08 = 0.045 * S, twist = rng.range(0.04, 0.09) * (rng() < 0.5 ? 1 : -1), aOff = rng() * TAU;
      function HP(r, a) { return [cx8 + r * Math.cos(a), cy8 + r * Math.sin(a)]; }
      function rad8(rr) { return r08 + (R8 - r08) * Math.pow(rr / nRing8, 0.9); }
      for (var ring8 = 0; ring8 < nRing8; ring8++) for (var sec8 = 0; sec8 < nSec8; sec8++) {
        var sa8 = aOff + TAU * sec8 / nSec8 + twist * ring8, sb8 = aOff + TAU * (sec8 + 1) / nSec8 + twist * ring8;
        var ta8 = aOff + TAU * sec8 / nSec8 + twist * (ring8 + 1), tb8 = aOff + TAU * (sec8 + 1) / nSec8 + twist * (ring8 + 1);
        var ra8 = rad8(ring8), rb8 = rad8(ring8 + 1), sm8 = (sa8 + sb8) / 2, tm8 = (ta8 + tb8) / 2;
        B.facet([HP(ra8, sa8), HP(ra8, sm8), HP(ra8, sb8), HP(rb8, tb8), HP(rb8, tm8), HP(rb8, ta8)], 2 * sec8 + 3 * ring8, sec8 % 2 ? 0.84 : 0.26);
        B.crease(HP(ra8, sa8), HP(rb8, ta8), sec8 % 2 ? 'M' : 'V');
      }
      for (ring8 = 1; ring8 <= nRing8; ring8++) {
        var arc8 = []; for (k = 0; k <= nSec8 * 2; k++) arc8.push(HP(rad8(ring8), aOff + TAU * k / (nSec8 * 2) + twist * ring8));
        B.polyCrease(arc8, ring8 % 2 ? 'V' : 'M', true);
      }
      var hub8 = []; for (k = 0; k < nSec8; k++) hub8.push(HP(r08, aOff + TAU * k / nSec8));
      B.facet(hub8, B.accent, 0.92);
      B.polyCrease(hub8, 'M', true);

    } else if (fid === 'square-twist') {
      var cx9 = px + pw / 2, cy9 = py + ph / 2, alpha9 = rng.range(0.28, 0.4) * (rng() < 0.5 ? 1 : -1);
      var half9 = 0.51 * S * mono;
      var outer9 = squareRing(cx9, cy9, half9, 0, 4);
      var ringA = ringPts(cx9, cy9, S * 0.43 * mono, PI / 4 + alpha9 * 0.55, true);
      var inner9 = ringPts(cx9, cy9, S * 0.30 * mono, PI / 4 + alpha9, false);
      annulus(B, cx9, cy9, outer9, ringA, 0, 0.4);
      annulus(B, cx9, cy9, ringA, inner9, 2, 0.55);
      for (k = 0; k < 4; k++) B.facet([inner9[k], inner9[(k + 1) % 4], [cx9, cy9]], B.accent - B.phase + k, k % 2 ? 0.62 : 0.92);
      B.crease(inner9[0], inner9[2], 'V'); B.crease(inner9[1], inner9[3], 'V');
      B.boldLine(inner9, 'M', true);
      B.boldLine(ringA, 'V', true);
      pleatSurround(B, cx9, cy9, half9, 4, rng, pw, ph, 3);

    } else if (fid === 'mountain-valley') {
      var c10 = counts(rng.range(0.12, 0.135)), nx10 = c10[0], ny10 = c10[1], cw10 = pw / nx10, ch10 = ph / ny10;
      var motif = rng.int(0, 3), cx10 = px + pw / 2, cy10 = py + ph / 2;
      function dist(x, y) {
        var dx = (x - cx10) / S, dy = (y - cy10) / S;
        if (motif === 0) return Math.abs(dx) + Math.abs(dy);            // diamond rings
        if (motif === 1) return Math.hypot(dx, dy);                      // circle rings
        if (motif === 2) return Math.abs(dy) + Math.abs(dx) * 0.55;      // chevron
        return Math.min(Math.abs(dx), Math.abs(dy)) + Math.max(Math.abs(dx), Math.abs(dy)) * 0.35; // cross
      }
      function band(x, y) { return Math.floor(dist(x, y) / 0.2) % 2; }
      var ox10 = -rng() * cw10, oy10 = -rng() * ch10;
      function G10(ii, jj) { return [px + ox10 + ii * cw10, py + oy10 + jj * ch10]; }
      for (j = -1; j <= ny10; j++) for (i = -1; i <= nx10; i++) {
        var tl = G10(i, j), tr = G10(i + 1, j), br = G10(i + 1, j + 1), bl = G10(i, j + 1);
        var ctr = [px + ox10 + (i + 0.5) * cw10, py + oy10 + (j + 0.5) * ch10];
        var bd = band(ctr[0], ctr[1]), par = (i + j) % 2;
        var tris = [[tl, tr, ctr], [tr, br, ctr], [br, bl, ctr], [bl, tl, ctr]];
        for (k = 0; k < 4; k++) {
          var tcx = (tris[k][0][0] + tris[k][1][0] + tris[k][2][0]) / 3, tcy = (tris[k][0][1] + tris[k][1][1] + tris[k][2][1]) / 3;
          var tb = band(tcx, tcy);
          var tIdx = dist(tcx, tcy) < 0.085 ? B.accent : (tb ? 3 + ((par + k) % 2) : 0 + ((par + k) % 2));
          B.facet(tris[k], tIdx - B.phase, tb ? 0.82 : 0.25);
        }
        B.crease(tl, ctr, bd ? 'V' : 'M'); B.crease(tr, ctr, bd ? 'V' : 'M');
        B.crease(br, ctr, bd ? 'V' : 'M'); B.crease(bl, ctr, bd ? 'V' : 'M');
      }
      for (j = -1; j <= ny10 + 1; j++) for (i = -1; i <= nx10; i++) {
        var mx = px + ox10 + (i + 0.5) * cw10, my = py + oy10 + j * ch10;
        B.crease(G10(i, j), G10(i + 1, j), band(mx, my) ? 'M' : 'V');
      }
      for (i = -1; i <= nx10 + 1; i++) for (j = -1; j <= ny10; j++) {
        var mx2 = px + ox10 + i * cw10, my2 = py + oy10 + (j + 0.5) * ch10;
        B.crease(G10(i, j), G10(i, j + 1), band(mx2, my2) ? 'M' : 'V');
      }
      // bold motif outlines over the field: the assignment made monumental
      [0.2, 0.4, 0.6, 0.8].forEach(function (d) {
        var pts = [];
        if (motif === 0) pts = [[cx10, cy10 - d * S], [cx10 + d * S, cy10], [cx10, cy10 + d * S], [cx10 - d * S, cy10]];
        else if (motif === 1) { for (var q = 0; q < 64; q++) pts.push([cx10 + d * S * Math.cos(q / 64 * TAU), cy10 + d * S * Math.sin(q / 64 * TAU)]); }
        else if (motif === 2) pts = [[px, cy10 - d * S + Math.abs(px - cx10) * 0.55], [cx10, cy10 - d * S], [px + pw, cy10 - d * S + Math.abs(px + pw - cx10) * 0.55]];
        else pts = [[cx10 - d * S * 0.4, py], [cx10 - d * S * 0.4, cy10 - d * S * 0.4], [px, cy10 - d * S * 0.4]];
        B.boldLine(pts, 'M', motif <= 1);
        if (motif === 2) B.boldLine(pts.map(function (p) { return [p[0], 2 * cy10 - p[1]]; }), 'M', false);
        if (motif === 3) {
          B.boldLine(pts.map(function (p) { return [2 * cx10 - p[0], p[1]]; }), 'M', false);
          B.boldLine(pts.map(function (p) { return [p[0], 2 * cy10 - p[1]]; }), 'M', false);
          B.boldLine(pts.map(function (p) { return [2 * cx10 - p[0], 2 * cy10 - p[1]]; }), 'M', false);
        }
      });

    } else { // unfolded-crane: seeded bilaterally symmetric complex crease pattern
      var n = rng.int(5, 7), half11 = 0.53 * S * mono, side11 = 2 * half11, cell = side11 / n;
      var x0 = px + pw / 2 - half11, y0 = py + ph / 2 - half11;
      var jit = {};
      function JP(ii, jj) {
        var mi = Math.min(ii, n - ii), key = mi + ',' + jj;
        if (!jit[key]) {
          var edge = (ii === 0 || ii === n || jj === 0 || jj === n);
          jit[key] = edge ? [0, 0] : [rng.range(-0.16, 0.16) * cell, rng.range(-0.16, 0.16) * cell];
        }
        var sgn = ii > n / 2 ? -1 : 1;
        return [x0 + ii * cell + sgn * jit[key][0], y0 + jj * cell + jit[key][1]];
      }
      var diag = {};
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
        var mi2 = Math.min(i, n - 1 - i), dkey = mi2 + ',' + j;
        if (diag[dkey] == null) diag[dkey] = rng() < 0.5 ? 0 : 1;
        var flip = i > (n - 1) / 2;
        var d = flip ? 1 - diag[dkey] : diag[dkey];
        var tl = JP(i, j), tr = JP(i + 1, j), br = JP(i + 1, j + 1), bl = JP(i, j + 1);
        var aSym = Math.min(i, n - 1 - i);
        if (d === 0) {
          B.facet([tl, tr, br], 2 * aSym + 3 * j, 0.78); B.facet([tl, br, bl], 2 * aSym + 3 * j + 2, 0.32);
          B.crease(tl, br, 'M');
        } else {
          B.facet([tl, tr, bl], 2 * aSym + 3 * j + 1, 0.7); B.facet([tr, br, bl], 2 * aSym + 3 * j + 3, 0.38);
          B.crease(tr, bl, 'M');
        }
      }
      for (j = 0; j <= n; j++) for (i = 0; i < n; i++) {
        var mx3 = Math.abs(x0 + (i + 0.5) * cell - (x0 + half11));
        B.crease(JP(i, j), JP(i + 1, j), (Math.round(mx3 / cell * 2) + j) % 2 ? 'V' : 'M');
      }
      for (i = 0; i <= n; i++) for (j = 0; j < n; j++) {
        var mx4 = Math.abs(x0 + i * cell - (x0 + half11));
        B.crease(JP(i, j), JP(i, j + 1), (Math.round(mx4 / cell * 2) + j) % 2 ? 'M' : 'V');
      }
      // long structural creases of a complex model, symmetric set
      var cx11 = x0 + half11, cy11 = y0 + half11, q1 = side11 / 4, x1 = x0 + side11, y1 = y0 + side11;
      var structural = [
        [[x0, y0], [x1, y1]], [[x1, y0], [x0, y1]],
        [[cx11, y0], [cx11, y1]], [[x0, cy11], [x1, cy11]],
        [[cx11, y0], [x1, cy11]], [[x1, cy11], [cx11, y1]],
        [[cx11, y1], [x0, cy11]], [[x0, cy11], [cx11, y0]],
        [[x0, y0], [cx11 + q1, cy11]], [[x1, y0], [cx11 - q1, cy11]],
        [[x0, y1], [cx11 + q1, cy11]], [[x1, y1], [cx11 - q1, cy11]],
        [[x0 + q1, y0], [cx11, cy11]], [[x1 - q1, y0], [cx11, cy11]],
        [[x0 + q1, y1], [cx11, cy11]], [[x1 - q1, y1], [cx11, cy11]]
      ];
      structural.forEach(function (sg, idx) { B.boldLine(sg, idx % 3 === 2 ? 'V' : 'M', false); });
      var dia11 = [[cx11, y0 + q1 * 0.7], [cx11 + q1 * 0.7, cy11], [cx11, y1 - q1 * 0.7], [cx11 - q1 * 0.7, cy11]];
      B.boldLine(dia11, 'M', true);
      pleatSurround(B, cx11, cy11, half11, n, rng, pw, ph, 2);
    }
  }

  /* ---------- facet colouring: adjacency-safe, area-balanced ---------- */
  function colourFacets(B, rng, lightAng) {
    var facets = B.facets, sh = B.sheet;
    facets.forEach(function (f, idx) {
      f.idx = idx;
      f.clip = clipPoly(f.pts, sh);
      f.area = Math.abs(polyArea(f.clip));
      var cx = 0, cy = 0;
      f.pts.forEach(function (p) { cx += p[0]; cy += p[1]; });
      cx /= f.pts.length; cy /= f.pts.length;
      f.cx = cx; f.cy = cy;
      var grad = 0.5 + 0.5 * ((cx - (sh.x + sh.w / 2)) * Math.cos(lightAng) + (cy - (sh.y + sh.h / 2)) * Math.sin(lightAng)) / (Math.max(sh.w, sh.h) / 2);
      f.target = clamp(f.t + (f.s - 0.5) * 0.8 + (grad - 0.5) * 0.45, 0, 4);
      if (!B.noAccent && rng() < 0.05) f.target = B.accent; // seeded accent facets
      f.jitter = rng() * 0.12;
      f.neighbours = [];
    });
    var edgeMap = {};
    facets.forEach(function (f) {
      for (var e = 0; e < f.pts.length; e++) {
        var k = segKey(f.pts[e], f.pts[(e + 1) % f.pts.length]);
        (edgeMap[k] = edgeMap[k] || []).push(f.idx);
      }
    });
    Object.keys(edgeMap).forEach(function (k) {
      var lst = edgeMap[k];
      for (var a = 0; a < lst.length; a++) for (var b = a + 1; b < lst.length; b++) {
        if (lst[a] !== lst[b]) { facets[lst[a]].neighbours.push(lst[b]); facets[lst[b]].neighbours.push(lst[a]); }
      }
    });
    var totalArea = facets.reduce(function (s, f) { return s + f.area; }, 0) || 1;
    var areaBy = [0, 0, 0, 0, 0];
    var order = facets.filter(function (f) { return f.area > 1; }).sort(function (a, b) { return b.area - a.area || a.idx - b.idx; });
    order.forEach(function (f) {
      var used = {};
      f.neighbours.forEach(function (ni) { if (facets[ni].colour != null) used[facets[ni].colour] = 1; });
      var best = 0, bestScore = 1e9;
      for (var c = 0; c < 5; c++) {
        var share = areaBy[c] / totalArea;
        var score = Math.abs(c - f.target) + 2.4 * Math.max(0, share - 0.2) + f.jitter * (c === Math.round(f.target) ? 0 : 1);
        if (used[c]) score += 100;
        if (score < bestScore) { bestScore = score; best = c; }
      }
      f.colour = best; areaBy[best] += f.area;
    });
    return order.length;
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f4efe4', '#1b1b1b', '#f2c230', '#d6432f', '#8c9aa6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    // palette sorted dark -> light; accent = most saturated
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var accentCol = cols.slice().sort(function (a, b) { return b.s - a.s; })[0];
    var accentRank = byL.indexOf(accentCol);
    var ink = byL[0].hex, paperLight = byL[4].hex;

    // seeded paper stock: Studio Paper / Obsidian / Chroma Field — sets speckle + shading depth
    var gPick = rng(), groundCol, paperName, shadeDepth, speckMul;
    if (gPick < 0.45) { groundCol = byL[4]; paperName = 'Studio Paper'; shadeDepth = 1.0; speckMul = 0.85; }
    else if (gPick < 0.75) { groundCol = byL[0]; paperName = 'Obsidian'; shadeDepth = 1.18; speckMul = 1.3; }
    else { groundCol = accentCol; paperName = 'Chroma Field'; shadeDepth = 0.92; speckMul = 1.05; }
    var ground = groundCol.hex;

    var phase = rng.int(0, 4), lightAng = rng() * TAU;
    var sheet = { x: 0, y: 0, w: W, h: H }; // the sheet is the whole frame, edge-to-edge

    var B = new Builder(sheet, phase, accentRank);
    B.noAccent = (fam.id === 'crane-base' || fam.id === 'unfolded-crane' || fam.id === 'mountain-valley');
    build(fam.id, B, rng, S);
    var facetCount = colourFacets(B, rng, lightAng);

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    /* ink grout under the facets: antialiased seams read as crease shadow, never as gaps */
    ctx.fillStyle = ink; ctx.fillRect(0, 0, W, H);

    /* facets: flat palette fill, fold-state shade, then a light-direction gradient for depth */
    var ldx = Math.cos(lightAng), ldy = Math.sin(lightAng);
    var hiCol = 'rgba(' + byL[4].rgb.join(',') + ',0.10)', loCol = 'rgba(' + byL[0].rgb.join(',') + ',0.13)';
    B.facets.forEach(function (f) {
      if (f.area <= 1 || f.colour == null) return;
      ctx.beginPath();
      f.clip.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.closePath();
      ctx.fillStyle = byL[f.colour].hex; ctx.fill();
      // fold shading overlay: facets turned from the light sit darker
      var shade = (0.5 - f.s) * 0.2 * shadeDepth;
      if (Math.abs(shade) > 0.012) {
        ctx.globalAlpha = Math.min(0.16, Math.abs(shade));
        ctx.fillStyle = shade > 0 ? ink : paperLight;
        ctx.fill(); ctx.globalAlpha = 1;
      }
      // gradient across the facet along the light direction (transparent at its centre,
      // so the pure palette colour still reads); skip slivers where it cannot show
      var bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      f.clip.forEach(function (p) { if (p[0] < bx0) bx0 = p[0]; if (p[0] > bx1) bx1 = p[0]; if (p[1] < by0) by0 = p[1]; if (p[1] > by1) by1 = p[1]; });
      var fr = Math.hypot(bx1 - bx0, by1 - by0) / 2;
      if (fr > S * 0.012) {
        var fcx = (bx0 + bx1) / 2, fcy = (by0 + by1) / 2;
        var grad = ctx.createLinearGradient(fcx - ldx * fr, fcy - ldy * fr, fcx + ldx * fr, fcy + ldy * fr);
        grad.addColorStop(0, hiCol); grad.addColorStop(0.5, 'rgba(0,0,0,0)'); grad.addColorStop(1, loCol);
        ctx.globalAlpha = Math.min(1, shadeDepth);
        ctx.fillStyle = grad; ctx.fill(); ctx.globalAlpha = 1;
      }
    });

    /* paper speckle across the whole frame; stock sets density and fibre colour */
    var nSpeck = Math.min(2600, Math.round(1100 * speckMul * (W * H) / (S * S)));
    for (i = 0; i < nSpeck; i++) {
      var sx = rng() * W, sy = rng() * H, sr = S * rng.range(0.0007, 0.0017);
      ctx.globalAlpha = rng.range(0.03, 0.09);
      ctx.fillStyle = paperName === 'Obsidian' ? (rng() < 0.75 ? paperLight : ink)
        : paperName === 'Chroma Field' ? (rng() < 0.5 ? accentCol.hex : ink)
        : (rng() < 0.6 ? ink : paperLight);
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* creases: valley dashed under mountain solid, each with a pale halo */
    var clipped = [];
    B.creases.forEach(function (cr) {
      var seg = clipSeg(cr.a, cr.b, sheet);
      if (!seg) return;
      var len = Math.hypot(seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]);
      if (len < 1.5) return;
      clipped.push({ a: seg[0], b: seg[1], type: cr.type, len: len });
    });
    var nMountain = clipped.filter(function (c) { return c.type === 'M'; }).length;
    var nValley = clipped.length - nMountain;
    function strokeCreases(type, bold) {
      var list = clipped.filter(function (c) { return c.type === type; });
      if (!list.length) return;
      var wLine = Math.max(1, S * (type === 'M' ? 0.0038 : 0.0026) * (bold ? 1.7 : 1));
      // halo
      ctx.beginPath();
      list.forEach(function (c) { ctx.moveTo(c.a[0], c.a[1]); ctx.lineTo(c.b[0], c.b[1]); });
      ctx.strokeStyle = paperLight; ctx.globalAlpha = 0.3; ctx.lineWidth = wLine * 2.2;
      ctx.setLineDash(type === 'V' ? [S * 0.016, S * 0.011] : []);
      ctx.stroke();
      ctx.beginPath();
      list.forEach(function (c) { ctx.moveTo(c.a[0], c.a[1]); ctx.lineTo(c.b[0], c.b[1]); });
      ctx.strokeStyle = ink; ctx.globalAlpha = type === 'M' ? 0.94 : 0.78; ctx.lineWidth = wLine;
      ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    strokeCreases('V', false);
    strokeCreases('M', false);

    /* bold structural lines (motif outlines / complex-model creases) */
    B.bold.forEach(function (bl) {
      var pts = bl.pts.slice();
      if (bl.close && pts.length > 2) pts.push(pts[0]);
      ctx.save();
      ctx.beginPath(); ctx.rect(sheet.x, sheet.y, sheet.w, sheet.h); ctx.clip();
      ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.strokeStyle = paperLight; ctx.globalAlpha = 0.32; ctx.lineWidth = Math.max(1.5, S * 0.012);
      ctx.setLineDash(bl.type === 'V' ? [S * 0.02, S * 0.013] : []);
      ctx.stroke();
      ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      ctx.strokeStyle = ink; ctx.globalAlpha = 0.95; ctx.lineWidth = Math.max(1.2, S * 0.0078);
      ctx.stroke();
      ctx.restore(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    });

    /* fold-direction ticks on a few long creases */
    var longCreases = clipped.filter(function (c) { return c.len > 0.09 * S; });
    var nTicks = Math.min(9, longCreases.length);
    for (i = 0; i < nTicks; i++) {
      var cr2 = longCreases[Math.floor(rng() * longCreases.length)];
      var mx = (cr2.a[0] + cr2.b[0]) / 2, my = (cr2.a[1] + cr2.b[1]) / 2;
      var dx = cr2.b[0] - cr2.a[0], dy = cr2.b[1] - cr2.a[1], dl = Math.hypot(dx, dy) || 1;
      var nx = -dy / dl, ny = dx / dl, ts = S * 0.011;
      var tipx = mx + nx * ts, tipy = my + ny * ts;
      ctx.beginPath();
      ctx.moveTo(tipx, tipy);
      ctx.lineTo(mx - dx / dl * ts * 0.7 - nx * ts * 0.25, my - dy / dl * ts * 0.7 - ny * ts * 0.25);
      ctx.lineTo(mx + dx / dl * ts * 0.7 - nx * ts * 0.25, my + dy / dl * ts * 0.7 - ny * ts * 0.25);
      ctx.closePath();
      ctx.fillStyle = ink; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
    }

    /* printer's colour key: small overlay on the artwork, bottom-right */
    var swW = S * 0.026, swH = Math.max(3, S * 0.015);
    var kx = W - S * 0.018 - swW * 5, ky = H - S * 0.018 - swH;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.28;
    ctx.fillRect(Math.round(kx) + S * 0.004, Math.round(ky) + S * 0.005, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    byL.forEach(function (c, q) { ctx.fillStyle = c.hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);
    ctx.globalAlpha = 1;

    ctx.restore();
    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));

    var folds = facetCount + ' Facets · ' + nMountain + ' Mountain · ' + nValley + ' Valley';
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Paper', value: paperName },
        { name: 'Folds', value: folds }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['crease'] = {
    id: 'crease', name: 'CREASE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
