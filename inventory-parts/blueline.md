# BLUELINE (`blueline`) — original ice-hockey engine

Added 6 Dec 2026 at the user's request: "Analyse the engines and come up
with a new engine with main topic as ice hockey/NHL". This is the first
GENARTLAB engine designed in-house rather than extracted from an uploaded
file. Module: `js/engines/blueline.js`, display name "BLUELINE".

## Analysis: what the other 14 engines already cover

- Natural flow fields: Virelith (river currents, tree islands), AIRFIELD
  (atmospheric streamlines through vortices).
- Contour systems: Contour Field (warped elliptical contours).
- Vortex / ring / orbital systems: Vortex Lines (stripes + ring vortex),
  LINEFORM (23 radial/orbital line families), MONOLITH (orbital systems,
  instrument rings).
- Module grids: GRIDS, RESONANCE, Generative Geometric Art, Grid Signal
  (technical sheet, signal bands), Finite Infinity (framed poster
  categories).
- Gradient/glass fields: Gradient Morphism.
- Motif systems: SPECTRA.
- Illusion pattern fields: Genesis (19 patterns, framed field + disc).

Free territory: a **rule-bound arena** — a bounded rink with zones, lines
and faceoff architecture; tactical playbook geometry (formations, passing
lanes, shot vectors); skate-blade mark-making (paired carve arcs); and
ice-surface processes (resurfacing bands, impact fracture). No existing
engine has a semantic spatial system with agents (players) moving inside
a marked boundary, so BLUELINE does not duplicate AIRFIELD streamlines or
MONOLITH rings with a puck on top. Abstract generative art first, hockey
second; no team logos, names, trademarked marks or text.

## Composition families (7, uniform pool)

1. **Faceoff Geometry** — full rink markings as architecture: zone tints,
   blue/centre/goal lines, five faceoff circles with hash marks, creases,
   trapezoids, referee crease, echo rings, puck at centre ice.
2. **Breakout Lanes** — five skaters with paired skate trails, dashed
   passing lanes with arrowheads, final carry to the net, defenders with
   pressure rings.
3. **Shot Chart** — slot shading, crease + goalie save fan, shot origins
   (slot cluster + point shots) with vectors to the net and rebound arcs.
4. **Carve Trails** — paired skate-blade arcs (two close parallel curves
   per carve), crossover ticks, snow-spray clusters, deep edge arcs over
   ghost rink markings.
5. **Power Play** — formation variants (umbrella 1-3-1, diamond, overload
   box) as a filled polygon with dashed passing lanes, rotation arcs,
   penalty-kill box, one-timer vector.
6. **Resurface** — serpentine resurfacing lanes (wet/dry alternating,
   turn arcs, sparkle streaks) with an abstract resurfacer block and wake.
7. **Impact Fracture** — puck-impact points with incoming vectors,
   polygonal fracture rings, radial branching cracks and ice shards.

Continuous seeded variation: rink scale/rotation/shift, tempo (counts),
warp, attacking-side flip, formation variant, per-element jitter — the
same family rarely repeats.

## Palette roles

No hardcoded hockey colours. Lightest colour = ice; darkest = arena
surround / boards ink / puck; remaining colours cycle through lines,
zones, nodes and trails (most saturated accent leads, so NHL team
palettes read as white ice + dark ink + team-colour lines). A segmented
kickplate stripe along both long boards uses every accent colour solidly,
so all 5 palette colours are always visibly present in every family.
Alpha blending is palette colours only.

## Aspect handling

Rink long axis follows the frame long axis (portrait frames get a
vertical rink). One uniform scale maps rink coordinates (u −1..1 goal to
goal, v −0.425..0.425 boards to boards, real 200×85 ratio) to px, so
faceoff circles and creases stay true circles and the rink never
stretches. Rink % is the scale as a percentage of the largest rink that
fits. Surround light bands and crowd speckle adapt counts to the frame.

## Traits (exactly 4, real)

Play (family name), Palette, Tempo % (20–100%, drives node/trail/mark
counts), Rink % (80–100% rink scale).

## Verification (6 Dec 2026)

Stub-canvas Node harness: every family forced × 3 palettes (NHL Teams
Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each twice
(252 runs) — non-blank, same seed reproduces identical op-log hash,
different seeds differ, every palette colour recorded in styles, exactly
4 traits, 0 failures. 1,400-seed distribution sweep across all 282
palettes: families occur 179–222 times each, all colours used every
time. All 7 ratios smoke-tested. Max ~2.2k draw ops at 512px (bounded at
4K; no offscreens, no ImageData, no DOM). `node --check` passes; no
Math.random (comment mention only). Regression: Genesis/Virelith/GRIDS/
MONOLITH/AIRFIELD pass; registry 11 sets / 282; dedupe simulation
1,000,000 fingerprints, 0 duplicates. Not verified: real-browser pixel
rendering / visual check that each family reads as intended.
