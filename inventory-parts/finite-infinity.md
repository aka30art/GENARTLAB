# Finite Infinity (`finite-infinity`)

Source: `~/workspace/user/files/FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html`
("FINITE INFINITY — QUZENU Generative Art Engine"; page header says
VERSION 2.6, filename says v2.8)
Module: `~/workspace/genesis-universal/js/engines/finite-infinity.js`
Adapter: new aspect-ratio signature
`render(ctx, width, height, rng, options)` returning
`{pattern, paletteName, coloursUsed, traitList[4]}`.

## What the engine is

A framed geometric-poster generator. Each artwork picks one of 32 named
categories (Concentric Arch Portal, Twin Opposing Corner Arches, Vertical
Hairpin Ribbon, Horizontal Interference Waves, Pinched Dumbbell
Constellation, Quarter-Circle Pinwheel Lattice, Vesica Flower Network,
Overlapping Striped Discs, Horizon-Split Pinstripe Disc, Vertical
Bisection Disc, Layered Radial Curtain, Rising Sunburst, Serpentine
Contour Capsules, Variable Horizontal Wave Field, Horizontal Bar
Gradation, Concentric Target System, Alternating Half-Disc Moiré Tiles,
Expanded Circle-Flower Lattice, Dumbbell and Dot Constellation,
Parallel-Line Elbow, Semicircle Block Mosaic, Vertical S-Wave Zebra,
Perspective Checkerboard Tunnel, Diamond Compression Field, Nested Square
Spiral, Modular Grid Interruption, Orthogonal Crosshatch, Curved Modular
Tessellation, Warped Checkerboard, Outlined Vesica Matrix, Concentric
Orbital Grid, Interlocking Circle Rosette), one of 3 unnamed "fusion"
accents, a centre (`cx` 32–68% of inner width, `cy` 30–70% of inner
height) and a radius `R` (23–35% of the inner field's short edge).
Original canvas 400×500 portrait: ground fill, motif clipped to the inner
rectangle (42, 42, 316, 416), fusion accent, then a double-rule frame
(insets 14 and 21, line widths 3 and 1) in the ink colour. Helper
primitives `rect` / `circle` / `line` / `wave`; `line` and `wave` carry a
deterministic line-width "rhythm" derived from coordinates and the seed.

## Rendering tech

Vanilla Canvas2D only, no dependencies, no images, no gradients, no
alpha/grain. Uses `arc`, `ellipse`, `bezierCurveTo`, `roundRect`
(with `rect` fallback), `clip`, `save/restore/translate/rotate`,
`fillRect/strokeRect`. No DOM at all in the module (not even an offscreen
canvas). All randomness comes from the supplied seeded `rng`
(`rng()`, `rng.range`, `rng.int`); never `Math.random`. The original
seed-derived line/wave rhythm terms (`seed % 997`, `seed % 31`) become
two rng-drawn phases so a seed reproduces exactly.

## Original controls / shell removed

Batch generation UI (output count 1–1,000), palette-set selector
(Random / Vibrant Neon / A30 Original / SPECTRA Chromatic Atlas /
SPECTRA Chromatic Anomalies), PNG/SVG/collage export checkboxes,
GENERATE BATCH / DOWNLOAD ZIP, progress bar, hero preview, thumbnail
grid, metadata line, exact-image fingerprint dedupe, ZIP writer, SVG
wrapper (embedded PNG), collage builder, and all output-naming code.
Only `createArtwork`'s drawing logic was extracted.

## Original colours removed

110 internal palettes: A30 Original (30), Vibrant Neon (30), SPECTRA —
The Chromatic Atlas (20), SPECTRA — Chromatic Anomalies (30). Original
role order was `bg=p[0]`, `a=p[1]`, `ink=p[2]||p[1]`, `b=p[3]||p[2]`,
`d=p[4]||p[1]` — a sixth palette colour was never drawn. One original
palette (A30 "Atelier") is retained only as fallback when no external
palette is supplied; the universal shell always supplies one.

## Palette role assignment (external palette)

Universal palettes are not authored in the original role order, so roles
are reassigned for ground/contrast identity (same house convention as
Vortex Lines (Contour Field removed 8 Dec 2026):

- **Ground (`bg`)**: darkest colour when the palette has a genuinely
  dark colour (luminance < 64) — dark-ground pieces stay dark —
  otherwise the lightest colour.
- **Ink**: the opposite extreme; draws the double-rule frame and leads
  the motif colour cycle, so frame/motif contrast against the ground is
  maximal.
- **`a`, `b`, `d`, …**: every remaining colour in supplied order,
  following ink in the motif cycle. Original fixed 3-/4-colour cycles
  (`[ink,a,b]`, `[ink,a,b,d]`) now cycle through all non-ground colours,
  so large palettes distribute naturally. Original specific-role uses are
  kept where they carry identity (two-colour checkerboard `[ink,a]`,
  crosshatch `[ink,a]`/`[b,d]`, pinstripe `[bg,a,b]`, accent dots `d`,
  fusion accents `a`/`b`).
- **Guarantee pass**: sparse categories (e.g. the two-colour
  checkerboard, the 4-quarter pinwheel) cannot naturally reach every
  colour of a large palette. Any colour not yet drawn is added as a
  small disc in a row along the bottom of the inner field, ringed in the
  ground colour — the same accent language as the original fusion
  dot/disc. Ground is always visible (margin outside the clip) and ink
  always visible (frame).
- No non-palette colours anywhere; this engine has no alpha/grain
  blending to document. Duplicate palette entries are deduped
  (case-insensitive); `coloursUsed` returns the unique palette colours
  actually drawn, in supplied order.

Identity flag (honest): ground selection by luminance extreme can invert
a palette whose authored ground was a mid/saturated colour (e.g. some
Vibrant Neon or pastel sets become dark-ground with light ink, or
light-ground). Category geometry, frame, fusion accents and rhythm are
unchanged.

## Traits (exactly 4, all real)

| Trait | Value |
|---|---|
| Category | The drawn category name (one of the original 32); also returned as `pattern` |
| Palette | `options.paletteName` |
| Fusion | Which original fusion accent was drawn: 0 = "Orbit Dot", 1 = "Baseline Rules", 2 = "Corner Disc" (names added by the adapter to describe the unnamed original accents; the drawn element is the original one) |
| Radius | `R` as % of the inner field's short edge, rounded (original range 23–35%) |

## Aspect-ratio handling

Fills the full `width × height` at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7
(and any other ratio) with no distortion or cropping of the composition:

- Frame insets and inner-field margin scale with the short edge
  (original 42/400 margin, 14/400 and 21/400 frame insets), so the
  framed-poster identity holds at every ratio; the inner field itself
  fills the remaining width × height.
- Stroke widths and radial-motif sizes scale with
  `s = min(W/316, H/416)` (original inner field 316×416), so circles,
  discs, arches, rosettes, targets and nested squares stay undistorted;
  centred radial motifs sit in the field like the original poster
  centrepiece.
- Spreading motifs use field fractions: ribbons/S-waves span the height
  with x-spacing as a width fraction, waves/bars span the width, elbows
  and capsules spread by width/height fractions, dumbbell/disc/dot rows
  spread horizontally with undistorted radii.
- Counts adapt: grid/tile/mosaic/checkerboard/tessellation columns and
  rows scale with the square root of the aspect change relative to the
  original 316×416 field (cells keep roughly original proportions);
  wave/bar row counts grow for taller-than-original fields; crosshatch
  line counts adapt per axis at original spacing. Cell-sized elements
  (half-discs, semicircles, checker circles, tessellation ellipses)
  size from the adapted cell.
- Original quirks preserved: pinstripe lines extend past the disc onto
  the ground, elbow/diamond/vesica motifs clip at the inner field edge,
  fusion accents sit at fixed field fractions.

## Verification

- `node --check` passes; no `Math.random`, no `document`/DOM in module.
- Stub-canvas harness (records fill/stroke colours and all path ops,
  supports `ellipse`/`bezierCurveTo`/`roundRect`/`clip`/transforms):
  all 7 ratios (long edge 512) × 2 palettes (2-colour duo, 6-colour)
  × 2 seeds, plus an 800-render sweep at 410×512 and 512×288 with both
  palettes — 828 renders total, 0 failures: non-blank op logs, same seed
  identical op hash and identical return value, different seeds differ,
  every unique palette colour present in recorded fills/strokes, no
  non-palette colours, exactly 4 traits with Palette =
  `options.paletteName`, `coloursUsed` = all unique palette colours.
  All 32 categories were exercised across the sweep. Null-palette
  fallback also exercised (Atelier, all 6 colours used).
- Not verified: real browser rendering/pixels (no headless browser in
  this environment); visual check of the guarantee-disc row and of
  landscape centred motifs still owed in a browser.
