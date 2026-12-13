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
- Same 30 "A30" palettes as the original Contour Field engine (removed 8 Dec 2026), structured as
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

## Aspect handling
`render(ctx,width,height,rng,options)`. Diagonal stripes span the full frame diagonal at any ratio, with stripe/dot/tick scale following the short edge so stripe count adapts to aspect; vortex rings stay circular (radius from min(w,h), never stretched into ellipses) and the paper-grain pass covers width x height. At 1:1 all values and rng consumption are exactly as before.

## 12-family minimum, batch 9 (final): SELFSCRIPT, GRID SIGNAL, VORTEX LINES (13 Dec 2026)

SELFSCRIPT 3 → 12, GRID SIGNAL 2 → 12 and VORTEX LINES 1 → 12 (+30; 40 engines / 529 families). Every loaded engine now has at least 12 families, and `tools/family-export-check.js` fails if any engine has fewer. The original families keep their exact code paths and rng order, so they render byte-identically when forced.

- SELFSCRIPT (each program's rule is printed in the header as its legend): Life Soup [life], Cyclic Spirals [cyclic], Turmite [turmite], Sandpile [sandpile], Maze Rule [maze], Ulam Crystal [ulam], Pascal Residues [pascal], Prime Spiral [primes], Brian's Brain [brain]
- GRID SIGNAL (same paper, technical grid, border and 10-type mark vocabulary, plus a solid ink colour key): Radar Sweep [radar], Oscilloscope [oscilloscope], Specimen Matrix [matrix], Diagonal Strata [diagonal], Spectrogram [spectrogram], Punch Tape [punchtape], Node Network [network], Seismograph [seismograph], Zoned Blueprint [zones], Barcode Ledger [barcode]
- VORTEX LINES (built only from the original stripe kinds, ring kinds, core disc and paper grain): Twin Vortices [twin], Spiral Arm [spiral], Vortex Field [field], Chevron Current [chevron], Sunburst [sunburst], Eccentric Tunnel [tunnel], Horizon Rise [horizon], Vortex Grid [grid], Crosshatch Weave [crosshatch], Rosette [rosette], Orbit Chain [orbit]. The new families compute the same grain formula with a sine recurrence. The original per-pixel Math.sin pass is left untouched, and it takes about 1.2 s at 4K square.
- `lines-and-circles` stays unloaded: its source is a fragment with palettes only and no drawing code (see above).
