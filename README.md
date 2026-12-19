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
js/palettes/<set>.js        one module per palette set (20 sets, 478 palettes)
js/engines/<engine>.js      one module per engine — pure art logic only
INVENTORY.md                per-file extraction inventory + palette-set audit
inventory-parts/            per-engine inventory fragments
```

Engines loaded by the shell (56; ALLUVION and APEIRON added 12 Dec 2026, KAPSULA, VELUM, TRAKTA, CIRCUITA, WEFT, CATENA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA, PERSPEKT, TROMINA, HORIZA, APEX and TRIBUNA added 13 Dec 2026, TAUT added 14 Dec 2026, CHLADNI, TRACERY, DIATOMA, CREASE and QUASICRYSTAL added 15 Dec 2026, SUBURBAN added 16 Dec 2026, SPHERA, PHOSPHOR, TUNNEL, OVERPRINT and CHAINLIFT added 17 Dec 2026, ERRORLEDGER added 18 Dec 2026, KINEMA restored 19 Dec 2026): Virelith, Generative Geometric Art
(Cool_shit_Gen), Vortex Lines, SPECTRA, GRIDS, RESONANCE, Finite Infinity, Grid Signal, AIRFIELD,
MONOLITH, Genesis, plus five engines REBUILT
ENTIRELY 6 Dec 2026 from the user's reference list — Fidenza (Tyler
Hobbs), Ringers (Dmitri Cherniak), Wavelength (Kaleb Johnston),
Meridian (Matt DesLauriers), Archetype (Kjetil Golid), Quine (Larva
Labs), and the overall work of Cherniak, Hobbs and Golid. Principles
and visual-language alignment only; no algorithm, artwork, name or
trade dress copied. The previous five (FOLDLINE, LEXICON, SECTIONAL,
LOOMSTATE, VESSEL) were discarded at the user's direction ("far from
what I imagined") and replaced by: RIBBONCURRENT (dense flow-ribbon
packing), TENSIONWORK (exact bitangent band-and-pulley wrapping, rebuilt
11 Dec 2026), STRATAFIELD
(stratified landform bands + contour strokes), SUBDIVISION (recursive
partition, repeated motif, raised blocks), SELFSCRIPT
(self-describing cellular programs with their rule printed as a legend,
rebuilt 11 Dec 2026). SPECTRA was rebuilt 11 Dec 2026 as a refractive
chromatic-optics engine (fluted glass, Fresnel, glass block, prism ribs,
Physichromie). See INVENTORY.md
research section + inventory-parts/.

Two more original engines designed in-house 6 Dec 2026 at the user's
request ("next 3 are yours to decide — pipeline routes, highways and
intersections"): FLYOVER (layered highway interchanges —
rebuilt 11 Dec 2026 as six civil-engineering typologies: four-level
stack, cloverleaf with C-D roads, turbine, directional-T, braided
ramps and urban elevated JCT, with gores, tapers, height-scaled
shadows and bridge furniture) and CROSSROADS (urban
street plans — downtown grid, diagonal avenues, one-way maze and
roundabouts, with blocks, buildings, crosswalks and signals). See
INVENTORY.md + inventory-parts/flyover.md,
inventory-parts/crossroads.md. The two are distinct territories:
FLYOVER is a stacked depth hierarchy of carriageways read
by level, CROSSROADS is a flat city plan whose colour field is its
blocks — neither duplicates Grid Signal's
technical sheet, SUBDIVISION's partitions or RIBBONCURRENT's flow
ribbons. (The third of the three, MANIFOLD — branching pipeline
routes — was removed 8 Dec 2026 at the user's direction; see
"Removed engines" below.)

RETINAL was added 11 Dec 2026 after a research pass on op art and
optical illusions (Riley, Vasarely, Soto, Cruz-Diez, Kitaoka's anomalous
motion, shape-from-texture and moiré). It is a domain-warp engine: one
continuous lattice/stripe field per artwork, passed through seeded
composable warps (sphere lenses, vortex twist, wave bands, hourglass
pinch, cylinder flutes, alternating per-tile twist) and rendered per pixel
with analytic anti-aliased hard edges. It has 19 fields: 11 that cover
the user's 8-tile "Optical Illusions" reference sheet, plus 8 families
added later on 11 Dec 2026 (domes, saddles, torus, orthogonal drift,
bipolar field, folded louvers, tumbling blocks, wave curtain). See "RETINAL —
op-art engine (11 Dec 2026)" below and inventory-parts/retinal.md.

RIBBONCURRENT and STRATAFIELD were polished 11 Dec 2026 after the
user's review. RIBBONCURRENT gained a **Packing** trait: Packed (~48%)
is genuine collision-free packing — disc-chain ribbons in four width
tiers laid largest first against one shared spatial hash, so they flow
side by side and never cross — and Layered (~52%) keeps the original
interwoven look; plus crisp square colour breaks, no inset margin and
no blob ribbons. STRATAFIELD was rebuilt as an oblique stacked-slice
relief: geological beds of palette colour folding over the landform,
tonal shadow + engraved hatching + lit rims, smooth vector edges, edge
to edge (v1's grid-staircase bands, camo heightfield and flickering
colour order are gone). See inventory-parts/ribboncurrent.md and
inventory-parts/stratafield.md; checked by `tools/ribbon-strata-check.js`.

LAMELLA was added 11 Dec 2026 from the user's 10 reference images of
stepped translucent light sculptures on a dark grained ground, after a
research pass on the Light and Space movement (Turrell, Irwin, Flavin,
Eliasson), Cruz-Diez's additive colour, Le Parc's light modulations,
prism dispersion, Mach bands and filmic tone mapping. It is a light
engine, not a paint engine: one architectural silhouette repeated as
6–14 laminae, each glowing on its leading edges and fading inside,
summed as linear light with a filmic shoulder (overlaps bloom to
white-hot), then grained like an analog print. 20 forms (10 reference
families + 2 originals, plus 8 second-wave forms added 11 Dec 2026). See "LAMELLA — laminated light engine
(11 Dec 2026)" below and inventory-parts/lamella.md.

## Removed engines (11 Dec 2026)

Removed at the user's direction ("2. Gradient morphism is just boring
(I think we should drop it)" and "8. Remove beadchain, Apollonian,
one tile, lunar abbr"): Gradient Morphism, BEADCHAIN, APOLLONIAN,
ONE TILE and LUNAR ABBR — 29 engines down to 24. LUNAR GRID is NOT
removed — it stays in the shell as its own engine (plain eclipse
discs, no text); only the abbreviation variant LUNAR ABBR is removed.
Their engine files, inventory parts, script tags, traits-table rows
and palette-role rows are deleted from this snapshot. Earlier
verification/history entries below that name them describe the app as
it was before the removal. Note: RETINAL's Bipolar Field lists
"Apollonian circles" as one of its warp modes — that is a mode inside
RETINAL, not the standalone APOLLONIAN engine.

## Removed engines (8 Dec 2026)

Removed at the user's direction ("Remove: diamond nest, Chevron field,
voronoi flow, desordre, manifold, blueline, LINEFORM, contour field"):
DIAMOND NEST, CHEVRONFIELD, VORONOI FLOW, DESORDRE, MANIFOLD, BLUELINE,
LINEFORM and CONTOUR FIELD — 34 engines down to 26. Their engine files,
inventory parts, script tags, traits-table rows and palette-role rows
are deleted from this snapshot. Earlier verification/history entries
below that name them describe the app as it was before the removal.
Note: the Genesis engine's own patterns named Nested Diamonds, Chevron
Lines, Isometric Columns, Eclipse Discs and Sun Disc Lines are NOT
removed — they are patterns inside Genesis, not the standalone engines.

Genesis is the Genesis Engine space's pattern system, added
6 Dec 2026; expanded the same day from 7 to 19 patterns with 12
optical-illusion families — Café Wall, Hermann Grid, Fraser Spiral,
Peripheral Drift, Moiré, Hering Lines, Zöllner Lines, Ebbinghaus,
Ponzo, Orbison Checker, Kanizsa Contour, Pinna Rings — plus seeded
variation axes: warp amount, twist direction, colour-cycle inversion,
shape variant. Expanded again 6 Dec 2026 from 19 to 24 patterns with
5 patterns from the user's reference images — Eclipse Discs (grid of
discs with offset accent crescents + a fully-accent central block),
Nested Diamonds (tiled concentric diamond outlines, one accent cell),
Isometric Columns (diamond tops, thin verticals, accent diamonds),
Sun Disc Lines (bent perspective lines, big solid sun disc with the
lines redrawn across it in background colour), Chevron Lines (stacked
parallel chevrons forming a pointed silhouette). RIBBONCURRENT was
rebuilt more complex the same day from the user's Fidenza-style
references: a fine dashed flow-field background following the same
field curves, a thin-ribbon underlayer (~0.38x main width), then main
ribbons with hero ribbons up to ~2.4x — three ribbon widths plus the
dash texture. BEADCHAIN is a new 24th engine from the user's
watercolour bubble references: sparse chains/rings/clusters of
varied-size circles linked by thin ink lines on large empty paper
ground, beads in flat fills with a same-colour wash blob and soft rim.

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
  families: [{ id: 'a', name: 'Family A' }],  // the engine's individual output types; non-empty
  render(ctx, width, height, rng, options) {
    // ctx: CanvasRenderingContext2D; width/height: frame size in px
    // (aspect ratios 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7).
    // Draw synchronously, fill the whole frame without distortion/cropping:
    // adapt layout counts/spacing/extent to width and height.
    // rng: seeded rng() -> [0,1), rng.range(a,b), rng.int(a,b), rng.pick(arr).
    //      Use rng for ALL randomness (never Math.random) so a seed reproduces.
    // options: { palette: [hex, ...], paletteName: string,
    //             forcePattern?: family id }  // forcePattern: one-per-family export only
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
| Vortex Lines | Density | Palette | Disc % | Stripe Angle |
| SPECTRA | Optic | Palette | Glass | Scene |
| GRIDS | Composition | Palette | Symmetry | Background |
| RESONANCE | Layout | Palette | Density | Texture |
| Finite Infinity | Category | Palette | Fusion | Plate |
| Grid Signal | Layout | Palette | Bands | Marks |
| AIRFIELD | Composition | Palette | Flow behaviour | Atmosphere |
| MONOLITH | System | Palette | Frame | Rings |
| Genesis | Pattern | Palette | Density | Disc % |
| RIBBONCURRENT | Current | Palette | Packing | Scale / Turbulence |
| TENSIONWORK | Wrap | Palette | Pegs | Line |
| STRATAFIELD | Terrain | Palette | Frequency | Zoom |
| SUBDIVISION | Layout | Palette | Depth | Scene |
| SELFSCRIPT | Program | Palette | Rule | Syntax |
| FLYOVER | Typology | Palette | Levels | Terrain |
| CROSSROADS | District | Palette | Blocks | Signals |
| SOLAR FAN | Fan | Palette | Disc % | Lines |
| COLUMN CITY | Pattern | Palette | Columns | Height % |
| LUNAR GRID | Pattern | Palette | Grid | Full % |
| ORBITAL | Family | Palette | Optics | Bodies |
| RETINAL | Field | Palette | Warp | Chroma |
| LAMELLA | Form | Palette | Dispersion | Laminae |
| ALLUVION | Family | Palette | Packing | Relief |
| APEIRON | Family | Palette | Dispersion | Depth |
| KAPSULA | Family | Palette | Ground | Structure |
| VELUM | Family | Palette | Ground | Optics |
| TRAKTA | Family | Palette | Ground | Cadence |
| CIRCUITA | Family | Palette | Ground | Layout |
| WEFT | Family | Palette | Ground | Weave |
| CATENA | Family | Palette | Ground | Links |
| TOTEMA | Family | Palette | Ground | Structure |
| RONDA | Family | Palette | Ground | Geometry |
| SERPENTA | Family | Palette | Ground | Spine |
| SPANDRA | Family | Palette | Ground | Tiling |
| MONOLITA | Family | Palette | Ground | Massing |
| PERSPEKT | Family | Palette | Ground | Projection |
| TROMINA | Family | Palette | Ground | Mosaic |
| HORIZA | Family | Palette | Ground | Horizon |
| APEX | Family | Palette | Edition | Telemetry |
| TRIBUNA | Family | Palette | Composition | Capacity |
| TAUT | Family | Palette | Composition | Coverage |
| CHLADNI | Family | Palette | Ground | Mode |
| TRACERY | Family | Palette | Ground | Lights |
| DIATOMA | Family | Palette | Ground | Specimen |
| CREASE | Family | Palette | Paper | Folds |
| QUASICRYSTAL | Family | Palette | Ground | Order |
| SUBURBAN | Family | Palette | Season | Suburb |
| SPHERA | Family | Palette | Light | Spheres |
| PHOSPHOR | Family | Palette | Phase | Strands |
| TUNNEL | Family | Palette | Focus | Bands |
| OVERPRINT | Family | Palette | Occluder | Construction |
| CHAINLIFT | Family | Palette | Fleet | Load |

Traits are shown under the artwork (labels change per engine), in gallery
captions, and in batch ZIPs. Batch `traits.json` entries are
`{file, engine, engineName, palette, aspectRatio, width, height, traits: [{name, value} × 4]}`
(aspect ratio/dimensions are file metadata, not a 5th trait).
Batch `traits.csv` columns are
`file,engine,palette,aspect_ratio,width,height,trait1_name,trait1_value,trait2_name,trait2_value,trait3_name,trait3_value,trait4_name,trait4_value`.
Batch and single-export filenames include the ratio, e.g. `001-grids-arsenal-16x9.png`.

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
| Vortex Lines | Darkest ground when genuinely dark, otherwise lightest ground; all other colours cycle through stripes/rings |
| SPECTRA | Ground = darkest (60%) or lightest; other 4 shuffled into scene roles (scene B uses a permutation); flat areas are exact palette colours, only lens shading, specular streaks and spectral fringes derive new tones; a composition probe guarantees every colour is transmitted |
| GRIDS | Lightest = light neutral, darkest = dark neutral, original 50/50 dark/light background flip restored; accents cycle through all colours |
| RESONANCE | Lightest = background/light role, second-lightest = secondary light, darkest = ink; module bases cycle through all colours |
| Finite Infinity | v1 rule: darkest = ground when its luminance < 64 (Charcoal Plate), else lightest = ground (Paper Plate); ink = opposite extreme (frame + lead motif); remaining colours cycle through motifs; 100% flat inks, no gradients/shading; printer's colour key in the bottom margin carries every palette colour |
| Grid Signal | Lightest = paper ground (light-sheet identity); all other colours = ink, second-lightest doubles as grid colour at low alpha |
| AIRFIELD | Nocturnal: darkest = ground; Synoptic Plate: lightest = ground (contrast-weighted seeded choice); remaining colours = currents ordered by contrast vs ground (34/25/18/12/7%); every current guaranteed a pure hero stream |
| MONOLITH | Lightest = ground, darkest = ink; remaining colours cycle through accent slots (mostly on ink); guarantee instrument cells for unused accents |
| Genesis | Lightest = frame/background; field elements cycle through all remaining colours in palette order; disc elements cycle the same colours shifted by one (disc reads as re-coloured field); grout outlines = background |
| RIBBONCURRENT | Ground by luminance (darkest if genuinely dark, else lightest paper); other 4 colours segmented along ribbons via shuffled probabilistic bag, occasional ground breaks; dashed flow-field background in ribbon colours at low alpha (Packed: only in open channels) |
| TENSIONWORK | Ground = lightest (55%) or darkest; other 4 by contrast to ground: band (highest), peg body, peg detail, accent (offset shadow / tape stripe / alternate strings / construction + contact points / second pulley belt) |
| STRATAFIELD | Colours ordered by luminance; geological beds follow a seeded luminance walk (every colour ≥ 8% of visible bed area); darkest = ink contours/shadow/hatching; each bed's lighter neighbour = lit rims and grains |
| SUBDIVISION | Lightest or darkest = ground/gutter; full palette on block tops under Cluster/Lead/Scatter/Mono colouring; faces shaded toward extremes |
| SELFSCRIPT | Ground = darkest or lightest (better worst-case ink contrast); 4 inks by contrast key the rule entries / states / growth rings and draw header, ruler and checksum |
| FLYOVER | Ground = lightest (paper) or darkest (night); ink = opposite extreme for parapets, median barrier, gantries; two mids with most ground contrast = deck-main → deck-high by level; remaining mid = accent (ponds, rivers, city blocks, sign panels, crash cushions); markings = ground or ink, whichever contrasts more with the decks |
| CROSSROADS | Lightest = paper ground (city-plan identity); darkest = street ink; other 3 colours cycle block tints/buildings/signals via bags whose first tokens hold each accent once |
| SOLAR FAN | Darkest = ground; lightest = fan lines; most vivid of the rest = hero disc; remaining two = echo disc + accent fan lines / disc ring + corner ticks |
| COLUMN CITY | Darkest = ground; lightest = lines/most tops; other 3 ordered by saturation as accents via a bag whose first tokens hold each once |
| LUNAR GRID | Lightest = ground; darkest = disc body; most saturated middle = main crescent accent; other two middles = seeded patch clusters (crescent + thin highlight ring) |
| ORBITAL | Darkest = void, lightest = paper, most saturated middle = accent, other two = secondaries; Deep Space (ground = void) or Plate (ground = paper); all five also shown as solid swatches in the colour-register bar |
| RETINAL | By Chroma trait. Ink (default): lightest = ground, darkest = ink + eye cores (black-and-white field), the 3 middles only inside structural pupils (balls, tiles, columns, rows, iris rings, tubes, line runs) cycling by stripe. Duotone: most saturated middle = ink on whichever extreme contrasts more, other extreme = cores + pupils. Cadence: lightest ground, ink cycles stripe by stripe through darkest + middles (interleaved with darkest when a middle is weak). Ramp: darkest ground, ink steps middles → lightest in luminance order, ping-pong groups |
| LAMELLA | By Dispersion trait, every colour is a stop of an OKLab spectral emission ramp (each stop emits light of its own chromaticity; saturated colours lifted toward full intensity, neutrals kept, greys lifted to a dim glow, black stays dark). Prism: hue order from the largest hue gap, warm/light end hot, light neutrals hot / dark neutrals cold. Thermal: by luminance, brightest hot. Eclipse: brightest and second brightest at the ends, darkest in the waist. Dim end stops walk inward (≤ 2 places) so leading edges always emit; dark stops own narrower ramp bands. Ground = darkest colour's hue crushed to OKLab L 0.115–0.155 |
| ALLUVION | Ground by luminance (darkest if genuinely dark, else lightest paper, as RIBBONCURRENT); other 4 colours: ribbon colour bag (all 4 within the first 8 segments), island fills/relief via shuffled deck, filaments and bank isobaths at low alpha; darkest colour = carved shadows |

## Universal system behaviour

- **Fully random** outputs by default, no generation controls. Only choices: engine
  (or Random), palette set (or Fully Random — All Palettes Combined, 453),
  specific palette (optional lock from the picker next to the palette set —
  every palette in the set listed by name with its 5-colour swatches;
  default "Random palette" = a fresh palette from the set every generation;
  a locked palette applies to Generate and Random batch, while the
  full-set and one-per-family batches still cycle palettes; changing set
  resets the choice to Random; the choice persists across reloads),
  aspect ratio, Generate, single export, batch export.
- **Aspect ratios**: 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7. Applies to
  preview, single export and batch. Changing the ratio re-renders the
  current artwork (same seed/engine/palette) at the new aspect. Every
  engine adapts layout counts/spacing/extent to width/height (see
  INVENTORY.md per engine) — no stretched or cropped square compositions.
- **Palette sets (20 sets, 478 palettes)**: A30 OG (30), A30 VIB (30), Blue & White (25, added 17 Dec 2026),
  Blue & Yellow (25, added 17 Dec 2026, equally distributed: 2 blues + 2 yellows + 1 neutral bridge per palette),
  Quiet Linen (20), Thermal Spa (20), Moss & Clay (20), Acid Arcade (20),
  VHS Fever (20), Risograph Zine (20), Oddball Diner (20), Abyssal
  Biolume (20), NBA Teams (30), NHL Teams (32), MLB Teams (30),
  NFL Teams (32), Premier League (20), EFL Championship (24),
  F1 Teams (20, added 13 Dec 2026), Tool Brands (20, added 14 Dec 2026) — every palette has 5 colours.
  On 13 Dec 2026 the six generated A30 DNA sets (Muted Earth, Pastel
  Wash, Jewel Deep, Desert Light, Ocean Drift, Ink Bloom) were replaced
  by the 8 hand-curated quirky original sets above (calm, misty, earthy,
  neon, retro-glitch, riso, diner pop, deep-sea glow; see the
  "Quirky original palette sets" section). History of the 10 Dec rebuild: The 8 non-sports sets replaced the Chroma Forge
  catalogues wholesale on 10 Dec 2026 (user decision: keep NHL/NBA/
  Premier League exactly as-is, completely redo the other sets, and
  definitely include the user's two sets A30 OG and A30 VIB as the
  reference for diversity and DNA). A30 OG and A30 VIB are the user's
  own 30 named palettes each, extracted verbatim from A30-palette.pdf
  and Vibrant_Neon_30_Palettes.pdf (same 30 names, same order); both
  use 6 colours per palette in the PDFs, reduced to 5 by a fixed rule
  (protect Background, Accent and darkest colour; drop the most
  redundant remaining colour — 43 colours dropped in total, listed in
  workspace/genesis-palettes-staging/PALETTE-REBUILD-REPORT.md). The
  other six sets were generated from the measured A30 DNA (wide
  lightness range with a clear ground, warm/cool counterweight) and
  audit-repaired until every palette passed. VIB palette names carry
  a " VIB" suffix (e.g. "Atelier VIB") so names stay unique across
  the registry. Three verbatim A30 OG palettes (Coastal Fog, Misty
  Morning, City Rain) keep two very close pale tones (min pairwise
  CIEDE2000 4.86 / 2.80 / 4.24) — kept verbatim at the user's decision,
  not silently altered. Sports sets are byte-identical to the 6 Dec
  2026 versions. Full audit in INVENTORY.md. Counts: 11 sets / 292
  palettes.
  Distinctiveness fix (6 Dec 2026, user request, applied to the now-
  retired Chroma Forge sets): every palette was audited
  (exact duplicates, near-duplicates at mean best-match CIEDE2000 < 2,
  within-palette minimum pairwise CIEDE2000 < 5, light/dark L* spread < 30).
  Candy Static / Fossil Future / Nocturne Circuit palettes 16–25 (exact
  repeats of 1–10) were regenerated within each set's colour DNA; near-
  duplicates in Abyssal Bloom, Glacial Memory and Solar Collision and two
  low-spread Dreamland Glasses palettes were fixed; all sports palettes had
  their ±1.5%-lightness derived slots redesigned as distinctive shades/tints
  of the team's own colours, with identity corrections for Houston Rockets,
  Toronto Maple Leafs, Everton, Nottingham Forest and Tottenham Hotspur.
  Already-good palettes are unchanged. See INVENTORY.md for the full audit,
  method and old → new table. Counts at the time: 11 sets / 282 palettes.
- **Export**: single PNG at 4K on the long edge; batch 1–1000 as one
  auto-downloaded ZIP of 4K-long-edge PNGs with progress, a
  duplicates-prevented counter, and `traits.json` + `traits.csv`.
- **One per palette — full set** (batch mode selector, added 6 Dec 2026):
  instead of a random batch, generates exactly one artwork for every
  palette in the selected set, in set order — NHL Teams = 32 outputs, one
  per team, no more no less; a 25 set = 25; NBA Teams = 30; Premier
  League = 20; MLB Teams = 30; NFL Teams = 32; EFL Championship = 24; Tool Brands = 20;
  Fully Random Combined = 453, each palette exactly once.
  The count is locked to the set size (batch-size input disabled, count
  shown on the button). Engine/aspect follow the selectors (Random engine
  = random per output); everything else is random per output. Dedupe
  still applies — a collision regenerates the seed, never drops or
  duplicates a palette, so the final count always equals the set size.
  Delivered as one auto-downloaded ZIP (`genartlab-full-set-….zip`) with
  the same 4K PNGs, palette-named filenames and traits files as a batch.
  Dimensions (short edge scaled by ratio, rounded to nearest px):
  1:1 4096×4096, 16:9 4096×2304, 9:16 2304×4096, 4:3 4096×3072,
  3:4 3072×4096, 7:5 4096×2926, 5:7 2926×4096.
- **One per family — each in a different palette** (batch mode selector,
  added 11 Dec 2026): exports exactly one artwork for every *family* of the
  chosen engine — a family is one of an engine's individual types of output
  (LAMELLA 20 forms, RETINAL 19 fields, FINITE INFINITY 32 categories,
  FLYOVER 6 typologies, SPECTRA 5 optics …; full map in INVENTORY.md) — and
  every output gets a different palette. Palettes are shuffled without
  replacement from the selected palette set; if the set has fewer palettes
  than the engine has families (e.g. FINITE INFINITY's 32 in a 20-palette
  set), the remainder are drawn, also without replacement, from the other
  sets, so no two outputs ever share a palette (those rows say
  "borrowed from another set" in `paletteSource`, and the note under the
  controls says so beforehand). With "Random engine" selected it uses the
  engine of the artwork currently on screen. The count is locked to the
  family count and shown on the button ("Download Families ZIP (20)").
  ZIP `genartlab-families-<engine>-….zip`: filenames
  `NNN-<engine>-<family>-<palette>-<ratio>.png`; `traits.json` adds
  `family`, `familyId`, `paletteSet`, `paletteSource`; `traits.csv` gains
  `family,family_id,palette_set,palette_source` columns (only in this mode;
  the other modes' files are unchanged). Families are forced through the
  engine's `options.forcePattern`, which the shell sets only in this mode.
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

- **Sports league palette sets rebuilt (13 Dec 2026, user request "As PRECISE
  as possible")**: six league sets, 168 team palettes, all from official
  team/club brand colours — NBA Teams (30 franchises), NHL Teams (32,
  incl. Utah Mammoth: Mountain Blue #6CACE4 / Rock Black / Salt White),
  MLB Teams (30, new; "Athletics" naming), NFL Teams (32, new), Premier
  League (2026–27's 20 clubs incl. promoted Coventry City, Ipswich Town,
  Hull City) and EFL Championship (2026–27's 24 clubs, new; incl.
  relegated West Ham, Burnley, Wolves and promoted Lincoln City, Cardiff
  City, Bolton). Slot order: primary, secondary, accent/trim, dark anchor,
  light neutral. Official hexes are used verbatim; where a team has fewer
  than five official colours the remaining slots are tints/shades of the
  team's own colours (marked "derived" in each file's inline comments).
  Every palette: 5 unique #RRGGBB, pairwise RGB distance >= 35, dark/light
  contrast ratio >= 7, no duplicate palette names across the registry.
  Notable updates: Utah Jazz → 2025 Mountain Purple #4E008E / Sky Blue
  #79A3DC; Sabres/Leafs/Spurs etc. keep their primary in slot 1 with a
  derived deeper anchor. Sources and per-team colour names in each file.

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

- Palette registry loads 11 sets / 282 palettes (all 5 colours each);
  each catalogue was extracted programmatically and cross-verified between
  its two listings (index vs detail pages, or swatch row vs table).
  Premier League detail pages carry the full 5 colours; its index lists
  only the first 3 identity colours (60 of the 160 HEX occurrences).
- All 13 loaded engines × 7 aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4,
  7:5, 5:7; long edge 512) × 2 palettes (2-colour and 6-colour) × 2 seeds,
  each rendered twice for the same-seed check: non-blank draw-op logs,
  same seed+dims reproduces identical op-log hash, different seeds differ,
  every unique palette colour present in recorded fills/strokes/gradient
  stops (including offscreen canvases), and each engine reports exactly
  4 traits with real values. 0 failures. New-engine extraction workers and
  the existing-engine aspect refactor ran additional sweeps (see
  INVENTORY.md / inventory-parts/).
- Palette distinctiveness audit/fix (6 Dec 2026): before — 31 exact-duplicate
  palettes (Candy/Fossil/Nocturne 10 each + NHL Detroit/New Jersey), 3
  within-palette repeated HEX (Brooklyn Nets, Utah Mammoth, Fulham), all 82
  sports palettes with within-palette minimum pairwise CIEDE2000 < 5
  (±1.5% derived variants), near-duplicate pairs (mean CIEDE2000 < 2) in
  Abyssal Bloom (1), Glacial Memory (4), Solar Collision (1), NHL (Boston/
  Pittsburgh) and Premier League (3 red/white/black pairs), 2 low-spread
  Dreamland palettes. After — 0 exact duplicates, 0 repeated HEX, 0
  near-duplicate pairs < 2, 0 palettes with within-palette minimum < 5 or
  L* spread < 30 in any set. Fixed-palette harness: 13 engines × 5 fixed
  palettes (Cherry Chew, Cobalt Excavation, Infrared Dream, Houston Rockets,
  Toronto Maple Leafs) × 2 ratios × 2 seeds, each twice — 520 runs,
  0 failures, all colours used, exactly 4 traits.
- Palette-replacement sweep (6 Dec 2026): all 13 engines × 3 new palettes
  from different new sets (Abyssal Bloom "Kelp Cathedral", NBA Teams
  "Atlanta Hawks", Premier League "Arsenal") × 2 ratios (1:1, 16:9) ×
  2 seeds, each rendered twice: non-blank, same seed reproduces, different
  seeds differ, every palette colour recorded/used, exactly 4 traits.
  156 runs, 0 failures.
- Dedupe simulation: 1,000,000 accepted spec fingerprints, 0 duplicates.
- ZIP writer output (including a non-square 16:9 entry with aspect
  metadata) opened and CRC-validated with Python `zipfile`;
  `traits.json`/`traits.csv` parsed back in the per-collection format.
- Genesis + full-set sweep (6 Dec 2026): Genesis × 3 palettes from
  different sets (Abyssal Bloom, NHL Teams, Candy Static) × 7 ratios ×
  2 seeds, each twice (84 runs) — non-blank, same seed reproduces,
  different seeds differ, all palette colours recorded, exactly 4 traits
  (Pattern/Palette/Density/Disc %); 200-seed sweep produced all 7
  patterns with all colours used. Regression: Virelith/GRIDS/RESONANCE/
  MONOLITH × 2 ratios pass. Full-set mode run through the real app.js
  with a stub DOM: NHL Teams = exactly 32 outputs / 32 unique palettes,
  Abyssal Bloom = 25/25, Fully Random Combined = 282/282, each palette
  exactly once, count locked in the UI; ZIPs CRC-validated with Python
  `zipfile`, traits.json/csv parsed, counts match.
- Genesis expansion sweep (6 Dec 2026): every one of the 19 patterns
  forced × 2 palettes (NHL Teams, Candy Static) × 3 ratios (1:1, 16:9,
  9:16) × 2 seeds, each twice (228 runs) — non-blank, same seed
  reproduces, different seeds differ, all palette colours recorded,
  exactly 4 traits, 0 failures. 2,000-seed distribution sweep: all 19
  patterns occur 86–125 times each (no pattern dominating or absent),
  all colours used every time. 4K op counts bounded (max ~24k ops,
  Peripheral Drift). Regression: Virelith/GRIDS/MONOLITH/RESONANCE/
  AIRFIELD pass; registry 11 sets / 282; dedupe simulation 1,000,000
  fingerprints, 0 duplicates.
- BLUELINE sweep (6 Dec 2026): every one of the 7 hockey families forced
  × 3 palettes (NHL Teams Toronto Maple Leafs, Abyssal Bloom Kelp
  Cathedral, Candy Static Bubblegum Frequency) × 3 ratios (1:1, 16:9,
  9:16) × 2 seeds, each twice (252 runs) — non-blank, same seed
  reproduces, different seeds differ, all palette colours recorded,
  exactly 4 traits (Play/Palette/Tempo %/Rink %), 0 failures. 1,400-seed
  distribution sweep: families 179–222 each, all colours used every
  time. Regression Genesis/Virelith/GRIDS/MONOLITH/AIRFIELD pass.
- BLUELINE canvas-is-rink revision (6 Dec 2026, user rule: edge of
  canvas = edge of rink, always): rink fills the entire canvas at every
  ratio/family, ice to all four edges, boards/kickplate on the canvas
  edge, no arena surround/margin; trait Rink % replaced by Markings %
  (75–125% circle/line scale). Re-verified: 7 families × 3 palettes ×
  all 7 ratios × 2 seeds (294 configurations, 0 failures) plus geometric
  assertion — first fill is ice fillRect(0,0,W,H), no full-canvas
  non-ice fill, boards strokes touch all four edges; 1,400-seed sweep
  families 179–222 each; dedupe 1M/0.
- Five gallery engines sweep (6 Dec 2026, superseded same day — see
  rebuild below): the discarded FOLDLINE/LEXICON/SECTIONAL/LOOMSTATE/
  VESSEL passed 1,080 forced-family runs before the user rejected the
  direction and ordered a rebuild from named references.
- Reference-alignment rebuild sweep (6 Dec 2026): RIBBONCURRENT,
  TENSIONWORK, STRATAFIELD, SUBDIVISION, SELFSCRIPT and elevated
  BLUELINE, every family forced (4+4+4+4+6+7=29) × 3 palettes (NHL
  Anaheim Ducks, Abyssal Kelp Cathedral, Candy Bubblegum Frequency)
  × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each twice plus
  different-seed, with Genesis/Virelith/MONOLITH/AIRFIELD regression
  — 1,782 runs, 0 failures: non-blank, same seed reproduces,
  different seeds differ, all 5 palette colours recorded, exactly
  4 traits, BLUELINE first fill full-canvas ice with no full-canvas
  non-ice fill. 1,000-seed distributions: RIBBONCURRENT Drift 627/
  Snap 170/Still 147/Spiral 56; TENSIONWORK Orbit 426/Weave 272/
  Body 160/Sparse 142; STRATAFIELD Ridge 331/Delta 313/Basin 304/
  Eclipse 52; SUBDIVISION Chaos 324/Order 310/Balance 301/Tower 65;
  SELFSCRIPT 1-Gen 267/3-Gen 248/5-Gen 231/7-Gen 183/Pseudo 36/
  Perfect 35; BLUELINE 7 families 119–156 plus rare Empty Net/
  Overtime/Breakaway suffix states; 0 colour misses in 6,000
  distribution renders. Registry 11 sets / 282, 20 engines,
  dedupe simulation 1,000,000 / 0 duplicates.
- Pipeline / highway / intersection engines sweep (6 Dec 2026):
  MANIFOLD, FLYOVER, CROSSROADS, every family forced (4+4+4=12) ×
  3 palettes (NHL Teams Toronto Maple Leafs, Abyssal Bloom Kelp
  Cathedral, Candy Static Bubblegum Frequency) × 3 ratios (1:1, 16:9,
  9:16) × 2 seeds, each twice plus different-seed — 1,732 checks,
  0 failures: non-blank, same seed reproduces, different seeds
  differ, all 5 palette colours recorded, exactly 4 traits
  (Route/Palette/Pressure %/Junctions, Interchange/Palette/Decks/
  Flow %, District/Palette/Blocks/Signals). 1,000-seed distribution
  sweeps per engine across all 282 palettes (cycled): families
  231–273 each, 0 colour misses. All 7 ratios forced per family
  (84 runs), 0 failures. Regression: Virelith/GRIDS/MONOLITH/
  AIRFIELD/Genesis/BLUELINE/RIBBONCURRENT/SUBDIVISION pass; registry
  11 sets / 282, 23 engines, dedupe simulation 1,000,000 / 0
  duplicates. One real bug found and fixed in verification: the
  colour bag's shuffled repeats could miss an accent when only a few
  draws happened (5 FLYOVER misses in 1,000); the bag now puts each
  accent exactly once in its first tokens. Max ~1.0k ops at test
  sizes (bounded at 4K; no offscreens, no ImageData, no DOM).
- Genesis reference patterns + complex RIBBONCURRENT + BEADCHAIN sweep
  (6 Dec 2026, local only, NOT pushed): 5 new Genesis patterns
  (Eclipse Discs, Nested Diamonds, Isometric Columns, Sun Disc Lines,
  Chevron Lines) + all 4 RIBBONCURRENT families + all 4 BEADCHAIN
  families forced × 3 palettes (NHL Teams Toronto Maple Leafs, Abyssal
  Bloom Kelp Cathedral, Candy Static Bubblegum Frequency) × 3 ratios
  (1:1, 16:9, 9:16) × 2 seeds, each twice plus different-seed —
  5,027 checks, 0 failures: non-blank, same seed reproduces,
  different seeds differ, all 5 palette colours recorded, exactly 4
  traits. Ribbon complexity: 2,059 rgba dash strokes per render, 6
  line-width tiers (thin underlayer + main + hero). 1,000-seed
  distribution sweeps per engine across all 282 palettes (cycled):
  Genesis all 24 patterns 27–53 each, RIBBONCURRENT Drift 634/Snap
  155/Still 160/Spiral 51, BEADCHAIN Ring 256/S-Chain 236/Cluster
  287/Twin 221, 0 colour misses. Regression: Genesis Scales +
  Crossroads Grid pass; registry 11 sets / 282, 24 engines, dedupe
  simulation 1,000,000 / 0 duplicates. One real bug found and fixed
  in verification: BEADCHAIN Ring stopped after 2 beads (angle loop
  compared against an absolute threshold instead of a full revolution
  from its start angle); fixed to traverse aStart + 2π.
- GART engines sweep (6 Dec 2026, local only, NOT pushed): DESORDRE,
  APOLLONIAN, ONE TILE, VORONOI FLOW, every family forced (4×4=16) ×
  3 palettes (NHL Teams Toronto Maple Leafs, Abyssal Bloom Kelp
  Cathedral, Candy Static Bubblegum Frequency) × 3 ratios (1:1, 16:9,
  9:16) × 2 seeds, each twice plus different-seed — forced-family
  runs 2,308 checks, 0 failures; total harness checks 6,457, 0
  failures: non-blank, same seed reproduces, different seeds differ,
  all 5 palette colours recorded, exactly 4 traits. APOLLONIAN
  tangency verified numerically in self-test (every filled circle
  tangent to ≥3 partners within 1e-4 × short edge, zero overlaps).
  1,000-seed distribution sweeps per engine across all 282 palettes
  (cycled): every family 236–259, 0 colour misses. Regression:
  Virelith/GRIDS/MONOLITH/AIRFIELD/Genesis/BLUELINE/RIBBONCURRENT/
  SUBDIVISION/BEADCHAIN pass; registry 11 sets / 282, 28 engines,
  dedupe simulation 1,000,000 / 0 duplicates.
- Reference-image engines sweep (8 Dec 2026, local only, NOT pushed):
  CHEVRONFIELD, SOLAR FAN, COLUMN CITY, DIAMOND NEST, LUNAR GRID,
  ORBITAL — six full standalone engines from the user's six reference
  images (chevron stack; sun disc over fanning kinked lines; isometric
  column city; nested diamond tessellation; eclipse-disc grid; orbit
  rings + engraved planets). Each is deeper than the Genesis pattern
  of the same name (Chevron Lines, Sun Disc Lines, Isometric Columns,
  Nested Diamonds, Eclipse Discs) — stated in each engine header and
  inventory part. Every family forced (6×4=24) × 3 palettes (NHL Teams
  Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
  Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each
  twice plus different-seed, on real node-canvas PNGs read back
  visually — 5,524 checks, 0 failures: non-blank, same seed
  reproduces (byte-identical PNG), different seeds differ, all 5
  palette colours present in pixels, exactly 4 traits. 1,000-seed
  distribution sweeps per engine across all 282 palettes (cycled):
  every family 226–273, 0 colour misses. All 7 ratios forced per
  family, 0 failures. Real bugs found and fixed from visual reads:
  CHEVRONFIELD v1 pointed sideways (rebuilt up/down); SOLAR FAN
  random kinks made a messy web (one shared smooth bend band) and
  its first disc swallowed the fan (shrunk); COLUMN CITY tops
  ballooned in landscape (short-edge-based); DIAMOND NEST cores in
  off-canvas cells missed a colour (cores now frame-centred only);
  LUNAR GRID accent patches overlapped (kept ≥3.4 cells apart);
  ORBITAL ring cap left part of the frame empty (cap raised to 300).
  Regression: existing engines untouched; registry 11 sets / 282,
  34 engines, dedupe simulation 1,000,000 / 0 duplicates.
- LUNAR ABBR rework sweep (10 Dec 2026, local only, NOT pushed):
  LUNAR GRID reworked into LUNAR ABBR — same eclipse-disc system,
  every disc spelling one team's official abbreviation (NHL 32,
  NBA 30, Premier League 20; league follows the sports palette set
  via options.setId, else seeded pick). Every family forced × every
  league forced × 3 palettes × 3 ratios × 2 seeds, each twice plus
  different-seed, on real node-canvas PNGs read back visually —
  2,612 checks, 0 failures: non-blank, same seed byte-identical,
  different seeds differ, all 5 palette colours in pixels, exactly
  4 traits (Pattern/Palette/League/Full %), every render containing
  exactly its league's team set once each. 1,000-seed distribution:
  families 229–270, leagues NHL 303 / NBA 348 / PL 349, 0 colour
  misses. Real bugs fixed: text outlined so letters stay readable
  where the body/accent boundary cuts through them; patch system
  fixed for small league grids (grid-aware separation,
  nearest-patch lookup, 40% coverage cap, highest-phase disc
  reserved for the main accent, 18% minimum patch crescent).
  Regression: 22/27 engines render in stub harness (5 pre-existing
  stub limitations); registry 11 sets / 282; dedupe 1,000,000 / 0.
- LUNAR GRID restoration (10 Dec 2026, local only, NOT pushed):
  user wanted BOTH engines, so the original LUNAR GRID was recovered
  verbatim from the remote repo (js/engines/lunargrid.js,
  inventory-parts/lunargrid.md — untouched by the LUNAR ABBR push)
  and restored alongside LUNAR ABBR: 26 → 27 engines. Plain eclipse
  discs, no text; LUNAR ABBR keeps the abbreviations. Verified by
  harness (see INVENTORY.md).
- Palette rebuild integration (10 Dec 2026, local only, NOT pushed):
  the 8 Chroma Forge sets were replaced by the staged A30 rebuild —
  A30 OG (30), A30 VIB (30), A30 Muted Earth / Pastel Wash / Jewel
  Deep / Desert Light / Ocean Drift / Ink Bloom (25 each); NHL/NBA/
  Premier League byte-identical (md5-verified), stale Premier League
  club names left untouched as a separate data issue. Registry now
  11 sets / 292 palettes. Stub-canvas harness (/tmp/
  palette-integration-harness.js): 1,108 checks, 0 failures —
  registry counts per set, every palette exactly 5 valid HEX, no
  repeated HEX, no duplicate names, no exact duplicates, CIEDE2000
  audit over all 292 (0 near-duplicates, lowest mean best-match
  2.45; exactly the 3 known verbatim OG exceptions under min-pair
  5.00 — Coastal Fog 4.86, Misty Morning 2.80, City Rain 4.24);
  every engine × 1 palette from each of the 8 new sets × 1:1 × 2
  seeds (648 smoke renders): non-blank, same seed reproduces,
  different seeds differ, all 5 palette colours recorded, exactly
  4 traits; full-set counts A30 OG/VIB 30, new sets 25, sports
  unchanged, Combined 292; dedupe simulation 1,000,000 / 0
  duplicates; no Chroma Forge references left in js/css/index.html.
  Note: the 8 deleted Chroma Forge files still sit in the remote
  repo (snapshot push cannot delete) — repo deletion is a separate
  step, as with the 16 engine files deleted 9 Dec 2026.
- `node --check` passes on every JS file.

Not verified: real browser rendering/pixels, actual 4096 PNG download,
1000-image batch end-to-end, localStorage persistence in the target browser,
GitHub Pages serving is live at https://aka30art.github.io/GENARTLAB/.

## Known limitations

- `Lines_and_circles.html` is a fragment with no engine; it is excluded
  until a complete file is supplied.
- GRIDS is originally 500×750 portrait; the universal format runs it with
  logical short edge 500 and long edge expanded by aspect, module counts
  adapted, so non-portrait pieces differ from the portrait originals. No
  distortion or cropping.
- Universal palettes still change colour relationships versus each engine's
  internal palettes (see INVENTORY.md per engine), even with the per-engine
  role adjustment above. Internal
  palettes remain as fallback only when no palette is passed, which the
  shell never does.
- Some engines are heavy at 4096: large batches including them will be slow.
- Trait values are engine-native and not comparable across engines.
- Duplicate registry persists only in the same browser (localStorage,
  capped); there is no cross-device/server registry.

## Download / memory fix (6 Dec 2026, iOS reset bug)

Reported on iPhone: tapping download reset the whole app instead of
downloading. A 4096×4096 canvas is exactly iOS Safari's 16,777,216px
per-canvas cap (64MB backing store) and iOS also budgets total canvas
memory per page; the old pipeline created a fresh 4K canvas per item and
never released it, re-rendered gallery/preview during batches, retained a
JS byte copy of every PNG in the ZIP, and had no null-blob/error handling
(a null `toBlob` result crashed the handler with busy state stuck).

Fix, with 4K long-edge output unchanged: one pooled work canvas and one
pooled export canvas reused for every encode and explicitly released
(`width=height=0`) afterwards; throwaway/hash/gallery canvases released
immediately; gallery updates incrementally (one thumbnail, not nine
re-renders); no preview re-renders during a batch; ZIP entries stored as
Blob parts (bytes read once transiently for CRC, then dropped); yield
between batch items; `toBlob` null/empty retried once after a yield, then
a clear in-app error (never a null download, busy always cleared, failed
item named); download object URL kept alive 60s; current artwork +
selector choices persisted to localStorage and restored on load so an
iOS tab reload returns to the same piece. Engine offscreens released
after use (Gradient Morphism, GRIDS mirror); Vortex Lines grain is now
strip-wise instead of a full-frame 64MB ImageData at 4K.

Verified with a stub-DOM harness running the real app.js: single PNG
(incl. null-once retry), batch of 3, NHL full set exactly 32/32 unique
palettes, null-always single/batch produce an in-app error with no
download and busy cleared, state save/restore round-trip; ZIPs
CRC-validated with Python `zipfile`, traits.json/csv parsed. Not
verified: real iPhone Safari download (needs user re-test).

## Fixes from user feedback (6 Dec 2026, local only, push pending)

User verdict: "Flyover is absolutely bad and sloppy made. Manifold is
nonsense. Beadchain is plain as hell. Apolonian needs more textures."
Fixed with real node-canvas PNG renders read back visually, not stub
counts: FLYOVER's road system rebuilt so every ramp connects
(tangent loops/beziers from the carriageway centrelines, real edge
lines, tight shadows, gantries drawn last); MANIFOLD rewritten as a
connected graph (edge-to-edge trunks, perpendicular flanged branches,
valves/gauges on stems, loops that cannot self-intersect, plus a
built-in connectivity assertion — 0 unconnected endpoints);
BEADCHAIN given depth (double rims, inner rings, highlights,
satellite clusters, patterned hero bead, varied links, speckle and
wash blooms, up to 44 beads) while staying sparse; APOLLONIAN given
five texture layers (background engraving, hatch rings, cross-hatch
on large circles, gap stipple, tangent rivets) with exact tangency
untouched. See INVENTORY.md + inventory-parts for each engine.

## RETINAL — op-art engine (11 Dec 2026)

User request: "Research and Study digit optical illusion art. Create an
gallery level sophisticated art engine based of your research and study
data". The user supplied an 8-tile "Optical Illusions" reference sheet.
The research notes are in INVENTORY.md ("Op-art research + RETINAL") and
inventory-parts/retinal.md. Only principles were taken from them: no
artwork, composition, title or trade dress was copied.

- **System**: base field (checker, Cassini rings, rings, lines, nested
  squares, houndstooth, log-polar) → global warps (macro lens, drift
  wave) → the field's own warp chain → analytic edge coverage from phase
  and gradient. Coverage is a one-pixel box filter, so edges are crisp at
  every size. A frequency guard handles only sub-2 px stripes.
- **Fields (11 at launch, weighted)**: Lens Lattice 12, Twin Vortex 10, Square
  Tunnel 10, Current 10, Swirl Check 9, Arc Columns 9, Chevron Weave 9,
  Hourglass Bands 9, Ray Bloom 8, Interference 8, Tube Field 6. (Now 19
  fields with new weights; see "RETINAL expansion" below.)
- **Traits**:
  - Field.
  - Palette.
  - Warp: the warp chain actually applied, e.g. "Macro Bulge +
    Bulge–Pinch Lattice (offset)".
  - Chroma: Ink 44 / Cadence 21 / Duotone 20 / Ramp 15.
- **Composition rules**:
  - Safe parameter ranges (nominal period ≥ 1/70 short edge, lens rim
    compression ≤ 3.6×, no fold-over).
  - Cores over singularities.
  - Pupils that follow the structure.
  - A deterministic pre-render check: under 5% of the field finer than
    about 2 px, and ink coverage between 25% and 75%. A seed renders the
    same composition at 512 px, 1024 px and 4K.
- **Performance**:
  - ImageData strips of at most 4 MB, never full-frame.
  - At 4K, phases are interpolated from a 4-px grid.
  - 4096² takes about 0.9–2.1 s in Node, and Generate takes about 0.2 s in
    Chrome.
- **Verified**:
  - 1,128 real-PNG renders across all 282 palettes × 7 ratios: 0 colour
    misses, deterministic.
  - All 11 fields × 7 export sizes at 4K.
  - Headless Chrome with the real shell: 27 engines load and generate. A
    single 4K PNG and a 4K batch ZIP were produced; the ZIP is CRC-valid
    and traits.json/csv carry the 4 traits.
  - NHL "full set": exactly 32/32 at 4K in 52 s, with 0 duplicates.
- **Not verified**: iPhone Safari memory and timing; a 1000-item batch.

### RETINAL full-canvas fill (11 Dec 2026)

At every aspect ratio RETINAL fills the whole canvas edge to edge. The
field is drawn in short-edge units and extends across the long axis. The
first contact sheet made some non-square renders look inset because it
placed them in square cells. `node tools/retinal-fill-check.js` renders
every field at every app ratio plus 3:1, 1:3, 21:9 and 9:21 in headless
Chrome. It fails on any unpainted pixel or any flat background band at an
edge. It needs `puppeteer-core` and Chrome (`CHROME=/path/to/chrome`).

### RETINAL merge with main (11 Dec 2026)

PR #1 was merged with `main` after `aa2855e` restored LUNAR GRID
alongside LUNAR ABBR and rebuilt the palettes (A30 OG, A30 VIB + 6 new
A30 sets; 11 sets / 292 palettes). Both sides are kept: 28 engines and
292 palettes. Re-verified on the merged workspace in headless Chrome
with the real shell: 28 engines register and each generates with 0
failures; 11 palette sets / 292 palettes. RETINAL rendered once per
palette across all 292 (384 px long edge, 7 ratios cycled): 0 errors,
exactly 4 traits, every palette colour present in the pixels, fully
opaque. Generate on RETINAL with each of the 11 sets and Combined shows
"colours used 5/5". The only console error is the missing favicon.ico.
Node: 584 RETINAL renders across all 292 palettes × 7 ratios, 0 failures,
0 colour misses. Fill check: 121 renders, 0 failures.

### RETINAL expansion: 19 fields (11 Dec 2026)

User request: "RETINAL is cool but I think it needs to expand" / "More
families". 8 new field families were added, all continuous warped fields
with analytic edges that work with every chroma and use all 5 colours:

| Field | id | Weight | Optical mechanism |
|---|---|---|---|
| Vega Dome | `dome` | 6 | checker magnified by 1–3 domes (or a crater); optional cushion grid |
| Saddle Sheet | `saddle` | 5 | hyperbolic / egg-crate relief shown only by line weight |
| Torus Portal | `torus` | 6 | checkered torus on a ring ripple ground, optional tilt/twist |
| Orthogonal Drift | `drift` | 5 | nested regions of orthogonal bar checkers (Ouchi-type float) |
| Bipolar Field | `dipole` | 5 | bipolar coordinates: checker, Apollonian circles or loxodrome |
| Folded Louvers | `pleats` | 5 | chirped triangular folds with flank-weighted lines |
| Tumbling Blocks | `cubes` | 5 | reversible isometric cubes, stripe angle per face |
| Wave Curtain | `curtain` | 4 | moiré beat of two gratings written as line weight |

The original 11 fields were reweighted (Lens 7, Twin 6, Tunnel 6,
Current 6, Swirl 5, Columns 5, Chevron 5, Hourglass 5, Rays 5,
Interference 5, Tubes 4). Their output is unchanged when forced, but a
given seed may now pick a different field. `tools/retinal-fill-check.js`
now reads the field list from the engine.

Verified: fill check 627 renders (19 fields × 11 ratios × 3 seeds), 0
failures. In headless Chrome with the real shell, 28 engines generate.
Every field × 292 palettes (5,548 renders) gave 0 errors, 0 unpainted
pixels and 1 colour miss. That miss is on the existing Current field at
320 px only. New fields at 4K take at most 2.2 s in Node. iPhone Safari
was not tested.

## LAMELLA — laminated light engine (11 Dec 2026)

User request: "Analyse, Study, Research and create Generative art engine
based of your study and research", with 10 reference images of stepped
translucent light sculptures on a dark grained ground. Research notes are
in INVENTORY.md ("Light research + LAMELLA") and
inventory-parts/lamella.md. Only principles were taken: no artwork,
composition, title or trade dress was copied.

- **Pipeline**: Stepped-Form Generator (laminae in frame fractions) →
  Edge-Weighted Spectral Shader (leading-edge peak + exponential tail +
  floor profile, chord mode, side edge, hairline rim, horizon reflection,
  OKLab palette ramp) → analytic row-span rasteriser (razor-sharp,
  anti-aliased at every size, no supersampling) → float32 additive light
  in ≤ 12 MB row strips + 360-px bloom/haze pass → ACES-fit filmic
  shoulder screened over a tinted ground + vignette → seeded analog grain
  + fibre cloud + dither, written in ≤ 4 MB ImageData strips.
- **Forms (12, weighted)**: Chevron Stack 10, Light Corridor 9, Quarter
  Arch 9, Horizon Spire 9, Capsule Choir 9, Pyramid Cascade 9, Radiant
  Cone 9, Rising Fan 8, Disc Column 8, Rhombus Totem 8, Twin Prism 6,
  Stepped Aperture 6 (the last two are original extensions).
- **Traits**: Form · Palette · Dispersion (Prism 45 / Thermal 30 /
  Eclipse 25) · Laminae (6–14, the count drawn).
- **Aspect ratios**: the ground is painted on every pixel; the sculpture
  is composed in frame fractions and fills ~70–90% of the long axis; Disc
  Column and Rhombus Totem rotate 90° in wide frames, Quarter Arch in
  tall frames.
- **Verified** (`node tools/lamella-check.js`, headless Chrome): 29
  engines generate with 0 errors; 2,044 LAMELLA renders across 292
  palettes × 7 ratios with 0 failures (opaque, textured edges,
  deterministic, every colour emitted, framing min 68% / median 84%);
  256 px vs 2048 px mean |Δ| ≤ 2.4/255; 4K render 0.62–2.31 s; 4K PNG,
  batch ZIP and a 20-palette full set valid with traits.json/csv.
- **Limitation**: the grain makes 4K PNGs large (≈16–18 MB at 16:9,
  ≈28–31 MB at 1:1), so very large batches produce very large ZIPs. Not
  verified: iPhone Safari memory/timing; a 1000-item batch.

### LAMELLA expansion: 20 forms (11 Dec 2026)

User request: "Expand lamela". 8 new forms were added on the same
optical pipeline (same profile LUTs, rasteriser, additive accumulation,
bloom, filmic shoulder and grain):

| Form | id | Weight | Idea |
|---|---|---|---|
| Eclipse Rings | `halo` | 5 | eccentric luminous rings orbiting an incandescent node |
| Light Vessel | `vessel` | 4 | nested parabolic cups under a bright focal pool |
| Rift Slabs | `rift` | 4 | two opposed stacks of tall slabs split by a razor-thin rift of light |
| Stepped Ziggurat | `ziggurat` | 4 | tiered setbacks on one base, luminous ledges and silhouette edges |
| S-Lamellae | `wave` | 5 | stepped sinusoidal curtains with glowing crest edges |
| Cathedral Nave | `nave` | 4 | nested round-topped arches receding to a blazing doorway, floor reflection |
| Brise-Soleil | `fins` | 4 | diagonal sun-screen fins stepping across the frame, leading edges lit |
| Faceted Lens | `lens` | 4 | nested hexagons/octagons (optionally twisted) round a luminous faceted core |

The original 12 forms were reweighted (Chevron Stack 7, Light Corridor
6, Quarter Arch 6, Horizon Spire 6, Capsule Choir 6, Pyramid Cascade 6,
Radiant Cone 6, Rising Fan 5, Disc Column 5, Rhombus Totem 5, Twin
Prism 4, Stepped Aperture 4; total 66, new forms 34). Their output is
unchanged when forced (252 forced renders byte-identical to `main`), but
a given seed may now pick a different form. Five new row-convex
silhouettes were added (parabolic bowl, round-topped arch, sine ribbon,
parallelogram fin, convex polygon), plus a right-edge side glow, and a
coverage guard that lifts body glow only when a palette stop emitted no
light. Trait Form now lists 20 forms; the other traits are unchanged.

Verified (`node tools/lamella-check.js`, headless Chrome): 29 engines
generate with 0 errors. 2,044 LAMELLA renders across 292 palettes × 7
ratios, all 2,044 unique, plus a forced sweep of 1,680 renders (20 forms
× 7 ratios × 3 dispersions × 4 palettes): every render opaque,
deterministic, 4 traits, all 5 palette colours used and emitting. 4K
render ≤ 2.0 s. Framing: 3 renders fall short of the new-form bar
(≥ 65% of the longer side): Cathedral Nave on tall frames, where the
outermost arch is a faint ghost arc below the checker's lit threshold
(9:16 lit span 60–62%, 3:4 64.7%; the visible arc reaches further). The
textured ground itself covers every pixel at every ratio.

## FLYOVER v2 — highway-infrastructure rebuild (11 Dec 2026)

FLYOVER was rebuilt from scratch after the user asked for real
highway-infrastructure study. It now draws plan-view interchanges
the way highway engineers lay them out (AASHTO Green Book / FHWA / UK
DMRB / Shuto Expressway practice): 6 typologies (Four-Level Stack,
Cloverleaf C-D, Turbine, Directional-T, Braided Ramps, Urban Elevated
JCT), constant-width multi-lane carriageways with median barriers and
parapets, parallel speed-change lanes and tapers, chevron gores,
tangent loops, a z 0–4.6 height hierarchy with height-scaled soft
shadows, bridge furniture (expansion joints, pier shadows, gantries,
lane arrows) and full-frame terrain context. Traits: Typology,
Palette, Levels, Terrain. Research notes: inventory-parts/flyover.md.
Check: `node tools/flyover-check.js` (2,044 renders, 0 unpainted
pixels, all 5 colours present, deterministic, 0 page errors).

## One per family — each in a different palette (11 Dec 2026)

New batch mode (see Universal system behaviour → Export). Every one of the 24
engines now exposes `families: [{id, name}]` (193 families in total) and
honours `options.forcePattern = <family id>`; the shell passes it only in this
mode, so random generation is untouched — an unforced render is byte-identical
to the previous `main` (checked for 24 engines × 4 seeds/palettes/ratios).

Verification (`node tools/family-export-check.js --ref <git archive of main>`,
real page in headless Chrome, `npm i --no-save puppeteer-core` first):
- 24/24 engines expose a non-empty list with unique ids/names; all 193
  families render when forced at 1:1, 9:16 and 16:9 with 0 unpainted pixels,
  deterministic, 4 traits; same-seed renders of different families are
  visually distinct for every engine.
- Real Batch ZIPs at 4K (16:9): LAMELLA 20/20, FLYOVER 6/6, SPECTRA 5/5,
  VIRELITH 4/4, FINITE INFINITY 32/32, VORTEX LINES 1/1, LAMELLA on NHL Teams
  and Premier League (20 palettes), FINITE INFINITY on Premier League (20
  palettes → 12 borrowed), Random engine → current engine: PNG count = family
  count, each family exactly once, 0 duplicate palettes (by name and colour
  list), filenames carry family + palette, traits.json/csv valid.
- Regression: Random batch (3 × 7:5, original CSV header, `genartlab-batch-`
  name) and a full set (Premier League, 20/20 each once) unchanged.
- 0 console/page errors.

Notes: VORTEX LINES has no discrete types (one composition), so it is one
family; GRID SIGNAL's six layout labels only differ cosmetically (only the
two column layouts change the drawing), so its families are the two real types,
Signal Bands and Signal Columns.

Updated 12 Dec 2026: with ALLUVION (8 families) and APEIRON (11 families)
added, all 26 engines expose families — 212 families in total.

## TRAKTA (`trakta`): parallel-track op-art poster engine (13 Dec 2026)

File: `js/engines/trakta.js` · Registered id `trakta`, name `TRAKTA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 3 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Curves, United 032, Vinyl, Maze, Spheres, Ještěd Tower).
It uses their principles and visual language only. No artwork, name or
trade dress is copied.

