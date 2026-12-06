# Genesis (`genesis`)

- **Source:** the Genesis Engine space built earlier in this workspace
  (`~/workspace/ts-spaces/genesis-engine/index.html`, duplicate-proof
  version) — exact generator code recovered, not rebuilt.
- **Extracted:** `~/workspace/genesis-universal/js/engines/genesis.js`,
  display name "Genesis", `supportsExternalPalette: true`. Added to the
  shell 6 Dec 2026 at the user's request (14 engines total).

## Tech / identity
Canvas 2D. Seven pattern systems — Scales, Vortex, Pill Bars, Zigzag
Rings, Lens Columns, Triangles, Warped Grid. Framed artwork: one geometric
field fills the frame, a large disc re-colours the field elements inside
it. Flat, hard-edged, no gradients or texture. Parameters are continuous
(disc centre/size, phase, rotation, element scale) as in the
duplicate-proof original; density 10–22, disc 35–65% of the field.

## Shell vs engine
- **Engine (kept):** the 7 pattern draw functions, geometry helpers,
  colour-role builder, parameter ranges/formulas.
- **Shell (dropped):** palette sets/selector, seed/fingerprint registry
  (the universal shell supplies seeded rng + dedupe), Generate/export/
  batch/gallery UI, ZIP writer.

## Palette roles
Original Genesis rule: frame/background = lightest colour; field elements
cycle round-robin through ALL remaining colours in palette order; disc
elements cycle through the same colours with the start shifted by one, so
every colour appears in both zones and the disc reads as re-coloured
field. Grout outlines use the background colour. With no external palette,
fallback is the original reference DNA (cream `#D8CFA6`, near-black
`#22221E`, vermilion `#E8491D`); the shell always passes a palette.

## Aspect handling
Frame margin 4.5% of the short edge; field fills the remaining W×H rect.
Disc stays a true circle, diameter = Disc % of the SHORT field edge,
centre a fraction of each axis. Element size is set from short
edge/density; counts adapt per axis (Scales/Vortex rows+columns, Pill
columns+segments, Lens decay across full width, Triangles/Warped cell
counts per axis, Zigzag rings to the farthest corner). No stretching or
cropping.

## Traits
Pattern, Palette, Density, Disc % — the user's original Genesis trait
categories, all real values (pattern drawn, density used, disc diameter
as % of short field edge).

## Verification
Stub-canvas harness 6 Dec 2026: Genesis × 3 palettes (Abyssal Bloom,
NHL Teams, Candy Static) × 7 ratios × 2 seeds, each twice (84 runs) —
non-blank, same seed reproduces identical op-log hash, different seeds
differ, all palette colours recorded, exactly 4 traits; 200-seed coverage
sweep produced all 7 patterns with all colours used every time.

## Expansion — optical illusions (6 Dec 2026)

User: "Could you somehow expand Genesis engine in our app? Seems bit
repetitive for now. The art works on a way of optic illusions kind of."

19 patterns total, uniform pool weighting. Original 7 kept recognisable:
Scales, Vortex, Pill Bars, Zigzag Rings, Lens Columns, Triangles, Warped
Grid. New illusion families, each a generative field redrawn inside the
disc with the shifted colour cycle + phase offset:

| Pattern | Illusion | Variation axes |
|---|---|---|
| Café Wall | offset bricks, straight rows look slanted | brick width/offset/mortar (warp), corner variant square/soft/pill |
| Hermann Grid | scintillating dots at street intersections | street width/dot size (warp), dot/ring/diamond variant |
| Fraser Spiral | concentric twisted arcs read as false spiral | segment tilt (warp), twist direction, segment length variant |
| Peripheral Drift | segmented ring clusters seem to move | segment count/rotation step (warp), 2–4 rings variant |
| Moiré | interference | offset/angle (warp), rings/gratings/ring+grating variant |
| Hering Lines | radiating lines bow straight bars | ray count/bar spacing (warp), bar orientation variant |
| Zöllner Lines | hatched parallels look tilted | hatch angle/length (warp), hatch-side variant |
| Ebbinghaus | equal centres, different neighbour sizes | size ratio (warp), neighbour count variant |
| Ponzo | equal bars, converging lines | spread/bar length (warp), orientation variant |
| Orbison Checker | checker over rays looks warped | square tilt (warp), square/diamond/rounded variant |
| Kanizsa Contour | pac-man inducers imply unseen shapes | wedge angle (warp), centre-dot/rotated variant |
| Pinna Rings | tilted ring cells counter-rotate | tilt (warp), rectangle/diamond/circle variant |

Global seeded variation axes on all 19 patterns: warp 0–1 (illusion
strength; also scales Scales twist, Vortex spin, Lens decay, Warped Grid
swirl), twist direction ±1, colour-cycle inversion (field/disc cycles
reversed), shape variant 0–2, plus original continuous phase/rotation/
scale/disc centre+size. Traits unchanged: Pattern, Palette, Density,
Disc %. Aspect: counts adapt per axis, disc a true circle, no stretching.
All palette colours cycle through every element in both zones. No
offscreen canvases or ImageData (download memory fix not regressed);
4K op counts bounded (max ~24k, Peripheral Drift).

Verification (6 Dec 2026): all 19 patterns forced (`options.forcePattern`,
test-only, shell never sets it) × 2 palettes × 3 ratios (1:1/16:9/9:16)
× 2 seeds, each twice (228 runs) — 0 failures. 2,000-seed sweep: each
pattern 86–125 occurrences, all colours used every time. Registry
11/282, other-engine regression pass, dedupe 1M/0. No real-browser
pixel render check.

## Expansion — reference-image patterns (6 Dec 2026, local only, not pushed)

User supplied five reference images. 24 patterns total (uniform pool).
New patterns, each a generative field redrawn inside the disc with the
shifted colour cycle + phase offset, all palette colours cycling in
both zones:

| Pattern | Reference image | Variation axes |
|---|---|---|
| Eclipse Discs | grid of black discs, red offset crescents, fully-red central block | crescent sweep angle (warp), block size/position (phase), disc scale |
| Nested Diamonds | tiled concentric diamond outlines, one red diamond | ring count/spacing (variant/warp), accent cell position (phase) |
| Isometric Columns | cream diamond tops, thin verticals, few red/yellow tops | top heights (seeded), top size, accent-diamond frequency (warp) |
| Sun Disc Lines | big red disc over bent perspective lines | sun radius (warp), corner diagonal (twistDir), bend offset (phase) |
| Chevron Lines | stacked red/cream chevrons, pointed silhouette | apex drift (warp), length profile, parallels per row (variant) |

Traits unchanged: Pattern, Palette, Density, Disc %. Aspect: counts
adapt per axis, disc a true circle, no stretching. No offscreens or
ImageData; 4K op counts bounded (max ~2.8k at test sizes).

Verification (6 Dec 2026, local): all 5 new patterns forced × 3
palettes × 3 ratios × 2 seeds, each twice plus different-seed —
part of a 5,027-check sweep, 0 failures. 1,000-seed distribution:
all 24 patterns occur 27–53 times each, 0 colour misses across all
282 palettes (cycled). Push pending user go-ahead.
