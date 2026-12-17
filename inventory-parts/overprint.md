# OVERPRINT (`overprint`): risograph intersection (17 Dec 2026)

File: `js/engines/overprint.js` · Registered id `overprint`, name `OVERPRINT` · Original engine, no source file.

## Concept
Built from the user's eight reference posters (one series): flat saturated
ground, a large white line/dot construction, and a dark near-black shape laid
over it — where the two overlap the ink turns saturated red. The intersection
is the accent; nothing else is coloured. Print grain, soft glow at some
edges, minimal bold poster compositions. Reference constructions: offset
rounded-rect contours with capsule, dotted morphing form with rounded
triangle, contour square with horizontal bar, wireframe polyhedron with disc,
dotted-circle sphere with offset disc, radial spokes disc with square,
flat split disc with vertical bar, vertical-line ring with horizontal bar.
Original system, visual language only — nothing traced or copied.

Construction: the construction is a replayable drawing. It is drawn in the
lightest colour, the occluder shape is filled dark (darkest colour darkened
toward black, pure darkest as an inner echo), then the same construction is
replayed in the accent colour clipped to the occluder path — so the accent is
exactly the geometric overlap, crisp-edged, like two riso inks overprinting.
A fifth-colour misregistration ghost of the construction sits a few pixels
off-register under the main pass. Rare Misprint state (~5%): the ghost throws
far off-register and the accent pass shifts with it, so the accent fringe
spills past the occluder edge. Printer's colour key bottom-right, riso grain.

Palette roles: most blue-leaning saturated mid = ground, lightest =
construction, darkest = occluder, most contrasting saturated remaining mid =
intersection accent, last mid = misregistration ghost — so all 5 colours are
in the artwork itself on every palette.

Distinct from TUNNEL (contours compress to a focus, no occluder), SPHERA
(tangent sphere field), PHOSPHOR (dotted channel-split point cloud) and
SPECTRA (refractive optics). OVERPRINT's core logic is overprint
intersection: two flat layers, accent only where they cross.

## Geometry: full canvas
Construction and occluder are scaled/cropped to the frame edges at every
aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7): bars span past the
edges, discs/forms crop hard, lattices and halftones run edge to edge.
Circles stay true circles.

## Families (12)
Offset Capsule, Dotted Morph, Contour Square, Wireframe Polyhedron,
Dotted Sphere, Radial Spokes, Split Disc, Line Ring, Halftone Wave,
Concentric Arcs, Grid Lattice, Spiral Bar.

## Traits (exactly 4)
Family · Palette · Occluder (shape + frame coverage %, rare Misprint) ·
Construction (real line/dot mark count).
