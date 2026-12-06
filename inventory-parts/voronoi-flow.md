# VORONOI FLOW

Cellular-engraving engine for GENARTLAB (built 6 Dec 2026, from the
GART study §7 proposal 4: "Voronoi Flow / Voronoi Cells").

## Concept

Irregular Voronoi islands separated by fine channels; currents flow
through the channels; some cells carry nested contour rings.
Fine-line engraved feel, in palette colours.

Each cell is a polygon computed by clipping a large bounding box with
the perpendicular-bisector half-planes of its nearest neighbours
(14 nearest seeds; O(n²) with n = 40–70 seeds). Cells are drawn
inset slightly, so the ground shows through as a fine channel
between neighbouring cells. Flow lines are polylines that walk from
channel segment to channel segment along shared cell edges
(adjacency found from matched polygon vertices). Rings are nested
inset outlines inside a subset of cells.

## Families

| Family | id | Character |
|---|---|---|
| Islands | `islands` | Cells as the subject, few flow lines (~18–30% of channels) |
| Channels | `channels` | Flow lines dominate (~70–90% of channels), cells pale (alpha 0.55) |
| Rings | `rings` | Most cells carry nested contour rings (70–90% of cells, depth 2–3) |
| Drift | `drift` | Diagram computed in a rotated, anisotropically stretched space (×1.45 along the flow, ×0.70 across) and mapped back, so cells elongate along the flow direction |

Uniform pool; `forcePattern` ids are test-harness only.

## Traits (exactly 4, real)

- **Cells** — cells actually drawn (seed count, 40–70).
- **Palette** — palette name.
- **Flow %** — channel segments carrying a flow line / all channel segments (distinct segments walked, honest count).
- **Relief** — number of cells carrying nested contour rings.

## Palette roles

- Lightest colour = ground fill; it shows through as the channels
  between cells.
- The other four colours fill cells via a colour bag whose first
  tokens hold each non-ground colour exactly once, so all four are
  guaranteed in the first cells.
- Flow lines cycle through the non-ground colours; rings use the
  darkest colour at low alpha. All 5 palette colours are drawn in
  every render (ground + bag guarantee).

## Aspect handling

Seeds span the full W × H frame and every polygon is clipped to the
frame rectangle, so landscape and portrait both fill edge to edge.
No stretching or cropping: the Drift elongation happens in the
diagram's own coordinate space before mapping back, and the only
round marks (flow junction dots) are true circles.

## Verification

- `node --check js/engines/voronoi-flow.js` — passes.
- Self-test stub harness (stub ctx recording fills/strokes, seeded
  fake rng): each family forced renders non-blank, all 5 palette
  colours recorded in fills/strokes, 4 traits returned with real
  values; see build report.
