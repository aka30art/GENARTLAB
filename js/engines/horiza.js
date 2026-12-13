// HORIZA — museum-gallery neo-Bauhaus geometric-landscape poster engine for GENARTLAB (13 Dec 2026).
//
// Standalone engine 8 of 8 spun out of KAPSULA's Horizon Totem family (KAPSULA is unchanged).
// Pure flat screenprint geometry on Canvas 2D in the spirit of Czech Posterlad Woodland / Trees /
// Horizon editions and mid-century Japanese / Swiss minimalist landscape prints: an integer-exact
// horizon split, sky bands, sun / moon discs sliced cleanly by the horizon, rounded-cap pines,
// pill-topped monoliths, scalloped dunes, arch shrines, viaducts and stepped pill-stripe water
// reflections. No gradients, blur, shadows, fog or text. A monumental poster panel (~85-88% of the
// short edge) sits in a ground-colour margin; a printer's colour key (every ink) sits in the
// bottom margin and a +/-2-level mono print grain is applied.
//
// Families (7; forcePattern ids in brackets):
//   Solar Horizon [solar-horizon]   Woodland Pines [woodland-pines]   Twin Monoliths [twin-monoliths]
//   Coastal Mirror [coastal-mirror] Dune Strata [dune-strata]         Eclipse Shrine [eclipse-shrine]
//   Bridge & Moon [bridge-and-moon]
// Traits (exactly 4): Family, Palette, Ground (Paper Plate / Obsidian / Chroma Plate),
// Horizon (real seeded parameters, e.g. "Low Horizon · Rising Sun · 3-Tier Strata").
(function () {
  'use strict';

  var FAMILIES = [
    { id: 'solar-horizon', name: 'Solar Horizon', w: 5 },
    { id: 'woodland-pines', name: 'Woodland Pines', w: 5 },
    { id: 'twin-monoliths', name: 'Twin Monoliths', w: 5 },
    { id: 'coastal-mirror', name: 'Coastal Mirror', w: 5 },
    { id: 'dune-strata', name: 'Dune Strata', w: 5 },
    { id: 'eclipse-shrine', name: 'Eclipse Shrine', w: 5 },
    { id: 'bridge-and-moon', name: 'Bridge & Moon', w: 5 }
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

  /* ---------- landscape primitives ---------- */
  function Ext(g) {
    var ctx = g.ctx;
    g.poly = function (p, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); ctx.fill(); };
    g.dome = function (cx, by, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - r, by); ctx.arc(cx, by, r, PI, TAU); ctx.closePath(); ctx.fill(); };
    g.bowl = function (cx, ty, r, c) { if (r <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx + r, ty); ctx.arc(cx, ty, r, 0, PI); ctx.closePath(); ctx.fill(); };
    g.ring = function (cx, cy, R, r, c) { if (R <= 0.3) return; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, Math.max(0, r), TAU, 0, true); ctx.fill(); };
    g.halfRing = function (cx, by, R, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(cx - R, by); ctx.arc(cx, by, R, PI, TAU); ctx.lineTo(cx + r, by); ctx.arc(cx, by, Math.max(0, r), TAU, PI, true); ctx.closePath(); ctx.fill(); };
    g.archPath = function (x, y, w, h) { var r = w / 2; if (w <= 0) return; h = Math.max(h, r); ctx.moveTo(x, y + h); ctx.lineTo(x, y + r); ctx.arc(x + r, y + r, r, PI, TAU); ctx.lineTo(x + w, y + h); ctx.closePath(); };
    g.arch = function (x, y, w, h, c) { if (w <= 0) return; ctx.fillStyle = c; ctx.beginPath(); g.archPath(x, y, w, h); ctx.fill(); };
    g.clipRect = function (x, y, w, h) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); };
    g.crescent = function (cx, cy, r, ox, oy, r2, c) {
      ctx.save(); ctx.beginPath(); ctx.rect(cx - r * 3, cy - r * 3, r * 6, r * 6); ctx.arc(cx + ox, cy + oy, r2, 0, TAU); ctx.clip('evenodd');
      g.disc(cx, cy, r, c); ctx.restore();
    };
    g.sliced = function (cx, cy, r, c, n) {
      ctx.save(); ctx.beginPath();
      var y0 = Math.round(cy - r * 0.05), top = Math.floor(cy - r - 2), per = (cy + r + 2 - y0) / n;
      ctx.rect(cx - r - 2, top, 2 * r + 4, y0 - top);
      for (var k = 0; k < n; k++) {
        var gap = per * (0.16 + 0.42 * k / Math.max(1, n - 1)), a = Math.round(y0 + k * per + gap), b = Math.round(y0 + (k + 1) * per);
        if (b > a) ctx.rect(cx - r - 2, a, 2 * r + 4, b - a);
      }
      ctx.clip(); g.disc(cx, cy, r, c); ctx.restore();
    };
    return g;
  }
  function chord(r, d) { var q = r * r - d * d; return q > 0 ? Math.sqrt(q) : 0; }
  function hzLabel(B, hz) { var f = (hz - B.y) / B.h; return f < 0.48 ? 'High Horizon' : f < 0.6 ? 'Mid Horizon' : 'Low Horizon'; }

  // sky: one flat colour, optionally with 2-3 stacked flat bands at the top
  function skyBands(g, C, B, hz, rng, banded) {
    var sky = C.pick([C.G]), cols = [sky];
    g.rect(B.x, B.y, B.w, hz - B.y + 1, sky);
    if (banded) {
      var n = rng.int(2, 3), tot = (hz - B.y) * rng.range(0.22, 0.4), y = B.y, prev = sky;
      for (var i = 0; i < n; i++) {
        var h = Math.round(tot * (n - i) / (n * (n + 1) / 2)), c = C.pick([prev, sky, C.G]);
        g.rect(B.x, y, B.w, h, c); cols.push(c); prev = c; y += h;
      }
      return { sky: sky, cols: cols, low: y, n: n + 1 };
    }
    return { sky: sky, cols: cols, low: B.y, n: 1 };
  }
  // earth strata: n flat bands below the horizon, thicker toward the viewer
  function strata(g, C, B, hz, n, rng, excl) {
    var bottom = B.y + B.h, avail = bottom - hz, q = rng.range(1.25, 1.7), w = [], tot = 0, i, out = [], y = hz, cum = 0, prev = null;
    for (i = 0; i < n; i++) { w.push(Math.pow(q, i)); tot += w[i]; }
    for (i = 0; i < n; i++) {
      cum += w[i];
      var y1 = i === n - 1 ? bottom : Math.round(hz + cum / tot * avail), c = C.pick((excl || []).concat(prev ? [prev] : []));
      g.rect(B.x, y, B.w, y1 - y + (i === n - 1 ? 1 : 0), c); out.push({ y: y, h: y1 - y, col: c }); prev = c; y = y1;
    }
    return out;
  }
  // sun / moon disc; returns the drawn kind, colour and reflection shapes
  function celestial(g, C, rng, cx, cy, r, excl, kinds, hz) {
    var kind = pickA(rng, kinds || ['sun', 'sun', 'sliced', 'ringed', 'crescent', 'halo']), col = C.pick(excl), shapes = [], lab;
    var dshape = function (rr, c) { return { cx: cx, col: c, hw: function (y) { return chord(rr, y - cy); } }; };
    if (kind === 'sliced') { g.sliced(cx, cy, r, col, rng.int(4, 6)); shapes.push(dshape(r, col)); lab = 'Sliced Sun'; }
    else if (kind === 'ringed') { var c2 = C.pick(excl.concat([col])), ri = r * rng.range(0.4, 0.6); g.disc(cx, cy, r, col); g.disc(cx, cy, ri, c2); shapes.push(dshape(r, col), dshape(ri, c2)); lab = 'Ringed Sun'; }
    else if (kind === 'crescent') { var a = rng.range(-0.5, 0.5) + (rng() < 0.5 ? 0 : PI); g.crescent(cx, cy, r, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42 - r * 0.08, r * 0.86, col); shapes.push(dshape(r, col)); lab = 'Crescent Moon'; }
    else if (kind === 'halo') { var hc = C.pick(excl.concat([col])); g.ring(cx, cy, r * 1.3, r * 1.16, hc); g.disc(cx, cy, r, col); shapes.push(dshape(r * 1.3, hc), { cx: cx, col: null, hole: true, hw: function (y) { return chord(r * 1.16, y - cy); } }, dshape(r, col)); lab = 'Halo Moon'; }
    else { g.disc(cx, cy, r, col); shapes.push(dshape(r, col)); lab = hz !== undefined && cy + r * 0.25 > hz ? (rng() < 0.5 ? 'Rising Sun' : 'Setting Sun') : (kind === 'moon' ? 'Full Moon' : 'High Sun'); }
    return { kind: kind, col: col, label: lab, shapes: shapes };
  }
  // grounded geometric totem stack (column-local), returns modules + reflection shapes
  function totem(g, C, rng, cx, baseY, w, maxH, excl, minMods) {
    w = Math.max(4, Math.round(w)); var r = w / 2, mods = [], y = baseY, prev = null;
    function add(k, h) { var col = C.pick(excl.concat(prev ? [prev] : [])); mods.push({ k: k, y0: y - h, y1: y, col: col }); prev = col; y -= h; }
    add('block', Math.round(w * rng.range(0.7, 1.4)));
    var bodyK = ['disc', 'pill', 'block', 'bowl', 'arch', 'disc', 'pill', 'dome'], nm = rng.int(minMods || 2, (minMods || 2) + 2), i;
    function hOf(k) { return k === 'disc' ? w : k === 'dome' || k === 'bowl' ? Math.round(r) : k === 'pill' ? Math.round(w * 0.5) : k === 'arch' ? Math.round(w * rng.range(0.85, 1.2)) : Math.round(w * rng.range(0.35, 0.7)); }
    for (i = 0; i < nm; i++) { var k = pickA(rng, bodyK), h = hOf(k); if (baseY - (y - h) > maxH - w * 0.6) break; add(k, h); }
    var capK = pickA(rng, ['dome', 'disc', 'arch']), ch = hOf(capK); if (baseY - (y - ch) <= maxH) add(capK, ch);
    mods.forEach(function (m) {
      var h = m.y1 - m.y0;
      if (m.k === 'block') g.rect(Math.round(cx - r), m.y0, w, h, m.col);
      else if (m.k === 'disc') g.disc(cx, (m.y0 + m.y1) / 2, r, m.col);
      else if (m.k === 'dome') g.dome(cx, m.y1, r, m.col);
      else if (m.k === 'bowl') g.bowl(cx, m.y0, r, m.col);
      else if (m.k === 'pill') g.capsule(cx - r, m.y0, w, h, m.col);
      else g.arch(cx - r, m.y0, w, h, m.col);
    });
    var shapes = mods.map(function (m) {
      return { cx: cx, col: m.col, hw: function (yy) {
        if (yy < m.y0 || yy > m.y1) return 0; var h = m.y1 - m.y0;
        if (m.k === 'block') return r; if (m.k === 'disc') return chord(r, yy - (m.y0 + m.y1) / 2);
        if (m.k === 'dome') return chord(r, m.y1 - yy); if (m.k === 'bowl') return chord(r, yy - m.y0);
        if (m.k === 'pill') { var rr = h / 2; return r - rr + chord(rr, yy - (m.y0 + m.y1) / 2); }
        return yy >= m.y0 + r ? r : chord(r, m.y0 + r - yy);
      } };
    });
    return { mods: mods, top: y, shapes: shapes };
  }
  // stepped horizontal pill-stripe reflections of shapes mirrored about the horizon
  function reflect(g, C, rng, bottom, mn, hz, shapes, water, sq) {
    var bh0 = Math.max(2, Math.round(mn * rng.range(0.009, 0.014))), y = hz + Math.max(1, Math.round(bh0 * 0.6)), k = 0, rows = 0;
    var cols = shapes.map(function (s) { return s.hole ? water : s.col === water ? C.pick([water]) : s.col; });
    while (y < bottom) {
      var bh = Math.round(bh0 * (1 + 0.16 * k)), gap = Math.max(1, Math.round(bh * 0.62)), ym = hz - (y + bh / 2 - hz) * sq, any = false;
      for (var i = 0; i < shapes.length; i++) {
        var hw = shapes[i].hw(ym);
        if (hw > 0.8) { var sh = (k % 2 ? 1 : -1) * Math.min(hw * 0.035, mn * 0.006); g.capsule(shapes[i].cx - hw + sh, y, 2 * hw, Math.min(bh, bottom - y + bh), cols[i]); if (!shapes[i].hole) any = true; }
      }
      if (any) rows++;
      y += bh + gap; k++;
    }
    return rows;
  }

  /* ================= families ================= */

  // 1. Solar Horizon — sun/moon sliced by the horizon, earth strata, grounded totem
  function famSolar(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), port = B.h > B.w * 1.15, bottom = B.y + B.h;
    var hz = Math.round(B.y + B.h * rng.range(port ? 0.54 : 0.5, port ? 0.68 : 0.66));
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.45);
    var r = Math.min(mn * rng.range(0.24, 0.34), (hz - sk.low) * 0.7), sunLeft = rng() < 0.5;
    var sx = B.x + B.w * (sunLeft ? rng.range(0.3, 0.45) : rng.range(0.55, 0.7));
    var sy = rng() < 0.6 ? hz + r * rng.range(-0.15, 0.35) : Math.max(sk.low + r + mn * 0.05, hz - r * rng.range(1.15, 1.5));
    var cel = celestial(g, C, rng, sx, sy, r, sk.cols, null, hz);
    var n = rng.int(2, 4), st = strata(g, C, B, hz, n, rng, [sk.sky]);
    if (rng() < 0.5) { var mw = B.w * rng.range(0.2, 0.32), mx = sunLeft ? B.x + B.w - mw * rng.range(0.2, 0.9) : B.x + mw * rng.range(0.2, 0.9), mh = mw * rng.range(0.25, 0.45); g.dome(mx, hz, mw / 2, C.pick([sk.sky, cel.col, st[0].col])); }
    var tw = mn * rng.range(0.12, 0.17), tx = sunLeft ? B.x + B.w * rng.range(0.7, 0.8) : B.x + B.w * rng.range(0.2, 0.3);
    var baseY = Math.round(hz + st[0].h * rng.range(0.5, 1));
    totem(g, C, rng, tx, baseY, tw, (baseY - B.y) * rng.range(0.62, 0.84), [sk.sky, st[0].col], 3);
    if (B.w > B.h * 1.25 && rng() < 0.6) totem(g, C, rng, sunLeft ? B.x + B.w * 0.9 : B.x + B.w * 0.1, baseY, tw * 0.7, (baseY - B.y) * 0.45, [sk.sky, st[0].col]);
    return hzLabel(B, hz) + ' · ' + cel.label + ' · ' + n + '-Tier Strata';
  }

  // 2. Woodland Pines — tiers of geometric trees along the horizon
  function tree(g, type, cx, base, h, s, col) {
    var tw = Math.max(1, Math.round(s * 0.09)), trunkH = h * 0.24, ch = h - trunkH, top = base - h, cw = s * 0.84, j;
    g.rect(Math.round(cx - tw / 2), Math.round(base - trunkH - 2), tw, Math.round(base) - Math.round(base - trunkH - 2) + 1, col);
    if (type === 'tri3' || type === 'tri2') {
      var nt = type === 'tri3' ? 3 : 2, th = ch / (nt * 0.62 + 0.38);
      for (j = 0; j < nt; j++) { var ty = top + j * th * 0.62, wj = cw * (0.6 + 0.4 * (j + 1) / nt); g.poly([cx, ty, cx + wj / 2, ty + th, cx - wj / 2, ty + th], col); }
    } else if (type === 'cone') g.poly([cx, top, cx + cw * 0.42, base - trunkH, cx - cw * 0.42, base - trunkH], col);
    else if (type === 'pill') g.capsule(cx - cw * 0.3, top, cw * 0.6, ch, col);
    else if (type === 'dome2') { var rr = Math.min(cw / 2, ch / 1.6); g.dome(cx, base - trunkH, rr, col); g.dome(cx, base - trunkH - rr * 0.8, rr * 0.72, col); }
    else { var rl = Math.min(cw * 0.42, ch / 2); g.rect(Math.round(cx - tw / 2), Math.round(top + rl), tw, Math.round(base - top - rl), col); g.disc(cx, top + rl, rl, col); }
  }
  function famWoodland(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, port = B.h > B.w * 1.15;
    var hz = Math.round(B.y + B.h * rng.range(port ? 0.48 : 0.44, port ? 0.6 : 0.56));
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.4);
    var cr = mn * rng.range(0.1, 0.16), ccx = B.x + B.w * rng.range(0.22, 0.78), ccy = sk.low + cr + (hz - sk.low - 2 * cr) * rng.range(0.15, 0.5);
    var cel = celestial(g, C, rng, ccx, ccy, cr, sk.cols, ['sun', 'sliced', 'crescent', 'halo', 'ringed'], hz);
    var rows = rng.int(3, 4) + (port ? 1 : 0), q = rng.range(1.25, 1.55), w = [], tot = 0, i;
    for (i = 0; i < rows; i++) { w.push(Math.pow(q, i)); tot += w[i]; }
    var avail = (bottom - hz) * rng.range(0.82, 0.9), y = hz, cum = 0, prev = sk.sky;
    var TYPES = ['tri3', 'tri2', 'cone', 'pill', 'dome2', 'lolly'], hBack = mn * rng.range(0.11, 0.15), hFront = mn * rng.range(0.34, 0.46);
    var counts = 0;
    for (i = 0; i < rows; i++) {
      var band = C.pick([prev, C.G]), c1 = C.pick([prev, band]), c2 = rng() < 0.5 ? C.pick([prev, band, c1]) : c1;
      var t = rows > 1 ? i / (rows - 1) : 1, h = Math.min(hBack * Math.pow(hFront / hBack, t), (y - B.y) * 0.8), s = h * rng.range(0.42, 0.58);
      var motif = [pickA(rng, TYPES), pickA(rng, TYPES)]; if (rng() < 0.4) motif.push(pickA(rng, TYPES));
      var n = Math.ceil(B.w / s) + 2, x0 = B.x - s * (i % 2 ? 0.5 : rng.range(0, 0.4));
      for (var j = 0; j < n; j++) { var hj = h * (j % 2 ? rng.range(0.78, 0.9) : 1); tree(g, motif[j % motif.length], x0 + j * s, y, hj, s, j % 2 ? c2 : c1); counts++; }
      var y1 = i === rows - 1 ? bottom : 0;
      g.rect(B.x, y, B.w, bottom - y + 1, band);
      cum += w[i]; prev = band; y = Math.round(hz + cum / tot * avail);
    }
    return hzLabel(B, hz) + ' · ' + cel.label + ' · ' + rows + ' Pine Tiers';
  }

  // 3. Twin Monoliths — standing stones with a celestial orb poised between them
  function famMonoliths(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, wide = B.w > B.h * 1.2;
    var hz = Math.round(B.y + B.h * rng.range(0.56, 0.68));
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.55);
    var n = wide ? (rng() < 0.5 ? 3 : 2) : (rng() < 0.3 ? 3 : 2), style = pickA(rng, ['pill', 'pill', 'slant', 'stepped', 'flat']);
    var mw = Math.round(B.w * (n === 2 ? rng.range(0.15, 0.21) : rng.range(0.12, 0.16))), d = n === 2 ? rng.range(0.17, 0.25) : rng.range(0.25, 0.31);
    var topO = Math.round(Math.max(sk.low + mn * 0.05, hz - B.h * rng.range(0.3, 0.46))), baseY = Math.round(hz + (bottom - hz) * rng.range(0.4, 0.72));
    var cx = B.x + B.w / 2, gapIn = (B.w * d * 2 - mw), orbR, orbY, topM = 0;
    if (n === 3) { topM = Math.round(hz - (hz - topO) * rng.range(0.22, 0.38)); orbR = Math.min(gapIn / 2 - mw / 2, (topM - sk.low) * 0.42, mn * 0.2) * rng.range(0.75, 0.95); orbY = topM - orbR - (topM - sk.low - 2 * orbR) * rng.range(0.1, 0.4); }
    else { orbR = Math.min(gapIn / 2, (hz - sk.low) * 0.45, mn * 0.22) * rng.range(0.72, 0.92); orbY = hz - orbR * rng.range(0.1, 1.6); orbY = Math.max(orbY, sk.low + orbR + mn * 0.03); }
    var cel = celestial(g, C, rng, cx, orbY, orbR, sk.cols, ['sun', 'sun', 'ringed', 'sliced', 'halo', 'crescent'], hz);
    var st = strata(g, C, B, hz, rng.int(2, 3), rng, [sk.sky]);
    var stc = st.map(function (o) { return o.col; }), mc = C.pick([sk.sky, cel.col].concat(stc)), mc2 = rng() < 0.4 ? C.pick([sk.sky, mc].concat(stc)) : mc, eye = rng() < 0.55, eyeC = C.pick([mc, mc2]);
    function mono(x, top, w, col, mirror) {
      if (style === 'pill') g.rrect(x, top, w, baseY - top, [w / 2, w / 2, 0, 0], col);
      else if (style === 'slant') g.poly([x, top + (mirror ? 0 : w * 0.55), x + w, top + (mirror ? w * 0.55 : 0), x + w, baseY, x, baseY], col);
      else if (style === 'stepped') { g.rect(x, Math.round(top + w * 0.4), w, baseY - Math.round(top + w * 0.4), col); g.rrect(x + w * 0.22, top, w * 0.56, w * 0.42, [w * 0.28, w * 0.28, 0, 0], col); }
      else g.rrect(x, top, w, baseY - top, Math.max(1, w * 0.06), col);
      if (eye) { if (style === 'pill') g.disc(x + w / 2, top + w * 0.5, w * 0.22, eyeC); else g.capsule(x + w * 0.38, top + w * 0.7, w * 0.24, w * 0.9, eyeC); }
    }
    mono(Math.round(cx - B.w * d - mw / 2), topO, mw, mc, false);
    mono(Math.round(cx + B.w * d - mw / 2), topO, mw, mc2, true);
    if (n === 3) mono(Math.round(cx - mw * 0.45), topM, Math.round(mw * 0.9), C.pick([sk.sky, mc, cel.col].concat(stc)), false);
    var SN = { pill: 'Pill-Topped', slant: 'Slanted', stepped: 'Stepped', flat: 'Slab' };
    return hzLabel(B, hz) + ' · ' + cel.label + ' · ' + (n === 2 ? 'Twin' : 'Triple') + ' ' + SN[style] + ' Monoliths';
  }

  // 4. Coastal Mirror — subject above the water line, stepped pill-stripe reflections below
  function famCoastal(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, hz = Math.round(B.y + B.h * rng.range(0.44, 0.56));
    var subj = pickA(rng, ['sun', 'sun', 'arch', 'arch', 'totem']);
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.4), shapes = [], lab, cx = B.x + B.w * rng.range(0.38, 0.62);
    var water = C.pick(sk.cols.concat([C.G]));
    if (subj === 'sun') {
      var r = Math.min(B.w * 0.32, (hz - sk.low) * 0.8) * rng.range(0.65, 0.95), cy = Math.max(sk.low + r + mn * 0.04, hz - r * rng.range(0, 1.05));
      var cel = celestial(g, C, rng, cx, cy, r, sk.cols.concat([water]), ['sun', 'sun', 'sliced', 'ringed', 'halo'], hz);
      shapes = cel.shapes; lab = cel.label;
    } else if (subj === 'arch') {
      var k = rng.int(3, 5), R0 = Math.min(B.w * 0.42, (hz - sk.low) * 0.88) * rng.range(0.72, 0.95), t = R0 * rng.range(0.1, 0.15), prev = null, i;
      for (i = 0; i < k; i++) { var c = C.pick(sk.cols.concat(prev ? [prev] : [])), Ro = R0 - i * t; g.halfRing(cx, hz, Ro, Ro - t, c); prev = c; (function (RR, cc) { shapes.push({ cx: cx, col: cc, hw: function (y) { return chord(RR, hz - y); } }); })(Ro, c); }
      var Ri = R0 - k * t; shapes.push({ cx: cx, hole: true, hw: function (y) { return chord(Ri, hz - y); } });
      if (rng() < 0.6) { var sr = Ri * rng.range(0.45, 0.7), sc = C.pick(sk.cols.concat([prev])); g.disc(cx, hz, sr, sc); shapes.push({ cx: cx, col: sc, hw: function (y) { return chord(sr, hz - y); } }); lab = k + '-Band Arch · Rising Sun'; }
      else lab = k + '-Band Rainbow Arch';
    } else {
      var sr2 = mn * rng.range(0.14, 0.22), scx = cx + (rng() < 0.5 ? -1 : 1) * sr2 * rng.range(0.9, 1.4), scy = hz - (hz - sk.low) * rng.range(0.45, 0.7);
      var cel2 = celestial(g, C, rng, scx, scy, sr2, sk.cols.concat([water]), ['sun', 'halo', 'ringed', 'crescent'], hz);
      var tt = totem(g, C, rng, cx, hz, mn * rng.range(0.11, 0.15), (hz - sk.low) * rng.range(0.6, 0.85), sk.cols.concat([water]));
      shapes = cel2.shapes.concat(tt.shapes); lab = 'Totem · ' + cel2.label;
    }
    var isles = rng() < 0.4;
    if (isles) { var ir = mn * rng.range(0.06, 0.1), ix = cx + (rng() < 0.5 ? -1 : 1) * B.w * rng.range(0.32, 0.42), ic = C.pick(sk.cols.concat([water])); g.dome(ix, hz, ir, ic); shapes.push({ cx: ix, col: ic, hw: function (y) { return chord(ir, hz - y); } }); }
    g.rect(B.x, hz, B.w, bottom - hz + 1, water);
    if (rng() < 0.35) { var lc = C.pick([water]); for (var yy = hz + mn * 0.06, q = 0; yy < bottom; q++, yy += mn * (0.05 + q * 0.02)) g.rect(B.x, Math.round(yy), B.w, Math.max(1, Math.round(mn * 0.003)), lc); }
    var rows = reflect(g, C, rng, bottom, mn, hz, shapes, water, rng.range(0.85, 1.1));
    return hzLabel(B, hz) + ' · ' + lab + (isles ? ' · Isle' : '') + ' · ' + rows + ' Reflection Bars';
  }

  // 5. Dune Strata — scalloped / sweeping circular-arc dunes marching back
  function famDunes(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, port = B.h > B.w * 1.15, ctx = g.ctx;
    var hz = Math.round(B.y + B.h * rng.range(port ? 0.42 : 0.38, port ? 0.54 : 0.5));
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.5);
    var r = Math.min(mn * rng.range(0.16, 0.26), (hz - sk.low) * 0.75), cx = B.x + B.w * rng.range(0.25, 0.75), cy = Math.max(sk.low + r + mn * 0.03, hz - r * rng.range(-0.1, 1.0));
    var cel = celestial(g, C, rng, cx, cy, r, sk.cols, null, hz);
    var n = rng.int(4, 6) + (port ? 1 : 0), style = pickA(rng, ['Scalloped', 'Sweeping', 'Mixed']), q = rng.range(1.2, 1.5), w = [], tot = 0, i;
    for (i = 0; i < n; i++) { w.push(Math.pow(q, i)); tot += w[i]; }
    var y = hz, cum = 0, prev = sk.sky;
    for (i = 0; i < n; i++) {
      var col = C.pick([prev, C.G]), bandH = (bottom - hz) * w[Math.min(i + 1, n - 1)] / tot;
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(B.x - 2, bottom + 2); ctx.lineTo(B.x - 2, y);
      if (i > 0) {
        var sweep = style === 'Sweeping' || (style === 'Mixed' && i % 2 === 0), arcs = [];
        if (sweep) { var cw = B.w * rng.range(0.9, 1.5), x0 = B.x + B.w * rng.range(-0.6, 0.25); arcs.push([x0, x0 + cw, Math.min(cw * 0.2, bandH * rng.range(1.1, 1.8))]); if (x0 + cw < B.x + B.w * 0.9) { var x1 = x0 + cw; arcs.push([x1, x1 + cw * 0.8, Math.min(cw * 0.15, bandH * 1.2)]); } }
        else { var k = Math.max(2, Math.round(rng.range(2.5, 6) - i * 0.3)), cw2 = B.w / k, ph = (i % 2 ? 0.5 : rng.range(0, 0.3)) * cw2, a = Math.min(cw2 * rng.range(0.2, 0.34), bandH * 1.3); for (var x = B.x - ph - cw2; x < B.x + B.w + 2; x += cw2) arcs.push([x, x + cw2, a]); }
        arcs.forEach(function (A) {
          var hc = (A[1] - A[0]) / 2, a2 = Math.max(1, A[2]), R = (hc * hc + a2 * a2) / (2 * a2), mx = (A[0] + A[1]) / 2, cyc = y - a2 + R;
          ctx.lineTo(A[0], y); ctx.arc(mx, cyc, R, Math.atan2(y - cyc, A[0] - mx), Math.atan2(y - cyc, A[1] - mx), false);
        });
      }
      ctx.lineTo(B.x + B.w + 2, y); ctx.lineTo(B.x + B.w + 2, bottom + 2); ctx.closePath(); ctx.fill();
      cum += w[i]; prev = col; y = Math.round(hz + cum / tot * (bottom - hz) * 0.94);
    }
    return hzLabel(B, hz) + ' · ' + cel.label + ' · ' + n + ' ' + style + ' Dunes';
  }

  // 6. Eclipse Shrine — arch gateway framing an eclipse on the horizon
  function famShrine(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, ctx = g.ctx;
    var hz = Math.round(B.y + B.h * rng.range(0.56, 0.66));
    var sky = C.pick([C.G]); g.rect(B.x, B.y, B.w, hz - B.y + 1, sky);
    var stc = C.pick([sky, C.G]), ns = rng.int(3, 7), ys = B.y + (hz - B.y) * rng.range(0.2, 0.5), per = (hz - ys) / ns, thin = rng() < 0.45;
    for (var i = 0; i < ns; i++) { var bh = per * (thin ? 0.22 : 0.5) * (0.7 + 0.6 * i / ns), by = Math.round(ys + i * per + (per - bh)); g.rect(B.x, by, B.w, Math.max(1, Math.round(bh)), stc); }
    var st = strata(g, C, B, hz, rng.int(2, 3), rng, [sky, stc]);
    var gw = Math.round(Math.min(B.w * rng.range(0.44, 0.6), B.h * rng.range(0.42, 0.55))), gx = Math.round(B.x + (B.w - gw) / 2);
    var yT = Math.round(B.y + (hz - B.y) * rng.range(0.08, 0.22)), yB = Math.round(hz + (bottom - hz) * rng.range(0.3, 0.55));
    var nf = rng.int(2, 4), t = Math.max(2, Math.round(gw * rng.range(0.05, 0.08))), square = rng() < 0.35, prev = null, fc;
    for (i = 0; i < nf; i++) {
      fc = C.pick([sky, stc].concat(prev ? [prev] : []));
      if (i === 0 && square) g.rrect(gx, yT, gw, yB - yT, [Math.round(gw * 0.08), Math.round(gw * 0.08), 0, 0], fc);
      else g.arch(gx + i * t, yT + i * t + (square ? t : 0), gw - 2 * i * t, yB - yT - i * t - (square ? t : 0), fc);
      prev = fc;
    }
    var ox = gx + nf * t, ow = gw - 2 * nf * t, oy = yT + nf * t + (square ? t : 0), oh = yB - oy;
    ctx.save(); ctx.beginPath(); g.archPath(ox, oy, ow, oh); ctx.clip();
    var inSky = C.pick([prev]); g.rect(ox, oy, ow, hz - oy + 1, inSky);
    var re = Math.min(ow * 0.36, (hz - oy - ow / 2) * 0.55 + ow * 0.2), ex = ox + ow / 2;
    var kind = pickA(rng, ['total', 'ring', 'diamond', 'crescent']), a = C.pick([inSky]), b = C.pick([inSky, a]), dir = rng() < 0.5 ? -1 : 1, lab;
    if (kind === 'total') { g.disc(ex, hz, re, a); g.disc(ex + re * 0.1 * dir, hz - re * 0.05, re * 0.86, b); lab = 'Total Eclipse'; }
    else if (kind === 'ring') { g.ring(ex, hz, re, re * 0.8, a); g.disc(ex, hz, re * 0.58, b); lab = 'Ringed Eclipse'; }
    else if (kind === 'diamond') { g.disc(ex, hz, re * 0.88, b); g.ring(ex, hz, re, re * 0.93, a); var an = dir < 0 ? -PI * 0.75 : -PI * 0.25; g.disc(ex + Math.cos(an) * re, hz + Math.sin(an) * re, re * 0.17, a); lab = 'Diamond Ring'; }
    else { g.crescent(ex, hz, re, re * 0.32 * dir, -re * 0.1, re * 0.92, a); lab = 'Crescent Eclipse'; }
    var inG = C.pick([inSky, a]); g.rect(ox, hz, ow, yB - hz + 1, inG);
    reflect(g, C, rng, yB, mn, hz, [{ cx: ex, col: a, hw: function (y) { return chord(re, hz - y) * 0.92; } }], inG, 1.2);
    ctx.restore();
    var steps = rng.int(1, 3), sh = Math.max(2, Math.round(mn * 0.022)), sc = C.pick([st[st.length - 1].col]);
    for (i = 0; i < steps; i++) { var swd = gw + 2 * sh * 1.6 * (i + 1); g.rect(Math.round(B.x + (B.w - swd) / 2), yB + i * sh, Math.round(swd), sh, i % 2 ? C.pick([sc]) : sc); }
    return hzLabel(B, hz) + ' · ' + lab + ' · ' + (square ? 'Square' : nf + '-Ring') + ' Gateway';
  }

  // 7. Bridge & Moon — multi-arch viaduct or single span over water, striped mirror arches
  function famBridge(g, C, rng, B, S) {
    var mn = Math.min(B.w, B.h), bottom = B.y + B.h, ctx = g.ctx;
    var hz = Math.round(B.y + B.h * rng.range(0.56, 0.66));
    var sk = skyBands(g, C, B, hz, rng, rng() < 0.45);
    var deckTop = Math.round(hz - (hz - B.y) * rng.range(0.3, 0.42)), dt = Math.max(3, Math.round(mn * rng.range(0.035, 0.055))), crown = deckTop + dt;
    var mr = Math.min(mn * rng.range(0.09, 0.15), (deckTop - sk.low) * 0.36), mx = B.x + B.w * rng.range(0.22, 0.78), my = sk.low + mr * 1.35 + (deckTop - sk.low - mr * 2.7) * rng.range(0.1, 0.6);
    var cel = celestial(g, C, rng, mx, my, mr, sk.cols, ['crescent', 'halo', 'moon', 'crescent'], hz);
    var water = C.pick(sk.cols.concat([C.G])); g.rect(B.x, hz, B.w, bottom - hz + 1, water);
    var single = rng() < 0.35, ops = [], avail = hz - crown, nA = 1;
    if (single) { var ow = Math.min(B.w * rng.range(0.55, 0.8), avail * 1.9); ops.push([B.x + (B.w - ow) / 2, ow]); }
    else {
      nA = rng.int(3, 6) + (B.w > B.h * 1.3 ? 1 : 0); var sw = B.w / nA, pw = sw * rng.range(0.16, 0.28), ow2 = sw - pw;
      if (ow2 / 2 > avail * 0.9) { ow2 = avail * 1.8; pw = sw - ow2; }
      for (var k = 0; k < nA; k++) ops.push([B.x + sw * k + pw / 2, ow2]);
    }
    var body = C.pick(sk.cols.concat([cel.col, water]));
    function bodyPath() { ctx.beginPath(); ctx.rect(B.x - 2, deckTop, B.w + 4, hz - deckTop + 1); ops.forEach(function (o) { g.archPath(o[0], crown, o[1], hz + 2 - crown); }); }
    // moon glint in the water, then striped mirror of the bridge
    var gc = cel.col === water ? C.pick([water]) : cel.col, gy = hz + 2, gk = 0;
    while (gy < bottom && gk < 9) { var gh = Math.max(2, Math.round(mn * 0.01 * (1 + gk * 0.2))), gw2 = mr * (1.3 - gk * 0.1); if (gw2 < 1) break; g.capsule(mx - gw2 / 2 + (gk % 2 ? 1 : -1) * mr * 0.06, gy, gw2, gh, gc); gy += gh * 2.2; gk++; }
    var refl = body === water ? C.pick([water]) : body, bh0 = Math.max(2, Math.round(mn * rng.range(0.01, 0.016))), y = hz + 1, j = 0;
    ctx.save(); ctx.beginPath();
    while (y < bottom) { var bh = Math.round(bh0 * (1 + 0.15 * j)); ctx.rect(B.x - 2, y, B.w + 4, bh); y += bh + Math.max(1, Math.round(bh * 0.55)); j++; }
    ctx.clip(); ctx.setTransform(1, 0, 0, -1, 0, 2 * hz); ctx.fillStyle = refl; bodyPath(); ctx.fill('evenodd'); ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = body; bodyPath(); ctx.fill('evenodd');
    if (rng() < 0.65) { var rc = C.pick([body, sk.sky]), rt = Math.max(1, Math.round(mn * rng.range(0.008, 0.014))); ops.forEach(function (o) { var orr = o[1] / 2; g.halfRing(o[0] + orr, crown + orr, orr, orr - rt, rc); g.rect(Math.round(o[0]), Math.round(crown + orr), rt, hz - Math.round(crown + orr), rc); g.rect(Math.round(o[0] + o[1] - rt), Math.round(crown + orr), rt, hz - Math.round(crown + orr), rc); }); }
    if (rng() < 0.6) g.rect(B.x, deckTop, B.w, Math.max(1, Math.round(dt * 0.28)), C.pick([body, sk.sky]));
    return hzLabel(B, hz) + ' · ' + cel.label + ' · ' + (single ? 'Single-Span Bridge' : nA + '-Arch Viaduct');
  }

  var IMPL = {
    'solar-horizon': famSolar, 'woodland-pines': famWoodland, 'twin-monoliths': famMonoliths, 'coastal-mirror': famCoastal,
    'dune-strata': famDunes, 'eclipse-shrine': famShrine, 'bridge-and-moon': famBridge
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
  window.GenesisEngines['horiza'] = {
    id: 'horiza',
    name: 'HORIZA',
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
      var g = Ext(Prim(ctx)), m = Math.round(S * rng.range(0.06, 0.072)), hair = Math.max(1, Math.round(S * 0.0045));
      var Bx = { x: m, y: m, w: W - 2 * m, h: H - 2 * m };
      g.clipRect(Bx.x, Bx.y, Bx.w, Bx.h);
      var structure = IMPL[fam.id](g, C, rng, Bx, S, hair);
      ctx.restore(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      // printer's colour key: every ink as a tiny disc in the bottom margin, plus a hairline rule
      var inks = C.inks.slice().sort(function (a, b) { return a.l - b.l; });
      var kr = Math.max(1.6, S * 0.0075), step = kr * 2.9;
      var ky = H - m * 0.5, kx = W - m - kr;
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
          { name: 'Horizon', value: structure }
        ]
      };
    }
  };
})();
