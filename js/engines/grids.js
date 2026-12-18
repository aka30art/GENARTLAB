/*
 * GRIDS — pure art engine extracted from GRIDS_DENZA.html
 * ("Geometric Generative Art (Fixed Palettes - Asymmetrical Bias)",
 * h1 "Precise Geometric Generator"). This replaces the earlier
 * placeholder module: GRIDS_FULL.html was a fragment with palette data
 * only and no drawing code; GRIDS_DENZA.html is the complete engine.
 * Universal Genesis adapter: no UI, no download, no controls. The only
 * DOM use is document.createElement('canvas') for the symmetrical
 * mirror pass, as in Gradient Morphism.
 *
 * Engine identity (preserved): 7 compositions (Orthogonal, Recursive,
 * Staggered, GoldenRatio, PiDivision, LogSpiral, TertiaryGrid) -- plus 5
 * added in the 12-family minimum batch 5 (IsoLattice, BrickBond,
 * SwissModular, ParquetWeave, TartanSett) -- tiling
 * the canvas with modules, each module drawing one of 16 geometric
 * patterns; 40% symmetrical (mirrored) mode, 50% overlap alpha, 50%
 * soft gradients, global overlay, analog grain. Geometry, pattern
 * code and probabilities are the original's.
 *
 * Aspect ratio adaptation: the original canvas is 500x750 (2:3
 * portrait). The engine runs in a logical space whose short edge is
 * 500 and whose long edge expands with the frame aspect (500x500 at
 * 1:1), drawn with a uniform scale — no shape is distorted or
 * cropped. Orthogonal/Tertiary column and row counts and Staggered
 * column/row counts adapt to the logical W/H so modules stay near
 * square; Recursive/Golden/Pi/LogSpiral already split by W/H.
 * Portrait proportions are part of the original's identity, so
 * square GRIDS pieces will read differently (fewer, squarer
 * modules) — flagged in INVENTORY.md.
 *
 * Colour system: the original has 8 fixed internal palettes (DAR,
 * EXUL, DEKAB, LOOC, KRAD, ESOR, OYAH, FLOG), each expanded to 12
 * shuffled accents + dark neutral [12] + light neutral [13]. Those
 * are kept verbatim as the fallback when no palette is passed (the
 * shell never does that). Universal external palette
 * (supportsExternalPalette: true) overrides them: lightest colour =
 * light neutral / background, darkest = dark neutral, accents are
 * the palette colours cycled in shuffled order through successive
 * modules so ALL colours are used (with a guarantee pass for colours
 * a sparse composition never reached). In external mode the original
 * background flip and saturation modulation are disabled — the first
 * would break the lightest-as-background rule, the second would
 * introduce non-palette colours — and grain uses the palette neutrals
 * instead of pure black/white.
 *
 * Randomness: the original used unseeded randomness plus a seeded
 * monkey-patch during render. Here every draw consumes the supplied
 * seeded rng, so a seed reproduces an artwork exactly.
 *
 * Traits honesty: no density or disc parameter exists in the
 * original, so density/discPercent are null. Pattern trait is the
 * real composition type drawn.
 */
