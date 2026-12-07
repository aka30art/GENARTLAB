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

## What was wrong (6 Dec 2026, user: "Manifold is nonsense")

Real-PNG visual read (node-canvas, 768px, before the fix) showed the
network was not a network at all:

- **Trunk & Branches**: trunks wandered on random ±45–90° elbows,
  folded back into the same corner and ended mid-frame with bare
  rounded ends (no caps); branches took off at angles measured from
  the trunk's overall direction, so they ran backwards over the trunk
  or crossed it with no junction; a cap was drawn at a branch end and
  then a twig continued from the same point, so a cap sat mid-pipe;
  valves were centred on junctions and read as knots; most of the
  frame was empty.
- **Manifold Header**: the best family, but gauges were drawn at the
  drop ends exactly where the caps are, so gauge and cap overlapped
  into one blob, and valves sat centred on the header at the takeoff.
- **Valve Field**: stations were scattered at random (two nearly on
  top of each other), joined by diagonal runs; chevrons pointed in
  inconsistent directions along the chain; valve wheels centred on
  multi-pipe stations collided with flanges and pipes.
- **Pressure Loop**: loop vertices were placed at random angles with
  cumulative jitter, so the "loop" was a self-intersecting tangled
  star, not a closed circuit; two loops could overlap; stubs pointed
  across the other loop.

## The fix: a logical network, built as a graph

Every pipe is generated as a connected graph and the engine proves
it: it keeps an internal registry of every pipe polyline and every
terminal (junction / cap / valve hub / gauge hub) and, at the end of
the render, checks that every pipe endpoint connects to a terminal,
to another pipe's endpoint, to a point on another pipe (a T-takeoff),
or to a frame edge (a trunk running in/out). The result is returned
as `connectivity: { endpoints, unconnected }` (harness assertion;
the shell ignores the extra field). Any place two pipes cross without
a joint gets a junction fitting drawn over it in a crossings pass, so
a crossing always reads as a connection, never as an accident.

## Route families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Trunk & Branches** (`trunk`) — 1–2 monotone stepped trunks
   running edge to edge in (u,v) space (never folding back), 0–2
   stepped 90° jogs; branches split perpendicularly at flanged
   T-junctions, one per takeoff slot with minimum spacing, diameters
   ×0.62 per depth; second-depth twigs off branch middles run
   parallel to the trunk and are capped short of the next branch, of
   any jog and of the frame edge; two trunks branch outward mostly
   and inward sometimes (toward the middle band, never reaching the
   other trunk's lane), so the frame fills; every free end is capped
   with the cap fully inside the frame.
2. **Manifold Header** (`header`) — one straight header run across
   the frame with capped ends and 4–9 valved drop pipes, one drop per
   slot (drops can never crowd), alternating sides, each with a flange
   at the takeoff, a valve then a gauge on stems off the drop, and a
   capped end.
3. **Valve Field** (`valves`) — valve stations on a jittered grid,
   joined by orthogonal L-runs in a seeded spanning tree over grid
   adjacency plus 1–3 adjacency cross-links; every station is a
   flanged fitting disc; its valve wheel sits on a stem pointing into
   the widest empty angular gap between its pipes and its gauge into
   the second-widest gap (a leaf station's gauge goes perpendicular,
   never back along its only pipe); chevrons follow the tree's flow
   direction (root outward).
4. **Pressure Loop** (`loop`) — 1–2 closed loop circuits whose
   vertices sit on evenly spaced angles (small jitter only), so each
   ring is a clean convex-ish circuit that never self-intersects;
   two loops split the frame into zones and never overlap, and radial
   stubs stay inside their own loop's zone; each edge is its own
   bag-coloured segment with a chevron pointing in the loop's
   rotational direction, gauges are tapped toward the loop centre and
   stub valves sit on stems off the stub.

Valves and gauges everywhere sit on short stems OFF the pipe they
serve (never on a joint, a cap or another pipe), with the wheel/dial
clear of the fitting. Flow chevrons always point along the direction
of travel: trunk inlet → outlet, trunk → branch → cap, header →
drop, tree root outward, around the loop.

Continuous seeded variation: route angles, elbow counts, junction
positions, branch angles/lengths, diameters, valve/node placement,
flow direction, pressure — the same family rarely repeats.

## Drawing system

Routes are generated in pixel space. A pipe is a walled tube: a wide
ink wall stroke with a narrower coloured bore stroke inside it.
Flanges are pairs of perpendicular ticks at joints; junction fittings
are filled discs with an ink ring and hub; caps are filled discs with
an ink ring; valves are rings with a hub and cross handle on a stem;
gauges are filled discs with a ring, a needle and a hub on a stem;
chevrons on the longest segment of a run (one per loop edge) show flow
direction. A faint low-alpha ground grid of service ticks sits under
the network.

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
counts), Junctions (flanged junctions actually drawn, including
station fittings and crossing fittings).

## Originality

MANIFOLD is an original system designed for GENARTLAB. It takes only
general principles common in technical illustration and generative
art — branching networks, diameter reduction along branch depth,
elbowed routing, valve and gauge symbology. The route-generation
rules, families, palette roles and traits are this engine's own; no
existing collection's algorithm, composition or output is copied.

## Verification (6 Dec 2026)

Real-PNG visual verification with node-canvas (`/tmp/canvas-test`,
`require('canvas')`): rendered every family × 3 palettes (NHL Teams
Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × 2 seeds at 768px and read the PNGs back.
After the fix, at thumbnail size: trunks run edge to edge with
stepped jogs and capped branches filling the frame; the header reads
as a vertical/horizontal main with valved drops alternating sides;
the valve field reads as a clean orthogonal network with a fitting,
valve and sometimes gauge at every station; loops read as two clean
rings with radial capped stubs and inward-tapped gauges. Three
follow-up defects found on visual read and fixed in the same change:
branch/drop caps clipped by the frame edge (a minimum-length floor
overrode the edge clamp), twigs running off the frame edge uncapped,
and a leaf station's gauge pointing back along its only pipe.

Full harness (real canvas, `/tmp/canvas-test/verify-manifold.js`):
every family forced × 3 palettes × 3 ratios (1:1, 16:9, 9:16) × 2
seeds — 72 runs, 0 failures: non-blank, same seed reproduces a
byte-identical PNG, different seeds differ, every palette colour
present in sampled pixels, exactly 4 traits
(Route/Palette/Pressure %/Junctions), connectivity assertion
**unconnected endpoints = 0 on all 72 runs** (max 66 endpoints
checked in one render), max 721 draw ops (bounded at 4K).
200-seed unforced sweep across all 282 palettes (cycled): family
distribution Trunk & Branches 47, Manifold Header 58, Valve Field 53,
Pressure Loop 42; 0 connectivity failures, 0 colour misses.
`node --check` passes; no `Math.random`, DOM, offscreen canvas or
`ImageData` in the file. Integration (script tag, README/INVENTORY
rows) is in the earlier change; this change touches only
`js/engines/manifold.js` and this file.
