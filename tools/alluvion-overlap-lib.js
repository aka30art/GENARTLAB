// ALLUVION strict zero-overlap verifier (functions are self-contained so they can be
// injected into the page with Function.prototype.toString). Input: the 'geometry' object
// ALLUVION.render returns when options.collectGeometry is set.
'use strict';

// Exact geometric check. A ribbon is a capsule sweep (half-width w/2) of its polyline; an
// island is a disc of its *visual* radius (rim stroke included). Returns counts:
//   rrOverlap  ribbon-ribbon (different ribbons) capsule distance <= 0 (touch/intersect)
//   rrTight    ... but 0 < clearance < gap (visible breathing room violated)
//   ssOverlap / ssTight  same for a ribbon against its OWN far-away segments (self clip)
//   riOverlap / riTight  ribbon vs island (clearance < bank is 'tight')
//   iiOverlap / iiTight  island vs island
//   folds      polyline vertices that bend so sharply the inner offset edge folds over itself
//   caps       end-cap corners that poke outside the reserved collision disc
//   crossLayer ribbon-ribbon overlaps between different layers (only the removed Layered mode)
function alluvionGeomCheck(geo) {
  var S = geo.S, eps = 1e-6 * S, gap = geo.gap, bank = geo.bank;
  var out = { ribbons: 0, islands: geo.islands.length, minRR: 1e9, minRI: 1e9, minII: 1e9, minSelf: 1e9,
    rrOverlap: 0, rrTight: 0, ssOverlap: 0, ssTight: 0, riOverlap: 0, riTight: 0, iiOverlap: 0, iiTight: 0, folds: 0, caps: 0, crossLayer: 0 };
  var segs = [], ribs = [];
  geo.layers.forEach(function (list, li) {
    list.forEach(function (rb) {
      var id = ribs.length; ribs.push({ rb: rb, layer: li });
      for (var i = 0; i + 1 < rb.pts.length; i++) {
        var a = rb.pts[i], b = rb.pts[i + 1];
        segs.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, rib: id, idx: i, hw: rb.w / 2, layer: li });
      }
    });
  });
  out.ribbons = ribs.length;
  function ptSeg(px, py, s) {
    var dx = s.x2 - s.x1, dy = s.y2 - s.y1, l2 = dx * dx + dy * dy, t = l2 ? ((px - s.x1) * dx + (py - s.y1) * dy) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t; var qx = s.x1 + t * dx - px, qy = s.y1 + t * dy - py; return Math.sqrt(qx * qx + qy * qy);
  }
  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function segSeg(p, q) {
    var rx = p.x2 - p.x1, ry = p.y2 - p.y1, sx = q.x2 - q.x1, sy = q.y2 - q.y1, den = cross(rx, ry, sx, sy);
    if (Math.abs(den) > 1e-9 * Math.sqrt((rx * rx + ry * ry) * (sx * sx + sy * sy))) { /* skip (anti)parallel / collinear: the endpoint distances below are exact there */
      var t = cross(q.x1 - p.x1, q.y1 - p.y1, sx, sy) / den, u = cross(q.x1 - p.x1, q.y1 - p.y1, rx, ry) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return 0;
    }
    return Math.min(ptSeg(p.x1, p.y1, q), ptSeg(p.x2, p.y2, q), ptSeg(q.x1, q.y1, p), ptSeg(q.x2, q.y2, p));
  }
  var maxHw = 0; segs.forEach(function (s) { if (s.hw > maxHw) maxHw = s.hw; });
  var C = Math.max(S * 0.06, maxHw * 2), gw = Math.ceil(geo.W / C) + 3, gh = Math.ceil(geo.H / C) + 3, grid = {};
  function cellOf(v) { return Math.floor(v / C) + 1; }
  segs.forEach(function (s, i) {
    var x0 = cellOf(Math.min(s.x1, s.x2)), x1 = cellOf(Math.max(s.x1, s.x2)), y0 = cellOf(Math.min(s.y1, s.y2)), y1 = cellOf(Math.max(s.y1, s.y2));
    for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) { var k = cy * 100003 + cx; (grid[k] || (grid[k] = [])).push(i); }
  });
  var stamp = new Int32Array(segs.length).fill(-1);
  segs.forEach(function (s, i) {
    var reach = s.hw + maxHw + gap + eps * 10;
    var x0 = cellOf(Math.min(s.x1, s.x2) - reach), x1 = cellOf(Math.max(s.x1, s.x2) + reach), y0 = cellOf(Math.min(s.y1, s.y2) - reach), y1 = cellOf(Math.max(s.y1, s.y2) + reach);
    for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) {
      var bk = grid[cy * 100003 + cx]; if (!bk) continue;
      for (var q = 0; q < bk.length; q++) {
        var j = bk[q]; if (j <= i || stamp[j] === i) continue; stamp[j] = i;
        var o = segs[j], same = o.rib === s.rib;
        if (same) {
          var segLen = Math.sqrt(Math.pow(s.x2 - s.x1, 2) + Math.pow(s.y2 - s.y1, 2)) || 1;
          var rc = Math.max(Math.sqrt(s.hw * s.hw + segLen * segLen / 4), s.hw * 1.035), skip = Math.ceil((2 * rc + gap) / segLen) + 1;
          if (o.idx - s.idx <= skip + 2) continue;
        }
        var clr = segSeg(s, o) - s.hw - o.hw;
        if (same) {
          if (clr < out.minSelf) out.minSelf = clr;
          if (clr <= eps) out.ssOverlap++; else if (clr < gap - eps) out.ssTight++;
        } else {
          if (clr < out.minRR) out.minRR = clr;
          if (clr <= eps) { out.rrOverlap++; if (o.layer !== s.layer) out.crossLayer++; } else if (clr < gap - eps) out.rrTight++;
        }
      }
    }
  });
  // ribbon vs island (visual radius = rim stroke included: 1.0225 r, the widest thing an island draws)
  geo.islands.forEach(function (I) {
    var vis = I.r * 1.0225;
    segs.forEach(function (s) {
      var dx = Math.abs((s.x1 + s.x2) / 2 - I.x), dy = Math.abs((s.y1 + s.y2) / 2 - I.y);
      if (dx > vis + bank + s.hw + 4 * maxHw + S * 0.1 && dx > 0) { /* cheap reject disabled for long segs below */ }
      var clr = ptSeg(I.x, I.y, s) - s.hw - vis;
      if (clr < out.minRI) out.minRI = clr;
      if (clr <= eps) out.riOverlap++; else if (clr < bank - eps) out.riTight++;
    });
  });
  for (var a = 0; a < geo.islands.length; a++) for (var b = a + 1; b < geo.islands.length; b++) {
    var A = geo.islands[a], B = geo.islands[b], clr2 = Math.sqrt(Math.pow(A.x - B.x, 2) + Math.pow(A.y - B.y, 2)) - (A.r + B.r) * 1.0225;
    if (clr2 < out.minII) out.minII = clr2;
    if (clr2 <= eps) out.iiOverlap++; else if (clr2 < 2 * bank - eps) out.iiTight++;
  }
  // near self pairs (path neighbours within the skip window): the path must not fold back onto itself (chord >= 0.75 x arc)
  ribs.forEach(function (R) {
    var p = R.rb.pts, hw = R.rb.w / 2, n = p.length; if (n < 3) return;
    var step = Math.sqrt(Math.pow(p[1].x - p[0].x, 2) + Math.pow(p[1].y - p[0].y, 2)) || 1;
    var rc = Math.max(Math.sqrt(hw * hw + step * step / 4), hw * 1.035), skip = Math.ceil((2 * rc + gap) / step) + 1; /* same reserved radius as the engine's packer */
    for (var i = 0; i < n; i++) for (var j = i + 2; j <= Math.min(n - 1, i + skip); j++) {
      var arc = 0; for (var q = i; q < j; q++) arc += Math.sqrt(Math.pow(p[q + 1].x - p[q].x, 2) + Math.pow(p[q + 1].y - p[q].y, 2));
      var ch = Math.sqrt(Math.pow(p[j].x - p[i].x, 2) + Math.pow(p[j].y - p[i].y, 2));
      if (ch < 0.75 * arc - eps) out.ssOverlap++;
    }
  });
  // folds: inner offset edge of a bend crosses itself when hw * tan(theta/2) > l/2
  ribs.forEach(function (R) {
    var p = R.rb.pts, hw = R.rb.w / 2;
    for (var i = 1; i + 1 < p.length; i++) {
      var ax = p[i].x - p[i - 1].x, ay = p[i].y - p[i - 1].y, bx = p[i + 1].x - p[i].x, by = p[i + 1].y - p[i].y;
      var la = Math.sqrt(ax * ax + ay * ay), lb = Math.sqrt(bx * bx + by * by); if (!la || !lb) continue;
      var th = Math.abs(Math.atan2(cross(ax, ay, bx, by), ax * bx + ay * by));
      if (hw * Math.tan(th / 2) > Math.min(la, lb) / 2 * (1 + 1e-6)) out.folds++;
    }
    // cap corners: round caps are exactly the reserved disc; a square/extended cap pokes out by sqrt(r^2+L^2)
    var ext = geo.caps === 'square' ? hw : (geo.capExtW || 0) * R.rb.w;
    if (ext > 0 && Math.sqrt(hw * hw + ext * ext) > hw * 1.0351) out.caps++;
  });
  return out;
}

