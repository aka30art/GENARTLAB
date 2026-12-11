# RETINAL: domain-warped optical-field engine

File: `js/engines/retinal.js` · Registered id `retinal`, name `RETINAL` ·
`supportsExternalPalette: true` · added 11 Dec 2026.

The user asked: "Research and Study digit optical illusion art. Create an
gallery level sophisticated art engine based of your research and study
data". They attached an "Optical Illusions" reference sheet of 8 black-and-white
tiles: a checkerboard bulged into a grid of spheres; concentric wavy stripes
round two black "eye" vortices; nested squares twisting inward in a 2×3 grid;
a houndstooth/checker field under a big swirl; columns of stacked arcs and
checker bands; a herringbone/chevron weave with depth; a checkerboard pinched
into hourglass bands; and striped tubes with elliptical holes.
The name comes from "retinal art", the term that op art was given (and
dismissed with) in the 1960s.

## Research notes (principles only)

The research covered what these works do to the eye. It copies no artwork,
composition, title or trade dress.

- **Riley (Movement in Squares, Current, Fall, Cataract).** One simple
  module, such as a square or a line, is repeated. One parameter is then
  modulated progressively: the width of the squares, or the curvature of
  the line. The modulation tightens to a climax and then releases.
  Compressing black/white spacing makes edges merge, producing an "optical
  grey" and a sense of static charge. Where wavy lines tighten, the eye sees
  horizontal bands of shimmer. Later colour work (Cataract) swaps black and
  white for warm/cool stripe pairs, which produce colours at their edges
  that are not painted. Engine principles: *frequency modulation of a
  regular field*, *tightening to a climax*, *stripe colour cadence*.
- **Vasarely (Zebra, Vega series, plastic units).** A regular grid is
  deformed so that cells swell into a hemisphere ("expansive") or are sucked
  into depth ("regressive"). He called these "breathing surfaces". The
  sphere is read entirely from cell compression at its rim, sometimes helped
  by tonal gradation (light advances, dark recedes). Analyses of the Vega
  balls fit an inverse-stereographic projection of the grid onto a sphere.
  Zebra builds form from undulating stripes alone, with no outlines. Engine
  principles: *spherical displacement of a lattice*, *bulge vs pinch*,
  *stepped chromatic ramps*.
- **Soto (Vibrations).** Fine parallel lines sit behind or in front of
  solid elements. Objects crossing the line field seem to dematerialise and
  their edges flicker. Superposing line screens gives moiré. Engine
  principle: *interference of two regular fields (moiré beats)*.
- **Cruz-Diez (Physichromie, Additive Colour, Chromointerference).**
  Thin juxtaposed lines of contrasting colour create a third, "critical"
  colour that is not physically present. Colour behaves as an event rather
  than a fill. Engine principle: *colour carried by line cadence, not by
  areas*. This drives the Cadence chroma.
- **Kitaoka / Fraser–Wilcox (anomalous motion).** Stepwise luminance
  sequences (black → dark grey → white → light grey) drive apparent
  motion. Contrast-dependent latency differences are the accepted account.
  Fragmented or curved edges strengthen the effect. The motion is stronger
  in peripheral vision and depends on fixational eye movements. Engine
  principle: *curved, fragmented hard edges and stepped luminance order*.
  It informs the Ramp ping-pong and the preference for curved edges
  everywhere.
- **Perception science: shape from texture.** Texture *compression*,
  meaning the width gradient of elements in the direction of slant, is the
  strongest cue to surface curvature. Orientation modulation along the lines
  of maximum curvature signals 3D shape. Frequency gradients read as
  distance. Smooth occluding contours appear where texture compresses
  sharply. Engine principles: *depth from line density* (tube flutes
  compress toward the silhouette, lens rims compress so the ball outline
  appears with no drawn line) and *curvature illusions from bending a
  regular field*.
- **Moiré.** Superposing two gratings with slightly different frequency
  or centre produces low-frequency beat bands, at the difference frequency,
  that are far larger than either grating.
