# VELUM (`velum`): luminous translucent kinetic gradient engine (13 Dec 2026)

File: `js/engines/velum.js` · Registered id `velum`, name `VELUM` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 2 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Rotations, Spinner, Spirala, Rings, Segment II, 015, 030,
Cosmic Flower, Gradience, Strokes, Horizons, Coins, Spiral 013, offset
discs). It uses their principles and visual language only. No artwork, name
or trade dress is copied.

## Concept

Where KAPSULA is flat-colour screenprint geometry, VELUM is optical silk:

- crisp-edged geometric veils (sheets, shells, racetrack loops, ribbon rings,
  arc bands, domes, discs, blades) are layered 18–60 deep;
- every veil is filled with a smooth multi-stop linear, radial or conical
  gradient, sampled continuously (smoothstep) from the palette's hue-ordered
  spectrum, so colours walk through the whole palette;
- overlapping alpha (source-over on paper, `screen` on obsidian) builds
  optical depth, glowing cores and velvety transitions while every silhouette
  stays razor sharp (hairline rim highlights, ground-colour channels);
- no blur filters and no text.

- **Ground:** `Paper Veil` is the lightest palette colour (70%);
  `Obsidian Veil` is the darkest (30%). Both get a faint tonal radial wash.
- **Registration key:** tiny square swatches of every palette colour on a
  ground pad with a hairline rule, in the bottom-right margin.
- **Archival grain:** mono ±2 levels (256² tile). Every palette colour stays
  present in the pixels at distance ≤ 10.

## Families (8, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Rotation Veil [rotation-veil] | Rotations / Spinner | 24–42 rounded sheets or ellipses fanned through a 95–230° sweep around one pivot or a twin counter-rotating vortex. Spectral linear gradients along each sheet, sine-weighted alpha, hairline rims. |
| Chromatic Spirala [chromatic-spirala] | Spirala / Spiral 013 | Circle or oval silhouette (clipped) holding 28–50 eccentrically nested shells whose offsets rotate 0.8–2.3 turns. Each shell walks along the spectrum; rim highlights, specular glaze, soft halo. |
| Stadium Prism [stadium-prism] | Segment II / 015 / 030 | 5–9 concentric racetrack bands with ground hairline channels, each a conic gradient whose phase shifts band to band. Iridescent (spectrum) or Chrome (light/dark alternation), chrome glaze, cast shadow, tonal core. |
| Slinky Rings [slinky-rings] | Rings | 14–28 tilted elliptical ribbon rings on a helix wave (stacked along the long axis). Back halves drawn first, front halves on top, translucent spectral strokes, rim highlights. |
| Stepped Strokes [stepped-strokes] | Strokes / Gradience | 5–9 concentric arc bands meandering through 1–3 half-turns (U / S curves) and running out as straight legs to the canvas edge, over 7–14 stepped gradient columns (ramp or ziggurat). Conic silk on arcs, linear fades on legs. |
| Horizon Mirrors [horizon-mirrors] | 015 / Horizons | Either 1–2 pairs of mirrored translucent nested domes on a glowing razor horizon line (sky / water washes), or a lattice of nested radial-gradient spheres with conic star-spandrel diamonds at the grid vertices. |
| Conical Coins [conical-coins] | Coins | 3–6 overlapping discs on a diagonal: true `createConicGradient` sheen (Brushed metal or Iridescent), batched micro-groove rings, bevelled rim, conic hub, centre hole, cast shadow. |
| Offset Echoes [offset-echoes] | Offset discs / Cosmic Flower | Split field (straight or diagonal) with either two discs echoing 9–16 times along opposing vectors at stepped opacity, or 12–24 curved blades sweeping 70–160° from a pivot. |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Veil` / `Obsidian Veil`
- **Optics:** real seeded parameters, e.g. `36 Layers · 140° Sweep · Twin Vortex`,
  `42 Shells · 1.5 Turns`, `7 Bands · Iridescent`, `21 Rings · Helix 1.2`,
  `6 Bands · 2 Turns · 9 Steps`, `4 Domes · 10 Shells`, `5×7 Lattice · 4 Spheres`,
  `5 Coins · Brushed Sheen`, `12 Echoes · Split Field`, `18 Blades · 120° Sweep`.

## Verification (`node tools/velum-check.js --sheet velum-sheet.png`, headless Chrome)

- All 28 engines generate through the shell with 0 page or console errors.
- 8 families × 7 aspect ratios × 3 palettes + 200 random renders (368 in
  total) pass every check: 0 unpainted pixels; 4 traits with a valid Ground
  value; exact determinism; every palette colour present at distance ≤ 10;
  forcePattern reflected in the Family trait.
- 4K renders take 135–725 ms (limit 1.5 s).
- `node tools/family-export-check.js` (now 28 engines, 230 families) passes;
  "One per family" for VELUM exports 8 PNGs = 8 families, each in a different palette.

## 12-family minimum (13 Dec 2026)

Silk Pleats [silk-pleats], Cosmic Lotus [cosmic-lotus], Silk Dunes [silk-dunes], Torus Veil [torus-veil] — same gradient sampler (ramp/addStops over the hue-ordered glow list), alpha layering (screen on Obsidian Veil), registration key and archival grain. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern).
