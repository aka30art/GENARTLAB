# CREASE (`crease`): origami crease patterns and folded-paper tessellations (15 Dec 2026)

File: `js/engines/crease.js` · Registered id `crease`, name `CREASE` · Original engine, no source file.

## Concept
Paper engineering as picture: exact flat-foldable crease systems drawn as one monumental sheet
(90 % of the short edge, clipped cleanly at the sheet edge; single-sheet families centre a
true-square sheet) on a seeded ground — Studio Paper (lightest palette colour), Obsidian
(darkest) or Chroma Field (most saturated). The sheet casts a flat-alpha drop shadow; printer's
crop marks sit in the margin with a colour key strip and registration mark in the bottom margin.
Mountain creases are solid dark lines, valley creases dashed, the sheet boundary bold; a few
fold-direction ticks, subtle seeded paper speckle inside the sheet and ±2-level mono print grain
(bounded `getImageData` strips) finish the print.

## Geometry: exact facets, logical vertices
Every family builds facets from shared vertices, so facets tile with no gaps or overlaps and
crease lines meet at vertices. Tessellations extend past the panel and are clipped exactly
(Sutherland–Hodgman per facet, Liang–Barsky per crease segment). Cell counts adapt per axis so
cells stay near-square at every aspect ratio; nothing stretches.

Facet colouring: each facet carries a preferred tone (palette sorted dark → light) from its fold
orientation against a seeded light direction, plus a structured phase (diagonal colour flow across
grids, spiral flow across radial families) and ~5 % seeded accent facets in the most saturated
colour (suppressed on the symmetric/motif families). A greedy pass over the facet adjacency graph
(shared-edge map) then guarantees neighbouring facets differ and keeps all five palette colours
prominent by area. A faint ink/paper overlay by fold state gives the facets their turned-from-light
shading.

## Families (12)
| Family [id] | Crease system |
|---|---|
| Miura Fold [miura-fold] | Parallelogram grid, alternating row offset, zigzag slanted creases against straight horizontals |
| Waterbomb Base [waterbomb-base] | Square grid; alternate cells split into four triangular facets by both diagonals, the rest by one diagonal |
| Yoshimura Buckling [yoshimura-buckling] | Offset vertex rows triangulated into the diamond buckling pattern, horizontal creases through the vertices |
| Twist Fold [twist-fold] | Grid of twist units (near-square, aspect-adapted): central rotated accent square, pleat triangles radiating to the unit grid, twist sign alternating checkerboard |
| Herringbone Tessellation [herringbone-tessellation] | Chevron pleat columns: vertex columns slant opposite ways on alternate rows, trapezoid facets |
| Diamond Tessellation [diamond-tessellation] | Harlequin diamond tiling, each diamond split by its horizontal fold |
| Pleat Fan [pleat-fan] | Radiating pleats from a seeded edge/corner point with arc boundaries, annular-sector facets, hub at the pivot |
| Crane Base [crane-base] | Bird-base crease pattern on one square sheet: both diagonals, midlines, kite lines; built as 8 mirrored octants with an inner scaled ring (88 facets) |
| Hyperbolic Paraboloid [hyperbolic-paraboloid] | Concentric curved creases with twisted radial pleats (sector boundaries rotate ring by ring), accent hub |
| Square Twist [square-twist] | One monumental twist: accent central rotated square, two pleat rings triangulated out to the sheet edge |
| Mountain Valley [mountain-valley] | The assignment itself is the picture: seeded motif (diamond rings / circle rings / chevron / cross) bands the field dark/light, crease type follows the band, bold motif outlines over the field |
| Unfolded Crane [unfolded-crane] | Complex-model crease pattern on one square sheet: seeded jittered lattice triangulated with exact bilateral symmetry (geometry, diagonals and colour), long structural creases (diagonals, midlines, kite lines, central diamond) over it |

## Traits (4)
Family · Palette · Paper (Studio Paper / Obsidian / Chroma Field) · Folds (real counts of drawn
facets and clipped mountain/valley crease segments, e.g. `88 Facets · 88 Mountain · 60 Valley`).

## Verification
Headless Chrome (puppeteer-core) harness loading `rng.js` + `crease.js` with real palettes from
A30 OG, A30 VIB and NHL Teams: contact sheet of all 12 families at 1:1 plus large 16:9 / 9:16
renders inspected visually (thumbnail legibility, exact tiling, no gaps/overlaps, M/V line system);
12 families × 3 palettes × 3 ratios (1:1, 16:9, 9:16) × 2 seeds = 216 renders: all painted,
exact determinism, seeds differ, every palette colour present in pixels (distance ≤ 10), exactly
4 traits, `forcePattern` honoured — 0 failures. `node --check` clean. 4K (4096²) render times on
the shared-CPU VM are noisy; per-family medians of 3 runs mostly 0.4–1.0 s, comparable to TAUT.
