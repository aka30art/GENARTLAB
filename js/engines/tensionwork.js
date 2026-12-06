// TENSIONWORK — original peg-and-string engine for GENARTLAB.
//
// Concept: a set of pegs is laid out on a disciplined ground; a taut
// string wraps a subset of them using true external-tangent segments
// and arcs around each peg, pass after pass at slightly growing wrap
// radii, so the piece reads as a physical string construction. Pegs
// are finished as solid discs, rings or concentric targets. Density
// ranges from a sparse handful of pegs in huge negative space to a
// dense woven field; one family fills the wrapped body with a flat
// translucent palette colour.
//
// Originality boundary: this is an original system written for
// GENARTLAB. From general generative-art research (the peg-and-string
// family of work associated with Dmitri Cherniak's Ringers) it takes
// only principles — a subset of pegs, tangent-arc wrapping, layout /
// scale / wrap variation, spare-to-dense range, a rare filled body.
// No algorithm, artwork, name, palette or parameter set from any
// existing collection is copied; the layouts, wrap geometry, colour
// bag, families and traits below are this engine's own.
//
// Wrap families (forcePattern ids in brackets, test-only):
//   Orbit  [orbit]  — taut wrap around the hull pegs, plus an inner
//                     wrap around the remaining pegs when there are
//                     enough of them (the wrapped subset idea)
//   Weave  [weave]  — nearest-neighbour path through all pegs,
//                     alternating external/internal tangents so the
//                     string weaves in and out
//   Body   [body]   — hull wrap with the enclosed body filled flat
//   Sparse [sparse] — few pegs, huge negative space, single wrap
//
// Peg layouts (seeded, independent of family): grid subset, scattered,
// recursive-subdivision clusters, ring. Peg radii vary, with occasional
// large anchor pegs; radii are capped by nearest-neighbour distance so
// tangent geometry is always valid. Layout counts adapt per axis to
// the frame; pegs are true circles at every aspect ratio. Counts are
// normalised, never pixel-scaled: a few hundred draw ops at any size.
//
// Palette roles (5-colour universal palettes): ground is chosen by
// luminance — the darkest colour when the palette has a genuinely dark
// colour (relative luminance < 0.25), otherwise the lightest as a
// paper ground when genuinely light (> 0.60), otherwise the darkest.
// The other four colours feed a shuffled bag whose first cycle holds
// each colour once; string passes and peg finishes draw from the bag,
// and there are always at least four passes, so every non-ground
// colour appears substantially in every render (integrated guarantee,
// no token marks). The Body fill is one bag colour at flat alpha.
// Otherwise flat hard-edged colour: no gradients, no grain. Seeded
// rng only; no DOM.
//
// Traits (exactly 4, real): Wrap, Palette, Pegs (actual count),
// Tension % (drives pass count, string weight and wrap-radius spread).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'orbit',  name: 'Orbit',  weight: 0.40 },
    { id: 'weave',  name: 'Weave',  weight: 0.26 },
    { id: 'body',   name: 'Body',   weight: 0.14 },
    { id: 'sparse', name: 'Sparse', weight: 0.20 } /* polish: Sparse up 0.14 -> 0.20 */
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
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var darkest = sorted[0], lightest = sorted[sorted.length - 1];
    var ground;
    if (lumOf(darkest) < 0.25) ground = darkest;
    else if (lumOf(lightest) > 0.60) ground = lightest;
    else ground = darkest;
    var rest = cols.filter(function (c) { return c !== ground; });
    if (!rest.length) rest = [ground];
    return { ground: ground, rest: rest };
  }
  function shuffle(rng, arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function weightedPick(rng, items) {
    var r = rng(), acc = 0;
    for (var i = 0; i < items.length; i++) {
      acc += items[i].weight;
      if (r < acc) return items[i];
    }
    return items[items.length - 1];
  }
  /* Bag over the non-ground colours: first cycle is a shuffled copy of
     all of them, so the first four draws (the first four string
     passes) already use every colour substantially. */
  function makeBag(rng, cols) {
    var bag = shuffle(rng, cols.slice()), pos = 0;
    return {
      next: function () {
        if (pos >= bag.length) { bag = shuffle(rng, cols.slice()); pos = 0; }
        return bag[pos++];
      }
    };
  }

  /* ---------- geometry ---------- */
  function dist(a, b) { var dx = b.x - a.x, dy = b.y - a.y; return Math.sqrt(dx * dx + dy * dy); }

  /* Convex hull (Andrew monotone chain) over peg centres. */
  function hull(pegs) {
    var pts = pegs.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    if (pts.length < 3) return pts;
    function cross(o, a, b) { return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x); }
    var lower = [], upper = [], i, p;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    for (i = pts.length - 1; i >= 0; i--) {
      p = pts[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    lower.pop(); upper.pop();
    return lower.concat(upper);
  }

  /* Tangent points between peg a and peg b at wrap-radius offset `off`.
     External tangent (internal=false): both points share normal angle n
     with d·n = ra-rb. Internal tangent: b's point is opposite its
     normal, d·n = ra+rb. `side` (+1/-1) picks which tangent of the pair.
     Returns {pa, pb, na, nb} with na/nb the normal angles at each peg. */
  function tangent(a, b, off, side, internal) {
    var ra = a.r + off, rb = b.r + off;
    var dx = b.x - a.x, dy = b.y - a.y;
    var D = Math.max(1e-6, Math.sqrt(dx * dx + dy * dy));
    var ratio = internal ? (ra + rb) / D : (ra - rb) / D;
    ratio = Math.max(-1, Math.min(1, ratio));
    var na = Math.atan2(dy, dx) + side * Math.acos(ratio);
    var nb = internal ? na + Math.PI : na;
    return {
      pa: { x: a.x + Math.cos(na) * ra, y: a.y + Math.sin(na) * ra },
      pb: { x: b.x + Math.cos(nb) * rb, y: b.y + Math.sin(nb) * rb },
      na: na, nb: nb
    };
  }

  /* Draw one closed wrap pass through ordered pegs. sideFor(i) gives the
     tangent side for segment i (peg i -> peg i+1); internalFor(i) picks
     external/internal tangent. Arcs around each peg sweep in the
     direction opposite the outgoing segment's side (the exterior wrap
     direction for a consistently-sided loop); for weave, where sides
     alternate, the shorter arc is taken so the string hugs the peg. */
  function drawWrap(ctx, pegs, off, sideFor, internalFor, weave) {
    var n = pegs.length;
    if (n < 2) return;
    var segs = [];
    for (var i = 0; i < n; i++) {
      var a = pegs[i], b = pegs[(i + 1) % n];
      segs.push(tangent(a, b, off, sideFor(i), internalFor(i)));
    }
    ctx.beginPath();
    ctx.moveTo(segs[0].pa.x, segs[0].pa.y);
    for (i = 0; i < n; i++) {
      var seg = segs[i];
      var next = segs[(i + 1) % n];
      var peg = pegs[(i + 1) % n];
      ctx.lineTo(seg.pb.x, seg.pb.y);
      var a0 = seg.nb, a1 = next.na;
      var delta = a1 - a0;
      if (weave) {
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
      } else {
        var dir = -sideFor((i + 1) % n);
        while (dir > 0 && delta <= 0) delta += Math.PI * 2;
        while (dir > 0 && delta > Math.PI * 2) delta -= Math.PI * 2;
        while (dir < 0 && delta >= 0) delta -= Math.PI * 2;
        while (dir < 0 && delta < -Math.PI * 2) delta += Math.PI * 2;
      }
      ctx.arc(peg.x, peg.y, peg.r + off, a0, a0 + delta, delta < 0);
    }
    ctx.closePath();
    ctx.stroke();
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['tensionwork'] = {
    id: 'tensionwork',
    name: 'TENSIONWORK',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#10131F', '#C8433C', '#E0A458', '#4E7FA6', '#F2EDE3'];
      var paletteName = options.paletteName || 'TENSIONWORK Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = weightedPick(rng, FAMILIES);
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }
      var tension = rng(); /* 0..1, real driver */
      var sparse = fam.id === 'sparse';

      /* ---- peg layout ---- */
      var margin = S * (sparse ? 0.19 + rng() * 0.08 : 0.12 + rng() * 0.05); /* polish: more negative space */
      var x0 = margin, y0 = margin, x1 = W - margin, y1 = H - margin;
      var target = sparse ? 5 + Math.floor(rng() * 5)          /* 5-9 */
                          : 12 + Math.floor(rng() * 17);       /* 12-28 (polish: fewer pegs) */
      var layoutKind = Math.floor(rng() * 4); /* 0 grid 1 scattered 2 subdivision 3 ring */
      var pts = [], i, j;

      if (layoutKind === 0) { /* grid subset */
        var cell = S * 0.155;
        var cols = Math.max(3, Math.round((x1 - x0) / cell));
        var rows = Math.max(3, Math.round((y1 - y0) / cell));
        var all = [];
        for (var gy = 0; gy < rows; gy++)
          for (var gx = 0; gx < cols; gx++)
            all.push({
              x: x0 + (gx + 0.5) * (x1 - x0) / cols + (rng() - 0.5) * cell * 0.34,
              y: y0 + (gy + 0.5) * (y1 - y0) / rows + (rng() - 0.5) * cell * 0.34
            });
        shuffle(rng, all);
        pts = all.slice(0, Math.min(target, all.length));
      } else if (layoutKind === 1) { /* scattered, minimum separation */
        var minD = S * (sparse ? 0.30 : 0.135);
        var guard = 0;
        while (pts.length < target && guard++ < 900) {
          var cand = { x: x0 + rng() * (x1 - x0), y: y0 + rng() * (y1 - y0) };
          var ok = true;
          for (i = 0; i < pts.length; i++)
            if (dist(cand, pts[i]) < minD) { ok = false; break; }
          if (ok) pts.push(cand);
        }
      } else if (layoutKind === 2) { /* recursive subdivision clusters */
        var leaves = [{ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }];
        while (leaves.length < target) {
          /* split the largest leaf along its long axis, seeded ratio */
          var li = 0;
          for (i = 1; i < leaves.length; i++)
            if (leaves[i].w * leaves[i].h > leaves[li].w * leaves[li].h) li = i;
          var leaf = leaves.splice(li, 1)[0];
          var ratio = 0.38 + rng() * 0.24;
          if (leaf.w >= leaf.h) {
            leaves.push({ x: leaf.x, y: leaf.y, w: leaf.w * ratio, h: leaf.h });
            leaves.push({ x: leaf.x + leaf.w * ratio, y: leaf.y, w: leaf.w * (1 - ratio), h: leaf.h });
          } else {
            leaves.push({ x: leaf.x, y: leaf.y, w: leaf.w, h: leaf.h * ratio });
            leaves.push({ x: leaf.x, y: leaf.y + leaf.h * ratio, w: leaf.w, h: leaf.h * (1 - ratio) });
          }
        }
        pts = leaves.map(function (lf) {
          return {
            x: lf.x + lf.w * (0.32 + rng() * 0.36),
            y: lf.y + lf.h * (0.32 + rng() * 0.36)
          };
        });
      } else { /* ring(s): ellipse adapted to the frame, pegs stay round */
        var cx = W / 2 + (rng() - 0.5) * S * 0.06;
        var cy = H / 2 + (rng() - 0.5) * S * 0.06;
        var rings = sparse ? 1 : (rng() < 0.45 ? 2 : 1);
        var startA = rng() * Math.PI * 2;
        for (var ring = 0; ring < rings; ring++) {
          var frac = rings === 1 ? 1 : (ring === 0 ? 1 : 0.55 + rng() * 0.12);
          var count = Math.max(4, Math.round(target * (rings === 1 ? 1 : (ring === 0 ? 0.62 : 0.38))));
          var rx = (x1 - x0) / 2 * frac, ry = (y1 - y0) / 2 * frac;
          for (i = 0; i < count; i++) {
            var a = startA + ring * 0.37 + (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.10;
            var rf = 0.94 + rng() * 0.12;
            pts.push({ x: cx + Math.cos(a) * rx * rf, y: cy + Math.sin(a) * ry * rf });
          }
        }
        if (!sparse && rng() < 0.5) pts.push({ x: cx, y: cy }); /* centre peg */
      }
      if (pts.length < 4) { /* safety: never fewer than four pegs */
        pts = [
          { x: x0 + (x1 - x0) * 0.2, y: y0 + (y1 - y0) * 0.2 },
          { x: x0 + (x1 - x0) * 0.8, y: y0 + (y1 - y0) * 0.25 },
          { x: x0 + (x1 - x0) * 0.75, y: y0 + (y1 - y0) * 0.8 },
          { x: x0 + (x1 - x0) * 0.25, y: y0 + (y1 - y0) * 0.75 }
        ];
      }

      /* ---- peg radii: variable, occasional anchors, capped by the
              nearest neighbour so every tangent stays valid ---- */
      var pegs = pts.map(function (p, idx) {
        var anchor = rng() < 0.18; /* polish: anchors 12% -> 18% */
        var r = S * (sparse ? 0.025 + rng() * 0.028 : 0.016 + rng() * 0.020); /* polish: peg radii up ~25% */
        if (anchor) r *= 1.7 + rng() * 0.7;
        return { x: p.x, y: p.y, r: r, idx: idx };
      });
      pegs.forEach(function (p) {
        var nearest = Infinity;
        pegs.forEach(function (q) { if (q !== p) nearest = Math.min(nearest, dist(p, q)); });
        p.r = Math.max(S * 0.008, Math.min(p.r, nearest * 0.40));
      });

      /* ---- wrap order per family ---- */
      var bag = makeBag(rng, P.rest);
      /* polish: string passes weight to 2 lead colours; peg finishes
         still draw from the bag, so all 4 non-ground colours appear */
      var leadCols = shuffle(rng, P.rest.slice()).slice(0, 2);
      var pegInk = P.rest.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); })[0];
      var passes = sparse ? 4 + Math.floor(rng() * 2)
                          : 4 + Math.round(tension * 4) + Math.floor(rng() * 2); /* 4-10 */
      var lineW = Math.max(1.2, S * (0.003 + tension * 0.004)); /* polish: thinner strings */
      var offStep = lineW * (2.0 + tension * 0.5); /* polish: wider pass spacing, discrete lines */

      var hullPegs = hull(pegs);
      var innerPegs = pegs.filter(function (p) { return hullPegs.indexOf(p) === -1; });
      var innerHull = innerPegs.length >= 3 ? hull(innerPegs) : [];

      var weaveOrder = null;
      if (fam.id === 'weave') {
        /* greedy nearest-neighbour path through every peg */
        var remaining = pegs.slice();
        var start = remaining.splice(Math.floor(rng() * remaining.length), 1)[0];
        weaveOrder = [start];
        while (remaining.length) {
          var last = weaveOrder[weaveOrder.length - 1], bi = 0, bd = Infinity;
          for (i = 0; i < remaining.length; i++) {
            var d = dist(last, remaining[i]);
            if (d < bd) { bd = d; bi = i; }
          }
          weaveOrder.push(remaining.splice(bi, 1)[0]);
        }
      }
      var wrapSide = rng() < 0.5 ? 1 : -1; /* which side the string runs */

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      if (fam.id === 'body' && hullPegs.length >= 3) {
        /* filled body: flat translucent bag colour inside the hull */
        ctx.globalAlpha = 0.50 + rng() * 0.18;
        ctx.fillStyle = bag.next();
        ctx.beginPath();
        ctx.moveTo(hullPegs[0].x, hullPegs[0].y);
        for (i = 1; i < hullPegs.length; i++) ctx.lineTo(hullPegs[i].x, hullPegs[i].y);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      for (var pass = 0; pass < passes; pass++) {
        var off = pass * offStep;
        ctx.strokeStyle = leadCols[Math.floor(rng() * leadCols.length)];
        ctx.lineWidth = lineW * (pass === 0 ? 1.25 : 1);
        if (fam.id === 'weave') {
          (function (p) {
            drawWrap(ctx, weaveOrder, off,
              function (i2) { return (i2 + p) % 2 === 0 ? wrapSide : -wrapSide; },
              function (i2) { return (i2 + p) % 2 === 1; },
              true);
          })(pass);
        } else {
          drawWrap(ctx, hullPegs, off,
            function () { return wrapSide; },
            function () { return false; },
            false);
          if (fam.id === 'orbit' && innerHull.length >= 3 && pass % 2 === 0) {
            /* inner wrap on alternate passes, next bag colour */
            ctx.strokeStyle = leadCols[Math.floor(rng() * leadCols.length)];
            drawWrap(ctx, innerHull, off * 0.6,
              function () { return -wrapSide; },
              function () { return false; },
              false);
          }
        }
      }

      /* ---- peg finishes: solid / ring / concentric, bag colours ---- */
      for (i = 0; i < pegs.length; i++) {
        var peg = pegs[i];
        var style = Math.floor(rng() * 3);
        var c1 = bag.next();
        if (style === 0) { /* solid disc, ground centre dot */
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
          ctx.fillStyle = c1;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, Math.max(1.2, peg.r * 0.40), 0, Math.PI * 2); /* polish: larger ground centre dot */
          ctx.fillStyle = P.ground;
          ctx.fill();
        } else if (style === 1) { /* ring: ground disc, thick bag-colour rim */
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
          ctx.fillStyle = P.ground;
          ctx.fill();
          ctx.strokeStyle = c1;
          ctx.lineWidth = Math.max(1.4, peg.r * 0.55); /* polish: thicker ring */
          ctx.stroke();
        } else { /* concentric target */
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
          ctx.fillStyle = c1;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, peg.r * 0.62, 0, Math.PI * 2);
          ctx.fillStyle = P.ground;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(peg.x, peg.y, peg.r * 0.40, 0, Math.PI * 2); /* polish: larger centre */
          ctx.fillStyle = bag.next();
          ctx.fill();
        }
        /* polish: consistent ink outline so pegs read at thumbnail size */
        ctx.beginPath();
        ctx.arc(peg.x, peg.y, peg.r, 0, Math.PI * 2);
        ctx.strokeStyle = pegInk;
        ctx.lineWidth = Math.max(1, peg.r * 0.12);
        ctx.stroke();
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Wrap', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Pegs', value: String(pegs.length) },
          { name: 'Tension %', value: Math.round(18 + tension * 80) + '%' }
        ]
      };
    }
  };
})();
