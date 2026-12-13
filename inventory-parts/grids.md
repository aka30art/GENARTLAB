# GRIDS (`grids.js`) — integrated from GRIDS_DENZA.html

## Source
- File: `GRIDS_DENZA.html` (59 KB, 1398 lines), title "Geometric Generative
  Art (Fixed Palettes - Asymmetrical Bias)", h1 "Precise Geometric
  Generator". Complete working app supplied by the user to replace the
  earlier blocked `GRIDS_FULL.html` fragment (palette data only, no drawing
  code — that fragment and its MATTE/PASTEL palette data remain untouched in
  the original uploaded file; the placeholder module is gone).
- Display name: `GRIDS` (engine id `grids`, as before).
- Tech: Canvas 2D only. Shell dependencies (Tailwind CDN, JSZip CDN, Google
  Fonts) were page/export only and are dropped; the engine itself has no
  external dependencies.
- Original entry point: `generateArt()` → `generateRandomParams()` →
  `renderArt(ctx, 500, 750, data)` on a 500×750 logical canvas (display
  density 4, export 4096×6144).

## Engine vs shell
- Engine (kept): HSL/hex utilities, `FIXED_PALETTES`, colour-law palette
  generation, `drawPattern` (16 patterns), `drawGlobalOverlay`, the 7
  composition layouts (Orthogonal, Recursive, Staggered, GoldenRatio,
  PiDivision, LogSpiral, TertiaryGrid), `drawCanvasGrain`, `renderArt`.
- Shell (dropped): all HTML/CSS, Generate/Download/batch-ZIP buttons and
  export functions, metadata panel, status messages, resize/right-click
  handlers, event listeners.
- Separability: clean. Drawing functions were already parameterised by
  `(ctx, W, H, palette, …)`; only parameter rolling and export touched the DOM.

## Composition identity (preserved)
- 7 compositions tiling the canvas with modules; each module draws one of
  16 geometric patterns (stripes/dots, triangle+arc, rings, bars, abstract
  face, dot grid, line grid, checkerboard diagonals, sweeping arc, diagonal
  stripes, quadrant split, cross bars, double frame, hourglass, brickwork,
  concentric square target) with a dark-neutral border.
- Probabilities unchanged: 40% Symmetrical (mirrored left half), 50% overlap
  alpha, 50% soft gradients, global overlay choice, analog grain.
- `pattern` trait returns the real composition type drawn.

## Aspect ratio adaptation (portrait → square) ⚠️ identity flag
- Original is 500×750 (2:3 portrait); portrait proportions are part of its
  identity. The universal system renders square 4096×4096.
- Adaptation: the engine runs in a 500×500 logical space with ctx scaled by
  `size/500`. No shape is distorted or cropped; line widths, grain and
  min-size thresholds keep their original logical proportions.
- Layout counts that assumed portrait were scaled to keep modules square:
  Orthogonal 6×9 → 6×6; Staggered row ranges [4–8, 6–12, 5–9] →
  [3–5, 4–8, 3–6] (×500/750). Recursive / GoldenRatio / PiDivision /
  LogSpiral / TertiaryGrid already adapt to W/H and are unchanged.
- Consequence: square GRIDS pieces have fewer, squarer modules than the
  portrait originals and will read differently. This is flagged for the
  user rather than silently letterboxing or stretching.

## Colour system / external palette
- Original: 8 fixed internal palettes (DAR, EXUL, DEKAB, LOOC, KRAD, ESOR,
  OYAH, FLOG), each expanded to 12 shuffled accents (core accents repeated)
  + dark neutral `[12]` + light neutral `[13]`. Accent per module was a
  random pick from the 12, with 20% saturation modulation; canvas background
  flipped dark/light 50/50; grain was pure black/white.
- Internal palettes kept verbatim as fallback when no palette is passed
  (the shell never does that), with original flip/modulation/grain behaviour.
