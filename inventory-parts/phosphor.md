# PHOSPHOR (`phosphor`): dotted RGB-split parametric oscilloscope (17 Dec 2026)

File: `js/engines/phosphor.js` · Registered id `phosphor`, name `PHOSPHOR` · Original engine, no source file.

## Concept
Built from the user's Threads reference (@maxdrekker, "Automatic", approved by the user:
"Yes, build an engine from the Threads reference too"): three looping animations on pure
black — fine stippled contour lines made of tiny separate points (LED matrix / CRT / point
cloud), strands split into offset red/green/blue channels like chromatic aberration,
cyan/magenta/yellow/white where the dots converge. Forms: nested concentric ellipses
(wireframe orb flipping its axis), an infinity bow-tie of nested dotted loops pinching to a
bright white centre knot, stacked elliptical rings morphing into tall diagonal loops.
Lissajous / harmonograph / spirograph oscilloscope language. Original system, visual
language only — nothing copied. Static engine: every output is one frozen phase/morph
state; the seeded phase parameter means different seeds catch different moments.

Construction: each family emits parametric strands, resampled by arc length into evenly
spaced points (capped). Every point is drawn as three channel dots offset along a seeded
split vector (three mid palette colours, hue-ordered, kept pure, LED-square dots batched
per colour) plus a smaller round convergence dot in the lightest colour on the true curve,
with a sparse additive bloom — fringes read as separated channels, overlaps and centres
read white-hot. A faint LED dot matrix and soft centre glow sit behind the form. Rare
Convergence state (~5%): split collapses almost to zero, form burns in the convergence
colour with channel ghosts. Printer's colour key bottom-right, ±2 mono grain.

Distinct from RESONANCE (filled geometric modules + motif islands), VORTEX LINES
(continuous stroked linework on paper grounds), SPECTRA (scene refracted through a
modelled optic; split is a boundary fringe, here the split IS the drawing), TENSIONWORK
(exact taut bands, solid strokes) and APEIRON (translucent laminae recursing to a limit
point). No existing engine draws with separated point-cloud dots or freezes a morphing
oscilloscope phase.

## Geometry: full canvas
Always fills the whole canvas (user rule, 15 Dec 2026): form scaled to the frame on both
axes and cropped by it, LED matrix edge to edge, every family, every aspect ratio
(1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7). The reference's centred-on-black negative space
gives way to the rule: compose large, dots reaching the edges.

Palette roles: darkest colour = ground (darkened toward black when it is bright/saturated,
so the form glows on near-black as in the reference; the pure darkest colour stays in the
artwork as the LED matrix dots), three mids hue-ordered = channel dots, lightest =
convergence core and glow. All five colours in the artwork on A30 OG/VIB and sports
palettes alike, not only neon-on-black.

## Families (12)
| Family [id] | Form / morph |
|---|---|
| Orb Globe [orb-globe] | Nested meridian ellipses flipping axis with phase + parallels + outer ring |
| Lemniscate [lemniscate] | Nested Bernoulli bow-tie loops pinching to centre knot |
| Stacked Rings [stacked-rings] | Elliptical rings stacked, ring height morphs with phase |
| Diagonal Loops [diagonal-loops] | Tall ellipses offset along a diagonal |
| Harmonograph [harmonograph] | Damped two-frequency pendulum webs, phase-shifted strands |
| Spirograph [spirograph] | Hypotrochoid rosettes, nested scale/rotation |
| Torus Knot [torus-knot] | (p,q) torus-knot projections, nested scales |
| Saddle Web [saddle-web] | Hyperbolic-paraboloid grid projection, phase tilts it |
| Lissajous Cage [lissajous-cage] | Coprime-frequency Lissajous strands, phase spread |
| Wave Lattice [wave-lattice] | Crossing sine-wave rows/columns, interference |
| Rose Orbit [rose-orbit] | Rhodonea roses nested with rotation |
| Helix Cylinder [helix-cylinder] | Helix strands round a cylinder + ring stack |

## Traits (4)
Family · Palette · Phase (morph angle + channel split, rare `· Convergence`) · Strands
(real counted strands and dots drawn, e.g. `21 Strands · 15.9k Dots`).

## Verification
`tools/phosphor-check.js` (headless Chrome, real page): 51 engines / 661 families / 18
sets / 428 palettes, 0 page errors, all 51 engines generate through the shell; PHOSPHOR 504
matrix renders (12 families × 3 palettes — A30 OG, A30 VIB, NHL — × 7 ratios × 2 seeds)
painted, deterministic, seeds differ, all 5 colours in pixels, exactly 4 traits,
forcePattern honoured, edge coverage worst 5.2% / median min-edge 26.1% against the 4%
pass line; 1,000-seed distribution family min/max 72/93, Convergence ~4.8% of sample; 4K
timing 255–493 ms; dedupe simulation 1,000,000 specs / 0 duplicates. Contact sheet (12
families + RESONANCE/VORTEX LINES/SPECTRA/TENSIONWORK comparison row) and singles read
visually against the reference description over iterations (ground darkening for CRT feel,
Lissajous coprime fix, saddle fill, dot-render optimisation). `node --check` clean; seeded
rng only, no `Math.random`; dot counts capped by arc-length resampling, no offscreens, no
full-frame ImageData. Not pushed at time of writing — push needs the user's explicit
go-ahead.
