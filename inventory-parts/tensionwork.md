# TENSIONWORK (`tensionwork`) — original peg-and-string engine

Module: `js/engines/tensionwork.js`, display name "TENSIONWORK". An
original in-house engine: a set of pegs is laid out on a disciplined
ground and a taut string wraps a subset of them using true
external-tangent segments and arcs around each peg, pass after pass at
slightly growing wrap radii, so the piece reads as a physical string
construction. Pegs are finished as solid discs with a ground centre
dot, ground discs with a thick coloured rim, or concentric targets.
Density ranges from a sparse handful of pegs in huge negative space to
a dense woven field; one family fills the wrapped body with a flat
translucent palette colour. Otherwise flat hard-edged colour: no
gradients, no grain.

## Wrap families (weighted pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Orbit** (`orbit`, ~42%) — taut external-tangent wrap around the
   convex-hull pegs, plus an inner wrap around the remaining pegs'
   hull on alternate passes when there are enough of them (the
   wrapped-subset idea).
2. **Weave** (`weave`, ~28%) — greedy nearest-neighbour path through
   every peg, alternating external and internal tangents (and tangent
   side) per segment/pass, so the string weaves in and out; arcs take
   the shorter sweep so the string hugs each peg.
3. **Body** (`body`, ~16%) — hull wrap with the enclosed body filled
   in one bag colour at flat alpha (0.50–0.68).
4. **Sparse** (`sparse`, ~14%) — 5–9 larger pegs, wide margins, huge
   negative space, single hull wrap.

Peg layouts (seeded, independent of family): grid subset, scattered
with minimum separation, recursive-subdivision clusters, and ring(s)
— an ellipse adapted to the frame, sometimes two rings plus a centre
peg. Non-sparse pieces have 16–35 pegs. Peg radii vary with occasional
large anchor pegs, capped by nearest-neighbour distance so every
tangent (including internal weave tangents) stays geometrically
valid. Tension is continuous and drives pass count (4–10), string
weight and wrap-radius spread; there are always at least four passes.

## Palette roles

No hardcoded colours. Ground is chosen by relative luminance: the
darkest colour when the palette has a genuinely dark colour
(luminance < 0.25), otherwise the lightest colour as a paper ground
when genuinely light (> 0.60), otherwise the darkest. The other four
colours feed a shuffled bag whose first cycle holds each colour once;
string passes (always ≥ 4), the Body fill and peg finishes draw from
the bag, so every non-ground colour appears substantially in every
render — an integrated guarantee, not token marks (minimum 2
fill/stroke ops per non-ground colour over 240 forced runs, and the
first four passes alone already cycle all four colours; in Body the
fill plus first passes cover all four). All five palette colours are
visibly used in every family.

## Aspect handling

Margins, layout counts and peg radii derive from the short edge and
adapt per axis, so 1:1, 16:9, 9:16, 4:3, 3:4, 7:5 and 5:7 all fill
their frame without stretching or cropping a square composition; the
ring layout's ellipse adapts to the frame while pegs remain true
circles at every ratio. Counts are normalised, never pixel-scaled:
max 761 draw ops / 580 line+arc segments in testing, bounded at any
output size.

## Traits (exactly 4, real)

Wrap (family name), Palette, Pegs (actual peg count), Tension %
(18–98%, drives pass count, string weight and wrap-radius spread).

## Originality

TENSIONWORK is an original system designed for GENARTLAB. From
general generative-art research (the peg-and-string family of work
associated with Dmitri Cherniak's Ringers) it takes only principles:
a subset of pegs, tangent-arc wrapping, layout/scale/wrap variation,
spare-to-dense range and a rare filled body. No algorithm, artwork,
name, palette or parameter set from any existing collection is
copied; the layouts, wrap geometry, colour bag, families and traits
are this engine's own.

## Verification

Stub-canvas Node harness (no visual/browser render check): every
family forced × 3 palettes (dark-ground, light/paper-ground and
mid-tone) × 3 ratios (512×512, 512×288, 288×512) × 2 seeds, each
rendered twice plus a different-seed run — plus 400 unforced renders
per engine and all 7 ratios smoke-tested per family. Combined with
RIBBONCURRENT: 488 counted runs, 0 failures: same seed reproduces
identical op-log hash, different seeds differ, every palette colour
recorded in fill/stroke styles in every run (including all 400
unforced), exactly 4 traits, `coloursUsed` equals the palette.
Unforced distribution over 400: Orbit 167, Weave 114, Body 64, Sparse
55. Peg counts sampled over 200 renders: 5–9 in Sparse, 16–35
otherwise. `node --check` passes; no `Math.random`, DOM, offscreen
canvas, `ImageData` or gradients in the file. Not verified:
real-browser pixel rendering / visual check that each family reads as
intended, including that weave arcs hug pegs as intended.
Integration (script tag, README/INVENTORY rows) is left to the parent.
