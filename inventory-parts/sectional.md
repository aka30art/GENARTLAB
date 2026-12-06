# SECTIONAL (`sectional`) — original architectural-section engine

Designed in-house 6 Dec 2026. Module: `js/engines/sectional.js`,
display name "SECTIONAL". This fragment and the engine module are the
whole delivery; wiring the `<script>` tag into `index.html` and the
README/INVENTORY rows is a separate integration step.

## Concept

An architectural cutaway / section drawing read as abstract art. One
recognisable building silhouette stands on a horizon ground line under a
sun/moon disc, with generous paper negative space around it. Inside the
silhouette the section is exposed: stacked storeys, rooms, voids and
shadow openings, stair flights with landings, arches and columns, slab
edges and a distinct roofline, finished with small section details —
window slits, round windows, door arches, railings, sky datum lines and
ground hatching below the horizon.

Composition hierarchy is the organising principle: silhouette first,
then storey structure, then the room/void rhythm, then detail. Bay
widths, storey heights, setbacks and void placement vary continuously
from the seeded rng, so it reads as a sophisticated elevation rather
than a grid of equal modules.

## Families (4, uniform pool; ids for the test harness in brackets)

1. **Tower Section** (`tower`) — tall stacked section with a paper
   circulation core carrying a zigzag flight per storey, stepped
   setbacks near the top, a low side annex wing, and a roofline variant
   per seed: flat slab with stair bulkhead room, stepped parapet with
   railing terrace, or pitched cap with round window.
2. **Arcade Section** (`arcade`) — repeated arches / colonnade over two
   or three levels (taller ground level, wider centre arch, inner arch
   lines and capital ticks), entablature bands, roof slab with accent
   fascia, central attic room with an arch window and stepped parapet
   shoulders.
3. **Stair Section** (`stair`) — monumental staircase section: stepped
   mass narrowing as it rises, a solid flight with accent landing treads
   along the diagonal, balustrade, rooms under the stair, entrance arch
   at the foot, and a pavilion room with roof slab and column at the top
   landing. Stair direction is seeded.
4. **Pavilion Section** (`pavilion`) — low wide pavilion: overhanging
   roof slabs on slender columns, accent room blocks set back in open
   void, pergola beams or a bulkhead with railing above, entrance steps
   to the horizon. In portrait frames it stacks into three or four
   terraced levels instead of spreading wide.

Continuous seeded variation: storey/landing count, bay and arch widths,
void and shadow placement (planned per storey/level with accent rooms
always the majority), stair and annex direction, arch count, roofline
variant, disc side/position/size, building offset and horizon height.

## Palette roles

No hardcoded colours. Lightest colour = sky / paper ground (full frame)
and void openings; darkest = structure ink (slabs, columns, outlines,
ground line, hatching) and shadow voids; the three remaining accents
fill rooms, arches, roof fascias, landing treads and the disc. Accents
are assigned in a seeded round-robin cycle, so every accent fills
multiple rooms in every family and all five palette colours are visibly
used. Flat, hard-edged solid colour only — no alpha blending.

## Aspect handling

Building width and height are computed per axis from the frame, never
stretched or cropped: the tower is taller and narrower in portrait
(4 storeys in wide landscape up to 8 in the verified sweep), the arcade
and pavilion spread wider in landscape (arch count follows the
available width, 3 in portrait up to 9 in wide landscape), the pavilion
stacks into terraced levels in portrait, and the stair steepens with
more landing levels in portrait. The horizon sits lower in portrait
than in landscape, and the sun/moon disc is a true circle (radius from
the short edge) at every ratio: 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7.

## Traits (exactly 4, real)

Structure (family name), Palette, Storeys (the actual storey /
landing-level count drawn), Void % (void and opening area as a
percentage of the building envelope area, accumulated from the geometry
actually drawn: paper and shadow room/arch openings, the tower
circulation core, open colonnade around pavilion room blocks, and
stepped/setback/attic open area inside the envelope).

## Originality

SECTIONAL is an original system designed for GENARTLAB from the general
principle of composition hierarchy plus a recognisable silhouette: one
building section, read at four structural ideas (tower, arcade, stair,
pavilion). It does not copy, trace or adapt any existing collection,
artist, building or drawing; the geometry, family definitions, palette
roles and trait definitions are its own.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no browser render check): every family forced
via `options.forcePattern` × 3 palettes (including one with shuffled
colour order) × all 7 ratios × 2 seeds, each rendered three times
(same seed twice, different seed once) — 168 configurations, 504
renders, 0 failures: non-blank op logs (max 527 ops, bounded), same seed
reproduces identical op-log hash, different seeds differ, every palette
colour recorded in solid fills/strokes, full-frame paper ground, a true
full-circle disc present, exactly 4 traits
(Structure/Palette/Storeys/Void %). Observed ranges in that sweep:
Storeys — Tower 4–8, Arcade 2–3, Stair 4–7, Pavilion 1–4; Void % —
Tower 34–39%, Arcade 27–36%, Stair 55–61%, Pavilion 46–54%.
1,200-seed unforced distribution sweep: families 293–313 each, all
colours used every time. Extra sweep (4 families × 7 ratios × 40 seeds
= 1,120 renders): every accent colour appears in at least 5 solid fills
per render, and no recorded geometry falls outside the frame.
`node --check` passes; seeded rng only, no DOM/offscreen/gradient use.
Not verified: real-browser pixel rendering / visual check that each
family reads as intended, and shell integration (script tag not added,
per task scope).
