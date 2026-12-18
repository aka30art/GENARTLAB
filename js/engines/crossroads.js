// CROSSROADS — original urban-intersection generative engine for
// GENARTLAB (designed in-house 6 Dec 2026, user request: next engines
// themed on pipeline routes / highways / intersections).
//
// Concept: a city plan as abstract geometry. Streets cut a grid of
// blocks; blocks hold tinted plots and small solid buildings;
// intersections get zebra crosswalks, signal heads and one-way
// arrows. The plan reads at a glance: the street network is the
// drawing, the blocks are the colour field, the signals are the
// punctuation. No text, no icons beyond road symbology.
//
// Originality boundary: this engine takes only general principles
// common in cartography and generative art — street grids, diagonal
// avenues, roundabouts, one-way systems, crosswalk and signal
// symbology. The plan-generation rules, families, palette roles and
// traits below are original to GENARTLAB; no existing collection's
// algorithm, composition or output is copied.
//
// District families (4, uniform pool; forcePattern ids in brackets):
//   Downtown Grid [grid]   — regular street grid, signals and
//                             crosswalks at seeded intersections
//   Diagonal Cut  [diagonal] — the grid cut by one or two wide
//                             diagonal avenues, triangular blocks
//   One-Way Maze  [oneway] — jittered grid, some streets removed,
//                             one-way arrows, dead-end stubs
//   Roundabout    [roundabout] — one or two true-circle roundabouts
//                             with radiating streets and a grid frame
//
// Continuous seeded variation: street counts and spacing, jitter,
// avenue angles, roundabout size and position, signal placement,
// building density, block tint. Same family rarely repeats.
//
// Palette roles (no hardcoded colours): the lightest colour is the
// paper ground (city-plan identity, as in a printed plan); the
// darkest colour is the street ink; the other three colours cycle
// through block tints, buildings and signal heads via shuffled bags
// whose first tokens hold each accent, so every accent appears in
// substantial block area in every render. Flat colour + alpha tints
// of palette colours only.
//
// Aspect handling: street counts adapt per axis — more columns when
// wide, more rows when tall — street width and roundabout radii scale
// from the short edge, so blocks keep their proportions and
// roundabouts stay true circles at every ratio. Nothing is stretched
// or cropped. Draw ops are count-bounded (blocks, buildings and
// markings capped), never pixel-scaled.
//
// Traits (exactly 4, real): District (family), Palette, Blocks
// (blocks actually drawn), Signals (signal heads actually drawn).
// Seeded rng only; no DOM, offscreen canvas or ImageData.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'grid',       name: 'Downtown Grid' },
    { id: 'diagonal',   name: 'Diagonal Cut' },
    { id: 'oneway',     name: 'One-Way Maze' },
    { id: 'roundabout', name: 'Roundabout' },
    /* 12-family minimum upgrade (13 Dec 2026): eight new plans */
    { id: 'etoile',      name: 'Étoile Boulevards' },
    { id: 'eixample',    name: 'Chamfered Eixample' },
    { id: 'savannah',    name: 'Ward Squares' },
    { id: 'ringstrasse', name: 'Ring & Old Town' },
    { id: 'collision',   name: 'Grid Collision' },
    { id: 'suburb',      name: 'Cul-de-sac Suburb' },
    { id: 'river',       name: 'River Bridges' },
    { id: 'honeycomb',   name: 'Honeycomb' }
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
    var ground = sorted[sorted.length - 1];   /* lightest = paper */
    var ink = sorted[0];                      /* darkest = streets */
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
  /* bag: the FIRST tokens hold each accent exactly once (shuffled),
     so the first draws guarantee every accent; later tokens are
     shuffled repeats. */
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
  window.GenesisEngines['crossroads'] = {
    id: 'crossroads',
    name: 'CROSSROADS',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F2EDE3', '#1C2733', '#C8552E', '#2E7D74', '#D9A441'];
      var paletteName = options.paletteName || 'CROSSROADS Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);
      var blockBag = makeBag(rng, P.accents);
      var buildBag = makeBag(rng, P.accents);
      var sigBag = makeBag(rng, P.accents);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var streetW = S * (0.028 + rng() * 0.014);
      var blocks = 0, signals = 0;

      /* ---- street grid in pixel space ---- */
      var cols = Math.max(3, Math.round(W / (S * (0.20 + rng() * 0.10))));
      var rows = Math.max(3, Math.round(H / (S * (0.20 + rng() * 0.10))));
      cols = Math.min(cols, 12); rows = Math.min(rows, 12);
      var jitter = fam.id === 'oneway' ? 0.30 : 0.08;
      var xs = [0], ys = [0];
      for (var ci = 0; ci < cols; ci++)
        xs.push((ci + 1) * W / cols + (ci < cols - 1 ? (rng() - 0.5) * jitter * W / cols : 0));
      for (var ri = 0; ri < rows; ri++)
        ys.push((ri + 1) * H / rows + (ri < rows - 1 ? (rng() - 0.5) * jitter * H / rows : 0));
      xs[cols] = W; ys[rows] = H;
      /* removed streets (one-way family): vertical/horizontal gaps */
      var removedV = {}, removedH = {};
      if (fam.id === 'oneway') {
        var remV = 1 + Math.floor(rng() * 2), remH = 1 + Math.floor(rng() * 2);
        for (var rv = 0; rv < remV; rv++) removedV[1 + Math.floor(rng() * (cols - 1))] = true;
        for (var rh = 0; rh < remH; rh++) removedH[1 + Math.floor(rng() * (rows - 1))] = true;
      }
      /* diagonal avenues (diagonal family): 1–2 wide bands */
      var avenues = [];
      if (fam.id === 'diagonal') {
        var nAv = rng() < 0.5 ? 1 : 2;
        for (var av = 0; av < nAv; av++) {
          avenues.push({
            ang: (rng() < 0.5 ? 1 : -1) * (0.35 + rng() * 0.45),
            off: (rng() - 0.5) * S * 0.3,
            w: streetW * (1.6 + rng() * 0.6)
          });
        }
      }
      /* roundabouts (roundabout family): 1–2 true circles */
      var rounds = [];
      if (fam.id === 'roundabout') {
        var nR = rng() < 0.5 ? 1 : 2;
        for (var rb = 0; rb < nR; rb++) {
          rounds.push({
            x: W * (0.28 + rng() * 0.44), y: H * (0.28 + rng() * 0.44),
            r: S * (0.11 + rng() * 0.07)
          });
        }
      }

      function blockRect(c, r) {
        return [xs[c] + streetW / 2, ys[r] + streetW / 2,
                xs[c + 1] - xs[c] - streetW, ys[r + 1] - ys[r] - streetW];
      }
      function drawBlock(c, r) {
        var b = blockRect(c, r);
        if (b[2] < S * 0.02 || b[3] < S * 0.02) return;
        ctx.fillStyle = alpha(blockBag.next(), 0.55);
        ctx.fillRect(b[0], b[1], b[2], b[3]);
        /* buildings: small solid accent rects inside the block */
        var nB = Math.floor(rng() * 4);
        for (var k = 0; k < nB; k++) {
          var bw = b[2] * (0.14 + rng() * 0.22), bh = b[3] * (0.14 + rng() * 0.22);
          var bx = b[0] + rng() * Math.max(1, b[2] - bw), by = b[1] + rng() * Math.max(1, b[3] - bh);
          ctx.fillStyle = buildBag.next();
          ctx.fillRect(bx, by, bw, bh);
        }
        /* a few blocks stay open: a solid accent plot instead */
        if (rng() < 0.12) {
          ctx.fillStyle = alpha(blockBag.next(), 0.85);
          ctx.fillRect(b[0] + b[2] * 0.2, b[1] + b[3] * 0.2, b[2] * 0.6, b[3] * 0.6);
        }
        blocks++;
      }
      /* Dashed lane centre markings: a street running parallel to a
         frame edge carries its marking into that edge instead of
         presenting as one flat ink slab. */
      function laneV(x, y0, y1, w) {
        ctx.fillStyle = P.ground;
        var dw = Math.max(1, w * 0.14), dl = w * 0.55, gap = w * 0.45;
        for (var y = y0; y < y1; y += dl + gap) ctx.fillRect(x - dw / 2, y, dw, Math.min(dl, y1 - y));
      }
      function laneH(y, x0, x1, w) {
        ctx.fillStyle = P.ground;
        var dw = Math.max(1, w * 0.14), dl = w * 0.55, gap = w * 0.45;
        for (var x = x0; x < x1; x += dl + gap) ctx.fillRect(x, y - dw / 2, Math.min(dl, x1 - x), dw);
      }
      function drawStreetV(x) {
        ctx.fillStyle = P.ink;
        ctx.fillRect(x - streetW / 2, 0, streetW, H);
        laneV(x, 0, H, streetW);
      }
      function drawStreetH(y) {
        ctx.fillStyle = P.ink;
        ctx.fillRect(0, y - streetW / 2, W, streetW);
        laneH(y, 0, W, streetW);
      }
      function crosswalk(x, y, horiz) {
        /* zebra stripes across the street at an intersection */
        var stripes = 5, i;
        ctx.fillStyle = P.ground;
        if (horiz) {
          var sw = streetW / stripes;
          for (i = 0; i < stripes; i += 2)
            ctx.fillRect(x - streetW / 2 + i * sw, y - streetW * 0.42, sw * 0.8, streetW * 0.84);
        } else {
          var sh = streetW / stripes;
          for (i = 0; i < stripes; i += 2)
            ctx.fillRect(x - streetW * 0.42, y - streetW / 2 + i * sh, streetW * 0.84, sh * 0.8);
        }
      }
      function signal(x, y) {
        /* signal head: pole + ring + filled disc, accent cycles */
        var col = sigBag.next();
        var r = Math.max(2, streetW * 0.22);
        ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, streetW * 0.07);
        ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = col; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = P.ground; ctx.fill();
        signals++;
      }
      function oneWayArrow(x, y, ang) {
        /* one-way chevron on the street centre line */
        var s = streetW * 0.34;
        ctx.strokeStyle = P.ground;
        ctx.lineWidth = Math.max(1, streetW * 0.10);
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(ang + 2.5) * s, y + Math.sin(ang + 2.5) * s);
        ctx.lineTo(x, y);
        ctx.lineTo(x + Math.cos(ang - 2.5) * s, y + Math.sin(ang - 2.5) * s);
        ctx.stroke();
      }
      function drawAvenue(a) {
        /* wide diagonal band across the whole frame */
        var cx = W / 2, cy = H / 2;
        var dx = Math.cos(a.ang), dy = Math.sin(a.ang);
        var px = -dy, py = dx;
        var len = Math.sqrt(W * W + H * H);
        var x0 = cx - dx * len / 2 + px * a.off, y0 = cy - dy * len / 2 + py * a.off;
        var x1 = cx + dx * len / 2 + px * a.off, y1 = cy + dy * len / 2 + py * a.off;
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = a.w;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = P.ground;
        ctx.lineWidth = Math.max(1, a.w * 0.06);
        ctx.setLineDash([a.w * 0.5, a.w * 0.4]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.setLineDash([]);
      }
      function drawRoundabout(rb) {
        /* ring road: ink annulus, ground centre, dashed circle */
        ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r, 0, Math.PI * 2);
        ctx.fillStyle = P.ink; ctx.fill();
        ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r * 0.62, 0, Math.PI * 2);
        ctx.fillStyle = P.ground; ctx.fill();
        ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r * 0.81, 0, Math.PI * 2);
        ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, rb.r * 0.05);
        ctx.setLineDash([rb.r * 0.22, rb.r * 0.16]); ctx.stroke(); ctx.setLineDash([]);
        /* centre island in an accent + radiating spokes */
        ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r * 0.30, 0, Math.PI * 2);
        ctx.fillStyle = sigBag.next(); ctx.fill();
        var spokes = 4 + Math.floor(rng() * 3);
        for (var s = 0; s < spokes; s++) {
          var a = (s / spokes) * Math.PI * 2 + rng() * 0.4;
          ctx.strokeStyle = P.ink; ctx.lineWidth = streetW * 0.8;
          ctx.beginPath();
          ctx.moveTo(rb.x + Math.cos(a) * rb.r * 0.9, rb.y + Math.sin(a) * rb.r * 0.9);
          ctx.lineTo(rb.x + Math.cos(a) * (rb.r + S * 0.22), rb.y + Math.sin(a) * (rb.r + S * 0.22));
          ctx.stroke();
        }
      }


      /* ================================================================
         12-family minimum upgrade (13 Dec 2026): eight new district
         plans. Each is drawn by its own planner below with the same
         symbology — paper ground, ink streets, alpha-tinted blocks with
         solid accent buildings, zebra crosswalks, signal heads — and
         the same bags, so every accent lands in solid pixels. The four
         original districts never reach this code (byte-identical).
         ================================================================ */
      function inkLine(x0, y0, x1, y1, w, col) {
        ctx.strokeStyle = col || P.ink; ctx.lineWidth = w; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      function zebra(x, y, dir, w) {
        /* crosswalk across a street running along dir, width w */
        var sh = w / 5;
        ctx.save(); ctx.translate(x, y); ctx.rotate(dir);
        ctx.fillStyle = P.ground;
        for (var i = 0; i < 5; i += 2) ctx.fillRect(-w * 0.21, -w / 2 + i * sh + sh * 0.1, w * 0.42, sh * 0.8);
        ctx.restore();
      }
      function polyPath(pts) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.closePath();
      }
      function inFrame(x, y, m) { m = m || 0; return x > -m && x < W + m && y > -m && y < H + m; }
      /* convex polygon block: tint, solid buildings near the centroid,
         sometimes an open accent plot */
      function polyBlock(pts, ang, nMax) {
        var cx = 0, cy = 0, i;
        for (i = 0; i < pts.length; i++) { cx += pts[i][0]; cy += pts[i][1]; }
        cx /= pts.length; cy /= pts.length;
        var inr = 1e9;
        for (i = 0; i < pts.length; i++) {
          var a = pts[i], b = pts[(i + 1) % pts.length];
          var ex = b[0] - a[0], ey = b[1] - a[1], el = Math.sqrt(ex * ex + ey * ey) || 1;
          inr = Math.min(inr, Math.abs((cx - a[0]) * ey - (cy - a[1]) * ex) / el);
        }
        if (inr < S * 0.008) return false;
        polyPath(pts); ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fill();
        var nB = Math.floor(rng() * ((nMax || 3) + 1));
        for (var k = 0; k < nB; k++) {
          var bw = inr * (0.35 + rng() * 0.45), bh = inr * (0.30 + rng() * 0.40);
          var px = cx + (rng() - 0.5) * (inr * 2 - bw), py = cy + (rng() - 0.5) * (inr * 2 - bh);
          ctx.save(); ctx.translate(px, py); ctx.rotate(ang || 0);
          ctx.fillStyle = buildBag.next(); ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
          ctx.restore();
        }
        if (rng() < 0.1) {
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang || 0);
          ctx.fillStyle = alpha(blockBag.next(), 0.85); ctx.fillRect(-inr * 0.45, -inr * 0.45, inr * 0.9, inr * 0.9);
          ctx.restore();
        }
        if (inFrame(cx, cy)) blocks++;
        return true;
      }
      function rectPts(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
      function centreDisc(x, y, r) {
        /* plaza/roundabout island in the roundabout's symbology */
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * 0.66, 0, Math.PI * 2); ctx.fillStyle = P.ground; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * 0.83, 0, Math.PI * 2);
        ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, r * 0.05);
        ctx.setLineDash([r * 0.2, r * 0.15]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(x, y, r * 0.38, 0, Math.PI * 2); ctx.fillStyle = sigBag.next(); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, Math.PI * 2); ctx.fillStyle = P.ground; ctx.fill();
      }
      function boulevard(x0, y0, x1, y1, w) {
        inkLine(x0, y0, x1, y1, w);
        ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, w * 0.06);
        ctx.setLineDash([w * 0.5, w * 0.4]);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.setLineDash([]);
      }

      function planEtoile() {
        /* Haussmann star: boulevards radiate from a central place,
           ring roads cut the wedges into annular-sector blocks */
        var cx = W * (0.36 + rng() * 0.28), cy = H * (0.36 + rng() * 0.28);
        var N = 8 + Math.floor(rng() * 5), off = rng() * Math.PI * 2, i, j;
        var angs = [];
        for (i = 0; i < N; i++) angs.push(off + (i + (rng() - 0.5) * 0.35) * Math.PI * 2 / N);
        var R0 = S * (0.075 + rng() * 0.03), gapR = S * (0.11 + rng() * 0.05);
        var Rmax = Math.sqrt(Math.max(cx, W - cx) * Math.max(cx, W - cx) + Math.max(cy, H - cy) * Math.max(cy, H - cy)) + gapR;
        var rings = [R0 + streetW];
        while (rings[rings.length - 1] < Rmax) rings.push(rings[rings.length - 1] + gapR * (0.85 + rng() * 0.4));
        var bw = streetW * 1.5;
        for (j = 0; j < rings.length - 1; j++) {
          var r0 = rings[j] + streetW / 2, r1 = rings[j + 1] - streetW / 2;
          for (i = 0; i < N; i++) {
            var a0 = angs[i], a1 = angs[(i + 1) % N] + (i === N - 1 ? Math.PI * 2 : 0);
            var rm = (r0 + r1) / 2, am = (a0 + a1) / 2;
            var mx = cx + Math.cos(am) * rm, my = cy + Math.sin(am) * rm;
            if (!inFrame(mx, my, gapR)) continue;
            var pad0 = (bw / 2) / Math.max(r0, 1), pad1 = (bw / 2) / Math.max(r1, 1);
            ctx.beginPath();
            ctx.arc(cx, cy, r1, a0 + pad1, a1 - pad1);
            ctx.arc(cx, cy, r0, a1 - pad0, a0 + pad0, true);
            ctx.closePath();
            ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fill();
            var nB = Math.floor(rng() * 4), depth = r1 - r0;
            for (var k = 0; k < nB; k++) {
              var ar = a0 + pad1 + (a1 - a0 - 2 * pad1) * (0.15 + rng() * 0.7), rr = r0 + depth * (0.2 + rng() * 0.6);
              var w2 = Math.min(depth * 0.4, rr * (a1 - a0) * 0.25) * (0.6 + rng() * 0.6);
              ctx.save(); ctx.translate(cx + Math.cos(ar) * rr, cy + Math.sin(ar) * rr); ctx.rotate(ar);
              ctx.fillStyle = buildBag.next(); ctx.fillRect(-w2 * 0.4, -w2 / 2, w2 * 0.8, w2);
              ctx.restore();
            }
            if (inFrame(mx, my)) blocks++;
          }
        }
        ctx.strokeStyle = P.ink; ctx.lineWidth = streetW;
        for (j = 0; j < rings.length; j++) { ctx.beginPath(); ctx.arc(cx, cy, rings[j], 0, Math.PI * 2); ctx.stroke(); }
        for (i = 0; i < N; i++) boulevard(cx + Math.cos(angs[i]) * R0, cy + Math.sin(angs[i]) * R0, cx + Math.cos(angs[i]) * Rmax, cy + Math.sin(angs[i]) * Rmax, bw);
        for (j = 1; j < rings.length; j++) for (i = 0; i < N; i++) {
          var px = cx + Math.cos(angs[i]) * rings[j], py = cy + Math.sin(angs[i]) * rings[j];
          if (!inFrame(px, py)) continue;
          if (rng() < 0.5) zebra(px + Math.cos(angs[i] + Math.PI / 2) * bw * 1.1 * (rng() < 0.5 ? 1 : -1), py + Math.sin(angs[i] + Math.PI / 2) * bw * 1.1, angs[i] + Math.PI / 2, streetW);
          if (rng() < 0.5) zebra(px + Math.cos(angs[i]) * streetW * 1.2, py + Math.sin(angs[i]) * streetW * 1.2, angs[i], bw);
          if (rng() < 0.45) signal(px + Math.cos(angs[i] + 0.8) * bw * 1.05, py + Math.sin(angs[i] + 0.8) * bw * 1.05);
        }
        centreDisc(cx, cy, R0 + streetW * 0.6);
      }

      function planEixample() {
        /* Cerdà grid: chamfered octagonal blocks, perimeter buildings
           around open courtyards, octagonal plazas at every crossing */
        var c = S / (4.0 + rng() * 1.6), ws = streetW * 1.1, b = c - ws, ch = b * (0.18 + rng() * 0.06);
        var nc = Math.ceil(W / c) + 2, nr = Math.ceil(H / c) + 2;
        var ox = (W - nc * c) / 2, oy = (H - nr * c) / 2, i, j;
        ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
        function oct(x, y, s, k) {
          return [[x + k, y], [x + s - k, y], [x + s, y + k], [x + s, y + s - k], [x + s - k, y + s], [x + k, y + s], [x, y + s - k], [x, y + k]];
        }
        for (i = 0; i < nc; i++) for (j = 0; j < nr; j++) {
          var x = ox + i * c + ws / 2, y = oy + j * c + ws / 2;
          if (x > W || y > H || x + b < 0 || y + b < 0) continue;
          var o = oct(x, y, b, ch);
          polyPath(o); ctx.fillStyle = P.ground; ctx.fill();
          ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fill();
          /* perimeter building band (inset octagon stroke) */
          var t = b * (0.12 + rng() * 0.05), m = t / 2 + b * 0.02;
          polyPath(oct(x + m, y + m, b - 2 * m, Math.max(1, ch - m * 0.41)));
          ctx.strokeStyle = buildBag.next(); ctx.lineWidth = t; ctx.lineJoin = 'miter'; ctx.stroke();
          /* open courtyards (Cerda's interior gardens) in paper */
          if (rng() < 0.45) {
            var mi = m + t / 2 + b * 0.03;
            polyPath(oct(x + mi, y + mi, b - 2 * mi, Math.max(1, ch - mi * 0.41)));
            ctx.fillStyle = P.ground; ctx.fill();
          }
          /* courtyard garden */
          if (rng() < 0.35) {
            var g = b * (0.16 + rng() * 0.12);
            ctx.fillStyle = alpha(blockBag.next(), 0.85);
            ctx.fillRect(x + b / 2 - g / 2, y + b / 2 - g / 2, g, g);
          }
          if (x + b / 2 > 0 && x + b / 2 < W && y + b / 2 > 0 && y + b / 2 < H) blocks++;
        }
        ctx.lineJoin = 'round';
        for (i = 0; i <= nc; i++) laneV(ox + i * c, 0, H, ws);
        for (j = 0; j <= nr; j++) laneH(oy + j * c, 0, W, ws);
        if (rng() < 0.75) {
          var ang = (rng() < 0.5 ? 1 : -1) * (0.45 + rng() * 0.3);
          var len = Math.sqrt(W * W + H * H), ddx = Math.cos(ang), ddy = Math.sin(ang), offp = (rng() - 0.5) * S * 0.3;
          boulevard(W / 2 - ddx * len / 2 - ddy * offp, H / 2 - ddy * len / 2 + ddx * offp, W / 2 + ddx * len / 2 - ddy * offp, H / 2 + ddy * len / 2 + ddx * offp, ws * 1.7);
        }
        for (i = 0; i <= nc; i++) for (j = 0; j <= nr; j++) {
          var px = ox + i * c, py = oy + j * c;
          if (!inFrame(px, py)) continue;
          var e = ws / 2 + ch * 0.55;
          if (rng() < 0.55) zebra(px + e, py, 0, ws);
          if (rng() < 0.55) zebra(px, py + e, Math.PI / 2, ws);
          if (rng() < 0.4) signal(px + e * 0.72, py - e * 0.72);
        }
      }

      function planSavannah() {
        /* Oglethorpe wards: each ward a 3 x 3 of trust lots, tythings
           and a central green square crossed by paths */
        var wd = S / (1.9 + rng() * 0.8);
        var nc = Math.ceil(W / wd) + 1, nr = Math.ceil(H / wd) + 1;
        var ox = (W - nc * wd) / 2 + (rng() - 0.5) * wd * 0.3, oy = (H - nr * wd) / 2 + (rng() - 0.5) * wd * 0.3;
        var fr = [0, 0.34, 0.66, 1], wide = streetW * 1.25, narrow = streetW * 0.65, i, j, a, bq;
        var squares = [];
        for (i = 0; i < nc; i++) for (j = 0; j < nr; j++) {
          var X0 = ox + i * wd, Y0 = oy + j * wd;
          if (X0 > W || Y0 > H || X0 + wd < 0 || Y0 + wd < 0) continue;
          for (a = 0; a < 3; a++) for (bq = 0; bq < 3; bq++) {
            var hw0 = a === 0 ? wide / 2 : narrow / 2, hw1 = a === 2 ? wide / 2 : narrow / 2;
            var hh0 = bq === 0 ? wide / 2 : narrow / 2, hh1 = bq === 2 ? wide / 2 : narrow / 2;
            var x = X0 + fr[a] * wd + hw0, y = Y0 + fr[bq] * wd + hh0;
            var w = (fr[a + 1] - fr[a]) * wd - hw0 - hw1, h = (fr[bq + 1] - fr[bq]) * wd - hh0 - hh1;
            if (a === 1 && bq === 1) { squares.push([x, y, w, h]); continue; }
            if (bq === 1) {
              /* trust lot: one civic building on a tinted lot */
              polyPath(rectPts(x, y, w, h)); ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fill();
              ctx.fillStyle = buildBag.next();
              ctx.fillRect(x + w * 0.18, y + h * 0.2, w * 0.64, h * 0.6);
              if (x + w / 2 > 0 && x + w / 2 < W && y + h / 2 > 0 && y + h / 2 < H) blocks++;
            } else {
              /* tything: a lane of narrow row houses along both edges */
              polyPath(rectPts(x, y, w, h)); ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fill();
              var n = 3 + Math.floor(rng() * 3), hw = w / n;
              for (var k = 0; k < n; k++) {
                if (rng() < 0.75) { ctx.fillStyle = buildBag.next(); ctx.fillRect(x + k * hw + hw * 0.12, y + h * 0.06, hw * 0.76, h * 0.3); }
                if (rng() < 0.75) { ctx.fillStyle = buildBag.next(); ctx.fillRect(x + k * hw + hw * 0.12, y + h * 0.64, hw * 0.76, h * 0.3); }
              }
              if (x + w / 2 > 0 && x + w / 2 < W && y + h / 2 > 0 && y + h / 2 < H) blocks++;
            }
          }
        }
        /* streets: wide ward boundaries, narrow internal streets */
        for (i = 0; i <= nc; i++) for (a = 0; a < 3; a++) {
          var sx = ox + (i + fr[a]) * wd; if (sx < -wide || sx > W + wide) continue;
          ctx.fillStyle = P.ink; var sw = a === 0 ? wide : narrow; ctx.fillRect(sx - sw / 2, 0, sw, H); laneV(sx, 0, H, sw);
        }
        for (j = 0; j <= nr; j++) for (a = 0; a < 3; a++) {
          var sy = oy + (j + fr[a]) * wd; if (sy < -wide || sy > H + wide) continue;
          ctx.fillStyle = P.ink; var sw2 = a === 0 ? wide : narrow; ctx.fillRect(0, sy - sw2 / 2, W, sw2); laneH(sy, 0, W, sw2);
        }
        /* green squares over the street crossings, with diagonal paths */
        squares.forEach(function (q) {
          var x = q[0] - narrow / 2, y = q[1] - narrow / 2, w = q[2] + narrow, h = q[3] + narrow;
          ctx.fillStyle = P.ground; ctx.fillRect(x, y, w, h);
          ctx.fillStyle = alpha(sigBag.next(), 0.85); ctx.fillRect(x + narrow * 0.3, y + narrow * 0.3, w - narrow * 0.6, h - narrow * 0.6);
          ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, narrow * 0.35);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y + h); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
          ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
          var r = Math.min(w, h) * 0.17;
          ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, r, 0, Math.PI * 2); ctx.fillStyle = P.ground; ctx.fill();
          ctx.strokeStyle = P.ink; ctx.lineWidth = Math.max(1, r * 0.18); ctx.stroke();
          ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, r * 0.5, 0, Math.PI * 2); ctx.fillStyle = buildBag.next(); ctx.fill();
          if (x + w / 2 > 0 && x + w / 2 < W && y + h / 2 > 0 && y + h / 2 < H) blocks++;
        });
        for (i = 0; i <= nc; i++) for (j = 0; j <= nr; j++) {
          var px = ox + i * wd, py = oy + j * wd;
          if (!inFrame(px, py)) continue;
          if (rng() < 0.6) zebra(px + wide * 0.95, py, 0, wide);
          if (rng() < 0.6) zebra(px, py + wide * 0.95, Math.PI / 2, wide);
          if (rng() < 0.55) signal(px - wide * 0.8, py - wide * 0.8);
        }
      }

      function planRing() {
        /* Ringstrasse: a medieval core of crooked lanes inside a ring
           boulevard, the regular grid outside */
        var cx = W * (0.4 + rng() * 0.2), cy = H * (0.4 + rng() * 0.2), Rr = S * (0.27 + rng() * 0.08), i, j;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, Rr, 0, Math.PI * 2, true); ctx.clip();
        for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) drawBlock(i, j);
        for (i = 1; i < cols; i++) drawStreetV(xs[i]);
        for (j = 1; j < rows; j++) drawStreetH(ys[j]);
        for (i = 1; i < cols; i++) for (j = 1; j < rows; j++) {
          var dx = xs[i] - cx, dy = ys[j] - cy;
          if (Math.sqrt(dx * dx + dy * dy) < Rr + streetW * 2) continue;
          if (rng() < 0.5) crosswalk(xs[i], ys[j], rng() < 0.5);
          if (rng() < 0.4) signal(xs[i] + streetW * 0.75, ys[j] - streetW * 0.75);
        }
        ctx.restore();
        /* the old town */
        ctx.save();
        ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = P.ground; ctx.fillRect(cx - Rr, cy - Rr, Rr * 2, Rr * 2);
        var cc = S * (0.06 + rng() * 0.02), th = rng() * Math.PI, n = Math.ceil(Rr / cc) + 1;
        var ca = Math.cos(th), sa = Math.sin(th), node = {};
        function nd(a, b) {
          var k = a + ',' + b;
          if (!node[k]) {
            var u = a * cc + (rng() - 0.5) * cc * 0.55, v = b * cc + (rng() - 0.5) * cc * 0.55;
            node[k] = [cx + u * ca - v * sa, cy + u * sa + v * ca];
          }
          return node[k];
        }
        var lane = streetW * 0.5;
        for (i = -n; i < n; i++) for (j = -n; j < n; j++) {
          var q = [nd(i, j), nd(i + 1, j), nd(i + 1, j + 1), nd(i, j + 1)];
          var mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2;
          if (Math.hypot(mx - cx, my - cy) > Rr + cc) continue;
          if (i === -1 && j === -1) continue; /* cathedral square */
          polyBlock(q, th, 2);
        }
        ctx.strokeStyle = P.ink; ctx.lineWidth = lane; ctx.lineJoin = 'round';
        for (i = -n; i <= n; i++) {
          ctx.beginPath();
          for (j = -n; j <= n; j++) { var p = nd(i, j); if (j === -n) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); }
          ctx.stroke();
          ctx.beginPath();
          for (j = -n; j <= n; j++) { var p2 = nd(j, i); if (j === -n) ctx.moveTo(p2[0], p2[1]); else ctx.lineTo(p2[0], p2[1]); }
          ctx.stroke();
        }
        /* cathedral: cruciform accent on its square */
        var c0 = nd(0, 0), cr = cc * 0.32;
        ctx.save(); ctx.translate(c0[0], c0[1]); ctx.rotate(th);
        ctx.fillStyle = buildBag.next(); ctx.fillRect(-cr * 1.3, -cr * 0.3, cr * 2.6, cr * 0.6); ctx.fillRect(-cr * 0.3, -cr * 0.9, cr * 0.6, cr * 1.8);
        ctx.restore();
        ctx.restore();
        /* ring boulevard with an avenue of trees (dotted ground) */
        ctx.beginPath(); ctx.arc(cx, cy, Rr, 0, Math.PI * 2);
        ctx.strokeStyle = P.ink; ctx.lineWidth = streetW * 1.9; ctx.stroke();
        ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, streetW * 0.12);
        ctx.setLineDash([streetW * 0.25, streetW * 0.35]); ctx.stroke(); ctx.setLineDash([]);
        /* gates where the outer grid meets the ring */
        for (i = 1; i < cols; i++) {
          var ddx = xs[i] - cx; if (Math.abs(ddx) >= Rr) continue;
          var hy = Math.sqrt(Rr * Rr - ddx * ddx);
          [cy - hy, cy + hy].forEach(function (gy) {
            if (inFrame(xs[i], gy) && rng() < 0.55) signal(xs[i] + streetW * 1.2, gy);
          });
        }
        for (j = 1; j < rows; j++) {
          var ddy = ys[j] - cy; if (Math.abs(ddy) >= Rr) continue;
          var hx = Math.sqrt(Rr * Rr - ddy * ddy);
          [cx - hx, cx + hx].forEach(function (gx) {
            if (inFrame(gx, ys[j]) && rng() < 0.55) signal(gx, ys[j] - streetW * 1.2);
          });
        }
      }

      function planCollision() {
        /* two street grids at different bearings meet along a seam
           boulevard, leaving wedge blocks at every junction */
        var sx = W * (0.35 + rng() * 0.3), sy = H * (0.35 + rng() * 0.3);
        var phi = (rng() < 0.5 ? 1 : -1) * (0.55 + rng() * 0.5) + (W < H ? Math.PI / 2 : 0);
        var dX = Math.cos(phi), dY = Math.sin(phi), nX = -dY, nY = dX, L = (W + H) * 2;
        var halves = [
          { ang: 0, cell: S * (0.19 + rng() * 0.07), side: 1 },
          { ang: phi, cell: S * (0.15 + rng() * 0.07), side: -1 }
        ];
        var bwid = streetW * 2.2;
        halves.forEach(function (hf) {
          ctx.save();
          polyPath([[sx - dX * L, sy - dY * L], [sx + dX * L, sy + dY * L],
                    [sx + dX * L + nX * L * hf.side, sy + dY * L + nY * L * hf.side], [sx - dX * L + nX * L * hf.side, sy - dY * L + nY * L * hf.side]]);
          ctx.clip();
          var ca = Math.cos(hf.ang), sa = Math.sin(hf.ang), c = hf.cell, n = Math.ceil(Math.sqrt(W * W + H * H) / c) + 1;
          function wpt(u, v) { return [sx + u * ca - v * sa, sy + u * sa + v * ca]; }
          function onSide(p) { return ((p[0] - sx) * nX + (p[1] - sy) * nY) * hf.side > 0; }
          var i, j;
          for (i = -n; i < n; i++) for (j = -n; j < n; j++) {
            var m = wpt((i + 0.5) * c, (j + 0.5) * c);
            if (!inFrame(m[0], m[1], c) || !onSide(m) && ((m[0] - sx) * nX + (m[1] - sy) * nY) * hf.side < -c) continue;
            var u0 = i * c + streetW / 2, v0 = j * c + streetW / 2, bs = c - streetW;
            polyBlock([wpt(u0, v0), wpt(u0 + bs, v0), wpt(u0 + bs, v0 + bs), wpt(u0, v0 + bs)], hf.ang, 3);
          }
          for (i = -n; i <= n; i++) {
            var a0 = wpt(i * c, -n * c), a1 = wpt(i * c, n * c), b0 = wpt(-n * c, i * c), b1 = wpt(n * c, i * c);
            inkLine(a0[0], a0[1], a1[0], a1[1], streetW); inkLine(b0[0], b0[1], b1[0], b1[1], streetW);
            ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, streetW * 0.14);
            ctx.setLineDash([streetW * 0.55, streetW * 0.45]);
            ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]);
            ctx.moveTo(b0[0], b0[1]); ctx.lineTo(b1[0], b1[1]); ctx.stroke(); ctx.setLineDash([]);
          }
          for (i = -n; i <= n; i++) for (j = -n; j <= n; j++) {
            var p = wpt(i * c, j * c);
            if (!inFrame(p[0], p[1]) || !onSide(p)) continue;
            if (Math.abs((p[0] - sx) * nX + (p[1] - sy) * nY) < bwid) continue;
            if (rng() < 0.5) zebra(p[0] + ca * streetW * 1.1, p[1] + sa * streetW * 1.1, hf.ang, streetW);
            if (rng() < 0.4) zebra(p[0] - sa * streetW * 1.1, p[1] + ca * streetW * 1.1, hf.ang + Math.PI / 2, streetW);
            if (rng() < 0.38) signal(p[0] + (ca - sa) * streetW * 0.75, p[1] + (sa + ca) * streetW * 0.75);
          }
          ctx.restore();
        });
        boulevard(sx - dX * L, sy - dY * L, sx + dX * L, sy + dY * L, bwid);
        /* median signals along the seam */
        var ns = 3 + Math.floor(rng() * 3);
        for (var k = 0; k < ns; k++) {
          var t = (k + 0.5) / ns - 0.5, px = sx + dX * t * Math.max(W, H) * 1.1, py = sy + dY * t * Math.max(W, H) * 1.1;
          if (inFrame(px, py, -streetW)) signal(px + nX * bwid * 0.85, py + nY * bwid * 0.85);
        }
      }

      function planSuburb() {
        /* cul-de-sac suburb: arterial superblocks, each with a looping
           crescent, dead-end bulbs and houses along the curbs */
        var ac = S * (0.42 + rng() * 0.16);
        var nc = Math.max(2, Math.round(W / ac)), nr = Math.max(2, Math.round(H / ac));
        var cw = W / nc, chh = H / nr, art = streetW * 1.15, i, j, k;
        var lane = streetW * 0.55;
        for (i = 0; i < nc; i++) for (j = 0; j < nr; j++) {
          var x = i * cw + (i === 0 ? 0 : art / 2), y = j * chh + (j === 0 ? 0 : art / 2);
          var w = cw - (i === 0 || i === nc - 1 ? art / 2 : art), h = chh - (j === 0 || j === nr - 1 ? art / 2 : art);
          ctx.fillStyle = alpha(blockBag.next(), 0.55); ctx.fillRect(x, y, w, h);
          blocks++;
          /* frontage houses along the superblock perimeter, facing the
             arterials — outer superblocks carry them to the frame edge */
          var fh = lane * 0.85, fw = lane * 1.25, fstep = lane * 2.3;
          for (var fx = x + lane * 0.4; fx + fw < x + w; fx += fstep) {
            if (rng() < 0.85) { ctx.fillStyle = buildBag.next(); ctx.fillRect(fx, y + lane * 0.25, fw, fh); }
            if (rng() < 0.85) { ctx.fillStyle = buildBag.next(); ctx.fillRect(fx, y + h - lane * 0.25 - fh, fw, fh); }
          }
          for (var fy = y + lane * 0.4; fy + fw < y + h; fy += fstep) {
            if (rng() < 0.85) { ctx.fillStyle = buildBag.next(); ctx.fillRect(x + lane * 0.25, fy, fh, fw); }
            if (rng() < 0.85) { ctx.fillStyle = buildBag.next(); ctx.fillRect(x + w - lane * 0.25 - fh, fy, fh, fw); }
          }
          var ins = Math.min(w, h) * (0.2 + rng() * 0.06), lx = x + ins, ly = y + ins, lw2 = w - 2 * ins, lh = h - 2 * ins;
          var rad = Math.min(lw2, lh) * (0.3 + rng() * 0.2);
          /* houses along both curbs of the loop */
          var per = 2 * (lw2 + lh), hs = lane * 1.5, step2 = hs * 1.9, nH = Math.min(90, Math.floor(per / step2));
          for (k = 0; k < nH; k++) {
            var d = (k + 0.5) * per / nH, px, py, ang;
            if (d < lw2) { px = lx + d; py = ly; ang = 0; }
            else if (d < lw2 + lh) { px = lx + lw2; py = ly + d - lw2; ang = Math.PI / 2; }
            else if (d < 2 * lw2 + lh) { px = lx + lw2 - (d - lw2 - lh); py = ly + lh; ang = 0; }
            else { px = lx; py = ly + lh - (d - 2 * lw2 - lh); ang = Math.PI / 2; }
            if ((px - lx < rad || lx + lw2 - px < rad) && (py - ly < rad || ly + lh - py < rad)) continue;
            for (var sgn = -1; sgn <= 1; sgn += 2) {
              if (rng() < 0.2) continue;
              var o = lane * 0.5 + hs * 0.75;
              ctx.save(); ctx.translate(px - Math.sin(ang) * o * sgn, py + Math.cos(ang) * o * sgn); ctx.rotate(ang);
              ctx.fillStyle = buildBag.next(); ctx.fillRect(-hs * 0.5, -hs * 0.4, hs, hs * 0.8);
              ctx.restore();
            }
          }
          ctx.beginPath();
          ctx.moveTo(lx + rad, ly); ctx.arcTo(lx + lw2, ly, lx + lw2, ly + lh, rad); ctx.arcTo(lx + lw2, ly + lh, lx, ly + lh, rad);
          ctx.arcTo(lx, ly + lh, lx, ly, rad); ctx.arcTo(lx, ly, lx + lw2, ly, rad); ctx.closePath();
          ctx.strokeStyle = P.ink; ctx.lineWidth = lane; ctx.stroke();
          /* collector to the arterial */
          var side = Math.floor(rng() * 4);
          if (side === 0) inkLine(lx + lw2 / 2, ly, lx + lw2 / 2, y - art / 2, lane);
          else if (side === 1) inkLine(lx + lw2, ly + lh / 2, x + w + art / 2, ly + lh / 2, lane);
          else if (side === 2) inkLine(lx + lw2 / 2, ly + lh, lx + lw2 / 2, y + h + art / 2, lane);
          else inkLine(lx, ly + lh / 2, x - art / 2, ly + lh / 2, lane);
          /* cul-de-sacs: curved stubs into the loop's interior */
          var nS = 1 + Math.floor(rng() * 3), cxm = lx + lw2 / 2, cym = ly + lh / 2;
          for (k = 0; k < nS; k++) {
            var e = Math.floor(rng() * 4), t2 = 0.25 + rng() * 0.5, sx2, sy2;
            if (e === 0) { sx2 = lx + lw2 * t2; sy2 = ly; } else if (e === 1) { sx2 = lx + lw2; sy2 = ly + lh * t2; }
            else if (e === 2) { sx2 = lx + lw2 * t2; sy2 = ly + lh; } else { sx2 = lx; sy2 = ly + lh * t2; }
            var ex2 = sx2 + (cxm - sx2) * 0.62, ey2 = sy2 + (cym - sy2) * 0.62;
            ctx.strokeStyle = P.ink; ctx.lineWidth = lane;
            ctx.beginPath(); ctx.moveTo(sx2, sy2);
            ctx.quadraticCurveTo((sx2 + ex2) / 2 + (rng() - 0.5) * lw2 * 0.3, (sy2 + ey2) / 2 + (rng() - 0.5) * lh * 0.3, ex2, ey2); ctx.stroke();
            ctx.beginPath(); ctx.arc(ex2, ey2, lane * 1.35, 0, Math.PI * 2); ctx.fillStyle = P.ink; ctx.fill();
            ctx.beginPath(); ctx.arc(ex2, ey2, lane * 0.5, 0, Math.PI * 2); ctx.fillStyle = alpha(sigBag.next(), 0.9); ctx.fill();
          }
        }
        for (i = 1; i < nc; i++) { ctx.fillStyle = P.ink; ctx.fillRect(i * cw - art / 2, 0, art, H); laneV(i * cw, 0, H, art); }
        for (j = 1; j < nr; j++) { ctx.fillStyle = P.ink; ctx.fillRect(0, j * chh - art / 2, W, art); laneH(j * chh, 0, W, art); }
        for (i = 1; i < nc; i++) for (j = 1; j < nr; j++) {
          crosswalk(i * cw, j * chh, true); crosswalk(i * cw, j * chh, false);
          signal(i * cw + art * 0.75, j * chh - art * 0.75);
          if (rng() < 0.5) signal(i * cw - art * 0.75, j * chh + art * 0.75);
        }
      }

      function planRiver() {
        /* a river winds the long way through the grid; cross streets
           bridge it, parallel streets stop at the quays */
        var port = H > W, LW = port ? H : W, LH = port ? W : H;
        ctx.save();
        if (port) ctx.transform(0, 1, 1, 0, 0, 0); /* transpose: plan in landscape space */
        var nC = Math.max(4, Math.min(12, Math.round(LW / (S * (0.18 + rng() * 0.08)))));
        var nR = Math.max(3, Math.min(12, Math.round(LH / (S * (0.17 + rng() * 0.08)))));
        var gx = [], gy = [], i, j, k;
        for (i = 0; i <= nC; i++) gx.push(i * LW / nC + (i > 0 && i < nC ? (rng() - 0.5) * 0.12 * LW / nC : 0));
        for (j = 0; j <= nR; j++) gy.push(j * LH / nR + (j > 0 && j < nR ? (rng() - 0.5) * 0.12 * LH / nR : 0));
        var y0 = LH * (0.4 + rng() * 0.2), A = LH * (0.08 + rng() * 0.1), f = 0.7 + rng() * 0.9, ph = rng() * Math.PI * 2;
        var rw = S * (0.075 + rng() * 0.035);
        function ry(x) { return y0 + A * Math.sin(x / LW * Math.PI * 2 * f + ph); }
        for (i = 0; i < nC; i++) for (j = 0; j < nR; j++) {
          var bx = gx[i] + streetW / 2, by = gy[j] + streetW / 2, bw = gx[i + 1] - gx[i] - streetW, bh = gy[j + 1] - gy[j] - streetW;
          polyBlock(rectPts(bx, by, bw, bh), 0, 3);
        }
        for (j = 1; j < nR; j++) { ctx.fillStyle = P.ink; ctx.fillRect(0, gy[j] - streetW / 2, LW, streetW); laneH(gy[j], 0, LW, streetW); }
        /* quays then water */
        var pts = [];
        for (k = 0; k <= 80; k++) { var xx = -rw + (LW + 2 * rw) * k / 80; pts.push([xx, ry(xx)]); }
        function river(w, col) {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
          for (var q = 1; q < pts.length; q++) ctx.lineTo(pts[q][0], pts[q][1]); ctx.stroke();
        }
        river(rw + streetW * 0.9, P.ink);
        river(rw + streetW * 0.5, P.ground);
        var water = sigBag.next();
        river(rw, water);
        /* barges on the water */
        var nb = 2 + Math.floor(rng() * 4);
        for (k = 0; k < nb; k++) {
          var bxx = LW * (0.05 + rng() * 0.9), a2 = Math.atan2(ry(bxx + 1) - ry(bxx - 1), 2);
          ctx.save(); ctx.translate(bxx, ry(bxx) + (rng() - 0.5) * rw * 0.4); ctx.rotate(a2);
          ctx.fillStyle = P.ground; ctx.fillRect(-rw * 0.55, -rw * 0.13, rw * 1.1, rw * 0.26);
          ctx.fillStyle = buildBag.next(); ctx.fillRect(-rw * 0.3, -rw * 0.07, rw * 0.35, rw * 0.14);
          ctx.restore();
        }
        /* cross streets bridge the river, with parapets */
        for (i = 1; i < nC; i++) {
          ctx.fillStyle = P.ink; ctx.fillRect(gx[i] - streetW / 2, 0, streetW, LH); laneV(gx[i], 0, LH, streetW);
          var yc = ry(gx[i]), half = rw / 2 + streetW * 0.6;
          ctx.fillStyle = P.ground;
          ctx.fillRect(gx[i] - streetW * 0.62, yc - half, streetW * 0.1, half * 2);
          ctx.fillRect(gx[i] + streetW * 0.52, yc - half, streetW * 0.1, half * 2);
        }
        for (i = 1; i < nC; i++) for (j = 1; j < nR; j++) {
          if (Math.abs(gy[j] - ry(gx[i])) < rw + streetW * 1.5) continue;
          if (rng() < 0.55) crosswalk(gx[i], gy[j], rng() < 0.5);
          if (rng() < 0.45) signal(gx[i] + streetW * 0.75, gy[j] - streetW * 0.75);
        }
        /* bridgehead signals */
        for (i = 1; i < nC; i++) if (rng() < 0.4) signal(gx[i] + streetW * 0.9, ry(gx[i]) - rw / 2 - streetW * 1.1);
        ctx.restore();
      }

      function planHex() {
        /* honeycomb plan: hexagonal blocks, three-way Y junctions */
        var R = S * (0.085 + rng() * 0.045), pointy = rng() < 0.5, i, j, k;
        var base = pointy ? Math.PI / 6 : 0, ws = streetW * 0.95;
        var dxh = pointy ? Math.sqrt(3) * R : 1.5 * R, dyh = pointy ? 1.5 * R : Math.sqrt(3) * R;
        var nI = Math.ceil(W / dxh) + 2, nJ = Math.ceil(H / dyh) + 2;
        ctx.fillStyle = P.ink; ctx.fillRect(0, 0, W, H);
        var Ri = R - ws * 0.577, centres = [];
        for (i = -1; i < nI; i++) for (j = -1; j < nJ; j++) {
          var cx = pointy ? i * dxh + (j & 1 ? dxh / 2 : 0) : i * dxh;
          var cy = pointy ? j * dyh : j * dyh + (i & 1 ? dyh / 2 : 0);
          if (!inFrame(cx, cy, R)) continue;
          centres.push([cx, cy]);
          var pts = [];
          for (k = 0; k < 6; k++) pts.push([cx + Math.cos(base + k * Math.PI / 3) * Ri, cy + Math.sin(base + k * Math.PI / 3) * Ri]);
          polyPath(pts); ctx.fillStyle = P.ground; ctx.fill();
          if (rng() < 0.08) {
            /* park hex: green with a ring path */
            ctx.fillStyle = alpha(sigBag.next(), 0.85); ctx.fill();
            ctx.beginPath(); ctx.arc(cx, cy, Ri * 0.5, 0, Math.PI * 2); ctx.strokeStyle = P.ground; ctx.lineWidth = Math.max(1, ws * 0.3); ctx.stroke();
            if (inFrame(cx, cy)) blocks++;
          } else polyBlock(pts, base + Math.PI / 6, 3);
        }
        /* Y junctions: two unique vertices per hex */
        centres.forEach(function (c) {
          for (var v = 0; v < 2; v++) {
            var a = base + v * Math.PI / 3, px = c[0] + Math.cos(a) * R, py = c[1] + Math.sin(a) * R;
            if (!inFrame(px, py)) continue;
            for (var arm = 0; arm < 3; arm++) {
              var d = a + arm * Math.PI * 2 / 3;
              if (rng() < 0.3) zebra(px + Math.cos(d) * ws * 1.25, py + Math.sin(d) * ws * 1.25, d + Math.PI / 2, ws);
            }
            if (rng() < 0.22) signal(px + Math.cos(a + Math.PI / 3) * ws * 1.1, py + Math.sin(a + Math.PI / 3) * ws * 1.1);
          }
        });
      }

      var NEW_PLANS = { etoile: planEtoile, eixample: planEixample, savannah: planSavannah, ringstrasse: planRing,
                        collision: planCollision, suburb: planSuburb, river: planRiver, honeycomb: planHex };
      if (NEW_PLANS[fam.id]) {
        ctx.save();
        ctx.fillStyle = P.ground;
        ctx.fillRect(0, 0, W, H);
        NEW_PLANS[fam.id]();
        ctx.restore();
        return {
          pattern: fam.name,
          paletteName: paletteName,
          coloursUsed: palette.slice(),
          traitList: [
            { name: 'District', value: fam.name },
            { name: 'Palette', value: paletteName },
            { name: 'Blocks', value: blocks },
            { name: 'Signals', value: signals }
          ]
        };
      }

      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* blocks first (colour field), streets over them */
      for (var bc = 0; bc < cols; bc++)
        for (var br = 0; br < rows; br++)
          drawBlock(bc, br);

      for (var vx = 1; vx < cols; vx++)
        if (!removedV[vx]) drawStreetV(xs[vx]);
      for (var vy = 1; vy < rows; vy++)
        if (!removedH[vy]) drawStreetH(ys[vy]);

      avenues.forEach(drawAvenue);
      rounds.forEach(drawRoundabout);

      /* intersections: crosswalks + signals + one-way arrows */
      for (var ix = 1; ix < cols; ix++) {
        for (var iy = 1; iy < rows; iy++) {
          if (removedV[ix] || removedH[iy]) continue;
          var px = xs[ix], py = ys[iy];
          if (rng() < 0.55) crosswalk(px, py, rng() < 0.5);
          if (rng() < 0.45) crosswalk(px, py, rng() < 0.5);
          if (rng() < 0.5) signal(px + streetW * 0.75, py - streetW * 0.75);
          if (fam.id === 'oneway' && rng() < 0.6)
            oneWayArrow(px, py, rng() < 0.5 ? 0 : Math.PI / 2);
        }
      }
      /* dead-end stubs (one-way family): short streets ending in a cap */
      if (fam.id === 'oneway') {
        var stubs = 2 + Math.floor(rng() * 3);
        for (var st = 0; st < stubs; st++) {
          var sx2 = W * (0.1 + rng() * 0.8), sy2 = H * (0.1 + rng() * 0.8);
          var horiz2 = rng() < 0.5, slen = S * (0.08 + rng() * 0.12);
          ctx.fillStyle = P.ink;
          if (horiz2) ctx.fillRect(sx2, sy2 - streetW / 2, slen, streetW);
          else ctx.fillRect(sx2 - streetW / 2, sy2, streetW, slen);
          ctx.beginPath();
          ctx.arc(horiz2 ? sx2 + slen : sx2, horiz2 ? sy2 : sy2 + slen,
                  streetW * 0.75, 0, Math.PI * 2);
          ctx.fillStyle = alpha(sigBag.next(), 0.8); ctx.fill();
        }
      }

      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'District', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Blocks', value: blocks },
          { name: 'Signals', value: signals }
        ]
      };
    }
  };
})();
