# SPANDRA (`spandra`): museum-gallery neo-Bauhaus spandrel poster engine (13 Dec 2026)

File: `js/engines/spandra.js` · Registered id `spandra`, name `SPANDRA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 4 of 8 spun out of KAPSULA's `Spandrel Dance` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA and every other engine are unchanged.

## Concept

Spandrel Dance's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental spandrel posters:

- every motif is exact vector geometry on an integer-snapped module grid that fills the panel exactly: quarter-circle
  tiles (a quarter-ellipse only when snapping makes a module a pixel off square, so arcs always land on the far cell
  edges), concave spandrels (the exact corner leftover between a module and its inscribed quarter-circle),
  multi-band concentric quarter fans, 4-pointed concave pinch stars (astroids bounded by four tangent quarter-circles),
  vesica leaf lenses (two opposed quarter-circles), half discs, pole-tangent nested Bauhaus eyes and seigaiha scale fans;
- every tile is a flush integer rectangle, so seams lock with no anti-aliasing cracks;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin, with
  aspect-matched grid counts on all 7 ratios;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Quadrant Waltz [quadrant-waltz] | Multi-scale grid (3–5 modules on the short axis) of quarters, spandrels, quarter-rings, half discs, leaves, twin quarters and fans turning in a seeded sine orientation field, with 2×2 super-tiles; neighbour-contrast colouring. |
| Arch Cathedral [arch-cathedral] | 2–4 tiers (rising: smaller, more bays upward) of paired quarter-circle vaults (optionally split in two inks), concave pendentives in the wall colour, nested inner arches with keystone discs, plinth columns, capitals and stylobate bands. |
| Pinch Star [pinch-star] | Astroid lattice: every module carries a pinch star where four quarter-circles meet (full vertex discs between cells), Checker / Diagonal / Radial colouring, Diamond / Nested Star / Eye / Disc voids, Symmetric, Staggered rows or a 2×2 Hero star. |
| Wave Tiling [wave-tiling] | Horizontal ribbons whose boundaries are phase-aligned convex and concave quarter arcs (Scallop, Ogee, Pointed or Mixed waves; Aligned, Interlocked or Drift phase) with spandrel fills and optional trough dots. |
| Eye Courtyard [eye-courtyard] | Hierarchical square blocks (a 2×2 or 3×3 hero plus 2×2 and 1×1 blocks) carrying quadrant-split eye discs with spandrel corners, vesica lenses with eyes, four-spandrel star courts and single-module motifs. |
| Fan Cascade [fan-cascade] | 3–6-band spectrum quarter fans on a modular grid with dark/light spandrel corners (Bloom, Cascade, Rotor or Diagonal flow), or a seigaiha scale cascade of overlapping concentric fans. |
| Split Medallion [split-medallion] | A centred circular or oval medallion (twin medallions on 16:9 / 9:16) in four concave spandrel brackets with corner accents, 2- or 4-ink quadrant splits rotating through 2–5 concentric arcs, an eye / pinch-star / leaf-cross core and quarter-tile frieze wings. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Tiling:** real seeded parameters, e.g. `6×4 Grid · 2 Super-Tiles · 5 Motifs · Flush Seams`,
  `3×3 Star Lattice · Staggered · Checker · Nested Star`, `5 Bands · 7 Cells · Ogee Waves · Interlocked`.

## Verification (`node tools/spandra-check.js --sheet spandra-sheet.png`, headless Chrome)

- All 36 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 75–200 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (36 engines, 286 families) passes. The 35 existing
  engines are byte-identical to the reference. "One per family" for SPANDRA exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Petal Vault [petal-vault], Scallop Zipper [scallop-zipper], Pointed Arcade [pointed-arcade], Windmill Rosette [windmill-rosette], Checker Weave [checker-weave] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, colour roles via C.pick, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.
