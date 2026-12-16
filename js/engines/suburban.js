// SUBURBAN — flat aerial interchange-over-suburb engine for GENARTLAB (16 Dec 2026).
//
// Built from the user's reference image (flat vector top-down motorway interchange:
// broad pale sweeping carriageways with dashed lane markings crossing with soft drop
// shadows over a patchwork of striped fields, service roads, round trees, warehouse
// roofs and a pond) plus the user's one-word direction: "Suburban". Original system,
// visual language only — nothing traced or copied. The land layer leans suburban:
// housing plots and rooftops with driveways and gardens, cul-de-sac loop streets,
// allotments, a sports pitch, small parks with ponds, warehouse roofs and striped
// fields, all parcelled by service roads and cropped by the frame. Over it, dual
// carriageways and slip ramps sweep as broad filled pale ribbons (not line diagrams),
// layered over/under with consistent soft shadows, ramps full-width in the same deck
// fill as the carriageway they join, round caps buried inside it so a merge reads as
// one continuous road (no pointed tip, no seam — user fix, 16 Dec 2026), dashed lane
// markings following the curves,
// and tiny vehicles as accents (rare Rush Hour state, ~5%, multiplies traffic).
//
// Distinct from FLYOVER (civil-engineering plan: barriers, gantries, gores, deck
// hierarchy read by level, land as backdrop) and CROSSROADS (flat city street plan:
// blocks, crosswalks, signals): here the suburb is co-equal subject with the road,
// the carriageways are illustration ribbons with no engineering furniture, and the
// composition is a cropped aerial picture, not a plan drawing.
//
// Always fills the whole canvas (user rule, 15 Dec 2026): parcel grid and
// carriageways extend past all four edges at every aspect ratio
// (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7), uniform scale from the short edge,
// circles true, nothing stretched. Palette roles: lightest colour = carriageway
// deck, next = soil / service roads, two mids = fields and gardens, darkest =
// roofs, trees and shadow ink, most saturated = accent vehicles, pond, roofs.
// Seeded season (Spring / Summer / Autumn / Winter) shifts tree and parcel tones.
// Printer's colour key overlaid bottom-right, ±2-level mono print grain.
//
// Families (12): Cloverleaf, Four-Way Stack, Trumpet Junction, Turbine,
// Braided Weave, Diagonal Sweep, Ring Road, Dual Carriageway, Bypass Curve,
// Spaghetti Corner, River Crossing, Estate Loop.
// Traits (exactly 4): Family, Palette, Season, Suburb (real counted homes,
// trees and vehicles drawn).
(function () {
  'use strict';
  var FAMILIES = [
    { id: 'cloverleaf', name: 'Cloverleaf' },
    { id: 'four-way-stack', name: 'Four-Way Stack' },
    { id: 'trumpet-junction', name: 'Trumpet Junction' },
    { id: 'turbine', name: 'Turbine' },
    { id: 'braided-weave', name: 'Braided Weave' },
    { id: 'diagonal-sweep', name: 'Diagonal Sweep' },
    { id: 'ring-road', name: 'Ring Road' },
    { id: 'dual-carriageway', name: 'Dual Carriageway' },
    { id: 'bypass-curve', name: 'Bypass Curve' },
    { id: 'spaghetti-corner', name: 'Spaghetti Corner' },
    { id: 'river-crossing', name: 'River Crossing' },
    { id: 'estate-loop', name: 'Estate Loop' }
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

  /* ---------- path sampling (unit space: 1 = short edge) ---------- */
  function segPts(p, q, n) { var o = []; for (var i = 0; i <= n; i++) o.push([p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]); return o; }
  function bezPts(p, c1, c2, q, n) {
    var o = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      o.push([u * u * u * p[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * q[0],
              u * u * u * p[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * q[1]]);
    }
    return o;
  }
  function arcPts(cx, cy, r, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; o.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return o; }
  function catmull(pts, per) { // through waypoints, endpoint tangents from phantom points if supplied
    var o = [], i, j;
    for (i = 0; i + 1 < pts.length; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (j = 0; j < per; j++) {
        var t = j / per, t2 = t * t, t3 = t2 * t;
        o.push([0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    o.push(pts[pts.length - 1].slice());
    return o;
  }
  function joinPts(parts) {
    var o = [];
    parts.forEach(function (part) { part.forEach(function (p, i) { if (i || !o.length) o.push(p); }); });
    return o;
  }
  function offsetPts(pts, d, closed) {
    var n = pts.length, o = [], i;
    for (i = 0; i < n; i++) {
      var a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      o.push([pts[i][0] - dy / l * d, pts[i][1] + dx / l * d]);
    }
    return o;
  }
  function pathLen(pts) { var l = 0; for (var i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; }
  function pointAt(pts, frac) {
    var total = pathLen(pts), target = total * clamp(frac, 0, 1), acc = 0;
    for (var i = 1; i < pts.length; i++) {
      var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      if (acc + l >= target || i === pts.length - 1) {
        var t = l ? (target - acc) / l : 0;
        return { x: pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, y: pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t,
                 ang: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]) };
      }
      acc += l;
    }
    var last = pts[pts.length - 1]; return { x: last[0], y: last[1], ang: 0 };
  }

  function render(ctx, width, height, rng, options) {
    options = options || {};
    var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#e8e0cc', '#5c6b3c', '#8a9a5b', '#c9b18c', '#33402a'];
    var paletteName = options.paletteName || 'Default', W = width, H = height, S = Math.min(W, H), i, j;
    var fam = null;
    if (options.forcePattern) for (i = 0; i < FAMILIES.length; i++) if (FAMILIES[i].id === options.forcePattern) fam = FAMILIES[i];
    var famPick = FAMILIES[Math.floor(rng() * FAMILIES.length)]; if (!fam) fam = famPick;

    /* palette roles */
    var cols = palette.map(function (h) { var c = hexRgb(h); return { hex: h, rgb: c, l: lum(c), s: sat(c) }; });
    while (cols.length < 5) cols.push(cols[cols.length - 1]);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var accentCol = cols.slice().sort(function (a, b) { return b.s - a.s; })[0];
    var ink = byL[0].hex, fieldB = byL[1].hex, fieldA = byL[2].hex, soilPure = byL[3].hex, deck = byL[4].hex;
    var soil = mixHex(soilPure, deck, 0.3); // calmed service-road / soil tone
    var accent = accentCol.hex;
    var soilDeep = mixHex(soilPure, fieldA, 0.35);
    var garden = mixHex(fieldA, soil, 0.18), gardenDeep = mixHex(fieldB, soil, 0.12);
    var dashCol = (byL[4].l - byL[2].l > 42) ? fieldA : fieldB;
    var roofCols = [ink, fieldB, accent, mixHex(fieldB, ink, 0.45), mixHex(accent, ink, 0.3)];

    /* season + rare rush hour */
    var sPick = rng(), season = sPick < 0.27 ? 'Spring' : sPick < 0.58 ? 'Summer' : sPick < 0.83 ? 'Autumn' : 'Winter';
    var rush = rng() < 0.05;
    var treeCols = season === 'Autumn' ? [mixHex(accent, fieldB, 0.45), fieldB, mixHex(accent, soilPure, 0.4), mixHex(ink, fieldB, 0.4)]
      : season === 'Winter' ? [fieldB, mixHex(fieldB, deck, 0.4), mixHex(ink, fieldB, 0.45), fieldA]
      : season === 'Spring' ? [fieldA, fieldB, mixHex(fieldA, deck, 0.35), mixHex(ink, fieldB, 0.4)]
      : [fieldB, mixHex(ink, fieldB, 0.35), mixHex(fieldB, ink, 0.35), fieldA];

    var counts = { homes: 0, trees: 0, vehicles: 0 };
    var rot = (fam.id === 'diagonal-sweep' || fam.id === 'spaghetti-corner') ? rng.range(-0.03, 0.03)
      : fam.id === 'ring-road' ? rng.range(-0.2, 0.2) : rng.range(-0.11, 0.11);
    var cosr = Math.abs(Math.cos(rot)), sinr = Math.abs(Math.sin(rot));
    var ex = (W / 2 * cosr + H / 2 * sinr) / S + 0.22; // cover half-extents in unit space
    var ey = (W / 2 * sinr + H / 2 * cosr) / S + 0.22;
    var E = Math.max(ex, ey) + 0.35;
    var cx0 = rng.range(-0.07, 0.07), cy0 = rng.range(-0.07, 0.07); // interchange centre offset
    var flipX = rng() < 0.5 ? -1 : 1, flipY = rng() < 0.5 ? -1 : 1;

    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.fillStyle = soil; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); ctx.scale(S, S); ctx.rotate(rot);

    /* ---------- land layer: parcelled suburb ---------- */
    function rr(x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
      ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
      ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
      ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r); ctx.closePath();
    }
    function tree(x, y, r) { r *= 0.78;
      ctx.globalAlpha = 0.22; ctx.fillStyle = ink;
      ctx.beginPath(); ctx.ellipse(x + r * 0.55, y + r * 0.7, r * 0.95, r * 0.62, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = rng.pick(treeCols);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.globalAlpha = 0.16; ctx.fillStyle = deck;
      ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.32, r * 0.46, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1; counts.trees++;
    }
    function roof(x, y, w, h, ang) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.globalAlpha = 0.25; ctx.fillStyle = ink; ctx.fillRect(-w / 2 + 0.008, -h / 2 + 0.011, w, h);
      ctx.globalAlpha = 1; ctx.fillStyle = rng.pick(roofCols); ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.globalAlpha = 0.24; ctx.fillStyle = deck;
      if (w >= h) ctx.fillRect(-w / 2, -h / 2, w, h * 0.34); else ctx.fillRect(-w / 2, -h / 2, w * 0.34, h);
      ctx.globalAlpha = 0.55; ctx.strokeStyle = ink; ctx.lineWidth = 0.004;
      ctx.beginPath();
      if (w >= h) { ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); } else { ctx.moveTo(0, -h / 2); ctx.lineTo(0, h / 2); }
      ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
      counts.homes++;
    }

    var landBias = (fam.id === 'estate-loop' || fam.id === 'ring-road') ? 2 : (fam.id === 'bypass-curve' || fam.id === 'river-crossing') ? 0 : 1;
    function parcelType() {
      var bag = landBias === 2
        ? ['housing', 'housing', 'housing', 'culdesac', 'housing', 'park', 'allotment', 'housing', 'pitch', 'field', 'culdesac', 'warehouse']
        : landBias === 0
        ? ['field', 'field', 'housing', 'park', 'field', 'woodland', 'allotment', 'housing', 'warehouse', 'field', 'pitch', 'culdesac']
        : ['housing', 'field', 'housing', 'culdesac', 'field', 'park', 'housing', 'allotment', 'warehouse', 'housing', 'pitch', 'woodland'];
      return bag[Math.floor(rng() * bag.length)];
    }
    // shuffled repeating bag so every render mixes housing, fields and civic parcels
    var typeBag = [];
    function nextType() {
      if (!typeBag.length) {
        for (var k = 0; k < 12; k++) typeBag.push(parcelType());
        for (var k2 = typeBag.length - 1; k2 > 0; k2--) { var m = Math.floor(rng() * (k2 + 1)); var t = typeBag[k2]; typeBag[k2] = typeBag[m]; typeBag[m] = t; }
      }
      return typeBag.pop();
    }

    function drawParcel(type, x, y, w, h) {
      var r = 0.034;
      ctx.globalAlpha = 0.16; ctx.fillStyle = ink; rr(x + 0.01, y + 0.014, w, h, r); ctx.fill(); ctx.globalAlpha = 1;
      ctx.save(); rr(x, y, w, h, r); ctx.clip();
      var a, b, n, k;
      if (type === 'field') {
        var horiz = rng() < 0.72, bands = rng.int(5, 8);
        var tones = [fieldB, soilPure, fieldA, mixHex(fieldB, soilPure, 0.4)];
        var t0 = rng.int(0, 3);
        for (k = 0; k < bands; k++) {
          ctx.fillStyle = tones[(t0 + k) % tones.length];
          if (horiz) ctx.fillRect(x, y + h * k / bands, w, h / bands + 0.002);
          else ctx.fillRect(x + w * k / bands, y, w / bands + 0.002, h);
        }
        ctx.globalAlpha = 0.5; ctx.strokeStyle = fieldB; ctx.lineWidth = 0.009; rr(x + 0.005, y + 0.005, w - 0.01, h - 0.01, r); ctx.stroke(); ctx.globalAlpha = 1;
      } else if (type === 'housing') {
        ctx.fillStyle = rng() < 0.5 ? garden : gardenDeep; ctx.fillRect(x, y, w, h);
        var rows = Math.max(2, Math.round(h / 0.104)), colsN = Math.max(3, Math.round(w / 0.082));
        var pw = w / colsN, ph = h / rows;
        for (var ry = 0; ry < rows; ry++) {
          // local street band between plot rows
          ctx.fillStyle = mixHex(deck, soilPure, 0.45);
          ctx.fillRect(x, y + ph * ry + ph * 0.82, w, ph * 0.18);
          ctx.globalAlpha = 0.55; ctx.strokeStyle = deck; ctx.lineWidth = 0.004; ctx.setLineDash([0.02, 0.016]);
          ctx.beginPath(); ctx.moveTo(x, y + ph * ry + ph * 0.91); ctx.lineTo(x + w, y + ph * ry + ph * 0.91); ctx.stroke();
          ctx.setLineDash([]); ctx.globalAlpha = 1;
          for (var cxI = 0; cxI < colsN; cxI++) {
            var px = x + pw * cxI, py = y + ph * ry;
            ctx.globalAlpha = 0.28; ctx.fillStyle = (cxI + ry) % 2 ? fieldB : soil;
            ctx.fillRect(px + 0.004, py + 0.004, pw - 0.008, ph * 0.78); ctx.globalAlpha = 1;
            if (rng() < 0.88) {
              var hw = pw * rng.range(0.5, 0.64), hh = ph * rng.range(0.36, 0.47);
              var hx = px + pw / 2 + rng.range(-0.008, 0.008), hy = py + ph * 0.36;
              ctx.globalAlpha = 0.75; ctx.fillStyle = deck; // driveway to the street
              ctx.fillRect(hx + hw * 0.18, hy + hh / 2, pw * 0.16, py + ph * 0.9 - (hy + hh / 2));
              ctx.globalAlpha = 1;
              roof(hx, hy, hw, hh, rng() < 0.12 ? PI / 2 : 0);
            }
            if (rng() < 0.3) tree(px + pw * rng.range(0.12, 0.88), py + ph * rng.range(0.08, 0.7), rng.range(0.011, 0.02));
          }
        }
      } else if (type === 'culdesac') {
        ctx.fillStyle = garden; ctx.fillRect(x, y, w, h);
        var ix = x + w * 0.2, iy = y + h * 0.2, iw = w * 0.6, ih = h * 0.6;
        ctx.strokeStyle = mixHex(deck, soilPure, 0.3); ctx.lineWidth = 0.042;
        rr(ix, iy, iw, ih, Math.min(iw, ih) * 0.42); ctx.stroke();
        ctx.globalAlpha = 0.6; ctx.strokeStyle = deck; ctx.lineWidth = 0.004; ctx.setLineDash([0.018, 0.015]);
        rr(ix, iy, iw, ih, Math.min(iw, ih) * 0.42); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        ctx.fillStyle = gardenDeep; rr(ix + 0.03, iy + 0.03, iw - 0.06, ih - 0.06, Math.min(iw, ih) * 0.3); ctx.fill();
        var per = 2 * (iw + ih), nh = Math.max(8, Math.round(per / 0.07));
        for (k = 0; k < nh; k++) {
          var f = k / nh, hx2, hy2, ang;
          // walk the loop perimeter, houses facing it from outside and inside alternately
          var d = f * per;
          if (d < iw) { hx2 = ix + d; hy2 = iy; ang = 0; }
          else if (d < iw + ih) { hx2 = ix + iw; hy2 = iy + (d - iw); ang = PI / 2; }
          else if (d < 2 * iw + ih) { hx2 = ix + iw - (d - iw - ih); hy2 = iy + ih; ang = 0; }
          else { hx2 = ix; hy2 = iy + ih - (d - 2 * iw - ih); ang = PI / 2; }
          var out = (k % 2 === 0) ? 1 : -1;
          var nx = ang === 0 ? 0 : (hx2 > x + w / 2 ? 1 : -1), ny = ang === 0 ? (hy2 > y + h / 2 ? 1 : -1) : 0;
          roof(hx2 + nx * 0.048 * out, hy2 + ny * 0.048 * out, 0.045, 0.035, ang);
        }
        for (k = 0; k < 5; k++) tree(x + rng() * w, y + rng() * h, rng.range(0.012, 0.022));
      } else if (type === 'park') {
        ctx.fillStyle = rng() < 0.5 ? fieldA : garden; ctx.fillRect(x, y, w, h);
        var path = bezPts([x - 0.02, y + h * rng.range(0.2, 0.8)], [x + w * 0.35, y + h * rng.range(0, 1)],
                          [x + w * 0.65, y + h * rng.range(0, 1)], [x + w + 0.02, y + h * rng.range(0.2, 0.8)], 24);
        ctx.strokeStyle = soilPure; ctx.lineWidth = 0.02; ctx.beginPath();
        path.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.stroke();
        if (rng() < 0.75) { // pond
          var pcx = x + w * rng.range(0.3, 0.7), pcy = y + h * rng.range(0.3, 0.7), pr = Math.min(w, h) * rng.range(0.16, 0.26);
          ctx.beginPath();
          for (k = 0; k <= 10; k++) { var aa = k / 10 * TAU, rad = pr * (0.78 + 0.3 * Math.sin(aa * 3 + rng.range(0, 0.4))); var vx = pcx + Math.cos(aa) * rad * 1.35, vy = pcy + Math.sin(aa) * rad; ctx[k ? 'lineTo' : 'moveTo'](vx, vy); }
          ctx.closePath(); ctx.fillStyle = accent; ctx.fill();
          ctx.globalAlpha = 0.5; ctx.strokeStyle = deck; ctx.lineWidth = 0.005; ctx.stroke(); ctx.globalAlpha = 1;
        }
        for (k = 0; k < 12; k++) tree(x + rng() * w, y + rng() * h, rng.range(0.013, 0.026));
      } else if (type === 'warehouse') {
        ctx.fillStyle = soilDeep; ctx.fillRect(x, y, w, h);
        var nw = rng.int(2, 3), ww = (w * 0.86) / nw;
        for (k = 0; k < nw; k++) {
          var wx = x + w * 0.07 + ww * k + ww * 0.08, wy = y + h * 0.16, wh = h * 0.52;
          ctx.globalAlpha = 0.28; ctx.fillStyle = ink; ctx.fillRect(wx + 0.012, wy + 0.016, ww * 0.84, wh); ctx.globalAlpha = 1;
          ctx.fillStyle = deck; ctx.fillRect(wx, wy, ww * 0.84, wh);
          ctx.globalAlpha = 0.45; ctx.fillStyle = fieldA; ctx.fillRect(wx, wy, ww * 0.84, wh * 0.3); ctx.globalAlpha = 1;
          ctx.strokeStyle = fieldA; ctx.lineWidth = 0.004;
          ctx.beginPath(); ctx.moveTo(wx + ww * 0.42, wy); ctx.lineTo(wx + ww * 0.42, wy + wh); ctx.stroke();
          for (a = 0; a < 4; a++) { ctx.globalAlpha = 0.6; ctx.fillStyle = ink; ctx.fillRect(wx + ww * 0.1 + a * ww * 0.2, wy + wh + 0.008, ww * 0.11, 0.014); ctx.globalAlpha = 1; }
        }
        ctx.globalAlpha = 0.55; ctx.strokeStyle = deck; ctx.lineWidth = 0.004;
        for (k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x + w * 0.07 + k * w * 0.095, y + h * 0.84); ctx.lineTo(x + w * 0.07 + k * w * 0.095, y + h * 0.96); ctx.stroke(); }
        ctx.globalAlpha = 1;
        for (k = 0; k < 4; k++) tree(x + w * (0.1 + k * 0.27), y + h * 0.08, rng.range(0.012, 0.018));
      } else if (type === 'allotment') {
        ctx.fillStyle = soilPure; ctx.fillRect(x, y, w, h);
        var ac = Math.max(3, Math.round(w / 0.075)), ar = Math.max(3, Math.round(h / 0.075));
        var tones2 = [fieldA, fieldB, garden, mixHex(accent, soilPure, 0.45), soilDeep];
        for (a = 0; a < ar; a++) for (b = 0; b < ac; b++) {
          ctx.fillStyle = tones2[Math.floor(rng() * tones2.length)];
          ctx.fillRect(x + w * b / ac + 0.006, y + h * a / ar + 0.006, w / ac - 0.012, h / ar - 0.012);
          if (rng() < 0.25) { ctx.fillStyle = rng.pick(roofCols); ctx.fillRect(x + w * b / ac + 0.012, y + h * a / ar + 0.012, 0.02, 0.015); }
        }
      } else if (type === 'pitch') {
        ctx.fillStyle = gardenDeep; ctx.fillRect(x, y, w, h);
        ctx.globalAlpha = 0.3; ctx.fillStyle = accent; rr(x + 0.02, y + 0.02, w - 0.04, h - 0.04, 0.05); ctx.fill(); ctx.globalAlpha = 1;
        ctx.fillStyle = fieldA; ctx.fillRect(x + w * 0.09, y + h * 0.12, w * 0.82, h * 0.76);
        ctx.strokeStyle = deck; ctx.lineWidth = 0.006;
        ctx.strokeRect(x + w * 0.09, y + h * 0.12, w * 0.82, h * 0.76);
        ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.12); ctx.lineTo(x + w / 2, y + h * 0.88); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, Math.min(w, h) * 0.16, 0, TAU); ctx.stroke();
        ctx.strokeRect(x + w * 0.09, y + h * 0.34, w * 0.14, h * 0.32);
        ctx.strokeRect(x + w * 0.77, y + h * 0.34, w * 0.14, h * 0.32);
        for (k = 0; k < 6; k++) tree(x + rng() * w, rng() < 0.5 ? y + 0.03 : y + h - 0.03, rng.range(0.012, 0.02));
      } else { // woodland
        ctx.fillStyle = fieldB; ctx.fillRect(x, y, w, h);
        for (k = 0; k < 54; k++) tree(x + rng() * w, y + rng() * h, rng.range(0.014, 0.027));
      }
      ctx.restore();
      ctx.globalAlpha = 0.35; ctx.strokeStyle = fieldB; ctx.lineWidth = 0.005; rr(x, y, w, h, r); ctx.stroke(); ctx.globalAlpha = 1;
    }

    var cellW = rng.range(0.29, 0.36), cellH = rng.range(0.25, 0.31), gap = 0.046;
    var ox = -rng() * cellW, oy = -rng() * cellH;
    var nx = Math.ceil((ex * 2) / cellW) + 1, ny = Math.ceil((ey * 2) / cellH) + 1;
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var px0 = -ex + ox + i * cellW, py0 = -ey + oy + j * cellH;
      // occasional merged double parcel for variety
      drawParcel(nextType(), px0 + gap / 2, py0 + gap / 2, cellW - gap, cellH - gap);
    }
    // street centre dashes on the service-road grid
    ctx.globalAlpha = 0.4; ctx.strokeStyle = deck; ctx.lineWidth = 0.004; ctx.setLineDash([0.024, 0.02]);
    for (i = 0; i <= nx; i++) { ctx.beginPath(); ctx.moveTo(-ex + ox + i * cellW, -ey); ctx.lineTo(-ex + ox + i * cellW, ey); ctx.stroke(); }
    for (j = 0; j <= ny; j++) { ctx.beginPath(); ctx.moveTo(-ex, -ey + oy + j * cellH); ctx.lineTo(ex, -ey + oy + j * cellH); ctx.stroke(); }
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    // scattered street trees
    var nTrees = Math.round(90 * ex * ey);
    for (i = 0; i < nTrees; i++) tree(rng.range(-ex, ex), rng.range(-ey, ey), rng.range(0.011, 0.024));
    if (season === 'Winter') { ctx.globalAlpha = 0.13; ctx.fillStyle = deck; ctx.fillRect(-ex, -ey, ex * 2, ey * 2); ctx.globalAlpha = 1; }
    if (season === 'Autumn') { ctx.globalAlpha = 0.06; ctx.fillStyle = accent; ctx.fillRect(-ex, -ey, ex * 2, ey * 2); ctx.globalAlpha = 1; }

    /* ---------- carriageway system ---------- */
    var roads = [];
    function road(pts, w, z, opts) {
      opts = opts || {};
      roads.push({ pts: pts, w: w, z: z, lanes: opts.lanes == null ? 2 : opts.lanes,
                   merge: !!opts.merge, closed: !!opts.closed, veh: opts.veh == null ? 3 : opts.veh });
    }
    function dual(pts, z, veh, merge) { // merge: an end joins another carriageway in-frame
      road(offsetPts(pts, 0.064), 0.09, z, { veh: veh == null ? 4 : veh, merge: !!merge });
      road(offsetPts(pts, -0.064), 0.09, z, { veh: veh == null ? 4 : veh, merge: !!merge });
    }
    function ramp(pts, z) { road(pts, 0.058, z, { lanes: 1, merge: true, veh: 1 }); }
    function T(pts) { return pts.map(function (p) { return [cx0 + flipX * p[0], cy0 + flipY * p[1]]; }); }
    function rot90(pts, k) {
      return pts.map(function (p) {
        var x = p[0], y = p[1];
        for (var q = 0; q < k; q++) { var t = x; x = -y; y = t; }
        return [x, y];
      });
    }
    var river = null;

    if (fam.id === 'cloverleaf') {
      dual(T(segPts([-E, 0], [E, 0], 8)), 2);
      dual(T(segPts([0, -E], [0, E], 8)), 3);
      var loop = [[0.1, 0.064], [0.34, 0.064], [0.64, 0.11], [0.76, 0.37], [0.63, 0.64], [0.34, 0.73], [0.12, 0.57], [0.064, 0.34], [0.064, 0.12]];
      for (var q1 = 0; q1 < 4; q1++) ramp(T(catmull(rot90(loop, q1), 7)), 1);
    } else if (fam.id === 'four-way-stack') {
      dual(T(segPts([-E, 0], [E, 0], 8)), 2);
      dual(T(segPts([0, -E], [0, E], 8)), 3);
      var dir = [[0.064, 0.66], [0.064, 0.44], [0.2, 0.3], [0.42, 0.17], [0.64, 0.064], [0.86, 0.064]];
      for (var q2 = 0; q2 < 4; q2++) ramp(T(catmull(rot90(dir, q2), 8)), 4);
      var dir2 = [[-0.064, -0.6], [-0.064, -0.4], [-0.24, -0.26], [-0.46, -0.14], [-0.68, -0.064], [-0.9, -0.064]];
      ramp(T(catmull(dir2, 8)), 1); ramp(T(catmull(rot90(dir2, 2), 8)), 1);
    } else if (fam.id === 'turbine') {
      dual(T(segPts([-E, 0], [E, 0], 8)), 2);
      dual(T(segPts([0, -E], [0, E], 8)), 3);
      var turb = [[0.064, 0.95], [0.064, 0.7], [0.3, 0.58], [0.58, 0.4], [0.74, 0.16], [0.95, 0.064], [1.2, 0.064]];
      for (var q3 = 0; q3 < 4; q3++) ramp(T(catmull(rot90(turb, q3), 8)), q3 % 2 ? 4 : 1);
    } else if (fam.id === 'trumpet-junction') {
      dual(T(segPts([-E, 0.22], [E, 0.22], 8)), 2);
      dual(T(segPts([0.08, -E], [0.08, 0.22], 10)), 1, 3, true);
      var tloop = [[-0.3, 0.284], [-0.05, 0.284], [0.16, 0.34], [0.24, 0.52], [0.12, 0.68], [-0.08, 0.66], [-0.16, 0.5], [-0.1, 0.34], [0.016, 0.1], [0.016, -0.15]];
      ramp(T(catmull(tloop, 7)), 3);
      ramp(T(catmull([[0.144, -0.5], [0.144, -0.2], [0.3, 0.02], [0.55, 0.16], [0.85, 0.156], [1.15, 0.156]], 8)), 3);
      ramp(T(catmull([[-0.7, 0.156], [-0.4, 0.156], [-0.16, 0.06], [0.0, -0.16], [0.016, -0.45], [0.016, -0.8]], 8)), 1);
    } else if (fam.id === 'braided-weave') {
      dual(T(bezPts([-E, -0.3], [-0.4, -0.12], [0.4, -0.42], [E, -0.2], 40)), 2);
      dual(T(bezPts([-E, 0.34], [-0.4, 0.16], [0.4, 0.46], [E, 0.26], 40)), 2);
      ramp(T(catmull([[-0.75, -0.2], [-0.45, -0.14], [-0.2, 0.08], [0.05, 0.3], [0.4, 0.36]], 8)), 3);
      ramp(T(catmull([[0.75, 0.3], [0.45, 0.34], [0.2, 0.1], [-0.05, -0.16], [-0.4, -0.26]], 8)), 1);
      ramp(T(catmull([[-0.15, -0.24], [0.1, -0.2], [0.32, 0.02], [0.55, 0.28], [0.85, 0.3]], 8)), 3);
      road(T(bezPts([0.18, -E], [0.1, -0.3], [0.3, 0.3], [0.22, E], 32)), 0.062, 4, { lanes: 2, veh: 2 });
    } else if (fam.id === 'diagonal-sweep') {
      dual(T(bezPts([-0.25, -E], [0.05, -0.45], [0.42, 0.25], [0.72, E], 44)), 3, 5);
      ramp(T(bezPts([-E, -0.52], [-0.2, -0.5], [0.24, -0.3], [0.44, 0.18], 36)), 2);
      ramp(T(catmull([[0.95, -E], [0.8, -0.55], [0.62, -0.12], [0.58, 0.35], [0.66, 0.8]], 9)), 4);
      ramp(T(catmull([[-0.12, -0.62], [0.12, -0.5], [0.34, -0.2], [0.44, 0.22], [0.5, 0.7]], 9)), 1);
      road(T(segPts([-E, -0.58], [E, -0.58], 8)), 0.07, 1, { lanes: 2, veh: 2 });
    } else if (fam.id === 'ring-road') {
      road(T(arcPts(0, 0, 0.54, 0, TAU, 72)), 0.095, 3, { lanes: 2, veh: 6, closed: true });
      road(T(arcPts(0, 0, 0.415, 0, TAU, 64)), 0.05, 2, { lanes: 1, veh: 2, closed: true });
      [0.35, 2.2, 3.6, 5.3].forEach(function (a, idx) {
        var p0 = [Math.cos(a) * 0.56, Math.sin(a) * 0.56], p1 = [Math.cos(a) * E, Math.sin(a) * E];
        dual(T(segPts(p0, p1, 10)), idx % 2 ? 1 : 4, 3, true);
      });
    } else if (fam.id === 'dual-carriageway') {
      dual(T(catmull([[-E, 0.42], [-0.55, 0.18], [-0.1, -0.08], [0.4, -0.3], [E, -0.44]], 12)), 2, 5);
      road(T(bezPts([-0.42, -E], [-0.36, -0.3], [-0.5, 0.3], [-0.44, E], 32)), 0.06, 4, { lanes: 2, veh: 2 });
      road(T(bezPts([0.46, -E], [0.4, -0.3], [0.56, 0.3], [0.5, E], 32)), 0.06, 4, { lanes: 2, veh: 2 });
      ramp(T(catmull([[-0.44, 0.42], [-0.3, 0.3], [-0.08, 0.12], [0.16, -0.06], [0.42, -0.24]], 8)), 3);
      ramp(T(catmull([[0.5, -0.52], [0.34, -0.42], [0.08, -0.26], [-0.2, -0.08], [-0.44, 0.04]], 8)), 1);
    } else if (fam.id === 'bypass-curve') {
      dual(T(arcPts(0.15, 1.05, 1.28, -PI * 0.86, -PI * 0.14, 56)), 3, 5);
      road(T(segPts([-E, 0.34], [E, 0.34], 8)), 0.062, 1, { lanes: 2, veh: 2 });
      ramp(T(catmull([[-0.72, 0.32], [-0.54, 0.14], [-0.4, -0.04], [-0.3, -0.15]], 8)), 4);
      ramp(T(catmull([[0.78, 0.32], [0.66, 0.12], [0.58, -0.05], [0.55, -0.17]], 8)), 4);
      ramp(T(catmull([[-0.05, -0.21], [0.0, -0.02], [0.05, 0.16], [0.08, 0.34]], 8)), 2);
    } else if (fam.id === 'spaghetti-corner') {
      dual(T(bezPts([-0.3, -E], [0.1, -0.5], [0.5, 0.2], [0.78, E], 44)), 3, 5);
      dual(T(bezPts([E, -0.72], [0.45, -0.55], [0.3, -0.05], [0.42, E], 44)), 2, 4);
      ramp(T(catmull([[0.2, -E], [0.34, -0.6], [0.6, -0.3], [0.92, -0.18], [E, -0.16]], 9)), 5);
      ramp(T(catmull([[-E, -0.62], [-0.3, -0.6], [0.25, -0.42], [0.62, -0.05], [0.8, 0.45], [0.86, E]], 9)), 1);
      ramp(T(catmull([[0.05, -E], [0.22, -0.55], [0.48, -0.22], [0.66, 0.2], [0.69, 0.62]], 9)), 4);
      road(T(segPts([-E, -0.66], [E, -0.66], 8)), 0.068, 1, { lanes: 2, veh: 2 });
    } else if (fam.id === 'river-crossing') {
      river = T(catmull([[-0.55, -E], [-0.38, -0.5], [-0.52, 0], [-0.36, 0.5], [-0.48, E]], 12));
      dual(T(bezPts([-E, -0.12], [-0.4, -0.05], [0.4, 0.12], [E, 0.05], 40)), 4, 5);
      dual(T(segPts([0.34, -E], [0.34, E], 8)), 2, 4);
      ramp(T(catmull([[0.28, -0.55], [0.3, -0.3], [0.45, -0.08], [0.7, 0.02], [1.0, 0.03]], 8)), 3);
      ramp(T(catmull([[0.4, 0.62], [0.42, 0.36], [0.58, 0.16], [0.85, 0.08]], 8)), 1);
      var loop2 = [[0.05, 0.03], [0.24, 0.05], [0.36, 0.2], [0.3, 0.38], [0.14, 0.42], [0.05, 0.3], [0.05, 0.05]];
      ramp(T(catmull(loop2, 7)), 3);
    } else { // estate-loop
      dual(T(segPts([-E, -0.395], [E, -0.395], 8)), 3, 5);
      var loopPts = [];
      for (i = 0; i <= 64; i++) { var a2 = i / 64 * TAU; loopPts.push([Math.cos(a2) * 0.56, 0.2 + Math.sin(a2) * 0.34]); }
      road(T(loopPts), 0.062, 2, { lanes: 2, veh: 3, closed: true });
      ramp(T(catmull([[-0.62, -0.331], [-0.58, -0.18], [-0.55, -0.02], [-0.541, 0.112]], 8)), 4);
      ramp(T(catmull([[0.66, -0.459], [0.6, -0.3], [0.56, -0.12], [0.541, 0.112]], 8)), 1);
      // cul-de-sac spurs off the distributor loop, ending in turning bulbs
      [[-0.56, 0.2, -0.88, 0.2], [0.56, 0.2, 0.88, 0.2], [-0.28, 0.5, -0.34, 0.82], [0.3, 0.5, 0.38, 0.82], [0, 0.54, 0, 0.86]].forEach(function (sp) {
        road(T(segPts([sp[0], sp[1]], [sp[2], sp[3]], 6)), 0.046, 1, { lanes: 1, veh: 0, merge: true });
        ctx.globalAlpha = 0.2; ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(cx0 + flipX * sp[2] + 0.01, cy0 + flipY * sp[3] + 0.014, 0.052, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = deck;
        ctx.beginPath(); ctx.arc(cx0 + flipX * sp[2], cy0 + flipY * sp[3], 0.052, 0, TAU); ctx.fill();
      });
    }

    /* river under the bridges, over the parcels */
    if (river) {
      function strokeRiver(w, col, alpha, dash) {
        ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
        ctx.beginPath(); river.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); }); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
      }
      strokeRiver(0.21, soilDeep, 1);
      strokeRiver(0.175, accent, 1);
      strokeRiver(0.05, mixHex(accent, deck, 0.45), 0.8, [0.09, 0.07]);
    }

    /* ---------- draw carriageways in level order ---------- */
    function strokePath(pts, w, col, alpha, dash, shift, closed) {
      ctx.globalAlpha = alpha; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []);
      ctx.beginPath();
      pts.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0] + (shift ? shift[0] : 0), p[1] + (shift ? shift[1] : 0)); });
      if (closed) ctx.closePath();
      ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // Merge construction (user fix, 16 Dec 2026): a ramp is drawn full-width in the
    // same deck fill as every carriageway, as ONE stroke, so its round cap sits
    // buried inside the road it joins and the merge reads as one continuous road —
    // no pointed tapered tip, no seam, no end cap. (The first version tapered ramps
    // to 34% width in a darker fill, stroked segment by segment: pointed tongues
    // lying across the carriageway, and shadow alpha stacking at every segment joint
    // into dotted blobs.) Shadows are single filled ribbons whose width narrows
    // below deck width near the ends, so the shadow slips under the deck at a merge
    // instead of outlining the cap; edge lines are trimmed back from both ends so
    // they terminate cleanly before the merge zone.
    function trimPts(pts, d0, d1) { // sub-polyline between arc-length distances d0..len-d1
      var total = pathLen(pts), out = [], acc = 0, i, l, t;
      if (total <= d0 + d1 + 0.02) return pts;
      for (i = 1; i < pts.length; i++) {
        l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        var a0 = acc, a1 = acc + l; acc = a1;
        if (a1 < d0 || a0 > total - d1) continue;
        var s0 = Math.max(a0, d0), s1 = Math.min(a1, total - d1);
        if (!out.length) { t = l ? (s0 - a0) / l : 0; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); }
        t = l ? (s1 - a0) / l : 0; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]);
      }
      return out.length > 1 ? out : pts;
    }
    function shadowRibbon(rd, wMul, alpha, shift) {
      var pts = rd.pts, n = pts.length, total = pathLen(pts), acc = 0, left = [], right = [], i;
      for (i = 0; i < n; i++) {
        if (i) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        var e = clamp(Math.min(acc, total - acc) / 0.14, 0, 1); e = e * e * (3 - 2 * e);
        var half = rd.w * (0.3 + (wMul / 2 - 0.3) * e);
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
        left.push([pts[i][0] - dy / l * half + shift[0] * e, pts[i][1] + dx / l * half + shift[1] * e]);
        right.push([pts[i][0] + dy / l * half + shift[0] * e, pts[i][1] - dx / l * half + shift[1] * e]);
      }
      ctx.globalAlpha = alpha; ctx.fillStyle = ink; ctx.beginPath();
      left.forEach(function (p, q) { ctx[q ? 'lineTo' : 'moveTo'](p[0], p[1]); });
      for (i = n - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
      ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    }
    var vehCols = [accent, ink, fieldB, mixHex(accent, ink, 0.4), fieldA];
    var firstVeh = true;
    function drawVehicles(rd) {
      var n = Math.round(rd.veh * (rush ? 4 : 1) * rng.range(0.7, 1.3));
      for (var k = 0; k < n; k++) {
        var f = rng.range(0.04, 0.96);
        if (rd.merge && (f < 0.14 || f > 0.86)) continue;
        var at = pointAt(rd.pts, f);
        if (Math.abs(at.x) > ex || Math.abs(at.y) > ey) continue;
        var laneOff = rd.lanes > 1 ? (rng() < 0.5 ? -1 : 1) * rd.w * 0.24 : rng.range(-0.08, 0.08) * rd.w;
        var vx = at.x - Math.sin(at.ang) * laneOff, vy = at.y + Math.cos(at.ang) * laneOff;
        var truck = rng() < 0.22, vl = truck ? 0.052 : 0.033, vw = truck ? 0.017 : 0.0145;
        ctx.save(); ctx.translate(vx, vy); ctx.rotate(at.ang);
        ctx.globalAlpha = 0.3; ctx.fillStyle = ink; ctx.fillRect(-vl / 2 + 0.006, -vw / 2 + 0.008, vl, vw);
        ctx.globalAlpha = 1; ctx.fillStyle = firstVeh ? accent : rng.pick(vehCols); firstVeh = false;
        rr(-vl / 2, -vw / 2, vl, vw, vw * 0.32); ctx.fill();
        ctx.globalAlpha = 0.85; ctx.fillStyle = deck;
        ctx.fillRect(vl * 0.08, -vw * 0.36, vl * 0.2, vw * 0.72);
        if (truck) { ctx.globalAlpha = 0.5; ctx.fillStyle = ink; ctx.fillRect(-vl * 0.08, -vw / 2, 0.004, vw); }
        ctx.globalAlpha = 1; ctx.restore();
        counts.vehicles++;
      }
    }
    roads.sort(function (a, b) { return a.z - b.z; });
    roads.forEach(function (rd) {
      var sh1 = [0.01 + rd.z * 0.006, 0.015 + rd.z * 0.009];
      if (rd.merge) {
        shadowRibbon(rd, 1.14, 0.09, [sh1[0] * 1.9, sh1[1] * 1.9]);
        shadowRibbon(rd, 1.03, 0.2, sh1);
      } else {
        strokePath(rd.pts, rd.w * 1.14, ink, 0.09, null, [sh1[0] * 1.9, sh1[1] * 1.9], rd.closed);
        strokePath(rd.pts, rd.w * 1.03, ink, 0.2, null, sh1, rd.closed);
      }
      strokePath(rd.pts, rd.w, deck, 1, null, null, rd.closed);
      // edge lines (trimmed back from a ramp's merge zones)
      var eo = rd.w / 2 - 0.007;
      var ePts = rd.merge ? trimPts(rd.pts, 0.11, 0.11) : rd.pts;
      strokePath(offsetPts(ePts, eo, rd.closed), 0.0045, fieldA, 0.55, null, null, rd.closed);
      strokePath(offsetPts(ePts, -eo, rd.closed), 0.0045, fieldA, 0.55, null, null, rd.closed);
      // dashed lane markings following the curve
      if (rd.lanes > 1) strokePath(rd.pts, 0.0055, dashCol, 0.85, [0.034, 0.028], null, rd.closed);
      drawVehicles(rd);
    });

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

    var suburb = counts.homes + ' Homes · ' + counts.trees + ' Trees · ' + counts.vehicles + ' Vehicles';
    return {
      pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), ground: soil,
      traitList: [
        { name: 'Family', value: fam.name },
        { name: 'Palette', value: paletteName },
        { name: 'Season', value: season + (rush ? ' · Rush Hour' : '') },
        { name: 'Suburb', value: suburb }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['suburban'] = {
    id: 'suburban', name: 'SUBURBAN',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: render
  };
})();
