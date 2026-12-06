# GENARTLAB

A sophisticated generative-art webapp: multiple extracted art engines under
one universal generating system. Static, no dependencies, suitable for
GitHub Pages. Repository: `aka30art/GENARTLAB`.

## Structure

```
index.html                  universal shell page
css/styles.css
js/universal/rng.js         seeded RNG + 128-bit internal seed generation
js/universal/zip.js         vanilla ZIP writer (stored entries)
js/universal/app.js         universal system: generate / export / batch / dedupe / traits
js/palettes/registry.js     palette-set registry
js/palettes/<set>.js        one module per palette set (11 sets, 249 palettes)
js/engines/<engine>.js      one module per engine — pure art logic only
INVENTORY.md                per-file extraction inventory + palette-set audit
inventory-parts/            per-engine inventory fragments
```

Engines loaded by the shell (13): Virelith, Generative Geometric Art
(Cool_shit_Gen), Contour Field, Vortex Lines, LINEFORM, SPECTRA, Gradient
Morphism, GRIDS, RESONANCE, Finite Infinity, Grid Signal, AIRFIELD,
MONOLITH.

Extracted but **not loaded** (1): `lines-and-circles` — its source file is a
fragment containing palette data only and no drawing engine. See
INVENTORY.md. Re-add its `<script>` tag in index.html once a complete
original is supplied.

## Universal adapter interface

Every engine module is a plain browser JS file registering itself:

```js
window.GenesisEngines = window.GenesisEngines || {};
window.GenesisEngines['my-engine'] = {
  id: 'my-engine',
  name: 'My Engine',
  supportsExternalPalette: true,
  render(ctx, width, height, rng, options) {
    // ctx: CanvasRenderingContext2D; width/height: frame size in px
    // (aspect ratios 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7).
    // Draw synchronously, fill the whole frame without distortion/cropping:
    // adapt layout counts/spacing/extent to width and height.
    // rng: seeded rng() -> [0,1), rng.range(a,b), rng.int(a,b), rng.pick(arr).
    //      Use rng for ALL randomness (never Math.random) so a seed reproduces.
    // options: { palette: [hex, ...], paletteName: string }
    //      External palettes apply universally to all engines. Use ALL
    //      colours in the palette visibly. Palette roles are adjusted per
    //      engine (see table below) to preserve ground/contrast identity.
    return {
      pattern: 'Pattern Name',
      paletteName: options.paletteName,
      coloursUsed: ['#...'],  // palette colours actually used
      traitList: [            // exactly 4 traits, real values for THIS engine
        { name: 'Pattern', value: 'Pattern Name' },
        { name: 'Palette', value: options.paletteName },
        { name: '...', value: '...' },
        { name: '...', value: '...' }
      ]
    };
  }
};
```

No page UI, DOM controls, download code, or event listeners in engine
modules. `document.createElement('canvas')` for offscreen work is the only
DOM use (Gradient Morphism, GRIDS symmetrical mirror).

## Per-collection traits (4 each)

Collections do not all share the same traits. Each engine reports exactly
4 traits based on real parameters/titles in that engine:

| Engine | Trait 1 | Trait 2 | Trait 3 | Trait 4 |
|---|---|---|---|---|
| Virelith | Mode | Palette | Detail | Tree Islands |
| Generative Geometric Art | Layout | Palette | Grid Size | Negative Space |
| Contour Field | Contours | Palette | Warp | Rotation |
| Vortex Lines | Density | Palette | Disc % | Stripe Angle |
| LINEFORM | Family | Palette | Density | Thickness |
| SPECTRA | Motif | Palette | Shapes | System |
| Gradient Morphism | Family | Palette | Elements | Glass Panels |
| GRIDS | Composition | Palette | Symmetry | Background |
| RESONANCE | Layout | Palette | Density | Texture |
| Finite Infinity | Category | Palette | Fusion | Radius |
| Grid Signal | Layout | Palette | Bands | Marks |
| AIRFIELD | Composition | Palette | Flow behaviour | Vortex personality |
| MONOLITH | System | Palette | Frame | Rings |

