# CREASE (`crease`): origami crease patterns and folded-paper tessellations (15 Dec 2026)

File: `js/engines/crease.js` · Registered id `crease`, name `CREASE` · Original engine, no source file.

## Concept
Paper engineering as picture: exact flat-foldable crease systems filling the whole canvas
edge-to-edge at every aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) — no margin, no
letterbox, no inset sheet, no reserved bands. Tessellations are phase-offset by a seeded fraction
of a cell so facets are clipped mid-facet at every frame edge and the pattern extends past all
four edges. The monumental single-sheet families (Crane Base, Square Twist, Unfolded Crane) keep
their square, scaled just past the short edge and growing with aspect (cropped by the short axis),
and a pleated surround field — expanding square rings (×1.2 per ring), slowly twisting, exactly
triangulated between rings — carries the crease pattern out to the remaining frame. The seeded
paper stock — Studio Paper (lightest palette colour), Obsidian (darkest) or Chroma Field (most
saturated) — sets speckle density/fibre colour and shading depth. Mountain creases are solid and
heavier, valley creases dashed and lighter, structural creases boldest, each with a pale halo;
fold-direction ticks, paper speckle across the whole frame, a tiny printer's colour key overlaid
on the artwork bottom-right and ±2-level mono print grain (bounded `getImageData` strips) finish
the print. An ink grout under the facets makes antialiased seams read as crease shadow.

## Geometry: exact facets, logical vertices
Every family builds facets from shared vertices, so facets tile with no gaps or overlaps and
crease lines meet at vertices. Patterns extend past the frame and are clipped exactly
(Sutherland–Hodgman per facet, Liang–Barsky per crease segment). Cell counts adapt per axis so
cells stay near-square at every aspect ratio; nothing stretches. The pleat surround's first ring
is the monumental sheet's boundary itself, subdivided to match its boundary vertices (4 per side
for crane/twist, n per side for the unfolded lattice), so adjacency colouring holds across the
seam; later rings subdivide finer (10 per side).

Facet colouring: each facet carries a preferred tone (palette sorted dark → light) from its fold
orientation against a seeded light direction, plus a structured phase (diagonal colour flow across
grids, spiral flow across radial families) and ~5 % seeded accent facets in the most saturated
colour (suppressed on the symmetric/motif families). A greedy pass over the facet adjacency graph
(shared-edge map) then guarantees neighbouring facets differ and keeps all five palette colours
prominent by area. Facet shading is two-layer: a fold-state ink/paper overlay, then a
light-direction gradient across each facet (transparent at its centre, so the pure palette colour
still reads) for fold depth.

## Families (12)
| Family [id] | Crease system |
|---|---|
| Miura Fold [miura-fold] | Parallelogram grid, alternating row offset, zigzag slanted creases against straight horizontals |
| Waterbomb Base [waterbomb-base] | Square grid; alternate cells split into four triangular facets by both diagonals, the rest by one diagonal |
| Yoshimura Buckling [yoshimura-buckling] | Offset vertex rows triangulated into the diamond buckling pattern, horizontal creases through the vertices |
| Twist Fold [twist-fold] | Grid of twist units (near-square, aspect-adapted, phase-offset so units crop at every edge): central rotated accent square, pleat triangles radiating to the unit grid, twist sign alternating checkerboard |
| Herringbone Tessellation [herringbone-tessellation] | Chevron pleat columns: vertex columns slant opposite ways on alternate rows, trapezoid facets |
| Diamond Tessellation [diamond-tessellation] | Harlequin diamond tiling, each diamond split by its horizontal fold |
| Pleat Fan [pleat-fan] | Radiating pleats from a seeded edge/corner point with arc boundaries, annular-sector facets, hub at the pivot; ring count adapts to fan radius so sectors stay near-square |
| Crane Base [crane-base] | Bird-base crease pattern as a monumental square (8 mirrored octants with an inner scaled ring, 88 facets) in a pleated square-ring surround field |
| Hyperbolic Paraboloid [hyperbolic-paraboloid] | Concentric curved creases with twisted radial pleats (sector boundaries rotate ring by ring), accent hub |
| Square Twist [square-twist] | One monumental twist in a pleat field: central rotated square split into four facets by its valley diagonals, bold mountain/valley rings, two pleat rings out to the square boundary, then the surround field |
| Mountain Valley [mountain-valley] | The assignment itself is the picture: seeded motif (diamond rings / circle rings / chevron / cross) bands the field dark/light, crease type follows the band, bold motif outlines over the field |
| Unfolded Crane [unfolded-crane] | Complex-model crease pattern as a monumental square in a pleat field: seeded jittered lattice triangulated with exact bilateral symmetry (geometry, diagonals and colour), long structural creases (diagonals, midlines, kite lines, central diamond) over it |

## Traits (4)
Family · Palette · Paper (Studio Paper / Obsidian / Chroma Field) · Folds (real counts of drawn
facets and clipped mountain/valley crease segments, e.g. `138 Facets · 96 Mountain · 104 Valley`).

## Verification
Full-canvas polish (15 Dec 2026): headless Chrome harness, 12 families × 7 ratios (1:1, 16:9,
9:16, 4:3, 3:4, 7:5, 5:7) = 84 renders per seed, edge-band non-modal % (outer 2 % band):
before median 0.7 / worst 0; after median ≈74–75 / worst 44.9 (seed polish1) and 39.1 (seedB) —
every edge band contains multiple facets. Families contact sheet and 16:9 / 9:16 renders of the
surround families inspected visually (full bleed, exact tiling, no gaps, M/V hierarchy, key
overlay small on artwork). Spot checks: all five palette colours present exactly (min distance
0.0) with area shares ≈11–29 %; exactly 4 traits with real counts; `node --check` clean; seeded
rng only, no `Math.random`; bounded ops (facet gradients only above a size floor, speckle capped,
grain in bounded strips, no offscreens).
