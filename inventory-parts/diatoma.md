# DIATOMA (`diatoma`): microscopy specimen plates of diatoms and radiolaria (15 Dec 2026)

File: `js/engines/diatoma.js` · Registered id `diatoma`, name `DIATOMA` · Original engine, no source file.
Not yet wired into `index.html` / `README.md` / `INVENTORY.md` (integration left to the parent task; other engines
were being built in parallel).

## Concept
Biological morphogenesis / natural-history engraving — a territory the catalogue did not cover. Every artwork is an
engraved specimen plate: one monumental hero frustule centred and filling roughly 80–90 % of the short edge, drawn
with the organism's exact symmetry, fine hairline detail that rewards 4K (ribs, stippled areolae, hatch relief on
one side), small satellite specimens at opposite corners for scale, and plate furniture (double plate border with
corner diamonds and index ticks, microscope reticle ring with degree ticks and crosshair hairlines, scale bar with
ticks labelled 10 µm, a plate caption `PL. VII · FIG. 8 · ×400` on a ground-colour plaque, and a printer's colour
key strip in the bottom margin). ±2-level mono print grain in bounded strips.

## Colour roles and grounds
Ground is seeded: **Paper Plate** (lightest palette colour, faint ruled plate paper), **Obsidian Field** (darkest,
dust stipple) or **Chroma Field** (most saturated, broad tonal rings). Of the remaining colours, Ink is the one
furthest from the ground (outlines, ribs, furniture), Shell is a tonal step from the ground (the frustule body),
and the two accents split as pore accent (furthest from the shell, so areolae read) and rim accent. All five
palette colours carry real area in the artwork itself (ground, shell fill, ink ribs/outlines, pore dots, segmented
rim / nodules / spines), before the colour key. Accent assignment follows the organism's symmetry: rotational
sector patterns on radial forms, mirrored colour ranks on pennate striae and crescent pore rows, alternating rim
segments, palindromic rim colours along a chain colony, ring-band colours on the sieve lattice.

## Families (12)
| Family [id] | Specimen |
|---|---|
| Centric Disc [centric-disc] | radial ribs (36–60, seeded) with finer secondary striae, concentric rings, areolae rows doubling in the outer field, segmented marginal ring with processes and tip nodes, central rosette |
| Pennate Valve [pennate-valve] | elongated lens/boat outline along the long axis, central raphe with central + polar nodules, radiate transverse striae (72–96) mirrored both sides, pore rows along each stria, marginal rim band and pore row |
| Radiolarian [radiolarian] | three lattice shells with open zones between (ground shows through), radial beams with nodes, hexagonal areolae on the middle shell, outer spines, central capsule and nucleus |
| Chain Colony [chain-colony] | 5–9 linked cells on a shallow arc along the long axis, crossing setae from the cell corners (Chaetoceros-like), girdle bands, pore grid, palindromic rim colours |
| Triangle Form [triangle-form] | three-fold rounded-triangle outline (Triceratium-like), scaled concentric outlines, radial ribs (multiple of 3), corner processes and nodes, central triangle |
| Crescent Form [crescent-form] | crescent valve (Eunotia-like), bands from both centres and fanning ribs clipped to the crescent, mirrored pore rows, spine nodule, tip processes |
| Spined Sphere [spined-sphere] | centric shell ringed by 24–36 long barbed spines with accent tips |
| Sieve Plate [sieve-plate] | hexagonal areolae lattice (roughly 400–550 cells) inside a segmented rim, faint radial ribs beneath, hatch relief |
| Girdle View [girdle-view] | the drum from the side: barrel outline along the long axis, five horizontal bands, vertical ribs, pore rows per band, end caps |
| Twin Valves [twin-valves] | two separated centric valves (epitheca/hypotheca) offset along the long axis, dashed girdle connectors between them |
| Star Colony [star-colony] | 10–14 pennate cells radiating from a hub (Asterionella-like), alternating accent swap, hub pore ring |
| Fossil Bed [fossil-bed] | 10–12 smaller specimens (centric / pennate / triangle / crescent) in wavy sediment strata, Poisson-ish placement with minimum distance, arc-shard fragments kept clear of specimens |

Aspect adaptation: hero specimens stay true-shaped and centred (a circle stays a circle); pennate, chain, girdle
and twin forms use the long axis; fossil beds spread over the whole plate. Pore counts are bounded (roughly
200–1,900 counted pores per artwork, far under the 20k cap).

## Traits (4)
Family · Palette · Ground (Paper Plate / Obsidian Field / Chroma Field) · Specimen (counted values, e.g.
`48 Ribs · 1,036 Pores · 24 Processes`, `88 Striae · 528 Pores`, `474 Areolae · 20 Ribs`,
`10 Specimens · 1,540 Pores`). Pores are counted as drawn for the hero specimen (satellites and fragments are not
counted); ribs / striae / spines / cells are the seeded structural counts.

## Verification
Headless Chrome (puppeteer-core, `/opt/meta-chromium/chrome` with the Hatch WebGL domain-policy flags) harness in
`/tmp/diatoma/` loading `js/universal/rng.js` + real palettes from `a30-og.js`, `a30-vib.js`, `nhl-teams.js` +
`diatoma.js`: contact sheet of all 12 families at 1:1 (560 px, palettes rotated across the three sets) plus large
16:9 (1600×900) and 9:16 (900×1600) renders, read visually — thumbnail legibility, exact symmetry, no disconnected
elements; Chain Colony and Girdle View were densified after the first sheet (they read too plain), Pennate narrowed,
caption given a backing plaque, shadows made black (ink-coloured shadows glowed on dark grounds), satellites inset
further on the long axis so they clear the scale bar and colour key.
Matrix check: 12 families × 3 palettes × 3 ratios (1:1, 16:9, 9:16) × 2 seeds = **216 renders, 0 fails** —
painted (alpha + colour variety), exact determinism, seeds differ, every palette colour within distance 10 in
pixels, exactly 4 traits, `forcePattern` honoured, `coloursUsed` matches the palette. `node --check` clean, no
`Math.random`. 4K timing (min of 2–3, under parallel-agent CPU contention): DIATOMA 4096×4096 ≈ 0.93 s against
TAUT ≈ 1.01 s in the same session, of which the shared ±2 grain pass alone measured ≈ 0.72 s; per-family 4096²
renders ranged 0.86–1.32 s under that contention. Not verified: in-app integration (index registration, family
export check) — deliberately untouched for the parent task.
