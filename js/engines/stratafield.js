// STRATAFIELD — stratified-landform relief engine for GENARTLAB.
// Designed in-house 6 Dec 2026; rebuilt 11 Dec 2026 (v2, "relief").
//
// Concept: an invented landform seen from a raised oblique viewpoint and
// built, like sedimentary rock, out of hundreds of stacked terrain
// slices. A seeded analytic heightfield — a few broad directional swells
// plus one landform feature (ridge, basin, delta fan, or a rare radial
// eclipse crater) — is cut into parallel depth slices. They are painted
// back to front (painter's order): each slice is a filled silhouette
// from its terrain profile down to the frame foot, so nearer slices
// occlude farther ones and the relief reads in real perspective — the
// back rows compress toward a high horizon, the front rows open up and
// lift harder. Consecutive slices are grouped into geological beds of
// varied thickness (thin laminae, regular beds, the occasional massive
// bed); each bed owns one palette colour, so the colour strata bend over
// every ridge and sag through every valley, exactly like folded rock.
//
// Every slice is worked with three texture registers driven by a seeded
// light direction: (1) dense downward hatching on faces turned away from
// the light, its length and weight following shadow strength; (2) a lit
// rim stroke in the bed's lighter neighbour colour along crests that
// face the light, plus a sparse stipple of highlight grains on lit
// faces; (3) a fine ink contour along every slice profile, heavier on
// bed boundaries. Hierarchy: landform silhouette and bed colour first,
// light-and-shadow rhythm second, line texture as the close-up detail.
//
// v2 diagnosis of v1 (why it "felt off"): the bands were filled as an
// 80-row grid of rectangles, so every stratum edge was a pixel staircase;
// the heightfield was dominated by five equal-weight sine waves, so the
// plate read as camouflage blobs and the landform feature disappeared;
// the band order deliberately maximised luminance jumps between
// neighbours, so colours flickered instead of layering; the tangent
// strokes were random short dashes with no light logic you could read;
// and an inset plate border boxed the frame. v2 replaces all of that.
//
// Originality boundary: this engine takes only general principles that
// are common property in generative art and landscape drawing — a seed
// as a coordinate in a parameter space, a heightfield, stacked
// silhouette slices in oblique view, hatching for shade, and zoom /
// frequency as named traits. The heightfield, landform families, bed
// construction, light/texture logic, palette roles and trait definitions
// are original to GENARTLAB; no existing collection's algorithm,
// composition, palette or output is copied or adapted.
//
// Families (4; Eclipse is rare, ~6% of unforced renders):
//   Ridge   — a bent main ridge with a parallel secondary ridge
//   Basin   — a rimmed depression
//   Delta   — a fan of carved channels spreading toward the viewer
//   Eclipse — radial crater: raised rim, sunken centre, crescent bite
// Added 13 Dec 2026 (12-family minimum; same slices, beds and light):
//   Mesa         — flat caprock plateau and buttes with steep scarps
//   Dune Sea     — asymmetric transverse dunes, gentle windward, steep lee
//   Terraces     — a hill cut into flat paddy steps with crisp risers
//   Volcano      — summit cone with a caldera and radial gullies
//   Canyon       — a meandering gorge incised in stepped walls
//   Karst Towers — a field of steep rounded limestone towers
//   Fold Belt    — plunging ridge-and-valley folds
//   Rift Valley  — a graben floor between stepped, back-tilted fault blocks
//
// Palette roles (no hardcoded colours): colours are ordered by
// luminance. Bed colours follow a seeded luminance walk (mostly one
// step, sometimes two, reflecting at the ends) so neighbouring beds
// relate tonally instead of flickering; the walk is checked so every one
// of the five colours owns real beds. Ink (contours, hatching) is the
// darkest colour; highlight rims/grains use each bed's lighter
// neighbour. All bed fills are opaque flat colour; alpha is used only
// for line texture over the fills.
//
// Aspect handling: horizontal terrain units are short-edge units from
// the frame centre, so the landform is never stretched; wider frames see
// more terrain to the sides, taller frames get more depth slices. The
// first slices start above the top edge and the last run past the
// bottom, and every slice extends past both side edges, so the plate is
// covered edge to edge at every ratio. Slice and sample counts depend
// only on aspect and traits (never on pixel size), so 4K costs the same
// number of path operations as the preview.
//
// Traits (exactly 4, real): Terrain (family), Palette, Frequency
// (Low/Standard/High — swell frequency and slice density), Zoom
// (Close/Standard/Far — terrain scale). Seeded rng only; no DOM.
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'ridge',   name: 'Ridge' },
    { id: 'basin',   name: 'Basin' },
    { id: 'delta',   name: 'Delta' },
    { id: 'eclipse', name: 'Eclipse' },
    { id: 'mesa',     name: 'Mesa' },
    { id: 'dunes',    name: 'Dune Sea' },
    { id: 'terraces', name: 'Terraces' },
    { id: 'volcano',  name: 'Volcano' },
    { id: 'canyon',   name: 'Canyon' },
    { id: 'karst',    name: 'Karst Towers' },
    { id: 'fold',     name: 'Fold Belt' },
    { id: 'rift',     name: 'Rift Valley' }
  ];
  /* unforced pool: Eclipse stays rare; the other 11 share the rest */
  var POOL = [0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11];
  var NEW_IDS = { mesa: 1, dunes: 1, terraces: 1, volcano: 1, canyon: 1, karst: 1, fold: 1, rift: 1 };
  function sig(v) { return 1 / (1 + Math.exp(-v)); }
  function frac(v) { return v - Math.floor(v); }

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
  function rgba(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['stratafield'] = {
    id: 'stratafield',
    name: 'STRATAFIELD',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }), /* family list for the shell's one-per-family export */
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length)
        ? options.palette.slice()
        : ['#F4EFE4', '#1C2733', '#C8552E', '#2E7D74', '#D9A441'];
      var paletteName = options.paletteName || 'STRATAFIELD Reference';

      /* family roll: Eclipse rare (~6%), the rest share the remainder */
      var roll = rng();
      var fam = roll < 0.06 ? FAMILIES[3]
              : FAMILIES[POOL[Math.min(10, Math.floor((roll - 0.06) / 0.94 * 11))]];
      if (options.forcePattern) { /* test harness only; shell never sets it */
        for (var fi = 0; fi < FAMILIES.length; fi++)
          if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      }

      var W = width, H = height;
      var S = Math.min(W, H);

      /* ---------- palette roles ---------- */
      var uniq = [];
      palette.forEach(function (c) {
        var u = String(c).toUpperCase();
        if (uniq.indexOf(u) < 0) uniq.push(u);
      });
      var tones = uniq.slice().sort(function (a, b) { return lumOf(a) - lumOf(b); });
      var NT = tones.length;
      var ink = tones[0];
      var inkIsDark = lumOf(ink) < 0.2;

      /* ---------- traits as real drivers ---------- */
      var freqRoll = rng();
      var frequency = freqRoll < 0.25 ? 'Low' : freqRoll < 0.75 ? 'Standard' : 'High';
      var freqMul = frequency === 'Low' ? 0.7 : frequency === 'High' ? 1.45 : 1.0;
      var zoomRoll = rng();
      var zoom = zoomRoll < 0.3 ? 'Close' : zoomRoll < 0.72 ? 'Standard' : 'Far';
      var zoomMul = zoom === 'Close' ? 0.68 : zoom === 'Far' ? 1.45 : 1.0;

      /* ---------- seeded heightfield ---------- */
      /* broad swells: a dominant long wave and progressively weaker
         shorter ones (1/f-like falloff) so the landform feature leads */
      var waves = [];
      var waveAmp = [0.30, 0.15, 0.075, 0.04];
      for (var wi = 0; wi < waveAmp.length; wi++) {
        var wAng = rng() * Math.PI * 2;
        waves.push({
          dx: Math.cos(wAng), dy: Math.sin(wAng),
          freq: (0.9 + wi * 1.25 + rng() * 0.8) * freqMul,
          phase: rng() * Math.PI * 2,
          amp: waveAmp[wi] * (0.75 + rng() * 0.5)
        });
      }
      var feat = {
        ang: (rng() - 0.5) * 1.1,             /* ridge runs mostly across */
        bendAmp: 0.08 + rng() * 0.14,
        bendFreq: 1.6 + rng() * 1.8,
        bendPhase: rng() * Math.PI * 2,
        ridgeWidth: 0.16 + rng() * 0.10,
        secondSide: rng() < 0.5 ? -1 : 1,
        secondOff: 0.34 + rng() * 0.18,
        cx: (rng() - 0.5) * 0.5,
        cy: (rng() - 0.5) * 0.3,
        radius: 0.34 + rng() * 0.14,
        squash: 0.8 + rng() * 0.45,
        apexAng: Math.PI / 2 + (rng() - 0.5) * 1.2, /* fan opens toward viewer */
        channels: 4 + Math.floor(rng() * 3),
        fanSpread: 0.9 + rng() * 0.5,
        chanPhase: rng() * Math.PI * 2,
        biteAng: rng() * Math.PI * 2
      };
      var isNew = NEW_IDS[fam.id] === 1, NX = [];
      var waveK = { mesa: 0.3, dunes: 0.25, terraces: 0.55, volcano: 0.35, canyon: 0.3,
                    karst: 0.35, fold: 0.3, rift: 0.3 }[fam.id] || 1;
      function newHeight(x, y) {
        var ca = Math.cos(feat.ang), sa = Math.sin(feat.ang);
        var along = x * ca + y * sa, perp = -x * sa + y * ca;
        var h = 0, d, r, q, i;
        if (fam.id === 'mesa') {
          for (i = 0; i < NX.length; i++) {
            var mx = (x - NX[i].x) / NX[i].r, my = (y - NX[i].y) / (NX[i].r * 0.8);
            var m2 = mx * mx, n2 = my * my;
            d = Math.sqrt(Math.sqrt(m2 * m2 + n2 * n2));       /* superellipse */
            h += NX[i].h * sig((1 - d) * 18) + 0.18 * NX[i].h * Math.exp(-(d - 1.15) * (d - 1.15) * 9);
          }
          h += 0.05 * Math.sin(along * 9) - 0.15;
        } else if (fam.id === 'dunes') {
          var ph = perp * 3.4 + 0.35 * Math.sin(along * 2.2 + feat.bendPhase) + 0.12 * Math.sin(along * 5.3);
          var f = frac(ph);
          var s = f < 0.78 ? f / 0.78 : (1 - f) / 0.22;
          s = s * s * (3 - 2 * s);
          h = 0.8 * s * (0.72 + 0.28 * Math.sin(along * 1.4 + feat.chanPhase));
        } else if (fam.id === 'terraces') {
          var tx = (x - feat.cx) / feat.squash, ty = y - feat.cy;
          r = Math.sqrt(tx * tx + ty * ty);
          h = 1.3 * Math.exp(-(r / 0.62) * (r / 0.62)) + 0.18 * Math.sin(along * 3 + feat.bendPhase);
        } else if (fam.id === 'volcano') {
          var vx = x - feat.cx, vy = y - feat.cy;
          r = Math.sqrt(vx * vx + vy * vy);
          var cone = Math.max(0, 1 - r / 0.95); cone = cone * Math.sqrt(cone);
          h = 1.35 * cone - 0.75 * Math.exp(-(r / 0.14) * (r / 0.14));
          var ga = Math.atan2(vy, vx);
          h *= 1 - 0.16 * (0.5 + 0.5 * Math.cos(ga * 11 + 2.5 * Math.sin(r * 6))) * clamp(r / 0.22, 0, 1);
        } else if (fam.id === 'canyon') {
          var pb = perp - feat.bendAmp * 1.6 * Math.sin(along * feat.bendFreq * 1.2 + feat.bendPhase);
          var cw = clamp(1 - Math.abs(pb) / 0.26, 0, 1) * 3;      /* 3 wall steps */
          q = Math.floor(cw); var fr = cw - q;
          var stepped = (q + sig((fr - 0.5) * 14)) / 3;
          h = 0.75 - 1.3 * stepped + 0.12 * Math.abs(pb);
        } else if (fam.id === 'karst') {
          for (i = 0; i < NX.length; i++) {
            var kx = (x - NX[i].x) / NX[i].r, ky = (y - NX[i].y) / NX[i].r;
            var k2 = kx * kx + ky * ky;
            if (k2 > 9) continue;
            h += NX[i].h * Math.exp(-(k2 + k2 * k2));
          }
          h -= 0.2;
        } else if (fam.id === 'fold') {
          var u = perp * 3.0 + 0.3 * Math.sin(along * 1.6 + feat.bendPhase);
          var tri = 1 - Math.abs(2 * frac(u) - 1);
          tri = tri * tri * (3 - 2 * tri);
          var plunge = 0.55 + 0.45 * Math.cos(along * 1.25 + feat.chanPhase);
          h = 1.35 * tri * plunge - 0.15;
        } else { /* rift */
          var pr = perp - 0.06 * Math.sin(along * 2.1 + feat.bendPhase);
          var ap = Math.abs(pr), w0 = 0.16;
          h = -0.55 + 0.42 * sig((ap - w0) * 40) + 0.34 * sig((ap - w0 - 0.2) * 40)
            + 0.26 * sig((ap - w0 - 0.42) * 40);
          h -= 0.35 * (ap > w0 ? frac((ap - w0) / 0.21) * 0.21 : 0);   /* back-tilt */
          h -= 0.2 * Math.exp(-(pr / 0.03) * (pr / 0.03));             /* axial stream */
        }
        return h;
      }
      function featureHeight(x, y) {
        var h = 0, d, r;
        if (isNew) return newHeight(x, y);
        if (fam.id === 'ridge') {
          var ca = Math.cos(feat.ang), sa = Math.sin(feat.ang);
          var along = x * ca + y * sa;
          var perp = -x * sa + y * ca
                   - feat.bendAmp * Math.sin(along * feat.bendFreq + feat.bendPhase);
          d = perp / feat.ridgeWidth;
          h += 1.25 * Math.exp(-d * d);
          d = (perp - feat.secondSide * feat.secondOff) / (feat.ridgeWidth * 0.7);
          h += 0.6 * Math.exp(-d * d);
          h -= 0.22 * Math.abs(perp);
        } else if (fam.id === 'basin') {
          var ex = (x - feat.cx) / feat.squash, ey = y - feat.cy;
          r = Math.sqrt(ex * ex + ey * ey);
          d = r / feat.radius;
          h -= 1.1 * Math.exp(-d * d);
          d = (r - feat.radius * 1.3) / 0.12;
          h += 0.75 * Math.exp(-d * d);
          h += 0.25 * clamp(r - feat.radius * 1.6, 0, 1);
        } else if (fam.id === 'delta') {
          var ax = feat.cx * 0.5 - Math.cos(feat.apexAng) * 0.9;
          var ay = -Math.sin(feat.apexAng) * 0.9;
          var vx = x - ax, vy = y - ay;
          r = Math.sqrt(vx * vx + vy * vy);
          var ang = Math.atan2(vy, vx) - feat.apexAng;
          while (ang > Math.PI) ang -= Math.PI * 2;
          while (ang < -Math.PI) ang += Math.PI * 2;
          var best = 1e9;
          for (var ci = 0; ci < feat.channels; ci++) {
            var spread = -feat.fanSpread / 2 + feat.fanSpread * ci / (feat.channels - 1);
            var wobble = 0.08 * Math.sin(r * 3.4 + feat.chanPhase + ci * 1.9);
            var dd = Math.abs(ang - spread - wobble) * Math.max(r, 0.15);
            if (dd < best) best = dd;
          }
          var reach = clamp(1.3 - r * 0.4, 0.3, 1);
          d = best / 0.06;
          h -= 0.85 * Math.exp(-d * d) * reach;
          d = (best - 0.085) / 0.04;
          h += 0.32 * Math.exp(-d * d) * reach;
          h += 0.55 * clamp(1 - r * 0.5, -0.5, 1);
        } else {
          var dx = x - feat.cx, dy = y - feat.cy;
          r = Math.sqrt(dx * dx + dy * dy);
          d = (r - feat.radius) / 0.08;
          h += 1.05 * Math.exp(-d * d);
          d = r / (feat.radius * 0.8);
          h -= 0.85 * Math.exp(-d * d);
          d = r / (feat.radius * 1.9);
          h += 0.35 * Math.exp(-d * d);
          var bx = feat.cx + Math.cos(feat.biteAng) * feat.radius * 0.55;
          var by = feat.cy + Math.sin(feat.biteAng) * feat.radius * 0.55;
          var bdx = x - bx, bdy = y - by;
          d = Math.sqrt(bdx * bdx + bdy * bdy) / (feat.radius * 0.6);
          h -= 0.5 * Math.exp(-d * d);
        }
        return h;
      }
      function heightAt(x, y) { /* world units; x across, y depth */
        if (isNew) {
          var hn = featureHeight(x, y);
          for (var j = 0; j < waves.length; j++) {
            var wj = waves[j];
            hn += waveK * wj.amp * Math.sin((x * wj.dx + y * wj.dy) * wj.freq * Math.PI + wj.phase);
          }
          if (fam.id === 'terraces') {               /* flat paddies, crisp risers */
            var qv = (hn + 0.4) * 6, qf = Math.floor(qv);
            hn = (qf + sig((qv - qf - 0.82) * 30)) / 6 * 1.2 - 0.4;
          }
          return hn;
        }
        var h = featureHeight(x, y);
        for (var i = 0; i < waves.length; i++) {
          var w = waves[i];
          h += w.amp * Math.sin((x * w.dx + y * w.dy) * w.freq * Math.PI + w.phase);
        }
        return h;
      }

      /* ---------- view: oblique stacked slices ---------- */
      var relief = S * (0.13 + rng() * 0.09) * (zoom === 'Close' ? 1.2 : zoom === 'Far' ? 0.85 : 1);
      var liftTop = relief * 2.2;               /* slices begin above the frame */
      var spanY = H + liftTop + relief * 2.2; /* front slices run well past the frame foot */
      var ease = 1.25 + rng() * 0.35;           /* perspective compression */
      var avgGap = S * (frequency === 'Low' ? 0.0125 : frequency === 'High' ? 0.0068 : 0.0092);
      var N = clamp(Math.round(spanY / avgGap), 80, 340);
      var depthSpan = 1.25 * (H / S) * zoomMul + 0.35;
      var spreadBack = 0.45 + rng() * 0.25;     /* back rows see wider terrain */
      var pad = relief * 0.5 + S * 0.02;
      var M = clamp(Math.round(210 * W / S), 190, 480);
      var lightSide = rng() < 0.5 ? -1 : 1;
      var lightAng = lightSide * (0.55 + rng() * 0.5);  /* from upper left/right */
      var lx = Math.sin(lightAng), lz = -Math.cos(lightAng) * 0.3;
      /* new families with placed landforms (rng only on these paths) */
      if (fam.id === 'mesa' || fam.id === 'karst') {
        var nX = fam.id === 'mesa' ? 3 + Math.floor(rng() * 2) : 8 + Math.floor(rng() * 5);
        var spanX = W / S * zoomMul * 0.95;
        for (var xi = 0; xi < nX; xi++) {
          var big = fam.id === 'mesa' && xi === 0;
          NX.push({
            x: big ? feat.cx * 0.6 : (rng() - 0.5) * spanX,
            y: big ? feat.cy * 0.5 : (rng() - 0.5) * depthSpan * 0.85,
            r: fam.id === 'mesa' ? (big ? 0.42 + rng() * 0.12 : 0.1 + rng() * 0.1) : 0.07 + rng() * 0.07,
            h: fam.id === 'mesa' ? (big ? 1.0 : 0.75 + rng() * 0.35) : 0.9 + rng() * 0.6
          });
        }
      }

      /* ---------- beds: runs of slices, colour by luminance walk ------- */
      var beds = [];  /* {from, to, tone} slice ranges */
      var k0 = 0;
      var tIdx = Math.floor(rng() * NT), dir = rng() < 0.5 ? -1 : 1;
      while (k0 < N) {
        var r0 = rng(), len;
        if (r0 < 0.22) len = 1 + Math.floor(rng() * 2);          /* laminae */
        else if (r0 < 0.86) len = 3 + Math.floor(rng() * 7);     /* beds */
        else len = 10 + Math.floor(rng() * 10);                  /* massive */
        len = Math.max(1, Math.round(len * N / 160));
        beds.push({ from: k0, to: Math.min(N - 1, k0 + len - 1), tone: tIdx });
        k0 += len;
        if (NT > 1) {
          var stepT = rng() < 0.25 ? 2 : 1;
          if (rng() < 0.2) dir = -dir;
          var nt = tIdx + dir * stepT;
          if (nt < 0 || nt >= NT) { dir = -dir; nt = tIdx + dir * stepT; }
          tIdx = clamp(nt, 0, NT - 1);
        }
      }
      /* every colour must own visible beds. Share is measured in
         on-screen height (front slices are taller than back ones and
         the first slices sit above the frame); a missing or tiny tone
         takes over a bed whose neighbours differ from it. */
      var sw = new Float64Array(N), swTot = 0;
      for (var kk = 0; kk < N; kk++) {
        var ya = -liftTop + spanY * Math.pow(kk / (N - 1), ease);
        var yb2 = -liftTop + spanY * Math.pow(Math.min(1, (kk + 1) / (N - 1)), ease);
        /* only slices tall enough to show open fill between their line
           texture count (the compressed back rows are mostly line) */
        sw[kk] = (yb2 - ya) >= S * 0.0045 ? Math.max(0, Math.min(H, yb2) - Math.max(0, ya)) : 0;
        swTot += sw[kk];
      }
      function bedW(b) { var t = 0; for (var q = b.from; q <= b.to; q++) t += sw[q]; return t; }
      function toneW(t) { var a = 0; beds.forEach(function (b) { if (b.tone === t) a += bedW(b); }); return a; }
      var minShare = swTot * (NT >= 5 ? 0.08 : 0.1);
      for (var tt = 0; tt < NT; tt++) {
        var tries = 0;
        while (toneW(tt) < minShare && tries++ < 80) {
          var bi = Math.floor(rng() * beds.length);
          var bd = beds[bi];
          if (bd.tone === tt || bedW(bd) < swTot * 0.02) continue;
          var prev = beds[bi - 1], next = beds[bi + 1];
          if ((prev && prev.tone === tt) || (next && next.tone === tt)) continue;
          if (toneW(bd.tone) - bedW(bd) < minShare) continue;
          bd.tone = tt;
        }
      }
      var sliceTone = new Int32Array(N), sliceEdge = new Uint8Array(N);
      beds.forEach(function (b) {
        for (var k = b.from; k <= b.to; k++) sliceTone[k] = b.tone;
        sliceEdge[b.from] = 1;
      });

      /* ---------- paint ---------- */
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.fillStyle = tones[sliceTone[0]];
      ctx.fillRect(0, 0, W, H);

      var xs = new Float64Array(M + 1), ys = new Float64Array(M + 1);
      var hs = new Float64Array(M + 1), sh = new Float64Array(M + 1);
      var lineW = Math.max(0.6, S * 0.0011);
      var on = false;
      for (var k = 0; k < N; k++) {
        var zt = k / (N - 1);
        var zp = Math.pow(zt, ease);
        var yb = -liftTop + spanY * zp;
        var lift = relief * (0.45 + 0.55 * zt);
        var wy = (0.5 - zt) * depthSpan;
        var widen = 1 + (1 - zt) * spreadBack;
        var dz = depthSpan / (N - 1) * 1.5;
        var gapPx = spanY * (Math.pow(Math.min(1, zt + 1 / (N - 1)), ease) - zp);
        for (var i = 0; i <= M; i++) {
          var sx = -pad + (W + 2 * pad) * i / M;
          var wx = (sx - W / 2) / S * zoomMul * widen;
          var h0 = heightAt(wx, wy);
          var ddx = 0.01 * zoomMul;
          var hx = (heightAt(wx + ddx, wy) - heightAt(wx - ddx, wy)) / (2 * ddx);
          var hz = (heightAt(wx, wy - dz) - h0) / dz; /* + means rising away */
          xs[i] = sx; hs[i] = h0;
          ys[i] = yb - h0 * lift;
          /* shade: lit when the surface normal leans toward the light */
          var nx = -hx, nz = -hz;
          nx *= 0.9; nz *= 0.35;
          var sv = (nx * lx + nz * lz + 0.3) / Math.sqrt(1 + nx * nx + nz * nz);
          sh[i] = clamp(sv, -1, 1);
        }
        if (yb - relief * 2 > H + relief) break;
        var tone = sliceTone[k];
        var col = tones[tone];
        var lighter = tones[Math.min(NT - 1, tone + 1)];
        if (tone === NT - 1) lighter = tones[NT - 1];
        var darker = tone === 0 ? (NT > 1 ? tones[1] : ink) : ink;

        /* 1. silhouette fill down past the frame foot */
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(xs[0], H + relief * 3);
        for (i = 0; i <= M; i++) ctx.lineTo(xs[i], ys[i]);
        ctx.lineTo(xs[M], H + relief * 3);
        ctx.closePath();
        ctx.fill();

        /* 2. shadow: stacked tonal strips on faces turned from the light
           (three cumulative levels, so shade deepens smoothly), then
           engraved hatch lines — extra contours offset inside the
           strip — whose count rises with shadow depth */
        var depthPx = (k < 24 || k >= N - 40) ? relief * 2.4 : Math.max(gapPx * 1.6, S * 0.004);
        var LEV = [-0.04, -0.18, -0.32, -0.48, -0.66];
        for (var L = 0; L < LEV.length; L++) {
          ctx.fillStyle = rgba(ink, inkIsDark ? 0.1 : 0.08);
          if (tone === 0) break;
          ctx.beginPath();
          var i0 = -1, lv = LEV[L];
          /* run ends are interpolated to the exact threshold crossing
             between samples, so shade edges are smooth curves rather
             than sample-width steps */
          var edgeAt = function (a) {
            var t = clamp((lv - sh[a]) / ((sh[a + 1] - sh[a]) || 1e-9), 0, 1);
            return [xs[a] + (xs[a + 1] - xs[a]) * t, ys[a] + (ys[a + 1] - ys[a]) * t];
          };
          for (i = 0; i <= M + 1; i++) {
            var inS = i <= M && sh[i] < lv;
            if (inS && i0 < 0) i0 = i;
            if (!inS && i0 >= 0) {
              var i1 = i - 1;
              var ea = i0 > 0 ? edgeAt(i0 - 1) : [xs[i0], ys[i0]];
              var eb = i1 < M ? edgeAt(i1) : [xs[i1], ys[i1]];
              ctx.moveTo(ea[0], ea[1]);
              for (var q = i0; q <= i1; q++) ctx.lineTo(xs[q], ys[q]);
              ctx.lineTo(eb[0], eb[1]);
              ctx.lineTo(eb[0], eb[1] + depthPx);
              for (q = i1; q >= i0; q--) ctx.lineTo(xs[q], ys[q] + depthPx);
              ctx.lineTo(ea[0], ea[1] + depthPx);
              ctx.closePath();
              i0 = -1;
            }
          }
          ctx.fill();
        }
        ctx.strokeStyle = rgba(darker, tone === 0 ? 0.5 : 0.6);
        ctx.lineWidth = lineW * 0.8;
        for (var e = 1; e <= 3; e++) {
          var off = gapPx * e / 4;
          if (off < lineW * 1.6) continue;
          var thr = e === 2 ? -0.05 : (e === 1 ? -0.28 : -0.5);
          ctx.beginPath();
          on = false;
          for (i = 0; i <= M; i++) {
            if (sh[i] < thr) {
              if (!on) { ctx.moveTo(xs[i], ys[i] + off); on = true; }
              else ctx.lineTo(xs[i], ys[i] + off);
            } else on = false;
          }
          ctx.stroke();
        }

        /* 3. lit rim along crests facing the light + highlight grains */
        ctx.strokeStyle = lighter;
        ctx.lineWidth = Math.max(lineW * 1.3, gapPx * 0.22);
        ctx.beginPath();
        on = false;
        for (i = 0; i <= M; i++) {
          if (sh[i] > 0.42) {
            if (!on) { ctx.moveTo(xs[i], ys[i] + ctx.lineWidth * 0.5); on = true; }
            else ctx.lineTo(xs[i], ys[i] + ctx.lineWidth * 0.5);
          } else on = false;
        }
        ctx.stroke();
        ctx.fillStyle = rgba(lighter, 0.85);
        var g = Math.max(0.8, S * 0.0016);
        for (i = 0; i <= M; i += 1) {
          if (sh[i] < 0.3 || rng() > (sh[i] - 0.3) * 0.9) continue;
          var gy = ys[i] + rng() * Math.max(gapPx * 1.8, g * 2);
          ctx.fillRect(xs[i] + (rng() - 0.5) * 6 * g, gy, g, g);
        }

        /* 4. ink contour along the profile; heavier on bed boundaries.
           Inside a bed, slices packed tighter than ~2.5 line widths only
           get every other contour, so the compressed far rows keep open
           colour between lines instead of turning to mud. */
        var thinRow = gapPx < Math.max(lineW * 4, S * 0.0045);
        if (!sliceEdge[k] && thinRow && (k & 1)) continue;
        ctx.strokeStyle = rgba(tone === 0 ? lighter : ink, sliceEdge[k] ? (inkIsDark ? 0.9 : 0.75) : (inkIsDark ? 0.42 : 0.3));
        ctx.lineWidth = sliceEdge[k] ? lineW * 1.7 : lineW;
        ctx.beginPath();
        ctx.moveTo(xs[0], ys[0]);
        for (i = 1; i <= M; i++) ctx.lineTo(xs[i], ys[i]);
        ctx.stroke();
        if (k < 24 || k >= N - 40) {
          /* Foreground cliff face: the last slice's bed continues to
             the frame foot as engraved laminae following its profile,
             so a flat-topped front bed (canyon plateau, karst plain)
             reaches the bottom edge as strata, not a flat slab. */
          ctx.strokeStyle = rgba(tone < NT / 2 ? tones[NT - 1] : ink, 0.75);
          ctx.lineWidth = lineW * 1.8;
          var lamStep = Math.max(gapPx * 0.6, S * 0.006);
          var ysMin = 1e9, ysMax = -1e9;
          for (i = 0; i <= M; i++) { if (ys[i] < ysMin) ysMin = ys[i]; if (ys[i] > ysMax) ysMax = ys[i]; }
          var lamFrom = Math.max(lamStep, -S * 0.05 - ysMax);
          var lamTo = Math.min(relief * 2.4, H + S * 0.05 - ysMin);
          for (var lam = lamFrom; lam < lamTo; lam += lamStep) {
            ctx.beginPath();
            ctx.moveTo(xs[0], ys[0] + lam);
            for (i = 1; i <= M; i++) ctx.lineTo(xs[i], ys[i] + lam);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      return {
        pattern: fam.name,
        paletteName: paletteName,
        coloursUsed: palette.slice(),
        traitList: [
          { name: 'Terrain', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Frequency', value: frequency },
          { name: 'Zoom', value: zoom }
        ]
      };
    }
  };
})();
