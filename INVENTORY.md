# INVENTORY — GENARTLAB

Extraction of the pure art engines from the user's 10 uploaded HTML files.
Originals in `workspace/user/files/` are untouched. Each engine module in
`js/engines/` contains only art generation/drawing logic — no page UI, no
DOM controls, no download code — adapted to the universal adapter interface
(see README.md). External palettes are applied universally to ALL engines
(user decision): every engine accepts `options.palette` and uses all colours
in the palette; geometry/pattern identity is kept, colours come from the
universal palette. Per-engine sections below (from the extraction workers)
note what had to change and flag where universal palette application
genuinely changes an engine's identity.

## Summary

| File | Engine id | Tech (original) | Separable? | In shell? | 4 traits |
|---|---|---|---|---|---|---|
| VIRELITH.html | virelith | Canvas 2D | Yes, clean | Yes | Mode, Palette, Detail, Tree Islands |
| Cool_shit_Gen.html | cool-shit-gen | Canvas 2D | Yes | Yes | Layout, Palette, Grid Size, Negative Space |
| contour_field_engine.html | contour-field | SVG paths | Yes, replayed on Canvas 2D | Yes | Contours, Palette, Warp, Rotation |
| VORTEX_LINES.html | vortex-lines | Canvas 2D, seeded | Yes | Yes | Density, Palette, Disc %, Stripe Angle |
| LINEFORM.html | lineform | Canvas 2D | Yes | Yes | Family, Palette, Density, Thickness |
| Lines_and_circles.html | lines-and-circles | — fragment, palettes only, **no drawing code** | **No engine present** | **No — excluded** | — |
| SPECTRA_Unlimited_Random_Palettes.html | spectra | Procedural SVG | Yes, replayed on Canvas 2D via Path2D | Yes | Motif, Palette, Shapes, System |
| gradient_morphism_engine_v1.html | gradient-morphism | Canvas 2D | Yes | Yes | Family, Palette, Elements, Glass Panels |
| GRIDS_DENZA.html | grids | Canvas 2D (500×750 portrait) | Yes | Yes | Composition, Palette, Symmetry, Background |
| RESONANCE.html | resonance | Canvas 2D | Yes | Yes | Layout, Palette, Density, Texture |

**One source file is a fragment, not an engine.** `Lines_and_circles.html`
(68 lines) contains `<!-- ... existing code ... -->` placeholders and palette
data only — no canvas, geometry, or render entry point. No geometry was
invented for it; its module preserves the palette data verbatim but is **not
loaded by the shell** (see index.html) so batches cannot contain
blank/placeholder output. It needs the complete original file from the user.
`GRIDS_FULL.html` was the same kind of fragment; the user then supplied the
complete `GRIDS_DENZA.html`, and GRIDS is now extracted and loaded (9 of 10
engines in the shell). The fragment's MATTE/PASTEL palette data is now also
extracted as the Matte 30 and Pastel 30 palette sets (user decision,
GENARTLAB).

## Palette sets

Extracted programmatically (pdftotext + parsing), exact names/HEX as written.
Counts match each file's own stated totals. Modules in `js/palettes/`,
registry in `js/palettes/registry.js`.

| Set | Source file | Palettes | Colours/palette | Extraction |
|---|---|---|---|---|
| Three-Colour Palette (16 schemes) | THREE-COLOUR PALETTE image (transcribed earlier, reused) | 16 | 3 | Complete |
| Original 30 | A30-palette.pdf | 30 | 5–6 | Complete |
| Vibrant Neon 30 | Vibrant_Neon_30_Palettes.pdf | 30 | 6 | Complete |
| Colour Palette Collection | colour_palette_collection_updated.pdf | 30 | 2–3 | Complete (30 palettes · 65 colours, as stated) |
| Colour Palette Collection — Neon / Oversaturated | colour_palette_collection_neon_oversaturated.pdf | 30 | 2–3 | Complete (65 HEX; same names/order as updated edition) |
| Vivid Tonal — 20 Colour Palettes | vivid_tonal_20_palette_collection.pdf | 20 | 5 | Complete (100 colours, as stated) |
| Five New Duos (MODULAR1) | MODULAR1.pdf | 5 | 2 | Complete (5 palettes · 10 colours, as stated) |
| Lifestyle Duos (MODULAR1 Category) | MODULAR1_Category.pdf | 8 | 2 | Complete (8 categories · 16 colours, as stated) |
| SPECTRA — The Chromatic Atlas | SPECTRA_The_Chromatic_Atlas.pdf | 20 | 2–5 | Complete (20 palettes · 70 entries, as stated) |
| Matte 30 | GRIDS_FULL.html (MATTE_PALETTES) | 30 | 14 source slots (6 unique) | Complete (30 × 14 verified against source) |
| Pastel 30 | GRIDS_FULL.html (PASTEL_PALETTES) | 30 | 14 source slots (5 unique) | Complete (30 × 14 verified against source) |

**Total: 249 palettes across 11 sets**, plus "Fully Random — All Palettes
Combined" in the selector.

Files with **no concrete palette data** (instructions only, 0 HEX values —
no set fabricated from them):
- `TCG_Palette_Card_Master_Prompt.pdf` — master prompt for turning a supplied
  palette into a TCG-style card; explicitly says never invent colours.
- `ART_DNA_Cinematic_Graphic_Precisionism_Master_Prompt.pdf` — visual-system
  master prompt (restricted colour, role assignment); no named palettes/HEX.

