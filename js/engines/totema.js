// TOTEMA — museum-gallery neo-Bauhaus capsule-totem poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 1 of 8 spun out of KAPSULA's Capsule Totem family (KAPSULA is unchanged).
// Pure flat screenprint geometry on Canvas 2D: pills and capsules with true circular end-caps,
// discs in exact tangency, half-pill arches, horseshoes, cradled discs, nested concentric pills,
// hairline gutters or flush-locked joins, integer-pixel module stacks. No gradients, blur,
// shadows, 3D shading or text. Edge-to-edge retrofit (18 Dec 2026): no plate margin; the
// totem bleeds to all canvas edges over a colour-blocked ground (base + two opposite corner
// blocks, segmented plinths). A printer's colour key (every ink) is inset at bottom-right
// and a +/-2-level mono print grain is applied, so every palette colour stays present.
//
// Families (12; forcePattern ids in brackets; families 8-12 added in the 12-family minimum upgrade):
//   Stacked Spire [stacked-spire]    Twin Columns [twin-columns]     Split Capsule [split-capsule]
//   Arch & Pill [arch-and-pill]      Nested Chamber [nested-chamber] Cantilever Stack [cantilever-stack]
//   Totem Choir [totem-choir]
//   Totem Bridge [totem-bridge]   Mirror Gates [mirror-gates]
//   Pagoda Totem [pagoda-totem]   Articulated Totem [articulated-totem]
//   Totem Shrine [totem-shrine]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Structure (real seeded parameters, e.g. "5-Tier · Flush Tangency · Split Cap").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'stacked-spire', name: 'Stacked Spire', w: 5 },
    { id: 'twin-columns', name: 'Twin Columns', w: 5 },
    { id: 'split-capsule', name: 'Split Capsule', w: 5 },
    { id: 'arch-and-pill', name: 'Arch & Pill', w: 5 },
    { id: 'nested-chamber', name: 'Nested Chamber', w: 5 },
    { id: 'cantilever-stack', name: 'Cantilever Stack', w: 5 },
    { id: 'totem-choir', name: 'Totem Choir', w: 5 },
    { id: 'totem-bridge', name: 'Totem Bridge', w: 5 },
    { id: 'mirror-gates', name: 'Mirror Gates', w: 5 },
    { id: 'pagoda-totem', name: 'Pagoda Totem', w: 5 },
    { id: 'articulated-totem', name: 'Articulated Totem', w: 5 },
    { id: 'totem-shrine', name: 'Totem Shrine', w: 5 }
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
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
    return { cols: cols, G: G.hex, inks: inks, K: K.hex, pick: pick };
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

  /* ---------- exact geometry primitives ---------- */
  function Prim(ctx) {
    var g = { ctx: ctx };
    g.rect = function (x, y, w, h, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    g.disc = function (x, y, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
    g.rrectPath = function (x, y, w, h, r) {
      var m = Math.min(w, h) / 2, rr = Array.isArray(r) ? r : [r, r, r, r];
      var a = Math.min(rr[0], m), b = Math.min(rr[1], m), c = Math.min(rr[2], m), d = Math.min(rr[3], m);
      ctx.beginPath();
      ctx.moveTo(x + a, y); ctx.lineTo(x + w - b, y);
      if (b > 0) ctx.arc(x + w - b, y + b, b, -HP, 0); else ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h - c);
      if (c > 0) ctx.arc(x + w - c, y + h - c, c, 0, HP); else ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + d, y + h);
      if (d > 0) ctx.arc(x + d, y + h - d, d, HP, PI); else ctx.lineTo(x, y + h);
      ctx.lineTo(x, y + a);
      if (a > 0) ctx.arc(x + a, y + a, a, PI, PI * 1.5); else ctx.lineTo(x, y);
      ctx.closePath();
    };
    g.rrect = function (x, y, w, h, r, c) { if (w <= 0 || h <= 0) return; ctx.fillStyle = c; g.rrectPath(x, y, w, h, r); ctx.fill(); };
    g.capsule = function (x, y, w, h, c) { g.rrect(x, y, w, h, Math.min(w, h) / 2, c); };
    g.half = function (cx, cy, r, a0, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + PI); ctx.closePath(); ctx.fill(); };
    g.quarter = function (cx, cy, r, a0, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, a0, a0 + HP); ctx.closePath(); ctx.fill(); };
    g.clipCapsule = function (x, y, w, h, r) { ctx.save(); g.rrectPath(x, y, w, h, r === undefined ? Math.min(w, h) / 2 : r); ctx.clip(); };
    g.unclip = function () { ctx.restore(); };
    return g;
  }

  /* ---------- module vocabulary (column-local: x across, y down) ---------- */
  var FIXR = { disc: 1, eye: 1, splitDisc: 1, dome: 0.5, bowl: 0.5, pillH: 0.5, discPair: 0.5 };
  function isFixed(k) { return k === 'cradle' || FIXR[k] !== undefined; }
  function fixH(k, w, hair) { return k === 'cradle' ? Math.round(w * 0.5 + w * 0.31) : Math.round(w * FIXR[k]); }
  var VOC = {
    spire: { caps: ['dome', 'disc', 'eye', 'splitDisc', 'pillH', 'dome', 'discPair', 'cradle'], mids: ['disc', 'eye', 'splitDisc', 'dome', 'bowl', 'pillH', 'pillH', 'discPair', 'cradle'], stretch: ['arch', 'pillV', 'block', 'horseshoe', 'block'], bases: ['block', 'arch', 'pillV', 'horseshoe', 'block'] },
    arch: { caps: ['dome', 'dome', 'disc', 'cradle', 'splitDisc'], mids: ['cradle', 'dome', 'bowl', 'pillH', 'disc', 'cradle', 'dome'], stretch: ['arch', 'horseshoe', 'arch', 'pillV'], bases: ['horseshoe', 'arch', 'arch'] }
  };
  var CAPNAME = { dome: 'Dome', disc: 'Disc', eye: 'Eye', splitDisc: 'Split', pillH: 'Pill', discPair: 'Twin-Disc', cradle: 'Cradle', arch: 'Arch', pillV: 'Pill', block: 'Block', horseshoe: 'Horseshoe', bowl: 'Bowl' };

  // integer heights summing exactly to L (with gaps)
  function planColumn(rng, w, L, o, gap, forceBase) {
    var minS = Math.max(3, Math.round(w * 0.6));
    if (L < w * 1.3) return [{ k: pickA(rng, o.stretch), h: L }];
    var nS = Math.max(1, Math.min(3, Math.round(L / (w * 2.8))));
    var cap = pickA(rng, o.caps), base = forceBase || pickA(rng, o.bases), mids = [], i;
    var baseFixed = isFixed(base);
    var nStretchMid = nS - (baseFixed ? 0 : 1);
    for (i = 0; i < nStretchMid; i++) mids.push(pickA(rng, o.stretch));
    var budget = L - nS * minS - fixH(cap, w) - (baseFixed ? fixH(base, w) : 0) - (nS + 2) * gap;
    var target = budget * rng.range(0.45, 0.9), used = 0, last = cap;
    for (i = 0; i < 24; i++) {
      var k = pickA(rng, o.mids); if (k === last) continue;
      var hh = fixH(k, w) + gap; if (used + hh > target) break;
      mids.splice(rng.int(0, mids.length), 0, k); used += hh; last = k;
    }
    var items = [cap].concat(mids, [base]);
    function residual() {
      var s = 0, n = 0; items.forEach(function (k) { if (isFixed(k)) s += fixH(k, w); else n++; });
      return { r: L - s - gap * (items.length - 1), n: n };
    }
    var res = residual(), guard = 0;
    while ((res.n === 0 || res.r < res.n * minS) && guard++ < 40) {
      var fi = -1;
      for (i = items.length - 2; i >= 1; i--) if (isFixed(items[i])) { fi = i; break; }
      if (res.n === 0) items.splice(Math.max(1, items.length - 1), 0, pickA(rng, o.stretch));
      else if (fi >= 0) items.splice(fi, 1);
      else if (isFixed(items[0]) && items.length > 1) items.shift();
      else break;
      res = residual();
    }
    if (res.n === 0 || res.r < res.n) return [{ k: pickA(rng, o.stretch), h: L }];
    var wts = [], tw = 0;
    items.forEach(function (k) { var q = isFixed(k) ? 0 : rng.range(0.7, 1.4); wts.push(q); tw += q; });
    var out = [], acc = 0, left = res.r, sn = 0;
    items.forEach(function (k, j) {
      var h;
      if (isFixed(k)) h = fixH(k, w);
      else { sn++; h = sn === res.n ? left : Math.round(res.r * wts[j] / tw); left -= h; }
      out.push({ k: k, h: h }); acc += h;
    });
    return out;
  }

  function drawModule(g, C, rng, k, x, y, w, h, ex, hole, hair) {
    var A = C.pick(ex), B = C.pick(ex.concat([A]), { allowGround: true }), cx = x + w / 2, r = w / 2, v = rng(), a, cy = y + h / 2, t;
    if (k === 'disc') {
      g.disc(cx, cy, r, A);
      if (v < 0.4) { g.disc(cx, cy, r * 0.56, B); g.disc(cx, cy, r * 0.22, A); }
      else if (v < 0.75) { a = rng.int(0, 7) * PI / 4; g.disc(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3, r * 0.38, B); }
    } else if (k === 'eye') {
      g.rect(x, y, w, h, A); g.disc(cx, cy, r * 0.8, B);
      a = rng.int(0, 7) * PI / 4; g.disc(cx + Math.cos(a) * r * 0.32, cy + Math.sin(a) * r * 0.32, r * 0.32, C.pick([B, hole], { allowGround: true }));
    } else if (k === 'splitDisc') {
      a = [0, HP, PI / 4, -PI / 4][rng.int(0, 3)];
      g.half(cx, cy, r, a, A); g.half(cx, cy, r, a + PI, B);
      if (v < 0.5) g.disc(cx, cy, r * 0.2, C.pick([A, B], { allowGround: true }));
    } else if (k === 'dome') {
      g.half(cx, y + h, r, PI, A);
      if (v < 0.5) g.half(cx, y + h, r * 0.5, PI, B);
      else if (v < 0.8) g.disc(cx, y + h - r * 0.42, r * 0.22, B);
    } else if (k === 'bowl') {
      g.half(cx, y, r, 0, A);
      if (v < 0.5) g.half(cx, y, r * 0.5, 0, B);
      else if (v < 0.8) g.disc(cx, y + r * 0.42, r * 0.22, B);
    } else if (k === 'pillH') {
      g.capsule(x, y, w, h, A);
      var hr = h / 2;
      if (v < 0.35) { g.clipCapsule(x, y, w, h); g.rect(cx, y, w, h, B); g.rect(cx - hair / 2, y, hair, h, hole); g.unclip(); }
      else if (v < 0.75) { g.disc(rng() < 0.5 ? x + hr : x + w - hr, y + hr, hr * 0.5, B); }
    } else if (k === 'discPair') {
      g.disc(x + w / 4, cy, w / 4, A); g.disc(x + 3 * w / 4, cy, w / 4, B);
    } else if (k === 'cradle') {
      var rd = h - r, Ri = rd + Math.max(hair, w * 0.02);
      g.half(cx, y + rd, r, 0, A); g.half(cx, y + rd, Ri, 0, hole); g.disc(cx, y + rd, rd, B);
      if (v < 0.5) g.disc(cx, y + rd, rd * 0.36, C.pick([B, hole], { allowGround: true }));
    } else if (k === 'arch') {
      g.rrect(x, y, w, h, [r, r, 0, 0], A);
      t = w * 0.18;
      if (v < 0.4 && h > w * 0.9) g.rrect(x + t, y + t, w - 2 * t, h - t, [r - t, r - t, 0, 0], B);
      else if (v < 0.8) g.disc(cx, y + Math.min(r, h * 0.5), Math.min(r, h * 0.5) * 0.46, B);
    } else if (k === 'pillV') {
      g.capsule(x, y, w, h, A);
      t = Math.round(w * 0.2);
      if (v < 0.4 && h > w * 1.3) { g.capsule(x + t, y + t, w - 2 * t, h - 2 * t, hole); g.disc(cx, y + t + (w - 2 * t) / 2, (w - 2 * t) / 2 - Math.max(hair, w * 0.03), B); }
      else if (v < 0.8) { var sy = Math.round(y + h * rng.range(0.35, 0.65)); g.clipCapsule(x, y, w, h); g.rect(x, sy, w, y + h - sy, B); g.rect(x, sy - hair / 2, w, hair, hole); g.unclip(); }
    } else if (k === 'block') {
      g.rect(x, y, w, h, A);
      if (v < 0.4) {
        var n = clamp(Math.floor(h / (w * 0.2)), 2, 7), ph = h / (2 * n + 1);
        for (var i = 0; i < n; i++) g.capsule(x + w * 0.12, y + ph * (2 * i + 1), w * 0.76, ph, B);
      } else if (v < 0.75) g.disc(cx, cy, Math.min(w, h) * 0.36, B);
      else { var q = Math.min(w, h); g.quarter(rng() < 0.5 ? x : x + w, y + h, q, rng() < 0.5 ? -HP : PI, B); }
    } else if (k === 'horseshoe') {
      g.rrect(x, y, w, h, [r, r, 0, 0], A);
      var wi = w * 0.46, ri = wi / 2; t = (w - wi) / 2;
      if (h > t + ri) {
        g.rrect(cx - ri, y + t, wi, h - t, [ri, ri, 0, 0], hole);
        g.disc(cx, y + t + ri, ri - Math.max(hair, w * 0.025), B);
      }
    }
    return A;
  }
  function drawStack(g, C, rng, items, x, y, w, gap, ex0, hole, hair) {
    var prev = null, yy = y;
    items.forEach(function (it) {
      prev = drawModule(g, C, rng, it.k, x, yy, w, it.h, ex0.concat(prev ? [prev] : []), hole, hair);
      yy += it.h + gap;
    });
  }


  /* Edge-to-edge ground (18 Dec 2026 retrofit): base colour plus two opposite
     corner colour-blocks, so the ground itself varies along every canvas edge
     and the motif bleeds over it. Block colours are the palette inks with the
     strongest contrast to the base (deterministic); flip/size are seeded. */
  function groundField(g, C, rng, B, P0) {
    g.rect(B.x, B.y, B.w, B.h, P0);
    var p0 = hexRgb(P0);
    var pool = C.cols.filter(function (c) { return c.hex !== P0; })
      .sort(function (a, b) { return cdist(b.rgb, p0) - cdist(a.rgb, p0); });
    if (!pool.length) return;
    var A = pool[0], Bc = pool[0], bs = -1;
    pool.forEach(function (c) {
      var s = Math.min(cdist(c.rgb, p0), cdist(c.rgb, A.rgb));
      if (s > bs) { bs = s; Bc = c; }
    });
    C._gf = [A.hex, Bc.hex]; // backdrop picks exclude these so a backdrop can never merge with a ground block at an edge
    var flip = rng() < 0.5, bw = B.w * rng.range(0.3, 0.44), bh = B.h * rng.range(0.3, 0.44);
    if (flip) { g.rect(B.x, B.y, bw, bh, A.hex); g.rect(B.x + B.w - bw, B.y + B.h - bh, bw, bh, Bc.hex); }
    else { g.rect(B.x + B.w - bw, B.y, bw, bh, A.hex); g.rect(B.x, B.y + B.h - bh, bw, bh, Bc.hex); }
  }

  /* Segmented plinth: a full-width base drawn as alternating colour blocks
     (one block per motif column), so the bottom edge varies like the ground. */
  function segmentedBase(g, C, B, y, h, base, excl, n) {
    var alt = C.pick(excl.concat([base])), sw = B.w / n;
    for (var i = 0; i < n; i++) g.rect(B.x + i * sw, y, sw + 1, h, i % 2 ? alt : base);
  }

  /* ================= families ================= */
  function joinName(gap) { return gap ? 'Hairline Gutters' : 'Flush Tangency'; }

  // 1. Stacked Spire
  function famSpire(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, ctx = g.ctx;
    groundField(g, C, rng, B, P0);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)), ex = [P0], items, i;
    if (asp > 1.3 && rng() < 0.45) {
      var th = Math.round(B.h * rng.range(0.36, 0.46));
      items = planColumn(rng, th, B.w, VOC.spire, gap);
      ctx.save(); ctx.transform(0, -1, 1, 0, B.x, B.y + B.h);
      drawStack(g, C, rng, items, 0, 0, th, gap, ex, P0, hair);
      ctx.restore();
      var avail = B.h - th - Math.max(gap, hair), ns = rng.int(1, asp > 1.6 ? 3 : 2);
      var sw = Math.round(Math.min(avail / 2.1, B.w * 0.15));
      for (i = 0; i < ns; i++) {
        var hh = Math.round(avail * (ns === 1 ? 1 : rng.range(0.62, 1)));
        var xs = Math.round(B.x + B.w * (i + 1) / (ns + 1) - sw / 2);
        drawStack(g, C, rng, planColumn(rng, sw, hh, VOC.spire, gap), xs, B.y + avail - hh, sw, gap, ex, P0, hair);
      }
      return items.length + '-Tier Reclining · ' + joinName(gap) + ' · ' + CAPNAME[items[0].k] + ' Cap';
    }
    var cw = Math.round(asp < 0.9 ? Math.min(B.w * rng.range(0.44, 0.58), B.h / 2.0) : Math.min(B.w * rng.range(0.3, 0.4), B.h / rng.range(2.2, 2.8)));
    var cx0 = Math.round(B.x + (B.w - cw) / 2);
    items = planColumn(rng, cw, B.h, VOC.spire, gap);
    drawStack(g, C, rng, items, cx0, B.y, cw, gap, ex, P0, hair);
    var side = (B.w - cw) / 2, fw = Math.round(cw * rng.range(0.42, 0.58));
    var nf = clamp(Math.floor((side - fw * 0.25) / (fw * 1.3)), 0, 2), sat = '';
    if (nf >= 1) {
      var s = (side - nf * fw) / (nf + 0.55);
      for (i = 0; i < nf; i++) {
        var hj = Math.round(B.h * (0.8 - i * 0.17) * rng.range(0.82, 1));
        var plan = planColumn(rng, fw, hj, VOC.spire, gap);
        var off = Math.round(s * (i + 1) + fw * i);
        drawStack(g, C, rng, plan, cx0 - off - fw, B.y + B.h - hj, fw, gap, ex, P0, hair);
        drawStack(g, C, rng, plan, cx0 + cw + off, B.y + B.h - hj, fw, gap, ex, P0, hair);
      }
      sat = ' · ' + nf * 2 + ' Satellites';
    } else if (side > S * 0.05) {
      var rr = Math.min(side - Math.max(gap, hair * 2), cw * 0.42), k = clamp(Math.floor(B.h / (2 * rr)), 1, 6), kk = rng.int(1, k), cl = null;
      for (i = 0; i < kk; i++) {
        var cyy = B.y + B.h - rr - i * 2 * rr;
        cl = C.pick([P0, cl]); g.half(B.x, cyy, rr, -HP, cl);
        g.half(B.x + B.w, B.y + rr + i * 2 * rr, rr, HP, C.pick([P0, cl]));
      }
    }
    return items.length + '-Tier · ' + joinName(gap) + ' · ' + CAPNAME[items[0].k] + ' Cap' + sat;
  }

  // 2. Twin Columns
  function famTwin(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, ctx = g.ctx, i, c;
    groundField(g, C, rng, B, P0);
    var n = asp < 0.8 ? 2 : asp < 1.15 ? (rng() < 0.6 ? 2 : 3) : asp < 1.5 ? 3 : (rng() < 0.5 ? 3 : 4);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007));
    var gr = rng.range(0.32, 0.55), side = rng.range(0.1, 0.3);
    var cw = Math.floor(Math.min(B.w / (n + (n - 1) * gr + 2 * side), B.h / 2.1));
    var cg = Math.round(cw * gr), tot = n * cw + (n - 1) * cg, x0 = Math.round(B.x + (B.w - tot) / 2);
    var nb = B.h / cw > 4.6 ? rng.int(1, 2) : 1, hb = Math.round(cw * rng.range(0.4, 0.52));
    var avail = B.h - nb * (hb + 2 * gap), wts = [], tw = 0;
    for (i = 0; i <= nb; i++) { var q = rng.range(0.6, 1.4); wts.push(q); tw += q; }
    var resp = pickA(rng, ['Mirror', 'Inverse', 'Echo']), y = B.y, left = avail;
    var ring = Math.max(hair, gap);
    for (var s = 0; s <= nb; s++) {
      var sh = s === nb ? left : Math.round(avail * wts[s] / tw); left -= sh;
      var plan0 = planColumn(rng, cw, sh, VOC.spire, gap), plan1 = resp === 'Echo' ? planColumn(rng, cw, sh, VOC.spire, gap) : plan0;
      for (c = 0; c < n; c++) {
        var xc = x0 + c * (cw + cg), odd = c % 2 === 1;
        if (resp === 'Inverse' && odd) { ctx.save(); ctx.transform(1, 0, 0, -1, 0, 2 * y + sh); }
        drawStack(g, C, rng, odd ? plan1 : plan0, xc, y, cw, gap, [P0], P0, hair);
        if (resp === 'Inverse' && odd) ctx.restore();
      }
      // gap ornaments: tangent disc chains or single discs in the inter-column channels
      var d = cg - 2 * ring;
      if (d >= 6) for (c = 0; c < n - 1; c++) {
        var gx = x0 + (c + 1) * cw + c * cg + cg / 2, mode = rng();
        var cnt = Math.floor(sh / d), col = null;
        if (mode < 0.5 && cnt >= 1) {
          var y0 = y + (sh - cnt * d) / 2;
          for (i = 0; i < cnt; i++) { col = C.pick([P0, col]); g.disc(gx, y0 + d * (i + 0.5), d / 2, col); }
        } else if (mode < 0.85) g.disc(gx, y + sh / 2, d / 2, C.pick([P0]));
      }
      y += sh;
      if (s < nb) {
        y += gap;
        var bc = C.pick([P0]);
        g.capsule(x0, y, tot, hb, bc);
        var rv = rng() < 0.6;
        for (c = 0; c < n; c++) {
          var rx = x0 + c * (cw + cg) + cw / 2;
          if (rv) g.disc(rx, y + hb / 2, hb * 0.32, C.pick([bc], { allowGround: true }));
        }
        if (cg > hb) for (c = 0; c < n - 1; c++) g.disc(x0 + (c + 1) * cw + c * cg + cg / 2, y + hb / 2, hb * 0.5 - ring, C.pick([bc]));
        y += hb + gap;
      }
    }
    return ['', '', 'Twin', 'Triple', 'Quad'][n] + ' Columns · ' + nb + (nb > 1 ? ' Bridges' : ' Bridge') + ' · ' + resp + ' Response';
  }

  // local frame helper: vertical frame (LW across, LH along) — horizontal panels rotate 90°
  function frame(ctx, B, horiz) {
    ctx.save();
    if (horiz) ctx.transform(0, -1, 1, 0, B.x, B.y + B.h); else ctx.translate(B.x, B.y);
    return horiz ? { w: B.h, h: B.w } : { w: B.w, h: B.h };
  }

  // 3. Split Capsule
  function famSplit(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, ctx = g.ctx, i;
    groundField(g, C, rng, B, P0);
    var horiz = asp > 1.5 && rng() < 0.4, F = frame(ctx, B, horiz);
    var cw0 = Math.min(F.w, F.h / rng.range(1.9, 2.5)), cg = Math.max(hair * 3, Math.round(cw0 * rng.range(0.07, 0.16)));
    var n = clamp(Math.floor((F.w + cg) / (cw0 + cg)), 1, 4);
    var cw = Math.floor(Math.min((F.w - (n - 1) * cg) / n, F.h / 1.8)), tot = n * cw + (n - 1) * cg, x0 = Math.round((F.w - tot) / 2);
    var mode = pickA(rng, ['bands', 'diagonal', 'caps']), stagger = n > 1 && rng() < 0.5, eyes = 0, maxB = 0;
    var gut = rng() < 0.65 ? hair : 0;
    for (var c = 0; c < n; c++) {
      var hc = stagger ? Math.round(F.h * rng.range(0.74, 1)) : F.h, x = x0 + c * (cw + cg), y = stagger && c % 2 ? 0 : F.h - hc, cx = x + cw / 2;
      var A = C.pick([P0]);
      g.clipCapsule(x, y, cw, hc);
      g.rect(x, y, cw, hc, A);
      if (mode === 'bands') {
        var nb = rng.int(2, 5), cuts = [], prev = A;
        for (i = 1; i < nb; i++) cuts.push(y + cw * 0.5 + (hc - cw) * (i / nb + rng.range(-0.25, 0.25) / nb));
        cuts.sort(function (a, b) { return a - b; });
        for (i = 0; i < cuts.length; i++) { prev = C.pick([P0, prev]); g.rect(x, Math.round(cuts[i]), cw, y + hc - Math.round(cuts[i]), prev); }
        if (gut) for (i = 0; i < cuts.length; i++) g.rect(x, Math.round(cuts[i]) - gut / 2, cw, gut, P0);
        maxB = Math.max(maxB, nb);
      } else if (mode === 'diagonal') {
        var py = y + hc * rng.range(0.38, 0.62), sg = rng() < 0.5 ? 1 : -1, big = hc + cw, Bc = C.pick([P0, A]);
        ctx.save(); ctx.translate(cx, py); ctx.rotate(sg * PI / 4);
        ctx.fillStyle = Bc; ctx.fillRect(-big, 0, 2 * big, big);
        if (rng() < 0.5) { ctx.fillStyle = C.pick([P0, Bc, A], { allowGround: true }); ctx.fillRect(-big, cw * 0.45, 2 * big, big); if (gut) { ctx.fillStyle = P0; ctx.fillRect(-big, cw * 0.45 - gut / 2, 2 * big, gut); } maxB = Math.max(maxB, 3); }
        else maxB = Math.max(maxB, 2);
        if (gut) { ctx.fillStyle = P0; ctx.fillRect(-big, -gut / 2, 2 * big, gut); }
        ctx.restore();
      } else {
        var L1 = C.pick([P0, A]), R1 = C.pick([P0, A, L1], { allowGround: true }), cap = Math.round(cw / 2);
        g.rect(x, y, cw / 2, cap, L1); g.rect(cx, y, cw / 2, cap, R1);
        g.rect(x, y + hc - cap, cw / 2, cap, R1); g.rect(cx, y + hc - cap, cw / 2, cap, L1);
        if (gut) { g.rect(x, y + cap - gut / 2, cw, gut, P0); g.rect(x, y + hc - cap - gut / 2, cw, gut, P0); g.rect(cx - gut / 2, y, gut, cap, P0); g.rect(cx - gut / 2, y + hc - cap, gut, cap, P0); }
        maxB = 3;
      }
      g.unclip();
      if (rng() < 0.75) {
        var E = C.pick([P0, A], { allowGround: true }); eyes++;
        g.disc(cx, y + cw / 2, cw * 0.3, E);
        var a = rng.int(0, 7) * PI / 4; g.disc(cx + Math.cos(a) * cw * 0.1, y + cw / 2 + Math.sin(a) * cw * 0.1, cw * 0.13, C.pick([E, P0]));
      }
      if (rng() < 0.3) { eyes++; g.disc(cx, y + hc - cw / 2, cw * 0.18, C.pick([P0, A], { allowGround: true })); }
    }
    ctx.restore();
    return n + (n > 1 ? ' Capsules' : ' Capsule') + ' · ' + (mode === 'bands' ? maxB + '-Band Split' : mode === 'diagonal' ? 'Diagonal Split' : 'Split Caps') + ' · ' + eyes + (eyes === 1 ? ' Eye' : ' Eyes');
  }

  // 4. Arch & Pill
  function rainbow(g, C, cx, cy, R, L, P0, gut) {
    var t = R / (L + 0.6), prev = P0, cols = [];
    for (var i = 0; i < L; i++) {
      prev = C.pick([P0, prev]); cols.push(prev);
      g.half(cx, cy, R - i * t, PI, prev);
      if (gut) g.half(cx, cy, R - (i + 1) * t + gut, PI, P0);
    }
    g.half(cx, cy, R - L * t, PI, C.pick([P0, prev], { allowGround: true }));
  }
  function famArch(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i;
    groundField(g, C, rng, B, P0);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)), gut = rng() < 0.6 ? Math.max(1, hair) : 0;
    if (rng() < 0.45) {
      var L = rng.int(3, 5), R, cx = B.x + B.w / 2, cy = B.y + B.h;
      if (asp < 1.15) {
        R = Math.round(B.w * rng.range(0.42, 0.5));
        var cw = Math.round(R * rng.range(0.62, 0.88)), colH = B.h - R - gap;
        if (colH < cw * 1.4) { R = Math.round((B.h - cw * 1.4) * 0.95); colH = B.h - R - gap; }
        rainbow(g, C, cx, cy, R, L, P0, gut);
        drawStack(g, C, rng, planColumn(rng, cw, colH, VOC.arch, gap, 'disc'), Math.round(cx - cw / 2), B.y, cw, gap, [P0], P0, hair);
        segmentedBase(g, C, B, B.y + B.h * 0.945, B.h * 0.055, C.pick([P0]), [P0], 5);
        return L + '-Ring Grand Arch · Tangent Column · ' + joinName(gap);
      }
      R = Math.round(Math.min(B.h * rng.range(0.8, 0.98), B.w * 0.3));
      rainbow(g, C, cx, cy, R, L, P0, gut);
      var top = B.h - R - Math.max(gap, hair);
      if (top > S * 0.06) { var rs = Math.min(top / 2, R * 0.45); g.disc(cx, B.y + top - rs, rs, C.pick([P0])); }
      var sideW = B.w / 2 - R - Math.max(gap * 2, Math.round(S * 0.02));
      var nc = sideW > R * 0.95 ? 2 : 1, cg2 = Math.max(gap, Math.round(S * 0.012)), cw2 = Math.floor(Math.min((sideW - (nc - 1) * cg2) / nc, B.h / 1.7));
      for (i = 0; i < nc; i++) {
        var hh = Math.round(B.h * (i === 0 ? rng.range(0.78, 1) : rng.range(0.55, 0.8)));
        var plan = planColumn(rng, cw2, hh, VOC.arch, gap);
        var xl = Math.round(cx - R - Math.max(gap * 2, Math.round(S * 0.02)) - (i + 1) * cw2 - i * cg2);
        drawStack(g, C, rng, plan, xl, B.y + B.h - hh, cw2, gap, [P0], P0, hair);
        drawStack(g, C, rng, plan, Math.round(2 * cx - xl - cw2), B.y + B.h - hh, cw2, gap, [P0], P0, hair);
      }
      segmentedBase(g, C, B, B.y + B.h * 0.945, B.h * 0.055, C.pick([P0]), [P0], 5);
      return L + '-Ring Grand Arch · ' + nc * 2 + ' Flank Stacks · ' + joinName(gap);
    }
    var n = asp < 0.8 ? (rng() < 0.5 ? 1 : 2) : clamp(Math.round(B.w / (B.h * rng.range(0.36, 0.5))), 2, 6);
    var cgp = gap ? gap : (rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)));
    var cwA = n === 1 ? Math.round(Math.min(B.w * rng.range(0.5, 0.66), B.h / 1.8)) : Math.floor(Math.min((B.w - (n - 1) * cgp) / n, B.h / 1.7));
    var totA = n * cwA + (n - 1) * cgp, xa = Math.round(B.x + (B.w - totA) / 2), arches = 0;
    for (i = 0; i < n; i++) {
      var tt = n === 1 ? 0 : Math.abs(i - (n - 1) / 2) / ((n - 1) / 2);
      var hA = Math.round(B.h * (n === 1 ? 1 : Math.max(0.55, 1 - 0.38 * tt * rng.range(0.6, 1.1))));
      var pl = planColumn(rng, cwA, hA, VOC.arch, gap);
      pl.forEach(function (it) { if (it.k === 'arch' || it.k === 'horseshoe' || it.k === 'dome' || it.k === 'cradle') arches++; });
      drawStack(g, C, rng, pl, xa + i * (cwA + cgp), B.y + B.h - hA, cwA, gap, [P0], P0, hair);
    }
    segmentedBase(g, C, B, B.y + B.h * 0.945, B.h * 0.055, C.pick([P0]), [P0], Math.max(3, n));
    return n + (n > 1 ? ' Stacks' : ' Stack') + ' · ' + arches + ' Arches · ' + joinName(gap);
  }

  // 5. Nested Chamber
  function famNested(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, ctx = g.ctx, i, c;
    groundField(g, C, rng, B, P0);
    var horiz = asp > 1.55 && rng() < 0.4, F = frame(ctx, B, horiz), ra = F.w / F.h;
    var n = ra < 0.72 ? 1 : ra < 1.2 ? (rng() < 0.6 ? 1 : 2) : ra < 1.6 ? 2 : 3;
    var cg = Math.round(F.w * rng.range(0.03, 0.06)), cw = Math.floor(Math.min((F.w - (n - 1) * cg) / n, F.h / 1.25));
    var tot = n * cw + (n - 1) * cg, x0 = Math.round((F.w - tot) / 2);
    var mode = pickA(rng, ['Concentric', 'Base-Tangent', 'Crown-Tangent']), gut = rng() < 0.5 ? Math.max(1, hair) : 0;
    var L = rng.int(3, 6), coreK = pickA(rng, ['Orb Chain', 'Stepped Pills', 'Split Nucleus']), tf = rng.range(0.48, 0.6);
    for (c = 0; c < n; c++) {
      var X = x0 + c * (cw + cg), H = F.h, t = cw * 0.5 * tf / L, prev = P0;
      function rectAt(k) {
        var dx = k * t, dt = mode === 'Crown-Tangent' ? 0 : k * t * (mode === 'Base-Tangent' ? 1.7 : 1), db = mode === 'Base-Tangent' ? 0 : k * t * (mode === 'Crown-Tangent' ? 1.7 : 1);
        return [X + dx, dt, cw - 2 * dx, H - dt - db];
      }
      for (i = 0; i < L; i++) {
        var q = rectAt(i);
        if (gut && i > 0) {
          var gx = q[0] - gut, gt = mode === 'Crown-Tangent' ? q[1] : q[1] - gut, gb = mode === 'Base-Tangent' ? q[1] + q[3] : q[1] + q[3] + gut;
          g.capsule(gx, gt, q[2] + 2 * gut, gb - gt, P0);
        }
        prev = C.pick([prev, P0]); g.capsule(q[0], q[1], q[2], q[3], prev);
      }
      var cr = rectAt(L), cx = cr[0] + cr[2] / 2, cwc = cr[2], chc = cr[3], cy0 = cr[1];
      var core = C.pick([prev, P0], { allowGround: true });
      if (gut) g.capsule(cr[0] - gut, mode === 'Crown-Tangent' ? cy0 : cy0 - gut, cwc + 2 * gut, chc + (mode === 'Concentric' ? 2 * gut : gut), P0);
      g.capsule(cr[0], cy0, cwc, chc, core);
      var pad = Math.max(hair, cwc * 0.08), col = core;
      if (coreK === 'Orb Chain') {
        var d = cwc - 2 * pad, k = Math.max(1, Math.floor((chc - 2 * pad) / d)), yy = cy0 + (chc - k * d) / 2;
        for (i = 0; i < k; i++) { col = C.pick([core, col]); g.disc(cx, yy + d * (i + 0.5), d / 2, col); }
      } else if (coreK === 'Stepped Pills') {
        var rn = cwc / 2 - pad; g.disc(cx, cy0 + cwc / 2, rn, C.pick([core]));
        var ph = Math.max(2, cwc * 0.22), gp = Math.max(hair, ph * 0.3), yy2 = cy0 + cwc + gp, wmax = cwc - 2 * pad, j = 0;
        while (yy2 + ph <= cy0 + chc - cwc * 0.5 && j < 12) {
          var pw = Math.max(ph, wmax * (1 - j * 0.12)); col = C.pick([core, col]);
          g.capsule(cx - pw / 2, yy2, pw, ph, col); yy2 += ph + gp; j++;
        }
      } else {
        var rn2 = cwc / 2 - pad, ccy = cy0 + chc / 2, a = [PI / 4, -PI / 4, 0][rng.int(0, 2)];
        var n1 = C.pick([core]), n2 = C.pick([core, n1], { allowGround: true });
        g.half(cx, ccy, rn2, a, n1); g.half(cx, ccy, rn2, a + PI, n2); g.disc(cx, ccy, rn2 * 0.24, C.pick([n1, n2]));
        var ro = Math.min(rn2 * 0.55, (chc / 2 - rn2 - 2 * pad) / 2);
        if (ro >= 2) { var oc = C.pick([core]); g.disc(cx, ccy - rn2 - ro - pad, ro, oc); g.disc(cx, ccy + rn2 + ro + pad, ro, C.pick([core, oc])); }
      }
    }
    ctx.restore();
    return L + '-Level · ' + mode + ' · ' + coreK;
  }

  // 6. Cantilever Stack
  function famCantilever(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i, r;
    groundField(g, C, rng, B, P0);
    var nst = asp > 1.45 ? 2 : 1, gap = Math.max(2, Math.round(S * 0.0065)), rg = Math.round(B.w * 0.05);
    var rw = (B.w - (nst - 1) * rg) / nst, lean = rng() < 0.5 ? -1 : 1, nL = rng.int(4, 7), totalL = 0;
    for (r = 0; r < nst; r++) {
      var rx = B.x + r * (rw + rg), ry = B.y, rh = B.h, dir = r % 2 ? -lean : lean;
      var hb = Math.round(rh * rng.range(0.09, 0.13)), bw = Math.round(rw * rng.range(0.78, 0.95)), bx = Math.round(rx + (rw - bw) * rng.range(0.25, 0.75));
      var bc = C.pick([P0]);
      g.capsule(bx, ry + rh - hb, bw, hb, bc);
      if (rng() < 0.5) { var nd = clamp(Math.floor(bw / (hb * 1.4)), 2, 9), dc = C.pick([bc, P0], { allowGround: true }); for (i = 0; i < nd; i++) g.disc(bx + hb / 2 + (bw - hb) * i / (nd - 1), ry + rh - hb / 2, hb * 0.18, dc); }
      var Ht = rh - hb - nL * gap, wts = [], tw = 0;
      for (i = 0; i < nL; i++) { var q = (i === nL - 1 ? 1.1 : rng.range(0.6, 1.4)) * (1 - i * 0.04); wts.push(q); tw += q; }
      var y = ry + rh - hb - gap, pL = bx, pR = bx + bw, prev = bc, left = Ht;
      for (i = 0; i < nL; i++) {
        var h = i === nL - 1 ? left : Math.round(Ht * wts[i] / tw); left -= h;
        var top = i === nL - 1, k = top ? pickA(rng, ['disc', 'dome', 'disc']) : pickA(rng, ['pill', 'pill', 'slab', 'disc', 'pill', 'slab']);
        var w = k === 'disc' ? h : k === 'dome' ? 2 * h : Math.min(rw, Math.round(h * rng.range(2.2, 4.6)));
        if (k === 'dome' && w > rw) { w = rw; }
        var span = pR - pL, x;
        if (k === 'disc' || k === 'dome') x = pL + span * rng.range(0.3, 0.7) - w / 2;
        else if (dir > 0) x = pL + span * rng.range(0.25, 0.6); else x = pR - span * rng.range(0.25, 0.6) - w;
        var minOv = Math.min(w, span) * 0.3;
        x = clamp(x, pL + minOv - w, pR - minOv); x = Math.round(clamp(x, rx, rx + rw - w));
        var col = C.pick([P0, prev]), B2 = C.pick([P0, col], { allowGround: true }), yt = y - h, v = rng();
        if (k === 'pill') {
          g.capsule(x, yt, w, h, col);
          if (v < 0.5) g.disc(dir > 0 ? x + w - h / 2 : x + h / 2, yt + h / 2, h * 0.28, B2);
          else if (v < 0.75) g.capsule(x + h * 0.25, yt + h * 0.35, w - h * 0.5, h * 0.3, P0);
        } else if (k === 'slab') {
          g.rrect(x, yt, w, h, dir > 0 ? [0, h / 2, h / 2, 0] : [h / 2, 0, 0, h / 2], col);
          if (v < 0.6) g.disc(dir > 0 ? x + w - h / 2 : x + h / 2, yt + h / 2, h * 0.3, B2);
        } else if (k === 'disc') {
          var rr2 = w / 2; g.disc(x + rr2, yt + h / 2, rr2, col);
          if (v < 0.5) { g.disc(x + rr2, yt + h / 2, rr2 * 0.55, B2); g.disc(x + rr2, yt + h / 2, rr2 * 0.22, col); }
          else if (v < 0.8) g.half(x + rr2, yt + h / 2, rr2, dir > 0 ? -HP : HP, B2);
        } else {
          var rdm = w / 2; g.half(x + rdm, y, rdm, PI, col);
          if (v < 0.6) g.half(x + rdm, y, rdm * 0.5, PI, B2);
        }
        if (k === 'disc' || k === 'dome') { pL = x + w * 0.25; pR = x + w * 0.75; } else { pL = x; pR = x + w; }
        prev = col; dir = -dir; y = yt - gap;
      }
      totalL += nL;
    }
    return (nst > 1 ? '2×' : '') + nL + '-Layer · ' + (lean > 0 ? 'Right' : 'Left') + ' Lean · Hairline Joints';
  }

  // 7. Totem Choir
  function famChoir(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i;
    groundField(g, C, rng, B, P0);
    var N = clamp(Math.round(4 + (asp - 0.56) / (1.78 - 0.56) * 3 + rng.range(-0.5, 0.5)), 4, 7);
    var pb = Math.round(B.h * rng.range(0.06, 0.1)), pc = C.pick([P0]);
    segmentedBase(g, C, B, B.y + B.h - pb, pb, pc, [P0], N);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007));
    var gr = rng.range(0.24, 0.5), cw = Math.floor(Math.min(B.w / (N + (N - 1) * gr + 2 * gr * 0.9), (B.h - pb) / 3.4));
    var cg = Math.round(cw * gr), tot = N * cw + (N - 1) * cg, x0 = Math.round(B.x + (B.w - tot) / 2);
    var profile = pickA(rng, ['Organ', 'Ascending', 'Cadence', 'Cascade']), flip = rng() < 0.5, slots = 0;
    var avail = B.h - pb - gap, maxPipe = avail - cw - Math.max(gap, hair);
    for (i = 0; i < N; i++) {
      var t = N > 1 ? i / (N - 1) : 0.5, f;
      if (flip && profile === 'Ascending') t = 1 - t;
      f = profile === 'Organ' ? 1 - 0.55 * Math.pow(Math.abs(2 * t - 1), 1.3) : profile === 'Ascending' ? 0.45 + 0.55 * t : profile === 'Cadence' ? (i % 2 ? 0.62 : 0.97) : 0.45 + 0.55 * Math.abs(2 * t - 1);
      f = clamp(f * rng.range(0.94, 1.04), 0.3, 1);
      var capD = rng() < 0.75 ? Math.round(cw * rng.range(0.6, 1)) : 0;
      var h = Math.round(Math.max(cw * 1.5, (capD ? maxPipe : avail) * f));
      var x = x0 + i * (cw + cg), yb = B.y + B.h - pb - gap, y = yb - h, cx = x + cw / 2;
      var full = rng() < 0.4, rads = full ? cw / 2 : [cw / 2, cw / 2, 0, 0];
      var A = C.pick([P0, pc]);
      g.clipCapsule(x, y, cw, h, rads);
      g.rect(x, y, cw, h, A);
      var ns = rng.int(1, 4), prev = A;
      for (var s = 1; s < ns; s++) {
        var sy = Math.round(y + cw * 0.5 + (h - cw) * s / ns);
        prev = C.pick([P0, prev]); g.rect(x, sy, cw, yb - sy, prev);
        g.rect(x, sy - hair / 2, cw, hair, P0); slots++;
      }
      g.unclip();
      if (rng() < 0.5) g.disc(cx, y + cw / 2, cw * 0.24, C.pick([A, P0], { allowGround: true }));
      if (capD) {
        var cgp = rng() < 0.5 ? 0 : Math.max(gap, hair * 2);
        g.disc(cx, y - cgp - capD / 2, capD / 2, C.pick([P0, A]));
      }
    }
    return N + ' Pipes · ' + profile + ' Profile · ' + slots + (slots === 1 ? ' Slot' : ' Slots');
  }

  /* ================= 12-family expansion (min12 batch 2) ================= */
  function clipPanel(g, B) { g.ctx.save(); g.ctx.beginPath(); g.ctx.rect(B.x, B.y, B.w, B.h); g.ctx.clip(); }

  // 8. Totem Bridge — capsule-stack piers carrying a cantilevered capsule deck over arched bays and a stepped reflection
  function famBridge(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i, k, j;
    clipPanel(g, B); groundField(g, C, rng, B, P0);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)), ring = Math.max(gap, hair);
    var np = clamp(Math.round(asp * 1.5 + rng.range(-0.45, 0.45)), 2, 4), nd = asp < 0.8 ? 2 : 1;
    var wb = Math.round(B.h * rng.range(0.11, 0.15)), Wc = C.pick([P0]), wy = B.y + B.h - wb;
    segmentedBase(g, C, B, wy, wb, Wc, [P0], np * 2 + 1);
    var pw = Math.round(Math.min(B.w / (np * 2.3 + 0.6), B.h * 0.16));
    var span = (B.w - np * pw) / (np - 1 + 0.9), ov = (B.w - np * pw - (np - 1) * span) / 2;
    var dt = Math.max(4, Math.round(pw * rng.range(0.45, 0.6))), DK = C.pick([P0, Wc]), SP = C.pick([P0, DK]);
    var top = B.y + Math.round(B.h * rng.range(0.24, 0.32)), yd = [];
    for (k = 0; k < nd; k++) yd.push(Math.round(top + k * (wy - top) * 0.48));
    var px = []; for (i = 0; i < np; i++) px.push(Math.round(B.x + ov + i * (pw + span)));
    var lan = rng() < 0.6, nl = 0;
    for (k = 0; k < nd; k++) {
      var by = yd[k] + dt, bb = k + 1 < nd ? yd[k + 1] : wy, bh = bb - by;
      for (i = 0; i < np - 1; i++) {
        var bx = px[i] + pw, bw = px[i + 1] - bx;
        g.rect(bx, by, bw, bh, SP);
        var ow = Math.min(bw - 2 * Math.max(ring, Math.round(bw * 0.07)), 2 * (bh - ring * 2) * 0.9), oh = Math.max(ow / 2 + 1, bh - Math.max(ring * 2, Math.round(bw * 0.1)));
        var ox = bx + (bw - ow) / 2, ocx = ox + ow / 2;
        g.rrect(ox, bb - oh, ow, oh, [ow / 2, ow / 2, 0, 0], P0);
        if (lan && oh > ow * 0.75) {
          var lr = ow * 0.2, lcy = bb - oh + ow / 2 + lr * 0.4, lc = C.pick([P0, SP]);
          g.rect(ocx - hair / 2, bb - oh, hair, lcy - (bb - oh), lc); g.disc(ocx, lcy, lr, lc); g.disc(ocx, lcy, lr * 0.42, C.pick([lc, P0], { allowGround: true })); nl++;
        }
        if (k === nd - 1) for (j = 0; j < 3; j++) {
          var rw = ow * (1 - j * 0.27), rh = Math.max(2, wb * 0.13);
          g.capsule(ocx - rw / 2, wy + wb * 0.16 + j * wb * 0.27, rw, rh, j % 2 ? SP : P0);
        }
      }
    }
    var hs = [];
    for (i = 0; i < np; i++) hs.push(i < np / 2 ? rng.range(0.55, 1) : hs[np - 1 - i]);
    for (i = 0; i < np; i++) {
      var ys = yd[0] - gap - B.y;
      if (ys > pw * 0.6) { var fh = Math.round(ys * hs[i]); drawStack(g, C, rng, planColumn(rng, pw, fh, VOC.spire, gap), px[i], yd[0] - gap - fh, pw, gap, [P0], P0, hair); }
      for (k = 0; k < nd; k++) {
        var y0 = yd[k] + dt + gap, y1 = (k + 1 < nd ? yd[k + 1] - gap : wy);
        drawStack(g, C, rng, planColumn(rng, pw, y1 - y0, VOC.spire, gap), px[i], y0, pw, gap, [P0, SP], P0, hair);
      }
      g.rect(px[i] - pw * 0.12, wy, pw * 1.24, Math.round(wb * 0.22), DK);
    }
    for (k = 0; k < nd; k++) {
      var dx0 = B.x + ov * 0.25, dw = B.w - ov * 0.5;
      g.capsule(dx0, yd[k], dw, dt, DK);
      var rc = C.pick([DK, P0], { allowGround: true });
      for (i = 0; i < np; i++) g.disc(px[i] + pw / 2, yd[k] + dt / 2, dt * 0.22, rc);
      var cr = Math.min(dt * 0.95, ov * 0.3);
      if (cr > 2) { g.half(dx0 + dt / 2, yd[k] + dt, cr, 0, SP); g.half(dx0 + dw - dt / 2, yd[k] + dt, cr, 0, SP); }
    }
    g.unclip();
    return np + '-Pier Bridge · ' + nd + (nd > 1 ? ' Decks' : ' Deck') + ' · ' + joinName(gap) + (nl ? ' · ' + nl + ' Lanterns' : ' · Open Bays');
  }

  // 9. Mirror Gates — exactly mirrored totem columns flanking a nested arch portal under a capsule lintel
  function famGates(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i, k, ctx = g.ctx;
    clipPanel(g, B); groundField(g, C, rng, B, P0);
    var ng = asp > 1.45 ? 2 : 1, gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)), ring = Math.max(gap, hair);
    var gw = B.w / ng, motif = pickA(rng, ['Sun', 'Eye', 'Moon']), nIn = rng.int(1, 3);
    var pb = Math.round(B.h * rng.range(0.045, 0.07)), PL = C.pick([P0]);
    segmentedBase(g, C, B, B.y + B.h - pb, pb, PL, [P0], 5);
    var yb = B.y + B.h - pb;
    for (k = 0; k < ng; k++) {
      var gx = B.x + k * gw, cw = Math.round(Math.min(gw * rng.range(0.16, 0.21), B.h / 3.3)), side = Math.round(gw * 0.07);
      var lx = Math.round(gx + side), rx = Math.round(gx + gw - side - cw);
      var lt = Math.round(cw * rng.range(0.55, 0.72)), ly = B.y + Math.round(B.h * rng.range(0.13, 0.2));
      var ax = lx + cw + ring, aw = rx - ring - ax, ay = ly + lt + ring, ah = yb - ay;
      var PA = C.pick([P0, PL]), prev = PA, t = Math.round(aw * 0.09), lastW = aw, lastI = 0;
      g.rrect(ax, ay, aw, ah, [aw / 2, aw / 2, 0, 0], PA);
      for (i = 1; i <= nIn; i++) { var ww = aw - 2 * i * t; if (ww < aw * 0.4) break; prev = C.pick([prev, P0], { allowGround: true }); g.rrect(ax + i * t, ay + i * t, ww, ah - i * t, [ww / 2, ww / 2, 0, 0], prev); lastW = ww; lastI = i; }
      var mcx = ax + aw / 2, mcy = ay + lastI * t + lastW / 2, mr = lastW / 2 * 0.62, M1 = C.pick([prev, P0]), M2 = C.pick([M1, prev], { allowGround: true });
      if (motif === 'Sun') { g.disc(mcx, mcy, mr, M1); g.disc(mcx, mcy, mr * 0.55, M2); g.disc(mcx, mcy, mr * 0.22, M1); }
      else if (motif === 'Eye') { g.disc(mcx, mcy, mr, M1); g.disc(mcx, mcy + mr * 0.35, mr * 0.62, M2); g.disc(mcx, mcy + mr * 0.62, mr * 0.3, M1); }
      else { g.half(mcx, mcy, mr, -HP, M1); g.half(mcx, mcy, mr, HP, M2); g.disc(mcx, mcy, mr * 0.24, C.pick([M1, M2], { allowGround: true })); }
      var steps = Math.floor((ah - lastI * t - lastW) / (lastW * 0.42));
      for (i = 0; i < Math.min(steps, 4); i++) { var sw = lastW * (0.5 + i * 0.12), sh = lastW * 0.13; g.capsule(mcx - sw / 2, yb - (i + 1) * sh * 1.5, sw, sh, i % 2 ? M2 : M1); }
      var y0 = ly + lt + gap, ch = yb - y0;
      drawStack(g, C, rng, planColumn(rng, cw, ch, VOC.spire, gap), lx, y0, cw, gap, [P0, PA], P0, hair);
      ctx.save(); ctx.setTransform(-1, 0, 0, 1, rx + cw + lx, 0);
      ctx.drawImage(ctx.canvas, lx, y0, cw, ch, lx, y0, cw, ch);
      ctx.restore();
      var LC = C.pick([P0, PA]);
      g.capsule(lx - side * 0.6, ly, rx + cw - lx + side * 1.2, lt, LC);
      g.disc(mcx, ly + lt / 2, lt * 0.26, C.pick([LC, P0], { allowGround: true }));
      var room = ly - B.y - ring;
      if (room > 3) {
        var dr = Math.min(room, aw * 0.28), DC = C.pick([P0, LC]);
        g.half(mcx, ly - ring, dr, PI, DC); g.half(mcx, ly - ring, dr * 0.5, PI, C.pick([DC, P0], { allowGround: true }));
        var tr = Math.min(cw / 2, room / 2) * 0.9, TC = C.pick([P0, LC]);
        g.disc(lx + cw / 2, ly - ring - tr, tr, TC); g.disc(rx + cw / 2, ly - ring - tr, tr, TC);
      }
    }
    g.unclip();
    return ng + (ng > 1 ? ' Mirror Gates' : ' Mirror Gate') + ' · ' + (nIn + 1) + '-Arch ' + motif + ' Portal · ' + joinName(gap);
  }

  // 10. Pagoda Totem — stepped tiers of upturned capsule eaves over arched bodies, crowned by a tangent-disc finial
  function pagoda(g, C, rng, cx, yb, H, Wm, P0, hair, gap) {
    var T = clamp(Math.round(H / (Wm * 0.4)), 3, 7), fin = H * 0.16, u = (H - fin - H * 0.05) / T, e = Math.max(3, u * 0.26), y = yb, i;
    var stc = C.pick([P0]);
    for (i = 0; i < 3; i++) { var sw = Wm * (0.98 - i * 0.08), sh = H * 0.05 / 3; g.rect(cx - sw / 2, y - sh, sw, sh, i % 2 ? C.pick([stc, P0]) : stc); y -= sh; }
    var eaveC = C.pick([P0]), prevB = null;
    for (i = 0; i < T; i++) {
      var f = 1 - i / T * 0.62, ew = Wm * 0.98 * f, bw = Math.max(e * 1.6, ew * 0.56), bh = u - e;
      var bodyK = pickA(rng, ['block', 'arch', 'horseshoe', 'block', 'pillV']);
      prevB = drawModule(g, C, rng, bodyK, cx - bw / 2, y - bh, bw, bh - gap, [P0, eaveC], P0, hair);
      y -= bh;
      var ec = i % 2 ? eaveC : C.pick([P0, prevB]);
      g.capsule(cx - ew / 2, y - e, ew, e, ec);
      var R = e * 1.25;
      g.quarter(cx - ew / 2 + R, y - e + e * 0.5, R, PI, ec); g.quarter(cx + ew / 2 - R, y - e + e * 0.5, R, -HP, ec);
      var bc = C.pick([ec, P0]); g.disc(cx - ew / 2 + e * 0.5, y + e * 0.35, e * 0.32, bc); g.disc(cx + ew / 2 - e * 0.5, y + e * 0.35, e * 0.32, bc);
      y -= e;
    }
    var nd = rng.int(2, 4), r = Math.min(fin / (2 * nd) , Wm * 0.1), pc = null;
    for (i = 0; i < nd; i++) { var ri = r * (1 - i * 0.18); pc = C.pick([P0, pc]); g.disc(cx, y - ri, ri, pc); y -= 2 * ri; }
    if (y - B0top > 2) g.rect(cx - hair, Math.max(B0top, y - fin * 0.35), hair * 2, Math.min(fin * 0.35, y - B0top), pc);
    return { T: T, nd: nd };
  }
  var B0top = 0;
  function famPagoda(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h;
    clipPanel(g, B); groundField(g, C, rng, B, P0); B0top = B.y;
    var gap = rng() < 0.5 ? 0 : Math.max(1, Math.round(S * 0.004));
    var sun = rng() < 0.6, P1 = C.pick([P0]);
    if (sun) g.disc(B.x + B.w / 2, B.y + B.h * 0.36, Math.min(B.w, B.h) * rng.range(0.3, 0.42), P1);
    var Wm = Math.min(B.w * 0.9, B.h * 0.72), main = pagoda(g, C, rng, B.x + B.w / 2, B.y + B.h, B.h, Wm, P0, hair, gap), fl = 0;
    var side = (B.w - Wm) / 2;
    if (side > B.w * 0.14) {
      var w2 = Math.min(side * 0.86, B.h * 0.5), h2 = B.h * rng.range(0.52, 0.66);
      pagoda(g, C, rng, B.x + side / 2, B.y + B.h, h2, w2, P0, hair, gap); pagoda(g, C, rng, B.x + B.w - side / 2, B.y + B.h, h2, w2, P0, hair, gap); fl = 2;
    }
    g.unclip();
    return main.T + '-Tier Pagoda · Upturned Eaves · ' + main.nd + '-Disc Finial' + (fl ? ' · 2 Flanking Pagodas' : '') + (sun ? ' · Sun Disc' : '');
  }

  // 11. Articulated Totem — capsule limbs rising through circular ring joints in a strictly upward zigzag
  function famJointed(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, ctx = g.ctx, i, k;
    clipPanel(g, B); groundField(g, C, rng, B, P0);
    var na = asp > 1.25 ? (asp > 1.7 ? 3 : 2) : 1, pb = Math.round(B.h * rng.range(0.06, 0.09)), PL = C.pick([P0]);
    segmentedBase(g, C, B, B.y + B.h - pb, pb, PL, [P0], 5);
    var aw = B.w / na, joints = 0, nseg = rng.int(3, 6), wr = rng.range(0.5, 0.64), deco = pickA(rng, ['Split Limbs', 'Slotted Limbs', 'Studded Limbs']);
    for (k = 0; k < na; k++) {
      var h = -HP, P = [[0, 0]], ang = [], sg = (k % 2 ? -1 : 1) * (rng() < 0.5 ? 1 : -1);
      for (i = 0; i < nseg; i++) {
        var d = rng.range(PI / 4.5, PI / 2.6) * sg; sg = -sg;
        h = clamp(h + (i === 0 ? d / 2 : d), -PI * 0.9, -PI * 0.1);
        var l = rng.range(1, 1.7); ang.push(h);
        P.push([P[i][0] + Math.cos(h) * l, P[i][1] + Math.sin(h) * l]);
      }
      var jr = wr * 0.8, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      P.forEach(function (p) { x0 = Math.min(x0, p[0] - jr); x1 = Math.max(x1, p[0] + jr); y0 = Math.min(y0, p[1] - jr * 1.6); y1 = Math.max(y1, p[1] + jr); });
      var Rx = B.x + k * aw + aw * 0.06, Rw = aw * 0.88, Rh = B.h - pb - B.h * 0.03;
      var s = Math.min(Rw / (x1 - x0), Rh / (y1 - y0)), ox = Rx + (Rw - (x1 - x0) * s) / 2 - x0 * s, oy = B.y + B.h - pb - y1 * s + jr * s * 0.0;
      var Q = P.map(function (p) { return [p[0] * s + ox, p[1] * s + oy]; }), w = wr * s, J = jr * s, prev = PL;
      g.capsule(Q[0][0] - J * 1.6, B.y + B.h - pb - J * 0.7, J * 3.2, J * 0.7 + 1, C.pick([P0, PL]));
      for (i = 0; i < nseg; i++) {
        var a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), col = C.pick([P0, prev]), c2 = C.pick([P0, col], { allowGround: true });
        ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang[i]);
        g.capsule(-w / 2, -w / 2, L + w, w, col);
        if (deco === 'Split Limbs') { g.clipCapsule(-w / 2, -w / 2, L + w, w); g.rect(L / 2, -w / 2, L, w, c2); g.rect(L / 2 - hair / 2, -w / 2, hair, w, P0); g.unclip(); }
        else if (deco === 'Slotted Limbs') g.capsule(J * 0.9, -w * 0.16, Math.max(0, L - J * 1.8), w * 0.32, c2);
        else { var nn = clamp(Math.floor(L / (w * 0.9)), 1, 6); for (var q = 1; q <= nn; q++) g.disc(L * q / (nn + 1), 0, w * 0.17, c2); }
        ctx.restore();
        prev = col;
      }
      var JC = C.pick([P0]), JR = C.pick([JC]), JK = C.pick([JC, JR], { allowGround: true });
      for (i = 0; i <= nseg; i++) {
        var p = Q[i], last = i === nseg;
        if (last) { var hr = J * 1.25; g.disc(p[0], p[1] - hr * 0.3, hr, JC); g.half(p[0], p[1] - hr * 0.3, hr, PI, JR); g.disc(p[0], p[1] - hr * 0.3, hr * 0.3, JK); }
        else { g.disc(p[0], p[1], J, JC); g.disc(p[0], p[1], J * 0.6, i % 2 ? JR : P0); g.disc(p[0], p[1], J * 0.26, JK); }
        joints++;
      }
    }
    g.unclip();
    return (na > 1 ? na + '× ' : '') + nseg + '-Limb Articulated Totem · ' + deco + ' · ' + joints + ' Ring Joints';
  }

  // 12. Totem Shrine — nested round-headed arch frames around a stacked capsule idol on a stepped base, haloed by a disc
  function famShrine(g, C, rng, B, S, hair) {
    var P0 = C.pick([C.G]), asp = B.w / B.h, i;
    clipPanel(g, B); groundField(g, C, rng, B, P0);
    var gap = rng() < 0.5 ? 0 : Math.max(2, Math.round(S * 0.007)), ring = Math.max(gap, hair);
    var ns = rng.int(2, 4), sh = Math.round(B.h * 0.035), base = B.y + B.h - ns * sh;
    var aw = Math.round(Math.min(B.w * 0.78, (base - B.y) * 0.66)), ax = Math.round(B.x + (B.w - aw) / 2), ay = B.y + Math.round(B.h * 0.05), ah = base - ay;
    var halo = C.pick([P0]);
    g.disc(ax + aw / 2, ay + aw / 2, Math.min(aw * 0.74, (B.w) / 2), halo);
    if (asp > 1.3) {
      var wn = Math.max(1, Math.floor((ax - B.x) / (aw * 0.3))), dw = (ax - B.x) / wn, dc = C.pick([P0, halo]);
      for (i = 0; i < wn; i++) { var r = dw * 0.42; g.half(B.x + dw * (i + 0.5), base, r, PI, dc); g.half(B.x + B.w - dw * (i + 0.5), base, r, PI, dc); g.disc(B.x + dw * (i + 0.5), base - r * 1.5, r * 0.3, dc); g.disc(B.x + B.w - dw * (i + 0.5), base - r * 1.5, r * 0.3, dc); }
    }
    var L = rng.int(3, 5), t = Math.round(aw * rng.range(0.055, 0.075)), prev = halo, x = ax, y = ay, w = aw, hh = ah;
    for (i = 0; i < L; i++) {
      if (gap && i) { g.rrect(x - gap, y - gap, w + 2 * gap, hh + gap, [w / 2 + gap, w / 2 + gap, 0, 0], P0); }
      prev = C.pick([prev, P0]);
      g.rrect(x, y, w, hh, [w / 2, w / 2, 0, 0], prev);
      x += t; y += t; w -= 2 * t; hh -= t;
    }
    var niche = C.pick([prev], { allowGround: true }); g.rrect(x, y, w, hh, [w / 2, w / 2, 0, 0], niche);
    var iw = Math.round(w * 0.36), ih = Math.round(hh - w * 0.32);
    var items = planColumn(rng, iw, ih, VOC.spire, gap);
    drawStack(g, C, rng, items, Math.round(x + (w - iw) / 2), base - ih, iw, gap, [niche], niche, hair);
    var cw = Math.max(3, w * 0.09), chh = hh * 0.34, cc = C.pick([niche]);
    [x + w * 0.13, x + w * 0.87 - cw].forEach(function (xx) { g.capsule(xx, base - chh, cw, chh, cc); g.disc(xx + cw / 2, base - chh - cw * 0.9, cw * 0.55, C.pick([niche, cc])); });
    var stc = C.pick([P0]);
    for (i = 0; i < ns; i++) { var sw = aw + (i + 1) * (B.w - aw) / (ns + 1) * 0.9; g.rect(B.x + (B.w - sw) / 2, base + i * sh, sw, sh + 1, i % 2 ? C.pick([stc, P0]) : stc); }
    g.unclip();
    return L + '-Frame Nested Shrine · ' + items.length + '-Tier Idol · ' + ns + ' Steps · ' + joinName(gap);
  }

  var IMPL = {
    'stacked-spire': famSpire, 'twin-columns': famTwin, 'split-capsule': famSplit, 'arch-and-pill': famArch,
    'nested-chamber': famNested, 'cantilever-stack': famCantilever, 'totem-choir': famChoir,
    'totem-bridge': famBridge, 'mirror-gates': famGates, 'pagoda-totem': famPagoda, 'articulated-totem': famJointed, 'totem-shrine': famShrine
  };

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
  window.GenesisEngines['totema'] = {
    id: 'totema',
    name: 'TOTEMA',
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
      var g = Prim(ctx), m = Math.round(S * rng.range(0.06, 0.072)), hair = Math.max(1, Math.round(S * 0.0045));
      var Bx = { x: 0, y: 0, w: W, h: H }; // edge-to-edge: artwork bleeds to all canvas edges (18 Dec 2026 retrofit)
      var structure = IMPL[fam.id](g, C, rng, Bx, S, hair);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc in the bottom margin, plus a hairline rule
      var inks = C.cols.slice().sort(function (a, b) { return a.l - b.l; }); // key lists every palette colour incl. ground (no margin to carry it now)
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - S * 0.03, kx = W - S * 0.03 - kr;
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
          { name: 'Structure', value: structure }
        ]
      };
    }
  };
})();
