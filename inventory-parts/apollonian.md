# APOLLONIAN — exact tangency circle packing

Engine file: `js/engines/apollonian.js` (registered as `GenesisEngines['apollonian']`).
Designed 6 Dec 2026 from the GART study §7 proposal 2 ("Orbital Packing /
Apollonian Gasket", Descartes & Elisabeth, 1643).

## Concept

Start from a valid mutually-tangent seed configuration and fill every
curvilinear triangular gap with the exact kissing circle, generation
after generation, down to a minimum radius (0.4% of the short edge) or
a cap of 600 circles. Every circle is computed from Descartes' theorem,
never placed approximately:

- Curvatures (k = 1/r, negative for an enclosing circle):
  `k4 = k1 + k2 + k3 ± 2·sqrt(k1·k2 + k2·k3 + k3·k1)`
- Centres, from the complex Descartes formula (same sign in both):
  `z4 = (k1·z1 + k2·z2 + k3·z3 ± 2·sqrt(k1·k2·z1·z2 + k2·k3·z2·z3 + k3·k1·z3·z1)) / k4`

Both sign branches are computed per gap and each candidate is accepted
only if it fits inside the bounding region and overlaps no existing
circle (tangency within epsilon is allowed); the rejected branch is the
outer Soddy circle or a circle that already exists. A gap bounded by a
straight baseline instead of a third circle (Ford Row) uses the exact
Ford-circle rule `1/sqrt(r4) = 1/sqrt(r1) + 1/sqrt(r2)`. Gaps are
processed from a deduped queue: filling gap (a, b, c) with d creates the
three sub-gaps (a, b, d), (b, c, d), (c, a, d).

## Families (4, uniform pool; forcePattern ids)

| Family | ID | Seed |
|---|---|---|
| Gasket | `gasket` | Bounding circle + two half-radius circles tangent to it and each other; upper/lower lobes filled |
| Orbital | `orbital` | Centre circle + ring of 5–7 mutually tangent circles around it; only the inner gaps (centre + two ring circles) are filled; the bounding ring is a frame 10% beyond the ring, deliberately NOT tangent and not a gap member |
| Ford Row | `ford` | Row of 5–6 tangent circles sitting on a baseline (radii scaled to span ~80% of the width), gaps filled above |
| Steiner Ring | `steiner` | Chain of 5–7 tangent circles between two concentric circles, each tangent to both and to its neighbours; gaps filled |

Note on Orbital vs Steiner Ring: a ring of circles tangent to a centre
circle and to a tangent bounding ring is mathematically exactly a
Steiner chain (same radii, same centres) — the first build produced
identical packings for both families, which a probe confirmed. Orbital
was therefore changed so its bounding ring is a non-tangent frame and
only the inner gaps are filled; that is what makes the two families
different pictures (filled star gaps inside, clean crescents of ground
outside, vs the fully packed annulus).

## Traits (exactly 4, real)

- **Generation** — family name
- **Palette** — palette name
- **Depth** — max generation reached (integer; typically 3–10)
- **Balance** — % of the bounding area covered by drawn circles.
  Ring families use the bounding-circle area; Ford Row uses the bounding
  rectangle of all drawn circles. Circles are disjoint (tangent only),
  so the area sum is exact. Typical values: Gasket/Steiner ~97%,
  Orbital ~64–68%, Ford Row ~64–75%.

## Palette roles

Lightest colour = ground fill. Darkest colour = ink (bounding ring,
baseline, thin circle outlines at 30% alpha). The other four colours
cycle through the circles by generation via a bag whose first tokens
hold each colour exactly once (shuffled), so all five palette colours
are drawn in every render. Texture is engraved, not painted over the
geometry:

- **Background engraving** — fine concentric rings in ink at 5%
  alpha, centred on the composition, drawn before any circle so the
  circles cover them; they texture the bare ground (Orbital's
  crescents, the sky above the Ford row).
- **Hatch rings inside circles** — 1–3 seeded concentric rings per
  circle (3 on circles above 5% of the short edge, 2 above 2%, 1 on
  the smallest above 0.8%), clipped to the circle, ink at 14% alpha.
- **Cross-hatch on the largest circles** — two diagonal line sets at
  a seeded angle, spacing 2.2% of the short edge, ink at 7% alpha,
  clipped to the circle; only on circles above 10% of the short edge.
- **Stipple in the gaps** — up to 700 seeded dots (max 1600 tries)
  that land only on bare ground outside every filled circle, ink at
  28% alpha, so gaps get grain without ever covering a circle.
- **Tangent-point rivets** — a tiny ink dot with a ground pin at
  every recorded tangency point between circles above dust size
  (0.8% of the short edge); points are computed exactly from the
  placement (external tangency, enclosing-bound tangency, or the
  Ford baseline) as circles are placed.
- Texture colour contrasts with the fill: ground-coloured texture on
  dark fills (luminance < 0.30), ink on light fills, so it reads on
  every palette colour. No gradients, no offscreens, no ImageData.

## Aspect handling

All radii scale from the short edge and compositions are centred, so
circles stay true circles at any aspect (no stretching or cropping).
The Ford row spans width fractions with radii from the short edge.

## Verification note

`node --check` passes. Self-test (`/tmp/apollonian-test.js`, stub ctx
recording fills/arcs, seeded rng) run 6 Dec 2026 — all 4 families × 3
aspects (1000×1000, 1600×900, 900×1600) PASS: non-blank, all 5 palette
colours recorded as drawn, exactly 4 traits with the right names/types,
deterministic for a fixed seed, and — checked numerically from the
recorded arcs with tolerance 1e-4 × short edge — every filled circle is
tangent to at least 3 partners (other circles, the bounding ring, or the
Ford baseline) and no two filled circles overlap. Sample results:
Gasket 184 circles / depth 10 / 97%; Orbital 31–50 circles / depth 3 /
64–68%; Ford Row 27–63 circles / depth 3–4 / 64–75%; Steiner Ring
171–201 circles / depth 5–7 / 97%. A separate probe confirmed Orbital
and Steiner Ring no longer produce identical packings after the
frame change. Not yet verified: live render in the GENARTLAB shell
(parent integrates index.html / inventory).

## Texture fix (6 Dec 2026, "Apollonian needs more textures")

Problem seen in real 768px node-canvas renders: the geometry was
strong but every circle was a flat solid disc and the ground was a
flat void — Orbital's crescents and the whole sky above the Ford row
were empty, and the biggest circles read as plain colour blobs.
Fix, all in the draw phase (geometry/tangency code untouched): ground
engraving rings, clipped hatch rings + cross-hatch inside circles,
ground-only stipple, and tangent-point rivets (see Palette roles
above). Re-verified 6 Dec 2026 with a texture-aware harness
(`/tmp/canvas-test/apollonian-verify.js`, real rng + palettes, stub
ctx that tells real circles apart from stipple/marker dots and the
bounding ring apart from the ground rings): 4 families × 3 palettes
(Toronto Maple Leafs, Kelp Cathedral, Bubblegum Frequency) × 3 ratios
× 2 seeds = 72/72 PASS — non-blank, all 5 colours, exactly 4 traits,
tangencyBad = 0 and overlaps = 0 in every config, bounding ring found
for the ring families. Real-canvas PNG checks per family: same seed
produces byte-identical PNG, different seeds differ, and sampled
distinct colours 163–437 (non-blank). Visual read of the new PNGs
(`/tmp/apollonian-*.png`): all four families now read as richly
engraved — cross-hatch and rings visible inside the big circles on
both dark and light fills, stipple + rings texture the empty ground,
rivets mark the kissing points — while the packing itself is
unchanged (circle counts, depths and balances identical to before).