### Concept

Where KAPSULA is flat-colour screenprint geometry and VELUM is translucent
gradient silk, TRAKTA is stark parallel line architecture:

- every track is one exact centreline built by a turtle from straight lines
  and circular arcs, so every bend is tangent (C1) by construction;
- each track is drawn as 5–12 perfectly parallel stripes by nested strokes
  (ink / ground / ink …), so the stripe pitch stays uniform through every bend;
- woven families sample the centrelines, find every crossing, solve a strictly
  alternating over/under assignment (parity BFS over strands), and redraw each
  over-piece on a ground-colour knockout halo, so the weave reads at once;
- no gradients, no blur, no text.

- **Ground:** `Paper Track` is the lightest palette colour (60%); `Obsidian Track` is the darkest (40%).
- **Inks:** one dominant track ink (highest contrast to the ground), an optional
  second ink for two-tone / split lanes, and one blazing accent.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Print grain:** mono ±2 levels (256² tile). Every palette colour stays present
  in the pixels at distance ≤ 10.

### Families (7, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Woven Curves [woven-curves] | Curves | 4–6 cell modular grid of crossing / quarter-arc tiles traced into strands (5–9 stripes) running edge to edge or closing into loops; every crossing is perpendicular and alternates over / under with a knockout halo. One accent strand; optional two-tone lanes. |
| United Chains [united-chains] | United 032 | 3–7 multi-stripe stadium loops in a Chain, Zigzag or Ring layout; end caps cross at 70–95°, links interlock alternately over / under. Layouts with shallow or crowded crossings are rejected. |
| Vinyl Grooves [vinyl-grooves] | Vinyl | Multi-scale (1×1 and 2×2) concentric Smith tiles: 8–14 grooves per tile meet every edge at the same pitch, so grooves join seamlessly into S-curves and rings. Strands found by union-find; one Accent Strand or a Record Label disc. |
| Corridor Maze [corridor-maze] | Maze | One rectilinear Spiral or Hook spine stroked as 6–12 nested corridors (Square mitred or Round corners, optional two-tone), turns separated by a fixed channel, an accent disc nestled in the off-centre pocket. |
| Interference Spheres [interference-spheres] | Spheres | Aspect-adapted grid (2×2 … 4×8) of hairline ring discs (9–22 rings), moiré pairs, half moons and solid discs, concave spandrel bridges at grid vertices, and one accent disc eclipsing a ringed disc with the rings knocked out of it. |
| Hyperbolic Spire [hyperbolic-spire] | Ještěd Tower | 28–64 ribs: twisted taper to a needle apex (Hyperbolic), ruled Cooling Tower with mast, or curved Parabolic Fan; back ribs in the second ink, base plinth, striped horizon band, sun / crescent accent. |
| Track Circuit [track-circuit] | Curves × Vinyl | Random simply connected polyomino boundary with rounded corners (90° turns, 180° hairpins, S-bends), 5–9 lanes split or alternating in two inks, 2–4 station discs (one accent). |

### Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Track` / `Obsidian Track`
- **Cadence:** real seeded parameters, e.g. `7-Track · Over/Under Weave`, `5 Links · 7-Stripe Ring`, `12-Groove · Accent Strand · 4×6`, `9-Corridor · Spiral · Square`, `3×4 Grid · 14-Ring · Accent Eclipse`, `44 Ribs · Hyperbolic`, `7-Lane · 3 Stations · Split`.

### Verification (`node tools/trakta-check.js --sheet trakta-sheet.png`, headless Chrome)

- All 29 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347 in total) pass every check:
  0 unpainted pixels; 4 traits with a valid Ground value; exact determinism; every palette colour
  present at distance ≤ 10; forcePattern reflected in the Family trait.
- 4K renders take 79–239 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (now 29 engines, 237 families) passes;
  the 28 existing engines are byte-identical to the reference, and "One per family" for TRAKTA
  exports 7 PNGs = 7 families, each in a different palette.

Updated 13 Dec 2026: with TRAKTA (7 families) added, all 29 engines expose families (237 families in total).

## VELUM (`velum`): luminous translucent kinetic gradient engine (13 Dec 2026)

File: `js/engines/velum.js` · Registered id `velum`, name `VELUM` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 2 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Rotations, Spinner, Spirala, Rings, Segment II, 015, 030,
Cosmic Flower, Gradience, Strokes, Horizons, Coins, Spiral 013, offset
discs). It uses their principles and visual language only. No artwork, name
or trade dress is copied.

### Concept

Where KAPSULA is flat-colour screenprint geometry, VELUM is optical silk:

- crisp-edged geometric veils (sheets, shells, racetrack loops, ribbon rings,
  arc bands, domes, discs, blades) are layered 18–60 deep;
- every veil is filled with a smooth multi-stop linear, radial or conical
  gradient, sampled continuously (smoothstep) from the palette's hue-ordered
  spectrum, so colours walk through the whole palette;
- overlapping alpha (source-over on paper, `screen` on obsidian) builds
  optical depth, glowing cores and velvety transitions while every silhouette
  stays razor sharp (hairline rim highlights, ground-colour channels);
- no blur filters and no text.

- **Ground:** `Paper Veil` is the lightest palette colour (70%);
  `Obsidian Veil` is the darkest (30%). Both get a faint tonal radial wash.
- **Registration key:** tiny square swatches of every palette colour on a
  ground pad with a hairline rule, in the bottom-right margin.
- **Archival grain:** mono ±2 levels (256² tile). Every palette colour stays
  present in the pixels at distance ≤ 10.

### Families (8, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Rotation Veil [rotation-veil] | Rotations / Spinner | 24–42 rounded sheets or ellipses fanned through a 95–230° sweep around one pivot or a twin counter-rotating vortex. Spectral linear gradients along each sheet, sine-weighted alpha, hairline rims. |
| Chromatic Spirala [chromatic-spirala] | Spirala / Spiral 013 | Circle or oval silhouette (clipped) holding 28–50 eccentrically nested shells whose offsets rotate 0.8–2.3 turns. Each shell walks along the spectrum; rim highlights, specular glaze, soft halo. |
| Stadium Prism [stadium-prism] | Segment II / 015 / 030 | 5–9 concentric racetrack bands with ground hairline channels, each a conic gradient whose phase shifts band to band. Iridescent (spectrum) or Chrome (light/dark alternation), chrome glaze, cast shadow, tonal core. |
| Slinky Rings [slinky-rings] | Rings | 14–28 tilted elliptical ribbon rings on a helix wave (stacked along the long axis). Back halves drawn first, front halves on top, translucent spectral strokes, rim highlights. |
| Stepped Strokes [stepped-strokes] | Strokes / Gradience | 5–9 concentric arc bands meandering through 1–3 half-turns (U / S curves) and running out as straight legs to the canvas edge, over 7–14 stepped gradient columns (ramp or ziggurat). Conic silk on arcs, linear fades on legs. |
| Horizon Mirrors [horizon-mirrors] | 015 / Horizons | Either 1–2 pairs of mirrored translucent nested domes on a glowing razor horizon line (sky / water washes), or a lattice of nested radial-gradient spheres with conic star-spandrel diamonds at the grid vertices. |
| Conical Coins [conical-coins] | Coins | 3–6 overlapping discs on a diagonal: true `createConicGradient` sheen (Brushed metal or Iridescent), batched micro-groove rings, bevelled rim, conic hub, centre hole, cast shadow. |
| Offset Echoes [offset-echoes] | Offset discs / Cosmic Flower | Split field (straight or diagonal) with either two discs echoing 9–16 times along opposing vectors at stepped opacity, or 12–24 curved blades sweeping 70–160° from a pivot. |

### Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Veil` / `Obsidian Veil`
- **Optics:** real seeded parameters, e.g. `36 Layers · 140° Sweep · Twin Vortex`,
  `42 Shells · 1.5 Turns`, `7 Bands · Iridescent`, `21 Rings · Helix 1.2`,
  `6 Bands · 2 Turns · 9 Steps`, `4 Domes · 10 Shells`, `5×7 Lattice · 4 Spheres`,
  `5 Coins · Brushed Sheen`, `12 Echoes · Split Field`, `18 Blades · 120° Sweep`.

### Verification (`node tools/velum-check.js --sheet velum-sheet.png`, headless Chrome)

- All 28 engines generate through the shell with 0 page or console errors.
- 8 families × 7 aspect ratios × 3 palettes + 200 random renders (368 in
  total) pass every check: 0 unpainted pixels; 4 traits with a valid Ground
  value; exact determinism; every palette colour present at distance ≤ 10;
  forcePattern reflected in the Family trait.
- 4K renders take 135–725 ms (limit 1.5 s).
- `node tools/family-export-check.js` (now 28 engines, 230 families) passes;
  "One per family" for VELUM exports 8 PNGs = 8 families, each in a different palette.

Updated 13 Dec 2026: with VELUM (8 families) added, all 28 engines expose families (230 families in total).

## KAPSULA (`kapsula`): neo-Bauhaus modular poster engine (13 Dec 2026)