- External (universal, `supportsExternalPalette: true`): lightest colour =
  light neutral `[13]` and canvas background, darkest = dark neutral `[12]`,
  accents = palette colours repeated to 12 and shuffled. Accent selection
  cycles through every palette colour in shuffled order across successive
  modules (instead of random picks) so all colours are used; a guarantee
  pass draws any colour a sparse composition never reached as a small
  outlined square along the bottom edge (normally a no-op). Colours actually
  assigned to fills/strokes/gradient stops are tracked, and `coloursUsed`
  reports only those.
- External-mode deviations, flagged: background flip disabled
  (lightest-as-background rule), saturation modulation disabled (would
  introduce non-palette colours), grain uses palette neutrals instead of
  black/white. Soft gradients still shade toward a darker derived colour, as
  in the original. Geometry and probabilities are untouched.

## Randomness
- Original: unseeded randomness for parameters, plus a seeded monkey-patch
  of the global random function during render (seed from clock + random).
- Adapted: every draw consumes the supplied seeded `rng`
  (`rng()`, `rng.range`, `rng.int` inclusive, `rng.pick`). No unseeded
  randomness, no global patching. Same seed ⇒ identical output (verified).
- Symmetrical mirror uses an offscreen canvas (`document.createElement`,
  the module's only DOM use, as in Gradient Morphism), now created at device
  resolution — the original created it at logical resolution and upscaled
  it, so symmetrical pieces were blurred. Flagged fix, geometry unchanged.

## Traits honesty
- `traits.density: false`, `traits.disc: false`; `density: null`,
  `discPercent: null` (shown as `—`). The original has no density or disc
  parameter; circles appear in patterns/overlay but there is no disc
  percentage to report honestly.

## Verification
- `node --check` passes (all JS in the project).
- Stub-ctx harness: renders non-blank (~13k draw ops at 512px, mostly
  grain), different seeds differ, same seed reproduces identical draw-op
  hash, all 7 compositions occur, and every palette colour appears in
  recorded fills/strokes/gradient stops across 800 renders with 2-, 3-, 6-
  and 14-colour palettes (0 failures). Internal fixed-palette fallback and
  a 4096-size render also smoke-tested.
- Shell integration: `index.html` now loads `grids.js` (9 engines in the
  selector; `lines-and-circles` remains the only excluded fragment),
  palette registry still 9 sets / 189 palettes, ZIP writer output with a
  GRIDS traits entry (density/disc null) CRC-validated via Python `zipfile`.
- Not verified: real browser/pixel rendering, actual 4096 PNG download,
  1000-image batch end-to-end.

## Aspect handling
`render(ctx,width,height,rng,options)`. Logical space keeps a 500 short edge and expands the long edge with frame aspect (500x500 at 1:1), drawn with a uniform scale, so modules are never distorted or cropped. Orthogonal and TertiaryGrid column/row counts and Staggered column count/row ranges adapt to logical W/H (minimum counts preserve the symmetrical half-width pass at square); Recursive/GoldenRatio/PiDivision/LogSpiral already split by W/H; overlay radius/thickness use the short edge. At 1:1 logical size, counts and rng consumption are exactly as before.

### 12-family minimum upgrade — batch 5 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Isometric Lattice [IsoLattice] — a pointy-top hexagonal field of isometric cubes; every face is one GRIDS module affinely projected onto its rhombus, with dark-neutral left-face and light-neutral top-face shading
- Brick Bond [BrickBond] — masonry courses in running, Flemish or English bond; stretchers and headers are modules, mortar joints in the dark neutral
- Swiss Modular [SwissModular] — a Müller-Brockmann column grid with open gutters and baseline hairlines; modules span 1-3 columns × 1-4 fields, packed without overlap, with breathing empty fields
- Parquet Weave [ParquetWeave] — basket-weave parquet: square blocks of 2-3 planks alternating horizontal / vertical (checker or diagonal rhythm)
- Tartan Sett [TartanSett] — a mirrored tartan sett of wide and fine bands; wide crossings carry modules, fine crossings weave warp / weft colours in a twill checker with diagonal twill hatching

The 7 original compositions are unchanged and byte-identical when forced.
