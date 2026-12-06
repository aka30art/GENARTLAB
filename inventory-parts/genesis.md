# Genesis (`genesis`)

- **Source:** the Genesis Engine space built earlier in this workspace
  (`~/workspace/ts-spaces/genesis-engine/index.html`, duplicate-proof
  version) — exact generator code recovered, not rebuilt.
- **Extracted:** `~/workspace/genesis-universal/js/engines/genesis.js`,
  display name "Genesis", `supportsExternalPalette: true`. Added to the
  shell 6 Dec 2026 at the user's request (14 engines total).

## Tech / identity
Canvas 2D. Seven pattern systems — Scales, Vortex, Pill Bars, Zigzag
Rings, Lens Columns, Triangles, Warped Grid. Framed artwork: one geometric
field fills the frame, a large disc re-colours the field elements inside
it. Flat, hard-edged, no gradients or texture. Parameters are continuous
(disc centre/size, phase, rotation, element scale) as in the
duplicate-proof original; density 10–22, disc 35–65% of the field.

## Shell vs engine
- **Engine (kept):** the 7 pattern draw functions, geometry helpers,
  colour-role builder, parameter ranges/formulas.
- **Shell (dropped):** palette sets/selector, seed/fingerprint registry
  (the universal shell supplies seeded rng + dedupe), Generate/export/
  batch/gallery UI, ZIP writer.

## Palette roles
Original Genesis rule: frame/background = lightest colour; field elements
cycle round-robin through ALL remaining colours in palette order; disc
elements cycle through the same colours with the start shifted by one, so
every colour appears in both zones and the disc reads as re-coloured
field. Grout outlines use the background colour. With no external palette,
fallback is the original reference DNA (cream `#D8CFA6`, near-black
`#22221E`, vermilion `#E8491D`); the shell always passes a palette.

## Aspect handling
Frame margin 4.5% of the short edge; field fills the remaining W×H rect.
Disc stays a true circle, diameter = Disc % of the SHORT field edge,
centre a fraction of each axis. Element size is set from short
edge/density; counts adapt per axis (Scales/Vortex rows+columns, Pill
columns+segments, Lens decay across full width, Triangles/Warped cell
counts per axis, Zigzag rings to the farthest corner). No stretching or
cropping.

## Traits
Pattern, Palette, Density, Disc % — the user's original Genesis trait
categories, all real values (pattern drawn, density used, disc diameter
as % of short field edge).

## Verification
Stub-canvas harness 6 Dec 2026: Genesis × 3 palettes (Abyssal Bloom,
NHL Teams, Candy Static) × 7 ratios × 2 seeds, each twice (84 runs) —
non-blank, same seed reproduces identical op-log hash, different seeds
differ, all palette colours recorded, exactly 4 traits; 200-seed coverage
sweep produced all 7 patterns with all colours used every time.
