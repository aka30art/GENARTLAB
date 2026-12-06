# FLYOVER (`flyover`) — original layered-highway-interchange engine

Module: `js/engines/flyover.js`, display name "FLYOVER". An original
in-house engine designed 6 Dec 2026 at the user's request (next
engines themed on pipeline routes / highways / intersections; "Yeah
design them").

## Analysis: what the other engines already cover

- Natural flow fields: Virelith, AIRFIELD, RIBBONCURRENT.
- Rule-bound arena: BLUELINE (rink, zones, formations).
- Route network: MANIFOLD (this round — walled pipe tubes with
  junctions and hardware, flat single-plane routing).
- Line/curve families: LINEFORM, Vortex Lines (stripes + rings).

Free territory: **layered depth as the subject** — highways stacked
over and under one another, where the composition is read by level:
lower decks first, overpasses casting a displaced shadow band,
flyover decks sitting proud with bright edge lines, dashed lane
markings keeping every route readable. No existing engine orders its
drawing by a depth hierarchy, draws overpass shadows, or uses
carriageway/edge-line/centre-dash road construction. FLYOVER does
not duplicate MANIFOLD (single-plane tubes and hardware, no depth
stacking) or BLUELINE (a flat arena, no over/under).

## Interchange families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Cloverleaf** (`clover`) — two crossing main carriageways, four
   loop ramps (near-full circles) in the quadrants, two direct slip
   links, one gantry.
2. **Stack** (`stack`) — three stacked levels: ground carriageways,
   two straight flyovers offset parallel to the mains, 2–4 curved
   connectors between levels, two gantries.
3. **Turbine** (`turbine`) — one dominant sweeping curved ramp
   wrapping the crossing (level 2), 2–3 smaller slip ramps, one
   gantry.
4. **Spaghetti** (`spaghetti`) — 5–8 dense braided bezier ramps with
   strict over/under level ordering (levels alternate 1/2), one
   gantry.

Continuous seeded variation: crossing angles and offsets, ramp radii
and sweep, deck levels, carriageway widths, gantry and chevron
placement, flow. Same family rarely repeats.

## Drawing system

A road is three strokes over its path: a wide asphalt edge, a
slightly narrower deck surface, and a dashed centre line in the
lightest colour, plus thin marking edge lines. Roads carry a level
(0–2) and are drawn strictly in level order; a level > 0 road first
draws a displaced dark translucent shadow band (offset grows with
level), which is the overpass depth cue. Ramps are cubic beziers
sampled to polylines; loop ramps are near-full circles. Merge
chevrons point along non-main roads at their start; sign gantries
are two posts with a bar across a carriageway. Faint terrain contour
arcs sit under the interchange.

## Palette roles

No hardcoded colours. Ground is chosen by relative luminance
(darkest when genuinely dark, else lightest as paper, else darkest)
and is the terrain. The darkest colour (or the lightest when the
ground is dark) is the asphalt edge of every road. The remaining
three colours cycle through road decks via a shuffled bag whose first
three tokens hold each deck colour exactly once, so every deck colour
appears in substantial carriageway in every render. The lightest
colour draws lane markings and gantry posts. Flat colour + alpha
shadow only.

## Aspect handling

The crossing is generated in pixel space from the frame dimensions;
carriageway counts and ramp radii scale from the short edge, ramp
endpoints adapt per axis, so wide frames get longer flyovers and tall
frames get taller stacks — nothing is stretched or cropped. Draw ops
are count-bounded (roads, ramps and markings capped), never
pixel-scaled.

## Traits (exactly 4, real)

Interchange (family name), Palette, Decks (distinct levels actually
drawn, 2–3), Flow % (20–100%, drives ramp counts).

## Originality

FLYOVER is an original system designed for GENARTLAB. It takes only
general principles common in cartography and generative art — layered
depth ordering, bezier ramp curves, loop ramps, lane-marking
conventions. The interchange-generation rules, families, palette
roles and traits are this engine's own; no existing collection's
algorithm, composition or output is copied.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no visual/browser render check): every
family forced × 3 palettes (NHL Teams Toronto Maple Leafs, Abyssal
Bloom Kelp Cathedral, Candy Static Bubblegum Frequency) × 3 ratios
(1:1, 16:9, 9:16) × 2 seeds, each rendered twice plus a
different-seed run — 0 failures: non-blank, same seed reproduces
identical op-log hash, different seeds differ, every palette colour
recorded in fill/stroke styles, exactly 4 traits
(Interchange/Palette/Decks/Flow %). 1,000-seed unforced
distribution sweep across all 282 palettes (cycled): Cloverleaf
231, Stack 242, Turbine 273, Spaghetti 254; 0 colour misses. All 7
ratios forced per family (84 runs across the three new engines),
0 failures. Max ~0.8k ops at test sizes (bounded at 4K).
`node --check` passes; no `Math.random`, DOM, offscreen canvas or
`ImageData` in the file.

One real bug was found and fixed during verification: the deck colour
bag shuffled its repeats together, so with only a few road draws the
first draws could miss a deck colour — 5 misses in 1,000
distribution renders (Blue Hour Portal, Jellybean Radio, Frostline
No. 9, VOLTAGE RIOT, Chelsea). The bag now puts each deck colour
exactly once in its first three tokens (same fix applied to
MANIFOLD's and CROSSROADS' bags). Not verified: real-browser pixel
rendering / visual check that each family reads as intended.
Integration (script tag, README/INVENTORY rows) is in this same
change.
