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

## Aspect handling
`render(ctx,width,height,rng,options)`; both layers receive width/height. Layouts already split by W/H; Orthogonal cols/rows and Tertiary Grid dims now scale with sqrt(aspect) so module proportions and counts stay close to the square grid, Staggered row counts adapt to frame orientation, wave frequency follows the short edge, and W-based line widths/radii use min(w,h). Grain/fleck counts remain area-based. At 1:1 all counts, values and rng consumption are exactly as before.

### 12-family minimum upgrade — batch 5 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Harmonic Series [Harmonic Series] — overtone ladder along the long edge: band n is ~1/n wide and divided into n equal partials
- Standing Wave [Standing Wave] — node / antinode bands of a 2-4 mode standing wave: antinodes swell into wide bands of few large cells, nodes pinch into narrow bands of many small cells
- Beat Frequency [Beat Frequency] — two near-equal periods superposed on both axes beat into a rhythmic grid of wide, narrow and sliver cells
- Spectrum Bars [Spectrum Bars] — equaliser: each frequency bin is a solid level bar topped by a column of discrete meter segments
- Concentric Chamber [Concentric Chamber] — 3-4 nested rectangular frames cut into wall panels around a core, like the modes of a resonant room

The 7 original layouts are unchanged and byte-identical when forced.
