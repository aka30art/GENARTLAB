# LAMELLA: laminated light engine

File: `js/engines/lamella.js` · Registered id `lamella`, name `LAMELLA` ·
`supportsExternalPalette: true` · added 11 Dec 2026.

The user asked: "Analyse, Study, Research and create Generative art engine
based of your study and research" and attached 10 reference images. All
ten share one visual language: a single centred architectural silhouette
repeated as 7–14 stepped, translucent layers of light on a dark, finely
grained matte ground. The layers glow hardest on one or two crisp leading
edges, fade into near-transparency across their bodies, add up where they
overlap into white-hot cores, and carry a prism-like spectrum across the
structure. The ten forms: a stack of wide chevron triangles; a perspective
trapezoid light shaft; horizontally stepping quarter-round slabs; nested
concave spires on a horizon with a reflection; an inverted fan of
trapezoids rising from a luminous base; a symmetric fan of capsules;
nested growing triangles on a shared baseline; triangles fanned from one
shared apex; a column of stacked tilted discs; and a totem of stacked
diamonds.
The name: a *lamella* is a thin plate or layer (the gills of a mushroom,
the leaves of a laminated glass stack). Every artwork here is a stack of
lamellae of light.

## Research notes (principles only)

The research covered how light, not pigment, builds these images. It
copies no artwork, composition, title or trade dress.

- **Light and Space (James Turrell, Robert Irwin, 1960s Southern
  California).** Light is treated as a material with volume and surface,
  not as a means of showing objects; perception itself is the medium.
  Turrell's projection and "wedge" pieces make a plane of light read as a
  solid, an opening or a flat wall depending on edge cues; Ganzfeld rooms
  remove edges entirely so colour becomes "volume colour". Engine
  principles: *the form exists only as light*, *edges define the solid*,
  *a featureless dark ground so the light carries all the depth*.
- **Dan Flavin.** Off-the-shelf fluorescent tubes; the work is the tube's
  glow and its spill onto the wall and floor, and colours mix in the air
  where spills overlap. Engine principles: *hard bright source line +
  soft spill*, *colours added in light where spills overlap* — the leading
  edge + exponential tail profile and the bloom/haze pass.
- **Olafur Eliasson.** Colour-filter glass, prisms and monofrequency light;
  layered translucent panes that produce new colours where they overlap,
  and installations that make the viewer aware of their own seeing.
  Engine principle: *stacked translucent panes whose overlaps create the
  brightest, newest colour*.
- **Carlos Cruz-Diez (Physichromie, Couleur Additive, Induction
  Chromatique).** Colour as an "event": thin juxtaposed strips create
  colours that are not physically painted (two lines of green and red make
  a yellow that seems to come toward the viewer), and the work changes
  with light and viewing position; the Physichromies combine additive,
  reflective and subtractive colour. Engine principles: *additive colour
  addition at edges*, *colour as a progression across a modulated
  structure*, *a dark band can appear where two colour planes meet* — the
  Eclipse dispersion's dark waist.
- **Julio Le Parc.** Light modulations and continual-light works: light
  sliced, reflected and stepped by repeated identical elements, producing
  rhythm from repetition with progressive change. Engine principle: *one
  module, repeated with progressive offset/scale and decaying intensity*.
- **Physical optics: dispersion and additive light.** A prism spreads
  white light into an ordered spectrum because refraction varies with
  wavelength; overlapping light adds (radiometrically linear), so the sum
  of several saturated beams trends to white. Thin-film/lamina stacks give
  successive reflections at each interface, each a little weaker — a
  decaying ladder of bright edges. Engine principles: *colour carried by
  position along an ordered ramp*, *accumulate in linear light*, *each
  successive lamina weaker*.
- **Mach bands / lateral inhibition.** The visual system exaggerates
  luminance steps, so a ramp that ends in a hard edge is seen as a bright
  ridge. Engine principle: *put the luminance peak exactly on the
  geometric edge with an anti-aliased cut, and let it decay away inside*.
- **Filmic tone mapping.** Additive accumulation exceeds display range.
  Clipping per channel gives flat, hue-broken highlights; a filmic curve
  (toe, linear mid, shoulder — e.g. the ACES fit) compresses highlights
  smoothly and per-channel compression desaturates very bright light
  toward white, the "path to white" of film and of the eye. Engine
  principle: *float accumulation, then a filmic shoulder* so dense overlaps
  bloom into incandescent white cores.
