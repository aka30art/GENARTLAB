// LOOMSTATE — original woven-tapestry generative engine for GENARTLAB.
//
// Concept: textile logic as abstract composition. Warp bands (vertical
// threads) and weft bands (horizontal threads) cross over/under each
// other in bands of varying width; a large central motif is formed by
// thread colour changes inside the weave, or (Aperture) the woven field
// opens to reveal concentric layered colour beneath. Controlled rhythm,
// one disruption: a single slipped-thread slit away from the centre.
// Not a checker/grid: band widths vary (wide bands, narrow pinstripes),
// the over-under rule changes per family, motif cells keep their thread
// orientation, and frayed thread-end ticks finish every edge.
//
// Composition families (4):
//   Plain Weave — balanced over-under field with a central motif band
//                 (stepped diamonds woven into a band along the long axis)
//   Twill       — diagonal twill rhythm (2-over/2-under stepping
//                 diagonally) around a large central woven motif
//   Tapestry    — weft-faced field (weft threads dominate, sparse warp
//                 flecks) with a large central geometric motif
//   Aperture    — woven field opened at the centre to reveal concentric
//                 layered shape/disc beneath, frayed rim thread ends
//
// Universal palette roles (no hardcoded colours): darkest colour = warp
// shadow / ground edge (full-canvas ground showing at the border, in the
// gaps between threads, and as every ~7th warp band); lightest colour =
// weft highlight threads (every ~6th weft band, edge pinstripe, motif
// level, fray/disruption ends); the three remaining accents cycle
// repeatedly through warp bands, weft bands and motif levels (most
// saturated accent leads). All five colours are used solidly and
// repeatedly in every family; flat hard-edged fills only.
//
// Aspect handling: thread pitch derives from the short edge; warp count
// scales with width and weft count with height, so thread cells stay
// near-square at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5 and 5:7. The motif /
// aperture is centred and sized from the short edge, so it adapts
// without stretching; discs are true circles (radius in px on both
// axes). The plain-weave motif band runs along the long axis.
//
// Traits (exactly 4, real): Weave (family), Palette, Threads (total
// warp + weft band count actually drawn), Aperture % (motif/aperture
// diameter — plain-weave band thickness — as % of the short edge).
// Seeded rng only, no Math.random, no DOM, no offscreens, no gradients,
// bounded op counts (cells <= ~1.4k, each <= 2 fills).
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'plainweave', name: 'Plain Weave' },
    { id: 'twill',      name: 'Twill' },
    { id: 'tapestry',   name: 'Tapestry' },
    { id: 'aperture',   name: 'Aperture' }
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
  function satOf(hex) {
    var c = rgbOf(hex), mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var dark = sorted[0];
    var light = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [dark, light];
    /* most saturated accent leads the band/motif cycle */
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    return { dark: dark, light: light, accents: accents, all: cols.slice() };
  }
  function pickC(arr, i) { return arr[((i % arr.length) + arr.length) % arr.length]; }

  /* Band colour sequence: accents cycle in a seeded rhythm template;
     every `every`-th band is replaced by the special (dark warp shadow
     or light weft highlight) so both extremes recur as real threads. */
  var TEMPLATES = [
    [0, 1, 2, 1], [0, 0, 1, 2], [0, 1, 1, 2, 0, 2],
    [0, 2, 1, 2], [0, 1, 2, 2, 1], [0, 0, 1, 1, 2, 2]
  ];
  function bandColours(n, P, template, offset, special, every, specialOff) {
    var out = [], i, idx;
    for (i = 0; i < n; i++) {
      if ((i + specialOff) % every === 0) { out.push(special); continue; }
      if (P.accents.length === 3)
        idx = template[(i + offset) % template.length];
      else
        idx = i + offset;
      out.push(pickC(P.accents, idx));
    }
    return out;
  }

  /* Varying band widths: mostly near pitch, occasional wide band or
     narrow pinstripe, normalised to fill the field exactly. */
  function bands(n, total, rng) {
    var weights = [], sum = 0, i, r, w;
    for (i = 0; i < n; i++) {
      r = rng();
      if (r < 0.08) w = 1.45 + rng() * 0.55;      /* wide band */
      else if (r < 0.18) w = 0.5 + rng() * 0.25;  /* pinstripe */
      else w = 0.78 + rng() * 0.5;
      weights.push(w); sum += w;
    }
    var out = [], pos = 0;
    for (i = 0; i < n; i++) {
      var size = (i === n - 1) ? total - pos : total * weights[i] / sum;
      out.push({ start: pos, size: size, centre: pos + size / 2 });
      pos += size;
    }
    return out;
  }

  /* Motif metric: m < 1 inside. variant 0 diamond, 1 disc (true
     circle), 2 octagon, 3 stepped square. R = half the motif diameter
     in px on both axes, so shapes never stretch with aspect. */
  function metric(variant, dx, dy, R) {
    var ax = Math.abs(dx), ay = Math.abs(dy);
    if (variant === 1) return Math.sqrt(dx * dx + dy * dy) / R;
    if (variant === 2)
      return Math.max(ax, ay, (ax + ay) / Math.SQRT2) / (R * 0.94);
    if (variant === 3) return Math.max(ax, ay) / (R * 0.88);
    return (ax + ay) / R;
  }
  function shapePath(ctx, cx, cy, R, variant) {
    var k, a;
    ctx.beginPath();
    if (variant === 1) { ctx.arc(cx, cy, R, 0, Math.PI * 2); return; }
    if (variant === 2) {
      for (k = 0; k < 8; k++) {
        a = Math.PI / 8 + k * Math.PI / 4;
        var px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); return;
    }
    if (variant === 3) {
      var s = R * 0.88;
      ctx.rect(cx - s, cy - s, s * 2, s * 2); return;
    }
    ctx.moveTo(cx, cy - R); ctx.lineTo(cx + R, cy);
    ctx.lineTo(cx, cy + R); ctx.lineTo(cx - R, cy);
    ctx.closePath();
  }
  /* Concentric motif levels, outermost first: accents, light and dark
     all recur through the levels. */
  function levelColour(P, level) {
    var seq = [P.light, P.accents[0], pickC(P.accents, 1),
               pickC(P.accents, 2), P.light, P.accents[0]];
    return pickC(seq, level);
  }

  function warpOver(familyId, i, j, dir) {
    if (familyId === 'twill')
      return (((i + dir * j) % 4) + 4) % 4 < 2;   /* diagonal step */
    if (familyId === 'tapestry')
      return (i + 2 * j) % 7 === 0;               /* weft-faced, warp flecks */
    return (i + j) % 2 === 0;                     /* plain / aperture */
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['loomstate'] = {
    id: 'loomstate',
    name: 'LOOMSTATE',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#1B1B2F', '#E8E3D5', '#C8102E', '#E9A13B', '#2E6F6A'];
      var paletteName = options.paletteName || 'LOOMSTATE Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }

      var W = width, H = height;
      var short = Math.min(W, H);
      var cx = W / 2, cy = H / 2;
      var P = buildRoles(palette);

      /* continuous seeded parameters */
      var base = 22 + rng() * 12;                  /* threads across short edge */
      var scaleRange = fam.id === 'plainweave' ? [0.42, 0.58]
                     : fam.id === 'twill'      ? [0.52, 0.78]
                     : fam.id === 'tapestry'   ? [0.58, 0.84]
                     :                           [0.48, 0.72];
      var apertureScale = scaleRange[0] + rng() * (scaleRange[1] - scaleRange[0]);
      var variant = Math.floor(rng() * 4);
      if (fam.id === 'aperture') variant = variant % 2; /* disc or diamond opening */
      var dir = rng() < 0.5 ? 1 : -1;
      var warpTemplate = TEMPLATES[Math.floor(rng() * TEMPLATES.length)];
      var weftTemplate = TEMPLATES[Math.floor(rng() * TEMPLATES.length)];
      var warpOffset = Math.floor(rng() * 6);
      var weftOffset = Math.floor(rng() * 6);
      var darkOff = Math.floor(rng() * 7);
      var lightOff = Math.floor(rng() * 6);
      var disruptSX = rng() < 0.5 ? -1 : 1;
      var disruptSY = rng() < 0.5 ? -1 : 1;
      var disruptFX = 0.31 + rng() * 0.07;
      var disruptFY = 0.31 + rng() * 0.07;

      /* field inside the dark ground edge */
      var edge = short * 0.028;
      var fx = edge, fy = edge, fw = W - edge * 2, fh = H - edge * 2;
      var pitch = short / base;
      var warpCount = Math.max(8, Math.round(fw / pitch));
      var weftCount = Math.max(8, Math.round(fh / pitch));
      var warp = bands(warpCount, fw, rng);
      var weft = bands(weftCount, fh, rng);
      var warpCol = bandColours(warpCount, P, warpTemplate, warpOffset,
                                P.dark, 7, darkOff);
      var weftCol = bandColours(weftCount, P, weftTemplate, weftOffset,
                                P.light, 6, lightOff);

      var motifR = apertureScale * short / 2;
      var rings = Math.max(4, Math.min(7,
        Math.round(apertureScale * short / (pitch * 3.2))));

      ctx.save();
      ctx.lineCap = 'butt';

      /* ground: darkest at every edge, showing in thread gaps */
      ctx.fillStyle = P.dark;
      ctx.fillRect(0, 0, W, H);
      /* lightest pinstripe frame inside the ground edge */
      ctx.strokeStyle = P.light;
      ctx.lineWidth = Math.max(1, short * 0.004);
      ctx.strokeRect(edge * 0.55, edge * 0.55, W - edge * 1.1, H - edge * 1.1);

      /* aperture: layered colour beneath the weave, drawn first */
      if (fam.id === 'aperture') {
        var layers = rings + 2, k;
        for (k = 0; k < layers; k++) {
          shapePath(ctx, cx, cy, motifR * (1 - Math.pow(k / layers, 1.4)), variant);
          ctx.fillStyle = k === 0 ? P.dark : levelColour(P, k - 1);
          ctx.fill();
        }
      }

      /* woven field, cell by cell */
      var landscape = W >= H;
      var bandT = apertureScale * short;           /* plain-weave band thickness */
      var bandPeriod = bandT * 1.15;
      var i, j;
      for (j = 0; j < weftCount; j++) {
        for (i = 0; i < warpCount; i++) {
          var bx = fx + warp[i].start, bw = warp[i].size;
          var by = fy + weft[j].start, bh = weft[j].size;
          var px = fx + warp[i].centre, py = fy + weft[j].centre;
          var over = warpOver(fam.id, i, j, dir);
          var colour = null;

          if (fam.id === 'plainweave') {
            var along = landscape ? px - cx : py - cy;
            var across = landscape ? py - cy : px - cx;
            if (Math.abs(across) < bandT / 2) {
              var u = ((along % bandPeriod) + bandPeriod * 1.5) % bandPeriod
                      - bandPeriod / 2;
              var mBand = (Math.abs(u) + Math.abs(across)) / (bandT / 2);
              if (mBand < 1) {
                var lvlB = Math.min(rings - 1,
                  Math.floor(Math.pow(1 - mBand, 0.7) * rings));
                colour = levelColour(P, lvlB);
              } else if (Math.abs(across) > bandT / 2 - pitch * 0.7) {
                colour = P.light;                  /* band edge thread */
              } else {
                /* motif-band ground: least-saturated accent where the
                   weft is over, warp shadow where the warp is over */
                colour = over ? P.dark : pickC(P.accents, 2);
              }
            }
          } else {
            var m = metric(variant, px - cx, py - cy, motifR);
            if (fam.id === 'aperture') {
              if (m < 1) continue;                 /* opening: layers show */
            } else if (m < 1) {
              var lvl = Math.min(rings - 1, Math.floor(Math.pow(1 - m, 0.7) * rings));
              colour = levelColour(P, lvl);        /* motif by recolouring */
            }
          }
          if (!colour) colour = over ? warpCol[i] : weftCol[j];

          /* thread bar: inset across its width, long along its run, so
             warp-over cells read vertical and weft-over horizontal */
          var gap = Math.min(bw, bh) * 0.09 + 0.5;
          ctx.fillStyle = colour;
          if (over)
            ctx.fillRect(bx + gap, by + gap * 0.35, bw - gap * 2, bh - gap * 0.7);
          else
            ctx.fillRect(bx + gap * 0.35, by + gap, bw - gap * 0.7, bh - gap * 2);
          /* warp-shadow tick on the trailing edge of the over thread */
          if (colour !== P.dark) {
            ctx.fillStyle = P.dark;
            if (over)
              ctx.fillRect(bx + gap, by + bh - gap * 1.05, bw - gap * 2, gap * 0.7);
            else
              ctx.fillRect(bx + bw - gap * 1.05, by + gap, gap * 0.7, bh - gap * 2);
          }
        }
      }

      /* aperture rim + frayed thread ends protruding into the opening */
      if (fam.id === 'aperture') {
        shapePath(ctx, cx, cy, motifR, variant);
        ctx.strokeStyle = P.light;
        ctx.lineWidth = Math.max(1.5, pitch * 0.20);
        ctx.stroke();
        var ticks = Math.max(24, Math.min(64,
          Math.round(apertureScale * short / pitch * 2.2)));
        for (var t = 0; t < ticks; t++) {
          if (rng() < 0.2) continue;
          var a = (t / ticks) * Math.PI * 2 + (rng() - 0.5) * 0.06;
          var ca = Math.cos(a), sa = Math.sin(a);
          var rr = variant === 1 ? motifR
                 : motifR / (Math.abs(ca) + Math.abs(sa));
          var len = pitch * (0.5 + rng() * 0.9);
          ctx.strokeStyle = t % 5 === 4 ? P.light : pickC(P.accents, t);
          ctx.lineWidth = Math.max(1, pitch * 0.16);
          ctx.beginPath();
          ctx.moveTo(cx + ca * rr, cy + sa * rr);
          ctx.lineTo(cx + ca * (rr - len), cy + sa * (rr - len));
          ctx.stroke();
        }
      }

      /* the one disruption: a slipped-thread slit in a corner quadrant,
         dark opening with light/accent thread ends above and below */
      var slitLen = short * 0.16, slitH = Math.max(2, pitch * 0.5);
      var sx = cx + disruptSX * disruptFX * W;
      var sy = cy + disruptSY * disruptFY * H;
      sx = Math.max(fx + slitLen / 2 + pitch * 0.5,
                    Math.min(fx + fw - slitLen / 2 - pitch * 0.5, sx));
      sy = Math.max(fy + pitch * 1.2, Math.min(fy + fh - pitch * 1.2, sy));
      ctx.fillStyle = P.light;
      ctx.fillRect(sx - slitLen / 2, sy - slitH * 0.85, slitLen, slitH * 1.7);
      ctx.fillStyle = P.dark;
      ctx.fillRect(sx - slitLen / 2, sy - slitH / 2, slitLen, slitH);
      var ends = 5;
      for (var e = 0; e < ends; e++) {
        var ex = sx - slitLen / 2 + (e + 0.5) * slitLen / ends;
        var el = pitch * (0.18 + rng() * 0.35);
        ctx.strokeStyle = e % 3 === 2 ? P.light : pickC(P.accents, e);
        ctx.lineWidth = Math.max(1, pitch * 0.15);
        ctx.beginPath();
        ctx.moveTo(ex, sy - slitH / 2);
        ctx.lineTo(ex + (rng() - 0.5) * pitch * 0.3, sy - slitH / 2 - el);
        ctx.moveTo(ex, sy + slitH / 2);
        ctx.lineTo(ex + (rng() - 0.5) * pitch * 0.3, sy + slitH / 2 + el);
        ctx.stroke();
      }

      /* frayed edge ticks: thread ends protruding into the ground edge,
         coloured by their own warp/weft band, irregularly missing */
      ctx.lineWidth = Math.max(1, pitch * 0.18);
      for (i = 0; i < warpCount; i++) {
        var tx = fx + warp[i].centre;
        if (rng() >= 0.25) {
          ctx.strokeStyle = warpCol[i];
          ctx.beginPath();
          ctx.moveTo(tx, fy);
          ctx.lineTo(tx, fy - edge * (0.35 + rng() * 0.55));
          ctx.stroke();
        }
        if (rng() >= 0.25) {
          ctx.strokeStyle = warpCol[i];
          ctx.beginPath();
          ctx.moveTo(tx, fy + fh);
          ctx.lineTo(tx, fy + fh + edge * (0.35 + rng() * 0.55));
          ctx.stroke();
        }
      }
      for (j = 0; j < weftCount; j++) {
        var ty = fy + weft[j].centre;
        if (rng() >= 0.25) {
          ctx.strokeStyle = weftCol[j];
          ctx.beginPath();
          ctx.moveTo(fx, ty);
          ctx.lineTo(fx - edge * (0.35 + rng() * 0.55), ty);
          ctx.stroke();
        }
        if (rng() >= 0.25) {
          ctx.strokeStyle = weftCol[j];
          ctx.beginPath();
          ctx.moveTo(fx + fw, ty);
          ctx.lineTo(fx + fw + edge * (0.35 + rng() * 0.55), ty);
          ctx.stroke();
        }
      }

      ctx.restore();
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Weave', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Threads', value: String(warpCount + weftCount) },
          { name: 'Aperture %', value: Math.round(apertureScale * 100) + '%' }
        ]
      };
    }
  };
})();