Traits are shown under the artwork (labels change per engine), in gallery
captions, and in batch ZIPs. Batch `traits.json` entries are
`{file, engine, engineName, palette, aspectRatio, width, height, traits: [{name, value} × 4]}`
(aspect ratio/dimensions are file metadata, not a 5th trait).
Batch `traits.csv` columns are
`file,engine,palette,aspect_ratio,width,height,trait1_name,trait1_value,trait2_name,trait2_value,trait3_name,trait3_value,trait4_name,trait4_value`.
Batch and single-export filenames include the ratio, e.g. `001-grids-atelier-16x9.png`.

## Palette application per engine

Universal palettes are applied to all engines and every colour in the
individual palette is used visibly. Roles are adjusted per engine so each
keeps its ground/contrast identity (no non-palette colours are introduced,
except inherent alpha/grain blending of palette colours, and each engine's
documented grain/post effects):

| Engine | Palette role assignment |
|---|---|
| Virelith | Original hierarchy preserved: darkest ground 82% / lightest ground 18%; remaining colours are water/land, opposite extreme is the highlight role |
| Generative Geometric Art | Darkest colour = ground (original near-black ground); remaining colours split into primary/secondary roles + noise |
| Contour Field | Darkest ground when the palette has a genuinely dark colour, otherwise lightest ground; all other colours are ink, red-accent priority kept |
| Vortex Lines | Darkest ground when genuinely dark, otherwise lightest ground; all other colours cycle through stripes/rings |
| LINEFORM | Darkest ground when genuinely dark, otherwise lightest ground; remaining colours cycle for strokes, opposite extreme = ink |
| SPECTRA | Darkest colour = dominant background/ground; remaining colours keep supplied order, coverage lock distributes all colours across shapes |
| Gradient Morphism | Supplied order preserved; every colour is a stop of the base gradient, fields/forms/glass/lighting pick from the palette |
| GRIDS | Lightest = light neutral, darkest = dark neutral, original 50/50 dark/light background flip restored; accents cycle through all colours |
| RESONANCE | Lightest = background/light role, second-lightest = secondary light, darkest = ink; module bases cycle through all colours |
| Finite Infinity | Darkest ground when genuinely dark, otherwise lightest; ink = opposite extreme (frame + lead motif); remaining colours cycle through motifs; guarantee discs for any colour a sparse category misses |
| Grid Signal | Lightest = paper ground (light-sheet identity); all other colours = ink, second-lightest doubles as grid colour at low alpha |
| AIRFIELD | Darkest = deep ground; remaining colours = currents ordered by contrast vs ground with original weighting; guarantee streamlines for every colour |
| MONOLITH | Lightest = ground, darkest = ink; remaining colours cycle through accent slots (mostly on ink); guarantee instrument cells for unused accents |

## Universal system behaviour

- **Fully random** outputs, no generation controls. Only choices: engine
  (or Random), palette set (or Fully Random — All Palettes Combined, 249),
  aspect ratio, Generate, single export, batch export.
- **Aspect ratios**: 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7. Applies to
  preview, single export and batch. Changing the ratio re-renders the
  current artwork (same seed/engine/palette) at the new aspect. Every
  engine adapts layout counts/spacing/extent to width/height (see
  INVENTORY.md per engine) — no stretched or cropped square compositions.
- **Palette sets (11 sets, 249 palettes)**: Three-Colour (16), Original 30,
  Vibrant Neon 30, Colour Palette Collection (30), its Neon/Oversaturated
  edition (30), Vivid Tonal (20), Five New Duos (5), Lifestyle Duos (8),
  SPECTRA Chromatic Atlas (20), Matte 30, Pastel 30. Matte/Pastel were
  extracted from `GRIDS_FULL.html`: 30 palettes each, 14 source slots per
  palette (accent colours repeat by design; 6 unique colours in Matte,
  5 in Pastel). The two Master Prompt PDFs contained no concrete palettes
  (0 HEX values) — no set was fabricated from them.
