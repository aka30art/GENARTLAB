# ORBITAL — engraved-planet system engine

File: `js/engines/orbital.js` · Registered id `orbital`, name `ORBITAL` ·
`supportsExternalPalette: true`.

## Concept

A dark ground is ruled by many fine concentric orbit rings whose centre
sits off-frame, so the rings sweep across the canvas as great arcs. On the
rings sit the bodies: one large hero planet and several small moons, all
engraved — a light fill crossed by fine horizontal latitude lines that
crowd towards the poles, with a curved terminator shadow (its own faint
engraved lines) on one side — and one hero planet in the accent colour,
textured with seeded dark blotches and a fine diagonal hatch clipped
inside the disc. Moons sit on ring radii, so they read as bodies in orbit.
The reference's composition is kept: big engraved planet, one big textured
red planet, small moons, dark ground, rings centred off-frame towards a
corner.

## Families (4, uniform pool)

| Family | forcePattern id | What it draws |
|---|---|---|
| Corner | `corner` | Ring centre just outside a seeded corner (0.02–0.18 short edges) |
| Edge | `edge` | Ring centre just beyond a seeded long edge |
| Deep | `deep` | Ring centre far off-frame (0.45–0.85 short edges); rings read almost as parallel lines, wide spacing |
| Close | `close` | Ring centre barely off-frame; tight dense rings (spacing ~1/95–1/120 of short edge) |

## Traits (exactly 4, all real)

- **Pattern** — family name.
- **Palette** — palette name.
- **Rings** — rings actually drawn (130–243 depending on family/ratio;
  capped at 300).
- **Bodies** — planets + moons actually drawn (5–7: hero + accent + 3–5 moons).

## Palette roles

Darkest colour = ground. Lightest colour draws the rings and the hero
planet / light moons. The most saturated of the three middle colours =
accent for the textured hero planet. The other two middle colours colour
a seeded subset of the rings (every 9th ring, two residues) plus two of
the moons, and appear as speckles in the textured planet, so all 5
palette colours are visibly used in every render while the reference's
dark-ground / light-ring / one-accent-planet look stays dominant.

## Aspect handling

Every distance is a fraction of the short edge, so rings stay true
circles and planets stay true discs at every ratio; the ring centre,
ring extent (out to the farthest corner) and body placement all adapt to
W and H, so landscape and portrait both fill the frame with no stretching
or cropping. Bodies are placed by rejection sampling (no overlaps,
minimum distance from the ring centre, moons snapped to ring radii).
Draw ops stay in the low thousands even at 4096 px (worst case measured:
2,554 ops at 4096 × 2304).

## Verification

- `node --check js/engines/orbital.js` — passed.
- Stub-canvas harness (`/tmp/lunar-orbital-harness.js`, throwaway): every
  family forced × 3 palettes (NHL Toronto Maple Leafs, Abyssal Kelp
  Cathedral, Candy Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) ×
  2 seeds, each rendered twice plus a different-seed render — non-blank,
  same seed reproduces identical op-log hash, different seeds differ,
  all 5 palette colours recorded, exactly 4 traits. 4K op counts bounded
  (2,339–2,554 ops). 1,000-seed distribution sweep across all 282 palettes
  (cycled): Corner 235 / Edge 253 / Deep 243 / Close 269, 0 colour misses.
- 7-ratio sweep (`/tmp/ratio7-png-check.js`, throwaway): every family ×
  3 palettes × all 7 ratios × 2 seeds — 1,344 checks, 0 failures.
- Real PNG renders with node-canvas, read back visually: Corner with a
  reference-like palette reads as the reference at thumbnail size
  (sweeping rings, big engraved planet with terminator, textured red
  planet with blotches + hatch, small moons on rings); Deep (Toronto,
  1:1), Close (Kelp, 16:9) and Edge (Bubblegum, 9:16) hold the same
  language in other palettes/ratios. Pixel checks on 6 PNGs: all 5
  palette colours present in actual pixels, non-blank, same-seed PNG
  byte-identical, different seeds differ. True 4096 × 2304 PNG renders
  (3.69 MB).
- Two real bugs found and fixed in verification: (1) the ring count was
  capped at 160, which truncated the ring field short of the far corner
  whenever the centre was far away — the Close family left ~40% of a
  16:9 frame as empty dark ground; cap raised to 300 (243 rings in the
  re-render, frame fully covered); (2) the terminator shadow covered
  half the hero planet with near-invisible lines — the shadow disc is
  now shifted further left so the shadow is a ~30% crescent at the
  equator tapering to nothing at the poles, and the faint shadow-side
  lines were raised to alpha 0.5 so they read.