- **Risograph / analog print grain and dithering.** Fine stochastic grain
  breaks up 8-bit quantisation (no banding in long dark gradients) and
  gives the print a tactile, museum-paper surface. Engine principle:
  *seeded per-pixel grain + a low-frequency fibre cloud + triangular
  dither, scaled in short-edge units so it reads the same at every size*.

## Design

One coherent optical pipeline renders every form:

1. **Stepped-Form Generator.** 20 parametric forms (12 original + 8 added
   11 Dec 2026, see "Second wave" below) emit lamina descriptors in frame
   fractions (x in frame width, y in frame height). Each lamina is one of
   thirteen row-convex silhouettes (triangle, trapezoid, concave spire,
   quarter-round slab, capsule / rounded rectangle, ellipse, diamond,
   parabolic bowl, round-topped arch, sine ribbon, parallelogram fin,
   convex polygon) with an intensity weight. A per-form *light budget* normalises
   the summed weights so dense nests and sparse stacks expose alike.
2. **Edge-Weighted Spectral Shader.** Per lamina: a 256-entry luminance
   profile over its local axis — leading-edge peak(s) with exponential
   tails (`topA·e^(−v/topK) + botA·e^(−(1−v)/botK) + floor`, optional mid
   lobe); "chord" mode for ellipses, diamonds and rounded rectangles
   measures the axis per column between the shape's upper and lower
   boundary, so the glow follows the arc or chevron edge; an optional
   leading side edge on the left (Quarter Arch, S-Lamellae, Brise-Soleil,
   Rift Slabs) or the right (Rift Slabs; Stepped Ziggurat uses both); a slope-corrected hairline rim; and a
   horizon reflection (Horizon Spire). Colour = position on the spectral
   ramp from the lamina's local axis and/or global x/y.
3. **Analytic rasteriser.** Spans are evaluated at the top and bottom of
   each pixel row: exact vertical coverage for horizontal edges and a
   slope-aware horizontal coverage ramp for slanted/curved edges, so edges
   are razor-sharp and anti-aliased at 512 px and at 4K without
   supersampling.
4. **Additive accumulation buffer.** Float32 linear-light sums, in row
   strips of ≤ 1 M pixels (≤ 12 MB), never a full-frame float buffer. A
   360-px pass of the same geometry is blurred (3× box ≈ Gaussian) into a
   tight bloom (≈1.2% of the short edge) and a wide haze (≈7.5%); both are
   bilinearly added in the main pass.
5. **Filmic highlight shoulder.** ACES-fit curve per channel, then the
   result is *screened* over the tinted ground (so the ground colour is
   exact where there is no light, and light never darkens it), with a soft
   vignette.
6. **Analog print grain.** Seeded per-pixel triangular grain, strongest in
   the mid-tones; a smooth value-noise fibre cloud on a lattice of
   short-edge/520 cells; ±1 LSB triangular dither. Written to ImageData
   strips (≤ 4 MB each).

### Forms (weights)

