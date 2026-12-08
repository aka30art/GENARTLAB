# CHEVRONFIELD (`chevronfield`) — stacked parallel chevron engine

Module: `js/engines/chevronfield.js`, display name "CHEVRONFIELD".
Added 8 Dec 2026 from the user's reference image (stacked parallel
chevrons in orange + cream on a dark ground, their lengths forming a
pointed silhouette, some arms wholly cream, some with cream tips).
Local only, not pushed — push awaits user go-ahead.

## Concept

A field of thin parallel chevrons stacked down the frame. Every row
is one chevron (two arms meeting at an apex) drawn 2–3 times in
parallel offset strokes, exactly like the reference. The chevrons
point up (apex at the top, arms splaying down-left and down-right)
or, less often, down; the apex angle (75–115°), the row spacing and
the length envelope all vary per render, and the apex column drifts
slightly down the field, so the stacked Vs form a pointed
leaf/flame silhouette. Each arm is segmented: a long main run in
the dominant accent and a shorter tip in the lightest colour; ~12%
of arms run wholly in the lightest colour. Sparse "signal" rows
(every 10th–12th) run wholly in the first secondary accent, and
every apex carries a small dot in the second secondary accent.

## Families (uniform pool)

Force-pattern ids in brackets (test harness only; the shell never
sets them):

1. **Pointed** (`pointed`) — one pointed leaf/flame envelope: lengths
   rise from a point at the top to a maximum just past mid-height,
   then taper (the reference shape).
2. **Stepped** (`stepped`) — the envelope holds flat for a block of
   rows then jumps to the next level (staircase).
3. **Wave** (`wave`) — the envelope is a sine with 2–3 lobes, so the
   silhouette ripples in and out down the field.
4. **Split** (`split`) — the field is two pointed blocks with a
   clear gap band between them, each block its own pointed envelope.

Continuous seeded variation: apex angle 75–115°, point-up 70% /
point-down 30%, apex column 44–56% of width with a small sinusoidal
drift, row count 24–64 by short edge, 2–3 parallels per row, arm
split point 62–78%, whole-cream arms ~12%, cream/secB tips.

## Palette roles

Darkest colour = ground fill (the reference's dark ground); lightest
colour = the cream of the tips / whole cream arms; the most vivid of
the remaining three (vivid = 0.6 × saturation + 0.4 × luminance, so
the accent is saturated *and* bright enough to stand off the dark
ground) is the dominant chevron colour (the reference's orange); the
other two are secondary accents, sorted dim-to-bright — the dimmer
is the signal rows, the brighter is the apex dots. All five palette
colours are used in every render: ground as fill, accent as most
chevrons, cream as tips/arms, signal rows and apex dots. When no
palette is supplied, a reference-like fallback (dark olive ground,
orange accent, cream) is used.

## Aspect handling

Rows come from the frame height, chevron lengths from the frame
width, apex angle is a true angle in both axes, so landscape and
portrait both fill the frame with no stretching or cropping; arm
vertical reach is capped so arms never run off the frame edge in
the pointing direction (bottom rows taper naturally). Draw ops are
count-bounded (rows capped at 64, at most 3 parallels per row,
2 arms, 2 segments each + 1 apex dot): max 2,511 ops at 4096
(≤215 ms).

## Traits (exactly 4, real)

Family (envelope name), Palette, Apex ° (the apex angle actually
drawn), Rows (chevrons actually drawn).

## Originality

A full standalone engine. The Genesis engine's "Chevron Lines"
pattern is a single tiled pattern inside a 24-pattern system
(sine-profile lengths, drifting apex, disc overlay); CHEVRONFIELD
is a deeper dedicated system — four envelope families, segmented
arms with accent tips, parallel strokes per row, signal rows and
apex dots, and its own palette-role grammar (darkest ground,
vivid accent, dim-to-bright secondary accents). No geometry is
shared with it.

## Verification

Real node-canvas PNG renders (scripts in /tmp/canvas-test:
verify-new.js, opcount-new.js) read visually, not stub counts:
every family forced × 3 palettes (NHL Toronto Maple Leafs, Abyssal
Kelp Cathedral, Candy Bubblegum Frequency) × 3 ratios (1:1, 16:9,
9:16) × 2 seeds, each twice plus different-seed — 1,584 checks
across both new engines, 0 failures: non-blank, same seed
reproduces byte-identical PNG, different seeds differ, all 5
palette colours present in pixels (antialias-aware check: pixels
lying on the ground→colour blend segment), exactly 4 traits.
1,000-seed distribution sweep across all 282 palettes (cycled):
Pointed 253 / Stepped 226 / Wave 272 / Split 249, 0 colour misses,
0 trait misses. `node --check` passes; no `Math.random`, DOM,
offscreen canvas, gradients or `ImageData`.

Visual verdict vs reference: the Pointed family at thumbnail size
reads as the reference — stacked parallel chevrons, pointed leaf
silhouette, dominant accent + cream tips on a dark ground, with
the signal rows and apex dots adding the two secondary accents.
Two real bugs found and fixed during the visual read: (1) the first
version pointed the chevrons sideways (apex right, arms one-sided)
and read as a diagonal lattice, not a chevron stack — rebuilt to
point up/down with arms splaying both sides of a central apex
column; (2) the accent rule was most-saturated only, which picked
a dark mid-blue disc/chevron colour on Leafs — changed to the
vivid rule (saturation + luminance) so the accent always stands
off the dark ground.
