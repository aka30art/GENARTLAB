# FLYOVER (`flyover`) — original layered-highway-interchange engine

Module: `js/engines/flyover.js`, display name "FLYOVER". An original
in-house engine designed 6 Dec 2026 at the user's request (next
engines themed on pipeline routes / highways / intersections; "Yeah
design them").

## Analysis: what the other engines already cover

- Natural flow fields: Virelith, AIRFIELD, RIBBONCURRENT.
- Rule-bound arena: BLUELINE (rink, zones, formations) — removed 8 Dec 2026.
- Route network: MANIFOLD (this round — walled pipe tubes with
  junctions and hardware, flat single-plane routing) — removed 8 Dec 2026.
- Line/curve families: Vortex Lines (stripes + rings). (LINEFORM — removed 8 Dec 2026.)

Free territory: **layered depth as the subject** — highways stacked
over and under one another, where the composition is read by level:
lower decks first, overpasses casting a displaced shadow band,
flyover decks sitting proud with bright edge lines, dashed lane
markings keeping every route readable. No existing engine orders its
drawing by a depth hierarchy, draws overpass shadows, or uses
carriageway/edge-line/centre-dash road construction. FLYOVER does
not duplicate MANIFOLD (single-plane tubes and hardware, no depth
stacking) or BLUELINE (a flat arena, no over/under) — both removed
8 Dec 2026.

## Interchange families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Cloverleaf** (`clover`) — two crossing main carriageways, four
   tangent loop ramps (270-degree arcs, one per quadrant), one gantry.
2. **Stack** (`stack`) — three stacked levels: two wide bowed flyover
   ramps in opposite quadrants attached far out, 1–2 medium
   connectors bowing out into the other quadrants and attached
   closer in so merge points stay separated, two gantries.
3. **Turbine** (`turbine`) — one dominant sweeping ramp wrapping the
   crossing (level 2, large-radius 270-degree arc), 2–3 smaller slip
   ramps in the other quadrants, one gantry.
4. **Spaghetti** (`spaghetti`) — 4–5 braided tangent ramps between
   the mains, levels alternating 1/2, plus one loop ramp; every braid
   gets its own quadrant and its own attach distance on each side,
   so no two braids share an endpoint or hide under each other. One
   gantry.

Continuous seeded variation: crossing angles and offsets, ramp radii
and sweep, deck levels, carriageway widths, gantry and chevron
placement, flow. Same family rarely repeats.

## Drawing system

Rebuilt 6 Dec 2026 — the first version computed ramps from random
angles and radii, so every ramp ended in mid-air and nothing
connected (user: "Flyover is absolutely bad and sloppy made"). The
rebuild constructs every road from the two main carriageways:

- The two mains run edge to edge through a crossing near the frame
  centre. Every ramp starts ON one carriageway centreline and ends
  ON the other, tangent-continuous at both ends.
- Loop ramps are 270-degree circular arcs: the circle centre sits
  one radius from both centrelines in the chosen quadrant, so the
  arc leaves one main along its direction, wraps around the quadrant
  away from the crossing, and joins the other main along its
  direction. Radius is clamped so the loop stays inside the frame.
- Slip / flyover / braid ramps are cubic beziers whose control
  points lie along the travel tangents at both ends; control-point
  reach is clamped to the remaining room to the frame edge, so no
  ramp ever runs off-frame. Flyovers use a longer control reach so
  they sweep wide around the crossing instead of hugging it.
- A road is four strokes over its path: a wide asphalt edge, a
  slightly narrower deck surface, real edge lines (the polyline
  offset along its local normal so they hug the deck rim), and a
  dashed centre line. Roads carry a level (0–2) and are drawn
  strictly in level order; a level > 0 road first draws a tight
  displaced shadow (offset grows with level, darkest colour at low
  alpha, width barely wider than the deck) that hugs the deck edge
  and reads as a drop shadow, never as a second road.
- Merge chevrons sit near the end of each ramp, where it joins a
  carriageway, pointing along the direction of travel. Sign
  gantries are recorded during layout and drawn after the roads, so
  the bar and sign panel sit on top of the carriageway, squared to
  it: posts at the road edges, a bar across, a sign panel on the
  bar, all in the darkest colour so they read on any deck.
