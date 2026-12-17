# SPHERA (`sphera`): op-art tangent sphere grid (17 Dec 2026)

File: `js/engines/sphera.js` · Registered id `sphera`, name `SPHERA` · Original engine, no source file.

## Concept
Built from the user's reference image (sent with no text): a print/poster grid of tangent
spheres on a dark ground, four-point star gaps between them, each sphere built from offset
concentric crescent arcs in a chromatic sequence (red-orange-yellow-white in the reference)
so the disc glows like a lit 3D ball, a stack of white lens "eyes" along the light axis, a
coloured crescent rim, half-discs cropped by the frame, and the highlight direction waving
through the field — top rows lit from below, middle rows from the side, bottom rows from
above. Original system, visual language only — nothing traced or copied.

Construction: every sphere is a stack of filled circles internally tangent at the highlight
pole (radius shrinks exactly as fast as the centre walks toward the light), so the chromatic
bands are thick crescents on the shadow side and converge to nothing at the highlight pole,
ending in a large pale core that nearly touches the rim. A stack of lens eyes in the core
colour sits along the axis on the shadow side of the core, with the arc boundaries redrawn
over them so the lenses are separated by the chromatic bands. The rim is a full disc in the
most saturated mid colour, shifted shadow-ward so it shows as a crescent; each sphere is
clipped to its own circle. The light direction is a smooth seeded field over the grid
(wave, radial, vortex, checker...), never random per disc. Rare Inverted state (~5%): light
ground, sequence reversed, dark core. Printer's colour key bottom-right, ±2 mono grain.

Distinct from RETINAL (one continuous domain-warped scalar field, no discrete objects),
GENESIS (flat pattern field re-coloured inside one disc), SPECTRA (scene refracted through
a modelled optic), VELUM (translucent gradient veils), RONDA (flat Bauhaus disc posters,
no 3D shading), ORBITAL (celestial plates; spheres are individual planets) and LUNAR GRID
(flat eclipse discs, one crescent each). SPHERA is a field of identical tangent spheres
whose only variation is the light field rolling through them.

## Geometry: full canvas
Always fills the whole canvas (user rule, 15 Dec 2026): grid extends past all four edges at
every aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7), edge spheres cropped by the
frame, slight disc overlap (gap factor ~1.03) and limited grid phase so no edge band is
left as bare ground, uniform scale from the short edge, circles true, nothing stretched.

Palette roles: darkest colour = star-gap ground, three mids ordered by luminance = the
chromatic arc sequence (pure colours snapped in as whole bands, mixes between), lightest =
glowing core and lens eyes, most saturated mid = crescent rim. All five colours appear in
the artwork itself, on muted A30 OG and neon/sports palettes alike.

## Families (12)
| Family [id] | Layout / light field |
|---|---|
| Wave Field [wave-field] | Square tangent grid, light angle waves by row (reference-like) |
| Radial Sun [radial-sun] | Light points radially out or in from centre |
| Diagonal Drift [diagonal-drift] | Light angle drifts along the diagonal, slight grid rotation |
| Hex Pack [hex-pack] | Hexagonal offset rows, light waves by column |
| Offset Rows [offset-rows] | Brick-offset rows, light flips per row |
| Giant Orbs [giant-orbs] | Few huge spheres, 11–13 arcs, cropped hard by frame |
| Dense Field [dense-field] | Many small spheres, 6–8 arcs |
| Checker Poles [checker-poles] | Light flips 180° checkerboard-fashion |
| Vortex [vortex] | Light tangent around centre, swirling field |
| Eclipse Rim [eclipse-rim] | Thick crescent rim, chunky 5–7 arcs, radial-in light |
| Twin Axis [twin-axis] | Light mirrored across the vertical centre line |
| Breathing Scale [breathing-scale] | Sphere radius swells/shrinks in a smooth field, diagonal wave light |

## Traits (4)
Family · Palette · Light (field + base angle, rare `· Inverted`) · Spheres (real counted
spheres drawn + arc layers, e.g. `64 Spheres · 11 Arcs`).

## Verification
`tools/sphera-check.js` (headless Chrome, real page): 51 engines / 661 families / 18 sets /
428 palettes, 0 page errors, all 51 engines generate through the shell; SPHERA 504 matrix
renders (12 families × 3 palettes — A30 OG, A30 VIB, NHL — × 7 ratios × 2 seeds) painted,
deterministic, seeds differ, all 5 colours in pixels, exactly 4 traits, forcePattern
honoured, edge coverage (non-modal % in outer 2% band) worst 11.8% / median min-edge 48%
against the 4% pass line; 1,000-seed distribution family min/max 74/95, Inverted ~4.5% of
sample; 4K timing 359–583 ms; dedupe simulation 1,000,000 specs / 0 duplicates. Contact
sheet (12 families + RETINAL/RONDA/LUNAR GRID/ORBITAL comparison row) and singles (A30 OG,
A30 VIB, NHL, F1) read visually against the reference over four iterations (band wash-out,
lens-eye shape, eye spill clipped, edge coverage). `node --check` clean; seeded rng only,
no `Math.random`; bounded ops, no offscreens, no full-frame ImageData. Not pushed at time
of writing — push needs the user's explicit go-ahead.
