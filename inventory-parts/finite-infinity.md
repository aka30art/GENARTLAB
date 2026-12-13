# Finite Infinity (`finite-infinity`) — v3 flat Bauhaus restoration, 13 Dec 2026

File: `js/engines/finite-infinity.js` · id `finite-infinity` · `supportsExternalPalette: true`.
Source lineage: FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html ("FINITE INFINITY — QUZENU Generative Art Engine").

## Why v3

v2 (PR #15) changed the character of the engine: sphere shading, radial/linear gradients, drop shadows, perspective fog, glowing mat bevels and tonal ground washes. The user asked for a level-up, not a different engine. v3 is rebuilt directly from the original v1 code (pre-PR #15, `60844a8`) and keeps its flat Swiss/Bauhaus QUZENU poster identity.

## Absolute rule

Every fill and stroke is a flat, exact palette ink on a flat palette ground. No gradients, no shading, no shadows, no fog, no glow, no alpha blending.

## Identity kept from v1

- A flat ground. The v1 rule is unchanged: if the darkest palette colour has luminance under 64 it becomes the ground (**Charcoal Plate**); otherwise the lightest colour is the ground (**Paper Plate**). Ink is the opposite extreme.
- Margin of 42/400 of the short edge, a clipped inner field, and the double-rule ink frame (insets 14 / 21).
- The same 32 categories (ids "0".."31", `options.forcePattern` unchanged), each in its original visual spirit.
- The same 3 fusion accents, all flat: Orbit Dot (disc with a ground ring, top right), Baseline Rules (4 alternating rules, bottom), Corner Disc (disc with a ground core, top left).
- Motif colours cycle ink → remaining palette colours, as in v1.

## What v3 levels up (craft only)

1. **Swiss scale:** every hero fills 72–84% of the inner field at all 7 aspect ratios (seeded; shown as the "Scale" part of the Plate trait). The hero has a slight seeded off-centre shift and is clipped to the inner field. Grid categories use square modules whose count adapts to the aspect ratio.
2. **Geometry true to each name, still flat:** real connected U-turn hairpin ribbons; a perspective checker tunnel built from flat quads; a Vasarely bulge-warped checker drawn as flat quads; nested whirling squares; an exact flower of life; Truchet quarter-arc tiles; a woven over/under crosshatch; serpentine capsule contours; an interference wave moiré; a geometric bar gradation; a molecular dumbbell lattice; and more.
3. **Line-weight hierarchy:** bold structural strokes, medium strokes and crisp ink hairlines (construction axes, ground rules, tick rings).
4. **Printer's colour key:** one small flat swatch per palette colour, ink-edged and right-aligned in the bottom margin. It replaces v1's floating guarantee dots.
5. **Archival grain:** ultra-subtle mono print grain of ±2 levels (as in KAPSULA/TRAKTA), so colours stay exact (ΔRGB ≤ 10).

## Families (same ids and names)

| id | Category | v3 flat treatment |
|---|---|---|
| 0 | Concentric Arch Portal | 9 nested arch bands with legs to a bold ground rule, a solid doorway, hairline rules |
| 1 | Twin Opposing Corner Arches | Banded quarter rings from two opposite corners of the panel, solid cores |
| 2 | Vertical Hairpin Ribbon | One connected 6-strand ribbon with real U-turns, 2–5 runs depending on aspect |
| 3 | Horizontal Interference Waves | Line field of two superposed wave trains beating into a moiré |
| 4 | Pinched Dumbbell Constellation | Lattice of pinched-neck dumbbells on alternating axes, with ink node dots |
| 5 | Quarter-Circle Pinwheel Lattice | Square cells with quarter discs rotating into 2×2 pinwheels |
| 6 | Vesica Flower Network | Exact 19-circle flower of life inside a bold double ring |
| 7 | Overlapping Striped Discs | Large overlapping discs along the long axis, with half-arc pinstripes |
| 8 | Horizon-Split Pinstripe Disc | Pinstriped disc, denser below a horizon bar, with a horizon rule across the field |
| 9 | Vertical Bisection Disc | Disc bisected and shifted, with counter-pinstriped halves and a hairline axis |
| 10 | Layered Radial Curtain | 22 concentric half-arc layers on a ground rule, solid core |
| 11 | Rising Sunburst | 37 rays from a half-disc sun on a bold horizon, with perspective sea rules below |
| 12 | Serpentine Contour Capsules | Capsules with triple contours riding a serpentine envelope |
| 13 | Variable Horizontal Wave Field | Parallel waves whose amplitude and weight swell from top to bottom |
| 14 | Horizontal Bar Gradation | Bar thickness in geometric progression |
| 15 | Concentric Target System | Alternating solid target bands, 72-tick degree ring, hairline crosshairs |
| 16 | Alternating Half-Disc Moiré Tiles | Alternating half discs with ground-coloured moiré arcs |
| 17 | Expanded Circle-Flower Lattice | Staggered 6-circle rosettes that expand toward the centre |
| 18 | Dumbbell and Dot Constellation | Molecular lattice of bonded nodes and interstitial dots |
| 19 | Parallel-Line Elbow | Two interlocking bundles of concentric rounded elbows |
| 20 | Semicircle Block Mosaic | Flat blocks with seeded-orientation semicircles |
| 21 | Vertical S-Wave Zebra | Filled zebra bands bent by a Gaussian S envelope |
| 22 | Perspective Checkerboard Tunnel | Flat checker walls receding to a vanishing point, solid light disc at the end, no fog |
| 23 | Diamond Compression Field | Even hairline field with compressed coloured bars inside a rhombus |
| 24 | Nested Square Spiral | Whirling nested squares, one flat corner triangle per step forming the spiral |
| 25 | Modular Grid Interruption | Square module grid whose modules shrink toward an interruption point |
| 26 | Orthogonal Crosshatch | Over/under woven flat threads with ground gaps |
| 27 | Curved Modular Tessellation | Truchet quarter-arc tiles with contour bands |
| 28 | Warped Checkerboard | Bulge-warped checker drawn as flat quads, with a colour shift inside the lens |
| 29 | Outlined Vesica Matrix | Lens matrix with alternating orientation: outlined lens plus solid inner lens |
| 30 | Concentric Orbital Grid | Orbits, 12 hairline spokes, dot lattice, planets |
| 31 | Interlocking Circle Rosette | 12 circles passing through the centre, with concentric hairlines |

## Traits (4)

| Trait | Value |
|---|---|
| Category | one of the 32 category names (also `pattern`) |
| Palette | `options.paletteName` |
| Fusion | Orbit Dot / Baseline Rules / Corner Disc |
| Plate | Charcoal Plate or Paper Plate · Scale NN% (hero share of the inner field, 72–84%) |

## Verification (`tools/finite-infinity-check.js`)

`NODE_PATH=<dir with puppeteer-core> node tools/finite-infinity-check.js --sheet out.png`

- 29 engines generate through the shell with 0 page/console errors.
- 32 families × 7 ratios × 3 palettes + 200 random = 872 renders: 0 unpainted pixels, 4 traits, exact determinism, every palette colour present in the pixels (ΔRGB ≤ 10), forcePattern verified.
- 4K renders (4096 long edge, 1:1 / 16:9 / 9:16) take 77–261 ms per family (limit 1.0 s).
- `tools/family-export-check.js`: all checks pass.
