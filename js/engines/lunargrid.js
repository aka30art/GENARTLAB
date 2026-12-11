// LUNAR GRID — eclipse-disc grid engine for GENARTLAB (designed 8 Dec 2026
// from the user's reference image: a grid of eclipse discs on a cream
// ground — black discs with an offset accent crescent, the phase varying
// smoothly across the grid like a wave, some discs fully accent).
//
// Concept: a regular grid of discs fills the whole frame (edge discs are
// clipped by the frame, as in the reference). Every disc is a dark body
// with an accent crescent: the accent disc is drawn first, then the dark
// body disc is drawn shifted away from the crescent side, so the accent
// shows as a crescent on the side the phase is increasing towards. The
// phase (how much of the disc is accent, 0 = all dark, 1 = all accent)
// and the crescent direction both come from one smooth seeded field, so
// the phase rolls across the grid in a wave and the crescents swing
// round gradually instead of jumping disc to disc. Where the field peaks
// the discs go fully accent, forming a solid block as in the reference.
//
// This is a FULL standalone engine, not the Genesis pattern named
// "Eclipse Discs": Genesis draws one small eclipse-disc field inside a
// disc re-colouring a pattern field; LUNAR GRID is the whole canvas — a
// deeper phase-field system with four field shapes, a gradient-driven
// crescent direction, and seeded accent patches.
//
// Families (4, uniform pool; forcePattern ids in brackets):
//   Wave    [wave]    — phase is a travelling sine wave across the grid
//   Radial  [radial]  — phase peaks in a seeded gaussian bump (the
//                       reference's central fully-accent block)
//   Tide    [tide]    — phase varies in horizontal bands down the grid
//   Halo    [halo]    — phase peaks on a seeded ring (annular eclipse)
//
// Palette roles (no hardcoded colours): the lightest colour is the
// ground fill; the darkest colour is the disc body; the most saturated
// of the three middle colours is the main crescent accent; the other
// two middle colours are secondary accents. The main accent colours
// most crescents; the secondary accents colour the crescents (and a
// thin highlight ring) of the discs inside two small seeded patches,
// so the reference's dark + one-accent look stays dominant while all
// 5 palette colours are visibly used in every render.
//
// Aspect handling: the cell size comes from the short edge, so discs
// stay true circles at every ratio; column/row counts come from W and
// H separately, so landscape and portrait both fill the frame with no
// stretching or cropping. Draw ops are count-bounded (grid capped at
// ~13 rows per short edge, a handful of ops per disc).
//
// Traits (exactly 4, real): Pattern (family), Palette, Grid (cols x
// rows actually drawn), Full % (discs fully accent / all discs).
// Seeded rng only; no DOM, offscreen canvas, ImageData or gradients.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'wave',   name: 'Wave' },
    { id: 'radial', name: 'Radial' },
    { id: 'tide',   name: 'Tide' },
    { id: 'halo',   name: 'Halo' }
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
  function buildRoles(cols) {
    var sorted = cols.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
    var ground = sorted[sorted.length - 1];
    var body = sorted[0];
    var mids = sorted.slice(1, sorted.length - 1);
    if (!mids.length) mids = [body];
    var accent = mids[0], ai = 0;
    for (var i = 1; i < mids.length; i++) {
      if (satOf(mids[i]) > satOf(accent)) { accent = mids[i]; ai = i; }
    }
    var secs = [];
    for (var j = 0; j < mids.length; j++) if (j !== ai) secs.push(mids[j]);
    if (!secs.length) secs = [accent];
    if (secs.length < 2) secs.push(accent);
    return { ground: ground, body: body, accent: accent, secs: secs };
  }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['lunar-grid'] = {
    id: 'lunar-grid',
    name: 'LUNAR GRID',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#EFE6CE', '#1E1A16', '#C8442A', '#7FB3B0', '#E0A458'];
      var paletteName = options.paletteName || 'LUNAR GRID Reference';
      var W = width, H = height, S = Math.min(W, H);
      var P = buildRoles(palette);

      var fam = FAMILIES[Math.floor(rng() * FAMILIES.length)];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var i = 0; i < FAMILIES.length; i++)
          if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
      }

      /* ---- phase field, in short-edge units: X = x/S, Y = y/S ---- */
      var fp = {};
      if (fam.id === 'wave') {
        fp.ang = rng.range(0, Math.PI * 2);
        fp.freq = rng.range(1.1, 2.1);
        fp.ph = rng.range(0, Math.PI * 2);
      } else if (fam.id === 'radial') {
        fp.cx = rng.range(0.25, 0.75) * (W / S);
        fp.cy = rng.range(0.25, 0.75) * (H / S);
        fp.sig = rng.range(0.22, 0.34);
      } else if (fam.id === 'tide') {
        fp.freq = rng.range(1.4, 2.4);
        fp.ph = rng.range(0, Math.PI * 2);
      } else { /* halo: annular peak */
        fp.cx = rng.range(0.3, 0.7) * (W / S);
        fp.cy = rng.range(0.3, 0.7) * (H / S);
        fp.r0 = rng.range(0.20, 0.32);
        fp.sig = rng.range(0.07, 0.11);
      }
      function phaseAt(X, Y) {
        var d, g;
        if (fam.id === 'wave') {
          return 0.5 + 0.5 * Math.sin(2 * Math.PI * (X * Math.cos(fp.ang) + Y * Math.sin(fp.ang)) * fp.freq + fp.ph);
        } else if (fam.id === 'radial') {
          d = Math.sqrt((X - fp.cx) * (X - fp.cx) + (Y - fp.cy) * (Y - fp.cy));
          g = d / fp.sig;
          return Math.pow(Math.exp(-0.5 * g * g), 1.15);
        } else if (fam.id === 'tide') {
          return 0.5 + 0.5 * Math.sin(2 * Math.PI * Y * fp.freq + fp.ph);
        }
        d = Math.sqrt((X - fp.cx) * (X - fp.cx) + (Y - fp.cy) * (Y - fp.cy));
        g = (d - fp.r0) / fp.sig;
        return Math.exp(-0.5 * g * g);
      }

      /* ---- grid: cell from the short edge, counts per axis; the grid
         is centred with a half-cell bleed so edge discs are clipped
         by the frame, as in the reference ---- */
      var cell = S / 12;
      var cols = Math.max(6, Math.ceil(W / cell) + 1);
      var rows = Math.max(6, Math.ceil(H / cell) + 1);
      var ox = (W - cols * cell) / 2, oy = (H - rows * cell) / 2;
      var r = cell * 0.43;

      /* ---- two seeded secondary-accent patches (cell space), kept
         well apart so neither can shadow the other out of existence
         (patchAt returns the first match) ---- */
      var patches = [];
      for (var pi = 0; pi < 2; pi++) {
        var pcc, prr, tries = 0;
        do {
          pcc = rng.range(1, cols - 1); prr = rng.range(1, rows - 1);
          tries++;
        } while (pi === 1 && tries < 40 &&
          Math.sqrt((pcc - patches[0].cc) * (pcc - patches[0].cc) +
            (prr - patches[0].rr) * (prr - patches[0].rr)) < 3.4);
        patches.push({
          cc: pcc, rr: prr,
          rad: rng.range(1.1, 1.6), colour: P.secs[pi % P.secs.length]
        });
      }
      function patchAt(c, rr) {
        for (var k = 0; k < patches.length; k++) {
          var dc = c + 0.5 - patches[k].cc, dr = rr + 0.5 - patches[k].rr;
          if (dc * dc + dr * dr <= patches[k].rad * patches[k].rad) return patches[k];
        }
        return null;
      }

      /* ---- draw ---- */
      ctx.save();
      ctx.fillStyle = P.ground;
      ctx.fillRect(0, 0, W, H);

      var full = 0, total = cols * rows;
      var eps = 0.012; /* gradient step, short-edge units */
      for (var c = 0; c < cols; c++) {
        for (var rr2 = 0; rr2 < rows; rr2++) {
          var cx = ox + (c + 0.5) * cell, cy = oy + (rr2 + 0.5) * cell;
          var X = cx / S, Y = cy / S;
          var p = clamp01(phaseAt(X, Y));
          var patch = patchAt(c, rr2);
          var cres = patch ? patch.colour : P.accent;
          if (p >= 0.975) full++;

          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.clip();
          if (p >= 0.975) {
            ctx.fillStyle = cres;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          } else if (p <= 0.03) {
            ctx.fillStyle = P.body;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
          } else {
            /* crescent direction = phase-field gradient (side the
               phase increases towards); body shifted the other way */
            var gx = phaseAt(X + eps, Y) - phaseAt(X - eps, Y);
            var gy = phaseAt(X, Y + eps) - phaseAt(X, Y - eps);
            var gl = Math.sqrt(gx * gx + gy * gy);
            var ux, uy;
            if (gl > 1e-6) { ux = gx / gl; uy = gy / gl; }
            else { ux = Math.cos(fp.ang || 0); uy = Math.sin(fp.ang || 0); }
            var off = p * 2.05 * r;
            ctx.fillStyle = cres;
            ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
            ctx.fillStyle = P.body;
            ctx.beginPath();
            ctx.arc(cx - ux * off, cy - uy * off, r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          if (patch) {
            /* thin highlight ring in the patch colour, so the
               secondary accents read even on near-full-dark discs */
            ctx.beginPath();
            ctx.arc(cx, cy, r + cell * 0.055, 0, Math.PI * 2);
            ctx.strokeStyle = patch.colour;
            ctx.lineWidth = Math.max(1, S * 0.0022);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      var fullPct = total ? Math.round(full / total * 100) : 0;
      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Pattern', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Grid', value: cols + '×' + rows },
          { name: 'Full %', value: fullPct + '%' }
        ]
      };
    }
  };
})();
