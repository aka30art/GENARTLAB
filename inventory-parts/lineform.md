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

## Aspect handling
`render(ctx,width,height,rng,options)`. Logical space expands along the long axis (short edge stays 1800, uniform ctx scale; W/H/CX/CY are per-render state), so the centred radial motif is never stretched or cropped. Non-square frames get an elliptical contour backdrop field (radii from W and H separately, ring count scaled by logical area) filling the long-axis bands, and the clip becomes the corresponding ellipse. At 1:1 no backdrop is drawn, the clip radius is the original 820, and output/rng consumption are exactly as before. Identity flag: the backdrop is a new aspect-only layer in the engine's contour language; the 23 families themselves are unchanged.
