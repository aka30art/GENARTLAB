// TRAKTA — parallel-track op-art poster engine for GENARTLAB (13 Dec 2026).
//
// Engine 3 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
// reference boards (Curves, United 032, Vinyl, Maze, Spheres, Jested Tower).
// Principles and visual language only; nothing copied.
//
// Concept: the stark high-contrast silkscreen of parallel line architecture.
// Every track is ONE exact centreline built by a turtle from straight lines
// and circular arcs (C1 tangent by construction) and rendered as 5-12
// perfectly parallel stripes by nested strokes (ink / ground / ink ...), so
// stripe pitch is uniform through every bend. Woven families find every
// crossing on the sampled centrelines, solve a strictly alternating
// over/under assignment (parity BFS over strands; Gauss guarantees closed
// strands alternate), then redraw each over-piece with a ground-colour
// knockout halo. Grounds: Paper Track (lightest colour, ~60%) / Obsidian
// Track (darkest, ~40%), one dominant track ink, optional second ink, one
// blazing accent; a printer's key of every ink in a ground pill overlaid
// bottom-right and a +/-2 mono print grain keep every palette colour
// exact in the pixels. Every family fills the whole canvas edge-to-edge:
// track fields overscan the panel, centred systems (chains, knot) are
// scaled to bleed and repeated as cropped echo copies along any axis
// they do not already fill, the maze spiral is phase-fitted so a
// corridor arm runs along every edge, the circuit grows tendrils to
// all four edges, spheres overscan their grid, the spire sun is
// cropped by the top with a reflection fan to the bottom, orbits are
// scaled past the edges, and switchyard sidings spread to the edges.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Woven Curves [woven-curves]           United Chains [united-chains]
//   Vinyl Grooves [vinyl-grooves]         Corridor Maze [corridor-maze]
//   Interference Spheres [interference-spheres]
//   Hyperbolic Spire [hyperbolic-spire]   Track Circuit [track-circuit]
//   Braided Interchange [braided-interchange]   Orbital Racetrack [orbital-racetrack]
//   Escalator Steps [escalator-steps]   Pretzel Knot [pretzel-knot]
//   Switchyard Fan [switchyard-fan]
// Traits (exactly 4): Family, Palette, Ground (Paper Track / Obsidian Track),
// Cadence (real seeded parameters, e.g. "7-Track · Over/Under Weave").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'woven-curves', name: 'Woven Curves', w: 5 },
    { id: 'united-chains', name: 'United Chains', w: 5 },
    { id: 'vinyl-grooves', name: 'Vinyl Grooves', w: 5 },
    { id: 'corridor-maze', name: 'Corridor Maze', w: 5 },
    { id: 'interference-spheres', name: 'Interference Spheres', w: 5 },
    { id: 'hyperbolic-spire', name: 'Hyperbolic Spire', w: 5 },
    { id: 'track-circuit', name: 'Track Circuit', w: 5 },
    { id: 'braided-interchange', name: 'Braided Interchange', w: 5 },
    { id: 'orbital-racetrack', name: 'Orbital Racetrack', w: 5 },
    { id: 'escalator-steps', name: 'Escalator Steps', w: 5 },
    { id: 'pretzel-knot', name: 'Pretzel Knot', w: 5 },
    { id: 'switchyard-fan', name: 'Switchyard Fan', w: 5 }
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

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : byL[byL.length - 1];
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
    this.segs.push({ t: 'L', x0: this.x, y0: this.y, x1: x1, y1: y1, len: d });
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
  /* translated copy of a turtle path (echo systems cropped by edges) */
  function translatePath(p, dx, dy) {
    return { closed: p.closed, len: p.len, cum: p.cum.slice(),
      segs: p.segs.map(function (sg) {
        if (sg.t === 'L') return { t: 'L', x0: sg.x0 + dx, y0: sg.y0 + dy, x1: sg.x1 + dx, y1: sg.y1 + dy, len: sg.len };
        return { t: 'A', cx: sg.cx + dx, cy: sg.cy + dy, r: sg.r, a0: sg.a0, a1: sg.a1, len: sg.len };
      }) };
  }

  // track spec: { T, s, g, cols: [colour per nesting level, outermost first], G, cap, join }
  function trackSpec(T, n, ratio) { var s = T / (n + (n - 1) * ratio); return { T: T, n: n, s: s, g: s * ratio }; }
  function strokeNested(ctx, sp) {
    var q = sp.s + sp.g, lvl = 0;
    for (var k = 0; ; k++) {
      var w = sp.T - 2 * k * q; if (w <= 0.01) break;
      ctx.strokeStyle = sp.cols[Math.min(lvl, sp.cols.length - 1)]; ctx.lineWidth = w; ctx.stroke(); lvl++;
      var w2 = w - 2 * sp.s; if (w2 <= 0.01) break;
      ctx.strokeStyle = sp.G; ctx.lineWidth = w2; ctx.stroke();
    }
  }
  function drawTrack(ctx, p, sp) {
    ctx.lineCap = p.closed ? 'butt' : (sp.cap || 'butt'); ctx.lineJoin = sp.join || 'round'; ctx.miterLimit = 10;
    traceFull(ctx, p); strokeNested(ctx, sp);
  }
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
  function drawOverPieces(ctx, paths, specs, X, halo) {
    X.forEach(function (c) {
      var o = c.aOver ? c.pa : c.pb, s = c.aOver ? c.sa : c.sb, sp = specs[o], p = paths[o];
      var th = Math.max(c.ang, 0.35), T = sp.T, L = (T / 2 + halo) / Math.sin(th) + (T / 2) / Math.tan(th) + T * 0.06, e = T * 0.12;
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      if (tracePiece(ctx, p, s - L, s + L)) { ctx.strokeStyle = sp.G; ctx.lineWidth = T + 2 * halo; ctx.stroke(); }
      if (tracePiece(ctx, p, s - L - e, s + L + e)) strokeNested(ctx, sp);
    });
  }
  function panel(W, H, S, f) { return { x: 0, y: 0, w: W, h: H }; } /* full-bleed: panel is the canvas (f kept for rng order) */
  function clipRect(ctx, B) { ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip(); }
  function disc(ctx, x, y, r, c) { if (r <= 0) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  function levels(n, a, b, mode) {
    var L = Math.ceil(n / 2), out = [];
    for (var k = 0; k < L; k++) out.push(mode === 'alt' ? (k % 2 ? b : a) : mode === 'split' ? (k < L / 2 ? a : b) : a);
    return out;
  }

  /* ---------- 1. Woven Curves ---------- */
  function famWoven(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), N = R.int(4, 6), c = Math.min(B.w, B.h) / N;
    var cols = Math.ceil(B.w / c) + 2, rows = Math.ceil(B.h / c) + 2, ox = B.x + B.w / 2 - cols * c / 2, oy = B.y + B.h / 2 - rows * c / 2;
    var px = R.range(0.3, 0.45), tiles = [];
    for (var i = 0; i < cols * rows; i++) tiles.push(R() < px ? 'X' : R() < 0.5 ? 'A' : 'B');
    var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], used = new Set(), paths = [];
    function exitEdge(t, ein) { if (t === 'X') return (ein + 2) % 4; if (t === 'A') return [3, 2, 1, 0][ein]; return [1, 0, 3, 2][ein]; }
    function trace(i0, j0, d0, loop) {
      var x = ox + (i0 + 0.5) * c - DX[d0] * c / 2, y = oy + (j0 + 0.5) * c - DY[d0] * c / 2, tu = new Turtle(x, y, d0 * HP), i = i0, j = j0, d = d0, guard = 0;
      while (guard++ < 4 * cols * rows + 4) {
        if (i < 0 || j < 0 || i >= cols || j >= rows) return tu.path(false);
        var ti = j * cols + i, ein = (d + 2) % 4, eo = exitEdge(tiles[ti], ein);
        used.add(ti * 4 + ein); used.add(ti * 4 + eo);
        if (eo === d) tu.line(c); else tu.arc(c / 2, ((eo - d + 4) % 4) === 1 ? HP : -HP);
        i += DX[eo]; j += DY[eo]; d = eo;
        if (loop && i === i0 && j === j0 && d === d0) return tu.path(true);
      }
      return tu.path(false);
    }
    var a, b;
    for (a = 0; a < cols; a++) { if (!used.has(a * 4 + 3)) paths.push(trace(a, 0, 1, false)); if (!used.has(((rows - 1) * cols + a) * 4 + 1)) paths.push(trace(a, rows - 1, 3, false)); }
    for (b = 0; b < rows; b++) { if (!used.has((b * cols) * 4 + 2)) paths.push(trace(0, b, 0, false)); if (!used.has((b * cols + cols - 1) * 4 + 0)) paths.push(trace(cols - 1, b, 2, false)); }
    for (var t = 0; t < cols * rows; t++) for (var e = 0; e < 4; e++) if (!used.has(t * 4 + e)) paths.push(trace(t % cols, Math.floor(t / cols), (e + 2) % 4, true));
    var n = R.int(5, 9), sp0 = trackSpec(c * R.range(0.3, 0.36), n, R.range(0.75, 1.15)), mode = R() < 0.35 ? 'alt' : 'mono';
    var ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]);
    var longest = -1, ll = 0; paths.forEach(function (p, k) { if (p.closed && p.len > ll && p.len < c * 30) { ll = p.len; longest = k; } });
    if (longest < 0) longest = Math.floor(R() * paths.length);
    var specs = paths.map(function (p, k) {
      var main = k === longest ? acc : (R() < 0.28 ? ink2 : C.K);
      return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cap: 'butt', cols: levels(n, main, main === C.K ? ink2 : C.K, k === longest ? 'mono' : mode) };
    });
    C.use(C.K);
    var X = findCrossings(paths, sp0.T / 4); solveWeave(paths, X);
    clipRect(ctx, B);
    paths.forEach(function (p, k) { drawTrack(ctx, p, specs[k]); });
    drawOverPieces(ctx, paths, specs, X, sp0.T * 0.13);
    ctx.restore();
    return n + '-Track · Over/Under Weave' + (mode === 'alt' ? ' · Two-Tone' : '');
  }

  /* ---------- 2. United Chains ---------- */
  function stadium(cx, cy, L, r, phi) {
    var x = cx + Math.cos(phi) * (-L / 2) - Math.sin(phi) * (-r), y = cy + Math.sin(phi) * (-L / 2) + Math.cos(phi) * (-r);
    return new Turtle(x, y, phi).line(L).arc(r, PI).line(L).arc(r, PI).path(true);
  }
  function famChains(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.07, 0.085)), land = B.w >= B.h, ar = Math.max(B.w, B.h) / Math.min(B.w, B.h);
    var best = null;
    for (var tries = 0; tries < 30 && !best; tries++) {
      var kind = ar < 1.25 ? (R() < 0.7 ? 'Ring' : 'Zigzag') : (R() < 0.5 ? 'Chain' : 'Zigzag');
      var k = kind === 'Ring' ? R.int(4, 7) : Math.min(R.int(4, 6), Math.max(3, Math.round(ar * 3))), L = R.range(0.35, 1.5), d = R.range(1.15, 1.4), T = R.range(0.55, 0.78);
      var links = [], i;
      if (kind === 'Chain' || kind === 'Zigzag') {
        var al = kind === 'Zigzag' ? R.range(0.3, 0.6) : 0, px = 0, py = 0;
        for (i = 0; i < k; i++) {
          var an = i % 2 ? -al : al, bx = px + L * Math.cos(an), by = py + L * Math.sin(an);
          links.push([(px + bx) / 2, (py + by) / 2, an]); px = bx + d; py = by;
        }
      } else {
        var lo = 0.2, hi = 20, Rc = 1;
        var capd = function (Rc) { var a0 = 0, a1 = TAU / k, p1 = [Rc * Math.cos(a0) - Math.sin(a0) * -L / 2 * -1, 0]; var e0 = [Rc * Math.cos(a0) - Math.sin(a0) * (L / 2), Rc * Math.sin(a0) + Math.cos(a0) * (L / 2)], e1 = [Rc * Math.cos(a1) + Math.sin(a1) * (L / 2), Rc * Math.sin(a1) - Math.cos(a1) * (L / 2)]; return Math.hypot(e0[0] - e1[0], e0[1] - e1[1]); };
        for (i = 0; i < 50; i++) { Rc = (lo + hi) / 2; if (capd(Rc) < d) lo = Rc; else hi = Rc; }
        var rot = R.range(0, TAU);
        for (i = 0; i < k; i++) { var aa = rot + TAU * i / k; links.push([Rc * Math.cos(aa), Rc * Math.sin(aa), aa + HP]); }
      }
      if (!land && kind !== 'Ring') links = links.map(function (l) { return [l[1], l[0], HP - l[2]]; });
      // fit
      var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      links.forEach(function (l) { [-1, 1].forEach(function (sg) { var cx = l[0] + sg * Math.cos(l[2]) * L / 2, cy = l[1] + sg * Math.sin(l[2]) * L / 2; x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy); }); });
      var ext = 1 + T / 2, sc = Math.min(B.w * 0.92 / (x1 - x0 + 2 * ext), B.h * 0.92 / (y1 - y0 + 2 * ext)) * 1.22; /* scaled to bleed the constrained axis */
      var mx = B.x + B.w / 2 - (x0 + x1) / 2 * sc, my = B.y + B.h / 2 - (y0 + y1) / 2 * sc;
      var paths = links.map(function (l) { return stadium(mx + l[0] * sc, my + l[1] * sc, L * sc, sc, l[2]); });
      var Tp = T * sc, X = findCrossings(paths, Tp / 5), ok = X.length >= k - 1;
      X.forEach(function (c) { if (c.ang < 0.6) ok = false; });
      for (i = 0; i < X.length && ok; i++) for (var j = i + 1; j < X.length; j++) if (Math.hypot(X[i].x - X[j].x, X[i].y - X[j].y) < Tp * 1.6) { ok = false; break; }
      if (ok || tries === 29) best = { paths: paths, X: X, T: Tp, k: k, kind: kind,
        extentW: (x1 - x0 + 2 * ext) * sc, extentH: (y1 - y0 + 2 * ext) * sc };
    }
    var n = R.int(5, 9), sp0 = trackSpec(best.T, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), ai = Math.floor(R() * best.k);
    var twoTone = R() < 0.4;
    var specs = best.paths.map(function (p, i) {
      var main = i === ai ? acc : i % 2 ? ink2 : C.K;
      return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cols: levels(n, main, i === ai ? main : (main === C.K ? ink2 : C.K), twoTone && i !== ai ? 'alt' : 'mono') };
    });
    solveWeave(best.paths, best.X);
    /* echo chains: cropped copies along any axis the main chain does
       not already fill, thinner and in the second ink, so the chain
       field continues past every edge */
    var echoSpec = { T: sp0.T * 0.6, s: sp0.s * 0.6, g: sp0.g * 0.6, G: C.G, cap: 'butt',
                     cols: levels(n, ink2, C.K, 'mono') };
    var echoOffs = [];
    /* rows/columns of echoes at pattern pitch until they cross the
       edge (a thin chain may need two rows to reach it) */
    if (best.extentW < W * 1.02)
      for (var es = 1; es <= 4 && (es - 1) * best.extentW * 0.86 - best.extentW / 2 < W / 2; es++)
        echoOffs.push([es * best.extentW * 0.86, 0], [-es * best.extentW * 0.86, 0]);
    if (best.extentH < H * 1.02)
      for (var es2 = 1; es2 <= 4 && (es2 - 1) * best.extentH * 0.86 - best.extentH / 2 < H / 2; es2++)
        echoOffs.push([0, es2 * best.extentH * 0.86], [0, -es2 * best.extentH * 0.86]);
    echoOffs.forEach(function (o) {
      best.paths.forEach(function (pp) { drawTrack(ctx, translatePath(pp, o[0], o[1]), echoSpec); });
    });
    if (echoOffs.length) {
      /* ground knockout halo so the main chain sits cleanly over echoes */
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      best.paths.forEach(function (pp) {
        traceFull(ctx, pp);
        ctx.strokeStyle = C.G; ctx.lineWidth = sp0.T + sp0.T * 0.26; ctx.stroke();
      });
    }
    best.paths.forEach(function (p, i) { drawTrack(ctx, p, specs[i]); });
    drawOverPieces(ctx, best.paths, specs, best.X, sp0.T * 0.12);
    return best.k + ' Links · ' + n + '-Stripe ' + best.kind;
  }

  /* ---------- 3. Vinyl Grooves (multi-scale concentric Smith tiles) ---------- */
  function famVinyl(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), N = R.int(3, 5), c = Math.min(B.w, B.h) / N, m = R.int(4, 7), p = c / (2 * m), lw = p * R.range(0.55, 0.68);
    var cols = Math.ceil(B.w / c - 1e-6), rows = Math.ceil(B.h / c - 1e-6), ox = B.x + B.w / 2 - cols * c / 2, oy = B.y + B.h / 2 - rows * c / 2;
    var occ = new Array(cols * rows).fill(0), blocks = [], i, j;
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      if (occ[j * cols + i]) continue;
      var big = i + 1 < cols && j + 1 < rows && !occ[j * cols + i + 1] && !occ[(j + 1) * cols + i] && R() < 0.22;
      var z = big ? 2 : 1; for (var a = 0; a < z; a++) for (var b = 0; b < z; b++) occ[(j + b) * cols + i + a] = 1;
      blocks.push({ i: i, j: j, z: z, t: R() < 0.5 ? 0 : 1 });
    }
    // arcs: corner (lattice units of p), start angle; endpoints keyed on a doubled integer lattice
    var arcs = [], parent = [], keyMap = new Map();
    function find(x) { while (parent[x] !== x) x = parent[x] = parent[parent[x]]; return x; }
    function join(k, id) { if (keyMap.has(k)) { var a = find(keyMap.get(k)), b = find(id); if (a !== b) parent[a] = b; } else keyMap.set(k, id); }
    var CU = [[0, 0, 0], [1, 0, HP], [1, 1, PI], [0, 1, 3 * HP]];
    blocks.forEach(function (bl) {
      var corners = bl.t ? [1, 3] : [0, 2], mm = m * bl.z;
      corners.forEach(function (cn) {
        var ux = (bl.i + CU[cn][0] * bl.z) * 2 * m, uy = (bl.j + CU[cn][1] * bl.z) * 2 * m, a0 = CU[cn][2];
        for (var k = 0; k < mm; k++) {
          var id = arcs.length; parent.push(id);
          arcs.push({ ux: ux, uy: uy, r: k + 0.5, a0: a0, cn: cn, bl: bl, k: k });
          [a0, a0 + HP].forEach(function (an) { var X = 2 * ux + Math.round(Math.cos(an)) * (2 * k + 1), Y = 2 * uy + Math.round(Math.sin(an)) * (2 * k + 1); join(X + ',' + Y, id); });
        }
      });
    });
    var comp = new Map(); arcs.forEach(function (a, id) { var r = find(id); comp.set(r, (comp.get(r) || 0) + 1); });
    var ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), label = R() < 0.5;
    var roots = Array.from(comp.keys()).filter(function (r) { return comp.get(r) >= 3; }).sort(function (a, b) { return comp.get(b) - comp.get(a) || a - b; });
    var accRoot = roots.length ? roots[Math.min(roots.length - 1, Math.floor(roots.length * R.range(0.15, 0.45)))] : -1;
    var colOf = new Map(); comp.forEach(function (v, r) { colOf.set(r, R() < 0.3 ? ink2 : C.K); });
    if (!label && accRoot >= 0) colOf.set(accRoot, acc);
    C.use(C.K);
    clipRect(ctx, B);
    ctx.lineWidth = lw; ctx.lineCap = 'butt';
    var byCol = new Map();
    arcs.forEach(function (a, id) { var col = colOf.get(find(id)); if (!byCol.has(col)) byCol.set(col, []); byCol.get(col).push(a); });
    byCol.forEach(function (list, col) {
      ctx.strokeStyle = col; ctx.beginPath();
      list.forEach(function (a) { var cx = ox + a.ux * p, cy = oy + a.uy * p, r = a.r * p; ctx.moveTo(cx + r * Math.cos(a.a0), cy + r * Math.sin(a.a0)); ctx.arc(cx, cy, r, a.a0, a.a0 + HP); });
      ctx.stroke();
    });
    if (label) {
      var bl = R.pick(blocks), cn = bl.t ? 1 : 0, jj = R.int(Math.max(1, Math.floor(m * bl.z * 0.35)), Math.max(1, m * bl.z - 1));
      var lx = ox + (bl.i + CU[cn][0] * bl.z) * 2 * m * p, ly = oy + (bl.j + CU[cn][1] * bl.z) * 2 * m * p;
      disc(ctx, lx, ly, jj * p, acc); disc(ctx, lx, ly, Math.max(1, p * 0.35), C.G);
    }
    ctx.restore();
    return 2 * m + '-Groove · ' + (label ? 'Record Label' : 'Accent Strand') + ' · ' + cols + '×' + rows;
  }

  /* ---------- 4. Corridor Maze ---------- */
  function famMaze(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), hook = R() < 0.3, n = R.int(6, 12);
    var T = S * (hook ? R.range(0.22, 0.3) : R.range(0.13, 0.19)), sp0 = trackSpec(T, n, R.range(0.7, 1.2)), D = T + sp0.s * R.range(1.6, 3.2);
    var pr = S * R.range(0.06, 0.1);
    R.range(0.34, 0.66); R.range(0.34, 0.66);
    R.range(1.12, 1.7); R.range(1.12, 1.7); R();
    /* phase-fit the spiral: pocket half-extents are solved so a
       horizontal corridor arm runs along both the top and bottom
       edges (centreline T*0.18 inside) and a vertical arm along
       both side edges — the nested stripes then cross every edge
       band. The centre may still offset by whole arm pitches. */
    var armIn = T * 0.18;
    function fitHalf(len) {
      var target = T / 2 + pr * 1.4;
      var m = Math.max(1, Math.round((len - 2 * armIn - 2 * target) / D));
      var h0 = (len - 2 * armIn - m * D) / 2;
      if (h0 < T / 2 + pr * 1.05 && m > 1) { m--; h0 = (len - 2 * armIn - m * D) / 2; }
      if (h0 > T / 2 + pr * 2.4) { m++; h0 = (len - 2 * armIn - m * D) / 2; }
      return h0;
    }
    var h0x = fitHalf(W), h0y = fitHalf(H);
    var cx = W / 2 + R.int(-1, 1) * D, cy = H / 2 + R.int(-1, 1) * D;
    if (cx - h0x < T * 0.6 || cx + h0x > W - T * 0.6) cx = W / 2;
    if (cy - h0y < T * 0.6 || cy + h0y > H - T * 0.6) cy = H / 2;
    var pts = [[cx - h0x, cy + h0y - D]], j = 0, hx = h0x, hy = h0y, need = Math.max(B.w, B.h) * 1.5;
    while (true) {
      pts.push([cx - hx, cy - hy]); pts.push([cx + hx, cy - hy]); pts.push([cx + hx, cy + hy]);
      var nhx = hx + D;
      /* Hook expands loop by loop like the spiral (so the corridor
         field fills the canvas) and only then exits: a tail running
         left along the outermost bottom arm, off the edge */
      if (hook && ((hx - T > Math.max(cx - B.x, B.x + B.w - cx) && hy - T > Math.max(cy - B.y, B.y + B.h - cy)) || j > 60)) { pts.push([cx - hx - S * 3, cy + hy]); break; }
      pts.push([cx - nhx, cy + hy]);
      hx = nhx; hy += D; j++;
      if ((hx - T > Math.max(cx - B.x, B.x + B.w - cx) && hy - T > Math.max(cy - B.y, B.y + B.h - cy)) || j > 60) { pts.push([cx - hx, cy - hy - S * 3]); break; }
    }
    var flipY = R() < 0.5, flipX = R() < 0.5;
    pts = pts.map(function (q) { return [flipX ? 2 * cx - q[0] : q[0], flipY ? 2 * cy - q[1] : q[1]]; });
    var round = R() < 0.45, two = R() < 0.4, ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]);
    C.use(C.K);
    clipRect(ctx, B);
    var sp = { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cols: levels(n, C.K, ink2, two ? 'alt' : 'mono') };
    ctx.lineJoin = round ? 'round' : 'miter'; ctx.miterLimit = 10; ctx.lineCap = round ? 'round' : 'butt';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    strokeNested(ctx, sp);
    // focal disc nestled in a corner of the pocket
    var ix = h0x - T / 2, iy = h0y - T / 2, sx = R() < 0.5 ? -1 : 1, sy = R() < 0.5 ? -1 : 1, gap = Math.max(1, pr * 0.08);
    var dx = cx + sx * (ix - pr - gap), dy = cy + sy * (iy - pr - gap);
    if (flipX) dx = 2 * cx - dx; if (flipY) dy = 2 * cy - dy;
    disc(ctx, dx, dy, pr, acc);
    ctx.restore();
    return n + '-Corridor · ' + (hook ? 'Hook' : 'Spiral') + ' · ' + (round ? 'Round' : 'Square') + (two ? ' Two-Tone' : '');
  }

  /* ---------- 5. Interference Spheres ---------- */
  function famSpheres(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.07, 0.085)), ns = R.int(2, 4);
    /* sphere grid overscans every edge: cell from the short axis,
       enough columns/rows to cover the long axis, centred so edge
       spheres are cropped by the canvas */
    var cell = S / ns * 1.06, r = cell / 2;
    var cols = Math.max(1, Math.ceil(W / cell - 1e-9)), rows = Math.max(1, Math.ceil(H / cell - 1e-9));
    var gx = (W - cols * cell) / 2, gy = (H - rows * cell) / 2, nr = R.int(9, 22), p = r / nr, lw = Math.max(0.8, p * R.range(0.32, 0.5));
    var ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), sCol = C.pick([C.G, acc]), types = [], i, j;
    for (i = 0; i < cols * rows; i++) { var u = R(); types.push(u < 0.52 ? 'rings' : u < 0.66 ? 'solid' : u < 0.84 ? 'moon' : 'moire'); }
    types[Math.floor(R() * types.length)] = 'rings';
    C.use(C.K);
    // concave spandrel bridges at every grid vertex, edge vertices
    // included (cropped by the canvas with the spheres)
    ctx.fillStyle = sCol;
    for (j = 0; j <= rows; j++) for (i = 0; i <= cols; i++) if (R() < 0.45) ctx.fillRect(gx + i * cell - r, gy + j * cell - r, cell, cell);
    function rings(x, y, col, ox, oy) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); for (var k = 0; k < nr; k++) { var rr = (k + 0.5) * p; ctx.moveTo(x + ox + rr, y + oy); ctx.arc(x + ox, y + oy, rr, 0, TAU); } ctx.stroke(); }
    var ringCells = [];
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) {
      var x = gx + (i + 0.5) * cell, y = gy + (j + 0.5) * cell, t = types[j * cols + i], col = R() < 0.25 ? ink2 : C.K;
      disc(ctx, x, y, r, C.G);
      if (t === 'solid') { disc(ctx, x, y, r - lw * 0.5, R() < 0.5 ? ink2 : C.K); continue; }
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      if (t === 'moire') { rings(x, y, col, 0, 0); var o = p * R.range(1.5, 4), an = R.range(0, TAU); rings(x, y, col === C.K ? ink2 : C.K, o * Math.cos(an), o * Math.sin(an)); }
      else rings(x, y, col, 0, 0);
      if (t === 'moon') { var a0 = Math.floor(R() * 4) * HP; ctx.fillStyle = col === C.K ? ink2 : C.K; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r + 1, a0, a0 + PI); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      if (t === 'rings') ringCells.push([x, y, col]);
    }
    // blazing accent disc eclipsing one ringed disc; the rings knock out of it in ground colour
    var rc = ringCells.length ? R.pick(ringCells) : [gx + r, gy + r, C.K], ar2 = r * R.range(0.42, 0.62), aa = Math.floor(R() * 4) * HP + PI / 4, off = r * R.range(0.35, 0.6);
    var axp = rc[0] + off * Math.cos(aa), ayp = rc[1] + off * Math.sin(aa);
    disc(ctx, axp, ayp, ar2, acc);
    ctx.save(); ctx.beginPath(); ctx.arc(axp, ayp, ar2, 0, TAU); ctx.clip(); ctx.beginPath(); ctx.arc(rc[0], rc[1], r, 0, TAU); ctx.clip(); rings(rc[0], rc[1], C.G, 0, 0); ctx.restore();
    return cols + '×' + rows + ' Grid · ' + nr + '-Ring · Accent Eclipse';
  }

  /* ---------- 6. Hyperbolic Spire ---------- */
  function famSpire(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), kind = R.pick(['Hyperbolic', 'Hyperbolic', 'Cooling Tower', 'Parabolic Fan']);
    var hz = B.y + B.h * R.range(0.72, 0.84), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]);
    var mn = Math.min(B.w, B.h), cx = B.x + B.w * R.range(0.4, 0.6), Rb = Math.min(mn * R.range(0.22, 0.3), B.w * 0.4), Ht = (hz - B.y) * R.range(0.86, 0.97), ap = hz - Ht;
    var nR = 2 * R.int(14, 32), lw = Math.max(1, S * R.range(0.0018, 0.0034));
    C.use(C.K);
    clipRect(ctx, B);
    // sun / moon accent in the sky, opposite the spire
    var sr = mn * R.range(0.09, 0.14), sx = cx < B.x + B.w / 2 ? R.range(cx + Rb * 1.3, B.x + B.w - sr * 1.4) : R.range(B.x + sr * 1.4, cx - Rb * 1.3);
    R.range(B.y + sr * 1.6, hz - sr * 1.2); /* keep the old sun-height draw */
    var sy = sr * 0.45; /* sun cropped by the top edge */
    if (!(sx > B.x && sx < B.x + B.w)) sx = B.x + B.w * 0.8;
    sx = Math.max(sr * 0.7, Math.min(W - sr * 0.7, sx));
    disc(ctx, sx, sy, sr, acc);
    if (R() < 0.4) { ctx.save(); ctx.beginPath(); ctx.arc(sx, sy, sr, 0, TAU); ctx.clip(); disc(ctx, sx + sr * 0.55, sy + sr * 0.25, sr * 0.85, C.G); ctx.restore(); }
    ctx.lineWidth = lw; ctx.lineCap = 'round';
    var front = new Path2D(), back = new Path2D(), i, k, NS = 90;
    if (kind === 'Hyperbolic') {
      var tw = R.range(0.7, 1.5), pw = R.range(1.4, 2.3);
      for (i = 0; i < nR; i++) {
        var th = TAU * Math.floor(i / 2) / (nR / 2), sg = i % 2 ? 1 : -1, P = (Math.sin(th) > 0 ? front : back);
        for (k = 0; k <= NS; k++) { var t = k / NS, w = Rb * Math.pow(1 - t, pw), x = cx + w * Math.cos(th + sg * tw * t), y = hz - t * Ht; if (k) P.lineTo(x, y); else P.moveTo(x, y); }
      }
    } else if (kind === 'Cooling Tower') {
      var Rt = Rb * R.range(0.42, 0.6), Hc = Ht * R.range(0.55, 0.7), tw2 = R.range(0.9, 1.4);
      for (i = 0; i < nR; i++) {
        var th2 = TAU * Math.floor(i / 2) / (nR / 2), sg2 = i % 2 ? 1 : -1, P2 = Math.sin(th2 + sg2 * tw2 / 2) > 0 ? front : back;
        P2.moveTo(cx + Rb * Math.cos(th2), hz); P2.lineTo(cx + Rt * Math.cos(th2 + sg2 * tw2), hz - Hc);
      }
      front.moveTo(cx, hz - Hc); front.lineTo(cx, ap);
      ctx.save(); ctx.lineWidth = lw * 2.5; ctx.strokeStyle = C.K; ctx.beginPath(); ctx.moveTo(cx - Rt * 1.02, hz - Hc); ctx.lineTo(cx + Rt * 1.02, hz - Hc); ctx.stroke(); ctx.restore();
    } else {
      var spread = Math.min(B.w * 0.48, Rb * R.range(1.6, 2.4));
      for (i = 0; i < nR; i++) {
        var f = i / (nR - 1) * 2 - 1, xb = cx + f * spread;
        (i % 2 ? back : front).moveTo(cx, ap); (i % 2 ? back : front).quadraticCurveTo(cx + f * spread * 0.12, hz - Ht * 0.3, xb, hz);
      }
    }
    ctx.strokeStyle = ink2; ctx.stroke(back); ctx.strokeStyle = C.K; ctx.stroke(front);
    // bold base plinth + needle apex
    ctx.fillStyle = C.K; var bw = (kind === 'Parabolic Fan' ? Rb * 0.5 : Rb * 1.08), bh = Math.max(2, Ht * 0.035);
    ctx.fillRect(cx - bw, hz - bh, 2 * bw, bh + 1);
    ctx.lineWidth = lw * 1.6; ctx.beginPath(); ctx.moveTo(cx, ap); ctx.lineTo(cx, ap - Ht * 0.06); ctx.stroke();
    // horizon band: parallel track stripes to the panel foot
    var nb = R.int(5, 9), bhh = B.y + B.h - hz, pitch = bhh / nb;
    for (i = 0; i < nb; i++) { ctx.fillStyle = i % 2 ? C.G : (i === 0 ? C.K : (i % 4 === 2 ? ink2 : C.K)); ctx.fillRect(B.x, hz + i * pitch, B.w, pitch + (i === nb - 1 ? 1 : 0.5)); }
    /* reflection fan: the spire ribs mirrored below the horizon,
       fanning from the base to the bottom edge */
    ctx.lineWidth = lw; ctx.lineCap = 'round';
    for (i = 0; i <= 24; i++) {
      var rf = i / 24 * 2 - 1;
      ctx.strokeStyle = i % 2 ? ink2 : C.K;
      ctx.beginPath();
      ctx.moveTo(cx, hz);
      ctx.lineTo(cx + rf * W * 0.62, H + 2);
      ctx.stroke();
    }
    ctx.restore();
    return nR + ' Ribs · ' + kind;
  }

  /* ---------- 7. Track Circuit ---------- */
  function famCircuit(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), N = R.int(4, 6), Tf = R.range(0.62, 0.72), G = Math.min(B.w, B.h) / (N + Tf);
    /* grid overscans every edge; the polyomino grows tendrils to
       all four grid edges so the circuit track bleeds off-canvas */
    var cols = Math.max(2, Math.ceil(B.w / G) + 1), rows = Math.max(2, Math.ceil(B.h / G) + 1), ox = (W - cols * G) / 2, oy = (H - rows * G) / 2;
    var cell, tries = 0, poly = null;
    function has(c, i, j) { return i >= 0 && j >= 0 && i < cols && j < rows && c[j * cols + i]; }
    for (; tries < 40 && !poly; tries++) {
      cell = new Array(cols * rows).fill(0);
      /* growth stays in the interior grid: only the tendrils may
         enter the perimeter ring, so the boundary contour itself
         stays on-canvas and only tendril arms bleed off the edges */
      var target = Math.max(3, Math.round((cols - 2) * (rows - 2) * R.range(0.45, 0.68))), cnt = 1, ci = Math.floor(cols / 2), cj = Math.floor(rows / 2);
      cell[cj * cols + ci] = 1;
      for (var g2 = 0; g2 < 4000 && cnt < target; g2++) {
        var i0 = 1 + Math.floor(R() * (cols - 2)), j0 = 1 + Math.floor(R() * (rows - 2));
        if (cell[j0 * cols + i0] || !(has(cell, i0 - 1, j0) || has(cell, i0 + 1, j0) || has(cell, i0, j0 - 1) || has(cell, i0, j0 + 1))) continue;
        cell[j0 * cols + i0] = 1; cnt++;
      }
      /* tendrils: straight corridors from the blob to each edge */
      var blobCells = [];
      for (var bj = 0; bj < rows; bj++) for (var bi2 = 0; bi2 < cols; bi2++)
        if (cell[bj * cols + bi2]) blobCells.push([bi2, bj]);
      for (var te = 0; te < 4; te++) {
        var bc = blobCells[Math.floor(R() * blobCells.length)];
        var tx2 = bc[0], ty2 = bc[1];
        while (true) {
          cell[ty2 * cols + tx2] = 1;
          if (te === 0 && ty2 > 0) ty2--;
          else if (te === 1 && ty2 < rows - 1) ty2++;
          else if (te === 2 && tx2 > 0) tx2--;
          else if (te === 3 && tx2 < cols - 1) tx2++;
          else break;
        }
      }
      var bad = false, i, j;
      for (j = -1; j < rows && !bad; j++) for (i = -1; i < cols; i++) { var a = has(cell, i, j), b = has(cell, i + 1, j), c = has(cell, i, j + 1), d = has(cell, i + 1, j + 1); if ((a && d && !b && !c) || (b && c && !a && !d)) { bad = true; break; } }
      if (bad) continue;
      // boundary edges (clockwise on screen, interior on the right)
      var nxt = new Map(), start = null;
      for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) if (cell[j * cols + i]) {
        if (!has(cell, i, j - 1)) nxt.set(i + ',' + j, [i + 1, j]);
        if (!has(cell, i + 1, j)) nxt.set((i + 1) + ',' + j, [i + 1, j + 1]);
        if (!has(cell, i, j + 1)) nxt.set((i + 1) + ',' + (j + 1), [i, j + 1]);
        if (!has(cell, i - 1, j)) nxt.set(i + ',' + (j + 1), [i, j]);
      }
      var k0 = nxt.keys().next().value, v = k0.split(',').map(Number), loop = [v], guard = 0;
      while (guard++ < 10000) { var w = nxt.get(v[0] + ',' + v[1]); if (w[0] === loop[0][0] && w[1] === loop[0][1]) break; loop.push(w); v = w; }
      if (loop.length !== nxt.size) continue; // holes -> retry
      var vs = loop.filter(function (q, idx) { var pq = loop[(idx - 1 + loop.length) % loop.length], nq = loop[(idx + 1) % loop.length]; return (q[0] - pq[0]) * (nq[1] - q[1]) - (q[1] - pq[1]) * (nq[0] - q[0]) !== 0; });
      if (vs.length >= 4) poly = vs;
    }
    if (!poly) poly = [[1, 1], [cols - 1, 1], [cols - 1, rows - 1], [1, rows - 1]];
    var P = poly.map(function (q) { return [ox + q[0] * G, oy + q[1] * G]; }), nv = P.length, rc = G / 2;
    var e0x = P[1][0] - P[0][0], e0y = P[1][1] - P[0][1], l0 = Math.hypot(e0x, e0y);
    var tu = new Turtle(P[0][0] + e0x / 2, P[0][1] + e0y / 2, Math.atan2(e0y, e0x)), straights = [];
    for (var q = 0; q < nv; q++) {
      var A = P[q % nv], Bq = P[(q + 1) % nv], Cq = P[(q + 2) % nv], ex = Bq[0] - A[0], ey = Bq[1] - A[1], fx = Cq[0] - Bq[0], fy = Cq[1] - Bq[1], le = Math.hypot(ex, ey);
      var run = q === 0 ? le / 2 - rc : le - 2 * rc;
      if (run > G * 0.6) straights.push([tu.x + Math.cos(tu.h) * run / 2, tu.y + Math.sin(tu.h) * run / 2]);
      tu.line(run); tu.arc(rc, ex * fy - ey * fx > 0 ? HP : -HP);
    }
    tu.line(l0 / 2 - rc);
    var path = tu.path(true), n = R.int(5, 9), sp0 = trackSpec(G * Tf, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), split = R() < 0.6;
    C.use(C.K);
    drawTrack(ctx, path, { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cols: levels(n, C.K, ink2, split ? 'split' : 'alt') });
    straights = straights.filter(function (st) { return st[0] > 0 && st[0] < W && st[1] > 0 && st[1] < H; });
    var ns = Math.min(straights.length, R.int(2, 4)), picked = [];
    for (var t = 0; t < 30 && picked.length < ns; t++) { var st = R.pick(straights); if (picked.every(function (o) { return Math.hypot(o[0] - st[0], o[1] - st[1]) > G * 1.2; })) picked.push(st); }
    picked.forEach(function (st, idx) { disc(ctx, st[0], st[1], sp0.T * 0.56 + sp0.T * 0.1, C.G); disc(ctx, st[0], st[1], sp0.T * 0.56, idx === 0 ? acc : C.K); disc(ctx, st[0], st[1], sp0.T * 0.2, C.G); if (idx === 0) disc(ctx, st[0], st[1], sp0.T * 0.1, acc); });
    return n + '-Lane · ' + picked.length + ' Stations · ' + (split ? 'Split' : 'Alternating');
  }

  /* ---------- 8. Braided Interchange: three-track metro plait ---------- */
  function famBraidX(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), horiz = B.w >= B.h, A = horiz ? B.h : B.w, Lg = horiz ? B.w : B.h;
    var m = 3, K = Math.max(1, Math.min(3, Math.round(R.range(1.2, 2.4) * A / Lg))), tau = R.range(0.5, 0.6), gam = R.range(0.8, 1.2), th = R.range(0.75, 1.0);
    var w = A / (K * (m - 1 + tau) + (K - 1) * gam), T = tau * w, r = w / (2 * (1 - Math.cos(th))), h = 2 * r * Math.sin(th);
    var steps = Math.ceil((Lg + 4 * h) / h) + 1, u0 = (horiz ? B.x : B.y) - h * R.range(1.2, 2), sgn = horiz ? 1 : -1, head = horiz ? 0 : HP, paths = [], who = [];
    for (var k = 0; k < K; k++) {
      var v0 = (horiz ? B.y : B.x) + T / 2 + k * ((m - 1) * w + T + gam * w), phase = R.int(0, 1);
      for (var s = 0; s < m; s++) {
        var tu = horiz ? new Turtle(u0, v0 + s * w, head) : new Turtle(v0 + s * w, u0, head), p = s;
        for (var t = 0; t < steps; t++) {
          var par = (t + phase) % 2, qq = p - par, pt = -1;
          if (qq >= 0) pt = qq % 2 === 0 ? p + 1 : p - 1;
          if (pt < 0 || pt > m - 1) { tu.line(h); continue; }
          var dn = pt > p ? 1 : -1; tu.arc(r, sgn * dn * th); tu.arc(r, -sgn * dn * th); p = pt;
        }
        paths.push(tu.path(false)); who.push(s);
      }
    }
    var n = R.int(5, 9), sp0 = trackSpec(T, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), mode = R() < 0.4 ? 'alt' : 'mono';
    C.use(C.K);
    var specs = paths.map(function (pp, i) { var main = who[i] === 1 ? acc : who[i] === 2 ? ink2 : C.K; return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cap: 'butt', cols: levels(n, main, main === C.K ? ink2 : C.K, main === acc ? 'mono' : mode) }; });
    var X = findCrossings(paths, T / 4); solveWeave(paths, X);
    clipRect(ctx, B);
    paths.forEach(function (pp, i) { drawTrack(ctx, pp, specs[i]); });
    drawOverPieces(ctx, paths, specs, X, sp0.T * 0.13);
    ctx.restore();
    return n + '-Stripe · ' + K + (K === 1 ? ' Plait' : ' Plaits') + ' · 3-Line Interchange';
  }

  /* ---------- 9. Orbital Racetrack: nested stadium circuits + flyover ---------- */
  function famOrbit(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), land = B.w >= B.h, mn = Math.min(B.w, B.h), mx = Math.max(B.w, B.h);
    var k = R.int(3, 5), n = R.int(5, 8), T = mn * R.range(0.075, 0.095), D = T * R.range(1.45, 1.75);
    var r0 = mn / 2 - T * 0.25, L0 = Math.max(0, mx - mn) * R.range(0.95, 1.12), phi = land ? 0 : HP, cx = B.x + B.w / 2, cy = B.y + B.h / 2; /* outer orbit cropped by every edge */
    var paths = [], i;
    for (i = 0; i < k; i++) { var r = r0 - i * D; if (r < T * 1.1) break; paths.push(stadium(cx, cy, L0, r, phi)); }
    k = paths.length;
    var ang = R.pick([-1, 1]) * R.range(0.5, 0.95) + phi, ext = Math.hypot(B.w, B.h), off = R.range(-0.12, 0.12) * mn;
    var fx = cx - Math.sin(ang) * off - Math.cos(ang) * ext / 2, fy = cy + Math.cos(ang) * off - Math.sin(ang) * ext / 2;
    paths.push(new Turtle(fx, fy, ang).line(ext).path(false));
    var sp0 = trackSpec(T, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), mode = R() < 0.5 ? 'alt' : 'mono';
    C.use(C.K);
    var specs = paths.map(function (p, j) { var main = j === k ? acc : j % 2 ? ink2 : C.K; return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cap: 'butt', cols: levels(n, main, main === C.K ? ink2 : C.K, j === k ? 'mono' : mode) }; });
    var X = findCrossings(paths, T / 4); solveWeave(paths, X);
    clipRect(ctx, B);
    var core = r0 - k * D + D - T * 0.9;
    if (core > T * 0.6) { ctx.fillStyle = R() < 0.5 ? acc : ink2; var hl = L0 / 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(phi) * -hl + Math.sin(phi) * core, cy + Math.sin(phi) * -hl - Math.cos(phi) * core); ctx.lineWidth = core * 2; ctx.lineCap = 'round'; ctx.strokeStyle = ctx.fillStyle; ctx.lineTo(cx + Math.cos(phi) * hl + Math.sin(phi) * core, cy + Math.sin(phi) * hl - Math.cos(phi) * core); ctx.stroke(); }
    paths.forEach(function (p, j) { drawTrack(ctx, p, specs[j]); });
    drawOverPieces(ctx, paths, specs, X, sp0.T * 0.13);
    ctx.restore();
    return n + '-Stripe · ' + k + ' Orbits · Woven Flyover';
  }

  /* ---------- 10. Escalator Steps: parallel stepped zig-zag tracks ---------- */
  function famSteps(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), mn = Math.min(B.w, B.h), Ls = mn * R.range(0.13, 0.19), T = Ls * R.range(0.42, 0.52), rc = Math.min(Ls * 0.32, T * 0.75);
    var gap = Ls / 2 + T * R.range(0.9, 1.2), ext = Math.hypot(B.w, B.h), cx = B.x + B.w / 2, cy = B.y + B.h / 2, nst = Math.ceil(ext / Ls) + 2;
    function stair(x, y, h0, sg) { var tu = new Turtle(x, y, h0); for (var q = 0; q < nst; q++) { tu.line(Ls - 2 * rc); tu.arc(rc, q % 2 ? -sg * HP : sg * HP); } return tu.path(false); }
    var paths = [], k = Math.ceil(ext / (gap * 2)) + 1, i, main = [];
    for (i = -k; i <= k; i++) { var o = i * gap; paths.push(stair(cx + o - Ls * nst / 4, cy - o - Ls * nst / 4, 0, 1)); main.push(i); }
    var cross = R.int(1, 2), cpaths = [];
    for (i = 0; i < cross; i++) { var oc = (i - (cross - 1) / 2) * mn * 0.42 + R.range(-0.05, 0.05) * mn; cpaths.push(stair(cx + oc - Ls * nst / 4, cy + oc + Ls * nst / 4, 0, -1)); }
    paths = paths.concat(cpaths);
    var n = R.int(5, 8), sp0 = trackSpec(T, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), mode = R() < 0.45 ? 'alt' : 'mono', nm = main.length;
    C.use(C.K);
    var specs = paths.map(function (p, j) { var mc = j >= nm ? acc : (Math.abs(main[j]) % 3 === 1 ? ink2 : C.K); return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cap: 'butt', join: 'round', cols: levels(n, mc, mc === C.K ? ink2 : C.K, j >= nm ? 'mono' : mode) }; });
    var X = findCrossings(paths, T / 4); solveWeave(paths, X);
    clipRect(ctx, B);
    paths.forEach(function (p, j) { drawTrack(ctx, p, specs[j]); });
    drawOverPieces(ctx, paths, specs, X, sp0.T * 0.13);
    ctx.restore();
    return n + '-Stripe · ' + nm + ' Flights · ' + cross + ' Counter-Stair';
  }

  /* ---------- 11. Pretzel Knot: one closed star-knot track, strictly woven ---------- */
  function knotPath(x, y, h, k, d, r) { var tu = new Turtle(x, y, h), sw = TAU * (k - 1) / k; for (var i = 0; i < k; i++) { tu.line(d); tu.arc(r, sw); } return tu.path(true); }
  function famPretzel(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.07, 0.085)), k = R.pick([3, 3, 4, 5]), dU = R.range(1.6, 2.6) * (k === 3 ? 1.2 : 1), rot = R.range(0, TAU), Tu = R.range(0.42, 0.55);
    var p0 = knotPath(0, 0, rot, k, dU, 1), pts = samplePath(p0, 0.05, 0), x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    pts.forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
    var sc = Math.min(B.w / (x1 - x0 + Tu * 1.3), B.h / (y1 - y0 + Tu * 1.3)) * 1.28, ox = B.x + B.w / 2 - (x0 + x1) / 2 * sc, oy = B.y + B.h / 2 - (y0 + y1) / 2 * sc; /* scaled to bleed the constrained axis */
    var p = knotPath(ox, oy, rot, k, dU * sc, sc), T = Tu * sc, n = R.int(6, 11), sp0 = trackSpec(T, n, R.range(0.7, 1.1));
    var ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), mode = R.pick(['alt', 'split', 'mono']);
    C.use(C.K);
    var sp = { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cols: levels(n, C.K, ink2, mode) };
    var lobe = k === 3 ? 0.28 : 0.2, ctr = [ox, oy];
    var sm = samplePath(p, T / 3, 0), mx = 0, my = 0; sm.forEach(function (q) { mx += q.x; my += q.y; }); ctr = [mx / sm.length, my / sm.length];
    /* echo knots: cropped copies along any axis the main knot does
       not already fill, thinner and in the second ink */
    var extentW = (x1 - x0) * sc + T, extentH = (y1 - y0) * sc + T;
    var echoSpec2 = { T: sp0.T * 0.55, s: sp0.s * 0.55, g: sp0.g * 0.55, G: C.G, cap: 'butt',
                      cols: levels(n, ink2, C.K, 'mono') };
    var echoOffs2 = [];
    if (extentW < W * 1.02)
      for (var es3 = 1; es3 <= 4 && (es3 - 1) * extentW * 0.84 - extentW / 2 < W / 2; es3++)
        echoOffs2.push([es3 * extentW * 0.84, 0], [-es3 * extentW * 0.84, 0]);
    if (extentH < H * 1.02)
      for (var es4 = 1; es4 <= 4 && (es4 - 1) * extentH * 0.84 - extentH / 2 < H / 2; es4++)
        echoOffs2.push([0, es4 * extentH * 0.84], [0, -es4 * extentH * 0.84]);
    echoOffs2.forEach(function (o) { drawTrack(ctx, translatePath(p, o[0], o[1]), echoSpec2); });
    disc(ctx, ctr[0], ctr[1], Math.min(B.w, B.h) * lobe * R.range(0.55, 0.8), acc);
    var X = findCrossings([p], T / 4); solveWeave([p], X);
    if (echoOffs2.length) {
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      traceFull(ctx, p);
      ctx.strokeStyle = C.G; ctx.lineWidth = sp0.T + sp0.T * 0.26; ctx.stroke();
    }
    drawTrack(ctx, p, sp);
    drawOverPieces(ctx, [p], [sp], X, T * 0.13);
    return n + '-Stripe · ' + k + '-Lobe ' + (k === 3 ? 'Trefoil' : 'Star') + ' Knot · ' + X.length + ' Crossings';
  }

  /* ---------- 12. Switchyard Fan: throat ladder fanning into sidings + diagonal shunt ---------- */
  function famYard(ctx, C, R, W, H, S) {
    var B = panel(W, H, S, R.range(0.065, 0.08)), horiz = B.w >= B.h, A = horiz ? B.h : B.w, Lg = horiz ? B.w : B.h;
    var N = R.int(4, 7), p1 = A / (N - 0.67), T = p1 * R.range(0.5, 0.6), p0 = T * R.range(1.2, 1.35), th = R.range(0.42, 0.62), rr = T * R.range(1.6, 2.4); /* siding pitch spreads the outer sidings past both edges */
    var dy = (p1 - p0), cvert = A / 2, u0 = -T * 4, mirror = R() < 0.55, paths = [];
    function P(u, v) { return horiz ? [B.x + u, B.y + v] : [B.x + v, B.y + u]; }
    function hd(h) { return horiz ? h : HP - h; }
    for (var k = 0; k < N; k++) {
      var c = k - (N - 1) / 2, need = Math.abs(c) * dy, sg = c < 0 ? -1 : 1, rise = 2 * rr * (1 - Math.cos(th)), diag = Math.max(0, (need - rise) / Math.sin(th)), run = 2 * rr * Math.sin(th) + diag * Math.cos(th);
      var start = Lg * 0.08 + (N / 2 - Math.abs(c)) * T * 1.1, st = P(u0, cvert + c * p0), tu = new Turtle(st[0], st[1], hd(0));
      var sgn = horiz ? sg : -sg;
      tu.line(start - u0);
      if (need > 1e-6) { tu.arc(rr, sgn * th); tu.line(diag); tu.arc(rr, -sgn * th); }
      var rest = Lg + T * 4 - (start + (need > 1e-6 ? run : 0));
      if (mirror) { var mid = Lg - 2 * (start + (need > 1e-6 ? run : 0)); tu.line(Math.max(0, mid)); if (need > 1e-6) { tu.arc(rr, -sgn * th); tu.line(diag); tu.arc(rr, sgn * th); } tu.line(start + T * 4); }
      else tu.line(rest);
      paths.push(tu.path(false));
    }
    var nsh = R.int(1, 2), sh0 = paths.length;
    for (var q = 0; q < nsh; q++) { var a = (horiz ? 1 : -1) * R.range(0.55, 0.9) * (q ? -1 : 1), uc = Lg * (nsh === 1 ? R.range(0.45, 0.6) : (q ? 0.68 : 0.36)), ext = A * 2.2; var cpt = P(uc, cvert); paths.push(new Turtle(cpt[0] - Math.cos(hd(0) + a) * ext / 2, cpt[1] - Math.sin(hd(0) + a) * ext / 2, hd(0) + a).line(ext).path(false)); }
    var n = R.int(5, 7), sp0 = trackSpec(T, n, R.range(0.7, 1.1)), ink2 = C.pick([C.G, C.K]), acc = C.pick([C.G, C.K, ink2]), mode = R() < 0.4 ? 'alt' : 'mono';
    C.use(C.K);
    var specs = paths.map(function (p, j) { var mc = j >= sh0 ? acc : (j % 3 === 1 ? ink2 : C.K); return { T: sp0.T, s: sp0.s, g: sp0.g, G: C.G, cap: 'butt', cols: levels(n, mc, mc === C.K ? ink2 : C.K, j >= sh0 ? 'mono' : mode) }; });
    var X = findCrossings(paths, T / 4); solveWeave(paths, X);
    clipRect(ctx, B);
    paths.forEach(function (p, j) { drawTrack(ctx, p, specs[j]); });
    drawOverPieces(ctx, paths, specs, X, sp0.T * 0.13);
    ctx.restore();
    return n + '-Stripe · ' + N + ' Sidings · ' + (mirror ? 'Double Throat' : 'Single Throat') + ' · ' + nsh + ' Shunt';
  }

  var IMPL = {
    'woven-curves': famWoven, 'united-chains': famChains, 'vinyl-grooves': famVinyl, 'corridor-maze': famMaze,
    'interference-spheres': famSpheres, 'hyperbolic-spire': famSpire, 'track-circuit': famCircuit,
    'braided-interchange': famBraidX, 'orbital-racetrack': famOrbit, 'escalator-steps': famSteps, 'pretzel-knot': famPretzel, 'switchyard-fan': famYard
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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['trakta'] = {
    id: 'trakta',
    name: 'TRAKTA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f1ece1', '#141414', '#e3361f', '#1d4f9c', '#d9a514'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H), R = RR(rng);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var ground = rng() < 0.6 ? 'paper' : 'obsidian';
      var C = makeColours(palette, rng, ground);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var cadence = IMPL[fam.id](ctx, C, R, W, H, S);
      ctx.restore(); ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      // printer's colour key: every ink as a tiny disc in a ground
      // pill overlaid bottom-right, with a hairline rule
      var inks = C.inks.slice().sort(function (a, b) { return a.l - b.l; });
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var keyW = step * inks.length + S * 0.055, keyH = kr * 3.4;
      var keyX = W - S * 0.018 - keyW, keyY = H - S * 0.018 - keyH;
      ctx.fillStyle = C.G;
      ctx.beginPath();
      ctx.arc(keyX + keyH / 2, keyY + keyH / 2, keyH / 2, Math.PI / 2, Math.PI * 1.5);
      ctx.arc(keyX + keyW - keyH / 2, keyY + keyH / 2, keyH / 2, -Math.PI / 2, Math.PI / 2);
      ctx.closePath(); ctx.fill();
      var ky = keyY + keyH / 2, kx = keyX + keyW - kr * 1.9;
      for (var i = inks.length - 1; i >= 0; i--) { disc(ctx, kx, ky, kr, inks[i].hex); kx -= step; }
      ctx.fillStyle = C.K; ctx.fillRect(kx - step * 0.3 - S * 0.03, ky - Math.max(0.5, S * 0.0009), S * 0.03, Math.max(1, S * 0.0018));
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(),
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Track' : 'Obsidian Track' },
          { name: 'Cadence', value: cadence }
        ]
      };
    }
  };
})();
