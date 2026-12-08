# DIAMOND NEST (`diamondnest`) — original tessellated nested-outline engine

Module: `js/engines/diamondnest.js`, display name "DIAMOND NEST".
Added 8 Dec 2026 from the user's nested-diamonds reference image
(local only, not pushed — push awaits user go-ahead).

## Concept

The frame is tiled edge-to-edge by cells of varied size — a
variable-width/height grid extended half a cell past every frame edge
so edge cells are cut by the frame, as in the reference, with random
adjacent merges making some cells span two grid units. Every cell
holds a set of concentric outlines of its own shape, evenly spaced
from the cell edge down to a tiny core, so neighbouring cells'
outermost rings touch and the whole frame reads as one tessellation.
The diamond-shaped corner voids where four cells meet hold small
interstitial nested diamond sets, as in the reference — the frame
fills edge to edge instead of showing bare ground at every grid
intersection. One or two large cells are drawn entirely in the
primary accent (the reference's red cell), one more cell in a
secondary accent, some cells carry a solid secondary-accent core, and
a few individual rings take accent colours.

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **Diamonds** (`diamonds`) — every cell a tall diamond.
2. **Triangles** (`triangles`) — every cell a triangle, point
   direction alternating by grid position.
3. **Hexagons** (`hexagons`) — every cell a flat-top hexagon
   (diamond with top/bottom points cut flat).
4. **Mixed** (`mixed`) — diamonds, triangles and hexagons mixed per
   cell, seeded.

Continuous seeded variation: cell size, column/row widths, merges,
diamond rotation (wide diamonds), per-cell ring counts from cell
size, accent-cell choice, core cells, accent rings, interstitial
nest sizes/ring counts. Cells capped by the grid (about 6-19 per
render), at most 12 rings per cell plus 3-5 rings per interstitial
nest.

## Palette roles

Darkest colour = ground fill (the reference's dark ground); lightest
colour draws the outlines (the reference's cream); the other three
colours are accents ordered by saturation (most saturated first):
the primary accent fills one or two whole accent cells, the second
accent fills one cell plus some rings, the third accent fills solid
cores and some rings. Accent cells/cores are chosen explicitly
(never by chance alone), and cores are drawn only in cells whose
centre is inside the frame, so every colour appears visibly in every
render. The reference look (dark ground, cream outlines, red accent
cell) stays dominant.

## Aspect handling

Cell size comes from the short edge, column/row counts adapt per
axis, cell shapes are drawn from each cell's own width/height (rx
from cell width, ry from cell height), so landscape and portrait
both fill the frame with no stretching or cropping; no circles are
used. Draw ops are count-bounded (see Families).

## Traits (exactly 4, real)

Pattern (family name), Palette, Cells (cells actually drawn), Rings
(outline rings actually drawn, cells + interstitial nests).

## Originality

Original system designed for GENARTLAB. This is a FULL standalone
engine, deeper than the Genesis pattern "Nested Diamonds" (a uniform
grid of identical diamond cells with uniform ring counts, one accent
cell and a disc overlay): variable cell sizes with merges, four cell
geometries with rotation, per-cell ring counts from cell size,
multiple accent cells, solid accent cores, accent rings, interstitial
nests, and edge-cut cells. The reference supplied only the visual
idea (concentric diamond/triangle outlines, tessellation, one red
cell); the tiling, geometries, families, interstitial nests and
accent system are this engine's own.

## Verification

Real node-canvas PNG renders (scripts in /tmp/canvas-test:
harness.js, visual.js, ratios.js) read visually, plus a pixel-level
harness (blend-aware colour check, not op logs): every family forced
x 3 palettes (NHL Toronto Maple Leafs, Abyssal Kelp Cathedral, Candy
Bubblegum Frequency) x 3 ratios (1:1, 16:9, 9:16) x 2 seeds, each
rendered twice plus different-seed — non-blank, same seed reproduces
byte-identical PNG, different seeds differ, all 5 palette colours
used, exactly 4 traits; 1,000-seed distribution sweep across all 282
palettes (cycled): Diamonds 235 / Triangles 253 / Hexagons 243 /
Mixed 269, 0 colour misses; 7-ratio sweep (all 7 ratios x all 4
families): 168 checks, 0 failures. 4K 1:1 render ~0.1-0.2s.
Total harness checks 1,378 + 168, 0 failures. `node --check`
passes; no `Math.random`, DOM, offscreen canvas, ImageData or
gradients.

Visual read (13 PNGs across families/palettes/ratios): reads as the
reference at thumbnail size — edge-to-edge nested outline
tessellation, cream lines on dark, accent cell(s), solid cores. Three
fixes found during verification: an early version left too much bare
ground between cells (cells enlarged, outer rings now touch cell
edges); a 1-in-1000 colour miss traced to a core drawn in a cell
whose centre sat off-canvas (cores now only in cells centred inside
the frame); interstitial nests crossed merged cells' rings (nests
now skipped where a merged cell touches the intersection).

Not verified: real-browser pixel rendering / visual read.
