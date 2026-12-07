# BEADCHAIN (`beadchain`) — original sparse bubble-constellation engine

Module: `js/engines/beadchain.js`, display name "BEADCHAIN". Added
6 Dec 2026 from the user's four watercolour bubble reference images
(local only, not pushed — push awaits user go-ahead).

## Concept

A few dozen beads of very different sizes wander across the frame in
a single loose chain, a ring, a diagonal cluster or twin chains. Most
beads touch or nearly touch their neighbours; thin ink links join
some (not all) consecutive pairs, so the chain reads as a
constellation, not a necklace. Large negative space is the point —
the ground is most of the picture.

Richness pass 6 Dec 2026 (user: "Beadchain is plain as hell"): the
first version was flat beads on a dead-flat ground with hairline
straight links. Beads now have layered depth, links vary, and the
ground has low-alpha field texture — while beads still live only on
the chain/ring/cluster paths, so the sparse identity is kept.

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **S-Chain** (`chain`) — one S-curve chain across the frame.
2. **Ring** (`ring`) — a closed ring with a large empty centre.
3. **Cluster** (`cluster`) — a diagonal random-walk cluster with a
   few satellites, few or no links.
4. **Twin** (`twin`) — two parallel S-chains.

Continuous seeded variation: bead sizes in four tiers (tiny /
small / medium / occasional large, radii 0.012–0.105 of the short
edge), path amplitude/waves/phase, ring radii, cluster walk jitter,
link rate 45–95%, link styles (straight / curved / dotted). Beads
capped at 44 (was 30); chain/ring steps tightened so chains carry
~20–44 beads. Beads are clamped fully inside the frame (the old
version half-clipped edge beads).

## Palette roles

Lightest colour = paper ground (the references' white-paper
identity); darkest colour = link ink; the other three colours cycle
through beads via a shuffled bag whose first tokens hold each bead
colour exactly once, so every colour appears as beads in every
render. All five palette colours are used in every render: ground
as fill, ink as links, three bead colours as beads.

## Watercolour feel (flat tools only)

Each bead is a double same-colour wash blob (alpha 0.30 / 0.22)
under a flat fill (alpha 0.95), a pale ground-colour highlight
(alpha 0.28, top-left), an inner ring (alpha 0.45), a double rim
(ink outer alpha 0.28, same-colour inner alpha 0.50), a satellite
dot (alpha 0.55), and on ~1 in 3 medium/large beads a 2–3 mini-bead
satellite cluster. One hero bead per render (the largest) has a
patterned fill: concentric ground/ink rings, a 6-dot ring and an
ink centre. Links vary per pair: straight, curved (seeded
quadratic bow) or dotted. The ground carries 7 large faint wash
blooms (alpha 0.04–0.07, kept whole inside the frame) and 150
speckle dots (alpha 0.04–0.12) in bead/ink colours. No gradients,
no texture images.

## Aspect handling

Bead radii scale from the short edge (0.012–0.105); paths span full
W×H fractions; ring radii follow each axis (ellipse) while beads
stay true circles. Beads capped at 44; op counts small (150
speckle + 7 blooms + ≤44 beads).

## Traits (exactly 4, real)

Form (family name), Palette, Beads (beads actually drawn), Link %
(linked consecutive pairs / all pairs, actual).

## Originality

Original system designed for GENARTLAB. The references supplied only
the visual idea (varied circles, thin links, sparse composition);
the chain/ring/cluster layouts, bead-size grammar, link-rate trait
and palette roles are this engine's own.

## Verification

Stub-canvas Node harness (local, /tmp/genartlab-harness2.js): every
family forced × 3 palettes (NHL Toronto Maple Leafs, Abyssal Kelp
Cathedral, Candy Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) ×
2 seeds, each twice plus different-seed — part of a 5,027-check
sweep, 0 failures. 1,000-seed distribution: Ring 256 / S-Chain 236 /
Cluster 287 / Twin 221, 0 colour misses across all 282 palettes
(cycled). `node --check` passes; no `Math.random`, DOM, offscreen
canvas or `ImageData`. One real bug found and fixed in verification:
Ring produced only 2 beads on one seed (angle loop compared against
an absolute 2π + rot threshold); fixed to traverse aStart + 2π.
Not verified: real-browser pixel rendering / visual read.

## Richness pass (6 Dec 2026)

Real node-canvas PNG renders at 768px (scripts in
/tmp/canvas-test: beadchain-render.js, beadchain-verify.js) read
visually before and after. Before: flat uniform beads, wash and
rim nearly invisible, ground totally blank, hairline straight
links, edge beads half-clipped, chain only 12 beads. After:
layered beads with visible inner rings, double rims, highlights
and satellite clusters, one patterned hero bead per render,
straight/curved/dotted links, speckle + wash blooms giving the
ground life — still sparse, still mostly negative space, but
finished at thumbnail size. One fix found during the visual read:
the hero bead was half-clipped in a corner; beads and blooms are
now clamped fully inside the frame.

Verification (real canvas, not stub): every family × 3 palettes
(NHL Toronto Maple Leafs, Abyssal Kelp Cathedral, Candy Bubblegum
Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds — non-blank,
same seed reproduces byte-identical PNG, different seeds differ,
all 5 palette colours used, exactly 4 traits, bead counts 20–44;
721 of 722 checks passed, the 1 failure being a false positive
(the check regex matched the header comment line stating "no DOM,
offscreen canvas or ImageData" — no such call exists in the code).
`node --check` passes; no `Math.random`, DOM, offscreen canvas
or `ImageData`.