- No terrain contour arcs (the first version's stray circles).

## Palette roles

No hardcoded colours. Ground is chosen by relative luminance
(darkest when genuinely dark, else lightest as paper, else darkest)
and is the terrain. The darkest colour (or the lightest when the
ground is dark) is the asphalt edge of every road. The remaining
three colours cycle through road decks via a shuffled bag whose first
three tokens hold each deck colour exactly once, so every deck colour
appears in substantial carriageway in every render. The lightest
colour draws lane markings. The darkest colour draws gantry bars and
posts and is the overpass shadow. Flat colour + alpha shadow only.

## Aspect handling

The crossing is generated in pixel space from the frame dimensions;
ramp attach distances are fractions of the distance from the centre
to the frame edge along each carriageway, loop radii are clamped so
loops stay in-frame, and bezier control reach is clamped to the
remaining room to the frame edge, so wide frames get longer flyovers
and tall frames get taller stacks — nothing is stretched or cropped.
Draw ops are count-bounded (roads, ramps and markings capped), never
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

## Verification (6 Dec 2026, rebuild)

Real-canvas visual check (node-canvas, 768px PNGs, read back and
judged at thumbnail size) before and after the rebuild, across all
four families × Toronto Maple Leafs (NHL), Kelp Cathedral (Abyssal
Bloom), Bubblegum Frequency (Candy Static) × two seeds, plus 16:9
and 9:16 stack renders:

- Before: loop ramps were disconnected "C" shapes floating in the
  quadrants; slip links and connectors ended in mid-air; stack
  flyovers were extra parallel mains connecting nothing; the
  displaced shadow read as a ghost duplicate road; the "edge lines"
  stroke actually traced the centre path; contour arcs read as stray
  circles; gantries were tiny dots mostly hidden under the roads;
  chevrons sat at ramp starts in mid-air.
- After: every ramp visibly starts on one carriageway and ends on
  the other (endpoint coordinates verified against the main
  centrelines); cloverleaf reads as a textbook four-loop cloverleaf;
  stack flyovers sweep wide in opposite quadrants with separated
  merge points; turbine's sweep wraps the crossing; spaghetti's
  braids are each their own road, braiding over/under in level
  order; shadows hug the decks; edge lines hug the deck rims;
  chevrons sit at the merges pointing along travel; gantries are
  visible sign panels squared to their roads. Two defects found
  during the visual rounds and fixed: stack flyovers/connectors
  initially read as small hooks (attach points moved further out,
  flyover control reach lengthened, connector attach moved closer
  in), and spaghetti braids piled onto near-identical paths and hid
  each other (each braid now gets its own quadrant and its own
  attach distance per side).

Stub-canvas Node harness (same checks as the original verification,
re-run on the rebuild): every family forced × 3 palettes (NHL Teams
Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each
rendered twice plus a different-seed run — 0 failures: non-blank,
same seed reproduces identical op-log hash, different seeds differ,
every palette colour recorded in fill/stroke styles, exactly 4 traits
(Interchange/Palette/Decks/Flow %), Decks 2–3. All 7 ratios forced
per family, 0 failures. 1,000-seed unforced distribution sweep
across all 282 palettes (cycled): Cloverleaf 231, Stack 242,
Turbine 273, Spaghetti 254; 0 colour misses. Max 876 ops at test
sizes, 876 at 4K (bounded, well under 4K). `node --check` passes; no
`Math.random`, DOM, offscreen canvas, gradients or `ImageData` in
the file (code only; the words appear in a header comment).

One real bug was found and fixed during the original verification:
the deck colour bag shuffled its repeats together, so with only a
few road draws the first draws could miss a deck colour — 5 misses
in 1,000 distribution renders (Blue Hour Portal, Jellybean Radio,
Frostline No. 9, VOLTAGE RIOT, Chelsea). The bag now puts each deck
colour exactly once in its first three tokens (same fix applied to
MANIFOLD's — removed 8 Dec 2026 — and CROSSROADS' bags). Integration (script tag,
README/INVENTORY rows) is in the original change.
