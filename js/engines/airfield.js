// AIRFIELD — pure art engine extracted from
// AIRFIELD_Pure_SVG_Studio_3_1_4K_PNG__2.html ("AIRFIELD — Pure SVG Studio",
// Adaptive Atmospheric Flow). Original: native SVG <path> streamlines
// integrated through a vortex/flow field on a 600x750 portrait ground.
// Adapted to synchronous Canvas2D: the same path geometry is replayed via
// Path2D path strings (like SPECTRA), at any width x height. No UI, no DOM,
// no downloads, no shell/export code.
(function () {
  'use strict';

  // Original internal palettes (15), kept only as fallback when no external
  // palette is supplied. First colour was the deep background in the
  // original; the other four are the currents, in weighted order.
  var PALETTES = [
    ['Neon Tide', ['#030811', '#00E5FF', '#087BFF', '#FF2879', '#FF6B35']],
    ['Solar Current', ['#080512', '#123CFF', '#00D7D7', '#FFB000', '#FF304F']],
    ['Aurora Field', ['#020D13', '#00F5A0', '#00C8FF', '#7C4DFF', '#E5FF3D']],
    ['Crimson Drift', ['#100509', '#FF1744', '#FF4D00', '#FF9E00', '#FF006E']],
    ['Electric Bloom', ['#090316', '#2855FF', '#8A2BFF', '#F000FF', '#FF4FA3']],
    ['Verdant Flux', ['#030D0B', '#00FF85', '#A6FF00', '#00D5C0', '#D9FF36']],
    ['Magenta Current', ['#10030D', '#FF00A8', '#FF3D71', '#FF6B35', '#C000FF']],
    ['Cobalt Ember', ['#030814', '#0066FF', '#00C8FF', '#FF6A00', '#FF244F']],
    ['Lime Pressure', ['#070D08', '#B7FF00', '#37F56B', '#00D7B8', '#F4FF3D']],
    ['Violet Spiral', ['#090315', '#632BFF', '#A100FF', '#FF20D0', '#FF4F91']],
    ['Amber Shift', ['#100803', '#FFB000', '#FF6A00', '#FF3D00', '#FFCB45']],
    ['Ocean Plasma', ['#020811', '#00E5FF', '#00A0FF', '#2855FF', '#6348FF']],
    ['Radiant Noise', ['#10050B', '#FF2D87', '#FF4B4B', '#FF7A18', '#FFC247']],
    ['Terra Electric', ['#0B0807', '#E6A23C', '#FF5A36', '#C52C64', '#00E6CF']],
    ['Spectral Night', ['#05050C', '#00D9FF', '#7B4DFF', '#FF36B8', '#F6FF62']]
  ];

  // Original named parameters (collector metadata titles in the source).
  var ARCHETYPES = [
    { name: 'The Wall', type: 0 }, { name: 'The Passage', type: 1 },
    { name: 'The Drift', type: 2 }, { name: 'The Basin', type: 3 },
    { name: 'The Break', type: 4 }, { name: 'The Convergence', type: 5 },
    { name: 'The Expanse', type: 6 }
  ];
  var BEHAVIOURS = ['Laminar flow', 'Shear layers', 'Localized turbulence',
    'Recirculation', 'Divergent streams', 'Confluence'];
  var VORTEX_TYPES = ['Tight rotational core', 'Broad bending field',
    'Elongated spiral', 'Displaced eddy'];

  function slugId(n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)];
  }
  function luminance(hex) {
    var c = rgb(hex);
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function mix(a, b, t) { return a + (b - a) * t; }

  // Unique valid hex colours, first occurrence (and its casing) kept.
  function uniquePalette(palette) {
    if (!Array.isArray(palette)) return null;
    var seen = {}, out = [];
    for (var i = 0; i < palette.length; i++) {
      var c = palette[i];
      if (typeof c !== 'string') continue;
      c = c.trim();
      if (!/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(c)) continue;
      var key = c.toUpperCase();
      if (key.length === 4) key = '#' + key[1] + key[1] + key[2] + key[2] + key[3] + key[3];
      if (!seen[key]) { seen[key] = true; out.push(c); }
    }
    return out.length ? out : null;
  }

  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['airfield'] = {
    id: 'airfield',
    name: 'AIRFIELD',
    supportsExternalPalette: true,
    // one-per-family export: the seven archetypes; options.forcePattern = slug of the name
    families: ARCHETYPES.map(function (a) { return { id: slugId(a.name), name: a.name }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      var W = width, H = height;
      var shortEdge = Math.min(W, H);
      // Length unit: original geometry was authored on 600x750 with stroke
      // widths / step lengths in px. Scaling lengths by shortEdge/600 keeps
      // current thickness and step size tied to the short edge at every
      // aspect (no anisotropic stretch of the currents themselves), while
      // positions/extents below are fractions of the real W and H.
      var u = shortEdge / 600;

      // --- Palette roles -------------------------------------------------
      // Original identity: a deep (near-black) ground with four vivid
      // currents weighted 43/27/19/11%. External palette: darkest unique
      // colour = ground (deepest available ground, preserving identity);
      // every remaining unique colour is a current, ordered by contrast
      // against the ground so the most legible colour carries the primary
      // (43%) current. Weights extend the original decay for >4 currents
      // and renormalise for fewer. No non-palette colours are introduced;
      // stroke opacity (original 0.72-0.99) blends currents over the
      // ground/other currents, which is the only colour mixing.
      var external = uniquePalette(options.palette);
      var supplied, paletteName, ground, currents;
      if (external) {
        supplied = external;
        paletteName = options.paletteName;
        ground = external[0];
        for (var gi = 1; gi < external.length; gi++) {
          if (luminance(external[gi]) < luminance(ground)) ground = external[gi];
        }
        var gLum = luminance(ground);
        currents = external.filter(function (c) { return c !== ground; })
          .sort(function (a, b) {
            return Math.abs(luminance(b) - gLum) - Math.abs(luminance(a) - gLum);
          });
      } else {
        var pal = rng.pick(PALETTES);
        supplied = pal[1].slice();
        paletteName = pal[0];
        ground = pal[1][0];
        currents = pal[1].slice(1); // original weighted order, unchanged
      }
      if (!currents.length) currents = [ground]; // degenerate 1-colour palette
      var weightSeed = [0.43, 0.27, 0.19, 0.11, 0.07, 0.05, 0.04, 0.03];
      var weights = currents.map(function (_, i) {
        return weightSeed[Math.min(i, weightSeed.length - 1)];
      });
      var weightTotal = weights.reduce(function (a, b) { return a + b; }, 0);
      weights = weights.map(function (w) { return w / weightTotal; });

      var used = {};
      function note(colour) { used[colour] = true; }
      note(ground);

      // Guarantee every current appears visibly: the first successfully
      // drawn streamlines take one colour each from this queue (in role
      // order); after that the original weighted pick takes over.
      var queue = currents.slice();

      // --- Composition parameters (original generate(), same ranges) -----
      var arche = rng.pick(ARCHETYPES);
      if (options.forcePattern) ARCHETYPES.forEach(function (a) { if (slugId(a.name) === options.forcePattern) arche = a; });
      var behaviour = rng.pick(BEHAVIOURS);
      var vortex = rng.pick(VORTEX_TYPES);
      var angle = rng.range(0, Math.PI * 2);
      var ux = Math.cos(angle), uy = Math.sin(angle);
      var cx = W * rng.range(0.27, 0.73);
      var cy = H * rng.range(0.25, 0.75);
      if (arche.type === 0) {
        cx = rng() < 0.5 ? W * 0.08 : W * 0.92;
        cy = H * rng.range(0.18, 0.82);
      }
      if (arche.type === 1) { cx = W * rng.range(0.28, 0.72); cy = H * rng.range(0.2, 0.8); }
      if (arche.type === 2) {
        angle = rng() < 0.5 ? -0.7 : 0.7;
        ux = Math.cos(angle); uy = Math.sin(angle);
      }
      if (arche.type === 3 || arche.type === 5) {
        cx = W * rng.range(0.3, 0.7); cy = H * rng.range(0.3, 0.7);
      }
      var density = arche.type === 6 ? 0.43 : arche.type === 0 ? 1.18
        : arche.type === 4 ? 1.05 : 0.83;
      // Protected organic island (negative space): extents are fractions of
      // the real W/H, so the island adapts to the canvas shape.
      var island = {
        x: W * rng.range(0.25, 0.75), y: H * rng.range(0.2, 0.8),
        rx: W * rng.range(0.065, 0.17), ry: H * rng.range(0.045, 0.135),
        rot: rng.range(0, Math.PI)
      };
      // Passage throat width (original W*(0.035..0.07) on 600 wide);
      // scaled by the short edge so the seam stays narrow in wide formats.
      var throatWidth = shortEdge * rng.range(0.035, 0.07);
      var rr = rng();
      var rare = rr < 0.11 ? 'Accent current' : rr < 0.21 ? 'Double eddy'
        : rr < 0.31 ? 'Long uninterrupted current'
        : rr < 0.39 ? 'Asymmetric pressure pocket' : 'None';
      // NOTE: in the original only 'Accent current' and 'Long uninterrupted
      // current' change the drawing; 'Double eddy' / 'Asymmetric pressure
      // pocket' are metadata labels with no geometric effect, so rare event
      // is not reported as a trait.
      var vn = arche.type === 6 ? 1 : arche.type === 3 ? rng.int(1, 2) : rng.int(2, 4);
      var vortices = [];
      for (var vi = 0; vi < vn; vi++) {
        var vx0 = cx + (rng() - 0.5) * W * 0.52;
        var vy0 = cy + (rng() - 0.5) * H * 0.48;
        // Vortex radius was W*factor on the 600-wide original; shortEdge
        // keeps the eddy isotropic at any aspect.
        var vr = shortEdge * (vortex === 'Tight rotational core' ? rng.range(0.075, 0.135)
          : vortex === 'Broad bending field' ? rng.range(0.22, 0.34)
          : rng.range(0.12, 0.26));
        if (arche.type === 0) vx0 = rng() < 0.5 ? W * 0.05 : W * 0.95;
        if (arche.type === 1) vx0 = W * rng.range(0.1, 0.9);
        if (arche.type === 2) { vx0 = W * rng.range(0.1, 0.9); vy0 = H * rng.range(0.1, 0.9); }
        if (arche.type === 3) {
          vx0 = cx + (rng() - 0.5) * W * 0.15;
          vy0 = cy + (rng() - 0.5) * H * 0.15;
        }
        if (arche.type === 5) {
          vx0 = cx + (rng() - 0.5) * W * 0.35;
          vy0 = cy + (rng() - 0.5) * H * 0.35;
        }
        vortices.push({
          x: vx0, y: vy0, r: vr,
          s: (rng() < 0.5 ? -1 : 1) * rng.range(0.0011, 0.0031),
          phase: rng.range(0, Math.PI * 2),
          elong: vortex === 'Elongated spiral' ? rng.range(1.9, 2.9) : 1
        });
      }
      // Original turbulence phases came from the integer seed
      // (sin(x*0.045+seed), seed*0.00001); the supplied rng has no exposed
      // seed, so equivalent uniform phases are drawn instead.
      var turbPhase = rng.range(0, Math.PI * 2);
      var turbPhase2 = rng.range(0, Math.PI * 2);

      function inIsland(x, y) {
        var dx = x - island.x, dy = y - island.y;
        var c = Math.cos(island.rot), s = Math.sin(island.rot);
        var xx = dx * c + dy * s, yy = -dx * s + dy * c;
        return xx * xx / (island.rx * island.rx)
          + yy * yy / (island.ry * island.ry) < 1.13;
      }

      // Flow field (original field()). Per-pixel coefficients are divided
      // by u and the vortex W factor becomes shortEdge, so the field is
      // the same shape at any canvas size/aspect; terms already normalised
      // by W/H keep the original form.
      function field(x, y) {
        var vx = ux * 0.72, vy = uy * 0.72;
        for (var i = 0; i < vortices.length; i++) {
          var v = vortices[i];
          var dx = x - v.x, dy = y - v.y;
          var along = dx * Math.cos(v.phase) + dy * Math.sin(v.phase);
          var across = -dx * Math.sin(v.phase) + dy * Math.cos(v.phase);
          var inf = Math.exp(-(along * along / (v.elong * v.elong)
            + across * across) / (v.r * v.r));
          vx += -dy * v.s * inf * shortEdge;
          vy += dx * v.s * inf * shortEdge;
        }
        if (arche.type === 0) { vx += -0.22 * Math.sign(x - W / 2); vy += Math.sin(y / H * 5) * 0.22; }
        if (arche.type === 1) { vx += -Math.sign(x - cx || 1) * 0.5; vy += Math.sin(y / H * 2) * 0.12; }
        if (arche.type === 2) { vx += ux * 0.55; vy += uy * 0.55; }
        if (arche.type === 3) { vx += -(y - cy) * 0.0028 / u; vy += (x - cx) * 0.0028 / u; }
        if (arche.type === 4) { vx += Math.sin(y / H * 8) * 0.22; vy += Math.cos(x / W * 7) * 0.15; }
        if (arche.type === 5) { vx += (cx - x) * 0.001 / u; vy += (cy - y) * 0.001 / u; }
        if (arche.type === 6) { vx += ux * 0.5; vy += uy * 0.5; }
        var turb = behaviour === 'Localized turbulence'
          ? Math.sin(x * 0.045 / u + turbPhase) * 0.25
          : Math.sin(x / W * 3.8 + Math.cos(y / H * 2.4) + turbPhase2) * 0.09;
        vx += Math.cos(y / H * 4.2 + x / W * 1.2) * turb;
        vy += Math.sin(x / W * 3.4 - y / H * 2.8) * turb;
        if (behaviour === 'Shear layers') {
          vx += Math.tanh((y - H * 0.5) / (H * 0.13)) * 0.42;
          vy += Math.sin(x / W * 6) * 0.05;
        }
        if (behaviour === 'Divergent streams') {
          vx += (x - cx) * 0.0011 / u; vy += (y - cy) * 0.0011 / u;
        }
        if (behaviour === 'Confluence') {
          vx += (cx - x) * 0.0007 / u; vy += (cy - y) * 0.0007 / u;
        }
        if (behaviour === 'Laminar flow') { vx = mix(vx, ux, 0.35); vy = mix(vy, uy, 0.35); }
        if (behaviour === 'Recirculation') {
          vx += -(y - cy) * 0.0011 / u; vy += (x - cx) * 0.0011 / u;
        }
        if (arche.type === 1) {
          var seam = Math.exp(-Math.pow((x - cx) / (throatWidth * 1.25), 2));
          vx = mix(vx, ux, seam * 0.76); vy = mix(vy, uy, seam * 0.76);
        }
        var m = Math.hypot(vx, vy) || 1;
        return [vx / m, vy / m];
      }

      var margin = Math.min(12 * u, W * 0.05, H * 0.05);

      // Integrate one streamline (original inner loop).
      function integrate(x, y, steps, step, phase) {
        var pts = [], px = x, py = y;
        for (var j = 0; j < steps; j++) {
          if (px < margin || px > W - margin || py < margin || py > H - margin
            || inIsland(px, py)) break;
          pts.push([px, py]);
          var f = field(px, py);
          var wob = Math.sin(j * 0.027 + phase) * 0.07
            + Math.sin(j * 0.009 + phase * 0.7) * 0.04;
          px += (f[0] * Math.cos(wob) - f[1] * Math.sin(wob)) * step;
          py += (f[0] * Math.sin(wob) + f[1] * Math.cos(wob)) * step;
        }
        return pts;
      }

      function drawPath(pts, colour, weight, opacity) {
        var d = '';
        for (var k = 0; k < pts.length; k++) {
          d += (k ? 'L' : 'M') + pts[k][0].toFixed(2) + ' ' + pts[k][1].toFixed(2) + ' ';
        }
        ctx.strokeStyle = colour;
        ctx.lineWidth = weight;
        ctx.globalAlpha = opacity;
        ctx.stroke(new Path2D(d.trim()));
        note(colour);
      }

      ctx.save();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = ground;
      ctx.fillRect(0, 0, W, H);
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.clip(); // original SVG viewport clipping
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Streamline count: original round(430*density) attempts on 600x750.
      // With lengths scaled by u=shortEdge/600, coverage per attempt scales
      // as u^2/(W*H), so attempts scale by (W*H)/(600*750*u^2)
      // = 0.8*longEdge/shortEdge: elongated formats get more, thinner
      // currents; square gets fewer, thicker ones. Same coverage, no
      // distortion or cropping at any aspect.
      var attempts = Math.round(430 * density * (W * H) / (600 * 750 * u * u));

      for (var i = 0; i < attempts; i++) {
        var x, y;
        if (arche.type === 0) {
          x = rng() < 0.5 ? W * rng.range(0.02, 0.5) : W * rng.range(0.52, 0.98);
          y = rng() * H;
        } else if (arche.type === 1) {
          x = rng() < 0.5 ? W * rng.range(0.05, 0.39) : W * rng.range(0.61, 0.95);
          y = rng() * H;
        } else if (arche.type === 2) {
          var t = rng();
          x = mix(W * 0.02, W * 0.98, t) + (rng() - 0.5) * W * 0.2;
          y = mix(H * 0.04, H * 0.96, t) + (rng() - 0.5) * H * 0.16;
        } else if (arche.type === 3) {
          var a = rng.range(0, Math.PI * 2);
          var rad = shortEdge * rng.range(0.13, 0.48);
          x = cx + Math.cos(a) * rad;
          y = cy + Math.sin(a) * rad;
        } else if (arche.type === 5) {
          var t5 = rng();
          x = mix(W * (rng() < 0.5 ? 0.03 : 0.97), cx, t5);
          y = mix(H * (rng() < 0.5 ? 0.04 : 0.96), cy, t5);
        } else {
          x = rng() * W; y = rng() * H;
        }
        if (x < margin || x > W - margin || y < margin || y > H - margin
          || inIsland(x, y)) continue;
        if (arche.type === 4
          && Math.hypot(x - island.x, y - island.y) < shortEdge * 0.16) continue;
        if (arche.type === 6 && rng() < 0.25) continue;

        var phase = rng.range(0, Math.PI * 2);
        var step = rng.range(1.4, 3.6) * u;
        var steps = arche.type === 6 ? rng.range(100, 300) : rng.range(80, 280);
        if (rare === 'Long uninterrupted current' && i === 0) steps = 460;
        var pts = integrate(x, y, steps, step, phase);
        if (pts.length < 10) continue;

        // Five line-weight classes (original), scaled by u.
        var wr = rng();
        var weight = (wr < 0.36 ? rng.range(0.35, 0.65)
          : wr < 0.72 ? rng.range(0.65, 1.05)
          : wr < 0.9 ? rng.range(1.05, 1.55)
          : wr < 0.98 ? rng.range(1.7, 2.1) : 2.5) * 2.56 * u;

        var colour;
        if (rare === 'Accent current' && i === 0) {
          colour = currents[currents.length - 1];
          var qi = queue.indexOf(colour);
          if (qi !== -1) queue.splice(qi, 1);
        } else if (queue.length) {
          colour = queue.shift();
        } else {
          var cr = rng(), acc = 0;
          colour = currents[currents.length - 1];
          for (var ci = 0; ci < currents.length; ci++) {
            acc += weights[ci];
            if (cr < acc) { colour = currents[ci]; break; }
          }
        }
        // Rarest current slightly more opaque in the original.
        var opacity = colour === currents[currents.length - 1]
          ? rng.range(0.78, 0.98) : rng.range(0.72, 0.99);
        drawPath(pts, colour, weight, opacity);
      }

      // Guarantee pass: any current still unused (sparse/degenerate field)
      // gets its own integrated streamline; a plain sine current across
      // the canvas is the last resort so the colour is visibly present.
      for (var gi2 = 0; gi2 < currents.length; gi2++) {
        var missing = currents[gi2];
        if (used[missing]) continue;
        var drawn = false;
        for (var attempt = 0; attempt < 120 && !drawn; attempt++) {
          var gx = rng.range(margin, W - margin);
          var gy = rng.range(margin, H - margin);
          if (inIsland(gx, gy)) continue;
          var gpts = integrate(gx, gy, 200, rng.range(1.4, 3.6) * u,
            rng.range(0, Math.PI * 2));
          if (gpts.length >= 20) {
            drawPath(gpts, missing, rng.range(1.05, 1.55) * 2.56 * u, 0.95);
            drawn = true;
          }
        }
        if (!drawn) {
          var sy = H * rng.range(0.2, 0.8);
          var sinePts = [];
          for (var sx = 0; sx <= 64; sx++) {
            sinePts.push([W * sx / 64,
              sy + Math.sin(sx / 64 * Math.PI * 4) * H * 0.03]);
          }
          drawPath(sinePts, missing, 1.3 * 2.56 * u, 0.95);
        }
      }

      ctx.restore();

      return {
        pattern: arche.name,
        paletteName: paletteName,
        coloursUsed: supplied.filter(function (c) { return used[c]; }),
        traitList: [
          { name: 'Composition', value: arche.name },
          { name: 'Palette', value: paletteName },
          { name: 'Flow behaviour', value: behaviour },
          { name: 'Vortex personality', value: vortex }
        ]
      };
    }
  };
})();
