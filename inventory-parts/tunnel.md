# TUNNEL (`tunnel`): eccentric contour tunnel (17 Dec 2026)

File: `js/engines/tunnel.js` · Registered id `tunnel`, name `TUNNEL` · Original engine, no source file.

## Concept
Built from the user's four reference images: one large op-art form built from many
nested outlines of the same shape, each successive contour shrunk geometrically
toward an eccentric focal point, so bands compress on the focus side and expand on
the far side and the flat poster form reads as a tunnel/vortex with depth. Black
bands, thin white lines, one saturated accent core at the focus, flat saturated
ground. Reference shapes: ellipse with oval core, pentagon-house with core disc at
its apex, rounded square with rounded-square core, capsule with disc core near the
top. Original system, visual language only — nothing traced or copied.

Construction: the outer boundary is sampled by polar angle (every family shape is
star-convex); each contour is the same boundary scaled about the focus by a
geometric progression, so band thickness thins toward the core everywhere and
fastest on the side the focus leans to. Disc-core families blend the innermost
contours into a true circle around the focus; shape-core families keep a miniature
of the form. One full ring band plus the outer rim carry the fifth palette colour.
Echo contours of the same shape ripple out through the ground to the frame edges.
Rare Negative state (~5%): light bands, dark lines, dark ground. Printer's colour
key bottom-right, ±2 mono grain.

Distinct from RETINAL (continuous domain-warped field, no discrete form), GENESIS
(flat pattern field re-coloured inside one disc), SPHERA (field of tangent
spheres), RONDA (flat Bauhaus disc posters) and ORBITAL (celestial plates).
TUNNEL is a single eccentric contour tunnel — one form, one focus.

## Geometry: full canvas
Always fills the whole canvas (user rule, 15 Dec 2026): the form is scaled with
directional boundary extents so it crosses every frame edge at every aspect ratio
(1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7), ground showing only in the corners with
echo contours running through it, focus and core always inside the frame. Form
proportions adapt to the frame for frame-shaped families; upright families keep
their proportions and crop. Disc cores stay true circles.

Palette roles: darkest colour darkened toward black = bands (pure darkest returns
as the innermost band), lightest = lines, most saturated mid = ground, most
contrasting remaining mid = core, last mid = ring band + rim. All five colours
appear in the artwork itself, on muted A30 OG and neon/sports palettes alike.

## Families (12)
| Family [id] | Shape / focus behaviour |
|---|---|
| Ellipse Tunnel [ellipse-tunnel] | Ellipse, oval core, focus leaning any direction (reference 1) |
| Pentagon House [pentagon-house] | House pentagon, disc core at the apex (reference 2) |
| Rounded Square [rounded-square] | Superellipse square, miniature-square core (reference 3) |
| Capsule [capsule] | Stadium capsule, disc core toward the top (reference 4) |
| Triangle Peak [triangle-peak] | Triangle, disc core toward the apex |
| Hexagon [hexagon] | Hexagon, miniature-hexagon core |
| Arch [arch] | Semicircular arch, disc core toward the crown |
| Teardrop [teardrop] | Pinched teardrop, disc core toward the tip |
| Diamond [diamond] | Diamond, miniature-diamond core |
| Twin Focus [twin-focus] | Two tunnels splitting the frame along its long axis |
| Spiral Focus [spiral-focus] | Focus spirals as contours shrink, vortex twist |
| Corner Vortex [corner-vortex] | Focus toward a corner, form cropped hard diagonally |

## Traits (4)
Family · Palette · Focus (direction + eccentricity %, rare `· Negative`) · Bands
(real contour count + core size, e.g. `42 Bands · Core 12%`).

## Verification
`tools/tunnel-check.js` (headless Chrome, real page): 52 engines / 673 families /
18 sets / 428 palettes, 0 page errors, all 52 engines generate through the shell;
TUNNEL 504 matrix renders (12 families × 3 palettes — A30 OG, A30 VIB, NHL — ×
7 ratios × 2 seeds) painted, deterministic, seeds differ, all 5 colours in pixels,
exactly 4 traits, forcePattern honoured, edge coverage (non-modal % in outer 2%
band) worst 4.7% / median min-edge 24.8% against the 4% pass line; 1,000-seed
distribution family min/max 70/105, Negative 45/1000; 4K timing 240–445 ms;
dedupe simulation 1,000,000 specs / 0 duplicates. Contact sheet (12 families +
RETINAL/GENESIS/SPHERA/RONDA comparison row) and singles (A30 OG, A30 VIB, NHL,
F1) read visually against the four references over several iterations (capsule
boundary fix, core size/colour roles, directional extents so pointed forms cross
every edge, echo contours through the ground, band density). `node --check`
clean; seeded rng only, no `Math.random`; bounded ops, no offscreens, no
full-frame ImageData. Not pushed at time of writing — push needs the user's
explicit go-ahead.
