// VESSEL — original abstract still-life engine for GENARTLAB.
//
// Concept: monumental vessels as poster still life. One recognisable
// silhouette (or a deliberate dialogue / stack / breakage of silhouettes)
// stands on a horizon/table line in huge negative space, with a flat
// shadow and a true-circle sun disc. Flat, hard-edged colour only.
//
// Families (4):
//   Amphora  — one dominant vessel, centred with a seeded offset
//   Pair     — two vessels in dialogue; side by side in landscape/square,
//              stacked on a shelf line and offset in portrait
//   Totem    — a column of stacked vessel segments
//   Fragment — broken vessel shards around one whole vessel
//
// Profile generator: each vessel is a symmetric filled silhouette from a
// seeded width profile (mouth / neck / shoulder / belly / taper / foot),
// divided into horizontal patterned bands. Handles appear sometimes.
// Continuous seeded variation: profile widths, vessel height, band count
// and band heights, motif rows, shadow length/direction, disc position,
// backdrop variant (none / gallery arch / ring).
//
// Palette roles: lightest colour = gallery ground; darkest = flat shadow,
// ink outline and foot; the three remaining accents fill the vessel bands
// (every accent appears on the main vessel's bands), shards and disc.
// Band motifs use ink or ground. No other colours are introduced.
//
// Aspect handling: vessel height is a fraction of frame height and vessel
// width is capped by frame width, so portrait vessels grow taller and
// narrower while landscape vessels spread along the table; Pair switches
// layout by orientation; the horizon sits at the vessel foot. The sun disc
// and motif dots are true circles at every ratio; only vessel mouths are
// ellipses, by design (a seen opening).
//
// Traits (exactly 4, real): Form (family), Palette, Bands (band count on
// the main vessel; for Totem, the total across the column), Height %
// (main vessel height as a percentage of frame height). Seeded rng only,
// no DOM, no offscreens, no gradients, bounded op counts.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'amphora',  name: 'Amphora' },
    { id: 'pair',     name: 'Pair' },
    { id: 'totem',    name: 'Totem' },
    { id: 'fragment', name: 'Fragment' }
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
    function f(v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function satOf(hex) {
    var c = rgbOf(hex);
    var mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
    return mx === 0 ? 0 : (mx - mn) / mx;
  }
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ink = sorted[0];
    var ground = sorted[sorted.length - 1];
    var accents = sorted.slice(1, sorted.length - 1);
    if (!accents.length) accents = [ink, ground];
    /* most saturated accent leads the band cycle */
    accents.sort(function (a, b) { return satOf(b) - satOf(a); });
    return { ground: ground, ink: ink, accents: accents };
  }
  function pickC(arr, i) {
    return arr[((i % arr.length) + arr.length) % arr.length];
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  /* ---------- seeded vessel profile ----------
     Control points [t, halfWidthFactor], t = 0 at the mouth, t = 1 at the
     foot line. Widths are continuous seeded values, so no two silhouettes
     share a profile. kind biases the form: 'amphora' narrow neck and wide
     belly, 'vase' wide mouth and high shoulder, 'segment' barrel-like
     stacked section for Totem. */
  function makeProfile(rng, kind) {
    var mouth, neck, shoulder, bellyT, taper, foot;
    if (kind === 'vase') {
      mouth = 0.55 + rng() * 0.30;
      neck = 0.48 + rng() * 0.24;
      shoulder = 0.82 + rng() * 0.18;
      bellyT = 0.34 + rng() * 0.20;
      taper = 0.58 + rng() * 0.22;
      foot = 0.46 + rng() * 0.20;
    } else if (kind === 'segment') {
      mouth = 0.62 + rng() * 0.26;
      neck = 0.70 + rng() * 0.24;
      shoulder = 0.92 + rng() * 0.08;
      bellyT = 0.42 + rng() * 0.20;
      taper = 0.74 + rng() * 0.20;
      foot = 0.58 + rng() * 0.22;
    } else { /* amphora */
      mouth = 0.36 + rng() * 0.26;
      neck = 0.26 + rng() * 0.20;
      shoulder = 0.74 + rng() * 0.24;
      bellyT = 0.50 + rng() * 0.20;
      taper = 0.52 + rng() * 0.24;
      foot = 0.40 + rng() * 0.20;
    }
    var neckT = 0.07 + rng() * 0.08;
    var shoulderT = Math.min(bellyT - 0.10, 0.20 + rng() * 0.16);
    return {
      pts: [
        [0, mouth],
        [neckT, neck],
        [shoulderT, shoulder],
        [bellyT, 1],
        [0.80 + rng() * 0.08, taper],
        [0.945, foot]
      ],
      footFlare: foot + 0.08 + rng() * 0.14
    };
  }
  function halfFactor(profile, t) {
    var pts = profile.pts;
    if (t <= pts[0][0]) return pts[0][1];
    for (var i = 1; i < pts.length; i++) {
      if (t <= pts[i][0]) {
        var span = pts[i][0] - pts[i - 1][0];
        var u = span <= 0 ? 0 : (t - pts[i - 1][0]) / span;
        var s = u * u * (3 - 2 * u); /* smoothstep between controls */
        return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * s;
      }
    }
    return pts[pts.length - 1][1];
  }

  /* Silhouette path of the banded body (mouth to foot line). */
  function bodyPath(ctx, cx, topY, bodyH, halfW, profile) {
    var steps = 40, i, t;
    ctx.beginPath();
    for (i = 0; i <= steps; i++) {
      t = (i / steps) * 0.945;
      var x = cx + halfFactor(profile, t) * halfW;
      var y = topY + t * bodyH;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (i = steps; i >= 0; i--) {
      t = (i / steps) * 0.945;
      ctx.lineTo(cx - halfFactor(profile, t) * halfW, topY + t * bodyH);
    }
    ctx.closePath();
  }

  /* One banded vessel. opts: bands, bandOffset, handles, mouth, motif,
     highlight. Returns the real band count drawn. */
  function drawVessel(ctx, cx, baseY, vesselH, halfW, rng, P, S, opts) {
    var profile = makeProfile(rng, opts.kind);
    var topY = baseY - vesselH;
    var footH = vesselH * 0.055;
    var bodyH = vesselH; /* profile t maps over the full height */
    var bands = opts.bands;
    var i, j;

    /* handles first, so attachments hide behind the body */
    if (opts.handles) {
      var neckY = topY + bodyH * 0.13;
      var shoulderY = topY + bodyH * 0.40;
      var neckX = halfFactor(profile, 0.13) * halfW;
      var shoulderX = halfFactor(profile, 0.40) * halfW;
      var reach = Math.min(halfW * (0.42 + rng() * 0.22), opts.handleRoom);
      if (reach > halfW * 0.16) {
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(2, S * 0.011);
        ctx.lineCap = 'round';
        for (var side = -1; side <= 1; side += 2) {
          ctx.beginPath();
          ctx.moveTo(cx + side * neckX, neckY);
          ctx.quadraticCurveTo(
            cx + side * (Math.max(neckX, shoulderX) + reach),
            (neckY + shoulderY) / 2,
            cx + side * shoulderX, shoulderY);
          ctx.stroke();
        }
        ctx.lineCap = 'butt';
      }
    }

    /* band boundaries: seeded unequal heights over the body zone */
    var weights = [], totalW = 0;
    for (i = 0; i < bands; i++) {
      var w = 0.72 + rng() * 0.62;
      weights.push(w); totalW += w;
    }
    var bounds = [0], acc = 0;
    for (i = 0; i < bands; i++) {
      acc += weights[i] / totalW;
      bounds.push(acc * 0.945);
    }
    bounds[bands] = 0.945;

    for (i = 0; i < bands; i++) {
      var t0 = bounds[i], t1 = bounds[i + 1];
      var steps = 14;
      ctx.beginPath();
      for (j = 0; j <= steps; j++) {
        var t = t0 + (t1 - t0) * (j / steps);
        var x = cx + halfFactor(profile, t) * halfW;
        var y = topY + t * bodyH;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (j = steps; j >= 0; j--) {
        var t2 = t0 + (t1 - t0) * (j / steps);
        ctx.lineTo(cx - halfFactor(profile, t2) * halfW, topY + t2 * bodyH);
      }
      ctx.closePath();
      ctx.fillStyle = pickC(P.accents, opts.bandOffset + i);
      ctx.fill();
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = Math.max(1.25, S * 0.0035);
      ctx.stroke();
    }

    /* flat highlight strip + patterned motif rows, clipped to the body */
    var highlight = opts.highlight && rng() < 0.55;
    var motifBands = [];
    for (i = 0; i < bands; i++) {
      if (opts.motif && rng() < 0.38) motifBands.push(i);
    }
    if (highlight || motifBands.length) {
      ctx.save();
      bodyPath(ctx, cx, topY, bodyH, halfW, profile);
      ctx.clip();
      if (highlight) {
        ctx.fillStyle = P.ground;
        ctx.fillRect(cx - halfW * 0.58, topY, halfW * 0.17, bodyH * 0.945);
      }
      for (var m = 0; m < motifBands.length; m++) {
        var bi = motifBands[m];
        var tm = (bounds[bi] + bounds[bi + 1]) / 2;
        var ym = topY + tm * bodyH;
        var bandH = (bounds[bi + 1] - bounds[bi]) * bodyH;
        var hwM = halfFactor(profile, tm) * halfW;
        var kind = Math.floor(rng() * 3); /* dots / diamonds / ticks */
        var n = clamp(Math.round(hwM / Math.max(6, S * 0.045)), 3, 9);
        ctx.fillStyle = (bi % 2 === 0) ? P.ink : P.ground;
        for (j = 0; j < n; j++) {
          var xm = n === 1 ? cx
            : cx - hwM * 0.72 + (hwM * 1.44) * (j / (n - 1));
          if (kind === 0) {
            ctx.beginPath();
            ctx.arc(xm, ym, Math.max(1.5, bandH * 0.15), 0, Math.PI * 2);
            ctx.fill();
          } else if (kind === 1) {
            var d = Math.max(2, bandH * 0.20);
            ctx.beginPath();
            ctx.moveTo(xm, ym - d); ctx.lineTo(xm + d * 0.72, ym);
            ctx.lineTo(xm, ym + d); ctx.lineTo(xm - d * 0.72, ym);
            ctx.closePath(); ctx.fill();
          } else {
            var tw = Math.max(1.5, S * 0.006);
            ctx.fillRect(xm - tw / 2, ym - bandH * 0.26, tw, bandH * 0.52);
          }
        }
      }
      ctx.restore();
    }

    /* ink outline over everything */
    bodyPath(ctx, cx, topY, bodyH, halfW, profile);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = Math.max(2, S * 0.006);
    ctx.stroke();

    /* dark foot: flared trapezoid below the banded body */
    var footTopHalf = halfFactor(profile, 0.945) * halfW;
    var footBotHalf = profile.footFlare * halfW;
    ctx.beginPath();
    ctx.moveTo(cx - footTopHalf, baseY - footH);
    ctx.lineTo(cx + footTopHalf, baseY - footH);
    ctx.lineTo(cx + footBotHalf, baseY);
    ctx.lineTo(cx - footBotHalf, baseY);
    ctx.closePath();
    ctx.fillStyle = P.ink;
    ctx.fill();

    /* mouth opening: ellipse by design, inset at the top */
    if (opts.mouth) {
      var rx = halfFactor(profile, 0) * halfW;
      var ry = Math.min(rx * 0.24, vesselH * 0.030);
      ctx.beginPath();
      ctx.ellipse(cx, topY + ry, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = P.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx, topY + ry, rx * 0.70, ry * 0.60, 0, 0, Math.PI * 2);
      ctx.fillStyle = pickC(P.accents, opts.bandOffset + 1);
      ctx.fill();
    }
    return bands;
  }

  /* ---------- scene furniture ---------- */
  function drawGround(ctx, W, H, P) {
    ctx.fillStyle = P.ground;
    ctx.fillRect(0, 0, W, H);
  }
  /* Backdrop variant + sun disc, behind the vessel. Disc is a true circle
     placed in the upper negative space away from the main vessel. */
  function drawBackdropDisc(ctx, W, H, rng, P, S, mainCx, mainTopY, baseY, mainHalfW) {
    var variant = Math.floor(rng() * 3); /* 0 none, 1 arch, 2 ring */
    if (variant === 1) {
      var archHalf = Math.min(mainHalfW * 1.38, mainCx - S * 0.04,
                              W - mainCx - S * 0.04);
      if (archHalf > mainHalfW * 1.05) {
        var archTop = Math.max(S * 0.05, mainTopY - S * 0.07);
        ctx.beginPath();
        ctx.moveTo(mainCx - archHalf, baseY);
        ctx.lineTo(mainCx - archHalf, archTop + archHalf);
        ctx.arc(mainCx, archTop + archHalf, archHalf, Math.PI, 0);
        ctx.lineTo(mainCx + archHalf, baseY);
        ctx.strokeStyle = P.ink;
        ctx.lineWidth = Math.max(2, S * 0.006);
        ctx.stroke();
      }
    } else if (variant === 2) {
      var ringR = Math.min(mainHalfW * 1.30, S * 0.34);
      var ringCy = clamp(mainTopY + ringR * 0.55, ringR + S * 0.03, baseY - ringR * 0.4);
      if (mainCx - ringR > S * 0.02 && mainCx + ringR < W - S * 0.02) {
        ctx.beginPath();
        ctx.arc(mainCx, ringCy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = pickC(P.accents, 2);
        ctx.lineWidth = Math.max(2, S * 0.009);
        ctx.stroke();
      }
    }
    var r = S * (0.065 + rng() * 0.065);
    var side = mainCx <= W / 2 ? 1 : -1;
    if (rng() < 0.22) side = -side;
    var cx = clamp(W / 2 + side * W * (0.24 + rng() * 0.16),
                   r + S * 0.04, W - r - S * 0.04);
    var cy = clamp(H * (0.13 + rng() * 0.17), r + S * 0.04, H - r - S * 0.04);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = pickC(P.accents, Math.floor(rng() * P.accents.length));
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = Math.max(1.5, S * 0.004);
    ctx.stroke();
  }
  function drawHorizon(ctx, W, y, P, S, accentLine) {
    ctx.fillStyle = P.ink;
    ctx.fillRect(0, y, W, Math.max(2, S * 0.006));
    if (accentLine) {
      ctx.fillStyle = pickC(P.accents, 0);
      ctx.fillRect(0, y + S * 0.022, W, Math.max(1.5, S * 0.004));
    }
  }
  /* Flat hard-edged shadow trapezoid running from the foot. */
  function drawShadow(ctx, W, H, cx, baseY, footHalf, rng, P, S) {
    var dir = rng() < 0.5 ? -1 : 1;
    var room = dir > 0 ? (W - S * 0.03) - (cx + footHalf)
                       : (cx - footHalf) - S * 0.03;
    var len = Math.min(footHalf * (1.6 + rng() * 2.6), Math.max(0, room));
    if (len < S * 0.02) return;
    var depth = Math.min(H - baseY - S * 0.015, S * (0.030 + rng() * 0.035));
    if (depth < 2) return;
    ctx.beginPath();
    ctx.moveTo(cx - footHalf, baseY);
    ctx.lineTo(cx + footHalf, baseY);
    ctx.lineTo(cx + dir * (footHalf + len), baseY + depth);
    ctx.lineTo(cx + dir * len * 0.45, baseY + depth);
    ctx.closePath();
    ctx.fillStyle = P.ink;
    ctx.fill();
  }

  function bandCount(rng, P, lo, hi) {
    var n = lo + Math.floor(rng() * (hi - lo + 1));
    /* every accent must appear on the main vessel's bands */
    return clamp(Math.max(n, P.accents.length), 4, 12);
  }
  function halfWidthFor(vesselH, W, cx, rng, fatLo, fatHi, capFrac) {
    var halfW = vesselH * (fatLo + rng() * (fatHi - fatLo));
    halfW = Math.min(halfW, W * capFrac, cx - W * 0.045, W - cx - W * 0.045);
    return Math.max(halfW, W * 0.05);
  }

  /* ---------- families ---------- */
  function famAmphora(ctx, W, H, rng, P, S) {
    var portrait = H > W;
    var baseY = H * (0.84 + rng() * 0.05);
    var vesselH = H * (portrait ? 0.60 + rng() * 0.16 : 0.56 + rng() * 0.17);
    vesselH = Math.min(vesselH, baseY - H * 0.07);
    var cx = W * (0.5 + (rng() - 0.5) * (portrait ? 0.12 : 0.20));
    var halfW = halfWidthFor(vesselH, W, cx, rng, 0.23, 0.34,
                             portrait ? 0.40 : 0.34);
    var bands = bandCount(rng, P, 4, 8);
    drawBackdropDisc(ctx, W, H, rng, P, S, cx, baseY - vesselH, baseY, halfW);
    drawShadow(ctx, W, H, cx, baseY, halfW * 0.55, rng, P, S);
    drawHorizon(ctx, W, baseY, P, S, rng() < 0.5);
    drawVessel(ctx, cx, baseY, vesselH, halfW, rng, P, S, {
      kind: rng() < 0.35 ? 'vase' : 'amphora',
      bands: bands, bandOffset: Math.floor(rng() * P.accents.length),
      handles: rng() < 0.5, mouth: true, motif: true, highlight: true,
      handleRoom: Math.min(cx, W - cx) - halfW - W * 0.03
    });
    return { bands: bands, heightPct: vesselH / H * 100 };
  }

  function famPair(ctx, W, H, rng, P, S) {
    var portrait = H > W;
    var mainLeft = rng() < 0.5;
    var bands = bandCount(rng, P, 4, 8);
    var offset = Math.floor(rng() * P.accents.length);
    var mainH, mainCx, mainBase, compH, compCx, compBase;

    if (!portrait) {
      mainBase = compBase = H * (0.84 + rng() * 0.05);
      mainH = Math.min(H * (0.56 + rng() * 0.16), mainBase - H * 0.07);
      compH = mainH * (0.58 + rng() * 0.26);
      mainCx = W * (mainLeft ? 0.34 + rng() * 0.06 : 0.60 + rng() * 0.06);
      compCx = W * (mainLeft ? 0.66 + rng() * 0.07 : 0.27 + rng() * 0.07);
    } else {
      /* stacked/offset: companion on a shelf, main vessel below */
      mainBase = H * (0.88 + rng() * 0.04);
      mainH = H * (0.44 + rng() * 0.12);
      compBase = H * (0.40 + rng() * 0.06);
      compH = H * (0.25 + rng() * 0.09);
      mainCx = W * (mainLeft ? 0.40 : 0.60) + (rng() - 0.5) * W * 0.06;
      compCx = W * (mainLeft ? 0.62 : 0.38) + (rng() - 0.5) * W * 0.06;
    }
    var mainHalfW = halfWidthFor(mainH, W, mainCx, rng, 0.22, 0.32,
                                 portrait ? 0.38 : 0.26);
    var compHalfW = halfWidthFor(compH, W, compCx, rng, 0.22, 0.34,
                                 portrait ? 0.34 : 0.22);
    var compBands = 3 + Math.floor(rng() * 4);

    drawBackdropDisc(ctx, W, H, rng, P, S, mainCx, mainBase - mainH,
                     mainBase, mainHalfW);
    if (portrait) {
      /* shelf line under the companion, spanning toward its side */
      var shelfFrom = mainLeft ? W * 0.30 : 0;
      var shelfTo = mainLeft ? W : W * 0.70;
      ctx.fillStyle = P.ink;
      ctx.fillRect(shelfFrom, compBase, shelfTo - shelfFrom,
                   Math.max(2, S * 0.006));
    }
    drawShadow(ctx, W, H, compCx, compBase, compHalfW * 0.55, rng, P, S);
    drawShadow(ctx, W, H, mainCx, mainBase, mainHalfW * 0.55, rng, P, S);
    drawHorizon(ctx, W, mainBase, P, S, rng() < 0.5);
    /* companion behind, main vessel in front */
    drawVessel(ctx, compCx, compBase, compH, compHalfW, rng, P, S, {
      kind: rng() < 0.5 ? 'vase' : 'amphora',
      bands: compBands, bandOffset: offset + 1,
      handles: rng() < 0.35, mouth: true, motif: true, highlight: true,
      handleRoom: Math.min(compCx, W - compCx) - compHalfW - W * 0.03
    });
    drawVessel(ctx, mainCx, mainBase, mainH, mainHalfW, rng, P, S, {
      kind: rng() < 0.35 ? 'vase' : 'amphora',
      bands: bands, bandOffset: offset,
      handles: rng() < 0.5, mouth: true, motif: true, highlight: true,
      handleRoom: Math.min(mainCx, W - mainCx) - mainHalfW - W * 0.03
    });
    return { bands: bands, heightPct: mainH / H * 100 };
  }

  function famTotem(ctx, W, H, rng, P, S) {
    var portrait = H > W;
    var baseY = H * (0.86 + rng() * 0.04);
    var columnH = Math.min(H * (portrait ? 0.66 + rng() * 0.14
                                         : 0.60 + rng() * 0.15),
                           baseY - H * 0.07);
    var cx = W * (0.5 + (rng() - 0.5) * (portrait ? 0.10 : 0.22));
    var baseHalfW = halfWidthFor(columnH, W, cx, rng, 0.17, 0.25,
                                 portrait ? 0.36 : 0.28);
    var segments = 3 + Math.floor(rng() * 3); /* 3..5 */
    var weights = [], totalW = 0, i;
    for (i = 0; i < segments; i++) {
      var w = 0.75 + rng() * 0.55;
      weights.push(w); totalW += w;
    }
    var taper = rng(); /* 0 = widest at base, 1 = widest near top */
    var offset = Math.floor(rng() * P.accents.length);

    drawBackdropDisc(ctx, W, H, rng, P, S, cx, baseY - columnH, baseY,
                     baseHalfW);
    drawShadow(ctx, W, H, cx, baseY, baseHalfW * 0.62, rng, P, S);
    drawHorizon(ctx, W, baseY, P, S, rng() < 0.5);

    var totalBands = 0, y = baseY;
    for (i = 0; i < segments; i++) {
      var segH = columnH * weights[i] / totalW;
      var frac = segments === 1 ? 0 : i / (segments - 1);
      var widthScale = 1 - 0.30 * Math.abs(frac - taper);
      var segHalfW = baseHalfW * widthScale * (0.92 + rng() * 0.16);
      var segBands = 2 + Math.floor(rng() * 2); /* 2..3 per segment */
      var isTop = i === segments - 1;
      drawVessel(ctx, cx, y, segH, segHalfW, rng, P, S, {
        kind: isTop && rng() < 0.6 ? 'amphora' : 'segment',
        bands: segBands, bandOffset: offset + totalBands,
        handles: isTop && rng() < 0.35, mouth: isTop,
        motif: rng() < 0.7, highlight: true,
        handleRoom: Math.min(cx, W - cx) - segHalfW - W * 0.03
      });
      totalBands += segBands;
      y -= segH;
    }
    return { bands: totalBands, heightPct: columnH / H * 100 };
  }

  /* One broken shard: curved walls, jagged broken top, one inner band. */
  function drawShard(ctx, cx, baseY, w, h, rng, P, S, colourIdx) {
    var lean = (rng() - 0.5) * w * 0.9;
    var topY = baseY - h;
    var jag1 = topY + h * (0.10 + rng() * 0.22);
    var jag2 = topY + h * (0.02 + rng() * 0.16);
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, baseY);
    ctx.quadraticCurveTo(cx - w * 0.62, baseY - h * 0.55,
                         cx - w * 0.28 + lean, jag1);
    ctx.lineTo(cx + lean, jag2);
    ctx.lineTo(cx + w * 0.30 + lean, topY + h * (0.14 + rng() * 0.20));
    ctx.quadraticCurveTo(cx + w * 0.60, baseY - h * 0.50, cx + w / 2, baseY);
    ctx.closePath();
    ctx.fillStyle = pickC(P.accents, colourIdx);
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = Math.max(1.5, S * 0.0045);
    ctx.stroke();
    /* surviving painted band across the shard */
    var bandY = baseY - h * (0.30 + rng() * 0.30);
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.46, bandY);
    ctx.quadraticCurveTo(cx + lean * 0.4, bandY - h * 0.07,
                         cx + w * 0.46, bandY);
    ctx.strokeStyle = pickC(P.accents, colourIdx + 1);
    ctx.lineWidth = Math.max(2, h * 0.07);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + lean * 0.3, baseY - h * 0.16,
            Math.max(1.5, Math.min(w, h) * 0.055), 0, Math.PI * 2);
    ctx.fillStyle = P.ink;
    ctx.fill();
  }

  function famFragment(ctx, W, H, rng, P, S) {
    var portrait = H > W;
    var baseY = H * (0.84 + rng() * 0.05);
    var mainH = Math.min(H * (portrait ? 0.46 + rng() * 0.12
                                       : 0.42 + rng() * 0.14),
                         baseY - H * 0.10);
    var mainLeft = rng() < 0.5;
    var mainCx = W * (mainLeft ? 0.34 + rng() * 0.08 : 0.58 + rng() * 0.08);
    if (portrait) mainCx = W * (mainLeft ? 0.40 : 0.60);
    var mainHalfW = halfWidthFor(mainH, W, mainCx, rng, 0.23, 0.33,
                                 portrait ? 0.38 : 0.27);
    var bands = bandCount(rng, P, 4, 7);
    var offset = Math.floor(rng() * P.accents.length);

    drawBackdropDisc(ctx, W, H, rng, P, S, mainCx, baseY - mainH, baseY,
                     mainHalfW);
    drawShadow(ctx, W, H, mainCx, baseY, mainHalfW * 0.55, rng, P, S);
    drawHorizon(ctx, W, baseY, P, S, rng() < 0.5);

    /* one tall leaning shard of the broken vessel, opposite the whole one */
    var bigCx = mainLeft ? W * (0.70 + rng() * 0.10) : W * (0.20 + rng() * 0.10);
    var bigH = H * (0.34 + rng() * 0.20);
    var bigW = Math.min(bigH * (0.42 + rng() * 0.22), W * 0.30);
    drawShard(ctx, clamp(bigCx, bigW / 2 + W * 0.03, W - bigW / 2 - W * 0.03),
              baseY, bigW, bigH, rng, P, S, offset);

    drawVessel(ctx, mainCx, baseY, mainH, mainHalfW, rng, P, S, {
      kind: rng() < 0.4 ? 'vase' : 'amphora',
      bands: bands, bandOffset: offset,
      handles: rng() < 0.4, mouth: true, motif: true, highlight: true,
      handleRoom: Math.min(mainCx, W - mainCx) - mainHalfW - W * 0.03
    });

    /* scattered smaller shards along the table */
    var shards = 4 + Math.floor(rng() * 4); /* 4..7 */
    for (var i = 0; i < shards; i++) {
      var sx = W * (0.08 + 0.84 * ((i + 0.15 + rng() * 0.7) / shards));
      if (Math.abs(sx - mainCx) < mainHalfW * 1.15) {
        sx = mainCx + (sx < mainCx ? -1 : 1) * mainHalfW * 1.35;
      }
      var sh = H * (0.05 + rng() * 0.13);
      var sw = Math.min(sh * (0.7 + rng() * 0.8), W * 0.20);
      drawShard(ctx, clamp(sx, sw / 2 + W * 0.02, W - sw / 2 - W * 0.02),
                baseY + S * 0.012, sw, sh, rng, P, S, offset + i + 1);
    }
    return { bands: bands, heightPct: mainH / H * 100 };
  }

  var DRAW = {
    amphora: famAmphora, pair: famPair,
    totem: famTotem, fragment: famFragment
  };

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['vessel'] = {
    id: 'vessel',
    name: 'VESSEL',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F4EFE6', '#1C1A17', '#C8502E', '#2E6E6A', '#D9A441'];
      var paletteName = options.paletteName || 'VESSEL Reference';
      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }
      var P = buildRoles(palette);
      var S = Math.min(width, height);
      ctx.save();
      ctx.lineJoin = 'round';
      drawGround(ctx, width, height, P);
      var result = DRAW[fam.id](ctx, width, height, rng, P, S);
      ctx.restore();
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Form', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Bands', value: String(result.bands) },
          { name: 'Height %', value: Math.round(result.heightPct) + '%' }
        ]
      };
    }
  };
})();
