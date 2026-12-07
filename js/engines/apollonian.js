// APOLLONIAN — exact tangency circle packing for GENARTLAB
// (designed 6 Dec 2026 from the GART study §7 proposal 2, "Orbital
// Packing / Apollonian Gasket": Descartes & Elisabeth, 1643).
//
// Concept: start from a valid mutually-tangent seed configuration and
// fill every curvilinear triangular gap with the exact kissing circle,
// generation after generation, until circles fall below a minimum
// radius or the draw cap is reached. Nothing is placed approximately:
// every circle is computed from Descartes' theorem, so every circle
// is exactly tangent to the three circles that bound its gap.
//
// Descartes' theorem (curvature form): for three mutually tangent
// circles with signed curvatures k1, k2, k3 (k = 1/r, negative for an
// enclosing circle), the curvature k4 of a fourth circle tangent to
// all three is
//   k4 = k1 + k2 + k3 ± 2*sqrt(k1*k2 + k2*k3 + k3*k1)
// and its centre follows from the complex Descartes formula, with
// z_i the complex centres and the SAME sign choice in both:
//   z4 = (k1*z1 + k2*z2 + k3*z3
//         ± 2*sqrt(k1*k2*z1*z2 + k2*k3*z2*z3 + k3*k1*z3*z1)) / k4
// Both sign branches are computed and each candidate is accepted
// only if it fits inside the bounding region and overlaps no existing
// circle (within a small epsilon); the rejected branch is the outer
// Soddy circle, or a circle that already exists. A gap bounded by a
// straight baseline instead of a third circle (Ford Row) uses the
// exact Ford-circle rule: 1/sqrt(r4) = 1/sqrt(r1) + 1/sqrt(r2), with
// the centre placed 2*sqrt(r1*r4) from the left parent.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Gasket      [gasket]  — classic Apollonian gasket inside a
//                           bounding circle (two half-radius seeds)
//   Orbital     [orbital] — ring of mutually tangent circles around
//                           a centre circle, inner gaps filled; the
//                           bounding ring is a frame only, NOT a gap
//                           member (a ring tangent to its bound IS a
//                           Steiner chain — keeping the bound out of
//                           the gaps is what makes this family its
//                           own picture: filled star gaps inside,
//                           clean crescents of ground outside)
//   Ford Row    [ford]    — row of tangent circles sitting on a
//                           baseline, gaps filled above
//   Steiner Ring [steiner]— chain of tangent circles between two
//                           concentric circles, gaps filled
//
// Palette roles (no hardcoded colours): the lightest colour is the
// ground fill; the darkest colour is the ink (bounding ring, baseline
// and thin circle outlines). The other four colours cycle through the
// circles by generation via a bag whose first tokens hold each colour
// exactly once, so every colour appears in every render: ground as
// fill, ink as ring/outline, the four bag colours as circle fills.
//
// Aspect handling: all radii scale from the short edge and every
// composition is centred, so circles stay TRUE circles at any aspect
// (no stretching or cropping); the Ford row spans width fractions
// with radii from the short edge. Draw ops are count-bounded
// (circles capped at 600; texture layers add only a bounded number
// of extra strokes/dots per render).
//
// Texture (engraved, never painted over the geometry): fine
// concentric rings on the bare ground before any circle is drawn;
// inside every circle, seeded concentric hatch rings (more rings on
// bigger circles) plus cross-hatch on the largest circles, clipped
// to the circle and coloured to contrast with its fill (ground on
// dark fills, ink on light fills); a stipple field of seeded dots
// that lands only on bare ground outside every circle; and a tiny
// rivet at each recorded tangency point. Tangency itself is
// untouched — textures are drawn, never computed into, the packing.
//
// Traits (exactly 4, real): Generation (family), Palette, Depth (max
// generation reached), Balance (% of the bounding area — bounding
// circle for the ring families, bounding rectangle for Ford Row —
// covered by drawn circles; circles are disjoint, so the sum of
// their areas is exact).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
//
// Originality note: the principle is after Descartes / the Apollonian
// gasket as documented in the GART study; the seed constructions, the
// family set, the palette roles, the gap-queue packing loop and the
// traits are original to GENARTLAB. BEADCHAIN stays the loose,
// watercolour circle engine; this one is the precise one.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'gasket',  name: 'Gasket' },
    { id: 'orbital', name: 'Orbital' },
    { id: 'ford',    name: 'Ford Row' },
    { id: 'steiner', name: 'Steiner Ring' }
  ];
  var LINE = -1; /* gap member marker: the Ford baseline, not a circle */
  var MAX_CIRCLES = 600;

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
    /* every non-ground colour is a circle-fill colour (ink included),
       so all five palette colours are drawn in every render */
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
     so the first circles guarantee every colour; later tokens repeat. */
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

  /* ---- complex arithmetic (for the complex Descartes formula) ---- */
  function cSqrt(re, im) {
    var m = Math.sqrt(re * re + im * im);
    var a = Math.sqrt(Math.max(0, (m + re) / 2));
    var b = Math.sqrt(Math.max(0, (m - re) / 2));
    if (im < 0) b = -b;
    return { re: a, im: b };
  }

  /* Soddy circles of three mutually tangent circles a, b, c.
     Returns 0-2 candidates {x, y, r}; callers validate each one. */
  function soddy(a, b, c) {
    var k1 = a.k, k2 = b.k, k3 = c.k;
    var disc = k1 * k2 + k2 * k3 + k3 * k1;
    if (disc < 0) {
      if (disc < -1e-12) return [];
      disc = 0;
    }
    var root = Math.sqrt(disc);
    /* complex product terms k_i*k_j*z_i*z_j */
    var wRe = k1 * k2 * (a.x * b.x - a.y * b.y)
            + k2 * k3 * (b.x * c.x - b.y * c.y)
            + k3 * k1 * (c.x * a.x - c.y * a.y);
    var wIm = k1 * k2 * (a.x * b.y + a.y * b.x)
            + k2 * k3 * (b.x * c.y + b.y * c.x)
            + k3 * k1 * (c.x * a.y + c.y * a.x);
    var sq = cSqrt(wRe, wIm);
    var out = [];
    for (var s = 0; s < 2; s++) {
      var sign = s === 0 ? 1 : -1;
      var k4 = k1 + k2 + k3 + sign * 2 * root;
      if (k4 <= 1e-9) continue; /* zero/negative curvature: a line, not a circle */
      var zRe = k1 * a.x + k2 * b.x + k3 * c.x + sign * 2 * sq.re;
      var zIm = k1 * a.y + k2 * b.y + k3 * c.y + sign * 2 * sq.im;
      out.push({ x: zRe / k4, y: zIm / k4, r: 1 / k4 });
    }
    return out;
  }

  /* Exact kissing circle between two circles sitting on a baseline:
     1/sqrt(r) = 1/sqrt(r1) + 1/sqrt(r2); centre 2*sqrt(r1*r) from
     the left parent, at height r above the line. */
  function fordKiss(a, b, y0) {
    var left = a.x <= b.x ? a : b;
    var r = 1 / Math.pow(1 / Math.sqrt(left.r) + 1 / Math.sqrt((a.x <= b.x ? b : a).r), 2);
    return { x: left.x + 2 * Math.sqrt(left.r * r), y: y0 - r, r: r };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['apollonian'] = {
    id: 'apollonian',
    name: 'APOLLONIAN',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F7F3EA', '#2E4A6B', '#C96A5A', '#E0A458', '#7FB3B0'];
      var paletteName = options.paletteName || 'APOLLONIAN Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.fills);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      var minR = S * 0.004;
      var EPS = S * 1e-6;
      var circles = []; /* {x, y, r, k, gen, bound} */
      var bound = null; /* {x, y, r} bounding circle (ring families) */
      var y0 = null;    /* baseline y (Ford Row) */
      var gaps = [];    /* triples of circle indices, or LINE for the baseline */
      var seenGap = {};

      function addCircle(x, y, r, gen, isBound) {
        if (circles.length >= MAX_CIRCLES) return -1;
        var idx = circles.length;
        circles.push({ x: x, y: y, r: r,
                       k: isBound ? -1 / r : 1 / r,
                       gen: gen, bound: !!isBound });
        return idx;
      }
      function gapKey(a, b, c) {
        var t = [a, b, c].sort(function (p, q) { return p - q; });
        return t[0] + ',' + t[1] + ',' + t[2];
      }
      function pushGap(a, b, c) {
        var key = gapKey(a, b, c);
        if (!seenGap[key]) { seenGap[key] = 1; gaps.push([a, b, c]); }
      }

      /* Tangent-point markers: recorded as circles are placed (seeds
         and gap fills alike), drawn later as tiny rivets exactly
         where two circles kiss. r = the smaller partner's radius, so
         markers between dust circles can be thinned at draw time. */
      var tangentMarks = [];
      function markTangent(a, b) {
        var dx = b.x - a.x, dy = b.y - a.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        var t = a.r / d;
        tangentMarks.push({ x: a.x + dx * t, y: a.y + dy * t,
                            r: Math.min(a.r, b.r) });
      }
      function markTangentBound(boundC, inner) {
        var dx = inner.x - boundC.x, dy = inner.y - boundC.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        tangentMarks.push({ x: boundC.x + dx / d * boundC.r,
                            y: boundC.y + dy / d * boundC.r, r: inner.r });
      }
      function markTangentLine(c, lineY) {
        tangentMarks.push({ x: c.x, y: lineY, r: c.r });
      }

      /* A candidate is accepted only if it is a real circle above the
         minimum radius, fits inside the bounding region, and overlaps
         no existing circle (tangency, within EPS, is allowed). */
      function valid(cand) {
        if (!isFinite(cand.x) || !isFinite(cand.y) || !isFinite(cand.r)) return false;
        if (cand.r < minR) return false;
        if (cand.x < -EPS || cand.x > W + EPS || cand.y < -EPS || cand.y > H + EPS) return false;
        if (bound) {
          if (cand.r >= bound.r) return false;
          var db = Math.sqrt((cand.x - bound.x) * (cand.x - bound.x)
                           + (cand.y - bound.y) * (cand.y - bound.y));
          if (db + cand.r > bound.r + EPS) return false;
        }
        if (y0 !== null && cand.y + cand.r > y0 + EPS) return false;
        for (var i = 0; i < circles.length; i++) {
          var e = circles[i];
          if (e.bound) continue; /* containment checked above */
          var d = Math.sqrt((cand.x - e.x) * (cand.x - e.x)
                          + (cand.y - e.y) * (cand.y - e.y));
          if (d < e.r + cand.r - EPS) return false;
        }
        return true;
      }

      /* ---- seeds ---- */
      var cx = W / 2 + (rng() - 0.5) * S * 0.06;
      var cy = H / 2 + (rng() - 0.5) * S * 0.06;
      var n, s, R, i, a, ring, chain;
      if (fam.id === 'gasket') {
        /* bounding circle + two half-radius circles tangent to it and
           to each other; the two gaps are the upper/lower lobes */
        R = S * (0.40 + rng() * 0.04);
        bound = { x: cx, y: cy, r: R };
        var bi = addCircle(cx, cy, R, 0, true);
        var g1 = addCircle(cx - R / 2, cy, R / 2, 0, false);
        var g2 = addCircle(cx + R / 2, cy, R / 2, 0, false);
        pushGap(bi, g1, g2);
        markTangent(circles[g1], circles[g2]);
        markTangentBound(bound, circles[g1]);
        markTangentBound(bound, circles[g2]);
      } else if (fam.id === 'orbital') {
        /* centre circle + ring of n mutually tangent circles around
           it; only the INNER gaps (centre + two ring circles) are
           filled. The bounding ring is a frame set 10% beyond the
           ring's outer extent — deliberately NOT tangent, so it is
           not a gap member. (A ring tangent to its bound is exactly
           a Steiner chain; this is what keeps Orbital distinct.) */
        n = 5 + Math.floor(rng() * 3);
        s = Math.sin(Math.PI / n);
        var oR = S * (0.34 + rng() * 0.05);
        var orc = oR / (1 + 2 * s / (1 - s));
        var orr = orc * s / (1 - s);
        var odd = orc + orr;
        bound = { x: cx, y: cy, r: (odd + orr) * 1.10 };
        var oc = addCircle(cx, cy, orc, 0, false);
        ring = [];
        var off = rng() * Math.PI * 2;
        for (i = 0; i < n; i++) {
          a = off + i * Math.PI * 2 / n;
          ring.push(addCircle(cx + Math.cos(a) * odd, cy + Math.sin(a) * odd, orr, 0, false));
        }
        for (i = 0; i < n; i++) {
          pushGap(oc, ring[i], ring[(i + 1) % n]);
          markTangent(circles[oc], circles[ring[i]]);
          markTangent(circles[ring[i]], circles[ring[(i + 1) % n]]);
        }
      } else if (fam.id === 'ford') {
        /* row of circles sitting on a baseline, each tangent to its
           neighbours; radii scaled so the row spans ~80% of the width */
        n = 5 + Math.floor(rng() * 2);
        y0 = H * (0.78 + rng() * 0.06);
        var radii = [];
        for (i = 0; i < n; i++) radii.push(S * (0.05 + rng() * 0.06));
        var span = radii[0] + radii[n - 1];
        for (i = 0; i < n - 1; i++) span += 2 * Math.sqrt(radii[i] * radii[i + 1]);
        var scale = Math.min(W * 0.80 / span, 1.75);
        for (i = 0; i < n; i++) radii[i] *= scale;
        span *= scale;
        var x = (W - span) / 2 + radii[0];
        var row = [];
        for (i = 0; i < n; i++) {
          row.push(addCircle(x, y0 - radii[i], radii[i], 0, false));
          markTangentLine(circles[row[i]], y0);
          if (i < n - 1) x += 2 * Math.sqrt(radii[i] * radii[i + 1]);
        }
        for (i = 0; i < n - 1; i++) {
          pushGap(LINE, row[i], row[i + 1]);
          markTangent(circles[row[i]], circles[row[i + 1]]);
        }
      } else { /* steiner */
        /* chain of n circles between two concentric circles, each
           tangent to both and to its neighbours */
        n = 5 + Math.floor(rng() * 3);
        s = Math.sin(Math.PI / n);
        R = S * (0.38 + rng() * 0.06);
        var r0 = R * (1 - s) / (1 + s);
        var sr = (R - r0) / 2;
        var sd = r0 + sr;
        bound = { x: cx, y: cy, r: R };
        var si = addCircle(cx, cy, R, 0, true);
        var sc = addCircle(cx, cy, r0, 0, false);
        chain = [];
        var soff = rng() * Math.PI * 2;
        for (i = 0; i < n; i++) {
          a = soff + i * Math.PI * 2 / n;
          chain.push(addCircle(cx + Math.cos(a) * sd, cy + Math.sin(a) * sd, sr, 0, false));
        }
        for (i = 0; i < n; i++) {
          pushGap(si, sc, chain[i]);
          pushGap(si, chain[i], chain[(i + 1) % n]);
          pushGap(sc, chain[i], chain[(i + 1) % n]);
          markTangentBound(bound, circles[chain[i]]);
          markTangent(circles[sc], circles[chain[i]]);
          markTangent(circles[chain[i]], circles[chain[(i + 1) % n]]);
        }
      }

      /* ---- fill gaps generation after generation ---- */
      var head = 0;
      while (head < gaps.length && circles.length < MAX_CIRCLES) {
        var t = gaps[head++];
        var cands;
        if (t[0] === LINE || t[1] === LINE || t[2] === LINE) {
          var pair = [];
          for (var q = 0; q < 3; q++) if (t[q] !== LINE) pair.push(circles[t[q]]);
          cands = [fordKiss(pair[0], pair[1], y0)];
        } else {
          cands = soddy(circles[t[0]], circles[t[1]], circles[t[2]]);
        }
        var gen = 0;
        for (var g2 = 0; g2 < 3; g2++) {
          if (t[g2] === LINE) continue;
          gen = Math.max(gen, circles[t[g2]].gen);
        }
        gen += 1;
        for (var ci = 0; ci < cands.length; ci++) {
          if (circles.length >= MAX_CIRCLES) break;
          if (!valid(cands[ci])) continue;
          var ni = addCircle(cands[ci].x, cands[ci].y, cands[ci].r, gen, false);
          if (ni < 0) continue;
          for (var p = 0; p < 3; p++) {
            if (t[p] === LINE) markTangentLine(cands[ci], y0);
            else if (circles[t[p]].bound) markTangentBound(circles[t[p]], cands[ci]);
            else markTangent(circles[t[p]], cands[ci]);
          }
          pushGap(t[0], t[1], ni);
          pushGap(t[1], t[2], ni);
          pushGap(t[2], t[0], ni);
        }
      }

      /* ---- draw ---- */
      var filled = [];
      var maxGen = 0;
      var sumArea = 0;
      var xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;
      for (var f = 0; f < circles.length; f++) {
        var cc = circles[f];
        if (cc.bound) continue;
        filled.push(cc);
        if (cc.gen > maxGen) maxGen = cc.gen;
        sumArea += Math.PI * cc.r * cc.r;
        if (cc.x - cc.r < xMin) xMin = cc.x - cc.r;
        if (cc.x + cc.r > xMax) xMax = cc.x + cc.r;
        if (cc.y - cc.r < yMin) yMin = cc.y - cc.r;
        if (cc.y + cc.r > yMax) yMax = cc.y + cc.r;
      }
      filled.sort(function (p, q) { return p.gen - q.gen; });

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      /* Background fine-line engraving: concentric rings around the
         composition centre, drawn FIRST so every circle covers them.
         They texture the bare ground (Orbital's crescents, the whole
         sky above the Ford row) and never touch a circle. */
      ctx.strokeStyle = alpha(P.ink, 0.05);
      ctx.lineWidth = Math.max(1, S * 0.0006);
      var ringStep = S * 0.028;
      var maxRing = Math.sqrt(W * W + H * H) / 2 + ringStep;
      for (var rr = ringStep; rr < maxRing; rr += ringStep) {
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      }
      /* circles generation by generation; colour cycles via the bag.
         Each circle gets engraved texture clipped inside it: fine
         concentric hatch rings, and cross-hatch on the largest
         circles. The texture colour contrasts with the fill (ground
         on dark fills, ink on light fills), so it reads on every
         palette colour and never spills past the circle edge. */
      var hatchAngle = rng() * Math.PI;
      var hatchCos = Math.cos(hatchAngle), hatchSin = Math.sin(hatchAngle);
      ctx.lineWidth = Math.max(1, S * 0.0016);
      ctx.strokeStyle = alpha(P.ink, 0.30);
      for (var d = 0; d < filled.length; d++) {
        var c = filled[d];
        var fill = bag.next();
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = fill; ctx.fill();
        var tex = lumOf(fill) < 0.30 ? P.ground : P.ink;
        ctx.save();
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.985, 0, Math.PI * 2);
        ctx.clip();
        if (c.r > S * 0.10) {
          /* largest circles: cross-hatch both ways, then rings */
          var spacing = S * 0.022;
          ctx.strokeStyle = alpha(tex, 0.07);
          ctx.lineWidth = Math.max(1, S * 0.0007);
          var span = c.r * 2;
          var nLines = Math.floor(span / spacing);
          for (var hl = -nLines; hl <= nLines; hl++) {
            var off = hl * spacing;
            ctx.beginPath();
            ctx.moveTo(c.x - hatchCos * span - hatchSin * off,
                       c.y - hatchSin * span + hatchCos * off);
            ctx.lineTo(c.x + hatchCos * span - hatchSin * off,
                       c.y + hatchSin * span + hatchCos * off);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(c.x + hatchSin * span - hatchCos * off,
                       c.y - hatchCos * span - hatchSin * off);
            ctx.lineTo(c.x - hatchSin * span - hatchCos * off,
                       c.y + hatchCos * span - hatchSin * off);
            ctx.stroke();
          }
        }
        if (c.r > S * 0.008) {
          /* engraved hatch rings: seeded radii, more rings on bigger
             circles; the smallest dust circles get a single ring */
          var nRings = c.r > S * 0.05 ? 3 : (c.r > S * 0.02 ? 2 : 1);
          ctx.strokeStyle = alpha(tex, 0.14);
          ctx.lineWidth = Math.max(1, S * 0.0008);
          for (var rg = 0; rg < nRings; rg++) {
            var frac = (0.78 - rg * 0.26) + (rng() - 0.5) * 0.08;
            ctx.beginPath();
            ctx.arc(c.x, c.y, Math.max(c.r * 0.08, c.r * frac), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
        ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(P.ink, 0.30);
        ctx.lineWidth = Math.max(1, S * 0.0016);
        ctx.stroke();
      }
      /* Stipple / speckle field in the gaps: seeded dots that land
         only on bare ground (outside every filled circle, with a
         small margin), so the curvilinear gaps and open ground get a
         grain without ever covering a circle. Bounded attempts. */
      var stippled = 0, stipTries = 0;
      ctx.fillStyle = alpha(P.ink, 0.28);
      while (stippled < 700 && stipTries < 1600) {
        stipTries++;
        var px = rng() * W, py = rng() * H;
        var hit = false;
        for (var sp = 0; sp < filled.length; sp++) {
          var fc = filled[sp];
          var ddx = px - fc.x, ddy = py - fc.y;
          var m = fc.r + S * 0.002;
          if (ddx * ddx + ddy * ddy < m * m) { hit = true; break; }
        }
        if (hit) continue;
        stippled++;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.8, S * 0.0011), 0, Math.PI * 2);
        ctx.fill();
      }
      /* bounding ring or baseline, in full ink */
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = Math.max(2, S * 0.004);
      if (bound) {
        ctx.beginPath(); ctx.arc(bound.x, bound.y, bound.r, 0, Math.PI * 2); ctx.stroke();
      }
      if (y0 !== null) {
        ctx.beginPath();
        ctx.moveTo(xMin - S * 0.02, y0);
        ctx.lineTo(xMax + S * 0.02, y0);
        ctx.stroke();
      }
      /* Tangent-point markers: a tiny rivet exactly where two
         circles kiss (ink dot with a ground pin). Only tangencies
         between circles above dust size, so dense rims stay clean. */
      for (var tm = 0; tm < tangentMarks.length; tm++) {
        var mk = tangentMarks[tm];
        if (mk.r < S * 0.008) continue;
        var mr = Math.max(1, S * 0.0018);
        ctx.beginPath(); ctx.arc(mk.x, mk.y, mr, 0, Math.PI * 2);
        ctx.fillStyle = alpha(P.ink, 0.55); ctx.fill();
        ctx.beginPath(); ctx.arc(mk.x, mk.y, mr * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = alpha(P.ground, 0.9); ctx.fill();
      }
      ctx.restore();

      /* Balance: % of the bounding area covered by drawn circles.
         Ring families bound by the bounding circle; Ford Row by the
         bounding rectangle of all drawn circles. Circles are
         disjoint (tangent only), so the area sum is exact. */
      var boundArea = bound
        ? Math.PI * bound.r * bound.r
        : (xMax - xMin) * (yMax - yMin);
      var fillPct = boundArea > 0 ? Math.round(100 * sumArea / boundArea) : 0;

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Generation', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Depth', value: maxGen },
          { name: 'Balance', value: fillPct + '%' }
        ]
      };
    }
  };
})();