File: `js/engines/kapsula.js` · Registered id `kapsula`, name `KAPSULA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 1 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Bauhaus Neue, Vívido, Bene, Circular, Tubes, Juggle,
Bauhaus Eye, Rhythm, 099, Serpent, Arial, Pixel Life, Perspektiva,
Woodland, Trees). It uses their principles and visual language only.
No artwork, name or trade dress is copied.

## Concept

KAPSULA renders flat-colour screenprints. Every form is exact geometry,
drawn as crisp Canvas 2D vector fills with no gradients or soft shadows:

- pills and capsules with true circular end-caps;
- discs in exact tangency;
- external-tangent hulls, used for cast-shadow wedges and extruded cylinders;
- concave fillet bridges, where a fillet circle is externally tangent to both discs;
- quarter-circle spandrels;
- rounded-corner monoliths separated by uniform hairline channels.

The composition is a monumental panel, inset 7–8.5% of the short edge in a
poster margin of the ground colour. The module families snap it to an
integer-pixel square grid, so tiles lock with no seams. A printer's
registration key sits in the bottom margin: a hairline rule plus tiny discs
in every ink of the palette. A fine mono print grain (±2 levels, a
256² tile) finishes the print, so every palette colour stays present in the
pixels at distance ≤ 10.

- **Ground:** Paper Plate is the lightest palette colour (62%). Obsidian is
  the darkest (38%).
- **Inks:** the remaining colours, assigned by a contrast-aware picker that
  favours the least-used ink, so whole palettes appear naturally (this
  includes the 14-colour sets).

## Families (8, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Capsule Totem [capsule-totem] | Vívido / Bene / Bauhaus Eye | 2×n or 3×n module grid, locked tight. 1–2 two-module pills with exact tangent end-cap discs and windows. Tiles: arch + disc, disc pair with a one-sided tangent shadow wedge, stripe bars, corner quarter + counter disc, edge half-discs, eccentric Bauhaus eye. |
| Circular Lock [circular-lock] | Circular / Bauhaus Neue / Tubes | 2–3 lobe deepest-ink housing joined by exact concave fillet bridges (3 lobes on a diagonal in squarish frames). Cradled eccentric discs, rings, split half-discs, pill-window cutouts, neck mini-discs. Optional 3-stripe colour bar entering from an edge. Split backdrop. |
| Serpent Chain [serpent-chain] | Serpent / Arial | Thick round-capped ribbon with exact quarter-turn elbows (radius = half module). Either a boustrophedon snake bleeding off the edges or a long self-avoiding meander (Warnsdorff). A two-colour joint disc with a core on every bend. Or 2–3 interlocked O / U rings with an over-under crossing. |
| Spandrel Dance [spandrel-dance] | Juggle / Rhythm | 3–4 module grid of quarter discs, concave spandrels, half-discs, twin quarters and discs. Orientation and motif follow a seeded sine field (the choreographic wave). Counter-discs on seams, plus one 2×2 focal accent disc. |
| Monolith Blocks [monolith-blocks] | 099 | Greedy packing of 1×1 to 3×1 spans, with corner radius = half module and per-corner styles. Hairline ground channels. 1–2 disc or pill cutouts in the largest blocks. |
| Perspektiva Grid [perspektiva-grid] | Perspektiva | 3–4 module grid of 3–5 telescoping cylinders. Each layer is the tangent hull of its base and top discs, shifted toward a seeded focal point. Layers step through the palette to a dark core. Optional checker. |
| Tromino Mosaic [tromino-mosaic] | Pixel Life / Vibes | Greedy L-tromino tiling with domino fill and hairline channels. Leftover cells become negative-space disc cutouts. Elbow discs. 30% of renders use the Vibes split-band variant instead: rows of capsule-ended multi-colour bars. |
| Horizon Totem [horizon-totem] | Woodland / Trees / Ballen | Sky panel, monumental sun disc, a two-tone diagonal mountain / prism wedge, an arched counterweight tower, and 3–5 rows of sharp triangles growing geometrically from the horizon to the foreground. |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Plate` / `Obsidian`
- **Structure:** real seeded parameters, e.g. `3×2 Grid · Tight`,
  `2-Lobe Housing · Stripe Bar`, `24-Step Meander · 11 Joints`,
  `4×3 Grid · 4-Layer · Upper-Left Focus`, `6×4 Modules · 10 Blocks`,
  `5 Tree Rows · Setting Sun`.

## Verification (`node tools/kapsula-check.js --sheet kapsula-sheet.png`, headless Chrome)

- All 27 engines generate through the shell with 0 page or console errors.
- 8 families × 7 aspect ratios × 3 palettes + 200 random renders (368 in
  total) passed every check:
  - 0 unpainted pixels;
  - 4 traits, with a valid Ground value;
  - exact determinism (byte-identical re-render);
  - every palette colour present in pixels at distance ≤ 10;
  - forcePattern reflected in the Family trait.
- 4K renders take 75–230 ms.
- `node tools/family-export-check.js` (now 27 engines, 222 families) also
  passes. "One per family" for KAPSULA exports 8 PNGs = 8 families, each in
  a different palette.

Updated 13 Dec 2026: with KAPSULA (8 families) added, all 27 engines expose families (222 families in total).

## APEIRON: luminous infinity engine (12 Dec 2026)

This is a new engine fused from **LAMELLA × FINITE INFINITY** ("try to
combine Lamela & FINITE infinity … and create brand new engines"). FINITE
INFINITY's mathematical systems are rebuilt as recursions converging on a
limit: a vanishing point, a spiral eye, a horizon line or a rosette centre.
Every element of a recursion is a LAMELLA light lamina, with a crisp lit
leading edge and an exponential translucent body. The laminae are summed
as light, so the limit blooms toward incandescence. Depth through the
recursion walks the palette's spectral ramp, so the infinity is a
dispersion of the palette. The renderer adds exact signed-distance
anti-aliasing and visits only the pixels inside an edge's glow window. It
reuses LAMELLA's OKLab ramp, bloom, ACES shoulder and grain, adds
size-independent auto-exposure, and re-spaces each lamina's ramp position
by its weight while keeping depth order, so all 5 palette colours emit.

- **11 families:** Infinite Corridor, Whirling Polygons, Recursive Portal,
  Eccentric Well, Modular Recursion, Zeno Sunburst, Vesica Lattice,
  Checker Abyss, Golden Pinwheel, Horizon Compression, Toroidal Rosette.
  All are exposed as `families` and `forcePattern` ids, so "One per family"
  exports 11 PNGs.
- **Traits:** `Family · Palette · Dispersion · Depth`.
- **Verified** with `node tools/apeiron-check.js` in headless Chrome. See
  inventory-parts/apeiron.md.

## ALLUVION — VIRELITH × RIBBONCURRENT hybrid (12 Dec 2026)

Module `js/engines/alluvion.js`, id `alluvion`, display name "ALLUVION"
(alluvion: land formed by flowing water). A new engine fusing the two
parents at the structural core, not as an overlay:

- **VIRELITH** gives the hydrology and the land: a downstream current shaped
  per family (braided / meandering / delta / canyon / confluence…), engraved
  tree/land islands with nested canopy rings, spokes and leaf marks, bank
  isobath halos around every island, hairline engraved current filaments on
  the ground and editorial corner registration ticks.
- **RIBBONCURRENT** gives the matter of the water: thick, flat,
  colour-chunked ribbons in four width tiers (hero, main, thin, hairline),
  disc-chain spatial-hash packing, the colour bag that guarantees all four
  ribbon colours early, and — since 13 Dec 2026 — strict 100% no-overlap
  packing (the Packed / Layered trait is gone; see below).
- **Fusion:** the field is ideal potential flow past every island (uniform
  flow + R²/r² doublet terms in the local current frame, faded smoothly
  beyond 2.5 R), so streamlines genuinely part around and hug the islands;
  the islands sit inside the ribbon packer's collision test, so ribbons stop
  at a bank, part, and wrap instead of crossing land; one light direction
  gives ribbons a short carved shadow and the raised islands a longer one
  falling over the current.

| Family | id | Current (base flow) | Islands |
|---|---|---|---|
| Braided Channel | `braided` | low-amplitude interleaved sinusoidal drift along the long axis | many small bars (~9 per short-edge square) |
| Meander Belt | `meander` | slope-of-a-sine field: every streamline is a parallel copy of one meander | point-bar islands on the inner bends |
| Delta Fan | `delta` | distributaries radiating from an apex upstream of the frame | islands grow in size and number downstream |
| Canyon Switchback | `switchback` | strong sinusoid, final angle quantised to 30°/22.5° steps (angular canyon walls; square ribbon ends) | a few buttes, wrapped in faceted bends |
| Archipelago | `archipelago` | RIBBONCURRENT's layered sin/cos drift, tilted | scattered large and small isles |
| Maelstrom | `maelstrom` | spiral vortex around a central island | one big central island + satellites |
| Confluence | `confluence` | two tributaries converging (tanh cross-flow fading downstream) into one current | a spit island where they meet + downstream bars |
| Still Lagoon | `lagoon` | near-straight long currents | 3–6 monumental islands, broad potential-flow wrap |

Traits (4): **Family · Palette · Packing · Relief**.
Packing is always strict **No-Overlap** (13 Dec 2026, user request "make sure
no overlap is in place" — the old *Layered* mode, which deliberately wove two
independently packed layers over each other, is removed). The trait grades the
clean clearance kept between neighbours (clearance ÷ ribbon gauge):
*No-Overlap · Tight* (<0.10, ~26%), *No-Overlap · Balanced* (0.10–0.14, ~50%)
or *No-Overlap · Open* (>0.14, ~24%). Relief (island
treatment, plus the island count, e.g. `Terraced · 7 isles`): *Engraved*
(VIRELITH canopy engraving), *Terraced* (stepped topographic plateaus shifted
toward the light, each step with its own shadow) or *Coiled* (the island is
a RIBBONCURRENT ribbon coiled into concentric colour-chunked rings).
Scale (Fine / Chunky / Monumental ribbon width) is seeded but not a trait;
Braided Channel and Delta Fan never use Monumental.

Palette: ground by RIBBONCURRENT's luminance rule (darkest if genuinely dark,
else lightest paper); the other four colours drive ribbons (bag), islands
(shuffled deck), filaments and halos; shadow = darkest colour at low alpha.
Everything is in units of the short edge, the ground is filled opaque, ribbons
run off every edge, seeded rng only.

**Strict no-overlap packing (13 Dec 2026).** Audit of the 12 Dec engine found:
Layered mode overlapped by design (175/175 audited renders); and even Packed
mode, 19 of 161 audited renders had real pixel overlaps and many near misses.
Sources and fixes:
- *Ribbon vs ribbon:* the packer reserved only the bare half-width disc. The
  painted stroke bulges to √(r²+(step/2)²) mid-segment, so neighbours ended up
  closer than the intended gap (9,147 sub-gap pairs in Packed). Every disc now
  reserves that full radius (≥ 1.035 r), plus the visible `clearance` gap.
- *Square end caps (Canyon Switchback):* a square cap reaches √2·r from the
  last path point, far outside the reserved disc. Caps are now 0.25 r long
  (corner 1.031 r, inside the reserved radius); the shadow cap is butt.
- *Sharp bends / self clip:* Canyon Switchback skipped the turn-rate limit, so
  snapped 30° heading jumps folded the inner stroke edge (935 folded vertices)
  and ribbons could clip themselves. All families now cap the turn rate at
  step ÷ 1.2 r (bend radius ≥ 1.2 r; switchback headings are steered at that
  rate instead of kinking), and near path neighbours must not fold back
  (chord ≥ 0.8 × arc) — the old fixed "skip" window hid tight hairpins of thin
  ribbons whose gap exceeds their gauge.
- *Ribbon vs island:* islands collided at their centre radius, but the
  engraved rim stroke reaches 1.0225 R (17,398 ribbon/island pairs closer than
  the bank). Islands now carry a visual radius `rv = 1.0225 R + 0.0006 S` used by
  ribbon collision (rv + bank + ribbon radius), island separation and the
  filament mask.
- *Island vs island:* separation now measured between visual radii (≥ ribbon
  gauge × 2.4 + 2 × bank); never overlapped, now provably clear.
- *Ripples:* bank isobath rings (≤ R + 0.77 bank) and current filaments are
  drawn first, under the ribbons, and stay inside the bank, so they never
  touch a ribbon or an island; the island shadow (≤ 0.0077 S) also stays
  inside the bank (≥ 0.009 S) and every ribbon shadow (0.0024 S) inside the
  gap (≥ 0.0026 S).

Proof (`node tools/alluvion-check.js`, `tools/alluvion-overlap-lib.js`):
exact capsule geometry (ribbon-ribbon, ribbon self, ribbon-island,
island-island clearances, fold and cap tests) on **every** sweep render, plus
an additive-mask **pixel proof** (any pixel painted by two shapes fails) for
8 families × 7 ratios × 3 seeds at 720 px and × 1 at 2048 px:
0 ribbon-ribbon, 0 ribbon-island, 0 island-island, 0 self overlaps and 0
sub-clearance pairs over 222,183 ribbons / 16,652 islands in the 2,044-render
sweep; 0 shared pixels over 168 + 56 forced renders. Narrowest ribbon gap ≥
0.0028 × short edge. `node tools/alluvion-overlap-audit.js` is a quick
per-family audit table; `node tools/alluvion-check.js --overlap-only` runs just
the pixel proof.


Verified (`node tools/alluvion-check.js`, headless Chrome, puppeteer-core
from outside the repo): 26 engines generate through the shell with 0 page /
console errors; 2,044 ALLUVION renders (292 palettes × 7 aspect ratios):
0 failures — 0 unpainted pixels, exactly 4 traits, Packing always
`No-Overlap · Tight/Balanced/Open` (540 / 1,025 / 479), deterministic (second
render byte-identical), all 5 palette colours present in the pixels
(within RGB distance 10) and in `coloursUsed`, 2,044/2,044 unique; 72 forced
renders (8 families × 1:1/16:9/9:16 × 3 palettes) pass the same checks with
the family reflected in trait 1; preview vs 8× size downscaled agree
(mean |Δ| ≤ 10.8/255); 4K renders 9–43 ms (worst 43 ms); the
real "One per family" Batch ZIP for ALLUVION holds 8 PNGs, one per family,
8 distinct palettes. Contact sheet: `node tools/alluvion-sheet.js`.
`tools/family-export-check.js` expects 26 engines.

- 12 Dec 2026 — ORBITAL v2: rebuilt as a celestial-mechanics plate engine (6 families: Orrery, Binary Waltz, Eclipse Alignment, Resonance Web, Comet & Belt, Tilted Observatory; true tilted Keplerian orbits, shaded spheres with terminators, ringed planets, star optics, Deep Space / Plate modes). Traits: Family, Palette, Optics, Bodies. See inventory-parts/orbital.md and tools/orbital-check.js.
- 13 Dec 2026 — AIRFIELD v2: museum-grade atmospheric flow & synoptic fluid-dynamics plates (identity kept: wind/vortex streamlines, 7 archetypes). Analytic stream functions + potential-flow calm islands, Jobard-Lefer evenly spaced streamlines edge to edge, isobars, hairline secondaries, tapered velocity-weighted hero currents, Nocturnal / Synoptic Plate grounds. Traits: Composition, Palette, Flow behaviour, Atmosphere. See inventory-parts/airfield.md and tools/airfield-check.js.
- 13 Dec 2026 — FINITE INFINITY v2: museum-grade framed geometric plates (identity kept: QUZENU framed modernist poster, same 32 categories / ids, 3 fusion accents). Edge-to-edge hero geometry at every ratio, tonal ground wash, hairline construction under-structure, shaded/contour-banded geometry (true perspective tunnel, whirling squares, flower-of-life lenses, Smith-Truchet 2-colouring, Vasarely bulge, two-source interference), mat bevel, print grain, crop marks and exact colour key; Nocturne / Ivory Plate grounds. Traits: Category, Palette, Fusion, Plate. See inventory-parts/finite-infinity.md and tools/finite-infinity-check.js.
- 13 Dec 2026 — FINITE INFINITY v3 (flat Bauhaus restoration): v2's shading, gradients, shadows, fog, bevels and ground washes removed; rebuilt from the original v1 (60844a8) as 100% flat ink on a flat paper/charcoal ground with the QUZENU margin and double-rule frame, the same 32 categories and 3 flat fusion accents. Craft upgrades only: confident Swiss scale (72–84% of the field at every ratio), flat geometry true to each name, bold/hairline weight hierarchy, printer's colour key, ±2 print grain. Traits: Category, Palette, Fusion, Plate (Charcoal/Paper Plate · Scale). See inventory-parts/finite-infinity.md.

## CIRCUITA (`circuita`): monumental multi-lane circuit poster engine (13 Dec 2026)

File: `js/engines/circuita.js` · Registered id `circuita`, name `CIRCUITA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 1 of 3 spun out of TRAKTA's `Track Circuit` family at the
user's request. TRAKTA is unchanged (`js/engines/trakta.js` untouched).

### Concept

Bold multi-lane closed circuits drawn like a motorsport or metro diagram, at poster scale:

- every track is one exact C1 centreline built by a turtle from straight segments and
  exact circular arcs (90° corners, 180° hairpins, tangent crossovers);
- each track is drawn as 5–11 evenly spaced parallel lanes using exact offset curves
  (an offset arc keeps its centre and changes radius), so the lanes can carry per-lane
  colour: Mono, Split Accent (outer / inner), Side Split (left / right with an accent
  centre lane), Kerb Edge or Alternating;
- every track sits on a ground-colour band, so branches and crossovers come out of a
  track's edge cleanly;
- when loops cross, the crossings get a strictly alternating over/under assignment
  (parity BFS over strands) and each bridge is redrawn on a ground-colour knockout halo;
- bold ringed station discs (halo, solid ring, crisp hole, core) and multi-ring interchange
  hubs sit on straights, bends and shared crossings;
- pure flat ink: no gradients, no blur, no shadows, no text.

Each circuit fills the poster panel (6–7.2% margins) across all 7 aspect ratios. Family
layouts adapt to the frame: figure eights turn horizontal, vertical or diagonal; serpentines
fold along either axis; metro spurs and hub satellites aim at the frame's free space.

- **Ground:** `Paper Circuit` is the lightest colour. `Obsidian Circuit` is the darkest.
  `Chroma Circuit` is the most vivid mid colour, offered only when the palette has at
  least two inks that contrast with it. The mix is about 36 / 30 / 34 when Chroma is
  possible and 58 / 42 otherwise.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Print grain:** mono ±2 levels. Every palette colour stays present at distance ≤ 10.

### Families (7, `forcePattern` id in brackets)

| Family | Geometry |
|---|---|
| Grand Loop [grand-loop] | One monumental closed circuit on a simply connected polyomino that spans the full grid: 90° corners, recessed alcoves, 180° hairpins, sweeping double-radius outer corners, and 2–5 stations (the first is a ringed interchange). |
| Twin Interchange [twin-interchange] | Two rounded-rectangle circuits in a Cross (4 bridges), Offset or Chain layout (2 bridges). Every crossing is perpendicular on straights and alternates over and under with a halo. Each loop has its own lane accents. Cross layouts get a shared multi-ring interchange hub on one crossing. |
| Nested Velodrome [nested-velodrome] | 2–3 concentric closed loops (Stadium, Rounded or Octagon) with exactly parallel bends. 45° tangent S-crossover connectors (or scissors crossovers that weave) link the loops, with rhythmic stations on the inner express loop. |
| Metro Ring [metro-ring] | A Circle, Stadium, Rounded or Octagon ring line with 2–4 branch spurs. Each spur leaves the ring tangentially through a 90° arc and ends in a racket turnaround loop or a ringed terminal hub. Some junctions get optional interchange hubs. |
| Figure Eight [figure-eight] | An exact lemniscate made of two lobes (equal or unequal) joined by internal tangents, with an over/under bridge at the waist and opposing terminal stations. Variants: Inner Rings, Lobe Hubs or Open. It is oriented to fill the frame. |
| Serpentine Circuit [serpentine-circuit] | A closed switchback of 4–12 parallel straightaways with 180° hairpins and a concentric return run. Even or Skyline (stepped) fold lengths, with stations on the hairpin corners. |
| Hub Constellation [hub-constellation] | 3–5 satellite loops. Each is a racket petal whose two tangent straights converge into a monumental central multi-ring hub. An optional orbit ring weaves over and under every petal. |

### Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Circuit` / `Obsidian Circuit` / `Chroma Circuit`
- **Layout:** real seeded parameters, e.g. `7-Lane · 3 Stations · Split Accent`, `9-Lane · 3 Bridges · Interchange Hub`, `3 Loops · 7-Lane · 2 Scissors`, `7-Lane · 3 Spurs · Octagon Ring`, `9-Lane · Diagonal · Lobe Hubs`, `7-Lane · 8-Fold · Skyline · 3 Stations`, `5 Satellites · 7-Lane · Orbit Ring`.

### Verification (`node tools/circuita-check.js --sheet circuita-sheet.png`, headless Chrome)

- All 30 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347 in total) pass every check:
  0 unpainted pixels; 4 traits with a valid Ground value; exact determinism; every palette colour
  present at distance ≤ 10; forcePattern reflected in the Family trait. Grounds seen: Paper 171,
  Obsidian 124, Chroma 52.
- 4K renders take 76–275 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (now 30 engines, 244 families)
  passes. The 29 existing engines are byte-identical to the reference. "One per family" for
  CIRCUITA exports 7 PNGs = 7 families, each in a different palette.

Updated 13 Dec 2026: with CIRCUITA (7 families) added, all 30 engines expose families (244 families in total).

## WEFT (`weft`): museum-gallery woven-ribbon poster engine (13 Dec 2026)

File: `js/engines/weft.js` · Registered id `weft`, name `WEFT` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 2 of 3 spun out of TRAKTA's `Woven Curves` family at the
user's request. TRAKTA and CIRCUITA are unchanged.

### Concept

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

### Families (7, `forcePattern` id in brackets)

| Family | Geometry |
|---|---|
| Orthogonal Weave [orthogonal-weave] | Truchet labyrinth of 90° arcs, straights and crossover tiles across the full grid. The 1–2 longest strands become accent strands. |
| Celtic Knot [celtic-knot] | Mirror-curve knotwork: diagonal strands bounce off the border and symmetric internal breaks on exact 90° arcs, making closed loops with alternating crossings. The 1–2 smallest loops are the jewel accents. |
| Braid Columns [braid-columns] | 1–4 flat plaits of 3, 4 or 5 strands built from tangent S-arc pairs. They run vertically, or horizontally on wide frames, with 1–2 accent strands. |
| Basket Lattice [basket-lattice] | Orthogonal or 45° diagonal warp/weft lattice in Plain 1/1, Twill 2/2 or Basket 2×2, with accent warp/weft bands. |
| Loop Garden [loop-garden] | 4–9 circles, stadiums and rounded rectangles on a jittered grid, interlocking over and under. Layouts are audited for crossing angle, crossing spacing, near misses and frame fill. |
| Split Tapestry [split-tapestry] | 2 or 3 zones: dense parallel bands woven with perpendicular wefts meet nested sweeping arches. Radial accent strands stitch across the seam, and an optional scallop zone turns the bands into serpentines. |
| Ribbon Portal [ribbon-portal] | A wreath (circle) or frame (rounded rectangle) of 8+ interlocking loops woven with 1–2 concentric rings around a crisp Bullseye or Eclipse aperture. |

### Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Weave` / `Obsidian Weave` / `Chroma Weave`
- **Weave:** real seeded parameters, e.g. `7-Line · 4×7 Grid · 2 Accent Strands`, `7-Line · 5×3 Knot · 6 Loops`, `7-Line · 3 Columns · 5-Strand Plait`, `7-Line · Twill 2/2 · Diagonal · 2 Accent Bands`, `9-Line · 6 Loops · 1 Accent Loop`, `7-Line · 2-Zone · 10 Bands · 4 Wefts`, `7-Line · 14-Loop Frame · 2 Rings · Bullseye`.