(function () {
  'use strict';

  // Per-render state, reset at the start of every render() call.
  var RNG = null;
  var EXTERNAL = false;
  var EXTERNAL_COLOURS = [];
  var ACCENT_CYCLE = [];
  var ACCENT_INDEX = 0;
  var USED = new Set();
  var CANVAS_W = 0, CANVAS_H = 0; // logical frame of current composition pass

  // Record every exact colour assigned to a fill/stroke/gradient stop,
  // so coloursUsed and the all-colours guarantee are based on what was
  // actually drawn, not assumed.
  function trackedCtx(ctx) {
    if (typeof Proxy === 'undefined') return ctx;
    return new Proxy(ctx, {
      get: function (target, prop) {
        var value = target[prop];
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') {
          return function () {
            var gradient = value.apply(target, arguments);
            var addStop = gradient.addColorStop.bind(gradient);
            gradient.addColorStop = function (offset, colour) {
              if (typeof colour === 'string') USED.add(colour);
              return addStop(offset, colour);
            };
            return gradient;
          };
        }
        return (typeof value === 'function') ? value.bind(target) : value;
      },
      set: function (target, prop, value) {
        if ((prop === 'fillStyle' || prop === 'strokeStyle') && typeof value === 'string') {
          USED.add(value);
        }
        target[prop] = value;
        return true;
      }
    });
  }

  function luminance(hex) {
    var m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return 0.5;
    var h = m[1];
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return 0.2126 * parseInt(h.slice(0, 2), 16) / 255
         + 0.7152 * parseInt(h.slice(2, 4), 16) / 255
         + 0.0722 * parseInt(h.slice(4, 6), 16) / 255;
  }

  // Map a universal palette onto the engine's 14-slot structure:
  // 12 accents (palette colours repeated, shuffled, as the original
  // expanded its fixed palettes) + dark neutral [12] + light [13].
  function buildExternalPalette(colours) {
    var seen = {}, unique = [];
    colours.forEach(function (c) {
      var key = String(c).toLowerCase();
      if (!seen[key]) { seen[key] = true; unique.push(c); }
    });
    var byLightness = unique.slice().sort(function (p, q) {
      return luminance(p) - luminance(q);
    });
    var darkest = byLightness[0];
    var lightest = byLightness[byLightness.length - 1];
    var accents = [];
    while (accents.length < 12) accents = accents.concat(unique);
    accents = accents.slice(0, 12);
    for (var i = accents.length - 1; i > 0; i--) {
      var j = Math.floor(RNG() * (i + 1));
      var tmp = accents[i]; accents[i] = accents[j]; accents[j] = tmp;
    }
    ACCENT_CYCLE = unique.slice();
    for (var k = ACCENT_CYCLE.length - 1; k > 0; k--) {
      var m = Math.floor(RNG() * (k + 1));
      var t = ACCENT_CYCLE[k]; ACCENT_CYCLE[k] = ACCENT_CYCLE[m]; ACCENT_CYCLE[m] = t;
    }
    return { palette: accents.concat([darkest, lightest]), unique: unique };
  }

// --- CORE UTILITY FUNCTIONS ---
        // All randomness comes from the supplied seeded rng (module-level RNG,
        // set at the start of render). No unseeded randomness anywhere.
        const randItem = (array) => RNG.pick(array);
        // The pattern random range is 1 to 16, to include the newer patterns.
        const randInt = (min, max) => RNG.int(min, max);
        const randFloat = (min, max) => RNG.range(min, max);

        // --- HSL/Color Conversion Utilities ---

        function hexToHsl(hex) {
            let r = parseInt(hex.substring(1, 3), 16) / 255;
            let g = parseInt(hex.substring(3, 5), 16) / 255;
            let b = parseInt(hex.substring(5, 7), 16) / 255;

            let max = Math.max(r, g, b), min = Math.min(r, g, b);
            let h, s, l = (max + min) / 2;

            if (max === min) { h = s = 0;
            } else {
                let d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                    case g: h = (b - r) / d + 2; break;
                    case b: h = (r - g) / d + 4; break;
                }
                h /= 6;
            }
            return [h * 360, s * 100, l * 100];
        }

        function hslToHex(h, s, l) {
            h = (h % 360 + 360) % 360; 
            h /= 360;
            s = Math.min(100, Math.max(0, s)) / 100;
            l = Math.min(100, Math.max(0, l)) / 100;
            let r, g, b;

            if (s === 0) {
                r = g = b = l; 
            } else {
                const hue2rgb = (p, q, t) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1/6) return p + (q - p) * 6 * t;
                    if (t < 1/2) return q;
                    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                    return p;
                };
                let q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                let p = 2 * l - q;
                r = hue2rgb(p, q, h + 1/3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1/3);
            }

            const toHex = (c) => {
                const hex = Math.round(c * 255).toString(16);
                return hex.length === 1 ? '0' + hex : hex;
            };

            return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        }
        
        function getDarkerShade(hex, percent) {
            let [h, s, l] = hexToHsl(hex);
            l = Math.max(10, l - percent); 
            return hslToHex(h, s, l);
        }

        function modulateSaturation(hexColor) {
            if (hexColor === '#000000' || hexColor === '#FFFFFF') return hexColor;

            if (RNG() < 0.20) {
                let [h, s, l] = hexToHsl(hexColor);
                
                if (s > 10) { 
                    const sDrop = randFloat(15, 30); 
                    s = Math.max(0, s - sDrop); 
                    return hslToHex(h, s, l);
                }
            }
            return hexColor;
        }


        // --- GLOBAL CONSTANTS ---
        // Original logical canvas was 500x750 (2:3 portrait). Logical
        // short edge stays 500 and the long edge expands with aspect
        // (per-render LOGICAL_W/H below), ctx scaled uniformly by
        // shortEdge/500: shapes are never distorted, and line widths /
        // grain / min-size thresholds keep their logical proportions.
        const LOGICAL_SIZE = 500;
        const GOLDEN_RATIO = 0.618034;
        const PI_RATIO = 0.14159;

        // --- DEFINED COLOR PALETTES (As requested by user) ---
        const FIXED_PALETTES = [
            {
                name: "DAR",
                accents: ["#D84D4F", "#F1C441", "#E78B3F", "#749EC2", "#4271A3", "#F4F0E8"],
                darkNeutral: "#56412B", 
                lightNeutral: "#E8E0D1" 
            },
            {
                name: "EXUL",
                accents: ["#544028", "#4FB6A6", "#96C4E1", "#F3C143", "#F5B9B0", "#D54B4F", "#E98F40", "#2B4569"],
                darkNeutral: "#1C2A48", 
                lightNeutral: "#E9E1D4" 
            },
            {
                name: "DEKAB",
                accents: ["#3B7D41", "#F5B5AE", "#5B472E", "#C3E1C5", "#F5F0EA"],
                darkNeutral: "#5B472E", 
                lightNeutral: "#E8E1D3" 
            },
            {
                name: "LOOC",
                accents: ["#3B6E9E", "#2F4769", "#3F6AA9", "#43B4A2", "#CFC9E5", "#56442D", "#9BCBE9"],
                darkNeutral: "#1B2748", 
                lightNeutral: "#EAE3D5" 
            },
            {
                name: "KRAD",
                accents: ["#313131", "#393939"],
                darkNeutral: "#1B1B1B", 
                lightNeutral: "#474747" 
            },
            {
                name: "ESOR",
                accents: ["#6E7774", "#B1374A", "#D16371", "#E9C8C1"],
                darkNeutral: "#495251", 
                lightNeutral: "#F2E9E7" 
            },
            {
                name: "OYAH",
                accents: ["#312E3F", "#847C88", "#88B08B", "#465F4C", "#808182", "#C1B3A0", "#42404A", "#929199", "#CC8F81", "#556A55", "#B6AB98", "#F5EBBD"],
                darkNeutral: "#312E3F", // Deep Charcoal
                lightNeutral: "#F5EBBD" // Pale Cream
            },
            // --- NEW PALETTE: FLOG ---
            {
                name: "FLOG",
                accents: [
                    "#847C88", "#88B08B", "#465F4C", "#808182", "#C1B3A0", "#42404A", 
                    "#929199", "#CC8F81", "#556A55", "#B6AB98", "#F5EBBD", "#6D9578", 
                    "#D37286", "#253A5A", "#A19C8B" 
                ],
                darkNeutral: "#312E3F", // Deep Charcoal/Violet
                lightNeutral: "#F6F2E7" // Very Light Cream
            }
        ];

        // --- COLOR LAW GENERATION FUNCTIONS ---
        function generateColorLawPalette() {
            const chosenPalette = randItem(FIXED_PALETTES);
            let palette = [];
            
            // Generate 12 accents by repeating and shuffling the core accents
            while (palette.length < 12) {
                palette.push(...chosenPalette.accents);
            }
            
            // Trim to 12
            palette = palette.slice(0, 12);
            
            // Shuffle the accents for variation in pattern color selection
            for (let i = palette.length - 1; i > 0; i--) {
                const j = Math.floor(RNG() * (i + 1));
                [palette[i], palette[j]] = [palette[j], palette[i]];
            }
            
            // Add Neutrals (Indices 12 and 13)
            palette.push(chosenPalette.darkNeutral, chosenPalette.lightNeutral);

            return { name: chosenPalette.name, palette: palette };
        }


        function getAccentColor(currentPalette) {
            if (EXTERNAL) {
                // Universal palette: cycle through every palette colour in a
                // shuffled order so successive modules use successive colours
                // and every colour is used. Exact colours, no saturation
                // modulation (that would introduce non-palette colours).
                const colour = ACCENT_CYCLE[ACCENT_INDEX % ACCENT_CYCLE.length];
                ACCENT_INDEX++;
                return colour;
            }
            // Internal fixed palettes (fallback only): original behaviour —
            // random pick from the 12 accents, saturation modulation kept.
            const baseColor = randItem(currentPalette.slice(0, 12));
            return modulateSaturation(baseColor);
        }

        // --- RENDER ENTRY (adapted from the original renderArt) ---
        // Original seeded itself by monkey-patching the global random
        // function; here every draw consumes the supplied seeded rng.
        // Symmetrical mode mirrors via an offscreen canvas (the only DOM
        // use in this module, as in Gradient Morphism), created at device
        // resolution — the original created it at logical resolution and
        // upscaled it, so symmetrical pieces were blurred.
        function drawComposition(ctx, W, H, data) {
            CANVAS_W = W; CANVAS_H = H;
            const { palette, overlapEnabled, compositionType, useSoftGradients } = data;
            if (compositionType === 'Orthogonal') {
                drawOrthogonalComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'Recursive') {
                drawRecursiveComposition(ctx, 0, 0, W, H, palette, overlapEnabled, 0, null, false, useSoftGradients);
            } else if (compositionType === 'Staggered') {
                drawStaggeredComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'GoldenRatio') {
                drawGoldenRatioComposition(ctx, 0, 0, W, H, palette, overlapEnabled, 0, false, useSoftGradients);
            } else if (compositionType === 'PiDivision') {
                drawPiDivisionComposition(ctx, 0, 0, W, H, palette, overlapEnabled, 0, false, useSoftGradients);
            } else if (compositionType === 'LogSpiral') {
                drawLogSpiralComposition(ctx, 0, 0, W, H, palette, overlapEnabled, 0, false, useSoftGradients);
            } else if (compositionType === 'TertiaryGrid') {
                drawTertiaryGridComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'IsoLattice') {
                drawIsoLatticeComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'BrickBond') {
                drawBrickBondComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'SwissModular') {
                drawSwissModularComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'ParquetWeave') {
                drawParquetWeaveComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            } else if (compositionType === 'TartanSett') {
                drawTartanSettComposition(ctx, W, H, palette, overlapEnabled, false, useSoftGradients);
            }
        }

        // All-colours guarantee (external palette only): any palette colour
        // that never reached a fill/stroke/gradient stop during the
        // composition (possible when a composition draws very few modules)
        // is drawn as a small outlined square along the bottom edge, in this
        // engine's own geometric language. Normally a no-op.
        function drawUnusedColourGuarantee(ctx, W, H, palette) {
            if (!EXTERNAL) return;
            /* Colour-register row: every external colour as a solid
               outlined square (this engine's geometric language), drawn
               last so gradients, overlap, overlay and grain cannot
               shift or cover the guaranteed colours. */
            const side = Math.max(16, Math.min(W, H) * 0.045), gap = side * 0.25;
            let x = side * 0.5;
            const y = H - side * 1.5;
            EXTERNAL_COLOURS.forEach(function (colour) {
                ctx.globalAlpha = 1;
                ctx.fillStyle = colour;
                ctx.fillRect(x, y, side, side);
                ctx.strokeStyle = (colour === palette[12]) ? palette[13] : palette[12];
                ctx.lineWidth = 1;
                ctx.strokeRect(x, y, side, side);
                x += side + gap;
            });
        }

        function renderArt(ctx, W, H, data, scale) {
            const { palette, overlapEnabled, shouldFlipBg, symmetryMode } = data;

            // palette[12] is Dark Neutral, palette[13] is Light Neutral.
            // Background flips dark/light 50/50 as in the original, in
            // both external and internal palette modes.
            const canvasBgColor = shouldFlipBg ? palette[12] : palette[13];
            ctx.fillStyle = canvasBgColor;
            ctx.fillRect(0, 0, W, H);

            if (symmetryMode === 'Symmetrical') {
                const halfW = W / 2;
                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = Math.max(1, Math.round(halfW * scale));
                tempCanvas.height = Math.max(1, Math.round(H * scale));
                const tempCtx = tempCanvas.getContext('2d');
                tempCtx.scale(scale, scale);
                drawComposition(trackedCtx(tempCtx), halfW, H, data);
                ctx.drawImage(tempCanvas, 0, 0, halfW, H);
                ctx.save();
                ctx.translate(W, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(tempCanvas, 0, 0, halfW, H);
                ctx.restore();
                try { tempCanvas.width = 0; tempCanvas.height = 0; } catch (e) {} // free backing store (iOS)
            } else {
                drawComposition(ctx, W, H, data);
            }

            drawGlobalOverlay(ctx, W, H, palette, overlapEnabled);
            drawCanvasGrain(ctx, W, H, palette);
            drawUnusedColourGuarantee(ctx, W, H, palette);
        }

        // --- DRAWING FUNCTIONS (PATTERN updated to include 13-16) ---

        function drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients) {
            const rc = () => getAccentColor(palette); 
            const darkNeutral = palette[12]; 
            const lightNeutral = palette[13]; 

            ctx.save();
            ctx.translate(x, y);
            ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip(); /* motifs stay inside their module */

            const modulatedAccentColor = rc(); 
            
            const isLightBg = RNG() < 0.5;
            const bgColor = isLightBg ? lightNeutral : modulatedAccentColor; 
            const fgColor = isLightBg ? modulatedAccentColor : lightNeutral; 
            

            if (overlapEnabled) {
                ctx.globalAlpha = randFloat(0.85, 0.95);
            }
            
            if (useSoftGradients) {
                const gradient = ctx.createLinearGradient(0, 0, w, h); 
                const darkerColor = getDarkerShade(bgColor, 10); 
                gradient.addColorStop(0, bgColor);
                gradient.addColorStop(1, darkerColor);
                ctx.fillStyle = gradient;
            } else {
                ctx.fillStyle = bgColor;
            }
            
            ctx.fillRect(0, 0, w, h);
            
            ctx.globalAlpha = 1.0; 

            // Changed range to 1 to 16
            let patternType = randInt(1, 16);
            /* A module spanning a large share of a frame edge uses a
               motif that reaches every edge (checker diagonals,
               quadrant split, cross bars, diagonal stripes) instead
               of a centred motif on a flat base. */
            const spansTB = CANVAS_W > 0 && (y <= 1 || y + h >= CANVAS_H - 1) && w > CANVAS_W * 0.18;
            const spansLR = CANVAS_W > 0 && (x <= 1 || x + w >= CANVAS_W - 1) && h > CANVAS_H * 0.18;
            /* Motif matched to the edge it spans, at coarse scale:
               vertical thirds across a top/bottom edge, brick rows
               down a side edge, checker diagonals for both. */
            if (spansTB && spansLR) patternType = 8;
            else if (spansTB) patternType = 4;
            else if (spansLR) patternType = 15;

            switch (patternType) {
                case 1: {
                    const stripeW = w / 10;
                    ctx.fillStyle = fgColor;
                    for (let i = 0; i < 5; i++) {
                        ctx.fillRect(i * stripeW * 2, 0, stripeW, h);
                    }
                    const dotRadius = w / 25;
                    ctx.fillStyle = isLightBg ? darkNeutral : modulatedAccentColor; 
                    const lineX = w / 4;
                    for (let j = 0; j < 4; j++) {
                        ctx.beginPath();
                        ctx.arc(lineX, h / 5 * (j + 1), dotRadius, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    break;
                }

                case 2: {
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(w, 0);
                    ctx.lineTo(w, h);
                    ctx.fill();

                    const radiusQ = h * 0.666;
                    ctx.fillStyle = fgColor;
                    ctx.beginPath();
                    ctx.arc(w, h, radiusQ, Math.PI, Math.PI * 1.5);
                    ctx.fill();

                    ctx.fillStyle = isLightBg ? modulatedAccentColor : lightNeutral;
                    ctx.fillRect(w * 0.75, h * 0.1, w * 0.2, h * 0.1);
                    break;
                }

                case 3: {
                    const cx = w / 2;
                    const cy = h / 2;
                    const maxR = Math.min(w, h) * 0.4;
                    const ringThickness = maxR / 5;
                    
                    ctx.fillStyle = fgColor; 
                    ctx.beginPath();
                    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
                    ctx.fill();
                    
                    for (let i = 0; i < 3; i++) {
                        ctx.strokeStyle = randItem([darkNeutral, lightNeutral]);
                        ctx.lineWidth = ringThickness;
                        ctx.beginPath();
                        ctx.arc(cx, cy, maxR - (i + 1) * ringThickness, 0, Math.PI * 2);
                        ctx.stroke();
                    }
                    
                    ctx.fillStyle = modulatedAccentColor; 
                    ctx.beginPath();
                    ctx.arc(cx, cy, ringThickness / 2, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }

                case 4: {
                    const thirdW = w / 3;
                    
                    ctx.fillStyle = lightNeutral;
                    ctx.fillRect(0, 0, thirdW, h);
                    
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(thirdW, 0, thirdW, h);
                    ctx.fillStyle = darkNeutral;
                    const stripeH = h / 8;
                    for (let j = 0; j < 4; j++) {
                        ctx.fillRect(thirdW, j * stripeH * 2, thirdW, stripeH);
                    }

                    ctx.fillStyle = fgColor;
                    ctx.fillRect(thirdW * 2, 0, thirdW, h);
                    ctx.fillStyle = lightNeutral;
                    const circleR = w / 8;
                    ctx.beginPath();
                    ctx.arc(thirdW * 2 + thirdW / 2, h / 2, circleR, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }

                case 5: {
                    const faceW = w * 0.75;
                    const faceH = h * 0.75;
                    const faceX = w * 0.125;
                    const faceY = h * 0.125;

                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(faceX, faceY, faceW, faceH);

                    const eyeRadius = faceW / 6;
                    const eyeCenterX = faceX + faceW / 2;
                    const eyeCenterY = faceY + faceH / 3;

                    ctx.fillStyle = lightNeutral;
                    ctx.beginPath();
                    ctx.ellipse(eyeCenterX, eyeCenterY, eyeRadius, eyeRadius * 0.6, 0, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = darkNeutral;
                    ctx.beginPath();
                    ctx.arc(eyeCenterX, eyeCenterY, eyeRadius / 3, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = darkNeutral;
                    ctx.beginPath();
                    ctx.ellipse(faceX + faceW / 2, faceY + faceH * 0.75, faceW / 4, faceH / 8, 0, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }
                    
                case 6: {
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(0, 0, w, h);
                    ctx.fillStyle = darkNeutral;
                    
                    const spacing = w / 5;
                    const dotRadiusG = w / 30;

                    for (let i = 0; i < 5; i++) {
                        for (let j = 0; j < 5; j++) {
                            const dx = i * spacing + spacing / 2;
                            const dy = j * spacing + spacing / 2;
                            
                            ctx.beginPath();
                            ctx.arc(dx, dy, dotRadiusG, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                    break;
                }

                case 7: {
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(0, 0, w, h);
                    
                    ctx.strokeStyle = darkNeutral;
                    ctx.lineWidth = w / 150; 
                    
                    for (let i = 1; i < 4; i++) {
                        const linePos = w / 4 * i;
                        ctx.beginPath();
                        ctx.moveTo(linePos, 0);
                        ctx.lineTo(linePos, h);
                        ctx.stroke();
                    }
                    
                    for (let j = 1; j < 4; j++) {
                        const linePos = h / 4 * j;
                        ctx.beginPath();
                        ctx.moveTo(0, linePos);
                        ctx.lineTo(w, linePos);
                        ctx.stroke();
                    }

                    ctx.fillStyle = lightNeutral;
                    ctx.beginPath();
                    ctx.arc(w / 2, h / 2, w / 15, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }

                case 8: {
                    const subW = w / 4;
                    const subH = h / 4;

                    for (let i = 0; i < 4; i++) {
                        for (let j = 0; j < 4; j++) {
                            const startX = i * subW;
                            const startY = j * subH;
                            
                            ctx.fillStyle = (i + j) % 2 === 0 ? modulatedAccentColor : lightNeutral;
                            ctx.fillRect(startX, startY, subW, subH);

                            ctx.fillStyle = (i + j) % 2 === 0 ? lightNeutral : darkNeutral;
                            ctx.beginPath();
                            ctx.moveTo(startX, startY);
                            ctx.lineTo(startX + subW, startY);
                            ctx.lineTo(startX + subW, startY + subH);
                            ctx.fill();
                        }
                    }
                    break;
                }

                case 9: {
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(0, 0, w, h);
                    
                    const arcRadius = w * 1.2;
                    ctx.fillStyle = darkNeutral;
                    ctx.beginPath();
                    ctx.arc(w * 0.2, h * 0.8, arcRadius, 0, Math.PI * 2); 
                    ctx.fill();

                    const rectW = w / 3;
                    const rectH = h / 5;

                    ctx.fillStyle = lightNeutral;
                    ctx.fillRect(w / 2 - rectW / 2, h / 2 - rectH / 2, rectW, rectH);
                    
                    ctx.strokeStyle = modulatedAccentColor;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(w * 0.25, h / 2);
                    ctx.lineTo(w * 0.75, h / 2);
                    ctx.stroke();
                    break;
                }

                case 10: {
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(0, 0, w, h);
                    
                    ctx.fillStyle = fgColor;
                    const angleStripeW = w / 8;
                    for (let i = -w; i < w * 2; i += angleStripeW * 2) {
                        ctx.save();
                        ctx.translate(i, 0);
                        ctx.rotate(Math.PI / 8); 
                        ctx.fillRect(0, 0, angleStripeW, h * 2);
                        ctx.restore();
                    }

                    const quarterW = w / 2;
                    ctx.fillStyle = darkNeutral;
                    const dotSpacing = quarterW / 5;
                    const tinyR = w / 60;
                    for (let i = 0; i < 4; i++) {
                        for (let j = 0; j < 4; j++) {
                            ctx.beginPath();
                            ctx.arc(i * dotSpacing + dotSpacing, j * dotSpacing + dotSpacing, tinyR, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                    break;
                }

                case 11: {
                    const splitX = w * randItem([0.3, 0.5, 0.6]);
                    const splitY = h * randItem([0.4, 0.5, 0.7]);
                    
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(0, 0, splitX, splitY);
                    ctx.fillStyle = lightNeutral;
                    ctx.beginPath();
                    ctx.arc(splitX * 0.75, splitY * 0.75, w / 20, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = darkNeutral;
                    ctx.fillRect(splitX, 0, w - splitX, splitY);
                    
                    ctx.fillStyle = lightNeutral;
                    ctx.fillRect(0, splitY, splitX, h - splitY);
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(splitX * 0.1, splitY + h * 0.1, splitX * 0.5, h * 0.15);

                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(splitX, splitY, w - splitX, h - splitY);
                    ctx.strokeStyle = darkNeutral;
                    ctx.lineWidth = 1;
                    ctx.strokeRect(splitX, splitY, w - splitX, h - splitY);
                    
                    ctx.strokeStyle = darkNeutral;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(0, 0, w, h);
                    break;
                }

                case 12: {
                    const barW = w / 8;
                    const barH = h / 6;
                    
                    ctx.fillStyle = darkNeutral;
                    ctx.fillRect(w / 4, 0, barW, h);

                    ctx.fillStyle = fgColor;
                    ctx.fillRect(0, h / 3, w, barH);
                    
                    ctx.fillStyle = lightNeutral;
                    ctx.fillRect(w / 4 + barW / 4, h / 3 + barH / 4, barW / 2, barH / 2);
                    break;
                }
                    
                // --- NEW PATTERNS (13-16) ---

                case 13: { // The Double Frame
                    const frameRatio = w > h ? 0.1 : 0.05;
                    const innerW = w * (1 - frameRatio * 2);
                    const innerH = h * (1 - frameRatio * 2);

                    // Outer Frame (Background color - usually light neutral)
                    ctx.fillStyle = bgColor;
                    ctx.fillRect(0, 0, w, h);

                    // Inner Frame / Main Block (Accent Color)
                    const innerFrameRatio = 0.05;
                    const centerW = innerW * (1 - innerFrameRatio * 2);
                    const centerH = innerH * (1 - innerFrameRatio * 2);
                    
                    ctx.fillStyle = modulatedAccentColor;
                    ctx.fillRect(frameRatio * w, frameRatio * h, innerW, innerH);

                    // Central Inset (Dark Neutral, creating the second, inner frame effect)
                    const insetX = frameRatio * w + innerW * innerFrameRatio;
                    const insetY = frameRatio * h + innerH * innerFrameRatio;

                    ctx.fillStyle = darkNeutral;
                    ctx.fillRect(insetX, insetY, centerW, centerH);
                    break;
                }

                case 14: { // The Hourglass Division
                    const cX = w / 2;
                    const cY = h / 2;

                    // Base color fill
                    ctx.fillStyle = bgColor;
                    ctx.fillRect(0, 0, w, h);
                    
                    // Top-Left corner (Accent Color)
                    ctx.fillStyle = modulatedAccentColor; 
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(cX, cY);
                    ctx.lineTo(0, cY);
                    ctx.fill();

                    // Bottom-Right corner (Light Neutral)
                    ctx.fillStyle = lightNeutral; 
                    ctx.beginPath();
                    ctx.moveTo(cX, cY);
                    ctx.lineTo(w, h);
                    ctx.lineTo(cX, h);
                    ctx.fill();
                    
                    // Central Rectangular Bar (Fg Color)
                    const barH_14 = h / 10; // Scoped variable
                    ctx.fillStyle = fgColor; 
                    ctx.fillRect(0, cY - barH_14 / 2, w, barH_14);

                    // Central Dot (Dark Neutral)
                    ctx.fillStyle = darkNeutral; 
                    ctx.beginPath();
                    ctx.arc(cX, cY, w / 40, 0, Math.PI * 2);
                    ctx.fill();
                    break;
                }
                
                case 15: { // Offset Brickwork Grid
                    const brickW = w / 5; // 5 columns
                    const brickH = h / 8; // 8 rows
                    
                    for (let j = 0; j < 8; j++) {
                        let xOffset = (j % 2 === 1) ? brickW / 2 : 0; // Offset every other row
                        for (let i = -1; i < 6; i++) { // Loop wider than canvas to cover edges with offset
                            const x = i * brickW + xOffset;
                            const y = j * brickH;
                            
                            // Alternate colors for the 'bricks'
                            ctx.fillStyle = (j % 2 === 0) ? modulatedAccentColor : lightNeutral;
                            
                            // Draw the brick (clipping happens automatically at module edge)
                            ctx.fillRect(x, y, brickW, brickH);
                            
                            // Add subtle darker line between bricks
                            ctx.strokeStyle = darkNeutral;
                            ctx.lineWidth = w / 250;
                            ctx.strokeRect(x, y, brickW, brickH);
                        }
                    }
                    
                    // Overlay a large contrasting element to break the grid
                    ctx.globalAlpha = 0.9; 
                    ctx.fillStyle = darkNeutral;
                    ctx.beginPath();
                    ctx.arc(w * 0.33, h * 0.66, Math.min(w, h) * 0.15, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1.0; 
                    break;
                }

                case 16: { // Concentric Square Target
                    const numSquares = 4;
                    const maxSide = Math.min(w, h);
                    
                    for (let i = 0; i < numSquares; i++) {
                        // Square side diminishes from full size down to 25%
                        const side = maxSide * (1 - i * 0.20); 
                        const color = (i % 2 === 0) ? modulatedAccentColor : darkNeutral;
                        
                        const sx = (w - side) / 2;
                        const sy = (h - side) / 2;
                        
                        ctx.fillStyle = color;
                        ctx.fillRect(sx, sy, side, side);
                    }
                    
                    // Add a small contrasting element (line segment)
                    ctx.strokeStyle = lightNeutral;
                    ctx.lineWidth = w / 30;
                    ctx.beginPath();
                    ctx.moveTo(w * 0.8, h * 0.8);
                    ctx.lineTo(w * 0.95, h * 0.95);
                    ctx.stroke();
                    break;
                }
            }

            ctx.strokeStyle = darkNeutral;
            ctx.lineWidth = w / 50; 
            ctx.strokeRect(0, 0, w, h);

            ctx.restore();
        }

        function drawGlobalOverlay(ctx, W, H, palette, overlapEnabled) {
            const darkNeutral = palette[12];
            const lightNeutral = palette[13];
            
            const globalAlphaValue = overlapEnabled ? randFloat(0.6, 0.8) : 1.0;
            
            const modulatedAccentColor = getAccentColor(palette); 

            const overlayChoice = randInt(0, 3);

            if (overlayChoice === 1) { 
                ctx.globalAlpha = globalAlphaValue; 
                
                const radius = Math.min(W, H) * (0.08 + RNG() * 0.04); 
                
                const centerX = W * randFloat(0.1, 0.9);
                const centerY = H * randFloat(0.1, 0.9);
                
                ctx.fillStyle = lightNeutral; 
                
                ctx.beginPath();
                ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = darkNeutral;
                ctx.beginPath();
                ctx.arc(centerX + radius/3, centerY, radius / 5, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.globalAlpha = 1.0; 
            } else if (overlayChoice === 2) { 
                ctx.globalAlpha = globalAlphaValue; 
                
                const isVertical = RNG() < 0.5;
                const thickness = Math.min(W, H) / 10; 
                const position = isVertical ? W * (0.2 + RNG() * 0.6) : H * (0.2 + RNG() * 0.6); /* bar never sits on a frame edge */
                
                ctx.fillStyle = darkNeutral; 
                
                if (isVertical) {
                    ctx.fillRect(position - thickness / 2, 0, thickness, H);
                } else {
                    ctx.fillRect(0, position - thickness / 2, W, thickness);
                }
                
                ctx.globalAlpha = 1.0; 
            } else if (overlayChoice === 3) { 
                ctx.globalAlpha = 0.5; 
                
                const slabColor = modulatedAccentColor; 
                ctx.fillStyle = slabColor;

                const slabWidth = W * 0.6;
                const slabHeight = H * 0.2;
                const startX = -W * 0.1;
                const startY = H * 0.1 + RNG() * (H * 0.6);

                ctx.save();
                ctx.translate(startX, startY);
                ctx.rotate(Math.PI / 10); 
                ctx.fillRect(0, 0, slabWidth, slabHeight);
                ctx.restore();
                
                ctx.globalAlpha = 1.0; 
            }
        }
        
        // --- COMPOSITION LAYOUTS (Unchanged) ---

        function drawOrthogonalComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            // Columns/rows adapt to logical aspect (min 6 each, so the
            // symmetrical half-width pass keeps its square-frame counts);
            // modules stay near square at every ratio.
            const cols = Math.max(6, Math.round(6 * W / LOGICAL_SIZE));
            const rows = Math.max(6, Math.round(6 * H / LOGICAL_SIZE));
            const moduleW = W / cols; 
            const moduleH = H / rows;

            const grid = Array(rows).fill(0).map(() => Array(cols).fill(0));

            for (let j = 0; j < rows; j++) {
                for (let i = 0; i < cols; i++) {
                    if (grid[j][i] === 1) continue; 

                    let currentW = moduleW;
                    let currentH = moduleH;
                    let widthUnits = 1;
                    let heightUnits = 1;
                    
                    const effectiveCols = cols - i; 
                    
                    if (RNG() < 0.4 && effectiveCols > 1 && grid[j][i + 1] === 0) { 
                        widthUnits = randItem([2, 3]);
                        if (widthUnits > effectiveCols) widthUnits = effectiveCols; 
                        
                        currentW = moduleW * widthUnits;
                        for (let k = 1; k < widthUnits; k++) {
                            grid[j][i + k] = 1;
                        }
                    }

                    if (RNG() < 0.3 && j < rows - 1) { 
                         heightUnits = randItem([2, 3]);
                         if (heightUnits > (rows - j)) heightUnits = (rows - j); 
                         
                         currentH = moduleH * heightUnits;

                         for (let k = 1; k < heightUnits; k++) {
                             for (let l = 0; l < widthUnits; l++) {
                                 if (i + l < cols) grid[j + k][i + l] = 1;
                             }
                         }
                    }

                    const x = i * moduleW;
                    const y = j * moduleH;
                    
                    drawPattern(ctx, x, y, currentW, currentH, palette, overlapEnabled, useSoftGradients);
                    grid[j][i] = 1; 
                }
            }
        }
        
        function drawRecursiveComposition(ctx, x, y, w, h, palette, overlapEnabled, depth = 0, lastSplitHorizontal = null, isSymmetrical = false, useSoftGradients) {
            const minSize = 40; 
            const maxDepth = 5;

            if ((w <= minSize && h <= minSize) || depth >= maxDepth || (depth >= 2 && RNG() < 0.2)) { 
                drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients);
                return;
            }

            let isHorizontalSplit = w > h; 
            
            // Force split contrast at depth 1 for structural interest
            if (depth === 1 && lastSplitHorizontal !== null) {
                isHorizontalSplit = !lastSplitHorizontal;
            }
            
            // Increased ratio variety
            let splitRatio = randItem([0.5, 0.33333, 0.66666, 0.25, 0.75, 0.618, 0.14159]); 

            if (isHorizontalSplit) {
                const splitPoint = w * splitRatio;
                drawRecursiveComposition(ctx, x, y, splitPoint, h, palette, overlapEnabled, depth + 1, true, isSymmetrical, useSoftGradients);
                drawRecursiveComposition(ctx, x + splitPoint, y, w - splitPoint, h, palette, overlapEnabled, depth + 1, true, isSymmetrical, useSoftGradients);
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x + splitPoint, y);
                ctx.lineTo(x + splitPoint, y + h);
                ctx.stroke();
            } else {
                const splitPoint = h * splitRatio;
                drawRecursiveComposition(ctx, x, y, w, splitPoint, palette, overlapEnabled, depth + 1, false, isSymmetrical, useSoftGradients);
                drawRecursiveComposition(ctx, x, y + splitPoint, w, h - splitPoint, palette, overlapEnabled, depth + 1, false, isSymmetrical, useSoftGradients);
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x, y + splitPoint);
                ctx.lineTo(x + w, y + splitPoint);
                ctx.stroke();
            }
        }
        
        function drawStaggeredComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const baseW = W; 

            // Column count adapts to logical width (3 at 1:1 and in the
            // symmetrical half pass); wider frames gain columns with
            // random normalised widths instead of stretching modules.
            const numCols = Math.max(3, Math.round(3 * W / LOGICAL_SIZE));
            let ratios;
            if (numCols === 3) {
                ratios = randItem([
                    [0.2, 0.3, 0.5],
                    [0.4, 0.2, 0.4],
                    [0.1, 0.7, 0.2],
                    [0.33, 0.34, 0.33]
                ]);
            } else {
                const weights = [];
                let totalWeight = 0;
                for (let i = 0; i < numCols; i++) { const wgt = randFloat(0.6, 1.6); weights.push(wgt); totalWeight += wgt; }
                ratios = weights.map(wgt => wgt / totalWeight);
            }
            const colWidths = ratios.map(ratio => baseW * ratio);
            
            let currentX = 0;
            
            for (let c = 0; c < numCols; c++) {
                const colW = colWidths[c];
                // More variation in row counts
                const rowFactor = H / LOGICAL_SIZE; const colRows = [randInt(Math.round(3 * rowFactor), Math.round(5 * rowFactor)), randInt(Math.round(4 * rowFactor), Math.round(8 * rowFactor)), randInt(Math.round(3 * rowFactor), Math.round(6 * rowFactor))]; // row ranges scale with logical height
                const rows = colRows[c % 3];
                const rowH = H / rows;
                
                for (let r = 0; r < rows; r++) {
                    const x = currentX;
                    const y = r * rowH;
                    const w = colW;
                    const h = rowH;
                    
                    drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients);
                }

                currentX += colW;
            }

            currentX = 0;
            ctx.strokeStyle = palette[12];
            ctx.lineWidth = Math.min(W, H) / 300; 
            for(let c = 0; c < numCols - 1; c++) {
                currentX += colWidths[c];
                ctx.beginPath();
                ctx.moveTo(currentX, 0);
                ctx.lineTo(currentX, H);
                ctx.stroke();
            }
        }
        
        function drawGoldenRatioComposition(ctx, x, y, w, h, palette, overlapEnabled, depth, isSymmetrical = false, useSoftGradients) {
            const minSize = 50; 
            const maxDepth = 4;
            
            if (depth >= maxDepth || (depth >= 2 && RNG() < 0.1) || (w <= minSize && h <= minSize)) {
                drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients); 
                return;
            }
            
            let isHorizontalSplit = w > h; 
            if (RNG() < 0.2) isHorizontalSplit = !isHorizontalSplit; 

            if (isHorizontalSplit) {
                const splitPoint = w * GOLDEN_RATIO;
                
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x + splitPoint, y);
                ctx.lineTo(x + splitPoint, y + h);
                ctx.stroke();

                drawGoldenRatioComposition(ctx, x, y, splitPoint, h, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
                drawGoldenRatioComposition(ctx, x + splitPoint, y, w - splitPoint, h, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);

            } else {
                const splitPoint = h * GOLDEN_RATIO;
                
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x, y + splitPoint);
                ctx.lineTo(x + w, y + splitPoint); 
                ctx.stroke();

                drawGoldenRatioComposition(ctx, x, y, w, splitPoint, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
                drawGoldenRatioComposition(ctx, x, y + splitPoint, w, h - splitPoint, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
            }
        }
        
        function drawPiDivisionComposition(ctx, x, y, w, h, palette, overlapEnabled, depth, isSymmetrical = false, useSoftGradients) {
            const minSize = 50; 
            const maxDepth = 4;
            
            if (depth >= maxDepth || (depth >= 2 && RNG() < 0.1) || (w <= minSize && h <= minSize)) {
                drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients);
                return;
            }
            
            let isHorizontalSplit = w > h; 
            if (RNG() < 0.2) isHorizontalSplit = !isHorizontalSplit; 

            const ratio = PI_RATIO;

            if (isHorizontalSplit) {
                const splitPoint = w * ratio;
                
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x + splitPoint, y);
                ctx.lineTo(x + splitPoint, y + h);
                ctx.stroke();
                
                drawPiDivisionComposition(ctx, x, y, splitPoint, h, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
                drawPiDivisionComposition(ctx, x + splitPoint, y, w - splitPoint, h, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);

            } else {
                const splitPoint = h * ratio;
                
                ctx.strokeStyle = palette[12];
                ctx.lineWidth = 1; 
                ctx.beginPath();
                ctx.moveTo(x, y + splitPoint);
                ctx.lineTo(x + w, y + splitPoint);
                ctx.stroke();

                drawPiDivisionComposition(ctx, x, y, w, splitPoint, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
                drawPiDivisionComposition(ctx, x, y + splitPoint, w, h - splitPoint, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
            }
        }

        // --- Logarithmic Spiral / Fibonacci Composition ---
        function drawLogSpiralComposition(ctx, x, y, w, h, palette, overlapEnabled, depth = 0, isSymmetrical = false, useSoftGradients) {
            const minSize = 40; 
            const maxDepth = 6;
            
            if (w < minSize || h < minSize || depth >= maxDepth || (depth >= 2 && RNG() < 0.1)) {
                drawPattern(ctx, x, y, w, h, palette, overlapEnabled, useSoftGradients);
                return;
            }

            const isPortrait = h > w;
            let a = w; // Width of the square to be drawn
            let b = h; // Height of the square to be drawn
            let newX = x;
            let newY = y;
            
            if (isPortrait) {
                // Split vertically (into two rects: a square and a new rect)
                a = w; 
                b = w; // Square is side 'w'
                newY = y + w;
                b = h - w; // New rect height is h - w
            } else {
                // Split horizontally (into two rects: a square and a new rect)
                a = h; 
                b = h; // Square is side 'h'
                newX = x + h;
                a = w - h; // New rect width is w - h
            }
            
            // Draw the largest square/rectangle first (a x b)
            drawPattern(ctx, x, y, Math.min(w, h), Math.min(w, h), palette, overlapEnabled, useSoftGradients);
            
            // Draw the dividing line for clarity
            ctx.strokeStyle = palette[12];
            ctx.lineWidth = 1;
            ctx.beginPath();
            if (isPortrait) {
                ctx.moveTo(x, y + w);
                ctx.lineTo(x + w, y + w);
            } else {
                ctx.moveTo(x + h, y);
                ctx.lineTo(x + h, y + h);
            }
            ctx.stroke();

            // Recurse on the remaining, smaller rectangle
            drawLogSpiralComposition(ctx, newX, newY, a, b, palette, overlapEnabled, depth + 1, isSymmetrical, useSoftGradients);
        }

        // --- Tertiary Grid / Rule of Thirds Composition ---
        function drawTertiaryGridComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            // Grid dims adapt to logical aspect (3x3 at 1:1, min 3 each
            // so the symmetrical half pass is unchanged at square).
            const gridCols = Math.max(3, Math.round(3 * W / LOGICAL_SIZE));
            const gridRows = Math.max(3, Math.round(3 * H / LOGICAL_SIZE));
            const thirdW = W / gridCols;
            const thirdH = H / gridRows;

            for (let i = 0; i < gridCols; i++) {
                for (let j = 0; j < gridRows; j++) {
                    const x = i * thirdW;
                    const y = j * thirdH;
                    
                    let currentW = thirdW;
                    let currentH = thirdH;

                    // 1. Chance to merge horizontally (50% chance if possible)
                    if (RNG() < 0.5 && i < gridCols - 1) {
                        currentW = thirdW * 2;
                        i++; // Skip next column
                    } 
                    
                    // 2. Chance to merge vertically (33% chance if possible)
                    if (RNG() < 0.33 && j < gridRows - 1) {
                        currentH = thirdH * 2;
                        
                        // Check if the current block and the one below are both available (important for horizontal merge case)
                        if (i > 0 && currentW === thirdW * 2 && j + 1 < gridRows) {
                             // This is too complex for this simplified grid. Stick to simple merges.
                        }
                        
                        j++; // Skip next row
                    }

                    // A large block that spanned 2x2
                    if (currentW === thirdW * 2 && currentH === thirdH * 2) {
                        i--; // Revert column skip if merged both directions
                    }

                    // Draw the resulting pattern block
                    drawPattern(ctx, x, y, currentW, currentH, palette, overlapEnabled, useSoftGradients);
                }
            }
            
            // Draw the rule of thirds lines over the blocks
            ctx.strokeStyle = palette[12];
            ctx.lineWidth = 1; 

            // Vertical lines
            ctx.beginPath();
            for (let i = 1; i < gridCols; i++) {
                ctx.moveTo(thirdW * i, 0);
                ctx.lineTo(thirdW * i, H);
            }
            ctx.stroke();

            // Horizontal lines
            ctx.beginPath();
            for (let j = 1; j < gridRows; j++) {
                ctx.moveTo(0, thirdH * j);
                ctx.lineTo(W, thirdH * j);
            }
            ctx.stroke();
        }

        // --- 12-family minimum (batch 5): five further grid compositions ---

        // Isometric Lattice: a pointy-top hexagonal field of isometric cubes;
        // every cube face is one module, affinely projected onto its rhombus.
        function drawIsoLatticeComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const L = LOGICAL_SIZE / randItem([4.5, 5.5, 6.5]);
            const dx = Math.sqrt(3) * L, dy = 1.5 * L, s = 100;
            const u = [0.866 * L, -0.5 * L], v = [-0.866 * L, -0.5 * L], w = [0, L];
            const shadeLeft = randFloat(0.1, 0.16);
            const plainCols = EXTERNAL ? [palette[13], palette[12]].concat(ACCENT_CYCLE.filter(function (c) { return c !== palette[12] && c !== palette[13]; })) : palette.slice(0, 12);
            let plainIdx = 0;
            for (let r = -1; r * dy < H + L * 2; r++) {
                for (let c = -1; c * dx < W + dx * 1.5; c++) {
                    const ox = c * dx + (r % 2 ? dx / 2 : 0), oy = r * dy;
                    const plain = ((((r * 7 + c * 3) % 4) + 4) % 4) === 0;
                    [[u, v, 'top'], [v, w, 'left'], [u, w, 'right']].forEach(function (f) {
                        const a = f[0], b = f[1];
                        ctx.save();
                        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + a[0], oy + a[1]); ctx.lineTo(ox + a[0] + b[0], oy + a[1] + b[1]); ctx.lineTo(ox + b[0], oy + b[1]); ctx.closePath();
                        if (plain && f[2] === 'top') {
                            // plain solid lid: a resting face in an exact palette colour
                            ctx.fillStyle = plainCols[plainIdx++ % plainCols.length]; ctx.fill();
                        } else {
                            ctx.clip();
                            ctx.transform(a[0] / s, a[1] / s, b[0] / s, b[1] / s, ox, oy);
                            drawPattern(ctx, 0, 0, s, s, palette, overlapEnabled, useSoftGradients);
                        }
                        ctx.restore();
                        ctx.save();
                        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + a[0], oy + a[1]); ctx.lineTo(ox + a[0] + b[0], oy + a[1] + b[1]); ctx.lineTo(ox + b[0], oy + b[1]); ctx.closePath();
                        if (f[2] === 'left') { ctx.globalAlpha = shadeLeft; ctx.fillStyle = palette[12]; ctx.fill(); }
                        ctx.globalAlpha = 1; ctx.strokeStyle = palette[12]; ctx.lineWidth = 1.2; ctx.lineJoin = 'round'; ctx.stroke();
                        ctx.restore();
                    });
                }
            }
        }

        // Brick Bond: masonry courses (running, Flemish or English bond),
        // stretchers and headers as modules, mortar joints in dark neutral.
        function drawBrickBondComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const courses = randInt(6, 9), rh = LOGICAL_SIZE / courses, u = rh * randItem([0.9, 1.1, 1.3]);
            const bond = randItem(['running', 'flemish', 'english']);
            const rows = Math.ceil(H / rh);
            for (let r = 0; r < rows; r++) {
                const y = r * rh;
                let seq;
                if (bond === 'running') seq = [2];
                else if (bond === 'flemish') seq = [2, 1];
                else seq = r % 2 ? [1] : [2];
                let x = bond === 'english' ? (r % 2 ? -u / 2 : 0) : (r % 2 ? -u * (bond === 'flemish' ? 1.5 : 1) : 0), k = 0;
                while (x < W) {
                    const bw = seq[k % seq.length] * u; k++;
                    drawPattern(ctx, x, y, bw, rh, palette, overlapEnabled, useSoftGradients);
                    ctx.strokeStyle = palette[12]; ctx.lineWidth = Math.min(W, H) / 260;
                    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rh); ctx.stroke();
                    x += bw;
                }
                ctx.strokeStyle = palette[12]; ctx.lineWidth = Math.min(W, H) / 200;
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
            }
        }

        // Swiss Modular: a Müller-Brockmann column grid with open gutters;
        // modules span 1-3 columns and 1-4 fields, packed without overlap.
        function drawSwissModularComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const cols = Math.max(5, Math.round(randItem([6, 8]) * W / LOGICAL_SIZE));
            const rows = Math.max(6, Math.round(randItem([8, 10]) * H / LOGICAL_SIZE));
            const cw = W / cols, rh = H / rows, g = LOGICAL_SIZE / randItem([55, 70, 90]);
            const occ = [];
            for (let j = 0; j < rows; j++) occ.push(new Array(cols).fill(false));
            ctx.save(); ctx.strokeStyle = palette[12]; ctx.globalAlpha = 0.35; ctx.lineWidth = 0.5;
            ctx.beginPath();
            for (let i = 0; i <= cols; i++) { ctx.moveTo(i * cw, 0); ctx.lineTo(i * cw, H); }
            for (let yb = 0; yb <= H; yb += rh / 3) { ctx.moveTo(0, yb); ctx.lineTo(W, yb); }
            ctx.stroke(); ctx.restore();
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
                if (occ[j][i]) continue;
                let sw = randItem([1, 1, 2, 2, 3]), sh = randItem([1, 2, 2, 3, 4]);
                sw = Math.min(sw, cols - i); sh = Math.min(sh, rows - j);
                while (sw > 1) { let ok = true; for (let a = 0; a < sw; a++) if (occ[j][i + a]) ok = false; if (ok) break; sw--; }
                for (let a = 0; a < sw; a++) for (let b = 0; b < sh; b++) occ[j + b][i + a] = true;
                if (RNG() < 0.12 && sw * sh <= 2) continue; // breathing white field
                drawPattern(ctx, i * cw + g / 2, j * rh + g / 2, sw * cw - g, sh * rh - g, palette, overlapEnabled, useSoftGradients);
            }
            ctx.strokeStyle = palette[12]; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(0, rh * Math.round(rows * 0.382) ); ctx.lineTo(W, rh * Math.round(rows * 0.382)); ctx.stroke();
        }

        // Parquet Weave: a basket-weave parquet — square blocks split into
        // two or three planks that alternate horizontal / vertical.
        function drawParquetWeaveComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const b = LOGICAL_SIZE / randInt(4, 6), n = randItem([2, 3]), alt = randItem(['checker', 'diagonal']);
            for (let j = 0; j * b < H; j++) for (let i = 0; i * b < W; i++) {
                const horiz = alt === 'checker' ? (i + j) % 2 === 0 : (((i - j) % 3) + 3) % 3 !== 0;
                for (let k = 0; k < n; k++) {
                    if (horiz) drawPattern(ctx, i * b, j * b + k * b / n, b, b / n, palette, overlapEnabled, useSoftGradients);
                    else drawPattern(ctx, i * b + k * b / n, j * b, b / n, b, palette, overlapEnabled, useSoftGradients);
                }
                ctx.strokeStyle = palette[12]; ctx.lineWidth = 1;
                ctx.beginPath();
                for (let k = 1; k < n; k++) {
                    if (horiz) { ctx.moveTo(i * b, j * b + k * b / n); ctx.lineTo(i * b + b, j * b + k * b / n); }
                    else { ctx.moveTo(i * b + k * b / n, j * b); ctx.lineTo(i * b + k * b / n, j * b + b); }
                }
                ctx.stroke();
                ctx.lineWidth = 2; ctx.strokeRect(i * b, j * b, b, b);
            }
        }

        // Tartan Sett: a woven plaid grid — a mirrored sett of wide and fine
        // bands; wide x wide crossings carry modules, fine crossings weave
        // their warp / weft colours in a 2/2 twill checker.
        function drawTartanSettComposition(ctx, W, H, palette, overlapEnabled, isSymmetrical, useSoftGradients) {
            const unit = LOGICAL_SIZE / randInt(16, 22);
            const mk = function () { const n = randInt(3, 5), q = []; for (let i = 0; i < n; i++) q.push(randItem([0.6, 1, 3, 4.5])); return q.concat(q.slice(0, -1).reverse()); };
            const bands = function (sett, len) { const o = []; let p = 0, k = 0; while (p < len) { const wd = sett[k % sett.length] * unit; o.push({ p: p, w: wd, wide: sett[k % sett.length] >= 3, col: getAccentColor(palette) }); p += wd; k++; } return o; };
            const sx = mk(), xs = bands(sx, W), ys = bands(RNG() < 0.6 ? sx : mk(), H);
            for (let j = 0; j < ys.length; j++) for (let i = 0; i < xs.length; i++) {
                const X = xs[i], Y = ys[j];
                if (X.wide && Y.wide) { drawPattern(ctx, X.p, Y.p, X.w, Y.w, palette, overlapEnabled, useSoftGradients); continue; }
                ctx.fillStyle = (i + j) % 2 ? X.col : Y.col; ctx.fillRect(X.p, Y.p, X.w, Y.w);
                if (!X.wide && !Y.wide) { ctx.fillStyle = palette[12]; ctx.fillRect(X.p + X.w * 0.35, Y.p + Y.w * 0.35, X.w * 0.3, Y.w * 0.3); }
                else {
                    ctx.save(); ctx.beginPath(); ctx.rect(X.p, Y.p, X.w, Y.w); ctx.clip();
                    ctx.strokeStyle = (i + j) % 2 ? Y.col : X.col; ctx.lineWidth = unit * 0.18;
                    ctx.beginPath(); for (let t = -Y.w; t < X.w + Y.w; t += unit * 0.5) { ctx.moveTo(X.p + t, Y.p); ctx.lineTo(X.p + t + Y.w, Y.p + Y.w); } ctx.stroke();
                    ctx.restore();
                }
            }
            ctx.strokeStyle = palette[12]; ctx.lineWidth = 0.8; ctx.beginPath();
            xs.forEach(function (X) { ctx.moveTo(X.p, 0); ctx.lineTo(X.p, H); }); ys.forEach(function (Y) { ctx.moveTo(0, Y.p); ctx.lineTo(W, Y.p); });
            ctx.stroke();
        }

        function drawCanvasGrain(ctx, W, H, palette) {
            ctx.save();
            ctx.globalAlpha = 0.03;
            // External palette: grain uses the palette's dark neutral instead
            // of pure black, so no non-palette colour is introduced.
            ctx.fillStyle = EXTERNAL ? palette[12] : '#000000';
            const grainSize = 1;

            for (let i = 0; i < W * H * 0.05; i++) {
                const x = randInt(0, W);
                const y = randInt(0, H);
                ctx.fillRect(x, y, grainSize, grainSize);
            }

            ctx.globalAlpha = 0.015;
            ctx.fillStyle = EXTERNAL ? palette[13] : '#FFFFFF';
            ctx.fillRect(0, 0, W, H);

            ctx.globalAlpha = 1.0;
            ctx.restore();
        }

  // 12-family minimum (batch 5): five compositions appended after the original seven.
  var FAMILY_IDS = ['Orthogonal', 'Recursive', 'Staggered', 'GoldenRatio', 'PiDivision', 'LogSpiral', 'TertiaryGrid', 'IsoLattice', 'BrickBond', 'SwissModular', 'ParquetWeave', 'TartanSett'];
  var FAMILY_NAMES = ['Orthogonal', 'Recursive', 'Staggered', 'Golden Ratio', 'Pi Division', 'Log Spiral', 'Tertiary Grid', 'Isometric Lattice', 'Brick Bond', 'Swiss Modular', 'Parquet Weave', 'Tartan Sett'];
  window.GenesisEngines = window.GenesisEngines || {};
  window.GenesisEngines['grids'] = {
    id: 'grids',
    name: 'GRIDS',
    supportsExternalPalette: true,
    traits: { density: false, disc: false },
    families: FAMILY_IDS.map(function (id, i) { return { id: id, name: FAMILY_NAMES[i] }; }),
    render: function (ctx, width, height, rng, options) {
      options = options || {};
      RNG = rng;
      USED = new Set();
      ACCENT_INDEX = 0;

      // Same roll order/probabilities as the original generateRandomParams.
      var overlapEnabled = rng() < 0.5;
      var compositionType = rng.pick(FAMILY_IDS);
      if (options.forcePattern && FAMILY_IDS.indexOf(options.forcePattern) >= 0) compositionType = options.forcePattern; /* shell one-per-family export */

      var palette, paletteName, shouldFlipBg;
      if (options.palette && options.palette.length) {
        EXTERNAL = true;
        var built = buildExternalPalette(options.palette);
        palette = built.palette;
        EXTERNAL_COLOURS = built.unique;
        paletteName = options.paletteName || null;
        // GENARTLAB palette adjustment: restore the original 50/50
        // dark/light background flip; lightest = light neutral,
        // darkest = dark neutral either way.
        shouldFlipBg = rng() < 0.5;
      } else {
        EXTERNAL = false;
        EXTERNAL_COLOURS = [];
        ACCENT_CYCLE = [];
        var law = generateColorLawPalette();
        palette = law.palette;
        paletteName = law.name;
        shouldFlipBg = rng() < 0.5;
      }
      // 40% symmetrical, 60% asymmetrical, as the original.
      var symmetryMode = rng() < 0.4 ? 'Symmetrical' : 'Asymmetrical';
      var useSoftGradients = rng() < 0.5;

      var logicalW = LOGICAL_SIZE * Math.max(1, width / height);
      var logicalH = LOGICAL_SIZE * Math.max(1, height / width);
      var scale = Math.min(width, height) / LOGICAL_SIZE;
      ctx.save();
      try {
        ctx.scale(scale, scale);
        renderArt(trackedCtx(ctx), logicalW, logicalH, {
          palette: palette,
          overlapEnabled: overlapEnabled,
          compositionType: compositionType,
          shouldFlipBg: shouldFlipBg,
          symmetryMode: symmetryMode,
          useSoftGradients: useSoftGradients
        }, scale);
      } finally {
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      return {
        density: null,
        discPercent: null,
        pattern: compositionType,
        paletteName: paletteName,
        coloursUsed: EXTERNAL
          ? EXTERNAL_COLOURS.filter(function (c) { return USED.has(c); })
          : Array.from(USED),
        traitList: [
          { name: 'Composition', value: compositionType },
          { name: 'Palette', value: paletteName },
          { name: 'Symmetry', value: symmetryMode },
          { name: 'Background', value: shouldFlipBg ? 'Dark' : 'Light' }
        ]
      };
    }
  };
})();
