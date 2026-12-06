// BLUELINE — original ice-hockey generative engine for GENARTLAB
// (added 6 Dec 2026, user request: "Analyse the engines and come up with
// a new engine with main topic as ice hockey/NHL").
//
// Analysis gap it fills: the other 14 engines cover natural flow fields
// (Virelith, AIRFIELD), contours (Contour Field), vortex/ring systems
// (Vortex Lines, LINEFORM, MONOLITH), module grids (GRIDS, RESONANCE,
// Generative Geometric Art, Grid Signal, Finite Infinity), gradient/glass
// fields (Gradient Morphism), motif systems (SPECTRA) and illusion
// pattern fields (Genesis). None uses a RULE-BOUND arena: a bounded rink
// with zones, lines and faceoff architecture, tactical playbook geometry
// (formations, passing lanes, shot vectors), or skate-blade mark-making.
// BLUELINE is that territory: abstract generative art first, hockey
// second. No team logos, names, trademarked marks or text.
//
// Composition families (7):
//   Faceoff Geometry — rink markings as abstract architecture
//   Breakout Lanes   — player nodes, passing lanes, puck route
//   Shot Chart       — zoomed crease, shot vectors, rebound arcs
//   Carve Trails     — paired skate-blade arcs, crossovers, snow spray
//   Power Play       — umbrella / diamond / box formations, rotation
//   Resurface        — resurfacing serpentine bands, wet/dry ice
//   Impact Fracture  — puck-impact cracks, shards, fracture rings
//
// Elevation (6 Dec 2026, reference-alignment round): layered systems
// now run across all seven families at family-specific intensities —
// recursive partition zone panels (subtle alpha) under the markings,
// flow-ribbon skate trajectories with collision-aware spacing,
// string / tangent geometry around the faceoff dots and centre
// circle, a density hierarchy (graded intense slot at the attacking
// end vs a quiet hatched zone at the far end), and probabilistic
// colour emphasis (the lead accent is chosen weighted by saturation,
// so team-colour emphasis varies piece to piece). Rare states occur
// in ~3% bands each where the play allows them — Empty Net
// (breakout / power play / shot chart), Breakaway (breakout / carve
// / faceoff) and Overtime (any family) — drawn as an honest overlay
// (extra attacker + empty crease, lone skater vs goalie, 3-on-3
// centre-ice triangle) and reflected in the Play trait / pattern as
// a suffix, e.g. "Breakout Lanes · Empty Net".
//
// CANVAS IS RINK (user rule, 6 Dec 2026): the rink fills the ENTIRE
// canvas at every aspect ratio and in every family. Ice extends to all
// four canvas edges, the boards/kickplate sits on the canvas edge
// itself, and there is NO arena surround, margin or background band
// outside the rink. Edge of canvas = edge of rink, always.
//
// Universal palette roles (no hardcoded hockey colours): lightest colour
// = ice filling the whole canvas; darkest = boards edge / ink / puck;
// the remaining colours cycle through lines, zones, nodes and trails. A
// segmented kickplate stripe on the canvas edge itself (all four edges,
// drawn last) uses every accent colour solidly, so all 5 palette
// colours are always visibly present. NHL team palettes read especially
// well (white/light ice, dark ink, team-colour lines) but every set
// works the same way.
//
// Aspect handling: the rink's long axis follows the frame's long axis
// (landscape/square = horizontal rink, portrait = vertical rink) and
// rink coordinates map onto the FULL frame: u -1..1 spans the whole
// long axis edge to edge, v -0.425..0.425 spans the whole short axis
// edge to edge. Positions therefore always span the full canvas;
// circles/creases/nodes are drawn as true circles with radius from the
// long axis, so they never become ellipses. (The rink's proportions
// follow the chosen aspect ratio — that is the canvas-is-rink rule.)
//
// Traits (exactly 4, real): Play (family, plus rare-state suffix
// when one occurs), Palette, Tempo % (drives
// node/trail/mark counts), Markings % (scale of circles/nodes/line
// weights; replaced Rink % when the rink became the full canvas, since
// rink scale no longer varies). Seeded rng only, no Math.random, no
// DOM, no offscreens, bounded op counts.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'faceoff',   name: 'Faceoff Geometry' },
    { id: 'breakout',  name: 'Breakout Lanes' },
    { id: 'shotchart', name: 'Shot Chart' },
    { id: 'carve',     name: 'Carve Trails' },
    { id: 'powerplay', name: 'Power Play' },
    { id: 'resurface', name: 'Resurface' },
    { id: 'fracture',  name: 'Impact Fracture' }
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
  function satOf(hex) {
    var c = rgbOf(hex), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ink = sorted[0];
    var ice = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [ink];
    /* most saturated accent leads (the "team colour" line role) */
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    return { ice: ice, ink: ink, accents: accents, all: cols.slice() };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }

  /* ---------- rink coordinate system: CANVAS IS RINK ----------
     Local rink coords: u in [-1, 1] (goal to goal), v in
     [-0.425, 0.425] (boards to boards). They map onto the FULL canvas:
     u spans the entire long axis (edge to edge), v spans the entire
     short axis (edge to edge). No inset, no surround, no rotation or
     shift — the canvas edge is the boards. R.s (long-axis half-length
     in px, scaled by Markings %) sizes radii and line weights, so
     circles/creases stay true circles at every ratio. */
  function makeRink(W, H, prm) {
    var portrait = H > W;
    var longHalf = Math.max(W, H) / 2;
    var shortHalf = Math.min(W, H) / 2;
    return {
      s: longHalf * prm.markScale, portrait: portrait, W: W, H: H,
      P: function (u, v) {
        if (portrait) return [W / 2 + (v / 0.425) * shortHalf,
                              H / 2 + u * longHalf];
        return [W / 2 + u * longHalf,
                H / 2 + (v / 0.425) * shortHalf];
      }
    };
  }

  /* ---------- drawing primitives (rink space) ---------- */
  function path(ctx, R, pts, close) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var p = R.P(pts[i][0], pts[i][1]);
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    }
    if (close) ctx.closePath();
  }
  function line(ctx, R, u1, v1, u2, v2) { path(ctx, R, [[u1, v1], [u2, v2]]); ctx.stroke(); }
  function circle(ctx, R, u, v, r) {
    var p = R.P(u, v);
    ctx.beginPath(); ctx.arc(p[0], p[1], Math.abs(r * R.s), 0, Math.PI * 2);
  }
  function dot(ctx, R, u, v, r, colour) {
    circle(ctx, R, u, v, r); ctx.fillStyle = colour; ctx.fill();
  }
  function ring(ctx, R, u, v, r, colour, lw) {
    circle(ctx, R, u, v, r); ctx.strokeStyle = colour; ctx.lineWidth = lw; ctx.stroke();
  }
  function curve(ctx, R, p0, p1, p2) {
    var a = R.P(p0[0], p0[1]), b = R.P(p1[0], p1[1]), c = R.P(p2[0], p2[1]);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]);
    ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]); ctx.stroke();
  }
  function arrowHead(ctx, R, u, v, ang, size, colour) {
    var pts = [[u, v],
      [u - Math.cos(ang - 0.42) * size, v - Math.sin(ang - 0.42) * size],
      [u - Math.cos(ang + 0.42) * size, v - Math.sin(ang + 0.42) * size]];
    path(ctx, R, pts, true); ctx.fillStyle = colour; ctx.fill();
  }
  /* player node: filled disc + ring + direction tick */
  function node(ctx, R, u, v, r, fill, ringColour, ang) {
    dot(ctx, R, u, v, r, fill);
    ring(ctx, R, u, v, r * 1.45, ringColour, Math.max(1, r * R.s * 0.16));
    if (ang !== null && ang !== undefined) {
      ctx.strokeStyle = ringColour; ctx.lineWidth = Math.max(1, r * R.s * 0.18);
      line(ctx, R, u, v, u + Math.cos(ang) * r * 2.1, v + Math.sin(ang) * r * 2.1);
    }
  }


  /* ---------- elevation layers (across all families) ---------- */
  var LAYERS = {
    faceoff:   { ribbons: 4, string: 1.00, slot: 0.35 },
    breakout:  { ribbons: 6, string: 0.50, slot: 0.70 },
    shotchart: { ribbons: 4, string: 0.60, slot: 1.00 },
    carve:     { ribbons: 7, string: 0.35, slot: 0.30 },
    powerplay: { ribbons: 5, string: 0.80, slot: 0.85 },
    resurface: { ribbons: 2, string: 0.25, slot: 0.20 },
    fracture:  { ribbons: 3, string: 0.40, slot: 0.45 }
  };

  /* recursive partition zone panels: subtle alpha subdivision of the
     whole rink rect, depth bounded (<= 8 leaf panels) */
  function partitionPanels(ctx, R, P, rng, prm) {
    var leaf = 0;
    function split(u0, v0, u1, v1, depth) {
      if (depth === 0 || (depth < 3 && rng() < 0.22)) {
        if (rng() < 0.78) {
          path(ctx, R, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], true);
          ctx.fillStyle = alpha(pickC(P.accents, leaf),
                                0.04 + rng() * 0.07);
          ctx.fill();
        }
        ctx.strokeStyle = alpha(P.ink, 0.10);
        ctx.lineWidth = Math.max(1, R.s * 0.0022);
        path(ctx, R, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], true);
        ctx.stroke();
        leaf++;
        return;
      }
      var frac = 0.35 + rng() * 0.30;
      if ((u1 - u0) / 2 >= (v1 - v0) / 0.85) {
        var um = u0 + (u1 - u0) * frac;
        split(u0, v0, um, v1, depth - 1);
        split(um, v0, u1, v1, depth - 1);
      } else {
        var vm = v0 + (v1 - v0) * frac;
        split(u0, v0, u1, vm, depth - 1);
        split(u0, vm, u1, v1, depth - 1);
      }
    }
    split(-1, -0.425, 1, 0.425, prm.tempo > 0.45 ? 3 : 2);
  }

  /* density hierarchy: graded intense slot at the attacking end,
     quiet hatched zone at the far end */
  function slotHierarchy(ctx, R, P, prm, scale) {
    var f = prm.flip, i;
    for (i = 0; i < 5; i++) {
      var u0 = f * (0.42 + i * 0.10), u1 = f * 0.99;
      var vv = 0.32 - i * 0.048;
      path(ctx, R, [[u0, -vv], [u1, -vv], [u1, vv], [u0, vv]], true);
      ctx.fillStyle = alpha(pickC(P.accents, 1), (0.025 + i * 0.022) * scale);
      ctx.fill();
    }
    ctx.strokeStyle = alpha(P.ink, 0.07 * scale + 0.02);
    ctx.lineWidth = Math.max(1, R.s * 0.0025);
    for (i = 0; i < 6; i++) {
      var qu = -f * (0.55 + i * 0.075);
      line(ctx, R, qu, -0.40, qu - f * 0.16, 0.40);
    }
  }

  /* flow-ribbon skate trajectories: S-curve ribbons end to end with
     collision-aware spacing (candidate ribbons that crowd earlier
     ones are resampled, bounded attempts), paired blade lines */
  function flowRibbons(ctx, R, P, rng, prm, baseCount) {
    var count = Math.max(1, Math.round(baseCount * (0.6 + prm.tempo * 0.7)));
    var placed = [], i, attempt, t;
    for (i = 0; i < count; i++) {
      var pts = null;
      for (attempt = 0; attempt < 6; attempt++) {
        var v0 = (rng() - 0.5) * 0.62;
        var amp = 0.08 + rng() * 0.20;
        var freq = 1 + Math.floor(rng() * 3);
        var phase = rng() * Math.PI * 2;
        var cand = [];
        for (t = 0; t <= 18; t++) {
          var fr = t / 18;
          var u = prm.flip * (-0.98 + fr * 1.96);
          var v = v0 * (1 - fr * 0.35) +
                  Math.sin(fr * Math.PI * freq + phase) * amp * Math.sin(fr * Math.PI);
          cand.push([u, clampV(v)]);
        }
        var crowded = false;
        for (var a = 0; a < cand.length && !crowded; a += 3)
          for (var b = 0; b < placed.length; b++) {
            var du = cand[a][0] - placed[b][0];
            var dv = (cand[a][1] - placed[b][1]) * 2.35;
            if (du * du + dv * dv < 0.13 * 0.13) { crowded = true; break; }
          }
        pts = cand;
        if (!crowded) break;
      }
      for (t = 0; t < pts.length; t += 3) placed.push(pts[t]);
      /* ribbon polygon in px space so width is true at any ratio */
      var px = pts.map(function (q) { return R.P(q[0], q[1]); });
      var halfW = R.s * (0.010 + rng() * 0.014);
      var left = [], right = [];
      for (t = 0; t < px.length; t++) {
        var p0 = px[Math.max(0, t - 1)], p1 = px[Math.min(px.length - 1, t + 1)];
        var dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        var len = Math.sqrt(dx * dx + dy * dy) || 1;
        left.push([px[t][0] - dy / len * halfW, px[t][1] + dx / len * halfW]);
        right.push([px[t][0] + dy / len * halfW, px[t][1] - dx / len * halfW]);
      }
      var col = pickC(P.accents, i);
      ctx.beginPath();
      left.forEach(function (q, k) {
        if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      });
      for (t = right.length - 1; t >= 0; t--) ctx.lineTo(right[t][0], right[t][1]);
      ctx.closePath();
      ctx.fillStyle = alpha(col, 0.14 + rng() * 0.10); /* polish: trajectories read as flow */
      ctx.fill();
      /* paired blade lines inside the ribbon */
      [-0.45, 0.45].forEach(function (off) {
        ctx.strokeStyle = alpha(P.ink, 0.32);
        ctx.lineWidth = Math.max(1, R.s * 0.0022); /* polish: blade lines slightly thinner */
        ctx.beginPath();
        px.forEach(function (q, k) {
          var lx = left[k][0] + (right[k][0] - left[k][0]) * (0.5 + off / 2);
          var ly = left[k][1] + (right[k][1] - left[k][1]) * (0.5 + off / 2);
          if (k === 0) ctx.moveTo(lx, ly); else ctx.lineTo(lx, ly);
        });
        ctx.stroke();
      });
      ctx.strokeStyle = alpha(col, 0.55);
      ctx.lineWidth = Math.max(1, R.s * 0.0035);
      ctx.beginPath();
      px.forEach(function (q, k) {
        if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      });
      ctx.stroke();
    }
  }
  function clampV(v) { return v < -0.40 ? -0.40 : (v > 0.40 ? 0.40 : v); }

  /* string / tangent geometry around faceoff dots and centre circle,
     computed in px space so tangents touch true circles */
  function stringGeometry(ctx, R, P, rng, prm, intensity) {
    var spots = [[-0.69, -0.22], [-0.69, 0.22], [0.69, -0.22], [0.69, 0.22]];
    var centre = R.P(0, 0), rad = 0.15 * R.s, i, k;
    ctx.lineWidth = Math.max(1, R.s * 0.0025);
    /* chords joining the four faceoff spots */
    ctx.strokeStyle = alpha(pickC(P.accents, 0), 0.16 + intensity * 0.20);
    ctx.beginPath();
    var order = [0, 2, 3, 1, 0];
    order.forEach(function (idx, n) {
      var p = R.P(spots[idx][0], spots[idx][1]);
      if (n === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    ctx.stroke();
    /* tangents from centre ice to each faceoff circle */
    for (i = 0; i < spots.length; i++) {
      var c = R.P(spots[i][0], spots[i][1]);
      var dx = centre[0] - c[0], dy = centre[1] - c[1];
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d <= rad) continue;
      var baseAng = Math.atan2(dy, dx);
      var offAng = Math.acos(rad / d);
      ctx.strokeStyle = alpha(pickC(P.accents, i + 1), 0.22 + intensity * 0.30);
      [-1, 1].forEach(function (sgn) {
        var ta = baseAng + sgn * offAng;
        ctx.beginPath();
        ctx.moveTo(centre[0], centre[1]);
        ctx.lineTo(c[0] + Math.cos(ta) * rad, c[1] + Math.sin(ta) * rad);
        ctx.stroke();
      });
    }
    /* string art between the two end faceoff circles on each side */
    var strings = Math.round(4 + intensity * 9);
    var shift = 1 + Math.floor(rng() * 3);
    [-0.69, 0.69].forEach(function (su, side) {
      var cA = R.P(su, -0.22), cB = R.P(su, 0.22);
      for (k = 0; k < strings; k++) {
        var a0 = (k / strings) * Math.PI * 2 + prm.warp * 0.6;
        var a1 = ((k + shift) / strings) * Math.PI * 2 + prm.warp * 0.6;
        ctx.strokeStyle = alpha(pickC(P.accents, side + k), 0.14 + intensity * 0.18);
        ctx.beginPath();
        ctx.moveTo(cA[0] + Math.cos(a0) * rad, cA[1] + Math.sin(a0) * rad);
        ctx.lineTo(cB[0] + Math.cos(a1) * rad, cB[1] + Math.sin(a1) * rad);
        ctx.stroke();
      }
    });
    /* inscribed polygon around the centre circle */
    var sides = 5 + Math.floor(rng() * 4);
    ctx.strokeStyle = alpha(pickC(P.accents, 1), 0.25 + intensity * 0.30);
    ctx.beginPath();
    for (k = 0; k <= sides; k++) {
      var pa = (k / sides) * Math.PI * 2 + prm.warp * Math.PI;
      var pp = [centre[0] + Math.cos(pa) * rad, centre[1] + Math.sin(pa) * rad];
      if (k === 0) ctx.moveTo(pp[0], pp[1]); else ctx.lineTo(pp[0], pp[1]);
    }
    ctx.stroke();
  }

  /* rare-state overlay, drawn honestly and named in the Play trait */
  function rareOverlay(ctx, R, P, rng, prm) {
    if (!prm.rare) return;
    var f = prm.flip;
    if (prm.rare === 'Empty Net') {
      ring(ctx, R, f * 0.89, 0, 0.13, pickC(P.accents, 0),
           Math.max(2, R.s * 0.009));
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = Math.max(2, R.s * 0.008);
      ctx.setLineDash([R.s * 0.02, R.s * 0.014]);
      path(ctx, R, [[f * 0.89, -0.05], [f * 0.95, -0.05],
                    [f * 0.95, 0.05], [f * 0.89, 0.05]], true);
      ctx.stroke();
      ctx.setLineDash([]);
      node(ctx, R, f * 0.55, 0.18, 0.026, pickC(P.accents, 0), P.ink, null);
      ctx.strokeStyle = pickC(P.accents, 1);
      ctx.lineWidth = Math.max(2, R.s * 0.007);
      ctx.setLineDash([R.s * 0.026, R.s * 0.016]);
      curve(ctx, R, [-f * 0.30, -0.12], [f * 0.30, 0.10], [f * 0.89, 0]);
      ctx.setLineDash([]);
      arrowHead(ctx, R, f * 0.89, 0, f > 0 ? 0 : Math.PI, 0.04,
                pickC(P.accents, 1));
    } else if (prm.rare === 'Overtime') {
      ring(ctx, R, 0, 0, 0.20, pickC(P.accents, 0), Math.max(2, R.s * 0.008));
      ring(ctx, R, 0, 0, 0.245, alpha(pickC(P.accents, 1), 0.7),
           Math.max(1.5, R.s * 0.005));
      for (var i = 0; i < 6; i++) {
        var a = (i / 6) * Math.PI * 2 + prm.warp;
        var u = Math.cos(a) * 0.30, v = Math.sin(a) * 0.30;
        if (i % 2 === 0)
          node(ctx, R, u, v, 0.024, pickC(P.accents, i), P.ink, a + Math.PI / 2);
        else
          node(ctx, R, u, v, 0.024, P.ink, pickC(P.accents, i), a - Math.PI / 2);
      }
      dot(ctx, R, 0, 0, 0.022, P.ink);
    } else if (prm.rare === 'Breakaway') {
      for (var side = -1; side <= 1; side += 2) {
        ctx.strokeStyle = alpha(pickC(P.accents, 0), 0.8);
        ctx.lineWidth = Math.max(1.5, R.s * 0.005);
        curve(ctx, R, [-f * 0.55, side * 0.05], [f * 0.05, side * 0.16],
              [f * 0.52, side * 0.02]);
      }
      node(ctx, R, f * 0.52, 0, 0.028, pickC(P.accents, 0), P.ink,
           f > 0 ? 0 : Math.PI);
      node(ctx, R, f * 0.18, 0.14, 0.024, P.ink, pickC(P.accents, 1), null);
      node(ctx, R, f * 0.855, (rng() - 0.5) * 0.05, 0.027, P.ink,
           pickC(P.accents, 1), null);
      ctx.strokeStyle = pickC(P.accents, 1);
      ctx.lineWidth = Math.max(2, R.s * 0.007);
      ctx.setLineDash([R.s * 0.024, R.s * 0.015]);
      line(ctx, R, f * 0.55, 0, f * 0.89, (rng() - 0.5) * 0.06);
      ctx.setLineDash([]);
      dot(ctx, R, f * 0.60, 0, 0.015, P.ink);
    }
  }

  /* ---------- shared rink base: canvas is rink ---------- */
  function iceBase(ctx, W, H, R, P, prm) {
    /* ice fills the ENTIRE canvas, edge to edge — first op, full rect */
    ctx.fillStyle = P.ice; ctx.fillRect(0, 0, W, H);
    /* skate-scuff arcs on the ice, faint ink, anywhere on the sheet */
    ctx.lineWidth = Math.max(1, R.s * 0.0035);
    var scuffs = Math.round(10 + prm.tempo * 26);
    for (var k = 0; k < scuffs; k++) {
      ctx.strokeStyle = alpha(P.ink, 0.05 + 0.07 * prm.scuffRng());
      var u = -1 + prm.scuffRng() * 2, v = -0.425 + prm.scuffRng() * 0.85;
      var rr = 0.05 + prm.scuffRng() * 0.22, a0 = prm.scuffRng() * Math.PI * 2;
      var p = R.P(u, v);
      ctx.beginPath(); ctx.arc(p[0], p[1], rr * R.s, a0, a0 + 0.7 + prm.scuffRng() * 1.6);
      ctx.stroke();
    }
  }

  function edgeBoards(ctx, W, H, R, P) {
    /* boards/kickplate ON the canvas edge itself, drawn last so no
       family element can cover it: segmented stripe flush with all
       four edges, every accent solid (guarantees all colours), plus a
       dark ink line just inside it. No surround outside this edge —
       the edge of the canvas is the edge of the rink. */
    var lw = Math.max(3, Math.min(W, H) * 0.014);
    var segs = 16, i, t0, t1;
    ctx.lineWidth = lw;
    for (i = 0; i < segs; i++) {
      t0 = i / segs; t1 = (i + 1) / segs;
      ctx.strokeStyle = pickC(P.accents, i);
      ctx.beginPath(); ctx.moveTo(t0 * W, lw / 2); ctx.lineTo(t1 * W, lw / 2); ctx.stroke();
      ctx.strokeStyle = pickC(P.accents, i + 1);
      ctx.beginPath(); ctx.moveTo(t0 * W, H - lw / 2); ctx.lineTo(t1 * W, H - lw / 2); ctx.stroke();
      ctx.strokeStyle = pickC(P.accents, i + 2);
      ctx.beginPath(); ctx.moveTo(lw / 2, t0 * H); ctx.lineTo(lw / 2, t1 * H); ctx.stroke();
      ctx.strokeStyle = pickC(P.accents, i + 3);
      ctx.beginPath(); ctx.moveTo(W - lw / 2, t0 * H); ctx.lineTo(W - lw / 2, t1 * H); ctx.stroke();
    }
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = Math.max(1.5, lw * 0.35);
    ctx.strokeRect(lw + ctx.lineWidth / 2, lw + ctx.lineWidth / 2,
                   W - 2 * lw - ctx.lineWidth, H - 2 * lw - ctx.lineWidth);
  }

  function zoneLines(ctx, R, P, alphaMul) {
    /* blue lines (accent 0), centre line (accent 1), goal lines (accent 2) */
    var defs = [[-0.25, 0, 0.030], [0.25, 0, 0.030], [0, 1, 0.016],
                [-0.89, 2, 0.008], [0.89, 2, 0.008]];
    for (var i = 0; i < defs.length; i++) {
      ctx.strokeStyle = alpha(pickC(P.accents, defs[i][1]), alphaMul);
      ctx.lineWidth = Math.max(1.5, R.s * defs[i][2]);
      line(ctx, R, defs[i][0], -0.425, defs[i][0], 0.425);
    }
    /* neutral-zone dots */
    var nz = [[-0.17, -0.22], [-0.17, 0.22], [0.17, -0.22], [0.17, 0.22]];
    for (var j = 0; j < nz.length; j++)
      dot(ctx, R, nz[j][0], nz[j][1], 0.016, alpha(pickC(P.accents, 0), alphaMul));
  }

  function faceoffCircle(ctx, R, P, u, v, r, colour, lw, hashes) {
    ring(ctx, R, u, v, r, colour, lw);
    dot(ctx, R, u, v, r * 0.16, colour);
    if (hashes) {
      ctx.strokeStyle = colour; ctx.lineWidth = lw * 0.8;
      var offs = [[-0.055, -1], [0.055, -1], [-0.055, 1], [0.055, 1]];
      for (var i = 0; i < offs.length; i++) {
        var hu = u + offs[i][0] * (r / 0.15), hv = v + offs[i][1] * r * 0.92;
        line(ctx, R, hu, hv, hu, hv + offs[i][1] * r * 0.34);
      }
    }
  }

  function crease(ctx, R, P, dir, colour, scale) {
    /* goal crease semicircle + goal frame + trapezoid, dir = attacking side */
    var gu = dir * 0.89, r = 0.09 * (scale || 1);
    var p = R.P(gu, 0);
    var baseAng = (R.portrait ? Math.PI / 2 : 0) + (dir > 0 ? Math.PI : 0);
    ctx.beginPath();
    ctx.arc(p[0], p[1], r * R.s, baseAng - Math.PI / 2, baseAng + Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = alpha(colour, 0.45); ctx.fill();
    ctx.strokeStyle = colour; ctx.lineWidth = Math.max(1.5, R.s * 0.006); ctx.stroke();
    /* goal frame */
    ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(2, R.s * 0.010);
    path(ctx, R, [[gu, -0.045], [gu + dir * 0.035, -0.045],
                  [gu + dir * 0.035, 0.045], [gu, 0.045]]);
    ctx.stroke();
    /* trapezoid behind the net */
    ctx.strokeStyle = alpha(colour, 0.8); ctx.lineWidth = Math.max(1, R.s * 0.004);
    line(ctx, R, gu, -0.14, dir * 1.0, -0.20);
    line(ctx, R, gu, 0.14, dir * 1.0, 0.20);
  }

  /* ---------- families ---------- */

  function famFaceoff(ctx, W, H, R, P, rng, prm) {
    /* zone tints */
    var zones = [[-1, -0.25, 0], [-0.25, 0.25, 1], [0.25, 1, 2]];
    for (var z = 0; z < 3; z++) {
      path(ctx, R, [[zones[z][0], -0.425], [zones[z][1], -0.425],
                    [zones[z][1], 0.425], [zones[z][0], 0.425]], true);
      ctx.fillStyle = alpha(pickC(P.accents, zones[z][2]), 0.10 + prm.warp * 0.08);
      ctx.fill();
    }
    zoneLines(ctx, R, P, 0.92);
    var lw = Math.max(1.5, R.s * 0.007);
    faceoffCircle(ctx, R, P, 0, 0, 0.15, pickC(P.accents, 1), lw, false);
    var spots = [[-0.69, -0.22], [-0.69, 0.22], [0.69, -0.22], [0.69, 0.22]];
    for (var i = 0; i < spots.length; i++)
      faceoffCircle(ctx, R, P, spots[i][0], spots[i][1], 0.15,
                    pickC(P.accents, i % 2 === 0 ? 0 : 2), lw, true);
    crease(ctx, R, P, -1, pickC(P.accents, 0), 1);
    crease(ctx, R, P, 1, pickC(P.accents, 2), 1);
    /* referee crease + ghost echo rings around centre */
    var rp = R.P(0, -0.425);
    ctx.beginPath(); ctx.arc(rp[0], rp[1], 0.10 * R.s, 0, Math.PI * 2);
    ctx.strokeStyle = alpha(pickC(P.accents, 1), 0.7);
    ctx.lineWidth = lw * 0.8; ctx.stroke();
    var echoes = 2 + Math.round(prm.tempo * 4);
    for (var e = 1; e <= echoes; e++)
      ring(ctx, R, 0, 0, 0.15 + e * 0.055, alpha(pickC(P.accents, e), 0.30), lw * 0.7);
    dot(ctx, R, 0, 0, 0.020, P.ink); /* the puck at centre ice */
  }

  function famBreakout(ctx, W, H, R, P, rng, prm) {
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    crease(ctx, R, P, -prm.flip, pickC(P.accents, 0), 1);
    var f = prm.flip;
    /* five skaters breaking out, positions jittered per seed */
    var base = [[-0.78, 0.10], [-0.55, -0.26], [-0.38, 0.24], [-0.05, -0.08], [0.30, 0.18]];
    var pts = base.map(function (b) {
      return [f * (b[0] + (rng() - 0.5) * 0.10), b[1] + (rng() - 0.5) * 0.12];
    });
    /* skate trails behind each skater: paired arcs */
    for (var i = 0; i < pts.length; i++) {
      for (var side = -1; side <= 1; side += 2) {
        ctx.strokeStyle = alpha(P.ink, 0.35);
        ctx.lineWidth = Math.max(1, R.s * 0.0035);
        curve(ctx, R,
          [pts[i][0] - f * (0.16 + rng() * 0.14), pts[i][1] + side * 0.030 + (rng() - 0.5) * 0.08],
          [pts[i][0] - f * 0.08, pts[i][1] + side * 0.018],
          [pts[i][0], pts[i][1] + side * 0.012]);
      }
    }
    /* passing lanes between consecutive skaters + final carry */
    for (var j = 0; j < pts.length - 1; j++) {
      var a = pts[j], b = pts[j + 1];
      var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (rng() - 0.5) * 0.16];
      ctx.strokeStyle = pickC(P.accents, j);
      ctx.lineWidth = Math.max(1.5, R.s * 0.006);
      ctx.setLineDash([R.s * 0.022, R.s * 0.014]);
      curve(ctx, R, a, mid, b);
      ctx.setLineDash([]);
      arrowHead(ctx, R, b[0], b[1],
        Math.atan2(b[1] - mid[1], b[0] - mid[0]), 0.035, pickC(P.accents, j));
    }
    var last = pts[pts.length - 1];
    ctx.strokeStyle = pickC(P.accents, 1);
    ctx.lineWidth = Math.max(2, R.s * 0.008);
    curve(ctx, R, last, [f * 0.62, last[1] * 0.4], [f * 0.86, (rng() - 0.5) * 0.10]);
    /* defenders as ink nodes with pressure rings */
    var defs = 2 + Math.round(prm.tempo * 3);
    for (var d = 0; d < defs; d++) {
      var du = f * (0.05 + rng() * 0.55), dv = (rng() - 0.5) * 0.62;
      node(ctx, R, du, dv, 0.020, P.ink, alpha(pickC(P.accents, d + 1), 0.8), null);
      ring(ctx, R, du, dv, 0.055 + rng() * 0.05, alpha(P.ink, 0.25),
           Math.max(1, R.s * 0.003));
    }
    for (var n = 0; n < pts.length; n++)
      node(ctx, R, pts[n][0], pts[n][1], 0.024, pickC(P.accents, n), P.ink,
           Math.atan2(-pts[n][1] * 0.4, f));
    dot(ctx, R, f * 0.86, 0, 0.016, P.ink);
  }

  function famShotChart(ctx, W, H, R, P, rng, prm) {
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    var f = prm.flip;
    /* slot shading: high-danger area in front of the net */
    path(ctx, R, [[f * 0.89, -0.20], [f * 0.45, -0.30], [f * 0.45, 0.30], [f * 0.89, 0.20]], true);
    ctx.fillStyle = alpha(pickC(P.accents, 1), 0.16); ctx.fill();
    faceoffCircle(ctx, R, P, f * 0.69, -0.22, 0.15, alpha(pickC(P.accents, 0), 0.8),
                  Math.max(1.5, R.s * 0.006), true);
    faceoffCircle(ctx, R, P, f * 0.69, 0.22, 0.15, alpha(pickC(P.accents, 2), 0.8),
                  Math.max(1.5, R.s * 0.006), true);
    crease(ctx, R, P, f, pickC(P.accents, 0), 1.25);
    /* goalie save fan */
    for (var g = 0; g < 5; g++) {
      var ga = (g - 2) * 0.30;
      ctx.strokeStyle = alpha(P.ink, 0.30);
      ctx.lineWidth = Math.max(1, R.s * 0.004);
      line(ctx, R, f * 0.87, 0, f * 0.87 - f * Math.cos(ga) * 0.30, Math.sin(ga) * 0.30);
    }
    node(ctx, R, f * 0.855, (rng() - 0.5) * 0.06, 0.028, P.ink, pickC(P.accents, 1), null);
    /* shots: origins clustered in the slot + point shots, vectors to net */
    var shots = Math.round(9 + prm.tempo * 26);
    for (var i = 0; i < shots; i++) {
      var point = rng() < 0.28;
      var su = point ? f * (0.10 + rng() * 0.22) : f * (0.48 + rng() * 0.34);
      var sv = (rng() + rng() - 1) * (point ? 0.34 : 0.24);
      var tu = f * 0.89, tv = (rng() - 0.5) * 0.09;
      var col = pickC(P.accents, i);
      ctx.strokeStyle = alpha(col, 0.55 + rng() * 0.45);
      ctx.lineWidth = Math.max(1, R.s * (0.0025 + rng() * 0.004));
      var bend = (rng() - 0.5) * 0.10;
      curve(ctx, R, [su, sv], [(su + tu) / 2, (sv + tv) / 2 + bend], [tu, tv]);
      dot(ctx, R, su, sv, 0.010 + rng() * 0.012, col);
      if (rng() < 0.30) /* rebound arc */
        curve(ctx, R, [tu, tv],
          [tu - f * (0.10 + rng() * 0.12), tv + (rng() - 0.5) * 0.22],
          [tu - f * (0.18 + rng() * 0.20), (rng() - 0.5) * 0.5]);
    }
    dot(ctx, R, f * 0.89, 0, 0.018, P.ink);
  }

  function famCarve(ctx, W, H, R, P, rng, prm) {
    /* ghost faceoff architecture under the carving */
    faceoffCircle(ctx, R, P, 0, 0, 0.15, alpha(pickC(P.accents, 1), 0.35),
                  Math.max(1.5, R.s * 0.006), false);
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    /* paired blade arcs: each carve is two close parallel curves */
    var carves = Math.round(14 + prm.tempo * 34);
    for (var i = 0; i < carves; i++) {
      var cu = (rng() - 0.5) * 1.9, cv = (rng() - 0.5) * 0.80;
      var ang = rng() * Math.PI * 2;
      var len = 0.22 + rng() * 0.55;
      var bend = (rng() - 0.5) * (0.25 + prm.warp * 0.55);
      var col = i % 4 === 3 ? P.ink : pickC(P.accents, i);
      for (var side = -1; side <= 1; side += 2) {
        var off = side * 0.011;
        var ox = -Math.sin(ang) * off, oy = Math.cos(ang) * off;
        ctx.strokeStyle = alpha(col, 0.55 + rng() * 0.45);
        ctx.lineWidth = Math.max(1, R.s * (0.003 + rng() * 0.004));
        curve(ctx, R,
          [cu - Math.cos(ang) * len / 2 + ox, cv - Math.sin(ang) * len / 2 + oy],
          [cu - Math.sin(ang) * bend + ox, cv + Math.cos(ang) * bend + oy],
          [cu + Math.cos(ang) * len / 2 + ox, cv + Math.sin(ang) * len / 2 + oy]);
      }
      /* crossover ticks + snow spray at some carve ends */
      if (rng() < 0.45) {
        var eu = cu + Math.cos(ang) * len / 2, ev = cv + Math.sin(ang) * len / 2;
        var ticks = 4 + Math.round(rng() * 7);
        ctx.strokeStyle = alpha(P.ink, 0.5);
        ctx.lineWidth = Math.max(1, R.s * 0.0028);
        for (var t = 0; t < ticks; t++) {
          var ta = ang + (rng() - 0.5) * 1.5, tl = 0.015 + rng() * 0.045;
          line(ctx, R, eu, ev, eu + Math.cos(ta) * tl, ev + Math.sin(ta) * tl);
        }
        dot(ctx, R, eu, ev, 0.008, pickC(P.accents, i + 1));
      }
    }
    /* a few deep edge arcs in solid accent */
    for (var d = 0; d < 4; d++) {
      ctx.strokeStyle = pickC(P.accents, d);
      ctx.lineWidth = Math.max(2, R.s * 0.009);
      var du = (rng() - 0.5) * 1.2, dv = (rng() - 0.5) * 0.5;
      var da = rng() * Math.PI * 2;
      curve(ctx, R,
        [du - Math.cos(da) * 0.42, dv - Math.sin(da) * 0.42],
        [du - Math.sin(da) * 0.30, dv + Math.cos(da) * 0.30],
        [du + Math.cos(da) * 0.42, dv + Math.sin(da) * 0.42]);
    }
  }

  function famPowerPlay(ctx, W, H, R, P, rng, prm) {
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    var f = prm.flip;
    faceoffCircle(ctx, R, P, f * 0.69, -0.22, 0.15, alpha(pickC(P.accents, 0), 0.75),
                  Math.max(1.5, R.s * 0.006), true);
    faceoffCircle(ctx, R, P, f * 0.69, 0.22, 0.15, alpha(pickC(P.accents, 2), 0.75),
                  Math.max(1.5, R.s * 0.006), true);
    crease(ctx, R, P, f, pickC(P.accents, 0), 1.1);
    /* formation variants: umbrella 1-3-1, diamond, overload box */
    var forms = [
      [[0.28, 0], [0.52, -0.30], [0.58, 0], [0.52, 0.30], [0.80, 0.10]],
      [[0.30, -0.18], [0.48, 0.22], [0.62, -0.05], [0.70, 0.26], [0.82, -0.12]],
      [[0.34, 0.24], [0.55, 0.30], [0.66, 0.02], [0.78, 0.22], [0.60, -0.28]]
    ];
    var form = forms[prm.variant % forms.length];
    var pts = form.map(function (b) {
      return [f * (b[0] + (rng() - 0.5) * 0.05), b[1] + (rng() - 0.5) * 0.06];
    });
    /* formation polygon, filled faint, edges as passing lanes */
    path(ctx, R, pts, true);
    ctx.fillStyle = alpha(pickC(P.accents, 0), 0.12); ctx.fill();
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length];
      ctx.strokeStyle = pickC(P.accents, i);
      ctx.lineWidth = Math.max(1.5, R.s * 0.0055);
      ctx.setLineDash([R.s * 0.020, R.s * 0.013]);
      curve(ctx, R, a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (rng() - 0.5) * 0.07], b);
      ctx.setLineDash([]);
    }
    /* rotation arcs: players cycling positions */
    var arcs = 2 + Math.round(prm.tempo * 4);
    for (var r2 = 0; r2 < arcs; r2++) {
      var c = pts[Math.floor(rng() * pts.length)];
      var rr = 0.07 + rng() * 0.10, a0 = rng() * Math.PI * 2;
      var p = R.P(c[0], c[1]);
      ctx.beginPath(); ctx.arc(p[0], p[1], rr * R.s, a0, a0 + 1.6 + rng() * 2.2);
      ctx.strokeStyle = alpha(pickC(P.accents, r2 + 1), 0.75);
      ctx.lineWidth = Math.max(1.5, R.s * 0.0045); ctx.stroke();
    }
    /* penalty-kill box: four ink nodes */
    var box = [[0.62, -0.14], [0.62, 0.14], [0.80, -0.14], [0.80, 0.14]];
    path(ctx, R, box.map(function (b) { return [f * b[0], b[1]]; }), true);
    ctx.strokeStyle = alpha(P.ink, 0.45);
    ctx.lineWidth = Math.max(1, R.s * 0.004); ctx.stroke();
    for (var k = 0; k < box.length; k++)
      node(ctx, R, f * box[k][0], box[k][1], 0.019, P.ink,
           alpha(pickC(P.accents, k), 0.85), null);
    node(ctx, R, f * 0.855, 0, 0.026, P.ink, pickC(P.accents, 1), null);
    for (var n = 0; n < pts.length; n++)
      node(ctx, R, pts[n][0], pts[n][1], 0.025, pickC(P.accents, n), P.ink,
           Math.atan2(-pts[n][1], f * 0.8));
    /* one-timer vector */
    ctx.strokeStyle = pickC(P.accents, 1);
    ctx.lineWidth = Math.max(2, R.s * 0.008);
    line(ctx, R, pts[1][0], pts[1][1], f * 0.89, (rng() - 0.5) * 0.06);
    dot(ctx, R, f * 0.89, 0, 0.016, P.ink);
  }

  function famResurface(ctx, W, H, R, P, rng, prm) {
    /* serpentine resurfacing lanes across the full-canvas ice */
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    var lanes = Math.round(6 + prm.tempo * 6);
    var laneH = 0.85 / lanes;
    for (var i = 0; i < lanes; i++) {
      var v0 = -0.425 + i * laneH;
      var wet = i % 2 === 0;
      path(ctx, R, [[-1, v0], [1, v0], [1, v0 + laneH], [-1, v0 + laneH]], true);
      ctx.fillStyle = wet ? alpha(pickC(P.accents, i), 0.20 + prm.warp * 0.14)
                          : alpha(P.ice, 0.55);
      ctx.fill();
      /* lane edge sheen line */
      ctx.strokeStyle = alpha(pickC(P.accents, i + 1), 0.65);
      ctx.lineWidth = Math.max(1.5, R.s * 0.005);
      line(ctx, R, -1.0, v0 + laneH, 1.0, v0 + laneH);
      /* turn arcs at alternating ends */
      var endU = i % 2 === 0 ? 0.93 : -0.93;
      var p = R.P(endU, v0 + laneH / 2);
      ctx.beginPath(); ctx.arc(p[0], p[1], laneH * 0.5 * R.s, 0, Math.PI * 2);
      ctx.strokeStyle = alpha(pickC(P.accents, i), 0.8);
      ctx.lineWidth = Math.max(1.5, R.s * 0.006); ctx.stroke();
    }
    /* fresh-ice sparkle streaks */
    var streaks = Math.round(16 + prm.tempo * 40);
    for (var s2 = 0; s2 < streaks; s2++) {
      var su = (rng() - 0.5) * 1.95, sv = (rng() - 0.5) * 0.84;
      ctx.strokeStyle = alpha(pickC(P.all, s2), 0.35 + rng() * 0.4);
      ctx.lineWidth = Math.max(1, R.s * 0.003);
      line(ctx, R, su, sv, su + 0.05 + rng() * 0.16, sv + (rng() - 0.5) * 0.02);
    }
    ctx.restore();
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    faceoffCircle(ctx, R, P, 0, 0, 0.15, alpha(pickC(P.accents, 1), 0.55),
                  Math.max(1.5, R.s * 0.006), false);
    /* the machine: abstract block + wake, mid-lane */
    var lane = Math.floor(rng() * lanes);
    var mv = -0.425 + (lane + 0.5) * laneH;
    var mu = (rng() - 0.5) * 1.1, dir = lane % 2 === 0 ? 1 : -1;
    var bw = 0.16, bh = laneH * 0.82;
    path(ctx, R, [[mu - bw / 2, mv - bh / 2], [mu + bw / 2, mv - bh / 2],
                  [mu + bw / 2, mv + bh / 2], [mu - bw / 2, mv + bh / 2]], true);
    ctx.fillStyle = P.ink; ctx.fill();
    path(ctx, R, [[mu - bw / 2, mv - bh * 0.18], [mu + bw / 2, mv - bh * 0.18],
                  [mu + bw / 2, mv + bh * 0.18], [mu - bw / 2, mv + bh * 0.18]], true);
    ctx.fillStyle = pickC(P.accents, 0); ctx.fill();
    dot(ctx, R, mu + dir * bw * 0.28, mv, 0.018, pickC(P.accents, 1));
    /* wake behind the machine */
    for (var w2 = 1; w2 <= 3; w2++) {
      ctx.strokeStyle = alpha(pickC(P.accents, w2), 0.7);
      ctx.lineWidth = Math.max(1.5, R.s * 0.005);
      line(ctx, R, mu - dir * (bw / 2 + w2 * 0.07), mv - bh / 2,
                   mu - dir * (bw / 2 + w2 * 0.07), mv + bh / 2);
    }
  }

  function famFracture(ctx, W, H, R, P, rng, prm) {
    zoneLines(ctx, R, P, 0.45); /* polish: zone-line legibility floor 0.45 */
    crease(ctx, R, P, prm.flip, alpha(pickC(P.accents, 0), 0.8), 1);
    var impacts = 2 + Math.round(prm.tempo * 3);
    for (var i = 0; i < impacts; i++) {
      var iu = (rng() - 0.5) * 1.8, iv = (rng() - 0.5) * 0.72;
      var col = pickC(P.accents, i);
      /* incoming puck vector */
      var ia = rng() * Math.PI * 2;
      ctx.strokeStyle = alpha(col, 0.85);
      ctx.lineWidth = Math.max(2, R.s * 0.007);
      ctx.setLineDash([R.s * 0.026, R.s * 0.016]);
      line(ctx, R, iu - Math.cos(ia) * 0.42, iv - Math.sin(ia) * 0.42, iu, iv);
      ctx.setLineDash([]);
      /* fracture rings */
      var rings = 2 + Math.round(rng() * 3);
      for (var r2 = 1; r2 <= rings; r2++) {
        var rr = 0.045 * r2 * (0.8 + rng() * 0.5);
        var seg = 9 + Math.round(rng() * 6), pts = [];
        for (var s2 = 0; s2 < seg; s2++) {
          var a = (s2 / seg) * Math.PI * 2 + rng() * 0.2;
          var rad = rr * (0.82 + rng() * 0.36);
          pts.push([iu + Math.cos(a) * rad, iv + Math.sin(a) * rad]);
        }
        path(ctx, R, pts, true);
        ctx.strokeStyle = alpha(r2 % 2 ? col : P.ink, 0.55);
        ctx.lineWidth = Math.max(1, R.s * 0.0035); ctx.stroke();
      }
      /* radial branching cracks */
      var cracks = Math.round(7 + prm.tempo * 9);
      for (var c = 0; c < cracks; c++) {
        var ca = rng() * Math.PI * 2;
        var cu = iu, cv = iv;
        var steps = 3 + Math.round(rng() * 4);
        ctx.strokeStyle = alpha(c % 3 === 2 ? col : P.ink, 0.75);
        ctx.lineWidth = Math.max(1, R.s * 0.0038);
        ctx.beginPath();
        var p0 = R.P(cu, cv); ctx.moveTo(p0[0], p0[1]);
        for (var st = 0; st < steps; st++) {
          ca += (rng() - 0.5) * 0.7;
          var stepLen = 0.035 + rng() * 0.075 * (1 + prm.warp);
          cu += Math.cos(ca) * stepLen; cv += Math.sin(ca) * stepLen;
          var pp = R.P(cu, cv); ctx.lineTo(pp[0], pp[1]);
          if (rng() < 0.4) { /* branch */
            var ba = ca + (rng() < 0.5 ? 0.7 : -0.7);
            var bp = R.P(cu + Math.cos(ba) * stepLen * 0.7,
                         cv + Math.sin(ba) * stepLen * 0.7);
            ctx.moveTo(pp[0], pp[1]); ctx.lineTo(bp[0], bp[1]); ctx.moveTo(pp[0], pp[1]);
          }
        }
        ctx.stroke();
      }
      /* ice shards */
      var shards = 5 + Math.round(rng() * 8);
      for (var sh = 0; sh < shards; sh++) {
        var sa = rng() * Math.PI * 2, sd = 0.03 + rng() * 0.20;
        var sx = iu + Math.cos(sa) * sd, sy = iv + Math.sin(sa) * sd;
        var ss = 0.012 + rng() * 0.030;
        path(ctx, R, [[sx, sy], [sx + ss, sy + ss * 0.4], [sx + ss * 0.3, sy + ss]], true);
        ctx.fillStyle = alpha(pickC(P.accents, sh + i), 0.75); ctx.fill();
      }
      dot(ctx, R, iu, iv, 0.020, P.ink); /* puck at impact */
      ring(ctx, R, iu, iv, 0.034, col, Math.max(1.5, R.s * 0.006));
    }
  }

  var DRAW = {
    faceoff: famFaceoff, breakout: famBreakout, shotchart: famShotChart,
    carve: famCarve, powerplay: famPowerPlay, resurface: famResurface,
    fracture: famFracture
  };

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['blueline'] = {
    id: 'blueline',
    name: 'BLUELINE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#FFFFFF', '#041E42', '#C8102E', '#5B84B8', '#111111'];
      var paletteName = options.paletteName || 'BLUELINE Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var prm = {
        tempo: rng(),                       /* counts driver */
        markScale: 0.75 + rng() * 0.50,     /* Markings %: circle/line scale */
        warp: rng(),
        flip: rng() < 0.5 ? -1 : 1,
        variant: Math.floor(rng() * 3),
        scuffRng: rng
      };
      var P = buildRoles(palette);
      /* probabilistic colour emphasis: lead accent weighted by
         saturation, rotated to the front for the whole piece */
      var weights = P.accents.map(function (c) { return satOf(c) + 0.12; });
      var wTotal = weights.reduce(function (a, b) { return a + b; }, 0);
      var wRoll = rng() * wTotal, lead = 0;
      while (lead < weights.length - 1 && wRoll > weights[lead]) {
        wRoll -= weights[lead]; lead++;
      }
      P.accents = P.accents.slice(lead).concat(P.accents.slice(0, lead));
      /* rare states: ~3% bands, only where the play allows them */
      var rareRoll = rng();
      prm.rare = null;
      if (rareRoll < 0.03 &&
          (fam.id === 'breakout' || fam.id === 'powerplay' ||
           fam.id === 'shotchart'))
        prm.rare = 'Empty Net';
      else if (rareRoll >= 0.03 && rareRoll < 0.06 &&
               (fam.id === 'breakout' || fam.id === 'carve' ||
                fam.id === 'faceoff'))
        prm.rare = 'Breakaway';
      else if (rareRoll >= 0.06 && rareRoll < 0.09)
        prm.rare = 'Overtime';
      var playName = fam.name + (prm.rare ? ' \u00b7 ' + prm.rare : '');
      var R = makeRink(width, height, prm);
      var layers = LAYERS[fam.id];
      ctx.save();
      iceBase(ctx, width, height, R, P, prm);   /* ice: full canvas */
      partitionPanels(ctx, R, P, rng, prm);
      slotHierarchy(ctx, R, P, prm, layers.slot);
      flowRibbons(ctx, R, P, rng, prm, layers.ribbons);
      DRAW[fam.id](ctx, width, height, R, P, rng, prm);
      stringGeometry(ctx, R, P, rng, prm, layers.string);
      rareOverlay(ctx, R, P, rng, prm);
      edgeBoards(ctx, width, height, R, P);     /* boards on the edge */
      ctx.restore();
      return {
        pattern: playName,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Play', value: playName },
          { name: 'Palette', value: paletteName },
          { name: 'Tempo %', value: Math.round(20 + prm.tempo * 80) + '%' },
          { name: 'Markings %', value: Math.round(prm.markScale * 100) + '%' }
        ]
      };
    }
  };
})();
