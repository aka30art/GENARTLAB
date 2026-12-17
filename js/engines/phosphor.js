// PHOSPHOR — dotted RGB-split parametric oscilloscope engine for GENARTLAB
// (17 Dec 2026).
//
// Built from the user's Threads reference (@maxdrekker, "Automatic"): three
// looping animations on pure black — fine stippled contour lines made of
// tiny separate points (LED matrix / CRT / point cloud), strands split into
// offset red/green/blue channels like chromatic aberration, cyan/magenta/
// yellow/white where the dots converge. Forms: nested concentric ellipses
// (wireframe orb flipping its axis), an infinity bow-tie of nested dotted
// loops pinching to a bright white centre knot, stacked elliptical rings
// morphing into tall diagonal loops. Lissajous / harmonograph / spirograph
// oscilloscope language, symmetrical and hypnotic. Original system, visual
// language only — nothing copied. The engine is static: every output is one
// frozen phase/morph state, and the seeded phase parameter means different
// seeds catch different moments of the morph.
//
// Construction: each family emits parametric strands (ellipses, lemniscates,
// harmonographs, hypotrochoids, torus knots, saddle grids...), resampled by
// arc length into evenly spaced points. Every point is drawn four times: as
// three channel dots offset along a seeded split vector (the three mid
// palette colours, hue-ordered, kept pure) and as a smaller convergence dot
// in the lightest colour on the true curve, so fringes read as separated
// channels and overlaps/centres read white-hot. A faint LED dot matrix and
// a soft centre glow sit behind the form on the darkest-colour ground.
// Rare Convergence state (~5%): the split collapses almost to zero and the
// whole form burns in the convergence colour with channel ghosts.
//
// Distinct from RESONANCE (filled geometric modules + motif islands, no
// parametric strands), VORTEX LINES (continuous stroked vortex linework on
// paper grounds), SPECTRA (a scene refracted through a modelled optic —
// channel split there is a fringe on colour boundaries, here the split IS
// the drawing), TENSIONWORK (exact taut bands round pegs, solid strokes)
// and APEIRON (translucent light laminae recursing to a limit point). No
// existing engine draws with separated point-cloud dots or freezes a
// morphing oscilloscope phase.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): the form is
// scaled to the frame on both axes and cropped by it, the LED matrix runs
// edge to edge, every family, every aspect ratio (1:1, 16:9, 9:16, 4:3,
// 3:4, 7:5, 5:7). The reference's centred-on-black negative space gives way
// to the rule: compose large, dots reaching the edges. Palette roles:
// darkest = ground, three mids hue-ordered = channel dots, lightest =
// convergence core and glow. Works on muted A30 OG and sports palettes, not
// only neon-on-black. Printer's colour key bottom-right, ±2 mono grain.
// Dot counts are capped by arc-length resampling (bounded at 4K).
//
// Families (12): Orb Globe, Lemniscate, Stacked Rings, Diagonal Loops,
// Harmonograph, Spirograph, Torus Knot, Saddle Web, Lissajous Cage,
// Wave Lattice, Rose Orbit, Helix Cylinder.
// Traits (exactly 4): Family, Palette, Phase (morph angle + channel split,
// rare Convergence), Strands (real counted strands and dots drawn).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'orb-globe', name: 'Orb Globe' },
    { id: 'lemniscate', name: 'Lemniscate' },
    { id: 'stacked-rings', name: 'Stacked Rings' },
    { id: 'diagonal-loops', name: 'Diagonal Loops' },
    { id: 'harmonograph', name: 'Harmonograph' },
    { id: 'spirograph', name: 'Spirograph' },
    { id: 'torus-knot', name: 'Torus Knot' },
    { id: 'saddle-web', name: 'Saddle Web' },
    { id: 'lissajous-cage', name: 'Lissajous Cage' },
    { id: 'wave-lattice', name: 'Wave Lattice' },
    { id: 'rose-orbit', name: 'Rose Orbit' },
    { id: 'helix-cylinder', name: 'Helix Cylinder' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function hue(c) {
    var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]), d = mx - mi;
    if (!d) return 0;
    var h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    return h * 60 < 0 ? h * 60 + 360 : h * 60;
  }
  function mixHex(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b), out = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * t); out += ('0' + v.toString(16)).slice(-2); }
    return out;
  }

  /* ---------- print grain (bounded strips) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 2.2); } }
    var strip = Math.max(1, Math.floor(8388608 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } } }
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#050508', '#ff2828', '#28ff5a', '#3c5aff', '#f5f8ff'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j, k;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* palette roles */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), h: hue(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var groundPure = byL[0].hex, core = byL[4].hex, ink = byL[0].hex;
    // CRT ground: darken a bright/saturated darkest colour toward black so
    // the form glows on near-black as in the reference; the pure darkest
    // colour stays in the artwork as the LED matrix dots
    var ground = byL[0].l > 55 ? mixHex(groundPure, '#000000', 0.62) : groundPure;
    var channels = byL.slice(1, 4).sort(function (a, b) { return a.h - b.h; }).map(function (c) { return c.hex; });

    var phase = rng.range(0, TAU);
    var morph = Math.sin(phase);
    var convergence = rng() < 0.05;
    var split = rng.range(0.007, 0.015) * (convergence ? 0.16 : 1);
    var splitAng = rng.range(0, TAU);
    var rot = rng.range(-0.42, 0.42);
    if (fam.id === 'wave-lattice' || fam.id === 'stacked-rings') rot *= 0.35;
    var ex = W / 2 / S, ey = H / 2 / S;
    var sx = ex * rng.range(1.02, 1.14), sy = ey * rng.range(1.02, 1.14);
    var cosr = Math.cos(rot), sinr = Math.sin(rot);

    /* ---------- strand generators (form space, radius ~1) ---------- */
    function curve(fn, t0, t1, steps) {
      var pts = [];
      for (var q = 0; q <= steps; q++) pts.push(fn(t0 + (t1 - t0) * q / steps));
      return pts;
    }
    function ellipse(cx, cy, rx, ry, a) {
      return curve(function (t) {
        var x = rx * Math.cos(t), y = ry * Math.sin(t);
        return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
      }, 0, TAU, 360);
    }
    var strands = [];
    if (fam.id === 'orb-globe') {
      strands.push(ellipse(0, 0, 1, 1, 0));
      for (k = 0; k < 13; k++) {
        var rx = Math.abs(Math.cos(phase + k * PI / 13));
        strands.push(ellipse(0, 0, Math.max(0.03, rx), 1, 0));
      }
      for (k = -3; k <= 3; k++) {
        var yy = k / 4.2;
        strands.push(ellipse(0, yy, Math.sqrt(Math.max(0.02, 1 - yy * yy)), 0.13 + 0.05 * morph, 0));
      }
    } else if (fam.id === 'lemniscate') {
      for (k = 0; k < 15; k++) {
        (function (s) {
          strands.push(curve(function (t) {
            var den = 1 + Math.sin(t) * Math.sin(t);
            return [1.28 * s * Math.cos(t) / den, 1.28 * s * Math.sin(t) * Math.cos(t) / den];
          }, 0, TAU, 420));
        })(1 - k * 0.058);
      }
    } else if (fam.id === 'stacked-rings') {
      for (k = -8; k <= 8; k++) {
        var cy = k * 0.115;
        var rxx = Math.sqrt(Math.max(0.05, 1 - Math.pow(cy * 0.82, 2)));
        strands.push(ellipse(0, cy, rxx, 0.1 + 0.16 * (0.5 + 0.5 * Math.sin(phase + cy * 2.4)), morph * 0.35));
      }
    } else if (fam.id === 'diagonal-loops') {
      for (k = 0; k < 11; k++) {
        var off = (k - 5) * 0.13;
        strands.push(ellipse(off * 0.7, off * 0.7, 0.3 + 0.05 * Math.sin(phase + k), 0.92, 0.62 + morph * 0.3));
      }
    } else if (fam.id === 'harmonograph') {
      var fa = rng.pick([2, 3, 3, 4]), fb = rng.pick([2, 3, 5]);
      for (j = 0; j < 16; j++) {
        (function (jj) {
          strands.push(curve(function (t) {
            var dcy = Math.exp(-0.04 * t);
            return [dcy * (Math.sin(fa * t + phase + jj * 0.11) + 0.55 * Math.sin((fa + 1) * t + jj * 0.07)) / 1.55,
                    dcy * (Math.sin(fb * t + phase * 0.7 + jj * 0.09) + 0.55 * Math.cos((fb + 2) * t)) / 1.55];
          }, 0, PI * 7, 700));
        })(j);
      }
    } else if (fam.id === 'spirograph') {
      var Rr = 1, rr = rng.pick([0.28, 0.34, 0.42, 0.52]), dd = rng.range(0.5, 0.95);
      for (k = 0; k < 7; k++) {
        (function (s, a0) {
          strands.push(curve(function (t) {
            var x = (Rr - rr) * Math.cos(t) + dd * Math.cos((Rr - rr) / rr * t + phase);
            var y = (Rr - rr) * Math.sin(t) - dd * Math.sin((Rr - rr) / rr * t + phase);
            var m = Math.max(1, (Rr - rr) + dd);
            return [s * (x * Math.cos(a0) - y * Math.sin(a0)) / m, s * (x * Math.sin(a0) + y * Math.cos(a0)) / m];
          }, 0, TAU * 7, 900));
        })(1 - k * 0.09, k * 0.16);
      }
    } else if (fam.id === 'torus-knot') {
      var pq = rng.pick([[2, 3], [2, 5], [3, 4], [3, 5]]);
      for (k = 0; k < 6; k++) {
        (function (s) {
          strands.push(curve(function (t) {
            var rad = 2 + Math.cos(pq[1] * t + phase);
            return [s * rad * Math.cos(pq[0] * t) / 3, s * rad * Math.sin(pq[0] * t) / 3];
          }, 0, TAU, 640));
        })(1.08 - k * 0.13);
      }
    } else if (fam.id === 'saddle-web') {
      var pa = Math.sin(phase) * 0.45;
      function proj(u, v) {
        var z = u * v * (0.7 + 0.5 * morph);
        var x = (u - v) * 0.95, y = (u + v) * 0.48 - z * 0.75;
        return [x * Math.cos(pa) - y * Math.sin(pa), x * Math.sin(pa) + y * Math.cos(pa)];
      }
      for (k = -7; k <= 7; k++) {
        (function (u) { strands.push(curve(function (v) { return proj(u, v); }, -1, 1, 160)); })(k / 7);
        (function (v) { strands.push(curve(function (u) { return proj(u, v); }, -1, 1, 160)); })(k / 7);
      }
    } else if (fam.id === 'lissajous-cage') {
      var la = rng.pick([3, 3, 4, 5]), lb = rng.pick([2, 3, 4, 5].filter(function (v) { return v !== la; }));
      for (j = 0; j < 14; j++) {
        (function (jj) {
          strands.push(curve(function (t) {
            return [Math.sin(la * t + phase + jj * 0.23), Math.sin(lb * t + jj * 0.17)];
          }, 0, TAU, 560));
        })(j);
      }
    } else if (fam.id === 'wave-lattice') {
      for (k = -7; k <= 7; k++) {
        (function (row) {
          strands.push(curve(function (x) {
            return [x, row * 0.135 + 0.1 * Math.sin(5.2 * x + phase + row * 0.85)];
          }, -1.15, 1.15, 260));
        })(k);
      }
      for (k = -7; k <= 7; k++) {
        (function (col) {
          strands.push(curve(function (y) {
            return [col * 0.135 + 0.1 * Math.sin(5.2 * y - phase + col * 0.85), y];
          }, -1.15, 1.15, 260));
        })(k);
      }
    } else if (fam.id === 'rose-orbit') {
      var kk = rng.pick([3, 4, 5, 6]);
      for (k = 0; k < 8; k++) {
        (function (s, a0) {
          strands.push(curve(function (t) {
            var r = Math.cos(kk * t + phase) * s;
            var x = r * Math.cos(t), y = r * Math.sin(t);
            return [x * Math.cos(a0) - y * Math.sin(a0), x * Math.sin(a0) + y * Math.cos(a0)];
          }, 0, PI * (kk % 2 ? 2 : 4), 720));
        })(1 - k * 0.085, k * 0.21);
      }
    } else { // helix-cylinder
      for (j = 0; j < 5; j++) {
        (function (jj) {
          strands.push(curve(function (t) {
            return [0.78 * Math.cos(t + phase + jj * TAU / 5), (t / (PI * 6)) * 1.9 - 0.95 + 0.1 * Math.sin(t + phase)];
          }, 0, PI * 6, 640));
        })(j);
      }
      for (k = -6; k <= 6; k++) strands.push(ellipse(0, k * 0.155, 0.78, 0.17 + 0.06 * morph, 0));
    }

    /* ---------- transform + arc-length resample into dot points ---------- */
    var spacing = 0.0135, points = [];
    strands.forEach(function (pts) {
      var tp = pts.map(function (p) {
        var x = p[0] * sx, y = p[1] * sy;
        return [x * cosr - y * sinr, x * sinr + y * cosr];
      });
      var acc = spacing; // emit first point immediately
      for (var q = 1; q < tp.length; q++) {
        var dx = tp[q][0] - tp[q - 1][0], dy = tp[q][1] - tp[q - 1][1];
        var len = Math.hypot(dx, dy);
        if (!len) continue;
        var walked = 0;
        while (acc + (len - walked) >= spacing) {
          walked += spacing - acc;
          var f = walked / len;
          points.push([tp[q - 1][0] + dx * f, tp[q - 1][1] + dy * f]);
          acc = 0;
          if (points.length > 17000) break;
        }
        acc += len - walked;
        if (points.length > 17000) break;
      }
    });

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(S, S);

    /* soft centre glow */
    var glowR = Math.max(ex, ey) * 1.25;
    var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, glowR);
    grad.addColorStop(0, mixHex(ground, core, convergence ? 0.3 : 0.17));
    grad.addColorStop(0.55, mixHex(ground, channels[1], 0.1));
    grad.addColorStop(1, ground);
    ctx.fillStyle = grad; ctx.fillRect(-ex, -ey, ex * 2, ey * 2);

    /* LED dot matrix, edge to edge */
    var mStep = 0.021, mR = 0.0032;
    ctx.fillStyle = ground !== groundPure ? groundPure : mixHex(ground, channels[1], 0.5);
    ctx.globalAlpha = ground !== groundPure ? 0.85 : 0.7;
    ctx.beginPath();
    for (var my = -ey; my <= ey; my += mStep) {
      for (var mx = -ex; mx <= ex; mx += mStep) {
        ctx.rect(mx - mR, my - mR, mR * 2, mR * 2);
      }
    }
    ctx.fill(); ctx.globalAlpha = 1;

    /* channel dots + convergence core, batched per colour */
    var dotR = 0.0034;
    var oxv = Math.cos(splitAng) * split, oyv = Math.sin(splitAng) * split;
    var dotsDrawn = 0;
    function dotPass(col, offMul, r, alpha, round) {
      ctx.fillStyle = col; ctx.globalAlpha = alpha;
      ctx.beginPath();
      for (var q = 0; q < points.length; q++) {
        var x = points[q][0] + oxv * offMul, y = points[q][1] + oyv * offMul;
        if (round) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
        else ctx.rect(x - r, y - r, r * 2, r * 2);
      }
      ctx.fill(); ctx.globalAlpha = 1;
      dotsDrawn += points.length;
    }
    dotPass(channels[0], -1, dotR, 0.92);
    dotPass(channels[2], 1, dotR, 0.92);
    dotPass(channels[1], 0, dotR, 0.92);
    /* convergence bloom (additive, sparse) then pure core dots */
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = core; ctx.globalAlpha = convergence ? 0.14 : 0.06;
    ctx.beginPath();
    for (i = 0; i < points.length; i += 3) {
      ctx.rect(points[i][0] - dotR * 2.1, points[i][1] - dotR * 2.1, dotR * 4.2, dotR * 4.2);
    }
    ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    dotPass(core, 0, dotR * 0.5, convergence ? 1 : 0.8, true);

    ctx.restore();

    /* printer's colour key, bottom-right, over the artwork */
    var swW = S * 0.026, swH = Math.max(3, S * 0.015);
    var kx = W - S * 0.018 - swW * 5, ky = H - S * 0.018 - swH;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.28;
    ctx.fillRect(Math.round(kx) + S * 0.004, Math.round(ky) + S * 0.005, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    byL.forEach(function (c, q) { ctx.fillStyle = c.hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = ink; ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);
    ctx.globalAlpha = 1;

    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));

    var deg = Math.round(phase * 180 / PI);
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Phase', value: deg + '° · Split ' + Math.round(split * 1000) + (convergence ? ' · Convergence' : '') },
        { name: 'Strands', value: strands.length + ' Strands · ' + Math.round(dotsDrawn / 100) / 10 + 'k Dots' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['phosphor'] = {
    id: 'phosphor', name: 'PHOSPHOR',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
