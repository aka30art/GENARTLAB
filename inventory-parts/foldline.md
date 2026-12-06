# FOLDLINE (`foldline`) — original folded-beam sculpture engine

Module: `js/engines/foldline.js`, display name "FOLDLINE". An original
in-house engine: a single monumental folded beam / ribbon sculpture made
of joined trapezoidal plates with sharp architectural turns, set in huge
negative space on a deep gallery wall, with a flat offset shadow
silhouette, sparse registration ticks, and one eclipse disc interrupting
the beam. It is deliberately not a squiggle or flow line — the beam is
thick (roughly 10–16% of the short edge), faceted and plate-built, with
visible seams between plates and elongated hexagonal elbow plates at
every turn. Flat hard-edged colour only: no gradients, no alpha, no
grain.

## Composition families (4, uniform pool)

Force-pattern ids in brackets (test harness only; the shell never sets
them):

1. **Orbit** (`orbit`) — the beam loops around a focal void in 7–9
   straight runs, leaving a gap in the loop; the eclipse disc sits in
   the void, overlapping the beam's inner edge.
2. **Fold** (`fold`) — a zigzag folded beam of 6–7 vertices crossing
   the frame, with a drifting centreline; the disc overlaps an interior
   fold, pulled toward the centre.
3. **Ascent** (`ascent`) — a rising stepped beam: 3–4 long landings
   separated by sharp rises; the disc overlaps the summit.
4. **Return** (`return`) — the beam exits and re-enters the frame:
   either it leaves the far edge, turns outside the frame and comes
   back, or it makes a hairpin U-turn inside the frame. Beam ends exit
   the frame untapered; other families taper their end plates.

Continuous seeded variation: path vertex positions, loop radius/gap/
start angle/direction, fold amplitude and centreline drift, step run
and rise lengths, U-turn separation and variant, plate count (18–24+)
and plate widths (a seeded random walk shared between neighbouring
plates, so widths vary continuously along the beam), beam thickness,
shadow offset magnitude and diagonal direction, disc position and size,
registration-tick count (7–13) and placement. The same family rarely
repeats.

## Palette roles

No hardcoded colours. Darkest colour = ground (the deep gallery wall;
still the ground even when the palette has no truly dark colour).
Lightest colour = the flat offset shadow silhouette behind the whole
beam, the eclipse disc and most registration ticks — the contrast role,
guaranteed visible against the ground. The three middle colours cycle
across the trapezoidal plate faces and elbow plates, so every accent
appears on multiple plates (minimum 7 accent fills per colour in
testing). The eclipse disc is a lightest disc with a ground-coloured
bite offset toward the shadow, an accent ring and a small accent focal
dot, so it reads as an eclipse interrupting the beam. All five palette
colours are visibly used in every family.

## Aspect handling

Path points are defined in (u, v) space — u along the frame's long
axis, v along its short axis — and mapped onto the content rect of the
actual frame, so the path spans the frame at every ratio (1:1, 16:9,
9:16, 4:3, 3:4, 7:5, 5:7) without stretching or cropping a square
composition. Portrait frames get a more vertical path (u runs
bottom-to-top, so Ascent still rises). Plate thickness, seam width,
shadow offset, tick size and disc diameter all derive from the short
edge, and the eclipse disc is drawn as a true circle at every ratio.
Orbit's loop is intentionally elliptical in pixel space on non-square
frames so it spans the content rect; the disc inside it stays circular.

## Traits (exactly 4, real)

Form (family name), Palette, Tension % (30–95%, drives fold amplitude,
loop irregularity, ascent climb, U-turn separation and plate-width
variation), Eclipse % (disc diameter as a percentage of the short edge,
20–38%).

## Originality

FOLDLINE is an original system designed for GENARTLAB. From general NFT
/ generative-art research it takes only principles, not any collection's
imagery: one strong recognisable system per piece, a silhouette that
reads at thumbnail size, and deliberate negative space around a single
monumental form. No existing collection, artist's work or trademarked
mark is copied or referenced in the geometry.

## Verification

Stub-canvas Node harness (no visual/browser render check): every family
forced × 2 palettes (a dark-ground palette and a no-dark palette) × 3
ratios (1:1, 16:9, 9:16) × 2 seeds, each rendered twice plus a
different-seed run, plus all 7 ratios smoke-tested per family — 172
runs, 0 failures: same seed reproduces identical op-log hash, different
seeds differ, every palette colour recorded in fill/stroke styles,
exactly 4 traits (Form/Palette/Tension %/Eclipse %), `coloursUsed`
equals the palette. Max 544 recorded draw ops (bounded well under
6,000 at any size; geometry is size-independent). Accent-fill check over
200 runs: every middle colour filled at least 7 times per artwork.
800-seed unforced distribution: Orbit 199, Fold 209, Ascent 192,
Return 200. `node --check` passes; no `Math.random`, DOM, offscreen
canvas, `ImageData` or gradients in the file. Not verified: real-browser
pixel rendering / visual check that each family reads as intended.
Integration (script tag, README/INVENTORY rows) is left to the parent.