### Verification (`node tools/weft-check.js --sheet weft-sheet.png`, headless Chrome)

- All 31 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 85–350 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (31 engines, 251 families) passes.
  The 30 existing engines are byte-identical to the reference. "One per family" for WEFT exports
  7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with WEFT (7 families) added, all 31 engines expose families (251 families in total).

## CATENA (`catena`): museum-gallery suspended-chain poster engine (13 Dec 2026)

File: `js/engines/catena.js` · Registered id `catena`, name `CATENA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 3 of 3 spun out of TRAKTA's `United Chains` family at the
user's request (with the direction "chain links hanging in the air, bending, twisting").
TRAKTA, CIRCUITA and WEFT are unchanged.

### Concept

Chains hanging, draping, swaying, coiling and twisting in mid-air, in pure flat high-contrast ink:

- every link is a rigid exact stadium or ring, placed by chord along a smooth centreline
  (pendulum sway, catenary swags, S-bends, undulating closed loops, gravity-curled tails,
  draped lattices);
- links strictly alternate face-on (wide) and edge-turned (narrow), with a progressive twist that
  modulates widths and foreshortens lengths along the chain, like real metal turning in the air;
- each link is 5–11 crisp parallel lines (Mono, Edge Accent or Split lanes);
- every linked pair crosses at exactly two points and strictly alternates over / under: the
  narrow link passes over on one side and under on the other, each over-pass redrawn on a
  ground-colour knockout halo, so every link threads through the next;
- the geometry is audited (linked pairs cross exactly twice, nothing else touches, crossing
  angle ≥ ~29°, crossings ≥ 1.75 band widths apart, no near misses) and re-seeded with calmer
  motion when a layout fails;
- colour cadences: Alternating, Stepped (palette progression), Clasp (jewel accent links every
  3–5 links), Mono-Ink; hub and pendant rings in the jewel accent;
- no gradients, no blur, no shadows, no text. 6–7% poster margins at all 7 aspect ratios.

- **Ground:** `Paper Chain` (lightest colour), `Obsidian Chain` (darkest), `Chroma Chain`
  (most vivid mid colour, only when at least 2 contrasting inks exist). About 34 / 30 / 36 when
  Chroma is possible, otherwise 56 / 44.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Vertical Pendant [vertical-pendant] | Suspended chain hanging from above the frame with pendulum sway, link-to-link twist and a jewel pendant ring; optional twin flanking chains. On wide frames: a floating S-wave chain or a catenary swag with a central hub and hanging pendant drop. |
| Chain Curtain [chain-curtain] | 3–6 suspended chains swaying in a travelling wind phase with alternating link proportions and staggered pendant ends, or 2–4 stacked catenary swags on wide frames. |
| Closed Collar [closed-collar] | Undulating closed necklace of 10–18 links (ellipse / superellipse with lobed wobble) twisting around its circuit, with an optional jewel clasp ring and inner pendant drop. |
| Chain Mesh [chain-mesh] | Draped chainmail: node rings joined by edge links on a gently waving, sagging lattice (Grid, 45° Diagonal or Cascade with staggered rungs), edge to edge. |
| Diagonal Tether [diagonal-tether] | One monumental S-bend chain whipping corner to corner, or an X-tether of four sweeping pinwheel arms locked into a central jewel hub ring. |
| Trefoil Clasp [trefoil-clasp] | 3–6 oversized interlocked rings (or radial stadium links) around a shared focus (trefoil, quatrefoil, rosette) with dangling gravity-curled chain tails and pendants. |
| Branching Links [branching-links] | Central master hub ring with 3–5 bending chains drifting outward in pinwheel or mirrored symmetry; Fork mode adds sub-hub rings where each arm splits in two. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Chain` / `Obsidian Chain` / `Chroma Chain`)
- **Links:** real seeded parameters, e.g. `7-Line · 14 Links · Alternating Cadence`
  (lines per link · links visible in the panel · colour cadence).

### Verification (`node tools/catena-check.js --sheet catena-sheet.png`, headless Chrome)

- All 32 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 95–250 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (32 engines, 258 families) passes.
  The 31 existing engines are byte-identical to the reference. "One per family" for CATENA exports
  7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with CATENA (7 families) added, all 32 engines expose families (258 families in total).

## TOTEMA (`totema`): museum-gallery neo-Bauhaus capsule-totem poster engine (13 Dec 2026)

File: `js/engines/totema.js` · Registered id `totema`, name `TOTEMA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 1 of 8 spun out of KAPSULA's `Capsule Totem` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA and every other engine are unchanged.

### Concept

Capsule Totem's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental totems:

- every form is exact vector geometry: pills and capsules with true circular end-caps, discs in
  exact tangency (disc pairs, tangent disc chains, discs resting on arches), half-pill arches,
  domes and bowls, U-shaped horseshoes with cradled discs, nested concentric capsules;
- modules are stacked on integer-pixel heights that sum exactly to the column, either
  flush-locked (Flush Tangency) or separated by razor hairline gutters (Hairline Gutters);
- a monumental poster panel (~85–88% of the short edge, 6–7.2% margins) in a ground-colour
  margin; vertical totems stretch on portrait frames, and wide frames get satellite columns,
  reclining totems, multi-column choirs, aqueduct stacks or horizontal capsules;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid
  mid colour, only when at least 2 contrasting inks exist). About 34 / 30 / 36 when Chroma is
  possible, otherwise 58 / 42.
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Stacked Spire [stacked-spire] | One monumental central totem of stacked pills, discs, eyes, split discs, domes, cradles, arches and horseshoes, with mirrored satellite totems or edge half-discs; on wide frames sometimes a reclining totem carrying 1–3 standing totems. |
| Twin Columns [twin-columns] | 2–4 capsule totems in Mirror, Inverse (upside-down) or Echo call-and-response, linked by full-width bridging pills with rivet discs and tangent disc chains in the channels. |
| Split Capsule [split-capsule] | 1–4 giant capsule monoliths (straight or staggered, vertical or horizontal) sliced into flat bands, 45° diagonal splits or split end-caps, with inset Bauhaus eye discs. |
| Arch & Pill [arch-and-pill] | Aqueduct of arch stacks (arches, horseshoes, cradled discs, domes, bowls, pills) with a skyline profile, or a nested Grand Arch with a tangent column resting on it or flanking stacks. |
| Nested Chamber [nested-chamber] | 1–3 Russian-doll capsule frames (Concentric, Base-Tangent or Crown-Tangent) of 3–6 levels around a core of tangent orbs, stepped pills or a split nucleus with floating orbs. |
| Cantilever Stack [cantilever-stack] | 4–7 pills, slabs and discs cantilevered alternately left and right over a grounded base pill, hairline joints, crowned by a disc or dome; two stacks on wide frames. |
| Totem Choir [totem-choir] | 4–7 slender arch or capsule pipes on a plinth (Organ, Ascending, Cadence or Cascade profile) with hairline slots, window discs and tangent cap discs. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Structure:** real seeded parameters, e.g. `5-Tier · Flush Tangency · Split Cap`,
  `Twin Columns · 1 Bridge · Inverse Response`, `6-Level · Base-Tangent · Orb Chain`,
  `7 Pipes · Organ Profile · 10 Slots`.

### Verification (`node tools/totema-check.js --sheet totema-sheet.png`, headless Chrome)

- All 33 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 85–250 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (33 engines, 265 families) passes.
  The 32 existing engines are byte-identical to the reference. "One per family" for TOTEMA exports
  7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with TOTEMA (7 families) added, all 33 engines expose families (265 families in total).

## RONDA (`ronda`): museum-gallery neo-Bauhaus disc poster engine (13 Dec 2026)

File: `js/engines/ronda.js` · Registered id `ronda`, name `RONDA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 2 of 8 spun out of KAPSULA's `Circular Lock` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA and every other engine are unchanged.

### Concept

Circular Lock's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental disc posters:

- every form is exact analytic geometry: discs, eccentric nested Bauhaus eyes tangent at one pole,
  mutually tangent disc clusters solved by circle-circle tangency, exact external-tangent hulls
  (tubes, long cast shadows, extruded flat cylinders), one-sided tangent wedges, concave fillet
  bridges, half-moon / crescent / gibbous slices (circle + half-ellipse terminators, eclipse clips),
  kissing disc grids and corner quarter arcs that kiss the nearest disc exactly;
- joins are either flush (zero gap) or separated by a crisp hairline;
- a monumental poster panel (~86–88% of the short edge, 6–7.2% margins) in a ground-colour margin;
  clusters are fitted to every aspect ratio (seeded candidate search maximises panel coverage), and
  free corners are filled with nested quarter arcs, so wide and tall frames have no empty bands;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid
  mid colour, only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Bauhaus Eye [bauhaus-eye] | 1–3 monumental nested eyes (3–6 rings, Pole-Tangent, Offset or Concentric) kissing each other along the long axis, on an optional split field, framed by nested corner quarter arcs that kiss the eyes. |
| Tangent Lock [tangent-lock] | 3–9 exactly mutually tangent discs (each new disc solved tangent to two others) with a ringed / target / eye hero and split-half, quartered, crescent and ringed interiors; flush or hairline. |
| Cast Hull [cast-hull] | 2–5 orbs linked by external-tangent hull tubes, one-sided tangent wedges or concave fillet bridges, with flat long cast shadows (tangent hulls to the panel edge) or extruded flat cylinders. |
| Solar Stack [solar-stack] | A spine along the long axis of graduated tangent discs, bowls, domes and cradles (Ascending, Waisted or Pulse profile) on an optional horizon block, with flank half-discs kissing each element. |
| Lunar Phases [lunar-phases] | Terminator (half-ellipse) or eclipse phase sequences in rows and grids (Checker / Bands / Plain cells, kissing or inset) or a kissing ring of 8–14 moons around a central eclipse. |
| Orbit Cluster [orbit-cluster] | A primary disc with 3–7 stepped satellites, either kissing (chain-tangent to the primary and to each other) or tethered by radial bands / hull tubes; halo bands, tangent rays, corner arcs. |
| Disc Matrix [disc-matrix] | Full-panel grid of kissing discs (quartered, halved, ringed, eccentric-pupil, crescent) in Diagonal Wave, Checker, Row Cadence, Radial or Scatter rhythm, optional 2×2 hero eye. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Geometry:** real seeded parameters, e.g. `5 Tangent Discs · Eccentric Eye Hero · Flush`,
  `2 Twin Eyes · 4-Ring Pole-Tangent · 4 Corner Arcs`, `3 Orbs · Tube/Wedge Links · Long Shadow`,
  `12 Eclipse Phases · 4×3 Kissing Phase Grid · Checker`.

### Verification (`node tools/ronda-check.js --sheet ronda-sheet.png`, headless Chrome)

- All 34 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 75–200 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (34 engines, 272 families) passes.
  The 33 existing engines are byte-identical to the reference. "One per family" for RONDA exports
  7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with RONDA (7 families) added, all 34 engines expose families (272 families in total).

## SERPENTA (`serpenta`): museum-gallery neo-Bauhaus serpent poster engine (13 Dec 2026)

File: `js/engines/serpenta.js` · Registered id `serpenta`, name `SERPENTA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 3 of 8 spun out of KAPSULA's `Serpent Chain` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA and every other engine are unchanged.

### Concept

Serpent Chain's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental serpent posters:

- every serpent is an exact centreline of straight segments and circular arcs (turtle-built paths, 90°/180°
  grid bends with radius = half a cell, and arc-and-straight waves whose arc radius and straight length are
  solved analytically so the wave fills the panel on every aspect ratio), stroked as a rounded tube;
- colour-blocked segments (bend-blocked, run-blocked, split bends, banded and 2-3-ink cadences), tangent inset
  discs (diameter = tube width), split-half beads, concave-fillet waist joints (fillet circles tangent to the
  bead and to the tube wall), fused metaball disc chains (concave fillet bridges externally tangent to both
  discs, as in KAPSULA), Bauhaus eye heads (pole-tangent iris and pupil), ring / disc / bar / split-disc caps;
- strict alternating over/under crossings with ground-colour knockout gaps (Twin Serpents);
- a monumental poster panel (~86–88% of the short edge, 6–7.2% margins) in a ground-colour margin;
  grids, waves, lanes and coils are sized from the panel so there are no empty bands;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Metaball Spine [metaball-spine] | Graduated discs (Tapered, Pulse or Swell profile) fused by exact concave fillet bridges along a solved wave or a 2–3-lane hairpin spine; mono, colour-blocked or ringed discs with inset spine discs and an eye head. |
| Fillet Ribbon [fillet-ribbon] | A bold tube along a coarse-grid self-avoiding walk with exact 90°/180° bends, bend-blocked / run-blocked / split-bend colour, joint studs, ring tail and eye head. |
| Coil Labyrinth [coil-labyrinth] | A tight continuous tube filling a 5–8-cell-short grid as hairpins, a comb, a concentric rectangular spiral or a labyrinth walk, with a 2–3-ink rhythmic cadence and spine studs. |
| Twin Serpents [twin-serpents] | Two mirrored arc-and-straight waves that bleed off opposite edges and cross 2+ times with strict alternating over/under knockout gaps; arc-, straight-blocked or banded, opposed eye heads. |
| Pearl Conduit [pearl-conduit] | A wave or meander tube carrying a cadence of tangent inset discs, split-half beads, ringed beads and concave-fillet waist joints (always at least one waist kind). |
| Zigzag Conduit [zigzag-conduit] | 1–3 parallel lanes of 45°/60° diagonal zigzags or square meanders with exact arc corners, alternating colour-blocked straightaways, optional corner blocks and bar / disc / eye / split-disc end caps. |
| Portal Coil [portal-coil] | 2–4 concentric ouroboros rings (head chasing tail, staggered, alternating direction) or a rounded spiral coil, around a pole-tangent Bauhaus eye or nested pill sanctuary. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Spine:** real seeded parameters, e.g. `9-Node Fillet Spine · Wave · Tapered Color-Blocked · Eye Head`,
  `2 Serpents · 3 Over/Under Crossings · Arc-Blocked · Opposed Eyes`, `7 Pearls · Inset/Waist/Split Cadence · Wave Conduit`.

### Verification (`node tools/serpenta-check.js --sheet serpenta-sheet.png`, headless Chrome)

- All 35 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–215 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (35 engines, 279 families) passes. The 34 existing
  engines are byte-identical to the reference. "One per family" for SERPENTA exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with SERPENTA (7 families) added, all 35 engines expose families (279 families in total).

## SPANDRA (`spandra`): museum-gallery neo-Bauhaus spandrel poster engine (13 Dec 2026)

File: `js/engines/spandra.js` · Registered id `spandra`, name `SPANDRA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 4 of 8 spun out of KAPSULA's `Spandrel Dance` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA and every other engine are unchanged.

### Concept

Spandrel Dance's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental spandrel posters:

- every motif is exact vector geometry on an integer-snapped module grid that fills the panel exactly: quarter-circle
  tiles (a quarter-ellipse only when snapping makes a module a pixel off square, so arcs always land on the far cell
  edges), concave spandrels (the exact corner leftover between a module and its inscribed quarter-circle),
  multi-band concentric quarter fans, 4-pointed concave pinch stars (astroids bounded by four tangent quarter-circles),
  vesica leaf lenses (two opposed quarter-circles), half discs, pole-tangent nested Bauhaus eyes and seigaiha scale fans;
- every tile is a flush integer rectangle, so seams lock with no anti-aliasing cracks;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin, with
  aspect-matched grid counts on all 7 ratios;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Quadrant Waltz [quadrant-waltz] | Multi-scale grid (3–5 modules on the short axis) of quarters, spandrels, quarter-rings, half discs, leaves, twin quarters and fans turning in a seeded sine orientation field, with 2×2 super-tiles; neighbour-contrast colouring. |
| Arch Cathedral [arch-cathedral] | 2–4 tiers (rising: smaller, more bays upward) of paired quarter-circle vaults (optionally split in two inks), concave pendentives in the wall colour, nested inner arches with keystone discs, plinth columns, capitals and stylobate bands. |
| Pinch Star [pinch-star] | Astroid lattice: every module carries a pinch star where four quarter-circles meet (full vertex discs between cells), Checker / Diagonal / Radial colouring, Diamond / Nested Star / Eye / Disc voids, Symmetric, Staggered rows or a 2×2 Hero star. |
| Wave Tiling [wave-tiling] | Horizontal ribbons whose boundaries are phase-aligned convex and concave quarter arcs (Scallop, Ogee, Pointed or Mixed waves; Aligned, Interlocked or Drift phase) with spandrel fills and optional trough dots. |
| Eye Courtyard [eye-courtyard] | Hierarchical square blocks (a 2×2 or 3×3 hero plus 2×2 and 1×1 blocks) carrying quadrant-split eye discs with spandrel corners, vesica lenses with eyes, four-spandrel star courts and single-module motifs. |
| Fan Cascade [fan-cascade] | 3–6-band spectrum quarter fans on a modular grid with dark/light spandrel corners (Bloom, Cascade, Rotor or Diagonal flow), or a seigaiha scale cascade of overlapping concentric fans. |
| Split Medallion [split-medallion] | A centred circular or oval medallion (twin medallions on 16:9 / 9:16) in four concave spandrel brackets with corner accents, 2- or 4-ink quadrant splits rotating through 2–5 concentric arcs, an eye / pinch-star / leaf-cross core and quarter-tile frieze wings. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Tiling:** real seeded parameters, e.g. `6×4 Grid · 2 Super-Tiles · 5 Motifs · Flush Seams`,
  `3×3 Star Lattice · Staggered · Checker · Nested Star`, `5 Bands · 7 Cells · Ogee Waves · Interlocked`.

### Verification (`node tools/spandra-check.js --sheet spandra-sheet.png`, headless Chrome)

- All 36 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 75–200 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (36 engines, 286 families) passes. The 35 existing
  engines are byte-identical to the reference. "One per family" for SPANDRA exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with SPANDRA (7 families) added, all 36 engines expose families (286 families in total).

## MONOLITA (`monolita`): museum-gallery neo-Bauhaus monolith poster engine (13 Dec 2026)

File: `js/engines/monolita.js` · Registered id `monolita`, name `MONOLITA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 5 of 8 spun out of KAPSULA's `Monolith Blocks` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA and every other engine are unchanged.

### Concept

Monolith Blocks' flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental brutalist posters:

- heavy monolith slabs snapped to integer pixels, with selectively rounded, pill-end, quarter-round (a lone corner may
  reach the full short side) or chamfered corners;
- razor-uniform channels (1.5–2.4% of the short edge) between neighbouring slabs, tight masonry reveals, and knockout
  reveals where a slab crosses another (lintels over piers, stairs over tiers, counterweights);
- punched oculi, pill slots, window stacks and semicircular / rectangular arch cutouts; fault-sliced, shifted strata;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin; open compositions
  reach a mid-ink sky plate when the palette has at least 3 inks; wide ratios recline stelae and obelisks;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Slab Grid [slab-grid] | A 4–6-module Müller-Brockmann grid split BSP-style (golden 0.382/0.618 cuts preferred) into heavy slabs with uniform channels, one composition corner style (Selective Radii, Pill Ends, Quarter-Rounded, Chamfered) plus square accents, and 1–3 accent slabs with an oculus, pill slot, arch window or nested slab. |
| Stepped Ziggurat [stepped-ziggurat] | 3–6 symmetric or terraced tiers (rounded, chamfered or quarter-round tops, optional masonry reveals) on a full-width plinth, an optional knocked-out central stair, and a crown disc, halo disc or keystone; optional sun disc. |
| Cantilever Towers [cantilever-towers] | 2–4 piers (pill, quarter, chamfer or square tops) bridged by cantilevered lintels with knockout reveals, hanging counterweight blocks, discs or pills under the overhangs, and suspended bay blocks above a plinth. |
| Notched Gates [notched-gates] | 1–3 gateways (U-Gate, L-Gate, nested Portal Frame) with semicircular or rectangular arch cutouts cradling an orb on a pedestal or a pill-topped sentinel slab; attic slabs with oculi or slots on tall ratios. |
| Cutout Stelae [cutout-stelae] | 1–5 standing stelae (reclining on wide ratios), flush or spaced, with round-arch, quarter or chamfer tops, pierced by oculi with offset eyes, pill slots, window stacks or arch windows in contrasting backing inks. |
| Bento Vault [bento-vault] | A bento of rounded blocks (1×1 to 3×1) locked around a curved-corner hero vault holding nested slabs, a concentric disc vault or an orb on a cradle; some blocks carry punched dots, slots or corner quarters. |
| Split Obelisk [split-obelisk] | A single or twin obelisk (pyramidion, round, quarter or chamfered crown; reclining on wide ratios) sliced by 2–5 parallel diagonal, stepped or level faults into colour-blocked strata shifted or drifting sideways, with uniform fault channels. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Massing:** real seeded parameters, e.g. `11 Slabs · 5×7 Module Grid · Hairline Channels · Selective Radii`,
  `5 Tiers · Symmetric · Masonry Reveals · Halo Disc`, `Twin Obelisk · 3 Stepped Faults · 4 Shifted Strata · Pyramidion`.

### Verification (`node tools/monolita-check.js --sheet monolita-sheet.png`, headless Chrome)

- All 37 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–210 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (37 engines, 293 families) passes. The 36 existing
  engines are byte-identical to the reference. "One per family" for MONOLITA exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with MONOLITA (7 families) added, all 37 engines expose families (293 families in total).

## PERSPEKT (`perspekt`): museum-gallery neo-Bauhaus optical perspective poster engine (13 Dec 2026)

File: `js/engines/perspekt.js` · Registered id `perspekt`, name `PERSPEKT` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 6 of 8 spun out of KAPSULA's `Perspektiva Grid` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA and every other engine are unchanged.

### Concept

Perspektiva Grid's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental optical-depth posters
(Czech Posterlad *Perspektiva* prints, Vasarely / Albers flat spatial illusions, Swiss exhibition posters):

- exact one-point projective, oblique and isometric / dimetric vector geometry: foreshortened trapezoid bays, checker
  cells, radial stripe wedges, 3-face extruded blocks, treads / risers, telescoping frames and portal reveals;
- every face (top / left / right / floor / wall / sky) is one hard-edged flat palette ink, painted back to front;
- every polygon carries a 1px same-colour edge seal, so adjacent quads never show an anti-aliasing crack;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin; open compositions
  may use a mid-ink sky plate when the palette has at least 3 inks;
- no gradients, no blur, no shadows, no fog, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Vanishing Corridor [vanishing-corridor] | One-point hallway of 6–11 perspective-spaced bays (floor / ceiling / left / right faces in distinct inks; Alternating Bays, Ribbed Frames or Stepped Ramp) converging on a centred or off-centre back aperture holding a sun, monolith door or nested aperture. |
| Iso Slabs [iso-slabs] | Isometric 30° or dimetric 2:1 extruded 3-face columns: an open field or a cropped monumental plinth under a sky with sun disc, with terraces, ziggurats, stair blocks or pyramid fields and optional level banding on the tops. |
| Stairwell Fold [stairwell-fold] | 1–3 oblique flights of 7–12 steps (treads, risers and profile face in separate inks, optional banded treads) folding back and forth across the poster, with a floating orb, twin orbs or a landing arch on the wall. |
| Ribbon Tunnel [ribbon-tunnel] | 9–15 rectangular, octagonal or arched frames telescoping to a centred or off-centre focal eye: faceted (per-edge inks), banded or rim-and-facet, with optional twist. |
| Perspective Check [perspective-check] | Foreshortened checker planes: floor-and-sky horizon, floor-and-ceiling chasm, or a polar spiral warp; anchored by a sun disc, halo sun or projected monolith; a solid horizon strip replaces sub-pixel cells. |
| Portal Frames [portal-frames] | 4–8 portal slabs with rectangular, arched, round or mixed apertures marching back in one-point or oblique perspective, each with inner reveal jambs / soffits, outer thickness faces and a shifted front ink, over a plain or banded floor. |
| Horizon Runway [horizon-runway] | Low or high horizon: 16–28 converging radial stripes crossed by exponentially spaced (optionally woven) cross-bands, sweeping up to a slit rising sun or twin monoliths, with plain sky, halo rings or sky bands. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Projection:** real seeded parameters, e.g. `1-Point · 9 Bays · Off-Centre Aperture · Ribbed Frames · Sun Aperture`,
  `Isometric 30° · Open Field · Ziggurats · 6 Levels`, `Low Horizon · 20 Radial Stripes · 11 Woven Cross-Bands · Rising Sun`.

### Verification (`node tools/perspekt-check.js --sheet perspekt-sheet.png`, headless Chrome)

- All 38 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–220 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (38 engines, 300 families) passes. The 37 existing
  engines are byte-identical to the reference. "One per family" for PERSPEKT exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with PERSPEKT (7 families) added, all 38 engines expose families (300 families in total).

## TROMINA (`tromina`): museum-gallery neo-Bauhaus polyomino mosaic poster engine (13 Dec 2026)

File: `js/engines/tromina.js` · Registered id `tromina`, name `TROMINA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 7 of 8 spun out of KAPSULA's `Tromino Mosaic` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA, PERSPEKT and every other engine are unchanged.

