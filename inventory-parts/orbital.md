# ORBITAL — celestial-mechanics plate engine (v2, 12 Dec 2026)

File: `js/engines/orbital.js` · Registered id `orbital`, name `ORBITAL` · `supportsExternalPalette: true`.

## Concept

v1 was flat concentric rings and engraved discs. v2 is an antique orrery x Swiss astronomical
plate x deep-space chart. Every scene is a true 3D Keplerian system (eccentricity, argument of
periapsis, inclination, ascending node, mean-anomaly phase) projected with a tilt, so orbits are real
tilted ellipses: bold periapsis arc, dashed apoapsis track, mean-anomaly phase ticks, apsidal line,
apsis diamonds and ascending/descending-node triangles.

**Bodies** are shaded spheres lit from the system's star: crisp terminator (crescent or gibbous),
atmospheric limb glow, engraved hatching parallel to the terminator on the shadow side, banded gas giants
(with spots), cratered rocky worlds, polar-capped ice worlds, moons on tilted orbit ellipses, and
Saturnian rings with back / planet / front occlusion, Cassini-style gaps and a cast shadow on the globe.
**Stars** have Corona rays, Diffraction spikes or engraved Halo Rings (the Eclipse family has a full corona).
**Chart furniture**: nebular wash, celestial graticule (parallels + meridians), magnitude-classed star
field, grain, chart frame with edge ticks and corner registration marks, and a solid 5-swatch colour-register bar.
Everything is painted edge to edge at every aspect ratio.

## Families (6, uniform pool)

| Family | forcePattern id | What it draws |
|---|---|---|
| Orrery | `orrery` | 6-7 tilted ellipses, ringed giants, moons, clustered asteroid belt, Hohmann transfer arc, degree dial |
| Binary Waltz | `binary` | Twin stars, figure-eight lemniscate, circumbinary orbits and planets, circumstellar planets |
| Eclipse Alignment | `eclipse` | Syzygy: dark occulter over the star with full corona, planets placed on the alignment line |
| Resonance Web | `resonance` | Period-locked planets (a ~ T^(2/3)) joined by spirograph resonance chords, Lagrange L1-L5 markers, Hill contour |
| Comet & Belt | `comet` | Eccentric comet (e=0.84) with ion + dust tails crossing a clustered asteroid belt |
| Tilted Observatory | `observatory` | Steeply inclined ecliptic graticule, inclined orbits, vertical drop-lines to the plane, polar axis |

## Traits (exactly 4, all real)

- **Family** — family name.
- **Palette** — palette name.
- **Optics** — star optics (Corona / Diffraction / Halo Rings / Eclipse Corona) + `Deep Space` (dark ground) or `Plate` (light ground, dark ink).
- **Bodies** — stars + planets + moons + comet nuclei actually drawn (3-20).

## Palette roles

Darkest = void, lightest = paper, most saturated middle = accent, other two middles = secondaries.
Deep Space: ground = void, ink = paper. Plate: ground = paper, ink = void. All five colours also appear as solid
swatches in the register bar, so every palette colour is always present.

## Verification

`NODE_PATH=<dir with puppeteer-core> node tools/orbital-check.js --sheet sheet.png`: all 26 engines generate with no
page errors; 6 families x 7 ratios x 3 palettes + 200 random renders: 0 unpainted pixels, 4 traits, exact determinism,
all 5 palette colours present; 4K renders 0.2-0.5 s.
