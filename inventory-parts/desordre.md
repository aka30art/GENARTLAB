# DESORDRE — "1% disorder" engine

File: `js/engines/desordre.js` · Registered id `desordre`, name `DESORDRE` ·
`supportsExternalPalette: true`.

## Concept

A strict grid of identical elements; each element tilts or shifts by a
small seeded amount scaled by Disorder %. The order underneath never
disappears — the disorder only wakes the grid up. A smooth seeded
low-frequency field carves clustered blank pockets (clearings) out of
the field, so the empty space reads as pools, not dust. Occasionally a
rare Frozen state (0% disorder, ~5%) or a rare Breaking state
(18–30% disorder, ~5%) turns up; typically Disorder is 1–12%.

The principle is after Vera Molnár's "1% de désordre" as documented in
the GART study (`gart-173-study.md` §7 proposal 1), implemented
originally for GENARTLAB. Taken: minimal disorder on a strict grid,
clearings as a designed element, disorder as a per-output trait.
Left behind: the monochrome ink-on-paper look (all 5 palette colours
are used) and the interactive sliders (fully random generation).

## Families (4, uniform pool)

| Family | forcePattern id | What it draws |
|---|---|---|
| Interruptions | `interruptions` | Grid of identical short strokes, each tilted by the disorder |
| DesOrdres | `desordres` | Nested square frames per cell, each frame tilted/shifted slightly |
| Quadrilaterals | `quadrilaterals` | Stacked offset quads per cell |
| Clearings | `clearings` | Clearing-led: the same stroke field, but the clearings dominate (18–42% of cells cleared) |

## Traits (exactly 4, all real)

- **Pattern** — family name.
- **Palette** — palette name.
- **Disorder %** — the seeded disorder actually applied (0% Frozen,
  1–12% typical, 18–30% Breaking).
- **Clearings %** — cells actually cleared / all cells. The clearing
  share is set by picking a target fraction, then a quantile threshold
  on the smooth field, so the reported value is the real cleared
  share: 18–42% for Clearings, 0–6% for the other families.

## Palette roles

Lightest colour = ground fill. Darkest colour = ink for strokes and
frames (outer frame of DesOrdres, first quad of Quadrilaterals).
The other four non-ground colours (ink included) cycle through the
elements via a colour bag whose first tokens hold each colour exactly
once (shuffled), so all 5 palette colours appear in every render:
ground as fill, ink and the other three as elements.

## Aspect handling

Cell size comes from the short edge; grid counts and spacing come
from W and H separately (cols from W, rows from H), so landscape and
portrait both fill the frame with no stretching or cropping. Square
frames are drawn in cell space, so nothing is ever sheared. The grid
is capped at 18 × 18 cells with at most 3 elements per cell, so draw
ops stay in the hundreds even at 4096 px (worst case measured:
765 strokes at 4096 × 4096).

## Verification

- `node --check js/engines/desordre.js` — passed.
- Self-test with a stub canvas context and a seeded fake rng
  (`/tmp/desordre-selftest.js`, throwaway): each family forced
  renders non-blank (207–855 strokes at 1200 × 800), all 5 palette
  colours recorded in every family, exactly 4 traits returned with
  the right names, Disorder % within 0–30%, Clearings % 28% for the
  Clearings family and 1–4% for the others, portrait 800 × 1200
  renders non-blank, 4096 × 4096 DesOrdres stays at 765 strokes, and
  20 random renders reach all 4 families with 1 Frozen and 1 Breaking
  state. All self-tests passed.
