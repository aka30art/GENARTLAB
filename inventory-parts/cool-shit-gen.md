# Generative Geometric Art (`cool-shit-gen`)

Source: `~/workspace/user/files/Cool_shit_Gen.html` (title "Generative Geometric Art v13 (Centered)").
Module: `~/workspace/genesis-universal/js/engines/cool-shit-gen.js`, display name "Generative Geometric Art" (from the file title), `supportsExternalPalette: true`.

## Rendering tech
Canvas 2D only, originally a 2048×2048 square display canvas with `image-rendering: pixelated` CSS, and an 8192×8192 export canvas. No WebGL/SVG. Structure: a macro-block grid (4×4 to 30×30 blocks) filled by one of 14 layouts (orthogonal, recursive, staggered, goldenRatio, piDivision, logSpiral, tertiary, meta-diagonal, meta-checker, meta-quarter, grid, gridDeformation, circular, agent), each block drawn with one of 14 patterns (textured fill incl. hatching/cross-hatching/stippling, triangle, circle, quarter-circle, bars, half-split, checkerboard, small checks, flower, split diagonal, nested square, cross, sine wave, Sierpinski), then post-processing: always-on colour noise, plus random vignette, scanlines, bloom and chromatic aberration. Simplex noise (bundled implementation) drives optional flow-field rotation.

## Randomness originally
`Math.random()` everywhere (63 call sites): palette pairing, every parameter, pattern choice, layout subdivision, stippling, noise placement, and the simplex seed (its permutation shuffle uses a sin-hash PRNG seeded from `Math.random()`). Nothing was reproducible, and notably the 8192px export re-ran `drawCanvas` with fresh `Math.random()` calls — the exported PNG was a new random artwork in the same layout/palette parameters, not the displayed one. `Date.now()` was used only in the export filename.

## Colour system originally
Near-black background `#111111`. 30 palettes of 12 shades each, mostly single-hue families (e.g. four blues repeated), paired harmonically — complementary / analogous / triadic / random via a hue table — into primary and secondary palettes. Optional positional colour (primary at top, secondary at bottom), negative-space blocks left as background, two-colour alpha noise over everything. Neon-saturated shades on near-black is the core identity. Data quirk preserved: two palette entries are malformed hex (`#E00E0`, `#00A3`); the original `hexToRgba` only handles 7-char hex so those become `rgba(0,0,0,a)` in noise/tertiary lines, and as a `fillStyle` an invalid value is ignored by canvas. Kept verbatim in the internal-palette path.

## Main render entry point originally
`generateAndDraw()` (randomises parameters into `lastParams`, re-seeds simplex) → `drawCanvas(ctx, width, height, params)` (layout dispatch + post-processing), wired inside a `DOMContentLoaded` handler.

## External dependencies
Tailwind CDN script for page-shell styling only, and an `Inter` font-family reference (never loaded; falls back to sans-serif). The art engine itself has zero dependencies; the simplex noise implementation is inline.

## Shell vs engine
- Shell (dropped): heading, Generate/Save buttons, Tailwind layout, 8192px PNG export (offscreen canvas + download link).
- Engine (kept): simplex noise, palettes/hues and harmonic pairing, pattern library, layout engine, positional/negative-space logic, all post-processing.

## Separability — honest assessment
Good, but stateful: the engine leaned on closure globals (`ctx`, `NUM_BLOCKS`, `unitSize`, `macroBlockPx`, offsets, current palettes, `lastSecondaryColor`, `simplex`, `noiseField`), all now per-render state inside `render()`. Two shell couplings had to be fixed: bloom/chromatic aberration called `ctx.drawImage(canvas, …)` referencing the display canvas global (even during 8192 export — a bug), and the tertiary layout read `canvas.width/height`. The module uses `ctx.canvas` for the self-drawImage post-effects (guarded if absent) and `size` for dimensions; no `document` use. Square format is native to this engine, so no aspect adaptation was needed.

## What changed in adaptation
- Every `Math.random()` replaced by the supplied seeded `rng`, including the simplex seed. Same seed ⇒ same artwork (verified below); this also fixes the original export-not-matching-display behaviour by construction.
- Universal palette: when `options.palette` is supplied it replaces the harmonic palettes entirely. Lightest colour = background (including negative-space blocks); remaining colours, darkest first, are split alternately into the primary/secondary roles the layouts already use; colour getters use balanced deck cycling instead of uniform random picks, and the always-on noise pass cycles through every non-background palette colour, so no palette colour can be missing whatever layout was drawn. `paletteName` returns `options.paletteName`; `coloursUsed` is tracked from actual getter/noise/background use.
- With no external palette, the original harmonic pairing, `#111111` background and two-colour noise are preserved, and `paletteName` returns `null` (original palettes are unnamed).
- Post-effect scaling kept as original (`scaleFactor = size/2048`). No new patterns, layouts, traits or controls invented.

## Palette identity impact (flagged per user decision)
**High — the universal palette genuinely breaks this engine's colour identity, implemented anyway as instructed.** The original look is neon single-hue shade families (12 shades per palette, harmonically paired) glowing on a near-black ground with dark negative space. Forcing the lightest universal colour as background inverts the ground to light, arbitrary palette colours replace the neon shade gradations with a few flat colours, harmonic hue pairing disappears, and bloom (`lighter` composite) on a light ground washes toward white instead of glowing. What survives intact is the geometry: layouts, patterns, grid, rotation/flow-field, and the post-processing structure. The internal-palette path remains available when no palette is passed.

## Traits honesty
- `density: true` — returns the original `gridSize` parameter (integer 4–30 blocks per side), which is what sets pattern-grid density. (The noise pass has an internal constant also named `density` = 0.20; it never varies, so reporting it as a trait would be fake — it is not returned.)
- `disc: false`, `discPercent: null` — circles/quarter-circles occur inside blocks and one layout is circular, but there is no single disc-diameter parameter, so none is faked.
- `pattern` returns the layout actually drawn (one of the 14 names above).

## Verification
`node --check` passes. Node stub-canvas smoke test (seeded rng with `range`/`int`/`pick`, stub includes `ctx.canvas`): 3 seeds at 512px with a 5-colour palette — first fill is the lightest palette colour, all 5 colours present in recorded fill/stroke styles, identical call-log hash on re-render with the same seed; internal-palette and 2-colour-palette renders also pass. 80-seed sweep at 384px with a 6-colour palette: all 14 layouts produced, `coloursUsed` complete every time, no errors.

## Aspect handling
`render(ctx,width,height,rng,options)`. Grid Size remains blocks along the short edge; COLS/ROWS expand along the long axis (rounded) so blocks stay near square and tile the full frame exactly, with per-axis block/unit sizes (`macroBlockPxX/Y`, `unitSizeX/Y`) differing only by rounding. All 14 layouts use COLS/ROWS (meta-diagonal/quarter normalised, circular rings elliptically normalised, agent/noise grids rectangular); post-effect scale follows the short edge and the vignette radius the diagonal. At 1:1 COLS=ROWS=gridSize and geometry/rng consumption are as before.
