# CHLADNI (`chladni`): cymatic nodal sand patterns on a vibrating plate (15 Dec 2026)

File: `js/engines/chladni.js` · Registered id `chladni`, name `CHLADNI` · Original engine, no source file.

## Concept
Acoustic nodal geometry, a territory no other engine occupies: the plate IS the full frame — artwork bleeds
to all four edges at every aspect ratio, no margin, no letterbox, no inset plate (full-canvas polish,
15 Dec 2026). Driven at a bow, centre post or corner clamp sitting on the plate at an edge or corner, cropped
naturally by the frame. The plate vibrates in a real standing-wave mode and thousands of sand grains collect
on the nodal lines where the plate is still, as in Ernst Chladni's 1787 experiments. Museum presentation is
engraved ON the plate: inset pinstripe frame, mode-division ticks along the edges, corner screws, riveted
label chips in the ground colour (`CHLADNI`, `MODE 7 × 3` / `RINGS 4 · SECTORS 6`, family name), and the
printer's colour key as a thin full-width strip overlaid on the very bottom edge, artwork underneath.
±2-level mono print grain in bounded strips.

## Mode maths
- Square/rectangular plate: the classic Chladni formula `f(x,y) = cos(nπx)·cos(mπy) − c·cos(mπx)·cos(nπy)`
  with integer modes n≠m and c = ±1 for a pure mode (fractional c for Corner Drive, a perturbed sum for
  Rectangular Plate). Centre Drive uses even modes with c = −1 so the two terms add at the centre post;
  Bowed Edge pairs one even and one odd mode so the bowed edge midpoint is an antinode.
- Circular plate: Bessel-like field `f(r,θ) ≈ cos(k·r − φ)·cos(mθ)`, amplitude vanishing at the centre for
  sector modes, giving nodal rings crossed by nodal diameters (m = 0 is pure rings).
- Degenerate Pair superposes both signs of c: sand settles on the union of the two nodal figures
  (`min(|f₊|, |f₋|)`). Twin Modes sums two different modes.
- Every field is normalised so max |f| ≈ 1 over the plate.

## Sand and antinode field
Grains (target scales with frame area, capped at 15,000) are rejection-sampled with density
`∝ exp(−(f/σ)²)` plus a sparse drift floor, σ scaled to the mode numbers, so grains visibly pile on the nodal
lines and thin out across the antinodes. Grain size/alpha vary; grains on a node are larger and more opaque.
Grain colours come from the palette: mostly the sand role, with minority phase-tint and ground grains weighted
by contrast against the plate. Beneath the grains a smooth sampled field (256-px offscreen, upscaled) tints
the two antinode phases in opposite palette colours by the sign of f, adds phase relief shading, and lays a
dust film along the nodes, so the plate is never flat between the lines; a tint's strength is boosted when it
sits close to the plate colour so both phases always read, out to the edges. Sand Drift displaces a minority
of grains down a seeded drift vector as short streaks. Silent Node is the rare quiet state: a low mode, sparse
sand, tight σ and faint tints — but the field, dust and a raised drift floor still reach every edge.

## Colour roles
The five palette colours are assigned as a permutation: Ground, Plate, Sand, and the two antinode phase tints,
so every colour is visibly used in the artwork itself. Ground is seeded Paper (lightest), Obsidian (darkest)
or Vivid chroma when a contrasting plate colour exists; plate/sand are then chosen to maximise plate/ground
and especially sand/plate contrast, with seeded jitter. With the plate full-bleed the ground colour lives in
the label chips, pinstripe, screw rings and minority grains; all five colours also appear in the key strip.

## Families (12)
| Family | Figure |
|---|---|
| Square Plate [square-plate] | classic square-plate mode, modes 2–7, bow/clamp at a seeded edge point |
| Circular Plate [circular-plate] | true disc in physical coordinates, diameter beyond the frame diagonal so it is cropped by all four edges (no empty corners), nodal rings × sectors, engraved guide rings, bow where the rim direction meets the frame edge |
| Twin Modes [twin-modes] | two square modes summed, interference figure |
| Bowed Edge [bowed-edge] | even×odd mode driven by a prominent bow at an edge midpoint |
| Centre Drive [centre-drive] | even modes, c = −1, centre post marker |
| Corner Drive [corner-drive] | fractional-c mode, clamp wedge on a seeded corner |
| Rectangular Plate [rectangular-plate] | full-frame plate, mode counts follow the frame aspect (rectangular cells even in a square frame) |
| Degenerate Pair [degenerate-pair] | both signs superposed, symmetric nodal lattice |
| High Mode [high-mode] | modes 7–11, dense fine lattice, smaller grains |
| Low Mode [low-mode] | modes 1–4, bold simple figure, larger grains |
| Sand Drift [sand-drift] | mid mode with drift streaks and a higher drift floor |
| Silent Node [silent-node] | sparse quiet figure, few grains, faint tints |

Aspect adaptation: every family fills the whole frame at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5 and 5:7. Square/
rectangular mode numbers are rescaled per aspect (n × √aspect, m ÷ √aspect, even/odd parity preserved for
Centre Drive and Bowed Edge) so nodal cells keep their proportions instead of stretching; the circular disc
uses physical coordinates so circles stay true. Grain count scales with frame area, bounded for 4K.

## Traits (4)
Family · Palette · Ground (Paper / Obsidian / Vivid plus hex, e.g. `Paper · #EDEAE2`) · Mode
(e.g. `Mode 7×3 · 8,646 Grains`, with the real placed grain count; circular modes report rings×sectors).

## Verification
Headless Chrome harness (puppeteer-core, `/tmp`): contact sheet of all 12 families at 1:1 across A30 OG,
A30 VIB and NHL palettes, plus 16:9 / 9:16 large renders, judged visually at thumbnail size — nodal figures
legible and distinctive in every family, Silent Node genuinely quieter. Automated checks: 12 families ×
3 palettes × 3 ratios × 2 seeds (plus determinism re-renders, 330 renders total): fully painted (alpha 255
everywhere), same seed identical, different seeds differ, all 5 palette colours present within distance 10,
exactly 4 traits, `forcePattern` honoured. `node --check` clean. Full-canvas polish re-verified with the
edge-coverage render tool (12 families × 7 ratios, outer-2% band non-modal pixels): worst edge 47–59%,
median 73–78% across two seeds (margin version was ~1%), determinism re-checked. 4K timing on the shared VM is dominated by
the print-grain readback every engine pays; see the build report for measured numbers.
