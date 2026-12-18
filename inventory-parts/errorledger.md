# ERRORLEDGER (`errorledger`): pixel / dither engine (18 Dec 2026)

File: `js/engines/errorledger.js` · Registered id `errorledger`, name `ERRORLEDGER` ·
Original engine, no source file.

## Concept and research
User decision (18 Dec 2026, main chat): codixel engine YES, straight into the
RANDOM ROW rotation once live. Research: mankidev/codixel (GitHub, MIT) is a
pixel-art skill for AI coding agents. Its transferable patterns, adopted here
as ideas with an original implementation (no codixel code or text copied):
dither **only where two colour bands meet** (flat bands + a dither strip —
never dither everywhere, never a smooth blur), hue shifting along a palette
ramp, selective outline with rim light on the lit side (selout), soft dithered
blobs/orbs, and a field function mapped through a palette. Combined with the
classic dither canon: Bayer ordered matrices (4x4/8x8), Floyd-Steinberg and
Atkinson error diffusion, halftone screens, pixel sorting, macroblock
displacement. MIT attribution: pattern inspiration from mankidev/codixel.

Every family computes a procedural luminance field on a coarse cell grid
(~84 cells on the short edge at any output size, so the same artwork reads at
phone width and at 4096), normalises it across the full ramp, and quantises
it to the five palette colours sorted dark-to-light. Most families quantise
as flat bands with a Bayer dither strip only near band boundaries, keeping
the image crisp posterised pixel art. Cells are hard squares (halftone
family: hard dots on a wobbled screen lattice). A one-cell perforated ledger
margin (checker ink/second-ramp cells, light ticks, accent corners) frames
every output like a print register; printer's colour key bottom-right; no
grain (pixel crispness is the point). Rare **Ledger Error** state (~5%): one
vertical slice offset and band-inverted, a torn page in the ledger.

Distinct from PHOSPHOR (dotted point-cloud strands, channel split on black),
GRID SIGNAL (signal/broadcast compositions), SPHERA (smooth tangent spheres)
and OVERPRINT (riso intersection replay; its halftone is an occluder
construction, here the screen is the image). Nothing else in the lab
quantises a field through real dither algorithms.

## Families (12)
Bayer Cascade (terraced field, Bayer 8x8 strip) · Error Diffusion
(Floyd-Steinberg on a radial field) · Atkinson Drift (Atkinson diffusion,
6 taps, warped flow) · Halftone Screen (dot radius from field, colour from
level) · Pixel Sort Falls (column segments sorted by luminance) · Dither
Monolith (stepped slab, selout rim light, banded sky) · Checker
Interference (two checker frequencies + rings) · Glyph Rain (abstract 3x5
pixel glyphs in falling columns) · Threshold Landscape (banded sky, pixel
sun, stepped ridge layers) · Quantised Orbs (sphere shading, bands + dither
strip, codixel's ball) · Scanline Static (row displacement, static bursts,
scanline darkening) · Datamosh Blocks (macroblock displacement/flattening).

## Traits (exactly 4)
Family · Palette · Grid (counted cells, e.g. `80×80 Cells`) · Density
(mean quantised level % + mean quantisation error %, e.g.
`48% · Error 7%`; rare `· Ledger Error` appended).

## Verification
`tools/errorledger-check.js` PASS: 55/709/20/478, 504 matrix renders, edge worst 14% / median 51.6%, distribution 70/96, Ledger Error 56/1000, 4K 26-68 ms, dedupe 1,000,000/0. See README.md ERRORLEDGER section. Not pushed
at time of writing — push needs the user's explicit go-ahead; once live it
joins the RANDOM ROW rotation per the 18 Dec decision (rotation update is
outside this engine delta).
