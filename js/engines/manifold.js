// MANIFOLD — original branching-pipeline generative engine for GENARTLAB
// (designed in-house 6 Dec 2026, user request: next engines themed on
// pipeline routes / highways / intersections).
//
// Concept: a route network of pipes, not just lines. Trunk runs cross
// the frame and split at flanged junctions into thinner branches;
// manifolds distribute flow through valved drops; valves, pressure
// nodes and gauges punctuate the network; chevrons show flow
// direction. Pipes are drawn as walled tubes (wide ink wall stroke,
// narrower coloured bore stroke) with flange ticks at every joint,
// capped ends and valve wheels, so the network reads as built
// infrastructure rather than a line drawing.
//
// Originality boundary: this engine takes only general principles
// common in technical illustration and generative art — branching
// networks, diameter reduction along branch depth, orthogonal/elbowed
// routing, valve and gauge symbology. The route-generation rules,
// families, palette roles and traits below are original to GENARTLAB;
// no existing collection's algorithm, composition or output is copied.
//
// Route families (4, uniform pool; forcePattern ids in brackets):
//   Trunk & Branches [trunk]    — 1–2 trunk runs edge to edge, branches
//                                  split at junctions, diameters shrink
//                                  with branch depth (max depth 2)
//   Manifold Header  [header]   — one header run across the frame with
//                                  valved drop pipes at seeded intervals
//   Valve Field      [valves]   — scattered valve stations joined by
//                                  elbowed runs in a seeded chain with
//                                  a few cross-links
//   Pressure Loop    [loop]     — 1–2 closed loop circuits, each edge
//                                  its own coloured segment, with radial
//                                  stubs and pressure nodes at vertices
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

      var junctions = 0, valves = 0, nodes = 0, chevrons = 0;
      var CHEV_MAX = 90;

      /* ---- points are [px, py]; angles are pixel-space radians ---- */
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
      }
      function cap(x, y, dia, colour) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, dia * 0.62), 0, Math.PI * 2);
        ctx.fillStyle = colour; ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.14); ctx.stroke();
      }
      function valve(x, y, dia, colour) {
        /* valve wheel: ring + hub + cross handle */
        var r = dia * 0.95;
        ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, r), 0, Math.PI * 2);
        ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1.5, dia * 0.22); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, Math.max(1, r * 0.28), 0, Math.PI * 2);
        ctx.fillStyle = colour; ctx.fill();
        var ha = rng() * Math.PI;
        ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1, dia * 0.16);
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(ha) * r, y - Math.sin(ha) * r);
        ctx.lineTo(x + Math.cos(ha) * r, y + Math.sin(ha) * r);
        ctx.moveTo(x - Math.cos(ha + Math.PI / 2) * r, y - Math.sin(ha + Math.PI / 2) * r);
        ctx.lineTo(x + Math.cos(ha + Math.PI / 2) * r, y + Math.sin(ha + Math.PI / 2) * r);
        ctx.stroke();
        valves++;
      }
      function gauge(x, y, dia, colour) {
        /* pressure node: filled disc, ring, needle, hub */
        var r = dia * 0.8;
        ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, r), 0, Math.PI * 2);
        ctx.fillStyle = alpha(colour, 0.85); ctx.fill();
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.14); ctx.stroke();
        var na = -Math.PI * 0.75 + rng() * Math.PI * 1.5;
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, dia * 0.12);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(na) * r * 0.8, y + Math.sin(na) * r * 0.8);
        ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, Math.max(1, r * 0.16), 0, Math.PI * 2);
        ctx.fillStyle = P.ink; ctx.fill();
        nodes++;
      }
      function chevronAlong(pts, dia, colour) {
        /* flow chevrons on the longest segment of a run */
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
          if (flowDir < 0) ang += Math.PI;
          var s = dia * 0.42;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * s, cy + Math.sin(ang) * s);
          ctx.lineTo(cx + Math.cos(ang + 2.5) * s, cy + Math.sin(ang + 2.5) * s);
          ctx.lineTo(cx + Math.cos(ang - 2.5) * s, cy + Math.sin(ang - 2.5) * s);
          ctx.closePath();
          ctx.fillStyle = colour; ctx.fill();
          chevrons++;
        }
      }
      function segAngle(p, q) { return Math.atan2(q[1] - p[1], q[0] - p[0]); }
      function clampX(x) { return x < S * 0.03 ? S * 0.03 : (x > W - S * 0.03 ? W - S * 0.03 : x); }
      function clampY(y) { return y < S * 0.03 ? S * 0.03 : (y > H - S * 0.03 ? H - S * 0.03 : y); }
      /* elbowed polyline from a start point, seeded headings, px space */
      function elbowRun(x0, y0, heading, len, elbows) {
        var pts = [[x0, y0]], x = x0, y = y0, h = heading;
        var stepLen = len / (elbows + 1);
        for (var e = 0; e <= elbows; e++) {
          if (e < elbows) h += (rng() < 0.5 ? -1 : 1) * (Math.PI / 4 + rng() * Math.PI / 4);
          var nx = clampX(x + Math.cos(h) * stepLen);
          var ny = clampY(y + Math.sin(h) * stepLen);
          pts.push([nx, ny]);
          x = nx; y = ny;
        }
        return pts;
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
        var trunks = aspectWide ? 2 : 1;
        if (rng() < 0.3) trunks = 1;
        for (var t = 0; t < trunks; t++) {
          var horiz = rng() < 0.6;
          var sx = horiz ? S * 0.03 : (W * 0.08 + rng() * W * 0.84);
          var sy = horiz ? (H * 0.15 + rng() * H * 0.7) : S * 0.03;
          var head = horiz ? (rng() < 0.5 ? 0 : Math.PI) : (rng() < 0.5 ? Math.PI / 2 : -Math.PI / 2);
          var runLen = (horiz ? W : H) * (0.85 + rng() * 0.12);
          var pts = elbowRun(sx, sy, head, runLen, 2 + Math.floor(rng() * 2));
          pipe(pts, trunkDia, bag.next());
          for (var pi = 1; pi < pts.length - 1; pi++)
            flange(pts[pi][0], pts[pi][1], segAngle(pts[pi - 1], pts[pi + 1]), trunkDia);
          chevronAlong(pts, trunkDia, P.ink);
          /* branches off interior joints */
          var nBr = 2 + Math.floor(rng() * 3);
          for (var b = 0; b < nBr; b++) {
            var jp = pts[1 + Math.floor(rng() * (pts.length - 2))];
            var baseAng = segAngle(pts[0], pts[pts.length - 1]);
            var bAng = baseAng + (rng() < 0.5 ? -1 : 1) * (Math.PI / 5 + rng() * Math.PI / 3);
            var bPts = elbowRun(jp[0], jp[1], bAng, S * (0.25 + rng() * 0.3), 1);
            var bDia = trunkDia * 0.62;
            pipe(bPts, bDia, bag.next());
            flange(jp[0], jp[1], bAng, bDia);
            cap(bPts[bPts.length - 1][0], bPts[bPts.length - 1][1], bDia, bag.next());
            if (rng() < 0.45 + pressure * 0.4) valve(jp[0], jp[1], bDia * 0.9, bag.next());
            /* second-depth twig */
            if (rng() < 0.5) {
              var tp = bPts[bPts.length - 1];
              var tPts = elbowRun(tp[0], tp[1],
                bAng + (rng() < 0.5 ? -1 : 1) * (Math.PI / 4 + rng() * Math.PI / 4),
                S * (0.12 + rng() * 0.14), 0);
              pipe(tPts, bDia * 0.62, bag.next());
              cap(tPts[tPts.length - 1][0], tPts[tPts.length - 1][1], bDia * 0.62, bag.next());
            }
            if (rng() < 0.3 + pressure * 0.5) {
              var gp = bPts[Math.floor(bPts.length / 2)];
              gauge(gp[0], gp[1], bDia, bag.next());
            }
          }
          if (rng() < 0.35 + pressure * 0.45) {
            var mp = pts[Math.floor(pts.length / 2)];
            valve(mp[0], mp[1], trunkDia * 0.85, bag.next());
          }
        }
      } else if (fam.id === 'header') {
        var horizH = rng() < 0.6;
        var hPos = 0.22 + rng() * 0.56;
        var hPts, hAng;
        if (horizH) {
          var hy = H * hPos;
          hPts = [[S * 0.03, hy], [W - S * 0.03, hy + (rng() - 0.5) * H * 0.06]];
          hAng = 0;
        } else {
          var hx = W * hPos;
          hPts = [[hx, S * 0.03], [hx + (rng() - 0.5) * W * 0.06, H - S * 0.03]];
          hAng = Math.PI / 2;
        }
        pipe(hPts, trunkDia * 1.1, bag.next());
        chevronAlong(hPts, trunkDia, P.ink);
        var drops = Math.round((aspectWide ? 5 : 4) + rng() * 3 + pressure * 2);
        for (var d = 0; d < drops; d++) {
          var tt = (d + 0.5 + (rng() - 0.5) * 0.4) / drops;
          var du = hPts[0][0] + (hPts[1][0] - hPts[0][0]) * tt;
          var dv = hPts[0][1] + (hPts[1][1] - hPts[0][1]) * tt;
          var down = rng() < 0.5 ? 1 : -1;
          var dLen = S * (0.16 + rng() * 0.3);
          var endU, endV;
          if (horizH) { endU = du + (rng() - 0.5) * S * 0.1; endV = dv + down * dLen; }
          else { endU = du + down * dLen; endV = dv + (rng() - 0.5) * S * 0.1; }
          endU = clampX(endU); endV = clampY(endV);
          var dPts = [[du, dv], [endU, endV]];
          if (rng() < 0.4) {
            dPts.splice(1, 0, horizH
              ? [du + (rng() - 0.5) * S * 0.08, (dv + endV) / 2]
              : [(du + endU) / 2, dv + (rng() - 0.5) * S * 0.08]);
          }
          var dDia = trunkDia * (0.5 + rng() * 0.2);
          pipe(dPts, dDia, bag.next());
          flange(du, dv, hAng, dDia);
          valve(du, dv, dDia * 0.9, bag.next());
          cap(endU, endV, dDia, bag.next());
          if (rng() < 0.3 + pressure * 0.4) gauge(endU, endV, dDia, bag.next());
        }
        cap(hPts[0][0], hPts[0][1], trunkDia * 1.1, bag.next());
        cap(hPts[1][0], hPts[1][1], trunkDia * 1.1, bag.next());
      } else if (fam.id === 'valves') {
        var stations = Math.round(6 + rng() * 3 + pressure * 3);
        var ptsArr = [];
        for (var s = 0; s < stations; s++)
          ptsArr.push([W * (0.08 + rng() * 0.84), H * (0.08 + rng() * 0.84)]);
        /* seeded chain: each station links to its nearest unlinked one */
        var linked = [0];
        while (linked.length < stations) {
          var bestD = Infinity, bestI = -1, from = -1;
          for (var li = 0; li < linked.length; li++) {
            for (var ui = 0; ui < stations; ui++) {
              if (linked.indexOf(ui) !== -1) continue;
              var dx = ptsArr[linked[li]][0] - ptsArr[ui][0];
              var dy = ptsArr[linked[li]][1] - ptsArr[ui][1];
              var dd = dx * dx + dy * dy;
              if (dd < bestD) { bestD = dd; bestI = ui; from = linked[li]; }
            }
          }
          linked.push(bestI);
          var p0 = ptsArr[from], p1 = ptsArr[bestI];
          var mid = [(p0[0] + p1[0]) / 2 + (rng() - 0.5) * S * 0.12,
                     (p0[1] + p1[1]) / 2 + (rng() - 0.5) * S * 0.12];
          var dia = trunkDia * (0.55 + rng() * 0.25);
          pipe([p0, mid, p1], dia, bag.next());
          flange(p0[0], p0[1], segAngle(p0, mid), dia);
          flange(p1[0], p1[1], segAngle(mid, p1), dia);
          chevronAlong([p0, mid, p1], dia, P.ink);
        }
        /* a few cross-links */
        var links = 1 + Math.floor(rng() * 3);
        for (var cl = 0; cl < links; cl++) {
          var a = ptsArr[Math.floor(rng() * stations)], b = ptsArr[Math.floor(rng() * stations)];
          if (a === b) continue;
          pipe([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], trunkDia * 0.5, bag.next());
        }
        for (var vi = 0; vi < stations; vi++) {
          valve(ptsArr[vi][0], ptsArr[vi][1], trunkDia * 0.75, bag.next());
          if (rng() < 0.25 + pressure * 0.5)
            gauge(ptsArr[vi][0], ptsArr[vi][1], trunkDia * 0.6, bag.next());
        }
      } else { /* loop */
        var loops = rng() < 0.4 ? 2 : 1;
        for (var lp = 0; lp < loops; lp++) {
          var cx = W * (0.25 + rng() * 0.5), cy = H * (0.25 + rng() * 0.5);
          var rx = S * (0.14 + rng() * 0.16), ry = rx * (0.55 + rng() * 0.5);
          var verts = 5 + Math.floor(rng() * 3);
          var lPts = [];
          for (var vi2 = 0; vi2 < verts; vi2++) {
            var a = (vi2 / verts) * Math.PI * 2 + rng() * 0.3;
            lPts.push([clampX(cx + Math.cos(a) * rx), clampY(cy + Math.sin(a) * ry)]);
          }
          var lDia = trunkDia * (0.8 + rng() * 0.3);
          /* each loop edge is its own bag-coloured segment, so a
             stub-free loop still uses every accent */
          for (var e2 = 0; e2 < verts; e2++) {
            var q0 = lPts[e2], q1 = lPts[(e2 + 1) % verts];
            pipe([q0, q1], lDia, bag.next());
            flange(q0[0], q0[1], segAngle(q0, q1), lDia);
          }
          chevronAlong(lPts.concat([lPts[0]]), lDia, P.ink);
          for (var li2 = 0; li2 < verts; li2++) {
            if (rng() < 0.35 + pressure * 0.5)
              gauge(lPts[li2][0], lPts[li2][1], lDia, bag.next());
            /* radial stub */
            if (rng() < 0.6) {
              var out = Math.atan2(lPts[li2][1] - cy, lPts[li2][0] - cx);
              var su = clampX(lPts[li2][0] + Math.cos(out) * S * (0.06 + rng() * 0.10));
              var sv = clampY(lPts[li2][1] + Math.sin(out) * S * (0.06 + rng() * 0.10));
              pipe([lPts[li2], [su, sv]], lDia * 0.55, bag.next());
              cap(su, sv, lDia * 0.55, bag.next());
              if (rng() < 0.5) valve(lPts[li2][0], lPts[li2][1], lDia * 0.8, bag.next());
            }
          }
        }
      }

      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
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