- **Export**: single PNG at 4K on the long edge; batch 1–1000 as one
  auto-downloaded ZIP of 4K-long-edge PNGs with progress, a
  duplicates-prevented counter, and `traits.json` + `traits.csv`.
  Dimensions (short edge scaled by ratio, rounded to nearest px):
  1:1 4096×4096, 16:9 4096×2304, 9:16 2304×4096, 4:3 4096×3072,
  3:4 3072×4096, 7:5 4096×2926, 5:7 2926×4096.
- **Duplicates**: each artwork gets a 128-bit internal seed; engines use
  continuous parameters from the seeded rng. Every generated artwork is
  fingerprinted (engine + palette + seed) and pixel-hashed (128×128
  downscale); repeats are rejected and regenerated, within a batch and
  across the session (registry persisted in localStorage where available,
  capped at 20,000 entries).

## Adding an engine

1. Extract only the art logic into `js/engines/<id>.js` following the
   adapter interface above (seeded rng, external palette, exactly 4 real
   traits for that engine).
2. Add one `<script>` tag in index.html. The selector updates automatically.

## Adding a palette set

1. Extract exact names/HEX into `js/palettes/<set-id>.js` calling
   `window.GenesisRegisterPaletteSet({id, name, source, palettes:[{name, colours:[hex...]}]})`.
2. Add one `<script>` tag in index.html after `registry.js`. The selector
   and the combined-random pool update automatically.

## Deploy to GitHub Pages

Push this folder's contents to `aka30art/GENARTLAB` (repo root), then enable
GitHub Pages in repo Settings → Pages (deploy from `main`, root folder).
No build step. Expected URL once Pages is enabled:
https://aka30art.github.io/GENARTLAB/

## Verification (what was actually tested)

Headless Node harness with a stub canvas (no headless browser available in
this environment, so **no visual/browser render check**):

- Palette registry loads 11 sets / 249 palettes; Matte 30 and Pastel 30
  verified at 30 palettes × 14 source slots each against `GRIDS_FULL.html`.
- All 13 loaded engines × 7 aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4,
  7:5, 5:7; long edge 512) × 2 palettes (2-colour and 6-colour) × 2 seeds,
  each rendered twice for the same-seed check: non-blank draw-op logs,
  same seed+dims reproduces identical op-log hash, different seeds differ,
  every unique palette colour present in recorded fills/strokes/gradient
  stops (including offscreen canvases), and each engine reports exactly
  4 traits with real values. 0 failures. New-engine extraction workers and
  the existing-engine aspect refactor ran additional sweeps (see
  INVENTORY.md / inventory-parts/).
- Dedupe simulation: 1,000,000 accepted spec fingerprints, 0 duplicates.
- ZIP writer output (including a non-square 16:9 entry with aspect
  metadata) opened and CRC-validated with Python `zipfile`;
  `traits.json`/`traits.csv` parsed back in the per-collection format.
- `node --check` passes on every JS file.

Not verified: real browser rendering/pixels, actual 4096 PNG download,
1000-image batch end-to-end, localStorage persistence in the target browser,
GitHub Pages serving (until enabled in repo settings).

## Known limitations

- `Lines_and_circles.html` is a fragment with no engine; it is excluded
  until a complete file is supplied.
- GRIDS is originally 500×750 portrait; the universal format runs it with
  logical short edge 500 and long edge expanded by aspect, module counts
  adapted, so non-portrait pieces differ from the portrait originals. No
  distortion or cropping. LINEFORM non-square frames add an elliptical
  contour backdrop filling the long-axis bands (radial motif undistorted);
  SPECTRA logical space expands along the long axis. See INVENTORY.md.
- Universal palettes still change colour relationships versus each engine's
  internal palettes (see INVENTORY.md per engine), even with the per-engine
  role adjustment above. SPECTRA's unlimited random-palette generator is
  replaced by the universal palette; its geometry remains. Internal
  palettes remain as fallback only when no palette is passed, which the
  shell never does.
- Some engines are heavy at 4096: large batches including them will be slow.
- Trait values are engine-native and not comparable across engines.
- Duplicate registry persists only in the same browser (localStorage,
  capped); there is no cross-device/server registry.