- **Digital op art practice.** The modern equivalent of hand-plotted Vega
  grids is the *domain warp*: render a simple periodic field after passing
  the coordinates through a smooth map. Hard edges must stay hard, and grey
  should only appear where the eye makes it (as Riley's optical grey), never
  as aliasing.

## Concept

Every artwork is one continuous scalar-field system, rendered per pixel.
A base lattice is sampled through a seeded chain of composable domain
warps. The picture exists only where the warped field crosses its own
edges:

- **Base fields:** checker, Cassini-oval rings, concentric rings,
  parallel lines, Chebyshev nested squares, houndstooth, log-polar
  rays/rings and log spirals.
- **Warps:** spherical lens lattices (bulge / alternating bulge–pinch /
  brick offset), single lenses, vortex twist, opposite or same-sense twin
  twists, sinusoidal wave bands, hourglass pinch, per-tile alternating
  twist, cylinder flutes/bands, line-frequency modulation, and a seeded
  macro lens and drift wave on top.

**Edge rendering.** Every channel has a phase and a local gradient,
measured by forward differences on the pixel grid. Coverage is computed
analytically (a one-pixel box filter), so edges are crisp and
anti-aliased at every size without supersampling. Above roughly a
1000 px short edge, phases are sampled on a K-pixel grid (K = 4 at 4096)
and interpolated bilinearly. Wrap channels are unwrapped before
interpolation, and edges are still resolved per pixel. A frequency guard
fades only stripes finer than about 2 px, so grey never appears at the
base scale.

**Colour keys.** Keys are stripe- or cell-centred. On a checker, an
anti-aliased ground pixel takes the key of the neighbouring ink cell, so
edge pixels never blend toward the wrong ink colour.

## Fields (19, weighted; forcePattern ids)

Weights after the 11 Dec 2026 expansion (total 100) are in the table
below; the original 11 fields keep their builders unchanged.

| Field | id | Weight | Base + warps | Reference tile |
|---|---|---|---|---|
| Lens Lattice | `lens` | 7 | checker (straight or 45°) through a lattice of 3–5 balls across the short edge, 4–6 checks per ball, sphere profile f(ρ)=aρ+(1−a)ρ⁵; optional alternating pinch and brick offset | 1 (spheres) |
| Twin Vortex | `twin` | 6 | Cassini ovals √(d₁d₂) round two eyes on the long axis, mirror or same-sense twists, optional wave; black eye cores | 2 (eyes) |
| Square Tunnel | `tunnel` | 6 | Chebyshev nested squares per tile (whole tiles per axis), density ρ^γ crowding inward, twist falling to 0 at the tile edge (continuous), alternating sense; square cores | 3 (square tunnels) |
| Swirl Check | `swirl` | 5 | houndstooth (60%) or checker under a large vortex; optional counter-vortex and bulge | 4 (swirled houndstooth) |
| Arc Columns | `columns` | 5 | stacked arcs per column alternating up/down (continuous at column edges), crossed by bands of checker or phase-shifted arcs | 5 (arc columns) |
| Chevron Weave | `chevron` | 5 | 45° stripes flipping direction per block (herringbone), every block pillowed by a lens; optional macro lens | 6 (chevron weave) |
| Hourglass Bands | `hourglass` | 5 | checker with horizontal scale modulated per band and rows compressed/expanded | 7 (hourglass checker) |
| Tube Field | `tubes` | 4 | brick grid of cylinders over a ground stripe field; flutes compressed toward the silhouette (asin) or elliptical bands, outline, elliptical opening | 8 (tubes and holes) |
| Ray Bloom | `rays` | 5 | conformal log-polar checker, log spiral or plain rays, optional bloom lens; core disc | original |
| Current | `current` | 6 | fine parallel lines with amplitude-enveloped waves, phase drift and line-frequency modulation (2b < 0.7 so lines never fold) | original (Riley principle) |
| Interference | `moire` | 5 | two ring fields with offset centres and ±4% period, combined by XOR into moiré beats; optional lens | original (Soto/moiré principle) |
| Vega Dome | `dome` | 6 | checker (or 45° diamond) through 1–3 domes on the long axis, profile a+(1−a)q²; an odd dome can invert to a crater; optional Vega cushion grid in the ground | new (Vasarely Vega principle) |
| Saddle Sheet | `saddle` | 5 | parallel lines displaced by a hyperbolic or egg-crate surface; line weight follows the surface's shading against a seeded light (relief by weight, not hue) | new (shape-from-shading) |
| Torus Portal | `torus` | 6 | a checkered torus (θ around, φ across the tube via acos) floating on a ring ripple ground; optional tilt and twist; dark rim line | new |
| Orthogonal Drift | `drift` | 5 | nested regions (rings, diamonds, squares or slabs) alternating two orthogonal brick-bar checkers; optional wave (Ouchi-type relative drift) | new (Ouchi principle) |
| Bipolar Field | `dipole` | 5 | bipolar coordinates σ/τ between two foci: checker, Apollonian circles or loxodrome spiral; cores at the foci | new |
| Folded Louvers | `pleats` | 5 | constant-amplitude triangular folds with a frequency chirp (wavelength shrinking across the frame), line weight thick on one flank, thin on the other | new (Riley Fall principle) |
| Tumbling Blocks | `cubes` | 5 | rhombille (isometric cube) lattice; each face orientation gets stripes at its own angle, solid ink or ground; optional swell lens and undulation; pupil is 1–2 whole cubes | new (reversible isometric figure) |
| Wave Curtain | `curtain` | 4 | two curved gratings at a slight angle; instead of a hard XOR, line weight is modulated by their beat so the moiré ribbons appear as swelling lines | new (Soto/moiré by weight) |

Distinct from Genesis: Genesis's 12 illusion families (Café Wall, Hermann,
Fraser, Peripheral Drift, Moiré, Hering, Zöllner, Ebbinghaus, Ponzo,
Orbison, Kanizsa, Pinna) are element-drawn textbook stimuli, made of tiles,
lines and discs placed with canvas paths. RETINAL draws no elements. It is
one continuous warped field per artwork, rendered per pixel with analytic
edges, and its families are all built from domain warps that Genesis does
not have. The 8 families added on 11 Dec 2026 (dome, saddle, torus, drift,
dipole, pleats, cubes, curtain) also do not overlap the original 11:
none of them is a sphere-lens lattice, vortex, nested-square tunnel,
log-polar bloom or XOR moiré.

