// TENSIONWORK — taut-band pulley engine for GENARTLAB.
// Rebuilt from scratch 11 Dec 2026. The previous version read as a mess:
// 12–30 pegs, a greedy weave that alternated internal/external tangents per
// pass (so strings crossed themselves and passed through pegs), growing
// wrap radii that tangled pass over pass, and a translucent body fill on
// top. See inventory-parts/tensionwork.md.
//
// Principles (studied from Dmitri Cherniak's Ringers and from mechanical
// belt-and-pulley drafting — an original system, nothing copied):
//   * Few pegs (3–9), cleanly sized, with generous negative space, laid out
//     on an architectural lattice or a curated constellation.
//   * One continuous taut band whose geometry is EXACT: every straight run
//     is a true bitangent between two wrap circles (external tangent when
//     both pegs are wrapped on the same side, internal when the band
//     changes side), and every peg contact is an exact circular arc. The
//     band is represented with signed wrap radii (+ = the peg sits inside
//     the loop, − = the band presses in from outside, a "dent"), so the
//     tangent solve is one closed form and parallel passes are exact
//     offset curves (signed radius + δ) that can never cross each other.
//   * Every candidate wrap is validated before drawing: no self-crossing
//     (except the single designed crossover of a figure-eight, drawn
//     over/under), no straight run passing through a peg it does not wrap,
//     and a total turning of exactly one revolution for convex wraps.
//
// Wraps (forcePattern ids):
//   Taut Hull [hull]        convex hull band around the outer pegs
//   Tension Dent [ringer]   hull band with 1–3 inner pegs pressed in
//   Figure-Eight [figure8]  two peg groups, one internal-tangent crossover
//   Nested Bands [nested]   3–6 exact concentric passes of one wrap
//   Pulley Train [pulley]   2–3 separate drive belts, layered over/under
// Lines: Solid Band (with architectural offset shadow), Two-Tone Tape,
// Fine Strings, Blueprint (double line + construction geometry).
// Pegs: solid, ringed, bull's-eye, split (one or two styles per piece).
//
// Palette roles (by contrast to the ground): ground, band, peg body, peg
// detail, accent (shadow / second tape colour / strings / construction).
// The flat ground is painted on 100% of the canvas at every aspect ratio.
// Traits (exactly 4): Wrap, Palette, Pegs, Line.
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  function hexRgb(h) { h = String(h).replace('#', ''); var n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function relLum(rgb) { return 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]); }
  function contrast(a, b) { var x = relLum(a), y = relLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function weighted(rng, items) { var t = 0, i; for (i = 0; i < items.length; i++) t += items[i][1]; var r = rng() * t; for (i = 0; i < items.length; i++) { r -= items[i][1]; if (r < 0) return items[i][0]; } return items[items.length - 1][0]; }
  function shuffle(rng, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mod(a, m) { return ((a % m) + m) % m; }

  // ---------- exact belt geometry ----------
  // nodes: [{c:peg, rho:signed wrap radius}] in travel order (closed loop).
  // Returns {segs:[{p:[x,y], q:[x,y]}], arcs:[{x,y,R,a0,a1,ccw,sweep}], ok}
  function solveBelt(nodes) {
    var n = nodes.length, segs = [], i;
    for (i = 0; i < n; i++) {
      var A = nodes[i], B = nodes[(i + 1) % n];
      var dx = B.c.x - A.c.x, dy = B.c.y - A.c.y, L = Math.hypot(dx, dy);
      var k = (B.rho - A.rho) / L;
      if (!(Math.abs(k) < 0.999)) return null;
      var phi = Math.atan2(dy, dx) + Math.acos(k);
      var nx = Math.cos(phi), ny = Math.sin(phi);
      segs.push({ p: [A.c.x - A.rho * nx, A.c.y - A.rho * ny], q: [B.c.x - B.rho * nx, B.c.y - B.rho * ny], from: i, to: (i + 1) % n });
    }
    var arcs = [];
    for (i = 0; i < n; i++) {
      var N = nodes[i], sin = segs[(i - 1 + n) % n].q, sout = segs[i].p;
      var a0 = Math.atan2(sin[1] - N.c.y, sin[0] - N.c.x), a1 = Math.atan2(sout[1] - N.c.y, sout[0] - N.c.x);
      var ccw = N.rho < 0;
      var sweep = ccw ? mod(a0 - a1, TAU) : mod(a1 - a0, TAU);
      arcs.push({ x: N.c.x, y: N.c.y, R: Math.abs(N.rho), a0: a0, a1: a1, ccw: ccw, sweep: sweep, rho: N.rho });
    }
    return { segs: segs, arcs: arcs, nodes: nodes };
  }
  // Polyline sampling (for validation): arc i, then segment i.
  function samplePoly(belt, step) {
    var pts = [], n = belt.arcs.length;
    for (var i = 0; i < n; i++) {
      var a = belt.arcs[i], m = Math.max(1, Math.ceil(a.sweep / step));
      for (var j = 0; j < m; j++) {
        var t = a.a0 + (a.ccw ? -1 : 1) * a.sweep * j / m;
        pts.push([a.x + a.R * Math.cos(t), a.y + a.R * Math.sin(t)]);
      }
      pts.push(belt.segs[i].p);
    }
    return pts;
  }
  function segX(a, b, c, d) {
    var r1 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    var r2 = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    var r3 = (d[0] - c[0]) * (a[1] - c[1]) - (d[1] - c[1]) * (a[0] - c[0]);
    var r4 = (d[0] - c[0]) * (b[1] - c[1]) - (d[1] - c[1]) * (b[0] - c[0]);
    return (r1 * r2 < 0) && (r3 * r4 < 0);
  }
  function crossings(pts) {
    var n = pts.length, hits = [];
    for (var i = 0; i < n; i++) {
      var a = pts[i], b = pts[(i + 1) % n];
      for (var j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        if (segX(a, b, pts[j], pts[(j + 1) % n])) hits.push([i, j]);
      }
    }
    return hits;
  }
  function distSeg(px, py, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy;
    var t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * vx + (py - a[1]) * vy) / l2)) : 0;
    return Math.hypot(px - a[0] - t * vx, py - a[1] - t * vy);
  }
  // straight runs must clear every peg they don't start/end on
  function clearOf(belt, pegs, clearance) {
    for (var i = 0; i < belt.segs.length; i++) {
      var s = belt.segs[i], cA = belt.nodes[s.from].c, cB = belt.nodes[s.to].c;
      for (var k = 0; k < pegs.length; k++) {
        var g = pegs[k];
        if (g === cA || g === cB) continue;
        if (distSeg(g.x, g.y, s.p, s.q) < g.r + clearance) return false;
      }
    }
    // arcs must not run through other pegs either
    var pts = samplePoly(belt, 0.12);
    for (var q = 0; q < pts.length; q++) for (var m = 0; m < pegs.length; m++) {
      var gg = pegs[m], own = belt.nodes.some(function (nd) { return nd.c === gg; });
      if (!own && Math.hypot(pts[q][0] - gg.x, pts[q][1] - gg.y) < gg.r + clearance * 0.8) return false;
    }
    return true;
  }
  function insideFrame(belt, W, H, m) {
    var pts = samplePoly(belt, 0.1);
    for (var i = 0; i < pts.length; i++) if (pts[i][0] < m || pts[i][1] < m || pts[i][0] > W - m || pts[i][1] > H - m) return false;
    return true;
  }
  function lineX(a, b, c, d) {
    var x1 = a[0], y1 = a[1], x2 = b[0], y2 = b[1], x3 = c[0], y3 = c[1], x4 = d[0], y4 = d[1];
    var den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4);
    if (Math.abs(den) < 1e-9) return null;
    var t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den;
    return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
  }
  function totalTurn(belt) {
    var s = 0;
    belt.arcs.forEach(function (a) { s += a.rho > 0 ? a.sweep : -a.sweep; });
    return s;
  }
  // convex hull of circles: angular order + remove reflex members until the
  // band turns exactly once
  function hullNodes(pegs, wrapR) {
    var cx = 0, cy = 0; pegs.forEach(function (p) { cx += p.x; cy += p.y; }); cx /= pegs.length; cy /= pegs.length;
    var list = pegs.slice().sort(function (a, b) { return Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx); });
    for (var guard = 0; guard < 20 && list.length >= 2; guard++) {
      var nodes = list.map(function (p) { return { c: p, rho: wrapR(p, 1) }; });
      if (nodes.length === 2) return nodes;
      var b = solveBelt(nodes);
      if (!b) { list.splice(0, 1); continue; }
      var worst = -1, ws = -1;
      b.arcs.forEach(function (a, i) { if (a.sweep > ws) { ws = a.sweep; worst = i; } });
      if (Math.abs(totalTurn(b) - TAU) < 1e-3) return nodes;
      list.splice(worst, 1);
    }
    return list.map(function (p) { return { c: p, rho: wrapR(p, 1) }; });
  }

  // ---------- drawing ----------
  function beltPath(belt, delta) {
    // exact offset curve: every signed radius + delta (same tangent solve)
    var nodes = belt.nodes.map(function (nd) { return { c: nd.c, rho: nd.rho + delta }; });
    var b = delta ? solveBelt(nodes) : belt;
    if (!b) return null;
    var path = new Path2D(), n = b.arcs.length;
    var first = b.segs[n - 1].q;
    path.moveTo(first[0], first[1]);
    for (var i = 0; i < n; i++) {
      var a = b.arcs[i];
      path.arc(a.x, a.y, a.R, a.a0, a.a1, a.ccw);
      path.lineTo(b.segs[i].q[0], b.segs[i].q[1]);
    }
    path.closePath();
    return { path: path, belt: b };
  }

  function render(ctx, W, H, rng, options) {
    options = options || {};
    var pal = (options.palette && options.palette.length) ? options.palette.slice() : ['#EFE9DD', '#1E2A38', '#C8553D', '#F2A541', '#5B8E7D'];
    var P = pal.map(hexRgb);
    var S = Math.min(W, H);

    // ---- palette roles ----
    var idx = pal.map(function (c, i) { return i; });
    var light = rng() < 0.55;
    idx.sort(function (a, b) { return relLum(P[a]) - relLum(P[b]); });
    var g = light ? idx[idx.length - 1] : idx[0];
    var others = idx.filter(function (i) { return i !== g; }).sort(function (a, b) { return contrast(P[b], P[g]) - contrast(P[a], P[g]); });
    while (others.length < 4) others.push(others[others.length - 1]);
    var col = {
      ground: pal[g], band: pal[others[0]],
      peg: pal[others[rng() < 0.5 ? 1 : 2]], accent: null, detail: null
    };
    var rem = others.slice(1, 4).filter(function (i) { return pal[i] !== col.peg; });
    col.detail = pal[rem[0]]; col.accent = pal[rem[1] !== undefined ? rem[1] : rem[0]];

    ctx.save();
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = col.ground; ctx.fillRect(0, 0, W, H);

    var wrap = options.forcePattern || weighted(rng, [['hull', 18], ['ringer', 28], ['figure8', 16], ['nested', 20], ['pulley', 18]]);
    var line = options.forceLine || weighted(rng, [['solid', 32], ['tape', 22], ['strings', 24], ['blueprint', 22]]);
    if (wrap === 'nested' && line === 'strings') line = 'solid';
    var lattice = rng() < 0.55;

    // ---- line metrics ----
    // geometry uses the size-relative width bwG (same layout at every
    // size); drawing uses bw = bwG with a pixel minimum for thumbnails
    var bwG = line === 'strings' ? S * 0.0042 : line === 'blueprint' ? S * 0.0038 : S * rng.range(0.02, 0.036);
    var bw = Math.max(line === 'strings' || line === 'blueprint' ? 2 : 5, bwG);
    var passes = 1, pitch = 0;
    if (line === 'strings') { passes = rng.int(4, 7); pitch = Math.max(bwG * 2.2, S * rng.range(0.009, 0.013)); }
    if (line === 'blueprint') { passes = 2; pitch = Math.max(bwG * 3, S * rng.range(0.012, 0.018)); }
    if (wrap === 'nested') { passes = rng.int(3, 5); pitch = bwG * rng.range(1.6, 2.1); if ((passes - 1) * pitch > S * 0.085) pitch = S * 0.085 / (passes - 1); }
    var spread = (passes - 1) * pitch; // offset range of all passes
    var gap = S * 0.006 + bwG * 0.5;

    // ---- layout attempts ----
    var M = S * 0.15;
    var rx0 = M, ry0 = M, rw = W - 2 * M, rh = H - 2 * M;
    var best = null;
    for (var attempt = 0; attempt < 400 && !best; attempt++) {
      var count = wrap === 'pulley' ? rng.int(3, 5) : wrap === 'figure8' ? rng.int(3, 7) : rng.int(3, 9);
      var ru = S * (count <= 4 ? rng.range(0.075, 0.115) : count <= 6 ? rng.range(0.052, 0.08) : rng.range(0.038, 0.056));
      var sizes = [0.6, 0.85, 1, 1.3, 1.6];
      var pegs = [];
      var inset = S * 0.06 + ru * 1.6 + gap + spread + bwG * 1.5 + S * 0.012;
      rx0 = inset; ry0 = inset; rw = W - 2 * inset; rh = H - 2 * inset;
      var cols = Math.max(2, Math.round(Math.sqrt(count * 1.6 * rw / rh))), rows = Math.max(2, Math.round(Math.sqrt(count * 1.6 * rh / rw)));
      var tries = 0;
      var uniform = lattice && rng() < 0.4;
      while (pegs.length < count && tries++ < 300) {
        var r = ru * (uniform ? 1 : rng.pick(sizes));
        var x, y;
        if (lattice) {
          x = rx0 + rw * (cols === 1 ? 0.5 : rng.int(0, cols - 1) / (cols - 1));
          y = ry0 + rh * (rows === 1 ? 0.5 : rng.int(0, rows - 1) / (rows - 1));
        } else {
          x = rx0 + rng() * rw; y = ry0 + rng() * rh;
        }
        var minD = S * 0.05;
        var okp = pegs.every(function (p) { return Math.hypot(p.x - x, p.y - y) > p.r + r + 2 * (gap + spread + bwG) + minD; });
        if (okp) pegs.push({ x: x, y: y, r: r });
      }
      if (pegs.length < 3) continue;
      // spread: hull must use the frame
      var bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
      pegs.forEach(function (p) { bx0 = Math.min(bx0, p.x - p.r); bx1 = Math.max(bx1, p.x + p.r); by0 = Math.min(by0, p.y - p.r); by1 = Math.max(by1, p.y + p.r); });
      if ((bx1 - bx0) < rw * 0.6 || (by1 - by0) < rh * 0.5) continue;
      var R0 = function (p, side) { return side > 0 ? p.r + gap : -(p.r + gap + spread); };
      var belts = [], crossAt = [];
      var ok = true;
      if (wrap === 'hull' || wrap === 'nested' || wrap === 'ringer') {
        var hn = hullNodes(pegs, R0);
        if (hn.length < 3) continue;
        if (wrap === 'ringer') {
          var inner = shuffle(rng, pegs.filter(function (p) { return !hn.some(function (nd) { return nd.c === p; }); }));
          var dents = 0;
          for (var ii = 0; ii < inner.length && dents < 3; ii++) {
            var peg = inner[ii], bestPos = -1, bestD = Infinity;
            for (var j = 0; j < hn.length; j++) {
              var A = hn[j].c, B = hn[(j + 1) % hn.length].c;
              var d = distSeg(peg.x, peg.y, [A.x, A.y], [B.x, B.y]);
              if (d < bestD) { bestD = d; bestPos = j + 1; }
            }
            var trial = hn.slice(); trial.splice(bestPos, 0, { c: peg, rho: R0(peg, -1) });
            var tb = solveBelt(trial);
            if (!tb) continue;
            if (crossings(samplePoly(tb, 0.1)).length) continue;
            var outer = solveBelt(trial.map(function (nd) { return { c: nd.c, rho: nd.rho + spread }; }));
            if (!outer || crossings(samplePoly(outer, 0.1)).length) continue;
            // a dent must actually bite (not a degenerate kiss)
            if (tb.arcs[bestPos].sweep < 0.35) continue;
            hn = trial; dents++;
          }
          if (!dents) continue;
        }
        var bl = solveBelt(hn);
        if (!bl || crossings(samplePoly(bl, 0.1)).length || !clearOf(bl, pegs, bwG * 2 + spread + S * 0.01)) continue;
        if (spread) { var bo = solveBelt(hn.map(function (nd) { return { c: nd.c, rho: nd.rho + spread }; })); if (!bo || crossings(samplePoly(bo, 0.1)).length || !clearOf(bo, pegs, bwG * 2 + S * 0.008)) continue; }
        belts.push(bl);
      } else if (wrap === 'figure8') {
        var horiz = rw >= rh;
        var sorted = pegs.slice().sort(function (a, b) { return horiz ? a.x - b.x : a.y - b.y; });
        var cut = rng.int(1, sorted.length - 1);
        var GA = sorted.slice(0, cut), GB = sorted.slice(cut);
        var ha = GA.length === 1 ? [{ c: GA[0], rho: R0(GA[0], 1) }] : hullNodes(GA, R0);
        var hbN = GB.length === 1 ? [{ c: GB[0], rho: R0(GB[0], 1) }] : hullNodes(GB, R0);
        var hbRev = hbN.slice().reverse().map(function (nd) { return { c: nd.c, rho: R0(nd.c, -1) }; });
        var found = null;
        for (var ra = 0; ra < ha.length && !found; ra++) for (var rb = 0; rb < hbRev.length && !found; rb++) {
          var seq = ha.slice(ra).concat(ha.slice(0, ra)).concat(hbRev.slice(rb).concat(hbRev.slice(0, rb)));
          if (seq.length < 2) continue;
          var fb = solveBelt(seq);
          if (!fb) continue;
          var hits = crossings(samplePoly(fb, 0.1));
          if (hits.length !== 1) continue;
          // total |turn| must be two revolutions (one per lobe)
          if (Math.abs(totalTurn(fb)) > 1e-3) continue;
          if (!clearOf(fb, pegs, bwG * 2 + spread + S * 0.01)) continue;
          if (spread) { var fo = solveBelt(seq.map(function (nd) { return { c: nd.c, rho: nd.rho + spread }; })); if (!fo || crossings(samplePoly(fo, 0.1)).length !== 1) continue; }
          found = fb;
        }
        if (!found) continue;
        belts.push(found);
      } else { // pulley train: 2–3 convex drive belts on neighbouring pegs
        // chain the pegs nearest-neighbour from one end of the long axis
        var rest0 = pegs.slice().sort(function (a, b) { return (rw >= rh) ? a.x - b.x : a.y - b.y; });
        var order = [rest0.shift()];
        while (rest0.length) {
          var last = order[order.length - 1], bi0 = 0, bd0 = Infinity;
          rest0.forEach(function (p, i) { var d = Math.hypot(p.x - last.x, p.y - last.y); if (d < bd0) { bd0 = d; bi0 = i; } });
          order.push(rest0.splice(bi0, 1)[0]);
        }
        var nb = order.length - 1;
        var start = 0;
        for (var bi = 0; bi < nb; bi++) {
          var size = (order.length - start >= 3 && order.length > 3 && rng() < 0.3) ? 3 : 2;
          if (start >= order.length - 1) break;
          var members = order.slice(start, start + size);
          if (members.length < 2) break;
          var layer = bi % 2 === 0 ? 0 : (bwG * 1.6);
          var mn = members.length === 2 ? members.map(function (p) { return { c: p, rho: p.r + gap + layer }; }) : hullNodes(members, function (p) { return p.r + gap + layer; });
          if (mn.length === 2) { var c0 = mn[0].c, c1 = mn[1].c; var ang = Math.atan2(c1.y - c0.y, c1.x - c0.x); var cyc = (Math.cos(ang) > 0) ? mn : mn; mn = cyc; }
          var pb = solveBelt(mn);
          if (!pb) { ok = false; break; }
          var abs2 = 0; pb.arcs.forEach(function (a) { abs2 += a.sweep; });
          if (Math.abs(abs2 - TAU) > 1e-3) { mn.reverse(); pb = solveBelt(mn); abs2 = 0; if (pb) pb.arcs.forEach(function (a) { abs2 += a.sweep; }); }
          if (!pb || Math.abs(abs2 - TAU) > 1e-3 || crossings(samplePoly(pb, 0.1)).length || !clearOf(pb, pegs, bwG * 2 + S * 0.01)) { ok = false; break; }
          belts.push(pb);
          start += size - 1;
        }
        if (!ok || belts.length < 2) continue;
      }
      var fm = S * 0.045, inF = true;
      for (var bq = 0; bq < belts.length && inF; bq++) {
        var outerB = spread ? solveBelt(belts[bq].nodes.map(function (nd) { return { c: nd.c, rho: nd.rho + spread }; })) : belts[bq];
        if (!outerB || !insideFrame(outerB, W, H, fm + bwG)) inF = false;
      }
      if (!inF) continue;
      best = { pegs: pegs, belts: belts };
    }
    var fellBack = !best;
    if (!best) { // deterministic, always-valid fallback: three-peg hull
      var fp = [{ x: W * 0.3, y: H * 0.35, r: S * 0.07 }, { x: W * 0.72, y: H * 0.42, r: S * 0.05 }, { x: W * 0.45, y: H * 0.7, r: S * 0.09 }];
      wrap = 'hull';
      best = { pegs: fp, belts: [solveBelt(hullNodes(fp, function (p) { return p.r + gap; }))] };
    }

    // ---- ground detail: lattice / blueprint construction grid ----
    if (line === 'blueprint' || lattice) {
      ctx.save();
      ctx.strokeStyle = col.accent; ctx.globalAlpha = line === 'blueprint' ? 0.22 : 0.14;
      ctx.lineWidth = Math.max(1, S * 0.0012);
      var step = S * 0.0625;
      var ox = (W % step) / 2, oy = (H % step) / 2;
      ctx.beginPath();
      if (line === 'blueprint') {
        for (var gx = ox; gx <= W; gx += step) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
        for (var gy = oy; gy <= H; gy += step) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
        ctx.stroke();
      } else {
        ctx.fillStyle = col.accent; ctx.globalAlpha = 0.35;
        var dr = Math.max(0.8, S * 0.0018);
        for (var hx = ox; hx <= W; hx += step) for (var hy = oy; hy <= H; hy += step) { ctx.moveTo(hx + dr, hy); ctx.arc(hx, hy, dr, 0, TAU); }
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    var shadowOff = S * 0.012;
    // construction geometry: extended tangent lines + centre marks
    if (line === 'blueprint') {
      ctx.save();
      ctx.strokeStyle = col.accent; ctx.lineWidth = Math.max(1, S * 0.0014);
      ctx.setLineDash([S * 0.008, S * 0.006]);
      best.belts.forEach(function (b) {
        b.segs.forEach(function (s) {
          var dx = s.q[0] - s.p[0], dy = s.q[1] - s.p[1], l = Math.hypot(dx, dy) || 1, e = S * 0.05;
          ctx.beginPath(); ctx.moveTo(s.p[0] - dx / l * e, s.p[1] - dy / l * e); ctx.lineTo(s.q[0] + dx / l * e, s.q[1] + dy / l * e); ctx.stroke();
        });
      });
      ctx.setLineDash([]);
      ctx.restore();
    }

    // ---- bands ----
    var alt = contrast(hexRgb(col.detail), hexRgb(col.ground)) > contrast(hexRgb(col.accent), hexRgb(col.ground)) ? col.detail : col.accent;
    best.belts.forEach(function (b, bi) {
      var layerHalo = (wrap === 'pulley' && bi > 0);
      for (var k = 0; k < passes; k++) {
        var delta = k * pitch;
        var bp = beltPath(b, delta);
        if (!bp) continue;
        if (line === 'solid' && k === 0 && wrap !== 'nested') {
          ctx.save(); ctx.translate(shadowOff, shadowOff); ctx.strokeStyle = col.accent; ctx.lineWidth = bw; ctx.stroke(bp.path); ctx.restore();
        }
        if (layerHalo) { ctx.strokeStyle = col.ground; ctx.lineWidth = bw + S * 0.012; ctx.stroke(bp.path); }
        var c = col.band;
        if (wrap === 'nested') c = [col.band, col.accent, col.detail][k % 3];
        if (line === 'strings') c = k % 3 === 1 ? col.accent : col.band;
        if (wrap === 'pulley' && bi % 2 === 1 && line !== 'strings') c = alt;
        ctx.strokeStyle = c; ctx.lineWidth = bw; ctx.stroke(bp.path);
        if (line === 'tape') { ctx.strokeStyle = wrap === 'pulley' && bi % 2 === 1 ? col.band : col.accent; ctx.lineWidth = Math.max(1.6, bw * 0.38); ctx.stroke(bp.path); }
      }
    });
    // figure-eight over/under: the crossover is where the two transition
    // runs (band changes side) intersect; redraw one run on top inside a
    // small clip disc with a ground halo, so the bundle reads over/under.
    if (wrap === 'figure8') {
      var b8 = best.belts[0], tr = [];
      for (var si = 0; si < b8.segs.length; si++) {
        var A8 = b8.nodes[si], B8 = b8.nodes[(si + 1) % b8.nodes.length];
        if ((A8.rho > 0) !== (B8.rho > 0)) tr.push(si);
      }
      if (tr.length === 2) {
        var X8 = lineX(b8.segs[tr[0]].p, b8.segs[tr[0]].q, b8.segs[tr[1]].p, b8.segs[tr[1]].q);
        if (X8) {
          var clipR = spread + bw * 2 + S * 0.035;
          ctx.save();
          ctx.beginPath(); ctx.arc(X8[0], X8[1], clipR, 0, TAU); ctx.clip();
          var over = tr[0];
          var runs = [];
          for (var k2 = 0; k2 < passes; k2++) { var bp2 = beltPath(b8, k2 * pitch); if (bp2) runs.push([k2, bp2.belt.segs[over]]); }
          runs.forEach(function (rr) {
            ctx.beginPath(); ctx.moveTo(rr[1].p[0], rr[1].p[1]); ctx.lineTo(rr[1].q[0], rr[1].q[1]);
            ctx.strokeStyle = col.ground; ctx.lineWidth = bw + Math.max(pitch - bw, 0) + S * 0.006; ctx.stroke();
          });
          if (line === 'solid') { // halo also over the shadow under-run
            runs.forEach(function (rr) { ctx.beginPath(); ctx.moveTo(rr[1].p[0], rr[1].p[1]); ctx.lineTo(rr[1].q[0], rr[1].q[1]); ctx.strokeStyle = col.ground; ctx.lineWidth = bw * 1.2 + S * 0.012; ctx.stroke(); });
          }
          runs.forEach(function (rr) {
            var c3 = col.band;
            if (line === 'strings') c3 = rr[0] % 3 === 1 ? col.accent : col.band;
            ctx.beginPath(); ctx.moveTo(rr[1].p[0], rr[1].p[1]); ctx.lineTo(rr[1].q[0], rr[1].q[1]);
            ctx.strokeStyle = c3; ctx.lineWidth = bw; ctx.stroke();
            if (line === 'tape') { ctx.strokeStyle = col.accent; ctx.lineWidth = Math.max(1.6, bw * 0.38); ctx.stroke(); }
          });
          ctx.restore();
        }
      }
    }

    // blueprint: mark every tangent contact point (where the band meets a peg)
    if (line === 'blueprint') {
      ctx.fillStyle = col.accent;
      var cr = Math.max(2, S * 0.0048);
      best.belts.forEach(function (b) { b.segs.forEach(function (s) { [s.p, s.q].forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], cr, 0, TAU); ctx.fill(); }); }); });
    }

    // ---- pegs ----
    var styles = shuffle(rng, ['solid', 'ringed', 'bullseye', 'split']).slice(0, rng() < 0.5 ? 1 : 2);
    var splitAng = rng.range(0, TAU);
    best.pegs.forEach(function (p, i) {
      var st = styles[i % styles.length];
      if (line === 'blueprint') {
        ctx.fillStyle = col.ground; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = col.peg; ctx.lineWidth = Math.max(2, S * 0.0034); ctx.stroke();
        ctx.strokeStyle = col.detail; ctx.lineWidth = Math.max(1, S * 0.0015);
        ctx.beginPath(); ctx.moveTo(p.x - p.r * 1.35, p.y); ctx.lineTo(p.x + p.r * 1.35, p.y); ctx.moveTo(p.x, p.y - p.r * 1.35); ctx.lineTo(p.x, p.y + p.r * 1.35); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.55, 0, TAU); ctx.stroke();
        ctx.fillStyle = col.detail; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, p.r * 0.2), 0, TAU); ctx.fill();
        return;
      }
      if (st === 'solid') {
        ctx.fillStyle = col.peg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        ctx.fillStyle = col.detail; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.2, p.r * 0.16), 0, TAU); ctx.fill();
      } else if (st === 'ringed') {
        ctx.fillStyle = col.detail; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        ctx.fillStyle = col.ground; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.7, 0, TAU); ctx.fill();
        ctx.fillStyle = col.peg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.3, 0, TAU); ctx.fill();
      } else if (st === 'bullseye') {
        [[1, col.peg], [0.76, col.ground], [0.56, col.detail], [0.34, col.ground], [0.17, col.peg]].forEach(function (q) {
          ctx.fillStyle = q[1]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * q[0], 0, TAU); ctx.fill();
        });
      } else {
        ctx.fillStyle = col.peg; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        ctx.fillStyle = col.detail; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.r, splitAng, splitAng + Math.PI); ctx.closePath(); ctx.fill();
      }
    });
    ctx.restore();

    var WRAP_NAME = { hull: 'Taut Hull', ringer: 'Tension Dent', figure8: 'Figure-Eight', nested: 'Nested Bands', pulley: 'Pulley Train' };
    var LINE_NAME = { solid: 'Solid Band', tape: 'Two-Tone Tape', strings: 'Fine Strings', blueprint: 'Blueprint' };
    return {
      pattern: WRAP_NAME[wrap], paletteName: options.paletteName,
      coloursUsed: pal.slice(), density: best.pegs.length, discPercent: null, fallback: fellBack, attempts: attempt,
      traitList: [
        { name: 'Wrap', value: WRAP_NAME[wrap] },
        { name: 'Palette', value: options.paletteName },
        { name: 'Pegs', value: best.pegs.length + ' · ' + (lattice ? 'Lattice' : 'Constellation') },
        { name: 'Line', value: LINE_NAME[line] }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tensionwork'] = {
    id: 'tensionwork', name: 'TENSIONWORK', supportsExternalPalette: true,
    families: [{ id: 'hull', name: 'Taut Hull' }, { id: 'ringer', name: 'Tension Dent' }, { id: 'figure8', name: 'Figure-Eight' },
      { id: 'nested', name: 'Nested Bands' }, { id: 'pulley', name: 'Pulley Train' }],
    traits: { density: true, disc: false }, render: render
  };
})();
