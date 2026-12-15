# DIATOMA (`diatoma`): microscopy specimen plates of diatoms and radiolaria (15 Dec 2026)

File: `js/engines/diatoma.js` · Registered id `diatoma`, name `DIATOMA` · Original engine, no source file.
Not yet wired into `index.html` / `README.md` / `INVENTORY.md` (integration left to the parent task; other engines
were being built in parallel).

## Concept
Biological morphogenesis / natural-history engraving — a territory the catalogue did not cover. **Full-canvas
(15 Dec 2026 polish, "always fill whole canvas"): the specimen plate is the whole frame.** Every artwork is an
engraved plate with no margin frame and no reserved bands: one monumental hero frustule scaled up and cropped by
the edges (radial forms ≈1.15–1.25× the short edge across; pennate / chain / girdle run cropped along the long
axis; twin valves spread to crop at both long-axis edges), drawn with the organism's exact symmetry and fine
hairline detail that rewards 4K (ribs, stippled areolae, hatch relief on one side), over a worked engraved field
that reaches every edge — wavy sediment strata, diagonal engraved hatch corner to corner, an areolae pore-dot
grid, dust stipple, microscope reticle rings expanding past the frame with degree ticks and a full crosshair —
plus smaller satellite specimens cropped at all four corners and, except where the hero itself runs along the
long axis, at the long-edge midpoints (drawn under the hero, never counted in the trait). Pennate Valve is flanked
by two cropped companion valves; Crescent Form nests a smaller companion crescent in its hollow. Plate furniture
is an overlay on the artwork: microscope-stage ruler ticks flush to all four edges, corner diamonds on the frame
corners, and a bottom-edge plaque (flush to the edge, artwork cropped behind it) carrying the scale bar labelled
10 µm, the plate caption `PL. VII · FIG. 8 · ×400` and a printer's colour key. ±2-level mono print grain in
bounded strips.

## Colour roles and grounds
Ground is seeded: **Paper Plate** (lightest palette colour), **Obsidian Field** (darkest) or **Chroma Field**
(most saturated, broad tonal rings past the frame); all three carry the full worked field (strata, hatch, pore
dots, stipple, reticle) edge to edge, with hatch/strata strength adjusted per ground. Of the remaining colours, Ink is the one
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
| Pennate Valve [pennate-valve] | hero lens/boat valve cropped at both tips along the long axis, flanked by two cropped companion valves (not counted), central raphe with central + polar nodules, radiate transverse striae (up to ≈148 in wide ratios) mirrored both sides, pore rows along each stria, marginal rim band and pore row |
| Radiolarian [radiolarian] | three lattice shells with open zones between (ground shows through), radial beams with nodes, hexagonal areolae on the middle shell, outer spines, central capsule and nucleus |
| Chain Colony [chain-colony] | 5–11 tall linked cells on a shallow arc, cropped at both long-axis edges, long crossing setae from the cell corners (Chaetoceros-like) reaching the short-axis edges, girdle bands, pore grid, palindromic rim colours |
| Triangle Form [triangle-form] | three-fold rounded-triangle outline (Triceratium-like), scaled concentric outlines, radial ribs (multiple of 3), corner processes and nodes, central triangle |
| Crescent Form [crescent-form] | crescent valve (Eunotia-like) cropped at the tips, bands from both centres and fanning ribs clipped to the crescent, mirrored pore rows, spine nodule, tip processes, smaller companion crescent nested in the hollow (not counted) |
| Spined Sphere [spined-sphere] | centric shell ringed by 24–36 long barbed spines with accent tips |
| Sieve Plate [sieve-plate] | hexagonal areolae lattice (roughly 550–700 cells) inside a segmented rim cropped by the frame, faint radial ribs beneath, hatch relief |
| Girdle View [girdle-view] | the drum from the side: barrel cropped at both long-axis edges and nearly filling the short axis, five horizontal bands with fine engraved lines, vertical ribs scaled with length, pore rows per band incl. marginal rows, hatch in both valve bands, end caps |
| Twin Valves [twin-valves] | two separated centric valves (epitheca/hypotheca) spread along the long axis and cropped by both long-axis edges, dashed girdle connectors between them |
| Star Colony [star-colony] | 10–14 pennate cells radiating from a hub (Asterionella-like), alternating accent swap, hub pore ring |
| Fossil Bed [fossil-bed] | jittered grid of 9–15 specimens (centric / pennate / triangle / crescent, one larger at the centre) filling the frame with edge/corner specimens cropped by it, slight overlaps, wavy sediment strata, arc-shard fragments anywhere incl. cropped at edges |

Aspect adaptation: hero specimens stay true-shaped and centred (a circle stays a circle) but are scaled to crop
at the short-axis edges, with corner/midpoint field specimens and the worked ground filling the long-axis ends;
pennate, chain, girdle and twin forms run cropped along the long axis; fossil beds grid the whole frame. Every
family × ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) fills all four edges. Pore counts are bounded (roughly
300–2,400 counted pores per artwork, far under the 20k cap).

## Traits (4)
Family · Palette · Ground (Paper Plate / Obsidian Field / Chroma Field) · Specimen (counted values, e.g.
`52 Ribs · 800 Pores · 26 Processes`, `148 Striae · 888 Pores`, `677 Areolae · 20 Ribs`,
`15 Specimens · 2,340 Pores`). Pores are counted as drawn for the hero specimen (field specimens, pennate
flankers, the crescent companion and fragments are not counted); ribs / striae / spines / cells are the seeded
structural counts.

## Verification
Full-canvas polish (15 Dec 2026): `/tmp/polish/render.js diatoma` edge-coverage (non-modal % in the outer 2 %
band, all 12 families × 7 ratios = 84 renders) went from worst 0 % / median 0.3 % (inset plate) to **worst
22.2 % / median 48.8 %** (seed polish1) and worst 18.9 % / median 43.1 % (seed polish2) — every edge of every
family and ratio well past the ≥8 % target. Families sheet at 1:1 plus own 16:9 and 9:16 sheets (the polish
tool's ratios sheet renders blank — its own canvas-height bug; stats unaffected) read visually: heroes cropped
by the frame, corners and long-axis ends filled with field specimens and worked ground, no flat empty corners,
caption/scale/key legible on the bottom-edge overlay, no label collisions. `node --check` clean, no
`Math.random`. Not re-run: the full museum-five check (parent task) and 4K timing (op counts stay bounded —
field specimens are detail-off, sieve hexagons enlarged with the disc).
Earlier verification (pre-polish build):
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
