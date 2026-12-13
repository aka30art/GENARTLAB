# TROMINA (`tromina`): museum-gallery neo-Bauhaus polyomino mosaic poster engine (13 Dec 2026)

File: `js/engines/tromina.js` · Registered id `tromina`, name `TROMINA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 7 of 8 spun out of KAPSULA's `Tromino Mosaic` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA, PERSPEKT and every other engine are unchanged.

## Concept

Tromino Mosaic's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental polyomino posters
(Czech Posterlad *Pixel Life* prints, Golomb tilings, tatami / Aztec domino mosaics, Bauhaus modular grids):

- every L-tromino, domino, tetromino and polyomino is traced as ONE unified outline of its cell union on an
  integer-snapped module grid, inset by half a razor-uniform hairline channel (even pixel widths, so edges land on whole
  pixels) or drawn with flush locked seams;
- exact circular arcs at convex corners and crisp concave fillets at inner L-elbows (pill ends where a piece is one
  cell wide, discs for 1×1 tiles);
- DSATUR graph colouring: 4-neighbouring tiles never share an ink when the palette allows it, diagonal neighbours are
  discouraged, inks that vanish against the ground are kept off tiles;
- inset Bauhaus dot / eye markers on key tiles (hero eye, elbow dots, domino pips, chamber eyes, vault cutouts);
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin, with grid
  dimensions matched to each of the 7 aspect ratios;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| L-Tromino Quilt [l-tromino-quilt] | Classic recursive Golomb divide-and-conquer L-tromino tiling of one or more 2^k blocks (4×4 or 8×8) around a hero 1×1 Bauhaus eye (other blocks keep a dot tile); Rounded Elbows, Pill Elbows or Soft Corners; elbow dots on some pieces. |
| Polyomino Stack [polyomino-stack] | Tightly packed L, T, Z, U and I tetrominoes / pentominoes locked edge to edge on a 6–9 module grid, bold corner radii, hairline, channel or flush seams, small trominoes / pills / discs as fillers. |
| Pixel Life [pixel-life] | Horizontal or vertical strata 1–3 cells thick, each repeating a seeded motif of 1×1 dots, domino / I3 pills, 2×2 discs and blocks, interlocked L-tromino pairs and disc-and-dot units. |
| Stepped Chevron [stepped-chevron] | Two-cell staircase strips cut into L-trominoes (and optional 5-cell stepped elbows), staggered herringbone phases, laid as Diagonal Waves, folded Chevrons or concentric Diamonds. |
| Corner Brackets [corner-brackets] | 1–6 nested single or double-thickness rings cut into L-brackets, U-frames or alternating both at staggered positions, embracing a Disc Chamber (concentric eye), Tromino Chamber or Dot Chamber. |
| Domino Weave [domino-weave] | Tatami, Aztec or Bauhaus (with L-trominoes) domino interlock found by a seeded depth-first search that enforces the tatami rule (no four tiles meet at a point: 0 cross faults); pill or rounded-rect tiles, occasional pips. |
| Tetromino Vault [tetromino-vault] | Oversized O, L / J, T, S / Z (and rare I) tetrominoes on a 4–6 module grid, each with a circular hole, pill slot or quarter-circle corner inlay (ground holes or ink inlays). |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Mosaic:** real seeded parameters, e.g. `8×8 Golomb · 21 L-Trominoes · Hero Eye · Rounded Elbows · Hairline`,
  `Aztec Weave · 11×16 Grid · 80 Dominoes · 0 Cross Faults · Flush`, `5 Nested Rings · 20 L-Brackets · Disc Chamber · Hairline`.

## Verification (`node tools/tromina-check.js --sheet tromina-sheet.png`, headless Chrome)

- All 39 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- Domino Weave: 0 cross faults in every render. Unavoidable colour clashes (4+ tile inks) remained in 7 of 347 renders (1–2 tile pairs each).
- 4K renders take about 75–240 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (39 engines, 307 families) passes. The 38 existing
  engines are byte-identical to the reference. "One per family" for TROMINA exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Pinwheel Mill [pinwheel-mill], Basket Weave [basket-weave], Polyomino Mandala [polyomino-mandala], Cross Quilt [cross-quilt], Tetris Towers [tetris-towers] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.

- Pinwheel Mill [pinwheel-mill]: 3×3 to 6×6 blocks of nested pinwheel rings (bars of b−1 cells) around disc hubs, with checker, uniform or counter-rotating spin.
- Basket Weave [basket-weave]: I-tromino parquet: 3×3 basketweave, a basket lattice with spacer bars and dot crossings, or a stepped brick twill, in pill or soft bars.
- Polyomino Mandala [polyomino-mandala]: a C4-symmetric rosette (one packed quadrant turned four times) around a disc hub, mirrored D2 wings on non-square frames, class-symmetric colouring and decoration.
- Cross Quilt [cross-quilt]: a plus-pentomino (Greek cross) lattice with filleted elbows, some crosses split into bars or elbows plus dots, and L-tromino edge pieces.
- Tetris Towers [tetris-towers]: a staggered skyline of tetromino-packed towers (skyline, stepped or cascade profile) with beacon caps and a disc sun in the open ground.