### Concept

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

### Families

| Family [forcePattern id] | Description |
|---|---|
| L-Tromino Quilt [l-tromino-quilt] | Classic recursive Golomb divide-and-conquer L-tromino tiling of one or more 2^k blocks (4×4 or 8×8) around a hero 1×1 Bauhaus eye (other blocks keep a dot tile); Rounded Elbows, Pill Elbows or Soft Corners; elbow dots on some pieces. |
| Polyomino Stack [polyomino-stack] | Tightly packed L, T, Z, U and I tetrominoes / pentominoes locked edge to edge on a 6–9 module grid, bold corner radii, hairline, channel or flush seams, small trominoes / pills / discs as fillers. |
| Pixel Life [pixel-life] | Horizontal or vertical strata 1–3 cells thick, each repeating a seeded motif of 1×1 dots, domino / I3 pills, 2×2 discs and blocks, interlocked L-tromino pairs and disc-and-dot units. |
| Stepped Chevron [stepped-chevron] | Two-cell staircase strips cut into L-trominoes (and optional 5-cell stepped elbows), staggered herringbone phases, laid as Diagonal Waves, folded Chevrons or concentric Diamonds. |
| Corner Brackets [corner-brackets] | 1–6 nested single or double-thickness rings cut into L-brackets, U-frames or alternating both at staggered positions, embracing a Disc Chamber (concentric eye), Tromino Chamber or Dot Chamber. |
| Domino Weave [domino-weave] | Tatami, Aztec or Bauhaus (with L-trominoes) domino interlock found by a seeded depth-first search that enforces the tatami rule (no four tiles meet at a point: 0 cross faults); pill or rounded-rect tiles, occasional pips. |
| Tetromino Vault [tetromino-vault] | Oversized O, L / J, T, S / Z (and rare I) tetrominoes on a 4–6 module grid, each with a circular hole, pill slot or quarter-circle corner inlay (ground holes or ink inlays). |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Mosaic:** real seeded parameters, e.g. `8×8 Golomb · 21 L-Trominoes · Hero Eye · Rounded Elbows · Hairline`,
  `Aztec Weave · 11×16 Grid · 80 Dominoes · 0 Cross Faults · Flush`, `5 Nested Rings · 20 L-Brackets · Disc Chamber · Hairline`.

### Verification (`node tools/tromina-check.js --sheet tromina-sheet.png`, headless Chrome)

- All 39 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- Domino Weave: 0 cross faults in every render. Unavoidable colour clashes (4+ tile inks) remained in 7 of 347 renders (1–2 tile pairs each).
- 4K renders take about 75–240 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (39 engines, 307 families) passes. The 38 existing
  engines are byte-identical to the reference. "One per family" for TROMINA exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with TROMINA (7 families) added, all 39 engines expose families (307 families in total).

## HORIZA (`horiza`): museum-gallery neo-Bauhaus geometric-landscape poster engine (13 Dec 2026)

File: `js/engines/horiza.js` · Registered id `horiza`, name `HORIZA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 8 of 8 spun out of KAPSULA's `Horizon Totem` family at the user's request
("each family in KAPSULA has to become own engine"), and milestone engine #40. KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA, PERSPEKT, TROMINA and every other engine are unchanged.

### Concept

Horizon Totem's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental landscape posters
(Czech Posterlad *Woodland* / *Trees* / *Horizon*, mid-century Japanese / Swiss minimalist landscape prints): an
integer-exact horizon split, flat sky bands, sun / moon discs sliced by the horizon, rounded-cap pines, pill-topped
monoliths, scalloped dunes, arch shrines, viaducts and stepped pill-stripe water reflections, inside a monumental
poster panel (~85–88% of the short edge) in a ground-colour margin. No gradients, blur, shadows, fog or text.

- **Ground:** `Paper Plate`, `Obsidian`, `Chroma Plate` (only when at least 2 contrasting inks exist).
- **Printer's colour key** in the bottom margin, **±2-level mono print grain**.

### Families

| Family [forcePattern id] | Description |
|---|---|
| Solar Horizon [solar-horizon] | Integer-exact horizon split, a monumental sun / moon disc rising, setting or hanging high (solid, horizontally sliced, ringed, crescent or halo moon), 2–4 earth strata thickening toward the viewer, an optional distant dome hill and one (or, on wide formats, two) grounded geometric totem stacks of blocks, discs, pills, bowls, arches and domes (KAPSULA's Horizon Totem elevated). |
| Woodland Pines [woodland-pines] | 3–5 rhythmic tiers of geometric Bauhaus trees (2- and 3-tier stacked triangles, cones, rounded pills, stacked half-discs, lollipop discs on slim trunks) drawn back to front along the horizon, each tier standing on its own flat ground band, under a sun, sliced sun, ringed sun, crescent or halo moon. |
| Twin Monoliths [twin-monoliths] | Two (or three, with a shorter central stone) symmetric pill-topped, slanted, stepped or slab monoliths with optional punched Bauhaus eye / slot, standing in the earth strata, with a celestial orb poised cleanly between them on or above the horizon. |
| Coastal Mirror [coastal-mirror] | A serene water line; above it a sun (solid / sliced / ringed / halo), a 3–5 band rainbow arch (optionally with a rising sun inside) or a totem with a sun or moon, plus an optional dome isle; below it crisp stepped horizontal pill-stripe reflections of every shape (analytic chord widths mirrored about the horizon, thickening with depth), optional hairline ripple rules. |
| Dune Strata [dune-strata] | A flat distant plain at the horizon, then 4–7 scalloped (rows of exact circular arcs), sweeping (one or two huge arcs) or mixed dune bands marching forward in contrasting flat inks beneath a bold celestial disc and optional stacked sky bands. |
| Eclipse Shrine [eclipse-shrine] | A central semicircular (or square-shouldered) gateway of 2–4 nested arch frames on a stepped plinth, framing a total, ringed, diamond-ring or crescent eclipse exactly on the horizon line with stepped reflections inside the opening, flanked by horizontal sky strata (pinstripes or bands) and earth strata. |
| Bridge & Moon [bridge-and-moon] | A 3–7 arch viaduct or a single-span semicircular bridge across the water line (even-odd cut openings, optional arch rings and deck cornice), mirrored into the water as striped arches, with a crescent, halo or full moon and its stepped glint path. |

### Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Horizon:** real seeded parameters, e.g. `Low Horizon · Rising Sun · 3-Tier Strata`, `Mid Horizon · Halo Moon · 4 Pine Tiers`, `Low Horizon · Crescent Moon · 5-Arch Viaduct`.

### Verification (`node tools/horiza-check.js --sheet horiza-sheet.png`, headless Chrome)

- All 40 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 75–225 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (40 engines, 314 families) passes. The 39 existing
  engines are byte-identical to the reference. "One per family" for HORIZA exports 7 PNGs = 7 families in 7 palettes.

Updated 13 Dec 2026: with HORIZA (7 families) added, all 40 engines expose families (314 families in total).

### 12-family minimum — batch 1 (13 Dec 2026)

User rule: every GENARTLAB engine must have at least 12 distinct families
(wired into families: [{id, name}] and options.forcePattern). Batch 1 brought
four engines to 12 (+13 families; 40 engines / 327 families in total):

- APEIRON 11 → 12: Sierpinski Cascade [sierpinski] — a triangular lattice in
  which every upward cell recurses into the Sierpinski gasket's inverted holes
  (inset + optional per-level twist) and every downward cell is the first hole,
  so the recursion runs edge to edge as luminous laminae.
- ALLUVION 8 → 12: Tidal Gyres [gyre] (Taylor-Green cellular vortex lattice,
  coiled/engraved isles on the gyre cores), Point Bar Bend [pointbar] (a giant
  river bend around an off-canvas centre with a point-bar island), Vortex Street
  [eddy] (von Kármán street shed behind a bluff island, isles on the vortex
  cores), Artesian Spring [spring] (spiral-radial outflow from a spring island
  with a ring of parting isles). Strict no-overlap still holds
  (tools/alluvion-check.js --overlap-only: 0 overlaps on all 12 forms).
- VELUM 8 → 12: Silk Pleats [silk-pleats] (draped accordion sheets, lit/shaded
  gradient facets), Cosmic Lotus [cosmic-lotus] (whorls of translucent gradient
  petals around a glowing core and stamen ring), Silk Dunes [silk-dunes]
  (stacked translucent wave sheets under a halo sun), Torus Veil [torus-veil]
  (a tilted torus of translucent gradient meridian loops, depth sorted).
- KAPSULA 8 → 12: Aperture Targets [aperture-targets] (concentric Bauhaus
  target / drift / split / quadrant-aperture rings on the module grid),
  Diagonal Weave [diagonal-weave] (45° Swiss bars woven plain or basket
  over/under with gap studs), Ziggurat Steps [ziggurat-steps] (stepped pyramid
  totems with stair spines, summit shrines, sun disc and floor coursing),
  Rainbow Arches [rainbow-arches] (nested arch portals and true semicircle
  rainbows on 1×1 / 2×1 modules). Flat-colour screenprint DNA unchanged.

Existing families are untouched: forced renders of all 314 reference families
are byte-identical to main (tools/family-export-check.js --ref). Unforced
random output of the four engines moves because the seeded family pick now
draws from 12 families.

### 12-family minimum — batch 2 (13 Dec 2026)

Batch 2 brought the first four KAPSULA spin-offs to 12 families (+20 families;
40 engines / 347 families in total). All new families keep the flat-colour
neo-Bauhaus screenprint DNA: no gradients, blur, shadows or text; poster panel
~85–88% of the short edge; Paper Plate / Obsidian / Chroma Plate grounds;
printer's colour key; ±2-level mono grain; 4 traits.

- TOTEMA 7 → 12: Totem Bridge [totem-bridge] (capsule-stack piers carrying a
  cantilevered capsule deck over arched bays with lanterns and a stepped water
  reflection), Mirror Gates [mirror-gates] (pixel-exact mirrored totem columns
  flanking a nested arch portal with a sun / eye / moon motif under a capsule
  lintel), Pagoda Totem [pagoda-totem] (stepped tiers of upturned capsule eaves
  over arched bodies, tangent-disc finial, flanking pagodas on wide frames),
  Articulated Totem [articulated-totem] (capsule limbs rising through ring
  joints in a strictly upward zigzag), Totem Shrine [totem-shrine] (nested
  round-headed arch frames around a stacked idol on a stepped base, disc halo).
- RONDA 7 → 12: Eclipse Dial [eclipse-dial] (bezel dial, radial capsule tick
  ring, eclipse face, tangent-hull pointer, sub-dials on wide frames), Ring
  Braid [ring-braid] (Olympic rows of annuli with strict alternating over/under
  knockouts), Sunburst Wheel [sunburst-wheel] (quarter-sliced exploded wheels of
  ray sectors in phase-shifted bands), Bullseye Vault [bullseye-vault]
  (combination rings of round-capped arc pills around a bullseye core),
  Planetary Gears [planetary-gears] (lobed sun gear, meshing planets, an
  inward-toothed ring gear and an idler train).
- SERPENTA 7 → 12: Coiled Spiral [coiled-spiral] (true semicircle spirals with
  an eye core), Figure-8 Braid [figure-eight-braid] (interlinked closed
  tangent-and-arc figure-8 serpents woven over/under by strand propagation),
  Hilbert Labyrinth [hilbert-labyrinth] (one serpent tracing order-2/3 Hilbert
  curves with exact quarter-arc corners), Mirror S-Totem [mirror-s-totem]
  (mirrored S-ribbons kissing on an axis, disc clasps, eyes in the voids),
  Celtic Loop Knot [celtic-loop-knot] (45° billiard strands bouncing off a
  rounded frame, closed into loops and woven over/under).
- SPANDRA 7 → 12: Petal Vault [petal-vault] (alternating-diagonal vesica leaves
  forming a quatrefoil lattice around pinch-star voids), Scallop Zipper
  [scallop-zipper] (bands locked by alternating inward half-disc scallops with
  half-ring cores), Pointed Arcade [pointed-arcade] (tiers of gothic-Bauhaus
  pointed lancets from exact sixth-arcs, tracery and spandrel oculi), Windmill
  Rosette [windmill-rosette] (semicircle-blade pinwheels in concentric bands,
  four concave corner spandrels), Checker Weave [checker-weave] (an inverting
  checkerboard whose quarters gather into tangent quartered rings).

Existing families are untouched: forced renders of every reference family are
byte-identical to main. Unforced random output of the four engines changes
because the seeded family pick now draws from 12 families.

### 12-family minimum — batch 3 (13 Dec 2026)

Batch 3 brought the remaining four KAPSULA spin-offs to 12 families (+20 families;
40 engines / 367 families in total). All new families keep the flat-colour
neo-Bauhaus screenprint DNA: no gradients, blur, shadows or text; poster panel
~85–88% of the short edge; Paper Plate / Obsidian / Chroma Plate grounds;
printer's colour key; ±2-level mono grain; 4 traits.

- MONOLITA 7 → 12: Skybridge Slab [skybridge-slab] (2–3 fenestrated towers (floor bands, window grids or vertical fins) locked together by a heavy skybridge slab with a pill ribbon window and mullions, optionally cantilevered past the outer tower, plus a lower link slab); Obelisk Triad [obelisk-triad] (three tapered obelisks (pyramidion, round or stepped crowns) on a stepped plinth before a sun disc, each pierced by an arch, keyhole or twin portal and a column of oculi); Stair Citadel [stair-citadel] (5–13 bastion columns stepping up to an arched keep, quarter-round / chamfered outer shoulders and slit windows, crossed by one or two climbing staircases clipped to the massing); Split-Seam Twins [split-seam-twins] (two monoliths split by a razor seam (split arch, mirrored quarters, chamfered shoulders or flat lintel) with inner face bands, mirrored reveals, a luminous pill core bar and a shared keyhole / orb / ring node); Terraced Amphitheatre [terraced-amphitheatre] (a plan-view cavea of 9–16 concentric terraces in 2–3 tiers with diazoma walkways, radial stair aisles doubling per tier, an orchestra disc and an arched-niche scaena front).
- PERSPEKT 7 → 12: Penrose Tribar [penrose-tribar] (an isometric Penrose / Reutersvärd impossible triangle of 3–6-cube arms (solid, separated cubes or banded arms) with the cyclic overlap closed by a clipped repaint; twin inverted tribars on wide frames); Stepwell Pit [stepwell-pit] (a top-down one-point descent into a square stepwell: alternating treads, four consistently lit riser walls, zigzag flight teeth and a ripple, moon or lotus pool); Two-Point Facade [two-point-facade] (a building corner in true two-point perspective (low or high eye level) with louvre bands and soffits converging on twin vanishing points, foreshortened mullions, parapet and corner edge); Cube Cluster [cube-cluster] (a floating isometric polycube sculpture grown in a 3³–5³ lattice with hidden-face culling, flat, checker or inset-tile faces, optional floor plate and twin clusters on wide frames); Spiral Stairwell [spiral-stairwell] (looking down a helical stair: log-spiral treads (10–16 per turn) with nosings, a spiral handrail, optional balusters and a deep concentric eye).
- TROMINA 7 → 12: Pinwheel Mill [pinwheel-mill] (3×3 to 6×6 blocks of nested pinwheel rings (bars of b−1 cells) around disc hubs, with checker, uniform or counter-rotating spin); Basket Weave [basket-weave] (I-tromino parquet: 3×3 basketweave, a basket lattice with spacer bars and dot crossings, or a stepped brick twill, in pill or soft bars); Polyomino Mandala [polyomino-mandala] (a C4-symmetric rosette (one packed quadrant turned four times) around a disc hub, mirrored D2 wings on non-square frames, class-symmetric colouring and decoration); Cross Quilt [cross-quilt] (a plus-pentomino (Greek cross) lattice with filleted elbows, some crosses split into bars or elbows plus dots, and L-tromino edge pieces); Tetris Towers [tetris-towers] (a staggered skyline of tetromino-packed towers (skyline, stepped or cascade profile) with beacon caps and a disc sun in the open ground).
- HORIZA 7 → 12: Lighthouse Beacon [lighthouse-beacon] (a striped tapered lighthouse with gallery, lantern and dome on a domed headland, flat wedge beams across the sky, a moon and banded sea with stepped reflections); Twin-Moon Range [twin-moon-range] (a faceted three-peak range with zigzag split snow caps under two moons, over a striped mirror lake or valley strata); Mesa Notch Sunrise [mesa-sunrise] (two stratified, stepped mesas framing a canyon notch where the sun rises, with an optional river wedge across the canyon floor strata); Rice Terraces [rice-terraces] (overlapping hills contoured by concentric paddy arcs with bund rings under a high sun, optional field hut); Sailboat Mirror [sailboat-mirror] (1–3 sloops (hull, mast, mainsail and jib, optional striped mainsail) on the horizon with a low sun and striped mirror reflections).

Verification (headless Chrome): 20 new families × 7 aspect ratios × 3 palettes plus 96 random renders — 0 page errors, 0 unpainted pixels, 4 traits, exact determinism, every palette colour present (distance ≤ 10), forcePattern verified, 4K renders ≤ 0.21 s; the 28 existing families of the four engines render byte-identically when forced. tools/family-export-check.js now expects 367 families.

### 12-family minimum — batch 4 (13 Dec 2026)

Batch 4 brought TRAKTA and its three spin-offs (CIRCUITA, WEFT, CATENA) to 12 families
(+20 families; 40 engines / 387 families in total). Every new family reuses its engine's own
exact line + circular-arc centrelines, nested / offset parallel lanes, ground-colour knockout
over/under bridges, printer's colour key, ±2-level mono grain and 4 traits.

**TRAKTA** (7 → 12):

- Braided Interchange — three nested-stripe tracks plaited by exact S-arcs, 1–3 plaits, strictly alternating over/under
- Orbital Racetrack — 3–5 concentric stadium circuits pierced by one diagonal flyover woven over/under, filled pill core
- Escalator Steps — parallel stepped zig-zag flights (line + quarter-arc turtle) crossed by 1–2 counter-stairs, woven
- Pretzel Knot — one closed star-knot track (k × line + (k−1)/k-turn arc, k = 3/4/5) with Gauss-alternating crossings over an accent disc
- Switchyard Fan — 4–7 sidings fanning out of a yard throat (single or double) through exact arc–line–arc turnouts, crossed by woven shunt tracks

**CIRCUITA** (7 → 12):

- Cloverleaf Interchange — orthogonal highways woven with four circular leaf loops, ringed stations
- Parking Helix — two-centre semicircle spiral ramp with a straight access ramp woven through every turn, ringed hub core
- Dual-Gauge Eight — broad figure-eight and narrow-gauge figure-eight crossing at right angles, woven
- Radial Turntable — half or full roundhouse: radial spurs from a multi-ring turntable hub, woven ring line, stall stations
- Terraced Viaduct — 2–4 tiers of interlaced inverted-U arcades standing on deck lines, all crossings woven

**WEFT** (7 → 12):

- Herringbone Twill — chevron weft ribbons across straight warps, 2/2 twill reversing per chevron arm (custom over/under rule)
- Basket Medallion — radial stakes woven through concentric rounds (plain weave by parity), optional second-generation stakes, accent core
- Double-Helix Warp — two-strand S-arc helix columns with 1–3 straight wefts woven through
- Jacquard Diamond — waved ±45° arc strands forming an ogee lattice, jewel / diamond motifs in each cell
- Satin Drape — undulating warp folds with 5-harness satin weft floats (over 4 / under 1)

**CATENA** (7 → 12):

- Twin Helix — paired chains hanging and twisting down in counter-phase sway, jewel rings at the ends
- Chandelier Festoon — nested catenary swags in 2–3 tiers per span, hung from off-canvas anchors
- Whip Cascade — one long chain cracking through an S-whip into a curled coil tail ending in a jewel ring
- Anchor Drape — 2–3 nested catenaries of rising gauge (heavier links lower) from two offset anchors
- Vortex Spiral — 2–4 chains swirling inward along logarithmic spiral arms, each ending in a jewel ring

Existing families are untouched: forced renders of every reference family are
byte-identical to main. Unforced random output of the four engines changes
because the seeded family pick now draws from 12 families.

### 12-family minimum — batch 5 (13 Dec 2026)

Batch 5 brought AIRFIELD, GRIDS and RESONANCE from 7 to 12 families and FLYOVER from 6 to 12
(+21 families; 40 engines / 408 families in total). Every new family stays inside its engine's own
machinery: AIRFIELD's analytic stream functions + Jobard-Lefer streamlines, GRIDS' and RESONANCE's
module/motif system and palette cycling, FLYOVER's carriageway / ramp / gore / z-level model.

- AIRFIELD 7 → 12: The Lee [the-lee] (a ridge stream function launches decaying trapped lee waves downstream, with gaussian rotor vortices beneath the crests and a soft saddle on the ridge crest); The Wake [the-wake] (uniform flow past a potential-flow calm island sheds a von Kármán street (staggered rows, h/l ≈ 0.28, growing downstream) with front and rear stagnation marks); The Gyre [the-gyre] (Stommel-style double / triple ocean gyre with a sharp western boundary current, calm gyre eyes, separation saddles and mesoscale eddies at the inter-gyre front); The Archipelago [the-archipelago] (a chain of 4-6 non-overlapping calm islands parting one broad current, each with paired lee eddies and a front stagnation mark); The Outflow [the-outflow] (a downburst source in the ambient wind forms a Rankine half-body gust front with an upstream saddle, flank rotor vortices and radial colour banding).
- GRIDS 7 → 12: Isometric Lattice [IsoLattice] (a pointy-top hexagonal field of isometric cubes; every face is one GRIDS module affinely projected onto its rhombus, with dark-neutral left-face and light-neutral top-face shading); Brick Bond [BrickBond] (masonry courses in running, Flemish or English bond; stretchers and headers are modules, mortar joints in the dark neutral); Swiss Modular [SwissModular] (a Müller-Brockmann column grid with open gutters and baseline hairlines; modules span 1-3 columns × 1-4 fields, packed without overlap, with breathing empty fields); Parquet Weave [ParquetWeave] (basket-weave parquet: square blocks of 2-3 planks alternating horizontal / vertical (checker or diagonal rhythm)); Tartan Sett [TartanSett] (a mirrored tartan sett of wide and fine bands; wide crossings carry modules, fine crossings weave warp / weft colours in a twill checker with diagonal twill hatching).
- RESONANCE 7 → 12: Harmonic Series [Harmonic Series] (overtone ladder along the long edge: band n is ~1/n wide and divided into n equal partials); Standing Wave [Standing Wave] (node / antinode bands of a 2-4 mode standing wave: antinodes swell into wide bands of few large cells, nodes pinch into narrow bands of many small cells); Beat Frequency [Beat Frequency] (two near-equal periods superposed on both axes beat into a rhythmic grid of wide, narrow and sliver cells); Spectrum Bars [Spectrum Bars] (equaliser: each frequency bin is a solid level bar topped by a column of discrete meter segments); Concentric Chamber [Concentric Chamber] (3-4 nested rectangular frames cut into wall panels around a core, like the modes of a resonant room).
- FLYOVER 6 → 12: Diamond SPUI [spui] (single-point urban interchange: all four right-turn ramps and the left-turn exits meet one point on the arterial bridge over the motorway); Three-Level Rotary [rotary] (motorway at level 1, elevated two-lane roundabout at level 2 built from tangent arcs, straight flyover at level 3, eight slip roads joining the ring tangentially); Spiral Helix Ramps [helix] (Nanpu-style spiral helices (1.5 or 2.5 turns, shrinking radius so loops never overlap) lifting two ground boulevards onto an elevated expressway); Causeway Split [causeway] (a sea-strait viaduct (new Coastal terrain) that splits at landfall into two diverging one-way carriageways, with a shore road below); Parclo A4 [parclo] (partial cloverleaf: loops plus outer arcs in two opposite quadrants, direct diagonal ramps in the other two); Cliffside Switchbacks [switchback] (a two-lane mountain road climbing from the valley motorway (level 1) to a ridge road (level 4) through 3 or 5 tangent hairpins on viaducts over Contours terrain).

Verification (headless Chrome): 21 new families × 7 aspect ratios × 3 palettes (441 renders) plus 96 random renders — 0 page errors, 0 unpainted pixels, 4 traits, exact determinism, every palette colour present (distance ≤ 10), forcePattern verified, 4K renders ≤ 0.5 s (AIRFIELD ≤ 495 ms, others ≤ 160 ms); the 27 existing families of the four engines render byte-identically when forced (81/81 probes). One pre-existing note: an unforced GRIDS Tertiary Grid render (an original family, unchanged) can blend a palette colour beyond distance 10 through GRIDS' native 0.85–0.95 overlap alpha. tools/family-export-check.js now expects 408 families.

### 12-family minimum — batch 6 (13 Dec 2026)

ORBITAL went from 6 to 12 families, MONOLITH, SPECTRA and TENSIONWORK from 5 to 12 (+27; 40 engines / 435 families in total). New families: ORBITAL Jovian Moons, Trojan Swarms, Exoplanet Transit, Protoplanetary Disc, Perihelion Rosette, Gravity Assist; MONOLITH Planetary Gear, Gimbal Orbit, Spiral Orbit, Trinary Orbit, Epicyclic Orbit, Polar Lattice, Escapement Orbit; SPECTRA Water Ripple, Lenticular Flip, Fly's Eye, Kaleidoscope, Sunburst Flutes, Wave Reeds, Pyramid Prisms; TENSIONWORK Star Lacing, Hub Drive, Linked Bands, Capstan Slalom, Crossed Web, Geoboard, Idler Tensioner. Existing families render byte-identically when forced. See README.md and inventory-parts/{orbital,monolith,spectra,tensionwork}.md.

- ORBITAL 6 → 12: Jovian Moons [jovian]; Trojan Swarms [trojans]; Exoplanet Transit [transit]; Protoplanetary Disc [disk]; Perihelion Rosette [rosette]; Gravity Assist [slingshot].
- MONOLITH 5 → 12: Planetary Gear [planetary-gear]; Gimbal Orbit [gimbal-orbit]; Spiral Orbit [spiral-orbit]; Trinary Orbit [trinary-orbit]; Epicyclic Orbit [epicyclic-orbit]; Polar Lattice [polar-lattice]; Escapement Orbit [escapement-orbit].
- SPECTRA 5 → 12: Water Ripple [ripple]; Lenticular Flip [lenticular]; Fly's Eye [compound]; Kaleidoscope [kaleido]; Sunburst Flutes [radial]; Wave Reeds [wavereed]; Pyramid Prisms [pyramid].
- TENSIONWORK 5 → 12: Star Lacing [star]; Hub Drive [hub]; Linked Bands [linked]; Capstan Slalom [slalom]; Crossed Web [web]; Geoboard [geoboard]; Idler Tensioner [tensioner].

Verification (batch 6): 567 new-family renders across all 7 aspect ratios + 96 random renders — 0 unpainted pixels, deterministic, 4 traits, forcePattern verified, palette colours present (distance ≤ 10), 4K ≤ 0.83 s; existing families byte-identical when forced. SPECTRA's seven new optics trace very large outputs (> 4.5 MP; > 3.2 MP for Kaleidoscope and Sunburst Flutes) at a capped resolution and resample once with high-quality smoothing.

### 12-family minimum — batch 7 (13 Dec 2026)

COLUMN CITY, CROSSROADS, LUNAR GRID and RIBBONCURRENT went from 4 to 12 families each (+32; 40 engines / 499 families in total). New families: COLUMNCITY Summit, Canyon, Ziggurat, Rolling Wave, Setback Towers, Colonnade, Caldera, Skybridges; CROSSROADS Étoile Boulevards, Chamfered Eixample, Ward Squares, Ring & Old Town, Grid Collision, Cul-de-sac Suburb, River Bridges, Honeycomb; LUNAR-GRID Spiral Arms, Ripple Rings, Interference, Terminator, Lunation, Honeycomb Lattice, Diamond Pulse, Maria; RIBBONCURRENT Vortex Pair, Dipole, Radiant Burst, Saddle, Meander, Convection Cells, Chevron Shear, Confluence. Existing families render byte-identically when forced. See README.md and inventory-parts/{columncity,crossroads,lunargrid,ribboncurrent}.md.

- COLUMNCITY 4 → 12: Summit [summit]; Canyon [canyon]; Ziggurat [ziggurat]; Rolling Wave [wave]; Setback Towers [setback]; Colonnade [colonnade]; Caldera [caldera]; Skybridges [skybridge].
- CROSSROADS 4 → 12: Étoile Boulevards [etoile]; Chamfered Eixample [eixample]; Ward Squares [savannah]; Ring & Old Town [ringstrasse]; Grid Collision [collision]; Cul-de-sac Suburb [suburb]; River Bridges [river]; Honeycomb [honeycomb].
- LUNAR-GRID 4 → 12: Spiral Arms [spiral]; Ripple Rings [ripple]; Interference [interference]; Terminator [terminator]; Lunation [lunation]; Honeycomb Lattice [lattice]; Diamond Pulse [diamond]; Maria [maria].
- RIBBONCURRENT 4 → 12: Vortex Pair [vortexpair]; Dipole [dipole]; Radiant Burst [burst]; Saddle [saddle]; Meander [meander]; Convection Cells [cells]; Chevron Shear [chevron]; Confluence [confluence].

## 12-family minimum, batch 9 (final): SELFSCRIPT, GRID SIGNAL, VORTEX LINES (13 Dec 2026)

SELFSCRIPT 3 → 12, GRID SIGNAL 2 → 12 and VORTEX LINES 1 → 12 (+30; 40 engines / 529 families). Every loaded engine now has at least 12 families, and `tools/family-export-check.js` fails if any engine has fewer. The original families keep their exact code paths and rng order, so they render byte-identically when forced.

- SELFSCRIPT (each program's rule is printed in the header as its legend): Life Soup [life], Cyclic Spirals [cyclic], Turmite [turmite], Sandpile [sandpile], Maze Rule [maze], Ulam Crystal [ulam], Pascal Residues [pascal], Prime Spiral [primes], Brian's Brain [brain]
- GRID SIGNAL (same paper, technical grid, border and 10-type mark vocabulary, plus a solid ink colour key): Radar Sweep [radar], Oscilloscope [oscilloscope], Specimen Matrix [matrix], Diagonal Strata [diagonal], Spectrogram [spectrogram], Punch Tape [punchtape], Node Network [network], Seismograph [seismograph], Zoned Blueprint [zones], Barcode Ledger [barcode]
- VORTEX LINES (built only from the original stripe kinds, ring kinds, core disc and paper grain): Twin Vortices [twin], Spiral Arm [spiral], Vortex Field [field], Chevron Current [chevron], Sunburst [sunburst], Eccentric Tunnel [tunnel], Horizon Rise [horizon], Vortex Grid [grid], Crosshatch Weave [crosshatch], Rosette [rosette], Orbit Chain [orbit]. The new families compute the same grain formula with a sine recurrence. The original per-pixel Math.sin pass is left untouched, and it takes about 1.2 s at 4K square.
- `lines-and-circles` stays unloaded: its source is a fragment with palettes only and no drawing code (see above).

## APEX (`apex`): museum-gallery motorsport-cartography engine (13 Dec 2026)

File: `js/engines/apex.js` · Registered id `apex`, name `APEX` · Engine #41 · Original engine, no source file.

## Concept
Swiss graphic motorsport poster × FIA circuit blueprint × racing telemetry. Twelve circuit
families distilled from a geometric / cartographic study of the Formula 1 calendar. Every circuit is a closed filleted
polygon (exact tangent arcs) or dense parametric spline in template space, fitted to the panel for every aspect ratio
(rotated for portrait, bounded anisotropic stretch, uniform shrink to fit), uniformly resampled, lightly smoothed and
validated for clearance (no self-overlap; Figure-Eight allows exactly one crossing at > 40°, drawn as an over/under bridge).
Up to 8 seeded attempts with shrinking jitter, ending at the base template.

**Circuits only** (13 Dec 2026, user request): APEX draws just the circuit and its own furniture on the plain edition ground
with the FIA coordinate grid. There is no scenery or geography: no terrain, contours, city blocks, harbour, water, coast,
desert, island, parkland, forest, stadium or airfield layers, and no runoff fans.

**Varied track thickness** (13 Dec 2026, user request): each seed picks a target asphalt width from about 0.9% to 6% of the
canvas short side, weighted towards bold widths (about 14% fine 0.9–1.6%, 22% medium 1.3–2.4%, 36% bold 2.4–4%, 28% very
bold 4–6%). The width is clamped to the shape's clearance: the closest distance between non-adjacent, roughly parallel
parts of the lap (the Figure-Eight crossing neighbourhood is excluded), leaving a gap between the shoulders, so tight
families such as Technical Ribbon, Harbour Street and the Snail spiral never fuse. The ribbon also narrows by up to 20%
through tight corners and stays full width on straights. The ribbon is drawn as filled variable-width strips (shoulder 55% of
the half-width, edge line, asphalt). Kerbs (half the half-width, longer blocks), the racing line, pit lane, DRS dashes,
sector ticks and corner pips scale with the track width.

**Fill, race detail and punch** (14 Dec 2026, user request "APEX is still missing something" / "Fix it"):
- Fill: the outer margin is 3.6% of the short side (was 5%), the circuit fit padding is derived from the seed's track width
  (about 1.9 half-widths plus 0.022 panel units, enough for kerbs and the shadow) instead of a fixed 0.06, and the bounded
  anisotropic stretch is 1.6 (was 1.35), so every circuit fills the panel at every aspect ratio while staying whole. The
  silhouette tint and hatch fill the infield. The pit lane is only drawn on a side where it stays inside the panel.
- Race detail: chequered start/finish line (3 rows, spanning the shoulders) with a gantry bar, contrasting grid slots,
  red/white-style kerbs, numbered corners, sector-coloured shoulders matching the sector pips, apex markers, pit lane,
  racing line.
- Punch and variety: elevation drop shadow, wider shoulder (55% of the half-width, was 42%), and per-seed shape variety:
  every template gets a smooth seeded warp (up to 0.09 template units, 0.05 for Figure-Eight) and a mild shear, and polygon
  templates got a seeded infield incursion on a long straight (replaced on 14 Dec 2026 by the standout folds below). Validation and the shrinking-jitter retries still
  guarantee clearance (0 fallbacks in the check). The fine
  thickness tier is now 0.9–1.6% of the short side (was 0.6–1.3%); the other tiers are unchanged.

**Tape-measure tension** (14 Dec 2026, user request "Study tape measures ... apply similar rules and laws for tension and
circuits"): the lap is treated as a tensioned steel tape. Each family has its own tension character (spring tension range in
N, standout range, coil chance, number of blade twists), applied in template space before fitting and clearance validation:
- Standout and buckling: a curved blade stays rigid only up to its standout, then a local hinge forms. Every straight run
  longer than the seeded standout gets a sharp localised fold (a V kink towards the infield, fold radius 0.008–0.016), and
  the run is re-measured from the fold (up to 4 folds). Short-standout families (Harbour Street, Desert Technical) fold often;
  Temple of Speed and Stadium Bowl keep long rigid straights.
- Spring tension law: fillet radii shrink with the length accumulated since the last release, r × e^(−k·s) with k ∝ the
  seeded tension (floor 32%); a fold or a very tight corner releases it and the next corner whips back 30% wider. Dense
  spline templates get the same law as a sawtooth amplification of their curvature detail (2–4 wind-ups per lap).
- Coil retraction: a seeded Archimedean double spiral (two interleaved arms, r = aθ, about 0.8–1.15 turns each) can replace
  the middle of the longest run, like the blade coiled in its case. Elevation Rollercoaster, Island Parkland and Stadium
  Bowl coil most often; Figure-Eight and Snail & Switchback (which already has its spiral) never get one.
- Twist and flip: at 0–5 seeded sites per lap (by family) the band narrows to its edge-on width (|cos φ| through a half
  twist, minimum 30%), and a fine lit-edge highlight swaps sides at each flip.
- Graduations: tape-style ticks on the outer shoulder, zeroed at the start line (minor, every 5th mid, every 10th major
  across the edge line) with off-grid diamonds every 12 ticks, plus a hook tab with two rivets at the zero end.
- Telemetry now reads e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m` (standout mapped to 1.8–4.3 m, the range
  of real blades). Still 4 traits.
