# SUBDIVISION (`subdivision`) — original recursive-partition engine

Designed in-house 6 Dec 2026. Module: `js/engines/subdivision.js`,
display name "SUBDIVISION". This fragment and the engine module are
the whole delivery; wiring the `<script>` tag into `index.html` and
the README/INVENTORY rows is a separate integration step.

## Concept

A frame is partitioned into sections by recursive guillotine splits;
each section holds a grid of cells; one seeded sub-partition motif
(itself a recursive guillotine split of the unit cell) is repeated in
every cell of a section, varying per section; and each motif
rectangle is drawn as a flat tile or a raised oblique block — top
face offset up and away from a seeded light direction, front and
side faces in flat shaded variants of the block colour. Hierarchy:
frame and ground, section partition, cell grid, motif, block shading.
Gutters between sections/cells/motif rectangles, occasional void
cells and an occasional drawn double frame supply the negative space.

## Layouts (4; ids for the test harness in brackets)

1. **Order** (`order`) — 1–3 large sections, large cells, calm
   repetition of few motifs.
2. **Balance** (`balance`) — 5–9 sections, medium cells.
3. **Chaos** (`chaos`) — 12–20 small sections, small cells, the motif
   changes from section to section across the field.
4. **Tower** (`tower`, rare, ~7% of unforced renders) — the blocks
   stack into a stepped mass: a footprint grid whose column height
   steps down by ring distance from a seeded peak, 5–7 height levels,
   the repeated motif carried on the top faces, headroom reserved so
   the peak never leaves the frame.

Scenes: **Flat** (tiles, with occasional inner detail tile) or
**Relief** (raised blocks) for the partition layouts, seeded per
render; Tower is its own scene. Colouring strategy is also seeded
per render: **Cluster** (colour by motif position, identical in
every cell of a section), **Lead** (one lead colour dominates, the
other four cycle through), **Scatter** (colours drawn from a shuffled
bag holding every colour), **Mono** (one colour per section, cycling
round the palette, with the largest motif rectangle as an accent
cycling through the other four colours across cells).

## Palette roles

No hardcoded colours. The ground/gutter colour is the lightest or
darkest palette colour (seeded); block top faces use the full
palette under the colouring strategy; face shading mixes the block
colour towards the darkest colour (front face) and towards the
lightest or darkest (side face, by light direction); the drawn frame
uses the colour opposite the ground. All five colours are guaranteed
substantially in every render by construction: Cluster motifs hold
5–7 rectangles coloured round the palette so every cell carries every
colour; Lead cycles its four non-lead colours; Scatter's bag holds
every colour twice; Mono cycles its accent through the other four
colours and its section colour round the palette (grids are kept to
at least six cells so the cycle completes); Tower colours by height
level across at least five levels. Flat, hard-edged colour only.

## Aspect handling

The partition adapts to the frame: splits favour the longer axis,
cell grids follow each section's own aspect (cell target size scales
from the short edge), block offsets scale from the short edge and are
clamped inside the frame, and the Tower footprint grows along the
longer axis. Nothing is stretched or cropped; the field fills the
frame at every ratio: 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7. Op
counts are bounded by the short-edge cell target (worst case Chaos /
Relief), independent of pixel size.

## Traits (exactly 4, real)

Layout (family name), Palette, Depth (the actual section count drawn
— "1 section" to "20 sections" — or the actual height levels for
Tower, "5 levels" to "7 levels"), Scene (Flat/Relief/Tower, the
actual rendering mode).

## Originality

SUBDIVISION is an original system designed for GENARTLAB. It takes
only general principles that are common property in generative art —
rectangle partitioning, section grids, a motif repeated per cell,
repetition versus chaos, raised isometric-style blocks, and named
colouring strategies. The partition rules, motif construction,
layout families, colouring strategies, palette roles and trait
definitions are its own; it does not copy, trace or adapt any
existing collection's algorithm, composition, palette or output.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no browser render check): every layout
forced via `options.forcePattern` × 3 palettes × 3 ratios (1:1,
16:9, 9:16) × 2 seeds, each rendered same-seed twice and
different-seed once — part of 144 configurations across both new
engines, 0 failures: same seed reproduces identical op-log hash,
different seeds differ, exactly 4 traits (Layout/Palette/Depth/
Scene), `coloursUsed` echoes the palette, every palette colour
recorded in fills/strokes. Max recorded ops ~13.1k in that sweep
(Chaos/Relief worst case), bounded. 600-seed unforced sweep: Order
183, Balance 182, Chaos 189, Tower 46 (~7.7%); all colours used every
time; Depth observed 1–20 sections and 5–7 levels; all three Scenes
occur. `node --check` passes; seeded rng only, no
DOM/offscreen/ImageData use. Not verified: real-browser pixel
rendering / visual check that each layout reads as intended, and
shell integration (script tag not added, per task scope).


## Families added 13 Dec 2026 (12-family minimum, batch 8)

Now 12 families. The original four keep their exact code paths and rng order.

- Golden Whirl [whirl]: squares peeled off the field in a rotating spiral.
- Modular [modular]: an even grid of sections that all share one motif.
- Bands [bands]: full-width (or full-height) strata of varied depth.
- Pinwheel [pinwheel]: a central section with four pieces turning round it (pieces sometimes split).
- Quadtree [quadtree]: quadrants refined recursively toward a seeded focus point.
- Mirror [mirror]: a guillotine partition of the left half, its blocks and motifs reflected across the axis.
- Masonry [masonry]: rows of bricks in running bond.
- Concentric [concentric]: nested rectangular rings of strips around a core.
New layouts use wider section gutters (S x 0.016) so the partition reads. Unforced pool: Tower stays ~7%, the other 11 share the rest.
