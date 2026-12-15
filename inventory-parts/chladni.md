# CHLADNI (`chladni`): cymatic nodal sand patterns on a vibrating plate (15 Dec 2026)

File: `js/engines/chladni.js` · Registered id `chladni`, name `CHLADNI` · Original engine, no source file.

## Concept
Acoustic nodal geometry, a territory no other engine occupies: a monumental physical plate (square, circular or
rectangular, ~86–92% of the short edge) centred in a gallery ground margin, driven at a bow, centre post or
corner clamp. The plate vibrates in a real standing-wave mode and thousands of sand grains collect on the nodal
lines where the plate is still, as in Ernst Chladni's 1787 experiments. Gallery/museum presentation: mat line,
printer's registration marks, engraved mode-division ticks, corner screws / rim clamps, mode label
(`MODE 7 × 3`, `RINGS 4 · SECTORS 6`) and a printer's colour key strip in the bottom margin. ±2-level mono
print grain in bounded strips.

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
Grains (target scales with plate area, capped at 14,000) are rejection-sampled with density
`∝ exp(−(f/σ)²)` plus a sparse drift floor, σ scaled to the mode numbers, so grains visibly pile on the nodal
lines and thin out across the antinodes. Grain size/alpha vary; grains on a node are larger and more opaque.
Grain colours come from the palette: mostly the sand role, with minority phase-tint and ground grains weighted
by contrast against the plate. Beneath the grains a smooth sampled field (256-px offscreen, upscaled) tints
the two antinode phases in opposite palette colours by the sign of f, adds phase relief shading, and lays a
faint dust film along the nodes, so the plate is never flat between the lines. Sand Drift displaces a minority
of grains down a seeded drift vector as short streaks. Silent Node is the rare quiet state: a low mode, ~1,400
grains, tight σ, faint tints, smaller plate in a wider margin.

## Colour roles
The five palette colours are assigned as a permutation: Ground, Plate, Sand, and the two antinode phase tints,
so every colour is visibly used in the artwork itself. Ground is seeded Paper (lightest), Obsidian (darkest)
or Vivid chroma when a contrasting plate colour exists; plate/sand are then chosen to maximise plate/ground
and especially sand/plate contrast, with seeded jitter. All five colours also appear in the key strip.

## Families (12)
| Family | Figure |
|---|---|
| Square Plate [square-plate] | classic square-plate mode, modes 2–7, bow/clamp at a seeded edge point |
| Circular Plate [circular-plate] | true circle, nodal rings × sectors, bow on the rim |
| Twin Modes [twin-modes] | two square modes summed, interference figure |
| Bowed Edge [bowed-edge] | even×odd mode driven by a prominent bow at an edge midpoint |
| Centre Drive [centre-drive] | even modes, c = −1, centre post marker |
| Corner Drive [corner-drive] | fractional-c mode, clamp wedge on a seeded corner |
| Rectangular Plate [rectangular-plate] | plate follows the frame aspect (unmistakable rectangle in a square frame), mode counts follow the aspect |
| Degenerate Pair [degenerate-pair] | both signs superposed, symmetric nodal lattice |
| High Mode [high-mode] | modes 7–11, dense fine lattice, smaller grains |
| Low Mode [low-mode] | modes 1–4, bold simple figure, larger grains |
| Sand Drift [sand-drift] | mid mode with drift streaks and a higher drift floor |
| Silent Node [silent-node] | sparse quiet figure, few grains, faint tints |

Aspect adaptation: square/circular plates stay true and centred with ground around; the rectangular plate fills
landscape/portrait frames sensibly. Grain count scales with plate area, bounded for 4K.

## Traits (4)
Family · Palette · Ground (Paper / Obsidian / Vivid plus hex, e.g. `Paper · #EDEAE2`) · Mode
(e.g. `Mode 7×3 · 8,646 Grains`, with the real placed grain count; circular modes report rings×sectors).

## Verification
Headless Chrome harness (puppeteer-core, `/tmp`): contact sheet of all 12 families at 1:1 across A30 OG,
A30 VIB and NHL palettes, plus 16:9 / 9:16 large renders, judged visually at thumbnail size — nodal figures
legible and distinctive in every family, Silent Node genuinely quieter. Automated checks: 12 families ×
3 palettes × 3 ratios × 2 seeds (plus determinism re-renders, 330 renders total): fully painted (alpha 255
everywhere), same seed identical, different seeds differ, all 5 palette colours present within distance 10,
exactly 4 traits, `forcePattern` honoured. `node --check` clean. 4K timing on the shared VM is dominated by
the print-grain readback every engine pays; see the build report for measured numbers.