## Traits (exactly 4, all real)

- **Field**: the field family (weights above).
- **Palette**: palette name.
- **Warp**: the warp chain actually applied, in order. It starts with any
  global warps (Macro Bulge / Macro Pinch / Drift Wave), then the field's
  own chain, e.g. "Macro Bulge + Bulge–Pinch Lattice (offset)" or "Mirror
  Twist + Wave". Rarity follows from the per-field probabilities.
- **Chroma**: Ink 44 / Cadence 21 / Duotone 20 / Ramp 15 (weights).

## Palette roles

These follow the shell rule that all colours are used visibly, and no
non-palette colours are added apart from edge anti-aliasing.

- **Ink**: lightest = ground, darkest = ink and eye cores, so the field
  reads black and white. The three middle colours appear only in the
  chromatic "pupils", and only where the composition has a natural focus:
  one or two lattice balls, the iris rings round the twin eyes, one or two
  tunnel tiles (or the tunnel's mouth when tiles are few), a ribbon of
  checks through the swirl centre, one column, one block, two checker
  rows, one or two tubes, three rings near the ray core, a run of 3–6
  current lines, or a disc at each moiré centre. Inside a pupil the ink
  cycles through the middle colours by key.
- **Duotone**: the most saturated middle colour is the ink. Ground is
  whichever extreme it contrasts with more, and the other extreme takes the
  cores and leads the pupil cycle.
- **Cadence**: lightest = ground. Ink cycles stripe by stripe or column
  by column through darkest + middles, optionally interleaved with darkest.
  Interleaving is forced when any middle colour has less than 2:1 contrast
  with the ground.
- **Ramp**: darkest = ground. Ink steps through the middle colours +
  lightest in luminance order, ping-ponging in groups of 1–3 stripes. The
  group size is capped so the visible key span walks the whole ramp.
  Cores are lightest.

## Composition rules

- Each family's parameters are drawn from ranges tuned so that the base
  scale has a nominal period of at least 1/70 of the short edge. That is about
  7 px at the 512 px preview and 58 px at 4K. Lens rims compress by at
  most about 3.6×,
  the hourglass and frequency modulation never fold over, and every twist
  falls smoothly to zero at its radius.
- Singularities are capped. Eye cores cover the Cassini foci and the
  log-polar centre, and the tunnel has square cores.
- A pre-render check samples a 40 × 40 grid at preview resolution. It
  rejects parameter sets where at least 5% of the field is finer than about
  2 px per stripe, or where ink coverage falls outside 25–75%. It
  re-rolls deterministically and calms the warps on later attempts, with up
  to 6 attempts. Measured: 3 re-rolls in 600 seeds, all in Swirl Check, and
  none needed the final calm level. The ranges themselves do most of the
  work, and the check is the safety net. The attempt count is returned as
  `compositionAttempts` in meta; it is not a trait.
- Composition is resolution-independent. Every distance is in short-edge
  units and the check runs at a fixed preview grid, so a seed's 512 px
  preview, 1024 px display and 4K export are the same picture.

## Aspect handling

Field coordinates are short-edge units centred on the frame. Every ratio
shows the same infinite field extended across the long axis, never
stretched. Tiled fields (Square Tunnel) fit whole tiles per axis, with
tiles at most about 10% off square. Twin Vortex places its eyes on the long
axis.

## Performance and memory

Per-pixel rendering into ImageData strips of at most 4 MB, using
`createImageData` + `putImageData` with a dirty rect. There is no
full-frame ImageData. At 4K, phases are interpolated from a K = 4 grid.
Measured in Node (node-canvas): 4096² in 0.9–2.1 s depending on the field
(77 renders = 11 fields × 7 export ratios, average 1.12 s, maximum 2.14 s),
1024² in about 0.1 s, and 512² in about 0.04 s. In headless Chrome through
the real shell: Generate takes 170–260 ms (preview + hash + 1024 display +
thumbnail), and a 4-item 4K batch ZIP took 6.7 s including PNG encoding.

## Verification (11 Dec 2026)

- `node --check` passes. There is no `Math.random`, no DOM, and no
  offscreen canvas. ImageData is strip-wise only.
- Node + node-canvas, real PNGs:
  - 1,128 renders at 384 px across all 282 palettes (cycled) × all 7
    ratios: 0 failures, exactly 4 traits each, and every unique palette
    colour present in actual pixels in every render (0 colour misses).
  - Determinism: same seed gives byte-identical pixels (checked every 25th
    render).
  - 282 renders at 768 px: 0 colour misses.
  - Field distribution over 1,128 seeds: Lens 140, Twin 126, Current 125,
    Tunnel 121, Columns 100, Chevron 97, Hourglass 92, Interference 91,
    Swirl 90, Tubes 74, Rays 72. Chroma: Ink 508, Cadence 231, Duotone 208,
    Ramp 181.
- Every field forced at all 7 export sizes (4096², 4096×2304, 2304×4096,
  4096×3072, 3072×4096, 4096×2926, 2926×4096): 77 renders, all opaque, no
  errors.
- Headless Chrome with the real `index.html` + `app.js`: 27 engines
  register and each one generates through the shell. RETINAL shows
  "colours used: 5/5". A single 4K 16:9 PNG download and a 4-item 4K batch
  ZIP both worked; the ZIP passed CRC with Python `zipfile`, and
  traits.json/csv carry the 4 RETINAL traits. The only console error is the
  pre-existing missing `/favicon.ico`.
- "One per palette — full set" in headless Chrome (NHL Teams, RETINAL):
  exactly 32/32 artworks at 4K, 32 unique palettes, 0 duplicates, done
  in 52 s. The ZIP is CRC-valid. The 32 covered 10 of the 11 fields and
  all 4 chromas.
- The renders were looked at, and the rules were changed where they were
  weak:
  - Lens balls did not read as spheres, so the profile was changed to
    aρ+(1−a)ρ⁵ with 3–5 balls across the frame.
  - The tunnel twist was crinkly, so it was calmed and given w² falloff.
  - Square-tunnel and lattice pupils had been pasted-on circles. They now
    follow the structure: whole balls, tiles, columns, blocks, rows, tubes,
    rings or lines.
  - Global pinch on tiled fields was muddy, so a per-field global-warp
    table was added.
  - Current lines folded over (b ≤ 0.34 now), and its pupil lines sat in
    the compressed zone (they now sit at s = Λ/4, where lines are widest).
  - Duotone was washed out on light accents, so ground is now chosen by
    contrast.
  - Checker edge pixels blended toward the wrong ink colour in Cadence and
    Ramp, which the ckKey rule fixed.
  - Ramp skipped colours on short key spans, so the group size is now
    capped by the measured span.
- Not verified: real iPhone Safari memory and timing, and a 1000-item
  batch end to end.

## Full-canvas fill check (11 Dec 2026, follow-up)

Follow-up request: "Make sure no matter the aspect ratio the art needs to
fill up whole canvas." Checked: the RETINAL engine already paints every
pixel. Field coordinates are short-edge units centred on the frame, the
per-pixel loop covers x = 0..W−1 and y = 0..H−1, and every strip is written
with `putImageData`, so the field extends across the long axis at every
ratio (cover, never fit). The "inset with empty margins" look in the first
contact sheet came from the sheet layout, which placed non-square renders
inside square cells (letterboxed). The engine code is unchanged.

New automated check: `tools/retinal-fill-check.js`. It renders RETINAL
through the real shell in headless Chrome for all 11 fields × 11 ratios
(the 7 app ratios plus 3:1, 1:3, 21:9 and 9:21). It fails a render if any
pixel is unpainted (transparent, since the shell clears the canvas first),
or if a flat run of rows or columns at any edge is deeper than the
pattern's own thickest solid stripe. Results:
- 640 px long edge, 3 seeds: 363 renders, 0 failures.
- 1024 px, 2 seeds: 242 renders, 0 failures.
- 4096 px (4K export), 1 seed: 121 renders, 0 failures.
The deepest flat edge runs belong to Square Tunnel's own outer ring and
Tube Field's solid tube bodies, and both stay within the limit.

### Merge with main (11 Dec 2026)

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

## Expansion: 8 new field families (11 Dec 2026)

User request: "RETINAL is cool but I think it needs to expand" / "More
families". RETINAL now has 19 fields (weights above, total 100). Each new
field uses the same contract: continuous phases, analytic one-pixel
coverage, colour keys per stripe or cell, a structural pupil, and the
same pre-render composition check. The fields are drawn in short-edge
units, so they fill every ratio.

Optical mechanisms:
- **Vega Dome**: a checker magnified by a dome profile, so cell size
  reads as curvature; a crater flips the depth. The cushion grid swells
  every ground cell slightly so the flat area still breathes.
- **Saddle Sheet**: shape-from-shading only through line weight; lines
  thicken where the surface faces away from a seeded light. A
  piecewise-linear duty remap (`dutyPhase`) keeps the edges analytic.
- **Torus Portal**: texture gradient on a torus. Cells compress toward
  the silhouette (φ = acos), against a ring ripple ground.
- **Orthogonal Drift**: two bar checkers at 90° in nested regions.
  Saccades shift the two orientations differently, which gives the
  Ouchi-type floating.
- **Bipolar Field**: Apollonian bipolar coordinates give two singular
  eyes with cells that crowd toward both foci and a seam between them.
- **Folded Louvers**: a frequency chirp at constant amplitude makes the
  folds tighten across the frame; flank-weighted lines turn the folds
  into a 3D pleat.
- **Tumbling Blocks**: a reversible isometric figure (Necker-type cube
  ambiguity), with each face orientation coded by stripe angle.
- **Wave Curtain**: the beat between two curved gratings is written as
  line weight, so the moiré appears as smooth ribbons, not noise.

Verification (11 Dec 2026, workspace branch `retinal-expand-families`):
- Old fields: 88/88 forced renders are byte-identical to `main`.
  Because field weights changed, a given seed may now pick a different
  field; forcing a field still gives the old output.
- Node: each new field rendered 140× (4 chromas × ratios × palettes, 384
  px): 0 failures, 0 transparent pixels, 0 colour misses,
  deterministic. 4K (7 export sizes per new field): 0.9–1.8 s average,
  2.2 s maximum; 4K crops checked by eye.
- Fill check (`tools/retinal-fill-check.js`, now reads the field list
  from the engine): 627 renders (19 fields × 11 ratios × 3 seeds, 640
  px), 0 failures, 0 unpainted pixels.
- Headless Chrome with the real shell: 28 engines load and generate, 0
  failures; 11 sets / 292 palettes. RETINAL with random fields over all
  292 palettes: 0 misses. Every field × all 292 palettes (5,548 renders at
  320 px): 0 errors, 0 unpainted pixels, 1 colour miss: the existing
  Current field with Faded Tapestry at 9:16 at 320 px. That colour is
  present at 512 px and above, so it is a small-size effect and was
  already there before this change. Generate on each set shows "colours
  used 5/5". The only console error is the missing favicon.ico.
