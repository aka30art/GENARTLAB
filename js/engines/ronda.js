// RONDA — museum-gallery neo-Bauhaus disc poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 2 of 8 spun out of KAPSULA's Circular Lock family (KAPSULA and TOTEMA are unchanged).
// Pure flat screenprint geometry on Canvas 2D: exact discs, eccentric nested Bauhaus eyes tangent at a
// pole, mutually tangent disc clusters (solved circle-circle tangency), exact external-tangent hulls,
// one-sided tangent wedges, concave fillet bridges, extruded flat cylinders and long cast shadows,
// half-moon / crescent / gibbous terminator slices (circle + ellipse arcs) and eclipse clips, kissing
// disc grids. No gradients, blur, shadows, 3D shading or text. Edge-to-edge retrofit
// (18 Dec 2026): no plate margin; discs bleed to all canvas edges over a colour-blocked
// ground (base + two opposite corner blocks). A printer's colour key (every ink) is inset
// at bottom-right and a +/-2-level mono print grain is applied, so every colour stays present.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Bauhaus Eye [bauhaus-eye]     Tangent Lock [tangent-lock]   Cast Hull [cast-hull]
//   Solar Stack [solar-stack]     Lunar Phases [lunar-phases]   Orbit Cluster [orbit-cluster]
//   Disc Matrix [disc-matrix]
//   Eclipse Dial [eclipse-dial]   Ring Braid [ring-braid]
//   Sunburst Wheel [sunburst-wheel]   Bullseye Vault [bullseye-vault]
//   Planetary Gears [planetary-gears]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Geometry (real seeded parameters, e.g. "5 Tangent Discs · Eccentric Eye · Flush").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'bauhaus-eye', name: 'Bauhaus Eye', w: 5 },
    { id: 'tangent-lock', name: 'Tangent Lock', w: 5 },
    { id: 'cast-hull', name: 'Cast Hull', w: 5 },
    { id: 'solar-stack', name: 'Solar Stack', w: 5 },
    { id: 'lunar-phases', name: 'Lunar Phases', w: 5 },
    { id: 'orbit-cluster', name: 'Orbit Cluster', w: 5 },
    { id: 'disc-matrix', name: 'Disc Matrix', w: 5 },
    { id: 'eclipse-dial', name: 'Eclipse Dial', w: 5 },
    { id: 'ring-braid', name: 'Ring Braid', w: 5 },
    { id: 'sunburst-wheel', name: 'Sunburst Wheel', w: 5 },
    { id: 'bullseye-vault', name: 'Bullseye Vault', w: 5 },
    { id: 'planetary-gears', name: 'Planetary Gears', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function pickA(rng, a) { return a[Math.min(a.length - 1, Math.floor(rng() * a.length))]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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
  function uniqCols(palette) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    return cols;
  }

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground, chromaHex) {
    var cols = uniqCols(palette);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : ground === 'chroma' ? (cols.filter(function (c) { return c.hex === chromaHex; })[0] || byL[byL.length - 1]) : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var usage = new Map();
    inks.forEach(function (c) { usage.set(c, 0); });
    usage.set(G, 0);
    function find(h) { for (var i = 0; i < cols.length; i++) if (cols[i].hex === h) return cols[i]; return null; }
    function pick(excl, opts) {
      opts = opts || {};
      var ex = (excl || []).map(function (e) { return typeof e === 'string' ? find(e) : e; }).filter(Boolean);
      var pool = (opts.allowGround ? inks.concat([G]) : inks).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.concat([G]).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.slice();
      var best = null, bs = -1e9;
      pool.forEach(function (c) {
        var md = 255;
        ex.forEach(function (e) { md = Math.min(md, cdist(c.rgb, e.rgb)); });
        var s = Math.min(md, 70) / 70 * 2.2 - usage.get(c) * 0.55 + rng() * 0.9;
        if (s > bs) { bs = s; best = c; }
      });
      usage.set(best, usage.get(best) + 1);
      return best.hex;
    }
    return { cols: cols, G: G.hex, inks: inks, K: K.hex, pick: pick };
  }
  function chromaCandidate(palette) {
    var cols = uniqCols(palette);
    if (cols.length < 3) return null;
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; }), best = null, bv = 0;
    cols.forEach(function (c) {
      if (c === byL[0] || c === byL[byL.length - 1] || c.l < 55 || c.l > 225) return;
      var mx = Math.max.apply(null, c.rgb), mi = Math.min.apply(null, c.rgb), viv = mx ? (mx - mi) / mx * (mx / 255) : 0;
      var far = cols.filter(function (o) { return o !== c && cdist(o.rgb, c.rgb) >= 60; }).length;
      if (viv >= 0.45 && far >= 2 && viv > bv) { bv = viv; best = c; }
    });
    return best ? best.hex : null;
  }


  /* ---------- exact geometry primitives ---------- */
  function Prim(ctx) {
    var g = { ctx: ctx };
    g.rect = function (x, y, w, h, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.half = function (cx, cy, r, a0, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + PI); ctx.closePath(); ctx.fill(); };
    g.quarter = function (cx, cy, r, a0, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + HP); ctx.closePath(); ctx.fill(); };
    g.capsule = function (x, y, w, h, c) {
      if (w <= 0 || h <= 0) return; var r = Math.min(w, h) / 2; ctx.fillStyle = c; ctx.beginPath();
      if (w >= h) { ctx.arc(x + r, y + r, r, HP, 3 * HP); ctx.arc(x + w - r, y + r, r, -HP, HP); }
      else { ctx.arc(x + r, y + r, r, PI, 0); ctx.arc(x + r, y + h - r, r, 0, PI); }
      ctx.closePath(); ctx.fill();
    };
    g.clipRect = function (x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); };
    g.clipDisc = function (x, y, r) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); };
    g.unclip = function () { ctx.restore(); };
    // convex hull of two discs (exact external tangents)
    g.hullPath = function (x1, y1, r1, x2, y2, r2) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy);
      ctx.beginPath();
      if (d <= Math.abs(r1 - r2) + 1e-6) { var big = r1 >= r2; ctx.arc(big ? x1 : x2, big ? y1 : y2, Math.max(r1, r2), 0, TAU); return; }
      var th = Math.atan2(dy, dx), al = Math.acos((r1 - r2) / d);
      ctx.arc(x1, y1, r1, th + al, th + TAU - al, false);
      ctx.arc(x2, y2, r2, th - al, th + al, false);
      ctx.closePath();
    };
    g.hull = function (x1, y1, r1, x2, y2, r2, c) { ctx.fillStyle = c; g.hullPath(x1, y1, r1, x2, y2, r2); ctx.fill(); };
    // one-sided tangent wedge between two discs: centre line to one external tangent
    g.wedge = function (x1, y1, r1, x2, y2, r2, side, c) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos(clamp((r1 - r2) / d, -1, 1));
      var a = th + side * al;
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1);
      ctx.lineTo(x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
    };
    function shortArc(cx, cy, r, a0, a1) {
      var d = a1 - a0; while (d > PI) d -= TAU; while (d < -PI) d += TAU;
      ctx.arc(cx, cy, r, a0, a0 + d, d < 0);
    }
    // concave fillet bridge: fillet circles of radius f externally tangent to both discs
    g.bridge = function (x1, y1, r1, x2, y2, r2, f, c) {
      var dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), a = r1 + f, b = r2 + f;
      if (d >= a + b || d <= Math.abs(a - b)) return false;
      var ux = dx / d, uy = dy / d, nx = -uy, ny = ux, t = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - t * t));
      if (h <= f * 1.01) return false;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1);
      for (var s = 0; s < 2; s++) {
        var sg = s ? -1 : 1, fx = x1 + ux * t + nx * h * sg, fy = y1 + uy * t + ny * h * sg;
        var t1x = x1 + (fx - x1) * r1 / a, t1y = y1 + (fy - y1) * r1 / a, t2x = x2 + (fx - x2) * r2 / b, t2y = y2 + (fy - y2) * r2 / b;
        if (s === 0) { ctx.lineTo(t1x, t1y); shortArc(fx, fy, f, Math.atan2(t1y - fy, t1x - fx), Math.atan2(t2y - fy, t2x - fx)); ctx.lineTo(x2, y2); }
        else { ctx.lineTo(t2x, t2y); shortArc(fx, fy, f, Math.atan2(t2y - fy, t2x - fx), Math.atan2(t1y - fy, t1x - fx)); }
      }
      ctx.closePath(); ctx.fill();
      return true;
    };
    // lunar phase p in [0,1): 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter.
    // Terminator = exact half-ellipse with semi-axis r*|cos(2*pi*p)|.
    g.moon = function (cx, cy, r, p, M, D, style) {
      if (r <= 0.3) return;
      p = ((p % 1) + 1) % 1;
      if (style === 'eclipse') {
        g.disc(cx, cy, r, M);
        var del = 2 * r * Math.abs(1 - 2 * p), sg = p < 0.5 ? -1 : 1;
        if (del < 2 * r) { g.clipDisc(cx, cy, r); g.disc(cx + sg * del, cy, r * 1.002, D); g.unclip(); }
        return;
      }
      g.disc(cx, cy, r, D);
      var wax = p <= 0.5, q = wax ? p : 1 - p, e = r * Math.cos(q * TAU);
      if (q < 0.004) return;
      ctx.save();
      if (!wax) { ctx.translate(2 * cx, 0); ctx.scale(-1, 1); }
      ctx.fillStyle = M; ctx.beginPath();
      ctx.arc(cx, cy, r, -HP, HP, false);
      ctx.ellipse(cx, cy, Math.max(0.001, Math.abs(e)), r, 0, HP, -HP, e > 0);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    // crescent = disc minus an offset disc (exact, clipped; background never assumed)
    g.crescent = function (cx, cy, r, ox, oy, r2, c) {
      if (r <= 0.3) return;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
      ctx.fillStyle = c; ctx.beginPath(); ctx.rect(cx - r - 2, cy - r - 2, 2 * r + 4, 2 * r + 4);
      ctx.moveTo(cx + ox + r2, cy + oy); ctx.arc(cx + ox, cy + oy, r2, 0, TAU, true);
      ctx.fill('evenodd'); ctx.restore();
    };
    return g;
  }

  /* ---------- shared Bauhaus disc interiors ---------- */
  var KIND = { solid: 'Solid', rings: 'Ringed', eye: 'Eccentric Eye', split: 'Split-Half', quartered: 'Quartered', crescent: 'Crescent', target: 'Target' };
  function paintDisc(g, C, rng, kind, x, y, r, ex, hole) {
    var A = C.pick(ex), B = C.pick(ex.concat([A]), { allowGround: true }), a = rng.int(0, 7) * PI / 4, i, n, prev;
    if (kind === 'solid') { g.disc(x, y, r, A); if (rng() < 0.5) g.disc(x, y, r * 0.16, B); }
    else if (kind === 'rings' || kind === 'target') {
      n = kind === 'target' ? rng.int(4, 6) : rng.int(2, 3); prev = null;
      for (i = 0; i < n; i++) { prev = i === 0 ? A : C.pick(ex.slice(0, 1).concat([prev]), { allowGround: true }); g.disc(x, y, r * (1 - i / n), prev); }
    } else if (kind === 'eye') {
      var r2 = r * rng.range(0.52, 0.7), r3 = r2 * rng.range(0.34, 0.5), u = Math.cos(a), v = Math.sin(a);
      g.disc(x, y, r, A); g.disc(x + u * (r - r2), y + v * (r - r2), r2, B);
      g.disc(x + u * (r - r3 - (r - r2) * 0), y + v * (r - r3), r3, C.pick([B, hole], { allowGround: true }));
    } else if (kind === 'split') {
      g.half(x, y, r, a, A); g.half(x, y, r, a + PI, B);
      if (rng() < 0.55) g.disc(x, y, r * 0.3, C.pick([A, B], { allowGround: true }));
    } else if (kind === 'quartered') {
      for (i = 0; i < 4; i++) g.quarter(x, y, r, a + i * HP, i % 2 ? B : A);
    } else if (kind === 'crescent') {
      g.disc(x, y, r, A);
      var off = r * rng.range(0.28, 0.55);
      g.crescent(x, y, r, Math.cos(a) * off, Math.sin(a) * off, r * rng.range(0.82, 1), B);
    }
    return A;
  }

  /* ---------- layout helpers ---------- */
  function bbox(D) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    D.forEach(function (d) { x0 = Math.min(x0, d.x - d.r); y0 = Math.min(y0, d.y - d.r); x1 = Math.max(x1, d.x + d.r); y1 = Math.max(y1, d.y + d.r); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function fitScale(D, B, fill) { var b = bbox(D); return Math.min(B.w * fill / b.w, B.h * fill / b.h); }
  function coverage(D, B, fill) { var s = fitScale(D, B, fill), a = 0; D.forEach(function (d) { if (!d.ghost) a += d.r * d.r; }); return a * s * s * PI / (B.w * B.h); }
  function fitDiscs(D, B, fill) {
    var b = bbox(D), s = Math.min(B.w * fill / b.w, B.h * fill / b.h);
    var ox = B.x + (B.w - b.w * s) / 2 - b.x * s, oy = B.y + (B.h - b.h * s) / 2 - b.y * s;
    D.forEach(function (d) { d.x = d.x * s + ox; d.y = d.y * s + oy; d.r *= s; });
    return s;
  }
  // circle of radius r externally tangent to discs a and b (two solutions)
  function tangentTo2(a, b, r) {
    var A = a.r + r, Bb = b.r + r, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d > A + Bb || d < Math.abs(A - Bb) || d < 1e-9) return [];
    var t = (A * A - Bb * Bb + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - t * t)), ux = dx / d, uy = dy / d;
    return [{ x: a.x + ux * t - uy * h, y: a.y + uy * t + ux * h, r: r }, { x: a.x + ux * t + uy * h, y: a.y + uy * t - ux * h, r: r }];
  }
  // nested quarter arcs in the panel corners, as large as the free space allows (exact kiss + gap)
  function cornerArcs(g, C, rng, B, D, ex, gap, minR, nest) {
    var Sh = Math.min(B.w, B.h), n = 0;
    [[B.x, B.y, 0], [B.x + B.w, B.y, HP], [B.x + B.w, B.y + B.h, PI], [B.x, B.y + B.h, -HP]].forEach(function (k) {
      var rc = Sh / 2 - gap;
      D.forEach(function (d) { rc = Math.min(rc, Math.hypot(d.x - k[0], d.y - k[1]) - d.r - gap); });
      if (rc < minR) return;
      var prev = null, L = nest ? rng.int(2, 4) : 1;
      for (var i = 0; i < L; i++) { prev = C.pick(ex.concat(prev ? [prev] : [])); g.quarter(k[0], k[1], rc * (1 - i / L), k[2], prev); }
      n++;
    });
    return n;
  }
  function backdropSplit(g, C, rng, B, P0, land) {
    // offset checker cross: P1 in opposite quadrants, so every edge varies
    var P1 = C.pick([P0].concat(C._gf || [])), fx = rng.range(0.42, 0.62), fy = rng.range(0.42, 0.62);
    var sx = Math.round(B.x + B.w * fx), sy = Math.round(B.y + B.h * fy);
    g.rect(sx, B.y, B.x + B.w - sx, sy - B.y, P1);
    g.rect(B.x, sy, sx - B.x, B.y + B.h - sy, P1);
    return P1;
  }
  function frame(ctx, B, rot) {
    ctx.save();
    if (rot) ctx.transform(0, -1, 1, 0, B.x, B.y + B.h); else ctx.translate(B.x, B.y);
    return rot ? { w: B.h, h: B.w } : { w: B.w, h: B.h };
  }
  function joinName(gap) { return gap ? 'Hairline' : 'Flush'; }


  /* Edge-to-edge ground (18 Dec 2026 retrofit): base colour plus two opposite
     corner colour-blocks, so the ground itself varies along every canvas edge
     and the motif bleeds over it. Block colours are the palette inks with the
     strongest contrast to the base (deterministic); flip/size are seeded. */
  function groundField(g, C, rng, B, P0) {
    g.rect(B.x, B.y, B.w, B.h, P0);
    var p0 = hexRgb(P0);
    var pool = C.cols.filter(function (c) { return c.hex !== P0; })
      .sort(function (a, b) { return cdist(b.rgb, p0) - cdist(a.rgb, p0); });
    if (!pool.length) return;
    var A = pool[0], Bc = pool[0], bs = -1;
    pool.forEach(function (c) {
      var s = Math.min(cdist(c.rgb, p0), cdist(c.rgb, A.rgb));
      if (s > bs) { bs = s; Bc = c; }
    });
    C._gf = [A.hex, Bc.hex]; // backdrop picks exclude these so a backdrop can never merge with a ground block at an edge
    var flip = rng() < 0.5, bw = B.w * rng.range(0.3, 0.44), bh = B.h * rng.range(0.3, 0.44);
    if (flip) { g.rect(B.x, B.y, bw, bh, A.hex); g.rect(B.x + B.w - bw, B.y + B.h - bh, bw, bh, Bc.hex); }
    else { g.rect(B.x + B.w - bw, B.y, bw, bh, A.hex); g.rect(B.x, B.y + B.h - bh, bw, bh, Bc.hex); }
  }

  /* ================= families ================= */

  // 1. Bauhaus Eye: eccentric nested discs tangent at one pole, corner arcs or twin companion eyes
  function nestedEye(g, C, rng, x, y, R, L, mode, a, ex, gutter) {
    var u = Math.cos(a), v = Math.sin(a), prev = null, core = rng.range(0.16, 0.3);
    for (var i = 0; i < L; i++) {
      var r = R * (1 - (1 - core) * i / (L - 1)), off = mode === 'Concentric' ? 0 : (R - r) * (mode === 'Pole-Tangent' ? 1 : 0.5);
      if (gutter && i > 0) g.disc(x + u * off, y + v * off, r + gutter, ex[0]);
      prev = C.pick(ex.concat(prev ? [prev] : []), { allowGround: i > 0 });
      g.disc(x + u * off, y + v * off, r, prev);
    }
  }
  function famEye(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ratio = L / Sh;
    var n = clamp(Math.round(ratio + rng.range(-0.35, 0.35)), 1, 3);
    if (n === 1 && ratio > 1.15 && rng() < 0.4) n = 2;
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.008));
    var R = Math.min(Sh * 0.5 * rng.range(0.86, 0.95), (L * 0.97 - (n - 1) * gap) / (2 * n));
    var split = rng() < 0.6, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0;
    var span = n * 2 * R + (n - 1) * gap, s0 = (L - span) / 2 + R, D = [];
    for (var i = 0; i < n; i++) { var p = s0 + i * (2 * R + gap); D.push(land ? { x: B.x + p, y: B.y + B.h / 2, r: R } : { x: B.x + B.w / 2, y: B.y + p, r: R }); }
    var arcs = cornerArcs(g, C, rng, B, D, [P0, P1], Math.max(gap, hair * 2), Sh * 0.07, rng() < 0.6);
    var Lv = rng.int(3, 6), mode = pickA(rng, ['Pole-Tangent', 'Pole-Tangent', 'Offset', 'Concentric']), a = rng.int(0, 7) * PI / 4, mirror = rng() < 0.5;
    var gut = rng() < 0.35 ? hair : 0;
    D.forEach(function (d, k) { nestedEye(g, C, rng, d.x, d.y, d.r, Lv, mode, mirror && k % 2 ? PI - a : a, [P0, P1], gut); });
    return (n > 1 ? n + ' Twin Eyes' : 'Monumental Eye') + ' · ' + Lv + '-Ring ' + mode + ' · ' + (arcs ? arcs + ' Corner Arcs' : joinName(gap));
  }

  // 2. Tangent Lock: 3-9 mutually tangent discs solved by circle-circle tangency
  function lockCluster(rng, n, land) {
    var steps = [1, 0.86, 0.72, 0.62, 0.52, 0.44, 0.36], radii = [], i;
    for (i = 0; i < n; i++) radii.push(i === 0 ? 1 : pickA(rng, steps.slice(1)) * rng.range(0.94, 1.06));
    var D = [{ x: 0, y: 0, r: radii[0] }], a0 = land ? 0 : HP;
    D.push({ x: Math.cos(a0) * (radii[0] + radii[1]), y: Math.sin(a0) * (radii[0] + radii[1]), r: radii[1] });
    return { D: D, radii: radii };
  }
  function famLock(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, n = rng.int(3, 9), best = null, bc = -1, t, i;
    for (t = 0; t < 4; t++) {
      var L = lockCluster(rng, n, land), D = L.D;
      for (i = 2; i < n; i++) {
        var cand = null, cs = -1;
        for (var a = 0; a < D.length; a++) for (var b = a + 1; b < D.length; b++) tangentTo2(D[a], D[b], L.radii[i]).forEach(function (c) {
          for (var k = 0; k < D.length; k++) if (Math.hypot(D[k].x - c.x, D[k].y - c.y) < D[k].r + c.r - 1e-6) return;
          var sc = coverage(D.concat([c]), B, 0.94) * (1 + rng() * 0.12);
          if (sc > cs) { cs = sc; cand = c; }
        });
        if (!cand) break;
        D.push(cand);
      }
      var cv = coverage(D, B, 0.94);
      if (cv > bc) { bc = cv; best = D; }
    }
    fitDiscs(best, B, 0.94);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.006)), Sh = Math.min(B.w, B.h);
    var split = rng() < 0.55, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0;
    var arcs = cornerArcs(g, C, rng, B, best, [P0, P1], Math.max(gap, hair * 2), Sh * 0.08, rng() < 0.5);
    var order = best.map(function (d, k) { return k; }).sort(function (x, y) { return best[y].r - best[x].r; }), heroK = pickA(rng, ['eye', 'target', 'rings']);
    var kinds = ['split', 'rings', 'eye', 'quartered', 'split', 'crescent', 'solid'], cnt = {};
    order.forEach(function (k, j) {
      var d = best[k], kind = j === 0 ? heroK : pickA(rng, kinds);
      cnt[kind] = 1;
      paintDisc(g, C, rng, kind, d.x, d.y, d.r - gap / 2, [P0, P1], P0);
    });
    return best.length + ' Tangent Discs · ' + KIND[heroK] + ' Hero · ' + joinName(gap) + (arcs ? ' · ' + arcs + ' Corner Arcs' : '');
  }

  // 3. Cast Hull: discs linked by exact external-tangent hulls, wedges, fillet bridges, cylinders, long shadows
  function famHull(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, ratio = Math.max(B.w, B.h) / Math.min(B.w, B.h), n = clamp(Math.round(2 + ratio * rng.range(0.6, 1.4)), 2, 5);
    var shadow = pickA(rng, ['Long Shadow', 'Cylinder', 'Long Shadow', 'Flat']), sa = pickA(rng, [PI / 4, 3 * PI / 4]) + (land ? 0 : 0);
    var best = null, bc = -1, t, i;
    for (t = 0; t < 6; t++) {
      var D = [], p = 0, z = 0, sg = rng() < 0.5 ? 1 : -1, r0 = 1;
      for (i = 0; i < n; i++) {
        var r = i === 0 ? 1 : pickA(rng, [0.32, 0.42, 0.55, 0.7, 0.85, 1]);
        if (i > 0) { var prev = D[i - 1], dist = (prev.r + r) * rng.range(1.25, 2.1), ang = sg * rng.range(0.15, 0.85); sg = -sg; p += Math.cos(ang) * dist; z += Math.sin(ang) * dist; }
        D.push(land ? { x: p, y: z, r: r } : { x: z, y: p, r: r });
      }
      var ok = true;
      for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (Math.hypot(D[i].x - D[j].x, D[i].y - D[j].y) < D[i].r + D[j].r + 0.12) ok = false;
      if (!ok) continue;
      var all = D.slice();
      if (shadow === 'Cylinder') D.forEach(function (d) { all.push({ x: d.x + Math.cos(sa) * d.r * 0.5, y: d.y + Math.sin(sa) * d.r * 0.5, r: d.r, ghost: 1 }); });
      var cv = coverage(all, B, 0.9);
      if (cv > bc) { bc = cv; best = all; }
    }
    if (!best) { best = [{ x: 0, y: 0, r: 1 }, land ? { x: 2.2, y: 0.5, r: 0.5 } : { x: 0.5, y: 2.2, r: 0.5 }]; n = 2; }
    fitDiscs(best, B, 0.9);
    var D2 = best.filter(function (d) { return !d.ghost; }), Sh = Math.min(B.w, B.h), far = (B.w + B.h) * 2;
    var split = rng() < 0.45, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0;
    var SH = C.pick([P0, P1].concat(C._gf || [])); // shadow must not merge with a ground block at an edge
    if (shadow === 'Long Shadow') D2.forEach(function (d) { g.hull(d.x, d.y, d.r, d.x + Math.cos(sa) * far, d.y + Math.sin(sa) * far, d.r, SH); });
    var links = {}, linkCol = C.pick([P0, P1, SH]);
    for (i = 0; i + 1 < D2.length; i++) {
      var a = D2[i], b = D2[i + 1], lk = pickA(rng, ['Tube', 'Wedge', 'Bridge', 'Tube']);
      if (lk === 'Bridge' && !g.bridge(a.x, a.y, a.r, b.x, b.y, b.r, Math.min(a.r, b.r) * rng.range(0.5, 1.1), linkCol)) lk = 'Tube';
      if (lk === 'Tube') { var k = rng.range(0.55, 1); g.hull(a.x, a.y, a.r * k, b.x, b.y, b.r * k, linkCol); }
      if (lk === 'Wedge') { g.wedge(a.x, a.y, a.r, b.x, b.y, b.r, rng() < 0.5 ? 1 : -1, linkCol); }
      links[lk] = 1;
    }
    var ex = [P0, P1];
    D2.forEach(function (d) {
      if (shadow === 'Cylinder') {
        var bx = d.x + Math.cos(sa) * d.r * 0.5, by = d.y + Math.sin(sa) * d.r * 0.5, side = C.pick(ex.concat([linkCol]));
        g.hull(d.x, d.y, d.r, bx, by, d.r, side);
        var seam = Math.max(hair, d.r * 0.04);
        g.hull(d.x, d.y, d.r + seam, d.x + Math.cos(sa) * seam, d.y + Math.sin(sa) * seam, d.r + seam, C.pick([side].concat(ex)));
        paintDisc(g, C, rng, pickA(rng, ['eye', 'rings', 'split', 'solid']), d.x, d.y, d.r, ex.concat([side]), P0);
      } else paintDisc(g, C, rng, pickA(rng, ['eye', 'rings', 'split', 'solid', 'quartered', 'target']), d.x, d.y, d.r, ex.concat([linkCol]), P0);
    });
    return D2.length + ' Orbs · ' + Object.keys(links).join('/') + ' Links · ' + shadow;
  }

  // 4. Solar Stack: spine of graduated tangent discs, bowls and domes with kissing flank half-discs
  function famStack(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), ctx = g.ctx; groundField(g, C, rng, B, P0);
    var rot = B.w > B.h * 1.02, F = frame(ctx, B, rot);
    ctx.beginPath(); ctx.rect(0, 0, F.w, F.h); ctx.clip();
    var horizon = rng() < 0.6, P1 = P0;
    if (horizon) { P1 = C.pick([P0].concat(C._gf || [])); g.rect(Math.round(F.w * 0.3), Math.round(F.h * rng.range(0.55, 0.72)), F.w, F.h, P1); }
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007));
    var profile = pickA(rng, ['Ascending', 'Waisted', 'Pulse', 'Ascending']), rho = rng.range(0.84, 0.94), wcap = rng.range(0.5, 0.66), items, k, n, i, sum, dmax;
    var TY = ['disc', 'disc', 'bowl', 'dome', 'disc', 'cradle'];
    for (n = 4; n <= 18; n++) {
      items = [];
      for (i = 0; i < n; i++) {
        var t = n > 1 ? i / (n - 1) : 0, d = profile === 'Ascending' ? Math.pow(rho, i) : profile === 'Waisted' ? 1 - 0.45 * Math.sin(t * PI) : (i % 2 ? 0.62 : 1);
        var ty = i === 0 ? pickA(rng, ['bowl', 'dome', 'disc']) : pickA(rng, TY);
        if (items.length && items[i - 1].ty === ty && ty !== 'disc') ty = 'disc';
        items.push({ ty: ty, d: d, h: ty === 'disc' ? d : ty === 'cradle' ? d * 0.94 : d / 2 });
      }
      sum = 0; dmax = 0; items.forEach(function (it) { sum += it.h; dmax = Math.max(dmax, it.d); });
      k = (F.h - gap * (n - 1)) / sum;
      if (dmax * k <= F.w * wcap) break;
    }
    var plinth = 0;
    if (dmax * k > F.w * wcap) { k = F.w * wcap / dmax; plinth = F.h - gap * n - sum * k; }
    var y = F.h, cx = F.w / 2, prevC = null, flank = [], ex = [P0, P1];
    if (plinth > 0) { var pc = C.pick(ex); g.rect(cx - dmax * k * 0.5, y - plinth, dmax * k, plinth, pc); y -= plinth + gap; prevC = pc; }
    items.forEach(function (it) {
      var d = it.d * k, h = it.h * k, r = d / 2, A = C.pick(ex.concat(prevC ? [prevC] : [])), Bc = C.pick(ex.concat([A]), { allowGround: true }), v = rng();
      if (it.ty === 'disc') {
        var cy = y - r;
        if (v < 0.3) { g.half(cx, cy, r, PI, A); g.half(cx, cy, r, 0, Bc); }
        else if (v < 0.6) { g.disc(cx, cy, r, A); g.disc(cx, cy - r * 0.42, r * 0.58, Bc); g.disc(cx, cy - r * 0.42 - r * 0.29, r * 0.29, A); }
        else if (v < 0.85) { g.disc(cx, cy, r, A); g.disc(cx, cy, r * 0.6, Bc); g.disc(cx, cy, r * 0.28, A); }
        else g.disc(cx, cy, r, A);
        flank.push({ y: cy, r: r });
      } else if (it.ty === 'bowl') {
        g.half(cx, y - h, r, 0, A); if (v < 0.6) g.half(cx, y - h, r * 0.55, 0, Bc);
        flank.push({ y: y - h * 0.5, r: r * 0.86 });
      } else if (it.ty === 'dome') {
        g.half(cx, y, r, PI, A); if (v < 0.6) g.half(cx, y, r * 0.5, PI, Bc); else g.disc(cx, y - r * 0.5, r * 0.22, Bc);
        flank.push({ y: y - h * 0.5, r: r * 0.86 });
      } else {
        // cradle: bowl with an exact concentric disc resting in it (hairline seam)
        var rc = h - r, sea = Math.max(hair, r * 0.05);
        g.half(cx, y - r, r, 0, A); g.half(cx, y - r, r - sea * 0 , 0, A); g.disc(cx, y - r, Math.min(rc, r - sea * 2), Bc);
        flank.push({ y: y - r, r: r });
      }
      prevC = A; y -= h + gap;
    });
    // flank half-discs on the panel sides, each kissing its spine element (+ gap) and never overlapping its neighbour
    var nfl = 0, side = rng() < 0.5 ? 'Alternating' : 'Paired', lastL = -1e9, lastLR = 0, lastR = -1e9, lastRR = 0, fc = C.pick(ex);
    flank.forEach(function (f, j) {
      var rf = F.w / 2 - f.r - Math.max(gap, hair * 2);
      if (rf < F.w * 0.06) return;
      var sides = side === 'Paired' ? [0, 1] : [j % 2];
      sides.forEach(function (s) {
        var ly = s ? lastR : lastL, lr = s ? lastRR : lastLR, r2 = Math.min(rf, (Math.abs(f.y - ly) - lr) * 0.72, F.h * 0.3); // capped + spaced so ground reads between flank arcs at the edge
        if (r2 < F.w * 0.06) return;
        fc = C.pick(ex.concat([fc]));
        g.half(s ? F.w : 0, f.y, r2, s ? HP : -HP, fc);
        if (rng() < 0.5) g.half(s ? F.w : 0, f.y, r2 * 0.5, s ? HP : -HP, C.pick(ex.concat([fc]), { allowGround: true }));
        if (s) { lastR = f.y; lastRR = r2; } else { lastL = f.y; lastLR = r2; }
        nfl++;
      });
    });
    ctx.restore();
    return items.length + '-Element ' + profile + ' Spine · ' + joinName(gap) + (nfl ? ' · ' + nfl + ' Flank Arcs' : '');
  }

  // 5. Lunar Phases: terminator / eclipse sequences in grids, rows and kissing orbit rings
  function famLunar(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ratio = L / Sh;
    var style = rng() < 0.6 ? 'terminator' : 'eclipse', M = C.pick([P0]), Dk = C.pick([P0, M], { allowGround: true });
    var lay = ratio < 1.3 && rng() < 0.45 ? 'Orbit Ring' : 'Grid', cnt = 0, i, desc;
    if (lay === 'Orbit Ring') {
      var N = rng.int(8, 14), sn = Math.sin(PI / N), Rmax = Sh * 0.47, Rr = Rmax / (1 + sn), rm = Rr * sn, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
      var gap = Math.max(hair, Math.round(S * 0.004));
      var Rc = Rr - rm - gap * 3, big = C.pick([P0, M, Dk]);
      cornerArcs(g, C, rng, B, [{ x: cx, y: cy, r: Rr + rm }], [P0], gap * 2, Sh * 0.06, true);
      g.moon(cx, cy, Rc, rng.range(0.1, 0.4), C.pick([P0, big]), big, style === 'eclipse' ? 'terminator' : 'eclipse');
      var a0 = -HP;
      for (i = 0; i < N; i++) { var a = a0 + i * TAU / N; g.moon(cx + Math.cos(a) * Rr, cy + Math.sin(a) * Rr, rm - gap / 2, i / N, M, Dk, style); cnt++; }
      desc = N + '-Moon Kissing Orbit';
    } else {
      var ns = ratio >= 1.6 ? rng.int(1, 2) : rng.int(3, 4), nl = Math.max(1, Math.round(ns * ratio));
      var cols = land ? nl : ns, rows = land ? ns : nl, xs = [], ys = [];
      for (i = 0; i <= cols; i++) xs.push(Math.round(B.x + i * B.w / cols));
      for (i = 0; i <= rows; i++) ys.push(Math.round(B.y + i * B.h / rows));
      var bgMode = pickA(rng, ['Checker', 'Bands', 'Plain']), P1 = C.pick([P0, M].concat(C._gf || [])), fill = rng() < 0.5 ? 1 : rng.range(0.78, 0.9), total = cols * rows, cyc = rng() < 0.5 ? 1 : 0.5;
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var idx = land ? r * cols + c : c * rows + r, bgc = bgMode === 'Checker' ? ((r + c) % 2 ? P1 : P0) : bgMode === 'Bands' ? ((land ? r : c) % 2 ? P1 : P0) : P0;
        if (bgc !== P0) { var cg2 = Math.min(xs[c + 1] - xs[c], ys[r + 1] - ys[r]) * 0.07; g.rect(xs[c] + cg2, ys[r] + cg2, xs[c + 1] - xs[c] - 2 * cg2, ys[r + 1] - ys[r] - 2 * cg2, bgc); } // mosaic cells inset; base cells transparent, colour-blocked ground shows through
        var cw = xs[c + 1] - xs[c], ch = ys[r + 1] - ys[r], rad = Math.min(cw, ch) / 2 * fill - (fill === 1 ? 0 : 0);
        var mm = bgc === M ? C.pick([bgc, Dk]) : M, dd = bgc === Dk ? C.pick([bgc, mm], { allowGround: true }) : Dk;
        g.moon(xs[c] + cw / 2, ys[r] + ch / 2, rad, (idx + 0.5) / total * cyc + (cyc < 1 ? 0.25 : 0), mm, dd, style);
        cnt++;
      }
      desc = cols + '×' + rows + ' ' + (fill === 1 ? 'Kissing ' : '') + 'Phase Grid · ' + bgMode;
    }
    return cnt + ' ' + (style === 'terminator' ? 'Terminator' : 'Eclipse') + ' Phases · ' + desc;
  }

  // 6. Orbit Cluster: monumental primary + 3-7 externally tangent (or tethered) satellites of stepped radii
  function famOrbit(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, mode = rng() < 0.55 ? 'Kissing' : 'Tethered', ns = rng.int(3, 7), best = null, bc = -1, t, i;
    for (t = 0; t < 14; t++) {
      var r0 = rng.range(0.42, 0.7), rho = rng.range(0.66, 0.86), D = [{ x: 0, y: 0, r: 1, k: 'P' }], ang = rng.int(0, 23) * PI / 12, prev = null;
      for (i = 0; i < ns; i++) {
        var r = r0 * Math.pow(rho, i), tl = mode === 'Tethered' ? rng.range(0.15, 0.6) : 0, dd = 1 + r + tl;
        if (prev) {
          var cosF = clamp((prev.dd * prev.dd + dd * dd - Math.pow(prev.r + r + (mode === 'Kissing' ? 0 : 0.12), 2)) / (2 * prev.dd * dd), -1, 1);
          ang += Math.acos(cosF) + (mode === 'Kissing' && rng() < 0.7 ? 0 : rng.range(0.05, 0.6));
        }
        var s = { x: Math.cos(ang) * dd, y: Math.sin(ang) * dd, r: r, dd: dd, tl: tl, a: ang };
        var bad = false;
        for (var k = 1; k < D.length; k++) if (Math.hypot(D[k].x - s.x, D[k].y - s.y) < D[k].r + s.r - 1e-6) bad = true;
        if (bad) break;
        D.push(s); prev = s;
      }
      if (D.length < 4) continue;
      var cv = coverage(D, B, 0.92) * (1 + rng() * 0.1);
      if (cv > bc) { bc = cv; best = D; }
    }
    if (!best) best = [{ x: 0, y: 0, r: 1 }, { x: 1.5, y: 0, r: 0.5, tl: 0 }, { x: -1.4, y: 0, r: 0.4, tl: 0 }, { x: 0, y: 1.3, r: 0.3, tl: 0 }];
    var sc = fitDiscs(best, B, 0.84), Sh = Math.min(B.w, B.h), gap = mode === 'Kissing' && rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.006));
    var split = rng() < 0.5, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0, ex = [P0, P1];
    var arcs = cornerArcs(g, C, rng, B, best, ex, Math.max(gap, hair * 2), Sh * 0.07, rng() < 0.5);
    var P = best[0], link = mode === 'Tethered' ? pickA(rng, ['Radial Bands', 'Hull Tubes']) : pickA(rng, ['Halo Band', 'Tangent Rays', 'Pure Kiss']), lc = C.pick(ex);
    best.slice(1).forEach(function (s) {
      if (link === 'Radial Bands') {
        var w = s.r * rng.range(0.35, 0.6), ux = (s.x - P.x), uy = (s.y - P.y), d = Math.hypot(ux, uy); ux /= d; uy /= d;
        g.ctx.fillStyle = lc; g.ctx.beginPath(); g.ctx.moveTo(P.x - uy * w / 2, P.y + ux * w / 2); g.ctx.lineTo(s.x - uy * w / 2, s.y + ux * w / 2); g.ctx.lineTo(s.x + uy * w / 2, s.y - ux * w / 2); g.ctx.lineTo(P.x + uy * w / 2, P.y - ux * w / 2); g.ctx.closePath(); g.ctx.fill();
      } else if (link === 'Hull Tubes') g.hull(P.x, P.y, P.r * 0.55, s.x, s.y, s.r * 0.8, lc);
      else if (link === 'Tangent Rays') g.wedge(P.x, P.y, P.r, s.x, s.y, s.r, rng() < 0.5 ? 1 : -1, lc);
    });
    if (link === 'Halo Band') { var hw = Math.min.apply(null, best.slice(1).map(function (s) { return s.r; })) * 0.6; g.disc(P.x, P.y, P.r + hw, lc); g.disc(P.x, P.y, P.r + Math.max(hair, gap), C.pick([lc].concat(ex)) === lc ? P0 : P1 === lc ? P0 : P1); }
    paintDisc(g, C, rng, pickA(rng, ['eye', 'target', 'rings', 'split']), P.x, P.y, P.r - gap / 2, ex.concat([lc]), P0);
    best.slice(1).forEach(function (s) { paintDisc(g, C, rng, pickA(rng, ['solid', 'eye', 'split', 'rings', 'crescent', 'quartered']), s.x, s.y, s.r - gap / 2, ex.concat([lc]), P0); });
    return (best.length - 1) + ' ' + mode + ' Satellites · ' + link + ' · ' + joinName(gap) + (arcs ? ' · ' + arcs + ' Arcs' : '');
  }

  // 7. Disc Matrix: full-panel modular grid of kissing Bauhaus discs
  function famMatrix(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ns = rng.int(3, 6), nl = Math.max(ns, Math.round(ns * L / Sh));
    var cols = land ? nl : ns, rows = land ? ns : nl, xs = [], ys = [], i, r, c;
    for (i = 0; i <= cols; i++) xs.push(Math.round(B.x + i * B.w / cols));
    for (i = 0; i <= rows; i++) ys.push(Math.round(B.y + i * B.h / rows));
    var rhythm = pickA(rng, ['Diagonal Wave', 'Checker', 'Row Cadence', 'Radial', 'Scatter']);
    var motifs = ['quartered', 'split', 'rings', 'eye', 'crescent'], M = [], nm = rng.int(2, 4);
    var pool = motifs.slice(); for (i = 0; i < nm; i++) M.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
    var P1 = C.pick([P0].concat(C._gf || [])), cellBg = pickA(rng, ['Plain', 'Checker', 'Quarter Fill']), gap = rng() < 0.6 ? 0 : Math.max(1, hair);
    var A = C.pick([P0, P1]), Bc = C.pick([P0, P1, A], { allowGround: true }), occ = {}, big = 0;
    if (cols >= 3 && rows >= 3 && rng() < 0.55) {
      var br = rng.int(0, rows - 2), bcI = rng.int(0, cols - 2); occ[br + ',' + bcI] = occ[(br + 1) + ',' + bcI] = occ[br + ',' + (bcI + 1)] = occ[(br + 1) + ',' + (bcI + 1)] = 1;
      big = { r: br, c: bcI };
    }
    var ccx = (cols - 1) / 2, ccy = (rows - 1) / 2;
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      var x = xs[c], y = ys[r], w = xs[c + 1] - x, h = ys[r + 1] - y, chk = (r + c) % 2;
      var bg = cellBg === 'Checker' && chk ? P1 : P0;
      if (bg !== P0) g.rect(x, y, w, h, bg); // base cells transparent: colour-blocked ground shows through
      if (occ[r + ',' + c]) continue;
      var q = rhythm === 'Diagonal Wave' ? (r + c) : rhythm === 'Checker' ? chk : rhythm === 'Row Cadence' ? r : rhythm === 'Radial' ? Math.round(Math.hypot(c - ccx, r - ccy)) : rng.int(0, 7);
      var kind = M[q % M.length], rot = (rhythm === 'Scatter' ? rng.int(0, 3) : (r + c * 2) % 4) * HP + (rng() < 0.15 ? PI / 4 : 0);
      var cx = x + w / 2, cy = y + h / 2, rad = Math.min(w, h) / 2 - gap / 2, a2 = bg === A ? Bc : A, b2 = bg === Bc || a2 === Bc ? C.pick([bg, a2], { allowGround: true }) : Bc;
      if (cellBg === 'Quarter Fill' && chk) g.quarter(x + (rot % PI < 0.1 ? 0 : w), y + h, Math.min(w, h), rot % PI < 0.1 ? -HP : PI, P1);
      if (kind === 'quartered') { for (i = 0; i < 4; i++) g.quarter(cx, cy, rad, rot + i * HP, i % 2 ? b2 : a2); }
      else if (kind === 'split') { g.half(cx, cy, rad, rot, a2); g.half(cx, cy, rad, rot + PI, b2); }
      else if (kind === 'rings') { g.disc(cx, cy, rad, a2); g.disc(cx, cy, rad * 0.64, b2); g.disc(cx, cy, rad * 0.3, a2); }
      else if (kind === 'eye') { var u = Math.cos(rot + PI / 4), v = Math.sin(rot + PI / 4); g.disc(cx, cy, rad, a2); g.disc(cx + u * rad * 0.42, cy + v * rad * 0.42, rad * 0.58, b2); g.disc(cx + u * rad * 0.7, cy + v * rad * 0.7, rad * 0.3, bg === a2 ? b2 : a2); }
      else { g.disc(cx, cy, rad, a2); g.crescent(cx, cy, rad, Math.cos(rot) * rad * 0.45, Math.sin(rot) * rad * 0.45, rad * 0.92, b2); }
    }
    if (big) {
      var bx0 = xs[big.c], by0 = ys[big.r], bw = xs[big.c + 2] - bx0, bh = ys[big.r + 2] - by0;
      // hero eye sits directly on the colour-blocked ground
      nestedEye(g, C, rng, bx0 + bw / 2, by0 + bh / 2, Math.min(bw, bh) / 2 - gap / 2, rng.int(3, 5), 'Pole-Tangent', rng.int(0, 7) * PI / 4, [P0], 0);
    }
    return cols + '×' + rows + ' Kissing Grid · ' + rhythm + ' · ' + M.length + ' Motifs' + (big ? ' · Hero Eye' : '');
  }

  /* ================= 12-family expansion (min12 batch 2) ================= */
  function annulus(ctx, x, y, R, r, c) { if (R <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); if (r > 0.3) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU, true); } ctx.fill('evenodd'); }
  function wedgeArc(ctx, x, y, r, a0, a1, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a0, a1); ctx.closePath(); ctx.fill(); }
  function arcPill(ctx, x, y, rm, wdt, a0, a1, c) { ctx.strokeStyle = c; ctx.lineWidth = wdt; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, rm, a0, a1); ctx.stroke(); ctx.lineCap = 'butt'; }
  function radialPill(g, x, y, a, r0, r1, wdt, c) { var ctx = g.ctx; ctx.save(); ctx.translate(x, y); ctx.rotate(a); g.capsule(r0, -wdt / 2, r1 - r0, wdt, c); ctx.restore(); }
  function sideSlots(B, land, Sh, L) {
    // main disc centred on the leading square; companions in the remaining strip
    var main = land ? { x: B.x + Sh / 2, y: B.y + Sh / 2 } : { x: B.x + Sh / 2, y: B.y + Sh / 2 }, rest = L - Sh, rs = Math.min(rest * 0.42, Sh * 0.23), c = [];
    [0.27, 0.73].forEach(function (f) { c.push(land ? { x: B.x + Sh + rest / 2, y: B.y + Sh * f, r: rs } : { x: B.x + Sh * f, y: B.y + Sh + rest / 2, r: rs }); });
    return { main: main, comp: c };
  }

  // 8. Eclipse Dial — bezel dial with a radial capsule tick ring, an eclipse face and a tangent-hull pointer
  function dial(g, C, rng, x, y, R, ex, N, phase) {
    var A = C.pick(ex), F = C.pick(ex.concat([A]), { allowGround: true }), T = C.pick([F, A]), i;
    g.disc(x, y, R, A);
    for (i = 0; i < 4; i++) g.disc(x + Math.cos(i * HP) * R * 0.97, y + Math.sin(i * HP) * R * 0.97, R * 0.05, ex[0]);
    g.disc(x, y, R * 0.9, F);
    for (i = 0; i < N; i++) { var maj = i % (N / 4 | 0 || 1) === 0 || (N <= 12) || i % 3 === 0; radialPill(g, x, y, i * TAU / N - HP, R * (maj ? 0.66 : 0.73), R * 0.85, R * (maj ? 0.055 : 0.03), T); }
    var M = C.pick([F, T]), D = C.pick([F, M], { allowGround: true });
    g.disc(x, y, R * 0.6, C.pick([F, T, M], { allowGround: true }));
    g.moon(x, y, R * 0.52, phase, M, D, 'eclipse');
    var a = rng.int(0, 15) * TAU / 16 - HP, H = C.pick([M, D]);
    g.hull(x, y, R * 0.08, x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, R * 0.025, H);
    g.disc(x, y, R * 0.11, H); g.disc(x, y, R * 0.045, C.pick([H], { allowGround: true }));
  }
  function famDial(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ratio = L / Sh;
    var split = rng() < 0.5, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0, ex = [P0, P1];
    var N = pickA(rng, [12, 24, 36, 48]), phase = rng.range(0.12, 0.4), pname = phase < 0.22 ? 'Crescent' : phase < 0.32 ? 'Half' : 'Gibbous', nd = 1, arcs = 0;
    if (ratio > 1.32) {
      var sl = sideSlots(B, land, Sh, L);
      dial(g, C, rng, sl.main.x, sl.main.y, Sh * 0.47, ex, N, phase);
      sl.comp.forEach(function (c, k) { dial(g, C, rng, c.x, c.y, c.r, ex, N / 2 | 0, (phase + 0.3 * (k + 1)) % 1); nd++; });
    } else {
      var R = Sh * 0.47 * rng.range(0.92, 0.99), cx = B.x + B.w / 2, cy = B.y + B.h / 2;
      arcs = cornerArcs(g, C, rng, B, [{ x: cx, y: cy, r: R }], ex, Math.max(hair * 2, S * 0.008), Sh * 0.05, rng() < 0.6);
      dial(g, C, rng, cx, cy, R, ex, N, phase);
    }
    return (nd > 1 ? '1+' + (nd - 1) + ' Sub-Dials' : 'Monumental Dial') + ' · ' + N + ' Ticks · ' + pname + ' Eclipse' + (arcs ? ' · ' + arcs + ' Corner Arcs' : ' · Hull Pointer');
  }

  // 9. Ring Braid — interlocking annuli in Olympic rows with strict alternating over/under knockouts
  function famBraid(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var ctx = g.ctx, land = B.w >= B.h, F = frame(ctx, B, !land), L = F.w, Sh = F.h, i, j;
    var rows = L / Sh < 2.1 ? 2 : (rng() < 0.5 ? 2 : 1), n1 = clamp(Math.round(L / Sh * (rows === 2 ? 2.2 : 2.6) + rng.range(-0.4, 0.4)), 2, 6);
    if (rows === 2 && n1 < 2) n1 = 2;
    var q = rng.range(1.62, 1.8), vq = 0.95;
    var Ro = Math.min(L * 0.95 / ((n1 - 1) * q + 2), Sh * 0.93 / (rows === 2 ? vq + 2 : 2)), t = Ro * rng.range(0.17, 0.25), d = Ro * q;
    var tw = (n1 - 1) * d + 2 * Ro, th = rows === 2 ? vq * Ro + 2 * Ro : 2 * Ro, x0 = (L - tw) / 2 + Ro, y0 = (Sh - th) / 2 + Ro;
    var R = [];
    for (i = 0; i < n1; i++) R.push({ x: x0 + i * d, y: y0 });
    if (rows === 2) for (i = 0; i < n1 - 1; i++) R.push({ x: x0 + d / 2 + i * d, y: y0 + vq * Ro });
    var style = pickA(rng, ['Solid Rings', 'Striped Rings', 'Cored Rings']), prev = null, gap = Math.max(hair * 1.5, t * 0.16);
    R.forEach(function (r) { prev = C.pick([P0, prev]); r.c = prev; r.c2 = C.pick([P0, prev], { allowGround: true }); });
    function drawRing(r) {
      annulus(ctx, r.x, r.y, Ro, Ro - t, r.c);
      if (style === 'Striped Rings') annulus(ctx, r.x, r.y, Ro - t * 0.38, Ro - t * 0.62, r.c2);
    }
    R.forEach(function (r) { if (style === 'Cored Rings') { g.disc(r.x, r.y, (Ro - t) * 0.34, r.c2); } drawRing(r); });
    var nx = 0, Rm = Ro - t / 2;
    for (i = 0; i < R.length; i++) for (j = i + 1; j < R.length; j++) {
      var a = R[i], b = R[j], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy);
      if (dd >= 2 * Rm || dd < 1e-6) continue;
      var h = Math.sqrt(Rm * Rm - dd * dd / 4), mx = a.x + dx / 2, my = a.y + dy / 2;
      [[mx - dy / dd * h, my + dx / dd * h, a], [mx + dy / dd * h, my - dx / dd * h, b]].forEach(function (pt, k) {
        var over = (i + j + k) % 2 ? a : b, rc = t * 0.95 + gap;
        g.clipDisc(pt[0], pt[1], rc);
        annulus(ctx, over.x, over.y, Ro + gap, Ro - t - gap, P0); drawRing(over);
        g.unclip(); nx++;
      });
    }
    ctx.restore();
    return R.length + ' Interlocked Rings · ' + rows + '-Row Braid · ' + nx + ' Over/Under Crossings · ' + style;
  }

  // 10. Sunburst Wheel — quarter-sliced exploded wheels of alternating ray sectors in phase-shifted concentric bands
  function wheel(g, C, rng, x, y, R, ex, e, chir) {
    var ctx = g.ctx, nb = rng.int(2, 4), hub = C.pick(ex), rays = 0;
    for (var q = 0; q < 4; q++) {
      var m = pickA(rng, [3, 4, 6]), a0 = q * HP + chir, ox = Math.cos(a0 + HP / 2) * e, oy = Math.sin(a0 + HP / 2) * e;
      var A = C.pick(ex), Bc = C.pick(ex.concat([A]), { allowGround: true });
      for (var b = 0; b < nb; b++) {
        var rb = (R - e) * (1 - b / (nb + 0.7)), sh = b % 2 ? 0.5 : 0, st = HP / m;
        ctx.save(); ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.arc(x + ox, y + oy, rb, a0, a0 + HP); ctx.closePath(); ctx.clip();
        for (var s = -1; s <= m; s++) wedgeArc(ctx, x + ox, y + oy, rb, a0 + (s + sh) * st, a0 + (s + sh + 1) * st, (s + 2) % 2 ? Bc : A);
        ctx.restore(); if (b === 0) rays += m;
      }
    }
    g.disc(x, y, R * 0.16, ex[0]); g.disc(x, y, R * 0.12, hub); g.disc(x, y, R * 0.05, C.pick([hub], { allowGround: true }));
    return { nb: nb, rays: rays };
  }
  function famSunburst(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, n = clamp(Math.round(L / Sh + rng.range(-0.2, 0.2)), 1, 3), i;
    var split = n === 1 && rng() < 0.5, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0, ex = [P0, P1];
    var cell = L / n, R = Math.min(cell, Sh) / 2 * rng.range(0.9, 0.97), e = Math.max(hair * 1.5, R * rng.range(0.025, 0.045)), info, rays = 0, arcs = 0;
    var D = [];
    for (i = 0; i < n; i++) { var p = cell * (i + 0.5); D.push(land ? { x: B.x + p, y: B.y + B.h / 2, r: R } : { x: B.x + B.w / 2, y: B.y + p, r: R }); }
    arcs = cornerArcs(g, C, rng, B, D, ex, Math.max(hair * 2, S * 0.008), Sh * 0.05, rng() < 0.5);
    D.forEach(function (d, k) { info = wheel(g, C, rng, d.x, d.y, d.r, ex, e, (k % 2 ? HP / 2 : 0) + (rng() < 0.3 ? HP / 4 : 0)); rays += info.rays; });
    return n + (n > 1 ? ' Wheels' : ' Wheel') + ' · Quarter-Sliced · ' + info.nb + ' Bands · ' + rays + ' Rays' + (arcs ? ' · ' + arcs + ' Corner Arcs' : '');
  }

  // 11. Bullseye Vault — concentric combination rings of round-capped arc pills around a bullseye core
  function vault(g, C, rng, x, y, R, ex, hair) {
    var ctx = g.ctx, nr = rng.int(3, 5), core = 0.26, band = R * (1 - core) / nr, segs = 0, i, k;
    var A = C.pick(ex); g.disc(x, y, R, A);
    g.disc(x, y, R - Math.max(hair * 2, band * 0.16), ex[0]);
    for (i = 0; i < nr; i++) {
      var rm = R - band * (i + 0.5) - band * 0.08, wdt = band * rng.range(0.5, 0.66), m = pickA(rng, [2, 3, 4, 5, 6, 8]), off = rng() * TAU, gp = Math.min(0.5, (wdt * 1.2 + band * 0.3) / rm), c1 = C.pick(ex), c2 = C.pick(ex.concat([c1]));
      for (k = 0; k < m; k++) { var a0 = off + k * TAU / m + gp / 2, a1 = off + (k + 1) * TAU / m - gp / 2; if (a1 - a0 > 0.08) { arcPill(ctx, x, y, rm, wdt, a0, a1, k % 2 ? c2 : c1); segs++; } }
      if (rng() < 0.5) { var ka = off; g.disc(x + Math.cos(ka) * rm, y + Math.sin(ka) * rm, wdt * 0.32, C.pick(ex.concat([c1, c2]), { allowGround: true })); }
    }
    var rc = R * core, prev = null, nt = rng.int(3, 5);
    for (i = 0; i < nt; i++) { prev = C.pick(ex.slice(0, 1).concat(prev ? [prev] : []), { allowGround: i > 0 }); g.disc(x, y, rc * (1 - i / nt), prev); }
    return { nr: nr, segs: segs };
  }
  function famVault(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ratio = L / Sh, info, segs = 0, nv = 1, arcs;
    var split = rng() < 0.45, P1 = split ? backdropSplit(g, C, rng, B, P0, land) : P0, ex = [P0, P1], D = [];
    if (ratio > 1.55) {
      var gap = Sh * 0.04, R2 = Math.min(Sh * 0.47, (L - gap) / 4 * 0.97); nv = 2;
      for (var i = 0; i < 2; i++) { var p = L / 2 + (i ? 1 : -1) * (R2 + gap / 2); D.push(land ? { x: B.x + p, y: B.y + B.h / 2, r: R2 } : { x: B.x + B.w / 2, y: B.y + p, r: R2 }); }
    } else D.push({ x: B.x + B.w / 2, y: B.y + B.h / 2, r: Sh * 0.47 * rng.range(0.93, 0.99) });
    arcs = cornerArcs(g, C, rng, B, D, ex, Math.max(hair * 2, S * 0.008), Sh * 0.05, rng() < 0.6);
    D.forEach(function (d) { info = vault(g, C, rng, d.x, d.y, d.r, ex, hair); segs += info.segs; });
    return (nv > 1 ? 'Twin Vaults' : 'Vault') + ' · ' + info.nr + ' Combination Rings · ' + segs + ' Arc Pills · Bullseye Core' + (arcs ? ' · ' + arcs + ' Corner Arcs' : '');
  }

  // 12. Planetary Gears — lobed sun gear, meshing planets and an inward-toothed ring gear, with an idler train
  function gear(g, C, x, y, r, n, col, hub, core, P0, rot) {
    var tr = Math.PI * r / n * 0.48;
    g.disc(x, y, r - tr * 0.55, col);
    for (var i = 0; i < n; i++) { var a = rot + i * TAU / n; g.disc(x + Math.cos(a) * (r - tr * 0.6), y + Math.sin(a) * (r - tr * 0.6), tr, col); }
    g.disc(x, y, r * 0.5, hub); g.disc(x, y, r * 0.32, col); g.disc(x, y, r * 0.13, core);
    return tr;
  }
  function famGears(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w, ratio = L / Sh, i;
    var Ro = Sh * 0.47, lead = ratio > 1.3 ? Sh / 2 : L / 2, cx = land ? B.x + lead : B.x + B.w / 2, cy = land ? B.y + B.h / 2 : B.y + lead;
    var RC = C.pick([P0]), Ri = Ro * rng.range(0.8, 0.86), pitch = Ro * rng.range(0.1, 0.14);
    g.disc(cx, cy, Ro, RC); g.disc(cx, cy, Ri, P0);
    var nRi = Math.round(TAU * Ri / pitch), tr = Math.PI * Ri / nRi * 0.45;
    for (i = 0; i < nRi; i++) { var a = i * TAU / nRi; g.disc(cx + Math.cos(a) * Ri, cy + Math.sin(a) * Ri, tr, RC); }
    for (i = 0; i < 8; i++) { var b = i * TAU / 8 + PI / 8; g.disc(cx + Math.cos(b) * (Ri + Ro) / 2, cy + Math.sin(b) * (Ri + Ro) / 2, (Ro - Ri) * 0.2, C.pick([RC, P0], { allowGround: true })); }
    var ins = Ri - tr * 1.3, rs = ins * rng.range(0.3, 0.42), rp = (ins - rs) / 2, maxP = Math.floor(PI / Math.asin(rp / (rs + rp)) * 0.999), np = clamp(rng.int(3, 5), 3, maxP);
    var SC = C.pick([P0, RC]), PC = C.pick([P0, SC]), HB = C.pick([SC, PC], { allowGround: true }), rot0 = rng() * TAU;
    var ns = Math.max(6, Math.round(TAU * rs / pitch)), npt = Math.max(5, Math.round(TAU * rp / pitch));
    for (i = 0; i < np; i++) { var a2 = rot0 + i * TAU / np, d = rs + rp; gear(g, C, cx + Math.cos(a2) * d, cy + Math.sin(a2) * d, rp * 0.98, npt, i % 2 && np % 2 === 0 ? C.pick([P0, PC]) : PC, P0, HB, P0, a2 + PI / npt); }
    gear(g, C, cx, cy, rs, ns, SC, P0, HB, P0, rot0);
    var idl = 0;
    if (ratio > 1.3) {
      var px = land ? cx + Ro : cx, py = land ? cy : cy + Ro, rr = Ro, room = L - Sh, prevC = RC;
      while (room > Sh * 0.12 && idl < 4) {
        var r2 = Math.min(rr * rng.range(0.5, 0.72), room / 2 * 0.98, Sh * 0.42); if (r2 < Sh * 0.06) break;
        var gx = land ? px + r2 : (B.x + B.w / 2) + (idl % 2 ? 1 : -1) * Sh * 0.12, gy = land ? (B.y + B.h / 2) + (idl % 2 ? 1 : -1) * Sh * 0.12 : py + r2;
        if (land) { gx = px + Math.sqrt(Math.max(0, Math.pow(r2 + (idl ? rr : Ro), 2) - Math.pow(gy - (idl ? lastY : cy), 2))); }
        else { gy = py + Math.sqrt(Math.max(0, Math.pow(r2 + (idl ? rr : Ro), 2) - Math.pow(gx - (idl ? lastX : cx), 2))); }
        if (land) gx = (idl ? lastX : cx) + Math.sqrt(Math.max(0, Math.pow(r2 + (idl ? rr : Ro), 2) - Math.pow(gy - (idl ? lastY : cy), 2)));
        else gy = (idl ? lastY : cy) + Math.sqrt(Math.max(0, Math.pow(r2 + (idl ? rr : Ro), 2) - Math.pow(gx - (idl ? lastX : cx), 2)));
        if ((land ? gx + r2 : gy + r2) > (land ? B.x + B.w : B.y + B.h) + r2 * 0.3) break;
        prevC = C.pick([P0, prevC]);
        gear(g, C, gx, gy, r2, Math.max(6, Math.round(TAU * r2 / pitch)), prevC, P0, C.pick([prevC, P0]), P0, rng() * TAU);
        var lastX = gx, lastY = gy; rr = r2; px = land ? gx + r2 : gx; py = land ? gy : gy + r2; room = land ? B.x + B.w - px : B.y + B.h - py; idl++;
      }
    } else cornerArcs(g, C, rng, B, [{ x: cx, y: cy, r: Ro }], [P0], Math.max(hair * 2, S * 0.008), Sh * 0.05, rng() < 0.5);
    return 'Sun + ' + np + ' Planets · ' + nRi + '-Tooth Ring Gear' + (idl ? ' · ' + idl + '-Gear Idler Train' : ' · Corner Arcs');
  }

  var IMPL = {
    'bauhaus-eye': famEye, 'tangent-lock': famLock, 'cast-hull': famHull, 'solar-stack': famStack,
    'lunar-phases': famLunar, 'orbit-cluster': famOrbit, 'disc-matrix': famMatrix,
    'eclipse-dial': famDial, 'ring-braid': famBraid, 'sunburst-wheel': famSunburst, 'bullseye-vault': famVault, 'planetary-gears': famGears
  };

  /* ---------- print grain ---------- */
  var NOISE = null;
  function noiseTile() {
    if (NOISE) return NOISE;
    NOISE = new Int8Array(256 * 256);
    var s = 0x9e3779b9 | 0;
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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['ronda'] = {
    id: 'ronda',
    name: 'RONDA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f2ede3', '#1c1c1c', '#e63b2e', '#f2b705', '#1f5fa8'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.34 ? 'paper' : u < 0.64 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var g = Prim(ctx), m = Math.round(S * rng.range(0.06, 0.072)), hair = Math.max(1, Math.round(S * 0.0045));
      var Bx = { x: 0, y: 0, w: W, h: H }; // edge-to-edge: artwork bleeds to all canvas edges (18 Dec 2026 retrofit)
      ctx.save(); ctx.beginPath(); ctx.rect(Bx.x, Bx.y, Bx.w, Bx.h); ctx.clip();
      var structure = IMPL[fam.id](g, C, rng, Bx, S, hair);
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc in the bottom margin, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // key lists every palette colour incl. ground (no margin to carry it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - S * 0.03, kx = W - S * 0.03 - kr;
      for (var i = inks.length - 1; i >= 0; i--) { g.disc(kx, ky, kr, inks[i].hex); kx -= step; }
      g.rect(kx - step * 0.3 - S * 0.04, ky - Math.max(0.5, S * 0.0009), S * 0.04, Math.max(1, S * 0.0018), C.K);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: structure,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Plate' : ground === 'obsidian' ? 'Obsidian' : 'Chroma Plate' },
          { name: 'Geometry', value: structure }
        ]
      };
    }
  };
})();
