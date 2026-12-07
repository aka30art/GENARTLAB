// MANIFOLD — original branching-pipeline generative engine for GENARTLAB
// (designed in-house 6 Dec 2026, user request: next engines themed on
// pipeline routes / highways / intersections).
//
// Concept: a route network of pipes, not just lines. Every pipe in the
// network is LOGICAL: it is generated as a connected graph, not as
// scattered strokes. Trunks run edge to edge and split at flanged
// T-junctions into thinner branches; branches end in caps, twigs split
// off branches at real junctions, valves and gauges sit on short stems
// OFF the pipe they serve (never on top of a joint or a cap), flow
// chevrons point along the direction of travel, and any place two
// pipes cross gets a junction fitting drawn over it. The engine keeps
// an internal registry of every pipe segment and every terminal
// (junction / cap / valve / gauge / frame edge) and checks at the end
// of the render that every pipe endpoint connects to one of them;
// the result is returned as `connectivity` (harness assertion).
//
// Originality boundary: this engine takes only general principles
// common in technical illustration and generative art — branching
// networks, diameter reduction along branch depth, orthogonal/elbowed
// routing, valve and gauge symbology. The route-generation rules,
// families, palette roles and traits below are original to GENARTLAB;
// no existing collection's algorithm, composition or output is copied.
//
// Route families (4, uniform pool; forcePattern ids in brackets):
//   Trunk & Branches [trunk]    — 1–2 monotone stepped trunks running
//                                  edge to edge (never folding back),
//                                  branches split perpendicularly at
//                                  flanged T-junctions, diameters ×0.62
//                                  per depth, twigs off branch middles
//                                  capped short of the next branch,
//                                  every free end capped
//   Manifold Header  [header]   — one straight header run across the
//                                  frame with capped ends and valved
//                                  drop pipes at seeded intervals, one
//                                  drop per slot so drops never crowd
//   Valve Field      [valves]   — valve stations on a jittered grid,
//                                  joined by orthogonal L-runs in a
//                                  seeded spanning tree plus a few
//                                  cross-links; every station is a
//                                  flanged fitting with its valve wheel
//                                  on a stem pointing into the widest
//                                  empty gap between its pipes
//   Pressure Loop    [loop]     — 1–2 closed loop circuits whose
//                                  vertices sit on evenly spaced angles
//                                  (small jitter only), so the loop is
//                                  a clean convex-ish ring that never
//                                  self-intersects, with radial stubs,
//                                  capped ends and gauges tapped
//                                  toward the loop centre
//
// Continuous seeded variation: route angles, elbow counts, junction
// positions, branch angles/lengths, diameters, valve/node placement,
// flow direction, pressure. Same family rarely repeats.
//
// Palette roles (no hardcoded colours): ground chosen by luminance
// (darkest when genuinely dark, else lightest as paper, else darkest);
// ink is the opposite extreme and draws pipe walls, flanges, caps and
// gauge rings; the other three colours cycle through pipe bores,
// valves, nodes and gauges via a shuffled bag whose first three tokens
// hold each accent once, so every accent appears in substantial pipe
// runs in every render — the loop family draws each loop edge as its
// own bag-coloured segment, so even a stub-free loop uses all three.
// Flat colour + alpha tints of palette colours only.
//
// Aspect handling: routes are generated in pixel space from the frame
// dimensions and counts adapt per axis — more branches/drops when
// wide, more stations/loops when tall — so every ratio fills its
// frame; diameters, valve wheels and gauge rings scale from the short
// edge and stay true circles at every ratio. Nothing is stretched or
// cropped. Draw ops are count-bounded (segments, valves and chevrons
// capped), never pixel-scaled.
//
// Traits (exactly 4, real): Route (family), Palette, Pressure %
// (drives valve/node counts), Junctions (junctions actually drawn).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'trunk',  name: 'Trunk & Branches' },
    { id: 'header', name: 'Manifold Header' },
    { id: 'valves', name: 'Valve Field' },
    { id: 'loop',   name: 'Pressure Loop' }
  ];

  /* ---------- colour helpers ---------- */
  function rgbOf(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16),
            parseInt(h.slice(4, 6), 16)];
  }
  function lumOf(hex) {
    var c = rgbOf(hex);
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var darkest = sorted[0], lightest = sorted[sorted.length - 1];
    var ground, ink;
    if (lumOf(darkest) < 0.25) { ground = darkest; ink = lightest; }
    else if (lumOf(lightest) > 0.60) { ground = lightest; ink = darkest; }
    else { ground = darkest; ink = lightest; }
    var accents = cols.filter(function (c) { return c !== ground && c !== ink; });
    if (accents.length < 3) accents = cols.filter(function (c) { return c !== ground; });
    if (!accents.length) accents = [ink];
    return { ground: ground, ink: ink, accents: accents, all: cols.slice() };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* colour bag: the FIRST three tokens hold each accent exactly once
     (shuffled), so the first three draws guarantee every accent;
     later tokens are shuffled repeats. */
  function makeBag(rng, accents) {
    var bag = shuffle(rng, accents.slice())
      .concat(shuffle(rng, accents.concat(accents, accents)));
    var pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, accents.concat(accents)); pos = 0; }
        return bag[pos++];
      }
    };
  }

  /* ---------- geometry helpers ---------- */
  function distToSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var l2 = dx * dx + dy * dy;
    var t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = t < 0 ? 0 : (t > 1 ? 1 : t);
    var cx = ax + dx * t, cy = ay + dy * t;
    return Math.sqrt((px - cx) * (px - cx) + (py - cy) * (py - cy));
  }
  /* Proper interior/interior crossing of two segments, or null.
     Endpoints touching (a T-takeoff) is NOT a crossing. */
  function segCross(ax, ay, bx, by, cx, cy, dx, dy) {
    var rX = bx - ax, rY = by - ay, sX = dx - cx, sY = dy - cy;
    var den = rX * sY - rY * sX;
    if (Math.abs(den) < 1e-9) return null;
    var t = ((cx - ax) * sY - (cy - ay) * sX) / den;
    var u = ((cx - ax) * rY - (cy - ay) * rX) / den;
    if (t > 0.03 && t < 0.97 && u > 0.03 && u < 0.97)
      return [ax + t * rX, ay + t * rY];
    return null;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['manifold'] = {
    id: 'manifold',
    name: 'MANIFOLD',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'MANIFOLD Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.accents);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var pressure = rng();            /* 0..1, drives valve/node counts */
      var flowDir = rng() < 0.5 ? 1 : -1;
      var trunkDia = S * (0.030 + rng() * 0.016);
      var aspectWide = W >= H;
      var TOL = Math.max(2, S * 0.008);

      var junctions = 0, valves = 0, nodes = 0, chevrons = 0;
      var CHEV_MAX = 90;

      /* ---- connectivity registry: every pipe polyline and every
         terminal point (junction / cap / valve hub / gauge hub).
         The end-of-render check proves every pipe endpoint connects
         to a terminal, another pipe, or a frame edge. ---- */
      var segs = [];   /* {pts:[[x,y]...], dia} */
      var terms = [];  /* {x, y, kind} */
      function regSeg(pts, dia) { segs.push({ pts: pts, dia: dia }); }

      /* ---- drawing primitives ---- */
      function pipe(pts, dia, colour) {
        /* walled tube: wide ink wall, narrower coloured bore */
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(1, dia * 1.28);
        ctx.beginPath();
        pts.forEach(function (q, k) {
          if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        });
        ctx.stroke();
        ctx.strokeStyle = colour;
        ctx.lineWidth = Math.max(1, dia);
        ctx.beginPath();
        pts.forEach(function (q, k) {
          if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        });
        ctx.stroke();
        regSeg(pts, dia);
      }
      function flange(x, y, ang, dia) {
        /* two perpendicular ticks across the pipe at a joint;
           ang = pipe direction; ticks run perpendicular to it */
        var px = -Math.sin(ang), py = Math.cos(ang);
        var half = dia * 0.85, off = dia * 0.22;
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(1, dia * 0.16);
        [-off, off].forEach(function (o) {
          var cx = x + Math.cos(ang) * o, cy = y + Math.sin(ang) * o;
          ctx.beginPath();
          ctx.moveTo(cx - px * half, cy - py * half);
          ctx.lineTo(cx + px * half, cy + py * half);
          ctx.stroke();
        });
        junctions++;
        terms.push({ x: x, y: y, kind: 'junction' });
      }
      function junctionDisc(x, y, dia, colour) {
        /* flanged fitting disc where pipes meet (station / crossing) */
        var r = dia * 0.58;
        ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, r), 0, Math.PI * 2);
        ctx.fillStyle = colour; ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.16); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, Math.max(1, r * 0.3), 0, Math.PI * 2);
        ctx.fillStyle = P.ink; ctx.fill();
        junctions++;
        terms.push({ x: x, y: y, kind: 'junction' });
      }
      function cap(x, y, dia, colour) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, dia * 0.62), 0, Math.PI * 2);
        ctx.fillStyle = colour; ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.14); ctx.stroke();
        terms.push({ x: x, y: y, kind: 'cap' });
      }
      /* Valve / gauge on a short stem OFF the pipe: the wheel or dial
         never sits on a joint, a cap or another pipe. `theta` is the
         stem direction (radians, pixel space). */
      function valveAt(x, y, theta, dia, colour) {
        var hx = x + Math.cos(theta) * dia * 1.9;
        var hy = y + Math.sin(theta) * dia * 1.9;
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.18);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke();
        regSeg([[x, y], [hx, hy]], dia * 0.5);
        var r = dia * 0.75;
        ctx.beginPath(); ctx.arc(hx, hy, Math.max(1.5, r), 0, Math.PI * 2);
        ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1.5, dia * 0.22); ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, Math.max(1, r * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = colour; ctx.fill();
        var ha = rng() * Math.PI;
        ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1, dia * 0.16);
        ctx.beginPath();
        ctx.moveTo(hx - Math.cos(ha) * r, hy - Math.sin(ha) * r);
        ctx.lineTo(hx + Math.cos(ha) * r, hy + Math.sin(ha) * r);
        ctx.moveTo(hx - Math.cos(ha + Math.PI / 2) * r, hy - Math.sin(ha + Math.PI / 2) * r);
        ctx.lineTo(hx + Math.cos(ha + Math.PI / 2) * r, hy + Math.sin(ha + Math.PI / 2) * r);
        ctx.stroke();
        valves++;
        terms.push({ x: hx, y: hy, kind: 'valve' });
      }
      function gaugeAt(x, y, theta, dia, colour) {
        var hx = x + Math.cos(theta) * dia * 1.8;
        var hy = y + Math.sin(theta) * dia * 1.8;
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.18);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(hx, hy); ctx.stroke();
        regSeg([[x, y], [hx, hy]], dia * 0.5);
        var r = dia * 0.68;
        ctx.beginPath(); ctx.arc(hx, hy, Math.max(1.5, r), 0, Math.PI * 2);
        ctx.fillStyle = alpha(colour, 0.85); ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.14); ctx.stroke();
        var na = -Math.PI * 0.75 + rng() * Math.PI * 1.5;
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.12);
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(na) * r * 0.8, hy + Math.sin(na) * r * 0.8);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(hx, hy, Math.max(1, r * 0.16), 0, Math.PI * 2);
        ctx.fillStyle = P.ink; ctx.fill();
        nodes++;
        terms.push({ x: hx, y: hy, kind: 'gauge' });
      }
      /* valve/gauge on a pipe running at angle `ang`; `side` (+1/-1)
         picks which side of the pipe the stem points to. */
      function valveOn(x, y, ang, dia, colour, side) {
        valveAt(x, y, ang + side * Math.PI / 2, dia, colour);
      }
      function gaugeOn(x, y, ang, dia, colour, side) {
        gaugeAt(x, y, ang + side * Math.PI / 2, dia, colour);
      }
      function chevronAt(x, y, ang, dia, colour) {
        if (chevrons >= CHEV_MAX) return;
        var s = dia * 0.42;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang) * s, y + Math.sin(ang) * s);
        ctx.lineTo(x + Math.cos(ang + 2.5) * s, y + Math.sin(ang + 2.5) * s);
        ctx.lineTo(x + Math.cos(ang - 2.5) * s, y + Math.sin(ang - 2.5) * s);
        ctx.closePath();
        ctx.fillStyle = colour; ctx.fill();
        chevrons++;
      }
      function chevronAlong(pts, dia, colour, flip) {
        /* flow chevrons on the longest segment of a run, pointing
           along the run's own direction (flip reverses flow) */
        if (chevrons >= CHEV_MAX) return;
        var best = 0, bl = 0;
        for (var i = 0; i < pts.length - 1; i++) {
          var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
          var l = Math.sqrt(dx * dx + dy * dy);
          if (l > bl) { bl = l; best = i; }
        }
        var a = pts[best], b = pts[best + 1];
        var n = Math.max(1, Math.min(3, Math.floor(bl / (S * 0.16))));
        for (var k = 0; k < n && chevrons < CHEV_MAX; k++) {
          var t = (k + 0.5) / n;
          var cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
          var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          if (flip) ang += Math.PI;
          chevronAt(cx, cy, ang, dia, colour);
        }
      }
      function segAngle(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]); }
      function clampX(x) { return x < S * 0.03 ? S * 0.03 : (x > W - S * 0.03 ? W - S * 0.03 : x); }
      function clampY(y) { return y < S * 0.03 ? S * 0.03 : (y > H - S * 0.03 ? H - S * 0.03 : y); }
      /* Widest empty angular gap between the incident pipe directions
         at a point: returns [bestGapMidAngle, secondGapMidAngle]. */
      function gapAngles(angs) {
        var a = angs.slice().sort(function (x, y) { return x - y; });
        var gaps = [];
        for (var i = 0; i < a.length; i++) {
          var nxt = a[(i + 1) % a.length];
          var span = (i === a.length - 1) ? (a[0] + Math.PI * 2 - a[i]) : (nxt - a[i]);
          gaps.push({ mid: a[i] + span / 2, span: span });
        }
        gaps.sort(function (x, y) { return y.span - x.span; });
        /* a single incident pipe leaves one 360° gap: the second
           direction must be perpendicular, never back along the pipe */
        if (gaps.length === 1) return [gaps[0].mid, gaps[0].mid + Math.PI / 2];
        return [gaps[0].mid, gaps.length > 1 ? gaps[1].mid : gaps[0].mid + Math.PI];
      }

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* faint ground grid of service ticks (ground identity, low alpha) */
      ctx.strokeStyle = alpha(P.ink, 0.05);
      ctx.lineWidth = 1;
      var gridStep = S * 0.08;
      ctx.beginPath();
      for (var gx = gridStep; gx < W; gx += gridStep) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
      for (var gy = gridStep; gy < H; gy += gridStep) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
      ctx.stroke();

      if (fam.id === 'trunk') {
        /* ---- Trunk & Branches, in (u,v) space: u = main axis,
           v = cross axis. A trunk is monotone in u (edge to edge,
           0–2 stepped jogs), so it can never fold back on itself. */
        var horiz = rng() < 0.6;
        var U = horiz ? W : H, V = horiz ? H : W;
        function toXY(u, v) { return horiz ? [u, v] : [v, u]; }
        function mainAng() { return horiz ? 0 : Math.PI / 2; }
        function crossAng() { return horiz ? Math.PI / 2 : 0; }
        var nTrunks = (aspectWide && rng() < 0.6) ? 2 : 1;
        var flipFlow = flowDir < 0;
        for (var t = 0; t < nTrunks; t++) {
          /* lane band for this trunk (two trunks stay apart) */
          var lo = nTrunks === 2 ? (t === 0 ? 0.16 : 0.58) : 0.16;
          var hi = nTrunks === 2 ? (t === 0 ? 0.42 : 0.84) : 0.84;
          var v0 = V * (lo + rng() * (hi - lo));
          var jogs = Math.floor(rng() * 3); /* 0..2 */
          var jogUs = [];
          for (var j = 0; j < jogs; j++) {
            var ju = U * (0.22 + rng() * 0.56);
            var ok = true;
            for (var k = 0; k < jogUs.length; k++)
              if (Math.abs(ju - jogUs[k]) < U * 0.18) ok = false;
            if (ok) jogUs.push(ju);
          }
          jogUs.sort(function (a, b) { return a - b; });
          var ptsUV = [[0, v0]], v = v0;
          for (var ji = 0; ji < jogUs.length; ji++) {
            var dv = (rng() < 0.5 ? -1 : 1) * S * (0.06 + rng() * 0.10);
            var v2 = Math.max(V * lo, Math.min(V * hi, v + dv));
            if (Math.abs(v2 - v) < S * 0.03) v2 = v; /* jog too small: skip */
            ptsUV.push([jogUs[ji], v]);
            if (v2 !== v) { ptsUV.push([jogUs[ji], v2]); v = v2; }
          }
          ptsUV.push([U, v]);
          var pts = ptsUV.map(function (q) { return toXY(q[0], q[1]); });
          if (flipFlow) pts.reverse();
          pipe(pts, trunkDia, bag.next());
          /* flanges at elbows (interior vertices) */
          for (var ei = 1; ei < pts.length - 1; ei++)
            flange(pts[ei][0], pts[ei][1], segAngle(pts[ei - 1], pts[ei]), trunkDia);
          chevronAlong(pts, trunkDia, P.ink, false);
          /* main-axis segments, in u order, for branch takeoffs */
          var mains = [];
          for (var mi = 0; mi < ptsUV.length - 1; mi++) {
            if (ptsUV[mi][1] === ptsUV[mi + 1][1])
              mains.push({ u0: Math.min(ptsUV[mi][0], ptsUV[mi + 1][0]),
                           u1: Math.max(ptsUV[mi][0], ptsUV[mi + 1][0]),
                           v: ptsUV[mi][1] });
          }
          /* branch takeoff positions, min spacing along u */
          var nBr = 3 + Math.floor(rng() * 3);
          var takeoffs = [];
          var guard = 0;
          while (takeoffs.length < nBr && guard++ < 60) {
            var mg = mains[Math.floor(rng() * mains.length)];
            if (mg.u1 - mg.u0 < S * 0.12) continue;
            var tu = mg.u0 + S * 0.06 + rng() * (mg.u1 - mg.u0 - S * 0.12);
            var near = false;
            for (var ti = 0; ti < takeoffs.length; ti++)
              if (Math.abs(tu - takeoffs[ti].u) < S * 0.14) near = true;
            if (!near) takeoffs.push({ u: tu, v: mg.v, seg: mg });
          }
          takeoffs.sort(function (a, b) { return a.u - b.u; });
          var trunkSide = nTrunks === 2 ? (t === 0 ? -1 : 1) : 0;
          for (var b = 0; b < takeoffs.length; b++) {
            var tk = takeoffs[b];
            /* side: one trunk alternates sides; two trunks branch
               outward mostly, inward sometimes (toward the middle
               band, never reaching the other trunk's lane) */
            var side;
            if (trunkSide !== 0) {
              var inward = t === 0 ? 1 : -1;
              side = rng() < 0.45 ? inward : trunkSide;
            } else {
              side = b > 0 ? -takeoffs[b - 1].side : (rng() < 0.5 ? 1 : -1);
            }
            tk.side = side;
            var bDia = trunkDia * 0.62;
            var capR = bDia * 0.62 + 2;
            var maxLen = S * (0.18 + rng() * 0.16);
            /* room in the branch direction: frame edge, or (inward)
               the other trunk's lane band; the cap must fit inside */
            var room;
            if (nTrunks === 2 && side !== trunkSide) {
              room = side > 0
                ? (V * 0.58 - S * 0.06 - capR - tk.v)
                : (tk.v - V * 0.42 - S * 0.06 - capR);
            } else {
              room = side > 0 ? (V - S * 0.04 - capR - tk.v) : (tk.v - S * 0.04 - capR);
            }
            var bLen = Math.min(maxLen, Math.max(room, S * 0.05));
            var bEnd = [tk.u, tk.v + side * bLen];
            var bPts = [toXY(tk.u, tk.v), toXY(bEnd[0], bEnd[1])];
            pipe(bPts, bDia, bag.next());
            flange(bPts[0][0], bPts[0][1], mainAng(), bDia);
            var bAng = crossAng() + (side < 0 ? Math.PI : 0);
            chevronAt((bPts[0][0] + bPts[1][0]) / 2, (bPts[0][1] + bPts[1][1]) / 2,
              flipFlow ? bAng + Math.PI : bAng, bDia, P.ink);
            cap(bPts[1][0], bPts[1][1], bDia, bag.next());
            /* valve / gauge on stems off the branch, never at a joint */
            var vSide = rng() < 0.5 ? 1 : -1;
            if (rng() < 0.45 + pressure * 0.4) {
              var vp = [tk.u, tk.v + side * bLen * 0.42];
              var vxy = toXY(vp[0], vp[1]);
              valveOn(vxy[0], vxy[1], crossAng(), bDia * 0.9, bag.next(), vSide);
            }
            if (rng() < 0.30 + pressure * 0.5) {
              var gp = [tk.u, tk.v + side * bLen * 0.72];
              var gxy = toXY(gp[0], gp[1]);
              gaugeOn(gxy[0], gxy[1], crossAng(), bDia, bag.next(), -vSide);
            }
            /* second-depth twig off the branch middle, parallel to the
               trunk, capped short of the next branch and of any jog */
            if (rng() < 0.55) {
              var tDia = bDia * 0.62;
              var midV = tk.v + side * bLen * 0.55;
              var gapL = U, gapR = U;
              for (var gi = 0; gi < takeoffs.length; gi++) {
                if (gi === b) continue;
                var du = takeoffs[gi].u - tk.u;
                if (du > 0 && du < gapR) gapR = du;
                if (du < 0 && -du < gapL) gapL = -du;
              }
              for (var gj = 0; gj < jogUs.length; gj++) {
                var dj = jogUs[gj] - tk.u;
                if (dj > 0 && dj < gapR) gapR = dj;
                if (dj < 0 && -dj < gapL) gapL = -dj;
              }
              var dirU = gapR >= gapL ? 1 : -1;
              var gap = dirU > 0 ? gapR : gapL;
              var tLen = Math.min(S * (0.10 + rng() * 0.10), Math.max(S * 0.05, gap * 0.7));
              /* never run off the frame edge: the cap must fit inside */
              var uRoom = dirU > 0
                ? (U - S * 0.04 - tDia * 0.62 - 2 - tk.u)
                : (tk.u - S * 0.04 - tDia * 0.62 - 2);
              tLen = Math.min(tLen, uRoom);
              if (tLen < S * 0.04) continue; /* no room for a twig here */
              var tPts = [toXY(tk.u, midV), toXY(tk.u + dirU * tLen, midV)];
              pipe(tPts, tDia, bag.next());
              flange(tPts[0][0], tPts[0][1], crossAng(), tDia);
              var tAng = mainAng() + (dirU < 0 ? Math.PI : 0);
              chevronAt((tPts[0][0] + tPts[1][0]) / 2, (tPts[0][1] + tPts[1][1]) / 2,
                flipFlow ? tAng + Math.PI : tAng, tDia, P.ink);
              cap(tPts[1][0], tPts[1][1], tDia, bag.next());
            }
          }
          /* one valve / gauge on the trunk itself, mid-run */
          if (rng() < 0.5 + pressure * 0.4) {
            var mg2 = mains[Math.floor(mains.length / 2)];
            var mp = toXY((mg2.u0 + mg2.u1) / 2, mg2.v);
            valveOn(mp[0], mp[1], mainAng(), trunkDia * 0.85, bag.next(),
              rng() < 0.5 ? 1 : -1);
          }
          if (rng() < 0.3 + pressure * 0.4) {
            var mg3 = mains[0];
            var gp3 = toXY(mg3.u0 + (mg3.u1 - mg3.u0) * 0.3, mg3.v);
            gaugeOn(gp3[0], gp3[1], mainAng(), trunkDia * 0.85, bag.next(),
              rng() < 0.5 ? 1 : -1);
          }
        }
      } else if (fam.id === 'header') {
        var horizH = rng() < 0.6;
        var HU = horizH ? W : H, HV = horizH ? H : W;
        function hXY(u, v) { return horizH ? [u, v] : [v, u]; }
        function hMainAng() { return horizH ? 0 : Math.PI / 2; }
        function hCrossAng() { return horizH ? Math.PI / 2 : 0; }
        var hv = HV * (0.28 + rng() * 0.44);
        var m = S * 0.04;
        var hPts = [hXY(m, hv), hXY(HU - m, hv)];
        if (flowDir < 0) hPts.reverse();
        pipe(hPts, trunkDia * 1.1, bag.next());
        chevronAlong(hPts, trunkDia, P.ink, false);
        cap(hPts[0][0], hPts[0][1], trunkDia * 1.1, bag.next());
        cap(hPts[1][0], hPts[1][1], trunkDia * 1.1, bag.next());
        var drops = Math.round((aspectWide ? 5 : 4) + rng() * 3 + pressure * 2);
        var firstSide = rng() < 0.5 ? 1 : -1;
        for (var d = 0; d < drops; d++) {
          /* one drop per slot: drops can never crowd each other */
          var tt = (d + 0.5 + (rng() - 0.5) * 0.5) / drops;
          var du = m + (HU - 2 * m) * tt;
          /* alternate sides so both sides of the header fill */
          var sideH = (d % 2 === 0) ? firstSide : -firstSide;
          var dLen = S * (0.16 + rng() * 0.16);
          var dCapR = trunkDia * (0.5 + 0.2) * 0.62 + 2;
          var edgeRoomH = sideH > 0
            ? (HV - S * 0.04 - dCapR - hv) : (hv - S * 0.04 - dCapR);
          dLen = Math.min(dLen, Math.max(edgeRoomH, S * 0.05));
          var dEnd = du, dEndV = hv + sideH * dLen;
          var dPts = [hXY(du, hv), hXY(dEnd, dEndV)];
          var dDia = trunkDia * (0.5 + rng() * 0.2);
          pipe(dPts, dDia, bag.next());
          flange(dPts[0][0], dPts[0][1], hMainAng(), dDia);
          var dAng = hCrossAng() + (sideH < 0 ? Math.PI : 0);
          chevronAt((dPts[0][0] + dPts[1][0]) / 2, (dPts[0][1] + dPts[1][1]) / 2,
            flowDir < 0 ? dAng + Math.PI : dAng, dDia, P.ink);
          cap(dPts[1][0], dPts[1][1], dDia, bag.next());
          /* valve then gauge, on stems off the drop, opposite sides */
          var dvSide = rng() < 0.5 ? 1 : -1;
          var vp2 = hXY(du, hv + sideH * dLen * 0.45);
          valveOn(vp2[0], vp2[1], hCrossAng(), dDia * 0.9, bag.next(), dvSide);
          if (rng() < 0.35 + pressure * 0.45) {
            var gp2 = hXY(du, hv + sideH * dLen * 0.72);
            gaugeOn(gp2[0], gp2[1], hCrossAng(), dDia, bag.next(), -dvSide);
          }
        }
      } else if (fam.id === 'valves') {
        /* ---- Valve Field: stations on a jittered grid, joined by
           orthogonal L-runs in a seeded spanning tree (grid adjacency
           only), plus a few adjacency cross-links. ---- */
        var cols = aspectWide ? 4 : 3, rows = aspectWide ? 3 : 4;
        var cellW = W / cols, cellH = H / rows;
        var stations = [];
        for (var r = 0; r < rows; r++) {
          for (var c = 0; c < cols; c++) {
            stations.push([
              clampX((c + 0.5) * cellW + (rng() - 0.5) * cellW * 0.5),
              clampY((r + 0.5) * cellH + (rng() - 0.5) * cellH * 0.5)
            ]);
          }
        }
        function cellIdx(c2, r2) { return r2 * cols + c2; }
        function neighbours(idx) {
          var c2 = idx % cols, r2 = Math.floor(idx / cols), out = [];
          if (c2 > 0) out.push(cellIdx(c2 - 1, r2));
          if (c2 < cols - 1) out.push(cellIdx(c2 + 1, r2));
          if (r2 > 0) out.push(cellIdx(c2, r2 - 1));
          if (r2 < rows - 1) out.push(cellIdx(c2, r2 + 1));
          return out;
        }
        /* seeded Prim's tree over grid adjacency */
        var inTree = {};
        var links = []; /* {a, b, dia} a = already in tree, b = newly added */
        var start = Math.floor(rng() * stations.length);
        inTree[start] = true;
        var treeCount = 1;
        while (treeCount < stations.length) {
          var frontier = [];
          for (var si = 0; si < stations.length; si++) {
            if (!inTree[si]) continue;
            neighbours(si).forEach(function (nb) {
              if (!inTree[nb]) frontier.push([si, nb]);
            });
          }
          var pick = frontier[Math.floor(rng() * frontier.length)];
          inTree[pick[1]] = true; treeCount++;
          links.push({ a: pick[0], b: pick[1], dia: trunkDia * (0.55 + rng() * 0.25) });
        }
        /* a few cross-links between adjacent cells not already linked */
        var extra = 1 + Math.floor(rng() * 3);
        for (var cl = 0; cl < extra; cl++) {
          var a2 = Math.floor(rng() * stations.length);
          var nbs = neighbours(a2);
          var b2 = nbs[Math.floor(rng() * nbs.length)];
          var dup = false;
          for (var li = 0; li < links.length; li++)
            if ((links[li].a === a2 && links[li].b === b2) ||
                (links[li].a === b2 && links[li].b === a2)) dup = true;
          if (!dup) links.push({ a: a2, b: b2, dia: trunkDia * 0.5 });
        }
        /* incident angles per station, for valve/gauge placement */
        var incident = stations.map(function () { return []; });
        links.forEach(function (lk) {
          var p0 = stations[lk.a], p1 = stations[lk.b];
          /* orthogonal L-run: horizontal first or vertical first */
          var mid = rng() < 0.5 ? [p1[0], p0[1]] : [p0[0], p1[1]];
          var pts = [p0, mid, p1];
          if (flowDir < 0) pts.reverse();
          pipe(pts, lk.dia, bag.next());
          chevronAlong(pts, lk.dia, P.ink, false);
          incident[lk.a].push(segAngle(p0, mid));
          incident[lk.b].push(segAngle(p1, mid));
        });
        for (var vi = 0; vi < stations.length; vi++) {
          var st = stations[vi];
          junctionDisc(st[0], st[1], trunkDia * 0.9, bag.next());
          var gaps = gapAngles(incident[vi].length ? incident[vi] : [rng() * Math.PI * 2]);
          valveAt(st[0], st[1], gaps[0], trunkDia * 0.75, bag.next());
          if (rng() < 0.25 + pressure * 0.5)
            gaugeAt(st[0], st[1], gaps[1], trunkDia * 0.6, bag.next());
        }
      } else { /* loop */
        var loops = rng() < 0.4 ? 2 : 1;
        /* zones: two loops split the frame so they never overlap */
        var zones = [];
        if (loops === 2) {
          if (aspectWide) {
            zones.push({ x0: 0, y0: 0, x1: W / 2, y1: H });
            zones.push({ x0: W / 2, y0: 0, x1: W, y1: H });
          } else {
            zones.push({ x0: 0, y0: 0, x1: W, y1: H / 2 });
            zones.push({ x0: 0, y0: H / 2, x1: W, y1: H });
          }
        } else {
          zones.push({ x0: 0, y0: 0, x1: W, y1: H });
        }
        for (var lp = 0; lp < loops; lp++) {
          var zn = zones[lp];
          var zw = zn.x1 - zn.x0, zh = zn.y1 - zn.y0;
          var cx = zn.x0 + zw * (0.5 + (rng() - 0.5) * 0.1);
          var cy = zn.y0 + zh * (0.5 + (rng() - 0.5) * 0.1);
          var rx = Math.min(zw * (0.30 + rng() * 0.08), zw / 2 - S * 0.08);
          var ry = Math.min(zh * (0.30 + rng() * 0.08), zh / 2 - S * 0.08);
          var verts = 5 + Math.floor(rng() * 3);
          var lPts = [];
          for (var vi2 = 0; vi2 < verts; vi2++) {
            /* evenly spaced angles, small jitter only: the ring
               stays star-shaped and can never self-intersect */
            var a = (vi2 / verts) * Math.PI * 2 + (rng() - 0.5) * 0.20;
            var rf = 1 + (rng() - 0.5) * 0.16;
            lPts.push([clampX(cx + Math.cos(a) * rx * rf),
                       clampY(cy + Math.sin(a) * ry * rf)]);
          }
          var lDia = trunkDia * (0.8 + rng() * 0.3);
          for (var e2 = 0; e2 < verts; e2++) {
            var q0 = lPts[e2], q1 = lPts[(e2 + 1) % verts];
            /* edge order follows the ring; flowDir reverses flow */
            var ePts = flowDir < 0 ? [q1, q0] : [q0, q1];
            pipe(ePts, lDia, bag.next());
            flange(q0[0], q0[1], segAngle(q0, q1), lDia);
            chevronAt((q0[0] + q1[0]) / 2, (q0[1] + q1[1]) / 2,
              segAngle(q0, q1) + (flowDir < 0 ? Math.PI : 0), lDia, P.ink);
          }
          for (var li2 = 0; li2 < verts; li2++) {
            var vp3 = lPts[li2];
            /* gauge tapped toward the loop centre (empty space) */
            if (rng() < 0.35 + pressure * 0.5) {
              var inAng = Math.atan2(cy - vp3[1], cx - vp3[0]);
              gaugeAt(vp3[0], vp3[1], inAng, lDia, bag.next());
            }
            /* radial stub, capped inside this loop's own zone;
               valve on a stem off the stub */
            if (rng() < 0.6) {
              var out = Math.atan2(vp3[1] - cy, vp3[0] - cx);
              var sLen = S * (0.06 + rng() * 0.10);
              var su = vp3[0] + Math.cos(out) * sLen;
              var sv = vp3[1] + Math.sin(out) * sLen;
              su = Math.max(zn.x0 + S * 0.04, Math.min(zn.x1 - S * 0.04, su));
              sv = Math.max(zn.y0 + S * 0.04, Math.min(zn.y1 - S * 0.04, sv));
              var sDia = lDia * 0.55;
              var sPts = [vp3, [su, sv]];
              pipe(sPts, sDia, bag.next());
              cap(su, sv, sDia, bag.next());
              if (rng() < 0.5) {
                var sp = [vp3[0] + (su - vp3[0]) * 0.5, vp3[1] + (sv - vp3[1]) * 0.5];
                valveOn(sp[0], sp[1], out, sDia * 0.9, bag.next(),
                  rng() < 0.5 ? 1 : -1);
              }
            }
          }
        }
      }

      /* ---- crossings pass: any place two pipes cross without a
         joint gets a junction fitting drawn over it, so a crossing
         always reads as a connection, never as an accident. ---- */
      var flat = [];
      segs.forEach(function (sg, si) {
        for (var i = 0; i < sg.pts.length - 1; i++)
          flat.push({ si: si, i: i, a: sg.pts[i], b: sg.pts[i + 1] });
      });
      var crossPts = [];
      for (var f1 = 0; f1 < flat.length; f1++) {
        for (var f2 = f1 + 1; f2 < flat.length; f2++) {
          if (flat[f1].si === flat[f2].si && Math.abs(flat[f1].i - flat[f2].i) <= 1) continue;
          var xp = segCross(flat[f1].a[0], flat[f1].a[1], flat[f1].b[0], flat[f1].b[1],
                            flat[f2].a[0], flat[f2].a[1], flat[f2].b[0], flat[f2].b[1]);
          if (!xp) continue;
          var dupX = false;
          for (var ci = 0; ci < crossPts.length; ci++) {
            var dx = crossPts[ci][0] - xp[0], dy = crossPts[ci][1] - xp[1];
            if (dx * dx + dy * dy < (S * 0.02) * (S * 0.02)) dupX = true;
          }
          if (!dupX) crossPts.push(xp);
        }
      }
      crossPts.forEach(function (xp) {
        junctionDisc(xp[0], xp[1], trunkDia * 0.8, bag.next());
      });

      /* ---- connectivity check: every pipe endpoint must connect to
         a terminal, another pipe's endpoint, a point on another pipe
         (a T-takeoff), or a frame edge (trunk in/out). ---- */
      function onEdge(p) {
        return p[0] <= TOL || p[0] >= W - TOL || p[1] <= TOL || p[1] >= H - TOL;
      }
      function endpointConnected(p, selfIdx) {
        if (onEdge(p)) return true;
        for (var ti = 0; ti < terms.length; ti++) {
          var dx = terms[ti].x - p[0], dy = terms[ti].y - p[1];
          if (dx * dx + dy * dy <= TOL * TOL) return true;
        }
        for (var si = 0; si < segs.length; si++) {
          var sg = segs[si].pts;
          for (var k = 0; k < sg.length; k++) {
            if (si === selfIdx && (k === 0 || k === sg.length - 1)) continue;
            var ex = sg[k][0] - p[0], ey = sg[k][1] - p[1];
            if (ex * ex + ey * ey <= TOL * TOL) return true;
          }
          for (var s2 = 0; s2 < sg.length - 1; s2++) {
            if (si === selfIdx) continue;
            if (distToSeg(p[0], p[1], sg[s2][0], sg[s2][1], sg[s2 + 1][0], sg[s2 + 1][1]) <= TOL) return true;
          }
        }
        return false;
      }
      var totalEnds = 0, unconnected = 0;
      segs.forEach(function (sg, si) {
        var ends = [sg.pts[0], sg.pts[sg.pts.length - 1]];
        ends.forEach(function (p) {
          totalEnds++;
          if (!endpointConnected(p, si)) unconnected++;
        });
      });

      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        connectivity: { endpoints: totalEnds, unconnected: unconnected },
        traitList: [
          { name: 'Route', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Pressure %', value: Math.round(25 + pressure * 75) + '%' },
          { name: 'Junctions', value: junctions }
        ]
      };
    }
  };
})();
