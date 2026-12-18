// Grid Signal — pure art engine extracted from
// grid_signal_batch_engine__1.html ("Grid Signal — Batch Generative Art
// Engine"). Original: seeded SVG string builder (artwork()) on a 900x1200
// portrait sheet — light paper ground, fine/major technical grid, thin
// border, optional column pass, horizontal signal bands of small geometric
// marks, waveform traces, mark clusters and scatter. Adapted to Canvas2D
// on the supplied ctx at any width x height. No UI, batch, ZIP, download,
// collage or DOM code.
(function () {
  'use strict';

  // Original internal palettes, kept only as fallback when no external
  // palette is supplied. Original ground was fixed paper #f7f7f2 with grid
  // lines #e4e6df / #d5d9d1; marks picked randomly from the palette.
  var PAPER = '#f7f7f2';
  var PALETTES = [
    { name: 'Signal red / ochre / blue', colors: ['#d63d45', '#e7b93f', '#355da8', '#202321', '#bfc2bd'] },
    { name: 'Cyan / magenta', colors: ['#37c1c5', '#e63876', '#202321', '#b3bbb6', '#f0cf6a'] },
    { name: 'Mineral / chalk', colors: ['#252724', '#527d70', '#c6c8bd', '#f0eee5', '#777a73'] },
    { name: 'Primary technical', colors: ['#cf3843', '#e5bb42', '#355ba6', '#252624', '#54bfc0'] },
    { name: 'Signal monochrome', colors: ['#222321', '#444640', '#777970', '#c5c6bf', '#e8e7df'] },
    { name: 'Coral / teal / graphite', colors: ['#df5961', '#56b9ad', '#282a29', '#e5bd62', '#d4d6cf'] }
  ];
  // Original layout names. In the original only the two column layouts
  // change the drawing procedure (an extra column pass); every layout then
  // gets the same bands + clusters + scatter. Preserved as-is.
  var LAYOUTS = [
    'Broken horizontal bands',
    'Technical scatter field',
    'Columnar notation',
    'Compressed signal strata',
    'Asymmetric grid matrix',
    'Interrupted signal columns'
  ];

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = rgb(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function shuffled(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = rng.int(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }


  // ---- 12-family minimum (13 Dec 2026): ten more families built from the
  // same sheet anatomy — paper ground, fine/major technical grid, thin
  // border, the original 10-type mark vocabulary, waveform traces and
  // solid signal blocks — arranged by a different notation system each.
  // The two original families keep their exact code path and rng order.
  var NEW_FAMILIES = [
    { id: 'radar', name: 'Radar Sweep' },
    { id: 'oscilloscope', name: 'Oscilloscope' },
    { id: 'matrix', name: 'Specimen Matrix' },
    { id: 'diagonal', name: 'Diagonal Strata' },
    { id: 'spectrogram', name: 'Spectrogram' },
    { id: 'punchtape', name: 'Punch Tape' },
    { id: 'network', name: 'Node Network' },
    { id: 'seismograph', name: 'Seismograph' },
    { id: 'zones', name: 'Zoned Blueprint' },
    { id: 'barcode', name: 'Barcode Ledger' }
  ];
  var NEW_IDS = NEW_FAMILIES.map(function (f) { return f.id; });

  function renderFamily(ctx, width, height, rng, options, fam) {
    var w = width, h = height;
    var scale = Math.sqrt((w * h) / (900 * 1200));
    var mx = w * 22 / 900, my = h * 22 / 1200;
    var x0 = mx, x1 = w - mx, y0 = my, y1 = h - my;
    var innerW = x1 - x0, innerH = y1 - y0;
    var S = scale;
    function num(a, b) { return rng.range(a, b); }
    var famName = NEW_FAMILIES[NEW_IDS.indexOf(fam)].name;

    var ground, ink, paletteName, uniquePalette = null;
    if (options.palette && options.palette.length) {
      var seen = {};
      uniquePalette = [];
      options.palette.forEach(function (c) {
        var k = String(c).toLowerCase();
        if (!seen[k]) { seen[k] = true; uniquePalette.push(c); }
      });
      var sorted = uniquePalette.slice().sort(function (a, b) { return luminance(b) - luminance(a); });
      ground = sorted[0];
      ink = sorted.slice(1);
      if (!ink.length) ink = [ground];
      paletteName = options.paletteName || null;
    } else {
      var pal = rng.pick(PALETTES);
      ground = PAPER;
      ink = pal.colors.slice();
      paletteName = pal.name;
    }
    var gridColour = ink[0];
    // strongest inks (darkest-to-ground) for structural strokes
    var strong = ink.slice().sort(function (a, b) { return Math.abs(luminance(ground) - luminance(b)) - Math.abs(luminance(ground) - luminance(a)); });
    var used = [];
    function note(colour) { if (used.indexOf(colour) === -1) used.push(colour); }
    note(ground);
    var queue = shuffled(rng, ink);
    function getColour() { var c = queue.length ? queue.shift() : rng.pick(ink); note(c); return c; }
    function pickInk() { var c = rng.pick(ink); note(c); return c; }
    var markCount = 0, bandCount = 0;

    function line(x, y, X, Y, c, lw) {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, (lw || 1) * S);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(X, Y); ctx.stroke();
    }
    function strokeRect(x, y, rw, rh, c, lw) {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, (lw || 1) * S); ctx.strokeRect(x, y, rw, rh);
    }
    function fillRect(x, y, rw, rh, c, alpha) {
      ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.fillStyle = c; ctx.fillRect(x, y, rw, rh); ctx.globalAlpha = 1;
    }
    function mark(x, y, z, c, t) {
      markCount++;
      var a = z * num(0.65, 1.4), b = z * num(0.55, 1.1), lw = num(0.7, 1.8);
      if (t === 0) strokeRect(x, y, a, b, c, lw);
      if (t === 1) { line(x - a * 0.4, y, x + a * 0.4, y, c, lw); line(x, y - b * 0.4, x, y + b * 0.4, c, lw); }
      if (t === 2) { line(x - a * 0.4, y - b * 0.4, x + a * 0.4, y + b * 0.4, c, lw); line(x + a * 0.4, y - b * 0.4, x - a * 0.4, y + b * 0.4, c, lw); }
      if (t === 3) line(x, y, x + a * 0.7, y - b * 0.7, c, lw);
      if (t === 4) {
        ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, lw * S); ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + a * 0.35, y - b * 0.65); ctx.lineTo(x + a * 0.7, y); ctx.lineTo(x + a, y - b * 0.65); ctx.stroke();
      }
      if (t === 5) { strokeRect(x, y, z * 0.8, z * 0.8, c, 1); strokeRect(x + z * 0.2, y + z * 0.2, z * 0.4, z * 0.4, c, 1); }
      if (t === 6) fillRect(x, y, num(z * 0.6, z * 2), num(z * 0.3, z * 0.8), c, 0.9);
      if (t === 7) for (var i = 0; i < 3; i++) line(x + i * z * 0.15, y, x + i * z * 0.15, y + b * 0.8, c, 0.8);
      if (t === 8) for (var j = 0; j < 4; j++) {
        var q = j * Math.PI / 4;
        line(x - Math.cos(q) * z * 0.35, y - Math.sin(q) * z * 0.35, x + Math.cos(q) * z * 0.35, y + Math.sin(q) * z * 0.35, c, 1);
      }
      if (t === 9) { line(x, y, x + a, y, c, lw); line(x, y, x, y + b, c, lw); }
    }
    function polyline(pts, c, lw) {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, lw * S); ctx.lineJoin = 'miter';
      ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
      for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.stroke();
    }
    function clipFrame() { ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, innerW, innerH); ctx.clip(); }

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.fillStyle = ground; ctx.fillRect(0, 0, w, h);
    note(gridColour);
    /* The technical grid itself is full-bleed graph paper; the signal
       composition and border keep their inset sheet anatomy. */
    [{ step: 8 * S, alpha: 0.34, lw: 0.55 }, { step: 40 * S, alpha: 0.52, lw: 0.7 }].forEach(function (g) {
      if (g.step < 1.5) return;
      ctx.globalAlpha = g.alpha; ctx.strokeStyle = gridColour; ctx.lineWidth = Math.max(0.5, g.lw * S);
      ctx.beginPath();
      for (var gx = (x0 % g.step); gx <= w; gx += g.step) { ctx.moveTo(gx, 0); ctx.lineTo(gx, h); }
      for (var gy = (y0 % g.step); gy <= h; gy += g.step) { ctx.moveTo(0, gy); ctx.lineTo(w, gy); }
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.65;
    strokeRect(w * 17 / 900, h * 17 / 1200, w * 866 / 900, h * 1166 / 1200, getColour(), 1);
    ctx.globalAlpha = 1;
    // every ink gets one solid signal block early (in-family placement
    // below), so the queue is spent on the main structure
    var i, j, k, x, y;

    clipFrame();
    if (fam === 'radar') {
      var cx = x0 + innerW * num(0.3, 0.7), cy = y0 + innerH * num(0.3, 0.7);
      var R = Math.max(Math.hypot(cx - x0, cy - y0), Math.hypot(cx - x1, cy - y0), Math.hypot(cx - x0, cy - y1), Math.hypot(cx - x1, cy - y1));
      var ringStep = num(30, 52) * S, ringC = strong[0];
      // sweep sectors (solid wedges trailing a sweep line)
      var sweeps = rng.int(1, 3), sweepA = num(0, Math.PI * 2);
      for (k = 0; k < sweeps; k++) {
        var a0 = sweepA + k * (Math.PI * 2 / sweeps) + num(-0.3, 0.3), span = num(0.08, 0.22);
        var r0 = ringStep * rng.int(1, 4), r1 = R * num(0.45, 1);
        ctx.globalAlpha = 0.9; ctx.fillStyle = getColour(); ctx.beginPath();
        ctx.arc(cx, cy, r1, a0, a0 + span); ctx.arc(cx, cy, r0, a0 + span, a0, true); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        line(cx + Math.cos(a0 + span) * r0, cy + Math.sin(a0 + span) * r0, cx + Math.cos(a0 + span) * R, cy + Math.sin(a0 + span) * R, ringC, 1.6);
      }
      // spokes
      var spokes = rng.pick([8, 12, 16, 24]);
      ctx.globalAlpha = 0.55;
      for (k = 0; k < spokes; k++) { var sa = k * Math.PI * 2 / spokes; line(cx, cy, cx + Math.cos(sa) * R, cy + Math.sin(sa) * R, ringC, 0.6); }
      ctx.globalAlpha = 1;
      // range rings, each a signal band of marks laid along the ring
      for (var rr = ringStep, ri = 0; rr < R; rr += ringStep, ri++) {
        bandCount++;
        ctx.strokeStyle = ri % 4 === 3 ? ringC : gridColour; ctx.lineWidth = Math.max(0.5, (ri % 4 === 3 ? 1.3 : 0.8) * S);
        if (ri % 2) ctx.setLineDash([6 * S, 4 * S]);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        var dens = num(0.25, 0.85), stepA = num(10, 24) * S / rr, gapA0 = num(0, Math.PI * 2), gapA = num(0, 1.6);
        for (var aa = num(0, stepA); aa < Math.PI * 2; aa += stepA) {
          var da = ((aa - gapA0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          if (da < gapA || rng() > dens) continue;
          var mr = rr + num(-0.35, 0.35) * ringStep;
          mark(cx + Math.cos(aa) * mr, cy + Math.sin(aa) * mr, num(6, 15) * S, getColour(), rng.int(0, 9));
        }
        if (rng() < 0.35) {
          var ba = num(0, Math.PI * 2), bl = num(0.15, 0.6);
          ctx.strokeStyle = getColour(); ctx.lineWidth = num(4, 9) * S; ctx.beginPath(); ctx.arc(cx, cy, rr, ba, ba + bl); ctx.stroke();
        }
      }
      // tick bezel on the first heavy ring
      var br = ringStep * 2;
      for (k = 0; k < 72; k++) { var ta = k * Math.PI / 36, tl = (k % 6 ? 4 : 9) * S; line(cx + Math.cos(ta) * br, cy + Math.sin(ta) * br, cx + Math.cos(ta) * (br + tl), cy + Math.sin(ta) * (br + tl), ringC, 0.8); }
      fillRect(cx - 4 * S, cy - 4 * S, 8 * S, 8 * S, ringC, 1);
      // blips
      var blips = rng.int(4, 9);
      for (k = 0; k < blips; k++) {
        var bA = num(0, Math.PI * 2), bR = num(ringStep, R * 0.8), bx = cx + Math.cos(bA) * bR, by = cy + Math.sin(bA) * bR;
        var bc = getColour();
        mark(bx, by, 16 * S, bc, 5); line(bx + 6 * S, by + 6 * S, bx + num(30, 70) * S, by + num(-30, 30) * S, bc, 0.8);
      }
    } else if (fam === 'oscilloscope') {
      var chH = num(78, 132) * S, nCh = Math.max(3, Math.round(innerH / chH)); chH = innerH / nCh;
      for (k = 0; k < nCh; k++) {
        bandCount++;
        var top = y0 + k * chH, mid = top + chH * 0.5, c = getColour(), amp = chH * num(0.18, 0.36);
        line(x0, top, x1, top, strong[0], k ? 1 : 0.6);
        ctx.globalAlpha = 0.55; line(x0, mid, x1, mid, gridColour, 0.7); ctx.globalAlpha = 1;
        // tick ruler along channel floor
        for (x = x0 + 4 * S, j = 0; x < x1; x += 8 * S, j++) line(x, top + chH - (j % 5 ? 4 : 9) * S, x, top + chH, strong[0], 0.6);
        // channel label block + code marks
        fillRect(x0 + 6 * S, top + 6 * S, num(24, 46) * S, num(6, 11) * S, c, 0.95);
        for (j = 0; j < rng.int(2, 5); j++) mark(x0 + (60 + j * 12) * S, top + 10 * S, 8 * S, pickInk(), rng.int(0, 9));
        var type = rng.pick(['sine', 'square', 'saw', 'pulse', 'am', 'burst']);
        var per = num(40, 160) * S, ph = num(0, per), pts = [], peaks = [];
        var stepX = Math.max(1, 2 * S);
        for (x = x0; x <= x1 + stepX; x += stepX) {
          var u = (x - x0 + ph) / per, v;
          if (type === 'sine') v = Math.sin(u * Math.PI * 2);
          else if (type === 'square') v = (u % 1) < 0.5 ? 1 : -1;
          else if (type === 'saw') v = (u % 1) * 2 - 1;
          else if (type === 'pulse') v = (u % 1) < 0.14 ? 1 : -0.5;
          else if (type === 'am') v = Math.sin(u * Math.PI * 8) * Math.sin(u * Math.PI * 0.7);
          else v = Math.sin(u * Math.PI * 10) * Math.exp(-Math.pow(((u % 3) - 0.6) * 2.2, 2));
          pts.push(Math.min(x, x1), mid - v * amp);
        }
        polyline(pts, c, num(1.2, 2.4));
        // peak markers
        var pc = pickInk();
        for (j = 0; j < pts.length; j += Math.max(2, Math.round(per / stepX))) {
          if (rng() < 0.6) mark(pts[j], pts[j + 1] - 6 * S, num(7, 12) * S, pc, rng.pick([1, 2, 8]));
        }
        // cursor pair
        if (rng() < 0.6) {
          var cx1 = num(x0 + innerW * 0.15, x0 + innerW * 0.6), cx2 = cx1 + num(40, 180) * S, cc = pickInk();
          ctx.setLineDash([3 * S, 3 * S]); line(cx1, top + 4 * S, cx1, top + chH - 4 * S, cc, 0.9); line(cx2, top + 4 * S, cx2, top + chH - 4 * S, cc, 0.9); ctx.setLineDash([]);
          line(cx1, top + chH * 0.15, cx2, top + chH * 0.15, cc, 0.9);
        }
      }
    } else if (fam === 'matrix') {
      var cs = num(34, 62) * S, nc = Math.max(4, Math.floor((innerW - 30 * S) / cs)), nr = Math.max(4, Math.floor((innerH - 30 * S) / cs));
      cs = Math.min((innerW - 30 * S) / nc, (innerH - 30 * S) / nr);
      var mxo = x0 + 24 * S + (innerW - 30 * S - nc * cs) / 2, myo = y0 + 24 * S + (innerH - 30 * S - nr * cs) / 2;
      var rule = [rng.int(1, 9), rng.int(1, 9), rng.int(0, 9)], filledP = num(0.06, 0.16);
      // column / row index rulers
      for (i = 0; i < nc; i++) { line(mxo + i * cs + cs / 2, myo - 14 * S, mxo + i * cs + cs / 2, myo - (i % 4 ? 9 : 4) * S, strong[0], 0.8); }
      for (j = 0; j < nr; j++) { line(mxo - 14 * S, myo + j * cs + cs / 2, mxo - (j % 4 ? 9 : 4) * S, myo + j * cs + cs / 2, strong[0], 0.8); }
      bandCount = nr;
      var colCol = [];
      for (i = 0; i < nc; i++) colCol.push(getColour());
      for (j = 0; j < nr; j++) for (i = 0; i < nc; i++) {
        var cx0 = mxo + i * cs, cy0 = myo + j * cs, t = (i * rule[0] + j * rule[1] + rule[2] + ((i * j) % 3)) % 10;
        ctx.globalAlpha = 0.5; strokeRect(cx0 + 2 * S, cy0 + 2 * S, cs - 4 * S, cs - 4 * S, gridColour, 0.7); ctx.globalAlpha = 1;
        var cc2 = rng() < 0.7 ? colCol[i] : pickInk();
        if (rng() < filledP) { fillRect(cx0 + cs * 0.18, cy0 + cs * 0.18, cs * 0.64, cs * 0.64, cc2, 0.92); markCount++; }
        else if (rng() < 0.9) mark(cx0 + cs * (t === 0 || t === 5 || t === 6 || t === 9 ? 0.25 : 0.5), cy0 + cs * (t === 0 || t === 5 || t === 9 ? 0.25 : t === 3 || t === 4 ? 0.7 : 0.5), cs * 0.5, cc2, t);
      }
    } else if (fam === 'diagonal') {
      var ang = (rng() < 0.5 ? -1 : 1) * num(24, 58) * Math.PI / 180;
      ctx.translate(w / 2, h / 2); ctx.rotate(ang);
      var D = Math.hypot(innerW, innerH) / 2 + 20 * S;
      var yb = -D;
      while (yb < D) {
        bandCount++;
        var bh = num(16, 53) * S, dn = num(0.28, 0.9);
        if (rng() < 0.35) fillRect(num(-D, D * 0.6), yb + num(0, bh * 0.5), num(65, 380) * S, num(5 * S, bh * 0.65), getColour(), 0.9);
        for (x = -D; x < D; x += num(10, 27) * S) {
          if (rng() < dn) mark(x, yb + num(0, bh * 0.7), num(7, 22) * S, getColour(), rng.int(0, 9));
          if (rng() < 0.13) line(x, yb + bh * 0.2, x + num(10, 45) * S, yb + bh * 0.2, getColour(), 0.8);
        }
        if (rng() < 0.55) {
          var xx = -D, yy = yb + num(0, bh), st = num(9, 19) * S, am = num(5, 16) * S, wp = [xx, yy];
          while (xx < D) { xx += st; yy += rng() < 0.5 ? -am : am; yy = Math.max(yb - 5 * S, Math.min(yb + bh + 5 * S, yy)); wp.push(xx, yy); }
          polyline(wp, getColour(), num(0.7, 1.5));
        }
        if (rng() < 0.25) line(-D, yb + bh + 3 * S, D, yb + bh + 3 * S, strong[0], 1.2);
        yb += bh + num(6, 20) * S;
      }
    } else if (fam === 'spectrogram') {
      var colW = num(5, 11) * S, binH = colW * num(0.6, 1.1);
      var nCol = Math.floor((innerW - 16 * S) / colW), nBin = Math.floor((innerH - 40 * S) / binH);
      var sx0 = x0 + (innerW - nCol * colW) / 2, sy1 = y1 - 18 * S - (innerH - 40 * S - nBin * binH) / 2;
      var form = [];
      for (k = 0; k < rng.int(3, 5); k++) form.push({ f0: num(0.08, 0.85), drift: num(-0.35, 0.35), wob: num(0, 0.08), wf: num(2, 9), wd: num(0.03, 0.09), gain: num(0.6, 1.1) });
      var gates = []; for (k = 0; k < rng.int(2, 5); k++) gates.push([num(0, 1), num(0.01, 0.05)]);
      var levels = strong.slice(0, Math.min(4, strong.length)).reverse(); // weak -> strong
      bandCount = form.length;
      for (i = 0; i < nCol; i++) {
        var u = i / Math.max(1, nCol - 1), gate = 1;
        gates.forEach(function (g) { if (Math.abs(u - g[0]) < g[1]) gate = 0.15; });
        var env = 0.55 + 0.45 * Math.sin(u * Math.PI * num(1.6, 2.4) + 1);
        for (j = 0; j < nBin; j++) {
          var f = j / nBin, I = 0;
          form.forEach(function (fm) { var fc = fm.f0 + fm.drift * u + fm.wob * Math.sin(u * Math.PI * 2 * fm.wf); I += fm.gain * Math.exp(-Math.pow((f - fc) / fm.wd, 2)); });
          I = I * env * gate + 0.25 * rng() * (1 - f);
          if (I < 0.3) continue;
          var lvl = Math.min(levels.length - 1, Math.floor((I - 0.3) / 0.7 * levels.length));
          ctx.fillStyle = levels[lvl]; note(levels[lvl]);
          ctx.fillRect(sx0 + i * colW + 0.6 * S, sy1 - (j + 1) * binH + 0.6 * S, colW - 1.2 * S, binH - 1.2 * S); markCount++;
        }
      }
      // axes
      line(sx0, sy1 + 4 * S, sx0 + nCol * colW, sy1 + 4 * S, strong[0], 1.2);
      for (i = 0; i <= nCol; i += 4) line(sx0 + i * colW, sy1 + 4 * S, sx0 + i * colW, sy1 + (i % 16 ? 9 : 14) * S, strong[0], 0.8);
      for (j = 0; j <= nBin; j += 5) line(sx0 - 3 * S, sy1 - j * binH, sx0 - (j % 20 ? 7 : 12) * S, sy1 - j * binH, strong[0], 0.8);
      fillRect(sx0, y0 + 6 * S, num(40, 90) * S, 7 * S, getColour(), 0.95);
      for (j = 0; j < 6; j++) mark(sx0 + (110 + j * 13) * S, y0 + 9 * S, 8 * S, pickInk(), rng.int(0, 9));
    } else if (fam === 'punchtape') {
      var tapeH = num(46, 76) * S, gapT = num(10, 22) * S, ty = y0 + num(4, 16) * S;
      var tracks = rng.pick([5, 7, 8]), pitch = tapeH / (tracks + 2);
      while (ty < y1) {
        bandCount++;
        var tc = getColour(), tx = x0 - num(0, 40) * S, tEnd = x1 + 40 * S;
        if (rng() < 0.4) { tx = x0 + num(0, innerW * 0.4); }
        var tw = tEnd - tx;
        ctx.globalAlpha = 0.9; strokeRect(tx, ty, tw, tapeH, strong[0], 1.1); ctx.globalAlpha = 1;
        // sprocket feed row (small squares) between tracks 3 and 4
        var spRow = ty + pitch * (Math.floor(tracks / 2) + 1.5);
        for (x = tx + pitch; x < tEnd; x += pitch) fillRect(x - pitch * 0.15, spRow - pitch * 0.15, pitch * 0.3, pitch * 0.3, strong[0], 1);
        // data holes: words of bits, columns aligned to the sprocket pitch
        var dataC = rng() < 0.5 ? tc : pickInk(), alt = pickInk(), word = 0;
        for (x = tx + pitch, k = 0; x < tEnd; x += pitch, k++) {
          if (k % 12 === 0) word = rng.int(0, (1 << tracks) - 1);
          if (k % 12 >= 10) continue;
          var bits = (word * (k % 12 + 3) + (k >> 2)) & ((1 << tracks) - 1);
          for (j = 0; j < tracks; j++) {
            var hy = ty + pitch * (j + 1 + (j >= Math.floor(tracks / 2) ? 1 : 0)) + pitch * 0.5;
            if (Math.abs(hy - spRow) < pitch * 0.4) continue;
            if ((bits >> j) & 1) { ctx.fillStyle = k % 24 < 12 ? dataC : alt; ctx.fillRect(x - pitch * 0.32, hy - pitch * 0.32, pitch * 0.64, pitch * 0.64); markCount++; }
          }
        }
        if (rng() < 0.5) { fillRect(tx + num(20, 200) * S, ty - 5 * S, num(30, 80) * S, 4 * S, getColour(), 0.95); }
        ty += tapeH + gapT;
      }
    } else if (fam === 'network') {
      var nodes = [], minD = num(42, 70) * S, tries = 0, want = Math.floor(innerW * innerH / (minD * minD) * 0.55);
      while (nodes.length < want && tries++ < want * 30) {
        var nx = num(x0 + 20 * S, x1 - 20 * S), ny = num(y0 + 20 * S, y1 - 20 * S), okN = true;
        for (k = 0; k < nodes.length; k++) if (Math.hypot(nodes[k][0] - nx, nodes[k][1] - ny) < minD) { okN = false; break; }
        if (okN) nodes.push([nx, ny]);
      }
      bandCount = nodes.length;
      var edgeC = strong[0];
      nodes.forEach(function (n, a) {
        var ds = nodes.map(function (m, b) { return [Math.hypot(m[0] - n[0], m[1] - n[1]), b]; }).sort(function (p, q) { return p[0] - q[0]; });
        var deg = rng.int(1, 3);
        for (var e = 1; e <= deg && e < ds.length; e++) {
          var m = nodes[ds[e][1]]; if (ds[e][1] < a && rng() < 0.5) continue;
          ctx.globalAlpha = 0.85;
          if (rng() < 0.5) polyline([n[0], n[1], m[0], n[1], m[0], m[1]], edgeC, 0.8);
          else line(n[0], n[1], m[0], m[1], edgeC, 0.8);
          ctx.globalAlpha = 1;
          if (rng() < 0.25) { var tx2 = (n[0] + m[0]) / 2, ty2 = (n[1] + m[1]) / 2; mark(tx2, ty2, 7 * S, pickInk(), rng.pick([1, 2])); }
        }
      });
      var hubs = Math.max(2, Math.round(nodes.length * 0.06));
      nodes.forEach(function (n, a) {
        var c = getColour();
        if (a < hubs) {
          fillRect(n[0] - 9 * S, n[1] - 9 * S, 18 * S, 18 * S, c, 0.95); strokeRect(n[0] - 15 * S, n[1] - 15 * S, 30 * S, 30 * S, edgeC, 1);
          for (var q = 0; q < rng.int(5, 11); q++) mark(n[0] + num(-50, 50) * S, n[1] + num(-30, 30) * S, num(6, 11) * S, pickInk(), rng.int(0, 9));
        } else {
          fillRect(n[0] - 3.5 * S, n[1] - 3.5 * S, 7 * S, 7 * S, c, 1);
          mark(n[0] + 6 * S, n[1] - 12 * S, num(7, 12) * S, c, rng.int(0, 9));
        }
      });
    } else if (fam === 'seismograph') {
      var rowH = num(10, 17) * S, nRow = Math.floor((innerH - 20 * S) / rowH);
      var ry0 = y0 + (innerH - nRow * rowH) / 2 + rowH / 2;
      var evX = num(0.15, 0.5), evSlope = num(0.1, 0.45) * (rng() < 0.5 ? -1 : 1), ev2 = num(0.55, 0.9);
      var baseC = strong[0], hotC = [];
      for (k = 0; k < Math.min(4, ink.length); k++) hotC.push(getColour());
      var stx = Math.max(1, 2.2 * S);
      for (j = 0; j < nRow; j++) {
        bandCount++;
        var yr = ry0 + j * rowH, f = j / Math.max(1, nRow - 1);
        var onset = x0 + innerW * (evX + evSlope * f), onset2 = x0 + innerW * (ev2 + evSlope * f * 0.5);
        var gain = rowH * num(0.9, 2.2), cRow = (j % 7 === 3) ? hotC[(j / 7 | 0) % hotC.length] : baseC;
        var pts2 = [], vy = 0;
        for (x = x0; x <= x1; x += stx) {
          var d1 = x - onset, d2 = x - onset2;
          var envE = (d1 > 0 ? Math.exp(-d1 / (innerW * 0.12)) : 0) + (d2 > 0 ? 0.55 * Math.exp(-d2 / (innerW * 0.07)) : 0);
          vy = vy * 0.35 + (rng() - 0.5) * (0.1 + envE * 2.4);
          pts2.push(x, yr + vy * gain);
        }
        polyline(pts2, cRow, j % 7 === 3 ? 1.1 : 0.6);
        if (onset > x0 && onset < x1) line(onset, yr - rowH * 0.45, onset, yr + rowH * 0.45, hotC[0], 1.6);
        if (j % 7 === 0) for (k = 0; k < 3; k++) mark(x0 + num(4, 30) * S, yr - 3 * S, 7 * S, pickInk(), 7);
      }
      for (k = 0; k < 4; k++) fillRect(x1 - (60 + k * 30) * S, y0 + 5 * S, 22 * S, 7 * S, hotC[k % hotC.length], 0.95);
    } else if (fam === 'zones') {
      var rects = [[x0 + 6 * S, y0 + 6 * S, innerW - 12 * S, innerH - 12 * S]], target = rng.int(7, 14), minS = 70 * S;
      for (var it = 0; it < 200 && rects.length < target; it++) {
        rects.sort(function (p, q) { return q[2] * q[3] - p[2] * p[3]; });
        var rr0 = rects[rng.int(0, Math.min(2, rects.length - 1))];
        var vert = rr0[2] > rr0[3] ? rng() < 0.8 : rng() < 0.2, L = vert ? rr0[2] : rr0[3];
        if (L < minS * 2) continue;
        var cut = Math.round(L * num(0.3, 0.7) / (8 * S)) * 8 * S;
        rects.splice(rects.indexOf(rr0), 1);
        if (vert) rects.push([rr0[0], rr0[1], cut, rr0[3]], [rr0[0] + cut, rr0[1], rr0[2] - cut, rr0[3]]);
        else rects.push([rr0[0], rr0[1], rr0[2], cut], [rr0[0], rr0[1] + cut, rr0[2], rr0[3] - cut]);
      }
      bandCount = rects.length;
      var tex = shuffled(rng, ['hatch', 'cross', 'boxes', 'bands', 'waves', 'block', 'dots', 'hatch2']);
      rects.forEach(function (r, ri) {
        var c = getColour(), pad = 7 * S, rx = r[0] + pad, ry = r[1] + pad, rw = r[2] - 2 * pad, rh = r[3] - 2 * pad, t = tex[ri % tex.length];
        strokeRect(r[0] + 3 * S, r[1] + 3 * S, r[2] - 6 * S, r[3] - 6 * S, strong[0], 1.1);
        ctx.save(); ctx.beginPath(); ctx.rect(rx, ry, rw, rh); ctx.clip();
        var st, q;
        if (t === 'hatch' || t === 'hatch2') { st = num(6, 11) * S; ctx.strokeStyle = c; ctx.lineWidth = Math.max(0.5, 0.9 * S); ctx.beginPath(); for (q = -rh; q < rw; q += st) { if (t === 'hatch') { ctx.moveTo(rx + q, ry + rh); ctx.lineTo(rx + q + rh, ry); } else { ctx.moveTo(rx + q, ry); ctx.lineTo(rx + q + rh, ry + rh); } } ctx.stroke(); markCount++; }
        else if (t === 'cross' || t === 'dots') { st = num(14, 22) * S; for (var yq = ry + st / 2; yq < ry + rh; yq += st) for (var xq = rx + st / 2; xq < rx + rw; xq += st) { if (t === 'cross') mark(xq, yq, st * 0.55, c, 1); else { fillRect(xq - 1.6 * S, yq - 1.6 * S, 3.2 * S, 3.2 * S, c, 1); markCount++; } } }
        else if (t === 'boxes') { st = num(18, 30) * S; for (var yb2 = ry + 3 * S; yb2 < ry + rh; yb2 += st) for (var xb2 = rx + 3 * S; xb2 < rx + rw; xb2 += st) mark(xb2, yb2, st * 0.7, rng() < 0.8 ? c : pickInk(), rng() < 0.5 ? 5 : 0); }
        else if (t === 'bands') { for (var yb3 = ry + 4 * S; yb3 < ry + rh; yb3 += num(14, 26) * S) for (var xb3 = rx + 4 * S; xb3 < rx + rw; xb3 += num(10, 20) * S) if (rng() < 0.6) mark(xb3, yb3, num(7, 14) * S, rng() < 0.7 ? c : pickInk(), rng.int(0, 9)); }
        else if (t === 'waves') { for (var yw = ry + 10 * S; yw < ry + rh; yw += num(12, 20) * S) { var p = [], am2 = num(3, 7) * S, pr = num(16, 40) * S; for (var xw = rx; xw <= rx + rw + 4 * S; xw += 3 * S) p.push(xw, yw + Math.sin((xw - rx) / pr * Math.PI * 2) * am2); polyline(p, c, 0.9); } markCount++; }
        else { fillRect(rx + rw * 0.1, ry + rh * 0.1, rw * num(0.35, 0.8), rh * num(0.25, 0.6), c, 0.92); for (q = 0; q < 6; q++) mark(rx + num(0, rw), ry + num(0, rh), num(7, 12) * S, pickInk(), rng.int(0, 9)); }
        ctx.restore();
        // zone label
        fillRect(r[0] + 10 * S, r[1] + r[3] - 14 * S, Math.min(r[2] * 0.3, 40 * S), 5 * S, strong[0], 1);
      });
    } else if (fam === 'barcode') {
      var rowH2 = num(22, 44) * S, yb4 = y0 + 10 * S, unit = num(1.6, 3) * S;
      while (yb4 + rowH2 < y1 - 6 * S) {
        bandCount++;
        var c4 = getColour(), xb = x0 + 10 * S, codeH = rowH2 * num(0.6, 0.85);
        // left index block + code marks
        fillRect(xb, yb4 + 2 * S, 8 * S, codeH - 4 * S, strong[0], 1); xb += 16 * S;
        var segEnd = x0 + innerW * num(0.45, 0.95);
        while (xb < segEnd) {
          var bw = unit * rng.int(1, 4), gw = unit * rng.int(1, 3);
          if (xb + bw > x1 - 10 * S) break;
          ctx.fillStyle = c4; ctx.fillRect(xb, yb4, bw, codeH); markCount++;
          xb += bw + gw;
        }
        line(x0 + 24 * S, yb4 + codeH + 3 * S, segEnd, yb4 + codeH + 3 * S, strong[0], 0.6);
        for (var xd = x0 + 26 * S; xd < segEnd - 6 * S; xd += 9 * S) mark(xd, yb4 + codeH + 5 * S, 6 * S, strong[0], rng.pick([7, 9, 3]));
        var xr = segEnd + 14 * S;
        while (xr < x1 - 20 * S) { if (rng() < 0.7) mark(xr, yb4 + codeH * num(0.1, 0.6), num(7, 14) * S, pickInk(), rng.int(0, 9)); xr += num(12, 26) * S; }
        if (rng() < 0.2) { fillRect(segEnd + 14 * S, yb4 + 2 * S, num(30, 120) * S, codeH * 0.4, pickInk(), 0.92); }
        yb4 += rowH2 + num(6, 14) * S;
        if (rng() < 0.18) { line(x0 + 6 * S, yb4 - 3 * S, x1 - 6 * S, yb4 - 3 * S, strong[0], 1.3); yb4 += 6 * S; }
      }
    }
    ctx.restore();

    // light scatter in the original manner (fewer marks)
    var scatter = Math.floor(num(8, 24));
    for (var s2 = 0; s2 < scatter; s2++) mark(num(x0 + 8 * S, x1 - 8 * S), num(y0 + 8 * S, y1 - 8 * S), num(5, 10) * S, pickInk(), rng.int(0, 9));

    // colour key: one solid swatch per ink, printed bottom-right inside the
    // frame on a ground-coloured plate (the sheet's legend strip)
    var keyInks = uniquePalette ? ink : [], kw = Math.max(5, 22 * S), kh = Math.max(4, 10 * S), kg = 5 * S;
    if (keyInks.length) {
      var kx = x1 - 10 * S - keyInks.length * (kw + kg), ky = y1 - kh - 10 * S;
      fillRect(kx - 4 * S, ky - 4 * S, keyInks.length * (kw + kg) + 4 * S, kh + 8 * S, ground, 1);
      keyInks.forEach(function (c, idx) { fillRect(kx + idx * (kw + kg), ky, kw, kh, c, 1); note(c); });
    }
    ctx.restore();
    return {
      pattern: famName, paletteName: paletteName, coloursUsed: used,
      traitList: [
        { name: 'Layout', value: famName },
        { name: 'Palette', value: paletteName },
        { name: 'Bands', value: bandCount },
        { name: 'Marks', value: markCount }
      ]
    };
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['grid-signal'] = {
    id: 'grid-signal',
    name: 'Grid Signal',
    supportsExternalPalette: true,
    // One-per-family export. Only the two column layouts change the drawing
    // procedure (an extra column pass); the other four are the same drawing
    // with a different label. So the two genuinely different types of output
    // are exposed as families; options.forcePattern = 'bands' | 'columns'.
    families: [{ id: 'bands', name: 'Signal Bands' }, { id: 'columns', name: 'Signal Columns' }].concat(NEW_FAMILIES),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      // new families (and the unforced pick among all 12) take their own path
      if (NEW_IDS.indexOf(options.forcePattern) !== -1) return renderFamily(ctx, width, height, rng, options, options.forcePattern);
      if (!options.forcePattern) {
        var famR = rng();
        if (famR >= 2 / 12) return renderFamily(ctx, width, height, rng, options, NEW_IDS[Math.min(9, Math.floor((famR - 2 / 12) * 12))]);
      }
      var w = width, h = height;

      // Aspect handling: the original sheet is 900x1200. A single geometric
      // scale (sqrt of area ratio) sizes every module, so marks, band
      // heights and grid spacing stay undistorted at any ratio; the inner
      // frame stretches to the canvas and the counts adapt instead — more
      // columns/marks per band when wide, more bands when tall.
      var scale = Math.sqrt((w * h) / (900 * 1200));
      var mx = w * 22 / 900;          // original 22px side margin
      var my = h * 22 / 1200;         // original 22px top/bottom margin
      var x0 = mx, x1 = w - mx;
      var y0 = my, y1 = h - my;
      var innerW = x1 - x0, innerH = y1 - y0;

      function num(a, b) { return rng.range(a, b); }

      var layout = rng.pick(LAYOUTS);
      if (options.forcePattern === 'columns' || options.forcePattern === 'bands') {
        // map the (already drawn) layout onto the requested type, no extra rng draw
        var isCol = function (n) { return n.indexOf('olumn') !== -1; };
        var wantCol = options.forcePattern === 'columns';
        if (isCol(layout) !== wantCol) {
          var pool = LAYOUTS.filter(function (n) { return isCol(n) === wantCol; });
          layout = pool[LAYOUTS.indexOf(layout) % pool.length];
        }
      }

      // Palette roles: the original identity is a light paper sheet with
      // coloured/dark signal marks, so the lightest palette colour is the
      // ground; every other colour is mark ink. The ink closest in
      // luminance to the ground (second-lightest) doubles as the technical
      // grid colour at low alpha (alpha blending of a palette colour over
      // the ground — no non-palette colours are introduced).
      var ground, ink, paletteName, uniquePalette = null;
      if (options.palette && options.palette.length) {
        var seen = {};
        uniquePalette = [];
        options.palette.forEach(function (c) {
          var k = String(c).toLowerCase();
          if (!seen[k]) { seen[k] = true; uniquePalette.push(c); }
        });
        var sorted = uniquePalette.slice().sort(function (a, b) {
          return luminance(b) - luminance(a);
        });
        ground = sorted[0];
        ink = sorted.slice(1);
        if (!ink.length) ink = [ground];
        paletteName = options.paletteName || null;
      } else {
        var pal = rng.pick(PALETTES);
        ground = PAPER;
        ink = pal.colors.slice();
        paletteName = pal.name;
      }
      var gridColour = ink[0]; // second-lightest (or the sole ink)

      var used = [];
      function note(colour) { if (used.indexOf(colour) === -1) used.push(colour); }
      note(ground);

      // Guarantee every ink colour appears visibly: the first colour picks
      // (border, column bars, first band marks) cycle a shuffled queue of
      // all ink colours; after that the original random pick takes over.
      // A final guarantee pass below covers any colour still unused.
      var queue = shuffled(rng, ink);
      function getColour() {
        var c = queue.length ? queue.shift() : rng.pick(ink);
        note(c);
        return c;
      }

      var markCount = 0;
      var bandCount = 0;

      function line(x, y, X, Y, c, lw) {
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(0.5, (lw || 1) * scale);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(X, Y);
        ctx.stroke();
      }
      function strokeRect(x, y, rw, rh, c, lw) {
        ctx.strokeStyle = c;
        ctx.lineWidth = Math.max(0.5, (lw || 1) * scale);
        ctx.strokeRect(x, y, rw, rh);
      }
      function fillRect(x, y, rw, rh, c, alpha) {
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        ctx.fillStyle = c;
        ctx.fillRect(x, y, rw, rh);
        ctx.globalAlpha = 1;
      }

      // Original mark(): 10 geometric mark types at size z.
      function mark(x, y, z, c, t) {
        markCount++;
        var a = z * num(0.65, 1.4), b = z * num(0.55, 1.1), lw = num(0.7, 1.8);
        if (t === 0) strokeRect(x, y, a, b, c, lw);
        if (t === 1) { line(x - a * 0.4, y, x + a * 0.4, y, c, lw); line(x, y - b * 0.4, x, y + b * 0.4, c, lw); }
        if (t === 2) { line(x - a * 0.4, y - b * 0.4, x + a * 0.4, y + b * 0.4, c, lw); line(x + a * 0.4, y - b * 0.4, x - a * 0.4, y + b * 0.4, c, lw); }
        if (t === 3) line(x, y, x + a * 0.7, y - b * 0.7, c, lw);
        if (t === 4) {
          ctx.strokeStyle = c;
          ctx.lineWidth = Math.max(0.5, lw * scale);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + a * 0.35, y - b * 0.65);
          ctx.lineTo(x + a * 0.7, y);
          ctx.lineTo(x + a, y - b * 0.65);
          ctx.stroke();
        }
        if (t === 5) {
          strokeRect(x, y, z * 0.8, z * 0.8, c, 1);
          strokeRect(x + z * 0.2, y + z * 0.2, z * 0.4, z * 0.4, c, 1);
        }
        if (t === 6) fillRect(x, y, num(z * 0.6, z * 2), num(z * 0.3, z * 0.8), c, 0.9);
        if (t === 7) for (var i = 0; i < 3; i++) line(x + i * z * 0.15, y, x + i * z * 0.15, y + b * 0.8, c, 0.8);
        if (t === 8) for (var j = 0; j < 4; j++) {
          var q = j * Math.PI / 4;
          line(x - Math.cos(q) * z * 0.35, y - Math.sin(q) * z * 0.35,
               x + Math.cos(q) * z * 0.35, y + Math.sin(q) * z * 0.35, c, 1);
        }
        if (t === 9) { line(x, y, x + a, y, c, lw); line(x, y, x, y + b, c, lw); }
      }

      ctx.save();
      ctx.globalAlpha = 1;

      // Paper ground, full canvas.
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, w, h);

      // Technical grid: original 8px fine + 40px major patterns. The
      // graph-paper grid runs full-bleed to the canvas edges; bands,
      // columns and the thin border keep the inset sheet anatomy.
      note(gridColour);
      var grids = [
        { step: 8 * scale, alpha: 0.34, lw: 0.55 },
        { step: 40 * scale, alpha: 0.52, lw: 0.7 }
      ];
      grids.forEach(function (g) {
        if (g.step < 1.5) return;
        ctx.globalAlpha = g.alpha;
        ctx.strokeStyle = gridColour;
        ctx.lineWidth = Math.max(0.5, g.lw * scale);
        ctx.beginPath();
        for (var gx = (x0 % g.step); gx <= w; gx += g.step) {
          ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
        }
        for (var gy = (y0 % g.step); gy <= h; gy += g.step) {
          ctx.moveTo(0, gy); ctx.lineTo(w, gy);
        }
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Thin border just outside the grid (original inset 17, opacity .65).
      ctx.globalAlpha = 0.65;
      strokeRect(w * 17 / 900, h * 17 / 1200, w * 866 / 900, h * 1166 / 1200, getColour(), 1);
      ctx.globalAlpha = 1;

      // Column pass (column layouts only, as in the original). Column
      // count adapts to width so column width stays at the original
      // scaled size; bar heights are fractions of canvas height.
      if (layout.indexOf('column') !== -1 || layout.indexOf('Column') !== -1) {
        var baseN = Math.floor(num(7, 15));
        var n = Math.round(baseN * innerW / (856 * scale));
        n = Math.max(4, Math.min(40, n));
        var cw = innerW / n;
        for (var i = 0; i < n; i++) {
          var cx = x0 + i * cw + num(0, cw * 0.25);
          if (rng() < 0.65) {
            fillRect(cx, num(y0 + 13 * scale, y0 + innerH * 0.15),
                     num(4, 15) * scale, num(0.21, 0.65) * innerH,
                     getColour(), 0.88);
          }
          for (var cy = y0 + 23 * scale + rng() * 25 * scale; cy < y1 - 28 * scale; cy += num(20, 37) * scale) {
            if (rng() < 0.85) mark(cx + num(-6, 8) * scale, cy, cw * 0.28, getColour(), rng.int(0, 9));
          }
        }
      }

      // Horizontal signal bands (every layout). Band height/spacing scale
      // with the module size, so tall ratios get more bands and wide
      // ratios get more marks per band; nothing is stretched or cropped.
      var y = y0 + (20 + num(0, 30)) * scale;
      var guardBand = 0;
      while (y < y1 - 28 * scale && guardBand++ < 120) {
        bandCount++;
        var bh = num(16, 53) * scale;
        var density = num(0.28, 0.9);
        if (rng() < 0.3) {
          fillRect(num(x0 + 8 * scale, x0 + innerW * 0.72), y + num(0, bh * 0.5),
                   num(65, 380) * scale, num(5 * scale, bh * 0.65),
                   getColour(), 0.9);
        }
        var x = x0 + 8 * scale, guard = 0;
        while (x < x1 - 13 * scale && guard++ < 400) {
          if (rng() < density) mark(x, y + num(0, bh * 0.7), num(7, 22) * scale, getColour(), rng.int(0, 9));
          if (rng() < 0.13) line(x, y + bh * 0.2, x + num(10, 45) * scale, y + bh * 0.2, getColour(), 0.8);
          x += num(10, 27) * scale;
        }
        if (rng() < 0.6) {
          // Waveform trace across the band.
          var xx = x0 + 3 * scale + num(0, 90) * scale;
          var yy = y + num(0, bh);
          var step = num(9, 19) * scale, amp = num(5, 16) * scale;
          ctx.strokeStyle = getColour();
          ctx.lineWidth = Math.max(0.5, num(0.7, 1.5) * scale);
          ctx.beginPath();
          ctx.moveTo(xx, yy);
          var guardWave = 0;
          while (xx < x1 - 13 * scale && guardWave++ < 400) {
            xx += step;
            yy += rng() < 0.5 ? -amp : amp;
            yy = Math.max(y - 5 * scale, Math.min(y + bh + 5 * scale, yy));
            ctx.lineTo(xx, yy);
          }
          ctx.stroke();
        }
        y += bh + num(6, 20) * scale;
      }

      // Mark clusters.
      var clusters = Math.floor(num(10, 25));
      for (var j = 0; j < clusters; j++) {
        var ccx = num(x0 + 28 * scale, x1 - 28 * scale);
        var ccy = num(y0 + 38 * scale, y1 - 38 * scale);
        var m = Math.floor(num(3, 14));
        for (var k = 0; k < m; k++) {
          mark(ccx + num(-45, 45) * scale, ccy + num(-22, 22) * scale,
               num(7, 14) * scale, getColour(), rng.int(0, 9));
        }
      }

      // Scatter marks.
      var scatter = Math.floor(num(30, 80));
      for (var s = 0; s < scatter; s++) {
        mark(num(x0 + 8 * scale, x1 - 8 * scale), num(y0 + 8 * scale, y1 - 8 * scale),
             num(5, 12) * scale, getColour(), rng.int(0, 9));
      }

      // Guarantee pass: any unique palette colour not yet drawn gets a
      // solid signal block inside the bottom of the frame. (The shuffled
      // queue normally makes this a no-op.)
      if (uniquePalette) {
        var missing = uniquePalette.filter(function (c) { return used.indexOf(c) === -1; });
        missing.forEach(function (c, idx) {
          var bw = 26 * scale, bh2 = 14 * scale;
          fillRect(x0 + 10 * scale + idx * (bw + 6 * scale), y1 - bh2 - 10 * scale, bw, bh2, c, 0.95);
          note(c);
        });
      }

      ctx.restore();

      return {
        pattern: layout,
        paletteName: paletteName,
        coloursUsed: used,
        traitList: [
          { name: 'Layout', value: layout },
          { name: 'Palette', value: paletteName },
          { name: 'Bands', value: bandCount },
          { name: 'Marks', value: markCount }
        ]
      };
    }
  };
})();
