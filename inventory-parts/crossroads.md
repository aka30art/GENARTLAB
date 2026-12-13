# CROSSROADS (`crossroads`) — original urban-intersection engine

Module: `js/engines/crossroads.js`, display name "CROSSROADS". An
original in-house engine designed 6 Dec 2026 at the user's request
(next engines themed on pipeline routes / highways / intersections;
"Yeah design them").

## Analysis: what the other engines already cover

- Module grids: GRIDS, RESONANCE, Generative Geometric Art, Grid
  Signal (technical sheet, signal bands, mark clusters), Finite
  Infinity (framed poster categories).
- Partition systems: SUBDIVISION (recursive sections, motif repeated
  per cell, raised blocks).
- Rule-bound arena: BLUELINE (rink with zones and formations) — removed 8 Dec 2026.
- Route network: MANIFOLD (this round — pipe tubes and hardware) — removed 8 Dec 2026.
- Layered interchange: FLYOVER (this round — stacked carriageways).

Free territory: a **flat city plan** — a street grid whose blocks are
the colour field, with intersections as the drawing's punctuation:
zebra crosswalks, signal heads, one-way arrows, diagonal avenues and
true-circle roundabouts. No existing engine builds a street network
with blocks, buildings and intersection symbology. CROSSROADS does
not duplicate Grid Signal (a technical sheet of bands and marks, no
streets or blocks), SUBDIVISION (partitions with a repeated motif,
no street network or signals), or FLYOVER (stacked depth, no blocks
or city-plan reading).

## District families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Downtown Grid** (`grid`) — regular street grid, signals and
   crosswalks at seeded intersections.
2. **Diagonal Cut** (`diagonal`) — the grid cut by one or two wide
   diagonal avenues with dashed centre lines, producing triangular
   blocks.
3. **One-Way Maze** (`oneway`) — jittered grid, some streets removed,
   one-way chevrons on the street centre lines, 2–4 dead-end stubs
   ending in an accent cap.
4. **Roundabout** (`roundabout`) — one or two true-circle roundabouts
   (ink annulus, ground centre, dashed circle, accent island, 4–6
   radiating spoke streets) inside a grid frame.

Continuous seeded variation: street counts and spacing, jitter,
avenue angles, roundabout size and position, signal placement,
building density, block tint. Same family rarely repeats.

## Drawing system

Draw order is the plan: paper ground, then blocks (accent tints at
alpha with small solid accent buildings inside, occasional solid
accent plot), then streets as ink bands over the blocks, then
diagonal avenues and roundabouts, then intersection furniture —
zebra crosswalks (ground stripes on the ink street), signal heads
(ring + filled accent disc + ground hub) and one-way chevrons.
Street counts adapt per axis (more columns when wide, more rows
when tall); street width and roundabout radii scale from the short
edge.

## Palette roles

No hardcoded colours. The lightest colour is the paper ground
(city-plan identity, as in a printed plan); the darkest colour is
the street ink; the other three colours cycle through block tints,
buildings and signal heads via shuffled bags whose first tokens hold
each accent exactly once, so every accent appears in substantial
block area in every render. Flat colour + alpha tints of palette
colours only.

## Aspect handling

Street counts adapt per axis — more columns when wide, more rows
when tall — street width and roundabout radii scale from the short
edge, so blocks keep their proportions and roundabouts stay true
circles at every ratio. Nothing is stretched or cropped. Draw ops
are count-bounded (blocks capped at 12×12, buildings ≤ 3 per block,
markings capped), never pixel-scaled.

## Traits (exactly 4, real)

District (family name), Palette, Blocks (blocks actually drawn),
Signals (signal heads actually drawn).

## Originality

CROSSROADS is an original system designed for GENARTLAB. It takes
only general principles common in cartography and generative art —
street grids, diagonal avenues, roundabouts, one-way systems,
crosswalk and signal symbology. The plan-generation rules, families,
palette roles and traits are this engine's own; no existing
collection's algorithm, composition or output is copied.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no visual/browser render check): every
family forced × 3 palettes (NHL Teams Toronto Maple Leafs, Abyssal
Bloom Kelp Cathedral, Candy Static Bubblegum Frequency) × 3 ratios
(1:1, 16:9, 9:16) × 2 seeds, each rendered twice plus a
different-seed run — 0 failures: non-blank, same seed reproduces
identical op-log hash, different seeds differ, every palette colour
recorded in fill/stroke styles, exactly 4 traits
(District/Palette/Blocks/Signals). 1,000-seed unforced distribution
sweep across all 282 palettes (cycled): Downtown Grid 264, Diagonal
Cut 247, One-Way Maze 247, Roundabout 242; 0 colour misses. All 7
ratios forced per family (84 runs across the three new engines),
0 failures. Max ~0.8k ops at test sizes (bounded at 4K).
`node --check` passes; no `Math.random`, DOM, offscreen canvas or
`ImageData` in the file. Not verified: real-browser pixel rendering
/ visual check that each family reads as intended. Integration
(script tag, README/INVENTORY rows) is in this same change.

### 12-family minimum upgrade — batch 7 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Étoile Boulevards [etoile] — 8-12 boulevards radiate from a central place; ring roads cut annular-sector blocks
- Chamfered Eixample [eixample] — Cerdà grid of chamfered octagonal blocks with perimeter building bands, open courtyards, octagonal crossings and a diagonal avenue
- Ward Squares [savannah] — Oglethorpe wards: tythings of row houses, civic trust lots and a central green square with crossing paths
- Ring & Old Town [ringstrasse] — a crooked medieval core with a cathedral inside a tree-lined ring boulevard, the regular grid outside
- Grid Collision [collision] — two street grids at different bearings meet along a seam boulevard, leaving wedge blocks
- Cul-de-sac Suburb [suburb] — arterial superblocks each holding a looping crescent, dead-end bulbs and houses along both curbs
- River Bridges [river] — a river winds the long way through the grid between quays; cross streets bridge it, barges on the water
- Honeycomb [honeycomb] — hexagonal blocks with three-way Y junctions, occasional park hexes

The 4 original districts are unchanged and byte-identical when forced.
