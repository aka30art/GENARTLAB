# QUASICRYSTAL (`quasicrystal`): exact aperiodic Penrose tiling (15 Dec 2026)

File: `js/engines/quasicrystal.js` · Registered id `quasicrystal`, name `QUASICRYSTAL` · Original engine, no source file.
Integration pending: `index.html`, `README.md` and `INVENTORY.md` were deliberately not edited (parallel engine work);
the parent/integrator wires the script tag and counts.

## Concept
Fivefold symmetry without periodicity — the one order the catalogue did not have. Every artwork is a mathematically
exact Penrose tiling (no gaps, no overlaps, no decorative fake pentagons) presented full-bleed: the patch is
generated beyond all four edges and clipped by the frame itself — no margin, no border, no caption band, no
printer's key. ±2-level mono print grain over everything.

## Geometry: Robinson-triangle subdivision at φ
Seed configurations are a decagonal wheel of 10 golden triangles with alternating mirror (the sun/star centre), the
same wheel cropped off-centre, the wheel as a medallion disc over a muted surrounding tiling, or a single golden
gnomon wedge placed apex-behind-the-near-edge so the whole frame sits inside the 108° wedge, base past the far edge. Inflation uses the
standard rules with φ = (1+√5)/2:

- colour 0 (golden triangle) A,B,C: P = A+(B−A)/φ → (0,C,P,B), (1,P,C,A)
- colour 1 (gnomon): Q = B+(A−B)/φ, R = B+(C−B)/φ → (1,R,C,A), (1,Q,R,B), (0,R,Q,A)

Depth 4–7 by family (+1 on wide/portrait formats where the count allows; Golden Gnomon 9, or 10 past aspect 1.15,
because the wedge scale is large; hard cap 20,000 triangles). Uniform scale only — the patch is scaled and centred
(or offset) so the decagon inradius (0.951 × scale) still covers every corner, never stretched; landscape/portrait
get the extra inflation level so tile size stays even. The rosette medallion (radius 0.52 × short edge) overflows
the short edges, with a muted orientation-law surround (same wheel, larger, one or two levels deeper) filling the
corners and long-axis sides to the frame.

## Colouring laws (all five palette colours are tile classes in every render)
Seeded permutation assigns the five palette colours to five classes; the law decides the class: tile type × ring
parity with a highlighted centre (Kite & Dart), longest-edge orientation class — five directions (Rhombus P3,
Inflation III, Diffraction, Fivefold Field), decagon sector woven by radial band (Rosette), inflation ancestry — supertile two levels up,
hashed to five classes (Inflation I/II, Golden Gnomon), distance rings from the patch centre (Cartwheel), tile type ×
mirror chirality with highlighted centre (Sun & Star), tile type × mirror with the fifth colour carried by the bars
(Ammann Bars). Lead lines are the unique tile edges, stroked once; interiors are flat with subtle seeded speckle.
Colour presence is guaranteed in the artwork itself (no key strip): the kite/sun centre class is exactly the central
10 tiles at any depth (centroid radius φ^-depth — a fixed radius can contain no centroids), Ammann bars are an
exact-colour core over an ink casing, diffraction spots are exact palette-colour cores at full alpha, matching arcs
are full-alpha accent, and a safeguard recolours a spread of tiles to any class a law leaves rare/absent in the
visible crop (need ≥ max(8, 1.5 % of visible tiles); bar/spot classes exempt, they carry their own colour).

## Overlays
Matching-rule arcs centred on each tile's apex (Kite & Dart, Rosette, Sun & Star, Golden Gnomon); thick/thin rhombus
outlines seated on high-degree vertices with edges on the five directions (Rhombus P3); supertile outlines two levels
up, plus one level up faint (Inflation I/II/III — the hierarchy made visible); ringed sun/star vertices, degree ≥ 7
(Cartwheel, Sun & Star; smaller dots in Fivefold Field); Ammann bars — five families of straight lines through tiling
vertices along the five edge directions, spacing taken from the tiling's own vertex projections (Fibonacci-like);
diffraction — faint pre-blended tiling over a dark field with a pale connecting web and bright spots at exact tile
vertices right to the edges, size/intensity falling off from the centre, spot colours ordered lightest-first cycling
by ring, halo on degree ≥ 8 vertices, faint tenfold guide rings past the corners. Rhombus hubs and star/dot vertices
are greedily spread across the whole frame, not clustered centrally.

