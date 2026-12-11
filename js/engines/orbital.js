// ORBITAL — engraved-planet system engine for GENARTLAB (designed
// 8 Dec 2026 from the user's reference image: concentric orbit rings
// centred off-frame on a dark ground, engraved spheres shaded with
// fine horizontal lines, one big textured accent planet, small moons).
//
// Concept: a dark ground is ruled by many fine concentric orbit rings
// whose centre sits off-frame, so the rings sweep across the canvas
// as great arcs. On the rings sit the bodies: one large hero planet
// and several small moons, all engraved — a light fill crossed by
// fine horizontal latitude lines that crowd towards the poles, with
// a curved terminator shadow (its own faint engraved lines) on one
// side — and one hero planet in the accent colour, textured with
// seeded dark blotches and a fine diagonal hatch clipped inside the
// disc. Moons sit on ring radii, so they read as bodies in orbit.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Corner  [corner]  — ring centre just outside a seeded corner
//   Edge    [edge]    — ring centre just beyond a seeded long edge
//   Deep    [deep]    — ring centre far off-frame; rings read almost
//                       as parallel lines, wide spacing
//   Close   [close]   — ring centre barely off-frame; tight dense rings
//
// Palette roles (no hardcoded colours): the darkest colour is the
// ground; the lightest colour draws the rings and the hero planet /
// light moons; the most saturated of the three middle colours is the
// accent for the textured hero planet; the other two middle colours
// colour a seeded subset of the rings and two of the moons, so all 5
// palette colours are visibly used in every render while the
// reference's dark-ground / light-ring / one-red-planet look stays
// dominant.
//
// Aspect handling: every distance is a fraction of the short edge,
// so rings stay true circles and planets stay true discs at every
// ratio; the ring centre, ring extent and body placement all adapt
// to W and H, so landscape and portrait both fill the frame with no
// stretching or cropping. Draw ops are count-bounded (rings capped
// at 300, engraved lines ~30 per body, texture ~150 marks).
//
// Traits (exactly 4, real): Pattern (family), Palette, Rings (rings
// actually drawn), Bodies (planets + moons actually drawn).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'corner', name: 'Corner' },
    { id: 'edge',   name: 'Edge' },
    { id: 'deep',   name: 'Deep' },
    { id: 'close',  name: 'Close' }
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
  function satOf(hex) {
    var c = rgbOf(hex);
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function alpha(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[0];
    var light = sorted[sorted.length - 1];
    var mids = sorted.slice(1, sorted.length - 1);
    if (!mids.length) mids = [light];
    var accent = mids[0], ai = 0;
    for (var i = 1; i < mids.length; i++) {
      if (satOf(mids[i]) > satOf(accent)) { accent = mids[i]; ai = i; }
    }
    var secs = [];
    for (var j = 0; j < mids.length; j++) if (j !== ai) secs.push(mids[j]);
    if (!secs.length) secs = [accent];
    if (secs.length < 2) secs.push(accent);
    return { ground: ground, light: light, accent: accent, secs: secs };
  }
  function dist(x1, y1, x2, y2) {
    var dx = x1 - x2, dy = y1 - y2;
    return Math.sqrt(dx * dx + dy * dy);
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['orbital'] = {
    id: 'orbital',
    name: 'ORBITAL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#1E1A16', '#EFE6CE', '#C8442A', '#7FB3B0', '#E0A458'];
      var paletteName = options.paletteName || 'ORBITAL Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- ring centre: off-frame, by family ---- */
      var cx, cy, spacing;
      var corner = Math.floor(rng() * 4); /* 0 TL, 1 TR, 2 BR, 3 BL */
      var ccx = (corner === 1 || corner === 2) ? W : 0;
      var ccy = (corner === 2 || corner === 3) ? H : 0;
      if (fam.id === 'corner') {
        var o1 = rng.range(0.02, 0.18) * S;
        cx = ccx + ((corner === 1 || corner === 2) ? o1 : -o1);
        cy = ccy + ((corner === 2 || corner === 3) ? o1 : -o1);
        spacing = S * rng.range(1 / 95, 1 / 70);
      } else if (fam.id === 'edge') {
        var edge = Math.floor(rng() * 4); /* 0 top, 1 right, 2 bottom, 3 left */
        var o2 = rng.range(0.02, 0.15) * S;
        if (edge === 0) { cx = rng.range(0.25, 0.75) * W; cy = -o2; }
        else if (edge === 1) { cx = W + o2; cy = rng.range(0.25, 0.75) * H; }
        else if (edge === 2) { cx = rng.range(0.25, 0.75) * W; cy = H + o2; }
        else { cx = -o2; cy = rng.range(0.25, 0.75) * H; }
        spacing = S * rng.range(1 / 90, 1 / 65);
      } else if (fam.id === 'deep') {
        var o3 = rng.range(0.45, 0.85) * S;
        cx = ccx + ((corner === 1 || corner === 2) ? o3 : -o3);
        cy = ccy + ((corner === 2 || corner === 3) ? o3 : -o3);
        spacing = S * rng.range(1 / 65, 1 / 45);
      } else { /* close: centre barely off-frame, tight dense rings */
        var o4 = rng.range(0.0, 0.07) * S;
        cx = ccx + ((corner === 1 || corner === 2) ? o4 : -o4);
        cy = ccy + ((corner === 2 || corner === 3) ? o4 : -o4);
        spacing = S * rng.range(1 / 120, 1 / 95);
      }

      /* ---- body placement: rejection sampling, no overlaps ---- */
      var placed = [];
      function tryPlace(rad, minCentreDist, tries) {
        for (var t = 0; t < tries; t++) {
          var x = rng.range(rad + S * 0.03, W - rad - S * 0.03);
          var y = rng.range(rad + S * 0.03, H - rad - S * 0.03);
          if (dist(x, y, cx, cy) < minCentreDist) continue;
          var ok = true;
          for (var k = 0; k < placed.length; k++) {
            if (dist(x, y, placed[k].x, placed[k].y) < rad + placed[k].r + S * 0.02) { ok = false; break; }
          }
          if (ok) return { x: x, y: y, r: rad };
        }
        return null;
      }
      var heroR = S * rng.range(0.15, 0.21);
      var hero = tryPlace(heroR, S * 0.35, 80)
        || { x: W * 0.22, y: H * 0.25, r: heroR };
      placed.push(hero);
      var accR = S * rng.range(0.09, 0.13);
      var acc = tryPlace(accR, S * 0.20, 80)
        || { x: W * 0.78, y: H * 0.22, r: accR };
      placed.push(acc);
      var moonCount = rng.int(3, 5);
      var moons = [];
      for (var mi = 0; mi < moonCount; mi++) {
        var mr = S * rng.range(0.014, 0.05);
        var moon = null;
        /* sit on a ring radius: pick a ring, then an angle on it */
        for (var mt = 0; mt < 60 && !moon; mt++) {
          var ringR = spacing * (2 + Math.floor(rng() * 60));
          var ang = rng.range(0, Math.PI * 2);
          var mx = cx + ringR * Math.cos(ang), my = cy + ringR * Math.sin(ang);
          if (mx < mr + S * 0.02 || mx > W - mr - S * 0.02 ||
              my < mr + S * 0.02 || my > H - mr - S * 0.02) continue;
          if (dist(mx, my, cx, cy) < S * 0.12) continue;
          var okm = true;
          for (var k2 = 0; k2 < placed.length; k2++) {
            if (dist(mx, my, placed[k2].x, placed[k2].y) < mr + placed[k2].r + S * 0.02) { okm = false; break; }
          }
          if (okm) moon = { x: mx, y: my, r: mr };
        }
        if (!moon) moon = tryPlace(mr, S * 0.12, 40);
        if (moon) { moons.push(moon); placed.push(moon); }
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      /* rings: concentric, centred off-frame; a seeded subset in the
         secondary accents / main accent so every colour is in the ring
         field, the rest in the lightest colour */
      var maxR = Math.max(
        dist(cx, cy, 0, 0), dist(cx, cy, W, 0),
        dist(cx, cy, 0, H), dist(cx, cy, W, H)) + spacing;
      var ringCount = Math.min(300, Math.floor(maxR / spacing));
      ctx.lineWidth = Math.max(1, S * 0.0009);
      for (var ri = 0; ri < ringCount; ri++) {
        var rr = spacing * (ri + 0.5);
        if (ri % 11 === 5) ctx.strokeStyle = P.accent;
        else if (ri % 9 === 3) ctx.strokeStyle = P.secs[0];
        else if (ri % 9 === 7) ctx.strokeStyle = P.secs[1];
        else ctx.strokeStyle = P.light;
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      /* ---- engraved sphere: light fill, fine horizontal latitude
         lines (crowding towards the poles), curved terminator shadow
         with its own faint lines on the shadow side ---- */
      function engraved(bx, by, br, fill, lineCol, shadowCol, faintCol) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.clip();
        /* latitude lines: y = cy + r*sin(a) crowds near the poles */
        var lw = Math.max(1, S * 0.0009);
        ctx.lineWidth = lw;
        ctx.strokeStyle = lineCol;
        var step = 0.085;
        for (var a = -1.35; a <= 1.35; a += step) {
          var dy = br * Math.sin(a);
          var hc = Math.sqrt(Math.max(0, br * br - dy * dy));
          ctx.beginPath();
          ctx.moveTo(bx - hc, by + dy);
          ctx.lineTo(bx + hc, by + dy);
          ctx.stroke();
        }
        /* shadow: a dark disc shifted left, its right edge the
           curved terminator (covering ~30% of the disc at the
           equator, tapering to nothing at the poles); faint lines
           redrawn over the shadow */
        var shx = bx - br * 1.42, shy = by - br * 0.04;
        ctx.beginPath();
        ctx.arc(shx, shy, br * 1.02, 0, Math.PI * 2);
        ctx.fillStyle = shadowCol;
        ctx.fill();
        ctx.strokeStyle = faintCol;
        for (var b = -1.35; b <= 1.35; b += step) {
          var dy2 = br * Math.sin(b);
          var hc2 = Math.sqrt(Math.max(0, br * br - dy2 * dy2));
          /* terminator x at this height: right edge of shadow disc */
          var inside = br * 1.02 * br * 1.02 - (by + dy2 - shy) * (by + dy2 - shy);
          var tx = inside > 0 ? shx + Math.sqrt(inside) : bx - hc2;
          var x0 = bx - hc2, x1 = Math.min(bx + hc2, tx);
          if (x1 > x0) {
            ctx.beginPath();
            ctx.moveTo(x0, by + dy2);
            ctx.lineTo(x1, by + dy2);
            ctx.stroke();
          }
        }
        ctx.restore();
        /* soft outline so light bodies read on the dark ground */
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.strokeStyle = alpha(P.ground, 0.55);
        ctx.lineWidth = Math.max(1, S * 0.001);
        ctx.stroke();
      }

      /* hero planet: lightest, engraved, dark lines + faint light
         lines on the shadow side */
      engraved(hero.x, hero.y, hero.r, P.light, alpha(P.ground, 0.85),
        P.ground, alpha(P.light, 0.5));

      /* textured accent planet: accent fill, seeded dark blotches and
         a fine diagonal hatch, all clipped inside the disc */
      ctx.save();
      ctx.beginPath();
      ctx.arc(acc.x, acc.y, acc.r, 0, Math.PI * 2);
      ctx.fillStyle = P.accent;
      ctx.fill();
      ctx.clip();
      /* diagonal hatch */
      ctx.strokeStyle = alpha(P.ground, 0.28);
      ctx.lineWidth = Math.max(1, acc.r * 0.018);
      var hs = acc.r * 0.10;
      for (var hx = -acc.r * 2; hx <= acc.r * 2; hx += hs) {
        ctx.beginPath();
        ctx.moveTo(acc.x + hx, acc.y - acc.r * 1.5);
        ctx.lineTo(acc.x + hx + acc.r * 1.5, acc.y + acc.r * 1.5);
        ctx.stroke();
      }
      /* blotches: clusters of overlapping dark dots */
      for (var bl = 0; bl < 9; bl++) {
        var bAng = rng.range(0, Math.PI * 2);
        var bD = rng.range(0, acc.r * 0.62);
        var bX = acc.x + bD * Math.cos(bAng), bY = acc.y + bD * Math.sin(bAng);
        var bR = acc.r * rng.range(0.10, 0.22);
        ctx.fillStyle = alpha(P.ground, rng.range(0.4, 0.65));
        for (var bd = 0; bd < 4; bd++) {
          ctx.beginPath();
          ctx.arc(bX + rng.range(-bR, bR) * 0.5, bY + rng.range(-bR, bR) * 0.5,
            bR * rng.range(0.35, 0.7), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      /* speckle: small dark dots, a few in the secondary accents */
      for (var sp = 0; sp < 90; sp++) {
        var sAng = rng.range(0, Math.PI * 2);
        var sD = Math.sqrt(rng()) * acc.r * 0.96;
        var sX = acc.x + sD * Math.cos(sAng), sY = acc.y + sD * Math.sin(sAng);
        ctx.fillStyle = sp % 9 === 4 ? alpha(P.secs[0], 0.7)
          : sp % 9 === 8 ? alpha(P.secs[1], 0.7)
          : alpha(P.ground, rng.range(0.45, 0.85));
        ctx.beginPath();
        ctx.arc(sX, sY, acc.r * rng.range(0.012, 0.035), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.beginPath();
      ctx.arc(acc.x, acc.y, acc.r, 0, Math.PI * 2);
      ctx.strokeStyle = alpha(P.ground, 0.55);
      ctx.lineWidth = Math.max(1, S * 0.001);
      ctx.stroke();

      /* moons: engraved; colours cycle light / sec1 / sec2 so the
         secondary accents also appear as bodies */
      var moonCols = [P.light, P.secs[0], P.secs[1]];
      for (var m = 0; m < moons.length; m++) {
        var mc = moonCols[m % moonCols.length];
        var lineCol = mc === P.light ? alpha(P.ground, 0.85) : alpha(P.ground, 0.7);
        var faintCol = mc === P.light ? alpha(P.light, 0.35) : alpha(P.light, 0.5);
        engraved(moons[m].x, moons[m].y, moons[m].r, mc, lineCol, P.ground, faintCol);
      }
      ctx.restore();

      var bodies = 2 + moons.length;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Rings', value: String(ringCount) },
          { name: 'Bodies', value: String(bodies) }
        ]
      };
    }
  };
})();
