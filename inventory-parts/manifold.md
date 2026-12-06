# MANIFOLD (`manifold`) — original branching-pipeline engine

Module: `js/engines/manifold.js`, display name "MANIFOLD". An original
in-house engine designed 6 Dec 2026 at the user's request (next engines
themed on pipeline routes / highways / intersections; "Yeah design
them").

## Analysis: what the other engines already cover

- Natural flow fields: Virelith, AIRFIELD, RIBBONCURRENT (dense
  ribbon packing in a flow field).
- Rule-bound arena with agents and markings: BLUELINE (rink).
- Technical sheet / signal bands: Grid Signal.
- Partition systems: SUBDIVISION (recursive sections, raised blocks),
  STRATAFIELD (elevation bands).
- Line families: LINEFORM (radial/orbital lines), TENSIONWORK
  (peg-and-string wrapping).

Free territory: a **route network of built infrastructure** — pipes
with walls and bores, diameters that shrink along branch depth,
flanged junctions, valves, pressure gauges and flow direction. No
existing engine draws walled tubes, junction hardware, or a network
whose meaning is routing and pressure rather than flow or partition.
MANIFOLD does not duplicate RIBBONCURRENT (ribbons follow a field and
never branch or join; no hardware) or BLUELINE (an arena with agents,
not a network).

## Route families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Trunk & Branches** (`trunk`) — 1–2 trunk runs edge to edge with
   2–4 elbows, branches splitting at junctions at seeded angles,
   diameters ×0.62 per depth, second-depth twigs, capped ends.
2. **Manifold Header** (`header`) — one header run across the frame
   with 4–9 valved drop pipes at seeded intervals, each with a flange
   at the takeoff, a valve, a capped end and sometimes a gauge.
3. **Valve Field** (`valves`) — 6–12 scattered valve stations joined
   by elbowed runs in a seeded nearest-neighbour chain plus 1–3
   cross-links; every station gets a valve wheel, some a gauge.
4. **Pressure Loop** (`loop`) — 1–2 closed loop circuits (5–7
   vertices), each edge drawn as its own bag-coloured segment, with
   radial stubs, capped ends, gauges at vertices and valves.

Continuous seeded variation: route angles, elbow counts, junction
positions, branch angles/lengths, diameters, valve/node placement,
flow direction, pressure — the same family rarely repeats.

## Drawing system

Routes are generated in pixel space. A pipe is a walled tube: a wide
ink wall stroke with a narrower coloured bore stroke inside it.
Flanges are pairs of perpendicular ticks at joints; caps are filled
discs with an ink ring; valves are rings with a hub and cross handle;
gauges are filled discs with a ring, a needle and a hub; chevrons on
the longest segment of a run show flow direction. A faint
low-alpha ground grid of service ticks sits under the network.

## Palette roles

No hardcoded colours. Ground is chosen by relative luminance: the
darkest colour when genuinely dark (luminance < 0.25), otherwise the
lightest colour as a paper ground when genuinely light (> 0.60),
otherwise the darkest. Ink is the opposite extreme and draws pipe
walls, flanges, caps and gauge rings. The other three colours cycle
through pipe bores, valves, nodes and gauges via a shuffled bag whose
first three tokens hold each accent exactly once, so every accent
appears in substantial pipe runs in every render; the loop family
draws each loop edge as its own bag-coloured segment, so even a
stub-free loop uses all three accents. Flat colour + alpha tints of
palette colours only.

## Aspect handling

Routes are generated in pixel space from the frame dimensions and
counts adapt per axis — more branches/drops when wide, more
stations/loops when tall — so every ratio fills its frame.
Diameters, valve wheels and gauge rings scale from the short edge and
stay true circles at every ratio. Nothing is stretched or cropped.
Draw ops are count-bounded (segments, valves, chevrons capped at 90),
never pixel-scaled.

## Traits (exactly 4, real)

Route (family name), Palette, Pressure % (25–100%, drives valve/node
counts), Junctions (flanged junctions actually drawn).

## Originality

MANIFOLD is an original system designed for GENARTLAB. It takes only
general principles common in technical illustration and generative
art — branching networks, diameter reduction along branch depth,
elbowed routing, valve and gauge symbology. The route-generation
rules, families, palette roles and traits are this engine's own; no
existing collection's algorithm, composition or output is copied.

## Verification (6 Dec 2026)

Stub-canvas Node harness (no visual/browser render check): every
family forced × 3 palettes (NHL Teams Toronto Maple Leafs, Abyssal
Bloom Kelp Cathedral, Candy Static Bubblegum Frequency) × 3 ratios
(1:1, 16:9, 9:16) × 2 seeds, each rendered twice plus a
different-seed run — 0 failures: non-blank, same seed reproduces
identical op-log hash, different seeds differ, every palette colour
recorded in fill/stroke styles, exactly 4 traits
(Route/Palette/Pressure %/Junctions). 1,000-seed unforced
distribution sweep across all 282 palettes (cycled): Trunk &
Branches 244, Manifold Header 258, Valve Field 263, Pressure Loop
235; 0 colour misses. All 7 ratios forced per family (84 runs
across the three new engines), 0 failures. Max ~0.6k ops at test
sizes (bounded at 4K). `node --check` passes; no `Math.random`, DOM,
offscreen canvas or `ImageData` in the file. Not verified:
real-browser pixel rendering / visual check that each family reads as
intended. Integration (script tag, README/INVENTORY rows) is in this
same change.