// Pixel ground truth: draw every ribbon (as the engine draws it: round-join stroke with its
// real end caps) and every island (visual radius) additively into one mask; any pixel hit by
// two different shapes is an overlap. 'lighter' at value 90 per shape: two full shapes -> 180,
// a pixel only shared by two anti-aliased edges can't exceed ~100, so >100 means real overlap.
function alluvionMaskCheck(geo) {
  var W = geo.W, H = geo.H, c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'lighter'; x.lineJoin = 'round';
  var col = 'rgb(90,90,90)'; x.strokeStyle = col; x.fillStyle = col;
  geo.layers.forEach(function (list) {
    list.forEach(function (rb) {
      var p = rb.pts.slice(); x.lineWidth = rb.w;
      if (geo.caps === 'ext' && geo.capExtW > 0) { /* square-ish end caps are part of the same stroke: extend the path by the cap length */
        var L = geo.capExtW * rb.w, n = p.length, a0 = Math.atan2(p[0].y - p[1].y, p[0].x - p[1].x), a1 = Math.atan2(p[n - 1].y - p[n - 2].y, p[n - 1].x - p[n - 2].x);
        p.unshift({ x: p[0].x + Math.cos(a0) * L, y: p[0].y + Math.sin(a0) * L }); p.push({ x: p[n].x + Math.cos(a1) * L, y: p[n].y + Math.sin(a1) * L });
      } x.lineCap = geo.caps === 'square' ? 'square' : (geo.caps === 'round' ? 'round' : 'butt');
      x.beginPath(); x.moveTo(p[0].x, p[0].y); for (var i = 1; i < p.length; i++) x.lineTo(p[i].x, p[i].y); x.stroke();
    });
  });
  geo.islands.forEach(function (I) { x.beginPath(); x.arc(I.x, I.y, I.r * 1.0225, 0, Math.PI * 2); x.fill(); });
  var d = x.getImageData(0, 0, W, H).data, n = 0;
  for (var i = 0; i < d.length; i += 4) if (d[i] > 100) n++;
  c.width = 0;
  return n;
}
if (typeof module !== 'undefined') module.exports = { alluvionGeomCheck: alluvionGeomCheck, alluvionMaskCheck: alluvionMaskCheck };
