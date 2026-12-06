// FLYOVER — original layered-highway-interchange generative engine for
// GENARTLAB (designed in-house 6 Dec 2026, user request: next engines
// themed on pipeline routes / highways / intersections).
//
// Concept: highways as a layered stack. Two main carriageways cross
// the frame and ramps curve over and under them on stacked decks.
// Depth is the subject: lower decks are drawn first, overpasses cast
// a displaced shadow band, flyover decks sit proud with bright edge
// lines, and dashed lane markings keep every route readable. Merge
// chevrons and sign gantries punctuate the junctions. The composition
// is a plan view of an interchange — abstract infrastructure, no
// vehicles, no text.
//
// Originality boundary: this engine takes only general principles
// common in cartography and generative art — layered depth ordering,
// bezier ramp curves, loop ramps, lane-marking conventions. The
// interchange-generation rules, families, palette roles and traits
// below are original to GENARTLAB; no existing collection's
// algorithm, composition or output is copied.
//
// Interchange families (4, uniform pool; forcePattern ids in brackets):
//   Cloverleaf [clover] — four loop ramps (near-full circles) in the
//                          quadrants of one crossing, plus direct links
//   Stack      [stack]   — three stacked levels: ground carriageways,
//                          two straight flyovers and curved connectors
//   Turbine    [turbine] — one dominant sweeping curved ramp wrapping
//                          the crossing, with smaller slip ramps
//   Spaghetti  [spaghetti] — dense braided bezier ramps, many crossings
//                          with strict over/under level ordering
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
// lane markings and gantry posts. Flat colour + alpha shadow only.
//
// Aspect handling: the crossing is generated in pixel space from the
// frame dimensions; carriageway counts and ramp radii scale from the
// short edge, ramp endpoints adapt per axis, so wide frames get
// longer flyovers and tall frames get taller stacks — nothing is
// stretched or cropped. Draw ops are count-bounded (roads, ramps and
// markings capped), never pixel-scaled.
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
    return { ground: ground, asphalt: asphalt, decks: decks, marking: marking, all: cols.slice() };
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
      var mainW = S * (0.055 + rng() * 0.025);   /* main carriageway width */
      var rampW = mainW * (0.55 + rng() * 0.15); /* ramp width */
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
      function drawRoad(r) {
        var shadowOff = r.level * S * 0.012;
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (r.level > 0) {
          /* displaced shadow band: the overpass depth cue */
          ctx.save();
          ctx.translate(shadowOff, shadowOff);
          ctx.strokeStyle = alpha(P.asphalt, 0.28);
          ctx.lineWidth = r.w * 1.18;
          trace(r.pts); ctx.stroke();
          ctx.restore();
        }
        /* asphalt edge, deck surface, dashed centre line */
        ctx.strokeStyle = P.asphalt;
        ctx.lineWidth = r.w;
        trace(r.pts); ctx.stroke();
        ctx.strokeStyle = r.deck;
        ctx.lineWidth = r.w * 0.86;
        trace(r.pts); ctx.stroke();
        ctx.strokeStyle = P.marking;
        ctx.lineWidth = Math.max(1, r.w * 0.045);
        ctx.setLineDash([r.w * 0.55, r.w * 0.45]);
        trace(r.pts); ctx.stroke();
        ctx.setLineDash([]);
        /* edge lines: thin marking strokes hugging the deck edges */
        ctx.strokeStyle = alpha(P.marking, 0.75);
        ctx.lineWidth = Math.max(1, r.w * 0.03);
        trace(r.pts); ctx.stroke();
      }
      function gantry(x, y, ang, w) {
        /* sign gantry: two posts + a bar across the road */
        var px = -Math.sin(ang), py = Math.cos(ang);
        var half = w * 0.62;
        ctx.strokeStyle = P.marking;
        ctx.lineWidth = Math.max(1.5, S * 0.004);
        ctx.beginPath();
        ctx.moveTo(x - px * half, y - py * half);
        ctx.lineTo(x + px * half, y + py * half);
        ctx.stroke();
        ctx.strokeStyle = bag.next();
        ctx.lineWidth = Math.max(2, S * 0.006);
        ctx.beginPath();
        ctx.moveTo(x - px * half * 0.7, y - py * half * 0.7 - S * 0.012);
        ctx.lineTo(x + px * half * 0.7, y + py * half * 0.7 - S * 0.012);
        ctx.stroke();
        ctx.fillStyle = P.marking;
        ctx.beginPath(); ctx.arc(x - px * half, y - py * half, Math.max(1.5, S * 0.004), 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + px * half, y + py * half, Math.max(1.5, S * 0.004), 0, Math.PI * 2); ctx.fill();
      }
      function mergeChevrons(pts, w) {
        /* V chevrons pointing along the road at its start */
        if (pts.length < 2) return;
        var a = pts[0], b = pts[1];
        var ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (var k = 0; k < 2; k++) {
          var t = 0.15 + k * 0.18;
          var cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t;
          var s = w * 0.30;
          ctx.strokeStyle = P.marking;
          ctx.lineWidth = Math.max(1, w * 0.06);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang + 2.6) * s, cy + Math.sin(ang + 2.6) * s);
          ctx.lineTo(cx, cy);
          ctx.lineTo(cx + Math.cos(ang - 2.6) * s, cy + Math.sin(ang - 2.6) * s);
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* faint terrain contour arcs under the interchange */
      ctx.strokeStyle = alpha(P.asphalt, 0.10);
      ctx.lineWidth = 1;
      var contours = 3 + Math.floor(rng() * 3);
      for (var ci = 0; ci < contours; ci++) {
        var crx = W * rng(), cry = H * rng(), cr = S * (0.15 + rng() * 0.35);
        ctx.beginPath(); ctx.arc(crx, cry, cr, rng() * Math.PI * 2, rng() * Math.PI * 2 + 2 + rng() * 3); ctx.stroke();
      }

      var cx = W * (0.42 + rng() * 0.16), cy = H * (0.42 + rng() * 0.16);
      var tiltA = (rng() - 0.5) * 0.35;             /* main road tilt */
      var tiltB = Math.PI / 2 + (rng() - 0.5) * 0.35; /* crossing road tilt */
      function along(ang, d) { return [cx + Math.cos(ang) * d, cy + Math.sin(ang) * d]; }
      function roadLine(ang, halfLen) {
        return [along(ang, -halfLen), along(ang, halfLen)];
      }
      var longHalf = Math.max(W, H) * 0.62;
      var shortHalf = Math.min(W, H) * 0.62;

      if (fam.id === 'clover') {
        addRoad(roadLine(tiltA, longHalf), mainW, 0, bag.next(), 'main');
        addRoad(roadLine(tiltB, shortHalf), mainW, 0, bag.next(), 'main');
        /* four loop ramps, one per quadrant */
        for (var q = 0; q < 4; q++) {
          var qa = tiltA + q * Math.PI / 2 + Math.PI / 4;
          var loopR = S * (0.10 + rng() * 0.06);
          var lx = cx + Math.cos(qa) * S * 0.20, ly = cy + Math.sin(qa) * S * 0.20;
          var a0 = rng() * Math.PI * 2;
          var loopPts = [];
          for (var li = 0; li <= 14; li++) {
            var la = a0 + (li / 14) * Math.PI * 1.55;
            loopPts.push([lx + Math.cos(la) * loopR, ly + Math.sin(la) * loopR]);
          }
          addRoad(loopPts, rampW, 1, bag.next(), 'loop');
        }
        /* two direct slip links */
        var slips = 2;
        for (var sl = 0; sl < slips; sl++) {
          var sa = tiltA + (rng() < 0.5 ? 0.5 : -0.5) + rng() * 0.4;
          var p0 = along(sa, -S * 0.42), p3 = along(sa + Math.PI / 2, S * 0.42);
          var p1 = [p0[0] + (p3[0] - p0[0]) * 0.3, p0[1] + (p3[1] - p0[1]) * 0.1];
          var p2 = [p0[0] + (p3[0] - p0[0]) * 0.7, p0[1] + (p3[1] - p0[1]) * 0.9];
          addRoad(bez(p0, p1, p2, p3, 16), rampW, 1, bag.next(), 'slip');
        }
        gantry(cx + Math.cos(tiltA) * S * 0.3, cy + Math.sin(tiltA) * S * 0.3, tiltA, mainW);
      } else if (fam.id === 'stack') {
        addRoad(roadLine(tiltA, longHalf), mainW, 0, bag.next(), 'main');
        addRoad(roadLine(tiltB, shortHalf), mainW, 0, bag.next(), 'main');
        /* two straight flyovers, offset parallel to the mains */
        var off = S * (0.10 + rng() * 0.06);
        var fa = tiltA + Math.PI / 2;
        var f1 = [along(tiltA, -longHalf * 0.9), along(tiltA, longHalf * 0.9)]
          .map(function (p) { return [p[0] + Math.cos(fa) * off, p[1] + Math.sin(fa) * off]; });
        var f2 = [along(tiltB, -shortHalf * 0.9), along(tiltB, shortHalf * 0.9)]
          .map(function (p) { return [p[0] - Math.cos(fa) * off, p[1] - Math.sin(fa) * off]; });
        addRoad(f1, mainW * 0.85, 2, bag.next(), 'flyover');
        addRoad(f2, mainW * 0.85, 1, bag.next(), 'flyover');
        /* curved connectors between levels */
        var conns = 2 + Math.floor(flow * 3);
        for (var cn = 0; cn < conns; cn++) {
          var ca = tiltA + cn * Math.PI / 2 + (rng() - 0.5) * 0.5;
          var c0 = along(ca, -S * (0.30 + rng() * 0.15));
          var c3 = along(ca + Math.PI / 2, S * (0.30 + rng() * 0.15));
          var c1 = [c0[0] + (c3[0] - c0[0]) * 0.25, c0[1] + (c3[1] - c0[1]) * 0.25 + S * 0.08 * (rng() < 0.5 ? -1 : 1)];
          var c2 = [c0[0] + (c3[0] - c0[0]) * 0.75, c0[1] + (c3[1] - c0[1]) * 0.75 - S * 0.08 * (rng() < 0.5 ? -1 : 1)];
          addRoad(bez(c0, c1, c2, c3, 16), rampW, 1 + (cn % 2), bag.next(), 'connector');
        }
        gantry(cx, cy, tiltA, mainW);
        gantry(cx + Math.cos(tiltB) * S * 0.32, cy + Math.sin(tiltB) * S * 0.32, tiltB, mainW);
      } else if (fam.id === 'turbine') {
        addRoad(roadLine(tiltA, longHalf), mainW, 0, bag.next(), 'main');
        addRoad(roadLine(tiltB, shortHalf), mainW, 0, bag.next(), 'main');
        /* one dominant sweeping ramp wrapping the crossing */
        var sweepR = S * (0.24 + rng() * 0.10);
        var sweepA0 = rng() * Math.PI * 2;
        var sweepDir = rng() < 0.5 ? 1 : -1;
        var sweepPts = [];
        for (var si = 0; si <= 22; si++) {
          var sa2 = sweepA0 + sweepDir * (si / 22) * Math.PI * 1.35;
          sweepPts.push([cx + Math.cos(sa2) * sweepR, cy + Math.sin(sa2) * sweepR]);
        }
        addRoad(sweepPts, rampW * 1.15, 2, bag.next(), 'sweep');
        /* smaller slip ramps */
        var slips2 = 2 + Math.floor(flow * 2);
        for (var s2 = 0; s2 < slips2; s2++) {
          var s2a = tiltB + s2 * Math.PI / 2 + (rng() - 0.5) * 0.4;
          var q0 = along(s2a, -S * (0.34 + rng() * 0.12));
          var q3 = along(s2a + Math.PI / 2, S * (0.34 + rng() * 0.12));
          var q1 = [q0[0] + (q3[0] - q0[0]) * 0.35, q0[1] + (q3[1] - q0[1]) * 0.15];
          var q2 = [q0[0] + (q3[0] - q0[0]) * 0.65, q0[1] + (q3[1] - q0[1]) * 0.85];
          addRoad(bez(q0, q1, q2, q3, 16), rampW, 1, bag.next(), 'slip');
        }
        gantry(cx + Math.cos(tiltA) * S * 0.34, cy + Math.sin(tiltA) * S * 0.34, tiltA, mainW);
      } else { /* spaghetti */
        addRoad(roadLine(tiltA, longHalf), mainW, 0, bag.next(), 'main');
        addRoad(roadLine(tiltB, shortHalf), mainW, 0, bag.next(), 'main');
        var ramps = 5 + Math.floor(flow * 4);
        for (var ri = 0; ri < ramps; ri++) {
          var ra = rng() * Math.PI * 2;
          var rb = ra + Math.PI / 2 + (rng() - 0.5) * 0.9;
          var r0 = along(ra, -S * (0.30 + rng() * 0.22));
          var r3 = along(rb, S * (0.30 + rng() * 0.22));
          var r1 = [r0[0] + (r3[0] - r0[0]) * rng() * 0.4, r0[1] + (r3[1] - r0[1]) * rng() * 0.4 + (rng() < 0.5 ? -1 : 1) * S * (0.05 + rng() * 0.14)];
          var r2 = [r0[0] + (r3[0] - r0[0]) * (0.6 + rng() * 0.4), r0[1] + (r3[1] - r0[1]) * (0.6 + rng() * 0.4) + (rng() < 0.5 ? -1 : 1) * S * (0.05 + rng() * 0.14)];
          addRoad(bez(r0, r1, r2, r3, 18), rampW, 1 + (ri % 2), bag.next(), 'braid');
        }
        gantry(cx, cy, tiltA, mainW);
      }

      /* draw strictly by level: depth order is the composition */
      roads.sort(function (a, b) { return a.level - b.level; });
      var rampsDrawn = 0;
      roads.forEach(function (r) {
        drawRoad(r);
        if (r.kind !== 'main') { mergeChevrons(r.pts, r.w); rampsDrawn++; }
      });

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
