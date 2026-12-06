# AIRFIELD (`airfield`)

Source: `~/workspace/user/files/AIRFIELD_Pure_SVG_Studio_3_1_4K_PNG__2.html`
("AIRFIELD — Pure SVG Studio", Adaptive Atmospheric Flow; read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/airfield.js`
Adapter: `render(ctx, width, height, rng, options)` (aspect-ratio signature)

## Engine description

Hundreds of thin streamlines integrated step-by-step through a flow field
(base current direction + 1–4 vortices + composition/behaviour terms +
turbulence), drawn as round-capped strokes over a deep ground, with a
protected organic "island" of negative space that streamlines cannot enter.
Seven compositions (The Wall, The Passage, The Drift, The Basin, The Break,
The Convergence, The Expanse) set density, seeding pattern and field terms;
six flow behaviours (Laminar flow, Shear layers, Localized turbulence,
Recirculation, Divergent streams, Confluence) and four vortex personalities
(Tight rotational core, Broad bending field, Elongated spiral, Displaced
eddy) shape the field. Five line-weight classes (×2.56 multiplier in the
original), stroke opacity 0.72–0.99, rare events: "Accent current" (first
line in the rarest colour) and "Long uninterrupted current" (first line
460 steps) change the drawing; "Double eddy" and "Asymmetric pressure
pocket" were metadata labels with no geometric effect in the original, so
rare event is not reported as a trait.

## Tech (original → module)

- Original: native inline SVG on a fixed 600×750 (4:5 portrait) viewBox —
  background `<rect>` plus one `<path d="M…L…">` per streamline, seeded
  mulberry-style RNG, 15 built-in palettes (deep ground + 4 vivid currents).
  No external dependencies, libraries or fonts.
- Module: the same geometry replayed synchronously on Canvas2D — each
  streamline's point list becomes an SVG path string drawn via
  `ctx.stroke(new Path2D(d))` (the SPECTRA replay style), `globalAlpha` for
  stroke opacity, clipped to the canvas like the original SVG viewport.
  No DOM at all (not even offscreen canvas).
- Randomness: all draws from the supplied `rng` / `rng.range` / `rng.int` /
  `rng.pick`; no `Math.random`. Original turbulence phases derived from the
  integer seed (`sin(x*0.045+seed)`); the supplied rng exposes no seed, so
  equivalent uniform phases are drawn from `rng` instead.

## Shell removed

Page layout/header, collector-metadata panel, palette name/swatches,
generation controls, batch export studio (count, SVG format, include
options), the hand-rolled ZIP writer, SVG→4K PNG rasterisation, collage
PNG, TXT/JSON metadata records, download code, unique-seed registry and
all event listeners. Only `generate()`'s art logic (palette roles,
archetype/behaviour/vortex parameters, island, throat, field, streamline
integration, weight classes, opacity) was extracted. The 15 internal
palettes are kept only as the no-external-palette fallback.

## Palette roles

`supportsExternalPalette: true`. Original identity is a deep near-black
ground with four currents weighted 43/27/19/11%. External palette:
darkest unique colour = ground (deepest available, preserving the dark
ground); every remaining unique colour is a current, ordered by contrast
against the ground so the most legible colour carries the primary current.
Weights keep the original decay (43/27/19/11, extended 7/5/4/3… for more
than four currents, renormalised for fewer — a 2-colour palette is ground +
one current at 100%). Guarantee: the first successfully drawn streamlines
take one colour each from a queue of all currents, and a guarantee pass
after the main loop integrates a dedicated streamline for any current still
unused (plain sine current across the canvas only as a last resort), so
every unique palette colour is visibly used every render. No non-palette
colours are introduced; the only colour mixing is the original stroke
opacity blending currents over the ground/each other. Duplicate palette
slots are de-duplicated (first occurrence/casing kept) for role assignment
and `coloursUsed`.

## Traits (exactly 4, real parameters)

| Trait | Value |
|---|---|
| Composition | archetype name drawn (e.g. "The Wall"); also returned as `pattern` |
| Palette | `options.paletteName` (internal palette name on fallback) |
| Flow behaviour | behaviour drawn, drives field terms |
| Vortex personality | vortex type drawn, drives vortex radius/elongation |

All four are original collector-metadata titles with real values for the
render; coverage/pressure/negative-space/rare-event metadata not reported
(rare event is partly label-only in the original — see above).

## Aspect handling

Fills the full `width × height` at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7
(and beyond) with no silent distortion or cropping:

- Lengths (stroke widths, integration step, margin, vortex radius, Basin
  seeding radius, Break exclusion radius, Passage throat width) scale by
  `u = shortEdge/600`, so currents keep their thickness/step character
  relative to the short edge instead of stretching anisotropically.
- Positions and extents (composition centre, vortex/island placement,
  seeding patterns, island `rx`/`ry`) are fractions of the real width and
  height, so the field extent adapts to the canvas shape.
- Streamline attempts scale from the original `round(430·density)` by
  `(W·H)/(600·750·u²)` = `0.8·longEdge/shortEdge` (0.8× at 1:1, ≈1.42× at
  16:9 and 9:16), keeping coverage constant as currents get thinner/more
  numerous in elongated formats.
- Per-pixel field coefficients are divided by `u` and the vortex strength
  factor uses the short edge, so the field shape is size/aspect invariant;
  terms already normalised by W/H keep the original form.

## Identity flags

- With a light external palette the ground is only as deep as the darkest
  supplied colour — the original near-black ground and neon-on-black
  contrast soften accordingly (unavoidable under universal palettes; role
  assignment minimises the loss).
- Currents are reordered by contrast vs the ground rather than supplied
  order, so the primary current is always the most legible colour.
- A 2-colour palette collapses the four-current chromatic interplay to a
  single current colour (geometry/field identity unchanged).
- The guarantee queue gives each current one early streamline, slightly
  flattening the original weighting for the rarest colour.
- Island ellipse extents follow canvas aspect (rx∝W, ry∝H), so the island
  is wider in landscape formats than in the portrait original.

## Verification

Stub-canvas Node harness (records fill/stroke ops, supports `Path2D`),
long edge 512 at all 7 ratios (512×512, 512×288, 288×512, 512×384,
384×512, 512×366, 366×512) × 2 palettes (2-colour duo, 6-colour) × 2 seeds
= 28 runs: non-blank (92–559 streamlines per run), ground fill covers the
full canvas, every palette colour present in recorded fill/stroke styles
and in `coloursUsed`, exactly 4 traits with Palette = `options.paletteName`,
all path coordinates inside the canvas, same seed → identical op-log hash,
different seeds differ. Plus: 200-seed sweep across ratios with the
6-colour palette (colour guarantee held every run), no-palette fallback
exercised (internal palette, 5 colours used), 4096×2304 stub render ≈55 ms.
`node --check` passes; no `Math.random` in the module. No real
browser/pixel render check (stub canvas only).