| Form | id | w | Reference family / note |
|---|---|---|---|
| Chevron Stack | chevron | 10 | wide isosceles triangles stepping down; hot apex, crisp base bars (may invert) |
| Light Corridor | corridor | 9 | trapezoid shaft from a narrow ice-bright top edge to blazing stepped bases (may invert) |
| Quarter Arch | arch | 9 | D-shaped slabs stepping sideways; bright leading vertical edge, vertical spectral zones |
| Horizon Spire | spire | 9 | nested concave spires on a flat horizon, needle tip, faint reflection below |
| Rising Fan | fan | 8 | trapezoids sharing a luminous narrow base, fanning up to crisp top bars |
| Capsule Choir | capsule | 9 | symmetric fan of capsules stepping outward from a bright centre capsule |
| Pyramid Cascade | pyramid | 9 | tall triangles on one baseline, growing taller and fainter (may invert) |
| Radiant Cone | cone | 9 | triangles fanned from one incandescent apex, stepped glowing bases (may invert) |
| Disc Column | discs | 8 | stacked tilted ellipses, glowing upper arcs, colour across the cylinder |
| Rhombus Totem | totem | 8 | stacked diamonds with chevron apex ridges, colour down the axis |
| Twin Prism | twin | 6 | original: two cone fans meeting apex-to-apex; base bars step along the spectrum |
| Stepped Aperture | aperture | 4 | original: nested rounded rectangles receding off-centre like a lit aperture |
| Eclipse Rings | halo | 5 | second wave: eccentric luminous rings orbiting an incandescent node; arcs glow top and bottom |
| Light Vessel | vessel | 4 | second wave: nested parabolic cups under a bright focal pool; glowing lower arcs, colour by depth |
| Rift Slabs | rift | 4 | second wave: two opposed stacks of tall slabs split by a razor-thin rift of light; inner edges glow |
| Stepped Ziggurat | ziggurat | 4 | second wave: tiered setbacks on one base; crisp luminous ledges and silhouette edges |
| S-Lamellae | wave | 5 | second wave: stepped sinusoidal curtains with glowing crest edges, colour down the height |
| Cathedral Nave | nave | 4 | second wave: nested round-topped arches receding to a blazing doorway, floor reflection |
| Brise-Soleil | fins | 4 | second wave: diagonal sun-screen fins stepping across the frame, leading edges lit |
| Faceted Lens | lens | 4 | second wave: nested hexagons/octagons (optionally twisted) round a luminous faceted core |

Weights were rebalanced on 11 Dec 2026 when the eight second-wave forms
were added (original twelve: 7/6/6/6/5/6/6/6/5/5/4/4 = 66; new eight:
34). A given seed may therefore draw a different form than before; a
*forced* form (`forcePattern`, test harness) still renders byte-identically
to the 12-form engine — verified on 252 forced renders (12 forms × 7
ratios × 3 dispersions) against `main`.

### Second wave (11 Dec 2026, "Expand lamela")

Eight new forms, built on the same pipeline (same profile LUTs, rasteriser,
accumulation, bloom, shoulder and grain). Each is an architectural or
optical idea from the same light-art lineage, not a copy of any work:

- **Eclipse Rings** — orbital rings in "chord" mode with both arcs hot and
  almost no body, so every lamina reads as a ring; centres slide along one
  direction (eccentric orbit) towards a small incandescent node.
  Ellipses stretch along the long axis (up to 1.7×) so the rings span the
  long side in wide or tall frames.
- **Light Vessel** — parabolic segments (|x−cx| ≤ hw·√(1−t)) nested like
  a stack of glass bowls; chord mode puts the glow on the lower arc; a flat
  ellipse of light floats on the rim like a pool. Deeper in tall frames.
- **Rift Slabs** — two mirrored stacks of tall slabs stepping outwards;
  each slab's inner edge glows (new right-edge side glow on the left
  stack), split by a razor-thin luminous rift; colour runs down the height.
- **Stepped Ziggurat** — tiers share a base line; the half-width shrinks
  as the top rises; crisp top ledges plus faint silhouette edges on both
  sides; colour runs from the summit down.
- **S-Lamellae** — sine-ribbon curtains (x = c + A·sin(2πfy + φ)) stepping
  across the frame with a phase shift per ribbon; the leading edge is the
  hot crest.
- **Cathedral Nave** — round-topped arches (semicircular head, radius =
  half-width, clamped to the height) nested on one floor line; glow on the
  arch head and the base, edges carry the colour gradient; the innermost
  doorway blazes; a fading reflection sits under the floor line.
- **Brise-Soleil** — parallelogram fins slanted in one direction, stepping
  diagonally (staggered ends), lit on the leading edge; colour runs across
  the frame. Rotates 90° in tall frames (W/H < 0.75).
- **Faceted Lens** — nested regular hexagons or octagons (generic convex
  polygon span), optionally twisting a little per layer, around a luminous
  core; stretched along the long axis.

A **coverage guard** was added for all forms: when the 360-px light pass
finds a palette stop that emitted no light (a narrow band falling between
lit edges), every lamina's body glow is lifted in small steps (up to 3)
and the pass re-run. Renders that already light every stop are untouched,
which is why forced output of the original forms is unchanged.