- Also: the infield tint is toned down (26% tint, 32% hatch), and circuits with more than 10 corners label only T1 plus the
  8 sharpest corners (keeping their race-order numbers).

## Layers (all colours from the active palette)
Plain edition ground with the FIA coordinate grid (no scenery), a flat poster tint of the circuit silhouette with a fine
diagonal hatch (graphic infield, no scenery), an elevation drop shadow under the ribbon (offset driven by a seeded lap height
profile; strongest in Elevation Rollercoaster), variable-thickness asphalt ribbon (shoulder coloured by sector, edge line,
asphalt), two-tone apex and exit kerbs (lightest ink with the most saturated ink), banking striations on banked corners, pit
lane with pit wall, garage block and garage ticks (side chosen by clearance), chequered start/finish line and staggered grid
slots, DRS dashes with detection ticks, a lap-simulated racing line (lateral-grip speed limit with forward acceleration and
backward braking passes; throttle / lift / brake inks; difference-of-curvature offset gives out-in-out lines), sector ticks
with 1/2/3 pip clusters, corner pips, apex markers on the racing line, numbered corners (T1, T2 ... in race order from the
start line, small asphalt-coloured tags placed only where they clear the track, the edge and each other), start/finish gantry bar, panel frame and margin coordinate ticks, a colour key (every palette colour), a speed
trace in the margin and ±2-level mono print grain. The only text is the corner numbers.

## Families (12)
Temple of Speed [temple-of-speed], Figure-Eight Crossover [figure-eight], Harbour Street [harbour-street], Elevation Rollercoaster [elevation-roller], High-Speed Esses [flowing-esses], Stadium Bowl [bowl-stadium], Desert Technical [desert-technical], Coastal Banking [coastal-banking], Technical Ribbon [technical-ribbon], Island Parkland [island-parkland], Snail & Switchback [snail-switchback], Historic Grand Ring [historic-ring]

