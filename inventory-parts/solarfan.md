# SOLAR FAN (`solarfan`) — two-fan line system with a hero disc

Module: `js/engines/solarfan.js`, display name "SOLAR FAN". Added
8 Dec 2026 from the user's reference image (thin cream lines
fanning from opposite corners of a square frame, every line kinking
along a diagonal band, a big solid red disc over the field with the
lines redrawn across it in a kinked path). Local only, not pushed —
push awaits user go-ahead.

## Concept

Two fans of thin lines radiate from two origins on the frame
(opposite corners in the reference) toward the far edges. Every
line is a polyline: origin → kink point → target. The kink points
sit on one seeded diagonal bend band shared by both fans, so the
whole field reads as nested bent frames, exactly like the
reference. A hero disc sits over the field: lines that would pass
under it are occluded, lines near it have their kink pushed around
its rim, and lines that cross it are redrawn across the disc itself
in a kinked path (entry → offset kink → exit), in the lightest
colour (every 9th in the second secondary accent). A thin ring
circles the hero disc, a small echo disc sits near it (kept clear
of both fan origins), and corner ticks mark the frame — the
secondary accents live there and in a sparse set of accent fan
lines, so all five palette colours are visibly present in every
render while the lightest lines + accent disc still dominate, as
in the reference.

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **Diagonal** (`diagonal`) — fans from two opposite corners of
   the frame (the reference geometry).
2. **Edge** (`edge`) — fans from the midpoints of two opposite
   edges.
3. **Corner Pair** (`cornerpair`) — fans from two adjacent corners,
   both fanning across the same field.
4. **Sweep** (`sweep`) — opposite-corner fans whose lines bow as
   smooth quadratic curves through the kink point instead of
   kinking.

Continuous seeded variation: which diagonal / which edge pair /
which corner pair, hero disc centre (central band) and radius
(13–19% of the short edge, 26–38% diameter), echo disc size and
position, bend-band position/deflection (smooth sine variation
along each fan, one shared band), line counts 52–76, accent-line
rate every 7th–9th line.

## Palette roles

Darkest colour = ground fill (the reference's dark ground);
lightest colour = the fan lines (the reference's cream); the most
vivid of the remaining three (vivid = 0.6 × saturation +
0.4 × luminance) is the hero disc (the reference's red); the other
two are secondary accents, sorted dim-to-bright — the dimmer is
the echo disc + accent fan lines, the brighter is the disc ring +
corner ticks. All five palette colours are used in every render:
ground as fill, cream as fan lines, accent as hero disc, echo disc
and accent lines, ring and ticks. When no palette is supplied, a
reference-like fallback (dark olive ground, red disc, cream lines)
is used.

## Aspect handling

The fan frame is inset from the canvas edges and its
origins/targets are computed from W and H separately, so landscape
and portrait both fill the frame with no stretching or cropping;
the hero disc is a true circle (one radius in both axes). Kink
points are clamped inside the frame, and Sweep curve control
points are clamped inside the frame so the whole curve stays in.
Draw ops are count-bounded (at most 2 × 38 fan lines, each a
2-segment polyline plus at most one across-disc redraw): max 400
ops at 4096 (≤154 ms).

## Traits (exactly 4, real)

Fan (family name), Palette, Disc % (hero disc diameter / short
edge, actual), Lines (fan lines actually drawn).

## Originality

A full standalone engine. The Genesis engine's "Sun Disc Lines"
pattern is a single tiled pattern inside a 24-pattern system (two
corner rays with a mid-point bend, disc overlay redrawn in
background colour); SOLAR FAN is a deeper dedicated system — four
fan geometries, a seeded bend band shared by both fans with
per-line smooth deflection, true disc occlusion with rim
deflection and kinked across-disc redraws, a hero disc ring, an
echo disc and corner ticks, and its own palette-role grammar. No
geometry is shared with it.

## Verification

Real node-canvas PNG renders (scripts in /tmp/canvas-test:
verify-new.js, opcount-new.js) read visually, not stub counts:
every family forced × 3 palettes (NHL Toronto Maple Leafs, Abyssal
Kelp Cathedral, Candy Bubblegum Frequency) × 3 ratios (1:1, 16:9,
9:16) × 2 seeds, each twice plus different-seed — 1,584 checks
across both new engines, 0 failures: non-blank, same seed
reproduces byte-identical PNG, different seeds differ, all 5
palette colours present in pixels (antialias-aware check: pixels
lying on the ground→colour blend segment), exactly 4 traits.
1,000-seed distribution sweep across all 282 palettes (cycled):
Diagonal 256 / Edge 264 / Corner Pair 253 / Sweep 227, 0 colour
misses, 0 trait misses. `node --check` passes; no `Math.random`,
DOM, offscreen canvas, gradients or `ImageData`.

Visual verdict vs reference: the Diagonal family at thumbnail size
reads as the reference — thin cream lines fanning from opposite
corners of a square frame, kinking along one diagonal band, a big
solid accent disc over the field with kinked lines redrawn across
it, ring + echo disc + corner ticks carrying the secondary accents.
Fixes found during the visual read: (1) per-line random kinks made
a messy web — kinks now vary smoothly along each fan on one band
shared by both fans; (2) the first disc (15–26% radius) swallowed
the fan with too many crossing lines — shrunk to 13–19% radius;
(3) the echo disc landed on a fan origin — now kept ≥0.30 × short
edge from both origins; (4) Sweep curves bulged outside the frame
— control points now clamped inside the frame.


## Families added 13 Dec 2026 (12-family minimum, batch 8)

Now 12 families. The original four keep their exact code paths and rng order.

- Corona [corona]: one fan radiating from behind the hero disc to the whole frame perimeter, rays kinked on a ring band (a twisting sunburst); every third ray redrawn across the disc as a bent spoke.
- Zenith [zenith]: a single fan rising from the bottom (or top) edge midpoint onto the other three edges, the hero disc on its axis like a sun over a horizon.
- Stepped Frames [stepped]: opposite-corner fans whose lines jog out on one band and back on a second, reading as offset nested frames.
- Chamfer Frames [chamfer]: opposite-corner fans that run diagonally to an elbow then turn exactly horizontal/vertical into the edge, a woven lattice of chamfered L-frames.
- Lightning [lightning]: adjacent-corner fans zigzagging through three alternating kinks.
- Pinwheel [pinwheel]: four corner fans, each opening onto the next edge round the frame, all bending the same way about a centred disc.
- Envelope [envelope]: string art in two opposite corners; kinked straight threads trace two curved envelopes meeting in a lens.
- Twin Suns [twin]: fans from the short-edge midpoints crossing two staggered discs (hero disc + a second disc in the brighter accent with a quiet ring), redrawn across both.
