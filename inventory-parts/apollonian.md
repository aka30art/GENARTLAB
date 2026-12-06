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
are drawn in every render. Flat fills/strokes only; no gradients.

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
