// TAUT — tape measures threading between bolts and nuts, GENARTLAB engine #43 (14 Dec 2026).
//
// User brief: "random amount of tape measures retracted outside, the tape itself goes around bolts and nuts. Imagine bolts and
// nuts with tape measures threading between and around them." A seeded number of tape-measure cases (rounded square body,
// belt clip, lock button, coil badge, mouth) sit at the edges with their blades pulled out. Each blade is an exact belt path:
// tangent lines between fasteners and arcs around them (signed-radius common tangents, like a belt on pulleys), ending in a
// riveted hook caught on a bolt or, for slack tapes, curling back in an Archimedean coil. Tape-measure laws are visible:
// taut straight runs between contacts; a run longer than the seeded standout buckles into a sharp V fold with a crease; the
// blade twists edge-on (|cos| width) and flips to its plain back; slack tapes bow and coil. The blade is a curved band with a
// shaded concave half, edge lines, cm ticks (5 / 10 longer), numbers every 10, red-box metre marks and 48.7 cm (19 3/16 in)
// diamonds, numbered from the hook end. Over / under: the blade is cut into chunks at each fastener and the chunks are drawn
// by a family z-law (checkerboard for Cross-Hatch, alternating for lacing, nested for orbits, random for tangles). Bolts
// (hex head with washer and grade marks, round head with slot / cross / socket), hex nuts with thread rings and washers are
// drawn from above on top, so each tape reads as wrapping their shanks. Grounds: Pegboard Wall, Cutting Mat, Drafting Grid,
// Workshop Bench — each a worked surface printed edge to edge (peg holes, mat grid, bench planks), and the
// composition is fitted close to the frame so tapes and cases crop at the edges. A colour key keeps every
// palette colour present. ±2-level mono print grain.
// Traits (exactly 4): Family, Palette, Composition, Hardware (e.g. "3 Tapes · 11 Bolts · 7 Nuts").
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'grid-weave', name: 'Bolt Grid Weave', so: [0.5, 0.8], tw: [0, 2] },
    { id: 'case-tangle', name: 'Case Tangle', so: [0.42, 0.7], tw: [0, 2] },
    { id: 'star-hub', name: 'Radial Star', so: [0.45, 0.75], tw: [0, 1] },
    { id: 'parallel-loom', name: 'Parallel Loom', so: [9, 9], tw: [0, 1] },
    { id: 'pulley-chain', name: 'Pulley Chain', so: [0.6, 0.9], tw: [1, 2] },
    { id: 'lacing', name: 'Cross Lacing', so: [9, 9], tw: [0, 1] },
    { id: 'spiral-retract', name: 'Retracting Coil', so: [0.5, 0.8], tw: [1, 2] },
    { id: 'cross-hatch', name: 'Cross-Hatch Weave', so: [9, 9], tw: [0, 0] },
    { id: 'giant-nut', name: 'Giant Nut Orbit', so: [0.6, 0.9], tw: [0, 1] },
    { id: 'switchback', name: 'Switchback Stair', so: [0.75, 1.0], tw: [1, 2] },
    { id: 'buckled-cascade', name: 'Buckled Cascade', so: [0.17, 0.27], tw: [1, 2] },
    { id: 'tug-of-war', name: 'Tug-of-War', so: [9, 9], tw: [0, 0] }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) { var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db); }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }

  /* ---------- colour roles: G ground, B blade, C case, M metal, K ink ---------- */
  function roles(palette, rng) {
    var seen = {}, cols = [];
    palette.forEach(function (h) { var c = hexRgb(h), k = c.join(','); if (seen[k]) return; seen[k] = 1; cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) }); });
    while (cols.length < 5) cols.push(cols[cols.length % Math.max(1, cols.length)] || { hex: '#000000', rgb: [0, 0, 0], l: 0 });
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; }), K = byL[0], rest = cols.filter(function (c) { return c !== K; });
    var B = rest.slice().sort(function (a, b) { return (sat(b.rgb) * 0.8 + b.l / 255 * 0.6 + cdist(b.rgb, K.rgb) / 255 * 0.5) - (sat(a.rgb) * 0.8 + a.l / 255 * 0.6 + cdist(a.rgb, K.rgb) / 255 * 0.5); })[0];
    var r2 = rest.filter(function (c) { return c !== B; }), G = (function () { var u = rng(), ok = r2.filter(function (c) { return cdist(c.rgb, B.rgb) >= 70; }); if (!ok.length) ok = [r2.slice().sort(function (a, b) { return cdist(b.rgb, B.rgb) - cdist(a.rgb, B.rgb); })[0]]; return ok[Math.floor(u * ok.length)]; })(), r3 = r2.filter(function (c) { return c !== G; });
    var C = r3.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0], M = r3.filter(function (c) { return c !== C; })[0] || C;
    var light = byL[byL.length - 1];
    return { G: G.hex, B: B.hex, C: C.hex, M: M.hex, K: K.hex, light: light.hex, cols: byL, gDark: G.l < 110, onB: lum(hexRgb(B.hex)) > 100 ? K.hex : light.hex };
  }

  /* ---------- belt geometry: common tangents between signed-radius circles ---------- */
  function tangent(c1, r1, c2, r2) { // r = signed centreline radius (+: circle on the travel's right in y-down screen space)
    var dx = c2.x - c1.x, dy = c2.y - c1.y, L = Math.hypot(dx, dy); if (L < 1e-9 || Math.abs(r2 - r1) >= L - 1e-6) return null;
    var ph = Math.atan2(dy, dx), al = Math.acos((r2 - r1) / L), best = null;
    [ph + al, ph - al].forEach(function (th) {
      var nx = Math.cos(th), ny = Math.sin(th), tx = ny, ty = -nx;
      var p1 = { x: c1.x - nx * r1, y: c1.y - ny * r1 }, p2 = { x: c2.x - nx * r2, y: c2.y - ny * r2 };
      var f = (p2.x - p1.x) * tx + (p2.y - p1.y) * ty;
      if (f > 0 && (!best || f > best.f)) best = { p1: p1, p2: p2, f: f };
    });
    return best;
  }
  function buildPath(tp, F, ds) {
    var w = tp.w, N = [{ x: tp.mx, y: tp.my, r: 0 }];
    tp.nodes.forEach(function (nd) { var f = F[nd.f]; N.push({ x: f.x, y: f.y, r: nd.s * (f.rc + w / 2 + (nd.extra || 0)), s: nd.s, fi: nd.f }); });
    var T = [], k = 0;
    while (k < N.length - 1) { var tg = tangent(N[k], N[k].r, N[k + 1], N[k + 1].r); if (!tg) { N.splice(k + 1, 1); continue; } T.push(tg); k++; }
    var X = [], Y = [], lines = [], bnd = [0], used = [];
    function pushPt(x, y) { X.push(x); Y.push(y); }
    function line(a, b) { var L = Math.hypot(b.x - a.x, b.y - a.y), m = Math.max(2, Math.ceil(L / ds)), i0 = X.length; for (var q = X.length ? 1 : 0; q <= m; q++) pushPt(a.x + (b.x - a.x) * q / m, a.y + (b.y - a.y) * q / m); lines.push({ i0: Math.max(0, i0 - 1), i1: X.length - 1, L: L }); }
    function arc(nd, a0, da) { var R = Math.abs(nd.r), m = Math.max(2, Math.ceil(Math.abs(da) * R / ds)), i0 = X.length; for (var q = 1; q <= m; q++) pushPt(nd.x + R * Math.cos(a0 + da * q / m), nd.y + R * Math.sin(a0 + da * q / m)); return [i0, X.length - 1]; }
    for (k = 0; k < T.length; k++) {
      line(T[k].p1, T[k].p2); var nd = N[k + 1]; used.push(nd.fi);
      var a0 = Math.atan2(T[k].p2.y - nd.y, T[k].p2.x - nd.x), da;
      if (k + 1 < T.length) { var a1 = Math.atan2(T[k + 1].p1.y - nd.y, T[k + 1].p1.x - nd.x); da = a1 - a0; if (nd.s > 0) { while (da < -1e-6) da += TAU; } else { while (da > 1e-6) da -= TAU; } }
      else da = nd.s * tp.endWrap;
      var ar = arc(nd, a0, da); if (k + 1 < T.length) bnd.push((ar[0] + ar[1]) >> 1);
    }
    if (!T.length) { line({ x: tp.mx, y: tp.my }, { x: tp.mx + 0.2, y: tp.my }); }
    if (tp.spiral) { // slack end: Archimedean coil curling back, pitch kept above the blade width
      var n2 = X.length - 1, tx = X[n2] - X[n2 - 1], ty = Y[n2] - Y[n2 - 1], tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      var sg = tp.spiral.s, r0 = tp.spiral.r0, nx = -ty, ny = tx, cx = X[n2] + nx * r0 * sg, cy = Y[n2] + ny * r0 * sg, ast = Math.atan2(Y[n2] - cy, X[n2] - cx);
      var turns = Math.min(tp.spiral.turns, (r0 - tp.spiral.r1) / (1.3 * w)), Th = turns * TAU, m = Math.ceil(Th * r0 / ds);
      for (var q = 1; q <= m; q++) { var th = Th * q / m, rr = r0 - (r0 - tp.spiral.r1) * th / Th; pushPt(cx + rr * Math.cos(ast + sg * th), cy + rr * Math.sin(ast + sg * th)); }
    }
    bnd.push(X.length - 1);
    return { X: X, Y: Y, lines: lines, bnd: bnd, used: used };
  }

  /* ---------- print grain ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } d[k + 3] = 255; } }
      ctx.putImageData(img, 0, y0);
    }
  }

  /* ---------- family layouts (unit space: short side = 1) ---------- */
  function layout(fid, rng, PW, PH) {
    var F = [], TP = [], land = PW >= PH, Lg = Math.max(PW, PH);
    function mp(u, v) { return land ? [u, v] : [v, u]; } // u along the long axis, v across
    function addF(x, y, kind, rc) { F.push({ x: x, y: y, kind: kind, rc: rc, ang: rng() * TAU, deco: rng.int(0, 2) }); return F.length - 1; }
    function addFu(u, v, kind, rc) { var p = mp(u, v); return addF(p[0], p[1], kind, rc); }
    function kindPick() { var q = rng(); return q < 0.4 ? 'hex' : q < 0.7 ? 'nut' : 'round'; }
    function tape(mx, my, nodes, o) { o = o || {}; TP.push({ mx: mx, my: my, nodes: nodes, w: o.w || rng.range(0.026, 0.042), endWrap: o.endWrap || rng.range(0.45, 1.0) * PI, spiral: o.spiral || null, slack: !!o.slack, cs: o.cs || rng.range(0.13, 0.17), z: o.z || null, hook: o.hook !== false }); return TP[TP.length - 1]; }
    function auto(prev, cur, next) { var c = (cur.x - prev.x) * (next.y - cur.y) - (cur.y - prev.y) * (next.x - cur.x); return c >= 0 ? 1 : -1; }
    function sidesAuto(mx, my, seq, lastS) { var out = [], prev = { x: mx, y: my }; for (var i = 0; i < seq.length; i++) { var cur = F[seq[i]], nx = i + 1 < seq.length ? F[seq[i + 1]] : null; out.push({ f: seq[i], s: nx ? auto(prev, cur, nx) : (lastS || (rng() < 0.5 ? 1 : -1)) }); prev = cur; } return out; }
    function weave(mx, my, seq, s0) { var out = sidesAuto(mx, my, seq), prev = { x: mx, y: my }, s = s0; for (var i = 0; i < seq.length; i++) { var cur = F[seq[i]], nx = i + 1 < seq.length ? F[seq[i + 1]] : null; var ang = nx ? Math.abs(Math.atan2((cur.x - prev.x) * (nx.y - cur.y) - (cur.y - prev.y) * (nx.x - cur.x), (cur.x - prev.x) * (nx.x - cur.x) + (cur.y - prev.y) * (nx.y - cur.y))) : 0; if (ang < 1.0) out[i].s = s; s = -out[i].s; prev = cur; } return out; }
    function edgePoint(t, ins) { // perimeter parameter t in [0,1) -> point inset from the edge, with its inward normal
      var P = 2 * (PW + PH), d = ((t % 1) + 1) % 1 * P;
      if (d < PW) return { x: d, y: ins, nx: 0, ny: 1 }; d -= PW;
      if (d < PH) return { x: PW - ins, y: d, nx: -1, ny: 0 }; d -= PH;
      if (d < PW) return { x: PW - d, y: PH - ins, nx: 0, ny: -1 }; d -= PW;
      return { x: ins, y: PH - d, nx: 1, ny: 0 };
    }
    function clampIn(p, m) { return { x: clamp(p.x, m, PW - m), y: clamp(p.y, m, PH - m), nx: p.nx, ny: p.ny }; }
    function poisson(n, minD, m, avoid) { var tries = 0; while (n > 0 && tries < 900) { tries++; var x = rng.range(m, PW - m), y = rng.range(m, PH - m), ok = true; for (var i = 0; i < F.length && ok; i++) if (Math.hypot(F[i].x - x, F[i].y - y) < minD) ok = false; if (ok && avoid) ok = avoid(x, y); if (ok) { addF(x, y, kindPick(), rng.range(0.018, 0.032)); n--; } } }
    var i, j, k, s, seq, nds, p, q, m2;
    if (fid === 'grid-weave') {
      var nx = Math.max(3, Math.round((Lg - 0.34) / 0.2)), ny = 3, g = [];
      for (j = 0; j < ny; j++) { g.push([]); for (i = 0; i < nx; i++) g[j].push(addFu(0.27 + (i + 0.5) * (Lg - 0.34) / nx + rng.range(-0.02, 0.02), 0.26 + (j + 0.5) * 0.68 / ny + rng.range(-0.02, 0.02), kindPick(), rng.range(0.02, 0.032))); }
      seq = []; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) seq.push(g[j][j % 2 ? nx - 1 - i : i]);
      p = mp(0.13, F[seq[0]][land ? 'y' : 'x']); tape(p[0], p[1], weave(p[0], p[1], seq, rng() < 0.5 ? 1 : -1), { w: rng.range(0.034, 0.05), endWrap: rng.range(0.5, 0.9) * PI });
      if (rng() < 0.5) { seq = []; for (i = 0; i < nx; i += 2) for (j = 0; j < ny; j++) seq.push(g[(i / 2) % 2 ? ny - 1 - j : j][i]); q = F[seq[0]]; p = land ? [q.x, 0.12] : [0.12, q.y]; tape(p[0], p[1], weave(p[0], p[1], seq, 1), { w: rng.range(0.024, 0.034) }); }
    } else if (fid === 'case-tangle') {
      poisson(rng.int(10, 15), 0.17, 0.27);
      var nc = rng.int(4, 7), t0 = rng();
      for (k = 0; k < nc; k++) {
        var tt = t0 + k / nc + rng.range(-0.04, 0.04), e = edgePoint(tt, 0.13), tg = clampIn(edgePoint(tt + 0.5 + rng.range(-0.18, 0.18), 0.15), 0.12);
        var dx = tg.x - e.x, dy = tg.y - e.y, dl = Math.hypot(dx, dy), cand = [];
        F.forEach(function (f, fi) { var pr = ((f.x - e.x) * dx + (f.y - e.y) * dy) / dl, lat = Math.abs((f.x - e.x) * dy - (f.y - e.y) * dx) / dl; if (pr > 0.12 && pr < dl && lat < 0.2) cand.push([pr, fi]); });
        cand.sort(function (a, b) { return a[0] - b[0]; }); seq = cand.filter(function () { return rng() < 0.7; }).slice(0, rng.int(2, 4)).map(function (c) { return c[1]; });
        if (!seq.length) { var bi = 0, bd = 9; F.forEach(function (f, fi) { var d = Math.hypot(f.x - (e.x + dx / 2), f.y - (e.y + dy / 2)); if (d < bd) { bd = d; bi = fi; } }); seq = [bi]; }
        nds = seq.map(function (f) { return { f: f, s: rng() < 0.5 ? 1 : -1 }; });
        var slack = rng() < 0.22; tape(e.x, e.y, nds, slack ? { slack: true, endWrap: rng.range(0.2, 0.4) * PI, spiral: { s: rng() < 0.5 ? 1 : -1, r0: rng.range(0.07, 0.11), r1: 0.025, turns: 2.2 }, hook: true } : {});
      }
    } else if (fid === 'star-hub') {
      var hub = addF(PW / 2 + rng.range(-0.05, 0.05), PH / 2 + rng.range(-0.05, 0.05), 'hex', rng.range(0.055, 0.075)), n = rng.int(5, 9), a0 = rng() * TAU;
      for (k = 0; k < n; k++) {
        var a = a0 + k * TAU / n + rng.range(-0.15, 0.15), cx = Math.cos(a), cy = Math.sin(a), H = F[hub];
        var R = Math.min(cx > 0 ? (PW - H.x) / cx : cx < 0 ? -H.x / cx : 9, cy > 0 ? (PH - H.y) / cy : cy < 0 ? -H.y / cy : 9) - 0.14;
        nds = [];
        if (rng() < 0.55 && R > 0.35) { var mid = addF(H.x + cx * R * 0.55 - cy * rng.range(-0.08, 0.08), H.y + cy * R * 0.55 + cx * rng.range(-0.08, 0.08), kindPick(), rng.range(0.02, 0.03)); nds.push({ f: mid, s: rng() < 0.5 ? 1 : -1 }); }
        nds.push({ f: hub, s: k % 2 ? 1 : -1 });
        tape(H.x + cx * R, H.y + cy * R, nds, { endWrap: rng.range(0.35, 0.8) * PI, w: rng.range(0.024, 0.036), z: [k, k] });
      }
    } else if (fid === 'parallel-loom') {
      var nl = rng.int(4, 5), nc2 = Math.max(3, Math.round((Lg - 0.64) / 0.13) + 1), sp = 0.76 / (nl - 1), cols2 = [];
      for (j = 0; j < nc2; j++) cols2.push(0.32 + j * (Lg - 0.64) / (nc2 - 1));
      for (i = 0; i < nl; i++) {
        var v = 0.12 + i * sp + rng.range(-0.01, 0.01), rev = rng() < 0.3; seq = [];
        for (j = 0; j < nc2; j++) seq.push(addFu(cols2[j] + rng.range(-0.012, 0.012), v, kindPick(), rng.range(0.018, 0.026)));
        if (rev) seq.reverse(); p = mp(rev ? Lg - 0.13 : 0.13, v);
        nds = seq.map(function (f, q) { return { f: f, s: (i + q) % 2 ? 1 : -1 }; }); nds[nds.length - 1].s = rng() < 0.5 ? 1 : -1;
        tape(p[0], p[1], nds, { w: rng.range(0.028, Math.min(0.045, sp * 0.3)), endWrap: rng.range(0.4, 0.8) * PI });
      }
    } else if (fid === 'pulley-chain') {
      var np = rng.int(4, Math.max(4, Math.round((Lg - 0.48) * 7))), up = rng() < 0.5; seq = [];
      for (k = 0; k < np; k++) { var vv = (k % 2 === (up ? 0 : 1)) ? rng.range(0.24, 0.32) : rng.range(0.68, 0.76); seq.push(addFu(0.34 + k * (Lg - 0.48) / (np - 1), vv, rng() < 0.5 ? 'nut' : 'giant', rng.range(0.045, Math.min(0.095, 0.4 * (Lg - 0.48) / (np - 1))))); }
      p = mp(0.13, F[seq[0]][land ? 'y' : 'x'] > 0.5 ? 0.8 : 0.2);
      nds = seq.map(function (f, q) { return { f: f, s: 0 }; }); var sideA = sidesAuto(p[0], p[1], seq); for (k = 0; k < nds.length; k++) nds[k].s = k % 2 ? -sideA[0].s : sideA[0].s;
      tape(p[0], p[1], nds, { w: rng.range(0.042, 0.058), endWrap: rng.range(0.5, 0.9) * PI });
      if (rng() < 0.6) { var sub = seq.filter(function (f, q) { return q % 2 === 0; }); p = mp(0.13, 0.5); tape(p[0], p[1], sub.map(function (f, q) { return { f: f, s: q % 2 ? 1 : -1, extra: 0.05 }; }), { w: rng.range(0.024, 0.032), z: [5, 5] }); }
    } else if (fid === 'lacing') {
      var ne = Math.max(4, Math.round((Lg - 0.45) / 0.15) + 1), vA = rng.range(0.24, 0.3), vB = 1 - rng.range(0.24, 0.3), rails = [[], []];
      for (k = 0; k < ne; k++) { var uu = 0.34 + k * (Lg - 0.45) / (ne - 1); rails[0].push(addFu(uu, vA, 'round', 0.024)); rails[1].push(addFu(uu, vB, 'round', 0.024)); }
      [0, 1].forEach(function (t) {
        seq = []; for (k = 0; k < ne; k++) seq.push(rails[(k + t) % 2][k]);
        var pp = mp(0.13, t ? vB : vA); nds = sidesAuto(pp[0], pp[1], seq);
        tape(pp[0], pp[1], nds, { w: rng.range(0.034, 0.046), z: 'alt' + t, endWrap: rng.range(0.4, 0.8) * PI });
      });
    } else if (fid === 'spiral-retract') {
      var e2 = edgePoint(rng(), 0.16), cxs = PW / 2 + rng.range(-0.1, 0.1), cys = PH / 2 + rng.range(-0.1, 0.1), nb = rng.int(3, 4), lp = [], ang0 = Math.atan2(e2.y - cys, e2.x - cxs), dirS = rng() < 0.5 ? 1 : -1;
      for (k = 1; k <= nb; k++) { var aa = ang0 + dirS * (k / (nb + 1)) * TAU, rr2 = Math.min(PW, PH) * rng.range(0.28, 0.36); lp.push(addF(clamp(cxs + Math.cos(aa) * rr2 * PW / Math.min(PW, PH) * 0.9, 0.12, PW - 0.12), clamp(cys + Math.sin(aa) * rr2 * PH / Math.min(PW, PH) * 0.9, 0.12, PH - 0.12), kindPick(), rng.range(0.024, 0.034))); }
      nds = sidesAuto(e2.x, e2.y, lp, dirS); 
      tape(e2.x, e2.y, nds, { w: rng.range(0.04, 0.052), slack: false, endWrap: rng.range(0.15, 0.35) * PI, spiral: { s: nds[nds.length - 1].s, r0: rng.range(0.1, 0.14), r1: 0.03, turns: 3 }, cs: rng.range(0.17, 0.21), z: [0, 0] });
      poisson(rng.int(4, 7), 0.2, 0.12);
      var no = rng.int(1, 2);
      for (k = 0; k < no; k++) { var e3 = edgePoint(rng(), 0.13), cand2 = F.map(function (f, fi) { return fi; }).filter(function (fi) { return lp.indexOf(fi) < 0; }); if (!cand2.length) break; seq = [cand2[Math.floor(rng() * cand2.length)]]; tape(e3.x, e3.y, [{ f: seq[0], s: rng() < 0.5 ? 1 : -1 }], { w: rng.range(0.026, 0.034), z: [1, 1] }); }
    } else if (fid === 'cross-hatch') {
      var nh = rng.int(2, Math.max(2, Math.round(PH / 0.3))), nv2 = rng.int(2, Math.max(2, Math.round(PW / 0.3))), hy = [], vx = [];
      for (i = 0; i < nh; i++) hy.push(0.3 + (PH - 0.42) * (nh === 1 ? 0.5 : i / (nh - 1)));
      for (j = 0; j < nv2; j++) vx.push(0.3 + (PW - 0.42) * (nv2 === 1 ? 0.5 : j / (nv2 - 1)));
      var wH = rng.range(0.03, 0.045);
      hy.forEach(function (y, ii) { var xs = []; for (var q = 0; q < nv2 - 1; q++) xs.push((vx[q] + vx[q + 1]) / 2); xs.push((vx[nv2 - 1] + PW) / 2); var sq2 = xs.map(function (x) { return addF(x, y, kindPick(), 0.02); }); tape(0.13, y, sq2.map(function (f, q) { return { f: f, s: (ii + q) % 2 ? 1 : -1 }; }), { w: wH, z: 'hx' + ii }); });
      vx.forEach(function (x, jj) { var ys = []; for (var q = 0; q < nh - 1; q++) ys.push((hy[q] + hy[q + 1]) / 2); ys.push((hy[nh - 1] + PH) / 2); var sq3 = ys.map(function (y) { return addF(x, y, kindPick(), 0.02); }); tape(x, 0.13, sq3.map(function (f, q) { return { f: f, s: (jj + q) % 2 ? 1 : -1 }; }), { w: wH, z: 'vx' }); });
    } else if (fid === 'giant-nut') {
      var gr = rng.range(0.15, 0.2), gn = addF(PW / 2, PH / 2, 'giant', gr), nt = rng.int(3, 5), orb = rng() < 0.5 ? 1 : -1, b0 = rng() * TAU;
      for (k = 0; k < nt; k++) {
        var wk = rng.range(0.026, 0.036), ex = k * 0.042, ea = b0 + k * TAU / nt + rng.range(-0.2, 0.2), wrap = rng.range(1.0, 1.6) * PI;
        var ec = clampIn(edgePoint(0, 0), 0), dx2 = Math.cos(ea), dy2 = Math.sin(ea);
        var Rm = Math.min(dx2 > 0 ? (PW - PW / 2) / dx2 : dx2 < 0 ? -(PW / 2) / dx2 : 9, dy2 > 0 ? (PH / 2) / dy2 : dy2 < 0 ? -(PH / 2) / dy2 : 9) - 0.14;
        var xa = ea + orb * wrap + orb * 0.5, rb = gr + 0.12 + ex + rng.range(0.03, 0.1), bx = PW / 2 + Math.cos(xa) * rb * 1.05, by = PH / 2 + Math.sin(xa) * rb;
        var eb = addF(clamp(bx, 0.07, PW - 0.07), clamp(by, 0.07, PH - 0.07), kindPick(), rng.range(0.02, 0.028));
        tape(PW / 2 + dx2 * Rm, PH / 2 + dy2 * Rm, [{ f: gn, s: orb, extra: ex }, { f: eb, s: -orb }], { w: wk, z: [k, k], endWrap: rng.range(0.5, 0.9) * PI });
      }
    } else if (fid === 'switchback') {
      var nbk = Math.max(4, Math.round((Lg - 0.46) * rng.range(6, 7.5)) + 1), dr = rng.range(-0.06, 0.06); seq = [];
      for (k = 0; k < nbk; k++) seq.push(addFu(0.33 + k * (Lg - 0.46) / (nbk - 1), (k % 2 ? 0.8 : 0.2) + dr * (k / (nbk - 1) - 0.5) * 2, kindPick(), rng.range(0.024, 0.034)));
      p = mp(0.13, F[seq[0]][land ? 'y' : 'x'] < 0.5 ? 0.62 : 0.38); nds = sidesAuto(p[0], p[1], seq);
      var wS = rng.range(0.036, 0.05); tape(p[0], p[1], nds, { w: wS });
      if (rng() < 0.5) { var w2 = rng.range(0.022, 0.03); p = mp(0.13, 0.5); tape(p[0], p[1], nds.map(function (n2) { return { f: n2.f, s: n2.s, extra: wS / 2 + w2 / 2 + 0.008 }; }), { w: w2, z: [2, 2] }); }
    } else if (fid === 'buckled-cascade') {
      var nk = rng.int(3, Math.max(3, Math.round(Lg * 3))), side = rng() < 0.5;
      for (k = 0; k < nk; k++) {
        var u0 = 0.06 + (k + 0.5) * (Lg - 0.12) / nk, drift = rng.range(0.15, 0.4) * (side ? 1 : -1), nn = rng.int(1, 2); seq = [];
        for (q = 1; q <= nn; q++) { var uq = clamp(u0 + drift * q / nn, 0.08, Lg - 0.08), vq = 0.3 + q / nn * 0.6; seq.push(addFu(uq, vq, kindPick(), rng.range(0.022, 0.032))); }
        p = mp(u0, 0.02); if (!land) p = [0.02, u0];
        var pp2 = land ? [u0, 0.13] : [0.13, u0];
        tape(pp2[0], pp2[1], seq.map(function (f) { return { f: f, s: rng() < 0.5 ? 1 : -1 }; }), { w: rng.range(0.03, 0.042) });
      }
    } else { // tug-of-war
      var pairs = rng() < 0.45 ? 2 : 1;
      for (k = 0; k < pairs; k++) {
        var vc = pairs === 1 ? 0.5 : (k ? 0.72 : 0.28), cb = addFu(Lg / 2 + rng.range(-0.04, 0.04), vc, 'hex', rng.range(0.035, 0.05));
        [0, 1].forEach(function (sd) {
          var ng = rng.int(1, 2), gs = [], vo = (rng() < 0.5 ? 1 : -1) * (pairs === 1 ? rng.range(0.16, 0.24) : rng.range(0.08, 0.12));
          for (var q = 1; q <= ng; q++) { var uq = sd ? Lg - 0.22 - q * (Lg / 2 - 0.3) / (ng + 1) : 0.22 + q * (Lg / 2 - 0.3) / (ng + 1); gs.push(addFu(uq, vc + (q % 2 ? vo : -vo * 0.5), kindPick(), rng.range(0.02, 0.028))); }
          var pp = mp(sd ? Lg - 0.13 : 0.13, vc + rng.range(-0.05, 0.05)), nd2 = sidesAuto(pp[0], pp[1], gs.concat([cb]), 1);
          tape(pp[0], pp[1], nd2, { w: rng.range(0.034, 0.046), endWrap: rng.range(0.4, 0.6) * PI, z: [sd, sd] });
        });
      }
    }
    return { F: F, TP: TP };
  }

  /* ---------- coverage levels (after RINGERS: the same system from a lone wrap in open ground to a full tangle) ---------- */
  var COVERAGE = [
    { id: 'whisper', name: 'Whisper', fit: [0.8, 0.88] },
    { id: 'sparse', name: 'Sparse', fit: [0.88, 0.94] },
    { id: 'balanced', name: 'Balanced', fit: [0.94, 1.0] },
    { id: 'dense', name: 'Dense', fit: [0.98, 1.05] },
    { id: 'saturated', name: 'Saturated', fit: null }
  ], COV_W = [0.16, 0.2, 0.26, 0.22, 0.16];
  var PAIRED = { 'lacing': 1, 'cross-hatch': 1, 'tug-of-war': 1, 'star-hub': 1 }, SUFFIX = { 'star-hub': 1, 'tug-of-war': 1 }, SHUFFLE = { 'case-tangle': 1, 'buckled-cascade': 1 };
  function cover(fid, LY, rng, PW, PH, lv) {
    var F = LY.F, TP = LY.TP, n = TP.length, nT, order = [], i, k, pair = !!PAIRED[fid];
    // 1. which tapes survive: one lone wrap (two for the paired families) up to every tape
    if (lv === 0) nT = pair ? 2 : 1; else if (lv === 1) nT = 2; else if (lv === 2) nT = Math.max(pair ? 2 : 1, Math.round(n * 0.5)); else if (lv === 3) nT = Math.max(2, Math.round(n * 0.8)); else nT = n;
    nT = Math.min(n, nT);
    for (i = 0; i < n; i++) order.push(i);
    if (fid === 'star-hub') { order = []; for (i = 0; i < nT; i++) order.push(Math.floor(i * n / nT)); }
    else if (fid === 'cross-hatch') { var hs = order.filter(function (t) { return /^hx/.test(TP[t].z); }), vs = order.filter(function (t) { return TP[t].z === 'vx'; }); order = []; for (i = 0; i < Math.max(hs.length, vs.length); i++) { if (i < hs.length) order.push(hs[i]); if (i < vs.length) order.push(vs[i]); } }
    else if (fid === 'parallel-loom' && lv < 4) { var st0 = Math.floor(rng() * (n - nT + 1)); order = order.map(function (t) { return (t + st0) % n; }); } // adjacent lanes stay together
    else if (SHUFFLE[fid] && lv < 4) for (i = n - 1; i > 0; i--) { k = Math.floor(rng() * (i + 1)); var tq = order[i]; order[i] = order[k]; order[k] = tq; }
    if (lv === 0 && !pair && n > 1) { var top = order.slice(0, Math.min(3, n)).sort(function (a, b) { return TP[b].nodes.length - TP[a].nodes.length; })[0]; order.splice(order.indexOf(top), 1); order.unshift(top); } // the lone wrap is the richest of a few candidates
    var TP2 = order.slice(0, nT).sort(function (a, b) { return a - b; }).map(function (t) {
      // 2. how many fasteners each kept tape wraps (prefix from the case; hub families keep the hub end)
      var tp = TP[t], m = tp.nodes.length, c = lv === 0 ? (pair ? 2 : rng.int(2, 4)) : lv === 1 ? (pair ? 3 : rng.int(3, 6)) : lv === 2 ? Math.max(2, Math.ceil(m * 0.7)) : m;
      if (c < m) { tp.nodes = SUFFIX[fid] ? tp.nodes.slice(m - c) : tp.nodes.slice(0, c); if (tp.spiral) tp.spiral.s = tp.nodes[tp.nodes.length - 1].s; }
      return tp;
    });
    // 3. unused pegs: a few spare fasteners nearest the wrap stay, like RINGERS' empty pegs
    var used = {}, ux = 0, uy = 0, un = 0;
    TP2.forEach(function (tp) { tp.nodes.forEach(function (nd) { used[nd.f] = 1; }); });
    for (k in used) { ux += F[k].x; uy += F[k].y; un++; } ux /= un || 1; uy /= un || 1;
    var spare = F.map(function (f, fi) { return fi; }).filter(function (fi) { return !used[fi]; }).sort(function (a, b) { return Math.hypot(F[a].x - ux, F[a].y - uy) - Math.hypot(F[b].x - ux, F[b].y - uy); });
    var nU = lv === 0 ? 0 : lv === 1 ? rng.int(1, 3) : lv === 2 ? rng.int(3, 6) : spare.length;
    spare.slice(0, nU).forEach(function (fi) { used[fi] = 1; });
    var map = {}, F2 = [];
    F.forEach(function (f, fi) { if (used[fi]) { map[fi] = F2.length; F2.push(f); } });
    TP2.forEach(function (tp) { tp.nodes = tp.nodes.map(function (nd) { var o = {}; for (var kk in nd) o[kk] = nd[kk]; o.f = map[nd.f]; return o; }); });
    // 4. compose: fit the surviving object into a frame of the canvas (centred, or on a third), scaling it whole so the belt geometry stays exact
    var fS = 1, L = COVERAGE[lv];
    if (L.fit) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      var ext = function (x, y, r) { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
      F2.forEach(function (f) { ext(f.x, f.y, f.kind === 'giant' ? f.rc * 1.15 : f.rc * 1.6 + 0.012); });
      TP2.forEach(function (tp) { var pth = buildPath(tp, F2, 0.01); for (var q = 0; q < pth.X.length; q++) ext(pth.X[q], pth.Y[q], tp.w * 1.6); ext(tp.mx, tp.my, tp.cs * 1.35); });
      var bw = x1 - x0, bh = y1 - y0, ft = rng.range(L.fit[0], L.fit[1]), land = PW >= PH;
      fS = clamp(Math.min(ft * PW / bw, ft * PH / bh), 0.3, lv === 0 ? 2.4 : 1.8);
      var cx = PW / 2, cy = PH / 2, bcx = (x0 + x1) / 2, bcy = (y0 + y1) / 2;
      if (lv <= 1 && rng() < 0.45) { var sh = (rng() < 0.5 ? -1 : 1) * Math.max(PW, PH) / 6, room = (land ? PW - bw * fS : PH - bh * fS) / 2 - 0.05; if (room > 0) { sh = clamp(sh, -room, room); if (land) cx += sh; else cy += sh; } }
      F2.forEach(function (f) { f.x = cx + (f.x - bcx) * fS; f.y = cy + (f.y - bcy) * fS; f.rc *= fS; });
      TP2.forEach(function (tp) { tp.mx = cx + (tp.mx - bcx) * fS; tp.my = cy + (tp.my - bcy) * fS; tp.w *= fS; tp.cs *= fS; tp.nodes.forEach(function (nd) { if (nd.extra) nd.extra *= fS; }); if (tp.spiral) { tp.spiral.r0 *= fS; tp.spiral.r1 *= fS; } });
    }
    // 5. stray hardware thickens the denser levels
    var nS = lv === 3 ? rng.int(1, 3) : lv === 4 ? rng.int(5, 9) : 0, tries = 0;
    while (nS > 0 && tries++ < 600) {
      var sx = rng.range(0.07, PW - 0.07), sy = rng.range(0.07, PH - 0.07), ok = true;
      for (k = 0; k < F2.length && ok; k++) if (Math.hypot(F2[k].x - sx, F2[k].y - sy) < 0.12 + F2[k].rc) ok = false;
      for (k = 0; k < TP2.length && ok; k++) if (Math.hypot(TP2[k].mx - sx, TP2[k].my - sy) < TP2[k].cs * 1.3 + 0.04) ok = false;
      if (ok) { var qk = rng(); F2.push({ x: sx, y: sy, kind: qk < 0.4 ? 'hex' : qk < 0.7 ? 'nut' : 'round', rc: rng.range(0.016, 0.03), ang: rng() * TAU, deco: rng.int(0, 2) }); nS--; }
    }
    return { F: F2, TP: TP2, fS: fS };
  }

  /* ---------- drawing helpers ---------- */
  function hexPath(ctx, x, y, r, a) { ctx.beginPath(); for (var k = 0; k < 6; k++) { var t = a + k * PI / 3; ctx[k ? 'lineTo' : 'moveTo'](x + r * Math.cos(t), y + r * Math.sin(t)); } ctx.closePath(); }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f4efe4', '#1b1b1b', '#f2c230', '#d6432f', '#8c9aa6'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), fam = null, i, j, k;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;
    var R = roles(palette, rng), PW = W / S, PH = H / S, comp = ['Pegboard Wall', 'Cutting Mat', 'Drafting Grid', 'Workshop Bench'][Math.floor(rng() * 4)];
    var lvPick = (function (u) { for (var q = 0, acc = 0; q < 5; q++) { acc += COV_W[q]; if (u < acc) return q; } return 4; })(rng()), lv = -1, fcv = options.forceCoverage;
    if (fcv != null) for (i = 0; i < COVERAGE.length; i++) if (COVERAGE[i].id === String(fcv).toLowerCase() || COVERAGE[i].name === fcv || fcv === i + 1 || fcv === String(i + 1)) lv = i;
    if (lv < 0) lv = lvPick;
    var LY = cover(fam.id, layout(fam.id, rng, PW, PH), rng, PW, PH, lv), F = LY.F, TP = LY.TP, fS = LY.fS, ds = 0.0035;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function X(v) { return v * S; }
    /* ---- ground ---- */
    ctx.fillStyle = R.G; ctx.fillRect(0, 0, W, H);
    var gInk = R.gDark ? R.light : R.K;
    if (comp === 'Pegboard Wall') { var sp = 0.055, spx = PW / Math.max(1, Math.round(PW / sp)), spy = PH / Math.max(1, Math.round(PH / sp)); ctx.beginPath(); for (var gx = 0; gx <= PW + 0.001; gx += spx) for (var gy = 0; gy <= PH + 0.001; gy += spy) { ctx.moveTo(X(gx) + S * 0.012, X(gy)); ctx.arc(X(gx), X(gy), S * 0.012, 0, TAU); } ctx.globalAlpha = 0.5; ctx.fillStyle = gInk; ctx.fill(); ctx.globalAlpha = 1; }
    else if (comp === 'Cutting Mat' || comp === 'Drafting Grid') {
      var st = comp === 'Cutting Mat' ? 0.05 : 0.025;
      for (var pass = 0; pass < 2; pass++) { ctx.beginPath(); var c0 = 0; for (var gx2 = 0; gx2 < PW + st; gx2 += st, c0++) if ((c0 % 5 === 0) === !!pass) { ctx.moveTo(X(gx2), 0); ctx.lineTo(X(gx2), H); } c0 = 0; for (var gy2 = 0; gy2 < PH + st; gy2 += st, c0++) if ((c0 % 5 === 0) === !!pass) { ctx.moveTo(0, X(gy2)); ctx.lineTo(W, X(gy2)); } ctx.globalAlpha = pass ? 0.46 : 0.28; ctx.strokeStyle = gInk; ctx.lineWidth = Math.max(1.2, S * (pass ? 0.003 : 0.0018)); ctx.stroke(); }
      if (comp === 'Cutting Mat') { ctx.beginPath(); for (var dg = -PH; dg < PW; dg += 0.25) { ctx.moveTo(X(dg), 0); ctx.lineTo(X(dg + PH), H); } ctx.globalAlpha = 0.16; ctx.lineWidth = Math.max(1.2, S * 0.002); ctx.stroke(); }
      ctx.globalAlpha = 1;
    } else {
      // Workshop Bench: horizontal planks with seams, staggered joints and grain
      var ph2 = 0.13, row = 0;
      for (var py = 0; py < PH + ph2; py += ph2, row++) {
        ctx.globalAlpha = row % 2 ? 0.3 : 0.04; ctx.fillStyle = gInk; ctx.fillRect(0, X(py), W, X(ph2));
        ctx.globalAlpha = 0.45; ctx.fillRect(0, X(py), W, Math.max(1.4, S * 0.004));
        var jx = ((row * 0.37) % 1) * PW;
        ctx.fillRect(X(jx), X(py), Math.max(1.4, S * 0.004), X(ph2));
      }
      // dense wood grain across the whole bench, edge to edge
      ctx.strokeStyle = gInk; ctx.lineWidth = Math.max(1.3, S * 0.0024);
      for (var gy4 = 0.007, gli = 0; gy4 < PH; gy4 += 0.014, gli++) {
        ctx.globalAlpha = 0.34 + 0.16 * ((gli * 37) % 10) / 10; ctx.beginPath();
        ctx.moveTo(0, X(gy4));
        for (var gx4 = 0; gx4 <= PW; gx4 += 0.08) ctx.lineTo(X(gx4), X(gy4 + Math.sin(gx4 * 7 + gli * 1.7) * 0.0035));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    if (options.flatGround) { ctx.globalAlpha = 1; ctx.fillStyle = R.G; ctx.fillRect(0, 0, W, H); } // measurement aid: plain ground, same random stream
    /* ---- build blade paths and the tension laws ---- */
    var tapes = [], chunks = [];
    TP.forEach(function (tp, ti) {
      var pth = buildPath(tp, F, ds), n = pth.X.length, Xs = pth.X, Ys = pth.Y, so = rng.range(fam.so[0], fam.so[1]) * fS, wf = new Float64Array(n).fill(1), face = new Uint8Array(n), creases = [];
      // slack bow (tension released): straight runs sag sideways like a loose blade
      if (tp.slack) pth.lines.forEach(function (ln) { var A = Math.min(0.06, ln.L * 0.08) * (rng() < 0.5 ? 1 : -1), dx = Xs[ln.i1] - Xs[ln.i0], dy = Ys[ln.i1] - Ys[ln.i0], L = Math.hypot(dx, dy) || 1; for (var q = ln.i0 + 1; q < ln.i1; q++) { var t = (q - ln.i0) / (ln.i1 - ln.i0), o = A * Math.sin(PI * t); Xs[q] += -dy / L * o; Ys[q] += dx / L * o; } });
      // standout law: an unsupported run longer than the standout buckles into a sharp V fold (re-measured from each fold)
      else pth.lines.forEach(function (ln) {
        if (ln.L <= so) return; var dx = Xs[ln.i1] - Xs[ln.i0], dy = Ys[ln.i1] - Ys[ln.i0], L = Math.hypot(dx, dy) || 1, per = (ln.i1 - ln.i0) / L;
        for (var d = so, c = 0; d < L - 0.08 && c < 4; d += so, c++) {
          var h = tp.w * rng.range(0.7, 1.3) * (rng() < 0.5 ? 1 : -1), b = tp.w * rng.range(1.1, 1.6), ic = ln.i0 + Math.round(d * per), hb = Math.max(2, Math.round(b * per));
          for (var q = ic - hb; q <= ic + hb; q++) { if (q <= ln.i0 || q >= ln.i1) continue; var o = h * (1 - Math.abs(q - ic) / hb); Xs[q] += -dy / L * o; Ys[q] += dx / L * o; }
          creases.push(ic);
        }
      });
      // twist / flip law: the blade turns edge-on (|cos| width) and shows its plain back after each half twist
      var ntw = rng.int(fam.tw[0], fam.tw[1]), longL = pth.lines.filter(function (ln) { return ln.L > 0.22 * fS; });
      var sites = [];
      for (k = 0; k < ntw && longL.length; k++) { var ln = longL[Math.floor(rng() * longL.length)], c2 = ln.i0 + Math.round((ln.i1 - ln.i0) * rng.range(0.25, 0.75)), ok = true; creases.concat(sites).forEach(function (cc) { if (Math.abs(cc - c2) < tp.w * 8 / ds) ok = false; }); if (ok) sites.push(c2); }
      sites.sort(function (a, b) { return a - b; });
      var hwT = Math.round(tp.w * rng.range(3.5, 5.5) / ds);
      sites.forEach(function (c2) { for (var q = -hwT; q <= hwT; q++) { var ii = c2 + q; if (ii < 0 || ii >= n) continue; wf[ii] = Math.min(wf[ii], Math.max(0.09, Math.abs(Math.cos(PI / 2 * q / hwT)))); } });
      var fc = 0, si = 0; for (i = 0; i < n; i++) { while (si < sites.length && i >= sites[si]) { fc ^= 1; si++; } face[i] = fc; }
      // tangents, cumulative length
      var TX = new Float64Array(n), TY = new Float64Array(n), cum = new Float64Array(n);
      for (i = 0; i < n; i++) { var a = Math.max(0, i - 1), b2 = Math.min(n - 1, i + 1), tx = Xs[b2] - Xs[a], ty = Ys[b2] - Ys[a], tl = Math.hypot(tx, ty) || 1; TX[i] = tx / tl; TY[i] = ty / tl; if (i) cum[i] = cum[i - 1] + Math.hypot(Xs[i] - Xs[i - 1], Ys[i] - Ys[i - 1]); }
      var T = { tp: tp, X: Xs, Y: Ys, TX: TX, TY: TY, cum: cum, n: n, wf: wf, face: face, creases: creases, sites: sites, used: pth.used, ti: ti };
      tapes.push(T);
      for (k = 0; k + 1 < pth.bnd.length; k++) {
        var z;
        if (Array.isArray(tp.z)) z = tp.z[0] + 0.01 * k;
        else if (typeof tp.z === 'string' && tp.z.indexOf('alt') === 0) z = ((k + +tp.z.slice(3)) % 2) * 2 + 0.001 * ti;
        else if (typeof tp.z === 'string' && tp.z.indexOf('hx') === 0) z = 2 * ((+tp.z.slice(2) + k) % 2) + 0.001 * ti;
        else if (tp.z === 'vx') z = 1 + 0.001 * ti;
        else z = rng() * 4 + 0.001 * ti;
        chunks.push({ T: T, i0: pth.bnd[k], i1: pth.bnd[k + 1], z: z, last: k + 2 === pth.bnd.length });
      }
    });
    chunks.sort(function (a, b) { return a.z - b.z || a.T.ti - b.T.ti || a.i0 - b.i0; });

    /* ---- blade drawing ---- */
    var shx = S * 0.006, shy = S * 0.009, numFont = '700 ', fam2 = 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
    function edgePts(T, i0, i1, f0, f1, dx, dy) { var L1 = [], L0 = [], q; for (q = i0; q <= i1; q++) { var hw = T.tp.w * T.wf[q] / 2, nx = -T.TY[q], ny = T.TX[q]; L1.push([X(T.X[q] + nx * hw * f1) + dx, X(T.Y[q] + ny * hw * f1) + dy]); L0.push([X(T.X[q] + nx * hw * f0) + dx, X(T.Y[q] + ny * hw * f0) + dy]); } return [L1, L0]; }
    function fillBand(T, i0, i1, f0, f1, col, dx, dy) { var e = edgePts(T, i0, i1, f0, f1, dx || 0, dy || 0), q; ctx.beginPath(); for (q = 0; q < e[0].length; q++) ctx[q ? 'lineTo' : 'moveTo'](e[0][q][0], e[0][q][1]); for (q = e[1].length - 1; q >= 0; q--) ctx.lineTo(e[1][q][0], e[1][q][1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    function strokeEdge(T, i0, i1, f) { ctx.beginPath(); for (var q = i0; q <= i1; q++) { var hw = T.tp.w * T.wf[q] / 2 * f; ctx[q === i0 ? 'moveTo' : 'lineTo'](X(T.X[q] - T.TY[q] * hw), X(T.Y[q] + T.TX[q] * hw)); } ctx.stroke(); }
    function at(T, s, hint) { var q = hint; while (q < T.n - 2 && T.cum[q + 1] < s) q++; var f = (s - T.cum[q]) / ((T.cum[q + 1] - T.cum[q]) || 1); return { q: q, x: T.X[q] + (T.X[q + 1] - T.X[q]) * f, y: T.Y[q] + (T.Y[q + 1] - T.Y[q]) * f, tx: T.TX[q], ty: T.TY[q], wf: T.wf[q], face: T.face[q] }; }
    function drawChunk(ch) {
      var T = ch.T, tp = T.tp, w = tp.w, i0 = ch.i0, i1 = ch.i1, q;
      ctx.globalAlpha = 0.3; fillBand(T, i0, i1, -1, 1, '#000000', shx, shy); ctx.globalAlpha = 1;
      // face runs: printed front (blade colour) / plain back (metal)
      var a = i0; for (q = i0 + 1; q <= i1 + 1; q++) if (q > i1 || T.face[q] !== T.face[a]) {
        var b = Math.min(i1, q); fillBand(T, a, b, -1, 1, T.face[a] ? R.M : R.B);
        ctx.globalAlpha = T.face[a] ? 0.22 : 0.16; fillBand(T, a, b, -1, 0, R.K); ctx.globalAlpha = 1; // concave half in shade
        if (T.face[a]) { ctx.globalAlpha = 0.5; fillBand(T, a, b, -0.06, 0.06, R.K); ctx.globalAlpha = 1; }
        a = q;
      }
      ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, w * S * 0.07); strokeEdge(T, i0, i1, 1); strokeEdge(T, i0, i1, -1);
      // graduations from the hook end: cm ticks, 5 / 10 longer, numbers every 10, metre boxes, 48.7 cm diamonds
      var du = w * 0.17, sEnd = T.cum[T.n - 1], s0 = T.cum[i0], s1 = T.cum[i1], jA = Math.ceil((sEnd - s1) / du), jB = Math.floor((sEnd - s0) / du), hint = i0;
      var fpx = w * S * 0.3, showNum = fpx >= 5, tk = [[], [], []], nums = [], dia = [];
      for (var jj = jB; jj >= jA; jj--) {
        if (jj < 2) continue; var pt = at(T, sEnd - jj * du, hint); hint = pt.q; if (pt.face || pt.wf < 0.6) continue;
        var g = jj % 10 === 0 ? 2 : jj % 5 === 0 ? 1 : 0, hw = w * pt.wf / 2, nx = -pt.ty, ny = pt.tx, ln2 = [0.22, 0.34, 0.5][g] * 2 * hw;
        tk[g].push([pt.x + nx * hw * 0.98, pt.y + ny * hw * 0.98, pt.x + nx * (hw * 0.98 - ln2), pt.y + ny * (hw * 0.98 - ln2)]);
        if (g === 2 && showNum) nums.push([pt, jj]);
        if (Math.floor(jj / 48.74) !== Math.floor((jj - 1) / 48.74)) dia.push(pt);
      }
      ctx.strokeStyle = R.onB; ctx.lineCap = 'butt';
      tk.forEach(function (lst, g) { if (!lst.length) return; ctx.beginPath(); lst.forEach(function (t) { ctx.moveTo(X(t[0]), X(t[1])); ctx.lineTo(X(t[2]), X(t[3])); }); ctx.lineWidth = Math.max(1, w * S * (g === 2 ? 0.05 : 0.035)); ctx.stroke(); });
      ctx.lineCap = 'round';
      if (nums.length) {
        ctx.font = numFont + Math.round(fpx) + fam2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        nums.forEach(function (nm) { var pt = nm[0], hw = w * pt.wf / 2, nx = -pt.ty, ny = pt.tx, cx = X(pt.x - nx * hw * 0.3), cy = X(pt.y - ny * hw * 0.3), a2 = Math.atan2(pt.ty, pt.tx);
          ctx.setTransform(Math.cos(a2), Math.sin(a2), -Math.sin(a2), Math.cos(a2), cx, cy);
          var txt = nm[1] % 100 === 0 ? (nm[1] / 100) + 'm' : String(nm[1]); var tw = ctx.measureText(txt).width;
          if (nm[1] % 100 === 0) { ctx.fillStyle = R.C; ctx.fillRect(-tw / 2 - fpx * 0.2, -fpx * 0.62, tw + fpx * 0.4, fpx * 1.24); ctx.fillStyle = R.light === R.C ? R.K : R.light; }
          else ctx.fillStyle = R.onB;
          ctx.fillText(txt, 0, fpx * 0.04); ctx.setTransform(1, 0, 0, 1, 0, 0); });
      }
      dia.forEach(function (pt) { var hw = w * pt.wf / 2, nx = -pt.ty, ny = pt.tx, cx = pt.x - nx * hw * 0.68, cy = pt.y - ny * hw * 0.68, r = hw * 0.2; ctx.beginPath(); ctx.moveTo(X(cx + pt.tx * r), X(cy + pt.ty * r)); ctx.lineTo(X(cx + nx * r * 0.8), X(cy + ny * r * 0.8)); ctx.lineTo(X(cx - pt.tx * r), X(cy - pt.ty * r)); ctx.lineTo(X(cx - nx * r * 0.8), X(cy - ny * r * 0.8)); ctx.closePath(); ctx.fillStyle = R.onB; ctx.fill(); });
      // buckle creases
      T.creases.forEach(function (ic) { if (ic < i0 || ic > i1) return; var hw = w * T.wf[ic] / 2 * 1.08, nx = -T.TY[ic], ny = T.TX[ic]; ctx.beginPath(); ctx.moveTo(X(T.X[ic] + nx * hw), X(T.Y[ic] + ny * hw)); ctx.lineTo(X(T.X[ic] - nx * hw), X(T.Y[ic] - ny * hw)); ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1.5, w * S * 0.12); ctx.stroke(); ctx.globalAlpha = 0.35; ctx.strokeStyle = R.light; ctx.lineWidth = Math.max(1, w * S * 0.05); ctx.beginPath(); ctx.moveTo(X(T.X[ic] + nx * hw + T.TX[ic] * w * 0.12), X(T.Y[ic] + ny * hw + T.TY[ic] * w * 0.12)); ctx.lineTo(X(T.X[ic] - nx * hw + T.TX[ic] * w * 0.12), X(T.Y[ic] - ny * hw + T.TY[ic] * w * 0.12)); ctx.stroke(); ctx.globalAlpha = 1; });
      // riveted hook at the blade end
      if (ch.last && tp.hook) {
        var e = T.n - 1, tx = T.TX[e], ty = T.TY[e], nx2 = -ty, ny2 = tx, hw2 = w * T.wf[e] / 2, ex = T.X[e], ey = T.Y[e], th = w * 0.22, ov = hw2 * 1.3;
        ctx.beginPath(); ctx.moveTo(X(ex + nx2 * ov), X(ey + ny2 * ov)); ctx.lineTo(X(ex + nx2 * ov + tx * th), X(ey + ny2 * ov + ty * th)); ctx.lineTo(X(ex - nx2 * ov + tx * th), X(ey - ny2 * ov + ty * th)); ctx.lineTo(X(ex - nx2 * ov), X(ey - ny2 * ov)); ctx.closePath();
        ctx.fillStyle = R.M; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, w * S * 0.07); ctx.stroke();
        var pr = at(T, T.cum[e] - w * 0.45, Math.max(0, e - Math.round(w * 2 / ds)));
        [-0.45, 0.45].forEach(function (f) { ctx.beginPath(); ctx.arc(X(pr.x - pr.ty * hw2 * f), X(pr.y + pr.tx * hw2 * f), Math.max(1, w * S * 0.09), 0, TAU); ctx.fillStyle = R.M; ctx.fill(); ctx.stroke(); });
      }
    }
    chunks.forEach(drawChunk);

    /* ---- cases (rounded square body, belt clip, lock button, coil badge, mouth) ---- */
    var caseTxt = ['3m', '5m', '8m', '5m/16ft', '10m'];
    tapes.forEach(function (T) {
      var tp = T.tp, cs = tp.cs, a = Math.atan2(T.TY[0], T.TX[0]), off = cs * 0.2, w = tp.w, lw = Math.max(1, S * cs * 0.03), side = 1;
      ctx.save(); ctx.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a) * side, Math.cos(a) * side, X(T.X[0]), X(T.Y[0]));
      var s = S, x0 = -cs * s, y0 = (-cs + off) * s, sz = cs * s;
      ctx.globalAlpha = 0.3; rrect(ctx, x0 + S * 0.008, y0 + S * 0.012 * side, sz, sz, sz * 0.24); ctx.fillStyle = '#000000'; ctx.fill(); ctx.globalAlpha = 1;
      rrect(ctx, x0 - sz * 0.1, y0 + sz * 0.12, sz * 0.16, sz * 0.7, sz * 0.05); ctx.fillStyle = R.M; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = lw; ctx.stroke(); // belt clip
      rrect(ctx, x0 + sz * 0.5, y0 - sz * 0.08, sz * 0.3, sz * 0.14, sz * 0.05); ctx.fillStyle = R.K; ctx.fill(); // lock button
      rrect(ctx, x0, y0, sz, sz, sz * 0.24); ctx.fillStyle = R.C; ctx.fill(); ctx.stroke();
      ctx.globalAlpha = 0.18; rrect(ctx, x0 + sz * 0.07, y0 + sz * 0.07, sz * 0.86, sz * 0.86, sz * 0.19); ctx.fillStyle = R.K; ctx.fill(); ctx.globalAlpha = 1;
      var bx = x0 + sz * 0.5, by = y0 + sz * 0.5, br = sz * 0.3;
      ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fillStyle = R.B; ctx.fill(); ctx.stroke();
      ctx.beginPath(); for (var q = 0; q <= 60; q++) { var th = q / 60 * TAU * 3, rr = br * (0.2 + 0.7 * q / 60); ctx[q ? 'lineTo' : 'moveTo'](bx + rr * Math.cos(th), by + rr * Math.sin(th)); } ctx.strokeStyle = R.onB; ctx.lineWidth = Math.max(1, lw * 0.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, br * 0.16, 0, TAU); ctx.fillStyle = R.M; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = lw * 0.7; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bx - br * 0.1, by); ctx.lineTo(bx + br * 0.1, by); ctx.moveTo(bx, by - br * 0.1); ctx.lineTo(bx, by + br * 0.1); ctx.stroke();
      [[0.13, 0.13], [0.87, 0.13], [0.13, 0.87]].forEach(function (c) { ctx.beginPath(); ctx.arc(x0 + sz * c[0], y0 + sz * c[1], sz * 0.035, 0, TAU); ctx.fillStyle = R.M; ctx.fill(); ctx.strokeStyle = R.K; ctx.lineWidth = lw * 0.5; ctx.stroke(); });
      if (sz * 0.11 >= 5) { ctx.font = '800 ' + Math.round(sz * 0.11) + fam2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = R.light === R.C ? R.K : R.light; ctx.fillText(caseTxt[T.ti % caseTxt.length] || '5m', bx, y0 + sz * 0.92 * side + (side < 0 ? sz * 0.96 : 0)); }
      ctx.fillStyle = R.K; ctx.fillRect(-sz * 0.05, -w * s * 0.75, sz * 0.07, w * s * 1.5); // mouth
      ctx.restore();
    });

    /* ---- fasteners from above: shadows, washers, heads ---- */
    var wTouch = F.map(function () { return 0; });
    tapes.forEach(function (T) { T.used.forEach(function (fi) { wTouch[fi] = Math.max(wTouch[fi], T.tp.w + ((T.tp.nodes.filter(function (n) { return n.f === fi; })[0] || {}).extra || 0)); }); });
    var nb = 0, nn = 0;
    F.forEach(function (f, fi) { var rh = Math.max(f.rc * 1.3, f.rc + wTouch[fi] * 0.38); if (f.kind === 'giant') rh = f.rc + wTouch[fi] * 0.3; f.rh = rh; if (f.kind === 'nut' || f.kind === 'giant') nn++; else nb++; });
    ctx.globalAlpha = 0.3; ctx.fillStyle = '#000000'; ctx.beginPath(); F.forEach(function (f) { ctx.moveTo(X(f.x) + shx + X(f.rh * 1.2), X(f.y) + shy); ctx.arc(X(f.x) + shx, X(f.y) + shy, X(f.rh * 1.2), 0, TAU); }); ctx.fill(); ctx.globalAlpha = 1;
    F.forEach(function (f) {
      var x = X(f.x), y = X(f.y), r = X(f.rh), lw = Math.max(1, r * 0.09); ctx.lineWidth = lw; ctx.strokeStyle = R.K;
      if (f.kind !== 'giant') { ctx.beginPath(); ctx.arc(x, y, r * 1.2, 0, TAU); ctx.fillStyle = R.M; ctx.fill(); ctx.stroke(); }
      if (f.kind === 'hex' || f.kind === 'nut' || f.kind === 'giant') {
        hexPath(ctx, x, y, r, f.ang); ctx.fillStyle = f.kind === 'hex' ? R.C : R.M; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, r * 0.86, 0, TAU); ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
        if (f.kind === 'hex') { ctx.beginPath(); for (var q = 0; q < 3; q++) { var t = f.ang + q * TAU / 3 + 0.5; ctx.moveTo(x + r * 0.2 * Math.cos(t), y + r * 0.2 * Math.sin(t)); ctx.lineTo(x + r * 0.55 * Math.cos(t), y + r * 0.55 * Math.sin(t)); } ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, TAU); ctx.fillStyle = R.K; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r * 0.42, 0, TAU); ctx.fillStyle = R.M; ctx.fill(); ctx.beginPath(); var nr = f.kind === 'giant' ? 6 : 3; for (q = 1; q <= nr; q++) { ctx.moveTo(x + r * 0.42 * q / (nr + 1), y); ctx.arc(x, y, r * 0.42 * q / (nr + 1), 0, TAU); } ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1; }
      } else {
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = R.C; ctx.fill(); ctx.stroke();
        ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.45, PI * 0.95, PI * 1.6); ctx.strokeStyle = R.light; ctx.lineWidth = lw * 1.6; ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = R.K; ctx.lineWidth = lw;
        var t2 = f.ang; ctx.fillStyle = R.K;
        if (f.deco === 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(t2); ctx.fillRect(-r * 0.62, -r * 0.1, r * 1.24, r * 0.2); ctx.restore(); }
        else if (f.deco === 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(t2); ctx.fillRect(-r * 0.5, -r * 0.09, r, r * 0.18); ctx.fillRect(-r * 0.09, -r * 0.5, r * 0.18, r); ctx.restore(); }
        else { hexPath(ctx, x, y, r * 0.32, t2); ctx.fill(); }
      }
    });

    /* ---- colour key (every palette colour present) ---- */
    if (!options.flatGround) {
    var kc = R.cols, swW = S * 0.026, swH = Math.max(3, S * 0.011), kx = W - S * 0.03 - swW * kc.length, ky = H - S * 0.03 - swH;
    kc.forEach(function (c, q) { ctx.fillStyle = c.hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = R.K; ctx.lineWidth = Math.max(1, S * 0.0012); ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * kc.length) + 1, Math.round(swH) + 1);
    }
    ctx.restore();
    if (!options.flatGround) grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
    var cov = COVERAGE[lv].name + ' · ' + TP.length + ' Tape' + (TP.length > 1 ? 's' : '') + ' · ' + nb + ' Bolt' + (nb === 1 ? '' : 's') + ' · ' + nn + ' Nut' + (nn === 1 ? '' : 's');
    return { pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: comp + ' · ' + cov, coverage: COVERAGE[lv].id, coverageScale: fS, ground: R.G,
      traitList: [{ name: 'Family', value: fam.name }, { name: 'Palette', value: paletteName }, { name: 'Composition', value: comp }, { name: 'Coverage', value: cov }] };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['taut'] = {
    id: 'taut', name: 'TAUT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    coverages: COVERAGE.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
