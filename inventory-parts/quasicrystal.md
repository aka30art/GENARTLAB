# QUASICRYSTAL (`quasicrystal`): exact aperiodic Penrose tiling (15 Dec 2026)

File: `js/engines/quasicrystal.js` · Registered id `quasicrystal`, name `QUASICRYSTAL` · Original engine, no source file.
Integration pending: `index.html`, `README.md` and `INVENTORY.md` were deliberately not edited (parallel engine work);
the parent/integrator wires the script tag and counts.

## Concept
Fivefold symmetry without periodicity — the one order the catalogue did not have. Every artwork is a mathematically
exact Penrose tiling (no gaps, no overlaps, no decorative fake pentagons) presented as a monumental gallery panel:
tiling clipped cleanly at a double-ruled panel edge (~90 % of the short edge), ground margin with a faint decagon
ghost and registration marks, family caption with φ, printer's colour key strip, ±2-level mono print grain.

## Geometry: Robinson-triangle subdivision at φ
Seed configurations are a decagonal wheel of 10 golden triangles with alternating mirror (the sun/star centre), the
same wheel cropped off-centre, the wheel as a medallion disc, or a single golden gnomon wedge. Inflation uses the
standard rules with φ = (1+√5)/2:

- colour 0 (golden triangle) A,B,C: P = A+(B−A)/φ → (0,C,P,B), (1,P,C,A)
- colour 1 (gnomon): Q = B+(A−B)/φ, R = B+(C−B)/φ → (1,R,C,A), (1,Q,R,B), (0,R,Q,A)

Depth 4–7 by family (+1 on wide/portrait formats where the count allows; hard cap 20,000 triangles, actual maximum
≈ 8,400 total / ≈ 4,300 visible). Uniform scale only — the patch is scaled and centred (or offset) to fill the panel,
never stretched; landscape/portrait get the extra inflation level so tile size stays even.

## Colouring laws (all five palette colours are tile classes in every render)
Seeded permutation assigns the five palette colours to five classes; the law decides the class: tile type × ring
parity with a highlighted centre (Kite & Dart), longest-edge orientation class — five directions (Rhombus P3,
Inflation III, Diffraction, Fivefold Field), decagon sector (Rosette), inflation ancestry — supertile two levels up,
hashed to five classes (Inflation I/II, Golden Gnomon), distance rings from the patch centre (Cartwheel), tile type ×
mirror chirality with highlighted centre (Sun & Star), tile type × mirror with the fifth colour carried by the bars
(Ammann Bars). Lead lines are the unique tile edges, stroked once; interiors are flat with subtle seeded speckle.

## Overlays
Matching-rule arcs centred on each tile's apex (Kite & Dart, Rosette, Sun & Star, Golden Gnomon); thick/thin rhombus
outlines seated on high-degree vertices with edges on the five directions (Rhombus P3); supertile outlines two levels
up, plus one level up faint (Inflation I/II/III — the hierarchy made visible); ringed sun/star vertices, degree ≥ 7
(Cartwheel, Sun & Star; smaller dots in Fivefold Field); Ammann bars — five families of straight lines through tiling
vertices along the five edge directions, spacing taken from the tiling's own vertex projections (Fibonacci-like);
diffraction — faint pre-blended tiling over a dark panel with bright spots at exact tile vertices, size/intensity
falling off from the centre, colour by ring, halo on degree ≥ 8 vertices, faint tenfold guide rings.

## Grounds
Seeded Paper (lightest palette colour) / Obsidian (darkest) / Chroma (most saturated mid colour), named in the Ground
trait. Diffraction is biased to Obsidian, Rosette to Paper/Chroma. The medallion panel behind the disc takes the
colour furthest from the ground.

## Families (12)
| Family [id] | Seed / depth | Colouring law / overlay |
|---|---|---|
| Penrose Kite & Dart [kite-dart] | wheel, 5 | type × ring parity, centre class; matching arcs |
| Rhombus P3 [rhombus-p3] | wheel, 6 | orientation class; rhombus outlines on vertex hubs |
| Decagonal Rosette [decagonal-rosette] | medallion disc, 5 | sector; matching arcs, decagon rim |
| Inflation I [inflation-i] | wheel, 4 | supertile ancestry; supertile outlines (monumental tiles) |
| Inflation II [inflation-ii] | wheel, 6 | supertile ancestry; outlines two levels up + one level faint |
| Inflation III [inflation-iii] | wheel, 7 | orientation class; supertile outlines |
| Cartwheel [cartwheel] | off-centre crop, 6 | distance rings; ringed star vertices |
| Sun & Star [sun-star] | wheel, 5 | type × mirror, centre class; arcs, ringed stars, central sun ring |
| Ammann Bars [ammann-bars] | wheel, 6 | type × mirror; five bar families in the fifth colour |
| Diffraction [diffraction] | wheel, 6 | orientation class, faint; vertex spots with falloff |
| Fivefold Field [fivefold-field] | off-centre crop, 7 | orientation class; vertex dots |
| Golden Gnomon [golden-gnomon] | single gnomon wedge, 7 | supertile ancestry; matching arcs |

## Traits (4)
Family · Palette · Ground (Paper / Obsidian / Chroma Ground) · Order (`Inflation 5 · 666 Tiles` — real visible tile
count after panel culling).

## Verification
Headless Chrome (puppeteer-core, harness in /tmp loading `rng.js` + `quasicrystal.js` + A30 OG / A30 VIB / NHL Teams
palettes): contact sheet of all 12 families at 1:1 plus large 16:9 (Ammann Bars, Diffraction), 9:16 (Cartwheel) and
1:1 (Kite & Dart) renders read visually — tiling gapless and exact, families distinct at thumbnail, φ caption and
colour key correct. Harness check: 12 families × 3 palettes × 3 ratios (1:1, 16:9, 9:16) × 2 seeds = 216 renders,
0 failures — painted, deterministic (same-seed re-render hash equal), seeds differ, every palette colour present in
pixels within distance 10 with ≥ 20 sampled near-pixels, exactly 4 traits, `forcePattern` honoured, no page/console
errors. `node --check` clean. 4K timing on this shared/throttled VM: 4096×2304 Inflation III ≈ 0.73 s; 4096×4096
worst families ≈ 0.8–1.5 s (TAUT baseline ≈ 1.2 s in the same environment; full-panel grain get/putImageData alone
≈ 0.35 s) — re-measure on an unthrottled machine before quoting a 4K figure.
