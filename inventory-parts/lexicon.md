# LEXICON (`lexicon`) — original monumental sign-language engine

Original engine designed in-house for GENARTLAB. Module:
`js/engines/lexicon.js`, display name "LEXICON". Parent integration
(index.html script tag, README/INVENTORY rows) is separate; this fragment
covers the engine file only.

## Concept

A museum plate of an unknown script: one huge central glyph built from
thick strokes, bars, arcs, wedges and dots on an invisible coarse grid,
with smaller marginal glyphs and a segmented seal disc, and lots of
negative space. Every piece carries a thin plate frame and a segmented
plinth rule under the composition, like an inscription plate.

Glyphs come from a seeded stroke grammar, not a symbol library: a spine
architecture (vertical, horizontal or diagonal backbone) plus a
counter-bar, a forced curved stroke (semicircle arc, ring or dot), a
forced wedge-or-diagonal, then free strokes drawn from vertical /
horizontal / diagonal bars, semicircle arcs with continuous tilt,
triangular wedges, dots and small rings, anchored to jittered invisible
grid points with continuous lengths and proportions. One stroke-width
ratio per piece (7.5–12.5% of the glyph cell's short side) is shared by
main, companion and marginal glyphs. Symmetry is occasional: the main
glyph is asymmetric ~42% of the time, vertical-mirror ~36%,
horizontal-mirror ~12%, rotational ~10% (mirror copies share the base
stroke's colour; strokes on the axis are not duplicated). Continuous
seeded variation: stroke count, glyph proportions, stroke width,
symmetry, marginal glyph count (3–6), seal size, plate alignment and
accent rotation, so the same family rarely repeats.

## Composition families (4, uniform pool)

1. **Monogram** (`monogram`) — single dominant glyph; marginal glyphs
   down one side in landscape/square, in a row across the top in
   portrait; small seal disc stamping over a lower corner.
2. **Column** (`column`) — vertical stack of 3–5 glyphs (principal
   glyph in the middle, accent divider dots between), becoming a row in
   landscape; two tiny marginal glyphs in the free corners, corner seal.
3. **Triptych** (`triptych`) — three framed glyph panels with accent
   ticks and a tiny marginal glyph in each panel corner; panels form a
   row in landscape/square and stack in portrait; seal stamps over the
   composition's lower edge.
4. **Seal** (`seal`) — main glyph inside a large segmented ring seal
   with an inner hairline ring carrying accent dots; marginal glyphs
   around it (side columns in landscape, rows above/below in portrait,
   corners in square).

## Palette roles

No hardcoded colours (fallback palette only when none is passed, which
the shell never does). Lightest colour = paper ground filling the whole
frame; darkest = main glyph ink (spines always ink, plate frame and
panel frames ink); the remaining three colours are accents colouring
selected main/companion strokes (spread through each glyph so every
accent appears in the principal glyph), the marginal glyphs (one lead
accent each, cycling), the seal ring segments (each accent three times,
ink between) and the plinth rule segments (each accent twice). Every
accent therefore appears multiple times in every family, and all 5
palette colours are always visibly used. Flat hard-edged solid
fills/strokes only; no alpha, gradients, text or fonts.

## Aspect handling

Glyph specs are generated aspect-independently (same seed = same glyphs
at every ratio), then each glyph's bounding box is fitted to its
content rect per axis with proportions clamped (aspect 0.68–1.32 × a
seeded 0.88–1.12 proportion factor) so glyphs adapt to the frame
without stretching into ribbons. Arcs, dots, rings and the seal are
true circles (radius from the cell's short side) at all seven ratios
(1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7). Column becomes a row in
landscape; triptych panels stack in portrait; monogram marginals move
from side column to top row in portrait; seal marginals move between
side columns, top/bottom rows and corners by axis.

## Traits (exactly 4, real)

Script (family name), Palette, Strokes (actual number of strokes drawn
for the principal glyph, mirror copies included; principal = the sole
glyph in Monogram/Seal, the middle glyph in Column/Triptych), Seal %
(seal disc/ring outer diameter as a percentage of the frame's short
edge — a small corner seal of roughly 14–23% in Monogram/Column/
Triptych, the large ring in Seal, capped by the content rect).

## Originality

Invented sign language from first principles: a stroke grammar with
continuous parameters, not a character set. Explicitly not ASCII or
cell-grid glyphs (no fixed cell matrix, no per-cell on/off pattern) and
not real letters of any alphabet (every main glyph mixes curved and
wedge/diagonal strokes with its bars, lengths/positions jitter off the
invisible grid, proportions vary continuously). No copying of
Autoglyphs or any existing collection: the recognisable silhouette is
the museum-plate composition itself (monumental glyph, marginal
inscriptions, segmented seal, plinth rule), and trait rarity comes
from the real parameter space (family × stroke count × seal size ×
symmetry/proportion variation), not from borrowed glyph forms.

## Verification

See the build report for the stub-canvas harness results (forced
families × palettes × ratios, same/different seed, all colours, exactly
4 traits) and `node --check`. No DOM, offscreen canvas, ImageData,
gradients, text or `Math.random` in the engine; bounded op counts
(well under ~250 strokes per piece). Not verified: real-browser pixel
rendering / visual check that each family reads as intended.
