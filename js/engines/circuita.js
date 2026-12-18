// CIRCUITA — monumental multi-lane circuit poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 1 of 3 spun out of TRAKTA's Track Circuit family (TRAKTA itself is untouched).
// Every track is ONE exact C1 centreline built by a turtle from straight segments and exact
// circular arcs, rendered as 5-11 evenly spaced parallel lanes by exact offset curves (offset
// arcs keep their centre and change radius), so lanes can carry split / side / kerb accents like a
// motorsport or metro diagram. Each track lies on a ground-colour band; loops that cross get a
// strictly alternating over/under assignment (parity BFS over strands) and each bridge is redrawn
// on a ground-colour knockout halo. Bold ringed station discs and multi-ring interchange hubs lock
// onto straights, bends and shared crossings. Pure flat ink: no gradients, blur, shadows or text.
// Grounds: Paper Circuit (lightest colour), Obsidian Circuit (darkest) and Chroma Circuit (the most
// vivid mid colour, only when the palette has enough contrasting inks), printed over a faint
// metro-map street grid with diagonal avenues that runs edge to edge; the track panel itself
// bleeds past the frame so lanes are cropped by every edge. A printer's key of every ink in
// the bottom corner and +/-2 mono print grain keep every palette colour exact in the pixels.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Grand Loop [grand-loop]                 Twin Interchange [twin-interchange]
//   Nested Velodrome [nested-velodrome]     Metro Ring [metro-ring]
//   Figure Eight [figure-eight]             Serpentine Circuit [serpentine-circuit]
//   Hub Constellation [hub-constellation]
//   Cloverleaf Interchange [cloverleaf-interchange]   Parking Helix [parking-helix]
//   Dual-Gauge Eight [dual-gauge-eight]   Radial Turntable [radial-turntable]
//   Terraced Viaduct [terraced-viaduct]
// Traits (exactly 4): Family, Palette, Ground, Layout (e.g. "7-Lane · 3 Stations · Split Accent").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'grand-loop', name: 'Grand Loop', w: 5 },
    { id: 'twin-interchange', name: 'Twin Interchange', w: 5 },
    { id: 'nested-velodrome', name: 'Nested Velodrome', w: 5 },
    { id: 'metro-ring', name: 'Metro Ring', w: 5 },
    { id: 'figure-eight', name: 'Figure Eight', w: 5 },
    { id: 'serpentine-circuit', name: 'Serpentine Circuit', w: 5 },
    { id: 'hub-constellation', name: 'Hub Constellation', w: 5 },
    { id: 'cloverleaf-interchange', name: 'Cloverleaf Interchange', w: 5 },
    { id: 'parking-helix', name: 'Parking Helix', w: 5 },
    { id: 'dual-gauge-eight', name: 'Dual-Gauge Eight', w: 5 },
    { id: 'radial-turntable', name: 'Radial Turntable', w: 5 },
    { id: 'terraced-viaduct', name: 'Terraced Viaduct', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function RR(rng) {
    var f = function () { return rng(); };
    f.range = function (a, b) { return a + rng() * (b - a); };
    f.int = function (a, b) { return a + Math.floor(rng() * (b - a + 1 - 1e-9)); };
    f.pick = function (a) { return a[Math.floor(rng() * a.length * (1 - 1e-12))]; };
    return f;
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

  function makeColours(palette, rng, ground, chromaHex) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : ground === 'chroma' ? cols.filter(function (c) { return c.hex === chromaHex; })[0] : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    // K: the ink with most contrast to the ground (ink black on paper, light on obsidian)
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var usage = new Map();
    inks.forEach(function (c) { usage.set(c, 0); });
    usage.set(G, 0);
    function hexOf(x) { return typeof x === 'string' ? x : x.hex; }
    function find(h) { for (var i = 0; i < cols.length; i++) if (cols[i].hex === h) return cols[i]; return null; }
    // pick an ink unlike every excluded colour, preferring the least used
    function pick(excl, opts) {
      opts = opts || {};
      var ex = (excl || []).map(function (e) { return typeof e === 'string' ? find(e) : e; }).filter(Boolean);
      var pool = (opts.allowGround ? inks.concat([G]) : inks).filter(function (c) { return ex.indexOf(c) < 0; });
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
    function use(c) { var o = typeof c === 'string' ? find(c) : c; if (o) usage.set(o, usage.get(o) + 1); return hexOf(c); }
    var ordered = inks.slice().sort(function (a, b) { return cdist(a.rgb, G.rgb) - cdist(b.rgb, G.rgb); });
    return { cols: cols, G: G.hex, Grgb: G.rgb, inks: inks, K: K.hex, pick: pick, use: use, ordered: ordered.map(hexOf), unused: function () { return inks.filter(function (c) { return usage.get(c) === 0; }).map(hexOf); } };
  }


  /* ---------- turtle paths: lines + circular arcs, C1 by construction ---------- */
  function Turtle(x, y, h) { this.x = x; this.y = y; this.h = h; this.segs = []; }
  Turtle.prototype.line = function (d) {
    if (d <= 1e-9) return this;
    var x1 = this.x + d * Math.cos(this.h), y1 = this.y + d * Math.sin(this.h);
    this.segs.push({ t: 'L', x0: this.x, y0: this.y, x1: x1, y1: y1, len: d, h: this.h });
    this.x = x1; this.y = y1; return this;
  };
  Turtle.prototype.arc = function (r, sw) {
    var sg = sw > 0 ? 1 : -1, cx = this.x + r * Math.cos(this.h + sg * HP), cy = this.y + r * Math.sin(this.h + sg * HP);
    var a0 = Math.atan2(this.y - cy, this.x - cx), a1 = a0 + sw;
    this.segs.push({ t: 'A', cx: cx, cy: cy, r: r, a0: a0, a1: a1, len: r * Math.abs(sw) });
    this.x = cx + r * Math.cos(a1); this.y = cy + r * Math.sin(a1); this.h += sw; return this;
  };
  Turtle.prototype.path = function (closed) {
    var cum = [0], L = 0;
    this.segs.forEach(function (s) { L += s.len; cum.push(L); });
    return { segs: this.segs, closed: !!closed, len: L, cum: cum };
  };
  function segPoint(s, u) {
    if (s.t === 'L') { var f = s.len ? u / s.len : 0; return [s.x0 + (s.x1 - s.x0) * f, s.y0 + (s.y1 - s.y0) * f]; }
    var a = s.a0 + (s.a1 > s.a0 ? 1 : -1) * u / s.r; return [s.cx + s.r * Math.cos(a), s.cy + s.r * Math.sin(a)];
  }
  function pathPoint(p, s) {
    s = Math.max(0, Math.min(p.len, s));
    for (var i = 0; i < p.segs.length; i++) if (s <= p.cum[i + 1] + 1e-9) return segPoint(p.segs[i], s - p.cum[i]);
    var l = p.segs[p.segs.length - 1]; return segPoint(l, l.len);
  }
  // append the sub-path [s0, s1] (0 <= s0 < s1 <= len); cont = continue the current sub-path
  function traceRange(ctx, p, s0, s1, cont) {
    var st = pathPoint(p, s0);
    if (cont) ctx.lineTo(st[0], st[1]); else ctx.moveTo(st[0], st[1]);
    for (var i = 0; i < p.segs.length; i++) {
      var a = p.cum[i], b = p.cum[i + 1];
      if (b <= s0 || a >= s1) continue;
      var sg = p.segs[i], u0 = Math.max(s0, a) - a, u1 = Math.min(s1, b) - a;
      if (sg.t === 'L') { var q = segPoint(sg, u1); ctx.lineTo(q[0], q[1]); }
      else { var dir = sg.a1 > sg.a0 ? 1 : -1; ctx.arc(sg.cx, sg.cy, sg.r, sg.a0 + dir * u0 / sg.r, sg.a0 + dir * u1 / sg.r, dir < 0); }
    }
  }
  function tracePiece(ctx, p, s0, s1) {
    ctx.beginPath();
    if (!p.closed) { s0 = Math.max(0, s0); s1 = Math.min(p.len, s1); if (s1 <= s0) return false; traceRange(ctx, p, s0, s1, false); return true; }
    if (s1 - s0 >= p.len) { traceRange(ctx, p, 0, p.len, false); ctx.closePath(); return true; }
    if (s0 < 0) { traceRange(ctx, p, p.len + s0, p.len, false); traceRange(ctx, p, 0, s1, true); }
    else if (s1 > p.len) { traceRange(ctx, p, s0, p.len, false); traceRange(ctx, p, 0, s1 - p.len, true); }
    else traceRange(ctx, p, s0, s1, false);
    return true;
  }
  function traceFull(ctx, p) { ctx.beginPath(); traceRange(ctx, p, 0, p.len, false); if (p.closed) ctx.closePath(); }

  function samplePath(p, step, id) {
    var n = Math.max(2, Math.ceil(p.len / step)), out = [];
    for (var i = 0; i <= n; i++) { if (p.closed && i === n) break; var s = p.len * i / n, q = pathPoint(p, s); out.push({ x: q[0], y: q[1], s: s, id: id }); }
    return out;
  }
  // all crossings between / within sampled centrelines
  function findCrossings(paths, step) {
    var segs = [], cell = step * 2, hash = new Map(), out = [];
    paths.forEach(function (p, id) {
      var sm = samplePath(p, step, id), m = sm.length, last = p.closed ? m : m - 1;
      for (var i = 0; i < last; i++) segs.push({ a: sm[i], b: sm[(i + 1) % m], id: id, sa: sm[i].s, sb: (i + 1 === m) ? p.len : sm[i + 1].s });
    });
    segs.forEach(function (sg, si) {
      var x0 = Math.floor(Math.min(sg.a.x, sg.b.x) / cell), x1 = Math.floor(Math.max(sg.a.x, sg.b.x) / cell);
      var y0 = Math.floor(Math.min(sg.a.y, sg.b.y) / cell), y1 = Math.floor(Math.max(sg.a.y, sg.b.y) / cell);
      for (var x = x0; x <= x1; x++) for (var y = y0; y <= y1; y++) { var k = x * 100003 + y, l = hash.get(k); if (!l) hash.set(k, l = []); l.push(si); }
    });
    var seen = new Set();
    hash.forEach(function (l) {
      for (var i = 0; i < l.length; i++) for (var j = i + 1; j < l.length; j++) {
        var A = segs[l[i]], B = segs[l[j]], key = l[i] * 1e6 + l[j];
        if (seen.has(key)) continue; seen.add(key);
        if (A.id === B.id) { var P = paths[A.id], ds = Math.abs(A.sa - B.sa); if (P.closed) ds = Math.min(ds, P.len - ds); if (ds < step * 3) continue; }
        var rx = A.b.x - A.a.x, ry = A.b.y - A.a.y, sx = B.b.x - B.a.x, sy = B.b.y - B.a.y, den = rx * sy - ry * sx;
        if (Math.abs(den) < 1e-12) continue;
        var qx = B.a.x - A.a.x, qy = B.a.y - A.a.y, t = (qx * sy - qy * sx) / den, u = (qx * ry - qy * rx) / den;
        if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
        var ang = Math.abs(Math.atan2(Math.abs(den), rx * sx + ry * sy)); if (ang > HP) ang = PI - ang;
        out.push({ pa: A.id, sa: A.sa + (A.sb - A.sa) * t, pb: B.id, sb: B.sa + (B.sb - B.sa) * u, x: A.a.x + rx * t, y: A.a.y + ry * t, ang: ang });
      }
    });
    // dedupe (a crossing on a hash-cell border can be found twice)
    var res = [];
    out.sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    out.forEach(function (c) { for (var i = res.length - 1; i >= 0 && c.x - res[i].x < step; i--) if (Math.abs(res[i].y - c.y) < step) return; res.push(c); });
    return res;
  }
  // strictly alternating over/under: per-strand phase solved by parity BFS
  function solveWeave(paths, X) {
    var inc = paths.map(function () { return []; });
    X.forEach(function (c, ci) { inc[c.pa].push({ s: c.sa, ci: ci, side: 'a' }); inc[c.pb].push({ s: c.sb, ci: ci, side: 'b' }); });
    inc.forEach(function (l) { l.sort(function (a, b) { return a.s - b.s; }); l.forEach(function (e, k) { X[e.ci]['k' + e.side] = k; }); });
    var adj = paths.map(function () { return []; });
    X.forEach(function (c) { var w = 1 ^ ((c.ka ^ c.kb) & 1); adj[c.pa].push([c.pb, w]); adj[c.pb].push([c.pa, w]); });
    var ph = paths.map(function () { return -1; });
    for (var r = 0; r < paths.length; r++) {
      if (ph[r] >= 0) continue; ph[r] = 0; var Q = [r];
      while (Q.length) { var v = Q.shift(); adj[v].forEach(function (e) { if (ph[e[0]] < 0) { ph[e[0]] = ph[v] ^ e[1]; Q.push(e[0]); } }); }
    }
    X.forEach(function (c) { c.aOver = ((c.ka + ph[c.pa]) & 1) === 0; });
  }

  /* ---------- offset lanes on exact line/arc centrelines ---------- */
  function segPtOff(sg, u, d) {
    if (sg.t === 'L') { var f = sg.len ? u / sg.len : 0; return [sg.x0 + (sg.x1 - sg.x0) * f - d * Math.sin(sg.h), sg.y0 + (sg.y1 - sg.y0) * f + d * Math.cos(sg.h)]; }
    var dir = sg.a1 > sg.a0 ? 1 : -1, a = sg.a0 + dir * u / sg.r, rr = Math.max(0.01, sg.r - dir * d);
    return [sg.cx + rr * Math.cos(a), sg.cy + rr * Math.sin(a)];
  }
  function ptOff(p, s, d) {
    s = Math.max(0, Math.min(p.len, s));
    for (var i = 0; i < p.segs.length; i++) if (s <= p.cum[i + 1] + 1e-9) return segPtOff(p.segs[i], s - p.cum[i], d);
    var l = p.segs[p.segs.length - 1]; return segPtOff(l, l.len, d);
  }
  function rangeOff(ctx, p, s0, s1, cont, d) {
    var st = ptOff(p, s0, d);
    if (cont) ctx.lineTo(st[0], st[1]); else ctx.moveTo(st[0], st[1]);
    for (var i = 0; i < p.segs.length; i++) {
      var a = p.cum[i], b = p.cum[i + 1];
      if (b <= s0 || a >= s1) continue;
      var sg = p.segs[i], u0 = Math.max(s0, a) - a, u1 = Math.min(s1, b) - a;
      if (sg.t === 'L') { var q = segPtOff(sg, u1, d); ctx.lineTo(q[0], q[1]); }
      else { var dir = sg.a1 > sg.a0 ? 1 : -1; ctx.arc(sg.cx, sg.cy, Math.max(0.01, sg.r - dir * d), sg.a0 + dir * u0 / sg.r, sg.a0 + dir * u1 / sg.r, dir < 0); }
    }
  }
  function addPiece(ctx, p, s0, s1, d) {
    if (s0 === undefined || (p.closed && s1 - s0 >= p.len)) { rangeOff(ctx, p, 0, p.len, false, d); if (p.closed) ctx.closePath(); return; }
    if (!p.closed) { s0 = Math.max(0, s0); s1 = Math.min(p.len, s1); if (s1 > s0) rangeOff(ctx, p, s0, s1, false, d); return; }
    if (s0 < 0) { rangeOff(ctx, p, p.len + s0, p.len, false, d); rangeOff(ctx, p, 0, s1, true, d); }
    else if (s1 > p.len) { rangeOff(ctx, p, s0, p.len, false, d); rangeOff(ctx, p, 0, s1 - p.len, true, d); }
    else rangeOff(ctx, p, s0, s1, false, d);
  }
  function laneSpec(T, n, ratio, cols, G) {
    var s = T / (n + (n - 1) * ratio), g = s * ratio, offs = [];
    for (var i = 0; i < n; i++) offs.push(-T / 2 + s / 2 + i * (s + g));
    return { T: T, n: n, s: s, g: g, offs: offs, cols: cols, G: G, band: Math.max(1, s * 0.9) };
  }
  function paintTrack(ctx, p, sp, s0, s1) {
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.miterLimit = 10;
    ctx.beginPath(); addPiece(ctx, p, s0, s1, 0); ctx.strokeStyle = sp.G; ctx.lineWidth = sp.T + sp.band; ctx.stroke();
    var done = {};
    for (var i = 0; i < sp.n; i++) {
      var c = sp.cols[i]; if (done[c]) continue; done[c] = 1;
      ctx.beginPath();
      for (var j = i; j < sp.n; j++) if (sp.cols[j] === c) addPiece(ctx, p, s0, s1, sp.offs[j]);
      ctx.strokeStyle = c; ctx.lineWidth = sp.s; ctx.stroke();
    }
  }
  function weave(paths, T, skip) {
    var X = findCrossings(paths, T / 4);
    if (skip) X = X.filter(function (c) { return !skip(c); });
    if (X.length) solveWeave(paths, X);
    return X;
  }
  function paintBridges(ctx, paths, specs, X) {
    X.forEach(function (c) {
      var o = c.aOver ? c.pa : c.pb, s = c.aOver ? c.sa : c.sb, sp = specs[o], p = paths[o];
      var th = Math.max(c.ang, 0.4), T = sp.T, halo = T * 0.14, L = (T / 2 + halo) / Math.sin(th) + (T / 2) / Math.tan(th) + T * 0.08, e = T * 0.1;
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      ctx.beginPath(); addPiece(ctx, p, s - L, s + L, 0); ctx.strokeStyle = sp.G; ctx.lineWidth = T + 2 * halo; ctx.stroke();
      paintTrack(ctx, p, sp, s - L - e, s + L + e);
    });
  }
  function disc(ctx, x, y, r, c) { if (r <= 0) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  // station ring: halo, solid ring, crisp hole, core; hubs: concentric multi-ring
  function station(ctx, st, G) {
    var R = st.R;
    disc(ctx, st.x, st.y, R * 1.2, G);
    if (st.hub) {
      var k = st.rings || 3, cols = st.cols, w = R / (2 * k + 1);
      for (var i = 0; i < 2 * k + 1; i++) disc(ctx, st.x, st.y, R - i * w, i % 2 ? G : cols[(i / 2) % cols.length]);
      disc(ctx, st.x, st.y, w * 0.45, G);
      return;
    }
    disc(ctx, st.x, st.y, R, st.cols[0]); disc(ctx, st.x, st.y, R * 0.62, G); disc(ctx, st.x, st.y, R * 0.36, st.cols[1] || st.cols[0]);
  }
  function panel(W, H, S, f) { var m = Math.round(S * f); return { x: m, y: m, w: W - 2 * m, h: H - 2 * m }; }
  // closed loop around convex centre polygon Q at radius rho (clockwise on screen)
  function convexLoop(Q, rho) {
    if (Q.length === 1) return new Turtle(Q[0][0], Q[0][1] - rho, 0).arc(rho, TAU).path(true);
    var a = 0, i; for (i = 0; i < Q.length; i++) { var p = Q[i], q = Q[(i + 1) % Q.length]; a += p[0] * q[1] - q[0] * p[1]; }
    if (Q.length > 2 && a < 0) Q = Q.slice().reverse();
    var n = Q.length, hs = [], ls = [];
    for (i = 0; i < n; i++) { var e = [Q[(i + 1) % n][0] - Q[i][0], Q[(i + 1) % n][1] - Q[i][1]]; hs.push(Math.atan2(e[1], e[0])); ls.push(Math.hypot(e[0], e[1])); }
    var tu = new Turtle(Q[0][0] + rho * Math.sin(hs[0]), Q[0][1] - rho * Math.cos(hs[0]), hs[0]);
    for (i = 0; i < n; i++) {
      tu.line(ls[i]);
      var tn = n === 2 ? PI : hs[(i + 1) % n] - hs[i]; while (tn <= 0) tn += TAU; while (tn > TAU) tn -= TAU;
      tu.arc(rho, tn);
    }
    return tu.path(true);
  }
  // rounded polygon through vertices P with per-vertex radii (any turns)
  function roundPoly(P, rads) {
    var n = P.length, hs = [], ls = [], th = [], tl = [], i;
    for (i = 0; i < n; i++) { var e = [P[(i + 1) % n][0] - P[i][0], P[(i + 1) % n][1] - P[i][1]]; hs.push(Math.atan2(e[1], e[0])); ls.push(Math.hypot(e[0], e[1])); }
    for (i = 0; i < n; i++) { var d = hs[i] - hs[(i - 1 + n) % n]; while (d > PI) d -= TAU; while (d < -PI) d += TAU; th.push(d); tl.push(rads[i] * Math.tan(Math.abs(d) / 2)); }
    var tu = new Turtle(P[0][0] + Math.cos(hs[0]) * tl[0], P[0][1] + Math.sin(hs[0]) * tl[0], hs[0]);
    for (i = 0; i < n; i++) { var j = (i + 1) % n; tu.line(ls[i] - tl[i] - tl[j]); tu.arc(rads[j], th[j]); }
    return tu.path(true);
  }
  function straights(p, minLen) { var out = []; p.segs.forEach(function (sg, i) { if (sg.t === 'L' && sg.len >= minLen) out.push({ s: p.cum[i] + sg.len / 2, i: i, len: sg.len, s0: p.cum[i] }); }); return out; }
  function bends(p) { var out = []; p.segs.forEach(function (sg, i) { if (sg.t === 'A') out.push({ s: p.cum[i] + sg.len / 2, i: i, sw: sg.a1 - sg.a0 }); }); return out; }
  function clearOf(x, y, list, d) { for (var i = 0; i < list.length; i++) if (Math.hypot(list[i].x - x, list[i].y - y) < d) return false; return true; }
  function rayRect(x, y, ux, uy, B) {
    var t = 1e9;
    if (ux > 1e-9) t = Math.min(t, (B.x + B.w - x) / ux); if (ux < -1e-9) t = Math.min(t, (B.x - x) / ux);
    if (uy > 1e-9) t = Math.min(t, (B.y + B.h - y) / uy); if (uy < -1e-9) t = Math.min(t, (B.y - y) / uy);
    return t;
  }
  var SCHEMES = [{ id: 'mono', name: 'Mono', w: 2 }, { id: 'split', name: 'Split Accent', w: 4 }, { id: 'side', name: 'Side Split', w: 3 }, { id: 'kerb', name: 'Kerb Edge', w: 2 }, { id: 'alt', name: 'Alternating', w: 2 }];
  function laneCols(sc, n, A, Bc, acc) {
    var out = [], L = Math.ceil(n / 2);
    for (var i = 0; i < n; i++) {
      var dp = Math.min(i, n - 1 - i);
      out.push(sc === 'mono' ? A : sc === 'split' ? (dp < L / 2 ? A : Bc) : sc === 'side' ? (i < Math.floor(n / 2) ? A : (i > (n - 1) / 2 ? Bc : acc)) : sc === 'kerb' ? (i === 0 || i === n - 1 ? acc : A) : (i % 2 ? Bc : A));
    }
    return out;
  }
  function inkSet(C) { var k2 = C.pick([C.G, C.K]), a = C.pick([C.G, C.K, k2]), a2 = C.pick([C.G, C.K, k2, a]); C.use(C.K); return { K: C.K, k2: k2, acc: a, acc2: a2 }; }

  /* ---------- 1. Grand Loop ---------- */
  function famGrand(C, R, B, mn) {
    var N = R.int(4, 6), Tf = R.range(0.58, 0.7), G = mn / (N + Tf);
    var cols = Math.max(2, Math.floor(B.w / G - Tf + 1e-6)), rows = Math.max(2, Math.floor(B.h / G - Tf + 1e-6));
    var ox = B.x + (B.w - cols * G) / 2, oy = B.y + (B.h - rows * G) / 2, cell = null, poly = null, tries, i, j;
    function has(c, i, j) { return i >= 0 && j >= 0 && i < cols && j < rows && c[j * cols + i]; }
    for (tries = 0; tries < 80 && !poly; tries++) {
      cell = new Array(cols * rows).fill(0);
      var target = Math.max(3, Math.round(cols * rows * R.range(0.5, 0.74))), cnt = 1, ci = Math.floor(cols / 2), cj = Math.floor(rows / 2);
      var mi = ci, Mi = ci, mj = cj, Mj = cj; cell[cj * cols + ci] = 1;
      for (var g2 = 0; g2 < 9000 && (cnt < target || mi > 0 || mj > 0 || Mi < cols - 1 || Mj < rows - 1); g2++) {
        var i0 = Math.floor(R() * cols), j0 = Math.floor(R() * rows);
        if (cell[j0 * cols + i0] || !(has(cell, i0 - 1, j0) || has(cell, i0 + 1, j0) || has(cell, i0, j0 - 1) || has(cell, i0, j0 + 1))) continue;
        cell[j0 * cols + i0] = 1; cnt++; mi = Math.min(mi, i0); Mi = Math.max(Mi, i0); mj = Math.min(mj, j0); Mj = Math.max(Mj, j0);
      }
      if (mi > 0 || mj > 0 || Mi < cols - 1 || Mj < rows - 1) continue;
      var bad = false;
      for (j = -1; j < rows && !bad; j++) for (i = -1; i < cols; i++) { var a = has(cell, i, j), b = has(cell, i + 1, j), c = has(cell, i, j + 1), d = has(cell, i + 1, j + 1); if ((a && d && !b && !c) || (b && c && !a && !d)) { bad = true; break; } }
      if (bad) continue;
      var nxt = new Map();
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) if (cell[j * cols + i]) {
        if (!has(cell, i, j - 1)) nxt.set(i + ',' + j, [i + 1, j]);
        if (!has(cell, i + 1, j)) nxt.set((i + 1) + ',' + j, [i + 1, j + 1]);
        if (!has(cell, i, j + 1)) nxt.set((i + 1) + ',' + (j + 1), [i, j + 1]);
        if (!has(cell, i - 1, j)) nxt.set(i + ',' + (j + 1), [i, j]);
      }
      var v = nxt.keys().next().value.split(',').map(Number), loop = [v], guard = 0;
      while (guard++ < 10000) { var w = nxt.get(v[0] + ',' + v[1]); if (w[0] === loop[0][0] && w[1] === loop[0][1]) break; loop.push(w); v = w; }
      if (loop.length !== nxt.size) continue;
      var vs = loop.filter(function (q, idx) { var pq = loop[(idx - 1 + loop.length) % loop.length], nq = loop[(idx + 1) % loop.length]; return (q[0] - pq[0]) * (nq[1] - q[1]) - (q[1] - pq[1]) * (nq[0] - q[0]) !== 0; });
      if (vs.length >= (tries < 60 ? 6 : 4)) poly = vs;
    }
    if (!poly) { poly = [[0, 0], [cols, 0], [cols, rows], [0, rows]]; cell = new Array(cols * rows).fill(1); }
    var nv = poly.length, rads = poly.map(function () { return 0.5; });
    function el(a, b) { return Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); }
    function filled(x0, y0, x1, y1) { for (var y = Math.min(y0, y1); y < Math.max(y0, y1); y++) for (var x = Math.min(x0, x1); x < Math.max(x0, x1); x++) if (!has(cell, x, y)) return false; return true; }
    for (i = 0; i < nv; i++) {
      if (R() > 0.6) continue;
      var P0 = poly[(i - 1 + nv) % nv], P1 = poly[i], P2 = poly[(i + 1) % nv];
      var cr = (P1[0] - P0[0]) * (P2[1] - P1[1]) - (P1[1] - P0[1]) * (P2[0] - P1[0]);
      if (cr <= 0) continue;
      var lin = el(P0, P1), lout = el(P1, P2);
      if (lin < 2 || lout < 2 || lin < 1 + rads[(i - 1 + nv) % nv] || lout < 1 + rads[(i + 1) % nv]) continue;
      var ax = Math.sign(P0[0] - P1[0]) * 2, ay = Math.sign(P0[1] - P1[1]) * 2, bx = Math.sign(P2[0] - P1[0]) * 2, by = Math.sign(P2[1] - P1[1]) * 2;
      if (filled(P1[0], P1[1], P1[0] + ax + bx, P1[1] + ay + by)) rads[i] = 1;
    }
    var path = roundPoly(poly.map(function (q) { return [ox + q[0] * G, oy + q[1] * G]; }), rads.map(function (r) { return r * G; }));
    var n = R.int(5, 11), T = G * Tf, sc = weighted(R, SCHEMES), I = inkSet(C);
    var sp = laneSpec(T, n, R.range(0.55, 1.0), laneCols(sc.id, n, I.K, I.k2, I.acc), C.G);
    var cand = straights(path, G * 0.9).map(function (o) { o.pri = 0; return o; }).concat(bends(path).filter(function (b) { return b.sw > 0; }).map(function (o) { o.pri = 1; return o; }));
    cand.forEach(function (o) { o.r = R() + o.pri; }); cand.sort(function (a, b) { return a.r - b.r; });
    var ns = R.int(2, 5), st = [];
    cand.forEach(function (o) { if (st.length >= ns) return; var q = pathPoint(path, o.s); if (clearOf(q[0], q[1], st, G * 1.5)) st.push({ x: q[0], y: q[1], R: T * (st.length ? 0.6 : 0.74), hub: st.length === 0, rings: 2, cols: st.length ? [I.acc, I.K] : [I.acc, I.k2] }); });
    return { layers: [{ paths: [path], specs: [sp], X: [] }], stations: st, layout: n + '-Lane · ' + st.length + ' Stations · ' + sc.name };
  }

  function rrect(x0, y0, x1, y1, r) { return convexLoop([[x0 + r, y0 + r], [x1 - r, y0 + r], [x1 - r, y1 - r], [x0 + r, y1 - r]], r); }

  /* ---------- 2. Twin Interchange ---------- */
  function famTwin(C, R, B, mn) {
    var tall = B.h > B.w, Lw = tall ? B.h : B.w, Sh = tall ? B.w : B.h, best = null, kind;
    function M(u0, v0, u1, v1) { return tall ? [B.x + v0, B.y + u0, B.x + v1, B.y + u1] : [B.x + u0, B.y + v0, B.x + u1, B.y + v1]; }
    for (var tr = 0; tr < 40 && !best; tr++) {
      kind = R.pick(['Cross', 'Offset', 'Chain']);
      var T = mn * R.range(0.085, 0.12), h = T / 2, A, Bb, maxA, maxB;
      if (kind === 'Cross') {
        var hA = Sh * R.range(0.4, 0.56), dv = Sh * R.range(-0.08, 0.08), wB = Lw * R.range(0.28, 0.42), du = Lw * R.range(-0.12, 0.12);
        A = [h, Sh / 2 + dv - hA / 2, Lw - h, Sh / 2 + dv + hA / 2]; Bb = [Lw / 2 + du - wB / 2, h, Lw / 2 + du + wB / 2, Sh - h];
        maxA = Math.min(hA / 2, Bb[0] - A[0] - T * 1.2); maxB = Math.min(wB / 2, A[1] - Bb[1] - T * 1.2);
      } else if (kind === 'Offset') {
        var fw = R.range(0.6, 0.7), fh = R.range(0.62, 0.74);
        A = [h, h, Lw * fw, Sh * fh]; Bb = [Lw * (1 - fw), Sh * (1 - fh), Lw - h, Sh - h];
        maxA = Math.min(A[2] - Bb[0], A[3] - Bb[1]) - T * 1.2; maxB = maxA;
      } else {
        var fa = R.range(0.55, 0.62), fb = R.range(0.55, 0.62), q = R.range(0.16, 0.24);
        A = [h, h, Lw * fa, Sh - h]; Bb = [Lw * (1 - fb), Sh * q, Lw - h, Sh * (1 - q)];
        maxA = Math.min((A[2] - A[0]) / 2, Bb[1] - A[1] - T * 1.2); maxB = Math.min((Bb[3] - Bb[1]) / 2, A[2] - Bb[0] - T * 1.2, Bb[2] - A[2] - T * 1.2);
      }
      if (maxA < T * 0.85 || maxB < T * 0.85) continue;
      var rA = R.range(T * 0.85, maxA), rB = R.range(T * 0.85, maxB), a = M.apply(null, A), b = M.apply(null, Bb);
      var paths = [rrect(a[0], a[1], a[2], a[3], rA), rrect(b[0], b[1], b[2], b[3], rB)];
      var X = weave(paths, T), ok = X.length === (kind === 'Cross' ? 4 : 2);
      X.forEach(function (c) { if (c.ang < 1.0) ok = false; });
      if (ok) best = { paths: paths, X: X, T: T };
    }
    if (!best) { var T0 = mn * 0.1; kind = 'Cross'; var p0 = [rrect(B.x + T0, B.y + B.h * 0.3, B.x + B.w - T0, B.y + B.h * 0.7, T0), rrect(B.x + B.w * 0.35, B.y + T0, B.x + B.w * 0.65, B.y + B.h - T0, T0)]; best = { paths: p0, X: weave(p0, T0), T: T0 }; }
    var n = R.int(5, 11), I = inkSet(C), ratio = R.range(0.55, 1.0), sa = weighted(R, SCHEMES), sb = weighted(R, SCHEMES), T = best.T;
    var specs = [laneSpec(T, n, ratio, laneCols(sa.id, n, I.K, I.acc, I.k2), C.G), laneSpec(T, n, ratio, laneCols(sb.id, n, I.k2, I.acc2, I.acc), C.G)];
    var st = [], hubs = 0;
    if (kind === 'Cross') { var hx = best.X[Math.floor(R() * best.X.length)]; st.push({ x: hx.x, y: hx.y, R: T * 0.95, hub: true, rings: 3, cols: [I.acc, I.K, I.acc2] }); hubs = 1; }
    best.paths.forEach(function (p, k) {
      var c = straights(p, T * 3), want = R.int(1, 2), got = 0;
      c.sort(function (a, b) { return b.len - a.len; });
      c.forEach(function (o) { if (got >= want) return; var q = pathPoint(p, o.s); if (clearOf(q[0], q[1], best.X, T * 2.2) && clearOf(q[0], q[1], st, T * 2.4)) { got++; st.push({ x: q[0], y: q[1], R: T * 0.62, cols: k ? [I.acc2, I.k2] : [I.acc, I.K] }); } });
    });
    return { layers: [{ paths: best.paths, specs: specs, X: best.X }], stations: st, layout: n + '-Lane · ' + (best.X.length - hubs) + ' Bridges · ' + (hubs ? 'Interchange Hub' : kind + ' Transfer') };
  }

  /* ---------- 3. Nested Velodrome ---------- */
  function famVelodrome(C, R, B, mn) {
    var m = R() < 0.55 ? 2 : 3, T = mn * (m === 3 ? R.range(0.06, 0.075) : R.range(0.07, 0.095)), sciss = R() < 0.4;
    var D = T * (sciss ? R.range(2.1, 2.4) : R.range(1.4, 1.75)), ar = Math.max(B.w, B.h) / Math.min(B.w, B.h), tall = B.h > B.w;
    var shape = ar > 1.3 ? R.pick(['Stadium', 'Rounded', 'Octagon']) : R.pick(['Rounded', 'Octagon']);
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, Q, rho0, sh = Math.min(B.w, B.h);
    if (shape === 'Stadium') {
      rho0 = (sh - T) / 2; var hs = (Math.max(B.w, B.h) - T) / 2 - rho0;
      Q = tall ? [[cx, cy - hs], [cx, cy + hs]] : [[cx - hs, cy], [cx + hs, cy]];
      if (rho0 - (m - 1) * D < T * 0.8) m = 2;
    } else {
      rho0 = Math.min((m - 1) * D + T * R.range(0.8, 1.8), sh / 2 - T);
      var q = rho0 + T / 2, x0 = B.x + q, x1 = B.x + B.w - q, y0 = B.y + q, y1 = B.y + B.h - q;
      if (shape === 'Rounded') Q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      else { var c = Math.min(x1 - x0, y1 - y0) * R.range(0.2, 0.36); Q = [[x0 + c, y0], [x1 - c, y0], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1], [x0 + c, y1], [x0, y1 - c], [x0, y0 + c]]; }
    }
    var loops = [];
    for (var k = 0; k < m; k++) loops.push(convexLoop(Q, Math.max(T * 0.7, rho0 - k * D)));
    var alpha = PI / 4, rr = Math.min(T * 1.1, D / (2 * (1 - Math.cos(alpha))) * 0.9), l = (D - 2 * rr * (1 - Math.cos(alpha))) / Math.sin(alpha), Lc = 2 * rr * Math.sin(alpha) + l * Math.cos(alpha);
    var conns = [], junc = [];
    for (k = 0; k < m - 1; k++) {
      var cand = straights(loops[k], Lc + T * 3), want = R.int(1, 2);
      for (var t = 0; t < want && cand.length; t++) {
        var o = cand.splice(Math.floor(R() * cand.length), 1)[0], sg = loops[k].segs[o.i], u = R.range(T * 1.5, sg.len - Lc - T * 1.5);
        var X0 = segPoint(sg, u), h = sg.h;
        conns.push(new Turtle(X0[0], X0[1], h).arc(rr, alpha).line(l).arc(rr, -alpha).path(false));
        junc.push({ x: X0[0], y: X0[1] }, { x: X0[0] + Lc * Math.cos(h), y: X0[1] + Lc * Math.sin(h) });
        if (sciss) {
          var Y0 = [X0[0] - D * Math.sin(h), X0[1] + D * Math.cos(h)];
          conns.push(new Turtle(Y0[0], Y0[1], h).arc(rr, -alpha).line(l).arc(rr, alpha).path(false));
        }
      }
    }
    var n = R.int(5, 9), I = inkSet(C), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES);
    var mains = [I.K, I.k2, I.acc2];
    var specs = loops.map(function (p, k) { return laneSpec(T, n, ratio, laneCols(sc.id, n, mains[k], k ? I.K : I.acc, I.acc), C.G); });
    var cspecs = conns.map(function (p, k) { return laneSpec(T, n, ratio, laneCols(sc.id, n, k % 2 ? I.k2 : I.K, I.acc, I.acc), C.G); });
    var CX = weave(conns, T), inner = loops[m - 1], ns = R.int(3, 6), ph = R(), st = [];
    for (var i = 0; i < ns * 2 && st.length < ns; i++) {
      var q2 = pathPoint(inner, ((ph + i / (ns * 2)) % 1) * inner.len);
      if (i % 2 === 0 && clearOf(q2[0], q2[1], junc, T * 2.5) && clearOf(q2[0], q2[1], st, T * 2.2)) st.push({ x: q2[0], y: q2[1], R: T * 0.62, cols: [I.acc, I.K] });
    }
    if (R() < 0.6) { var q3 = pathPoint(loops[0], R() * loops[0].len); if (clearOf(q3[0], q3[1], junc, T * 2.5)) st.push({ x: q3[0], y: q3[1], R: T * 0.78, hub: true, rings: 2, cols: [I.acc2, I.K] }); }
    return { layers: [{ paths: conns, specs: cspecs, X: CX }, { paths: loops, specs: specs, X: [] }], stations: st, layout: m + ' Loops · ' + n + '-Lane · ' + conns.length + (sciss ? ' Scissors' : ' Crossovers') };
  }

  /* ---------- 4. Metro Ring ---------- */
  function famMetro(C, R, B, mn) {
    var T = mn * R.range(0.07, 0.095), ar = Math.max(B.w, B.h) / Math.min(B.w, B.h), tall = B.h > B.w, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
    var shape = ar > 1.25 ? R.pick(['Stadium', 'Octagon', 'Rounded']) : R.pick(['Circle', 'Octagon', 'Rounded']);
    var rb = T * R.range(1.1, 1.4), rt = T * R.range(1.1, 1.5), need = rb + 2 * rt + T * 2.2, ring, Q, rho, spurs;
    for (var at = 0; at < 12; at++) {
      var fs = R.range(0.8, 0.95) * Math.pow(0.93, at), hS = (Math.min(B.w, B.h) / 2 - T / 2) * fs, hL = ar > 1.25 ? Math.max(hS * 0.6, Math.min((Math.max(B.w, B.h) / 2 - T / 2) * R.range(0.55, 0.72), Math.max(B.w, B.h) / 2 - need - T)) : hS * R.range(0.85, 1);
      if (shape === 'Circle' || (shape === 'Stadium' && hL - hS < T)) { shape = 'Circle'; hL = hS; }
      var hx = tall ? hS : hL, hy = tall ? hL : hS;
      if (shape === 'Circle') { rho = Math.min(hx, hy); Q = [[cx, cy]]; }
      else if (shape === 'Stadium') { rho = Math.min(hx, hy); var d = Math.max(hx, hy) - rho; Q = tall ? [[cx, cy - d], [cx, cy + d]] : [[cx - d, cy], [cx + d, cy]]; }
      else if (shape === 'Rounded') { rho = Math.min(hx, hy) * R.range(0.35, 0.6); Q = [[cx - hx + rho, cy - hy + rho], [cx + hx - rho, cy - hy + rho], [cx + hx - rho, cy + hy - rho], [cx - hx + rho, cy + hy - rho]]; }
      else { rho = T * R.range(0.9, 1.3); var ax = hx - rho, ay = hy - rho, c = Math.min(ax, ay) * R.range(0.38, 0.55); Q = [[cx - ax + c, cy - ay], [cx + ax - c, cy - ay], [cx + ax, cy - ay + c], [cx + ax, cy + ay - c], [cx + ax - c, cy + ay], [cx - ax + c, cy + ay], [cx - ax, cy + ay - c], [cx - ax, cy - ay + c]]; }
      var dirs = [];
      for (var k = 0; k < 8; k++) {
        var ps = k * PI / 4, ux = Math.cos(ps), uy = Math.sin(ps), bd = -1e9, pts = [];
        Q.forEach(function (q) { var v = q[0] * ux + q[1] * uy; if (v > bd + 1e-6) { bd = v; pts = [q]; } else if (Math.abs(v - bd) <= 1e-6) pts.push(q); });
        var px = 0, py = 0; pts.forEach(function (q) { px += q[0] / pts.length; py += q[1] / pts.length; });
        px += rho * ux; py += rho * uy;
        var room = rayRect(px, py, ux, uy, B);
        if (room >= rb + T * 2.6) dirs.push({ k: k, ps: ps, x: px, y: py, room: room, r: room * R.range(0.8, 1.2) });
      }
      dirs.sort(function (a, b) { return b.r - a.r; });
      var want = R.int(3, 4); spurs = [];
      dirs.forEach(function (d) { if (spurs.length < want && spurs.every(function (s) { var dk = Math.abs(s.k - d.k) % 8; return Math.min(dk, 8 - dk) >= 2; })) spurs.push(d); });
      if (spurs.length >= 2) break;
    }
    ring = convexLoop(Q, rho);
    var I = inkSet(C), n = R.int(5, 9), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES), spurCols = [I.k2, I.acc, I.acc2, I.K];
    var under = [], uspec = [], tops = [], tspec = [], st = [];
    var ringSpec = laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.acc, I.k2), C.G);
    spurs.forEach(function (d, i) {
      var side = R() < 0.5 ? 1 : -1, h = d.ps + side * HP, term = R() < 0.55 && d.room >= need ? 'loop' : 'hub';
      var X0 = [d.x - rb * Math.cos(h), d.y - rb * Math.sin(h)];
      var Ls = d.room - rb - (term === 'loop' ? rt : T * 1.05) - T * 0.7;
      var tu = new Turtle(X0[0], X0[1], h).arc(rb, -side * HP).line(Ls), p = tu.path(false), col = spurCols[i % spurCols.length];
      var sp = laneSpec(T, n, ratio, laneCols(sc.id, n, col, col === I.K ? I.k2 : I.K, I.acc), C.G);
      under.push(p); uspec.push(sp);
      if (term === 'loop') { var cl = new Turtle(tu.x, tu.y, tu.h).arc(rt, -side * TAU).path(true); tops.push(cl); tspec.push(sp); }
      else st.push({ x: tu.x, y: tu.y, R: T * 1.0, hub: true, rings: 2, cols: [col, I.acc] });
      if (R() < 0.4) st.push({ x: d.x, y: d.y, R: T * 0.88, hub: true, rings: 2, cols: [I.acc, col] });
    });
    var ns = R.int(2, 4), ph = R();
    for (var j = 0; j < 16 && ns > 0; j++) { var q = pathPoint(ring, ((ph + j / 16) % 1) * ring.len); if (clearOf(q[0], q[1], spurs, rb + T * 2) && clearOf(q[0], q[1], st, T * 2.5)) { st.push({ x: q[0], y: q[1], R: T * 0.6, cols: [I.acc, I.K] }); ns--; j += 2; } }
    return { layers: [{ paths: under, specs: uspec, X: [] }, { paths: [ring].concat(tops), specs: [ringSpec].concat(tspec), X: [] }], stations: st, layout: n + '-Lane · ' + spurs.length + ' Spurs · ' + shape + ' Ring' };
  }

  /* ---------- 5. Figure Eight ---------- */
  function famEight(C, R, B, mn) {
    var r1 = 1, r2 = R() < 0.4 ? R.range(0.74, 0.95) : 1, Tu = R.range(0.36, 0.5), c = (r1 + r2 + Tu * R.range(1.8, 2.4)) / 2;
    var variant = R.pick(['Inner Rings', 'Lobe Hubs', 'Open']), best = null;
    [0, HP, PI / 4, -PI / 4].forEach(function (phi) {
      var ex = 0, ey = 0;
      [[-c, r1], [c, r2]].forEach(function (o) { var x = o[0] * Math.cos(phi), y = o[0] * Math.sin(phi), rr = o[1] + Tu * 0.6; ex = Math.max(ex, Math.abs(x) + rr); ey = Math.max(ey, Math.abs(y) + rr); });
      var s = Math.min(B.w / (2 * ex), B.h / (2 * ey)) * (1 + R() * 0.03);
      if (!best || s > best.s) best = { s: s, phi: phi };
    });
    var s = best.s * 0.99, phi = best.phi, cx = B.x + B.w / 2, cy = B.y + B.h / 2, ax = Math.cos(phi), ay = Math.sin(phi);
    if (R() < 0.5) { phi += PI; ax = -ax; ay = -ay; }
    var R1 = r1 * s, R2 = r2 * s, cc = c * s, T = Tu * s;
    var C1 = [cx - ax * cc, cy - ay * cc], C2 = [cx + ax * cc, cy + ay * cc], X = [C1[0] + (C2[0] - C1[0]) * R1 / (R1 + R2), C1[1] + (C2[1] - C1[1]) * R1 / (R1 + R2)];
    var d1 = Math.hypot(X[0] - C1[0], X[1] - C1[1]), d2 = Math.hypot(X[0] - C2[0], X[1] - C2[1]), beta = Math.asin(R2 / d2), t1 = Math.sqrt(d1 * d1 - R1 * R1), t2 = Math.sqrt(d2 * d2 - R2 * R2);
    var path = new Turtle(X[0], X[1], phi - beta).line(t2).arc(R2, PI + 2 * beta).line(t1 + t2).arc(R1, -(PI + 2 * beta)).line(t1).path(true);
    var I = inkSet(C), n = R.int(5, 11), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES);
    var sp = laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.acc, I.k2), C.G), paths = [path], specs = [sp];
    var XX = weave(paths, T), st = [];
    st.push({ x: C2[0] + ax * R2, y: C2[1] + ay * R2, R: T * 0.66, cols: [I.acc, I.K] }, { x: C1[0] - ax * R1, y: C1[1] - ay * R1, R: T * 0.66, cols: [I.acc2, I.K] });
    if (variant === 'Inner Rings') {
      [[C1, R1], [C2, R2]].forEach(function (o, k) {
        var D = T * R.range(1.45, 1.8), ri = o[1] - D; if (ri < T * 0.8) return;
        var ip = new Turtle(o[0][0], o[0][1] - ri, 0).arc(ri, TAU).path(true);
        paths.push(ip); specs.push(laneSpec(T, n, ratio, laneCols(sc.id, n, k ? I.k2 : I.acc2, I.K, I.acc), C.G));
        var a = R() * TAU; st.push({ x: o[0][0] + ri * Math.cos(a), y: o[0][1] + ri * Math.sin(a), R: T * 0.58, cols: [I.acc, I.k2] });
      });
    } else if (variant === 'Lobe Hubs') {
      [[C1, R1], [C2, R2]].forEach(function (o, k) { st.push({ x: o[0][0], y: o[0][1], R: (o[1] - T * 0.9) * R.range(0.5, 0.72), hub: true, rings: R.int(2, 4), cols: k ? [I.acc, I.K, I.k2] : [I.acc2, I.k2, I.K] }); });
    }
    var orient = Math.abs(Math.sin(phi)) < 0.2 ? 'Horizontal' : Math.abs(Math.cos(phi)) < 0.2 ? 'Vertical' : 'Diagonal';
    return { layers: [{ paths: paths, specs: specs, X: XX }], stations: st, layout: n + '-Lane · ' + orient + ' · ' + variant };
  }

  /* ---------- 6. Serpentine Circuit ---------- */
  function famSerp(C, R, B, mn) {
    var horiz = R() < 0.5, wa = horiz ? B.h : B.w, ha = horiz ? B.w : B.h, Dt = mn * R.range(0.1, 0.15);
    var k = Math.max(4, Math.min(12, 2 * Math.round(wa / Dt / 2))), q = R.range(1.35, 1.7), D = wa / (k - 1 + 1 / q), T = D / q;
    var flip = R() < 0.5, flipV = R() < 0.5;
    function P(u, v) { if (flip) u = wa - u; if (flipV) v = ha - v; return horiz ? [B.x + v, B.y + u] : [B.x + u, B.y + v]; }
    var det = (flip ? -1 : 1) * (flipV ? -1 : 1) * (horiz ? -1 : 1);
    function Hd(h) { var x = Math.cos(h), y = Math.sin(h); if (flip) x = -x; if (flipV) y = -y; return horiz ? Math.atan2(x, y) : Math.atan2(y, x); }
    var yTop = D / 2 + T / 2, yBot = ha - 1.5 * D - T / 2, sky = R() < 0.5, lv = sky ? Math.max(0, Math.min(3, Math.floor((yBot - yTop - 2 * D) / D / 2))) : 0;
    var x0 = T / 2, st0 = P(x0, yBot), tu = new Turtle(st0[0], st0[1], Hd(-HP)), y = yBot, apex = [];
    var tops = [], bots = [], i;
    for (i = 0; i < k; i++) { tops.push(yTop + R.int(0, lv) * D); bots.push(yBot - R.int(0, lv) * D); }
    for (i = 0; i < k; i++) {
      if (i % 2 === 0) { var tt = tops[i]; tu.line(y - tt); y = tt; tu.arc(D / 2, det * PI); apex.push(tu.segs.length - 1); }
      else if (i < k - 1) { var bb = bots[i]; tu.line(bb - y); y = bb; tu.arc(D / 2, -det * PI); apex.push(tu.segs.length - 1); }
      else { tu.line(yBot - y); tu.arc(1.5 * D, det * HP); apex.push(tu.segs.length - 1); tu.line((k - 1) * D - 3 * D); tu.arc(1.5 * D, det * HP); apex.push(tu.segs.length - 1); }
    }
    var path = tu.path(true), I = inkSet(C), n = R.int(5, 9), ratio = R.range(0.5, 0.9), sc = weighted(R, SCHEMES);
    var sp = laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.acc, I.k2), C.G), st = [], ns = R.int(2, 4);
    var order = apex.map(function (a) { return { a: a, r: R() }; }).sort(function (a, b) { return a.r - b.r; });
    order.forEach(function (o) { if (st.length >= ns) return; var sg = path.segs[o.a], qq = pathPoint(path, path.cum[o.a] + sg.len / 2); if (clearOf(qq[0], qq[1], st, D * 2.2)) st.push({ x: qq[0], y: qq[1], R: Math.min(T * 0.62, D * 0.5), cols: st.length % 2 ? [I.acc2, I.K] : [I.acc, I.k2] }); });
    return { layers: [{ paths: [path], specs: [sp], X: [] }], stations: st, layout: n + '-Lane · ' + k + '-Fold · ' + (sky ? 'Skyline' : 'Even') + ' · ' + st.length + ' Stations' };
  }

  /* ---------- 7. Hub Constellation ---------- */
  function famHub(C, R, B, mn) {
    var m = R.int(4, 5), T = mn * R.range(0.05, 0.068), cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rh = mn * R.range(0.15, 0.2), Dl = TAU / m, best = null;
    for (var tr = 0; tr < 14; tr++) {
      var p0 = R() * Dl, sats = [], ok = true;
      for (var i = 0; i < m; i++) {
        var th = p0 + i * Dl, ux = Math.cos(th), uy = Math.sin(th), outer = rayRect(cx, cy, ux, uy, B) - T / 2 - T * 0.2;
        var rho = Math.min(outer * R.range(0.32, 0.42), (outer - Rh - T * 1.2) / 2), gmax = Dl / 2 - (T * 0.9) / Rh;
        if (rho < T * 1.2) { ok = false; break; }
        var dist = outer - rho; if (rho / dist > Math.sin(gmax)) { rho = (outer * Math.sin(gmax)) / (1 + Math.sin(gmax)); dist = outer - rho; }
        if (rho < T * 1.2) { ok = false; break; }
        sats.push({ th: th, rho: rho, dist: dist, x: cx + ux * dist, y: cy + uy * dist });
      }
      if (!ok) continue;
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      sats.forEach(function (s) { x0 = Math.min(x0, s.x - s.rho); x1 = Math.max(x1, s.x + s.rho); y0 = Math.min(y0, s.y - s.rho); y1 = Math.max(y1, s.y + s.rho); });
      var score = (x1 - x0) / B.w * (y1 - y0) / B.h + sats.reduce(function (a, s) { return a + s.rho; }, 0) / mn * 0.2;
      if (!best || score > best.score) best = { sats: sats, score: score };
    }
    if (!best) { m = 3; best = { sats: [0, 1, 2].map(function (i) { var th = i * TAU / 3 - HP, d = mn * 0.3; return { th: th, rho: mn * 0.12, dist: d, x: cx + Math.cos(th) * d, y: cy + Math.sin(th) * d }; }) }; }
    var petals = best.sats.map(function (s) {
      var g = Math.asin(Math.min(0.95, s.rho / s.dist)), tl = Math.sqrt(s.dist * s.dist - s.rho * s.rho);
      return new Turtle(cx, cy, s.th - g).line(tl).arc(s.rho, PI + 2 * g).line(tl).path(false);
    });
    var I = inkSet(C), n = R.int(5, 9), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES), pc = [I.K, I.acc, I.k2, I.acc2, I.K];
    var paths = petals.slice(), specs = petals.map(function (p, i) { var a = pc[i % pc.length]; return laneSpec(T, n, ratio, laneCols(sc.id, n, a, a === I.K ? I.k2 : I.K, I.acc), C.G); });
    var lo = Rh + T * 1.1, hi = Math.min.apply(null, best.sats.map(function (s) { return s.dist - s.rho; })) - T * 1.1, orbit = hi > lo && R() < 0.6;
    if (orbit) { var Ro = R.range(lo, hi), no = Math.max(5, n - 2); paths.push(new Turtle(cx, cy - Ro, 0).arc(Ro, TAU).path(true)); specs.push(laneSpec(T * 0.8, no, ratio, laneCols('mono', no, I.k2, I.K, I.acc), C.G)); }
    var X = weave(paths, T, function (c) { return Math.hypot(c.x - cx, c.y - cy) < Rh + T; });
    var st = [];
    best.sats.forEach(function (s, i) { if (R() < 0.6) st.push({ x: cx + Math.cos(s.th) * (s.dist + s.rho), y: cy + Math.sin(s.th) * (s.dist + s.rho), R: T * 0.62, cols: [I.acc, pc[i % pc.length]] }); });
    st.push({ x: cx, y: cy, R: Rh, hub: true, rings: R.int(3, 5), cols: [I.K, I.acc, I.k2, I.acc2] });
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: m + ' Satellites · ' + n + '-Lane · ' + (orbit ? 'Orbit Ring' : 'Radial') };
  }

  /* ---------- 8. Cloverleaf Interchange ---------- */
  function famClover(C, R, B, mn) {
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, T = mn * R.range(0.06, 0.078), I = inkSet(C), n = R.int(5, 9), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES);
    var d = mn * R.range(0.2, 0.25), rl = Math.min(d * R.range(1.02, 1.12), mn / 2 - d / Math.SQRT2 - T * 0.8), paths = [], specs = [], st = [];
    paths.push(new Turtle(B.x - T, cy, 0).line(B.w + 2 * T).path(false), new Turtle(cx, B.y - T, HP).line(B.h + 2 * T).path(false));
    specs.push(laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.k2, I.acc), C.G), laneSpec(T, n, ratio, laneCols(sc.id, n, I.k2, I.K, I.acc), C.G));
    var lc = [I.acc, I.K, I.acc2, I.k2];
    for (var q = 0; q < 4; q++) {
      var a = PI / 4 + q * HP, lx = cx + Math.cos(a) * d, ly = cy + Math.sin(a) * d, rr = rl * 0.62;
      paths.push(new Turtle(lx, ly - rr, 0).arc(rr, TAU).path(true)); specs.push(laneSpec(T * 0.82, Math.max(5, n - 2), ratio, laneCols('mono', Math.max(5, n - 2), lc[q], I.K, I.acc), C.G));
      st.push({ x: lx + Math.cos(a) * rr, y: ly + Math.sin(a) * rr, R: T * 0.6, cols: [q % 2 ? I.acc : I.acc2, I.K] });
    }
    var X = weave(paths, T);
    if (R() < 0.5) [[B.x + T * 1.2, cy], [B.x + B.w - T * 1.2, cy]].forEach(function (p) { st.push({ x: p[0], y: p[1], R: T * 0.7, cols: [I.acc, I.k2] }); });
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: n + '-Lane · 4 Leaves · ' + sc.name };
  }

  /* ---------- 9. Parking Helix: two-centre spiral ramp with a woven radial access ---------- */
  function famHelix(C, R, B, mn) {
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, T = mn * R.range(0.045, 0.06), D = T * R.range(1.5, 1.8), r0 = D * R.range(0.9, 1.3), dir = R() < 0.5 ? 1 : -1;
    var h0 = R.pick([0, HP, PI, -HP]), Rmax = mn / 2 - T * 0.7, tu = new Turtle(cx, cy, h0), r = r0, segs = 0;
    while (r + D / 2 < Rmax && segs < 60) { tu.arc(r, dir * PI); r += D / 2; segs++; }
    tu.line(Math.max(B.w, B.h)); var spiral = tu.path(false);
    var ah = h0 + PI + R.range(-0.3, 0.3), ax = cx + Math.cos(ah) * Math.hypot(B.w, B.h), ay = cy + Math.sin(ah) * Math.hypot(B.w, B.h);
    var access = new Turtle(ax, ay, ah + PI).line(Math.hypot(B.w, B.h) - r0 * 0.4).path(false);
    var I = inkSet(C), n = R.int(5, 8), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES);
    var paths = [spiral, access], specs = [laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.k2, I.acc), C.G), laneSpec(T, n, ratio, laneCols('mono', n, I.acc, I.K, I.acc2), C.G)];
    var X = weave(paths, T), st = [{ x: cx, y: cy, R: Math.max(T * 0.5, r0 - T * 0.75), hub: true, rings: R.int(2, 3), cols: [I.acc2, I.K, I.acc] }];
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: n + '-Lane · ' + Math.round(segs / 2) + '-Turn Helix · ' + sc.name };
  }

  /* ---------- 10. Dual-Gauge Eight: broad and narrow figure-eights crossing at right angles ---------- */
  function eightP(cx, cy, Rr, c, phi) {
    var beta = Math.asin(Math.min(0.99, Rr / c)), t = Math.sqrt(Math.max(0, c * c - Rr * Rr));
    return new Turtle(cx, cy, phi - beta).line(t).arc(Rr, PI + 2 * beta).line(2 * t).arc(Rr, -(PI + 2 * beta)).line(t).path(true);
  }
  function famDual(C, R, B, mn) {
    var land = B.w >= B.h, phi = land ? 0 : HP, Lmax = Math.max(B.w, B.h), Smin = Math.min(B.w, B.h), Tb = mn * R.range(0.07, 0.085);
    var Rb = Math.min(Smin / 2 - Tb * 0.7, (Lmax / 2 - Tb * 0.7) / 2.25), cb = Math.min(Lmax / 2 - Tb * 0.7 - Rb, Rb * R.range(1.3, 1.6));
    var Tn = Tb * R.range(0.5, 0.62), Rn = Rb * R.range(0.42, 0.5), cn = Math.max(Rn * 1.3, Math.min(Smin / 2 - Tn * 0.7 - Rn, Rn * R.range(1.5, 2.2)));
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, I = inkSet(C), n = R.int(6, 10), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES), nn = Math.max(3, Math.round(n / 2));
    var paths = [eightP(cx, cy, Rb, cb, phi), eightP(cx, cy, Rn, cn, phi + HP)];
    var specs = [laneSpec(Tb, n, ratio, laneCols(sc.id, n, I.K, I.k2, I.acc), C.G), laneSpec(Tn, nn, ratio, laneCols('kerb', nn, I.k2, I.K, I.acc), C.G)];
    var X = weave(paths, Tn), st = [];
    [-1, 1].forEach(function (s, k) { st.push({ x: cx + Math.cos(phi) * s * (cb + Rb), y: cy + Math.sin(phi) * s * (cb + Rb), R: Tb * 0.62, cols: [k ? I.acc : I.acc2, I.K] }); });
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: n + '/' + nn + '-Lane · Dual Gauge · ' + X.length + ' Crossings' };
  }

  /* ---------- 11. Radial Turntable: roundhouse spurs + woven ring line ---------- */
  function famTurntable(C, R, B, mn) {
    var half = R() < 0.5, cx = B.x + B.w / 2, cy = half ? B.y + B.h - mn * 0.02 : B.y + B.h / 2, T = mn * R.range(0.04, 0.052);
    var Rh = mn * (half ? R.range(0.16, 0.2) : R.range(0.12, 0.15)), m = half ? R.int(7, 11) : R.int(10, 16), span = half ? PI * 0.92 : TAU, a0 = half ? PI * 1.04 : R.range(0, TAU);
    var minGap = (T * 1.5) / Rh; if (span / (half ? m - 1 : m) < minGap) m = Math.max(3, Math.floor(span / minGap) + (half ? 1 : 0));
    var stp = span / (half ? m - 1 : m), I = inkSet(C), n = R.int(5, 8), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES), paths = [], specs = [], st = [], ends = [];
    for (var i = 0; i < m; i++) {
      var a = a0 + i * stp, ux = Math.cos(a), uy = Math.sin(a), out = rayRect(cx, cy, ux, uy, B) - T * 0.9, len = (out - Rh) * (i % 2 ? R.range(0.7, 0.85) : 1);
      if (len < T * 2) continue;
      paths.push(new Turtle(cx + ux * (Rh + T * 0.4), cy + uy * (Rh + T * 0.4), a).line(len - T * 0.4).path(false));
      var c0 = i % 3 === 0 ? I.k2 : I.K; specs.push(laneSpec(T, n, ratio, laneCols(sc.id, n, c0, c0 === I.K ? I.k2 : I.K, I.acc), C.G));
      ends.push([cx + ux * (Rh + len), cy + uy * (Rh + len)]);
    }
    var lo = Rh + T * 2, hi = Math.min(B.w / 2, half ? B.h : B.h / 2) * 0.62, rings = 0;
    if (hi > lo) { var Ro = R.range(lo, hi); paths.push(half ? new Turtle(cx - Ro, cy, -HP).arc(Ro, PI).path(false) : new Turtle(cx, cy - Ro, 0).arc(Ro, TAU).path(true)); specs.push(laneSpec(T * 0.9, n, ratio, laneCols('mono', n, I.acc, I.K, I.acc2), C.G)); rings = 1; }
    var X = weave(paths, T);
    ends.forEach(function (e, k) { if (k % 2 === 0 || R() < 0.35) st.push({ x: e[0], y: e[1], R: T * 0.62, cols: [k % 4 ? I.acc2 : I.acc, I.K] }); });
    st.push({ x: cx, y: cy, R: Rh, hub: true, rings: R.int(3, 5), cols: [I.K, I.acc, I.k2, I.acc2] });
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: (paths.length - rings) + ' Spurs · ' + (half ? 'Half Roundhouse' : 'Full Roundhouse') + ' · ' + n + '-Lane' };
  }

  /* ---------- 12. Terraced Viaduct: tiers of interlaced arcades on deck lines ---------- */
  function famViaduct(C, R, B, mn) {
    var tiers = B.h > B.w * 1.2 ? R.int(3, 4) : R.int(2, 3), I = inkSet(C), n = R.int(5, 8), ratio = R.range(0.55, 1.0), sc = weighted(R, SCHEMES), paths = [], specs = [], st = [];
    var th = B.h / tiers, T = Math.min(th * R.range(0.075, 0.09), mn * 0.06), y = B.y + B.h - T * 0.6;
    for (var t = 0; t < tiers; t++) {
      var avail = th - T * 2.4, k = Math.max(2, Math.round(B.w / (avail * 0.9)) + t), w = (B.w - T * 1.4) / (k * 0.5 + 0.5), r = w / 2, leg = avail - r;
      if (leg < T * 0.6) { w = Math.min(w, 2 * (avail - T * 0.6)); r = w / 2; leg = avail - r; k = Math.floor(((B.w - T * 1.4) / w - 0.5) * 2); }
      paths.push(new Turtle(B.x - T, y, 0).line(B.w + 2 * T).path(false));
      specs.push(laneSpec(T, n, ratio, laneCols(sc.id, n, I.K, I.k2, I.acc), C.G));
      var x0 = B.x + B.w / 2 - (w * (k * 0.5 + 0.5)) / 2, base = y - T * 1.05;
      for (var i = 0; i < k; i++) {
        var lx = x0 + T * 0.4 + i * w * 0.5, cA = i % 2 ? I.k2 : (t % 2 ? I.acc2 : I.K);
        paths.push(new Turtle(lx, base, -HP).line(leg).arc(r - T * 0.4, PI).line(leg).path(false));
        specs.push(laneSpec(T * 0.8, Math.max(5, n - 1), ratio, laneCols(i % 3 === 1 ? 'mono' : sc.id, Math.max(5, n - 1), cA, cA === I.K ? I.k2 : I.K, I.acc), C.G));
      }
      st.push({ x: B.x + T * 0.9, y: y, R: T * 0.7, cols: [I.acc, I.K] });
      y -= th;
    }
    var X = weave(paths, T * 0.8);
    return { layers: [{ paths: paths, specs: specs, X: X }], stations: st, layout: tiers + ' Tiers · Interlaced Arcade · ' + n + '-Lane' };
  }

  var IMPL = { 'grand-loop': famGrand, 'twin-interchange': famTwin, 'nested-velodrome': famVelodrome, 'metro-ring': famMetro, 'figure-eight': famEight, 'serpentine-circuit': famSerp, 'hub-constellation': famHub,
    'cloverleaf-interchange': famClover, 'parking-helix': famHelix, 'dual-gauge-eight': famDual, 'radial-turntable': famTurntable, 'terraced-viaduct': famViaduct
  };

  /* ---------- printer's key + print grain ---------- */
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


  function chromaCandidate(palette) {
    var cols = [], seen = {};
    palette.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; cols.push({ rgb: c, l: lum(c), hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('') }); });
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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['circuita'] = {
    id: 'circuita',
    name: 'CIRCUITA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f1ece1', '#141414', '#e3361f', '#1d4f9c', '#f2c40f'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H), R = RR(rng);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.36 ? 'paper' : u < 0.66 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      // metro-map ground: street grid + diagonal avenues, edge to edge
      {
        var gStep = S * 0.07, gOx = (W % gStep) / 2, gOy = (H % gStep) / 2;
        ctx.strokeStyle = C.K; ctx.globalAlpha = 0.2; ctx.lineWidth = Math.max(1.3, S * 0.0035);
        ctx.beginPath();
        for (var gx = gOx - gStep; gx <= W + gStep; gx += gStep) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
        for (var gy = gOy - gStep; gy <= H + gStep; gy += gStep) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
        ctx.stroke();
        ctx.globalAlpha = 0.1; ctx.lineWidth = Math.max(2, S * 0.016);
        ctx.beginPath();
        var aOff = R.range(0, S * 0.3);
        for (var dg = -H + aOff; dg < W + H; dg += S * 0.34) { ctx.moveTo(dg, 0); ctx.lineTo(dg + H * 0.55, H); }
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      // track panel bleeds past the frame: lanes crop at every edge
      var B = panel(W, H, S, R.range(-0.04, -0.018)), out = IMPL[fam.id](C, R, B, Math.min(B.w, B.h));
      out.layers.forEach(function (L) {
        L.paths.forEach(function (p, k) { paintTrack(ctx, p, L.specs[k]); });
        if (L.X && L.X.length) paintBridges(ctx, L.paths, L.specs, L.X);
      });
      out.stations.forEach(function (st) { station(ctx, st, C.G); });
      ctx.restore(); ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      var inks = C.inks.slice().sort(function (a, b) { return a.l - b.l; });
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9, km = Math.round(S * 0.028), ky = H - km * 0.7, kx = W - km - kr;
      ctx.fillStyle = C.G; ctx.fillRect(kx - step * inks.length - S * 0.05, ky - kr * 1.6, step * inks.length + S * 0.05 + kr * 2.6, kr * 3.2);
      for (var i = inks.length - 1; i >= 0; i--) { disc(ctx, kx, ky, kr, inks[i].hex); kx -= step; }
      ctx.fillStyle = C.K; ctx.fillRect(kx - step * 0.3 - S * 0.04, ky - Math.max(0.5, S * 0.0009), S * 0.04, Math.max(1, S * 0.0018));
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Circuit' : ground === 'obsidian' ? 'Obsidian Circuit' : 'Chroma Circuit' },
          { name: 'Layout', value: out.layout }
        ]
      };
    }
  };
})();
