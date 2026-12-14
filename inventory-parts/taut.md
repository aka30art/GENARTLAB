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
Family · Palette · Composition (Pegboard Wall / Cutting Mat / Drafting Grid / Flat Field) · Hardware (e.g.
`3 Tapes · 11 Bolts · 7 Nuts`; bolts are hex-head and round-head, nuts include the giant nut; washers are not counted).

## Verification
`NODE_PATH=<puppeteer-core> node tools/taut-check.js --sheet taut-sheet.png` (headless Chrome): all engines (43) generate
with no page/console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders: 0 unpainted pixels,
4 traits (Composition and Hardware formats checked), exact determinism, every palette colour within distance 10,
forcePattern honoured; 4K timing (≤ 1.0 s); true-aspect contact sheet. `tools/family-export-check.js` expects 43 engines /
565 families and exports 12 PNGs in 12 palettes for TAUT.
