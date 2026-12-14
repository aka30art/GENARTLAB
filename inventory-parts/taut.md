# TAUT (`taut`): tape measures threading between bolts and nuts (14 Dec 2026)

File: `js/engines/taut.js` · Registered id `taut`, name `TAUT` · Engine #43 · Original engine, no source file.

## Concept
User brief (14 Dec 2026): "random amount of tape measures retracted outside, the tape itself goes around bolts and nuts.
Imagine bolts and nuts with tape measures threading between and around them." Bold, flat, graphic (not photoreal).

Every artwork shows a seeded number of tape-measure cases near the edges with their blades pulled out. Each blade threads
between and around bolts and nuts like a belt on pulleys and ends in a riveted hook caught on a bolt, or curls back slack.

## Geometry: exact belt paths
Each blade is built from a case mouth through an ordered list of fasteners. Every fastener is a circle with a signed
centreline radius (contact radius + half the blade width; the sign is the side the blade passes). Consecutive circles are
joined by their exact common tangent, with tangent points p = c − n·r, and the blade follows the arc around each fastener
between its incoming and outgoing tangent points, in the direction set by the sign. The last fastener takes a seeded end
wrap where the hook catches. Families choose the sides by a law: alternating (weave), outside of the turn (belt / hairpin), or
random.

## Tape-measure laws (from the study of real tapes)
- Taut: runs between contacts are straight tangent lines.
- Standout and buckling: a curved blade stays rigid only up to its standout, then flattens locally and kinks. Any run longer
  than the seeded standout gets a sharp V fold with a crease line, re-measured from each fold (up to 4). Buckled Cascade has
  a very short standout; Parallel Loom, Cross Lacing, Cross-Hatch Weave and Tug-of-War stay fully taut.
- Twist and flip: at 0–2 seeded sites per tape the blade turns edge-on (width follows |cos|, minimum 9%), and after each half
  twist it shows its plain metal back instead of the printed face.
- Slack and retraction: slack tapes bow sideways between contacts and end in an Archimedean coil curling back
  (pitch kept above the blade width). Retracting Coil always has one.
- Hook: a riveted end hook (plate across the blade plus two rivets) caught on the last bolt.
- Graduations: cm ticks with longer 5 and 10 ticks, numbers every 10, metre marks in a red box ("1m") and black diamonds every
  48.74 cm (19 3/16 in, the joist-spacing mark), all counted from the hook end. The concave cross-section is shown as a
  shaded half-band with a centre line.

## Layers (all colours from the active palette; roles: ground, blade, case, metal, ink)
Ground (Composition), blade chunks with drop shadows sorted by a family over / under law (the blade is cut into chunks at
each fastener: checkerboard for Cross-Hatch Weave, alternating for Cross Lacing, nested for orbits and stars, random for
tangles), cases (rounded square body, belt clip, lock button, coil badge with hub screw, corner screws, rating label, mouth),
fasteners from above on top so blades read as wrapping their shanks (hex-head bolts with washer, chamfer ring and grade
marks; round-head bolts with slot, cross or hex socket and a highlight; hex nuts with thread rings; a giant nut), colour key,
±2-level mono print grain.

## Coverage levels (after RINGERS, added 14 Dec 2026)
Study: Dmitri Cherniak's RINGERS (Art Blocks Curated, 31 Jan 2021, 1,000 works) asks how many ways a string can wrap a set of
pegs; peg count, scale, arrangement, wrap direction and colour vary, and "dense grids and spare outlines belong to the same
system" (dmitricherniak.com/works/ringers). A string can wrap just two pegs; unused pegs stay visible; palettes are mostly
black and white with rare colour; the object sits centred in open ground. TAUT borrows that range: the same family laws run at
five seeded coverage levels (weights 16 / 20 / 26 / 22 / 16 %), or one can be forced with `options.forceCoverage`
(id, name or 1–5).

| Level [id] | What survives | Frame | Measured coverage* |
|---|---|---|---|
| Whisper [whisper] | one tape (two for the paired families: Radial Star, Cross Lacing, Cross-Hatch Weave, Tug-of-War) wrapping 2–4 fasteners, no spare hardware | object scaled whole into 58–68 % of the canvas, centred or on a third (45 %), large open ground | 5.2 % (2.3–6.8) |
| Sparse [sparse] | two tapes, 3–6 fasteners each, 1–3 unused fasteners nearest the wrap (the RINGERS empty pegs) | 72–80 %, centred or on a third | 8.9 % (4.9–14.1) |
| Balanced [balanced] | about half the tapes, ~70 % of each route, 3–6 unused fasteners | 84–90 %, centred | 12.9 % (8.7–20.2) |
| Dense [dense] | ~80 % of the tapes on full routes, all the family's hardware, 1–3 stray fasteners | 90–96 % | 19.4 % (12.3–27.3) |
| Saturated [saturated] | the full family tangle edge to edge, plus 5–9 stray fasteners | full canvas (no rescale) | 29.6 % (21.5–37.5) |

