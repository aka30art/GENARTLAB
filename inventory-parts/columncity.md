# COLUMN CITY (`columncity`) — original isometric column-field engine

Module: `js/engines/columncity.js`, display name "COLUMN CITY". Added
8 Dec 2026 from the user's isometric-columns reference image (local
only, not pushed — push awaits user go-ahead).

## Concept

A full isometric city, not a single row. Columns sit on a jittered 2D
grid in back-to-front rows; each column is a real 3D box — a filled
diamond top, thin vertical edges dropping to a per-row ground line,
and on half the columns a centre edge from the diamond's bottom
vertex. Column heights come from a smooth low-frequency value-noise
field, so heights cluster into districts and skylines instead of
scattering randomly. Towers (taller, wider), small-top columns and
thin antenna pins (a single vertical with a tiny diamond, sometimes
mid-line) fill out the field. Sparse filled accent diamonds sit on
some tops, float mid-column, and ride the pins; a few columns get
accent verticals and a few get a small ground diamond at their base.
Columns near the frame edge may be half-clipped, as in the reference.

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **Skyline** (`skyline`) — dense grid, tall varied towers, strong
   height-field contrast.
2. **Low Rise** (`lowrise`) — dense grid, short near-uniform heights,
   many small tops, pins above.
3. **Spires** (`spires`) — sparse grid, very tall thin columns and
   many antenna pins.
4. **Terraces** (`terraces`) — heights quantised into stepped terrace
   levels per district.

Continuous seeded variation: height-field values, per-column height
jitter, top sizes (including small tops and towers), vertical
extensions above some tops, mid-column accent diamonds, ground
diamonds, pin positions/heights/diamond sizes. Grid capped at
17 x 12 columns + 55 pins.

## Palette roles

Darkest colour = ground fill (the reference's dark ground); lightest
colour draws the lines and most tops (the reference's cream); the
other three colours are accents ordered by saturation (most saturated
first) and appear as filled accent diamonds (tops, mid-column, pins),
accent verticals and ground diamonds, via a shuffled bag whose first
tokens hold each accent exactly once, so every colour appears in
every render. The reference look (dark ground, cream lines/tops, red
and yellow accents) stays dominant.

## Aspect handling

Grid counts come from W and H separately (cols from W, rows from H,
one shared cell size from the short edge); heights are fractions of
frame height; top sizes come from the short edge so landscape and
portrait share proportions (capped at 0.46 x cell width); diamond
tops are 2:1 isometric (ry = rx * 0.5) in cell space, so landscape
and portrait both fill the frame with no stretching or cropping; no
circles are used. Draw ops are count-bounded (see Families).

## Traits (exactly 4, real)

Pattern (family name), Palette, Columns (box columns actually drawn),
Height % (mean column height as % of frame height).

## Originality

Original system designed for GENARTLAB. This is a FULL standalone
engine, deeper than the Genesis pattern "Isometric Columns" (a single
row of simple columns with verticals to a shared base and a disc
overlay): a 2D jittered grid with depth rows, a smooth height field,
four height-profile families, towers, pins, mid-column accents,
accent verticals and ground diamonds. The reference supplied only the
visual idea (diamond tops, thin verticals, accent diamonds, dark
ground); the grid, height field, families and accent system are this
engine's own.

## Verification

Real node-canvas PNG renders (scripts in /tmp/canvas-test:
harness.js, visual.js, ratios.js) read visually, plus a pixel-level
harness (blend-aware colour check, not op logs): every family forced
x 3 palettes (NHL Toronto Maple Leafs, Abyssal Kelp Cathedral, Candy
Bubblegum Frequency) x 3 ratios (1:1, 16:9, 9:16) x 2 seeds, each
rendered twice plus different-seed — non-blank, same seed reproduces
byte-identical PNG, different seeds differ, all 5 palette colours
used, exactly 4 traits; 1,000-seed distribution sweep across all 282
palettes (cycled): Skyline 228 / Low Rise 273 / Spires 254 /
Terraces 245, 0 colour misses; 7-ratio sweep (all 7 ratios x all 4
families): 168 checks, 0 failures. 4K 1:1 render ~0.1-0.2s.
Total harness checks 1,378 + 168, 0 failures. `node --check`
passes; no `Math.random`, DOM, offscreen canvas, ImageData or
gradients.

Visual read (13 PNGs across families/palettes/ratios): reads as the
reference at thumbnail size — dense vertical field, diamond tops at
varied heights, sparse accent diamonds, dark ground. Two fixes found
during the visual read: top sizes were based on cell width so
landscape diamonds ballooned (now based on the short edge), and Low
Rise tops clustered in the bottom third leaving the top empty (height
range raised, more pins above).

Not verified: real-browser pixel rendering / visual read.

### 12-family minimum upgrade — batch 7 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Summit [summit] — a gaussian peak district: columns climb to one seeded summit and fall away on every side
- Canyon [canyon] — a sinuous gorge runs through the city: a low floor between sheer column walls
- Ziggurat [ziggurat] — heights quantised into 5-6 concentric stepped levels around a seeded centre, near-exact grid
- Rolling Wave [wave] — a travelling sine skyline whose crests shift row by row, uniform tops per row
- Setback Towers [setback] — sparse art-deco wedding-cake towers: 2-4 stacked tiers on open diamond roof platforms, crown masts
- Colonnade [colonnade] — 5 exact rows of equal columns stepping up toward the back, each row carrying a continuous architrave and frieze line
- Caldera [caldera] — a ring of tall columns around a sunken crater floor
- Skybridges [skybridge] — tall towers linked by enclosed sloping skybridges with window mullions, some in accent

The 4 original height profiles are unchanged and byte-identical when forced.
