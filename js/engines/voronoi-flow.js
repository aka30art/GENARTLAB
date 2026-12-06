// VORONOI FLOW — original cellular-engraving engine for GENARTLAB
// (designed 6 Dec 2026 from the GART study proposal 4: "Voronoi Flow /
// Voronoi Cells" — irregular cellular islands separated by fine
// channels, currents flowing through the channels, nested contour
// rings inside some cells. Fine-line engraved feel, in palette colours).
//
// Concept: seeded points define a Voronoi diagram; each cell is a
// polygon computed by clipping a large bounding box with the
// perpendicular-bisector half-planes of its nearest neighbours.
// Cells are drawn inset slightly, so the ground shows through as a
// fine channel between neighbouring cells. Flow lines are polylines
// that walk from channel segment to channel segment along shared cell
// edges. A subset of cells carries nested inset contour rings.
//
// Palette roles (no hardcoded colours): the lightest colour is the
// ground fill (it shows through as the channels); the other four
// colours fill the cells via a bag whose first tokens hold each
// non-ground colour exactly once, so every colour appears in every
// render; flow lines and rings cycle through the non-ground colours
// and the darkest colour.
//
// Aspect handling: seeds span the full W x H frame and every polygon
// is clipped to the frame rectangle, so landscape and portrait both
// fill edge to edge; circles are not used for cells, and the only
// round marks (junction dots) are true circles. In the Drift family
// the diagram is computed in a rotated, anisotropically stretched
// space and mapped back, so cells elongate along the flow direction
// without any stretching of the drawn marks themselves.
//
// Traits (exactly 4, real): Cells (cells actually drawn), Palette,
// Flow % (channel segments carrying a flow line / all channel
// segments), Relief (number of cells carrying nested rings).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients;
// flat fills and strokes only (low-alpha overlays allowed).
// Draw ops are count-bounded (seeds 40-70, a few hundred strokes).
//
// Originality boundary: the cellular geometry, channel-walking flow
// lines, ring grammar, family parameters and palette roles below are
// original to GENARTLAB; the GART pattern supplied only the principle
// (Voronoi islands + currents through the channels).
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Islands  [islands]  — cells as the subject, few flow lines
//   Channels [channels] — flow lines dominate, cells pale
//   Rings    [rings]    — most cells carry nested contour rings
//   Drift    [drift]    — seeds drifted along a flow direction so
//                          cells elongate
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'islands',  name: 'Islands' },
    { id: 'channels', name: 'Channels' },
    { id: 'rings',    name: 'Rings' },
    { id: 'drift',    name: 'Drift' }
  ];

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
    var ground = sorted[sorted.length - 1];
    var ink = sorted[0];
    var fills = cols.filter(function (c) { return c !== ground; });
    if (!fills.length) fills = cols.slice();
    return { ground: ground, ink: ink, fills: fills };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each fill colour exactly once (shuffled),
     so the first cells guarantee every non-ground colour; later
     tokens repeat. The ground is the fill, so all 5 colours are
     drawn in every render. */
  function makeBag(rng, colours) {
    var bag = shuffle(rng, colours.slice())
      .concat(shuffle(rng, colours.concat(colours, colours)));
    var pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, colours.concat(colours)); pos = 0; }
        return bag[pos++];
      }
    };
  }

  /* ---- polygon helpers (plain [x, y] arrays) ---- */
  function clipHalfPlane(poly, mx, my, dx, dy) {
    /* keep points p with (p - m) . d <= 0 */
    var out = [];
    if (!poly.length) return out;
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length];
      var da = (a[0] - mx) * dx + (a[1] - my) * dy;
      var db = (b[0] - mx) * dx + (b[1] - my) * dy;
      var aIn = da <= 0, bIn = db <= 0;
      if (aIn) out.push(a);
      if (aIn !== bIn) {
        var t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return out;
  }
  function clipRect(poly, x0, y0, x1, y1) {
    var p = poly;
    p = clipHalfPlane(p, x1, y0, 1, 0);  /* x <= x1 */
    p = clipHalfPlane(p, x0, y0, -1, 0); /* x >= x0 */
    p = clipHalfPlane(p, x0, y1, 0, 1);  /* y <= y1 */
    p = clipHalfPlane(p, x0, y0, 0, -1); /* y >= y0 */
    return p;
  }
  function centroid(poly) {
    var cx = 0, cy = 0;
    for (var i = 0; i < poly.length; i++) { cx += poly[i][0]; cy += poly[i][1]; }
    return [cx / poly.length, cy / poly.length];
  }
  /* inset polygon toward its centroid by a fixed distance */
  function insetPoly(poly, dist) {
    var c = centroid(poly);
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var vx = poly[i][0] - c[0], vy = poly[i][1] - c[1];
      var len = Math.sqrt(vx * vx + vy * vy);
      if (len < 1e-6) { out.push([poly[i][0], poly[i][1]]); continue; }
      var nl = Math.max(0.5, len - dist);
      out.push([c[0] + vx * (nl / len), c[1] + vy * (nl / len)]);
    }
    return out;
  }
  function polyArea(poly) {
    var a = 0;
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return Math.abs(a) / 2;
  }
  function tracePoly(ctx, poly) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (var i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['voronoi-flow'] = {
    id: 'voronoi-flow',
    name: 'VORONOI FLOW',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F7F3EA', '#2E4A6B', '#C96A5A', '#E0A458', '#7FB3B0'];
      var paletteName = options.paletteName || 'VORONOI FLOW Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.fills);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* family parameters */
      var flowTarget, ringRate, cellAlpha, gap, ringStep;
      if (fam.id === 'islands') {
        flowTarget = 0.18 + rng() * 0.12; ringRate = 0.15;
        cellAlpha = 0.95; gap = S * 0.005; ringStep = S * 0.010;
      } else if (fam.id === 'channels') {
        flowTarget = 0.70 + rng() * 0.20; ringRate = 0.10;
        cellAlpha = 0.55; gap = S * 0.007; ringStep = S * 0.010;
      } else if (fam.id === 'rings') {
        flowTarget = 0.35 + rng() * 0.15; ringRate = 0.70 + rng() * 0.20;
        cellAlpha = 0.92; gap = S * 0.005; ringStep = S * 0.009;
      } else { /* drift */
        flowTarget = 0.45 + rng() * 0.20; ringRate = 0.20;
        cellAlpha = 0.93; gap = S * 0.005; ringStep = S * 0.010;
      }

      /* ---- drift transform: rotate by flow angle, stretch along it ---- */
      var theta = rng() * Math.PI;
      var co = Math.cos(theta), si = Math.sin(theta);
      var sx = 1, sy = 1;
      if (fam.id === 'drift') { sx = 1.45; sy = 0.70; }
      function toT(x, y) {
        var u = co * x + si * y, v = -si * x + co * y;
        return [u * sx, v * sy];
      }
      function fromT(u, v) {
        var uu = u / sx, vv = v / sy;
        return [co * uu - si * vv, si * uu + co * vv];
      }

      /* ---- seeds: uniform with a soft minimum spacing ---- */
      var n = 40 + Math.floor(rng() * 31); /* 40-70 */
      var minD = S * 0.045;
      var seeds = [];
      var tries = 0;
      while (seeds.length < n && tries < n * 40) {
        tries++;
        var px = W * (0.02 + rng() * 0.96), py = H * (0.02 + rng() * 0.96);
        var ok = true;
        for (var s = 0; s < seeds.length; s++) {
          var dx = px - seeds[s].x, dy = py - seeds[s].y;
          if (dx * dx + dy * dy < minD * minD) { ok = false; break; }
        }
        if (ok) seeds.push({ x: px, y: py });
      }
      while (seeds.length < n) {
        seeds.push({ x: W * (0.02 + rng() * 0.96), y: H * (0.02 + rng() * 0.96) });
      }
      var tSeeds = seeds.map(function (p) { return toT(p.x, p.y); });

      /* transformed frame bbox (corners mapped, then expanded) */
      var corners = [toT(0, 0), toT(W, 0), toT(W, H), toT(0, H)];
      var bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
      for (var c = 0; c < 4; c++) {
        bx0 = Math.min(bx0, corners[c][0]); by0 = Math.min(by0, corners[c][1]);
        bx1 = Math.max(bx1, corners[c][0]); by1 = Math.max(by1, corners[c][1]);
      }
      var mgn = S * 0.05;
      bx0 -= mgn; by0 -= mgn; bx1 += mgn; by1 += mgn;

      /* ---- Voronoi cells by half-plane clipping ---- */
      var cells = []; /* screen-space polygons, one per seed */
      for (var i = 0; i < n; i++) {
        /* nearest neighbours first (14 is plenty: nearer bisectors
           already bound the cell before farther ones could cut it) */
        var dists = [];
        for (var j = 0; j < n; j++) {
          if (j === i) continue;
          var ddx = tSeeds[j][0] - tSeeds[i][0], ddy = tSeeds[j][1] - tSeeds[i][1];
          dists.push({ j: j, d: ddx * ddx + ddy * ddy });
        }
        dists.sort(function (a, b) { return a.d - b.d; });
        var poly = [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]];
        var take = Math.min(14, dists.length);
        for (var k = 0; k < take && poly.length >= 3; k++) {
          var nb = tSeeds[dists[k].j];
          var mx = (tSeeds[i][0] + nb[0]) / 2, my = (tSeeds[i][1] + nb[1]) / 2;
          poly = clipHalfPlane(poly, mx, my, nb[0] - tSeeds[i][0], nb[1] - tSeeds[i][1]);
        }
        if (poly.length < 3) continue;
        var screen = poly.map(function (p) { return fromT(p[0], p[1]); });
        screen = clipRect(screen, 0, 0, W, H);
        if (screen.length >= 3 && polyArea(screen) > S * S * 0.0004) cells.push(screen);
      }
      var cellCount = cells.length;

      /* ---- channel segments: pairs of cells sharing an edge ---- */
      var eps = S * 0.002;
      var segments = []; /* {a, b, x, y} midpoint in screen space */
      var incident = []; /* per cell: list of segment indices */
      for (var ci = 0; ci < cellCount; ci++) incident.push([]);
      for (var a = 0; a < cellCount; a++) {
        for (var b = a + 1; b < cellCount; b++) {
          var mids = [];
          for (var va = 0; va < cells[a].length; va++) {
            for (var vb = 0; vb < cells[b].length; vb++) {
              var ex = cells[a][va][0] - cells[b][vb][0];
              var ey = cells[a][va][1] - cells[b][vb][1];
              if (ex * ex + ey * ey < eps * eps) {
                mids.push([(cells[a][va][0] + cells[b][vb][0]) / 2,
                           (cells[a][va][1] + cells[b][vb][1]) / 2]);
              }
            }
          }
          if (mids.length >= 2) {
            /* the shared edge runs between the first two matched
               midpoints; its centre is the channel point */
            var seg = {
              a: a, b: b,
              x: (mids[0][0] + mids[1][0]) / 2,
              y: (mids[0][1] + mids[1][1]) / 2
            };
            incident[a].push(segments.length);
            incident[b].push(segments.length);
            segments.push(seg);
          }
        }
      }

      /* ---- flow lines: walk channel segments along adjacency ---- */
      var usedSeg = {};
      var usedCount = 0;
      var flows = []; /* polylines of {x, y} */
      var flowAttempts = 0;
      while (segments.length && usedCount / segments.length < flowTarget && flowAttempts < 80) {
        flowAttempts++;
        var start = Math.floor(rng() * segments.length);
        if (usedSeg[start]) continue;
        var path = [{ x: segments[start].x, y: segments[start].y }];
        usedSeg[start] = true; usedCount++;
        var curCell = rng() < 0.5 ? segments[start].a : segments[start].b;
        var prevSeg = start;
        var steps = 4 + Math.floor(rng() * 6);
        for (var st = 0; st < steps; st++) {
          var cand = incident[curCell].filter(function (si) { return si !== prevSeg && !usedSeg[si]; });
          if (!cand.length) break;
          var next = cand[Math.floor(rng() * cand.length)];
          path.push({ x: segments[next].x, y: segments[next].y });
          usedSeg[next] = true; usedCount++;
          curCell = segments[next].a === curCell ? segments[next].b : segments[next].a;
          prevSeg = next;
        }
        if (path.length >= 2) flows.push(path);
      }
      var flowPct = segments.length ? Math.round(usedCount / segments.length * 100) : 0;

      /* ---- rings: nested inset outlines in a subset of cells ---- */
      var ringed = 0;
      var ringPlan = []; /* {cell, depth} */
      for (var ri = 0; ri < cellCount; ri++) {
        if (rng() < ringRate) {
          var depth = fam.id === 'rings' ? 2 + Math.floor(rng() * 2) : 1 + Math.floor(rng() * 2);
          ringPlan.push({ cell: ri, depth: depth });
          ringed++;
        }
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* cells: inset so the ground shows through as fine channels.
         The bag's first tokens hold each fill colour once, so the
         first cells guarantee all four non-ground colours. */
      var cellCols = [];
      for (var di = 0; di < cellCount; di++) {
        var col = bag.next();
        cellCols.push(col);
        var inner = insetPoly(cells[di], gap);
        if (inner.length < 3 || polyArea(inner) < 4) continue;
        tracePoly(ctx, inner);
        ctx.fillStyle = alpha(col, cellAlpha);
        ctx.fill();
      }

      /* rings: nested inset outlines, darkest colour, low alpha */
      ctx.strokeStyle = alpha(P.ink, 0.45);
      ctx.lineWidth = Math.max(1, S * 0.0018);
      for (var rp = 0; rp < ringPlan.length; rp++) {
        var rc = cells[ringPlan[rp].cell];
        for (var rd = 1; rd <= ringPlan[rp].depth; rd++) {
          var ring = insetPoly(rc, gap + rd * ringStep);
          if (ring.length < 3 || polyArea(ring) < 4) break;
          tracePoly(ctx, ring);
          ctx.stroke();
        }
      }

      /* flow lines: cycle the non-ground colours, thin and strong */
      var flowCols = shuffle(rng, P.fills.slice());
      ctx.lineWidth = Math.max(1, S * 0.0028);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (var fi = 0; fi < flows.length; fi++) {
        var fcol = flowCols[fi % flowCols.length];
        ctx.strokeStyle = alpha(fcol, 0.85);
        ctx.beginPath();
        ctx.moveTo(flows[fi][0].x, flows[fi][0].y);
        for (var fp = 1; fp < flows[fi].length; fp++) {
          ctx.lineTo(flows[fi][fp].x, flows[fi][fp].y);
        }
        ctx.stroke();
        /* junction dot at the flow's start: a true circle */
        ctx.beginPath();
        ctx.arc(flows[fi][0].x, flows[fi][0].y, Math.max(1, S * 0.003), 0, Math.PI * 2);
        ctx.fillStyle = alpha(fcol, 0.9);
        ctx.fill();
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Cells', value: cellCount },
          { name: 'Palette', value: paletteName },
          { name: 'Flow %', value: flowPct + '%' },
          { name: 'Relief', value: ringed }
        ]
      };
    }
  };
})();
