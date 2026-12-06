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

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **S-Chain** (`chain`) — one S-curve chain across the frame.
2. **Ring** (`ring`) — a closed ring with a large empty centre.
3. **Cluster** (`cluster`) — a diagonal random-walk cluster with a
   few satellites, few or no links.
4. **Twin** (`twin`) — two parallel S-chains.

Continuous seeded variation: bead sizes (mostly small/medium,
occasional large), path amplitude/waves/phase, ring radii, cluster
walk jitter, link rate 45–95%.

## Palette roles

Lightest colour = paper ground (the references' white-paper
identity); darkest colour = link ink; the other three colours cycle
through beads via a shuffled bag whose first tokens hold each bead
colour exactly once, so every colour appears as beads in every
render. All five palette colours are used in every render: ground
as fill, ink as links, three bead colours as beads.

## Watercolour feel (flat tools only)

Each bead is a flat fill (alpha 0.92) plus a same-colour offset wash
blob (alpha 0.30), a soft rim (alpha 0.35) and a small satellite dot
(alpha 0.50) that breaks the perfect circle. No gradients, no
texture images.

## Aspect handling

Bead radii scale from the short edge (0.022–0.088); paths span full
W×H fractions; ring radii follow each axis (ellipse) while beads
stay true circles. Beads capped at 30; op counts small.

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