### Palette roles (Dispersion trait)

Every palette colour is a stop of the spectral ramp, interpolated in
OKLab. Order by Dispersion (Prism 45 / Thermal 30 / Eclipse 25):

- **Prism** — chromatic colours in hue order, starting after the largest
  hue gap, warm/light end first ("hot"); light neutrals at the hot end,
  dark neutrals at the cold end.
- **Thermal** — by luminance, brightest hot.
- **Eclipse** — brightest at one end, second brightest at the other,
  darkest in the waist (dark band inside every lamina).

Each stop becomes an emitter of the same chromaticity: saturated colours
are lifted toward full intensity, neutrals keep their level (greys are
lifted to a dim glow, pure black stays dark). The ramp ends land on the
leading edges, so a dim end stop walks up to two places inward. Dark stops
own narrower bands of the ramp than luminous ones (every stop keeps a
band). If the brightest emitter is dim the whole ramp is normalised up.
Ground = the darkest palette colour's hue, OKLab L 0.115–0.155, chroma
≤ 0.045. Grain, bloom and tone mapping are the documented post effects.

### Traits (exactly 4)

Form (20, weights above) · Palette · Dispersion (Prism / Thermal /
Eclipse) · Laminae (number of laminae actually drawn, 6–14).

### Aspect ratios and full-canvas rule

The ground (tint + vignette + haze + grain) is written to every pixel of
every ratio. The sculpture is composed in frame fractions, so it widens
and heightens with the frame and fills ~70–90% of the long axis. Disc
Column and Rhombus Totem rotate 90° in wide frames (W/H > 1.3) and Quarter
Arch rotates in tall frames (W/H < 0.72), so stacks run along the long
axis. Pyramid Cascade widens in wide and tall frames. Second-wave forms:
Brise-Soleil rotates in tall frames (W/H < 0.75); Eclipse Rings and
Faceted Lens stretch along the long axis; Light Vessel deepens in tall
frames; the rest are composed in frame fractions and span the long side.
The checker holds the eight new forms to ≥ 65% of the longer side.

### Determinism and performance

All randomness is drawn from the seeded rng before rendering; geometry
is in frame fractions, so preview, display and 4K export are the same
picture (verified, see INVENTORY.md). Only the grain is per-pixel (it
is fine texture by design). 4K renders take about 0.6–2.3 s in headless
Chrome.

## Verification (11 Dec 2026, headless Chrome, real shell)

`node tools/lamella-check.js` (needs `puppeteer-core` + system Chrome):

- All 29 engines register and generate through the Generate button; 0 page
  or console errors (favicon 404 ignored).
- LAMELLA × all 292 palettes × 7 ratios (1:1, 16:9, 9:16, 4:3, 3:4, 7:5,
  5:7) at 320 px long edge = 2,044 renders: 0 failures. Every render fully
  opaque (no unpainted pixel), grain on all four edge lines, pixel-identical
  on a second render of the same seed, 4 traits, coloursUsed = all palette
  colours, every palette colour's ramp stop emitted light; 2,044 unique
  pixel hashes. Lit-sculpture bounding box on its larger axis: min 68%,
  median 84% of the frame.
- Same seed at 256 px vs 2048 px downscaled: mean |Δ| 1.7–2.4 / 255
  (grain only) — the same picture at every size.
- 4K render time per form (1:1 / 16:9 / 9:16): 1.08–2.31 s / 0.62–0.83 s /
  0.63–0.84 s.
- Shell export: single 4K PNG 1.3–2.4 s including PNG encode; 6-item 4K
  batch ZIP CRC-valid with 6-row traits.json/csv (4 traits each);
  "One per palette" full set on Premier League (20) at 9:16: 20/20,
  20 unique palettes, ZIP CRC-valid.

Known limitation: the per-pixel grain makes 4K PNGs large (≈16–18 MB at
4096×2304, ≈28–31 MB at 4096×4096; RETINAL is 1–3 MB, Gradient Morphism
≈7–10 MB). In one headless session the full-set ZIP failed with a browser
"file could not be read" blob error after ~0.5 GB of earlier exports in
the same tab (the box's /dev/shm is 1 GB); run on its own it passed.
Very large LAMELLA batches may need splitting.
