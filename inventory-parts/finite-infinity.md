# Finite Infinity (`finite-infinity`) — v2, 13 Dec 2026

File: `js/engines/finite-infinity.js` · id `finite-infinity` · `supportsExternalPalette: true`.
Source lineage: FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html ("FINITE INFINITY — QUZENU Generative Art Engine").

## Identity kept

A framed modernist geometric poster: passe-partout margin (42/400 of the short edge), double-rule frame (insets 14 / 21), one of the **same 32 named categories** (family ids "0".."31", `options.forcePattern` unchanged) plus one of the 3 fusion accents (Orbit Dot / Baseline Rules / Corner Disc), seeded centre (32–68% / 30–70%) and radius.

## v1 weaknesses (analysed 13 Dec 2026)

- Small motifs floating in large empty fields; most categories filled 10–30% of the plate, shrinking further on 16:9 / 9:16.
- Flat single-colour strokes: no tonal ground, depth, shading or hairline detail.
- Names not honoured: "Perspective Checkerboard Tunnel" was a flat checkerboard, "Warped Checkerboard" was not warped, "Nested Square Spiral" was 9 concentric diamonds, "Serpentine" capsules were separate outlines, "Hairpin" ribbons never turned.
- Some layouts ran out of the field (Overlapping Striped Discs at some centres).
- The palette guarantee drew stray discs along the bottom edge that read as bugs.
- One fixed ground rule; no light/dark plate variety for palettes holding a dark colour.

## v2 render stack

1. Ground = exact palette ground colour over the whole canvas (0 unpainted pixels).
2. Field wash: radial tonal gradient around the composition centre (Nocturne glow / Ivory paper lift + edge tone).
3. Hairline construction under-structure: 12-column module grid, diagonals, golden construction circles (R × 0.618 / 1 / 1.618 / 2.618), centre axes.
4. Hero geometry for the category, edge to edge at every ratio, shaded (sphere gradients, drop shadows, enamel highlight hairlines, contour-band stroke stacking).
5. Fusion accent, refined: orbit ellipse + shaded planet + moon / graduated rules with ruler ticks / shaded ring disc with construction rings.
6. Inset mat bevel (top/left shadow) and sparse print grain inside the field only.
7. Mat edge highlight, the original double-rule frame, four crop marks, and an exact printer's **colour key** (one swatch per palette colour) in the bottom margin — replaces the old guarantee discs.

## Families (same ids and names)

| id | Category | v2 treatment |
|---|---|---|
| 0 | Concentric Arch Portal | Banded portal arches with legs to a floor plane, receding inner arches, perspective floor, echo arcs |
| 1 | Twin Opposing Corner Arches | Banded concentric rings from two opposite corners, overlapping with drop shadow, shaded cores |
| 2 | Vertical Hairpin Ribbon | Contour-banded U-turn ribbons alternating up/down with sinuous sway, 2–4 across by aspect |
| 3 | Horizontal Interference Waves | Full line field displaced by two-source wave interference, source rings |
| 4 | Pinched Dumbbell Constellation | Chain of shaded pinched-neck dumbbells twisting along a wave, starfield |
| 5 | Quarter-Circle Pinwheel Lattice | Pinwheel quarter-disc lattice (2×2 blocks, alternating polarity) + displaced hero pinwheel |
| 6 | Vesica Flower Network | Exact flower-of-life lattice; lens petals filled and shaded inside the flower, fading outside |
| 7 | Overlapping Striped Discs | Large overlapping discs, rotated stripes, half-disc arcs, spherical shading |
| 8 | Horizon-Split Pinstripe Disc | Cut-stripe sun over a horizon bar, broken sea reflection, graduated sky lines |
| 9 | Vertical Bisection Disc | Disc bisected and shifted, complementary pinstripes per half, colour block |
| 10 | Layered Radial Curtain | 16–24 folded drapery layers filling the field, shaded |
| 11 | Rising Sunburst | Alternating graded wedges to the frame, ringed sun, perspective sea with reflection |
| 12 | Serpentine Contour Capsules | One boustrophedon capsule meander, contour-banded |
| 13 | Variable Horizontal Wave Field | Filled strata with chirped frequency and growing amplitude, shaded bands |
| 14 | Horizontal Bar Gradation | Geometric thickness gradation, shifted window, palette progression |
| 15 | Concentric Target System | Banded main target, degree tick ring, crosshairs, satellite targets |
| 16 | Alternating Half-Disc Moiré Tiles | Alternating half-discs with fine arcs + counter arcs (moiré) |
| 17 | Expanded Circle-Flower Lattice | Staggered lattice of 6/8-circle rosettes expanding toward the centre |
| 18 | Dumbbell and Dot Constellation | Molecular lattice of dumbbells, ringed nodes and dots |
| 19 | Parallel-Line Elbow | 3–4 orthogonal line bundles with concentric rounded elbows |
| 20 | Semicircle Block Mosaic | Quadtree block mosaic with oriented semicircles + echo arcs |
| 21 | Vertical S-Wave Zebra | Filled zebra bands bent by a Gaussian S-envelope |
| 22 | Perspective Checkerboard Tunnel | True receding rings, four checkered walls, depth fog, light at the end |
| 23 | Diamond Compression Field | Line field squeezed through a rhombic lens, coloured inside, nested diamonds |
| 24 | Nested Square Spiral | Tiled whirling squares (exact inscribed rotation, alternating chirality) |
| 25 | Modular Grid Interruption | Precise module grid with a shrinking, rotating vortex interruption |
| 26 | Orthogonal Crosshatch | Over/under woven threads with varying widths and shadows |
| 27 | Curved Modular Tessellation | Smith–Truchet tiles with exact vertex-parity 2-colouring + contour arcs |
| 28 | Warped Checkerboard | Vasarely bulge lens warping a checker with discs, spherical light |
| 29 | Outlined Vesica Matrix | Contour-outlined lens matrix alternating orientation + offset hairline matrix |
| 30 | Concentric Orbital Grid | Polar grid to the corners, dot lattice, banded orbits, shaded planets |
| 31 | Interlocking Circle Rosette | Layered ribbon-lined circle rosettes, outer hairline rosette |

## Palette roles

- **Nocturne**: when the palette owns a genuinely dark colour (luminance < 64) it is the ground with seeded probability 60% (forced when the palette is dark overall); otherwise **Ivory Plate**: lightest = ground.
- Ink = the opposite extreme (frame, lead motif colour); remaining colours cycle through the motif.
- Shading and grain only mix palette colours (plus black/white at low alpha); every palette colour also appears as an exact swatch in the colour key.

## Traits (4)

| Trait | Value |
|---|---|
| Category | one of the 32 category names (also `pattern`) |
| Palette | `options.paletteName` |
| Fusion | Orbit Dot / Baseline Rules / Corner Disc |
| Plate | Nocturne or Ivory Plate · Radius NN% (hero radius as % of the field's short edge, 30–42%) |

## Verification (`tools/finite-infinity-check.js`)

`NODE_PATH=<dir with puppeteer-core> node tools/finite-infinity-check.js --sheet out.png`

- 26 engines generate through the shell with 0 page/console errors.
- 32 families × 7 ratios × 3 palettes + 200 random = 872 renders: 0 unpainted pixels, 4 traits, exact determinism, every palette colour present in pixels (ΔRGB ≤ 10), forcePattern verified.
- 4K renders (4096 long edge, 1:1/16:9/9:16): 68–363 ms per family (limit 1.5 s).