Overlaps (sets kept separate as provided; no exact duplicate palettes across
any sets — verified by colour-set comparison):
- Colour Palette Collection vs Neon/Oversaturated: same 30 palette names and
  order, different (neon-pushed) HEX values — two editions, both kept.
- Original 30 vs Vibrant Neon 30: same 30 names, different HEX — both kept.
- Colour Palette Collection contains 9 palettes that are exact 2-colour
  subsets of Three-Colour schemes (e.g. Plum + Milk ⊂ Combo 05,
  Cyprus + Sand ⊂ Combo 04, Night + Kiwi ⊂ Combo 01). Three more are
  near-subsets differing by one HEX digit from the image transcription
  (Dutch White #EFDFBB vs #EFDFB8; Deep Olive Green #313B2F vs #31382F;
  Paynes Grey #536878 vs #53687B) — each file's values kept exactly as written.
- MODULAR1 (Five New Duos) vs MODULAR1_Category (Lifestyle Duos): different
  palettes, no overlap despite similar naming.


## GENARTLAB decisions (supersede earlier trait/palette notes below)

User decisions applied for GENARTLAB (`aka30art/GENARTLAB`):
Matte 30 and Pastel 30 are palette sets; collections do not all share the
same traits — each engine defines its own 4 traits from real parameters;
palette application is adjusted per engine for best ground/contrast identity.

Per-engine traits and palette roles are tabulated in README.md
("Per-collection traits" and "Palette application per engine"). In short:
Virelith keeps its 82% dark / 18% light ground hierarchy; Generative
Geometric Art and SPECTRA use the darkest colour as ground/dominant;
Contour Field, Vortex Lines and LINEFORM use a dark ground when the palette
has a genuinely dark colour, otherwise a light ground; GRIDS restores its
original 50/50 dark/light background flip; Gradient Morphism keeps supplied
order with every colour as a base-gradient stop; RESONANCE keeps
lightest-background / darkest-ink roles. All colours in every individual
palette are used visibly in all engines. Earlier per-engine sections below
are the extraction record; where they describe lightest-as-background or
Density/Disc-only traits, this section and README.md supersede them.

---

# Virelith — Living Currents (`virelith`)

Source: `~/workspace/user/files/VIRELITH.html` (title "LIVING CURRENTS — River System Generator").
Module: `~/workspace/genesis-universal/js/engines/virelith.js`, display name "Virelith — Living Currents", `supportsExternalPalette: true`.

## Rendering tech
Canvas 2D only, originally a 900×1200 (3:4) opaque canvas (`alpha:false`). No WebGL, no real SVG drawing — the "Export SVG" button wrapped the canvas PNG in an SVG `<image>` element. Drawing is synchronous path/arc/ellipse work: watershed strata, collision-aware flow streamlines traced around circular tree-islands, major ribbons, tributary branches, terrain contours, detailed tree canopies (clipped rings/spokes/leaf marks), microcells, hairline filaments, eddies, corner registration marks.

## Randomness originally
`Math.random()` was used once per artwork, only to pick a 9-digit seed. That seed was FNV-hashed (`seedRng`) into a mulberry-style PRNG (`rand()`), and every art decision went through `rand()` / `rr(a,b)` / `pick(arr)`. No `Date.now`/`performance.now` in art logic. There were no user controls feeding parameters — width, stream count, meander, detail, tree count/size, branching, clearance, mode, phase, contours/filaments on-off were all randomised inside `draw()`.

## Colour system originally
16 named three-colour palettes (e.g. "Night · Kiwi · Soft Ivory"). The three colours are sorted by luminance into dark/mid/light; background is dark 82% of the time, light 18%; water = [mid, light, dark], land = [mid, dark, light], mostly drawn at low alpha so colours layer. (Each palette object also carried identical `water`/`land` arrays that the draw code never used.) Strict three-colour discipline is a large part of the look.

## Main render entry point originally
`draw()` inside a single IIFE, called on load and by the Generate button. Helpers: `makeTrees`, `centerAt` (river centreline per mode), `flowAt`/`trace` (streamlines with smooth repulsion + hard projection out of tree exclusion discs, spatial grid for nearby trees).

## External dependencies
None. No CDN, no fonts, no libraries — inline CSS + one inline script.

## Shell vs engine
- Shell (dropped): page header/panel/stats/swatches, Generate button, 4× PNG export (raster upscale of the visible canvas), SVG-wrapper export, and the DOM meta/status/swatch updates at the end of `draw()`.
- Engine (kept): palettes, tree placement, centreline modes (braided / meandering / delta / canyon), flow tracing, and every drawing pass listed above.

## Separability — honest assessment
Very clean. One entry point, no UI inputs into parameters, no external state beyond globals (`ctx`, `W`, `H`, `activeMode`) and the DOM tail. Two real adaptation issues: the 3:4 aspect (universal interface is square) and pixel-denominated constants tuned for 900px width.

## What changed in adaptation
- Square canvas: `W = H = size`; pixel-denominated parameters (river width, meander, clearance, tree radii/margins, line widths, contour/micro/eddy radii, trace step, spatial frequencies, corner marks) scaled by `S = size/900`. Element counts unchanged, so density of detail is preserved at any size. The river now flows across a square instead of a taller 3:4 frame — composition is slightly less elongated, geometry otherwise identical.
- All randomness now comes from the supplied seeded `rng` (the original seed/PRNG layer was removed; `rr`/`pick` rebuilt on `rng`). Same seed ⇒ same artwork (verified, see below).
- Universal palette: when `options.palette` is supplied it replaces the internal palettes. Lightest colour = background; all remaining colours form both the water and land colour lists and are distributed by balanced deck cycling (shuffled cycle instead of uniform random picks) so every palette colour is visibly used; `paletteName` returns `options.paletteName`, `coloursUsed` is tracked from actual use. The "light accent" role (tree outlines, ribbon highlights, eddies, corner marks) becomes the lightest non-background colour so those marks stay visible on the light ground.
- With no external palette, the original 16 palettes and the 82/18 dark/light background rule are preserved exactly, and the palette's own name is returned.
- Dead code dropped (`blend`, `currentPalette`, `outputs`, unused `startCount`); no new visual features, traits or controls invented. No `document` use at all.

## Palette identity impact (flagged per user decision)
Moderate. Geometry, flow behaviour and alpha layering are untouched, and water/land already shared the same three colours originally. But the universal rule forces a light background always, where the original is a dark ground 82% of the time with light water highlights — the value hierarchy inverts. A universal palette with more than three colours also breaks the strict three-colour discipline, making the river multi-coloured rather than a dark/mid/light study. Implemented as instructed; the internal-palette path remains available when no palette is passed.

## Traits honesty
- `density: true` — returns the original continuous `detail` parameter (0.42–0.98), which really drives stream widths, major-ribbon count, microcell count, filament/eddies counts. It was not labelled "density" in the original UI (there were no controls), but it is the engine's real detail-density parameter, returned unmodified.
- `disc: false`, `discPercent: null` — tree-islands are many discs of varying radius; there is no single disc diameter to report, so none is faked.
- `pattern` returns the river mode actually drawn: `braided` / `meandering` / `delta` / `canyon`.

## Verification
`node --check` passes. Node stub-canvas smoke test (seeded rng with `range`/`int`/`pick`): 3 seeds at 512px with a 5-colour palette — first fill is the lightest palette colour, all 5 colours present in recorded fill/stroke styles, identical call-log hash on re-render with the same seed; internal-palette and 2-colour-palette renders also pass. 40-seed sweep at 384px with a 6-colour palette: all 4 modes produced, `coloursUsed` complete every time, no errors.

---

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

---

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

---

# Vortex Lines (`vortex-lines`)

Source: `~/workspace/user/files/VORTEX_LINES.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/vortex-lines.js`

## Rendering tech (original)
- Canvas2D on a square canvas (preview sized by container × DPR; export
  re-rendered at 4000×4000). Layers: (1) rotated diagonal background stripes
  — solid / dashed-split / pointillist-dot variants; (2) central vortex of
  concentric rings — solid bands / segmented arcs / pointillist bead rings /
  radial tick rings; (3) central core mini-circle; (4) per-pixel paper-grain
  overlay via `getImageData`/`putImageData`.
- Adapted module keeps the same Canvas2D layer stack on the supplied `ctx`.
  The grain overlay uses `ctx.getImageData`/`putImageData` only — no
  offscreen canvas, no `document` anywhere in the module.

## Randomness source (original)
- Seeded Mulberry32 PRNG. `currentSeed` itself came from `Math.random`
  (or manual seed input). `calculateSeedParameters()` drew the DNA
  parameters + palette index from `mulberry32(seed)`; then
  `renderGenerativeArt()` re-seeded a fresh `mulberry32(seed)` for geometry,
  so parameter and geometry streams were correlated.
- Adapted: single supplied seeded `rng` stream — parameters first, then
  geometry. No `Math.random`, no `Date.now`/`performance.now`.

## Colour system (original)
- Same 30 "A30" palettes as Contour Field, structured as
  `{name, background, colors[]}` — background often dark. Every stripe,
  ring segment, bead, tick and the core picked a random ink colour
  (`getRandomColor()`), so a given colour could be absent by chance.

## Main render entry point (original)
- `renderGenerativeArt(canvas, seedInput)` for drawing, fed by
  `calculateSeedParameters()` (density 15–64, centre 20–79%, scale 40–109%,
  angle 0–89°, texture 15–94%, noise 5–59%, palette index — all integers).
  Shell: Tailwind/Google-Fonts page, palette + DNA readout cards, seed
  input, Regenerate / Save High-Res buttons, loader, toasts, ResizeObserver.

## External dependencies
- Shell only: Tailwind CDN script and Google Fonts. The art engine itself
  is dependency-free vanilla Canvas2D; the module has zero dependencies.

## Shell vs engine / separability
- Cleanly separable. Engine = `mulberry32` + `calculateSeedParameters` +
  `renderGenerativeArt`; shell = everything else. Couplings removed:
  global `activeParams`/`activePaletteIndex` state and the UI readout
  update inside `calculateSeedParameters`.

## Adaptation changes
- Parameters drawn as continuous values over the original ranges
  (density 15–65, centre 20–80%, scale 40–110%, angle 0–90°,
  texture 15–95%, noise 5–60%) instead of integer quantisation, to avoid
  duplicate compositions. All other geometry formulas, probabilities
  (stripe 0.6/0.85, ring 0.3/0.6/0.85, dash-skip 0.15, pointillism gate)
  and absolute-pixel constants (segment divisor 15–40, +5 dashed gap, bead
  minimums, tick width floor) kept literal, as the original used them
  unchanged from preview up to 4000px export.
- External palette: `supportsExternalPalette: true` (per universal-palette
  decision). Lightest palette colour = background (also the core-circle
  outline); all remaining colours guaranteed visible — the first colour
  picks (large background stripes) cycle a shuffled queue of every ink
  colour, then the original random pick takes over. Returns
  `paletteName = options.paletteName`, `coloursUsed` = colours actually
  drawn (before grain overlay perturbs pixel values).
- Identity flag (honest): forcing lightest-as-background removes the
  original dark-ground palettes whenever an external palette is supplied,
  and because stripes nearly cover the ground, the lightest colour shows
  mainly in the thin inter-stripe gaps and the core outline. Geometry,
  ring/stripe character and grain are unchanged. With
  `options.palette = null` the module falls back to the original 30
  palettes with original background behaviour and returns that palette's
  name.
- Performance note: grain overlay is a per-pixel loop (16M pixels at
  4096²), as in the original 4000px export.

## Traits honesty
- `density: true` — original named Density parameter ("Complexity …
  layers"); returned value is the real continuous density used to derive
  ring count (`floor(density × 1.5 × scale)`).
- `disc: true` — the central vortex is a real disc; `discPercent` is its
  true diameter as % of canvas, `2 × 0.48 × scale × 100` (range ≈38–106%;
  can exceed 100% and bleed off-canvas, as in the original).
- `pattern: 'Vortex Lines'` (no pattern variants in original).

## Verification
- `node --check` passes. Node stub-canvas smoke test (seeds 1, 42, 987654,
  size 512, 6-colour external palette): all palette colours used, lightest
  as background, identical return value + draw-op counts on re-render with
  same seed; null-palette fallback also exercised.

---

# LINEFORM (`lineform`)

- **Source:** `~/workspace/user/files/LINEFORM.html` (606 lines, read-only, unmodified)
- **Extracted:** `~/workspace/genesis-universal/js/engines/lineform.js`
- **Interface:** `supportsExternalPalette: true`, `traits: {density: true, disc: false}`

## Tech
Pure Canvas 2D, no libraries. Original internal coordinate space is 1800×1800
(preview canvas; 3600×3600 export), centred compositions, flat line art
(no shadows). The adapter scales that space to the supplied square `size`,
fills the whole square with the background, then applies the original
void-scale (0.75–1.15), asymmetry shear (`asymmetryFactor * 0.12`) and
circular clip (radius 820) before drawing.

## Engine vs shell
- **Engine (kept, verbatim geometry):** 23 composition families — Radial Field,
  Quiet Orbit, Ribbon Bloom, Eclipse, Woven Lattice, Interference, Folded
  Petals, Orbital Mesh, Concentric Dust, Tidal Topography, Fracture Bloom,
  Helix Corridor, Sonic Fan, Drifting Rosette, Recursive Passage, Harmonic
  Mandala, Vortex Lace, Polar Interference, Orbital Flower, Phase Halo,
  Möbius Strip, Hopf Link, Borromean Rings — plus `drawSignatureFinish()`
  (organic contours, moiré ellipses, negative-space void, accent fragments,
  over-under knockouts), `lineStyle`, `hexAlpha`, and the 30 internal palettes.
- **Shell (dropped):** page HTML/CSS, Randomize/Export PNG/SVG/ZIP-batch
  buttons, batch ZIP writer (CRC32/store), PNG/SVG download, thumbnails,
  comparison grid, family grid, metadata/stamp/caption UI, geometry checker,
  and the composition quality assessor (`assessRenderedComposition`, which
  needed `document.createElement('canvas')` + `getImageData`).

## Original entry point / dependencies
Single IIFE script at end of body; startup picks family/palette/thickness,
seeds, calls `setup(); render(); updateUI(); checkGeometry();`.
No external dependencies, fonts, images or network calls in the engine.

## Randomness (original) and adaptation
Original mixed three sources: a seeded LCG (`seeded()`/`rr`/`ri`) for most
geometry, a second LCG (`random()`, mutating the global seed) for stroke
colour choice, and `Math.random()` (`uniformIndex`) for family, palette and
thickness. Density/asymmetry/void were drawn from whatever state the seeded
rng was left in, and at startup `rr()` is called before `rng` is ever
assigned, so the startup line throws before its `try` block. The original was
therefore **not reproducible from its displayed seed alone**.
Adaptation: every random decision now comes from the supplied seeded `rng`
(`rng.range`/`rng.int`, with `rng()` fallback); no `Math.random`, no
`document`. Draw order per render: family → palette (internal fallback only)
→ thickness → density/asymmetry/void → original `setup()` parameters →
family draw → signature finish. Same seed ⇒ same output (verified, below);
no seed-compatibility with the original is claimed. Continuous parameters
stay continuous (`densityFactor` 0.65–1.4, `asymmetryFactor` 0–1,
`voidFactor` 0.75–1.15, phases/radii/amplitudes via `rr`); integer counts
(spokes, rings, layers) stay integer as in the source. One change: the 5
discrete thickness levels `[1, 1.45, 2.05, 2.9, 4.0]` became a continuous
log-scale factor over the same 1–4 range.
Dropped behaviour: the original `randomize()` rejection-sampling (up to 5
attempts against a coverage/quadrant check) is not in the adapter, so rare
very sparse/dense compositions the shell would have retried can now occur.
Original quirks kept verbatim, e.g. `ri()` re-rolled inside some loop
conditions and `rr()` jitter inside point loops.

## Colour system and external palettes — identity flag
Original: 30 curated palettes, each with roles `bg` / `ink` / `accent` /
`colors[4–5]`; stroke hierarchy is accent for a small share
(`0.16 + asymmetry*0.12`), otherwise ink ~48% or a random pool colour.
Many originals are dark-ground (e.g. Nocturne, Harbor Mist).
Per the user decision, external palettes now replace internal colours:
**lightest colour = background, remaining colours cycled in order for every
stroke** (so all are used), darkest remaining = `ink` (centre gradients,
signature contours), first non-ink remaining = `accent` (signature
fragments/void framing). `paletteName` returns `options.paletteName`;
`coloursUsed` is the tracked set actually drawn.
**This does change identity:** dark-ground compositions become light-ground,
and the ink-anchor/accent-sparse hierarchy becomes equal cycling, so a
near-background palette colour will appear as low-contrast strokes and a
saturated colour gets far more coverage than the original accent share.
Geometry, alphas, line widths and the signature finish are unchanged.
With `options.palette = null`, one of the 30 original palettes is chosen via
`rng` and used with its original roles/hierarchy (then not every pool colour
is guaranteed to appear; `coloursUsed` reports what was actually drawn).

## Traits honesty
- `density: true` — returns the original metadata value
  `densityPercent = round(densityFactor * 100)` (65–140). Caveat: in the
  source this factor only scales line width slightly
  (`0.92 + 0.08 * densityFactor`); it does not change stroke counts, so it is
  a weak density signal, reported because it is the source's own trait.
- `disc: false`, `discPercent: null` — no disc-coverage trait exists in the
  source. `voidFactor`/`negativeSpacePercent` is a composition scale, not a
  disc percentage, and was not relabelled as one.
- `pattern` = the drawn family name (one of the 23 above).

## Separability
High. Draw families depend only on `ctx`, `rr`/`ri`, `lineStyle`,
`params.phase` and palette roles; extraction was mechanical (verbatim slices)
with `palettes[paletteIndex]` → resolved `activePalette`. Shell bugs not
carried over: undefined `tau` in the comparison/SVG paths, startup `rr()`
before rng assignment.

## Verification
`node --check` passes. Node stub-canvas smoke test: 60 seeds with a
6-colour external palette (all 6 colours in `coloursUsed` every time,
density 65–140, `discPercent: null`), further seeds to exercise Möbius Strip
and Orbital Flower (all 23 families seen, all colours used), 3-colour
palette, internal-palette fallback, and same-seed determinism (identical
recorded draw-op hash and return value). No visual/browser check performed.

---

# Lines and Circles (`lines-and-circles`) — BLOCKED: incomplete source

- **Source:** `~/workspace/user/files/Lines_and_circles.html` (68 lines, 4.3 KB, read-only, unmodified)
- **Written:** `~/workspace/genesis-universal/js/engines/lines-and-circles.js`
  (interface registration + preserved palettes only — **not a finished engine**)
- **Interface:** `supportsExternalPalette: true`, `traits: {density: false, disc: false}`

## What the source actually is
Not a complete HTML file. It is a fragment: `<!-- ... existing code ... -->`,
then `let metadataOutput = null;`, the 30 palettes below,
`let currentPalette = {};`, then `<!-- ... existing code ... -->` again.
There is **no** `<html>`/`<canvas>`, no drawing or geometry code, no entry
point, no event handlers, and no randomness (`Math.random` count: 0).
No other copy of this engine exists in the workspace (searched by filename
and palette content).

## Tech / dependencies / entry point
Unknown — absent from the fragment. The palette shape
`{name, bg, line1, line2, accent}` implies a canvas drawing with a background,
two line colours and an accent, but no geometry, counts, sizes, alphas or
composition rules are stated anywhere in the file.

## Colour system
30 named pastel palettes, each `{name, bg, line1, line2, accent}` (Baby Pink,
Powder Blue, Mint Green, Soft Lilac, Peach, Butter Yellow, Pastel Aqua,
Light Sage, Creamy Orange, Periwinkle, Pale Coral, Pastel Lime, Soft
Wisteria, Pastel Rose, Light Sky, Soft Chartreuse, Blush Pink, Seafoam,
Lavender Blue, Pale Apricot, Pale Jade, Pastel Mauve, Soft Cornflower, Very
Light Rose, Pale Spring Green, Light Buff, Pale Violet, Faint Terracotta,
Light Indigo, Pale Magenta), transcribed verbatim into the adapter.
Several entries are exact duplicates of others (e.g. Light Sage = Pastel
Lime, Pale Coral = Blush Pink, Powder Blue-family repeats), kept as-is.

## Shell vs engine / separability
Nothing to separate: the shell and the engine are both missing; only palette
data (and two variable declarations) survived. Separability cannot be
assessed until the full file is supplied.

## Adaptation made, and the unresolved conflict
Per the user decision the adapter declares `supportsExternalPalette: true`,
accepts `options.palette`/`paletteName`, and fills the square with the
lightest external colour (or, with no external palette, the `bg` of an
internal palette chosen via `rng`), returning that `paletteName` and
`coloursUsed: [background]`. It **cannot** use all external palette colours
visibly, because doing so requires lines/circles geometry that the source
does not contain; inventing that geometry would fabricate an engine and
break the preserve/invent-nothing rule. `pattern` therefore honestly reports
`Lines and Circles (source fragment - no drawing logic)`.
**Recommendation: exclude this engine from production batches until the
complete original file is provided**, then replace `render()` with the real
drawing logic (external palette: lightest = bg, rest cycled through the
line/accent roles) and re-verify.

## Traits honesty
`density: false`, `disc: false`, both returned values `null`. No density,
disc, pattern or layer information exists in the fragment; none was invented.

## Verification
`node --check` passes. Node stub-canvas smoke test: external 3-colour
palette fills with the lightest colour and returns the supplied
`paletteName`; internal fallback returns a named palette's `bg`; both traits
`null`. This verifies only the placeholder, not any artwork.

---

## SPECTRA (`spectra`)

- **Source:** `SPECTRA_Unlimited_Random_Palettes.html` — "QUZENU Bauhaus Generative Art Engine", procedural SVG, no external dependencies.
- **Tech:** Inline SVG. The artwork proper is a flat geometric composition (rects, circles, SVG path strings, straight strokes; no gradients/textures) built by `makeComposition` in an 860×785 window, embedded in a fixed 1024×1536 card (frame, title, palette name, rarity/family text, swatch strip, serial). 31 named Bauhaus blueprints ("Quarter-circle fields" … "Split-plane geometry"), grouped into 8 composition systems. Rarity tiers (Common 40% / Uncommon 25% / Rare 18% / Epic 12% / Legendary 5%) set family 1–5, which sets the shape budget (8/11/16/31/40) and construction-line count (2/3/5/8/11).
- **Randomness:** Already seeded (mulberry-style `rng(seed)`, seed from `crypto.getRandomValues`); no `Math.random` anywhere. Adapted to consume the supplied `rng`/`rng.range`/`rng.int`/`rng.pick` stream instead of minting its own seed. Geometry positions/radii/line spans were integer draws in the original and are now continuous `rng.range` draws over the same ranges (motif index and palette size remain discrete), widening the parameter space without changing the geometry system.
- **Colour system (original):** This is the engine's core identity — "unlimited random palettes". Default mode generates 2–5 colours perceptually: candidate palettes built in Oklch under 9 harmony strategies (analogous, complementary, split-complementary, triadic, tetradic, monochromatic, layered-tonal, controlled-dissonance, unconstrained-discovery), gamut-mapped to sRGB, compared/scored in Oklab, shortlisted from the top scoring band. Colours get roles (dominant/secondary/bridge/accent/highlight) and area weights; a "palette coverage lock" in `makeComposition` reallocates shape fills so every palette colour appears. Palette names are derived from the weighted Oklab hue/lightness/chroma profile. Alternative shell modes offered 60 curated palettes (A30 Original / Vibrant Neon A30); those catalogues were not extracted.
- **Original entry point:** `generate()` → `generateOne()` (seed → rarity → `generatePalette` → `paletteIdentity` → `makeComposition`, with localStorage uniqueness registry retries) → `render(data)` → `cardSVG(data)`.
- **Dependencies:** None. Browser built-ins only; the adaptation additionally relies on `Path2D` (to replay the original SVG path strings exactly on Canvas2D) and optionally `ctx.roundRect` (guarded; only used if a rect has `rx > 0`).
- **Shell vs engine:** Shell = page layout/controls, palette-mode select, batch/export (PNG/SVG/JSON/ZIP), card frame/text/swatches, metadata/NFT traits panel, uniqueness registry + serial in localStorage, reset. Engine = rarity draw, Oklch palette generation + naming, `makeComposition` (motifs, detail fill to budget, construction lines, coverage lock), flat-shape drawing. Dead/unused original code not extracted: duplicated `circularHueDistance`/`paletteHuePlan`, `hslToHex`, CIEDE2000 palette-similarity machinery (only fed the registry), curated palette catalogues.
- **Separability:** High. `makeComposition(r, family, palette)` is pure data (shapes/strokes lists) with no DOM access; only palette-mode selection and identity read the DOM. The card is presentation wrapped around the composition.
- **Adaptation changes:**
  - `supportsExternalPalette: true` per the universal-palette decision. **Identity flag: this replaces SPECTRA's defining feature.** With `options.palette` supplied, the unlimited Oklch palette generator, harmony strategies, role/area weights and generated palette name do not run; what remains is the Bauhaus composition system. The original generator is kept only as the no-palette fallback (`palette: null`), where it runs unchanged and returns its generated name/colours.
  - External palette handling: validated `#RRGGBB`, de-duplicated, lightest colour (by relative luminance) becomes the background, remaining colours keep supplied order; the original coverage lock then distributes all colours (lightest included) across the shapes with equal weights, so every supplied colour is visibly used. If the palette has more colours than the drawn family's shape budget, family is bumped up until the budget covers it (only affects palettes of 9+ colours; >40 colours would still fail the original coverage check). `paletteName` returns `options.paletteName`; `coloursUsed` returns the supplied palette.
  - Card shell dropped; the 860×785 composition is scaled anisotropically to fill the square (circles become very slightly elliptical, ~9% axis difference — chosen over cropping so no geometry is lost), clipped to the square, background filled with the background colour. SVG shapes replayed on Canvas2D: rect/circle natively, path strings via `Path2D` — exact geometry, not an approximation.
  - Uniqueness registry/serial/retries dropped (host owns seeding/uniqueness); a single composition is drawn per call.
- **Traits honesty:** `density: true` — returns the actual shape count drawn (the rarity-family budget, 8–40), a real measured quantity. `disc: false`, `discPercent: null` — discs appear in some motifs but there is no disc parameter or meaningful disc percentage. `pattern` returns the real blueprint name of the motif drawn. Rarity/family/composition-system are not returned (no field for them in the interface).

---

## Gradient Morphism (`gradient-morphism`)

- **Source:** `gradient_morphism_engine_v1.html` — "GRADIENT MORPHISM", autonomous generative system v1.0, single-file, dependency-free.
- **Tech:** Canvas 2D throughout (no WebGL/SVG art; its SVG export merely embeds the raster). Pipeline: base linear gradient + 4–9 radial/elliptical/linear/organic gradient "fields" (screen blending), reduced-resolution diffusion pass, 3–7 organic forms (membrane/ribbon/ellipse/contour, screen), 3–7 refractive "glass" panels (snapshot, blur, shifted-sample displacement, tint, soft edge), multi-scale diffusion, 2–4 radial lighting glows, seeded soft-light grain. Uses offscreen canvases via `document.createElement("canvas")`, `ctx.filter` blur and `Path2D` — all as in the original.
- **Randomness:** Already seeded (mulberry32, seed from `crypto.getRandomValues`); no `Math.random`. Adapted to consume the supplied `rng`/`rng.range`/`rng.int`/`rng.pick`: `buildConfig` draws from it directly and the grain pass continues the same stream (originally grain/background used seed-XOR substreams; the background substream was created but never used). Parameters were already continuous; element counts keep their original ranges as inclusive `rng.int` draws (fields 4–9, forms 3–7, glass 3–7, lighting 2–4, lobes 5–9).
- **Colour system (original):** External palette is native — a textarea of HEX colours (default "Chromatic Atmosphere": `#182B55 #386A91 #77A6B8 #C4C9B8 #E8B98B #B76D66`), validated to ≥2 colours, de-duplicated; every rendered colour derives from it, with alpha/screen blending creating intermediates. So `supportsExternalPalette: true` costs no identity here. With `palette: null` the original default palette/name are used.
- **Original entry point:** `drawPreview()` / `renderSeed(seed,w,h)` → `parsePalette()` (DOM) → `buildConfig(seed,palette,w,h)` → `renderArtwork(cfg,pal,w,h)` (own offscreen canvas) → blit to preview; exports re-render at chosen aspect/resolution.
- **Dependencies:** None external. Browser Canvas2D features: gradients, `globalCompositeOperation` (screen/soft-light/destination-in), `ctx.filter`, `Path2D`, `createImageData`.
- **Shell vs engine:** Shell = control deck (palette name/textarea, aspect ratio, resolution), seed/metadata display, PNG/SVG/batch-ZIP export, quality check (`qualityCheck` pixel scan). Engine = `buildConfig` + background/fields/forms/glass/diffusion/lighting/grain passes. Dead original code not extracted: `glassPath` (unused; `applyGlass` builds its own `Path2D`), `linearMix`/`rgbString`, ZIP writer.
- **Separability:** High. Config building and all passes are pure functions of (seed, palette, w, h); only palette parsing and preview/export touch the DOM. Aspect-ratio support dropped — the universal interface is square, which was the original's default (1:1).
- **Adaptation changes:**
  - Draws directly into the supplied `ctx` at `size×size` instead of rendering to its own canvas and blitting. Assumes the artwork origin is (0,0) on `ctx.canvas`, as the glass/diffusion passes snapshot `ctx.canvas` regions (same assumption the original made about its own canvas).
  - All-colours-visible guarantee: the base gradient now carries **every** palette colour as an evenly spaced stop, spanning the full diagonal along the original flow direction. The original base gradient used only first/middle/last colours along a shorter vector (some stops could fall outside the frame); fields/forms/glass/lighting still pick palette colours randomly as before, so the base gradient is what guarantees each colour appears. Lightest-colour background was **not** applied: the engine's identity is a dark atmospheric field built on screen blending, which a light background would wash out — palette order is preserved as supplied.
  - **Bug fix (flagged deviation):** the original `applyGlass` applied `destination-in` masking on the main artwork context, which erases everything outside the glass shape on the whole canvas. The mask is now applied to the offscreen glass overlay before compositing — the evidently intended refractive-glass effect, and required for the square to stay filled. This changes output versus the literal original (which progressively erased the artwork).
  - Palette validation relaxed: a single valid colour renders (original required ≥2); invalid entries are filtered, duplicates removed.
- **Traits honesty:** `density: true` — returns the actual major-element count drawn (fields + forms + glass). Note the original config also stored `composition.density` (0.38–0.78) but never used it in rendering, so it is not returned. `disc: false`, `discPercent: null` — no disc parameter. `pattern` returns the original family label (e.g. "CHROMATIC CLOUDS"); honesty note: the 8 families are weighted labels only — rendering never branches on family, so the label does not denote a distinct visual system.

---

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
  palette registry then 9 sets / 189 palettes (now 11 sets / 249 with
  Matte 30 + Pastel 30), ZIP writer output CRC-validated via Python `zipfile`.
- Not verified: real browser/pixel rendering, actual 4096 PNG download,
  1000-image batch end-to-end.

---

# RESONANCE (`resonance.js`)

## Source
- File: `RESONANCE.html` — complete, self-contained single-file app.
- Display name: **RESONANCE** (from `<title>RESONANCE — Generative Art</title>` / `<h1>`).
- Tech: Canvas 2D only. No WebGL, no SVG, no animation, no external dependencies
  (fonts are system stack; ZIP export is hand-written in-file).
- Original entry point: `generate()` on load / button / canvas click. It picks two
  `Math.random` seeds and calls `render(ctx, 900, 900, seed, false)` for the base
  canvas plus `render(topCtx, 900, 900, topSeed, true, true)` for a second,
  transparent overlay canvas displayed at 60% opacity. Export re-renders both
  layers at 4096×4096 and composites them.

## Engine vs shell
- Engine (kept): `PALETTES` (30), `LAYOUTS` (7), `PATTERNS` (16 motifs),
  `drawPattern`, `getRects`, `drawWaves`, `drawAnchorRings`, `microDetail`,
  `printFinish`, `grain`, and the two-pass `render` logic (base + sparse overlay).
- Shell (dropped): all HTML/CSS, header, advanced-controls panels, palette/layout/
  pattern/density/texture/rings `<select>`s, swatches, seed/artwork counters,
  status line, 4K PNG export, bulk ZIP export (CRC32/ZIP writer), event listeners.
- Dead code dropped: unused buggy `poly()` helper and unused `add()` inside
  `getRects`. No behaviour change.

## Composition identity (preserved)
- Base layer: layout system tiles the square with modules; modules are drawn
  largest-first, each with a randomly chosen motif (16), optional soft gradient
  base (50%, full texture only), optional accent ring (42%), selective
  micro-detail, and an ink outline (focal module stronger). Then optional
  translucent focal echo / big circle-or-bar wash, anchor rings, sine wave
  paths, print-finish registration marks/flecks, and 1px grain.
- Layouts (equal chance, as original random default): Orthogonal (6×9 merged
  cells), Recursive, Staggered, Golden Ratio, Pi Division,
  Log Spiral / Fibonacci, Tertiary Grid.
- Rings/wave mode, texture mode (full/grain/clean) and density
  (low/medium/high) are each re-rolled with equal chance per layer, exactly as
  the original's random defaults. The original UI could pin these; the universal
  interface has no such options, so they always roll.
- Overlay layer: independently re-rolled layout/mode/texture/density; motif
  islands are scattered inside shuffled layout rects (32% chance each, scaled
  0.38–0.82, total bounding-box area capped at 40%), outlined, at 60% opacity.
- Preserved quirks: motif 0's vertical stripes (and motif 3's panel lines)
  inherit the module base fill style, so they are effectively invisible unless
  the base is a gradient — this is the original behaviour, kept and flagged
  rather than silently "fixed". In internal-palette mode the overlay re-picks
  its own palette, so base and overlay palettes usually differ, as in the
  original.

## Randomness
- Original: internal mulberry-style `rngFactory(seed)`; seeds from `Math.random`.
- Adapted: all randomness comes from the supplied seeded `rng`
  (`rng()`, `rng.range`, `rng.int` inclusive, `rng.pick`). No `Math.random`.
  Counts use `rng.int`, continuous values (positions, radii, amplitudes,
  frequencies, scales) use `rng.range`. One rng stream serves base then
  overlay (original used two independent seeds — same distribution, different
  stream). Same seed ⇒ identical output (verified in smoke test).

## Colour system / external palette
- `supportsExternalPalette: true` (per universal user decision).
- Internal: 30 named palettes of 5–6 colours with fixed roles
  `[0]` background, `[1]` light, `[2]` ink, `[3..5]` accents. Used when
  `options.palette` is null.
- External: replaces internal colours in **both** layers. Lightest colour =
  background + light role, second-lightest = secondary light, darkest = ink
  role (outlines, linework). Module/island base fills cycle through **every**
  palette colour in order (random start offset) and motif accent roles cycle
  with stride 3, so all colours appear visibly. If a layout has too few
  modules to cycle a large palette (e.g. Log Spiral with a 14-colour palette),
  any colour that never received a base fill is drawn as a small anchor ring —
  existing geometry language of this engine; a no-op for typical 5–6 colour
  palettes. Grain/print flecks use lightest/darkest palette colours instead of
  the original pure white/black so no non-palette colours are introduced.
- Identity impact: geometry, layout/motif probabilities and texture are
  unchanged. Colour *relationships* change: original palettes are curated
  (background is not always the lightest, ink is not always the darkest), while
  external mapping is luminance-based, and base fills cycle deterministically
  instead of being random picks. This is the intended universal-palette
  behaviour, but a RESONANCE piece in an external palette will not colour-match
  the feel of its 30 internal palettes.
- Returns `paletteName` = `options.paletteName` (external) or the base layer's
  internal palette name; `coloursUsed` = the full external palette, or the
  union of base + overlay internal palette colours (they differ — see quirks).

## Adaptation changes (honest list)
1. Two canvases → one ctx. Overlay drawn directly with alpha scaled by 0.6
   instead of compositing a transparent canvas at 60% opacity. Difference:
   where overlay shapes overlap each other, colours now blend twice instead of
   the top shape winning before the 60% composite. Visually minor; avoids
   needing `document`/offscreen canvas.
2. Two seeds → one supplied rng stream (base, then overlay).
3. UI-pinnable settings (palette/layout/motif/density/texture/rings) always
   roll at the original random-default equal chances; motif is always a random
   mix per module (original random default), never a single pinned motif.
4. External-palette mapping/cycling/guarantee rings as above.
5. `pattern` trait returns the base layer's **layout** name (the composition
   system); individual module motifs are a random mix of the 16 named motifs,
   so no single motif name would be honest.

## Traits honesty
- `traits.density: true` — real original parameter (Module detail:
  Sparse/Balanced/Dense). Returned `density` is the original amount
  0.6 / 1 / 1.5, which drives 1 or 2 motif passes per module
  (`Math.max(1, Math.round(amount))`, so Sparse and Balanced both draw one
  pass — original behaviour).
- `traits.disc: false`, `discPercent: null` — circles/rings are common motifs
  but there is no disc parameter or measured disc coverage in the original;
  inventing a percentage would be dishonest.

## Separability
- Clean. Engine functions were already pure canvas drawing parameterised by a
  seeded rng; only palette/layout/etc. selection read the DOM (`$('layout')`
  etc.), replaced by equal-chance rng picks. No `document` use in the module.

## Verification
- `node --check` passes. Stub-ctx smoke test (512px, 3 seeds, internal +
  external palette): renders without error, deterministic per seed, and every
  external colour appears in recorded fills/strokes — including 1-, 2- and
  14-colour edge palettes. Not visually rendered in a browser.
- Performance note: grain draws ~1.2% of pixel count as 1px rects
  (~200k at 4096²) when texture is not "clean" — same as the original.
