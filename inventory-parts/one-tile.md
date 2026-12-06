# ONE TILE — Truchet / aperiodic tiling engine

Engine file: `js/engines/one-tile.js` (registered as `one-tile`, display name
`ONE TILE`). Built 6 Dec 2026 from the GART study
(`inventory-parts/gart-173-study.md` §7 proposal 3).

## Concept

One tile, turned at random. A single tile rule is applied cell by cell across
the frame with seeded rotations, so the local pattern is strict and the
global picture never settles into a repeating period: Truchet arcs join into
long wandering paths, and the aperiodic-flavoured families arrange two tile
shapes by a seeded non-periodic rule (a Sturmian / Beatty word), so local
clusters recur but the whole never repeats. This is the "never repeats" idea
from the GART study, and it fits the duplicate-proof story of the collection.

## Families (4, uniform pool)

| Family | forcePattern id | Rule |
|---|---|---|
| Truchet Arcs | `arcs` | Every cell holds the same two quarter-circle arcs, each cell rotated by a seeded coin flip, so arcs join into long wandering paths. |
| Multi-scale | `multiscale` | ~35% of cells recursively subdivide into 2×2 smaller Truchet cells before tiling. |
| Hat Field | `hat` | Two tile shapes — a square and a notched-hexagon "hat" — arranged by a seeded Sturmian word along the tiling walk, each rotated by a seeded quarter-turn. |
| Penrose Stars | `penrose` | Rhombus tiles in two angles (thin 36°, thick 72°) arranged by a seeded Sturmian word with 36° orientation steps, plus 3–5 five-arm star motifs of thin rhombi at seeded centres. |

## Honesty note

Hat Field and Penrose Stars are **aperiodic-flavoured original systems
inspired by** the hat tiling (David Smith, 2022) and Penrose tilings. They
use seeded non-periodic sequences and rhombus geometry to get the same
"local clusters recur, the whole never repeats" feel. They do **not**
implement the exact hat substitution mathematics or exact Penrose
kite-and-dart / rhombus substitution, and must not be described as literal
hat or Penrose tilings. The same note is in the engine header comment.

## Traits (exactly 4, real)

- **Tile** — family name.
- **Palette** — palette name.
- **Scale** — cells across the long edge, integer (8–16).
- **Drift %** — % of tiles rotated/flipped away from the base orientation
  (counted from the actual tiles drawn). Note: the classic two-arc Truchet
  tile has only two distinct orientations (a 180° turn maps it onto
  itself), so Truchet Arcs / Multi-scale rotate by a coin flip and Drift %
  sits near 50% for those families; Hat Field rotates in quarter-turns
  (~75%) and Penrose Stars in 36° steps (~80%).

## Palette roles

- Lightest colour = ground fill.
- The other four colours cycle through the tile fills via a colour bag whose
  first tokens hold each colour exactly once (shuffled), so every colour
  appears in every render.
- Arcs and tile outlines are drawn in ink (darkest colour) so the paths
  read. All fills/strokes are flat; no gradients, no ImageData.

## Aspect handling

Cell counts are computed per axis from W and H separately (cols from W,
rows from H), so landscape and portrait both fill the frame. Arc radii use
the smaller cell side, so circles stay true circles — no stretching, no
cropping. Arc endpoints sit on the shared cell edges at the same distance
from the corner in both neighbouring cells, so arcs join across cells into
continuous paths whatever the cell aspect.

## Verification note

- `node --check js/engines/one-tile.js` — passed.
- Self-test harness (stub ctx recording fills/strokes, seeded mulberry32
  rng, `/tmp/one-tile-test.js`): all 4 families forced at 1024×1024,
  4096×2048 and 2048×4096 — every render non-blank (353–2,487 draw calls,
  a few thousand max at 4096px), all 5 palette colours recorded as drawn,
  exactly 4 real traits returned with integer Scale and Drift % in range,
  `forcePattern` returns the matching family, `coloursUsed` echoes the
  palette, unforced render picks a valid family, and identical seeds give
  identical traits (seeded determinism). 86 checks, all passed.
- Not yet verified: visual render in a real browser (pixel check) and
  integration with the shell/index — parent integrates.