*Mean share of pixels that differ from the ground in a flat-ground pass (tapes, cases, hardware and their shadows; the ground
pattern, colour key and grain excluded), 6 renders per family per level; the range is the 12 family means.

How it works: the family layout is built in full, then pruned (which tapes survive follows the family: hub families keep
the hub end of each route, Cross-Hatch keeps one horizontal and one vertical lane so they still cross, Parallel Loom keeps
adjacent lanes, Case Tangle and Buckled Cascade pick at random, the lone Whisper wrap is the richest of a few candidates),
then the surviving object (paths, cases and fasteners) is measured and scaled whole into its frame, so belt tangents stay
exact; widths, radii, standout and twist lengths scale with it. Every family keeps its threading law at every level.

## Families (12)
| Family [id] | Composition / threading law |
|---|---|
| Bolt Grid Weave [grid-weave] | one long tape snakes row by row through a jittered bolt grid, alternating sides (weave), U-turns at row ends; sometimes a second tape weaves the columns |
| Case Tangle [case-tangle] | 4–7 cases round the edges, each blade crossing to the far side via 1–4 scattered fasteners on random sides; random over / under; some slack with coils |
| Radial Star [star-hub] | 5–9 cases in a ring, every blade hooked on one central hex bolt, some via a midway bolt; hooks wrap alternately |
| Parallel Loom [parallel-loom] | 4–5 parallel taut lanes, each weaving a column of bolts with sides offset lane to lane like warp threads |
| Pulley Chain [pulley-chain] | a wide blade S-wrapping a chain of big nuts set high and low, like a serpentine belt; often a thin second tape on every other pulley |
| Cross Lacing [lacing] | two rails of round-head eyelets laced by two tapes in a zig-zag, crossing over and under alternately like a shoelace |
| Retracting Coil [spiral-retract] | a big case whose blade loops round 3–4 bolts and coils back slack; 1–2 taut tapes cross it |
| Cross-Hatch Weave [cross-hatch] | horizontal and vertical tapes in a true checkerboard over / under weave, each wiggling round bolts between the crossings |
| Giant Nut Orbit [giant-nut] | 3–5 tapes wrapping round one giant hex nut in nested layers, then hooking on outer bolts |
| Switchback Stair [switchback] | one blade hairpinning round alternating bolts down a staircase, sometimes with a narrower twin tape on the outside |
| Buckled Cascade [buckled-cascade] | 3+ tapes falling across the canvas over only 1–2 far-apart bolts, so their long runs buckle into repeated folds |
| Tug-of-War [tug-of-war] | two cases facing each other from opposite ends, blades taut through guide bolts and both hooked on the same centre bolt; sometimes two pairs |

## Traits (4)
Family · Palette · Composition (Pegboard Wall / Cutting Mat / Drafting Grid / Flat Field) · Coverage (level plus the hardware
count, e.g. `Whisper · 1 Tape · 3 Bolts · 1 Nut`; bolts are hex-head and round-head, nuts include the giant nut;
washers are not counted). The former Hardware trait is folded into Coverage: the counts follow from the level, so one trait
carries both, and Composition (the ground) stays as an independent axis.

Colour roles (14 Dec 2026): the ground is now chosen among colours at least 70 (weighted RGB distance) from the blade colour,
or the furthest one, so pale blades no longer fade into pale grounds.

## Verification
`NODE_PATH=<puppeteer-core> node tools/taut-check.js --sheet taut-coverage-sheet.png` (headless Chrome): all engines (43)
generate with no page/console errors; 12 families × 5 coverage levels × 7 aspect ratios (420) + 200 random renders: 0 unpainted
pixels, 4 traits (Composition and Coverage formats checked), exact determinism, every palette colour within distance 10,
forcePattern and forceCoverage honoured; measured coverage must rise level by level (means at least 3 points apart, every family
rising); 4K timing at Saturated and Whisper (≤ 1.0 s); contact sheet of 12 families × 5 levels at 1:1 plus a row of the other
ratios. `tools/family-export-check.js` expects 43 engines / 565 families and exports 12 PNGs in 12 palettes for TAUT.
