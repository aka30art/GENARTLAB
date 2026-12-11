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
    { id: 'roundabout', name: 'Roundabout' }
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
      function drawStreetV(x) {
        ctx.fillStyle = P.ink;
        ctx.fillRect(x - streetW / 2, 0, streetW, H);
      }
      function drawStreetH(y) {
        ctx.fillStyle = P.ink;
        ctx.fillRect(0, y - streetW / 2, W, streetW);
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
