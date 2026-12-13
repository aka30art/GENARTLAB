# CIRCUITA (`circuita`): monumental multi-lane circuit poster engine (13 Dec 2026)

File: `js/engines/circuita.js` · Registered id `circuita`, name `CIRCUITA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 1 of 3 spun out of TRAKTA's `Track Circuit` family at the
user's request. TRAKTA is unchanged (`js/engines/trakta.js` untouched).

## Concept

Bold multi-lane closed circuits drawn like a motorsport or metro diagram, at poster scale:

- every track is one exact C1 centreline built by a turtle from straight segments and
  exact circular arcs (90° corners, 180° hairpins, tangent crossovers);
- each track is drawn as 5–11 evenly spaced parallel lanes using exact offset curves
  (an offset arc keeps its centre and changes radius), so the lanes can carry per-lane
  colour: Mono, Split Accent (outer / inner), Side Split (left / right with an accent
  centre lane), Kerb Edge or Alternating;
- every track sits on a ground-colour band, so branches and crossovers come out of a
  track's edge cleanly;
- when loops cross, the crossings get a strictly alternating over/under assignment
  (parity BFS over strands) and each bridge is redrawn on a ground-colour knockout halo;
- bold ringed station discs (halo, solid ring, crisp hole, core) and multi-ring interchange
  hubs sit on straights, bends and shared crossings;
- pure flat ink: no gradients, no blur, no shadows, no text.

Each circuit fills the poster panel (6–7.2% margins) across all 7 aspect ratios. Family
layouts adapt to the frame: figure eights turn horizontal, vertical or diagonal; serpentines
fold along either axis; metro spurs and hub satellites aim at the frame's free space.

- **Ground:** `Paper Circuit` is the lightest colour. `Obsidian Circuit` is the darkest.
  `Chroma Circuit` is the most vivid mid colour, offered only when the palette has at
  least two inks that contrast with it. The mix is about 36 / 30 / 34 when Chroma is
  possible and 58 / 42 otherwise.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Print grain:** mono ±2 levels. Every palette colour stays present at distance ≤ 10.

## Families (7, `forcePattern` id in brackets)

| Family | Geometry |
|---|---|
| Grand Loop [grand-loop] | One monumental closed circuit on a simply connected polyomino that spans the full grid: 90° corners, recessed alcoves, 180° hairpins, sweeping double-radius outer corners, and 2–5 stations (the first is a ringed interchange). |
| Twin Interchange [twin-interchange] | Two rounded-rectangle circuits in a Cross (4 bridges), Offset or Chain layout (2 bridges). Every crossing is perpendicular on straights and alternates over and under with a halo. Each loop has its own lane accents. Cross layouts get a shared multi-ring interchange hub on one crossing. |
| Nested Velodrome [nested-velodrome] | 2–3 concentric closed loops (Stadium, Rounded or Octagon) with exactly parallel bends. 45° tangent S-crossover connectors (or scissors crossovers that weave) link the loops, with rhythmic stations on the inner express loop. |
| Metro Ring [metro-ring] | A Circle, Stadium, Rounded or Octagon ring line with 2–4 branch spurs. Each spur leaves the ring tangentially through a 90° arc and ends in a racket turnaround loop or a ringed terminal hub. Some junctions get optional interchange hubs. |
| Figure Eight [figure-eight] | An exact lemniscate made of two lobes (equal or unequal) joined by internal tangents, with an over/under bridge at the waist and opposing terminal stations. Variants: Inner Rings, Lobe Hubs or Open. It is oriented to fill the frame. |
| Serpentine Circuit [serpentine-circuit] | A closed switchback of 4–12 parallel straightaways with 180° hairpins and a concentric return run. Even or Skyline (stepped) fold lengths, with stations on the hairpin corners. |
| Hub Constellation [hub-constellation] | 3–5 satellite loops. Each is a racket petal whose two tangent straights converge into a monumental central multi-ring hub. An optional orbit ring weaves over and under every petal. |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Circuit` / `Obsidian Circuit` / `Chroma Circuit`
- **Layout:** real seeded parameters, e.g. `7-Lane · 3 Stations · Split Accent`, `9-Lane · 3 Bridges · Interchange Hub`, `3 Loops · 7-Lane · 2 Scissors`, `7-Lane · 3 Spurs · Octagon Ring`, `9-Lane · Diagonal · Lobe Hubs`, `7-Lane · 8-Fold · Skyline · 3 Stations`, `5 Satellites · 7-Lane · Orbit Ring`.

## Verification (`node tools/circuita-check.js --sheet circuita-sheet.png`, headless Chrome)

- All 30 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347 in total) pass every check:
  0 unpainted pixels; 4 traits with a valid Ground value; exact determinism; every palette colour
  present at distance ≤ 10; forcePattern reflected in the Family trait. Grounds seen: Paper 171,
  Obsidian 124, Chroma 52.
- 4K renders take 76–275 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (now 30 engines, 244 families)
  passes. The 29 existing engines are byte-identical to the reference. "One per family" for
  CIRCUITA exports 7 PNGs = 7 families, each in a different palette.

### 12-family minimum upgrade — batch 4 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Cloverleaf Interchange [cloverleaf-interchange] — orthogonal highways woven with four circular leaf loops, ringed stations
- Parking Helix [parking-helix] — two-centre semicircle spiral ramp with a straight access ramp woven through every turn, ringed hub core
- Dual-Gauge Eight [dual-gauge-eight] — broad figure-eight and narrow-gauge figure-eight crossing at right angles, woven
- Radial Turntable [radial-turntable] — half or full roundhouse: radial spurs from a multi-ring turntable hub, woven ring line, stall stations
- Terraced Viaduct [terraced-viaduct] — 2–4 tiers of interlaced inverted-U arcades standing on deck lines, all crossings woven

The 7 original families are unchanged and byte-identical when forced.
