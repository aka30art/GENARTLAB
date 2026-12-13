# FLYOVER (`flyover`) — civil-engineering interchange engine (v2, 11 Dec 2026)

Module: `js/engines/flyover.js`, display name "FLYOVER". Rebuilt from
scratch on 11 Dec 2026 after the user's review ("Flyover needs you
study and research highways infrastructure etc and adjust it"). The
6 Dec version (single-stroke roads, toy loops, empty flat ground) is
summarised under "History" at the end of this file.

## Diagnosis of v1 (renders inspected 11 Dec 2026)

- Roads were one fat stroke with a centre dash: no carriageway
  cross-section, no median, no shoulders, no parapets.
- Ramps attached at the centreline, so there were no gores, tapers or
  auxiliary lanes; loops were small circles floating over the
  crossing; "Spaghetti" braids were arbitrary curves.
- Two to three levels with a tiny fixed shadow: the vertical stack did
  not read. Ground was a flat fill covering ~85 % of the frame.

## Research notes (civil engineering → drawing rules)

Sources consulted: AASHTO *A Policy on Geometric Design of Highways
and Streets* ("Green Book") ch. 10 interchanges, FHWA interchange
guidance (Desk Reference ch. 3), state design manuals that restate it
(NCDOT RDM 2026 ch. 9, WSDOT DM 1360, SDDOT ch. 13), UK DMRB CD 122
(grade-separated junctions) and Shuto Expressway JCT practice (Tokyo).

| Engineering fact | Rule in the engine |
|---|---|
| Freeway lanes are a constant 3.6 m (12 ft); shoulders 3 m outside, ~1.2 m inside; median barrier between directions | `lw` = lane width; every carriageway is median + inner shoulder + n lanes + hard shoulder, constant width end to end, with Jersey-barrier parapets on both edges and a solid median barrier |
| Exits/entries use a parallel speed-change lane plus a taper (~20:1 exit taper, long parallel entries are recommended for safety) | each ramp end = parallel aux lane (`Lp`) + linear taper (`Lt`) that grows from zero width at the mainline edge; mainline parapet is cut and replaced by a dashed lane line over that stretch |
| Gore = the painted triangle between mainline and ramp up to the physical nose; must stay clear/traversable | gore polygon computed from the ramp's inner edge and the mainline edge until the gap reaches `GORE` (~1.7 lanes); paved, chevron-hatched, bounded by solid lines, crash-cushion marker at the nose |
| Loops: 150–250 ft radius, 25–30 mph; long spiral not required at low speed; tangent to both roads | loops are true circular arcs tangent to both lane lines, 270° sweep |
| Cloverleaf weaving between adjacent loops is resolved with collector-distributor (C-D) roads separated from the mainline by a barrier | Cloverleaf C-D: parallel one-way C-D roads on both sides of the major road, loops and outer ramps attach to the C-D road, the C-D road diverges/merges with the mainline far out |
| Outer (right-turn) ramps must clear the loops | outer ramp = arc tangent to the same lane lines with radius 6.1–6.9 × loop radius (clearance needs > 5.83 ×) |
| Four-level stack: mainlines on levels 1–2, semi-directional left-turn flyovers on 3–4 crossing over the core (Pregerson, High Five) | four left flyovers at distinct heights 3–4.5 forming the central pinwheel, right turns as corner ramps at 1→2 |
| Turbine / whirlpool: left turns spiral around a central hub, only 2–3 levels | left ramps follow concentric hub arcs (radius varies per ramp) between curved approaches; peaks 2.8–3.7 |
| Directional-T: 3-leg system junction where both left turns are flyovers and the stem splits at a major fork | stem ends in two major-fork gores; NB→WB and WB→SB flyovers cross A and each other at different levels |
| Braided ramps remove weaving between an exit and an entry by grade-separating them | exit (over, z 2.2) and entry (under, z 1) between mainline and frontage roads cross each other, repeated along the corridor; cross-street overbridges at z 2.6 |
| Shuto Expressway: 2-lane elevated viaducts over rivers/canals and a dense city grid, tight multi-deck JCTs, left-hand traffic | Urban Elevated JCT: elevated 2-lane viaducts (z 2 and 3) crossing at an oblique angle, partial set of left flyovers to z 3.7–4.6, an off-ramp descending to a street-level arterial, river/canal under the viaduct, city blocks; usually mirrored (LHT) |
| Geometry is tangent-continuous: tangents, circular curves, transitions | all centrelines are tangents + arcs + cubic transitions, resampled at half a lane width; no kinks |

