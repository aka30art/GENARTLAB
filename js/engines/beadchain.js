// BEADCHAIN — original sparse bubble-constellation engine for
// GENARTLAB (designed 6 Dec 2026 from the user's watercolour bubble
// reference images: chains/rings/clusters of varied-size circles,
// linked by thin lines, on large empty ground).
//
// Concept: a few dozen beads of very different sizes wander across
// the frame in a single loose chain, a ring, a diagonal cluster or
// twin chains. Most beads touch or nearly touch their neighbours;
// thin ink links join some (not all) consecutive pairs, so the chain
// reads as a constellation, not a necklace. Large negative space is
// the point — the ground is most of the picture.
//
// Watercolour feel, flat tools only: each bead is a flat fill plus a
// same-colour offset wash blob and a soft rim at low alpha (no
// gradients, no texture images). Bead edges are slightly irregular:
// a small same-colour satellite dot breaks the perfect circle.
//
// Originality boundary: the chain/ring/cluster layouts, bead-size
// grammar, link-rate trait and palette roles below are original to
// GENARTLAB; the references supplied only the visual idea (varied
// circles, thin links, sparse composition).
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   S-Chain  [chain]   — one S-curve chain across the frame
//   Ring     [ring]    — a closed ring with a large empty centre
//   Cluster  [cluster] — a diagonal cluster, few or no links
//   Twin     [twin]    — two parallel S-chains
//
// Palette roles (no hardcoded colours): the lightest colour is the
// paper ground; the darkest colour is the link ink; the other three
// colours cycle through the beads via a bag whose first tokens hold
// each bead colour once, so every colour appears in every render:
// ground as fill, ink as links, three bead colours as beads.
//
// Aspect handling: bead radii scale from the short edge; paths span
// the full W x H fractions, so chains stretch across landscape and
// portrait alike; ring radii follow each axis (ellipse), beads stay
// true circles. Draw ops are count-bounded (beads capped at 30).
//
// Traits (exactly 4, real): Form (family), Palette, Beads (beads
// actually drawn), Link % (linked consecutive pairs / all pairs).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'chain',   name: 'S-Chain' },
    { id: 'ring',    name: 'Ring' },
    { id: 'cluster', name: 'Cluster' },
    { id: 'twin',    name: 'Twin' }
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
    var beads = cols.filter(function (c) { return c !== ground && c !== ink; });
    if (beads.length < 4) beads = cols.filter(function (c) { return c !== ground; });
    if (!beads.length) beads = [ink];
    return { ground: ground, ink: ink, beads: beads };
  }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /* bag: first tokens hold each bead colour exactly once (shuffled),
     so the first beads guarantee every colour; later tokens repeat. */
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

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['beadchain'] = {
    id: 'beadchain',
    name: 'BEADCHAIN',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F7F3EA', '#2E4A6B', '#C96A5A', '#E0A458', '#7FB3B0'];
      var paletteName = options.paletteName || 'BEADCHAIN Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var bag = makeBag(rng, P.beads);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var linkRate = 0.45 + rng() * 0.5; /* 45-95% of pairs linked */
      var rMin = S * 0.022, rMax = S * 0.088;

      /* ---- bead paths: list of {x, y, r} ---- */
      var beads = [];
      function addBead(x, y, r) {
        if (beads.length >= 30) return;
        beads.push({ x: x, y: y, r: Math.max(rMin, Math.min(rMax, r)) });
      }
      function radius() {
        /* varied sizes: mostly small/medium, occasional large */
        var u = rng();
        if (u < 0.18) return S * (0.068 + rng() * 0.020);
        if (u < 0.55) return S * (0.040 + rng() * 0.022);
        return S * (0.022 + rng() * 0.018);
      }
      if (fam.id === 'chain' || fam.id === 'twin') {
        var chains = fam.id === 'twin' ? 2 : 1;
        for (var ch = 0; ch < chains; ch++) {
          var yBase = H * (fam.id === 'twin' ? (0.30 + ch * 0.40) : 0.50);
          var amp = H * (0.16 + rng() * 0.10);
          var waves = 1.2 + rng() * 0.8;
          var ph = rng() * Math.PI * 2;
          var t = 0;
          while (t < 1 && beads.length < 30) {
            var x = W * (0.08 + t * 0.84);
            var y = yBase + Math.sin(t * Math.PI * waves + ph) * amp;
            var r = radius();
            addBead(x, y, r);
            /* step along the path roughly by bead diameter so beads
               touch or nearly touch their neighbours */
            t += (r * 1.5) / (W * 0.84);
          }
        }
      } else if (fam.id === 'ring') {
        var cx = W / 2, cy = H / 2;
        var rx = W * (0.30 + rng() * 0.08), ry = H * (0.30 + rng() * 0.08);
        var rot = rng() * Math.PI;
        var a = rng() * Math.PI * 2;
        var aStart = a;
        var guard = 0;
        while (guard++ < 40 && beads.length < 28) {
          var bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
          var br = radius();
          addBead(bx, by, br);
          /* angular step from bead size so beads touch along the ring */
          a += (br * 1.6) / Math.max(rx, ry) * (0.9 + rng() * 0.3);
          if (a > aStart + Math.PI * 2) break;
        }
      } else { /* cluster: diagonal random walk, top-right to bottom-left */
        var px = W * (0.62 + rng() * 0.15), py = H * (0.14 + rng() * 0.10);
        var steps = 12 + Math.floor(rng() * 6);
        for (var k = 0; k < steps && beads.length < 28; k++) {
          addBead(px, py, radius());
          px += (-W * 0.055 + (rng() - 0.5) * W * 0.06);
          py += H * 0.055 + (rng() - 0.5) * H * 0.05;
          px = Math.max(W * 0.08, Math.min(W * 0.92, px));
          py = Math.max(H * 0.08, Math.min(H * 0.92, py));
        }
        /* a few satellites off the main walk */
        for (var s = 0; s < 3 && beads.length < 30; s++) {
          var b = beads[Math.floor(rng() * beads.length)];
          addBead(b.x + (rng() - 0.5) * S * 0.22, b.y + (rng() - 0.5) * S * 0.22, radius() * 0.7);
        }
      }

      /* ---- links between consecutive beads (same chain order) ---- */
      var pairs = Math.max(0, beads.length - 1);
      var linked = 0;
      var linkFlags = [];
      for (var li = 0; li < pairs; li++) {
        var on = rng() < linkRate;
        linkFlags.push(on);
        if (on) linked++;
      }
      var linkPct = pairs ? Math.round(linked / pairs * 100) : 0;

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      /* links first (beads drawn over their ends) */
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = Math.max(1, S * 0.0035);
      for (var l = 0; l < pairs; l++) {
        if (!linkFlags[l]) continue;
        ctx.beginPath();
        ctx.moveTo(beads[l].x, beads[l].y);
        ctx.lineTo(beads[l + 1].x, beads[l + 1].y);
        ctx.stroke();
      }
      /* beads: flat fill + same-colour wash blob + soft rim + satellite */
      for (var bi = 0; bi < beads.length; bi++) {
        var b = beads[bi];
        var col = bag.next();
        var satA = rng() * Math.PI * 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.92); ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(satA) * b.r * 0.18, b.y + Math.sin(satA) * b.r * 0.12,
                b.r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.30); ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.98, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(col, 0.35);
        ctx.lineWidth = Math.max(1, b.r * 0.07); ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(satA + 1.2) * b.r * 0.95,
                b.y + Math.sin(satA + 1.2) * b.r * 0.95, b.r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.5); ctx.fill();
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Form', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Beads', value: beads.length },
          { name: 'Link %', value: linkPct + '%' }
        ]
      };
    }
  };
})();
