# LOOMSTATE (`loomstate`) — original woven-tapestry engine

Original engine designed in-house for GENARTLAB. Module:
`js/engines/loomstate.js`, display name "LOOMSTATE". Not yet wired into
the shell (no index.html / README / INVENTORY change in this step).

## Concept

Textile logic as abstract composition: warp bands (vertical threads) and
weft bands (horizontal threads) cross over/under each other, and a large
central motif is formed by thread colour changes inside the weave — or,
in Aperture, the woven field opens to reveal concentric layered colour
beneath. Controlled rhythm with one disruption: a single slipped-thread
slit (dark opening, light backing, short thread ends) in a corner
quadrant away from the centre.

It is deliberately not a generic checker/grid: band widths vary (wide
bands and narrow pinstripes among near-pitch bands), the over-under rule
changes per family, each cell is drawn as a thread bar inset across its
width and long along its run (warp-over cells read vertical, weft-over
horizontal) with a warp-shadow tick on its trailing edge, motif cells
keep that thread orientation, and frayed thread-end ticks — coloured by
their own band, irregularly missing — finish all four edges into the
dark ground border.

## Composition families (4, uniform pool)

1. **Plain Weave** (`plainweave`) — balanced 1-over/1-under field with a
   central motif band along the long axis: repeating stepped diamonds
   woven into a band whose ground is the least-saturated accent with
   warp-shadow over-cells and lightest edge threads.
2. **Twill** (`twill`) — diagonal twill rhythm (2-over/2-under stepping
   diagonally, seeded direction) around a large central woven motif.
3. **Tapestry** (`tapestry`) — weft-faced field: weft threads dominate
   with sparse warp flecks (warp over ~1 cell in 7), large central
   geometric motif woven in by recolouring.
4. **Aperture** (`aperture`) — plain-weave field opened at the centre
   (disc or diamond opening): weave cells inside the opening are
   omitted, revealing concentric layered shape/disc beneath (darkest
   ground layer outermost), with a lightest rim and frayed thread ends
   protruding into the opening.

Central motif shape variant (Twill/Tapestry): diamond, disc, octagon or
stepped square, in concentric levels (lightest edge level, then accents
cycling, lightest again near the centre) with non-equal level widths so
the centre stays small. Continuous seeded variation: thread counts and
band widths, band colour-sequence templates/offsets, motif scale and
shape variant, twill direction, disruption quadrant/position, fray
lengths and gaps — the same family rarely repeats.

## Palette roles

No hardcoded colours. Darkest colour = warp shadow / ground edge:
full-canvas ground visible at the border and in the gaps between
threads, every ~7th warp band, shadow ticks, aperture ground layer.
Lightest colour = weft highlight threads: every ~6th weft band, edge
pinstripe frame, motif edge/centre levels, band edge threads, aperture
rim, disruption backing. The three remaining accents (most saturated
leads) cycle repeatedly through warp bands, weft bands and motif
levels. All five palette colours are used solidly and repeatedly in
every family; flat hard-edged fills only, no gradients, no alpha.

## Aspect handling

Thread pitch derives from the short edge (22–34 threads across it);
warp count scales with width and weft count with height, so thread
cells stay near-square at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5 and 5:7 — no
stretched or cropped square composition. The motif/aperture is centred
and sized from the short edge; discs are true circles (radius in px on
both axes). The plain-weave motif band runs along the long axis
(horizontal in landscape, vertical in portrait).

## Traits (exactly 4, real)

Weave (family name), Palette, Threads (total warp + weft band count
actually drawn), Aperture % (motif/aperture diameter as % of the short
edge; for Plain Weave, the motif-band thickness as % of the short
edge).

## Originality

Original composition system built from weaving first principles —
over/under interlace rules, weft-faced tapestry structure, motif by
thread recolouring, frayed edges — not copied from any existing artwork,
textile pattern or engine. Design principles: repetition as
counterweight (the regular interlace rhythm is set against one large
central motif/aperture and exactly one disruption, so order and
interruption balance each other) and palette discipline (fixed
darkest/lightest/accent roles, every colour recurring in the threads
themselves rather than applied decoration).

## Verification

`node --check` passes. Stub-canvas Node harness: every family forced
(`options.forcePattern`) × all 7 aspect ratios × 3 palettes × 2 seeds,
each rendered twice plus a different-seed run (168 configurations) —
non-blank, same seed reproduces identical op-log hash, different seeds
differ, every palette colour recorded in fill/stroke styles, exactly 4
traits (Weave/Palette/Threads/Aperture %), 0 failures. Op counts
bounded: max ~2.9k draw ops at 4096×2304 (limit 8k). 1,200-seed
distribution sweep: families 289–318 each, all colours used every time,
Threads 42–64 and Aperture % 42–84 at 1:1. No Math.random / DOM /
offscreen / ImageData / gradients in loomstate.js (comment mention
only). A crude rasterised preview of the four families was eyeballed
during development (motif contrast, band weight and disruption
visibility tuned from it). Not verified: real-browser pixel rendering.
