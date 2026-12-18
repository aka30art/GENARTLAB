// MONOLITA — museum-gallery neo-Bauhaus monolith poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 5 of 8 spun out of KAPSULA's Monolith Blocks family (KAPSULA, TOTEMA, RONDA, SERPENTA and
// SPANDRA are unchanged). Pure flat screenprint geometry on Canvas 2D: heavy monolith slabs snapped to integer
// pixels with selectively rounded, pill, quarter-round or chamfered corners, separated by razor-uniform channels
// (1.5–2.4% of the short edge) or tight masonry reveals, punched oculi, pill slots and arch cutouts, knockout
// reveals where slabs cross, and fault-sliced strata. No gradients, blur, shadows, 3D shading or text.
// 18 Dec 2026 full-canvas retrofit: the composition bleeds edge to edge — seeded Bauhaus sky fields and segmented
// masonry plinths carry variation to every edge; the printer's colour key (every palette colour) overlays the
// artwork bottom-right and a +/-2-level mono print grain is applied.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Slab Grid [slab-grid]               Stepped Ziggurat [stepped-ziggurat]   Cantilever Towers [cantilever-towers]
//   Notched Gates [notched-gates]       Cutout Stelae [cutout-stelae]         Bento Vault [bento-vault]
//   Split Obelisk [split-obelisk]
//   Skybridge Slab [skybridge-slab]   Obelisk Triad [obelisk-triad]
//   Stair Citadel [stair-citadel]   Split-Seam Twins [split-seam-twins]
//   Terraced Amphitheatre [terraced-amphitheatre]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Massing (real seeded parameters, e.g. "11 Slabs · 5×7 Module Grid · Hairline Channels · Selective Radii").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'slab-grid', name: 'Slab Grid', w: 5 },
    { id: 'stepped-ziggurat', name: 'Stepped Ziggurat', w: 5 },
    { id: 'cantilever-towers', name: 'Cantilever Towers', w: 5 },
    { id: 'notched-gates', name: 'Notched Gates', w: 5 },
    { id: 'cutout-stelae', name: 'Cutout Stelae', w: 5 },
    { id: 'bento-vault', name: 'Bento Vault', w: 5 },
    { id: 'split-obelisk', name: 'Split Obelisk', w: 5 },
    { id: 'skybridge-slab', name: 'Skybridge Slab', w: 5 },
    { id: 'obelisk-triad', name: 'Obelisk Triad', w: 5 },
    { id: 'stair-citadel', name: 'Stair Citadel', w: 5 },
    { id: 'split-seam-twins', name: 'Split-Seam Twins', w: 5 },
    { id: 'terraced-amphitheatre', name: 'Terraced Amphitheatre', w: 5 }
  ];
  var TAU = Math.PI * 2, HP = Math.PI / 2, PI = Math.PI;

  function weighted(rng, list) {
    var tot = 0, i;
    for (i = 0; i < list.length; i++) tot += list[i].w;
    var r = rng() * tot;
    for (i = 0; i < list.length; i++) { r -= list[i].w; if (r <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function pickA(rng, a) { return a[Math.min(a.length - 1, Math.floor(rng() * a.length))]; }
  function hexRgb(h) {
    h = String(h).replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function lum(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function cdist(a, b) {
    var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
    return Math.sqrt(0.3 * dr * dr + 0.59 * dg * dg + 0.11 * db * db);
  }
  function uniqCols(palette) {
    var seen = {}, cols = [];
    palette.forEach(function (h) {
      var c = hexRgb(h), key = c.join(',');
      if (seen[key]) return; seen[key] = 1;
      cols.push({ hex: '#' + c.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), rgb: c, l: lum(c) });
    });
    return cols;
  }

  /* ---------- colour roles ---------- */
  function makeColours(palette, rng, ground, chromaHex) {
    var cols = uniqCols(palette);
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; });
    var G = ground === 'obsidian' ? byL[0] : ground === 'chroma' ? (cols.filter(function (c) { return c.hex === chromaHex; })[0] || byL[byL.length - 1]) : byL[byL.length - 1];
    var inks = cols.filter(function (c) { return c !== G; });
    if (!inks.length) inks = [G];
    var K = inks.slice().sort(function (a, b) { return cdist(b.rgb, G.rgb) - cdist(a.rgb, G.rgb); })[0];
    var usage = new Map();
    inks.forEach(function (c) { usage.set(c, 0); });
    usage.set(G, 0);
    function find(h) { for (var i = 0; i < cols.length; i++) if (cols[i].hex === h) return cols[i]; return null; }
    function pick(excl, opts) {
      opts = opts || {};
      var ex = (excl || []).map(function (e) { return typeof e === 'string' ? find(e) : e; }).filter(Boolean);
      var pool = (opts.allowGround ? inks.concat([G]) : inks).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.concat([G]).filter(function (c) { return ex.indexOf(c) < 0; });
      if (!pool.length) pool = inks.slice();
      var best = null, bs = -1e9;
      pool.forEach(function (c) {
        var md = 255;
        ex.forEach(function (e) { md = Math.min(md, cdist(c.rgb, e.rgb)); });
        var s = Math.min(md, 70) / 70 * 2.2 - usage.get(c) * 0.55 + rng() * 0.9;
        if (s > bs) { bs = s; best = c; }
      });
      usage.set(best, usage.get(best) + 1);
      return best.hex;
    }
    // ink sequence ordered by hue then luminance (for rainbow fan bands)
    function hue(c) {
      var r = c.rgb[0] / 255, g = c.rgb[1] / 255, b = c.rgb[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
      if (d < 0.06) return 7 + c.l / 255;
      var h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return h;
    }
    var spectrum = cols.slice().sort(function (a, b) { return hue(a) - hue(b); }).map(function (c) { return c.hex; });
    return { cols: cols, G: G.hex, inks: inks, K: K.hex, pick: pick, spectrum: spectrum, dark: byL[0].hex, light: byL[byL.length - 1].hex, dist: function (a, b) { return cdist(hexRgb(a), hexRgb(b)); } };
  }
  function chromaCandidate(palette) {
    var cols = uniqCols(palette);
    if (cols.length < 3) return null;
    var byL = cols.slice().sort(function (a, b) { return a.l - b.l; }), best = null, bv = 0;
    cols.forEach(function (c) {
      if (c === byL[0] || c === byL[byL.length - 1] || c.l < 55 || c.l > 225) return;
      var mx = Math.max.apply(null, c.rgb), mi = Math.min.apply(null, c.rgb), viv = mx ? (mx - mi) / mx * (mx / 255) : 0;
      var far = cols.filter(function (o) { return o !== c && cdist(o.rgb, c.rgb) >= 60; }).length;
      if (viv >= 0.45 && far >= 2 && viv > bv) { bv = viv; best = c; }
    });
    return best ? best.hex : null;
  }

  /* ---------- flat monolith geometry ---------- */
  function Prim(ctx) {
    var g = { ctx: ctx, bg: '#000000' };
    // rounded / chamfered rectangle sub-path. Corner values [tl, tr, br, bl]: > 0 round radius, < 0 chamfer, 0 square.
    // A lone rounded corner (both neighbours square) may reach the full short side (quarter-round); otherwise half.
    g.path = function (x, y, w, h, rr) {
      var r = Array.isArray(rr) ? rr : [rr || 0, rr || 0, rr || 0, rr || 0], mn = Math.min(w, h);
      function cl(i) {
        var v = r[i] || 0, lim = (!r[(i + 1) % 4] && !r[(i + 3) % 4]) ? mn : mn / 2;
        return v > 0 ? Math.min(v, lim) : v < 0 ? -Math.min(-v, lim) : 0;
      }
      var a = cl(0), b = cl(1), c = cl(2), d = cl(3), A = Math.abs(a), Bb = Math.abs(b), Cc = Math.abs(c), D = Math.abs(d);
      ctx.moveTo(x + A, y); ctx.lineTo(x + w - Bb, y);
      if (b > 0) ctx.arc(x + w - b, y + b, b, -HP, 0); else ctx.lineTo(x + w, y + Bb);
      ctx.lineTo(x + w, y + h - Cc);
      if (c > 0) ctx.arc(x + w - c, y + h - c, c, 0, HP); else ctx.lineTo(x + w - Cc, y + h);
      ctx.lineTo(x + D, y + h);
      if (d > 0) ctx.arc(x + d, y + h - d, d, HP, PI); else ctx.lineTo(x, y + h - D);
      ctx.lineTo(x, y + A);
      if (a > 0) ctx.arc(x + a, y + a, a, PI, PI * 1.5);
      ctx.closePath();
    };
    function snap(x, y, w, h) { var X = Math.round(x), Y = Math.round(y); return [X, Y, Math.round(x + w) - X, Math.round(y + h) - Y]; }
    g.rect = function (x, y, w, h, c) { var s = snap(x, y, w, h); if (s[2] <= 0 || s[3] <= 0) return; ctx.fillStyle = c; ctx.fillRect(s[0], s[1], s[2], s[3]); };
    g.slab = function (x, y, w, h, rr, c) {
      var s = snap(x, y, w, h); if (s[2] <= 0 || s[3] <= 0) return;
      ctx.fillStyle = c; ctx.beginPath(); g.path(s[0], s[1], s[2], s[3], rr || 0); ctx.fill();
    };
    // knockout halo: the slab grown by pad in the composition's channel colour, so later slabs get a crisp reveal
    g.ko = function (x, y, w, h, rr, pad, c) {
      var r = Array.isArray(rr) ? rr : [rr || 0, rr || 0, rr || 0, rr || 0];
      g.slab(x - pad, y - pad, w + 2 * pad, h + 2 * pad, r.map(function (v) { return v > 0 ? v + pad : v < 0 ? v - pad * 0.41 : 0; }), c || g.bg);
    };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.clipSlab = function (x, y, w, h, rr) { var s = snap(x, y, w, h); ctx.save(); ctx.beginPath(); g.path(s[0], s[1], s[2], s[3], rr || 0); ctx.clip(); };
    g.unclip = function () { ctx.restore(); };
    return g;
  }
  // 90° frame so a standing composition can recline on wide ratios: local (u, v) -> canvas (B.x + B.w - v, B.y + u)
  function frame(g, B, rot) {
    if (!rot) return { x: B.x, y: B.y, w: B.w, h: B.h, end: function () {} };
    g.ctx.save(); g.ctx.translate(B.x + B.w, B.y); g.ctx.rotate(HP);
    return { x: 0, y: 0, w: B.h, h: B.w, end: function () { g.ctx.restore(); } };
  }
  var STYLES = ['Selective Radii', 'Pill Ends', 'Quarter-Rounded', 'Chamfered'];
  function corners(style, w, h, R, rng) {
    var m = Math.min(w, h) / 2, r, k, e;
    if (style === 'Pill Ends' && Math.max(w, h) / Math.min(w, h) < 1.45) style = 'Selective Radii';
    if (style === 'Selective Radii') { r = [0, 1, 2, 3].map(function () { return rng() < 0.55 ? R : 0; }); if (!(r[0] || r[1] || r[2] || r[3])) r[rng.int(0, 3)] = R; }
    else if (style === 'Pill Ends') {
      e = rng.int(0, 2);
      r = w >= h ? [e !== 2 ? m : 0, e !== 1 ? m : 0, e !== 1 ? m : 0, e !== 2 ? m : 0] : [e !== 2 ? m : 0, e !== 2 ? m : 0, e !== 1 ? m : 0, e !== 1 ? m : 0];
    } else if (style === 'Quarter-Rounded') { r = [0, 0, 0, 0]; k = rng.int(0, 3); r[k] = Math.min(w, h) * rng.range(0.55, 0.95); }
    else if (style === 'Chamfered') { r = [0, 1, 2, 3].map(function () { return rng() < 0.6 ? -R * 0.8 : 0; }); if (!(r[0] || r[1] || r[2] || r[3])) r[rng.int(0, 3)] = -R * 0.8; }
    else r = [0, 0, 0, 0];
    return r;
  }
  function inset(lo, hi, a0, a1) { return [a0 + lo, a1 - a0 - lo - hi]; }

  /* ---------- integer module grid filling the panel exactly ---------- */
  function gridIn(B, n) {
    var land = B.w >= B.h, rows, cols, i;
    if (land) { rows = n; cols = Math.max(1, Math.round(B.w / (B.h / n))); } else { cols = n; rows = Math.max(1, Math.round(B.h / (B.w / n))); }
    var xs = [], ys = [];
    for (i = 0; i <= cols; i++) xs.push(Math.round(B.x + i * B.w / cols));
    for (i = 0; i <= rows; i++) ys.push(Math.round(B.y + i * B.h / rows));
    return { cols: cols, rows: rows, xs: xs, ys: ys, u: Math.min(B.w / cols, B.h / rows) };
  }

  /* ---------- full-bleed field + plinth (18 Dec 2026 retrofit) ----------
     Monument families stand on a sky field that bleeds to every edge: a seeded
     Bauhaus backdrop (vertical slab, top-cropped disc, or stepped skyline blocks)
     in a second ink behind the monument, and a segmented two-tone plinth whose
     masonry blocks run the full width to the bottom edge. */
  function skyField(g, C, rng, B, sky) {
    g.rect(B.x, B.y, B.w, B.h, sky);
    var tone = C.pick([sky]), tone2 = C.pick([sky, tone]), mode = pickA(rng, ['Slab', 'Disc', 'Steps']), mn = Math.min(B.w, B.h);
    var left = rng() < 0.5;
    if (mode === 'Slab') {
      var w = B.w * rng.range(0.3, 0.52);
      g.rect(left ? B.x : B.x + B.w - w, B.y, w, B.h, tone);
    } else if (mode === 'Disc') {
      var r = mn * rng.range(0.2, 0.3);
      g.disc(B.x + B.w * (left ? rng.range(0.18, 0.4) : rng.range(0.6, 0.82)), B.y + r * rng.range(0.25, 0.5), r, tone);
    } else {
      var w1 = B.w * rng.range(0.42, 0.68);
      g.rect(left ? B.x : B.x + B.w - w1, B.y, w1, B.h * rng.range(0.34, 0.55), tone);
    }
    // counterweight block on the opposite side, lower half: the field is a
    // composed two-sided colour balance, so both side edges carry variation
    var w2 = B.w * rng.range(0.24, 0.42), y2 = B.y + B.h * rng.range(0.46, 0.62);
    g.rect(left ? B.x + B.w - w2 : B.x, y2, w2, B.y + B.h - y2, tone2);
    return tone;
  }
  function plinth(g, C, rng, x, y, w, h, Pl, sky, ch, avoid) {
    var alt = C.pick([Pl, sky, avoid]), n = rng.int(3, 6), wts = [], tot = 0, i, cx = x;
    for (i = 0; i < n; i++) { wts.push(rng.range(0.6, 1.5)); tot += wts[i]; }
    g.rect(x, y, w, h, sky);
    for (i = 0; i < n; i++) {
      var sw = i === n - 1 ? x + w - cx : Math.round(w * wts[i] / tot);
      var col = i % 2 ? alt : Pl;
      if ((i === 0 || i === n - 1) && col === avoid) col = col === Pl ? alt : Pl;
      g.rect(cx + (i ? ch / 2 : 0), y, sw - (i ? ch / 2 : 0) - (i < n - 1 ? ch / 2 : 0), h, col);
      cx += sw;
    }
  }

  /* ================= families ================= */

  // 1. Slab Grid — Müller-Brockmann module grid split BSP-style into heavy monolith slabs with uniform channels
  function famSlabGrid(g, C, rng, B, S, K) {
    var GG = gridIn(B, rng.int(4, 6)), lo = K.lo, hi = K.hi, ch = K.ch, bg = g.bg, leaves = [], maxD = rng.int(4, 6), i;
    g.rect(B.x, B.y, B.w, B.h, bg);
    function split(c0, r0, c1, r1, d) {
      var cw = c1 - c0, rh = r1 - r0;
      var stop = (cw < 2 && rh < 2) || d >= maxD || (d >= 2 && rng() < 0.1 + d * 0.07) || (cw * rh <= 2 && rng() < 0.45);
      if (stop) { leaves.push({ c0: c0, r0: r0, c1: c1, r1: r1 }); return; }
      var vert = cw < 2 ? false : rh < 2 ? true : cw > rh ? rng() < 0.8 : cw < rh ? rng() < 0.2 : rng() < 0.5;
      var n = vert ? cw : rh, phi = rng() < 0.5 ? 0.382 : 0.618;
      var k = Math.max(1, Math.min(n - 1, Math.round(n * (rng() < 0.6 ? phi : rng.range(0.2, 0.8)))));
      if (vert) { split(c0, r0, c0 + k, r1, d + 1); split(c0 + k, r0, c1, r1, d + 1); }
      else { split(c0, r0, c1, r0 + k, d + 1); split(c0, r0 + k, c1, r1, d + 1); }
    }
    split(0, 0, GG.cols, GG.rows, 0);
    var style = pickA(rng, STYLES), R = Math.round(GG.u * rng.range(0.3, 0.55));
    function adj(a, b) {
      return ((a.c1 === b.c0 || b.c1 === a.c0) && a.r0 < b.r1 && b.r0 < a.r1) || ((a.r1 === b.r0 || b.r1 === a.r0) && a.c0 < b.c1 && b.c0 < a.c1);
    }
    leaves.forEach(function (L, li) {
      var nb = [bg]; for (var j = 0; j < li; j++) if (adj(L, leaves[j])) nb.push(leaves[j].col);
      L.col = C.pick(nb);
      var hx = inset(lo, hi, GG.xs[L.c0], GG.xs[L.c1]), vy = inset(lo, hi, GG.ys[L.r0], GG.ys[L.r1]);
      L.x = hx[0]; L.w = hx[1]; L.y = vy[0]; L.h = vy[1];
      L.rr = corners(rng() < 0.75 ? style : pickA(rng, ['Square', 'Selective Radii']), L.w, L.h, R, rng);
      g.slab(L.x, L.y, L.w, L.h, L.rr, L.col);
      L.k = li; L.j = rng();
    });
    var big = leaves.slice().sort(function (a, b) { return (b.w * b.h - a.w * a.h) || (b.j - a.j) || (a.k - b.k); });
    var nAcc = Math.min(big.length, rng.int(1, 3)), acc = [];
    for (i = 0; i < nAcc; i++) {
      var b = big[i], cx = b.x + b.w / 2, cy = b.y + b.h / 2, mm = Math.min(b.w, b.h), lg = Math.max(b.w, b.h), v = b.h > b.w;
      var A = C.pick([b.col], { allowGround: true }), A2 = C.pick([A, b.col]);
      var kind = i === 0 ? (lg / mm < 1.35 ? 'Oculus' : 'Pill Slot') : pickA(rng, ['Arch Window', 'Nested Slab', 'Oculus']);
      if (kind === 'Pill Slot' && lg / mm < 1.35) kind = 'Oculus';
      if (kind === 'Oculus') { g.disc(cx, cy, mm * 0.3, A); g.disc(cx, cy, mm * 0.13, A2); }
      else if (kind === 'Pill Slot') { var pw = lg * 0.56, pt = mm * 0.3; g.slab(cx - (v ? pt : pw) / 2, cy - (v ? pw : pt) / 2, v ? pt : pw, v ? pw : pt, pt / 2, A); g.disc(v ? cx : cx + pw / 2 - pt / 2, v ? cy - pw / 2 + pt / 2 : cy, pt * 0.3, A2); }
      else if (kind === 'Arch Window') { var aw = mm * 0.46, ah = Math.min(b.h * 0.62, aw * 1.7); g.slab(cx - aw / 2, b.y + b.h - ah - Math.max(ch, mm * 0.12), aw, ah, [aw / 2, aw / 2, 0, 0], A); }
      else { var t = Math.max(ch * 1.5, mm * 0.11); g.slab(b.x + t, b.y + t, b.w - 2 * t, b.h - 2 * t, b.rr.map(function (q) { return q > 0 ? Math.max(0, q - t) : q; }), bg); g.slab(b.x + t + ch, b.y + t + ch, b.w - 2 * t - 2 * ch, b.h - 2 * t - 2 * ch, b.rr.map(function (q) { return q > 0 ? Math.max(0, q - t - ch) : q; }), A2); }
      acc.push(kind);
    }
    return leaves.length + ' Slabs · ' + GG.cols + '×' + GG.rows + ' Module Grid · Hairline Channels · ' + style;
  }

  // 2. Stepped Ziggurat — terraced rounded tiers on a heavy plinth rising to a crown disc or keystone
  function famZiggurat(g, C, rng, B, S, K) {
    var ch = K.ch, rv = K.rv, land = B.w > B.h * 1.15, sky = g.bg, i;
    var tone = skyField(g, C, rng, B, sky);
    var T = land ? rng.int(3, 5) : rng.int(4, 6), sym = rng() < 0.65, side = rng() < 0.5 ? 0 : 1;
    var ph = Math.round(B.h * rng.range(0.07, 0.1)), crownH = Math.round(B.h * rng.range(0.2, 0.27));
    var Pl = C.pick([sky]), T1 = C.pick([sky, Pl]), T2 = C.pick([sky, T1]), St = C.pick([T1, T2]), Cr = C.pick([sky, T1]);
    var crownKind = pickA(rng, ['Crown Disc', 'Halo Disc', 'Keystone']), masonry = rng() < 0.6, tierStyle = pickA(rng, ['Rounded', 'Chamfered', 'Quarter']);
    var w0 = B.w * (land ? rng.range(0.7, 0.84) : rng.range(0.88, 0.98)), wt = w0 * rng.range(0.24, 0.36), q = rng.range(0.8, 0.95);
    if (rng() < 0.4 && C.inks.length >= 3) {
      var sr = Math.min(B.w, B.h) * rng.range(0.22, 0.34), Sun = C.pick([sky, Cr]);
      g.disc(side ? B.x + B.w * 0.22 : B.x + B.w * 0.78, B.y + crownH * 0.9, sr, Sun);
    }
    plinth(g, C, rng, B.x, B.y + B.h - ph, B.w, ph, Pl, sky, ch, tone);
    var avail = B.h - ph - crownH, tot = 0, hs = [];
    for (i = 0; i < T; i++) { hs.push(Math.pow(q, i)); tot += hs[i]; }
    var y = B.y + B.h - ph, cx = B.x + B.w / 2, tiers = [], R = Math.round(Math.min(B.w, B.h) * rng.range(0.025, 0.05));
    var edge = side ? B.x + B.w - Math.round(B.w * 0.03) : B.x + Math.round(B.w * 0.03);
    for (i = 0; i < T; i++) {
      var th = Math.round(avail * hs[i] / tot) - ch, tw = Math.round(w0 + (wt - w0) * i / Math.max(1, T - 1));
      var tx = sym ? Math.round(cx - tw / 2) : side ? edge - tw : edge;
      y -= ch + th;
      var col = i % 2 ? T2 : T1, rr = tierStyle === 'Rounded' ? [R, R, 0, 0] : tierStyle === 'Chamfered' ? [-R, -R, 0, 0] : (sym ? [R * 2.2, R * 2.2, 0, 0] : side ? [R * 3, 0, 0, 0] : [0, R * 3, 0, 0]);
      if (i === T - 1 && crownKind === 'Keystone') rr = [R, R, 0, 0];
      g.slab(tx, y, tw, th, rr, col);
      if (masonry && i % 2 === 0) {
        var kb = Math.max(1, Math.round(tw / (th * rng.range(1.7, 2.6))));
        for (var j = 1; j < kb; j++) g.rect(Math.round(tx + tw * j / kb) - (rv >> 1), y, rv, th, sky);
      }
      tiers.push({ x: tx, y: y, w: tw, h: th });
    }
    var top = tiers[T - 1], tcx = top.x + top.w / 2, stair = sym && rng() < 0.5;
    if (stair) {
      var sw = Math.round(top.w * 0.3), sy = top.y, sh = B.y + B.h - ph - sy, step = Math.max(rv * 3, Math.round(tiers[T - 1].h / 3));
      g.ko(tcx - sw / 2, sy, sw, sh + ch, 0, ch, sky); g.rect(tcx - sw / 2, sy, sw, sh, St);
      for (var s2 = sy + step; s2 < sy + sh - rv; s2 += step) g.rect(tcx - sw / 2, s2, sw, rv, sky);
    }
    var space = top.y - ch - B.y;
    if (crownKind === 'Keystone') {
      var kw = top.w * 0.5, kh = Math.min(space, kw * 1.5);
      g.slab(tcx - kw / 2, top.y - ch - kh, kw, kh, [kw / 2, kw / 2, 0, 0], Cr);
      g.disc(tcx, top.y - ch - kh + kw / 2, kw * 0.2, C.pick([Cr]));
    } else {
      var cr = Math.min(space / 2, top.w * 0.6), ccy = top.y - ch - cr;
      g.disc(tcx, ccy, cr, Cr);
      if (crownKind === 'Halo Disc') { g.disc(tcx, ccy, cr - Math.max(ch, cr * 0.18), sky); g.disc(tcx, ccy, cr * 0.5, C.pick([sky, Cr])); }
    }
    return T + ' Tiers · ' + (sym ? 'Symmetric' : 'Terraced') + ' · ' + (masonry ? 'Masonry Reveals' : 'Hairline Channels') + ' · ' + crownKind + (stair ? ' · Stair' : '');
  }

  // 3. Cantilever Towers — vertical piers bridged by cantilevered lintels with hanging counterweights
  function famCantilever(g, C, rng, B, S, K) {
    var ch = K.ch, sky = g.bg, land = B.w > B.h * 1.15, i;
    var tone = skyField(g, C, rng, B, sky);
    var N = land ? rng.int(3, 4) : rng.int(2, 3), ph = Math.round(B.h * rng.range(0.06, 0.09)), base = B.y + B.h - ph;
    var Pl = C.pick([sky]);
    if (rng() < 0.4 && C.inks.length >= 3) g.disc(B.x + B.w * rng.range(0.25, 0.75), B.y + B.h * 0.24, Math.min(B.w, B.h) * rng.range(0.16, 0.26), C.pick([sky, Pl]));
    plinth(g, C, rng, B.x, base, B.w, ph, Pl, sky, ch, tone);
    var pw = [], sum = 0;
    for (i = 0; i < N; i++) { pw.push(Math.round(B.w * rng.range(0.1, 0.16) * (land ? 0.9 : 1.3))); sum += pw[i]; }
    var free = B.w - sum, mg = free * rng.range(0.07, 0.13), gapT = (free - 2 * mg) / (N - 1), xs = [], x = B.x + mg;
    for (i = 0; i < N; i++) { xs.push(Math.round(x)); x += pw[i] + gapT; }
    var topStyle = pickA(rng, ['Pill Tops', 'Quarter Tops', 'Chamfer Tops', 'Square Tops']), same = rng() < 0.45, P0 = C.pick([sky, Pl]), piers = [];
    for (i = 0; i < N; i++) {
      var col = same ? P0 : C.pick([sky, Pl].concat(i ? [piers[i - 1].col] : [])), yt = Math.round(B.y + B.h * rng.range(0.03, 0.34)), w = pw[i];
      var rr = topStyle === 'Pill Tops' ? [w / 2, w / 2, 0, 0] : topStyle === 'Quarter Tops' ? (i % 2 ? [w, 0, 0, 0] : [0, w, 0, 0]) : topStyle === 'Chamfer Tops' ? [-w * 0.3, -w * 0.3, 0, 0] : 0;
      g.slab(xs[i], yt, w, base - ch - yt, rr, col);
      piers.push({ x: xs[i], y: yt, w: w, col: col });
    }
    var lt = Math.round(Math.min(B.w, B.h) * rng.range(0.05, 0.08)), nL = 0, nC = 0, Lc = C.pick([sky, P0]), endStyle = rng() < 0.5;
    for (i = 0; i < N - 1; i++) {
      var a = piers[i], b = piers[i + 1], ylo = Math.max(a.y, b.y) + lt, yhi = base - ch - B.h * 0.2 - lt;
      var yl = Math.round(ylo < yhi ? rng.range(ylo, yhi) : Math.min(ylo, yhi));
      var ovL = i === 0 ? B.w * rng.range(0.04, 0.11) : a.w * rng.range(0, 0.5), ovR = i === N - 2 ? B.w * rng.range(0.04, 0.11) : b.w * rng.range(0, 0.5);
      var xl = Math.max(B.x + ch, a.x - ovL), xr = Math.min(B.x + B.w - ch, b.x + b.w + ovR), lc = nL % 2 && C.inks.length > 3 ? C.pick([sky, Lc]) : Lc;
      var rr2 = endStyle ? lt / 2 : [lt * 0.9, 0, lt * 0.9, 0];
      g.ko(xl, yl, xr - xl, lt, rr2, ch, sky); g.slab(xl, yl, xr - xl, lt, rr2, lc); nL++;
      // counterweights under the cantilevered ends
      [[xl, a.x - xl, 0], [b.x + b.w, xr - b.x - b.w, 1]].forEach(function (o) {
        var ov = o[1]; if (ov < lt * 1.1) return;
        var cw = ov * 0.78, cxw = o[2] ? o[0] + ov - cw : o[0], kind = pickA(rng, ['Block', 'Disc', 'Pill']), ctop = yl + lt + ch, cc = C.pick([sky, lc]);
        if (kind === 'Disc') { g.ko(cxw, ctop, cw, cw, cw / 2, ch, sky); g.disc(cxw + cw / 2, ctop + cw / 2, cw / 2, cc); }
        else { var chh = Math.min(base - ch - ctop - ch, lt * rng.range(1.3, 2.6)); if (chh <= lt * 0.5) return; var r3 = kind === 'Pill' ? cw / 2 : [0, 0, cw * 0.3, cw * 0.3]; g.ko(cxw, ctop, cw, chh, r3, ch, sky); g.slab(cxw, ctop, cw, chh, r3, cc); }
        nC++;
      });
      // suspended block in the bay
      if (rng() < 0.55) {
        var bx0 = a.x + a.w + ch * 2, bx1 = b.x - ch * 2, bw = (bx1 - bx0) * rng.range(0.35, 0.6), bh = Math.min(lt * rng.range(1.5, 3), base - ch * 3 - yl - lt);
        if (bw > lt && bh > lt * 0.6) { var bxx = bx0 + (bx1 - bx0 - bw) / 2, sc = C.pick([sky, lc]); g.slab(bxx, yl + lt + ch, bw, bh, [0, 0, bw * 0.2, bw * 0.2], sc); nC++; }
      }
    }
    return N + ' Piers · ' + nL + ' Cantilever Lintel' + (nL === 1 ? '' : 's') + ' · ' + nC + ' Counterweight' + (nC === 1 ? '' : 's') + ' · ' + topStyle;
  }

  // 4. Notched Gates — U / L / portal-frame gateways with arch cutouts cradling a sentinel slab or orb
  function famGates(g, C, rng, B, S, K) {
    var ch = K.ch, lo = K.lo, hi = K.hi, bg = g.bg, ar = B.w / B.h, i;
    g.rect(B.x, B.y, B.w, B.h, bg);
    var n = ar > 1.5 ? rng.int(2, 3) : ar > 1.1 ? rng.int(1, 2) : 1, gh = B.h;
    if (ar < 0.85) gh = Math.round(Math.min(B.h * 0.82, B.w * rng.range(1.1, 1.35)));
    else if (rng() < 0.35) gh = Math.round(B.h * rng.range(0.72, 0.82));
    var gy = B.y + B.h - gh, Bk = C.pick([bg]), archKind = rng() < 0.65 ? 'Semicircular' : 'Rectangular', types = {}, sents = {};
    // attic slabs above the gates
    if (gh < B.h) {
      var ah = gy - B.y, k = ah > B.w * 0.55 ? 2 : 1, prev = bg;
      for (var a = 0; a < k; a++) {
        var y0 = B.y + Math.round(a * ah / k), y1 = B.y + Math.round((a + 1) * ah / k), at = inset(lo, hi, y0, y1), axx = inset(lo, hi, B.x, B.x + B.w);
        var col = C.pick([bg, prev, Bk]); prev = col;
        g.slab(axx[0], at[0], axx[1], at[1], corners(pickA(rng, ['Selective Radii', 'Pill Ends', 'Chamfered']), axx[1], at[1], at[1] * 0.4, rng), col);
        var mm = at[1];
        if (rng() < 0.5) { g.disc(axx[0] + axx[1] * rng.range(0.25, 0.75), at[0] + mm / 2, mm * 0.3, Bk); }
        else { var sl = axx[1] * 0.4, st = mm * 0.3; g.slab(axx[0] + (axx[1] - sl) / 2, at[0] + (mm - st) / 2, sl, st, st / 2, Bk); }
      }
    }
    var cuts = [B.x];
    for (i = 1; i < n; i++) cuts.push(Math.round(B.x + B.w * i / n + (rng() - 0.5) * B.w / n * 0.2));
    cuts.push(B.x + B.w);
    var prevG = bg;
    for (i = 0; i < n; i++) {
      var hx = inset(lo, hi, cuts[i], cuts[i + 1]), gx = hx[0], gw = hx[1], gy2 = gy + lo, gh2 = B.y + B.h - gy2;
      var type = pickA(rng, ['U-Gate', 'Portal Frame', 'L-Gate']), Gc = C.pick([bg, Bk, prevG]); prevG = Gc; types[type] = 1;
      var R = gw * rng.range(0.08, 0.18), topR = archKind === 'Semicircular' && rng() < 0.4 ? [gw / 2, gw / 2, 0, 0] : rng() < 0.5 ? [R, R, 0, 0] : [-R, -R, 0, 0];
      g.slab(gx, gy2, gw, gh2, topR, Gc);
      var ow = gw * rng.range(0.4, 0.56), oh = gh2 * rng.range(0.5, 0.7), ox = gx + (gw - ow) / 2, oy = gy2 + gh2 - oh;
      if (type === 'Portal Frame') {
        var t = gw * rng.range(0.08, 0.11), f = 1, cc = Gc;
        ox = gx + t; ow = gw - 2 * t; oy = gy2 + gh2 * rng.range(0.16, 0.26); oh = gy2 + gh2 - oy;
        while (ow > gw * 0.3 && f <= 3) {
          var arr = archKind === 'Semicircular' ? [ow / 2, ow / 2, 0, 0] : [ow * 0.14, ow * 0.14, 0, 0];
          g.slab(ox, oy, ow, oh + 2, arr, bg);
          var nc = f === 3 || ow - 2 * t <= gw * 0.3 ? Bk : C.pick([bg, cc, Bk]);
          g.slab(ox + ch, oy + ch, ow - 2 * ch, oh - ch + 2, archKind === 'Semicircular' ? [(ow - 2 * ch) / 2, (ow - 2 * ch) / 2, 0, 0] : arr, nc); cc = nc;
          if (nc === Bk) { ox += ch; ow -= 2 * ch; oy += ch; oh -= ch; break; }
          ox += t; ow -= 2 * t; oy += t; oh -= t; f++;
        }
      } else if (type === 'L-Gate') {
        var left = rng() < 0.5; ow = gw * rng.range(0.5, 0.62); ox = left ? gx : gx + gw - ow;
        var qr = Math.min(ow, oh) * 0.92;
        g.slab(ox, oy, ow, oh + 2, left ? [0, qr, 0, 0] : [qr, 0, 0, 0], Bk);
      } else {
        g.slab(ox, oy, ow, oh + 2, archKind === 'Semicircular' ? [ow / 2, ow / 2, 0, 0] : [ow * 0.14, ow * 0.14, 0, 0], Bk);
      }
      // sentinel cradled in the opening
      var sent = pickA(rng, ['Orb', 'Sentinel Slab']), Sc = C.pick([Bk, Gc]); sents[sent] = 1;
      if (sent === 'Orb') {
        var r = Math.min(ow / 2 - ch, oh * 0.45), ocx = ox + ow / 2, ocy = archKind === 'Semicircular' || type === 'L-Gate' ? oy + Math.max(ow / 2, r + ch) : oy + ch + r;
        if (type === 'L-Gate') ocy = oy + oh - r - Math.max(ch, oh * 0.08);
        g.disc(ocx, ocy, r, Sc);
        var pb = ocy + r + ch; if (oy + oh - pb > ch) g.slab(ocx - r * 0.45, pb, r * 0.9, oy + oh - pb + 2, [r * 0.2, r * 0.2, 0, 0], C.pick([Bk, Sc]));
      } else {
        var sw = ow * rng.range(0.42, 0.6), sx = ox + (ow - sw) / 2, sy = oy + (archKind === 'Semicircular' ? ow / 2 - sw / 2 : 0) + ch * 1.5;
        if (type === 'L-Gate') sy = oy + oh * 0.3;
        g.slab(sx, sy, sw, oy + oh - sy + 2, [sw / 2, sw / 2, 0, 0], Sc);
        g.disc(sx + sw / 2, sy + sw / 2, sw * 0.18, C.pick([Sc]));
      }
    }
    return n + ' Gate' + (n === 1 ? '' : 's') + ' · ' + Object.keys(types).join(' / ') + ' · ' + archKind + ' Arches · ' + Object.keys(sents).join(' / ');
  }

  // 5. Cutout Stelae — standing (or reclining) stelae pierced with oculi, pill slots and window stacks
  function famStelae(g, C, rng, B, S, K) {
    var rot = B.w > B.h * 1.3, ch = K.ch, sky = g.bg, i;
    var tone = skyField(g, C, rng, B, sky);
    var F = frame(g, B, rot);
    var ar = F.w / F.h, n = Math.max(rot ? 2 : 1, Math.min(5, Math.round(ar * rng.range(2.2, 3.6)))), spaced = rot || rng() < 0.45; // reclining: side gaps keep the field visible at the canvas top/bottom edges
    var gap = spaced ? Math.round(F.w * rng.range(0.035, 0.07)) : ch, side = spaced ? gap : 0;
    var ph = rot ? 0 : Math.round(F.h * rng.range(0.06, 0.09)), Pl = C.pick([sky]), base = F.y + F.h - ph - (ph ? ch : 0);
    var sun = spaced && C.inks.length >= 3 && rng() < 0.6;
    if (sun) g.disc(F.x + F.w * rng.range(0.25, 0.75), F.y + F.h * 0.22, Math.min(F.w, F.h) * rng.range(0.18, 0.3), C.pick([sky, Pl, tone]));
    if (ph) plinth(g, C, rng, F.x, F.y + F.h - ph, F.w, ph, Pl, sky, ch, tone);
    var wts = [], sum = 0;
    for (i = 0; i < n; i++) { wts.push(rng.range(0.7, 1.5)); sum += wts[i]; }
    var avail = F.w - (n - 1) * gap - 2 * side, x = F.x + side, hero = rng.int(0, n - 1), topKind = pickA(rng, ['Round Arch', 'Quarter', 'Chamfer']);
    var kinds = {}, prev = sky;
    for (i = 0; i < n; i++) {
      var sw = Math.round(avail * wts[i] / sum), top = Math.round(i === hero ? F.y - F.h * 0.015 : F.y + F.h * rng.range(0.06, 0.36)), sh = base - top;
      if (i === n - 1) sw = F.x + F.w - side - Math.round(x);
      var col = C.pick([sky, prev, Pl, tone]); prev = col;
      var rr = topKind === 'Round Arch' ? [sw / 2, sw / 2, 0, 0] : topKind === 'Quarter' ? (i % 2 ? [sw * 0.92, 0, 0, 0] : [0, sw * 0.92, 0, 0]) : [-sw * 0.3, -sw * 0.3, 0, 0];
      if (sun && !rot) g.ko(x, top, sw, sh, rr, ch, sky); // reclining: a sky halo would erase the field at the canvas edges
      g.slab(x, top, sw, sh, rr, col);
      var kind = pickA(rng, ['Oculus', 'Pill Slots', 'Window Stack', 'Arch Window']), Bk = C.pick([col], { allowGround: rng() < 0.3 }), Bk2 = C.pick([col, Bk]);
      kinds[kind] = 1;
      var cx = x + sw / 2, y0 = top + sw * 0.5;
      if (kind === 'Oculus') {
        var r = Math.min(sw * rng.range(0.26, 0.34), sh * 0.2), cy = top + Math.max(sw * 0.5, r + sw * 0.2);
        g.disc(cx, cy, r, Bk); g.disc(cx, cy + r * 0.4, r * 0.48, Bk2);
        if (cy + r * 3.6 < base - sw * 0.2) g.disc(cx, cy + r * 2.7, r * 0.42, Bk);
      } else if (kind === 'Pill Slots') {
        var k = sw > sh * 0.35 ? 3 : 2, slw = sw * (k === 3 ? 0.11 : 0.14), gs = slw * 0.9, tw = k * slw + (k - 1) * gs, len = Math.min(sh * rng.range(0.3, 0.5), sh - sw * 0.7);
        for (var j = 0; j < k; j++) g.slab(cx - tw / 2 + j * (slw + gs), top + sw * 0.42, slw, len, slw / 2, j % 2 ? Bk2 : Bk);
      } else if (kind === 'Window Stack') {
        var r2 = sw * rng.range(0.15, 0.21), m = Math.max(1, Math.min(6, Math.floor((sh - sw * 0.5) * 0.8 / (r2 * 2.6))));
        for (j = 0; j < m; j++) g.disc(cx, y0 + r2 + j * r2 * 2.6, r2, j % 2 ? Bk2 : Bk);
      } else {
        var aw = sw * 0.5, ah = Math.min(sh * rng.range(0.3, 0.45), sh - sw * 0.6);
        g.slab(cx - aw / 2, top + sw * 0.4, aw, ah, [aw / 2, aw / 2, 0, 0], Bk); g.disc(cx, top + sw * 0.4 + aw / 2, aw * 0.24, Bk2);
      }
      x += sw + gap;
    }
    F.end();
    return n + ' Stela' + (n === 1 ? '' : 'e') + ' · ' + (rot ? 'Reclining' : 'Standing') + ' · ' + Object.keys(kinds).length + ' Piercing Types · ' + topKind + ' Tops';
  }

  // 6. Bento Vault — asymmetric bento of rounded blocks locked around one curved-corner hero vault
  function famBento(g, C, rng, B, S, K) {
    var GG = gridIn(B, rng.int(3, 5)), lo = K.lo, hi = K.hi, ch = K.ch, bg = g.bg, r, c;
    g.rect(B.x, B.y, B.w, B.h, bg);
    var hc = Math.min(GG.cols - 1, Math.max(2, Math.round(GG.cols * rng.range(0.4, 0.62)))), hr = Math.min(GG.rows - 1, Math.max(2, Math.round(GG.rows * rng.range(0.4, 0.62))));
    hc = Math.max(1, hc); hr = Math.max(1, hr);
    var h0r = rng.int(0, GG.rows - hr), h0c = rng.int(0, GG.cols - hc), occ = [], blocks = [];
    for (r = 0; r < GG.rows; r++) { occ.push([]); for (c = 0; c < GG.cols; c++) occ[r].push(r >= h0r && r < h0r + hr && c >= h0c && c < h0c + hc ? 0 : -1); }
    blocks.push({ r: h0r, c: h0c, rh: hr, cw: hc, hero: 1 });
    for (r = 0; r < GG.rows; r++) for (c = 0; c < GG.cols; c++) {
      if (occ[r][c] >= 0) continue;
      var opts = [[2, 2, 1], [2, 1, 3], [1, 2, 3], [1, 1, 3], [3, 1, 1], [1, 3, 1]].filter(function (o) {
        for (var dr = 0; dr < o[1]; dr++) for (var dc = 0; dc < o[0]; dc++) if (r + dr >= GG.rows || c + dc >= GG.cols || occ[r + dr][c + dc] >= 0) return false;
        return true;
      }).map(function (o) { return { o: o, w: o[2] }; });
      var o = weighted(rng, opts).o;
      for (var dr = 0; dr < o[1]; dr++) for (var dc = 0; dc < o[0]; dc++) occ[r + dr][c + dc] = blocks.length;
      blocks.push({ r: r, c: c, cw: o[0], rh: o[1] });
    }
    var Rs = Math.round(GG.u * rng.range(0.1, 0.22)), contents = pickA(rng, ['Nested Slabs', 'Disc Vault', 'Orb Cradle']), nd = 0;
    blocks.forEach(function (b, bi) {
      var hx = inset(lo, hi, GG.xs[b.c], GG.xs[b.c + b.cw]), vy = inset(lo, hi, GG.ys[b.r], GG.ys[b.r + b.rh]), x = hx[0], w = hx[1], y = vy[0], h = vy[1];
      var nb = [bg]; blocks.forEach(function (q, qi) { if (qi < bi && q.col && !(q.r > b.r + b.rh || q.r + q.rh < b.r || q.c > b.c + b.cw || q.c + q.cw < b.c)) nb.push(q.col); });
      var col = b.col = C.pick(nb), mm = Math.min(w, h);
      if (b.hero) {
        var Rh = mm * rng.range(0.22, 0.42); g.slab(x, y, w, h, Rh, col);
        var step = Math.max(ch * 2.6, mm * rng.range(0.08, 0.12)), A = C.pick([col]), prev = col;
        if (contents === 'Nested Slabs') {
          for (var k = 1; k <= 4 && mm - 2 * k * step > mm * 0.18; k++) {
            var t = k * step, nc = C.pick([prev, bg]);
            g.slab(x + t - ch, y + t - ch, w - 2 * t + 2 * ch, h - 2 * t + 2 * ch, Math.max(0, Rh - t + ch), bg);
            g.slab(x + t, y + t, w - 2 * t, h - 2 * t, Math.max(0, Rh - t), nc); prev = nc;
          }
        } else if (contents === 'Disc Vault') {
          var R0 = mm / 2 - step * 0.8, cx = x + w / 2, cy = y + h / 2;
          for (k = 0; R0 - k * step > mm * 0.08; k++) { var nc2 = k % 2 ? C.pick([prev]) : C.pick([prev, col]); if (k % 2) { g.disc(cx, cy, R0 - k * step, nc2); } else { g.disc(cx, cy, R0 - k * step, bg); g.disc(cx, cy, R0 - k * step - ch, nc2); } prev = nc2; }
        } else {
          var cw2 = w * 0.62, chh = h * 0.34, cxx = x + (w - cw2) / 2, cyy = y + h - chh - step;
          g.slab(cxx, cyy, cw2, chh, [0, 0, cw2 / 2, cw2 / 2], A);
          var orr = Math.min(cw2 / 2, (cyy - y - step) / 2) - ch; g.disc(x + w / 2, cyy - ch - orr, orr, C.pick([col, A]));
        }
      } else {
        var rr = rng() < 0.3 ? corners(pickA(rng, ['Pill Ends', 'Quarter-Rounded']), w, h, Rs, rng) : Rs;
        g.slab(x, y, w, h, rr, col);
        var u = rng();
        if (u < 0.32) {
          var D = C.pick([col], { allowGround: true }), cx3 = x + w / 2, cy3 = y + h / 2, v = h > w, lg = Math.max(w, h); nd++;
          if (u < 0.13) g.disc(cx3, cy3, mm * 0.24, D);
          else if (u < 0.24 && lg / mm > 1.4) g.slab(cx3 - (v ? mm * 0.12 : lg * 0.3), cy3 - (v ? lg * 0.3 : mm * 0.12), v ? mm * 0.24 : lg * 0.6, v ? lg * 0.6 : mm * 0.24, mm * 0.12, D);
          else { g.clipSlab(x, y, w, h, rr); var kq = rng.int(0, 3); g.disc(kq % 3 ? x + w : x, kq < 2 ? y : y + h, mm * 0.62, D); g.unclip(); }
        }
      }
    });
    return blocks.length + ' Blocks · ' + hc + '×' + hr + ' Hero Vault · ' + contents + ' · ' + nd + ' Punched Details';
  }

  // 7. Split Obelisk — single or twin monoliths sliced by diagonal / stepped / level faults into shifted strata
  function famObelisk(g, C, rng, B, S, K) {
    var rot = B.w > B.h * 1.25, ch = K.ch, sky = g.bg, ctx = g.ctx, i, k;
    var tone = skyField(g, C, rng, B, sky);
    var F = frame(g, B, rot);
    var ph = rot ? 0 : Math.round(F.h * rng.range(0.06, 0.09)), Pl = C.pick([sky]), base = F.y + F.h - ph - (ph ? ch : 0);
    if (ph) plinth(g, C, rng, F.x, F.y + F.h - ph, F.w, ph, Pl, sky, ch, tone);
    var twin = F.w / F.h > 0.72 ? rng() < 0.75 : rng() < 0.3, mons = [], amp = Math.round(Math.min(B.w, B.h) * rng.range(0.008, 0.022));
    if (!twin) {
      var w = Math.round(F.w * rng.range(0.4, 0.54)), x = Math.round(F.x + (F.w - w) / 2 + (rng() - 0.5) * F.w * 0.12), t = Math.round(F.y - F.h * 0.05); // tallest tip bleeds off the edge
      mons.push({ x: x, y: t, w: w, h: base - t });
    } else {
      var w1 = Math.round(F.w * rng.range(0.27, 0.35)), w2 = Math.round(F.w * rng.range(0.27, 0.35)), gp = Math.round(F.w * rng.range(0.05, 0.09)), x0 = Math.round(F.x + (F.w - w1 - w2 - gp) / 2);
      var hiFirst = rng() < 0.5, ta = Math.round(F.y - F.h * 0.05), tb = Math.round(F.y + F.h * rng.range(0.16, 0.32));
      mons.push({ x: x0, y: hiFirst ? ta : tb, w: w1, h: base - (hiFirst ? ta : tb) });
      mons.push({ x: x0 + w1 + gp, y: hiFirst ? tb : ta, w: w2, h: base - (hiFirst ? tb : ta) });
    }
    var topKind = pickA(rng, ['Pyramidion', 'Round Crown', 'Quarter Crown', 'Chamfered']);
    mons.forEach(function (m, mi) {
      m.rr = topKind === 'Pyramidion' ? [-m.w / 2, -m.w / 2, 0, 0] : topKind === 'Round Crown' ? [m.w / 2, m.w / 2, 0, 0] : topKind === 'Quarter Crown' ? (mi % 2 ? [m.w * 0.95, 0, 0, 0] : [0, m.w * 0.95, 0, 0]) : [-m.w * 0.22, -m.w * 0.22, 0, 0];
    });
    // sun only in clear side space (never overlaps the monoliths)
    var left = mons[0].x - F.x, right = F.x + F.w - (mons[mons.length - 1].x + mons[mons.length - 1].w), sideS = Math.max(left, right);
    var sr = Math.min((sideS - amp - ch * 2) / 2, F.h * 0.2);
    if (sr > Math.min(B.w, B.h) * 0.05 && rng() < 0.65) g.disc(left > right ? F.x + left / 2 : F.x + F.w - right / 2, F.y + F.h * 0.25, sr, C.pick([sky, Pl, tone]));
    var mode = pickA(rng, ['Diagonal', 'Stepped', 'Horizontal']), nc = rng.int(2, 5), topY = Math.min.apply(null, mons.map(function (m) { return m.y; }));
    var y0 = topY + (base - topY) * 0.14, span = base - y0, levels = [];
    for (k = 0; k < nc; k++) levels.push(y0 + span * (k + 0.5 + (rng() - 0.5) * 0.45) / nc);
    levels.sort(function (a, b) { return b - a; });
    var slope = mode === 'Diagonal' ? Math.tan(rng.range(8, 24) * PI / 180) * (rng() < 0.5 ? -1 : 1) : 0;
    var xs = F.x + F.w * rng.range(0.38, 0.62), dh = (rng() < 0.5 ? -1 : 1) * span / nc * 0.32, X0 = F.x - 20, X1 = F.x + F.w + 20, cxF = F.x + F.w / 2;
    var cuts = levels.map(function (l) {
      if (mode === 'Stepped') return [[X0, l], [xs, l], [xs, l + dh], [X1, l + dh]];
      return [[X0, l + slope * (X0 - cxF)], [X1, l + slope * (X1 - cxF)]];
    });
    var far = F.h * 4, dx = [0], cols = [], prev = sky, drift = rng() < 0.35;
    for (k = 1; k <= nc; k++) dx.push(drift ? amp * k * 0.6 : (k % 2 ? amp : -amp * rng.range(0, 1)));
    for (k = 0; k <= nc; k++) { var cc = C.pick([prev, sky, Pl, tone]); cols.push(cc); prev = cc; }
    function band(k) {
      var lo2 = k === 0 ? [[X0, base + far], [X1, base + far]] : cuts[k - 1], hi2 = k === nc ? [[X0, F.y - far], [X1, F.y - far]] : cuts[k];
      ctx.beginPath(); ctx.moveTo(lo2[0][0], lo2[0][1]);
      for (var j = 1; j < lo2.length; j++) ctx.lineTo(lo2[j][0], lo2[j][1]);
      for (j = hi2.length - 1; j >= 0; j--) ctx.lineTo(hi2[j][0], hi2[j][1]);
      ctx.closePath();
    }
    mons.forEach(function (m, mi) {
      for (k = 0; k <= nc; k++) {
        var d = Math.round(dx[k] * (mi % 2 ? -1 : 1));
        ctx.save(); ctx.beginPath(); g.path(m.x + d, m.y, m.w, m.h, m.rr); ctx.clip(); band(k); ctx.clip();
        ctx.fillStyle = cols[(k + mi) % cols.length]; ctx.fillRect(m.x - amp * 3, m.y, m.w + amp * 6, m.h); ctx.restore();
      }
    });
    ctx.save(); ctx.beginPath();
    mons.forEach(function (m, mi) { for (k = 0; k <= nc; k++) g.path(m.x + Math.round(dx[k] * (mi % 2 ? -1 : 1)), m.y, m.w, m.h, m.rr); });
    ctx.clip('nonzero'); ctx.strokeStyle = sky; ctx.lineWidth = ch; ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
    cuts.forEach(function (cu) { ctx.beginPath(); ctx.moveTo(cu[0][0], cu[0][1]); for (var j = 1; j < cu.length; j++) ctx.lineTo(cu[j][0], cu[j][1]); ctx.stroke(); });
    ctx.restore();
    F.end();
    return (twin ? 'Twin' : 'Single') + ' Obelisk' + (rot ? ' (Reclining)' : '') + ' · ' + nc + ' ' + mode + ' Faults · ' + (nc + 1) + (drift ? ' Drifting' : ' Shifted') + ' Strata · ' + topKind;
  }

  /* ================= 12-family expansion (min12 batch 3) ================= */
  function clipSlabs(g, list) { var ctx = g.ctx; ctx.save(); ctx.beginPath(); list.forEach(function (s) { var X = Math.round(s.x), Y = Math.round(s.y); g.path(X, Y, Math.round(s.x + s.w) - X, Math.round(s.y + s.h) - Y, s.rr || 0); }); ctx.clip(); }

  // 8. Skybridge Slab — fenestrated towers locked together by a heavy cantilevered skybridge with a ribbon window
  function famSkybridge(g, C, rng, B, S, K) {
    var ch = K.ch, rv = K.rv, sky = g.bg, land = B.w > B.h * 1.15, i, j, mn = Math.min(B.w, B.h);
    var tone = skyField(g, C, rng, B, sky);
    var ph = Math.round(B.h * rng.range(0.06, 0.085)), base = B.y + B.h - ph, Pl = C.pick([sky]);
    if (C.inks.length >= 3 && rng() < 0.6) g.disc(B.x + B.w * rng.range(0.2, 0.8), B.y + B.h * rng.range(0.14, 0.26), mn * rng.range(0.12, 0.2), C.pick([sky, Pl]));
    plinth(g, C, rng, B.x, base, B.w, ph, Pl, sky, ch, tone);
    var N = land ? rng.int(2, 3) : 2, tw = [], sum = 0;
    for (i = 0; i < N; i++) { tw.push(Math.round(B.w * (land ? rng.range(0.14, 0.2) : rng.range(0.22, 0.3)))); sum += tw[i]; }
    var free = B.w - sum, mg = free * rng.range(0.05, 0.12), gap = (free - 2 * mg) / (N - 1), x = B.x + mg, T = [], fens = {};
    for (i = 0; i < N; i++) {
      var top = Math.round(B.y + B.h * rng.range(0.03, 0.3)), col = C.pick([sky, Pl].concat(i ? [T[i - 1].col] : [])), w = tw[i];
      var rr = pickA(rng, [[w * 0.28, w * 0.28, 0, 0], [-w * 0.2, -w * 0.2, 0, 0], i % 2 ? [w * 0.9, 0, 0, 0] : [0, w * 0.9, 0, 0], 0]);
      g.slab(x, top, w, base - ch - top, rr, col);
      var fen = pickA(rng, ['Floor Bands', 'Window Grid', 'Vertical Fins']), F = C.pick([col]); fens[fen] = 1;
      var fh = Math.max(rv * 4, Math.round(w * rng.range(0.2, 0.3))), y0 = top + w * 0.55;
      if (fen === 'Floor Bands') { for (j = 0; y0 + j * fh + fh * 0.45 < base - ch * 2; j++) if (j % 2 === 0) g.rect(x + ch * 1.5, y0 + j * fh, w - ch * 3, fh * 0.45, F); }
      else if (fen === 'Window Grid') { var nc = w > mn * 0.2 ? 3 : 2, cw = (w - ch * 2) / nc; for (j = 0; y0 + j * fh + fh * 0.6 < base - ch * 2; j++) for (var k = 0; k < nc; k++) g.slab(x + ch + k * cw + cw * 0.18, y0 + j * fh, cw * 0.64, fh * 0.6, cw * 0.18, j % 3 === 1 && k === 1 ? C.pick([col, F]) : F); }
      else { var nf = Math.max(2, Math.round(w / (rv * 6))); for (j = 1; j < nf; j++) g.rect(x + w * j / nf - rv / 2, y0, rv, base - ch * 2 - y0, F); }
      T.push({ x: x, y: top, w: w, col: col }); x += w + gap;
    }
    var nb = 0, cant = false, Bc = C.pick([sky].concat(T.map(function (t) { return t.col; })));
    for (i = 0; i < N - 1; i++) {
      var a = T[i], b = T[i + 1], bt = Math.round(mn * rng.range(0.09, 0.14)), ylo = Math.max(a.y, b.y) + a.w * 0.6, yhi = base - B.h * 0.3 - bt;
      var yb = Math.round(ylo < yhi ? rng.range(ylo, yhi) : ylo), xl = a.x - (i === 0 && rng() < 0.6 ? (cant = true, B.w * rng.range(0.04, 0.1)) : 0), xr = b.x + b.w + (i === N - 2 && rng() < 0.4 ? (cant = true, B.w * rng.range(0.04, 0.1)) : 0);
      xl = Math.max(B.x + ch, xl); xr = Math.min(B.x + B.w - ch, xr);
      var rr2 = [bt * 0.5, 0, 0, bt * 0.5];
      g.ko(xl, yb, xr - xl, bt, rr2, ch, sky); g.slab(xl, yb, xr - xl, bt, rr2, Bc);
      var W2 = C.pick([Bc, sky]), st = bt * 0.36, sx0 = xl + bt * 0.55, sw = xr - xl - bt * 1.1;
      g.slab(sx0, yb + (bt - st) / 2, sw, st, st / 2, W2);
      var pane = Math.max(rv * 3, bt * 0.7); for (var px = sx0 + pane; px < sx0 + sw - pane * 0.5; px += pane) g.rect(px - rv / 2, yb + (bt - st) / 2, rv, st, Bc);
      nb++;
      if (rng() < 0.55) { var bt2 = Math.round(bt * 0.45), yb2 = Math.round(Math.min(base - ch * 3 - bt2, yb + bt + B.h * rng.range(0.08, 0.16))); if (yb2 > yb + bt + ch * 2) { g.ko(a.x + a.w, yb2, b.x - a.x - a.w, bt2, 0, ch, sky); g.slab(a.x + a.w, yb2, b.x - a.x - a.w, bt2, 0, C.pick([Bc, sky])); nb++; } }
    }
    return N + ' Towers · ' + nb + ' Skybridge' + (nb === 1 ? '' : 's') + ' · ' + Object.keys(fens).join(' / ') + ' · ' + (cant ? 'Cantilevered' : 'Spanning');
  }

  // 9. Obelisk Triad — three tapered obelisks on a stepped plinth, each pierced by an arched portal and oculi
  function famTriad(g, C, rng, B, S, K) {
    var ch = K.ch, sky = g.bg, ctx = g.ctx, mn = Math.min(B.w, B.h), i;
    var tone = skyField(g, C, rng, B, sky);
    var p1 = Math.round(B.h * rng.range(0.04, 0.06)), p2 = Math.round(B.h * rng.range(0.03, 0.05)), Pl = C.pick([sky]), Pl2 = C.pick([sky, Pl]);
    var cx = B.x + B.w / 2, wc = Math.round(Math.min(B.w * 0.24, B.h * 0.2) * rng.range(0.85, 1)), ws = Math.round(wc * rng.range(0.72, 0.88));
    var gapO = Math.min(B.w * rng.range(0.05, 0.12), (B.w * 0.46 - wc / 2 - ws)), d = wc / 2 + gapO + ws / 2;
    var base = B.y + B.h - p1 - p2 - ch;
    var Su = C.pick([sky, Pl]); g.disc(cx, B.y + B.h * rng.range(0.24, 0.34), Math.min(B.w * 0.42, B.h * 0.3) * rng.range(0.75, 1), Su);
    plinth(g, C, rng, B.x, B.y + B.h - p1, B.w, p1, Pl, sky, ch, tone); var pw2 = Math.min(B.w, (d + ws / 2) * 2 + B.w * 0.08); g.rect(cx - pw2 / 2, B.y + B.h - p1 - p2, pw2, p2, Pl2);
    var tip = pickA(rng, ['Pyramidion', 'Round Crown', 'Stepped Crown']), taper = rng.range(0.7, 0.86), portal = pickA(rng, ['Arch Portal', 'Keyhole Portal', 'Twin Portals']), cols = [];
    var specs = [[cx - d, ws, rng.range(0.22, 0.36)], [cx + d, ws, rng.range(0.22, 0.36)], [cx, wc, rng.range(0.03, 0.08)]];
    specs.forEach(function (sp, k) {
      var ox = sp[0], w = sp[1], top = B.y + B.h * sp[2], wt = w * taper, col = C.pick([sky, Su].concat(cols)); cols.push(col);
      var tipH = tip === 'Pyramidion' ? wt * 0.75 : tip === 'Round Crown' ? wt / 2 : wt * 0.6, ys = top + tipH;
      function shape() {
        ctx.beginPath(); ctx.moveTo(ox - w / 2, base); ctx.lineTo(ox - wt / 2, ys);
        if (tip === 'Pyramidion') ctx.lineTo(ox, top); else if (tip === 'Round Crown') ctx.arc(ox, ys, wt / 2, PI, TAU); else { ctx.lineTo(ox - wt / 2, ys - tipH * 0.5); ctx.lineTo(ox - wt * 0.25, ys - tipH * 0.5); ctx.lineTo(ox - wt * 0.25, top); ctx.lineTo(ox + wt * 0.25, top); ctx.lineTo(ox + wt * 0.25, ys - tipH * 0.5); ctx.lineTo(ox + wt / 2, ys - tipH * 0.5); }
        ctx.lineTo(ox + wt / 2, ys); ctx.lineTo(ox + w / 2, base); ctx.closePath();
      }
      if (k === 2) { ctx.save(); ctx.translate(ox, 0); ctx.scale((w + 2 * ch) / w, 1); ctx.translate(-ox, -ch); ctx.fillStyle = sky; shape(); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = col; shape(); ctx.fill();
      var Bk = C.pick([col], { allowGround: true }), O = C.pick([col, Bk]), sh = base - top, ow = w * 0.5, oh = Math.min(sh * 0.3, ow * 1.9);
      if (portal === 'Twin Portals' && w > mn * 0.12) { var tw2 = w * 0.26; g.slab(ox - w * 0.33, base - oh, tw2, oh + 2, [tw2 / 2, tw2 / 2, 0, 0], Bk); g.slab(ox + w * 0.07, base - oh, tw2, oh + 2, [tw2 / 2, tw2 / 2, 0, 0], Bk); }
      else if (portal === 'Keyhole Portal') { g.disc(ox, base - oh + ow * 0.35, ow * 0.4, Bk); g.slab(ox - ow * 0.22, base - oh + ow * 0.35, ow * 0.44, oh - ow * 0.35 + 2, 0, Bk); }
      else { g.slab(ox - ow / 2, base - oh, ow, oh + 2, [ow / 2, ow / 2, 0, 0], Bk); g.disc(ox, base - oh + ow / 2, ow * 0.22, O); }
      var no = Math.max(1, Math.min(4, Math.floor((sh - oh - tipH - w) / (w * 0.6)))), orr = wt * 0.16;
      for (var j = 0; j < no; j++) g.disc(ox, ys + w * 0.45 + j * w * 0.6, orr * (j === 0 ? 1.3 : 1), j % 2 ? O : Bk);
    });
    return 'Obelisk Triad · ' + tip + ' Tips · ' + portal + ' · ' + Math.round((1 - taper) * 100) + '% Taper';
  }

  // 10. Stair Citadel — columns stepping up to a central keep, crossed by a climbing staircase cut into the massing
  function famCitadel(g, C, rng, B, S, K) {
    var ch = K.ch, lo = K.lo, hi = K.hi, sky = g.bg, mn = Math.min(B.w, B.h), i, k;
    var tone = skyField(g, C, rng, B, sky);
    var n = Math.max(5, Math.min(13, Math.round(B.w / (B.h * rng.range(0.11, 0.17))))); if (n % 2 === 0) n++;
    var mid = (n - 1) / 2, peak = rng() < 0.65 ? mid : rng.int(1, n - 2), ph = Math.round(B.h * rng.range(0.05, 0.08)), base = B.y + B.h - ph;
    var Pl = C.pick([sky]);
    if (C.inks.length >= 3 && rng() < 0.55) g.disc(B.x + B.w * (peak > mid ? 0.2 : 0.8), B.y + B.h * 0.2, mn * rng.range(0.1, 0.16), C.pick([sky, Pl]));
    plinth(g, C, rng, B.x, base, B.w, ph, Pl, sky, ch, tone);
    var A = C.pick([sky, Pl]), A2 = C.pick([sky, Pl, A]), top0 = rng.range(0.08, 0.16), drop = rng.range(0.4, 0.62), cols = [], outer = pickA(rng, ['Quarter-Round', 'Chamfered', 'Square']);
    for (k = 0; k < n; k++) {
      var lv = Math.abs(k - peak) / Math.max(peak, n - 1 - peak), xs = inset(lo, hi, Math.round(B.x + k * B.w / n), Math.round(B.x + (k + 1) * B.w / n));
      var top = Math.round(B.y + B.h * (top0 + drop * lv) + (k === peak ? 0 : B.h * 0.06)), w = xs[1], left = k < peak;
      var rr = k === peak ? [w / 2, w / 2, 0, 0] : outer === 'Quarter-Round' ? (left ? [w * 0.9, 0, 0, 0] : [0, w * 0.9, 0, 0]) : outer === 'Chamfered' ? (left ? [-w * 0.45, 0, 0, 0] : [0, -w * 0.45, 0, 0]) : 0;
      var c = { x: xs[0], y: top, w: w, h: base - ch - top, rr: rr, col: k === peak ? C.pick([sky, A, A2]) : (k % 2 ? A2 : A) };
      g.slab(c.x, c.y, c.w, c.h, c.rr, c.col); cols.push(c);
      if (k !== peak) { var sl = Math.max(2, w * 0.14); g.slab(c.x + w / 2 - sl / 2, top + w * 0.7, sl, Math.min(w * 1.2, c.h * 0.3), sl / 2, C.pick([c.col, sky])); }
    }
    var kp = cols[peak], St = C.pick([A, A2, kp.col]), twin = rng() < 0.5, steps = 0;
    clipSlabs(g, cols.filter(function (c, kk) { return kk !== peak; }));
    var sw = Math.max(ch * 2, B.w / n / rng.int(2, 3)), rise = sw * rng.range(0.55, 0.9), th = rise * rng.range(1.6, 2.6);
    for (var side = 0; side < (twin ? 2 : 1); side++) {
      var dir = side === 0 ? 1 : -1, x0 = side === 0 ? B.x : B.x + B.w, xEnd = kp.x + (side === 0 ? 0 : kp.w);
      for (i = 0; ; i++) { var xx = x0 + dir * i * sw; if ((dir > 0 && xx >= xEnd) || (dir < 0 && xx <= xEnd)) break; var yt = base - ch - (i + 1) * rise; g.rect(dir > 0 ? xx : xx - sw, yt, sw, th, St); steps++; }
    }
    g.unclip();
    var gw = kp.w * 0.5, gh = Math.min(kp.h * 0.32, gw * 1.8); g.slab(kp.x + (kp.w - gw) / 2, base - ch - gh, gw, gh + 2, [gw / 2, gw / 2, 0, 0], C.pick([kp.col], { allowGround: true }));
    g.disc(kp.x + kp.w / 2, kp.y + kp.w / 2, kp.w * 0.24, C.pick([kp.col]));
    return n + ' Stepped Bastions · ' + (twin ? 'Twin' : 'Single') + ' Climbing Stair (' + steps + ' Steps) · ' + outer + ' Shoulders · Arched Keep';
  }

  // 11. Split-Seam Twins — two monoliths split by a razor seam carrying a luminous core bar and a shared keyhole
  function famSeam(g, C, rng, B, S, K) {
    var ch = K.ch, rv = K.rv, sky = g.bg, mn = Math.min(B.w, B.h), i;
    var tone = skyField(g, C, rng, B, sky);
    var ph = Math.round(B.h * rng.range(0.06, 0.09)), Pl = C.pick([sky]), base = B.y + B.h - ph - ch;
    plinth(g, C, rng, B.x, B.y + B.h - ph, B.w, ph, Pl, sky, ch, tone);
    var seam = Math.round(Math.max(ch * 3, mn * rng.range(0.05, 0.08))), w = Math.round(Math.min(B.w * 0.42, B.h * rng.range(0.3, 0.4))), cx = B.x + B.w / 2;
    var top = Math.round(B.y + B.h * rng.range(0.04, 0.16)), stepT = rng() < 0.4 ? Math.round(B.h * rng.range(0.04, 0.1)) : 0;
    var crown = pickA(rng, ['Split Arch', 'Mirrored Quarters', 'Chamfered Shoulders', 'Flat Lintel']);
    var M1 = C.pick([sky, Pl]), M2 = rng() < 0.5 ? M1 : C.pick([sky, Pl, M1]), Fc = C.pick([sky, M1, M2]);
    var xl = cx - seam / 2 - w, xr = cx + seam / 2, tL = top, tR = top + stepT;
    function rrOf(left) { return crown === 'Split Arch' ? (left ? [w, 0, 0, 0] : [0, w, 0, 0]) : crown === 'Mirrored Quarters' ? (left ? [0, w * 0.6, 0, 0] : [w * 0.6, 0, 0, 0]) : crown === 'Chamfered Shoulders' ? (left ? [-w * 0.35, 0, 0, 0] : [0, -w * 0.35, 0, 0]) : [w * 0.06, w * 0.06, 0, 0]; }
    if (C.inks.length >= 3 && rng() < 0.5) g.disc(rng() < 0.5 ? B.x + B.w * 0.12 : B.x + B.w * 0.88, B.y + B.h * 0.2, Math.max(2, Math.min(B.w * 0.5 - w - seam, mn * 0.14) * 0.8), C.pick([sky, M1]));
    g.slab(xl, tL, w, base - tL, rrOf(true), M1); g.slab(xr, tR, w, base - tR, rrOf(false), M2);
    var fw = Math.round(w * rng.range(0.1, 0.16));
    g.clipSlab(xl, tL, w, base - tL, rrOf(true)); g.rect(xl + w - fw, tL, fw, base - tL, Fc); g.unclip();
    g.clipSlab(xr, tR, w, base - tR, rrOf(false)); g.rect(xr, tR, fw, base - tR, Fc); g.unclip();
    var ng = rng.int(2, 5), y0 = Math.max(tL, tR) + w * 0.9, sp = (base - y0) / (ng + 1);
    for (i = 1; i <= ng; i++) { var L = w * (i % 2 ? 0.55 : 0.32); g.rect(xl + w - fw - L, y0 + i * sp, L, rv, sky); g.rect(xr + fw, y0 + i * sp, L, rv, sky); }
    var Core = C.pick([M1, M2, sky, Fc]), bw = Math.max(2, seam - 2 * ch), by0 = Math.max(tL, tR) + w * rng.range(0.15, 0.4);
    g.slab(cx - bw / 2, by0, bw, base - by0 - ch, bw / 2, Core);
    var ky = by0 + (base - by0) * rng.range(0.25, 0.45), kr = Math.min(w * rng.range(0.32, 0.46), (base - ky) * 0.4), key = pickA(rng, ['Keyhole', 'Orb Node', 'Ring Node']);
    g.disc(cx, ky, kr + ch, sky); g.disc(cx, ky, kr, Core);
    if (key === 'Keyhole') { g.disc(cx, ky, kr * 0.45, sky); g.slab(cx - kr * 0.2, ky, kr * 0.4, kr * 0.9, 0, sky); }
    else if (key === 'Ring Node') { g.disc(cx, ky, kr * 0.72, sky); g.disc(cx, ky, kr * 0.5, C.pick([Core, sky])); }
    else g.disc(cx, ky, kr * 0.4, C.pick([Core]));
    return 'Twin Monoliths · ' + crown + ' · Core Bar + ' + key + ' · ' + ng + ' Mirrored Reveals' + (stepT ? ' · Stepped' : '');
  }

  // 12. Terraced Amphitheatre — plan-view cavea of concentric terraces, radial stair aisles and a scaena front
  function famAmphi(g, C, rng, B, S, K) {
    var ch = K.ch, rv = K.rv, bg = g.bg, ctx = g.ctx, mn = Math.min(B.w, B.h), i, k;
    g.rect(B.x, B.y, B.w, B.h, bg);
    var cx = B.x + B.w * (rng() < 0.7 ? 0.5 : rng.range(0.4, 0.6)), cy = B.y + B.h * rng.range(0.8, 0.9);
    var Rmax = Math.hypot(Math.max(cx - B.x, B.x + B.w - cx), cy - B.y) + 4, r0 = mn * rng.range(0.12, 0.19);
    var ng = rng.int(2, 3), tiers = rng.int(9, 16), q = rng.range(1.0, 1.06), wts = [], tot = 0;
    for (i = 0; i < tiers; i++) { wts.push(Math.pow(q, i)); tot += wts[i]; }
    var radii = [r0], acc = 0; for (i = 0; i < tiers; i++) { acc += wts[i]; radii.push(r0 + (Rmax - r0) * acc / tot); }
    var grp = []; for (i = 0; i < tiers; i++) grp.push(Math.min(ng - 1, Math.floor(i * ng / tiers)));
    var pairs = [], prev = bg; for (k = 0; k < ng; k++) { var a = C.pick([bg, prev]), b = C.pick([bg, a]); pairs.push([a, b]); prev = b; }
    for (i = tiers - 1; i >= 0; i--) g.disc(cx, cy, radii[i + 1], pairs[grp[i]][i % 2]);
    for (i = 1; i < tiers; i++) if (grp[i] !== grp[i - 1]) { g.disc(cx, cy, radii[i] + ch * 0.6, bg); g.disc(cx, cy, radii[i] - ch * 0.6, pairs[grp[i - 1]][(i - 1) % 2]); }
    var A0 = rng.int(3, 5), Ai = C.pick([bg].concat(pairs[0])), nA = 0;
    for (k = 0; k < ng; k++) {
      var ri = k === 0 ? r0 : radii[grp.indexOf(k)], ro = k === ng - 1 ? Rmax : radii[grp.indexOf(k + 1)], na = A0 * Math.pow(2, k), off = k % 2 ? 0.5 : 0;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, ro, 0, TAU); ctx.arc(cx, cy, ri + ch, TAU, 0, true); ctx.clip();
      ctx.strokeStyle = Ai; ctx.lineWidth = Math.max(2, ch * 1.4); ctx.lineCap = 'butt';
      for (i = 0; i <= na; i++) { var an = PI + PI * (i + off) / (na + (off ? 0 : 0)); if (an > TAU + 1e-6) continue; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * ri, cy + Math.sin(an) * ri); ctx.lineTo(cx + Math.cos(an) * ro, cy + Math.sin(an) * ro); ctx.stroke(); nA++; }
      ctx.restore();
    }
    var Or = C.pick([bg, Ai]); g.disc(cx, cy, r0, bg); g.disc(cx, cy, r0 - ch, Or); g.disc(cx, cy, (r0 - ch) * 0.42, C.pick([Or, bg]));
    var Sc = C.pick([Or, bg]), sh = B.y + B.h - cy; g.rect(B.x, cy, B.w, sh, Sc);
    var Ni = C.pick([Sc], { allowGround: true }), nn = Math.max(3, Math.round(B.w / (sh * rng.range(0.5, 0.8)))), nw = B.w / nn;
    for (i = 0; i < nn; i++) { var aw = nw * 0.46, ah = sh * 0.72; g.slab(B.x + i * nw + (nw - aw) / 2, cy + sh - ah, aw, ah, [aw / 2, aw / 2, 0, 0], Ni); }
    g.rect(B.x, cy, B.w, Math.max(rv, ch * 0.6), bg);
    return tiers + ' Terraces · ' + ng + '-Tier Cavea · ' + nA + ' Stair Aisles · ' + nn + '-Niche Scaena';
  }

  var IMPL = {
    'slab-grid': famSlabGrid, 'stepped-ziggurat': famZiggurat, 'cantilever-towers': famCantilever, 'notched-gates': famGates,
    'cutout-stelae': famStelae, 'bento-vault': famBento, 'split-obelisk': famObelisk,
    'skybridge-slab': famSkybridge, 'obelisk-triad': famTriad, 'stair-citadel': famCitadel, 'split-seam-twins': famSeam, 'terraced-amphitheatre': famAmphi
  };
  var SKY_FAMS = { 'stepped-ziggurat': 1, 'cantilever-towers': 1, 'cutout-stelae': 1, 'split-obelisk': 1, 'notched-gates': 1, 'skybridge-slab': 1, 'obelisk-triad': 1, 'stair-citadel': 1, 'split-seam-twins': 1 };
  /* ---------- print grain ---------- */
  var NOISE = null;
  function noiseTile() {
    if (NOISE) return NOISE;
    NOISE = new Int8Array(256 * 256);
    var s = 0x9e3779b9 | 0;
    for (var i = 0; i < NOISE.length; i++) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
      var v = ((s >>> 0) % 1000) / 1000 + ((Math.imul(s, 0x85ebca6b) >>> 0) % 1000) / 1000 - 1;
      NOISE[i] = Math.round(v * 2.2);
    }
    return NOISE;
  }
  function grain(ctx, W, H, ox, oy) {
    var T = noiseTile(), strip = Math.max(1, Math.floor(4194304 / W));
    for (var y0 = 0; y0 < H; y0 += strip) {
      var hh = Math.min(strip, H - y0), img = ctx.getImageData(0, y0, W, hh), d = img.data, i = 0;
      for (var y = 0; y < hh; y++) {
        var row = ((y + y0 + oy) & 255) << 8;
        for (var x = 0; x < W; x++, i += 4) {
          var n = T[row | ((x + ox) & 255)];
          if (n) {
            var r = d[i] + n, g = d[i + 1] + n, b = d[i + 2] + n;
            d[i] = r < 0 ? 0 : r > 255 ? 255 : r; d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g; d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
          }
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, y0);
    }
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['monolita'] = {
    id: 'monolita',
    name: 'MONOLITA',
    patterns: FAMILIES.map(function (f) { return f.name; }),
    families: FAMILIES.map(function (x) { return { id: x.id, name: x.name }; }),
    supportsExternalPalette: true,
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var palette = (options.palette && options.palette.length) ? options.palette.slice() : ['#f2ede3', '#1c1c1c', '#e63b2e', '#f2b705', '#1f5fa8'];
      var paletteName = options.paletteName || 'Default';
      var W = width, H = height, S = Math.min(W, H);
      var fam = null;
      if (options.forcePattern) for (var fi = 0; fi < FAMILIES.length; fi++) if (FAMILIES[fi].id === options.forcePattern) fam = FAMILIES[fi];
      var famPick = weighted(rng, FAMILIES);
      if (!fam) fam = famPick;
      var chroma = chromaCandidate(palette), u = rng();
      var ground = chroma ? (u < 0.34 ? 'paper' : u < 0.64 ? 'obsidian' : 'chroma') : (u < 0.58 ? 'paper' : 'obsidian');
      var C = makeColours(palette, rng, ground, chroma);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = C.G; ctx.fillRect(0, 0, W, H);
      var g = Prim(ctx);
      var ch = Math.max(2, Math.round(S * rng.range(0.015, 0.024))), lo = ch >> 1;
      var K = { ch: ch, lo: lo, hi: ch - lo, rv: Math.max(1, Math.round(ch * 0.5)) };
      var Bx = { x: 0, y: 0, w: W, h: H }; // full-bleed: the panel IS the canvas (18 Dec 2026 retrofit)
      // channel / sky colour: the ground, or (for open compositions with enough inks) a mid ink plate
      g.bg = SKY_FAMS[fam.id] && C.inks.length >= 3 && rng() < 0.45 ? C.pick([C.G]) : C.G;
      ctx.save(); ctx.beginPath(); ctx.rect(Bx.x, Bx.y, Bx.w, Bx.h); ctx.clip();
      var structure = IMPL[fam.id](g, C, rng, Bx, S, K);
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc overlaid bottom-right, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // every palette colour incl. ground (no margin shows it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - kr - S * 0.02, kx = W - S * 0.02 - kr;
      for (var i = inks.length - 1; i >= 0; i--) { g.disc(kx, ky, kr, inks[i].hex); kx -= step; }
      g.rect(kx - step * 0.3 - S * 0.04, ky - Math.max(0.5, S * 0.0009), S * 0.04, Math.max(1, S * 0.0018), C.K);
      ctx.restore();
      grain(ctx, W, H, Math.floor(rng() * 256), Math.floor(rng() * 256));
      return {
        pattern: fam.name, paletteName: paletteName, coloursUsed: palette.slice(), form: structure,
        traitList: [
          { name: 'Family', value: fam.name },
          { name: 'Palette', value: paletteName },
          { name: 'Ground', value: ground === 'paper' ? 'Paper Plate' : ground === 'obsidian' ? 'Obsidian' : 'Chroma Plate' },
          { name: 'Massing', value: structure }
        ]
      };
    }
  };
})();
