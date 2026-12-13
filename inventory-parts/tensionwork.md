# TENSIONWORK (`tensionwork`) — taut-band pulley engine

Rebuilt from scratch 11 Dec 2026 (module `js/engines/tensionwork.js`,
display name "TENSIONWORK"). User review: "Tension is just mess".

## Diagnosis of the previous version (6 test seeds)

- 12–30 pegs at once, often of similar size, filling the frame.
- The Weave family alternated external and internal tangents and tangent
  sides per segment and per pass, so strings crossed themselves, ran
  through pegs and kinked where a pass changed side.
- Every pass grew its wrap radius, so passes drifted apart and tangled
  with neighbouring passes; the Body family laid a translucent fill over
  the lot.
- Result: spaghetti — no single readable tension line.

## Principles (studied from Dmitri Cherniak's *Ringers* and mechanical
belt-and-pulley drafting — an original system, nothing copied)

- Few pegs (3–9), clearly sized (5 radius steps, or uniform on a lattice),
  generous negative space, on an architectural lattice (55%) or a curated
  constellation.
- One continuous taut band whose geometry is exact.
- Disciplined palette roles and a flat matte ground.

## Exact geometry

The band is a closed sequence of wrap circles with **signed radii**
(ρ > 0: the peg sits inside the loop; ρ < 0: the band presses in from
outside — a dent). For consecutive circles A, B with D = B − A, L = |D|,
the common tangent has unit normal n at angle atan2(D) + acos((ρB − ρA)/L)
and touches at A − ρA·n and B − ρB·n. Same signs give the external
tangent, opposite signs the internal one — one closed form for both.
Each contact is an exact circular arc between incoming and outgoing
tangent points (counter-clockwise for ρ > 0, clockwise for ρ < 0). A
parallel pass is the exact offset curve: every ρ + δ through the same
solve, so passes can never cross each other (dent pegs reserve room for
the full offset range).

Validation before drawing (up to 400 seeded layouts, then a fixed valid
fallback that the sweep never needed):
- no self-crossing on a sampled polyline (except the single designed
  crossover of a figure-eight);
- no straight run or arc passes through a peg it does not wrap;
- convex wraps turn exactly one revolution (convex hull of circles is
  found by removing the most reflex member until the turning is 2π);
- a dent must actually bite (contact arc ≥ 0.35 rad);
- the outermost pass stays ≥ 4.5% of the short side inside the frame.

## Wraps (forcePattern ids, weights)

- Taut Hull [hull] 18 — convex hull band; inner pegs stand free.
- Tension Dent [ringer] 28 — hull band with 1–3 inner pegs pressed in.
- Figure-Eight [figure8] 16 — two peg groups, internal-tangent crossover,
  exactly one crossing, drawn over/under inside a clip disc with a ground
  halo; signed turning = 0.
- Nested Bands [nested] 20 — 3–5 exact concentric passes cycling band /
  accent / detail colours.
- Pulley Train [pulley] 18 — 3–5 pegs chained nearest-neighbour, one
  convex drive belt per link (2 or 3 pegs), alternate belts on a second
  radius layer and colour, later belts drawn over earlier with a halo.

## Lines

Solid Band (5 px min, 2–3.6% of the short side, architectural offset
shadow in the accent colour) · Two-Tone Tape (band + centre stripe) ·
Fine Strings (4–7 exact parallel passes, every third in accent) ·
Blueprint (double hairline, background drafting grid, dashed tangent
construction lines, accent tangent-contact points, peg crosshairs + hub).

## Pegs

Solid (hub dot), Ringed, Bull's-eye, Split (one shared split angle); one
or two styles per piece.

## Palette roles

Ground = lightest (55%) or darkest; the other 4 sorted by contrast to the
ground: band = highest contrast, peg body, peg detail, accent (shadow /
tape stripe / alternate strings / construction / second pulley belt picks
the higher-contrast of detail and accent). All 5 colours painted.

## Traits (exactly 4)

Wrap · Palette · Pegs ("6 · Lattice") · Line.

### 12-family minimum upgrade — batch 6 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Star Lacing [star] — one band laced round 5-9 pegs in star-polygon order {n/k}, every crossing woven alternately over / under
- Hub Drive [hub] — a central hub driving 3-5 satellite pulleys, one belt each on stacked hub grooves, layered with halos
- Linked Bands [linked] — 2-3 convex bands interlocked like chain links, over at one crossing and under at the other
- Capstan Slalom [slalom] — an open strap between two square cleats snaking round 4-6 capstans on alternate sides (exact internal tangents)
- Crossed Web [web] — 4-5 pulleys joined pairwise by open and crossed belts (internal-tangent crossovers), a complete drive web
- Geoboard [geoboard] — 3-5 rubber bands stretched over subsets of a full-frame peg lattice, nested on shared pegs and layered
- Idler Tensioner [tensioner] — a drive belt with a sprung idler arm pressing a dent into its longest free run

The 5 original wraps are unchanged and byte-identical when forced.
