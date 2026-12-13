# WEFT (`weft`): museum-gallery woven-ribbon poster engine (13 Dec 2026)

File: `js/engines/weft.js` · Registered id `weft`, name `WEFT` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 2 of 3 spun out of TRAKTA's `Woven Curves` family at the
user's request. TRAKTA and CIRCUITA are unchanged.

## Concept

Bold multi-stripe woven ribbon posters in pure flat high-contrast ink:

- every strand is one exact C1 centreline built from straight segments and exact circular
  arcs (Truchet quarter arcs, mirror-curve knot arcs, S-arc plait curves, rounded loops);
- each strand is drawn as 5–11 crisp parallel lines with exact offset curves, with lane
  schemes Mono, Edge Accent, Split, Alternating or Duo;
- every crossing gets a strictly alternating over/under assignment (parity BFS over strands;
  Basket Lattice uses its own plain / twill / basket rule) and every over-pass is redrawn on a
  ground-colour knockout halo;
- optional strands that would collide (crossings closer than 1.4 ribbon widths or shallower
  than ~24°) are pruned, so there are no tangled collisions;
- dominant ink strands, a second ink, and 1–2 blazing accent strands;
- no gradients, no blur, no shadows, no text.

Every weave fills the poster panel (6–7% margins) at all 7 aspect ratios.

- **Ground:** `Paper Weave` (lightest colour), `Obsidian Weave` (darkest), `Chroma Weave`
  (most vivid mid colour, only when at least 2 contrasting inks exist). About 36 / 30 / 34 when
  Chroma is possible, otherwise 58 / 42.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Print grain:** mono ±2 levels. Every palette colour stays present at distance ≤ 10.

## Families (7, `forcePattern` id in brackets)

| Family | Geometry |
|---|---|
| Orthogonal Weave [orthogonal-weave] | Truchet labyrinth of 90° arcs, straights and crossover tiles across the full grid. The 1–2 longest strands become accent strands. |
| Celtic Knot [celtic-knot] | Mirror-curve knotwork: diagonal strands bounce off the border and symmetric internal breaks on exact 90° arcs, making closed loops with alternating crossings. The 1–2 smallest loops are the jewel accents. |
| Braid Columns [braid-columns] | 1–4 flat plaits of 3, 4 or 5 strands built from tangent S-arc pairs. They run vertically, or horizontally on wide frames, with 1–2 accent strands. |
| Basket Lattice [basket-lattice] | Orthogonal or 45° diagonal warp/weft lattice in Plain 1/1, Twill 2/2 or Basket 2×2, with accent warp/weft bands. |
| Loop Garden [loop-garden] | 4–9 circles, stadiums and rounded rectangles on a jittered grid, interlocking over and under. Layouts are audited for crossing angle, crossing spacing, near misses and frame fill. |
| Split Tapestry [split-tapestry] | 2 or 3 zones: dense parallel bands woven with perpendicular wefts meet nested sweeping arches. Radial accent strands stitch across the seam, and an optional scallop zone turns the bands into serpentines. |
| Ribbon Portal [ribbon-portal] | A wreath (circle) or frame (rounded rectangle) of 8+ interlocking loops woven with 1–2 concentric rings around a crisp Bullseye or Eclipse aperture. |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Weave` / `Obsidian Weave` / `Chroma Weave`
- **Weave:** real seeded parameters, e.g. `7-Line · 4×7 Grid · 2 Accent Strands`, `7-Line · 5×3 Knot · 6 Loops`, `7-Line · 3 Columns · 5-Strand Plait`, `7-Line · Twill 2/2 · Diagonal · 2 Accent Bands`, `9-Line · 6 Loops · 1 Accent Loop`, `7-Line · 2-Zone · 10 Bands · 4 Wefts`, `7-Line · 14-Loop Frame · 2 Rings · Bullseye`.

## Verification (`node tools/weft-check.js --sheet weft-sheet.png`, headless Chrome)

- All 31 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 85–350 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (31 engines, 251 families) passes.
  The 30 existing engines are byte-identical to the reference. "One per family" for WEFT exports
  7 PNGs = 7 families in 7 palettes.

### 12-family minimum upgrade — batch 4 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Herringbone Twill [herringbone-twill] — chevron weft ribbons across straight warps, 2/2 twill reversing per chevron arm (custom over/under rule)
- Basket Medallion [basket-medallion] — radial stakes woven through concentric rounds (plain weave by parity), optional second-generation stakes, accent core
- Double-Helix Warp [double-helix-warp] — two-strand S-arc helix columns with 1–3 straight wefts woven through
- Jacquard Diamond [jacquard-diamond] — waved ±45° arc strands forming an ogee lattice, jewel / diamond motifs in each cell
- Satin Drape [satin-drape] — undulating warp folds with 5-harness satin weft floats (over 4 / under 1)

The 7 original families are unchanged and byte-identical when forced.
