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
// Richness pass (6 Dec 2026): the first version read as plain —
// flat beads, one faint wash, a dead-flat empty ground and straight
// hairline links. The beads now have layered depth (double rims, an
// inner ring, a pale highlight, a stronger double wash), some beads
// carry a small satellite cluster, one hero bead per render has a
// patterned fill, links vary (straight / curved / dotted), and the
// ground has low-alpha speckle plus a few large faint wash blooms.
// The sparse constellation identity is kept: beads still live only
// on the chain/ring/cluster paths, and most of the frame is ground.
//
// Watercolour feel, flat tools only: flat fills plus same-colour
// offset wash blobs and soft rims at low alpha (no gradients, no
// texture images). Bead edges are slightly irregular: small
// same-colour satellite dots break the perfect circle.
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
// true circles. Draw ops are count-bounded (beads capped at 44,
// speckle 150, wash blooms 7).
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
      var rMin = S * 0.012, rMax = S * 0.105;

      /* ---- bead paths: list of {x, y, r, col, hero, cluster} ---- */
      var beads = [];
      var MAXB = 44;
      function addBead(x, y, r) {
        if (beads.length >= MAXB) return null;
        r = Math.max(rMin, Math.min(rMax, r));
        /* keep beads whole: never half-clipped by the frame edge */
        x = Math.max(r, Math.min(W - r, x));
        y = Math.max(r, Math.min(H - r, y));
        var b = { x: x, y: y, r: r, col: bag.next(), hero: false,
                  cluster: 0, satA: rng() * Math.PI * 2 };
        beads.push(b);
        return b;
      }
      function radius() {
        /* layered sizes: tiny / small / medium / occasional large */
        var u = rng();
        if (u < 0.14) return S * (0.012 + rng() * 0.010); /* tiny */
        if (u < 0.32) return S * (0.068 + rng() * 0.022); /* large */
        if (u < 0.66) return S * (0.038 + rng() * 0.024); /* medium */
        return S * (0.020 + rng() * 0.018);                /* small */
      }
      if (fam.id === 'chain' || fam.id === 'twin') {
        var chains = fam.id === 'twin' ? 2 : 1;
        for (var ch = 0; ch < chains; ch++) {
          var yBase = H * (fam.id === 'twin' ? (0.30 + ch * 0.40) : 0.50);
          var amp = H * (0.16 + rng() * 0.10);
          var waves = 1.2 + rng() * 0.8;
          var ph = rng() * Math.PI * 2;
          var t = 0;
          while (t < 1 && beads.length < MAXB) {
            var x = W * (0.08 + t * 0.84);
            var y = yBase + Math.sin(t * Math.PI * waves + ph) * amp;
            var r = radius();
            addBead(x, y, r);
            /* step along the path roughly by bead diameter so beads
               touch or nearly touch their neighbours */
            t += (r * 0.95) / (W * 0.84);
          }
        }
      } else if (fam.id === 'ring') {
        var cx = W / 2, cy = H / 2;
        var rx = W * (0.28 + rng() * 0.06), ry = H * (0.28 + rng() * 0.06);
        var a = rng() * Math.PI * 2;
        var aStart = a;
        var guard = 0;
        while (guard++ < 60 && beads.length < MAXB - 4) {
          var bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
          var br = radius();
          addBead(bx, by, br);
          /* angular step from bead size so beads touch along the ring */
          a += (br * 1.05) / Math.max(rx, ry) * (0.9 + rng() * 0.3);
          if (a > aStart + Math.PI * 2) break;
        }
      } else { /* cluster: diagonal random walk, top-right to bottom-left */
        var px = W * (0.62 + rng() * 0.15), py = H * (0.14 + rng() * 0.10);
        var steps = 17 + Math.floor(rng() * 6);
        for (var k = 0; k < steps && beads.length < MAXB - 6; k++) {
          addBead(px, py, radius());
          px += (-W * 0.05 + (rng() - 0.5) * W * 0.06);
          py += H * 0.05 + (rng() - 0.5) * H * 0.05;
          px = Math.max(W * 0.08, Math.min(W * 0.92, px));
          py = Math.max(H * 0.08, Math.min(H * 0.92, py));
        }
        /* a few satellites off the main walk */
        for (var s = 0; s < 5 && beads.length < MAXB; s++) {
          var b = beads[Math.floor(rng() * beads.length)];
          addBead(b.x + (rng() - 0.5) * S * 0.24, b.y + (rng() - 0.5) * S * 0.24, radius() * 0.7);
        }
      }

      /* one hero bead: the largest bead, patterned fill (below) */
      var hero = null;
      for (var hi = 0; hi < beads.length; hi++)
        if (!hero || beads[hi].r > hero.r) hero = beads[hi];
      if (hero) hero.hero = true;
      /* small satellite clusters on ~1 in 3 medium/large beads */
      for (var ci = 0; ci < beads.length; ci++) {
        if (beads[ci].r >= S * 0.038 && rng() < 0.34)
          beads[ci].cluster = 2 + Math.floor(rng() * 2); /* 2-3 minis */
      }

      /* ---- links between consecutive beads (same chain order) ---- */
      var pairs = Math.max(0, beads.length - 1);
      var linked = 0;
      var linkFlags = [], linkStyle = [];
      for (var li = 0; li < pairs; li++) {
        var on = rng() < linkRate;
        linkFlags.push(on);
        if (on) linked++;
        /* varied link styles: straight / curved / dotted */
        var u2 = rng();
        linkStyle.push(u2 < 0.5 ? 'straight' : (u2 < 0.8 ? 'curved' : 'dotted'));
      }
      var linkPct = pairs ? Math.round(linked / pairs * 100) : 0;

      /* ---- ground field texture (seeded, low alpha) ---- */
      var speckCols = P.beads.concat([P.ink]);
      var blooms = [];
      for (var bl = 0; bl < 7; bl++) {
        var br2 = S * (0.05 + rng() * 0.06);
        blooms.push({ x: br2 + rng() * Math.max(1, W - 2 * br2),
                      y: br2 + rng() * Math.max(1, H - 2 * br2),
                      r: br2,
                      col: speckCols[Math.floor(rng() * speckCols.length)],
                      a: 0.04 + rng() * 0.03 });
      }
      var specks = [];
      for (var sp = 0; sp < 150; sp++)
        specks.push({ x: rng() * W, y: rng() * H,
                      r: S * (0.0015 + rng() * 0.0045),
                      col: speckCols[Math.floor(rng() * speckCols.length)],
                      a: 0.04 + rng() * 0.08 });

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);
      /* faint wash blooms + speckle: the ground is no longer dead flat */
      for (var bi2 = 0; bi2 < blooms.length; bi2++) {
        ctx.beginPath(); ctx.arc(blooms[bi2].x, blooms[bi2].y, blooms[bi2].r, 0, Math.PI * 2);
        ctx.fillStyle = alpha(blooms[bi2].col, blooms[bi2].a); ctx.fill();
      }
      for (var si = 0; si < specks.length; si++) {
        ctx.beginPath(); ctx.arc(specks[si].x, specks[si].y, specks[si].r, 0, Math.PI * 2);
        ctx.fillStyle = alpha(specks[si].col, specks[si].a); ctx.fill();
      }
      /* links first (beads drawn over their ends) */
      ctx.strokeStyle = P.ink;
      ctx.lineCap = 'round';
      for (var l = 0; l < pairs; l++) {
        if (!linkFlags[l]) continue;
        var b0 = beads[l], b1 = beads[l + 1];
        ctx.lineWidth = Math.max(1, S * 0.0035);
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(b0.x, b0.y);
        if (linkStyle[l] === 'curved') {
          var mx = (b0.x + b1.x) / 2, my = (b0.y + b1.y) / 2;
          var dx = b1.x - b0.x, dy = b1.y - b0.y;
          var dl = Math.sqrt(dx * dx + dy * dy) || 1;
          var off = (rng() - 0.5) * S * 0.16;
          ctx.quadraticCurveTo(mx + (-dy / dl) * off, my + (dx / dl) * off, b1.x, b1.y);
        } else if (linkStyle[l] === 'dotted') {
          ctx.setLineDash([1, S * 0.012]);
          ctx.lineWidth = Math.max(1.5, S * 0.005);
          ctx.lineTo(b1.x, b1.y);
        } else {
          ctx.lineTo(b1.x, b1.y);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
      /* beads: double wash + flat fill + pale highlight + inner ring
         + double rim + satellite dot(s) + optional mini-cluster */
      for (var bi = 0; bi < beads.length; bi++) {
        var b = beads[bi];
        var col = b.col;
        var satA = b.satA;
        /* wash blobs: one large soft, one smaller denser, same colour */
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(satA) * b.r * 0.22, b.y + Math.sin(satA) * b.r * 0.16,
                b.r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.30); ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(satA + 2.1) * b.r * 0.30,
                b.y + Math.sin(satA + 2.1) * b.r * 0.24, b.r * 0.55, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.22); ctx.fill();
        /* flat fill */
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.95); ctx.fill();
        /* hero bead: patterned fill — concentric rings + dot ring */
        if (b.hero) {
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.72, 0, Math.PI * 2);
          ctx.strokeStyle = alpha(P.ground, 0.55);
          ctx.lineWidth = Math.max(1, b.r * 0.06); ctx.stroke();
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2);
          ctx.strokeStyle = alpha(P.ink, 0.35);
          ctx.lineWidth = Math.max(1, b.r * 0.05); ctx.stroke();
          for (var hd = 0; hd < 6; hd++) {
            var ha = hd / 6 * Math.PI * 2 + satA;
            ctx.beginPath();
            ctx.arc(b.x + Math.cos(ha) * b.r * 0.58, b.y + Math.sin(ha) * b.r * 0.58,
                    Math.max(1, b.r * 0.06), 0, Math.PI * 2);
            ctx.fillStyle = alpha(P.ground, 0.7); ctx.fill();
          }
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.16, 0, Math.PI * 2);
          ctx.fillStyle = alpha(P.ink, 0.4); ctx.fill();
        }
        /* pale highlight, top-left — watercolour light */
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.20, b.y - b.r * 0.24, b.r * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = alpha(P.ground, 0.28); ctx.fill();
        /* inner ring */
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.55, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(col, 0.45);
        ctx.lineWidth = Math.max(1, b.r * 0.05); ctx.stroke();
        /* double rim: ink outer, same-colour inner */
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.99, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(P.ink, 0.28);
        ctx.lineWidth = Math.max(1, b.r * 0.045); ctx.stroke();
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.86, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(col, 0.5);
        ctx.lineWidth = Math.max(1, b.r * 0.05); ctx.stroke();
        /* satellite dot breaking the perfect circle */
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(satA + 1.2) * b.r * 0.95,
                b.y + Math.sin(satA + 1.2) * b.r * 0.95, b.r * 0.16, 0, Math.PI * 2);
        ctx.fillStyle = alpha(col, 0.55); ctx.fill();
        /* small bead cluster orbiting this bead */
        for (var mc = 0; mc < b.cluster; mc++) {
          var ma = satA + 0.9 + mc * 1.7;
          var mr = b.r * (0.20 + ((mc * 37) % 10) / 100);
          var mx2 = b.x + Math.cos(ma) * b.r * 1.28;
          var my2 = b.y + Math.sin(ma) * b.r * 1.28;
          var mcol = speckCols[(mc + bi) % speckCols.length];
          ctx.beginPath(); ctx.arc(mx2, my2, mr, 0, Math.PI * 2);
          ctx.fillStyle = alpha(mcol, 0.9); ctx.fill();
          ctx.beginPath(); ctx.arc(mx2, my2, mr * 0.9, 0, Math.PI * 2);
          ctx.strokeStyle = alpha(P.ink, 0.3);
          ctx.lineWidth = Math.max(1, mr * 0.12); ctx.stroke();
        }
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
