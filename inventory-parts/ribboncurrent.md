# RIBBONCURRENT (`ribboncurrent`) — original dense flow-ribbon packing engine

Module: `js/engines/ribboncurrent.js`, display name "RIBBONCURRENT". An
original in-house engine: hundreds of thick, flat, hard-edged ribbons
packed into a seeded analytic flow field (layered sin/cos terms). Each
ribbon walks the field in both directions from its seed, changes colour
in substantial segments along its length, and stops before entering a
spatial-grid cell owned by another ribbon, so ribbons run alongside one
another in dense currents separated by narrow ground-coloured channels
— minimal overlap by construction. Occasional hero ribbons are wider,
ribbon ends taper slightly, a seeded quiet-zone ellipse sometimes
interrupts the packing (density hierarchy / negative space). (The old
seeded inset ground margin was removed 11 Dec 2026 — every render now
runs edge to edge.)

Layered complexity (6 Dec 2026, from the user's Fidenza-style
references, local only, not pushed): a fine dashed flow-field
background (~2,059 tiny dashes per render, following the same field
curves, ribbon colours at low alpha 0.30–0.46); a thin-ribbon
underlayer packed at ~0.38x main width under the main ribbons; hero
ribbons widened to ~1.8–2.4x main width. Measured: 6 distinct
line-width tiers per render. Flat colour only: no gradients, no
grain; dashes use palette colours at low alpha.

## Current families (weighted pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Drift** (`drift`, ~62%) — ribbons follow the analytic field.
2. **Snap** (`snap`, ~17%) — field angle quantised to seeded π/8 or
   π/6 steps; butt ribbon ends.
3. **Spiral** (`spiral`, ~6%, rare) — field curls around a seeded
   centre with a seeded inward pitch and direction.
4. **Still** (`still`, ~15%) — turbulence scaled to 12%, long
   near-straight currents.

Scale states (seeded, weighted): Micro (~8%, rare), Fine (~27%),
Chunky (~50%, common), Monumental (~15%, rare) — ribbon width roughly
1.3–2.0% / 2.3–3.8% / 4.5–7.5% / 8.5–13% of the short edge.
Per-ribbon width tiers multiply that base: thin layer ~0.38x, main
0.82–1.16x, hero 1.8–2.4x.
Turbulence is continuous and drives field amplitude (and spiral
waviness). Continuous seeded variation also covers base angle, field
phases/frequencies, margin, quiet zone, seed jitter and order, ribbon
widths, segment lengths and colour weights, so the same family rarely
repeats.

## Palette roles

No hardcoded colours. Ground is chosen by relative luminance: the
darkest colour when the palette has a genuinely dark colour
(luminance < 0.25), otherwise the lightest colour as a paper ground
when genuinely light (> 0.60), otherwise the darkest. The other four
colours feed a shuffled weighted colour bag whose first eight tokens
contain each ribbon colour twice, so every ribbon colour appears in
substantial segments in every render — an integrated guarantee, not
token marks (worst measured share 7.2% of total ribbon area over 720
forced runs). Later bag tokens follow seeded probabilistic weights,
plus a few ground-coloured tokens that cut occasional negative breaks
into ribbons. All five palette colours are visibly used in every
family: the ground as fill/channels, the four ribbon colours as
segments.

## Aspect handling

Ribbon width, gap, seed spacing and step derive from the short edge;
seed-grid counts adapt per axis, so 1:1, 16:9, 9:16, 4:3, 3:4, 7:5
and 5:7 all fill their frame with the same ribbon scale — nothing is
stretched or cropped from a square composition. Counts are normalised,
never pixel-scaled: a step budget caps total path steps, keeping draw
ops bounded at any output size (max 7,435 ops / 5,077 line segments in
testing, well under ~20k).

## Traits (exactly 4, real)

Current (family name), Palette, Packing (Packed/Layered — added
11 Dec 2026), Scale / Turbulence (e.g. "Chunky / 42%": the scale state
plus effective turbulence, so Still reports low values). Scale and
Turbulence were two separate traits before 11 Dec 2026; they were
merged into one slot so the shell's fixed 4-trait budget could carry
Packing without dropping either value.

## Originality

