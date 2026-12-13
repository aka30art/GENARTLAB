# AIRFIELD — Adaptive Atmospheric Flow (v2, 13 Dec 2026)

File: `js/engines/airfield.js` · Registered id `airfield`, name `AIRFIELD` · `supportsExternalPalette: true`.
Identity kept: an atmospheric wind / vortex streamline engine with the original seven archetypes.

## Concept

v1 drew constant-width round-capped streamlines through a vortex field on an always-dark ground, with
streamlines bunching around vortices, dead empty corners on wide/tall frames, and a crude "island" that
clipped lines. v2 is a museum-grade atmospheric flow & synoptic fluid-dynamics plate — wind-tunnel
photography x engraved meteorological wind atlas x kinetic layered brushwork.

## Physics

- Every archetype is an analytic **stream function** (incompressible, so streamlines never cross), plus
  optional **velocity potentials** (sinks/sources) for spiral inflow/outflow. Sampled on a resolution-
  independent grid (~90k nodes) with bilinear lookup, so 4K costs the same geometry as a preview.
- Calm islands are true **potential-flow cylinders**: psi' = psi0 + (psi - psi0)(1 - a^2/r^2). The island
  edge is itself a streamline; currents compress and accelerate (up to 2x) around it instead of being clipped.
- **Jobard-Lefer evenly-spaced streamlines** (distance grid + FIFO seed queue + shuffled stratified seeds)
  fill the whole canvas edge to edge at every aspect ratio; calm eyes, saddles and island halos become
  breathing negative space. Two passes: hero currents (dsep ≈ 0.026–0.037 of the short edge) and hairline
  secondaries (dsep / 3).

## Families (`families` + `options.forcePattern`)

| id | Topology |
|---|---|
| `the-wall` | Curved shear front: currents converge from both sides and are swept along it in a jet; alternating eddies along the front; stagnation crosshair |
| `the-passage` | Venturi throat between twin counter-rotating calm islands (potential-flow cylinders with circulation) |
| `the-drift` | 2–5 meandering jet-stream bands (Rossby waves) with secondary eddies between them |
| `the-basin` | Cyclone or anticyclone: log vortex + sink/source, calm eye, spiral rainband colouring, peripheral inflow |
| `the-break` | Kelvin-Helmholtz cat's-eye rollers (Stuart vortex solution), leaning crests, optional second layer |
| `the-convergence` | Hyperbolic saddle stagnation point with four balanced counter-rotating spiral vortices |
| `the-expanse` | Synoptic multi-cell field: stratified highs/lows, nested micro-vortices, long horizon-spanning currents |

## Rendering layers

1. Ground: Nocturnal (darkest colour) with accent glow + vignette, or **Synoptic Plate** (lightest colour,
   chosen by seeded probability weighted by palette contrast) with ink vignette.
2. Engraved isobars (marching squares over a pressure field of vortex lows, island highs, Bernoulli term
   and a synoptic tilt); dashed minor / solid major.
3. Hairline secondary streamlines (clipped out of calm islands/eyes).
4. Hero currents as filled tapered ribbons: pointed tips (sine taper), width driven by local speed, subtle
   organic modulation, colour bands from the stream function (spiral phase in The Basin), ~1/3 of long
   streams with a colour progression; Nocturnal luminous cores, Plate ink-depth offset shadow.
5. Restrained vortex-core rings, island halos with centre cross, stagnation crosshairs.
6. Sparse print grain (palette colours stay exact).

## Traits (4)

Composition (archetype) · Palette · Flow behaviour (Laminar flow / Shear layers / Localized turbulence /
Recirculation / Divergent streams / Confluence — each a real field modifier) · Atmosphere (`Nocturnal` or
`Synoptic Plate` + vortex personality: Tight rotational core / Broad bending field / Elongated spiral /
Displaced eddy — each changes vortex size, strength, anisotropy + sink, or offset + satellite eddy).

## Palette roles

Ground = darkest (Nocturnal) or lightest (Plate); the remaining colours are currents ordered by contrast
against the ground, weighted 34/25/18/12/7%; every current is guaranteed at least one pure (un-gradiented)
hero stream so all five palette colours appear in pixels.

## Verification (`tools/airfield-check.js`)

26 engines generate with 0 page/console errors; 7 families x 7 ratios x 3 palettes + 200 random renders
(347): 0 unpainted pixels, 4 traits, exact determinism, all palette colours present (≤ 10 RGB), forcePattern
honoured; 4K renders 305–500 ms; contact sheet via `--sheet`.

---

## v1 source notes (historical)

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

### 12-family minimum upgrade — batch 5 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- The Lee [the-lee] — a ridge stream function launches decaying trapped lee waves downstream, with gaussian rotor vortices beneath the crests and a soft saddle on the ridge crest
- The Wake [the-wake] — uniform flow past a potential-flow calm island sheds a von Kármán street (staggered rows, h/l ≈ 0.28, growing downstream) with front and rear stagnation marks
- The Gyre [the-gyre] — Stommel-style double / triple ocean gyre with a sharp western boundary current, calm gyre eyes, separation saddles and mesoscale eddies at the inter-gyre front
- The Archipelago [the-archipelago] — a chain of 4-6 non-overlapping calm islands parting one broad current, each with paired lee eddies and a front stagnation mark
- The Outflow [the-outflow] — a downburst source in the ambient wind forms a Rankine half-body gust front with an upstream saddle, flank rotor vortices and radial colour banding

The 7 original archetypes are unchanged and byte-identical when forced.
