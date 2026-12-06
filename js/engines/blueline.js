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
// Universal palette roles (no hardcoded hockey colours): lightest colour
// = ice; darkest = arena surround / boards ink / puck; the remaining
// colours cycle through lines, zones, nodes and trails. A segmented
// kickplate stripe along the boards uses every accent colour solidly, so
// all 5 palette colours are always visibly present. NHL team palettes
// read especially well (white/light ice, dark ink, team-colour lines)
// but every set works the same way.
//
// Aspect handling: the rink's long axis follows the frame's long axis
// (landscape = horizontal rink, portrait = vertical rink). One uniform
// scale maps rink coordinates to px, so faceoff circles/creases stay
// true circles and the rink never stretches; Rink % is that scale as a
// percentage of the largest rink that fits. Surround bands/dots adapt
// counts to the frame so the whole frame is filled at every ratio.
//
// Traits (exactly 4, real): Play (family), Palette, Tempo % (drives
// node/trail/mark counts), Rink % (rink scale). Seeded rng only, no
// Math.random, no DOM, no offscreens, bounded op counts.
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

  /* ---------- rink coordinate system ----------
     Local rink coords: u in [-1, 1] (goal to goal), v in [-0.425, 0.425]
     (boards to boards; real rink ratio 200x85). One uniform scale s. */
  function makeRink(W, H, prm) {
    var portrait = H > W;
    var fit = portrait ? Math.min(H / 2.14, W / 0.98) : Math.min(W / 2.14, H / 0.98);
    var s = fit * prm.rinkScale;
    var ang = (portrait ? Math.PI / 2 : 0) + prm.rotation;
    var ex = [Math.cos(ang), Math.sin(ang)];
    var ey = [-Math.sin(ang), Math.cos(ang)];
    var cx = W / 2 + prm.shiftX * Math.min(W, H);
    var cy = H / 2 + prm.shiftY * Math.min(W, H);
    return {
      s: s, cx: cx, cy: cy, ex: ex, ey: ey, portrait: portrait,
      P: function (u, v) {
        return [cx + (u * ex[0] + v * ey[0]) * s,
                cy + (u * ex[1] + v * ey[1]) * s];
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
  /* rounded-rect rink outline path in rink coords */
  function rinkOutline(ctx, R, hu, hv, rad) {
    var pts = [];
    var corners = [[hu - rad, hv - rad, 0], [-(hu - rad), hv - rad, Math.PI / 2],
                   [-(hu - rad), -(hv - rad), Math.PI], [hu - rad, -(hv - rad), Math.PI * 1.5]];
    for (var c = 0; c < 4; c++) {
      for (var i = 0; i <= 10; i++) {
        var a = corners[c][2] + (i / 10) * Math.PI / 2;
        pts.push([corners[c][0] + Math.cos(a) * rad, corners[c][1] + Math.sin(a) * rad]);
      }
    }
    path(ctx, R, pts, true);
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

  /* ---------- shared rink base ---------- */
  function surround(ctx, W, H, P, R, rng, prm) {
    ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
    /* arena light bands + crowd speckle in the surround, counts adapt */
    var bands = 5 + Math.round(prm.tempo * 5);
    for (var i = 0; i < bands; i++) {
      var t = i / bands;
      ctx.strokeStyle = alpha(pickC(P.accents, i), 0.10 + 0.10 * rng());
      ctx.lineWidth = Math.min(W, H) * (0.004 + rng() * 0.010);
      ctx.beginPath();
      if (R.portrait) { ctx.moveTo(W * t, 0); ctx.lineTo(W * t, H); }
      else { ctx.moveTo(0, H * t); ctx.lineTo(W, H * t); }
      ctx.stroke();
    }
    var speck = Math.round((W * H) / 90000 * (0.5 + prm.tempo));
    speck = Math.min(420, Math.max(40, speck));
    for (var j = 0; j < speck; j++) {
      ctx.fillStyle = alpha(pickC(P.all, j), 0.16 + rng() * 0.30);
      var r = Math.min(W, H) * (0.0016 + rng() * 0.0035);
      ctx.beginPath(); ctx.arc(rng() * W, rng() * H, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  function iceSheet(ctx, R, P, prm) {
    /* boards shadow, ice, boards line, segmented kickplate (all accents) */
    rinkOutline(ctx, R, 1.035, 0.460, 0.150);
    ctx.fillStyle = alpha(pickC(P.accents, 0), 0.55); ctx.fill();
    rinkOutline(ctx, R, 1.0, 0.425, 0.140);
    ctx.fillStyle = P.ice; ctx.fill();
    rinkOutline(ctx, R, 1.0, 0.425, 0.140);
    ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1.5, R.s * 0.012); ctx.stroke();
    /* kickplate: segments along both long boards, every accent solid */
    var segs = 14;
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < segs; i++) {
        var u0 = -0.86 + (i / segs) * 1.72, u1 = -0.86 + ((i + 1) / segs) * 1.72;
        ctx.strokeStyle = pickC(P.accents, i + (side > 0 ? 1 : 0));
        ctx.lineWidth = Math.max(2, R.s * 0.020);
        line(ctx, R, u0, side * 0.425, u1, side * 0.425);
      }
    }
    /* skate-scuff arcs on the ice, faint ink */
    ctx.lineWidth = Math.max(1, R.s * 0.0035);
    var scuffs = Math.round(10 + prm.tempo * 26);
    for (var k = 0; k < scuffs; k++) {
      ctx.strokeStyle = alpha(P.ink, 0.05 + 0.07 * prm.scuffRng());
      var u = -0.95 + prm.scuffRng() * 1.9, v = -0.38 + prm.scuffRng() * 0.76;
      var rr = 0.05 + prm.scuffRng() * 0.22, a0 = prm.scuffRng() * Math.PI * 2;
      var p = R.P(u, v);
      ctx.beginPath(); ctx.arc(p[0], p[1], rr * R.s, a0, a0 + 0.7 + prm.scuffRng() * 1.6);
      ctx.stroke();
    }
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
    var baseAng = Math.atan2(R.ex[1], R.ex[0]) + (dir > 0 ? Math.PI : 0);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    zoneLines(ctx, R, P, 0.35);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    zoneLines(ctx, R, P, 0.28);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    /* ghost faceoff architecture under the carving */
    faceoffCircle(ctx, R, P, 0, 0, 0.15, alpha(pickC(P.accents, 1), 0.35),
                  Math.max(1.5, R.s * 0.006), false);
    zoneLines(ctx, R, P, 0.16);
    /* paired blade arcs: each carve is two close parallel curves */
    var carves = Math.round(14 + prm.tempo * 34);
    for (var i = 0; i < carves; i++) {
      var cu = (rng() - 0.5) * 1.7, cv = (rng() - 0.5) * 0.66;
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    zoneLines(ctx, R, P, 0.30);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    /* serpentine resurfacing lanes clipped to the ice */
    ctx.save();
    rinkOutline(ctx, R, 1.0, 0.425, 0.140); ctx.clip();
    var lanes = Math.round(6 + prm.tempo * 6);
    var laneH = 0.85 / lanes;
    for (var i = 0; i < lanes; i++) {
      var v0 = -0.425 + i * laneH;
      var wet = i % 2 === 0;
      path(ctx, R, [[-1.02, v0], [1.02, v0], [1.02, v0 + laneH], [-1.02, v0 + laneH]], true);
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
      var su = (rng() - 0.5) * 1.9, sv = (rng() - 0.5) * 0.80;
      ctx.strokeStyle = alpha(pickC(P.all, s2), 0.35 + rng() * 0.4);
      ctx.lineWidth = Math.max(1, R.s * 0.003);
      line(ctx, R, su, sv, su + 0.05 + rng() * 0.16, sv + (rng() - 0.5) * 0.02);
    }
    ctx.restore();
    zoneLines(ctx, R, P, 0.30);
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
    surround(ctx, W, H, P, R, rng, prm);
    iceSheet(ctx, R, P, prm);
    zoneLines(ctx, R, P, 0.20);
    crease(ctx, R, P, prm.flip, alpha(pickC(P.accents, 0), 0.8), 1);
    var impacts = 2 + Math.round(prm.tempo * 3);
    for (var i = 0; i < impacts; i++) {
      var iu = (rng() - 0.5) * 1.55, iv = (rng() - 0.5) * 0.58;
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
        rinkScale: 0.80 + rng() * 0.20,     /* of largest fitting rink */
        rotation: (rng() - 0.5) * 0.10,
        shiftX: (rng() - 0.5) * 0.05,
        shiftY: (rng() - 0.5) * 0.05,
        warp: rng(),
        flip: rng() < 0.5 ? -1 : 1,
        variant: Math.floor(rng() * 3),
        scuffRng: rng
      };
      var P = buildRoles(palette);
      var R = makeRink(width, height, prm);
      ctx.save();
      DRAW[fam.id](ctx, width, height, R, P, rng, prm);
      ctx.restore();
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Play', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Tempo %', value: Math.round(20 + prm.tempo * 80) + '%' },
          { name: 'Rink %', value: Math.round(prm.rinkScale * 100) + '%' }
        ]
      };
    }
  };
})();
