// FLYOVER — original layered-highway-interchange generative engine for
// GENARTLAB (designed in-house 6 Dec 2026, user request: next engines
// themed on pipeline routes / highways / intersections).
// Rebuilt 6 Dec 2026: the first version drew ramps from random angles
// and radii, so every ramp ended in mid-air and nothing connected.
// This version builds every road from the two main carriageways:
// mains run edge to edge; every ramp starts ON one carriageway and
// ends ON the other, tangent-continuous at both ends.
//
// Concept: highways as a layered stack. Two main carriageways cross
// the frame and ramps curve over and under them on stacked decks.
// Depth is the subject: lower decks are drawn first, overpasses cast
// a tight displaced shadow, flyover decks sit proud with bright edge
// lines, and dashed lane markings keep every route readable. Merge
// chevrons sit where a ramp joins a carriageway, pointing along the
// direction of travel. Sign gantries are squared to the road they
// span. The composition is a plan view of an interchange — abstract
// infrastructure, no vehicles, no text.
//
// Originality boundary: this engine takes only general principles
// common in cartography and generative art — layered depth ordering,
// bezier ramp curves, loop ramps, lane-marking conventions. The
// interchange-generation rules, families, palette roles and traits
// below are original to GENARTLAB; no existing collection's
// algorithm, composition or output is copied.
//
// Interchange families (4, uniform pool; forcePattern ids in brackets):
//   Cloverleaf [clover] — four tangent loop ramps (270-degree arcs,
//                          one per quadrant) joining the two mains
//   Stack      [stack]   — two wide bowed flyover ramps in opposite
//                          quadrants plus medium connectors in the
//                          other quadrants
//   Turbine    [turbine] — one dominant sweeping ramp wrapping the
//                          crossing, with smaller slip ramps
//   Spaghetti  [spaghetti] — dense braided tangent ramps between the
//                          mains, levels alternating 1/2, one loop
//
// Continuous seeded variation: crossing angles and offsets, ramp
// radii and sweep, deck levels, carriageway widths, gantry and
// chevron placement, flow direction. Same family rarely repeats.
//
// Palette roles (no hardcoded colours): ground chosen by luminance
// (darkest when genuinely dark, else lightest as paper, else darkest)
// is the terrain; the darkest colour (or lightest when the ground is
// dark) is the asphalt edge of every road; the remaining three colours
// cycle through road decks via a shuffled bag whose first three
// tokens hold each accent once, so every deck colour appears in
// substantial carriageway in every render; the lightest colour draws
// lane markings; the darkest colour draws gantry bars and posts (so
// they read on any deck) and is the overpass shadow. Flat colour +
// alpha shadow only.
//
// Aspect handling: the crossing is generated in pixel space from the
// frame dimensions; ramp attach distances are fractions of the
// distance from the centre to the frame edge along each carriageway,
// loop radii are clamped so the loop stays inside the frame, so wide
// frames get longer flyovers and tall frames get taller stacks —
// nothing is stretched or cropped. Draw ops are count-bounded
// (roads, ramps and markings capped), never pixel-scaled.
//
// Traits (exactly 4, real): Interchange (family), Palette, Decks
// (distinct levels actually drawn), Flow % (drives ramp counts).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'clover',    name: 'Cloverleaf' },
    { id: 'stack',     name: 'Stack' },
    { id: 'turbine',   name: 'Turbine' },
    { id: 'spaghetti', name: 'Spaghetti' }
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
    var ground, asphalt;
    if (lumOf(darkest) < 0.25) { ground = darkest; asphalt = lightest; }
    else if (lumOf(lightest) > 0.60) { ground = lightest; asphalt = darkest; }
    else { ground = darkest; asphalt = lightest; }
    var decks = cols.filter(function (c) { return c !== ground && c !== asphalt; });
    if (decks.length < 3) decks = cols.filter(function (c) { return c !== ground; });
    if (!decks.length) decks = [asphalt];
    /* lane markings: the lightest colour reads on every deck */
    var marking = lightest === ground && ground === lightest ? asphalt : lightest;
    return { ground: ground, asphalt: asphalt, decks: decks, marking: marking,
             shadow: darkest, all: cols.slice() };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* deck bag: the FIRST three tokens hold each deck colour exactly
     once (shuffled), so the first three draws guarantee every deck
     colour; later tokens are shuffled repeats. */
  function makeBag(rng, decks) {
    var bag = shuffle(rng, decks.slice())
      .concat(shuffle(rng, decks.concat(decks, decks)));
    var pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, decks.concat(decks)); pos = 0; }
        return bag[pos++];
      }
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['flyover'] = {
    id: 'flyover',
    name: 'FLYOVER',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'FLYOVER Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.decks);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var flow = rng();              /* 0..1, drives ramp counts */
      var mainW = S * (0.062 + rng() * 0.014);   /* main carriageway width */
      var rampW = mainW * (0.58 + rng() * 0.08); /* ramp width */
      var levelsUsed = {};

      var roads = []; /* {pts, w, level, deck, kind} — drawn by level */
      function addRoad(pts, w, level, deck, kind) {
        roads.push({ pts: pts, w: w, level: level, deck: deck, kind: kind || 'road' });
        levelsUsed[level] = true;
      }
      function bez(p0, p1, p2, p3, steps) {
        var pts = [];
        for (var i = 0; i <= steps; i++) {
          var t = i / steps, u = 1 - t;
          pts.push([
            u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
          ]);
        }
        return pts;
      }
      function trace(pts) {
        ctx.beginPath();
        pts.forEach(function (q, k) {
          if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        });
      }
      /* polyline offset by `off` along the local normal — real edge
         lines that hug the deck rim instead of a centre stroke */
      function offsetPts(pts, off) {
        var out = [];
        for (var i = 0; i < pts.length; i++) {
          var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
          var dx = b[0] - a[0], dy = b[1] - a[1];
          var len = Math.sqrt(dx * dx + dy * dy) || 1;
          out.push([pts[i][0] + (-dy / len) * off, pts[i][1] + (dx / len) * off]);
        }
        return out;
      }
      function drawRoad(r) {
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (r.level > 0) {
          /* tight displaced shadow: hugs the deck edge, reads as a
             drop shadow under the overpass, never as a second road */
          var so = r.level * S * 0.006;
          ctx.save();
          ctx.translate(so, so);
          ctx.strokeStyle = alpha(P.shadow, 0.32);
          ctx.lineWidth = r.w * 1.06;
          trace(r.pts); ctx.stroke();
          ctx.restore();
        }
        /* asphalt edge, deck surface, edge lines, dashed centre line */
        ctx.strokeStyle = P.asphalt;
        ctx.lineWidth = r.w;
        trace(r.pts); ctx.stroke();
        ctx.strokeStyle = r.deck;
        ctx.lineWidth = r.w * 0.86;
        trace(r.pts); ctx.stroke();
        ctx.strokeStyle = alpha(P.marking, 0.55);
        ctx.lineWidth = Math.max(1, r.w * 0.028);
        trace(offsetPts(r.pts, r.w * 0.38)); ctx.stroke();
        trace(offsetPts(r.pts, -r.w * 0.38)); ctx.stroke();
        ctx.strokeStyle = P.marking;
        ctx.lineWidth = Math.max(1, r.w * 0.05);
        ctx.setLineDash([r.w * (r.kind === 'main' ? 0.85 : 0.55), r.w * 0.5]);
        trace(r.pts); ctx.stroke();
        ctx.setLineDash([]);
      }
      var gantries = []; /* recorded during layout, drawn after the
                            roads so the bar and panel sit on top */
      function gantry(x, y, ang, w) {
        gantries.push({ x: x, y: y, ang: ang, w: w });
      }
      function drawGantry(g) {
        /* sign gantry squared to the road: posts at the road edges,
           a bar across the carriageway, a sign panel on the bar.
           Bar and posts use the darkest colour so they read on any
           deck, including one drawn in the lightest colour. */
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.ang);
        var half = g.w * 0.62;
        ctx.strokeStyle = P.shadow;
        ctx.lineWidth = Math.max(1.5, S * 0.004);
        ctx.beginPath();
        ctx.moveTo(0, -half);
        ctx.lineTo(0, half);
        ctx.stroke();
        ctx.fillStyle = bag.next();
        ctx.fillRect(-g.w * 0.10, -half * 0.82, g.w * 0.20, half * 1.64);
        ctx.strokeStyle = P.shadow;
        ctx.lineWidth = Math.max(1, S * 0.0025);
        ctx.strokeRect(-g.w * 0.10, -half * 0.82, g.w * 0.20, half * 1.64);
        ctx.fillStyle = P.shadow;
        ctx.beginPath(); ctx.arc(0, -half, Math.max(1.5, S * 0.005), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(0, half, Math.max(1.5, S * 0.005), 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      function mergeChevrons(pts, w) {
        /* V chevrons near the end of a ramp, where it joins the
           carriageway, pointing along the direction of travel */
        if (pts.length < 4) return;
        [0.80, 0.92].forEach(function (t) {
          var i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)));
          var a = pts[i], b = pts[i + 1];
          var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          var s = w * 0.30;
          ctx.strokeStyle = P.marking;
          ctx.lineWidth = Math.max(1, w * 0.07);
          ctx.beginPath();
          ctx.moveTo(a[0] + Math.cos(ang + 2.55) * s, a[1] + Math.sin(ang + 2.55) * s);
          ctx.lineTo(a[0], a[1]);
          ctx.lineTo(a[0] + Math.cos(ang - 2.55) * s, a[1] + Math.sin(ang - 2.55) * s);
          ctx.stroke();
        });
      }

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* ---------- interchange geometry ----------
         The crossing sits near the frame centre. uA/uB are the two
         carriageway directions (~90 deg apart). Every ramp is built
         from points ON the carriageway centrelines, so every ramp
         genuinely starts and ends on a road. */
      var cx = W * (0.47 + rng() * 0.06), cy = H * (0.47 + rng() * 0.06);
      var aA = (rng() - 0.5) * 0.5;                    /* main road tilt */
      var aB = aA + Math.PI / 2 + (rng() - 0.5) * 0.3; /* crossing road tilt */
      var uA = [Math.cos(aA), Math.sin(aA)];
      var uB = [Math.cos(aB), Math.sin(aB)];
      function onA(d) { return [cx + uA[0] * d, cy + uA[1] * d]; }
      function onB(d) { return [cx + uB[0] * d, cy + uB[1] * d]; }
      function neg(v) { return [-v[0], -v[1]]; }
      function scl(v, s) { return [v[0] * s, v[1] * s]; }
      /* distance from the centre to the frame edge along a unit dir */
      function edgeDist(dx, dy) {
        var tx = dx > 1e-6 ? (W - cx) / dx : dx < -1e-6 ? (0 - cx) / dx : Infinity;
        var ty = dy > 1e-6 ? (H - cy) / dy : dy < -1e-6 ? (0 - cy) / dy : Infinity;
        return Math.min(tx, ty);
      }
      /* distance from a point to the frame edge along a unit dir */
      function roomFrom(p, dir) {
        var along = (p[0] - cx) * dir[0] + (p[1] - cy) * dir[1];
        return Math.max(0.05 * S, edgeDist(dir[0], dir[1]) - along);
      }
      var eA = edgeDist(uA[0], uA[1]);
      var eB = edgeDist(uB[0], uB[1]);
      function mainLine(u) {
        var L = Math.max(W, H) * 0.75; /* past the frame edge; canvas clips */
        return [[cx - u[0] * L, cy - u[1] * L], [cx + u[0] * L, cy + u[1] * L]];
      }
      /* Loop ramp: a 270-degree circular arc tangent to main A at
         P0 and tangent to main B at P3. The circle centre sits R from
         both centrelines in the chosen quadrant, so the arc leaves A
         along A's direction, wraps around the quadrant away from the
         crossing, and joins B along B's direction. Radius is clamped
         so the loop stays inside the frame. */
      function loopArc(su, sv, Rdes, level) {
        var bdx = uA[0] * su + uB[0] * sv, bdy = uA[1] * su + uB[1] * sv;
        var bl = Math.sqrt(bdx * bdx + bdy * bdy) || 1;
        /* far extent from centre is R*(sqrt(2)+1); keep it in-frame */
        var R = Math.min(Rdes, 0.36 * edgeDist(bdx / bl, bdy / bl));
        var O = [cx + uA[0] * su * R + uB[0] * sv * R,
                 cy + uA[1] * su * R + uB[1] * sv * R];
        var P0 = onA(su * R), P3 = onB(sv * R);
        var a0 = Math.atan2(P0[1] - O[1], P0[0] - O[0]);
        var a1 = Math.atan2(P3[1] - O[1], P3[0] - O[0]);
        var d = a1 - a0;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d <= -Math.PI) d += 2 * Math.PI;
        var sweep = d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI; /* the long way */
        var pts = [];
        var steps = 28;
        for (var i = 0; i <= steps; i++) {
          var a = a0 + sweep * (i / steps);
          pts.push([O[0] + Math.cos(a) * R, O[1] + Math.sin(a) * R]);
        }
        addRoad(pts, rampW, level, bag.next(), 'loop');
      }
      /* Slip / flyover ramp: a cubic bezier from a point on main A to
         a point on main B, with control points along the travel
         tangents at both ends, so the ramp leaves A and joins B
         smoothly. Control-point reach is clamped to the remaining
         room to the frame edge, so no ramp ever runs off-frame. */
      function slip(p0, dirOut, p3, dirIn, level, kind, kFactor) {
        var dist = Math.sqrt((p3[0] - p0[0]) * (p3[0] - p0[0]) +
                             (p3[1] - p0[1]) * (p3[1] - p0[1]));
        var k = (kFactor || 0.45) * dist;
        var k1 = Math.min(k, 0.8 * roomFrom(p0, dirOut));
        var k2 = Math.min(k, 0.8 * roomFrom(p3, neg(dirIn)));
        var c1 = [p0[0] + dirOut[0] * k1, p0[1] + dirOut[1] * k1];
        var c2 = [p3[0] - dirIn[0] * k2, p3[1] - dirIn[1] * k2];
        addRoad(bez(p0, c1, c2, p3, 20), rampW, level, bag.next(), kind || 'slip');
      }

      addRoad(mainLine(uA), mainW, 0, bag.next(), 'main');
      addRoad(mainLine(uB), mainW, 0, bag.next(), 'main');

      if (fam.id === 'clover') {
        /* four loop ramps, one per quadrant */
        var quads = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (var q = 0; q < 4; q++)
          loopArc(quads[q][0], quads[q][1], S * (0.10 + rng() * 0.04), 1);
        var gp = onA((rng() < 0.5 ? -1 : 1) * 0.34 * eA);
        gantry(gp[0], gp[1], aA, mainW);
      } else if (fam.id === 'stack') {
        /* two wide flyover bows in opposite quadrants (levels 2/1),
           attached far out with a long control reach so they sweep
           wide around the crossing, plus medium connectors bowing
           out into the other two quadrants, attached closer in so
           the merge points stay well separated */
        var dA1 = (0.50 + rng() * 0.06) * eA, dB1 = (0.50 + rng() * 0.06) * eB;
        slip(onA(dA1), uA, onB(dB1), uB, 2, 'flyover', 0.75);
        slip(onA(-dA1), neg(uA), onB(-dB1), neg(uB), 1, 'flyover', 0.75);
        var conns = 1 + Math.floor(flow * 2);
        var cq = [[1, -1], [-1, 1]];
        for (var cn = 0; cn < conns; cn++) {
          var su = cq[cn][0], sv = cq[cn][1];
          var dA2 = (0.24 + rng() * 0.06) * eA, dB2 = (0.24 + rng() * 0.06) * eB;
          slip(onA(su * dA2), scl(uA, su), onB(sv * dB2), scl(uB, sv),
               1 + (cn % 2), 'connector', 0.55);
        }
        gantry(onA(0.32 * eA)[0], onA(0.32 * eA)[1], aA, mainW);
        gantry(onB(-0.32 * eB)[0], onB(-0.32 * eB)[1], aB, mainW);
      } else if (fam.id === 'turbine') {
        /* one dominant sweeping ramp wrapping the crossing (level 2),
           plus smaller slip ramps in the other quadrants */
        var tsu = rng() < 0.5 ? 1 : -1, tsv = rng() < 0.5 ? 1 : -1;
        loopArc(tsu, tsv, S * (0.24 + rng() * 0.06), 2);
        var slips2 = 2 + Math.floor(flow * 2);
        var tq = [[1, 1], [1, -1], [-1, 1], [-1, -1]]
          .filter(function (qq) { return !(qq[0] === tsu && qq[1] === tsv); });
        for (var s2 = 0; s2 < slips2; s2++) {
          var qq = tq[s2 % tq.length];
          var d1 = (0.30 + rng() * 0.10) * eA, d2 = (0.30 + rng() * 0.10) * eB;
          slip(onA(qq[0] * d1), scl(uA, -qq[0]), onB(qq[1] * d2), scl(uB, qq[1]),
               1, 'slip');
        }
        gantry(onA(0.34 * eA)[0], onA(0.34 * eA)[1], aA, mainW);
      } else { /* spaghetti */
        var ramps = 4 + Math.floor(flow * 2);
        /* every braid gets its own quadrant (shuffled, cycled) AND
           its own attach distance on each side, stepped by braid
           index — so no two braids share an endpoint on either
           carriageway and none hides under another */
        var sq = shuffle(rng, [[1, 1], [1, -1], [-1, 1], [-1, -1]]);
        for (var ri = 0; ri < ramps; ri++) {
          var qq = sq[ri % 4];
          var rd1 = (0.26 + 0.07 * ri) * eA + (rng() - 0.5) * 0.03 * eA;
          var rd2 = (0.26 + 0.07 * ((ri + 2) % 5)) * eB + (rng() - 0.5) * 0.03 * eB;
          var dirOut = rng() < 0.5 ? scl(uA, qq[0]) : scl(uA, -qq[0]);
          var dirIn = rng() < 0.5 ? scl(uB, qq[1]) : scl(uB, -qq[1]);
          slip(onA(qq[0] * rd1), dirOut, onB(qq[1] * rd2), dirIn,
               1 + (ri % 2), 'braid');
        }
        /* one loop for structure among the braids */
        loopArc(rng() < 0.5 ? 1 : -1, rng() < 0.5 ? 1 : -1,
                S * (0.10 + rng() * 0.04), 1);
        gantry(onB(0.34 * eB)[0], onB(0.34 * eB)[1], aB, mainW);
      }

      /* draw strictly by level: depth order is the composition */
      roads.sort(function (a, b) { return a.level - b.level; });
      roads.forEach(function (r) {
        drawRoad(r);
        if (r.kind !== 'main') mergeChevrons(r.pts, r.w);
      });
      gantries.forEach(drawGantry);

      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Interchange', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Decks', value: Object.keys(levelsUsed).length },
          { name: 'Flow %', value: Math.round(20 + flow * 80) + '%' }
        ]
      };
    }
  };
})();
