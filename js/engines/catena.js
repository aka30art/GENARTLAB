// CATENA — museum-gallery suspended-chain poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 3 of 3 spun out of TRAKTA's United Chains family (TRAKTA, CIRCUITA and WEFT are untouched).
// Chains hang, drape, sway, coil and twist in mid-air: every link is a rigid exact stadium / ring placed by chord
// along a smooth centreline (pendulum sway, catenary swags, S-bends, undulating closed loops, gravity-curled tails,
// draped lattices). Links strictly alternate face-on (wide) and edge-turned (narrow) with a progressive twist /
// foreshortening of widths and lengths, so the chain reads like real metal twisting in the air. Each link is 5-11
// crisp parallel lines; each linked pair crosses at exactly two points and strictly alternates over / under (the
// narrow link passes over on one side and under on the other) with ground-colour knockout halos, so every link
// physically threads through the next. Geometry is audited (expected pairs cross exactly twice, nothing else
// touches, crossing angles and spacing) and re-seeded with calmer motion when needed. Pure flat ink: no gradients,
// blur, shadows or text. Grounds: Paper Chain, Obsidian Chain, Chroma Chain. Edge-to-edge
// retrofit (18 Dec 2026): no plate margin; chains bleed to all canvas edges over a
// colour-blocked ground (two opposite corner blocks). Printer's key inset + +/-2 mono grain.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Vertical Pendant [vertical-pendant]  Chain Curtain [chain-curtain]  Closed Collar [closed-collar]
//   Chain Mesh [chain-mesh]  Diagonal Tether [diagonal-tether]  Trefoil Clasp [trefoil-clasp]  Branching Links [branching-links]
//   Twin Helix [twin-helix]   Chandelier Festoon [chandelier-festoon]
//   Whip Cascade [whip-cascade]   Anchor Drape [anchor-drape]
//   Vortex Spiral [vortex-spiral]
// Traits (exactly 4): Family, Palette, Ground, Links (e.g. "7-Line · 14 Links · Alternating Cadence").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'vertical-pendant', name: 'Vertical Pendant', w: 5 },
    { id: 'chain-curtain', name: 'Chain Curtain', w: 5 },
    { id: 'closed-collar', name: 'Closed Collar', w: 5 },
    { id: 'chain-mesh', name: 'Chain Mesh', w: 5 },
    { id: 'diagonal-tether', name: 'Diagonal Tether', w: 5 },
    { id: 'trefoil-clasp', name: 'Trefoil Clasp', w: 5 },
    { id: 'branching-links', name: 'Branching Links', w: 5 },
    { id: 'twin-helix', name: 'Twin Helix', w: 5 },
    { id: 'chandelier-festoon', name: 'Chandelier Festoon', w: 5 },
    { id: 'whip-cascade', name: 'Whip Cascade', w: 5 },
    { id: 'anchor-drape', name: 'Anchor Drape', w: 5 },
    { id: 'vortex-spiral', name: 'Vortex Spiral', w: 5 }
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


  /* ---------- centrelines ---------- */
  function Curve(pts, closed) {
    if (closed) pts = pts.concat([pts[0]]);
    var cum = [0];
    for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.p = pts; this.cum = cum; this.len = cum[cum.length - 1]; this.closed = !!closed;
  }
  Curve.prototype.at = function (s) {
    var p = this.p, cum = this.cum, n = p.length, d, l;
    if (this.closed) s = ((s % this.len) + this.len) % this.len;
    else if (s < 0) { d = [p[1][0] - p[0][0], p[1][1] - p[0][1]]; l = Math.hypot(d[0], d[1]) || 1; return [p[0][0] + d[0] / l * s, p[0][1] + d[1] / l * s]; }
    else if (s > this.len) { d = [p[n - 1][0] - p[n - 2][0], p[n - 1][1] - p[n - 2][1]]; l = Math.hypot(d[0], d[1]) || 1; var o = s - this.len; return [p[n - 1][0] + d[0] / l * o, p[n - 1][1] + d[1] / l * o]; }
    var lo = 0, hi = n - 1;
    while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    var sg = cum[hi] - cum[lo], f = sg ? (s - cum[lo]) / sg : 0;
    return [p[lo][0] + (p[hi][0] - p[lo][0]) * f, p[lo][1] + (p[hi][1] - p[lo][1]) * f];
  };
  Curve.prototype.head = function (s) { var a = this.at(s - 1), b = this.at(s + 1); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  function fnCurve(fn, n, closed) { var pts = []; for (var i = 0; i <= n; i++) { if (closed && i === n) break; pts.push(fn(i / n)); } return new Curve(pts, closed); }
  function headCurve(x, y, hfn, L, n) {
    var pts = [[x, y]], ds = L / n;
    for (var i = 0; i < n; i++) { var h = hfn((i + 0.5) / n); x += ds * Math.cos(h); y += ds * Math.sin(h); pts.push([x, y]); }
    return new Curve(pts, false);
  }
  function bez(P0, P1, P2, P3) {
    return function (u) { var v = 1 - u; return [v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]; };
  }
  function angDiff(a, b) { var d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; }

  /* ---------- link physics: wide face-on links alternate with narrow edge-turned links ---------- */
  function eOf(rw, rn, m) { return Math.sqrt(Math.max(0, rw * rw - rn * rn)) - m; }
  function LinkSet(R, T, o) {
    o = o || {};
    var rB = T * R.range(0.98, 1.12), rA = rB + T * R.range(1.32, 1.72) * (o.wide || 1), m = T * R.range(0.5, 0.78), fz = R.range(0.06, 0.18);
    var P = { T: T, rB: rB, rA: rA, m: m, La: rA * R.range(0.4, 1.3) * (o.long || 1), tw: R.range(0.45, 1.0), ph: R.range(0, TAU), twA: R.range(0.12, 0.3), fz: fz, sp: null };
    var e = eOf(rA * (1 - P.twA), rB, m);
    P.Lb = Math.max(rA * R.range(1.1, 1.7), (2 * rA + 1.9 * T - 2 * e) / (1 - fz));
    return P;
  }
  function radOf(P, k, i) {
    if (P.sp && P.sp[i]) return P.sp[i].r;
    if (k === 'n') return P.rB * (1 + 0.05 * Math.sin(P.ph * 1.7 + i * P.tw * 1.3));
    return Math.max(P.rA * (1 - P.twA * (0.5 + 0.5 * Math.cos(P.ph + i * P.tw))), P.rB + 1.3 * P.T);
  }
  function lenOf(P, k, i) {
    if (P.sp && P.sp[i]) return 0;
    return k === 'n' ? P.Lb * (1 - P.fz * (0.5 + 0.5 * Math.sin(P.ph + i * P.tw))) : P.La * (1 - P.fz * (0.5 + 0.5 * Math.cos(P.ph + i * P.tw)));
  }
  function newG(T) { return { links: [], pairs: [], T: T }; }
  function addLink(g, l) { g.links.push(l); return g.links.length - 1; }
  // links along cv from arc position s; stops once the next link would start beyond sEnd (and the last kind is endKind)
  function buildChain(g, cv, P, s, kind, sEnd, ci, i0, endKind) {
    var i = i0, prev = -1, first = g.links.length, guard = 0;
    while (guard++ < 500) {
      var r = radOf(P, kind, i), len = lenOf(P, kind, i), a = cv.at(s), b = len > 1e-6 ? cv.at(s + len) : a;
      var id = addLink(g, { a: a, b: b, r: r, kind: kind, ci: ci, i: i, s1: s + len, ring: len <= 1e-6, jewel: !!(P.sp && P.sp[i]) });
      if (prev >= 0) g.pairs.push([prev, id]);
      prev = id;
      var nk = kind === 'w' ? 'n' : 'w', rn = radOf(P, nk, i + 1), step = len + (kind === 'w' ? eOf(r, rn, P.m) : eOf(rn, r, P.m));
      if (s + step > sEnd && (!endKind || kind === endKind)) break;
      s += step; kind = nk; i++;
    }
    return { first: first, last: prev };
  }
  function ringAtEnd(g, cv, P, lastId, Rp, ci) {
    var l = g.links[lastId], c = cv.at(l.s1 + eOf(Rp, l.r, P.m));
    var id = addLink(g, { a: c, b: c, r: Rp, kind: 'r', ci: ci, i: 0, ring: true, jewel: true });
    g.pairs.push([lastId, id]); return id;
  }
  function hang(g, cv, P, ci, Rp, s0) {
    var ch = buildChain(g, cv, P, s0 || 0, 'w', cv.len - (Rp ? Rp * 0.4 : 0), ci, 0, Rp ? 'n' : null);
    if (Rp) ringAtEnd(g, cv, P, ch.last, Rp, ci);
    return ch;
  }
  function armFromHub(g, hubId, cv, P, ci, sEnd, endKind) {
    var hub = g.links[hubId], rn = radOf(P, 'n', 1);
    var ch = buildChain(g, cv, P, eOf(hub.r, rn, P.m), 'n', sEnd === undefined ? cv.len : sEnd, ci, 1, endKind);
    g.pairs.push([hubId, ch.first]); return ch;
  }
  function hubRadius(P, minAng) { var e = (2 * P.rB + 1.6 * P.T) / (2 * Math.sin(minAng / 2)); return Math.max(P.rA * 1.25, Math.sqrt((e + P.m) * (e + P.m) + P.rB * P.rB)); }
  function buildClosed(g, cv, P, np, ci) {
    var N = 2 * np, ks = [], rs = [], ls = [], es = [], i, se = 0, sl = 0;
    for (i = 0; i < N; i++) { ks.push(i % 2 ? 'n' : 'w'); rs.push(radOf(P, ks[i], i)); ls.push(lenOf(P, ks[i], i)); sl += ls[i]; }
    for (i = 0; i < N; i++) { var j = (i + 1) % N; es.push(ks[i] === 'w' ? eOf(rs[i], rs[j], P.m) : eOf(rs[j], rs[i], P.m)); se += es[i]; }
    var f = (cv.len - se) / sl, s = 0, first = g.links.length;
    for (i = 0; i < N; i++) {
      var L = ls[i] * f, a = cv.at(s), b = L > 1e-6 ? cv.at(s + L) : a;
      var id = addLink(g, { a: a, b: b, r: rs[i], kind: ks[i], ci: ci, i: i, ring: L <= 1e-6, jewel: !!(P.sp && P.sp[i]), s1: s + L });
      if (i) g.pairs.push([id - 1, id]);
      s += L + es[i];
    }
    g.pairs.push([first + N - 1, first]);
    return { first: first, f: f };
  }
  function linkPath(l) {
    if (l.ring || Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) < 1e-3) return circleP(l.a[0], l.a[1], l.r);
    return convexLoop([l.a, l.b], l.r);
  }
  function cen(l) { return [(l.a[0] + l.b[0]) / 2, (l.a[1] + l.b[1]) / 2]; }
  function pkey(a, b) { return a < b ? a * 100000 + b : b * 100000 + a; }

  /* ---------- audit: expected pairs cross exactly twice, nothing else touches ---------- */
  function audit(g, B) {
    var T = g.T, L = g.links, paths = L.map(linkPath), X = findCrossings(paths, T / 5), cnt = new Map(), want = new Map(), bad = 0, i, j;
    function inB(x, y, pad) { return x > B.x - pad && x < B.x + B.w + pad && y > B.y - pad && y < B.y + B.h + pad; }
    g.pairs.forEach(function (p) { want.set(pkey(p[0], p[1]), p); });
    var vis = L.map(function (l) { var c = cen(l), ext = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]) / 2 + l.r + T; return inB(c[0], c[1], ext); });
    X.forEach(function (c) {
      c.key = pkey(c.pa, c.pb); var v = cnt.get(c.key) || { n: 0, vis: false }; v.n++; if (inB(c.x, c.y, T)) v.vis = true; cnt.set(c.key, v);
      if (c.ang < 0.5 && inB(c.x, c.y, T)) bad++;
    });
    cnt.forEach(function (v, k) { if (!want.has(k)) { if (v.vis) bad += 2 * v.n; } else if (v.n !== 2 && v.vis) bad += 3; });
    want.forEach(function (p, k) { if (!cnt.has(k) && (vis[p[0]] || vis[p[1]])) bad += 3; });
    var Xs = X.filter(function (c) { return inB(c.x, c.y, 2 * T); }).sort(function (a, b) { return a.x - b.x; });
    for (i = 0; i < Xs.length; i++) for (j = i + 1; j < Xs.length && Xs[j].x - Xs[i].x < 1.75 * T; j++) if (Math.hypot(Xs[i].x - Xs[j].x, Xs[i].y - Xs[j].y) < 1.75 * T) bad++;
    // near misses: centrelines of different links closer than 1.25T away from their crossings
    var byL = L.map(function () { return []; });
    X.forEach(function (c) { byL[c.pa].push(c); byL[c.pb].push(c); });
    var cell = 1.3 * T, hash = new Map(), pts = [];
    paths.forEach(function (p, id) { if (!vis[id]) return; samplePath(p, T / 3, id).forEach(function (q) { if (inB(q.x, q.y, T)) pts.push(q); }); });
    pts.forEach(function (q, k) { var key = Math.floor(q.x / cell) * 92821 + Math.floor(q.y / cell), l = hash.get(key); if (!l) hash.set(key, l = []); l.push(k); });
    function nearX(q) { var l = byL[q.id]; for (var k = 0; k < l.length; k++) if (Math.hypot(l[k].x - q.x, l[k].y - q.y) < 1.9 * T) return true; return false; }
    var miss = new Set();
    pts.forEach(function (q) {
      var bx = Math.floor(q.x / cell), by = Math.floor(q.y / cell);
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        var l = hash.get((bx + dx) * 92821 + by + dy); if (!l) continue;
        for (var t = 0; t < l.length; t++) { var o = pts[l[t]]; if (o.id <= q.id) continue; var k2 = pkey(o.id, q.id); if (miss.has(k2)) continue; if (Math.hypot(o.x - q.x, o.y - q.y) < 1.25 * T && !nearX(q) && !nearX(o)) miss.add(k2); }
      }
    });
    bad += miss.size * 3;
    return { bad: bad, X: X, paths: paths, want: want, cnt: cnt };
  }
  // strictly alternating interlock: in every linked pair the narrower link passes over on one side, under on the other
  function interlock(g, A) {
    var L = g.links;
    A.X.forEach(function (c) {
      var v = A.cnt.get(c.key);
      if (!A.want.has(c.key) || v.n !== 2) { c.aOver = (c.pa + c.pb) % 2 === 0; c.nOver = false; return; }
      var la = L[c.pa], lb = L[c.pb], N;
      if (la.kind === 'n' && lb.kind !== 'n') N = c.pa; else if (lb.kind === 'n' && la.kind !== 'n') N = c.pb;
      else N = la.r < lb.r - 1e-6 ? c.pa : lb.r < la.r - 1e-6 ? c.pb : Math.min(c.pa, c.pb);
      var W = N === c.pa ? c.pb : c.pa, nc = cen(L[N]), wc = cen(L[W]);
      var side = (wc[0] - nc[0]) * (c.y - nc[1]) - (wc[1] - nc[1]) * (c.x - nc[0]), nOver = side > 0;
      c.aOver = (N === c.pa) === nOver; c.nOver = nOver;
    });
    // over-pieces of the wide link first, the narrow link's over-pieces last
    return A.X.slice().sort(function (a, b) { return (a.nOver ? 1 : 0) - (b.nOver ? 1 : 0); });
  }
  function solve(gen, B, tries) {
    var best = null;
    for (var t = 0; t < tries; t++) {
      var g = gen(t), A = audit(g, B);
      if (!best || A.bad < best.A.bad) best = { g: g, A: A };
      if (A.bad === 0) break;
    }
    return best;
  }

  /* ---------- 1. Vertical Pendant ---------- */
  function famPendant(R, B, mn, t) {
    var damp = Math.max(0.15, 1 - t * 0.13), wide = B.w > B.h * 1.15, g;
    if (!wide) {
      var twin = R() < 0.45, T = mn * R.range(0.036, 0.046) * (twin ? 0.84 : 1), P = LinkSet(R, T);
      g = newG(T);
      var cx = B.x + B.w / 2 + (twin ? 0 : B.w * R.range(-0.05, 0.05)), top = B.y - P.rA * 4, Rp = P.rA * R.range(1.45, 2.0), yEnd = B.y + B.h - Rp * 1.9 - T - B.h * R.range(0.03, 0.12);
      var A = B.w * R.range(0.04, 0.1) * damp, fr = R.range(0.7, 1.5), ph = R.range(0, TAU), tilt = B.w * R.range(-0.09, 0.09) * damp;
      hang(g, fnCurve(function (u) { return [cx + tilt * u * u + A * Math.sin(PI * fr * u + ph) * u, top + (yEnd - top) * u]; }, 200), P, 0, Rp);
      if (twin) [-1, 1].forEach(function (sd, k) {
        var P2 = LinkSet(R, T, { wide: 0.82 }), x = cx + sd * B.w * R.range(0.29, 0.33), yE = B.y + B.h * R.range(0.42, 0.6), A2 = B.w * R.range(0.02, 0.05) * damp, ph2 = ph + R.range(0.4, 1.2);
        hang(g, fnCurve(function (u) { return [x + A2 * Math.sin(PI * fr * u + ph2) * u, top + (yE - top) * u]; }, 160), P2, 1 + k, P2.rA * R.range(1.2, 1.5));
      });
      g.form = twin ? 'Twin-Flanked' : 'Single';
    } else {
      var T2 = B.h * R.range(0.048, 0.06), P3 = LinkSet(R, T2), x0 = B.x - P3.rA * 6, x1 = B.x + B.w + P3.rA * 6;
      g = newG(T2);
      if (R() < 0.5) {
        var Aw = B.h * R.range(0.08, 0.16) * damp, f = R.range(0.45, 1.05), ph3 = R.range(0, TAU), cy = B.y + B.h / 2;
        hang(g, fnCurve(function (u) { return [x0 + (x1 - x0) * u, cy + Aw * Math.sin(TAU * f * u + ph3)]; }, 240), P3, 0, 0);
        g.form = 'Floating Wave';
      } else {
        var Rh = hubRadius(P3, HP * 0.95), hx = B.x + B.w * R.range(0.42, 0.58), y0 = B.y + B.h * R.range(0.08, 0.2), hy = y0 + B.h * R.range(0.2, 0.3) * Math.max(0.5, damp);
        var hub = addLink(g, { a: [hx, hy], b: [hx, hy], r: Rh, kind: 'r', ci: 9, i: 0, ring: true, jewel: true });
        [x0, x1].forEach(function (xe, k) { var c1 = [hx + (xe - hx) * 0.45, hy], c2 = [hx + (xe - hx) * 0.8, y0 + (hy - y0) * 0.2]; armFromHub(g, hub, fnCurve(bez([hx, hy], c1, c2, [xe, y0 - P3.rA * 2]), 160), P3, k, undefined); });
        var Pd = LinkSet(R, T2, { wide: 0.9 }), yb = B.y + B.h * R.range(0.8, 0.86), sw = B.w * R.range(-0.04, 0.04) * damp;
        var dc = fnCurve(function (u) { return [hx + sw * Math.sin(PI * u), hy + (yb - hy) * u]; }, 80);
        var Rp2 = Pd.rA * R.range(1.3, 1.7), arm = armFromHub(g, hub, dc, Pd, 2, dc.len - Rp2 * 0.6 - eOf(Rp2, Pd.rB, Pd.m), 'n');
        ringAtEnd(g, dc, Pd, arm.last, Rp2, 2);
        g.form = 'Swag Pendant';
      }
    }
    return g;
  }

  /* ---------- 2. Chain Curtain ---------- */
  function famCurtain(R, B, mn, t) {
    var damp = Math.max(0.15, 1 - t * 0.13), land = B.w > B.h * 1.12, swags = land ? R() < 0.7 : R() < 0.18, g;
    if (!swags) {
      var k = R.int(3, Math.min(6, Math.max(3, Math.round(4.2 * B.w / B.h)))), sp = B.w / k, T = sp * R.range(0.08, 0.095), P0 = LinkSet(R, T);
      g = newG(T);
      var A = sp * R.range(0.05, 0.12) * damp, om = R.range(0.8, 1.8) * PI, ph = R.range(0, TAU), dph = R.range(0.5, 1.4), stagger = R() < 0.6, top = B.y - P0.rA * 4;
      for (var c = 0; c < k; c++) (function (c) {
        var P = Object.assign({}, P0, { ph: P0.ph + c * 1.1, La: P0.La * (c % 2 ? 0.7 : 1.15) }), x = B.x + sp * (c + 0.5);
        var end = stagger ? B.y + B.h * (c % 2 ? R.range(0.5, 0.66) : R.range(0.72, 0.86)) : B.y + B.h + P.rA * 5;
        var cv = fnCurve(function (u) { var y = top + (end - top) * u; return [x + A * Math.sin(om * (y - B.y) / B.h + ph + c * dph) * Math.min(1, u * 1.6), y]; }, 200);
        hang(g, cv, P, c, stagger ? P.rA * R.range(1.2, 1.6) : 0);
      })(c);
      g.form = k + ' Drops';
    } else {
      var rows = R.int(2, land ? 4 : 3), gap = B.h / rows, T2 = gap * R.range(0.075, 0.09), P1 = LinkSet(R, T2), S = B.h * R.range(0.12, 0.26) * damp, ch = R.range(1.2, 2.2);
      g = newG(T2);
      var xa = B.x - B.w * 0.12, xb = B.x + B.w * 1.12;
      for (var r = 0; r < rows; r++) (function (r) {
        var P = Object.assign({}, P1, { ph: P1.ph + r * 1.3, La: P1.La * (r % 2 ? 0.75 : 1.1) }), y0 = B.y + gap * (r + 0.5) - S * 0.55;
        hang(g, fnCurve(function (u) { var v = u * 2 - 1; return [xa + (xb - xa) * u, y0 + S * (1 - (Math.cosh(ch * v) - 1) / (Math.cosh(ch) - 1))]; }, 220), P, r, 0);
      })(r);
      g.form = rows + ' Swags';
    }
    return g;
  }

  /* ---------- 3. Closed Collar ---------- */
  function famCollar(R, B, mn, t) {
    var damp = Math.max(0.1, 1 - t * 0.14), np = Math.max(5, R.int(5, 9) - (t >= 4 ? 2 : 0)), kk = R.pick([2, 3, 3, 4, 5]), ua = R.range(0.03, 0.08) * damp, ph = R.range(0, TAU), pe = t >= 4 ? 2 : R.pick([2, 2, 2.4, 3]);
    var U = LinkSet(R, 1), eU = eOf(U.rA * (1 - U.twA / 2), U.rB, U.m), pitch = U.La * (1 - U.fz / 2) + U.Lb * (1 - U.fz / 2) + 2 * eU;
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, T = mn * 0.05, ax, ay, i;
    for (i = 0; i < 4; i++) {
      var inset = (U.rA + 0.6) * T * (1 + ua) + mn * 0.035; ax = B.w / 2 - inset; ay = B.h / 2 - inset;
      var per = PI * (3 * (ax + ay) - Math.sqrt((3 * ax + ay) * (ax + 3 * ay))) * (pe > 2 ? 1.08 : 1);
      T = per / (np * pitch);
    }
    var P = LinkSet(R, T); P.rB = U.rB * T; P.rA = U.rA * T; P.m = U.m * T; P.La = U.La * T; P.Lb = U.Lb * T; P.tw = U.tw; P.ph = U.ph; P.twA = U.twA; P.fz = U.fz;
    var g = newG(T), clasp = R() < 0.6, drop = clasp && R() < 0.6, a0 = clasp ? -HP : R.range(0, TAU);
    var Rc = drop ? Math.max(P.rA * 1.35, hubRadius(P, HP * 0.9)) : P.rA * R.range(1.3, 1.55);
    if (clasp) P.sp = { 0: { r: Rc } };
    var cv = fnCurve(function (u) {
      var th = a0 + TAU * u, rr = 1 + ua * Math.sin(kk * (th - a0) + ph), c = Math.cos(th), s = Math.sin(th);
      return [cx + ax * rr * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / pe), cy + ay * rr * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 2 / pe)];
    }, 480, true);
    var bc = buildClosed(g, cv, P, np, 0);
    if (drop) {
      var hub = bc.first, hc = g.links[hub].a, Pd = LinkSet(R, T, { wide: 0.85 }), Rp = Pd.rA * R.range(1.3, 1.7), yb = cy + ay * R.range(0.0, 0.3), sw = ax * R.range(-0.05, 0.05);
      var dc = fnCurve(function (u) { return [hc[0] + sw * Math.sin(PI * u), hc[1] + (yb - hc[1]) * u]; }, 80);
      var arm = armFromHub(g, hub, dc, Pd, 1, dc.len - Rp * 0.6 - eOf(Rp, Pd.rB, Pd.m), 'n');
      ringAtEnd(g, dc, Pd, arm.last, Rp, 1);
    }
    g.form = (2 * np) + '-Link ' + (drop ? 'Pendant Collar' : clasp ? 'Clasp Collar' : 'Collar');
    return g;
  }

  /* ---------- 4. Chain Mesh: draped node rings + edge links ---------- */
  function famMesh(R, B, mn, t) {
    var damp = Math.max(0.1, 1 - t * 0.14), diag = R() < 0.33, pat = diag ? 'Diagonal' : R() < 0.55 ? 'Grid' : 'Cascade';
    var rB = R.range(0.98, 1.1), Rh = R.range(3.3, 3.8), m = R.range(0.5, 0.7), e = eOf(Rh, rB * 1.06, m), aT = Math.max(2 * e + R.range(1.4, 2.4), 2 * Rh + R.range(2.0, 2.8));
    var a = mn / R.range(2.6, 3.9), T = a / aT, g = newG(T);
    var u = diag ? [Math.SQRT1_2, Math.SQRT1_2] : [1, 0], v = diag ? [-Math.SQRT1_2, Math.SQRT1_2] : [0, 1], cx = B.x + B.w / 2, cy = B.y + B.h / 2;
    var Ax = a * R.range(0.04, 0.09) * damp, Ay = a * R.range(0.04, 0.09) * damp, kx = TAU / (a * R.range(3, 6)), ky = TAU / (a * R.range(3, 6)), p1 = R.range(0, TAU), p2 = R.range(0, TAU), sag = a * R.range(0, 0.35) * damp;
    var M = Math.ceil(Math.hypot(B.w, B.h) / a / 2) + 2, nodes = {}, ids = [], twp = R.range(0, TAU), tw = R.range(0.5, 1.1);
    for (var i = -M; i <= M; i++) for (var j = -M; j <= M; j++) {
      var x = cx + (i * u[0] + j * v[0]) * a, y = cy + (i * u[1] + j * v[1]) * a;
      if (x < B.x - a * 1.2 || x > B.x + B.w + a * 1.2 || y < B.y - a * 1.2 || y > B.y + B.h + a * 1.2) continue;
      var xx = x + Ax * Math.sin(ky * y + p1), yy = y + Ay * Math.sin(kx * x + p2) + sag * (1 - Math.pow((x - cx) / (B.w / 2 + a), 2));
      nodes[i + ',' + j] = addLink(g, { a: [xx, yy], b: [xx, yy], r: T * Rh * (1 - 0.06 * ((i + j) & 1)), kind: 'w', ci: 0, i: (i + j) & 1, ring: true });
    }
    function edge(n1, n2, dirc, k) {
      var A = g.links[n1].a, Bn = g.links[n2].a, d = Math.hypot(Bn[0] - A[0], Bn[1] - A[1]), ux = (Bn[0] - A[0]) / d, uy = (Bn[1] - A[1]) / d;
      var r = T * rB * (1 + 0.06 * Math.sin(twp + k * tw)), e1 = eOf(g.links[n1].r, r, T * m), e2 = eOf(g.links[n2].r, r, T * m);
      var id = addLink(g, { a: [A[0] + ux * e1, A[1] + uy * e1], b: [Bn[0] - ux * e2, Bn[1] - uy * e2], r: r, kind: 'n', ci: dirc, i: k });
      g.pairs.push([n1, id]); g.pairs.push([n2, id]);
    }
    var k = 0;
    for (var key in nodes) {
      var ij = key.split(',').map(Number), n0 = nodes[key], nr = nodes[(ij[0] + 1) + ',' + ij[1]], nd = nodes[ij[0] + ',' + (ij[1] + 1)];
      var horizOk = pat !== 'Cascade' || ((ij[0] + ij[1]) & 1) === 0;
      if (nr !== undefined && horizOk) edge(n0, nr, 1, k++);
      if (nd !== undefined) edge(n0, nd, 2, k++);
    }
    g.form = pat + ' Mesh';
    return g;
  }

  /* ---------- 5. Diagonal Tether ---------- */
  function famTether(R, B, mn, t) {
    var damp = Math.max(0.1, 1 - t * 0.13), xh = R() < 0.4, flip = R() < 0.5, g;
    var ext = mn * 0.12, C0 = [B.x - ext, flip ? B.y + B.h + ext : B.y - ext], C1 = [B.x + B.w + ext, flip ? B.y - ext : B.y + B.h + ext];
    if (!xh) {
      var T = mn * R.range(0.044, 0.056), P = LinkSet(R, T, { long: 1.15 }), dx = C1[0] - C0[0], dy = C1[1] - C0[1], D = Math.hypot(dx, dy), nx = -dy / D, ny = dx / D, A = mn * R.range(0.14, 0.26) * damp;
      var Q1 = [C0[0] + dx / 3 + nx * A, C0[1] + dy / 3 + ny * A], Q2 = [C0[0] + 2 * dx / 3 - nx * A, C0[1] + 2 * dy / 3 - ny * A];
      g = newG(T); hang(g, fnCurve(bez(C0, Q1, Q2, C1), 260), P, 0, 0); g.form = 'S-Tether';
    } else {
      var T2 = mn * R.range(0.032, 0.04), P2 = LinkSet(R, T2), hx = B.x + B.w / 2, hy = B.y + B.h / 2;
      var corners = [[B.x - ext, B.y - ext], [B.x + B.w + ext, B.y - ext], [B.x + B.w + ext, B.y + B.h + ext], [B.x - ext, B.y + B.h + ext]];
      var angs = corners.map(function (c) { return Math.atan2(c[1] - hy, c[0] - hx); }), minA = TAU;
      for (var q = 0; q < 4; q++) minA = Math.min(minA, Math.abs(angDiff(angs[q], angs[(q + 1) % 4])));
      g = newG(T2);
      var hub = addLink(g, { a: [hx, hy], b: [hx, hy], r: hubRadius(P2, minA * 0.92), kind: 'r', ci: 9, i: 0, ring: true, jewel: true }), bend = R.range(0.12, 0.3) * damp * (R() < 0.5 ? -1 : 1);
      corners.forEach(function (c, k) {
        var dx2 = c[0] - hx, dy2 = c[1] - hy, D2 = Math.hypot(dx2, dy2), nx2 = -dy2 / D2, ny2 = dx2 / D2;
        var Q1b = [hx + dx2 * 0.33 + nx2 * D2 * bend, hy + dy2 * 0.33 + ny2 * D2 * bend], Q2b = [hx + dx2 * 0.7 - nx2 * D2 * bend * 0.6, hy + dy2 * 0.7 - ny2 * D2 * bend * 0.6];
        armFromHub(g, hub, fnCurve(bez([hx, hy], Q1b, Q2b, c), 200), Object.assign({}, P2, { ph: P2.ph + k * 0.9 }), k % 2);
      });
      g.form = 'X-Tether';
    }
    return g;
  }

  /* ---------- 6. Trefoil Clasp ---------- */
  function famTrefoil(R, B, mn, t) {
    var damp = Math.max(0.1, 1 - t * 0.13), k = R.pick([3, 3, 3, 4, 4, 5, 6]), q = R.range(0.62, 0.78), RrT = R.range(4.6, 5.8), stad = t < 4 && R() < 0.4;
    var Ls = stad ? R.range(0.25, 0.5) : 0, rhoU = q * (1 + Ls / 2) / Math.sin(PI / k), Rr = mn * R.range(0.29, 0.34) / (rhoU + 1 + Ls / 2) * (k >= 5 ? 0.92 : 1);
    var T = Rr / RrT, g = newG(T), rho = rhoU * Rr, cx = B.x + B.w / 2, cy = B.y + B.h * R.range(0.42, 0.48), rot = -HP + (k % 2 ? 0 : PI / k) + R.range(-0.25, 0.25);
    var rings = [];
    for (var j = 0; j < k; j++) {
      var th = rot + TAU * j / k, c = [cx + rho * Math.cos(th), cy + rho * Math.sin(th)], hl = Ls * Rr / 2;
      rings.push(addLink(g, { a: [c[0] - Math.cos(th) * hl, c[1] - Math.sin(th) * hl], b: [c[0] + Math.cos(th) * hl, c[1] + Math.sin(th) * hl], r: Rr * (j % 2 && k % 2 === 0 ? 0.94 : 1), kind: 'w', ci: 0, i: j, ring: !stad }));
    }
    for (j = 0; j < k; j++) if (k > 2) g.pairs.push([rings[j], rings[(j + 1) % k]]);
    var P = LinkSet(R, T), curl = R.range(0.3, 0.9) * (R() < 0.5 ? -1 : 1) * damp, pend = R() < 0.6;
    rings.forEach(function (rid, j) {
      var th = rot + TAU * j / k, l = g.links[rid], gd = angDiff(th, HP), up = Math.abs(gd) > 2.3;
      var tl = mn * (up ? R.range(0.14, 0.24) : R.range(0.3, 0.7)), grav = up ? 0 : R.range(0.5, 1.0) * damp;
      var cv = headCurve(l.b[0], l.b[1], function (u) { return th + curl * u * 0.6 + grav * gd * Math.min(1, u * 1.3); }, tl + Rr, 120);
      var Pj = Object.assign({}, P, { ph: P.ph + j * 1.3 }), Rp = Pj.rA * R.range(1.2, 1.5);
      var arm = armFromHub(g, rid, cv, Pj, 1 + (j % 2), pend ? cv.len - Rp : cv.len + Pj.rA * 8, pend ? 'n' : null);
      if (pend) ringAtEnd(g, cv, Pj, arm.last, Rp, 1);
    });
    g.form = k + '-Ring ' + (k === 3 ? 'Trefoil' : k === 4 ? 'Quatrefoil' : 'Rosette');
    return g;
  }

  /* ---------- 7. Branching Links ---------- */
  function famBranch(R, B, mn, t) {
    var damp = Math.max(0.1, 1 - t * 0.13), k = R.pick([3, 4, 4, 5]), T = mn * R.range(0.028, 0.036) * (k === 5 ? 0.9 : 1), P = LinkSet(R, T), g = newG(T);
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, Rh = Math.max(T * R.range(4.0, 5.2), hubRadius(P, TAU / k * 0.92));
    var hub = addLink(g, { a: [cx, cy], b: [cx, cy], r: Rh, kind: 'r', ci: 9, i: 0, ring: true, jewel: true });
    var mirror = k % 2 === 0 && R() < 0.4, bend = R.range(0.35, 1.0) * damp, rot = R.range(0, TAU), fork = t < 6 && R() < 0.45, Lr = Math.hypot(B.w, B.h) * 0.75;
    for (var i = 0; i < k; i++) (function (i) {
      var th = rot + TAU * i / k, sg = mirror && i % 2 ? -1 : 1, Pi = Object.assign({}, P, { ph: P.ph + i * 0.8 });
      if (!fork) { armFromHub(g, hub, headCurve(cx, cy, function (u) { return th + sg * bend * Math.pow(u, 1.3); }, Lr, 200), Pi, i % 2); return; }
      var d1 = mn * R.range(0.24, 0.3), cv = headCurve(cx, cy, function (u) { return th + sg * bend * 0.5 * u; }, d1 + Rh, 80), Rs = hubRadius(P, 0.95);
      var arm = armFromHub(g, hub, cv, Pi, i % 2, cv.len - Rs, 'n'), sub = ringAtEnd(g, cv, Pi, arm.last, Rs, 9), sc = g.links[sub].a, h0 = th + sg * bend * 0.5;
      [0, 1].forEach(function (b) {
        var hh = h0 + (b ? sg * 0.85 : -sg * 0.2), cv2 = headCurve(sc[0], sc[1], function (u) { return hh + sg * bend * 0.6 * u; }, Lr * 0.8, 160);
        armFromHub(g, sub, cv2, Object.assign({}, Pi, { ph: Pi.ph + b }), (i + b) % 2);
      });
    })(i);
    g.form = k + (fork ? '-Fork' : '-Arm') + ' Branch';
    return g;
  }

  /* ---------- 8. Twin Helix: two chains twisting down side by side in counter-phase ---------- */
  function famHelixC(R, B, mn, t) {
    var damp = Math.max(0.15, 1 - t * 0.13), land = B.w > B.h * 1.15, g, pairs = land ? R.int(2, 3) : R.int(1, 2), sp = (land ? B.w : B.w) / pairs;
    var T = Math.min(mn * R.range(0.03, 0.038), sp * 0.075), P0 = LinkSet(R, T), top = B.y - P0.rA * 4;
    g = newG(T);
    for (var q = 0; q < pairs; q++) {
      var cx = B.x + sp * (q + 0.5), gap = sp * R.range(0.15, 0.19), A = Math.min(gap * 0.9, sp * 0.1) * Math.max(0.4, damp), fr = R.range(1.2, 2.4), ph = R.range(0, TAU);
      var yEnd = B.y + B.h * (q % 2 ? R.range(0.62, 0.78) : R.range(0.8, 0.9));
      [-1, 1].forEach(function (sd, k) {
        var P = Object.assign({}, P0, { ph: P0.ph + k * PI + q, La: P0.La * (k ? 0.8 : 1.05) });
        var cv = fnCurve(function (u) { var y = top + (yEnd - top) * u, w = Math.sin(TAU * fr * u + ph); return [cx + sd * (gap + A * w * sd * -1) , y]; }, 220);
        hang(g, cv, P, q * 2 + k, P.rA * R.range(1.25, 1.55));
      });
    }
    g.form = pairs + ' Twin Helix';
    return g;
  }

  /* ---------- 9. Chandelier Festoon: tiered catenary swags with jewel drops ---------- */
  function famFestoon(R, B, mn, t) {
    var damp = Math.max(0.2, 1 - t * 0.12), k = B.w > B.h * 1.2 ? R.int(2, 3) : R.int(1, 2), sw = B.w / k, tiers = B.h > B.w * 1.2 ? 3 : 2, T = mn * R.range(0.02, 0.025), P0 = LinkSet(R, T), g = newG(T);
    var top = B.y - B.h * 0.32, ci = 0, base = B.h * 0.32 + B.h * 0.12, step = (B.h * 0.9 - B.h * 0.12) / tiers;
    for (var i = 0; i < k; i++) for (var tr = 0; tr < tiers; tr++) (function (i, tr) {
      var dep = base + step * (tr + 0.85) * (0.9 + 0.1 * damp), ch = 1.3 + tr * 0.25, spread = (tiers - 1 - tr) * sw * 0.13, xa = B.x + sw * i + spread, xb = B.x + sw * (i + 1) - spread;
      var P = Object.assign({}, P0, { ph: P0.ph + i + tr * 2, La: P0.La * (tr % 2 ? 0.75 : 1.1) });
      hang(g, fnCurve(function (u) { var v = u * 2 - 1; return [xa + (xb - xa) * u, top + dep * (1 - (Math.cosh(ch * v) - 1) / (Math.cosh(ch) - 1))]; }, 220), P, ci++, 0);
    })(i, tr);
    g.form = k + '×' + tiers + ' Festoon';
    return g;
  }

  /* ---------- 10. Whip Cascade: one long chain cracking into an S-whip with a curled tail ---------- */
  function famWhip(R, B, mn, t) {
    var damp = Math.max(0.2, 1 - t * 0.1), T = mn * R.range(0.02, 0.025), P = LinkSet(R, T), g = newG(T), sd = R() < 0.5 ? 1 : -1;
    var Rc = mn * R.range(0.22, 0.27), ccx = B.x + B.w / 2 + sd * (B.w / 2 - Rc - P.rA * 2) * R.range(0.4, 0.8), ccy = B.y + B.h - Rc - P.rA * 2.2;
    var x0 = B.x + B.w / 2 - sd * B.w * R.range(0.15, 0.3), top = B.y - P.rA * 4, A = B.w * R.range(0.12, 0.2) * damp, pts = [], i, N = 160;
    // S-whip from the top down to the entry point of the curl (top of the coil, heading sideways)
    var ex = ccx, ey = ccy - Rc, bz = bez([x0, top], [x0 - sd * A * 2, top + (ey - top) * 0.45], [ex - sd * Rc * 1.6 + sd * A, ey - (ey - top) * 0.05], [ex, ey]);
    for (i = 0; i <= N; i++) pts.push(bz(i / N));
    var turns = R.range(1.05, 1.35) * (0.8 + 0.2 * damp), M = 200;
    for (i = 1; i <= M; i++) { var f = i / M, a = -HP + sd * TAU * turns * f, rr = Rc * (1 - 0.5 * f); pts.push([ccx + rr * Math.cos(a), ccy + rr * Math.sin(a)]); }
    var cv = new Curve(pts, false), Rp = P.rA * R.range(1.3, 1.6);
    var ch = buildChain(g, cv, P, 0, 'w', cv.len - Rp * 1.2, 0, 0, 'n'); ringAtEnd(g, cv, P, ch.last, Rp, 0);
    g.form = 'S-Whip Curl';
    return g;
  }

  /* ---------- 11. Anchor Drape: nested catenaries of rising gauge from two offset anchors ---------- */
  function famDrape(R, B, mn, t) {
    var damp = Math.max(0.2, 1 - t * 0.12), k = B.h > B.w * 1.2 ? R.int(2, 3) : 2, g, T0 = mn * R.range(0.016, 0.02), hiL = R() < 0.5;
    var ya = B.y + B.h * R.range(0.05, 0.18), yb = B.y + B.h * R.range(0.3, 0.5), xa = B.x - mn * 0.22, xb = B.x + B.w + mn * 0.22;
    if (!hiL) { var tmp = ya; ya = yb; yb = tmp; }
    g = newG(T0 * (1 + 0.3 * (k - 1)));
    var room = B.y + B.h * 0.93 - (ya + yb) / 2;
    for (var i = 0; i < k; i++) (function (i) {
      var T = T0 * (1 + 0.3 * i), P = LinkSet(R, T), sag = room * (0.42 + 0.58 * i / (k - 1)) * (0.9 + 0.1 * damp), sh = R.range(-0.08, 0.08) * damp;
      P.T = T;
      hang(g, fnCurve(function (u) { var y = ya + (yb - ya) * u + sag * 4 * u * (1 - u) * (1 + sh * (u - 0.5)); return [xa + (xb - xa) * u, y]; }, 240), P, i, 0);
    })(i);
    g.T = T0 * (1 + 0.3 * (k - 1));
    g.form = k + ' Nested Drapes';
    return g;
  }

  /* ---------- 12. Vortex Spiral: chains swirling inward along logarithmic spiral arms ---------- */
  function famVortex(R, B, mn, t) {
    var damp = Math.max(0.3, 1 - t * 0.1), m = R.pick([2, 3, 3, 4]), T = mn * R.range(0.016, 0.02) * (m === 4 ? 0.85 : 1), P0 = LinkSet(R, T), g = newG(T);
    var cx = B.x + B.w / 2, cy = B.y + B.h / 2, rout = Math.hypot(B.w, B.h) / 2 + P0.rA * 3, wl = 2 * P0.rA + 2.2 * T, rin = Math.max(mn * R.range(0.13, 0.17), wl * 2.4);
    var b = Math.max(-Math.log(1 - Math.min(0.85, (wl * 1.35) / rin)) * m / TAU, 0.25) / damp, dir = R() < 0.5 ? 1 : -1, a0 = R.range(0, TAU), span = Math.log(rout / rin) / b;
    for (var k = 0; k < m; k++) (function (k) {
      var th0 = a0 + TAU * k / m, P = Object.assign({}, P0, { ph: P0.ph + k * 1.7 });
      var cv = fnCurve(function (u) { var th = u * span, r = rout * Math.exp(-b * th), a = th0 + dir * th; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }, 400);
      hang(g, cv, P, k, P.rA * R.range(1.25, 1.5));
    })(k);
    g.form = m + '-Arm Vortex';
    return g;
  }

  var IMPL = { 'vertical-pendant': famPendant, 'chain-curtain': famCurtain, 'closed-collar': famCollar, 'chain-mesh': famMesh, 'diagonal-tether': famTether, 'trefoil-clasp': famTrefoil, 'branching-links': famBranch,
    'twin-helix': famHelixC, 'chandelier-festoon': famFestoon, 'whip-cascade': famWhip, 'anchor-drape': famDrape, 'vortex-spiral': famVortex
  };

  /* ---------- colour choreography ---------- */
  function colourer(R, C, I, n) {
    var step = C.ordered.filter(function (h) { return cdist(hexRgb(h), C.Grgb) >= 45; });
    var list = [{ id: 'Alternating', w: 4 }, { id: 'Clasp', w: 3 }, { id: 'Mono-Ink', w: 1.2 }];
    if (step.length >= 3) list.push({ id: 'Stepped', w: 3 });
    var cad = weighted(R, list).id, lane = R.pick(['mono', 'mono', 'edge', 'split']), q = R.int(3, 5);
    return {
      cad: cad, fn: function (l) {
        if (l.kind === 'r' || l.jewel) return lanes(R() < 0.5 ? 'mono' : 'edge', n, I.acc, I.K === I.acc ? I.k2 : I.K);
        var odd = (l.ci % 2) === 1, wideL = l.kind === 'w';
        if (cad === 'Mono-Ink') return lanes('mono', n, I.K, I.K);
        if (cad === 'Stepped') { var c0 = step[(l.i + l.ci * 2 + step.length * 64) % step.length]; return lanes(wideL ? lane : 'mono', n, c0, c0 === I.K ? I.k2 : I.K); }
        var main = (wideL !== odd) ? I.K : I.k2, other = main === I.K ? I.k2 : I.K;
        if (cad === 'Clasp' && wideL && (Math.floor(l.i / 2) + l.ci) % q === 0) return lanes(lane === 'mono' ? 'mono' : 'edge', n, l.ci % 2 ? I.acc2 : I.acc, I.K);
        return lanes(wideL ? lane : 'mono', n, main, wideL && lane !== 'mono' ? I.acc : other);
      }
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['catena'] = {
    id: 'catena',
    name: 'CATENA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#c8f031', '#141414', '#f1ece1', '#2f5bd9', '#e8603c'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H), R = RR(rng);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.34 ? 'paper' : u < 0.64 ? 'obsidian' : 'chroma') : (u < 0.56 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma), I = inkSet(C);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      groundBlocks(ctx, C, R, W, H);
      var B = panel(W, H, S, R.range(0.06, 0.07)), mn = Math.min(B.w, B.h), impl = IMPL[fam.id];
      var best = solve(function (t) { return impl(R, B, mn, t); }, B, 9), g = best.g;
      var X = interlock(g, best.A), n = R.int(5, 11), sp = laneSpec(g.T, n, R.range(0.7, 1.1), C.G), col = colourer(R, C, I, n);
      var strands = g.links.map(function (l, k) { return { p: best.A.paths[k], cols: col.fn(l) }; });
      ctx.save(); ctx.beginPath(); ctx.rect(B.x, B.y, B.w, B.h); ctx.clip();
      strands.forEach(function (s) { paintTrack(ctx, s.p, sp, s.cols); });
      paintBridges(ctx, strands, sp, X, 0.14, 0.08);
      ctx.restore();
      var count = g.links.filter(function (l) { var c = cen(l); return c[0] > B.x && c[0] < B.x + B.w && c[1] > B.y && c[1] < B.y + B.h; }).length;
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
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), audit: best.A.bad, form: g.form,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Chain' : ground === 'obsidian' ? 'Obsidian Chain' : 'Chroma Chain' },
          { name: 'Links', value: n + '-Line · ' + count + ' Links · ' + col.cad + ' Cadence' }
        ]
      };
    }
  };
})();
