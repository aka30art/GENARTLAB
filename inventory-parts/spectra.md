# SPECTRA (`spectra`) — refractive chromatic-optics engine

Rebuilt from scratch 11 Dec 2026 (module `js/engines/spectra.js`, display
name "SPECTRA", same id so saved state/batches keep working). The user's
review: "SPECTRA feels like it's not complete code judge by outputs ->
either come up with sophisticated gallery museum Level upgrade or remove".

## Why the old engine was replaced (diagnosis of 6 test seeds)

The previous SPECTRA was the extracted QUZENU Bauhaus card engine with its
own palette generator switched off. With universal palettes it drew 10–23
small flat motifs (diamonds, dots, squares) floating in a large empty
ground, plus stray construction hairlines that started and stopped
arbitrarily; on non-square ratios most of the frame was empty. Nothing in
it was spectral or optical, so the name promised something the outputs
never delivered. Upgrade was chosen over removal because a genuinely
optical, chromatic engine fills a gap no other engine covers (see
"Distinctness").

## Research (principles only — nothing copied)

- **Carlos Cruz-Diez, *Physichromie* / *Induction chromatique*** — thin
  vertical fins standing off a ground; fins and ground carry different
  colour fields, so colour appears to change along every fin and new
  "virtual" colours are induced where fine stripes of two colours sit
  side by side.
- **Yaacov Agam, agamographs / lenticular reliefs** — two-faced ribs show
  one image to the left face and another to the right face; the piece is
  two compositions interleaved by geometry.
- **Reeded / fluted glass and glass block (architectural glazing)** — each
  convex flute is a cylindrical lens: it inverts and compresses the strip
  of scene behind it, so a bold composition becomes a rhythm of mirrored
  slivers; flutes meet at a dark groove and carry a specular streak.
- **Fresnel lenses** — a lens collapsed into concentric ring facets; each
  ring refracts radially, giving concentric repeats of the scene.
- **Dispersion** — glass refracts short wavelengths more (Abbe number:
  crown glass ≈ 60, flint ≈ 36, dense flint ≈ 25). Wherever a colour
  boundary is refracted, R/G/B land at slightly different places and the
  edge splits into a thin spectral fringe; flat colour is unaffected.

## Pipeline (one renderer, per pixel, ≤ 8 MB row strips)

1. **Scene** — 5 hard-edge compositions (Solstice, Target, Diagonal Bands,
   Arches, Colour Fields) from analytic signed-distance layers (discs,
   half-planes, rings, band fields, bars), each using all 5 palette
   colours. Edges are box-filtered with a footprint-aware coverage, so
   they stay razor-sharp at every size — including where the optic
   compresses the scene (footprint × magnification).
2. **Optic** — the ray through each pixel is bent back into the scene:
   - Fluted Glass [fluted]: vertical / horizontal / 45° flutes, local
     inversion + compression M 1.8–3.4, flute drift, specular streak,
     anti-aliased groove shadow.
   - Fresnel Lens [fresnel]: concentric ring facets, radial refraction with
     global minification.
   - Glass Block [block]: square pillowed blocks, 2-D inversion, lit and
     shadowed bevel rims, glint, anti-aliased grout in the ground colour.
   - Prism Ribs [prism]: two-faced ribs; the left face shows scene A, the
     right face (shaded) scene B; ridge highlight and valley shadow.
   - Physichromie [physichromie]: 36–68 thin fins (analytic periodic box
     coverage) carrying scene B over a colour-field ground (scene A), with
     a fin side-wall shadow.
3. **Pane** — Full Pane / Arch Window / Column / Disc: the optic covers the
   canvas or sits in the composition as a window (centred on the scene's
   focal motif so raw and refracted colour sit side by side) with a fine
   anti-aliased frame line.
4. **Dispersion (Glass trait)** — Crown 0.07 / Flint 0.16 / Dense Flint
   0.28: per-channel sample offsets ∝ local lens slope; only evaluated
   near an edge, so flat areas cost one scene sample.
5. **Composition search** — each candidate (optic + scenes + pane) is
   probed on a coarse 72-column grid with the real pixel shader at a
   fixed 400-px footprint (size-independent: preview and 4K pick the same
   candidate); the first candidate in which all palette colours are
   visibly transmitted is kept (≤ 12, normally the first).
6. **Finish** — seeded triangular dither ±1.5/255 against banding.

Every pixel is computed, so the canvas is painted edge to edge at every
aspect ratio. Composition units are the short side, centred.

## Palette roles

Ground = darkest (60%) or lightest (40%) colour; the other 4 are shuffled
into scene roles; scene B (prism / physichromie) uses a permutation of the
same roles. Flat regions are the exact palette colours; specular
highlights, shading and spectral fringes are the only derived tones.

## Traits (exactly 4, real)

Optic (+ pane when not full) · Palette · Glass (Crown 35 / Flint 40 /
Dense Flint 25) · Scene (A / B for two-scene optics). Optic weights:
Fluted 30, Physichromie 20, Glass Block 18, Fresnel 16, Prism Ribs 16.

## Distinctness

- LAMELLA: additive light (stepped translucent emitters summed as linear
  light on a dark grained ground). SPECTRA emits nothing — it is a
  transmission engine: flat opaque colour composition seen through
  refracting glass.
- RETINAL: black-and-white op-art phase fields warped in pattern space.
  SPECTRA's distortion is physical refraction of a colour composition,
  with lens shading and wavelength-dependent dispersion.

## Verification (11 Dec 2026)

See README "SPECTRA, TENSIONWORK, SELFSCRIPT rebuild". `tools/trio-check.js`
sweeps 292 palettes × 7 ratios at the shell's 512-px preview size.

### 12-family minimum upgrade — batch 6 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Water Ripple [ripple] — 2-3 interfering circular wave trains refract the scene like a water surface, with crest highlights and trough shading
- Lenticular Flip [lenticular] — a fine lenticular sheet whose lenslets show scene A or scene B depending on viewing phase, so the picture flips in stepped bands
- Fly's Eye [compound] — a hexagonal micro-lens array; every lenslet inverts and compresses its patch of the scene, with a glint and rim shadow
- Kaleidoscope [kaleido] — 6-12-fold mirror wedges about a centre, chromatic seams where the mirrors meet (full pane or disc window)
- Sunburst Flutes [radial] — fluted glass with ribs radiating from a centre, a clear oculus at the hub
- Wave Reeds [wavereed] — reeded glass whose ribs undulate sinusoidally, so every colour edge ripples through the flutes
- Pyramid Prisms [pyramid] — a grid of four-faced pyramid prisms; each facet deflects the scene by a constant vector with strong dispersion and facet shading

The 5 original optics are unchanged and byte-identical when forced.
