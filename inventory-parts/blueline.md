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

Continuous seeded variation: marking scale, tempo (counts), warp,
attacking-side flip, formation variant, per-element jitter — the same
family rarely repeats. (Rink scale/rotation/shift were removed when
the canvas became the rink; see Aspect handling.)

## Palette roles

No hardcoded hockey colours. Lightest colour = ice filling the whole
canvas; darkest = boards edge / ink / puck; remaining colours cycle
through lines, zones, nodes and trails (most saturated accent leads, so
NHL team palettes read as white ice + dark ink + team-colour lines). A
segmented kickplate stripe on the canvas edge itself (all four edges,
drawn last) uses every accent colour solidly, so all 5 palette colours
are always visibly present in every family. Alpha blending is palette
colours only.

## Aspect handling

**Canvas is rink** (user rule, 6 Dec 2026: "The canvas is rink! No
matter what always use edge of canvas as edge of rink"). The rink fills
the entire canvas at every aspect ratio and in every family: ice extends
to all four canvas edges, the boards/kickplate sits on the canvas edge
itself, and there is no arena surround, margin or background band
outside the rink. Rink long axis follows the frame long axis (portrait
frames get a vertical rink, square gets a horizontal rink). Rink
coordinates map onto the full frame — u −1..1 spans the whole long axis
edge to edge, v −0.425..0.425 spans the whole short axis edge to edge —
so goal/blue/centre lines, faceoff spots, creases and hash marks are
positioned proportionally across the full canvas, and lanes, trails,
formations, shots, fracture and resurface lanes span edge to edge.
Circles/creases/nodes are drawn as true circles with radius from the
long axis, never ellipses. The rink's proportions follow the chosen
aspect ratio; that is the canvas-is-rink rule.

## Traits (exactly 4, real)

Play (family name), Palette, Tempo % (20–100%, drives node/trail/mark
counts), Markings % (75–125%, scale of circles/nodes/line weights).
Markings % replaced Rink % on 6 Dec 2026 when the rink became the full
canvas, since rink scale no longer varies.

## Verification (6 Dec 2026, canvas-is-rink revision)

Stub-canvas Node harness: every family forced × 3 palettes (NHL Teams
Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × all 7 ratios × 2 seeds, each twice plus a
different-seed run (294 configurations) — non-blank, same seed
reproduces identical op-log hash, different seeds differ, every palette
colour recorded in styles, exactly 4 traits
(Play/Palette/Tempo %/Markings %), 0 failures. Geometric full-canvas
assertion in the same harness: the first fill is the ice colour as a
fillRect(0, 0, W, H) covering the whole canvas, no full-canvas non-ice
fill (no surround band) is ever drawn, and boards strokes touch all
four canvas edges, at every family/ratio. 1,400-seed distribution sweep
across all 282 palettes: families occur 179–222 times each, all colours
used every time. Registry 11 sets / 282; regression
Genesis/Virelith/GRIDS/MONOLITH/AIRFIELD pass; dedupe simulation
1,000,000 fingerprints, 0 duplicates; `node --check` all JS; no
Math.random/offscreen/ImageData in blueline.js (comment mention only).
Download/full-set code untouched. Not verified: real-browser pixel
rendering / visual check that each family reads as intended.

## Verification (6 Dec 2026, original)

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