## Typologies (6, uniform; forcePattern ids)

`stack` Four-Level Stack · `clover` Cloverleaf C-D · `turbine` Turbine ·
`trumpet` Directional-T · `braid` Braided Ramps · `urban` Urban
Elevated JCT. Left-hand-traffic versions are produced as mirror images
(30 %, 80 % for Urban).

## Drawing system

1. Ground fills the canvas; terrain (Farmland parcels with hedgerows
   and crop-row hatching, Contours, Wetland, Riverside, Riverside /
   Canal City blocks) covers the full diagonal disc in the rotated
   local frame. Engineered balancing ponds (rounded basins with berm
   and water-contour lines) sit in the open land. Embankment
   slope hatching (long/short ticks) runs beside low mainlines.
2. Every road is split into chunks by quantised height (0.25 level)
   and drawn strictly bottom-up. For each level group: a cast shadow
   (offset = height × sun vector, Gaussian softness ∝ height), then the
   near-level groups (within 0.5 level) are redrawn over it so a deck
   never shadows itself or something barely below it, then the group:
   deck (colour graded along the chunk by height), gores, parapets,
   edge lines, lane lines, median barrier, expansion joints and pier
   shadows on elevated decks, lane arrows, overhead gantry trusses
   with sign panels.
3. Everything is a polygon or a stroke in a rotated local frame; sizes
   derive from min(W,H) so a seed is the same drawing at any size.

## Palette roles (all 5 used, exact colours present in every render)

ground = lightest (paper print) or darkest (night print); ink = the
opposite extreme (parapets, median barrier, gantries, line work);
deck-main / deck-high = the two mid colours with most contrast to the
ground (deck colour rises from main to high with level; top 15 % is
pure deck-high); accent = remaining mid (ponds, rivers, city blocks,
sign panels, gore crash cushions). Lane markings use whichever of
ground/ink contrasts more with the decks; shadows use the darkest
colour.

## Traits (4)

Typology · Palette · Levels (distinct deck levels ≥ 1 actually drawn) ·
Terrain.

## Verification (11 Dec 2026)

`node tools/flyover-check.js` (headless Chrome, real page): all 29
engines generate through the shell with 0 page/console errors; FLYOVER
× 292 palettes × 7 aspect ratios = 2,044 renders with 0 unpainted
pixels, 4 traits each, all 5 palette colours present in the pixels,
deterministic re-render, cross-size consistency, and 4K renders of
every typology. (One determinism bug found and fixed on the way:
random-comparator `Array.sort` gave different results before/after JIT
warm-up in V8; replaced with a seeded Fisher–Yates shuffle.)

## Limitations

- Plan-view abstraction: elevation is conveyed by draw order, shadow
  and deck colour, not by perspective; ramp grades are not checked
  against real maximum gradients.
- Shadows are cut where they would fall on a deck less than 0.75
  level lower, so a shadow sometimes ends abruptly along a ramp.
- Taper parapets are drawn following the deck edge; real tapers are
  painted lines with the parapet set back.

## History — v1 (6 Dec 2026)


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

### 12-family minimum upgrade — batch 5 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Diamond SPUI [spui] — single-point urban interchange: all four right-turn ramps and the left-turn exits meet one point on the arterial bridge over the motorway
- Three-Level Rotary [rotary] — motorway at level 1, elevated two-lane roundabout at level 2 built from tangent arcs, straight flyover at level 3, eight slip roads joining the ring tangentially
- Spiral Helix Ramps [helix] — Nanpu-style spiral helices (1.5 or 2.5 turns, shrinking radius so loops never overlap) lifting two ground boulevards onto an elevated expressway
- Causeway Split [causeway] — a sea-strait viaduct (new Coastal terrain) that splits at landfall into two diverging one-way carriageways, with a shore road below
- Parclo A4 [parclo] — partial cloverleaf: loops plus outer arcs in two opposite quadrants, direct diagonal ramps in the other two
- Cliffside Switchbacks [switchback] — a two-lane mountain road climbing from the valley motorway (level 1) to a ridge road (level 4) through 3 or 5 tangent hairpins on viaducts over Contours terrain

The 6 original typologies are unchanged and byte-identical when forced.