RIBBONCURRENT is an original system designed for GENARTLAB. From
general generative-art research (the flow-field / ribbon-packing
family of work associated with Tyler Hobbs' Fidenza) it takes only
principles: a flow field, thick non-overlapping curved ribbons,
probabilistic colour, scale/turbulence variation and rare
spiral/uniform states. No algorithm, artwork, name, palette or
parameter set from any existing collection is copied; the field
equations, grid packing, colour bag, families and traits are this
engine's own.

## Verification

Stub-canvas Node harness (no visual/browser render check): every
family forced × 3 palettes (dark-ground, light/paper-ground and
mid-tone) × 3 ratios (512×512, 512×288, 288×512) × 2 seeds, each
rendered twice plus a different-seed run — plus 400 unforced renders
per engine and all 7 ratios smoke-tested per family. Combined with
TENSIONWORK: 488 counted runs, 0 failures: same seed reproduces
identical op-log hash, different seeds differ, every palette colour
recorded in fill/stroke styles in every run (including all 400
unforced), exactly 4 traits, `coloursUsed` equals the palette.
Unforced distribution over 400: Drift 247, Snap 69, Still 57, Spiral
27. Scale distribution over 200: Chunky 98, Fine 54, Monumental 32,
Micro 16. `node --check` passes; no `Math.random`, DOM, offscreen
canvas, `ImageData` or gradients in the file. Not verified:
real-browser pixel rendering / visual check that each family reads as
intended. Integration (script tag, README/INVENTORY rows) is left to
the parent.

## Packing trait + craft polish (11 Dec 2026)

User review: "ribbon current is amazing but needs little bit of touch —
add random non overlap trait for ribbons?" Everything that made it work
(the field equations, the four Currents, the Scale states, the colour
bag with its 5-colour guarantee, hero ribbons, quiet zone, dashed flow
ground) is preserved. New:

**Packing trait** (seeded, ~48% Packed / ~52% Layered; 981 / 1,063 over
the 2,044-render sweep):

- **Layered** — the original interwoven look: a thin underlayer
  (~0.38x) and the main/hero layer are packed independently on a coarse
  cell grid, so layers cross and stack over the dashed flow ground.
- **Packed** — genuine collision-free packing (Fidenza-style). Every
  ribbon is a chain of discs (centre + radius = half its width) sampled
  every ~0.5 radii along the field. All placed discs live in one shared
  spatial hash (cell ≈ 0.7x base width). A new disc is accepted only if
  its distance to every disc of every other ribbon — and to its own
  ribbon's discs more than one body-width back along the path — is at
  least r1 + r2 + a seeded channel margin (≥ 0.28% of the short edge,
  0.07–0.17x base width). Ribbons are laid largest first in four width
  tiers — hero (1.55–2.25x; 1.3–1.7x at Monumental), main (0.78–1.18x),
  thin (0.34–0.48x), hairline fillers (0.15–0.22x, most seeds; off at
  Micro) — from shuffled jittered seed grids that get denser per tier,
  each growing both ways along the field until the next disc would
  collide, enter the quiet zone, or leave the canvas (ribbons run off
  the edges; the off-edge stretch is checked too). Attempts shorter than
  6–8 body widths are rolled back out of the hash so the space goes to
  smaller tiers. A curvature guard ends a ribbon where the field bends
  tighter than ~1.2 body radii (spiral eyes, saddles) so it never folds
  onto itself; Snap's quantised corners are exempt.
- Packed drawing: each colour chunk is stroked with butt caps and
  overlaps one step into the next chunk (drawn over it), so colour
  breaks are crisp and square to the flow with no wedge gaps on bends;
  the true ends get round caps (square in Snap); chunks are measured in
  body widths so colour rhythm scales with each tier. Ribbons never
  start or end on a ground-coloured break. The dashed flow texture is
  drawn only in open channels clear of every ribbon.

**Polish (both modes)**: inset ground margin removed (full canvas every
render); no width step on end chunks; Layered drops ribbons shorter than
~2.4 body widths (they read as blobs); Packed step budget 30k path steps,
normalised to the short edge, so 4K costs the same as preview.

**Verification (11 Dec 2026, headless Chrome, real shell;
`tools/ribbon-strata-check.js`)**: 29 engines register and Generate with
0 failures; shell shows 4 traits incl. Packing and "colours used 5/5".
2,044 RIBBONCURRENT renders (all 292 palettes × 7 ratios, 360 px): 0
exceptions, 0 unpainted pixels, every palette colour present as an
exact pixel in every render, exactly 4 traits. Independent brute-force
clearance audit of all 981 Packed renders (every drawn polyline
resampled at 0.25x width): 0 overlaps, minimum edge-to-edge gap between
different ribbons +0.42 px at 360 px. Same seed reproduces
pixel-identically. 4K render 0.09–0.17 s. Contact sheet (both modes,
all 7 ratios): `/workspace/ribboncurrent-contact-sheet.png` on the
build box.

### 12-family minimum upgrade — batch 7 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Vortex Pair [vortexpair] — two counter-rotating soft-core point vortices with a jet between them
- Dipole [dipole] — field lines of a +/- pole pair arcing from one pole to the other
- Radiant Burst [burst] — rays from a seeded sun with a tangential ripple
- Saddle [saddle] — hyperbolic stagnation flow: in along one axis, out along the other
- Meander [meander] — parallel sine currents whose crests drift across the stream
- Convection Cells [cells] — Rayleigh-Bénard rolls: a tiling of counter-rotating cells
- Chevron Shear [chevron] — alternating bands lean ±θ into herringbone shear
- Confluence [confluence] — two currents converge on a sinuous centre seam

The 4 original currents are unchanged and byte-identical when forced.
