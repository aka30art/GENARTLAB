# Contour Field (`contour-field`)

Source: `~/workspace/user/files/contour_field_engine.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/contour-field.js`

## Rendering tech (original)
- Inline SVG. `makeField()` builds SVG `<path>` strings (180-segment main
  contours, 240-segment secondary contours, accent bars) over a background
  `<rect>`, injected into an `<svg id="art">`. Canvas ratios 9:16 … 7:5
  (900×1600 … 1600×900). PNG export rasterised the SVG via `Image` + canvas
  at 4096px long edge; batch ZIP export (hand-rolled CRC32/ZIP writer).
- Adapted module draws the same geometry synchronously with Canvas2D paths
  (`moveTo`/`lineTo`/`stroke`, `globalAlpha` for path opacity) on a square.

## Randomness source (original)
- `Math.random()` everywhere via `rand(a,b)` / `pick(a)` helpers. No seed;
  the displayed "edition seed" was a random label, not a reproducible seed.
- Quirks preserved faithfully (now driven by `rng`): the ripple frequency
  `rand(2.5,4.8)` and bend amount are re-rolled for every point; the
  secondary-system and accent-bar loop counts re-roll `floor(rand(...))`
  on every iteration; accent cadence divisor `floor(rand(7,13))` re-rolls
  per main path.

## Colour system (original)
- 30 built-in palettes ("A30" reference), 5–6 hex colours each. First colour
  = background (often dark, e.g. Nocturne `#1F222B`), rest = ink, picked at
  random per path. Accent = a red/rust ink colour when present
  (`r>100 && r>g*1.23 && r>b*1.15`), else any ink; accent used on a cadence
  in the main field, every 6th secondary contour, and for the accent bars.

## Main render entry point (original)
- `makeField()` — picks palette/ratio, generates all paths, updates DOM
  readouts. Everything else is shell: ratio select, Generate / Export SVG /
  Export 4K PNG / batch ZIP buttons, palette/seed readouts, swatches.

## External dependencies
- None. No libraries, no fonts, no CDN ("Static artwork, true vector paths,
  no external libraries"). Module likewise has zero dependencies and does
  not touch `document` at all.

## Shell vs engine / separability
- Cleanly separable. The engine is the path maths inside `makeField()`
  (main field, secondary field, accent bars, `isRed`); the shell is the
  page layout, controls, SVG/PNG/ZIP export and readouts. Only coupling was
  reading the ratio from the DOM and writing readouts — both dropped.

## Adaptation changes
- Square canvas (`w = h = size`) instead of selectable ratios; geometry
  proportions/ranges unchanged.
- All `Math.random` replaced by supplied seeded `rng`
  (`rng.range` / `rng.int` / `rng.pick`); same seed ⇒ same artwork.
- SVG path strings → Canvas2D strokes. Stroke widths (1.1–3.2 main,
  1–2.5 secondary, 4–10 bars) scaled by `size/1000`, matching the original
  behaviour where the SVG was scaled up for 4K PNG export. Accent-bar
  vertical jitter (±5) scaled the same way.
- External palette: `supportsExternalPalette: true` (per universal-palette
  decision). Lightest palette colour = background; all remaining colours
  are guaranteed visible ink — the first main paths cycle a shuffled queue
  of every ink colour, then the original random pick / red-accent cadence
  takes over. Returns `paletteName = options.paletteName` and
  `coloursUsed` = colours actually drawn.
- Identity flag (honest): forcing lightest-as-background removes the
  original dark-ground palettes (Nocturne, Night Market, Old Library…)
  whenever an external palette is supplied — the artwork is always on a
  light ground, and the lightest ink colour can sit at low contrast on it.
  Geometry, line character and red-accent priority are unchanged. With
  `options.palette = null` the module falls back to the original 30
  palettes with original background-first behaviour and returns that
  palette's name.

## Traits honesty
- `density: false`, returns `density: null` — original has no Density
  parameter (line count 38–67 is internal, not a named trait; not faked).
- `disc: false`, returns `discPercent: null` — the field is an elliptical
  contour system, there is no disc.
- `pattern: 'Contour Field'` (no pattern variants in original).

## Verification
- `node --check` passes. Node stub-canvas smoke test (seeds 1, 42, 987654,
  size 512, 6-colour external palette): all palette colours used, lightest
  as background, identical return value + draw-op counts on re-render with
  same seed; null-palette fallback also exercised.

## Aspect handling
`render(ctx,width,height,rng,options)`. Contour radii are elliptical (sx from width, sy from height) and centres/extents use w and h separately, so both contour systems fill any frame; stroke width, bend and accent-bar length use the area scale sqrt(w*h)/1000. At 1:1 all values and rng consumption are exactly as before.
