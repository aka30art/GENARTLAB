# TRACERY (`tracery`): Gothic stained-glass windows and stone tracery (15 Dec 2026)

File: `js/engines/tracery.js` · Registered id `tracery`, name `TRACERY` · Original engine, no source file.
Not yet wired into `index.html` / `README` / `INVENTORY` (parallel build; integration is a separate step).

## Concept
One monumental Gothic window centred in a coursed stone wall over a sill: pointed arches, foils,
mullions, colonnettes, leaded glass. Bold, flat, graphic (not photoreal); recognisable at thumbnail.

## Geometry: exact, nothing floating
- Every pointed arch is a true two-centred arch: both arc centres on the springing line, offset
  `d = k·half-span`, radius `half-span + d`, apex rise `sqrt(a² + 2ad)` (k ≈ 0.1 shallow wide arch to
  ≈ 1.05 lancet). Panel arch point adapts to aspect so the springing never falls below the sill.
- Rose / oculus / tympanum foils are sized from their ring so neighbours and the outer ring kiss:
  foil radius `= ring radius · sin(π/n)`, centre ring solved from tangency. Head foils between lancets
  are shrunk to tangency with the sub-arch curves (`archHalfAt`).
- Petals, soufflets and flamboyant mouchettes are pointed vesica/dagger forms (two-arc construction,
  sampled); mouchettes are contained inside the arch field. Lancets share a sill, with colonnettes,
  capitals, bases, hood moulds and label stops.
- Broken Arch draws the identical seeded scene twice, clipped either side of a seeded crack, the right
  half slipped down/out, with a missing pane and fallen shards on the sill.

## Colour and materials
Glass panes use all five palette colours in mirrored, balanced assignment (seeded shuffle cycled
symmetrically across rings and rows — never random noise). Dark lead lines; larger panes carry seeded
speckle/streaks, an edge shade and a soft centre glow (small quarrels stay flat). Glazing styles:
bands, diamond quarrels (batched by colour), grid. Stone is a palette colour with block joints and a
bevel highlight; the wall is coursed stone. Grounds (seeded): Paper Wall (lightest wall, darkest stone),
Obsidian Wall (darkest wall, lifted stone), Chroma Wall (most saturated wall, muted). Printer's colour
key strip + registration mark in the bottom margin; ±2-level mono print grain in bounded strips.

Aspect adaptation: rose/oculus/wheel stay true circles; landscape arch windows gain flanking lancet
lights (or buttress pilasters when space is tight); portrait favours tall lancets (gallery under the
rose, lancets under the oculus, three cloister tiers); apse count 5/7 and cloister columns/tiers adapt.

## Families (12)
| Family [id] | Composition |
|---|---|
| Great Rose [great-rose] | Rose (8/12/16 tangent foils, petal ring, oculus flower) in an arch field; lancet gallery below in portrait, roundel gallery + flanking lights otherwise |
| Lancet Pair [lancet-pair] | Two lancets, great circle in the tracery head, colonnette between |
| Triple Lancet [triple-lancet] | Three lancets, gap foils + centre foil in the head |
| Oculus [oculus] | Thick-ringed circle (6/8 foils, quatrefoil heart) punched in a stone plate with corner foils |
| Flamboyant [flamboyant] | Three lancets under a flowing head: central soufflet, four leaning mouchettes, foils |
| Plate Tracery [plate-tracery] | Solid coursed stone plate; two diamond-glazed lancets + circle + trefoils punched through |
| Wheel Window [wheel-window] | Straight stone spokes (8/10/12), two tiers of sector panes, bossed mid-ring, hub heart |
| Apse Lights [apse-lights] | 5/7 lancets of graduated height following the apse curve |
| Cloister Arcade [cloister-arcade] | Repeated small arches on colonnettes, 2–3 tiers, spandrel foils, string courses |
| Tympanum [tympanum] | Semicircular fan of tangent foils + petals over a roundel lintel and twin door lights |
| Seven Sisters [seven-sisters] | Seven tall equal lancets, mirrored glazing, spandrel foils |
| Broken Arch [broken-arch] | One great light fractured along a seeded crack, right half slipped, pane missing |

## Traits (4)
Family · Palette · Ground (Paper / Obsidian / Chroma Wall) · Lights (real counts, e.g.
`12 Foils · 3 Lancets`, `10 Arches · 2 Tiers`, `1 Lancet · Fractured`).

## Verification
Headless Chrome harness (`/tmp`, puppeteer-core via the sandbox Chromium): contact sheet of all
12 families at 1:1 in real A30 OG / A30 VIB / NHL Teams palettes plus large 16:9 and 9:16 renders,
inspected visually (arch correctness, foil tangency, thumbnail legibility; tympanum half, diamond
coverage, flamboyant containment and glow-disc faults found and fixed). Automated check:
12 families × 3 palettes × 3 ratios (1:1, 16:9, 9:16) × 2 seeds = 108 renders — all painted,
deterministic, seeds differ, every palette colour present within distance 10, exactly 4 traits,
`forcePattern` honoured; `node --check` clean. 4K timing on this contended box is grain-dominated
(grain alone ≈ 0.5 s, TAUT comparable); TRACERY medians ≈ 0.7–1.1 s at 4096² under parallel load —
re-measure on a quiet machine before quoting a bound.
