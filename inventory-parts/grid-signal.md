# Grid Signal (`grid-signal`)

Source: `~/workspace/user/files/grid_signal_batch_engine__1.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/grid-signal.js`

## What the engine is
- "Randomized geometric signal compositions inspired by technical grids,
  symbol bands, fragmented marks and printmaking." A light paper sheet
  (originally 900×1200 portrait) with a fine (8px) + major (40px)
  technical grid inside a thin border, horizontal signal bands filled with
  small geometric marks, waveform traces across bands, mark clusters and
  scatter marks. Six named layouts; the two column layouts
  (`Columnar notation`, `Interrupted signal columns`) add a column pass of
  vertical bars + stacked marks before the bands. Honest flag: in the
  original the other four layout names do not change the drawing procedure
  at all — every layout then gets the same bands + clusters + scatter.
  That behaviour is preserved, not "fixed".
- 10 mark types (original `mark()`): outlined rect, plus, X, diagonal,
  zigzag, nested squares, solid block, 3 vertical ticks, 4-line asterisk,
  corner/L. Original probabilities/ranges kept: band height 16–53,
  band density 0.28–0.9, band block 30%, dash 13%, waveform 60%,
  clusters 10–24 of 3–13 marks, scatter 30–79 marks, column bars 65%.

## Rendering tech (original → adapted)
- Original: seeded SVG string builder (`artwork(seed, index)`), rasterised
  to PNG 2400×3200 via `Image` + canvas for export; SVG also exported.
- Adapted: the same geometry drawn synchronously with Canvas2D on the
  supplied `ctx` at `render(ctx, width, height, rng, options)`. Grid
  `<pattern>` fills become clipped grid lines; SVG opacity attributes
  become `globalAlpha`. No offscreen canvas, no `document` anywhere.

## Shell removed
- Whole batch shell: page/panels/CSS, batch count + export checkboxes,
  generate/export/collage buttons, progress bar, thumbnail grid, collage
  builder, ZIP writer (crc32), PNG/SVG/JSON/TXT export, `crypto` seed
  generation and the internal FNV/Mulberry-style `rng(seed)` — replaced by
  the supplied seeded `rng` (`rng()`, `rng.range`, `rng.int`, `rng.pick`)
  for ALL randomness. No `Math.random`.

## Palette roles
- Original: fixed paper ground `#f7f7f2`, grid lines `#e4e6df`/`#d5d9d1`,
  marks/bars/border picked randomly from one of 6 internal 5-colour
  palettes (kept as fallback only when no external palette is passed).
- External palette (`supportsExternalPalette: true`): lightest colour =
  paper ground (preserves the light-sheet identity; a dark-ground palette
  therefore renders as its lightest colour on paper — identity flag);
  every other colour is mark/bar/border ink. The second-lightest colour
  doubles as the technical-grid colour at alpha 0.22 (fine) / 0.38
  (major) over the ground. No non-palette colours are introduced; the only
  blending is alpha of palette colours (grid, border 0.65, bars 0.88,
  band blocks / solid marks 0.9), as in the original opacities.
- All unique palette colours visibly used in every render: first colour
  picks cycle a shuffled queue of all ink colours, then random pick; a
  final guarantee pass draws a solid signal block inside the frame for any
  colour still unused (normally a no-op). Ground covers the full canvas.

## Traits (exactly 4, real values)
| Trait | Source |
|---|---|
| Layout | The layout name actually drawn (`pattern` returns the same) |
| Palette | `options.paletteName` (internal palette name on fallback) |
| Bands | Counted horizontal signal bands actually drawn |
| Marks | Counted `mark()` calls actually drawn (columns + bands + clusters + scatter) |

## Aspect handling
- Fills full `width × height` at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7.
  One geometric scale `sqrt(width·height / (900·1200))` sizes every module
  (marks, band heights, grid spacing, stroke widths), so nothing is
  stretched or cropped; the frame margins scale per-axis (22/900 of width,
  22/1200 of height) and counts adapt instead: column count scales with
  width (column width stays at the original scaled size, clamped 4–40),
  bands run until the frame bottom (more bands when tall), marks run
  until the frame right edge (more per band when wide). Column bar heights
  are fractions of frame height (original 250–780 of 1200 ≈ 0.21–0.65).
  Cluster/scatter counts are unchanged (area-preserving scale).

## Identity flags
- Light-paper identity is kept even for dark palettes (lightest = ground);
  grid tint comes from the palette instead of the original fixed greys, so
  a saturated second-lightest colour tints the grid.
- Four of six layout names remain procedural no-ops, as in the original.
- Stroke widths have a 0.5px floor and grid lines are skipped below 1.5px
  spacing, so very small renders stay legible rather than exact-scale.

## Verification
- `node --check` passes.
- Stub-canvas harness (universal `GenesisRng`), long edge 512, all 7
  ratios (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) × 2 palettes (2-colour,
  6-colour) × 2 seeds: 197 checks, 0 failures — non-blank (≈7.8k–9.3k
  draw ops), same seed identical op-log + return value, different seeds
  differ, every palette colour in `coloursUsed` and in recorded draw ops,
  exactly 4 traits with Palette = `options.paletteName`. No-palette
  fallback also exercised. No visual/browser render check.

## 12-family minimum, batch 9 (final): SELFSCRIPT, GRID SIGNAL, VORTEX LINES (13 Dec 2026)

SELFSCRIPT 3 → 12, GRID SIGNAL 2 → 12 and VORTEX LINES 1 → 12 (+30; 40 engines / 529 families). Every loaded engine now has at least 12 families, and `tools/family-export-check.js` fails if any engine has fewer. The original families keep their exact code paths and rng order, so they render byte-identically when forced.

- SELFSCRIPT (each program's rule is printed in the header as its legend): Life Soup [life], Cyclic Spirals [cyclic], Turmite [turmite], Sandpile [sandpile], Maze Rule [maze], Ulam Crystal [ulam], Pascal Residues [pascal], Prime Spiral [primes], Brian's Brain [brain]
- GRID SIGNAL (same paper, technical grid, border and 10-type mark vocabulary, plus a solid ink colour key): Radar Sweep [radar], Oscilloscope [oscilloscope], Specimen Matrix [matrix], Diagonal Strata [diagonal], Spectrogram [spectrogram], Punch Tape [punchtape], Node Network [network], Seismograph [seismograph], Zoned Blueprint [zones], Barcode Ledger [barcode]
- VORTEX LINES (built only from the original stripe kinds, ring kinds, core disc and paper grain): Twin Vortices [twin], Spiral Arm [spiral], Vortex Field [field], Chevron Current [chevron], Sunburst [sunburst], Eccentric Tunnel [tunnel], Horizon Rise [horizon], Vortex Grid [grid], Crosshatch Weave [crosshatch], Rosette [rosette], Orbit Chain [orbit]. The new families compute the same grain formula with a sine recurrence. The original per-pixel Math.sin pass is left untouched, and it takes about 1.2 s at 4K square.
- `lines-and-circles` stays unloaded: its source is a fragment with palettes only and no drawing code (see above).
