# STRATAFIELD (`stratafield`) — stratified-landform relief engine

Designed in-house 6 Dec 2026; **rebuilt 11 Dec 2026 (v2, "relief")**
after the user's review: "Strata field is not bad but feels off
somehow". Module: `js/engines/stratafield.js`, display name
"STRATAFIELD".

## What was off in v1 (diagnosis from real-browser renders)

1. **Staircase edges.** The elevation bands were filled as an 80-row grid
   of rectangles, so every stratum boundary was a visible pixel
   staircase — it looked low-resolution at every size.
2. **Camouflage, not landform.** Five near-equal sine waves dominated the
   heightfield, so plates read as random camo blobs and the named
   landform (ridge, basin, delta, crater) was invisible.
3. **Flickering colour.** Band order deliberately maximised luminance
   jumps between neighbours, so strata flickered instead of layering.
4. **Unreadable texture.** Thousands of short random dashes with no
   light logic you could read — noise rather than hatching.
5. **No relief.** A flat plan view with no light/shadow rhythm or depth;
   plus an inset plate border that boxed the frame.

## v2 concept

An invented landform seen from a raised oblique viewpoint and built,
like sedimentary rock, from hundreds of stacked terrain slices. A
seeded analytic heightfield — broad swells with a 1/f-like amplitude
falloff (so the landform leads) plus one landform feature — is cut into
parallel depth slices painted back to front: each slice is a filled
silhouette from its terrain profile down past the frame foot, so nearer
slices occlude farther ones and the relief reads in real perspective
(back rows compress toward a high horizon, front rows open up and lift
harder; back rows also see a wider strip of terrain). Consecutive
slices are grouped into **geological beds** of varied thickness (thin
laminae ~22%, regular beds, occasional massive beds) and each bed owns
one palette colour, so colour strata bend over every ridge and sag
through every valley like folded rock.

Each slice is worked with three texture registers driven by a seeded
light from the upper left or right:

- **Shadow** — five cumulative tonal ink strips on faces turned away from
  the light (shade deepens smoothly; run ends interpolated to the exact
  threshold crossing so shade edges are curves, not steps), plus
  engraved hatch lines — extra contours offset inside the strip whose
  count rises with shadow depth.
- **Light** — a rim stroke in the bed's lighter neighbour colour along
  crests facing the light, and sparse highlight grains (stipple) on lit
  faces.
- **Contour** — a fine ink line along every slice profile, heavier on bed
  boundaries; in compressed far rows only every other interior contour
  is drawn, so colour stays open instead of turning to mud.

Hierarchy: landform silhouette and bed colour first, light-and-shadow
rhythm second, line texture as the close-up detail.

## Families (12; ids for the test harness in brackets)

1. **Ridge** (`ridge`) — a bent main ridge running mostly across the view
   with a parallel secondary ridge, falling away to the sides.
2. **Basin** (`basin`) — an elliptical rimmed depression.
3. **Delta** (`delta`) — 4–6 carved channels with levee banks fanning
   toward the viewer over a sloping fan surface (reads as pleated folds).
4. **Eclipse** (`eclipse`, rare, ~6%) — radial crater: rim ring, sunken
   centre, outer apron, offset crescent bite.

## Palette roles

No hardcoded colours. Unique palette colours are ordered by luminance.
Bed colours follow a seeded **luminance walk** (mostly one step,
sometimes two, reflecting at the ends, occasional direction changes),
so neighbouring beds relate tonally. A share check measured in
on-screen height (counting only slices tall enough to show open fill)
guarantees every colour owns ≥ 8% of the visible bed area. Ink
(contours, shadow strips, hatching) is the darkest colour; rims and
grains use each bed's lighter neighbour. Bed fills are opaque flat
colour; alpha is used only for texture over the fills.

## Aspect handling

Horizontal terrain units are short-edge units from the frame centre, so
the landform is never stretched; wider frames see more terrain to the
sides, taller frames get more depth (more slices). The first slices
start above the top edge, the last run past the bottom, and every slice
extends past both side edges, so the plate is covered edge to edge at
every ratio (no border). Slice count (80–340) and profile samples
(190–480) depend only on aspect and traits, never pixel size, so 4K
costs the same number of path operations as the preview.

## Traits (exactly 4, real)

Terrain (family), Palette, Frequency (Low/Standard/High — swell
frequency and slice density), Zoom (Close/Standard/Far — terrain scale
and relief strength).

## Originality

STRATAFIELD is an original system designed for GENARTLAB. It takes only
general principles that are common property in generative art and
landscape drawing — a seed as a coordinate in a parameter space, a
heightfield, stacked silhouette slices in oblique view, hatching for
shade, zoom / frequency as named traits (the layered-landscape family
of work associated with Matt DesLauriers' Meridian was a quality
reference only). The heightfield, landform families, bed construction,
light/texture logic, palette roles and trait definitions are its own;
it does not copy, trace or adapt any existing collection's algorithm,
composition, palette or output.

## Verification (11 Dec 2026, headless Chrome, real shell)

`tools/ribbon-strata-check.js`: 29 engines register and Generate with 0
failures; shell shows Terrain/Palette/Frequency/Zoom and "colours used
5/5". 2,044 STRATAFIELD renders (all 292 palettes × 7 ratios, 360 px):
0 exceptions, 0 unpainted pixels (full canvas), every palette colour
present as an exact pixel in every render, exactly 4 traits.
Distribution: Ridge 626, Basin 672, Delta 623, Eclipse 123 (6.0%). Same
seed reproduces pixel-identically. 4K render 0.29–1.04 s (16:9 fastest,
1:1 slowest). Contact sheet (all 4 terrains, all 7 ratios):
`/workspace/stratafield-contact-sheet.png` on the build box.


## Families added 13 Dec 2026 (12-family minimum, batch 8)

Now 12 families. The original four keep their exact code paths and rng order.

- Mesa [mesa]: flat caprock plateau and buttes (superellipse footprints) with steep scarps and talus.
- Dune Sea [dunes]: asymmetric transverse dunes, gentle windward and steep lee faces, sinuous crests.
- Terraces [terraces]: a hill quantised into flat paddy steps with crisp risers.
- Volcano [volcano]: summit cone with a caldera and radial gullies.
- Canyon [canyon]: a meandering gorge incised into three stepped walls.
- Karst Towers [karst]: a field of steep, rounded limestone towers.
- Fold Belt [fold]: plunging ridge-and-valley folds.
- Rift Valley [rift]: a graben floor with an axial stream between stepped, back-tilted fault blocks.
New families damp the background swells (per-family factor) so the landform leads; the bed, light and texture system is unchanged. Unforced pool: Eclipse stays ~6%, the other 11 share the rest.