## Grounds
Seeded Paper (lightest palette colour) / Obsidian (darkest) / Chroma (most saturated mid colour), named in the Ground
trait. Diffraction is biased to Obsidian, Rosette to Paper/Chroma. With no margin the ground is the base field under
the tiling: it shows as the diffraction field and as the blend target that mutes the rosette surround. Overlay accent
is the most saturated mid colour (reads against the tiles); the Ammann bar class keeps the colour furthest from the
ground, and the kite/sun centre class is the saturated mid colour.

## Families (12)
| Family [id] | Seed / depth | Colouring law / overlay |
|---|---|---|
| Penrose Kite & Dart [kite-dart] | wheel, 5 | type × ring parity, centre class; matching arcs |
| Rhombus P3 [rhombus-p3] | wheel, 6 | orientation class; rhombus outlines on vertex hubs |
| Decagonal Rosette [decagonal-rosette] | medallion disc + muted surround, 5 | sector × radial band; matching arcs, decagon rim |
| Inflation I [inflation-i] | wheel, 4 | supertile ancestry; supertile outlines (monumental tiles) |
| Inflation II [inflation-ii] | wheel, 6 | supertile ancestry; outlines two levels up + one level faint |
| Inflation III [inflation-iii] | wheel, 7 | orientation class; supertile outlines |
| Cartwheel [cartwheel] | off-centre crop, 6 | distance rings; ringed star vertices |
| Sun & Star [sun-star] | wheel, 5 | type × mirror, centre class; arcs, ringed stars, central sun ring |
| Ammann Bars [ammann-bars] | wheel, 6 | type × mirror; five bar families in the fifth colour |
| Diffraction [diffraction] | wheel, 6 | orientation class, faint; vertex spots with falloff |
| Fivefold Field [fivefold-field] | off-centre crop, 7 | orientation class; vertex dots |
| Golden Gnomon [golden-gnomon] | single gnomon wedge containing the frame, 9–10 | supertile ancestry; matching arcs |

## Traits (4)
Family · Palette · Ground (Paper / Obsidian / Chroma Ground) · Order (`Inflation 5 · 666 Tiles` — real visible tile
count after frame culling; rosette counts surround + medallion tiles).

## Verification
Full-canvas polish 15 Dec 2026 (`/tmp/polish/render.js`, 12 families × 7 ratios = 84 renders, outer-2% edge band
non-modal %): before worst 0 % / median 0.4 % (5 % margin panel, rosette floating, gnomon wedge mostly off-panel);
after worst 39.6 % / median 72 % (default seed), worst 28.1 % / median 73.4 % (second seed) — every edge of every
family at every ratio carries tiling well past the 8 % target. Family sheets read visually at both seeds: all 12
full-bleed, tiles clipped by the frame, rosette surround fills corners, gnomon fills the frame, diffraction spots
and pale connecting web reach the edges, no labels/borders/bands. `node --check` clean, 0 page errors. Ratios sheet
in the render tool renders black (canvas height reset clears it) — ratio coverage rests on the edge stats above.
Earlier harness (pre-polish): 216 renders, 0 failures, deterministic, every palette colour present, exactly 4 traits.
Colour-presence fix 15 Dec 2026 (integration harness had 19 colour-absent fails: kite centre radius contained no
centroids at depth 5, Ammann bar colour split into sub-pixel side bands, diffraction spots at alpha 0.92 shifted
bright colours ~17): throwaway check 12 families × 3 palettes (a30-og/a30-vib/nhl-teams) × 7 ratios × 2 seeds ×
3 seed sets = 1,512 renders at harness size, every palette colour present at distance 0 (≤10 required), 0 fails;
edge coverage re-checked worst 39.6 % / median 71.9 %.