## Traits (4)
Family · Palette · Edition (Blueprint Plate / Paddock Paper / Chroma Circuit; Chroma only when the palette has a vivid
mid-tone with enough contrast) · Telemetry (seeded length in the family's real-world range, counted turns, the seeded spring
tension and the blade standout, e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m`).

## Verification
`NODE_PATH=<puppeteer-core> node tools/apex-check.js --sheet apex-sheet.png` (headless Chrome): all engines (42) generate with
no page/console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders: 0 unpainted pixels, 4 traits,
exact determinism, every palette colour within distance 10, forcePattern honoured; 4K timing. `tools/family-export-check.js`
expects at least 42 engines and exports 12 PNGs in 12 palettes for APEX.

Updated 13 Dec 2026: with APEX (12 families) added, the shell has 41 engines and 541 families; every engine has at least 12.

## F1 Teams palette set (13 Dec 2026)

New palette set `f1-teams` (js/palettes/f1-teams.js), 20 palettes x 5 colours: the 11 constructors
of the 2026 grid (McLaren, Scuderia Ferrari HP, Mercedes-AMG Petronas, Oracle Red Bull Racing,
Aston Martin Aramco, BWT Alpine, Atlassian Williams Racing, Visa Cash App Racing Bulls, Haas F1
Team, Audi F1 Team, Cadillac F1 Team) plus 9 historic liveries (Lotus JPS, McLaren Marlboro MP4/4,
Williams Rothmans FW16, Jordan 191 7UP, Benetton B194, Renault R25, Brawn GP BGP 001, Gulf McLaren,
Stake F1 Team Kick Sauber). Hexes come from the official F1 2026 live-timing TeamColours, team and
sponsor brand guidelines, and Pantone Coated to sRGB values. The file has a comment for each palette
with its livery reference and colour roles, and a `colourNames` list. Every palette has 5 distinct
colours (minimum RGB distance 59 or more) and a dark/light pair with at least 10.8:1 contrast.
Registry: 12 sets / 312 palettes. No engine files were changed.


## Quirky original palette sets (13 Dec 2026)

User decision: keep A30 OG and A30 VIB (byte-identical) and all sports sets; redo the rest as really
unique, quirky sets ("some very calm and chill, some neon and crazy, some earthy calming").
The six generated A30 DNA sets (a30-muted-earth, a30-pastel-wash, a30-jewel-deep, a30-desert-light,
a30-ocean-drift, a30-ink-bloom; 150 palettes) were deleted from js/palettes/ and index.html and
replaced by 8 hand-curated original sets of 20 palettes x 5 colours (160 palettes):

- **Quiet Linen** (`js/palettes/quiet-linen.js`, id `quiet-linen`) — Very calm & chill: meditative morning light, matcha mist, warm oatmeal, foggy sage, river stone, unbleached paper.
- **Thermal Spa** (`js/palettes/thermal-spa.js`, id `thermal-spa`) — Calm, misty & atmospheric: Japanese onsen & Nordic bathhouse — hinoki cedar, mineral turquoise, wet slate, warm steam cream, eucalyptus.
- **Moss & Clay** (`js/palettes/moss-and-clay.js`, id `moss-and-clay`) — Earthy & calming: raw terracotta, kiln ochre, forest lichen, peat umber, chalk lime — grounded, tactile, organic stillness.
- **Acid Arcade** (`js/palettes/acid-arcade.js`, id `acid-arcade`) — Crazy neon & electric: laser magenta, hyper-cyan, radioactive lime, UV violet, CRT pitch black — rave / 90s arcade voltage.
- **VHS Fever** (`js/palettes/vhs-fever.js`, id `vhs-fever`) — Quirky neon-retro / analog glitch: hot coral, phosphor mint, chroma-bleed cobalt, static lilac, magnetic-tape charcoal.
- **Risograph Zine** (`js/palettes/riso-zine.js`, id `riso-zine`) — Quirky printmaker: indie risograph overprints in real riso ink hues — fluorescent orange, cornflower, sunflower, hunter teal, bubblegum pink on warm newsprint.
- **Oddball Diner** (`js/palettes/oddball-diner.js`, id `oddball-diner`) — Playful, eccentric & weird: pistachio gelato, cherry soda, mustard booth, turquoise Formica, milkshake cream, licorice — retro diner pop.
- **Abyssal Biolume** (`js/palettes/abyssal-biolume.js`, id `abyssal-biolume`) — Deep-sea eccentric: midnight trench indigo, jellyfish electric coral, anglerfish chartreuse, bioluminescent aqua, bone white.

Checks (headless Chrome, real page): 0 page/console errors; every palette has 5 unique valid #RRGGBB
colours, minimum within-palette RGB distance 42.4 (rule >= 40), dark/light WCAG contrast at least
7.06:1 (rule >= 7); 0 duplicate palette names across all sets; 656 renders (41 engines x 2 palettes x
8 sets) with 0 exceptions and 0 unpainted pixels; tools/family-export-check.js ALL CHECKS PASS.
Registry: 14 sets / 322 palettes. Engine files unchanged (41 engines / 541 families).

Updated 13 Dec 2026: APEX now draws circuits only (no scenery) with a seeded, varied track thickness (about 0.6% to 6% of the short side, bold widths favoured, clamped to each shape's clearance). See the APEX section.

## TRIBUNA (`tribuna`): Bauhaus × Brutalist × architect-blueprint stadium engine, one real-inspired stadium centred (13 Dec 2026)

File: `js/engines/tribuna.js` · Registered id `tribuna`, name `TRIBUNA` · Engine #42 · Original engine, no source file.

### Concept
User request (13 Dec 2026): "add a sports stadiums as an artist engine … a combo of Bauhaus and Brutalist and architect
blueprints kind of fusion". v1 drew architect's plates; v2 became a bird's-eye view with a fan park; v3 removed all surroundings
and used sculptural footprints. v4 follows two further notes from the user: **"Always only one stadium centered in the middle"**
and **"Inspiration should come out of real build stadiums"**. Every output is now exactly **one** whole stadium, seen straight
down, never cropped, with its bounding-box centre on the canvas centre, scaled to fill the canvas generously with a margin at
all 7 ratios. Its form is based on a real, built stadium with a distinctive aerial footprint or roof. Same engine id and the
same 12 family ids; the family names follow the real archetypes.

Visual language: Bauhaus flat colour (asymmetric colour field, disc and bars behind the stadium), Brutalist mass (flat offset
shadows, solid tier bands) and blueprint drafting (module grid, structural grid with axis bubbles, dimension chains, hatched
roofs, colour key). The background is colour fields, the blueprint grid or board-marked concrete; there is no scenery.

### Geometry
Each stadium is a filled pitch region (or, for the quarry stands, a pitch with two separate stands). Seating tiers, concourse
gaps, roof canopies, seat rows, ribs and pitch markings are exact offset bands of that footprint (round or mitred joins; dashes
open the bowl of the tent canopy). Family features (arch, lattice, cushions, ridge, saddle seams, tent membranes, petals, dome
ridge, wavy canopy, spiral towers) are drawn on top in the stadium's own coordinates. Tier and roof bands vary strongly in
thickness, so palette colours come out as big flat bands.

### Families (12) and the real stadiums behind them
| Family | id | Real inspiration | Aerial form |
| --- | --- | --- | --- |
| Quarry Stands | english-terrace | Estádio Municipal de Braga (Eduardo Souto de Moura) | rectangular pitch with two facing stands only, open ends, a cut rock face behind one stand |
| Helix Towers | cantilever-bowl | San Siro (Stadio Giuseppe Meazza), Milan | rounded-rectangle bowl with roof beams and four corner spiral ramp towers |
| Arch Crown | arch-crown | Wembley Stadium, London | elliptical bowl with a ring roof and one giant lattice arch leaning over it |
| Woven Nest | cricket-oval | Beijing National Stadium ("Bird's Nest") | elliptical bowl wrapped in an interwoven steel lattice |
| Cushion Skin | diamond-park | Allianz Arena, Munich | elliptical shell clad in rows of lozenge ETFE cushions |
| Sail Shell | centre-court | Al Janoub Stadium, Al Wakrah (Zaha Hadid Architects) | pointed dhow-hull shell with a central ridge and pleats |
| Saddle Velodrome | velodrome | London 2012 Velodrome | banked oval track under a saddle roof with curved seams |
| Tent Canopy | olympic-track | Olympiastadion, Munich (Behnisch & Frei Otto) | open bowl under acrylic tent membranes hung from masts on one side |
| Petal Aperture | retractable-roof | Mercedes-Benz Stadium, Atlanta | eight-petal pinwheel roof with a central aperture |
| Ring Canopy | colosseum-ring | Maracanã, Rio de Janeiro | oval bowl under a flat ring roof with radial cables |
| Silver Dome | ice-arena | Sapporo Dome | domed shell with panel seams and a curved ridge, rink inside |
| Canopy Cloud | horseshoe-stand | SoFi Stadium, Inglewood | vast translucent canopy with a wavy rim and an oculus over an oval bowl |

### Traits (4)
Family · Palette · Composition (Full Plate 28% / Blueprint Overlay 24% / Bauhaus Field 24% / Concrete Ground 24%) · Capacity (seeded
in the family's range, with tier count and drawing scale, e.g. `62,850 Seats · 3 Tiers · 1:1000`). All four compositions keep the
single centred stadium; they only change the drafting overlay or the background. The ground edition (paper / blueprint / Bauhaus
colour) follows the palette and seed and is not a trait. The stadium may be rotated, but stays centred and whole.

### Verification
`NODE_PATH=<puppeteer-core> node tools/tribuna-check.js --sheet stadium-sheet.png` (headless Chrome): all 42 engines generate
with no page / console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders = 452 renders: 0 unpainted
pixels, 4 traits, exact determinism, every palette colour within distance 10, forcePattern honoured; every render reports exactly
one stadium whose bounding-box centre is within 1% of the canvas centre and which is not clipped by the canvas or the title band;
4K timing (about 0.1 to 0.25 s).
`tools/family-export-check.js` expects 42 engines / 553 families and exports 12 PNGs in 12 palettes for TRIBUNA.

Updated 13 Dec 2026: with TRIBUNA (12 families) added, the shell has 42 engines and 553 families; every engine has at least 12.

Updated 13 Dec 2026 (TRIBUNA v3): TRIBUNA now draws only stadiums seen from above, with every surrounding removed, as sculptural footprints (spiral, crescent, star, interlocking rings, ziggurat, lozenge, twisted ring, superellipse, petal, nested bowls, cantilever shards, amoeba); 12 families renamed (ids kept), trait View replaced by Composition. Engine and family counts unchanged (42 / 553). See inventory-parts/tribuna.md.

Updated 13 Dec 2026 (TRIBUNA v4): every TRIBUNA output is now exactly one whole stadium, centred on the canvas centre and never cropped (Bleed Close and Twin Cluster removed). The 12 families are re-grounded in real built stadiums (Braga, San Siro, Wembley, Bird's Nest, Allianz Arena, Al Janoub, London Velodrome, Munich Olympiastadion, Mercedes-Benz Stadium, Maracanã, Sapporo Dome, SoFi) and renamed (ids kept). Composition is now Full Plate / Blueprint Overlay / Bauhaus Field / Concrete Ground. Engine and family counts unchanged (42 / 553). See inventory-parts/tribuna.md.

Updated 14 Dec 2026: APEX circuits now fill the frame (infield silhouette tint, tighter fit), carry more race detail (numbered corners, sector-coloured shoulders, chequered start/finish with gantry, apex markers) and more punch (elevation drop shadow, seeded shape variety within each family). See the APEX section.

Updated 14 Dec 2026: APEX circuits now follow tape-measure tension laws (standout folds, spring tension that tightens corners until a release, double-spiral coils, blade twist and flip, tape graduations); Telemetry reads e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m`. See the APEX section.

## TAUT (`taut`): tape measures threading between bolts and nuts (14 Dec 2026)

File: `js/engines/taut.js` · Registered id `taut`, name `TAUT` · Engine #43 · Original engine, no source file.

### Concept
User brief (14 Dec 2026): "random amount of tape measures retracted outside, the tape itself goes around bolts and nuts.
Imagine bolts and nuts with tape measures threading between and around them." Bold, flat, graphic (not photoreal).

Every artwork shows a seeded number of tape-measure cases near the edges with their blades pulled out. Each blade threads
between and around bolts and nuts like a belt on pulleys and ends in a riveted hook caught on a bolt, or curls back slack.

### Geometry: exact belt paths
Each blade is built from a case mouth through an ordered list of fasteners. Every fastener is a circle with a signed
centreline radius (contact radius + half the blade width; the sign is the side the blade passes). Consecutive circles are
joined by their exact common tangent, with tangent points p = c − n·r, and the blade follows the arc around each fastener
between its incoming and outgoing tangent points, in the direction set by the sign. The last fastener takes a seeded end
wrap where the hook catches. Families choose the sides by a law: alternating (weave), outside of the turn (belt / hairpin), or
random.

### Tape-measure laws (from the study of real tapes)
- Taut: runs between contacts are straight tangent lines.
- Standout and buckling: a curved blade stays rigid only up to its standout, then flattens locally and kinks. Any run longer
  than the seeded standout gets a sharp V fold with a crease line, re-measured from each fold (up to 4). Buckled Cascade has
  a very short standout; Parallel Loom, Cross Lacing, Cross-Hatch Weave and Tug-of-War stay fully taut.
- Twist and flip: at 0–2 seeded sites per tape the blade turns edge-on (width follows |cos|, minimum 9%), and after each half
  twist it shows its plain metal back instead of the printed face.
- Slack and retraction: slack tapes bow sideways between contacts and end in an Archimedean coil curling back
  (pitch kept above the blade width). Retracting Coil always has one.
- Hook: a riveted end hook (plate across the blade plus two rivets) caught on the last bolt.
- Graduations: cm ticks with longer 5 and 10 ticks, numbers every 10, metre marks in a red box ("1m") and black diamonds every
  48.74 cm (19 3/16 in, the joist-spacing mark), all counted from the hook end. The concave cross-section is shown as a
  shaded half-band with a centre line.

### Layers (all colours from the active palette; roles: ground, blade, case, metal, ink)
Ground (Composition), blade chunks with drop shadows sorted by a family over / under law (the blade is cut into chunks at
each fastener: checkerboard for Cross-Hatch Weave, alternating for Cross Lacing, nested for orbits and stars, random for
tangles), cases (rounded square body, belt clip, lock button, coil badge with hub screw, corner screws, rating label, mouth),
fasteners from above on top so blades read as wrapping their shanks (hex-head bolts with washer, chamfer ring and grade
marks; round-head bolts with slot, cross or hex socket and a highlight; hex nuts with thread rings; a giant nut), colour key,
±2-level mono print grain.

### Coverage levels (after RINGERS, added 14 Dec 2026)
Study: Dmitri Cherniak's RINGERS (Art Blocks Curated, 31 Jan 2021, 1,000 works) asks how many ways a string can wrap a set of
pegs; peg count, scale, arrangement, wrap direction and colour vary, and "dense grids and spare outlines belong to the same
system" (dmitricherniak.com/works/ringers). A string can wrap just two pegs; unused pegs stay visible; palettes are mostly
black and white with rare colour; the object sits centred in open ground. TAUT borrows that range: the same family laws run at
five seeded coverage levels (weights 16 / 20 / 26 / 22 / 16 %), or one can be forced with `options.forceCoverage`
(id, name or 1–5).

| Level [id] | What survives | Frame | Measured coverage* |
|---|---|---|---|
| Whisper [whisper] | one tape (two for the paired families: Radial Star, Cross Lacing, Cross-Hatch Weave, Tug-of-War) wrapping 2–4 fasteners, no spare hardware | object scaled whole into 58–68 % of the canvas, centred or on a third (45 %), large open ground | 5.2 % (2.3–6.8) |
| Sparse [sparse] | two tapes, 3–6 fasteners each, 1–3 unused fasteners nearest the wrap (the RINGERS empty pegs) | 72–80 %, centred or on a third | 8.9 % (4.9–14.1) |
| Balanced [balanced] | about half the tapes, ~70 % of each route, 3–6 unused fasteners | 84–90 %, centred | 12.9 % (8.7–20.2) |
| Dense [dense] | ~80 % of the tapes on full routes, all the family's hardware, 1–3 stray fasteners | 90–96 % | 19.4 % (12.3–27.3) |
| Saturated [saturated] | the full family tangle edge to edge, plus 5–9 stray fasteners | full canvas (no rescale) | 29.6 % (21.5–37.5) |

*Mean share of pixels that differ from the ground in a flat-ground pass (tapes, cases, hardware and their shadows; the ground
pattern, colour key and grain excluded), 6 renders per family per level; the range is the 12 family means.

How it works: the family layout is built in full, then pruned (which tapes survive follows the family: hub families keep
the hub end of each route, Cross-Hatch keeps one horizontal and one vertical lane so they still cross, Parallel Loom keeps
adjacent lanes, Case Tangle and Buckled Cascade pick at random, the lone Whisper wrap is the richest of a few candidates),
then the surviving object (paths, cases and fasteners) is measured and scaled whole into its frame, so belt tangents stay
exact; widths, radii, standout and twist lengths scale with it. Every family keeps its threading law at every level.

### Families (12)
| Family [id] | Composition / threading law |
|---|---|
| Bolt Grid Weave [grid-weave] | one long tape snakes row by row through a jittered bolt grid, alternating sides (weave), U-turns at row ends; sometimes a second tape weaves the columns |
| Case Tangle [case-tangle] | 4–7 cases round the edges, each blade crossing to the far side via 1–4 scattered fasteners on random sides; random over / under; some slack with coils |
| Radial Star [star-hub] | 5–9 cases in a ring, every blade hooked on one central hex bolt, some via a midway bolt; hooks wrap alternately |
| Parallel Loom [parallel-loom] | 4–5 parallel taut lanes, each weaving a column of bolts with sides offset lane to lane like warp threads |
| Pulley Chain [pulley-chain] | a wide blade S-wrapping a chain of big nuts set high and low, like a serpentine belt; often a thin second tape on every other pulley |
| Cross Lacing [lacing] | two rails of round-head eyelets laced by two tapes in a zig-zag, crossing over and under alternately like a shoelace |
| Retracting Coil [spiral-retract] | a big case whose blade loops round 3–4 bolts and coils back slack; 1–2 taut tapes cross it |
| Cross-Hatch Weave [cross-hatch] | horizontal and vertical tapes in a true checkerboard over / under weave, each wiggling round bolts between the crossings |
| Giant Nut Orbit [giant-nut] | 3–5 tapes wrapping round one giant hex nut in nested layers, then hooking on outer bolts |
| Switchback Stair [switchback] | one blade hairpinning round alternating bolts down a staircase, sometimes with a narrower twin tape on the outside |
| Buckled Cascade [buckled-cascade] | 3+ tapes falling across the canvas over only 1–2 far-apart bolts, so their long runs buckle into repeated folds |
| Tug-of-War [tug-of-war] | two cases facing each other from opposite ends, blades taut through guide bolts and both hooked on the same centre bolt; sometimes two pairs |

### Traits (4)
Family · Palette · Composition (Pegboard Wall / Cutting Mat / Drafting Grid / Flat Field) · Coverage (level plus the hardware
count, e.g. `Whisper · 1 Tape · 3 Bolts · 1 Nut`; bolts are hex-head and round-head, nuts include the giant nut;
washers are not counted). The former Hardware trait is folded into Coverage: the counts follow from the level, so one trait
carries both, and Composition (the ground) stays as an independent axis.

Colour roles (14 Dec 2026): the ground is now chosen among colours at least 70 (weighted RGB distance) from the blade colour,
or the furthest one, so pale blades no longer fade into pale grounds.

### Verification
`NODE_PATH=<puppeteer-core> node tools/taut-check.js --sheet taut-coverage-sheet.png` (headless Chrome): all engines (43)
generate with no page/console errors; 12 families × 5 coverage levels × 7 aspect ratios (420) + 200 random renders: 0 unpainted
pixels, 4 traits (Composition and Coverage formats checked), exact determinism, every palette colour within distance 10,
forcePattern and forceCoverage honoured; measured coverage must rise level by level (means at least 3 points apart, every family
rising); 4K timing at Saturated and Whisper (≤ 1.0 s); contact sheet of 12 families × 5 levels at 1:1 plus a row of the other
ratios. `tools/family-export-check.js` expects 43 engines / 565 families and exports 12 PNGs in 12 palettes for TAUT.

Updated 14 Dec 2026: with TAUT (12 families) added, the shell has 43 engines and 565 families; every engine has at least 12.
Updated 14 Dec 2026 (later): TAUT gains five coverage levels after RINGERS (Whisper, Sparse, Balanced, Dense, Saturated); the Coverage trait replaces Hardware.

## Tool Brands palette set (14 Dec 2026)

New palette set `tool-brands` (js/palettes/tool-brands.js), 20 palettes x 5 colours: Milwaukee Tool, Snap-on, Stanley Tools, DeWalt, Makita, Bosch Professional, Hilti, Festool, Ryobi, Black+Decker, Metabo, Craftsman, Ridgid, Fluke, Mac Tools, Matco Tools, Wiha, Fein, Leatherman and HiKOKI. Hexes come from each brand's own site stylesheet, Brandfetch and brand-guideline colour pages; every colour's source is in inventory-parts/tool-brands.md. Snap-on, Fein and HiKOKI have only 3 verified colours, so 2 slots are tints or shades of the brand's own colour, flagged in the file. Each palette has 5 distinct colours (minimum RGB distance 53.5) and a dark/light pair with at least 8.3:1 contrast. Registry: 18 sets / 428 palettes. No engine files were changed.

APEX elevation (14 Dec 2026, user request): elevation is shown as perspective zoom, never as terrain (no hills, contours or scenery).
A smooth seeded height profile runs along the lap (1–3 rises and dips per lap; Elevation Rollercoaster uses harmonics 2–5 at the full
range, other families 50–95 % of it) and maps to a local scale of 0.5x–2.2x (scale = 0.5 · 4.4^height). Where the track is high it is
wider and bigger, as if closer to the camera; where it is low it is thinner and smaller. The scale multiplies the band width and
therefore the kerbs, shoulders, sector band, tick marks, diamonds, dash lengths, DRS dashes, grid slots, start bar, hook tab, pit lane,
racing line, apex markers, sector ticks and pips, and the T-labels (font size), all continuously. The width is capped by the local
clearance to other parts of the circuit and by the distance to the frame, so the widened outline always fits and never clips; the
fitting margin also grows with the elevation range. Drop-shadow offset and softness (three stacked passes that spread apart) grow with
height, so high sections appear to float. At a crossover (Figure-Eight Crossover) the overpass is always the higher section, is widened
and repainted last over the underpass with its own shadow (painter's order by height; elsewhere the clearance cap keeps sections from
overlapping, so there is nothing to reorder). The PR #51 tape-measure laws (standout folds, tension, coils, twist) and the varied
thickness are unchanged and layered under the scaling. Telemetry gains the elevation range: e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m · Rise 38 m` (Rise = height range, 4–89 m).
Traits stay at 4. tools/apex-check.js checks the Rise format.

## CHAINLIFT engine (17 Dec 2026, user request)

User: "Try come up with highly sophisticated engine based of skip hire
company" (reference world: a Middlesbrough/Teesside skip-hire firm — yellow
skips, chain-lift truck carrying six stacked skips, 2-12 yard skips, RoRo
containers, own waste transfer yard, same-day delivery). CHAINLIFT (engine
#54, `js/engines/chainlift.js`, id `chainlift`) is an original engine
inspired by the industry, not the company: no name, logo, phone number,
branding or copied imagery/text — signage is abstract plates only. Ground-
level poster scenes of a working yard: trapezoidal ribbed skips with lifting
lugs and heaped loads (rubble/timber/soil/green/mixed/aggregate/scrap),
chain-lift trucks whose link chains land exactly on the lugs (nested stack
of six, delivery lowering behind the truck, suspended lift), RoRo containers
on tilted hooklift subframes, sorting bays, transfer shed with conveyor,
excavator and wheel loader, weighbridge with kiosk/barrier, fencing,
hoarding, light masts and an industrial skyline; one family is a top-down
Aerial Yard Plan. Layered depth, one consistent light, posterised sky
strata, slab-concrete ground; rare Golden Hour (~6%). Skip colour is the
palette's most saturated usable colour (fleet colour), never fixed yellow.
Distinct from SUBURBAN (aerial suburb), COLUMN CITY/MONOLITH (abstract
columns), TRIBUNA (stadium) and APEX (circuit) — nothing else in the lab
draws vehicles, plant or containers. 12 families: Yard Stacks, Chain-Lift
Delivery, Six-Skip Load, RoRo Exchange, Sorting Bays, Transfer Station,
Builders Row, Size Lineup (2-12 yard progression), Excavator Loading,
Weighbridge Queue, Dawn Shift, Aerial Yard Plan. Traits: Family, Palette,
Fleet (counted skips/trucks/machines), Load (dominant material + mean
fullness, Golden Hour appended). See inventory-parts/chainlift.md.

Verification (`tools/chainlift-check.js`, headless Chrome, real page):
54 engines / 697 families / 20 sets / 478 palettes, 0 page errors, all 54
engines generate through the shell; CHAINLIFT 504 matrix renders (12
families x 3 palettes x 7 ratios x 2 seeds) painted, deterministic, seeds
differ, all 5 colours, 4 traits, forcePattern honoured, edge coverage worst
6.9% / median min-edge 38% against the 4% pass line; 1,000-seed distribution
family min/max 71/93, Golden Hour 64/1000; 4K timing 184-478 ms; dedupe
simulation 1,000,000 specs / 0 duplicates; contact sheet (12 families +
SUBURBAN/COLUMN CITY/MONOLITH/TRIBUNA/APEX comparison row) and singles
across A30 OG/VIB, NHL, F1, Blue & White, Blue & Yellow, Quiet Linen and
Tool Brands read visually over several iterations. Not pushed at time of
writing — push needs the user's explicit go-ahead.

## ERRORLEDGER engine (18 Dec 2026, user decision)

User decision (main chat): codixel engine YES, straight into the RANDOM ROW
rotation once live. ERRORLEDGER (engine #55, `js/engines/errorledger.js`, id
`errorledger`; name checked free against all 54 existing engines) is a
pixel/dither engine inspired by mankidev/codixel (GitHub, MIT — a pixel-art
skill). Adopted patterns, original implementation, no codixel code or text
copied: dither only where two colour bands meet (flat bands + Bayer dither
strip, never dither everywhere), hue shifting along the palette luminance
ramp, selective outline with rim light (Dither Monolith), dithered orbs,
field-function-through-palette construction. Combined with real Bayer 4x4/8x8
ordered dither, Floyd-Steinberg and Atkinson error diffusion, halftone
screen, pixel sorting and macroblock displacement, all computed on a cell
grid (~84 cells on the short edge at any size, hard square cells, halftone
hard dots). Perforated ledger margin (checker border, light ticks, accent
corners), colour key, no grain; rare Ledger Error (~5%, offset band-inverted
slice). Distinct from PHOSPHOR (point-cloud strands), GRID SIGNAL (signal
compositions), SPHERA (smooth spheres) and OVERPRINT (riso intersection).
12 families: Bayer Cascade, Error Diffusion, Atkinson Drift, Halftone
Screen, Pixel Sort Falls, Dither Monolith, Checker Interference, Glyph Rain,
Threshold Landscape, Quantised Orbs, Scanline Static, Datamosh Blocks.
Traits: Family, Palette, Grid (counted cells), Density (mean level % +
mean quantisation error %, Ledger Error appended). See
inventory-parts/errorledger.md.

Verification (`tools/errorledger-check.js`, headless Chrome, real page):
55 engines / 709 families / 20 sets / 478 palettes, 0 page errors, all 55
engines generate through the shell; ERRORLEDGER 504 matrix renders (12
families x 3 palettes — A30 OG, A30 VIB, NHL — x 7 ratios x 2 seeds) painted,
deterministic, seeds differ, all 5 colours, 4 traits, forcePattern honoured,
edge coverage worst 14% / median min-edge 51.6% against the 4% pass line;
1,000-seed distribution family min/max 70/96, Ledger Error 56/1000; 4K timing
26-68 ms; dedupe simulation 1,000,000 specs / 0 duplicates; contact sheet
(12 families + PHOSPHOR/GRID SIGNAL/SPHERA/OVERPRINT comparison row) and
singles read visually over several iterations (Bayer strip narrowed so bands
stay flat, perforated margin for edge fill, orb room/landscape ridge
contrast). `node --check` clean; seeded rng only; no ImageData. Not pushed
at time of writing — push needs the user's explicit go-ahead; RANDOM ROW
rotation joins once live (rotation update outside this delta).

## Acceptance harness (pstack Stage 2, 18 Dec 2026)

`tools/acceptance-check.js` is the named deterministic acceptance sweep every
engine must pass before going live (Akashi's order, 18 Dec 2026). Run from
the repo root with puppeteer-core available:

    NODE_PATH=<dir containing puppeteer-core> node tools/acceptance-check.js [--only CHECK,CHECK] [--engine id] [--json out.json] [--phone-shot out.png]

Named checks: LINEUP (index script tags vs registry, discarded engines
excluded, README counts honest), FAMILIES (non-12 counts named as
exceptions, forcePattern honoured), TRAITS (exactly 4 real traits, Palette
trait matches), FULL-CANVAS (edge coverage >= 4% every family x every ratio,
1 seed, 288px long edge, A30 OG/VIB alternating), A30 (all 5 colours
visibly used in both A30 sets; exact-colour absence counted separately),
EXPORT-4096 and BATCH-ZIP (real UI downloads parsed: PNG header 4096 long
edge; ZIP contains PNGs + traits.json + traits.csv), PHONE-WIDTH (390px, no
overflow, picker usable), DETERMINISM (same seed identical, different seed
differs), ROTATION-SOURCE (RANDOM ROW rotation lineup vs live site lineup,
report-only). Exit 0 = all green, 1 = breaches named with
engine/family/ratio/palette/seed. Scope honesty: the sweep is 1 seed per
family/ratio at small canvas; 4096 is spot-checked on representative
engines, not swept.


## KINEMA restore + D-tier polish (19 Dec 2026, local, not pushed)

KINEMA (engine #56, `js/engines/kinema.js`, id `kinema`): original
implementation from the recorded Dancing Blocks spec (blocks/cylinders,
2x2-8x8 grids, background patterns, speed/height, batch export as frozen
phase frames); original code never downloaded, nothing copied. 12
families, 4 traits (Family, Palette, Grid, Phase). MONOLITH assembly
base raised 245-405 to 340-500 units (measured modal ground 73.5%).
Registry now 56 engines / 721 families. Push needs Akashi's explicit
go-ahead; RANDOM ROW rotation joins once live.
