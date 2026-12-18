// SERPENTA — museum-gallery neo-Bauhaus serpent poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 3 of 8 spun out of KAPSULA's Serpent Chain family (KAPSULA, TOTEMA and RONDA are unchanged).
// Pure flat screenprint geometry on Canvas 2D: every serpent is an exact centreline of straight segments and
// circular arcs (turtle-built, 90°/180° grid bends, arc-and-straight waves solved analytically to fill the
// panel), stroked as a rounded tube with colour-blocked segments, tangent inset discs, split-half beads,
// concave-fillet waist joints (fillet circles tangent to the bead and to the tube wall), fused metaball disc
// chains (concave fillet bridges externally tangent to both discs), Bauhaus eye heads and cap terminals, and
// strict over/under ground-colour knockout crossings. No gradients, blur, shadows, 3D shading or text.
// Edge-to-edge retrofit (18 Dec 2026): no plate margin; serpents bleed to all canvas edges
// over a colour-blocked ground (base + two opposite corner blocks). A printer's colour key
// (every ink) is inset at bottom-right and a +/-2-level mono print grain is applied.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Metaball Spine [metaball-spine]   Fillet Ribbon [fillet-ribbon]   Coil Labyrinth [coil-labyrinth]
//   Twin Serpents [twin-serpents]     Pearl Conduit [pearl-conduit]   Zigzag Conduit [zigzag-conduit]
//   Portal Coil [portal-coil]
//   Coiled Spiral [coiled-spiral]   Figure-8 Braid [figure-eight-braid]
//   Hilbert Labyrinth [hilbert-labyrinth]   Mirror S-Totem [mirror-s-totem]
//   Celtic Loop Knot [celtic-loop-knot]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Spine (real seeded parameters, e.g. "9-Node Fillet Spine · Wave · Color-Blocked · Eye Head").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'metaball-spine', name: 'Metaball Spine', w: 5 },
    { id: 'fillet-ribbon', name: 'Fillet Ribbon', w: 5 },
    { id: 'coil-labyrinth', name: 'Coil Labyrinth', w: 5 },
    { id: 'twin-serpents', name: 'Twin Serpents', w: 5 },
    { id: 'pearl-conduit', name: 'Pearl Conduit', w: 5 },
    { id: 'zigzag-conduit', name: 'Zigzag Conduit', w: 5 },
    { id: 'portal-coil', name: 'Portal Coil', w: 5 },
    { id: 'coiled-spiral', name: 'Coiled Spiral', w: 5 },
    { id: 'figure-eight-braid', name: 'Figure-8 Braid', w: 5 },
    { id: 'hilbert-labyrinth', name: 'Hilbert Labyrinth', w: 5 },
    { id: 'mirror-s-totem', name: 'Mirror S-Totem', w: 5 },
    { id: 'celtic-loop-knot', name: 'Celtic Loop Knot', w: 5 }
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


  /* ---------- exact centreline paths: straight segments + circular arcs ---------- */
  function wrap(a) { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; }
  function Turtle(x, y, h) {
    var T = { x: x, y: y, h: h, segs: [], len: 0 };
    T.fwd = function (d) {
      if (!(d > 1e-7)) return T;
      var x1 = T.x + Math.cos(T.h) * d, y1 = T.y + Math.sin(T.h) * d;
      T.segs.push({ t: 'L', x0: T.x, y0: T.y, x1: x1, y1: y1, h: T.h, len: d, s0: T.len });
      T.x = x1; T.y = y1; T.len += d; return T;
    };
    T.turn = function (r, ang) {
      if (Math.abs(ang) < 1e-9) return T;
      if (!(r > 1e-7)) { T.h += ang; return T; }
      var sg = ang > 0 ? 1 : -1, cx = T.x + Math.cos(T.h + sg * HP) * r, cy = T.y + Math.sin(T.h + sg * HP) * r;
      var a0 = T.h - sg * HP, a1 = a0 + ang, l = r * Math.abs(ang);
      T.segs.push({ t: 'A', cx: cx, cy: cy, r: r, a0: a0, a1: a1, sg: sg, len: l, s0: T.len });
      T.x = cx + Math.cos(a1) * r; T.y = cy + Math.sin(a1) * r; T.h += ang; T.len += l; return T;
    };
    return T;
  }
  // polyline with exact circular-arc fillets of radius radFn(i) at every corner
  function polyPath(pts, radFn) {
    var T = Turtle(pts[0][0], pts[0][1], Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0])), i;
    for (i = 1; i < pts.length - 1; i++) {
      var hout = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]), phi = wrap(hout - T.h);
      if (Math.abs(phi) < 1e-6) continue;
      var along = (pts[i][0] - T.x) * Math.cos(T.h) + (pts[i][1] - T.y) * Math.sin(T.h), rho = radFn(i), tl = rho * Math.tan(Math.abs(phi) / 2);
      T.fwd(along - tl); T.turn(rho, phi);
    }
    var e = pts[pts.length - 1];
    T.fwd((e[0] - T.x) * Math.cos(T.h) + (e[1] - T.y) * Math.sin(T.h));
    return T;
  }
  // arc-and-straight wave: n half-waves of chord c, centreline peak-to-peak height h.
  // Solves 2R sin(th) + s cos(th) = c and 2R(1 - cos th) + s sin(th) = h exactly.
  function solveWave(c, h, th) {
    var k = 1 - Math.cos(th);
    return { R: (c * Math.sin(th) - h * Math.cos(th)) / (2 * k), s: (h * Math.sin(th) - k * c) / k };
  }
  function chooseWave(rng, L, h, minR, nMin, thMax, lam0, lam1) {
    var lam = rng.range(lam0, lam1), ok = [], n;
    for (n = Math.max(1, nMin); n <= 48; n++) {
      var c = L / n, lo = Math.atan(h / c), hi = Math.min(2 * lo, thMax);
      if (hi <= lo + 0.01) continue;
      var th = lo + (hi - lo) * lam, q = solveWave(c, h, th);
      if (q.R >= minR && q.s >= 0) ok.push({ n: n, c: c, th: th, R: q.R, s: q.s, h: h });
    }
    if (!ok.length) {
      n = Math.max(1, nMin); var c2 = L / n, th2 = Math.min(thMax, 1.0), R2 = Math.min(minR, c2 / (2 * Math.sin(th2)));
      ok.push({ n: n, c: c2, th: th2, R: R2, s: Math.max(0, (c2 - 2 * R2 * Math.sin(th2)) / Math.cos(th2)), h: h });
    }
    return ok[Math.min(ok.length - 1, rng.int(0, Math.min(2, ok.length - 1)))];
  }
  function wavePath(x0, y0, dir, wv, sign0, n) {
    var T = Turtle(x0, y0, dir - sign0 * wv.th), sg = sign0;
    for (var k = 0; k < n; k++) { T.fwd(wv.s / 2); T.turn(wv.R, sg * 2 * wv.th); T.fwd(wv.s / 2); sg = -sg; }
    return T;
  }
  function pointAt(segs, s) {
    var sg = segs[segs.length - 1];
    for (var i = 0; i < segs.length; i++) if (s <= segs[i].s0 + segs[i].len) { sg = segs[i]; break; }
    var l = clamp(s - sg.s0, 0, sg.len);
    if (sg.t === 'L') { var f = l / sg.len; return { x: sg.x0 + (sg.x1 - sg.x0) * f, y: sg.y0 + (sg.y1 - sg.y0) * f, h: sg.h, seg: sg, l: l }; }
    var a = sg.a0 + sg.sg * l / sg.r;
    return { x: sg.cx + Math.cos(a) * sg.r, y: sg.cy + Math.sin(a) * sg.r, h: a + sg.sg * HP, seg: sg, l: l };
  }
  function trace(ctx, segs, s0, s1) {
    var started = false;
    for (var i = 0; i < segs.length; i++) {
      var sg = segs[i], a = sg.s0, b = sg.s0 + sg.len;
      if (b < s0 || a > s1) continue;
      var l0 = Math.max(s0, a) - a, l1 = Math.min(s1, b) - a;
      if (l1 - l0 < 1e-9) continue;
      if (sg.t === 'L') {
        var f0 = l0 / sg.len, f1 = l1 / sg.len;
        if (!started) ctx.moveTo(sg.x0 + (sg.x1 - sg.x0) * f0, sg.y0 + (sg.y1 - sg.y0) * f0);
        ctx.lineTo(sg.x0 + (sg.x1 - sg.x0) * f1, sg.y0 + (sg.y1 - sg.y0) * f1);
      } else {
        var t0 = sg.a0 + sg.sg * l0 / sg.r, t1 = sg.a0 + sg.sg * l1 / sg.r;
        if (!started) ctx.moveTo(sg.cx + Math.cos(t0) * sg.r, sg.cy + Math.sin(t0) * sg.r);
        ctx.arc(sg.cx, sg.cy, sg.r, t0, t1, sg.sg < 0);
      }
      started = true;
    }
  }
  function strokeRange(ctx, segs, s0, s1, w, col) {
    if (s1 - s0 < 1e-6) return;
    ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); trace(ctx, segs, s0, s1); ctx.stroke();
  }

  /* ---------- serpent rendering (pure: all colour decisions are precomputed) ---------- */
  function colourAt(S, s) { var c = S.base; S.blocks.forEach(function (b) { if (s >= b[0] - 1e-6 && s <= b[1] + 1e-6) c = b[2]; }); return c; }
  // concave-fillet waist joint on a straight: bead of radius rb fused to the tube wall by fillet circles of radius f
  function waist(g, x, y, h, w, rb, f, c) {
    var ctx = g.ctx, hw = w / 2, X = Math.sqrt(Math.max(0, (rb + f) * (rb + f) - (hw + f) * (hw + f)));
    function F(sx, sy) { return [sx * X, sy * (hw + f)]; }
    function Bt(sx, sy) { var p = F(sx, sy), k = rb / (rb + f); return [p[0] * k, p[1] * k]; }
    function fil(sx, sy, from, to) { var p = F(sx, sy), a0 = Math.atan2(from[1] - p[1], from[0] - p[0]), a1 = Math.atan2(to[1] - p[1], to[0] - p[0]), dd = wrap(a1 - a0); ctx.arc(p[0], p[1], f, a0, a0 + dd, dd < 0); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(h); ctx.fillStyle = c; ctx.beginPath();
    var b1 = Bt(-1, -1), b2 = Bt(1, -1), b3 = Bt(1, 1), b4 = Bt(-1, 1);
    ctx.moveTo(-X, -hw); fil(-1, -1, [-X, -hw], b1);
    ctx.arc(0, 0, rb, Math.atan2(b1[1], b1[0]), Math.atan2(b2[1], b2[0]), false);
    fil(1, -1, b2, [X, -hw]); ctx.lineTo(X, hw); fil(1, 1, [X, hw], b3);
    ctx.arc(0, 0, rb, Math.atan2(b3[1], b3[0]), Math.atan2(b4[1], b4[0]), false);
    fil(-1, 1, b4, [-X, hw]); ctx.closePath(); ctx.fill(); ctx.restore();
    return X;
  }
  function waistX(w, rb, f) { var hw = w / 2; return Math.sqrt(Math.max(0, (rb + f) * (rb + f) - (hw + f) * (hw + f))); }
  function endPose(S, e) { var p = pointAt(S.segs, e.at ? S.b : S.a); p.dir = e.at ? p.h : p.h + PI; return p; }
  function drawEnd(g, S, e) {
    var p = endPose(S, e), ux = Math.cos(p.dir), uy = Math.sin(p.dir), r = e.r, w = S.w, cAt = colourAt(S, e.at ? S.b : S.a), ctx = g.ctx;
    if (e.kind === 'round') { g.disc(p.x, p.y, w / 2, cAt); if (e.c2) g.disc(p.x, p.y, w * 0.2, e.c2); }
    else if (e.kind === 'ring') { g.disc(p.x, p.y, w / 2, e.c1); g.disc(p.x, p.y, w * 0.24, e.c2); }
    else if (e.kind === 'disc') { g.disc(p.x, p.y, r, e.c1); g.disc(p.x, p.y, r * 0.46, e.c2); }
    else if (e.kind === 'split') { g.half(p.x, p.y, r, p.dir - HP, e.c1); g.half(p.x, p.y, r, p.dir + HP, e.c2); }
    else if (e.kind === 'bar') {
      g.disc(p.x, p.y, w / 2, cAt);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.dir); g.capsule(-w * 0.27, -r, w * 0.54, 2 * r, e.c1); ctx.restore();
      g.disc(p.x, p.y, w * 0.13, e.c2);
    } else if (e.kind === 'eye') {
      g.disc(p.x, p.y, r, e.c1);
      g.disc(p.x + ux * r * 0.3, p.y + uy * r * 0.3, r * 0.5, e.c2);
      g.disc(p.x + ux * r * 0.58, p.y + uy * r * 0.58, r * 0.22, e.c3);
    }
  }
  function drawBead(g, S, bd) {
    var p = pointAt(S.segs, bd.s);
    if (bd.kind === 'waist') { waist(g, p.x, p.y, p.h, S.w, bd.r, bd.f, bd.c1); g.disc(p.x, p.y, bd.r * 0.42, bd.c2); }
    else if (bd.kind === 'split') { g.half(p.x, p.y, bd.r, p.h - HP, bd.c1); g.half(p.x, p.y, bd.r, p.h + HP, bd.c2); }
    else { g.disc(p.x, p.y, bd.r, bd.c1); if (bd.c2) g.disc(p.x, p.y, bd.r * (bd.core || 0.42), bd.c2); }
  }
  function drawSerpent(g, S, withHalo) {
    var ctx = g.ctx;
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    if (withHalo) {
      strokeRange(ctx, S.segs, S.a, S.b, S.w + 2 * S.gap, S.halo);
      S.ends.forEach(function (e) { var p = endPose(S, e); g.disc(p.x, p.y, Math.max(e.r || 0, S.w / 2) + S.gap, S.halo); });
    }
    strokeRange(ctx, S.segs, S.a, S.b, S.w, S.base);
    S.blocks.forEach(function (b) { strokeRange(ctx, S.segs, Math.max(S.a, b[0]), Math.min(S.b, b[1]), S.w, b[2]); });
    (S.beads || []).forEach(function (bd) { drawBead(g, S, bd); });
    S.ends.forEach(function (e) { drawEnd(g, S, e); });
  }
  function serpent(T, w, base, a, b) { return { segs: T.segs, w: w, base: base, a: a == null ? 0 : a, b: b == null ? T.len : b, blocks: [], beads: [], ends: [] }; }
  function cadence(S, lam, inks, off) {
    var i = 0;
    for (var s = S.a - (off || 0); s < S.b; s += lam, i++) S.blocks.push([s, s + lam, inks[i % inks.length]]);
  }
  function segBlocks(S, fn) { S.segs.forEach(function (sg, i) { var c = fn(sg, i); if (c) S.blocks.push([sg.s0, sg.s0 + sg.len, c]); }); }
  function eyeEnd(C, ex, at, r) { var c1 = C.pick(ex), c2 = C.pick(ex.slice(0, 1).concat([c1]), { allowGround: true }), c3 = C.pick([c1, c2], { allowGround: true }); return { at: at, kind: 'eye', r: r, c1: c1, c2: c2, c3: c3 }; }

  /* ---------- panel helpers ---------- */
  function backdrop(g, C, rng, B, P0, kinds) {
    var k = pickA(rng, kinds), P1 = C.pick([P0].concat(C._gf || [])), land = B.w >= B.h, Sh = Math.min(B.w, B.h), ctx = g.ctx;
    if (k === 'Split') { var fx = rng.range(0.42, 0.62), fy = rng.range(0.42, 0.62), sx = Math.round(B.x + B.w * fx), sy = Math.round(B.y + B.h * fy); g.rect(sx, B.y, B.x + B.w - sx, sy - B.y, P1); g.rect(B.x, sy, sx - B.x, B.y + B.h - sy, P1); }
    else if (k === 'Diagonal') { var t = rng.range(0.1, 0.4); ctx.fillStyle = P1; ctx.beginPath(); ctx.moveTo(B.x + B.w * 0.32, B.y + B.h); ctx.lineTo(B.x + B.w, B.y + B.h); ctx.lineTo(B.x + B.w, B.y + B.h * t); ctx.closePath(); ctx.fill(); }
    else if (k === 'Sun') { if (land) g.disc(B.x + B.w / 2, B.y + B.h, Math.min(B.w / 2, B.h) * rng.range(0.55, 0.72), P1); else g.disc(B.x + B.w, B.y + B.h / 2, Math.min(B.h / 2, B.w) * rng.range(0.55, 0.72), P1); }
    else if (k === 'Corners') { var rq = Sh * rng.range(0.2, 0.28); g.disc(B.x, B.y, rq, P1); g.disc(B.x + B.w, B.y + B.h, rq, P1); }
    else P1 = P0;
    return { P1: P1, name: k };
  }
  function grid(B, ns) {
    var land = B.w >= B.h, nl = Math.max(ns, Math.round(ns * (land ? B.w / B.h : B.h / B.w)));
    var cols = land ? nl : ns, rows = land ? ns : nl, ux = B.w / cols, uy = B.h / rows;
    return { cols: cols, rows: rows, ux: ux, uy: uy, u: Math.min(ux, uy), land: land, at: function (q) { return [B.x + (q[0] + 0.5) * ux, B.y + (q[1] + 0.5) * uy]; } };
  }
  function snakeCells(cols, rows, alongX) {
    var p = [], i, j;
    if (alongX) for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) p.push([j % 2 ? cols - 1 - i : i, j]);
    else for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) p.push([i, i % 2 ? rows - 1 - j : j]);
    return p;
  }
  function spiralCells(cols, rows) {
    var p = [], l = 0, t = 0, r = cols - 1, b = rows - 1, i;
    while (l <= r && t <= b) {
      for (i = l; i <= r; i++) p.push([i, t]);
      for (i = t + 1; i <= b; i++) p.push([r, i]);
      if (t < b) for (i = r - 1; i >= l; i--) p.push([i, b]);
      if (l < r) for (i = b - 1; i > t; i--) p.push([l, i]);
      l++; t++; r--; b--;
    }
    return p;
  }
  function walkCells(rng, cols, rows, tries) {
    var best = [], D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (var tr = 0; tr < tries; tr++) {
      var seen = {}, p = [[rng.int(0, cols - 1), rng.int(0, rows - 1)]];
      seen[p[0][0] + ',' + p[0][1]] = 1;
      for (;;) {
        var cur = p[p.length - 1], opts = [];
        D4.forEach(function (d) {
          var nx = cur[0] + d[0], ny = cur[1] + d[1];
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || seen[nx + ',' + ny]) return;
          var deg = 0;
          D4.forEach(function (e) { var ax = nx + e[0], ay = ny + e[1]; if (ax >= 0 && ay >= 0 && ax < cols && ay < rows && !seen[ax + ',' + ay]) deg++; });
          opts.push({ p: [nx, ny], s: deg + rng() * 0.9 });
        });
        if (!opts.length) break;
        opts.sort(function (a, b) { return a.s - b.s; });
        p.push(opts[0].p); seen[opts[0].p[0] + ',' + opts[0].p[1]] = 1;
      }
      if (p.length > best.length) best = p;
      if (best.length === cols * rows) break;
    }
    return best;
  }
  function strays(g, G, cells, r, col) {
    var seen = {}, n = 0; cells.forEach(function (q) { seen[q[0] + ',' + q[1]] = 1; });
    for (var i = 0; i < G.cols; i++) for (var j = 0; j < G.rows; j++) if (!seen[i + ',' + j]) { var p = G.at([i, j]); g.disc(p[0], p[1], r, col); n++; }
    return n;
  }
  function framer(B) { var land = B.w >= B.h; return { land: land, L: land ? B.w : B.h, Sh: land ? B.h : B.w, dir: land ? 0 : HP, map: function (u, v) { return land ? [B.x + u, B.y + v] : [B.x + v, B.y + u]; } }; }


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

  // 1. Metaball Spine: graduated discs fused by exact concave fillet bridges along a wave or hairpin spine
  function famMetaball(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Sun', 'Plain']).P1, F = framer(B), L = F.L, Sh = F.Sh;
    var variant = L / Sh < 1.5 && rng() < 0.5 ? 'Hairpin' : 'Wave', rmax = Sh * rng.range(0.1, 0.13), T, pad;
    if (variant === 'Wave') {
      pad = rmax * 1.1;
      var wv = chooseWave(rng, L - 2 * pad, Sh - 2 * pad, rmax * 1.35, 2, 1.25, 0.35, 0.85), st = F.map(pad, Sh / 2);
      T = wavePath(st[0], st[1], F.dir, wv, rng() < 0.5 ? 1 : -1, wv.n);
    } else {
      var lanes = rng() < 0.5 ? 2 : 3; pad = rmax * 1.1;
      var p = (Sh - 2 * pad) / (lanes - 1);
      if (p < 2.7 * rmax) { rmax = Sh / ((lanes - 1) * 2.7 + 2.2); pad = rmax * 1.1; p = (Sh - 2 * pad) / (lanes - 1); }
      var pts = [];
      for (var j = 0; j < lanes; j++) { var v = pad + j * p; if (j % 2) { pts.push(F.map(L - pad, v)); pts.push(F.map(pad, v)); } else { pts.push(F.map(pad, v)); pts.push(F.map(L - pad, v)); } }
      T = polyPath(pts, function () { return p / 2; });
    }
    var prof = pickA(rng, ['Tapered', 'Pulse', 'Swell']), k = rng.range(1.0, 1.2), N = [], s = 0, Tl = T.len;
    function rAt(t) { t = clamp(t, 0, 1); return rmax * (prof === 'Tapered' ? 1 - 0.5 * t : prof === 'Pulse' ? 0.76 + 0.24 * Math.cos(t * TAU * 3) : 0.6 + 0.4 * Math.sin(PI * t)); }
    var r = rAt(0); N.push({ s: 0, r: r });
    for (var guard = 0; guard < 400; guard++) { var rn = rAt((s + 2 * k * r) / Tl), st2 = k * (r + rn); if (s + st2 > Tl + st2 * 0.45) break; s += st2; r = rn; N.push({ s: s, r: r }); }
    var sc = Tl / N[N.length - 1].s; N.forEach(function (q) { q.s *= sc; var pp = pointAt(T.segs, q.s); q.x = pp.x; q.y = pp.y; q.h = pp.h; });
    var mode = pickA(rng, ['Mono Ink', 'Color-Blocked', 'Ringed']), A = C.pick([P0, P1]), A2 = C.pick([P0, P1, A]);
    var I1 = C.pick([A, A2], { allowGround: true }), I2 = C.pick([A, I1], { allowGround: true }), rho = rng.range(0.36, 0.5), ecc = rng() < 0.5;
    var rmin = Math.min.apply(null, N.map(function (q) { return q.r; }));
    for (var i = 0; i < N.length - 1; i++) {
      var a = N[i], b = N[i + 1], dd = Math.hypot(b.x - a.x, b.y - a.y), f = Math.max(rmin * rng.range(0.45, 0.7), (dd - a.r - b.r) * 0.75 + rmin * 0.12);
      if (!g.bridge(a.x, a.y, a.r, b.x, b.y, b.r, f, A) && dd > Math.abs(a.r - b.r)) g.hull(a.x, a.y, a.r, b.x, b.y, b.r, A);
    }
    N.forEach(function (q, i) {
      g.disc(q.x, q.y, q.r, mode === 'Color-Blocked' && i % 2 ? A2 : A);
      if (i === 0) return;
      var u = ecc ? q.r * (1 - rho) * 0.6 : 0, ix = q.x + Math.cos(q.h) * u, iy = q.y + Math.sin(q.h) * u;
      if (mode === 'Ringed') { g.disc(q.x, q.y, q.r * 0.7, i % 2 ? I1 : I2); g.disc(q.x, q.y, q.r * 0.38, mode === 'Ringed' ? A : I1); }
      else g.disc(ix, iy, q.r * rho, i % 2 ? I1 : I2);
    });
    var h0 = N[0], hd = Math.atan2(h0.y - N[1].y, h0.x - N[1].x), E = eyeEnd(C, [A, P0], 1, h0.r);
    g.disc(h0.x, h0.y, h0.r, E.c1);
    g.disc(h0.x + Math.cos(hd) * h0.r * 0.3, h0.y + Math.sin(hd) * h0.r * 0.3, h0.r * 0.5, E.c2);
    g.disc(h0.x + Math.cos(hd) * h0.r * 0.58, h0.y + Math.sin(hd) * h0.r * 0.58, h0.r * 0.22, E.c3);
    return N.length + '-Node Fillet Spine · ' + variant + ' · ' + prof + ' ' + mode + ' · Eye Head';
  }

  // 2. Fillet Ribbon: bold tube along a coarse grid walk, exact 90°/180° bends colour-blocked, eye head
  function famRibbon(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Sun', 'Plain', 'Corners']).P1;
    var G = grid(B, rng.int(3, 4)), cells = walkCells(rng, G.cols, G.rows, 40), u = G.u, w = u * rng.range(0.5, 0.62);
    var T = polyPath(cells.map(G.at), function () { return u / 2; });
    var A = C.pick([P0, P1]), A2 = C.pick([P0, P1, A]), Bc = C.pick([P0, P1, A, A2]), mode = pickA(rng, ['Bend-Blocked', 'Run-Blocked', 'Split Bends']);
    var nst = strays(g, G, cells, w * 0.5, C.pick([P0, P1, A]));
    var Sp = serpent(T, w, A), run = 0, bends = 0;
    segBlocks(Sp, function (sg) { if (sg.t === 'L') { run++; return mode === 'Run-Blocked' && run % 2 ? A2 : null; } bends++; return mode === 'Split Bends' ? null : Bc; });
    if (mode === 'Split Bends') Sp.segs.forEach(function (sg) { if (sg.t === 'A') { Sp.blocks.push([sg.s0, sg.s0 + sg.len / 2, Bc]); Sp.blocks.push([sg.s0 + sg.len / 2, sg.s0 + sg.len, A2]); } });
    if (rng() < 0.6) { var js = C.pick([A, Bc, A2], { allowGround: true }); Sp.segs.forEach(function (sg) { if (sg.t === 'A') Sp.beads.push({ s: sg.s0 + sg.len / 2, kind: 'inset', r: w * 0.2, c1: js }); }); }
    Sp.ends.push({ at: 0, kind: 'ring', c1: C.pick([A, Bc]), c2: C.pick([A], { allowGround: true }) });
    Sp.ends.push(eyeEnd(C, [A, P0, P1], 1, Math.min(0.8 * w, 0.48 * u)));
    drawSerpent(g, Sp, false);
    return cells.length + '-Cell Fillet Ribbon · ' + bends + ' Bends · ' + mode + (nst ? ' · ' + nst + ' Pearls' : '') + ' · Eye Head';
  }

  // 3. Coil Labyrinth: tight continuous tube filling a fine grid in hairpins / concentric coils, rhythmic ink cadence
  function famCoil(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Plain', 'Plain']).P1;
    var ins = Math.min(B.w, B.h) * 0.045, G = grid({ x: B.x + ins, y: B.y + ins, w: B.w - 2 * ins, h: B.h - 2 * ins }, rng.int(5, 8)), order = pickA(rng, ['Hairpin', 'Comb', 'Spiral', 'Spiral', 'Walk']), cells;
    if (order === 'Hairpin') cells = snakeCells(G.cols, G.rows, G.land); else if (order === 'Comb') cells = snakeCells(G.cols, G.rows, !G.land);
    else if (order === 'Spiral') { cells = spiralCells(G.cols, G.rows); if (rng() < 0.5) cells.reverse(); } else cells = walkCells(rng, G.cols, G.rows, 40);
    var u = G.u, w = u * rng.range(0.6, 0.76), T = polyPath(cells.map(G.at), function () { return u / 2; });
    var A = C.pick([P0, P1]), Bc = C.pick([P0, P1, A]), Cc = C.pick([P0, P1, A, Bc]), nInk = rng() < 0.5 ? 2 : 3, inks = nInk === 2 ? [A, Bc] : [A, Bc, Cc];
    var nst = strays(g, G, cells, w * 0.5, Bc), Sp = serpent(T, w, A), lam = u * rng.range(1.3, 3.4);
    cadence(Sp, lam, inks, lam * rng.range(0.2, 0.8));
    if (rng() < 0.45) { var sc = C.pick(inks, { allowGround: true }); Sp.blocks.forEach(function (b, i) { if (i && b[0] > Sp.a + w && b[0] < Sp.b - w) Sp.beads.push({ s: b[0], kind: 'inset', r: w * 0.18, c1: sc }); }); }
    Sp.ends.push({ at: 1, kind: 'round', c2: C.pick([colourAt(Sp, Sp.b)], { allowGround: true }) });
    Sp.ends.push(eyeEnd(C, [colourAt(Sp, 0), P0], 0, Math.min(0.8 * w, 0.49 * u)));
    drawSerpent(g, Sp, false);
    return (G.cols * G.rows) + '-Cell ' + order + ' Coil · ' + nInk + '-Ink Cadence' + (nst ? ' · ' + nst + ' Pearls' : '') + ' · Eye Head';
  }

  // 4. Twin Serpents: two mirrored arc-and-straight waves crossing with strict alternating over/under knockouts
  function famTwin(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Corners', 'Plain']).P1, F = framer(B), L = F.L, Sh = F.Sh;
    var w = Sh * rng.range(0.085, 0.11), rh = w * 0.8, padS = rh + Sh * 0.02, h = Sh - 2 * padS;
    var wv = chooseWave(rng, L, h, w * 1.1, 3, 1.2, 0.3, 0.75), n = wv.n, st = F.map(-wv.c, Sh / 2);
    var TA = wavePath(st[0], st[1], F.dir, wv, 1, n + 2), TB = wavePath(st[0], st[1], F.dir, wv, -1, n + 2);
    var hw = TA.len / (n + 2), peak = function (k) { return k * hw + wv.s / 2 + wv.R * wv.th; };
    var Ab = C.pick([P0, P1]), A2 = C.pick([P0, P1, Ab]), Bb = C.pick([P0, P1, Ab, A2]), B2 = C.pick([P0, P1, Bb, Ab]);
    var style = pickA(rng, ['Arc-Blocked', 'Banded', 'Straight-Blocked']);
    var SA = serpent(TA, w, Ab, peak(1), TA.len), SB = serpent(TB, w, Bb, 0, peak(n));
    [[SA, A2], [SB, B2]].forEach(function (q) {
      var Sx = q[0], c2 = q[1];
      if (style === 'Banded') { var lam = w * rng.range(1.6, 2.6); for (var s = 0; s < TA.len; s += lam) Sx.blocks.push([s, s + lam * 0.38, c2]); }
      else segBlocks(Sx, function (sg) { return (sg.t === 'A') === (style === 'Arc-Blocked') ? c2 : null; });
      Sx.halo = P0; Sx.gap = Math.max(hair * 1.5, w * 0.13);
    });
    if (rng() < 0.55) { var stc = C.pick([Ab, Bb, A2, B2], { allowGround: true }); for (var k = 2; k <= n; k++) { SA.beads.push({ s: peak(k), kind: 'inset', r: w * 0.26, c1: stc }); SB.beads.push({ s: peak(k - 1), kind: 'inset', r: w * 0.26, c1: stc }); } }
    SA.ends.push(eyeEnd(C, [Ab, Bb, P0], 0, rh)); SB.ends.push(eyeEnd(C, [Bb, Ab, P0], 1, rh));
    drawSerpent(g, SA, false); drawSerpent(g, SB, false);
    var al = 2 * wv.th, W1 = w + 2 * SA.gap, aa = (W1 / 2) / Math.sin(al), rc = Math.min(wv.c * 0.48, aa * Math.sqrt(2 * (1 + Math.abs(Math.cos(al)))) * 1.1 + hair), nx = 0;
    for (var i = 2; i <= n; i++) {
      var c = F.map(-wv.c + i * wv.c, Sh / 2), O = i % 2 ? SB : SA;
      g.clipDisc(c[0], c[1], rc); drawSerpent(g, O, true); g.unclip(); nx++;
    }
    return '2 Serpents · ' + nx + ' Over/Under Crossings · ' + style + ' · Opposed Eyes';
  }

  // 5. Pearl Conduit: tube carrying tangent inset discs, split-half beads and concave-fillet waist joints
  function famPearl(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Sun', 'Plain']).P1, F = framer(B), L = F.L, Sh = F.Sh, T, w, path, rh;
    if (rng() < 0.6) {
      path = 'Wave Conduit'; w = Sh * rng.range(0.1, 0.13); rh = w * 0.8;
      var padS = w * 0.72 + hair * 2, padL = rh + hair * 2, wv = chooseWave(rng, L - 2 * padL, Sh - 2 * padS, w * 1.3, 2, 1.2, 0.18, 0.45), st = F.map(padL, Sh / 2);
      T = wavePath(st[0], st[1], F.dir, wv, rng() < 0.5 ? 1 : -1, wv.n);
    } else {
      path = 'Meander Conduit'; var G = grid(B, 3), cells = walkCells(rng, G.cols, G.rows, 40); w = G.u * rng.range(0.36, 0.42); rh = Math.min(0.85 * w, 0.48 * G.u);
      T = polyPath(cells.map(G.at), function () { return G.u / 2; });
      strays(g, G, cells, w * 0.7, C.pick([P0, P1]));
    }
    var A = C.pick([P0, P1]), Bc = C.pick([P0, P1, A]), Cc = C.pick([P0, P1, A, Bc]), core = C.pick([Bc, Cc], { allowGround: true });
    var kinds = ['inset', 'split', 'waist', 'ring'], seq = [], i;
    for (i = 0; i < 3; i++) seq.push(pickA(rng, kinds));
    if (seq.indexOf('waist') < 0) seq[rng.int(0, 2)] = 'waist';
    var rb = w * 0.5 * rng.range(1.3, 1.5), f = w * rng.range(0.28, 0.4), X = waistX(w, rb, f), step = Math.max(w * rng.range(1.7, 2.5), 2 * (X + f) + w * 0.3);
    var Sp = serpent(T, w, A), nb = 0, k = 0, used = {};
    for (var s = rh + step * 0.8; s < T.len - rh - step * 0.5; s += step, k++) {
      var kind = seq[k % seq.length], p = pointAt(T.segs, s), c1 = k % 2 ? Bc : Cc;
      if (kind === 'waist' && !(p.seg.t === 'L' && p.l > X + f && p.seg.len - p.l > X + f)) kind = 'inset';
      used[kind] = 1;
      if (kind === 'waist') Sp.beads.push({ s: s, kind: 'waist', r: rb, f: f, c1: c1, c2: core === c1 ? A : core });
      else if (kind === 'split') Sp.beads.push({ s: s, kind: 'split', r: w / 2, c1: c1, c2: core === c1 ? A : core });
      else if (kind === 'ring') Sp.beads.push({ s: s, kind: 'inset', r: w * 0.41, c1: c1, c2: A, core: 0.5 });
      else Sp.beads.push({ s: s, kind: 'inset', r: w / 2, c1: c1, c2: core === c1 ? A : core });
      nb++;
    }
    Sp.ends.push({ at: 0, kind: 'disc', r: w * 0.62, c1: C.pick([A, P0]), c2: A });
    Sp.ends.push(eyeEnd(C, [A, P0], 1, rh));
    drawSerpent(g, Sp, false);
    var nm = { inset: 'Inset', split: 'Split', waist: 'Waist', ring: 'Ring' };
    return nb + ' Pearls · ' + seq.filter(function (x, j) { return seq.indexOf(x) === j; }).map(function (x) { return nm[x]; }).join('/') + ' Cadence · ' + path;
  }

  // 6. Zigzag Conduit: parallel diagonal zigzags or square meanders with exact arc corners and bold end caps
  function famZigzag(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Plain']).P1, F = framer(B), L = F.L, Sh = F.Sh;
    var mode = rng() < 0.55 ? 'Diagonal Zigzag' : 'Square Meander', nk = L / Sh < 1.2 ? rng.int(2, 3) : rng.int(1, 3);
    var Hl = Sh * 0.91 / nk, w = Hl * (nk === 1 ? rng.range(0.15, 0.19) : rng.range(0.22, 0.27)), capR = w * 0.72, padL = capR + hair * 3;
    var capKind = pickA(rng, ['bar', 'disc', 'eye', 'split']), capName = { bar: 'Bar', disc: 'Disc', eye: 'Eye', split: 'Split-Disc' }[capKind];
    var ink = [C.pick([P0, P1])]; ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    var corner = pickA(rng, ['Corner-Blocked', 'Run-Blocked']), bends = 0, th = pickA(rng, [PI / 4, PI / 3]), j, wv = null;
    if (mode === 'Diagonal Zigzag') {
      var h = Hl - w * 1.15, bestN = null, tgt = w * rng.range(0.8, 1.4);
      for (var n = 1; n <= 60; n++) { var q = solveWave((L - 2 * padL) / n, h, th); if (q.R >= w * 0.7 && q.s >= w * 0.5 && (!bestN || Math.abs(q.R - tgt) < Math.abs(bestN.R - tgt))) bestN = { n: n, c: (L - 2 * padL) / n, th: th, R: q.R, s: q.s }; }
      wv = bestN || chooseWave(rng, L - 2 * padL, h, w * 0.7, 1, 1.2, 0.3, 0.6);
    }
    var hS = Hl - 2 * capR - hair * 2, nS = Math.max(2, Math.round((L - 2 * padL) / (Hl * rng.range(0.6, 1.05)))), cS = (L - 2 * padL) / nS, rhoS = Math.min(cS, hS) * rng.range(0.3, 0.5);
    for (j = 0; j < nk; j++) {
      var ax = Sh * 0.045 + Hl * (j + 0.5), T;
      if (wv) { var st = F.map(padL, ax); T = wavePath(st[0], st[1], F.dir, wv, 1, wv.n); }
      else {
        var pts = [], yt = ax - hS / 2, yb = ax + hS / 2;
        for (var k = 0; k <= nS; k++) { var x = padL + k * cS; if (k % 2 === 0) { pts.push(F.map(x, yb)); pts.push(F.map(x, yt)); } else { pts.push(F.map(x, yt)); pts.push(F.map(x, yb)); } }
        T = polyPath(pts, function () { return rhoS; });
      }
      var a1 = ink[j % 3], a2 = ink[(j + 1) % 3], a3 = ink[(j + 2) % 3], Sp = serpent(T, w, a1), run = 0;
      segBlocks(Sp, function (sg) { if (sg.t === 'L') { run++; return run % 2 ? null : a2; } bends++; return corner === 'Corner-Blocked' ? a3 : null; });
      var cc1 = C.pick([a1, P0, P1]), cc2 = C.pick([cc1, a1], { allowGround: true });
      if (capKind === 'eye') { Sp.ends.push(eyeEnd(C, [a1, P0], 0, capR)); Sp.ends.push({ at: 1, kind: 'disc', r: capR, c1: cc1, c2: cc2 }); }
      else { Sp.ends.push({ at: 0, kind: capKind, r: capR, c1: cc1, c2: cc2 }); Sp.ends.push({ at: 1, kind: capKind, r: capR, c1: cc1, c2: cc2 }); }
      drawSerpent(g, Sp, false);
    }
    return nk + '-Lane ' + mode + ' · ' + bends + ' Arc Corners · ' + corner + ' · ' + capName + ' Caps';
  }

  // 7. Portal Coil: concentric ouroboros rings or a rounded spiral coil around a Bauhaus eye / nested pill sanctuary
  function loopPath(l, t, r, b, rho, xf, dirS) {
    var W = Math.max(0, r - l - 2 * rho), H = Math.max(0, b - t - 2 * rho), T = Turtle(l + rho + W * xf, t, dirS > 0 ? 0 : PI), q = dirS * HP;
    if (dirS > 0) { T.fwd(W * (1 - xf)); T.turn(rho, q); T.fwd(H); T.turn(rho, q); T.fwd(W); T.turn(rho, q); T.fwd(H); T.turn(rho, q); T.fwd(W * xf); }
    else { T.fwd(W * xf); T.turn(rho, q); T.fwd(H); T.turn(rho, q); T.fwd(W); T.turn(rho, q); T.fwd(H); T.turn(rho, q); T.fwd(W * (1 - xf)); }
    return T;
  }
  function famPortal(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var Sh = Math.min(B.w, B.h), mode = rng() < 0.5 ? 'Ouroboros' : 'Spiral', K = rng.int(2, 4);
    var p = Sh * rng.range(0.24, 0.3) / (K + (mode === 'Spiral' ? 1 : 0.4)), w = p * rng.range(0.56, 0.66), pad = p / 2, rh = Math.min(0.8 * w, 0.5 * p);
    var Rout = (Sh / 2 - pad) * rng.range(0.45, 1.0), gapPx = Math.max(hair * 2, w * 0.25);
    var ink = [C.pick([P0])]; ink.push(C.pick([P0, ink[0]])); ink.push(C.pick([P0, ink[0], ink[1]]));
    var bstyle = pickA(rng, ['Corner-Blocked', 'Banded', 'Mono']), inner, desc, k;
    var l0 = B.x + pad, t0 = B.y + pad, r0 = B.x + B.w - pad, b0 = B.y + B.h - pad;
    function style(Sp, a, b2) {
      if (bstyle === 'Corner-Blocked') segBlocks(Sp, function (sg) { return sg.t === 'A' ? b2 : null; });
      else if (bstyle === 'Banded') { var lam = w * rng.range(2.2, 3.6); for (var s = 0; s < Sp.b; s += lam) Sp.blocks.push([s, s + lam * 0.3, b2]); }
    }
    if (mode === 'Ouroboros') {
      for (k = 0; k < K; k++) {
        var l = l0 + k * p, t = t0 + k * p, r = r0 - k * p, b = b0 - k * p, rho = clamp(Rout - k * p, p * 0.5, Math.min(r - l, b - t) / 2);
        var T = loopPath(l, t, r, b, rho, (0.25 + 0.5 * ((k * 0.618) % 1)), k % 2 ? -1 : 1), gl = rh + w / 2 + gapPx;
        var a = ink[k % 3], b2 = ink[(k + 1) % 3], Sp = serpent(T, w, a, 0, T.len - gl);
        style(Sp, a, b2);
        Sp.ends.push({ at: 0, kind: 'round', c2: C.pick([a], { allowGround: true }) }); Sp.ends.push(eyeEnd(C, [a, P0], 1, rh));
        drawSerpent(g, Sp, false);
      }
      var ins = pad + (K - 1) * p + p / 2 + p * 0.4; inner = { x: B.x + ins, y: B.y + ins, w: B.w - 2 * ins, h: B.h - 2 * ins };
      desc = K + ' Ouroboros Rings';
    } else {
      var pts = [[l0 + p * 0.5, t0]], rads = [null];
      for (k = 0; k < K; k++) {
        pts.push([r0 - k * p, t0 + k * p]); pts.push([r0 - k * p, b0 - k * p]); pts.push([l0 + k * p, b0 - k * p]); pts.push([l0 + k * p, t0 + (k + 1) * p]);
        for (var q = 0; q < 4; q++) rads.push(Rout - k * p - (q === 3 ? p * 0.5 : 0));
      }
      var iw = (r0 - (K - 1) * p) - (l0 + (K - 1) * p);
      pts.push([l0 + (K - 1) * p + Math.max(iw * 0.5, rh * 2), t0 + K * p]);
      var lim = function (i) {
        var a = pts[i - 1], c = pts[i], e = pts[i + 1], s1 = Math.hypot(c[0] - a[0], c[1] - a[1]), s2 = Math.hypot(e[0] - c[0], e[1] - c[1]);
        return clamp(rads[i], p * 0.5, Math.min(s1, s2) * (i === 1 || i === pts.length - 2 ? 1 : 0.5));
      };
      var T2 = polyPath(pts, lim), a0 = ink[0], b20 = ink[1], Sq = serpent(T2, w, a0);
      style(Sq, a0, b20);
      if (bstyle === 'Mono') cadence(Sq, T2.len / (K * 2 + 1), [a0, ink[2]], 0);
      Sq.ends.push({ at: 0, kind: 'ring', c1: ink[2], c2: C.pick([ink[2]], { allowGround: true }) }); Sq.ends.push(eyeEnd(C, [colourAt(Sq, T2.len), P0], 1, rh));
      drawSerpent(g, Sq, false);
      inner = { x: l0 + (K - 1) * p + p * 0.9, y: t0 + K * p + p * 0.9 };
      inner.w = (r0 - (K - 1) * p - p * 0.9) - inner.x; inner.h = (b0 - (K - 1) * p - p * 0.9) - inner.y;
      desc = K + '-Loop Spiral Coil';
    }
    // sanctuary
    var cx = inner.x + inner.w / 2, cy = inner.y + inner.h / 2, mn = Math.min(inner.w, inner.h), mx = Math.max(inner.w, inner.h), sname, prev = P0, i;
    if (mx / mn < 1.35) {
      sname = 'Bauhaus Eye'; var Lv = rng.int(3, 5), R = mn / 2, a2 = rng.int(0, 7) * PI / 4, core = rng.range(0.18, 0.3);
      for (i = 0; i < Lv; i++) { var rr = R * (1 - (1 - core) * i / (Lv - 1)), off = R - rr; prev = C.pick([prev, P0].slice(i ? 0 : 1), { allowGround: i > 0 }); g.disc(cx + Math.cos(a2) * off, cy + Math.sin(a2) * off, rr, prev); }
    } else {
      sname = 'Nested Pill'; var Lp = rng.int(2, 4), stp = mn / 2 * 0.24;
      for (i = 0; i < Lp; i++) { prev = C.pick([prev, P0].slice(i ? 0 : 1), { allowGround: i > 0 }); g.capsule(inner.x + i * stp, inner.y + i * stp, inner.w - 2 * i * stp, inner.h - 2 * i * stp, prev); }
      var ih = mn - 2 * (Lp - 1) * stp, er = ih / 2 * 0.72, land = inner.w >= inner.h, ex2 = land ? inner.x + (Lp - 1) * stp + ih / 2 : cx, ey2 = land ? cy : inner.y + (Lp - 1) * stp + ih / 2;
      var ec = C.pick([prev, P0]); g.disc(ex2, ey2, er, ec); g.disc(ex2, ey2, er * 0.42, C.pick([ec, prev], { allowGround: true }));
    }
    return desc + ' · ' + sname + ' Sanctuary · ' + bstyle;
  }

  /* ================= 12-family expansion (min12 batch 2) ================= */
  function samplePath(Sp, step) {
    var out = [], n = Math.max(2, Math.ceil((Sp.b - Sp.a) / step));
    for (var k = 0; k <= n; k++) { var s = Sp.a + (Sp.b - Sp.a) * k / n, p = pointAt(Sp.segs, s); out.push({ x: p.x, y: p.y, s: s, h: p.h }); }
    return out;
  }
  function segX(p, q, r, s) {
    var d1x = q.x - p.x, d1y = q.y - p.y, d2x = s.x - r.x, d2y = s.y - r.y, den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-12) return null;
    var t = ((r.x - p.x) * d2y - (r.y - p.y) * d2x) / den, u = ((r.x - p.x) * d1y - (r.y - p.y) * d1x) / den;
    if (t < 0 || t >= 1 || u < 0 || u >= 1) return null;
    return { t: t, u: u, x: p.x + d1x * t, y: p.y + d1y * t };
  }
  function findCrossings(list, step, minSep) {
    var P = list.map(function (Sp) { return samplePath(Sp, step); }), out = [];
    for (var i = 0; i < list.length; i++) for (var j = i; j < list.length; j++) {
      var A = P[i], Q = P[j];
      for (var a = 0; a < A.length - 1; a++) {
        var ax0 = Math.min(A[a].x, A[a + 1].x), ax1 = Math.max(A[a].x, A[a + 1].x), ay0 = Math.min(A[a].y, A[a + 1].y), ay1 = Math.max(A[a].y, A[a + 1].y);
        for (var b = i === j ? a + 2 : 0; b < Q.length - 1; b++) {
          if (Math.max(Q[b].x, Q[b + 1].x) < ax0 || Math.min(Q[b].x, Q[b + 1].x) > ax1 || Math.max(Q[b].y, Q[b + 1].y) < ay0 || Math.min(Q[b].y, Q[b + 1].y) > ay1) continue;
          if (i === j && Math.abs(Q[b].s - A[a].s) < minSep) continue;
          var x = segX(A[a], A[a + 1], Q[b], Q[b + 1]); if (!x) continue;
          var dup = false; for (var k = 0; k < out.length; k++) if (Math.hypot(out[k].x - x.x, out[k].y - x.y) < minSep * 0.3) { dup = true; break; }
          if (dup) continue;
          out.push({ i: i, si: A[a].s + (A[a + 1].s - A[a].s) * x.t, hi: A[a].h, j: j, sj: Q[b].s + (Q[b + 1].s - Q[b].s) * x.u, hj: Q[b].h, x: x.x, y: x.y, over: -1 });
        }
      }
    }
    return out;
  }
  // alternating over/under by propagation along every strand (closed loops)
  function weave(list, X) {
    var lists = list.map(function () { return []; });
    X.forEach(function (c, k) { lists[c.i].push({ k: k, role: 0, s: c.si }); lists[c.j].push({ k: k, role: 1, s: c.sj }); });
    lists.forEach(function (l) { l.sort(function (a, b) { return a.s - b.s; }); });
    function overness(e) { return X[e.k].over === e.role; }
    for (var st = 0; st < X.length; st++) {
      if (X[st].over >= 0) continue;
      X[st].over = 0; var queue = [st];
      while (queue.length) {
        var k = queue.shift();
        [0, 1].forEach(function (role) {
          var c = X[k], si = role ? c.j : c.i, l = lists[si];
          for (var m = 0; m < l.length; m++) if (l[m].k === k && l[m].role === role) {
            var me = overness(l[m]);
            [l[(m + 1) % l.length], l[(m - 1 + l.length) % l.length]].forEach(function (e) {
              if (!e || l.length < 2) return; var want = !me, cc = X[e.k];
              if (cc.over < 0) { cc.over = want ? e.role : 1 - e.role; queue.push(e.k); }
            });
          }
        });
      }
    }
  }
  function overpass(g, Sp, s, x, y, rc) {
    var d = rc * 1.8, sub = { segs: Sp.segs, w: Sp.w, base: Sp.base, a: Math.max(Sp.a, s - d), b: Math.min(Sp.b, s + d), blocks: Sp.blocks, beads: (Sp.beads || []).filter(function (bd) { return Math.abs(bd.s - s) < d; }), ends: [], halo: Sp.halo, gap: Sp.gap };
    g.clipDisc(x, y, rc); drawSerpent(g, sub, true); g.unclip();
  }
  function drawWoven(g, list, X, hair) {
    list.forEach(function (Sp) { drawSerpent(g, Sp, false); });
    X.forEach(function (c) {
      var ang = Math.abs(Math.sin(c.hi - c.hj)), Sp = c.over === 1 ? list[c.j] : list[c.i], s = c.over === 1 ? c.sj : c.si;
      var rc = Math.min(Sp.w * 1.9, (Sp.w / 2 + Sp.gap) / Math.max(0.35, ang) * 1.15 + hair);
      overpass(g, Sp, s, c.x, c.y, rc);
    });
  }

  // 8. Coiled Spiral — true semicircle spirals (radii stepping by half a pitch) with an eye core and ringed tail
  function famSpiral(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Sun', 'Corners', 'Plain', 'Split']).P1, F = framer(B), L = F.L, Sh = F.Sh;
    var n = clamp(Math.round(L / Sh + rng.range(-0.25, 0.25)), 1, 3), cell = L / n, Rmax = Math.min(cell, Sh) / 2 * 0.96;
    var turnsT = rng.range(3.2, 5.2), p = Rmax / (turnsT + 0.9), w = p * rng.range(0.5, 0.64), r0 = p * 0.75, turns = 0;
    var bstyle = pickA(rng, ['Half-Turn Cadence', 'Banded', 'Two-Tone Coil']), ink = [C.pick([P0, P1])]; ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    for (var k = 0; k < n; k++) {
      var c = F.map(cell * (k + 0.5), Sh / 2), sg = k % 2 ? -1 : 1, h0 = rng.int(0, 3) * HP;
      var T = Turtle(c[0] - Math.cos(h0 + sg * HP) * r0 / 2, c[1] - Math.sin(h0 + sg * HP) * r0 / 2, h0), m = 0;
      for (m = 0; ; m++) { var rr = r0 + m * p / 2; if (rr + w / 2 + p / 4 > Rmax) break; T.turn(rr, sg * PI); }
      turns = Math.max(turns, m / 2);
      var Sp = serpent(T, w, ink[k % 3]);
      if (bstyle === 'Half-Turn Cadence') segBlocks(Sp, function (sg2, i) { return i % 3 === 1 ? ink[(k + 1) % 3] : i % 3 === 2 ? ink[(k + 2) % 3] : null; });
      else if (bstyle === 'Banded') { var lam = w * rng.range(2, 3); for (var s = 0; s < T.len; s += lam) Sp.blocks.push([s, s + lam * 0.34, ink[(k + 1) % 3]]); }
      else Sp.blocks.push([T.len * 0.5, T.len, ink[(k + 1) % 3]]);
      if (rng() < 0.55) { var bc = C.pick([ink[k % 3], ink[(k + 1) % 3]], { allowGround: true }); T.segs.forEach(function (sg3, i) { if (i % 2 === 0 && i > 1) Sp.beads.push({ s: sg3.s0 + sg3.len / 2, kind: 'inset', r: w * 0.2, c1: bc }); }); }
      Sp.ends.push(eyeEnd(C, [ink[k % 3], P0], 0, Math.min(r0 * 0.95, w * 0.85)));
      Sp.ends.push({ at: 1, kind: 'ring', c1: ink[(k + 2) % 3], c2: C.pick([ink[(k + 2) % 3]], { allowGround: true }) });
      drawSerpent(g, Sp, false);
    }
    return n + (n > 1 ? ' Counter-Coils' : ' Coil') + ' · ' + Math.round(turns * 2) / 2 + '-Turn Semicircle Spiral · ' + bstyle + ' · Eye Core';
  }

  // 9. Figure-8 Braid — interlinked closed figure-8 serpents (exact tangent-and-arc lemniscates) woven over/under
  function fig8(cx, cy, D, R, phi) {
    var al = Math.asin(R / D), t = Math.sqrt(D * D - R * R), T = Turtle(cx, cy, phi - al), q = PI + 2 * al;
    for (var k = 0; k < 2; k++) { T.fwd(t); T.turn(R, q); T.fwd(2 * t); T.turn(R, -q); T.fwd(t); }
    return { T: T, Lp: T.len / 2 };
  }
  function famFig8(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Corners', 'Plain', 'Split']).P1, F = framer(B), L = F.L, Sh = F.Sh;
    var q = rng.range(1.55, 1.95), v = rng.range(1.0, 1.25), wq = rng.range(0.26, 0.34), best = null;
    for (var nr = 1; nr <= 3; nr++) for (var k = 1; k <= 5; k++) {
      if (nr * k < 2) continue;
      var R = Math.min(L * 0.97 / ((k + 1) * q + 2 + wq + (nr > 1 ? q / 2 : 0)), Sh * 0.97 / ((nr - 1) * v + 2 + wq));
      var sc = R * (1 + rng() * 0.08) * (nr * k > 6 ? 0.9 : 1);
      if (!best || sc > best.sc) best = { sc: sc, R: R, nr: nr, k: k };
    }
    var R0 = best.R, D = R0 * q, w = R0 * wq, list = [], ink = [C.pick([P0, P1])];
    ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    var tw = (best.k + 1) * D + 2 * R0 + (best.nr > 1 ? D / 2 : 0), th = (best.nr - 1) * v * R0 + 2 * R0, u0 = (L - tw) / 2 + R0 + D, v0 = (Sh - th) / 2 + R0;
    var style = pickA(rng, ['Lobe-Blocked', 'Banded', 'Mono Loops']), alt = C.pick([P0, P1].concat(ink.slice(0, 2)), { allowGround: true });
    for (var r = 0; r < best.nr; r++) for (var i = 0; i < best.k; i++) {
      var c = F.map(u0 + i * D + (r % 2 ? D / 2 : 0), v0 + r * v * R0), f = fig8(c[0], c[1], D, R0, F.dir), idx = r + i, Sp = serpent(f.T, w, ink[idx % 3], f.Lp * 0.25, f.Lp * 1.25 + 0.6);
      if (style === 'Lobe-Blocked') segBlocks(Sp, function (sg) { return sg.t === 'A' ? ink[(idx + 1) % 3] : null; });
      else if (style === 'Banded') { var lam = w * 2.4; for (var s = 0; s < f.T.len; s += lam) Sp.blocks.push([s, s + lam * 0.3, alt]); }
      Sp.halo = P0; Sp.gap = Math.max(hair * 1.5, w * 0.14);
      list.push(Sp);
    }
    var X = findCrossings(list, w * 0.4, w * 2.5); weave(list, X); drawWoven(g, list, X, hair);
    return list.length + ' Figure-8 Serpents · ' + best.nr + '-Row Braid · ' + X.length + ' Over/Under Crossings · ' + style;
  }

  // 10. Hilbert Labyrinth — one continuous serpent tracing order-2/3 Hilbert curves with exact quarter-arc corners
  function hilbertPts(ord) {
    var n = 1 << ord, pts = [];
    for (var d = 0; d < n * n; d++) {
      var x = 0, y = 0, t = d;
      for (var s = 1; s < n; s *= 2) {
        var rx = 1 & (t / 2), ry = 1 & (t ^ rx);
        if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } var tmp = x; x = y; y = tmp; }
        x += s * rx; y += s * ry; t = Math.floor(t / 4);
      }
      pts.push([x, y]);
    }
    return pts;
  }
  function famHilbert(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var P1 = backdrop(g, C, rng, B, P0, ['Split', 'Diagonal', 'Plain', 'Corners']).P1, land = B.w >= B.h, L = land ? B.w : B.h, Sh = land ? B.h : B.w;
    var ord = pickA(rng, [2, 3, 3]), n = 1 << ord, nsq = Math.max(1, Math.round(L / Sh)), u = Math.min(Sh / n, L / (nsq * n));
    var x0 = B.x + (B.w - (land ? nsq * n : n) * u) / 2, y0 = B.y + (B.h - (land ? n : nsq * n) * u) / 2, H = hilbertPts(ord), cells = [];
    for (var q = 0; q < nsq; q++) H.forEach(function (p) { var a = p[0] + q * n, b = n - 1 - p[1]; cells.push(land ? [a, b] : [n - 1 - p[1], a]); });
    var w = u * rng.range(0.5, 0.6), T = polyPath(cells.map(function (c) { return [x0 + (c[0] + 0.5) * u, y0 + (c[1] + 0.5) * u]; }), function () { return u / 2; });
    var ink = [C.pick([P0, P1])]; ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    var mode = pickA(rng, ['Quadrant Cadence', 'Bend-Blocked', 'Run Cadence']), Sp = serpent(T, w, ink[0]), bends = 0;
    T.segs.forEach(function (sg) { if (sg.t === 'A') bends++; });
    if (mode === 'Quadrant Cadence') cadence(Sp, T.len / (nsq * 4), [ink[0], ink[1], ink[0], ink[2]], 0);
    else if (mode === 'Bend-Blocked') segBlocks(Sp, function (sg) { return sg.t === 'A' ? ink[1] : null; });
    else { var run = 0; segBlocks(Sp, function (sg) { if (sg.t === 'L') { run++; return run % 3 === 1 ? ink[2] : run % 3 === 2 ? ink[1] : null; } return null; }); }
    if (rng() < 0.5) { var bc = C.pick(ink, { allowGround: true }), bi = 0; T.segs.forEach(function (sg) { if (sg.t === 'A' && (bi++ % 4 === 0)) Sp.beads.push({ s: sg.s0 + sg.len / 2, kind: 'inset', r: w * 0.2, c1: bc }); }); }
    Sp.ends.push({ at: 0, kind: 'ring', c1: C.pick([ink[0], P0]), c2: C.pick([ink[0]], { allowGround: true }) });
    Sp.ends.push(eyeEnd(C, [colourAt(Sp, T.len), P0], 1, Math.min(0.8 * w, 0.46 * u)));
    drawSerpent(g, Sp, false);
    return (nsq > 1 ? nsq + '× ' : '') + 'Order-' + ord + ' Hilbert Labyrinth · ' + bends + ' Bends · ' + mode + ' · Eye Head';
  }

  // 11. Mirror S-Totem — mirrored arc-and-straight S-ribbons kissing on a central axis, clasped by discs, eyes in the voids
  function famMirror(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var nt = clamp(Math.round(B.w / (B.h * 0.62) + rng.range(-0.3, 0.3)), 1, 4), cw = B.w / nt, P1 = C.pick([P0]), k, i;
    var w = Math.min(cw * rng.range(0.085, 0.11), B.h * 0.07), gc = Math.max(hair * 1.5, w * 0.22), h = cw / 2 - gc - w - cw * 0.05;
    var wv = chooseWave(rng, B.h, h, w * 1.25, 3, 1.25, 0.35, 0.8), style = pickA(rng, ['Arc-Blocked', 'Banded', 'Straight-Blocked']);
    var ink = [C.pick([P0, P1])]; ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    var clasps = 0, voids = 0, peakS = function (j) { return j * (wv.s + 2 * wv.R * wv.th) + wv.s / 2 + wv.R * wv.th; };
    for (k = 0; k < nt; k++) {
      var x0 = B.x + k * cw, ax = x0 + cw / 2, bg = k % 2 ? P1 : P0;
      // columns sit directly on the colour-blocked ground (no full-height column band to solidify an edge)
      var xm = ax - gc - w / 2 - h / 2, y0 = B.y - wv.c, sA = 1;
      var TA = wavePath(xm, y0, HP, wv, sA, wv.n + 3), TB = wavePath(2 * ax - xm, y0, HP, wv, -sA, wv.n + 3);
      var a = ink[k % 3], b = ink[(k + 1) % 3];
      [TA, TB].forEach(function (T) {
        var Sp = serpent(T, w, a);
        if (style === 'Banded') { var lam = w * 2.2; for (var s = 0; s < T.len; s += lam) Sp.blocks.push([s, s + lam * 0.36, b]); }
        else segBlocks(Sp, function (sg) { return (sg.t === 'A') === (style === 'Arc-Blocked') ? b : null; });
        drawSerpent(g, Sp, false);
      });
      var K = C.pick([a, b, bg]), K2 = C.pick([K], { allowGround: true }), E1 = C.pick([bg, a]), E2 = C.pick([E1, bg], { allowGround: true });
      for (i = 0; i < wv.n + 3; i++) {
        var p = pointAt(TA.segs, peakS(i));
        if (p.y < B.y - w * 2 || p.y > B.y + B.h + w * 2) continue;
        if (p.x > xm) { g.disc(ax, p.y, gc + w * 0.72, K); g.disc(ax, p.y, (gc + w * 0.72) * 0.4, K2); clasps++; }
        else { var vr = Math.min(gc + h - gc * 1.2, wv.R - w / 2 - gc) ; if (vr > w * 0.5) { g.disc(ax, p.y, vr, E1); g.disc(ax, p.y + vr * 0.3 * (i % 2 ? 1 : -1), vr * 0.55, E2); g.disc(ax, p.y + vr * 0.52 * (i % 2 ? 1 : -1), vr * 0.24, E1); voids++; } }
      }
    }
    return nt + (nt > 1 ? ' Mirror Totems' : ' Mirror Totem') + ' · ' + clasps + ' Disc Clasps · ' + style + ' · ' + voids + ' Eye Voids';
  }

  // 12. Celtic Loop Knot — 45° billiard strands bouncing off a rounded frame, closed into loops and woven over/under
  function famCeltic(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]); groundField(g, C, rng, B, P0);
    var Sh = Math.min(B.w, B.h), n = rng.int(2, 4), u0 = Sh / n, wq = rng.range(0.28, 0.36), pad = u0 * (wq / 2 + 0.06);
    var IW = B.w - 2 * pad, IH = B.h - 2 * pad, M = Math.max(1, Math.round(IW / (Sh - 2 * pad) * n)), N = n, u = Math.min(IW / M, IH / N);
    var ox = B.x + (B.w - M * u) / 2, oy = B.y + (B.h - N * u) / 2, w = u * wq, seen = {}, loops = [], k;
    var P1 = C.pick([P0]), stud = rng() < 0.6;
    if (rng() < 0.5) g.rect(ox, oy, M * u, N * u, P1); else P1 = P0;
    for (k = 0; k < M; k++) {
      if (seen[k + 0.5 + ',0']) continue;
      var x = k + 0.5, y = 0, dx = 1, dy = 1, V = [[x, y]], guard = 0;
      seen[x + ',' + y] = 1;
      while (guard++ < 4000) {
        var tx = dx > 0 ? M - x : x, ty = dy > 0 ? N - y : y, t = Math.min(tx, ty);
        x += dx * t; y += dy * t; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
        if (Math.abs(t - tx) < 1e-9) dx = -dx; if (Math.abs(t - ty) < 1e-9) dy = -dy;
        if (x === V[0][0] && y === V[0][1]) break;
        V.push([x, y]); if (y === 0) seen[x + ',0'] = 1;
      }
      loops.push(V);
    }
    var ink = [C.pick([P0, P1])]; ink.push(C.pick([P0, P1, ink[0]])); ink.push(C.pick([P0, P1, ink[0], ink[1]]));
    var list = [], style = pickA(rng, ['Loop Colours', 'Banded Loops', 'Corner-Blocked']);
    loops.forEach(function (V, li) {
      var m = V.length, a = V[0], b = V[1 % m], len = Math.hypot(b[0] - a[0], b[1] - a[1]), f = 0.3536 / len;
      var st = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], pts = [st];
      for (var i = 1; i <= m; i++) pts.push(V[i % m]);
      pts.push(st);
      var T = polyPath(pts.map(function (p) { return [ox + p[0] * u, oy + p[1] * u]; }), function () { return u * 0.3; });
      var Sp = serpent(T, w, ink[li % 3], 0, T.len + 0.6), c2 = ink[(li + 1) % 3];
      if (style === 'Banded Loops') { var lam = u * 0.7071; for (var s = lam * 0.25; s < T.len; s += lam * 2) Sp.blocks.push([s, s + lam * 0.5, c2]); }
      else if (style === 'Corner-Blocked') segBlocks(Sp, function (sg) { return sg.t === 'A' ? c2 : null; });
      Sp.halo = P1; Sp.gap = Math.max(hair * 1.4, w * 0.16);
      list.push(Sp);
    });
    if (stud) { var sc = C.pick([P1, ink[0]]); for (var i2 = 1; i2 < M; i2++) for (var j2 = 1; j2 < N; j2++) if ((i2 + j2) % 2 === 1) g.disc(ox + i2 * u, oy + j2 * u, u * 0.09, sc); }
    var X = findCrossings(list, w * 0.45, w * 2.2); weave(list, X); drawWoven(g, list, X, hair);
    return M + '×' + N + ' Interlace · ' + loops.length + (loops.length > 1 ? ' Loops' : ' Loop') + ' · ' + X.length + ' Over/Under Crossings · ' + style;
  }

  var IMPL = {
    'metaball-spine': famMetaball, 'fillet-ribbon': famRibbon, 'coil-labyrinth': famCoil, 'twin-serpents': famTwin,
    'pearl-conduit': famPearl, 'zigzag-conduit': famZigzag, 'portal-coil': famPortal,
    'coiled-spiral': famSpiral, 'figure-eight-braid': famFig8, 'hilbert-labyrinth': famHilbert, 'mirror-s-totem': famMirror, 'celtic-loop-knot': famCeltic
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
  window.GenesisEngines['serpenta'] = {
    id: 'serpenta',
    name: 'SERPENTA',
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
          { name: 'Spine', value: structure }
        ]
      };
    }
  };
})();
