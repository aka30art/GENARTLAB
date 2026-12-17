// OVERPRINT — risograph intersection engine for GENARTLAB (17 Dec 2026).
//
// Built from the user's eight reference posters (one series): flat saturated
// ground, a large white line/dot construction, and a dark near-black shape
// laid over it — where the two overlap the ink turns saturated red. The
// intersection is the accent; nothing else is coloured. Print grain, soft
// glow at some edges, minimal bold poster compositions. Original system,
// visual language only — nothing traced or copied.
//
// Construction: the construction is a replayable drawing. It is drawn once in
// the lightest colour, the occluder shape is filled dark, then the same
// construction is replayed in the accent colour clipped to the occluder
// path — so the accent is exactly the geometric overlap, crisp-edged, like
// two riso inks overprinting. A fifth-colour misregistration ghost of the
// construction sits a few pixels off-register under the main pass. Rare
// Misprint state (~5%): the ghost throws far off-register and the accent
// pass shifts with it, so the red fringe spills past the occluder edge.
//
// Distinct from TUNNEL (contours compress to a focus, no occluder), SPHERA
// (tangent sphere field), PHOSPHOR (dotted channel-split point cloud) and
// SPECTRA (refractive optics). OVERPRINT's core logic is overprint
// intersection: two flat layers, accent only where they cross.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): construction and
// occluder are scaled/cropped to the frame edges at every aspect ratio
// (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7); bars span past the edges, discs
// and forms crop hard. Circles stay true circles. Palette roles: most
// blue-leaning saturated mid = ground, lightest = construction, darkest
// (darkened toward black, pure darkest as the occluder's inner echo) =
// occluder, most contrasting saturated remaining mid = intersection accent,
// last mid = misregistration ghost. Printer's colour key bottom-right,
// riso print grain.
//
// Families (12): Offset Capsule, Dotted Morph, Contour Square, Wireframe
// Polyhedron, Dotted Sphere, Radial Spokes, Split Disc, Line Ring,
// Halftone Wave, Concentric Arcs, Grid Lattice, Spiral Bar.
// Traits (exactly 4): Family, Palette, Occluder (shape + frame coverage,
// rare Misprint), Construction (real line/dot count).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'offset-capsule', name: 'Offset Capsule' },
    { id: 'dotted-morph', name: 'Dotted Morph' },
    { id: 'contour-square', name: 'Contour Square' },
    { id: 'wireframe-polyhedron', name: 'Wireframe Polyhedron' },
    { id: 'dotted-sphere', name: 'Dotted Sphere' },
    { id: 'radial-spokes', name: 'Radial Spokes' },
    { id: 'split-disc', name: 'Split Disc' },
    { id: 'line-ring', name: 'Line Ring' },
    { id: 'halftone-wave', name: 'Halftone Wave' },
    { id: 'concentric-arcs', name: 'Concentric Arcs' },
    { id: 'grid-lattice', name: 'Grid Lattice' },
    { id: 'spiral-bar', name: 'Spiral Bar' }
  ];
  var TAU = Math.PI * 2, PI = Math.PI;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hexRgb(h) { h = String(h).replace('#', '').trim(); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0]; }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function sat(c) { var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]); return mx ? (mx - mi) / mx : 0; }
  function mixHex(a, b, t) {
    var A = hexRgb(a), B = hexRgb(b), out = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(A[i] + (B[i] - A[i]) * t); out += ('0' + v.toString(16)).slice(-2); }
    return out;
  }
  function hue(c) {
    var mx = Math.max(c[0], c[1], c[2]), mi = Math.min(c[0], c[1], c[2]), d = mx - mi;
    if (!d) return 0;
    var h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    return (h * 60 + 360) % 360;
  }
  function hueDist(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

  /* ---------- riso print grain (bounded strips) ---------- */
  var NOISE = null;
  function grain(ctx, W, H, ox, oy) {
    if (!NOISE) { NOISE = new Int8Array(65536); var s = 0x2545f491 | 0; for (var i = 0; i < 65536; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1; NOISE[i] = Math.round(v * 3.1); } }
    var strip = Math.max(1, Math.floor(8388608 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, k = 0;
      for (var y = 0; y < hh; y++) { var row = ((y + y0 + oy) & 255) << 8; for (var x = 0; x < W; x++, k += 4) { var n = NOISE[row | ((x + ox) & 255)]; if (n) { var r = d[k] + n, g = d[k + 1] + n, b = d[k + 2] + n; d[k] = r < 0 ? 0 : r > 255 ? 255 : r; d[k + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[k + 2] = b < 0 ? 0 : b > 255 ? 255 : b; } } }
      ctx.putImageData(img, 0, y0);
    }
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#14100e', '#d92b12', '#2e6da4', '#7fb2d9', '#faf6eb'];
    var paletteName = options.paletteName || 'Default', W = width, H = height;
    var S = Math.min(W, H), L = Math.max(W, H), i;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* palette roles: blue-leaning saturated mid = ground, most contrasting
       saturated remaining mid = intersection accent, last mid = ghost */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c), h: hue(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var mids = byL.slice(1, 4);
    var accentC = mids.slice().sort(function (a, b) {
      return (b.s * 4 - hueDist(b.h, 12) / 360 - (b.s < 0.25 ? 2 : 0)) -
             (a.s * 4 - hueDist(a.h, 12) / 360 - (a.s < 0.25 ? 2 : 0));
    })[0];
    var rest = mids.filter(function (c) { return c !== accentC; });
    var groundC = rest.slice().sort(function (a, b) {
      return (b.s * 2.2 - hueDist(b.h, 222) / 180) - (a.s * 2.2 - hueDist(a.h, 222) / 180);
    })[0];
    var ghostC = rest.filter(function (c) { return c !== groundC; })[0];
    var misprint = rng() < 0.05;
    var ground = groundC.hex, construction = byL[4].hex, accent = accentC.hex, ghost = ghostC.hex;
    var occluder = mixHex(byL[0].hex, '#000000', 0.55);
    var occluderPure = byL[0].hex, ink = byL[0].hex;

    /* seeded composition parameters (all drawn up front, fixed order) */
    var cx = W * rng.range(0.47, 0.53), cy = H * rng.range(0.47, 0.53);
    var flip = rng() < 0.5 ? -1 : 1;
    var density = rng.range(0.85, 1.2);
    var occShift = rng.range(-0.08, 0.08);
    var occScale = rng.range(0.9, 1.12);
    var rot = rng.range(-0.1, 0.1);
    var phase = rng.range(0, TAU);
    var ghostAng = rng.range(0, TAU);
    var ghostDist = S * (misprint ? rng.range(0.02, 0.035) : rng.range(0.004, 0.009));
    var gx = Math.cos(ghostAng) * ghostDist, gy = Math.sin(ghostAng) * ghostDist;
    var count = 0, counted = false;
    function tally(n) { if (!counted) count += n; }

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);

    /* soft print glow behind the construction */
    var glow = ctx.createRadialGradient(cx, cy, S * 0.05, cx, cy, L * 0.78);
    var gc = hexRgb(construction);
    glow.addColorStop(0, 'rgba(' + gc[0] + ',' + gc[1] + ',' + gc[2] + ',0.26)');
    glow.addColorStop(0.55, 'rgba(' + gc[0] + ',' + gc[1] + ',' + gc[2] + ',0.10)');
    glow.addColorStop(1, 'rgba(' + gc[0] + ',' + gc[1] + ',' + gc[2] + ',0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    var lw = Math.max(1, S * 0.0042);          // construction line weight
    var lwBold = Math.max(2, S * 0.016);       // wireframe weight

    function rrPath(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
      ctx.closePath();
    }
    function polyPath(pts) {
      ctx.beginPath();
      for (var k = 0; k < pts.length; k++) { if (k === 0) ctx.moveTo(pts[k][0], pts[k][1]); else ctx.lineTo(pts[k][0], pts[k][1]); }
      ctx.closePath();
    }
    function roundedPolyPath(pts, r) {
      var n = pts.length;
      ctx.beginPath();
      for (var k = 0; k < n; k++) {
        var p = pts[k], q = pts[(k + 1) % n], prev = pts[(k + n - 1) % n];
        var d1 = Math.hypot(p[0] - prev[0], p[1] - prev[1]) || 1, d2 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        var rr = Math.min(r, d1 / 2, d2 / 2);
        var ax = p[0] + (prev[0] - p[0]) / d1 * rr, ay = p[1] + (prev[1] - p[1]) / d1 * rr;
        var bx = p[0] + (q[0] - p[0]) / d2 * rr, by = p[1] + (q[1] - p[1]) / d2 * rr;
        if (k === 0) ctx.moveTo(ax, ay); else ctx.lineTo(ax, ay);
        ctx.quadraticCurveTo(p[0], p[1], bx, by);
      }
      ctx.closePath();
    }

    /* ---------- family geometry ----------
       Each family defines: draw(col) replayable construction, occ() occluder
       path builder, occName, occArea (frame fraction, analytic approx). */
    var F = {};
    (function build() {
      var R = L * 0.62; // master form radius: crops at every edge
      switch (fam.id) {
        case 'offset-capsule': {
          var n = Math.round(30 * density), w0 = W * 0.64, h0 = H * 1.08;
          var step = (W * 0.46) / n;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lw;
            for (var k = 0; k < n; k++) {
              var x = cx - w0 / 2 + flip * (k - n / 2) * step;
              rrPath(x, cy - h0 / 2, w0, h0, Math.min(w0, h0) * 0.32);
              ctx.globalAlpha = 0.25 + 0.75 * (k / n); ctx.stroke(); ctx.globalAlpha = 1;
            }
            tally(n);
          };
          var ow = W * 0.36 * occScale, oh = H * 1.08;
          var ox = cx + flip * W * 0.1 - ow / 2, oy = cy - oh / 2;
          F.occ = function () { rrPath(ox, oy, ow, oh, ow / 2); };
          F.occName = 'Capsule'; F.occArea = ow * oh / (W * H) * 0.9;
          break;
        }
        case 'dotted-morph': {
          var rings = Math.round(32 * density);
          function morphPt(t, th) {
            // rounded triangle (t=0, small, at occluder) morphing to a wide
            // rounded blob (t=1): radius modulated by cos(3th) fading out
            var tri = 1 + 0.34 * Math.cos(3 * (th - phase)) * (1 - t);
            var rr = (0.16 + 0.95 * t) * R * tri;
            var px = cx + flip * (t - 0.5) * W * 0.3 + Math.cos(th) * rr * (W / L * 0.55 + 0.45);
            var py = cy + (t - 0.5) * H * 0.18 + Math.sin(th) * rr * (H / L * 0.55 + 0.45);
            return [px, py];
          }
          F.draw = function (col) {
            ctx.fillStyle = col;
            var dr = Math.max(1.4, S * 0.0068);
            for (var k = 0; k < rings; k++) {
              var t = k / (rings - 1), m = Math.round(28 + 130 * t);
              for (var j = 0; j < m; j++) {
                var p = morphPt(t, j / m * TAU);
                ctx.beginPath(); ctx.arc(p[0], p[1], dr, 0, TAU); ctx.fill();
              }
              tally(m);
            }
          };
          var tc = morphPt(0.02, 0), tr = R * 0.34 * occScale, tpts = [];
          for (var q = 0; q < 3; q++) {
            var a = phase + q / 3 * TAU;
            tpts.push([cx - flip * W * 0.12 + Math.cos(a) * tr, cy - H * 0.14 + Math.sin(a) * tr]);
          }
          F.occ = function () { roundedPolyPath(tpts, tr * 0.42); };
          F.occName = 'Triangle'; F.occArea = 1.3 * tr * tr / (W * H);
          break;
        }
        case 'contour-square': {
          var n2 = Math.round(30 * density);
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lw;
            for (var k = 0; k < n2; k++) {
              var t = k / n2, sc = 1 - t * 0.62;
              var w = W * 1.26 * sc, h = H * 1.26 * sc;
              var x = cx - w / 2 + flip * t * W * 0.2, y = cy - h / 2 + t * H * 0.05;
              rrPath(x, y, w, h, Math.min(w, h) * 0.14);
              ctx.globalAlpha = 0.3 + 0.7 * (1 - t); ctx.stroke(); ctx.globalAlpha = 1;
            }
            tally(n2);
          };
          var bh = H * 0.24 * occScale, by = cy - bh / 2 + occShift * H;
          F.occ = function () { ctx.beginPath(); ctx.rect(-W * 0.05, by, W * 1.1, bh); };
          F.occName = 'Bar'; F.occArea = bh / H;
          break;
        }
        case 'wireframe-polyhedron': {
          // dodecahedron vertices/edges, orthographic projection, seeded tilt
          var phi = (1 + Math.sqrt(5)) / 2, ip = 1 / phi, V = [], s1, s2;
          for (s1 = -1; s1 <= 1; s1 += 2) for (s2 = -1; s2 <= 1; s2 += 2) {
            V.push([0, s1 * ip, s2 * phi]); V.push([s1 * ip, s2 * phi, 0]); V.push([s1 * phi, 0, s2 * ip]);
          }
          for (s1 = -1; s1 <= 1; s1 += 2) for (s2 = -1; s2 <= 1; s2 += 2) {
            V.push([s1, s2, 1]); V.push([s1, s2, -1]);
          }
          var E = [];
          for (var a2 = 0; a2 < V.length; a2++) for (var b2 = a2 + 1; b2 < V.length; b2++) {
            var dd = Math.hypot(V[a2][0] - V[b2][0], V[a2][1] - V[b2][1], V[a2][2] - V[b2][2]);
            if (dd < 1.25) E.push([a2, b2]);
          }
          var ax = 0.55 + rot, ay = phase, ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
          var sc2 = R / 1.32, P2 = V.map(function (v) {
            var x = v[0] * cb + v[2] * sb, z = -v[0] * sb + v[2] * cb;
            var y = v[1] * ca - z * sa;
            return [cx + x * sc2, cy + y * sc2];
          });
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lwBold;
            [1.24, 0.76].forEach(function (esc) {
              ctx.globalAlpha = 0.45; ctx.beginPath();
              E.forEach(function (e) {
                ctx.moveTo(cx + (P2[e[0]][0] - cx) * esc, cy + (P2[e[0]][1] - cy) * esc);
                ctx.lineTo(cx + (P2[e[1]][0] - cx) * esc, cy + (P2[e[1]][1] - cy) * esc);
              });
              ctx.stroke(); ctx.globalAlpha = 1;
            });
            ctx.beginPath();
            E.forEach(function (e) { ctx.moveTo(P2[e[0]][0], P2[e[0]][1]); ctx.lineTo(P2[e[1]][0], P2[e[1]][1]); });
            ctx.stroke();
            ctx.fillStyle = col;
            P2.forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], S * 0.013, 0, TAU); ctx.fill(); });
            tally(E.length * 3 + P2.length);
          };
          var dr2 = S * 0.3 * occScale, dcx = cx + occShift * W, dcy = cy + occShift * H * 0.5;
          F.occ = function () { ctx.beginPath(); ctx.arc(dcx, dcy, dr2, 0, TAU); };
          F.occName = 'Disc'; F.occArea = PI * dr2 * dr2 / (W * H);
          break;
        }
        case 'dotted-sphere': {
          var rows = Math.round(28 * density), Rs = R * 1.1;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, S * 0.0032);
            for (var k = 0; k < rows; k++) {
              var lat = -PI / 2 + (k + 0.5) / rows * PI;
              var ry = Math.sin(lat) * Rs, rx = Math.cos(lat) * Rs;
              var m = Math.max(6, Math.round(38 * Math.cos(lat) * density));
              for (var j = 0; j < m; j++) {
                var lon = j / m * TAU + phase;
                var px = cx + Math.sin(lon) * rx, py = cy + ry;
                var er = S * 0.016 * (0.35 + 0.65 * Math.abs(Math.cos(lon)));
                ctx.beginPath(); ctx.ellipse(px, py, er * Math.abs(Math.cos(lon)) + 1, er, 0, 0, TAU); ctx.stroke();
              }
              tally(m);
            }
            ctx.globalAlpha = 0.75;
            for (var q = 0; q < 12; q++) {
              var lon2 = q / 12 * PI + phase;
              ctx.beginPath();
              ctx.ellipse(cx, cy, Math.abs(Math.sin(lon2)) * Rs + 1, Rs, 0, 0, TAU);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            tally(12);
          };
          var dr3 = S * 0.36 * occScale;
          var dcx3 = cx - flip * S * 0.34, dcy3 = cy - S * 0.3;
          F.occ = function () { ctx.beginPath(); ctx.arc(dcx3, dcy3, dr3, 0, TAU); };
          F.occName = 'Disc'; F.occArea = PI * dr3 * dr3 / (W * H);
          break;
        }
        case 'radial-spokes': {
          var spokes = Math.round(20 * density), Rd = R * 0.95;
          F.draw = function (col) {
            // soft disc + spokes: disc filled with radial falloff of col
            var cc = hexRgb(col);
            var g = ctx.createRadialGradient(cx, cy, Rd * 0.1, cx, cy, Rd);
            g.addColorStop(0, 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',0.12)');
            g.addColorStop(0.78, 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',0.55)');
            g.addColorStop(1, 'rgba(' + cc[0] + ',' + cc[1] + ',' + cc[2] + ',0.95)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, Rd, 0, TAU); ctx.fill();
            ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
            for (var k = 0; k < spokes; k++) {
              var a = phase + k / spokes * TAU;
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + Math.cos(a) * Rd * 0.82, cy + Math.sin(a) * Rd * 0.82);
            }
            ctx.stroke(); tally(spokes + 1);
          };
          var sw = S * 0.62 * occScale;
          var sx = flip > 0 ? cx - sw : cx, sy = cy - sw + occShift * H;
          F.occ = function () { ctx.beginPath(); ctx.rect(sx, sy, sw, sw); };
          F.occName = 'Square'; F.occArea = sw * sw / (W * H);
          break;
        }
        case 'split-disc': {
          var Rd2 = R * 1.14;
          F.draw = function (col) {
            // flat disc, one half full col, other half col at low alpha over
            // ground (the pale split of the reference); accent pass replays
            // the same halves in accent inside the bar
            ctx.fillStyle = col; ctx.globalAlpha = 0.45;
            ctx.beginPath(); ctx.arc(cx, cy, Rd2, PI / 2, PI * 1.5); ctx.closePath(); ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath(); ctx.arc(cx, cy, Rd2, -PI / 2, PI / 2); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = mixHex(col, '#000000', 0.38); ctx.lineWidth = lw; ctx.globalAlpha = 0.55;
            var nr = 0;
            for (var rr2 = S * 0.05; rr2 < Rd2; rr2 += S * 0.045) {
              ctx.beginPath(); ctx.arc(cx, cy, rr2, 0, TAU); ctx.stroke(); nr++;
            }
            ctx.globalAlpha = 1;
            tally(2 + nr);
          };
          var bw = W * 0.2 * occScale, bh2 = H * 0.72;
          var bx = cx - bw / 2 + occShift * W, by2 = cy - bh2 / 2;
          F.occ = function () { ctx.beginPath(); ctx.rect(bx, by2, bw, bh2); };
          F.occName = 'Bar'; F.occArea = bw * bh2 / (W * H);
          break;
        }
        case 'line-ring': {
          var lines = Math.round(90 * density), Ro = R * 0.95, Ri = Ro * 0.68;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
            for (var k = 0; k < lines; k++) {
              var x = cx - Ro + (k + 0.5) / lines * Ro * 2;
              var dx = x - cx;
              var yo = Math.sqrt(Math.max(0, Ro * Ro - dx * dx));
              if (Math.abs(dx) < Ri) {
                var yi = Math.sqrt(Ri * Ri - dx * dx);
                ctx.moveTo(x, cy - yo); ctx.lineTo(x, cy - yi);
                ctx.moveTo(x, cy + yi); ctx.lineTo(x, cy + yo);
              } else { ctx.moveTo(x, cy - yo); ctx.lineTo(x, cy + yo); }
            }
            ctx.stroke(); tally(lines);
          };
          var bh3 = H * 0.3 * occScale, by3 = cy - bh3 / 2 + occShift * H;
          F.occ = function () { ctx.beginPath(); ctx.rect(-W * 0.05, by3, W * 1.1, bh3); };
          F.occName = 'Bar'; F.occArea = bh3 / H;
          break;
        }
        case 'halftone-wave': {
          var colsN = Math.round(34 * density), rowsN = Math.round(34 * density * H / W * (W > H ? 1 : 1));
          rowsN = clamp(rowsN, 18, 60);
          F.draw = function (col) {
            ctx.fillStyle = col;
            for (var j = 0; j < rowsN; j++) for (var k = 0; k < colsN; k++) {
              var x = (k + 0.5) / colsN * W * 1.04 - W * 0.02;
              var y = (j + 0.5) / rowsN * H * 1.04 - H * 0.02;
              var wv = 0.5 + 0.5 * Math.sin((x / W * 3.2 + y / H * 1.6) * PI + phase);
              var rr = S * 0.004 + wv * S * 0.011;
              ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.fill();
            }
            tally(colsN * rowsN);
          };
          var tr2 = S * 0.52 * occScale, tpts2 = [];
          for (var q2 = 0; q2 < 3; q2++) {
            var a3 = phase * 0.3 - PI / 2 + q2 / 3 * TAU;
            tpts2.push([cx + Math.cos(a3) * tr2, cy + Math.sin(a3) * tr2]);
          }
          F.occ = function () { polyPath(tpts2); };
          F.occName = 'Triangle'; F.occArea = 1.3 * tr2 * tr2 / (W * H);
          break;
        }
        case 'concentric-arcs': {
          var n3 = Math.round(34 * density);
          var fx = cx + flip * W * 0.16, fy = cy + occShift * H;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lw;
            for (var k = 0; k < n3; k++) {
              var rr = (k + 1) / n3 * L * 0.78;
              ctx.beginPath(); ctx.arc(fx, fy, rr, 0, TAU); ctx.stroke();
            }
            tally(n3);
          };
          var wa = phase, ws = rng.range(0.7, 1.1), wR = L * 0.85;
          F.occ = function () {
            ctx.beginPath(); ctx.moveTo(fx, fy);
            ctx.arc(fx, fy, wR, wa, wa + ws); ctx.closePath();
          };
          F.occName = 'Wedge'; F.occArea = ws / TAU;
          break;
        }
        case 'grid-lattice': {
          var step2 = S * 0.055 / density;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
            var diag = Math.hypot(W, H), nL = 0;
            for (var d = -diag; d < diag; d += step2) {
              ctx.moveTo(cx + d - diag * 0.5, cy - diag * 0.5);
              ctx.lineTo(cx + d + diag * 0.5, cy + diag * 0.5);
              ctx.moveTo(cx + d + diag * 0.5, cy - diag * 0.5);
              ctx.lineTo(cx + d - diag * 0.5, cy + diag * 0.5);
              nL += 2;
            }
            ctx.stroke(); tally(nL);
          };
          var dr4 = S * 0.4 * occScale;
          F.occ = function () { ctx.beginPath(); ctx.arc(cx + occShift * W, cy, dr4, 0, TAU); };
          F.occName = 'Disc'; F.occArea = PI * dr4 * dr4 / (W * H);
          break;
        }
        default: { // spiral-bar
          var turns = rng.range(5.5, 8) * density;
          F.draw = function (col) {
            ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, S * 0.013);
            var steps = 720;
            for (var arm = 0; arm < 2; arm++) {
              ctx.beginPath();
              for (var k = 0; k <= steps; k++) {
                var t = k / steps, a = phase + arm * PI + t * turns * TAU;
                var rr = t * L * 0.9;
                var x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
                if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
            tally(Math.round(turns * 20) / 10);
          };
          var vert = rng() < 0.5;
          if (vert) {
            var bw2 = W * 0.22 * occScale, bx2 = cx - bw2 / 2 + occShift * W;
            F.occ = function () { ctx.beginPath(); ctx.rect(bx2, -H * 0.05, bw2, H * 1.1); };
            F.occArea = bw2 / W;
          } else {
            var bh4 = H * 0.22 * occScale, by4 = cy - bh4 / 2 + occShift * H;
            F.occ = function () { ctx.beginPath(); ctx.rect(-W * 0.05, by4, W * 1.1, bh4); };
            F.occArea = bh4 / H;
          }
          F.occName = 'Bar';
          break;
        }
      }
    })();

    /* ---------- overprint pass ----------
       ghost (fifth colour, off-register) -> construction (lightest) ->
       occluder (dark, pure darkest inner echo) -> construction replayed in
       accent, clipped to the occluder: accent = exact intersection. */
    ctx.save(); ctx.translate(gx, gy); ctx.globalAlpha = 1;
    F.draw(ghost); ctx.restore(); counted = true;
    F.draw(construction);
    F.occ(); ctx.fillStyle = occluder; ctx.fill();
    ctx.save();
    F.occ(); ctx.clip();
    ctx.translate(cx, cy); ctx.scale(0.94, 0.94); ctx.translate(-cx, -cy);
    F.occ(); ctx.fillStyle = occluderPure; ctx.globalAlpha = 0.45; ctx.fill();
    ctx.restore();
    ctx.save();
    F.occ(); ctx.clip();
    if (misprint) ctx.translate(gx * 0.7, gy * 0.7);
    F.draw(accent);
    ctx.restore();
    ctx.restore();

    /* printer's colour key, bottom-right, over the artwork */
    var swW = S * 0.026, swH = Math.max(3, S * 0.015);
    var kx = W - S * 0.018 - swW * 5, ky = H - S * 0.018 - swH;
    ctx.fillStyle = ink; ctx.globalAlpha = 0.28;
    ctx.fillRect(Math.round(kx) + S * 0.004, Math.round(ky) + S * 0.005, Math.round(swW * 5), Math.round(swH));
    ctx.globalAlpha = 1;
    byL.forEach(function (c, q) { ctx.fillStyle = c.hex; ctx.fillRect(Math.round(kx + q * swW), Math.round(ky), Math.ceil(swW), Math.round(swH)); });
    ctx.strokeStyle = ink; ctx.globalAlpha = 1; ctx.lineWidth = Math.max(1, S * 0.0016);
    ctx.strokeRect(Math.round(kx) - 0.5, Math.round(ky) - 0.5, Math.round(swW * 5) + 1, Math.round(swH) + 1);
    ctx.globalAlpha = 1;

    grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));

    var cover = clamp(Math.round(F.occArea * 100), 1, 99);
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: ground,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Occluder', value: F.occName + ' · ' + cover + '% Cover' + (misprint ? ' · Misprint' : '') },
        { name: 'Construction', value: count.toLocaleString('en-GB') + ' Marks' }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['overprint'] = {
    id: 'overprint', name: 'OVERPRINT',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();

