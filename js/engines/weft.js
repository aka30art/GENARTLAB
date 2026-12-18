// WEFT — museum-gallery woven-ribbon poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 2 of 3 spun out of TRAKTA's Woven Curves family (TRAKTA itself is untouched).
// Every strand is ONE exact C1 centreline built by a turtle from straight segments and exact
// circular arcs (Truchet quarter arcs, mirror-curve knot arcs, S-arc plaits, rounded loops), drawn
// as 5-11 crisp parallel lines by exact offset curves. Crossings get a strictly alternating
// over/under assignment (parity BFS over strands; twill / basket lattices use their own
// over-two/under-two rule) and every over-pass is redrawn on a ground-colour knockout halo.
// Optional strands that would collide (crossings too close or too shallow) are pruned, so there is
// never mush. Pure flat ink: no gradients, blur, shadows or text. Grounds: Paper Weave (lightest),
// Obsidian Weave (darkest), Chroma Weave (most vivid mid colour, when >= 2 contrasting inks exist).
// Edge-to-edge retrofit (18 Dec 2026): no plate margin; the weave bleeds to all canvas
// edges over a colour-blocked ground (two opposite corner blocks). Printer's key of every
// ink inset at bottom-right and +/-2 mono print grain.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Orthogonal Weave [orthogonal-weave]   Celtic Knot [celtic-knot]   Braid Columns [braid-columns]
//   Basket Lattice [basket-lattice]       Loop Garden [loop-garden]   Split Tapestry [split-tapestry]
//   Ribbon Portal [ribbon-portal]
//   Herringbone Twill [herringbone-twill]   Basket Medallion [basket-medallion]
//   Double-Helix Warp [double-helix-warp]   Jacquard Diamond [jacquard-diamond]
//   Satin Drape [satin-drape]
// Traits (exactly 4): Family, Palette, Ground, Weave (e.g. "7-Line · 4×7 Grid · 2 Accent Strands").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'orthogonal-weave', name: 'Orthogonal Weave', w: 5 },
    { id: 'celtic-knot', name: 'Celtic Knot', w: 5 },
    { id: 'braid-columns', name: 'Braid Columns', w: 5 },
    { id: 'basket-lattice', name: 'Basket Lattice', w: 5 },
    { id: 'loop-garden', name: 'Loop Garden', w: 5 },
    { id: 'split-tapestry', name: 'Split Tapestry', w: 5 },
    { id: 'ribbon-portal', name: 'Ribbon Portal', w: 5 },
    { id: 'herringbone-twill', name: 'Herringbone Twill', w: 5 },
    { id: 'basket-medallion', name: 'Basket Medallion', w: 5 },
    { id: 'double-helix-warp', name: 'Double-Helix Warp', w: 5 },
    { id: 'jacquard-diamond', name: 'Jacquard Diamond', w: 5 },
    { id: 'satin-drape', name: 'Satin Drape', w: 5 }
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

  /* ---------- painting ---------- */
  function laneSpec(T, n, ratio, G) {
    var s = T / (n + (n - 1) * ratio), g = s * ratio, offs = [];
    for (var i = 0; i < n; i++) offs.push(-T / 2 + s / 2 + i * (s + g));
    return { T: T, n: n, s: s, g: g, offs: offs, G: G, band: Math.max(1, s * 0.9) };
  }
  function paintTrack(ctx, p, sp, cols, s0, s1) {
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.miterLimit = 10;
    ctx.beginPath(); addPiece(ctx, p, s0, s1, 0); ctx.strokeStyle = sp.G; ctx.lineWidth = sp.T + sp.band; ctx.stroke();
    var done = {};
    for (var i = 0; i < sp.n; i++) {
      var c = cols[i]; if (done[c]) continue; done[c] = 1;
      ctx.beginPath();
      for (var j = i; j < sp.n; j++) if (cols[j] === c) addPiece(ctx, p, s0, s1, sp.offs[j]);
      ctx.strokeStyle = c; ctx.lineWidth = sp.s; ctx.stroke();
    }
  }
  function paintBridges(ctx, strands, sp, X, kh, ke) {
    X.forEach(function (c) {
      var o = c.aOver ? c.pa : c.pb, s = c.aOver ? c.sa : c.sb, st = strands[o], p = st.p;
      var th = Math.max(c.ang, 0.4), T = sp.T, halo = T * kh, L = (T / 2 + halo) / Math.sin(th) + (T / 2) / Math.tan(th) + T * ke, e = T * 0.06;
      ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
      ctx.beginPath(); addPiece(ctx, p, s - L, s + L, 0); ctx.strokeStyle = sp.G; ctx.lineWidth = T + 2 * halo; ctx.stroke();
      paintTrack(ctx, p, sp, st.cols, s - L - e, s + L + e);
    });
  }
  function disc(ctx, x, y, r, c) { if (r <= 0) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }

  /* Edge-to-edge ground (18 Dec 2026 retrofit): two opposite corner colour-blocks
     over the ground, so the ground itself varies along every canvas edge and the
     strands/chains bleed over it. Colours: palette inks strongest against ground. */
  function groundBlocks(ctx, C, R, W, H) {
    var g0 = hexRgb(C.G);
    var pool = C.cols.filter(function (c) { return c.hex !== C.G; })
      .sort(function (a, b) { return cdist(b.rgb, g0) - cdist(a.rgb, g0); });
    if (!pool.length) return;
    var A = pool[0], Bc = pool[0], bs = -1;
    pool.forEach(function (c) {
      var s = Math.min(cdist(c.rgb, g0), cdist(c.rgb, A.rgb));
      if (s > bs) { bs = s; Bc = c; }
    });
    var flip = R() < 0.5, bw = W * R.range(0.3, 0.44), bh = H * R.range(0.3, 0.44);
    ctx.fillStyle = A.hex;
    if (flip) ctx.fillRect(0, 0, bw, bh); else ctx.fillRect(W - bw, 0, bw, bh);
    ctx.fillStyle = Bc.hex;
    if (flip) ctx.fillRect(W - bw, H - bh, bw, bh); else ctx.fillRect(0, H - bh, bw, bh);
  }

  function panel(W, H, S, f) { return { x: 0, y: 0, w: W, h: H }; } // edge-to-edge: artwork bleeds to all canvas edges (18 Dec 2026 retrofit)
  function lanes(sc, n, A, Bc) {
    var out = [];
    for (var i = 0; i < n; i++) {
      var dp = Math.min(i, n - 1 - i);
      out.push(sc === 'mono' ? A : sc === 'edge' ? (dp === 0 ? Bc : A) : sc === 'split' ? (dp >= Math.floor(n / 3) ? Bc : A) : sc === 'alt' ? (i % 2 ? Bc : A) : (i < n / 2 ? A : Bc));
    }
    return out;
  }
  var SCHEMES = [{ id: 'mono', w: 5 }, { id: 'edge', w: 3 }, { id: 'split', w: 2 }, { id: 'alt', w: 2 }, { id: 'duo', w: 1 }];
  function scheme(R) { return weighted(R, SCHEMES).id; }
  function inkSet(C) { var k2 = C.pick([C.G, C.K]), a = C.pick([C.G, C.K, k2]), a2 = C.pick([C.G, C.K, k2, a]); C.use(C.K); return { K: C.K, k2: k2, acc: a, acc2: a2 }; }
  // crossings + collision pruning of optional strands + alternating over/under
  function weaveStrands(strands, T, minSep, minAng) {
    minSep = minSep || T * 1.4; minAng = minAng || 0.42;
    for (var guard = 0; guard < 14; guard++) {
      var paths = strands.map(function (s) { return s.p; }), X = findCrossings(paths, T / 4), bad = strands.map(function () { return 0; }), any = false;
      X.forEach(function (c) { if (c.ang < minAng) { bad[c.pa]++; bad[c.pb]++; any = true; } });
      if (X.length < 4000) for (var i = 0; i < X.length; i++) for (var j = i + 1; j < X.length; j++) {
        var a = X[i], b = X[j]; if (Math.abs(a.x - b.x) >= minSep) continue;
        if (Math.hypot(a.x - b.x, a.y - b.y) < minSep) { bad[a.pa]++; bad[a.pb]++; bad[b.pa]++; bad[b.pb]++; any = true; }
      }
      var worst = -1, wv = 0;
      if (any) strands.forEach(function (s, k) { if (s.opt && bad[k] > wv) { wv = bad[k]; worst = k; } });
      if (worst < 0) { if (X.length) solveWeave(paths, X); return { strands: strands, X: X }; }
      strands = strands.filter(function (s, k) { return k !== worst; });
    }
    paths = strands.map(function (s) { return s.p; }); X = findCrossings(paths, T / 4); if (X.length) solveWeave(paths, X);
    return { strands: strands, X: X };
  }
  function reflectPath(p, fx) {
    var segs = p.segs.map(function (s) {
      if (s.t === 'L') { var a = fx(s.x0, s.y0), b = fx(s.x1, s.y1); return { t: 'L', x0: a[0], y0: a[1], x1: b[0], y1: b[1], len: s.len, h: Math.atan2(b[1] - a[1], b[0] - a[0]) }; }
      var c = fx(s.cx, s.cy), q0 = fx(s.cx + Math.cos(s.a0), s.cy + Math.sin(s.a0)), q1 = fx(s.cx + Math.cos(s.a1), s.cy + Math.sin(s.a1));
      var a0 = Math.atan2(q0[1] - c[1], q0[0] - c[0]), sw = -(s.a1 - s.a0);
      return { t: 'A', cx: c[0], cy: c[1], r: s.r, a0: a0, a1: a0 + sw, len: s.len };
    });
    return { segs: segs, closed: p.closed, len: p.len, cum: p.cum };
  }
  function lineP(x, y, h, L) { return new Turtle(x, y, h).line(L).path(false); }
  function circleP(cx, cy, r) { return new Turtle(cx, cy - r, 0).arc(r, TAU).path(true); }
  function pluralS(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ---------- 1. Orthogonal Weave: Truchet ribbon labyrinth ---------- */
  function famOrtho(C, R, B, mn, I) {
    var N = R.int(4, 7), c = mn / N, cols = Math.ceil(B.w / c) + 2, rows = Math.ceil(B.h / c) + 2, ox = B.x + B.w / 2 - cols * c / 2, oy = B.y + B.h / 2 - rows * c / 2;
    var px = R.range(0.3, 0.48), tiles = [];
    for (var i = 0; i < cols * rows; i++) tiles.push(R() < px ? 'X' : R() < 0.5 ? 'A' : 'B');
    var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1], used = new Set(), paths = [];
    function exitEdge(t, ein) { if (t === 'X') return (ein + 2) % 4; if (t === 'A') return [3, 2, 1, 0][ein]; return [1, 0, 3, 2][ein]; }
    function trace(i0, j0, d0, loop) {
      var tu = new Turtle(ox + (i0 + 0.5) * c - DX[d0] * c / 2, oy + (j0 + 0.5) * c - DY[d0] * c / 2, d0 * HP), i = i0, j = j0, d = d0, guard = 0;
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
    var n = N <= 5 ? R.int(5, 11) : R.int(5, 9), T = c * R.range(0.3, 0.38), sc = scheme(R), na = R() < 0.55 ? 2 : 1;
    var rank = paths.map(function (p, k) { return [k, (p.closed ? 1.6 : 1) * Math.min(p.len, c * 26) + R() * c]; }).sort(function (x, y) { return y[1] - x[1]; });
    var accs = rank.slice(0, na).map(function (q) { return q[0]; });
    var strands = paths.map(function (p, k) {
      var ai = accs.indexOf(k);
      if (ai >= 0) return { p: p, cols: lanes(R() < 0.7 ? 'mono' : 'edge', n, ai ? I.acc2 : I.acc, I.K) };
      var main = R() < 0.24 ? I.k2 : I.K;
      return { p: p, cols: lanes(sc, n, main, main === I.K ? I.k2 : I.K) };
    });
    return { strands: strands, T: T, n: n, label: n + '-Line · ' + Math.round(B.w / c) + '×' + Math.round(B.h / c) + ' Grid · ' + pluralS(na, 'Accent Strand') };
  }

  /* ---------- 2. Celtic Knot: mirror-curve knotwork panel ---------- */
  function famCeltic(C, R, B, mn, I) {
    var land = B.w >= B.h, ar = Math.max(B.w, B.h) / Math.min(B.w, B.h), ns = R.int(3, 5), nl = Math.max(ns, Math.round(ns * ar));
    var nc = land ? nl : ns, nr = land ? ns : nl, d = Math.min(B.w / (nc - 0.07), B.h / (nr - 0.07)), gx = B.x + B.w / 2 - nc * d / 2, gy = B.y + B.h / 2 - nr * d / 2;
    var T = d * R.range(0.2, 0.232), rr = d / (2 * Math.SQRT2), sl = d / Math.SQRT2, best = null, bscore = 1e9;
    for (var tries = 0; tries < 36; tries++) {
      var mir = new Map(), pm = R.range(0.05, 0.26), X, Y;
      var setOrbit = function (X, Y, v) { [[X, Y], [2 * nc - X, Y], [X, 2 * nr - Y], [2 * nc - X, 2 * nr - Y]].forEach(function (q) { mir.set(q[0] * 1000 + q[1], v); }); };
      for (X = 1; X < 2 * nc; X++) for (Y = 1; Y < 2 * nr; Y++) {
        if (((X + Y) & 1) === 0 || mir.has(X * 1000 + Y)) continue;
        setOrbit(X, Y, R() < pm ? (R() < 0.6 ? 1 : 2) : 0);
      }
      var type = function (X, Y) { if ((X & 1) === 0 && (X === 0 || X === 2 * nc)) return 1; if ((Y & 1) === 0 && (Y === 0 || Y === 2 * nr)) return 1; return mir.get(X * 1000 + Y) || 0; };
      var seen = new Set(), loops = [];
      for (X = 0; X <= 2 * nc; X++) for (Y = 0; Y <= 2 * nr; Y++) {
        if (((X + Y) & 1) === 0) continue;
        [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (dd) {
          var X1 = X + dd[0], Y1 = Y + dd[1];
          if (X1 < 0 || Y1 < 0 || X1 > 2 * nc || Y1 > 2 * nr) return;
          var k0 = (2 * X + dd[0]) * 10000 + (2 * Y + dd[1]); if (seen.has(k0)) return;
          var dx = dd[0], dy = dd[1], bx = X1, by = Y1, tu = new Turtle(gx + (X + dx / 2) * d / 2, gy + (Y + dy / 2) * d / 2, Math.atan2(dy, dx)), g = 0;
          seen.add(k0);
          while (g++ < 4000) {
            var ty = type(bx, by), ndx = dx, ndy = dy, isV = (bx & 1) === 0;
            if (ty === 0) tu.line(sl);
            else {
              if ((ty === 1) === isV) ndx = -dx; else ndy = -dy;
              tu.arc(rr, dx * ndy - dy * ndx > 0 ? HP : -HP); dx = ndx; dy = ndy;
            }
            var key = (2 * bx + dx) * 10000 + (2 * by + dy);
            if (key === k0) break;
            seen.add(key); bx += dx; by += dy;
          }
          loops.push(tu.path(true));
        });
      }
      var score = loops.length < 3 ? (3 - loops.length) * 10 : loops.length > 12 ? loops.length - 12 : 0;
      if (score < bscore) { bscore = score; best = loops; }
      if (score === 0) break;
    }
    var order = best.map(function (p, k) { return k; }).sort(function (a, b) { return best[b].len - best[a].len; });
    var n = R.int(5, 9), sc = scheme(R), na = best.length >= 4 && R() < 0.6 ? 2 : 1;
    var strands = best.map(function (p, k) {
      var rk = order.indexOf(k), fromEnd = best.length - 1 - rk;
      if (best.length > 1 && fromEnd < na) return { p: p, cols: lanes(R() < 0.6 ? 'mono' : 'edge', n, fromEnd ? I.acc2 : I.acc, I.K) };
      var main = rk % 2 ? I.k2 : I.K;
      return { p: p, cols: lanes(sc, n, main, main === I.K ? I.k2 : I.K) };
    });
    return { strands: strands, T: T, n: n, label: n + '-Line · ' + nc + '×' + nr + ' Knot · ' + pluralS(best.length, 'Loop') };
  }

  /* ---------- 3. Braid Columns: flat plaits of S-arc strands ---------- */
  function famBraid(C, R, B, mn, I) {
    var horiz = B.w > B.h * 1.2, A = horiz ? B.h : B.w, Lg = horiz ? B.w : B.h;
    var m = R.pick([3, 3, 4, 5, 5]), K = Math.max(1, Math.min(4, Math.round(R.range(1.5, 3.3) * A / Lg)));
    var tau = R.range(0.56, 0.68), gam = R.range(0.7, 1.25), th = R.range(0.72, 1.0);
    var w = A / (K * (m - 1 + tau) + (K - 1) * gam), T = tau * w, r = w / (2 * (1 - Math.cos(th))), h = 2 * r * Math.sin(th);
    var steps = Math.ceil((Lg + 3 * h) / h) + 1, u0 = (horiz ? B.x : B.y) - h * R.range(0.8, 1.8), sgn = horiz ? 1 : -1, head = horiz ? 0 : HP;
    var n = R.int(5, 9), sc = scheme(R), na = Math.min(K, R() < 0.5 ? 2 : 1), accCols = [], strands = [];
    while (accCols.length < na) { var q = R.int(0, K - 1); if (accCols.indexOf(q) < 0) accCols.push(q); }
    for (var k = 0; k < K; k++) {
      var v0 = (horiz ? B.y : B.x) + T / 2 + k * ((m - 1) * w + T + gam * w), phase = R.int(0, 1), aS = R.int(0, m - 1);
      for (var s = 0; s < m; s++) {
        var tu = horiz ? new Turtle(u0, v0 + s * w, head) : new Turtle(v0 + s * w, u0, head), p = s;
        for (var t = 0; t < steps; t++) {
          var par = (t + phase) % 2, qq = p - par, pt = -1;
          if (qq >= 0) pt = qq % 2 === 0 ? p + 1 : p - 1;
          if (pt < 0 || pt > m - 1) { tu.line(h); continue; }
          var dn = pt > p ? 1 : -1; tu.arc(r, sgn * dn * th); tu.arc(r, -sgn * dn * th); p = pt;
        }
        var ai = accCols.indexOf(k), main = s % 2 ? I.k2 : I.K;
        strands.push(ai >= 0 && s === aS ? { p: tu.path(false), cols: lanes(R() < 0.7 ? 'mono' : 'edge', n, ai ? I.acc2 : I.acc, I.K) } : { p: tu.path(false), cols: lanes(sc, n, main, main === I.K ? I.k2 : I.K) });
      }
    }
    return { strands: strands, T: T, n: n, label: n + '-Line · ' + pluralS(K, horiz ? 'Row' : 'Column') + ' · ' + m + '-Strand Plait' };
  }

  /* ---------- 4. Basket Lattice: plain / twill / basket warp & weft ---------- */
  function famBasket(C, R, B, mn, I) {
    var diag = R() < 0.45, ns = R.int(6, 11), p = mn / ns, T = p * R.range(0.6, 0.7), kind = R.pick(['Plain 1/1', 'Twill 2/2', 'Twill 2/2', 'Basket 2×2']);
    var a = diag ? PI / 4 : 0, e1 = [Math.cos(a), Math.sin(a)], e2 = [-Math.sin(a), Math.cos(a)], cx = B.x + B.w / 2, cy = B.y + B.h / 2;
    var ext = Math.hypot(B.w, B.h) / 2 + p * 2, kk = Math.ceil(ext / p), sh = diag ? 0 : ((ns % 2) ? 0 : 0.5);
    var n = R.int(5, 9), sc = scheme(R), strands = [], warpIdx = {}, weftIdx = {};
    var accW = [R.int(-kk + 2, kk - 2)], accF = [R.int(-kk + 2, kk - 2)], wide = R() < 0.5;
    if (wide) accW.push(accW[0] + 1);
    var na = accW.length + accF.length, i, j;
    function vis(ox, oy, dir) { // line through (ox,oy) along dir intersects the panel (+T)
      var nx = -dir[1], ny = dir[0], m2 = T, dmin = 1e9, dmax = -1e9;
      [[B.x - m2, B.y - m2], [B.x + B.w + m2, B.y - m2], [B.x - m2, B.y + B.h + m2], [B.x + B.w + m2, B.y + B.h + m2]].forEach(function (q) { var dd = (q[0] - ox) * nx + (q[1] - oy) * ny; dmin = Math.min(dmin, dd); dmax = Math.max(dmax, dd); });
      return dmin <= 0 && dmax >= 0;
    }
    for (i = -kk; i <= kk; i++) {
      var o = (i + sh) * p, sx = cx + o * e1[0] - ext * e2[0], sy = cy + o * e1[1] - ext * e2[1];
      if (!vis(cx + o * e1[0], cy + o * e1[1], e2)) continue;
      warpIdx[i] = strands.length;
      strands.push({ p: lineP(sx, sy, Math.atan2(e2[1], e2[0]), 2 * ext), cols: accW.indexOf(i) >= 0 ? lanes('mono', n, I.acc, I.K) : lanes(sc, n, I.K, I.k2), o: o });
    }
    for (j = -kk; j <= kk; j++) {
      var o2 = (j + sh) * p, sx2 = cx + o2 * e2[0] - ext * e1[0], sy2 = cy + o2 * e2[1] - ext * e1[1];
      if (!vis(cx + o2 * e2[0], cy + o2 * e2[1], e1)) continue;
      weftIdx[j] = strands.length;
      strands.push({ p: lineP(sx2, sy2, a, 2 * ext), cols: accF.indexOf(j) >= 0 ? lanes('mono', n, I.acc2, I.K) : lanes(sc === 'mono' ? 'mono' : sc, n, I.k2, I.K), o: o2 });
    }
    var X = [];
    for (i in warpIdx) for (j in weftIdx) {
      var wi = warpIdx[i], fj = weftIdx[j], ii = +i, jj = +j, oi = strands[wi].o, oj = strands[fj].o;
      var x = cx + oi * e1[0] + oj * e2[0], y = cy + oi * e1[1] + oj * e2[1];
      if (x < B.x - T || x > B.x + B.w + T || y < B.y - T || y > B.y + B.h + T) continue;
      var over = kind === 'Plain 1/1' ? ((ii + jj) & 1) === 0 : kind === 'Twill 2/2' ? (((ii + jj) % 4) + 4) % 4 < 2 : ((Math.floor(ii / 2) + Math.floor(jj / 2)) & 1) === 0;
      X.push({ pa: wi, sa: oj + ext, pb: fj, sb: oi + ext, x: x, y: y, ang: HP, aOver: over });
    }
    return { strands: strands, X: X, T: T, n: n, kh: 0.12, ke: 0.02, label: n + '-Line · ' + kind + ' · ' + (diag ? 'Diagonal' : 'Orthogonal') + ' · ' + pluralS(na, 'Accent Band') };
  }

  /* ---------- 5. Loop Garden: interlocking rounded loops ---------- */
  function shapeP(sh, sc, ox, oy) {
    var cx = ox + sh.x * sc, cy = oy + sh.y * sc, c = Math.cos(sh.a), s = Math.sin(sh.a);
    if (sh.k === 'circle') return circleP(cx, cy, sh.r * sc);
    if (sh.k === 'stadium') return convexLoop([[cx - c * sh.L / 2 * sc, cy - s * sh.L / 2 * sc], [cx + c * sh.L / 2 * sc, cy + s * sh.L / 2 * sc]], sh.r * sc);
    var A = (sh.hw - sh.r) * sc, Bq = (sh.hh - sh.r) * sc;
    return convexLoop([[-A, -Bq], [A, -Bq], [A, Bq], [-A, Bq]].map(function (q) { return [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]; }), sh.r * sc);
  }
  function famLoops(C, R, B, mn, I) {
    var aw = B.w / mn, ah = B.h / mn, kt = R.int(4, 9), gxn = Math.max(1, Math.round(Math.sqrt(kt * aw / ah))), gyn = Math.max(1, Math.round(kt / gxn));
    while (gxn * gyn > 9) { if (gxn >= gyn) gxn--; else gyn--; }
    if (gxn < 2) gxn = 2; if (gyn < 2) gyn = 2;
    while (gxn * gyn > 9) { if (gxn >= gyn) gxn--; else gyn--; }
    var cw = aw / gxn, chh = ah / gyn, cm = Math.min(cw, chh), T = cm * R.range(0.12, 0.155), best = null, bscore = 1e9;
    for (var tries = 0; tries < 50; tries++) {
      var shapes = [], i, j;
      for (j = 0; j < gyn; j++) for (i = 0; i < gxn; i++) {
        var rho = cm * R.range(0.56, 0.72), sh = { x: (i + 0.5) * cw + R.range(-0.17, 0.17) * cw, y: (j + 0.5) * chh + R.range(-0.17, 0.17) * chh, a: R() < 0.6 ? R.int(0, 3) * PI / 4 : R.range(0, PI) }, u = R();
        if (u < 0.3) { sh.k = 'circle'; sh.r = rho; }
        else if (u < 0.65) { sh.k = 'stadium'; sh.r = rho * R.range(0.52, 0.72); sh.L = Math.max(0.1 * rho, (rho * R.range(1.05, 1.35) - sh.r) * 2); }
        else { sh.k = 'rrect'; sh.hw = rho * R.range(0.8, 1.1); sh.hh = rho * R.range(0.8, 1.1); sh.r = Math.min(sh.hw, sh.hh) * R.range(0.38, 0.62); }
        shapes.push(sh);
      }
      var paths = shapes.map(function (s) { return shapeP(s, 1, 0, 0); }), X = findCrossings(paths, T / 4), bad = 0, deg = paths.map(function () { return 0; });
      X.forEach(function (c) { if (c.ang < 0.55) bad++; deg[c.pa]++; deg[c.pb]++; });
      deg.forEach(function (v) { if (v < 2) bad++; });
      var bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
      paths.forEach(function (p) { samplePath(p, T, 0).forEach(function (q) { bx0 = Math.min(bx0, q.x); bx1 = Math.max(bx1, q.x); by0 = Math.min(by0, q.y); by1 = Math.max(by1, q.y); }); });
      if (Math.abs(Math.log(((bx1 - bx0 + T) / (by1 - by0 + T)) / (aw / ah))) > 0.14) bad++;
      for (i = 0; i < X.length; i++) for (j = i + 1; j < X.length; j++) if (Math.hypot(X[i].x - X[j].x, X[i].y - X[j].y) < 1.6 * T) bad++;
      if (bad < bscore) {
        // near-miss audit: strands closer than 1.2T away from any crossing
        var step = T / 3, pts = [], hash = new Map(), cell = T * 1.2;
        paths.forEach(function (p, id) { samplePath(p, step, id).forEach(function (q) { pts.push(q); }); });
        var nearX = function (q) { for (var k = 0; k < X.length; k++) { var c = X[k]; if ((c.pa === q.id || c.pb === q.id) && Math.hypot(c.x - q.x, c.y - q.y) < 1.9 * T) return true; } return false; };
        pts.forEach(function (q, k) { var key = Math.floor(q.x / cell) * 7919 + Math.floor(q.y / cell); var l = hash.get(key); if (!l) hash.set(key, l = []); l.push(k); });
        var miss = 0;
        pts.forEach(function (q) {
          if (miss > 0) return;
          var bx = Math.floor(q.x / cell), by = Math.floor(q.y / cell);
          for (var ddx = -1; ddx <= 1; ddx++) for (var ddy = -1; ddy <= 1; ddy++) { var l = hash.get((bx + ddx) * 7919 + by + ddy); if (!l) continue; for (var t = 0; t < l.length; t++) { var o = pts[l[t]]; if (o.id !== q.id && Math.hypot(o.x - q.x, o.y - q.y) < 1.2 * T && !nearX(q) && !nearX(o)) { miss++; return; } } }
        });
        bad += miss * 3;
        if (bad < bscore) { bscore = bad; best = shapes; }
      }
      if (bscore === 0) break;
    }
    // fit the cluster to the panel
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    best.forEach(function (s) { samplePath(shapeP(s, 1, 0, 0), T, 0).forEach(function (q) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); });
    x0 -= T / 2; x1 += T / 2; y0 -= T / 2; y1 += T / 2;
    var scl = Math.min(aw / (x1 - x0), ah / (y1 - y0)) * mn, ox = B.x + B.w / 2 - (x0 + x1) / 2 * scl, oy = B.y + B.h / 2 - (y0 + y1) / 2 * scl;
    var n = R.int(5, 11), k = best.length, na = k >= 6 && R() < 0.6 ? 2 : 1, accs = [];
    while (accs.length < na) { var q = R.int(0, k - 1); if (accs.indexOf(q) < 0) accs.push(q); }
    var strands = best.map(function (s, idx) {
      var ai = accs.indexOf(idx), main = ((idx % gxn) + Math.floor(idx / gxn)) % 2 ? I.k2 : I.K;
      return { p: shapeP(s, scl, ox, oy), cols: ai >= 0 ? lanes(R() < 0.6 ? 'mono' : 'edge', n, ai ? I.acc2 : I.acc, I.K) : lanes(R.pick(['mono', 'mono', 'edge', 'split', 'alt']), n, main, main === I.K ? I.k2 : I.K) };
    });
    return { strands: strands, T: T * scl, n: n, label: n + '-Line · ' + k + ' Loops · ' + pluralS(na, 'Accent Loop') };
  }

  /* ---------- 6. Split Tapestry: woven bands meet nested arches ---------- */
  function famSplit(C, R, B, mn, I) {
    var port = B.h > B.w, Lu = port ? B.h : B.w, Lv = port ? B.w : B.h, U0 = port ? B.y : B.x, V0 = port ? B.x : B.y;
    var three = Lu > 1.45 * Lv && R() < 0.55, nb2 = three ? R.pick([2, 4, 4, 6]) : R.int(3, 6), nrad = R() < 0.5 ? 2 : 1;
    var tau = R.range(0.6, 0.74), g0 = nrad === 2 ? R.range(1.15, 1.6) : R.range(0.75, 1.5), q = (Lv / 2) / (g0 + nb2 - 1 + tau / 2), T = tau * q;
    var vc = V0 + Lv / 2, us = U0 + Lu - Lv / 2, uL = three ? U0 + q / 2 + T / 2 : U0 - T * 4, flip = R() < 0.5;
    var rad = []; for (var i = 0; i < nb2; i++) rad.push(g0 * q + i * q);
    var n = R.int(5, 9), sc = scheme(R), raw = [];
    function vOf(side, i) { return vc + side * rad[i]; }
    var used = {};
    for (var i0 = 0; i0 < nb2; i0++) for (var sd = -1; sd <= 1; sd += 2) {
      if (used[sd + ':' + i0]) continue;
      var side = sd, ii = i0, tu = new Turtle(uL, vOf(side, ii), 0), g = 0;
      while (g++ < 100) {
        used[side + ':' + ii] = 1;
        tu.line(us - uL); tu.arc(rad[ii], side < 0 ? PI : -PI); side = -side; used[side + ':' + ii] = 1;
        tu.line(us - uL);
        if (!three) break;
        var jj = ii ^ 1, vp = vOf(side, jj), vcur = vOf(side, ii);
        tu.arc(Math.abs(vp - vcur) / 2, vp > vcur ? -PI : PI); ii = jj;
        if (side === sd && ii === i0) break;
      }
      raw.push({ p: tu.path(three), kind: 'band', i: i0 });
    }
    var nw = R.int(3, 7), span = us - (three ? uL + q / 2 : U0) - 2 * T, ub = (three ? uL + q / 2 : U0) + T;
    for (var w = 0; w < nw; w++) raw.push({ p: lineP(ub + (w + 0.5) * span / nw, V0 - T * 3, HP, Lv + T * 6), kind: 'weft', opt: true, i: w });
    var phi = R.range(0.45, 0.78), E = Math.hypot(Lu, Lv) * 1.2;
    for (var k = 0; k < nrad; k++) { var an = PI + (k ? -phi : phi); raw.push({ p: lineP(us - E * Math.cos(an), vc - E * Math.sin(an), an, 2 * E), kind: 'radial', opt: true, i: k }); }
    var fx = function (x, y) { if (flip) x = 2 * U0 + Lu - x; return port ? [y, x] : [x, y]; };
    var aw = R.int(0, nw - 1);
    var strands = raw.map(function (s) {
      var p = (flip || port) ? reflectPath(s.p, fx) : s.p, cols;
      if (flip && port) p = reflectPath(reflectPath(s.p, function (x, y) { return [2 * U0 + Lu - x, y]; }), function (x, y) { return [y, x]; });
      if (s.kind === 'band') { var main = s.i % 2 ? I.k2 : I.K; cols = lanes(sc, n, main, main === I.K ? I.k2 : I.K); }
      else if (s.kind === 'weft') cols = s.i === aw && nrad === 1 ? lanes('mono', n, I.acc2, I.K) : lanes(R() < 0.5 ? 'mono' : 'edge', n, I.k2, I.K);
      else cols = lanes(R() < 0.7 ? 'mono' : 'edge', n, s.i ? I.acc2 : I.acc, I.K);
      return { p: p, cols: cols, opt: s.opt, kind: s.kind };
    });
    var res = weaveStrands(strands, T);
    var nwk = res.strands.filter(function (s) { return s.kind === 'weft'; }).length;
    return { strands: res.strands, X: res.X, T: T, n: n, label: n + '-Line · ' + (three ? 3 : 2) + '-Zone · ' + (2 * nb2) + ' Bands · ' + pluralS(nwk, 'Weft') };
  }

  /* ---------- 7. Ribbon Portal: woven wreath / frame around an aperture ---------- */
  function rrectPath(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r); ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r); ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
  }
  function famPortal(C, R, B, mn, I) {
    var ar = B.w / B.h, wreath = ar > 0.87 && ar < 1.15 && R() < 0.55, rho = mn * R.range(0.085, 0.118), T = rho * R.range(0.3, 0.36), inset = rho + T / 2;
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rc = mn / 2 - inset, fx0 = B.x + inset, fy0 = B.y + inset, fw = B.w - 2 * inset, fh = B.h - 2 * inset;
    var Rr = Math.min(Math.min(fw, fh) / 2, Math.max(rho * 1.45, mn * R.range(0.14, 0.24)));
    function P(off) {
      if (wreath) return circleP(cx, cy, Rc + off);
      return convexLoop([[fx0 + Rr, fy0 + Rr], [fx0 + fw - Rr, fy0 + Rr], [fx0 + fw - Rr, fy0 + fh - Rr], [fx0 + Rr, fy0 + fh - Rr]], Rr + off);
    }
    var base = P(0), m = Math.max(8, Math.round(base.len / (rho * R.range(1.25, 1.42)))), ph = R(), strands = [], n = R.int(5, 9);
    var twin = R() < 0.65, offs = twin ? [-rho * R.range(0.24, 0.3), 0] : [0];
    if (twin) offs[1] = -offs[0];
    var step = Math.max(1, Math.round(m / R.pick([2, 3, 4]))), sc = scheme(R), na = 0;
    offs.forEach(function (o, k) { strands.push({ p: P(o), cols: lanes(R() < 0.6 ? 'mono' : 'edge', n, k ? I.acc2 : I.acc, I.K) }); });
    for (var k = 0; k < m; k++) {
      var c = pathPoint(base, base.len * (k + ph) / m), acc = k % step === 0;
      if (acc) na++;
      var main = k % 2 ? I.k2 : I.K;
      strands.push({ p: circleP(c[0], c[1], rho), cols: acc ? lanes('edge', n, I.K, k % (2 * step) ? I.acc2 : I.acc) : lanes(sc, n, main, main === I.K ? I.k2 : I.K) });
    }
    var res = weaveStrands(strands, T), apC = R() < 0.5 ? I.K : I.acc, fig = R.pick(['Bullseye', 'Eclipse', 'Bullseye']);
    var ai = rho + T * 1.1;
    var under = function (ctx) {
      ctx.fillStyle = apC; ctx.beginPath();
      var ax, ay, aw, ah;
      if (wreath) { ctx.arc(cx, cy, Rc - ai, 0, TAU); ax = cx - (Rc - ai); ay = cy - (Rc - ai); aw = ah = 2 * (Rc - ai); }
      else { ax = fx0 + ai; ay = fy0 + ai; aw = fw - 2 * ai; ah = fh - 2 * ai; rrectPath(ctx, ax, ay, aw, ah, Rr - ai); }
      ctx.fill();
      var amn = Math.min(aw, ah);
      if (fig === 'Bullseye') {
        var nb = R.int(3, 6), bw = amn / 2 / (nb + 0.5);
        for (var b = 1; b <= nb; b++) {
          ctx.fillStyle = b % 2 ? C.G : apC; ctx.beginPath();
          if (wreath) ctx.arc(cx, cy, aw / 2 - b * bw, 0, TAU); else rrectPath(ctx, ax + b * bw, ay + b * bw, aw - 2 * b * bw, ah - 2 * b * bw, Rr - ai - b * bw);
          ctx.fill();
        }
        disc(ctx, cx, cy, bw * 0.5, apC === I.acc ? I.K : I.acc);
      } else {
        var er = amn * R.range(0.28, 0.36); disc(ctx, cx, cy, er, C.G); disc(ctx, cx + er * 0.38, cy - er * 0.2, er * 0.55, apC === I.acc ? I.acc2 : I.acc);
      }
    };
    return { strands: res.strands, X: res.X, T: T, n: n, under: under, label: n + '-Line · ' + m + '-Loop ' + (wreath ? 'Wreath' : 'Frame') + ' · ' + pluralS(offs.length, 'Ring') + ' · ' + fig };
  }

  /* ---------- 8. Herringbone Twill: chevron wefts across straight warps, twill reversing per arm ---------- */
  function famHerring(C, R, B, mn, I) {
    var ns = R.int(6, 8), p = mn / ns, T = p * R.range(0.5, 0.58), arm = R.int(2, 4), th = R.range(0.55, 0.75), rc = T * 0.5;
    var cols = Math.ceil(B.w / p) + 2, x0 = B.x + B.w / 2 - (cols - 1) * p / 2, n = R.int(5, 8), sc = scheme(R), strands = [], i, j;
    for (i = 0; i < cols; i++) strands.push({ p: lineP(x0 + i * p, B.y - T * 2, HP, B.h + T * 4), cols: lanes(sc, n, i % 4 === 0 ? I.k2 : I.K, I.K === I.k2 ? I.acc : (i % 4 === 0 ? I.K : I.k2)), wi: i });
    var aw = arm * p, rise = aw * Math.tan(th), vp = Math.max(T * 1.5 / Math.cos(th), p), rows = Math.ceil((B.h + rise * 2) / vp) + 2, segs = Math.ceil((B.w + 4 * aw) / aw) + 1, accR = R.int(2, rows - 3), sx = x0 - 2 * aw;
    for (j = 0; j < rows; j++) {
      var y = B.y - rise - vp + j * vp, tu = new Turtle(sx, y, th), L = aw / Math.cos(th) - 2 * rc * Math.tan(th);
      for (var k = 0; k < segs; k++) { tu.line(L); tu.arc(rc, (k % 2 ? 2 : -2) * th); }
      strands.push({ p: tu.path(false), cols: j === accR || j === accR + 3 ? lanes('mono', n, j === accR ? I.acc : I.acc2, I.K) : lanes(sc === 'mono' ? 'mono' : 'edge', n, I.k2, I.acc), wj: j });
    }
    var paths = strands.map(function (s) { return s.p; }), X = findCrossings(paths, T / 4);
    X.forEach(function (c) {
      var w = strands[c.pa].wi !== undefined ? c.pa : c.pb, f = w === c.pa ? c.pb : c.pa, wi = strands[w].wi, wj = strands[f].wj;
      var a = Math.floor((c.x - sx) / aw), d = a % 2 ? -1 : 1, over = ((((d * wi + wj) % 4) + 4) % 4) < 2;
      c.aOver = (w === c.pa) === over;
    });
    return { strands: strands, X: X, T: T, n: n, kh: 0.12, ke: 0.04, label: n + '-Line · Herringbone ' + arm + '/' + arm + ' · ' + cols + ' Warps' };
  }

  /* ---------- 9. Basket Medallion: radial spokes woven through concentric rings ---------- */
  function famMedal(C, R, B, mn, I) {
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, nr = R.int(5, 9), Rmax = Math.hypot(B.w, B.h) / 2 + mn * 0.05, p = (mn / 2) / (nr + 0.6), T = p * R.range(0.5, 0.6);
    var r0 = p * R.range(1.1, 1.5), m = 2 * Math.max(4, Math.floor(TAU * r0 / (T * 2.4) / 2)), mult = R.pick([1, 2]), strands = [], n = R.int(5, 8), sc = scheme(R), a0 = R.range(0, TAU);
    var rings = Math.ceil((Rmax - r0) / p);
    for (var j = 0; j < rings; j++) { var rr = r0 + (j + 0.5) * p; strands.push({ p: circleP(cx, cy, rr), cols: j % 3 === 1 ? lanes('mono', n, j % 2 ? I.acc2 : I.acc, I.K) : lanes(sc, n, I.K, I.k2), ring: j }); }
    var ns = m, nr0 = strands.length;
    for (var i = 0; i < ns; i++) { var a = a0 + TAU * i / ns; strands.push({ p: lineP(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, a, Rmax), cols: lanes(i % 2 ? 'mono' : sc, n, i % 4 === 0 ? I.acc : I.k2, I.K), sp: i }); }
    // second-generation spokes start further out (basket bottoms add stakes as the weave widens)
    if (mult === 2) { var r1 = r0 + Math.ceil(rings / 2.4) * p; for (i = 0; i < ns; i++) { var a2 = a0 + TAU * (i + 0.5) / ns; strands.push({ p: lineP(cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1, a2, Rmax), cols: lanes('mono', n, I.K, I.K), sp: ns + i }); } }
    var paths = strands.map(function (s) { return s.p; }), X = findCrossings(paths, T / 4);
    X.forEach(function (c) { var sp = strands[c.pa].sp !== undefined ? c.pa : c.pb, rg = sp === c.pa ? c.pb : c.pa; if (strands[rg].ring === undefined) { c.aOver = true; return; } var over = ((strands[sp].sp + strands[rg].ring) & 1) === 0; c.aOver = (sp === c.pa) === over; });
    var core = I.acc, under = function (ctx) { disc(ctx, cx, cy, r0 - T * 0.2, core); disc(ctx, cx, cy, (r0 - T * 0.2) * 0.55, C.G); disc(ctx, cx, cy, (r0 - T * 0.2) * 0.3, I.K === core ? I.k2 : I.K); };
    return { strands: strands, X: X, T: T, n: n, under: under, kh: 0.12, ke: 0.04, label: n + '-Line · ' + rings + ' Rounds · ' + (mult * ns) + ' Stakes' };
  }

  /* ---------- 10. Double-Helix Warp: twisted two-strand warp columns + straight wefts ---------- */
  function famHelixW(C, R, B, mn, I) {
    var horiz = B.w > B.h * 1.2, A = horiz ? B.h : B.w, Lg = horiz ? B.w : B.h, K = Math.max(2, Math.min(5, Math.round(R.range(2, 3.4) * A / mn)));
    var cw = A / K, w = cw * R.range(0.46, 0.56), T = w * R.range(0.32, 0.38), th = R.range(0.85, 1.1), r = w / (2 * (1 - Math.cos(th))), h = 2 * r * Math.sin(th), gapL = h * R.range(0.6, 1.4);
    var u0 = (horiz ? B.x : B.y) - h * 2, steps = Math.ceil((Lg + 4 * h) / (h + gapL)) + 1, n = R.int(5, 8), sc = scheme(R), strands = [], sgn = horiz ? 1 : -1, head = horiz ? 0 : HP;
    for (var k = 0; k < K; k++) {
      var v0 = (horiz ? B.y : B.x) + cw * (k + 0.5) - w / 2;
      for (var s = 0; s < 2; s++) {
        var tu = horiz ? new Turtle(u0, v0 + s * w, head) : new Turtle(v0 + s * w, u0, head), dn = s ? -1 : 1;
        for (var t = 0; t < steps; t++) { tu.arc(r, sgn * dn * th); tu.arc(r, -sgn * dn * th); dn = -dn; tu.line(gapL); }
        strands.push({ p: tu.path(false), cols: s ? lanes(sc, n, k % 2 ? I.acc : I.acc2, I.K) : lanes(sc, n, I.K, I.k2) });
      }
    }
    var nw = R.int(1, 3), wp = Lg / (nw + 1);
    for (var q = 1; q <= nw; q++) { var uu = (horiz ? B.x : B.y) + wp * q + (h + gapL) * R.range(-0.25, 0.25); strands.push({ p: horiz ? lineP(uu, B.y - T * 2, HP, B.h + T * 4) : lineP(B.x - T * 2, uu, 0, B.w + T * 4), cols: lanes('edge', n, I.k2, I.acc), opt: true }); }
    return { strands: strands, T: T, n: n, label: n + '-Line · ' + K + ' Helices · ' + pluralS(nw, 'Weft') };
  }

  /* ---------- 11. Jacquard Diamond: waved diagonal lattice with jewel motifs ---------- */
  function famJacq(C, R, B, mn, I) {
    var ns = R.int(4, 7), p = mn / ns, T = p * R.range(0.2, 0.26), amp = R.range(0.6, 0.95), cx = B.x + B.w / 2, cy = B.y + B.h / 2, ext = Math.hypot(B.w, B.h) / 2 + p, kk = Math.ceil(ext / p) + 1;
    var th = amp, wl = p / Math.SQRT2, rA = wl / (4 * Math.sin(th)), n = R.int(5, 8), sc = scheme(R), strands = [], fams = [PI / 4, -PI / 4];
    fams.forEach(function (a, fi) {
      var e1 = [Math.cos(a), Math.sin(a)], e2 = [-Math.sin(a), Math.cos(a)];
      for (var i = -kk; i <= kk; i++) {
        var o = (i + 0.5) * p, sx = cx + o * e2[0] - (ext + p) * e1[0], sy = cy + o * e2[1] - (ext + p) * e1[1], tu = new Turtle(sx, sy, a - th), segs = Math.ceil(4 * (ext + p) / wl) + 2;
        for (var q = 0; q < segs; q++) tu.arc(rA, (q % 2 ? -2 : 2) * th);
        var acc = (i + fi * 3) % 5 === 0;
        strands.push({ p: tu.path(false), cols: acc ? lanes('mono', n, fi ? I.acc2 : I.acc, I.K) : lanes(sc, n, fi ? I.k2 : I.K, fi ? I.K : I.k2) });
      }
    });
    var res = weaveStrands(strands, T, T * 1.1, 0.3), mot = R.pick(['Jewel', 'Diamond']), mr = p * 0.16;
    var under = function (ctx) {
      for (var i = -kk; i <= kk; i++) for (var j = -kk; j <= kk; j++) {
        var x = cx + (i - j) * p / Math.SQRT2 * 1, y = cy + (i + j) * p / Math.SQRT2 * 1;
        if (x < B.x - p || x > B.x + B.w + p || y < B.y - p || y > B.y + B.h + p) continue;
        var c = (i * 3 + j * 5) % 4 === 0 ? I.acc : (i + j) % 2 ? I.k2 : I.acc2;
        if (mot === 'Jewel') { disc(ctx, x, y, mr, c); disc(ctx, x, y, mr * 0.45, C.G); }
        else { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, y - mr * 1.3); ctx.lineTo(x + mr, y); ctx.lineTo(x, y + mr * 1.3); ctx.lineTo(x - mr, y); ctx.closePath(); ctx.fill(); }
      }
    };
    return { strands: res.strands, X: res.X, T: T, n: n, under: under, label: n + '-Line · Ogee Lattice · ' + mot + ' Motif' };
  }

  /* ---------- 12. Satin Drape: undulating warp folds with 5-harness satin floats ---------- */
  function famSatin(C, R, B, mn, I) {
    var nw = R.int(9, 15), p = B.w / nw, th = R.range(0.35, 0.6), T = p * Math.cos(th) * R.range(0.55, 0.65), r = mn * R.range(0.18, 0.3), h = 2 * r * Math.sin(th), steps = Math.ceil((B.h + 4 * h) / h) + 1;
    var n = R.int(5, 8), sc = scheme(R), strands = [], i, j, y0 = B.y - 2 * h;
    for (i = -1; i <= nw; i++) {
      var tu = new Turtle(B.x + (i + 0.5) * p, y0, HP - th);
      for (var t = 0; t < steps; t++) tu.arc(r, (t % 2 ? -2 : 2) * th);
      var band = Math.floor((i + 1) / Math.max(2, Math.round(nw / 4)));
      strands.push({ p: tu.path(false), cols: lanes(sc, n, band % 2 ? I.k2 : I.K, band % 2 ? I.K : I.k2), wi: i + 1 });
    }
    var nf = R.int(3, 6), fp = B.h / nf, rr = mn * R.range(0.5, 0.9), th2 = R.range(0.18, 0.3), h2 = 2 * rr * Math.sin(th2), st2 = Math.ceil((B.w + 4 * h2) / h2) + 1;
    for (j = 0; j < nf; j++) {
      var tw = new Turtle(B.x - 2 * h2, B.y + fp * (j + 0.5), -th2);
      for (var q = 0; q < st2; q++) tw.arc(rr, (q % 2 ? -2 : 2) * th2);
      strands.push({ p: tw.path(false), cols: lanes(R() < 0.6 ? 'mono' : 'edge', n, j % 2 ? I.acc2 : I.acc, I.K), wj: j });
    }
    var paths = strands.map(function (s) { return s.p; }), X = findCrossings(paths, T / 4), sh = R.int(0, 4);
    X.forEach(function (c) {
      var a = strands[c.pa], b = strands[c.pb];
      if (a.wi !== undefined && b.wi !== undefined) { c.aOver = true; return; }
      var w = a.wi !== undefined ? c.pa : c.pb, f = w === c.pa ? c.pb : c.pa, over = ((strands[w].wi * 2 + strands[f].wj + sh) % 5) !== 0;
      c.aOver = (w === c.pa) === !over;
    });
    return { strands: strands, X: X, T: T, n: n, kh: 0.12, ke: 0.04, label: n + '-Line · 5-Harness Satin · ' + (nw + 2) + ' Warps · ' + pluralS(nf, 'Weft Float') };
  }

  var IMPL = { 'orthogonal-weave': famOrtho, 'celtic-knot': famCeltic, 'braid-columns': famBraid, 'basket-lattice': famBasket, 'loop-garden': famLoops, 'split-tapestry': famSplit, 'ribbon-portal': famPortal,
    'herringbone-twill': famHerring, 'basket-medallion': famMedal, 'double-helix-warp': famHelixW, 'jacquard-diamond': famJacq, 'satin-drape': famSatin
  };


  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['weft'] = {
    id: 'weft',
    name: 'WEFT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f2c40f', '#141414', '#f1ece1', '#1f9e6a', '#e8603c'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H), R = RR(rng);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.36 ? 'paper' : u < 0.66 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma), I = inkSet(C);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      groundBlocks(ctx, C, R, W, H);
      var B = panel(W, H, S, R.range(0.06, 0.07)), out = IMPL[fam.id](C, R, B, Math.min(B.w, B.h), I);
      var sp = laneSpec(out.T, out.n, R.range(0.7, 1.15), C.G);
      var X = out.X;
      if (!X) { var res = weaveStrands(out.strands, out.T); out.strands = res.strands; X = res.X; }
      ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
      if (out.under) out.under(ctx);
      out.strands.forEach(function (s) { paintTrack(ctx, s.p, sp, s.cols); });
      paintBridges(ctx, out.strands, sp, X, out.kh || 0.14, out.ke === undefined ? 0.08 : out.ke);
      ctx.restore();
      ctx.restore(); ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // key lists every palette colour incl. ground (no margin to carry it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9, km = Math.round(S * 0.03), ky = H - km, kx = W - km - kr;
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
          { name: 'Ground', value: ground === 'paper' ? 'Paper Weave' : ground === 'obsidian' ? 'Obsidian Weave' : 'Chroma Weave' },
          { name: 'Weave', value: out.label }
        ]
      };
    }
  };
})();
