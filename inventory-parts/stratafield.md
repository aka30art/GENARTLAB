# STRATAFIELD (`stratafield`) — original stratified-landform engine

Designed in-house 6 Dec 2026. Module: `js/engines/stratafield.js`,
display name "STRATAFIELD". This fragment and the engine module are
the whole delivery; wiring the `<script>` tag into `index.html` and
the README/INVENTORY rows is a separate integration step.

## Concept

An invented terrain read as a flat colour plate. A seeded analytic
heightfield — five layered directional sine waves plus one landform
feature — is sliced into eleven elevation bands, then worked over
with thousands of short directional strokes following the contour
tangent of the terrain, with sparse contour lines at three thresholds
on top and a quiet inset plate border. Hierarchy: landform silhouette
in the bands, stroke texture as the middle register, contour lines as
the detail. Strokes thin out on flat, low ground, so calm areas of
the plate stay quiet against the worked slopes.

## Families (4; ids for the test harness in brackets)

1. **Ridge** (`ridge`) — a bent main ridge (seeded direction, bend and
   width) with a parallel secondary ridge on a seeded side, falling
   away gently to the edges.
2. **Basin** (`basin`) — an elliptical rimmed depression: sunken
   centre, raised rim ring.
3. **Delta** (`delta`) — a fan of 4–5 carved channels with levee
   banks spreading from an off-frame apex on a seeded side, over a
   sloping fan surface.
4. **Eclipse** (`eclipse`, rare, ~6% of unforced renders) — radial
   crater: raised rim ring, sunken centre, outer apron and an offset
   crescent bite.

Continuous seeded variation: wave directions/frequencies/phases,
light direction, feature geometry, strata rotation, Frequency and
Zoom (below).

## Palette roles

No hardcoded colours. The five palette colours are ordered by
luminance and cycled through the eleven elevation bands with a seeded
rotation, so adjacent strata always differ and every colour owns at
least two bands. Bands are **equal-area by construction**: thresholds
are quantiles of the sampled heightfield, so each band covers about
1/11 of the frame and every colour covers a substantial share (two or
three bands) in every render, whatever the terrain. Strokes take the
colour of a neighbouring stratum — one step up the sequence on the
lit side of a slope, one step down on the shadow side (seeded light
direction), occasionally two steps — so the texture always reads
against its own band. Contour lines and the plate border use the
darkest colour at reduced alpha. Flat, hard-edged colour; alpha is
used solely for stroke/contour layering over the bands.

## Aspect handling

Terrain coordinates are measured in short-edge units from the frame
centre, so the landform is never stretched or cropped: a wider frame
reveals more terrain to the sides, a taller frame more above and
below. The band grid (80 rows, columns following aspect) and the
stroke field (area-normalised target, ~4,600 positions before
thinning) keep op counts bounded at every ratio: 1:1, 16:9, 9:16,
4:3, 3:4, 7:5, 5:7.

## Traits (exactly 4, real)

Terrain (family name), Palette, Frequency (Low/Standard/High — the
actual driver of wave frequency and stroke density), Zoom
(Close/Standard/Far — the actual terrain scale driver: Close shows a
smaller extent of terrain larger, Far a wider extent).

## Originality

STRATAFIELD is an original system designed for GENARTLAB. It takes
only general principles that are common property in generative art —
a seed as a coordinate in a parameter space, terrain elevation mapped
to colour, many small strokes accumulating into a landform, and zoom /
frequency / chromaticity as named traits. The heightfield, landform
families, equal-area band construction, stroke and light logic,
palette roles and trait definitions are its own; it does not copy,
trace or adapt any existing collection's algorithm, composition,
palette or output.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no browser render check): every family
forced via `options.forcePattern` × 3 palettes × 3 ratios (1:1, 16:9,
9:16) × 2 seeds, each rendered same-seed twice and different-seed
once — part of 144 configurations across both new engines, 0
failures: same seed reproduces identical op-log hash, different seeds
differ, exactly 4 traits (Terrain/Palette/Frequency/Zoom),
`coloursUsed` echoes the palette, every palette colour recorded in
fills/strokes, and no colour under 5% of frame area in band fills
(equal-area bands put each colour near 18–27%). Max recorded ops
~16.5k in that sweep (bands + strokes + contour segments), bounded
and area-normalised. 600-seed unforced sweep: Ridge 184, Basin 185,
Delta 190, Eclipse 41 (~6.8%); all colours used every time; all
Frequency and Zoom values occur. `node --check` passes; seeded rng
only, no DOM/offscreen/ImageData use. Not verified: real-browser
pixel rendering / visual check that each terrain reads as intended,
and shell integration (script tag not added, per task scope).
