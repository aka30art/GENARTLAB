# VESSEL (`vessel`) — original still-life engine

Module: `js/engines/vessel.js`, display name "VESSEL". An abstract still
life of monumental vessels: silhouetted amphora / vase / totem forms built
from stacked profile curves, patterned bands, a flat shadow, a
horizon/table line and a sun disc, in huge negative space. Sophisticated
poster / still-life hierarchy — one dominant form, quiet ground, hard
edges, no gradients.

## Composition families (4, uniform pool)

1. **Amphora** (`amphora`) — a single dominant vessel with a seeded
   off-centre placement, optional handles and an elliptical mouth opening.
2. **Pair** (`pair`) — two vessels in dialogue. Landscape/square: side by
   side on one table line, the companion shorter and behind. Portrait:
   stacked/offset — the companion stands on a higher shelf line on the
   opposite side, the main vessel below in front.
3. **Totem** (`totem`) — a column of 3–5 stacked vessel segments with
   seeded widths (widest at the base, near the top, or between), dark
   foot separators and a mouth on the top segment.
4. **Fragment** (`fragment`) — broken vessel shards (one tall leaning
   shard plus 4–7 smaller shards scattered along the table, each with a
   surviving painted band) around one whole vessel.

Profile generator: every vessel is a symmetric filled silhouette from a
seeded width profile — mouth, neck, shoulder, belly, taper, foot —
smoothstep-interpolated between control points and divided into
horizontal bands of seeded unequal height. Form biases (amphora: narrow
neck, wide belly; vase: wide mouth, high shoulder; segment: barrel-like)
are continuous ranges, not fixed shapes. Handles appear sometimes;
selected bands carry a flat motif row (dots, diamonds or ticks) clipped
to the silhouette, and a flat ground-colour highlight strip sometimes
runs down the body. A backdrop variant (none / gallery arch outline /
accent ring) sits behind the main vessel. Continuous seeded variation:
profile widths, vessel height, band count and heights, motif rows,
shadow length and direction, disc position and size.

## Palette roles

No hardcoded vessel colours. Lightest colour = gallery ground filling the
frame; darkest = flat shadow, ink outline, horizon line and foot; the
three remaining accents (most saturated leading) fill the vessel bands —
every accent appears on the main vessel's bands — plus the shards and the
sun disc. Band motifs use ink or ground. Flat solid colour only: no
gradients, no alpha.

## Aspect handling

Vessel height is a fraction of frame height and vessel half-width is
capped by frame width and centre position, so all seven ratios
(1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) adapt per axis: portrait vessels
grow taller and narrower, landscape vessels spread along the table, and
Pair switches between side-by-side and stacked/offset by orientation.
The horizon/table line sits at the main vessel's foot and the shadow is
capped to the frame edge. The sun disc and motif dots are true circles
at every ratio; only vessel mouths are ellipses, by design (a seen
opening), inset at the vessel top.

## Traits (exactly 4, real)

Form (family name), Palette, Bands (real band count on the main vessel;
for Totem, the total band count across the column), Height % (main
vessel height as a percentage of frame height; for Totem, the column).

## Originality

The governing principle is a single recognisable silhouette held in
negative space — the still-life/poster idea that one monumental form,
a table line, a flat shadow and a disc are enough. VESSEL is an original
system built on that principle: its own seeded profile generator, band
division, motif rows, family layouts and palette-role assignment, with
no copied artwork, motif library or external source geometry.
