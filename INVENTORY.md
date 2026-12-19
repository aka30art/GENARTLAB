# INVENTORY — GENARTLAB

Extraction of the pure art engines from the user's uploaded HTML files
(first 10, plus 4 more added 6 Dec 2026: Finite Infinity, Grid Signal,
AIRFIELD, MONOLITH).
Originals in `workspace/user/files/` are untouched. Each engine module in
`js/engines/` contains only art generation/drawing logic — no page UI, no
DOM controls, no download code — adapted to the universal adapter interface
(see README.md). External palettes are applied universally to ALL engines
(user decision): every engine accepts `options.palette` and uses all colours
in the palette; geometry/pattern identity is kept, colours come from the
universal palette. Per-engine sections below (from the extraction workers)
note what had to change and flag where universal palette application
genuinely changes an engine's identity.

## Summary

| File | Engine id | Tech (original) | Separable? | In shell? | 4 traits |
|---|---|---|---|---|---|---|
| VIRELITH.html | virelith | Canvas 2D | Yes, clean | Yes | Mode, Palette, Detail, Tree Islands |
| Cool_shit_Gen.html | cool-shit-gen | Canvas 2D | Yes | Yes | Layout, Palette, Grid Size, Negative Space |
| contour_field_engine.html | contour-field | SVG paths | Yes, replayed on Canvas 2D | **Removed 8 Dec 2026** | Contours, Palette, Warp, Rotation |
| VORTEX_LINES.html | vortex-lines | Canvas 2D, seeded | Yes | Yes | Density, Palette, Disc %, Stripe Angle |
| LINEFORM.html | lineform | Canvas 2D | Yes | **Removed 8 Dec 2026** | Family, Palette, Density, Thickness |
| Lines_and_circles.html | lines-and-circles | — fragment, palettes only, **no drawing code** | **No engine present** | **No — excluded** | — |
| SPECTRA_Unlimited_Random_Palettes.html | spectra | Procedural SVG (original); rebuilt 11 Dec 2026 as Canvas 2D per-pixel refractive optics, 5 optics | Yes, replayed on Canvas 2D via Path2D (original) | Yes (rebuilt 11 Dec 2026) | Optic, Palette, Glass, Scene |
| gradient_morphism_engine_v1.html | gradient-morphism | Canvas 2D | Yes | **Removed 11 Dec 2026** | Family, Palette, Elements, Glass Panels |
| GRIDS_DENZA.html | grids | Canvas 2D (500×750 portrait), 12 compositions (5 added in the 12-family minimum batch 5) | Yes | Yes | Composition, Palette, Symmetry, Background |
| RESONANCE.html | resonance | Canvas 2D, 12 layouts (5 added in the 12-family minimum batch 5) | Yes | Yes | Layout, Palette, Density, Texture |
| FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html | finite-infinity | Canvas 2D (v3 13 Dec 2026: flat Bauhaus restoration of v1, Swiss scale, name-true flat geometry, colour key, ±2 grain) | Yes | Yes | Category, Palette, Fusion, Plate |
| grid_signal_batch_engine__1.html | grid-signal | Seeded SVG builder, replayed on Canvas 2D | Yes | Yes | Layout, Palette, Bands, Marks |
| AIRFIELD_Pure_SVG_Studio_3_1_4K_PNG__2.html; v2 rebuilt 13 Dec 2026 | airfield | Canvas 2D: analytic stream functions + potential-flow islands, Jobard-Lefer even streamlines, tapered velocity-weighted ribbons, isobars, 12 archetypes (5 added in the 12-family minimum batch 5) | Yes | Yes | Composition, Palette, Flow behaviour, Atmosphere |
| MONOLITH_Structural_Intelligence_v1.3_4K_SVG.html | monolith | Canvas 2D (SVG export was a PNG wrapper) | Yes | Yes | System, Palette, Frame, Rings |
| Genesis Engine space (ts-spaces/genesis-engine/index.html) | genesis | Canvas 2D, 7 pattern systems | Yes, exact code recovered | Yes (added 6 Dec 2026) | Pattern, Palette, Density, Disc % |
| Designed in-house (ice hockey / NHL) | blueline | Canvas 2D, 7 play families | Original engine, no source file | **Removed 8 Dec 2026** | Play, Palette, Tempo %, Markings % |
| Original gallery engine (NFT-principles analysis) | foldline | Canvas 2D, 4 forms | Original engine, no source file | Yes (added 6 Dec 2026) | Form, Palette, Tension %, Eclipse % |
| Original gallery engine (NFT-principles analysis) | lexicon | Canvas 2D, 4 scripts | Original engine, no source file | Yes (added 6 Dec 2026) | Script, Palette, Strokes, Seal % |
| Original gallery engine (NFT-principles analysis) | sectional | Canvas 2D, 4 structures | Original engine, no source file | Yes (added 6 Dec 2026) | Structure, Palette, Storeys, Void % |
| Original gallery engine (NFT-principles analysis) | loomstate | Canvas 2D, 4 weaves | Original engine, no source file | Yes (added 6 Dec 2026) | Weave, Palette, Threads, Aperture % |
| Original gallery engine (NFT-principles analysis) | vessel | Canvas 2D, 4 forms | Original engine, no source file | Yes (added 6 Dec 2026) | Form, Palette, Bands, Height % |
| Designed in-house (pipeline routes) | manifold | Canvas 2D, 4 route families | Original engine, no source file | **Removed 8 Dec 2026** | Route, Palette, Pressure %, Junctions |
| Designed in-house (highway interchanges) | flyover | Canvas 2D, 12 civil-engineering interchange typologies (rebuilt 11 Dec 2026; 6 added in the 12-family minimum batch 5) | Original engine, no source file | Yes (added 6 Dec 2026, rebuilt 11 Dec 2026) | Typology, Palette, Levels, Terrain |
| Designed in-house (urban intersections) | crossroads | Canvas 2D, 12 district families | Original engine, no source file | Yes (added 6 Dec 2026) | District, Palette, Blocks, Signals |
| GART study (gartbook.com, "1% disorder") | desordre | Canvas 2D, 4 families | Original engine, no source file | **Removed 8 Dec 2026** | Pattern, Palette, Disorder %, Clearings % |
| GART study (Descartes / Apollonian gasket) | apollonian | Canvas 2D, 4 families, exact tangency | Original engine, no source file | **Removed 11 Dec 2026** | Generation, Palette, Depth, Balance |
| GART study (Truchet / aperiodic tiling) | one-tile | Canvas 2D, 4 families | Original engine, no source file | **Removed 11 Dec 2026** | Tile, Palette, Scale, Drift % |
| GART study (Voronoi cells / flow) | voronoi-flow | Canvas 2D, 4 families | Original engine, no source file | **Removed 8 Dec 2026** | Cells, Palette, Flow %, Relief |
| User reference images (8 Dec 2026) | chevronfield | Canvas 2D, 4 envelope families | Original engine, no source file | **Removed 8 Dec 2026** | Family, Palette, Apex °, Rows |
| User reference images (8 Dec 2026) | solarfan | Canvas 2D, 12 fan families | Original engine, no source file | Yes (added 8 Dec 2026) | Fan, Palette, Disc %, Lines |
| User reference images (8 Dec 2026) | columncity | Canvas 2D, 12 height-profile families | Original engine, no source file | Yes (added 8 Dec 2026) | Pattern, Palette, Columns, Height % |
| User reference images (8 Dec 2026) | diamondnest | Canvas 2D, 4 cell-geometry families | Original engine, no source file | **Removed 8 Dec 2026** | Pattern, Palette, Cells, Rings |
| User reference images (8 Dec 2026) | lunar-grid | Canvas 2D, 12 phase-field families | Original engine, no source file | Yes (added 8 Dec 2026; restored 10 Dec 2026 alongside LUNAR ABBR) | Pattern, Palette, Grid, Full % |
| User reference images (8 Dec 2026) | lunar-abbr | Canvas 2D, 4 phase-field families | Original engine, no source file | Yes (added 8 Dec 2026 as LUNAR GRID, reworked 10 Dec 2026 as LUNAR ABBR) → **Removed 11 Dec 2026** | Pattern, Palette, League, Full % |
| User reference images (8 Dec 2026); v2 rebuilt 12 Dec 2026 | orbital | Canvas 2D, 12 families (Orrery, Binary Waltz, Eclipse Alignment, Resonance Web, Comet & Belt, Tilted Observatory; 6 added in the 12-family minimum batch 6), true 3D Keplerian orbits + shaded spheres | Original engine, no source file | Yes | Family, Palette, Optics, Bodies |
| Op-art research + user reference sheet (11 Dec 2026) | retinal | Canvas 2D ImageData strips, per-pixel domain-warped fields, 19 field families (8 added 11 Dec 2026) | Original engine, no source file | Yes (added 11 Dec 2026) | Field, Palette, Warp, Chroma |
| Light research + user's 10 light-sculpture references (11 Dec 2026) | lamella | Canvas 2D ImageData strips, analytic row-span rasteriser, float additive light + filmic shoulder + grain, 20 form families (8 added 11 Dec 2026) | Original engine, no source file | Yes (added 11 Dec 2026) | Form, Palette, Dispersion, Laminae |
| Hybrid of VIRELITH × RIBBONCURRENT (12 Dec 2026, user request) | alluvion | Canvas 2D, potential-flow river field + strictly collision-free disc-chain ribbon packing (no Layered mode; islands at visual radius in the collision test), 12 families | Original engine, no source file | Yes (added 12 Dec 2026) | Family, Palette, Packing, Relief |
| User's 10 Posterlad / Czech neo-Bauhaus reference boards (13 Dec 2026) | kapsula | Canvas 2D crisp vector fills: exact tangency, tangent hulls, concave fillet bridges, spandrels, integer module grids, registration key + print grain, 12 families | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Structure |
| User's 10 Posterlad / Czech neo-Bauhaus reference boards (13 Dec 2026) | velum | Canvas 2D crisp-edged translucent veils with multi-stop linear / radial / conic gradients, alpha layering (screen on obsidian), registration key + print grain, 12 families | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Optics |
| User's 10 Posterlad / Czech neo-Bauhaus reference boards (13 Dec 2026) | trakta | Canvas 2D turtle centrelines (lines + tangent arcs) stroked as nested parallel stripes, alternating over/under weave with knockout halos, registration key + print grain, 12 families (5 added in the 12-family minimum batch 4) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Cadence |
| Spun out of TRAKTA's Track Circuit family (13 Dec 2026, user request) | circuita | Canvas 2D turtle centrelines (lines + exact arcs) stroked as 5-11 exact offset lanes with per-lane accents, alternating over/under bridges with knockout halos, ringed stations + interchange hubs, registration key + print grain, 12 families (5 added in the 12-family minimum batch 4) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Layout |
| Spun out of TRAKTA's Woven Curves family (13 Dec 2026, user request) | weft | Canvas 2D turtle centrelines (lines + exact arcs: Truchet, mirror-curve knots, S-arc plaits, rounded loops) stroked as 5-11 exact offset lines, alternating over/under weave with knockout halos and collision pruning, twill/basket lattice rule, registration key + print grain, 12 families (5 added in the 12-family minimum batch 4) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Weave |
| Spun out of TRAKTA's United Chains family (13 Dec 2026, user request) | catena | Canvas 2D rigid stadium / ring links placed by chord along swaying, draping, coiling centrelines, face-on / edge-turned alternation with progressive twist, 5-11 offset lines per link, two-crossing interlock with strict over/under and knockout halos, geometry audit + calmer re-seed, registration key + print grain, 12 families (5 added in the 12-family minimum batch 4) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Links |
| Spun out of KAPSULA's Capsule Totem family (13 Dec 2026, user request) | totema | Canvas 2D crisp flat vector fills: exact circular-cap pills, tangent discs, half-pill arches, horseshoes with cradled discs, nested concentric capsules, integer-pixel module stacks with flush or hairline joins, registration key + print grain, 12 families (5 added in the 12-family minimum batch 2) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Structure |
| Spun out of KAPSULA's Circular Lock family (13 Dec 2026, user request) | ronda | Canvas 2D crisp flat vector fills: exact discs, pole-tangent nested eyes, solved mutually tangent disc clusters, external-tangent hulls / wedges / fillet bridges / long shadows / flat cylinders, terminator and eclipse moon slices, kissing disc grids, corner quarter arcs, registration key + print grain, 12 families (5 added in the 12-family minimum batch 2) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Geometry |
| Spun out of KAPSULA's Serpent Chain family (13 Dec 2026, user request) | serpenta | Canvas 2D crisp flat vector fills: exact line + circular-arc centrelines (turtle paths, 90°/180° grid bends, analytically solved arc-and-straight waves) stroked as rounded tubes, colour-blocked segments, tangent inset discs, split-half beads, concave-fillet waist joints, fillet-bridged metaball disc chains, Bauhaus eye heads and caps, over/under knockout crossings, registration key + print grain, 12 families (5 added in the 12-family minimum batch 2) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Spine |
| Spun out of KAPSULA's Spandrel Dance family (13 Dec 2026, user request) | spandra | Canvas 2D crisp flat vector fills on integer-snapped module grids: exact quarter-circle tiles, concave spandrels, multi-band quarter fans, pinch-star astroids, vesica leaf lenses, half discs, pole-tangent Bauhaus eyes, paired-vault arcades, seigaiha scale fans, quadrant-split medallions, flush seams, registration key + print grain, 12 families (5 added in the 12-family minimum batch 2) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Tiling |
| Spun out of KAPSULA's Monolith Blocks family (13 Dec 2026, user request) | monolita | Canvas 2D crisp flat vector fills: integer-snapped monolith slabs with selective round / pill / quarter-round / chamfered corners, uniform channels, masonry and knockout reveals, punched oculi, pill slots and arch cutouts, ziggurat tiers, cantilever lintels, arch gateways, stelae, bento vaults and fault-sliced shifted obelisk strata; Paper / Obsidian / Chroma grounds, printer's colour key, ±2-level mono grain, 12 families (5 added in the 12-family minimum batch 3) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Massing |
| Spun out of KAPSULA's Perspektiva Grid family (13 Dec 2026, user request) | perspekt | Canvas 2D crisp flat vector fills: exact one-point projective, oblique and isometric / dimetric quads painted back to front with a 1px same-colour edge seal (no seam cracks): corridor bays, extruded 3-face columns, folding stair flights, telescoping faceted frames, checker planes and polar warps, portal reveals, radial runway stripes and exponential cross-bands; Paper / Obsidian / Chroma grounds, printer's colour key, ±2-level mono grain, 12 families (5 added in the 12-family minimum batch 3) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Projection |
| Spun out of KAPSULA's Tromino Mosaic family (13 Dec 2026, user request) | tromina | Canvas 2D crisp flat vector fills: unified outlines of polyomino cell unions on integer-snapped module grids, inset by even-pixel hairline channels or flush seams, circular convex arcs + concave elbow fillets, DSATUR graph colouring, Golomb L-tromino tilings around a hero eye, packed L/T/Z/U/I polyominoes, Pixel Life strata, staircase chevrons, nested L-brackets / U-frames, tatami-rule domino weaves (DFS, 0 cross faults), tetromino vaults with holes / slots / quarter inlays; Paper / Obsidian / Chroma grounds, printer's colour key, ±2-level mono grain, 12 families (5 added in the 12-family minimum batch 3) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Mosaic |
| Spun out of KAPSULA's Horizon Totem family (13 Dec 2026, user request) | horiza | Canvas 2D crisp flat vector fills: integer-exact horizon split, flat sky bands, sun / moon discs (solid, horizontally sliced, ringed, crescent via even-odd clip, halo ring) cut by the horizon, earth strata, grounded totem stacks, rhythmic tiers of geometric trees, pill-topped / slanted / stepped monoliths, analytic stepped pill-stripe water reflections, circular-arc scalloped and sweeping dunes, nested arch shrines with eclipses, even-odd cut viaducts mirrored into striped water; Paper / Obsidian / Chroma grounds, printer's colour key, ±2-level mono grain, 12 families (5 added in the 12-family minimum batch 3) | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Ground, Horizon |
| F1 circuit study (13 Dec 2026, user request) | apex | Canvas 2D filleted-polygon / spline circuits fitted per aspect and clearance-validated, circuits only on the plain edition ground with the FIA coordinate grid (no scenery; scenery and runoff removed 13 Dec 2026), infield silhouette tint + hatch, elevation drop shadow, multi-layer asphalt ribbon with sector-coloured shoulders and seeded varied thickness (about 0.9-6% of the short side, bold favoured, clearance-clamped), two-tone kerbs, numbered corners (T1..Tn), apex markers, seeded warp for per-seed variety, tape-measure tension laws (standout folds, spring tension tightening corners, Archimedean double-spiral coils, blade twist / flip, tape graduations + hook), pit lane + garages, checkered line + grid, lap-simulated telemetry racing line, sector / DRS / corner ticks, over/under bridge (Figure-Eight); Blueprint / Paddock / Chroma editions, colour key, ±2-level mono grain, 12 families | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Edition, Telemetry |
| Stadium study (13 Dec 2026, user request; reworked to aerial views, then sculptural stadiums, then one centred stadium inspired by real built stadiums, 13 Dec 2026) | tribuna | Canvas 2D top-down view of exactly one whole stadium centred on the canvas, no surroundings: forms based on real stadiums (quarry stands, helix ramp towers, arch over bowl, woven lattice, cushion skin, sail shell, saddle velodrome, tent canopy, petal roof, ring canopy, silver dome, wavy canopy) with offset tier bands of varied thickness, seat rows, roofs, pitch markings, brutalist flat shadows; Bauhaus colour field, blueprint grid or board-marked concrete behind; print grain | Original engine, no source file | Yes (added 13 Dec 2026) | Family, Palette, Composition, Capacity |
| Tape-measure study (14 Dec 2026, user request) | taut | Canvas 2D tape measures threading bolts and nuts: exact belt paths (signed-radius common tangents + arcs) from cases at the edges round fasteners to riveted hooks; standout buckling folds, twist / flip to the plain back, slack bows and retraction coils; curved blade with cm ticks, numbers, metre boxes and 48.74 cm diamonds; family over / under laws; cases with clip, lock and coil badge; hex / round-head bolts, nuts, giant nut, washers from above; Pegboard / Cutting Mat / Drafting Grid / Flat Field grounds, colour key, ±2-level mono grain, 12 families | Original engine, no source file | Yes (added 14 Dec 2026) | Family, Palette, Composition, Hardware; five seeded coverage levels after RINGERS (Whisper → Saturated, forceCoverage) |
| Museum-five study (15 Dec 2026, user request: analyse all engines, create 5 new distinctive gallery/museum engines) | chladni | Canvas 2D cymatic nodal sand: real plate-mode maths (square/rectangular cos modes, circular Bessel-like rings/sectors, degenerate-pair union), thousands of grains rejection-sampled onto nodal lines, antinode phase tints, physical plate with screws/clamps, bow/drive point, engraved mode label, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 15 Dec 2026) | Family, Palette, Ground, Mode |
| Museum-five study (15 Dec 2026) | tracery | Canvas 2D Gothic stained glass: true two-centred pointed arches, tangent foil rings, lancets with colonnettes, flamboyant mouchettes, plate tracery, cloister arcade, mirrored balanced glass colouring, lead lines, stone wall, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 15 Dec 2026) | Family, Palette, Ground, Lights |
| Museum-five study (15 Dec 2026) | diatoma | Canvas 2D microscopy specimen plate: centric/pennate/radiolarian frustules with exact symmetry, ribs, counted areolae pores, spines, satellite specimens, reticle, scale bar, caption plaque, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 15 Dec 2026) | Family, Palette, Ground, Specimen |
| Museum-five study (15 Dec 2026) | crease | Canvas 2D origami crease systems: Miura, waterbomb, Yoshimura, twist folds, herringbone/diamond tessellations, crane base, hyperbolic paraboloid; facets tile exactly (shared vertices, clipped at sheet edge), mountain solid / valley dashed, adjacency-graph colouring, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 15 Dec 2026) | Family, Palette, Paper, Folds |
| Museum-five study (15 Dec 2026) | quasicrystal | Canvas 2D exact aperiodic tiling: Robinson-triangle subdivision at φ (Penrose kite & dart / rhombus classes, decagonal rosette, inflation I–III, cartwheel, sun & star, Ammann bars, diffraction spots at exact vertices), colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 15 Dec 2026) | Family, Palette, Ground, Order |
| User reference image + "Suburban" direction (16 Dec 2026) | suburban | Canvas 2D flat aerial interchange over a parcelled suburb: broad pale dual carriageways and full-width slip ramps merging seamlessly with soft level shadows and dashed lane markings over housing plots/rooftops, cul-de-sac loops, allotments, pitch, parks/ponds, warehouse roofs and striped fields; seeded season, rare Rush Hour, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 16 Dec 2026) | Family, Palette, Season, Suburb |
| User reference image, op-art sphere grid (17 Dec 2026) | sphera | Canvas 2D tangent sphere field: offset concentric crescent arcs internally tangent at the highlight pole, chromatic luminance sequence, lens-eye stack along the light axis, saturated crescent rim, star gaps, smooth seeded light-direction fields (wave/radial/vortex/checker...), rare Inverted, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 17 Dec 2026) | Family, Palette, Light, Spheres |
| Threads reference @maxdrekker "Automatic" (17 Dec 2026, user approved) | phosphor | Canvas 2D dotted point-cloud parametric forms (orb ellipses, lemniscate bow-tie, stacked rings, harmonograph, spirograph, torus knot...) resampled by arc length, RGB-style channel split from palette mids + lightest convergence core/bloom, LED dot matrix, frozen morph phase per seed, rare Convergence, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 17 Dec 2026) | Family, Palette, Phase, Strands |
| User reference images, op-art concentric offset contours (17 Dec 2026) | tunnel | Canvas 2D single eccentric contour tunnel: nested outlines of one shape (ellipse, pentagon-house, rounded square, capsule, triangle, hexagon, arch, teardrop, diamond, twin/spiral/corner focus) shrunk geometrically about an eccentric focus, near-black bands, thin light lines, saturated core at the focus, fifth colour as ring band + rim, echo contours through the ground to the edges, rare Negative, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 17 Dec 2026) | Family, Palette, Focus, Bands |
| User reference images, risograph overprint posters (17 Dec 2026) | overprint | Canvas 2D overprint intersection: white line/dot construction (offset capsule contours, dotted morph, contour square, wireframe polyhedron, dotted sphere, radial spokes, split disc, line ring, halftone wave, concentric arcs, grid lattice, spiral) replayed in accent clipped to a dark occluder shape so the accent is exactly the overlap, fifth-colour misregistration ghost, rare Misprint, colour key, riso grain, 12 families | Original engine, no source file | Yes (added 17 Dec 2026) | Family, Palette, Occluder, Construction |
| User direction, skip-hire company world (17 Dec 2026) | chainlift | Canvas 2D skip-hire yard scenes: trapezoidal ribbed skips with lifting lugs and heaped loads, chain-lift trucks (hydraulic A-arms, link chains landing on lugs, nested stack of six), RoRo containers on hooklift subframes, sorting bays, transfer shed with conveyor, excavator/loader, weighbridge, fencing, industrial skyline, one top-down yard plan; rare Golden Hour, colour key, ±2 grain, 12 families | Original engine, no source file | Yes (added 17 Dec 2026) | Family, Palette, Fleet, Load |
| User decision, codixel-inspired pixel/dither engine (18 Dec 2026) | errorledger | Canvas 2D pixel/dither field quantisation: procedural luminance field on a cell grid mapped through the palette ramp as flat bands with Bayer dither only where bands meet (codixel pattern, MIT inspiration, original code), Floyd-Steinberg + Atkinson error diffusion, halftone screen, pixel-sort falls, glyph rain, selout monolith, perforated ledger margin; rare Ledger Error, colour key, no grain, 12 families | Original engine, no source file | Yes (added 18 Dec 2026) | Family, Palette, Grid, Density |
| LAMELLA × FINITE INFINITY fusion (12 Dec 2026) | apeiron | Canvas 2D ImageData strips, analytic signed-distance lamina rasteriser (half-planes + round + hole), float additive light + bloom + auto-exposure + filmic shoulder + grain, 12 recursion families | Original engine, no source file | Yes (added 12 Dec 2026) | Family, Palette, Dispersion, Depth |

**One source file is a fragment, not an engine.** `Lines_and_circles.html`
(68 lines) contains `<!-- ... existing code ... -->` placeholders and palette
data only — no canvas, geometry, or render entry point. No geometry was
invented for it; its module preserves the palette data verbatim but is **not
loaded by the shell** (see index.html) so batches cannot contain
blank/placeholder output. It needs the complete original file from the user.
`GRIDS_FULL.html` was the same kind of fragment; the user then supplied the
complete `GRIDS_DENZA.html`, and GRIDS is now extracted and loaded. With the
4 engines added 6 Dec 2026, plus Genesis, the original BLUELINE
hockey engine and five original gallery-level engines later that day —
20 engines are in the shell. The fragment's MATTE/PASTEL palette data was extracted as palette sets
at the time, but those sets were removed in the 6 Dec 2026 wholesale
palette replacement (see Palette sets). Three further original engines
were designed in-house the same day at the user's request (pipeline
routes / highways / intersections — "Yeah design them"): MANIFOLD,
FLYOVER and CROSSROADS — 23 engines are now in the shell. A 24th
engine, BEADCHAIN, was added later the same day from the user's
watercolour bubble references (see "Genesis reference patterns,
complex RIBBONCURRENT, BEADCHAIN" at the end of this file). Four
further engines were built the same day from the gart_173 study
(inventory-parts/gart-173-study.md): DESORDRE, APOLLONIAN, ONE TILE
and VORONOI FLOW — 28 engines are now in the shell (see "GART
engines" at the end of this file). Six further engines were built
8 Dec 2026 from the user's six reference images (see "Reference-image
engines" at the end of this file): CHEVRONFIELD, SOLAR FAN, COLUMN
CITY, DIAMOND NEST, LUNAR GRID and ORBITAL — 34 engines are now in
the shell. 8 Dec 2026: eight engines were removed at the user's
direction — DIAMOND NEST, CHEVRONFIELD, VORONOI FLOW, DESORDRE,
MANIFOLD, BLUELINE, LINEFORM and CONTOUR FIELD — 26 engines are now
in the shell (see "Removed engines — 8 Dec 2026" at the end of this
file). 10 Dec 2026: LUNAR GRID was reworked into LUNAR ABBR (26
engines, same count), then restored alongside it at the user's
direction — 27 engines are now in the shell. 11 Dec 2026: RETINAL
(op-art domain-warp engine) was added after a research pass on
optical-illusion art — 28 engines are now in the shell (see
"Op-art research + RETINAL" at the end of this file). Later the same day
LAMELLA (laminated light engine) was added from the user's 10 light-
sculpture references and a research pass on light art and optics — 29
engines are now in the shell (see "Light research + LAMELLA" at the end
of this file). Also on 11 Dec 2026 RETINAL grew from 11 to 19 field
families (same engine count). Later on 11 Dec 2026 LAMELLA grew from
12 to 20 forms (same engine count).
Also on 11 Dec 2026 SPECTRA, TENSIONWORK and SELFSCRIPT were rebuilt
from scratch at the user's direction (same engine count; see
"SPECTRA, TENSIONWORK, SELFSCRIPT rebuilds" at the end of this file).
Later on 11 Dec 2026, five engines were
removed at the user's direction — Gradient Morphism, BEADCHAIN,
APOLLONIAN, ONE TILE and LUNAR ABBR (LUNAR GRID stays) — 24 engines
are now in the shell (see "Removed engines — 11 Dec 2026" at the end
of this file). 12 Dec 2026: two new hybrid engines were added at the
user's request ("try to combine Lamela & FINITE infinity, VIRELITH &
Ribbon Current and create brand new engines") — ALLUVION, fusing
VIRELITH's river hydrology and engraved islands with RIBBONCURRENT's
packed ribbons (see inventory-parts/alluvion.md), and APEIRON, fusing
LAMELLA's light laminae with FINITE INFINITY's recursions (see
inventory-parts/apeiron.md) — 26 engines are now in the shell. 13 Dec 2026:
ALLUVION was made strictly 100% no-overlap at the user's request (Layered mode
removed; Packing trait now reads No-Overlap · Tight / Balanced / Open).

## Palette sets

**Rebuilt again on 10 Dec 2026** (user decision: keep NHL, NBA and
Premier League exactly as-is; completely redo the other palette sets;
definitely include the user's two sets A30 OG and A30 VIB, which serve
as the reference for diversity and DNA). The 8 Chroma Forge sets below
were replaced by 8 new sets; NHL/NBA/Premier League are byte-identical
to the 6 Dec 2026 versions. The selector/registry now contain ONLY the
11 sets in the table below (12 since F1 Teams was added on 13 Dec 2026; 14 since the six generated A30 DNA sets were replaced by 8 quirky original sets on 13 Dec 2026).

| Set | Source | Palettes | Colours/palette | Extraction |
|---|---|---|---|---|
| A30 OG | A30-palette.pdf | 30 | 5 | Verbatim extraction (30 named palettes; 13 had 6 colours, 17 had 5); 6→5 rule: protect Background, Accent and darkest colour, drop the most redundant remaining colour (13 dropped, listed in workspace/genesis-palettes-staging/PALETTE-REBUILD-REPORT.md) |
| A30 VIB | Vibrant_Neon_30_Palettes.pdf | 30 | 5 | Verbatim extraction (30 × 6 colours, same 30 names in the same order as OG); 6→5 rule as above (30 dropped, listed in the staging report). Palette names carry a " VIB" suffix so names stay unique across the registry |
| Quiet Linen (`quiet-linen`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Very calm & chill: meditative morning light, matcha mist, warm oatmeal, foggy sage, river stone, unbleached paper. Sample: Matcha Morning, Unbleached Hour, Fog on the Sage Field |
| Thermal Spa (`thermal-spa`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Calm, misty & atmospheric: Japanese onsen & Nordic bathhouse — hinoki cedar, mineral turquoise, wet slate, warm steam cream, eucalyptus. Sample: Hinoki Steam, Mineral Spring Turquoise, Wet Slate Sauna |
| Moss & Clay (`moss-and-clay`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Earthy & calming: raw terracotta, kiln ochre, forest lichen, peat umber, chalk lime — grounded, tactile, organic stillness. Sample: Raw Terracotta Pot, Kiln Ochre Hearth, Forest Lichen Wall |
| Acid Arcade (`acid-arcade`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Crazy neon & electric: laser magenta, hyper-cyan, radioactive lime, UV violet, CRT pitch black — rave / 90s arcade voltage. Sample: Laser Magenta Overdrive, Hyper Cyan Rave, Radioactive Lime Pit |
| VHS Fever (`vhs-fever`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Quirky neon-retro / analog glitch: hot coral, phosphor mint, chroma-bleed cobalt, static lilac, magnetic-tape charcoal. Sample: Tracking Error Coral, Phosphor Mint Rewind, Chroma Bleed Cobalt |
| Risograph Zine (`riso-zine`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Quirky printmaker: indie risograph overprints in real riso ink hues — fluorescent orange, cornflower, sunflower, hunter teal, bubblegum pink on warm newsprint. Sample: Fluoro Orange Overprint, Cornflower Misregistration, Sunflower Staple Bind |
| Oddball Diner (`oddball-diner`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Playful, eccentric & weird: pistachio gelato, cherry soda, mustard booth, turquoise Formica, milkshake cream, licorice — retro diner pop. Sample: Pistachio Gelato Booth, Cherry Soda Fizz, Mustard Booth Romance |
| Abyssal Biolume (`abyssal-biolume`) | Original, hand-curated 13 Dec 2026 | 20 | 5 | Deep-sea eccentric: midnight trench indigo, jellyfish electric coral, anglerfish chartreuse, bioluminescent aqua, bone white. Sample: Trench Indigo Glow, Anglerfish Lantern, Jellyfish Bell Coral |
| NBA Teams | NBA_TEAMS_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 30 | 5 | Complete (30 franchises / 150 swatches as stated) — UNTOUCHED |
| NHL Teams | NHL_TEAMS_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 32 | 5 | Complete (32 franchises / 160 swatches as stated) — UNTOUCHED |
| Premier League | PREMIER_LEAGUE_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 20 | 5 | Complete (20 clubs / 100 swatches as stated) — UNTOUCHED. Note: the club list in this set is stale (Coventry City, Hull City, Ipswich Town in; Burnley, West Ham, Wolves out) — a separate data issue, NOT fixed by the 10 Dec rebuild; LUNAR ABBR spells the correct 2025–26 clubs |
| F1 Teams | Official F1 2026 timing TeamColours + team/sponsor brand guidelines + Pantone sRGB (researched 13 Dec 2026) | 20 | 5 | Added 13 Dec 2026: 11 constructors from the 2026 grid + 9 historic liveries; each palette has a comment with its livery reference and colour roles, plus colourNames |

**Total: 322 palettes across 14 sets** (292 across 11 before F1 Teams was
added on 13 Dec 2026, then 312 across 12; the six generated A30 DNA sets,
150 palettes, were replaced by 8 quirky original sets, 160 palettes, on 13 Dec
2026), plus "Fully Random — All Palettes Combined (322)" in the selector.
"One per palette — full set": A30 OG 30, A30 VIB 30, each quirky set 20, NHL
32, NBA 30, Premier League 20, F1 Teams 20, Combined 322.

### Distinctiveness audit (all 292 palettes, 10 Dec 2026 rebuild)

Same criteria as the 6 Dec audit: no exact duplicates; near-duplicate =
mean best-match CIEDE2000 < 2.00; within-palette minimum pairwise
CIEDE2000 < 5.00; light/dark spread = L* range < 30.

- Exact duplicates: 0. Near-duplicates: 0 (lowest mean best-match
  2.45, A30 VIB Faded Tapestry VIB ~ A30 VIB Botanist VIB).
- Within-palette repeated HEX: 0. L* spread < 30: 0. Duplicate
  palette names: 0.
- Within-palette minimum pairwise < 5.00: exactly 3, all verbatim
  A30 OG palettes kept verbatim at the user's decision (do not alter
  the user's original palettes): Coastal Fog 4.86, Misty Morning
  2.80 (two near-whites), City Rain 4.24.
- Verified by stub-canvas harness (/tmp/palette-integration-harness.js):
  1,108 checks, 0 failures (registry counts, HEX validity, audit,
  every engine × 1 palette from each of the 8 new sets × 1:1 × 2
  seeds = 648 smoke renders, full-set counts, dedupe 1,000,000 / 0).
  See README.md.

### Previous palette sets (history — replaced 10 Dec 2026)

Replaced wholesale on 6 Dec 2026 (user decision: "replace all colour
palettes sets with new ones"). The selector/registry then contained ONLY the
11 Chroma Forge catalogues below. All previous sets (Three-Colour,
Original 30, Vibrant Neon 30, Colour Palette Collection + Neon edition,
Vivid Tonal, Five New Duos, Lifestyle Duos, SPECTRA Chromatic Atlas,
Matte 30, Pastel 30) were removed from `js/palettes/` and from index.html
script tags; they are no longer selectable or loaded. (Historical mentions
in per-engine sections below are extraction record only.)

Extracted programmatically (pdftotext + parsing), exact names/HEX as
written, counts matching each file's stated totals. Every palette has
5 colours. Each catalogue lists every HEX twice (index + detail pages, or
swatch row + table); both listings were parsed and verified identical
before extracting each palette once. Modules in `js/palettes/`, registry
in `js/palettes/registry.js`. Colour names are preserved in the modules
(`colourNames`) where the catalogue gives them (Dreamland Glasses,
Energy Is My Passion, NBA Teams, NHL Teams).

| Set | Source file | Palettes | Colours/palette | Extraction |
|---|---|---|---|---|
| Abyssal Bloom | ABYSSAL_BLOOM_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |
| Candy Static | CANDY_STATIC_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |
| Dreamland Glasses | DREAMLAND_GLASS_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (swatch row = table verified) |
| Energy Is My Passion | ENERGY_IS_MY_PASSION_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (swatch row = table verified) |
| Fossil Future | FOSSIL_FUTURE_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |
| Glacial Memory | GLACIAL_MEMORY_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |
| NBA Teams | NBA_TEAMS_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 30 | 5 | Complete (30 franchises / 150 swatches as stated) |
| NHL Teams | NHL_TEAMS_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 32 | 5 | Complete (32 franchises / 160 swatches as stated) |
| Nocturne Circuit | NOCTURNE_CIRCUIT_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |
| Premier League | PREMIER_LEAGUE_CHROMA_FORGE_PALETTE_CATALOGUE.pdf | 20 | 5 | Complete (20 clubs / 100 swatches as stated) |
| Solar Collision | SOLAR_COLLISION_CHROMA_FORGE_25_PALETTE_CATALOGUE.pdf | 25 | 5 | Complete (index = detail verified) |

**Total at the time: 282 palettes across 11 sets**, plus "Fully Random — All Palettes
Combined (282)" in the selector (superseded by the 10 Dec 2026 rebuild above: 292).

Extraction anomalies originally kept as written, then fixed 6 Dec 2026
(user request: every palette distinctive within its set's colour DNA,
especially sports teams). Premier League index lists only first 3 identity
colours per club (60 of 160 HEX occurrences); detail 5-colour palettes were
extracted. Dreamland filename says DREAMLAND_GLASS; in-file title
"DREAMLAND GLASSES" is the set name.

### Distinctiveness audit (all 282 palettes, before fix)

Criteria: exact duplicate colour-set; near-duplicate = mean best-match
CIEDE2000 < 2.00; within-palette minimum pairwise CIEDE2000 < 5.00;
light/dark spread = L* range < 30.

- Exact duplicates: 31 palettes — Candy Static, Fossil Future and Nocturne
  Circuit palettes 16–25 repeating 1–10 (10 each), plus NHL New Jersey
  Devils = Detroit Red Wings colour-set.
- Within-palette repeated HEX: Brooklyn Nets, Utah Mammoth, Fulham
  (all `#000000` twice). All 82 sports palettes failed within-palette
  distinctiveness because slots 4–5 were ±1.5% lightness variants of the
  primary colour (minimum pairwise CIEDE2000 ≈ 0–1.2).
- Near-duplicate pairs (mean CIEDE2000 < 2, non-exact): Abyssal Bloom
  Coral Shadow/Biotic Eclipse (1.85); Glacial Memory 4 pairs (1.76–1.86);
  Solar Collision Hazard Bloom/Electric Caldera (1.95); NHL Boston
  Bruins/Pittsburgh Penguins (0.45); Premier League 3 red/white/black
  pairs (Bournemouth/Brentford 1.12, Brentford/Forest 1.55,
  Bournemouth/Forest 1.81).
- Low light/dark spread: Dreamland Glasses Cloud Memory (L* 25.8) and
  The Prism Library (L* 14.0); sports Boston Celtics (27.3) and Winnipeg
  Jets (27.0) — fixed by derived-shade redesign.
- Energy Is My Passion: no failures, untouched. Dreamland/Energy otherwise
  have the most separated palettes (nearest mean CIEDE2000 7.64 / 9.66).

### Fix method

Only failing palettes changed (120 of 282); already-good palettes are
byte-identical, names unchanged, counts unchanged (11 sets / 282).
Non-sports regeneration: deterministic candidate search seeded by
set+palette name; per-position lightness/saturation sampled inside the
retained palettes' observed ranges, hues from the set's per-position hue
families (±13°) plus a name-led accent hue (e.g. Cherry Chew cherry,
Cobalt Excavation muted cobalt slate, Infrared Dream infrared red);
candidates required within-palette minimum CIEDE2000 ≥ 8 and L* spread
≥ 35, scored by nearest-neighbour palette distance. Regenerated palettes'
nearest-neighbour mean CIEDE2000 is ≥ 7.4 (Glacial, tightest DNA) and
typically 9.5–15, versus 0 for the exact twins they replaced.
Dreamland spread fixes keep 3 of 5 colours and add a deep anchor/lighter
light in the same hue families.

Sports (82 checked: NBA 30, NHL 32, Premier League 20): identity colours
checked against reputable team-colour references (teamcolorcodes,
sportscolorcodes, official club/league pages). Identity corrections:
Houston Rockets yellow → signature silver `#CE1141 #000000 #C4CED4`;
Toronto Maple Leafs silver filler → derived Leafs-blue tint
`#00205B #FFFFFF #5B84B8`; Everton black filler → amber
`#003399 #FFFFFF #FFBF00`; Nottingham Forest black filler → yellow
`#DD0000 #FFFFFF #FFCD00`; Tottenham Hotspur light blue → white/navy/yellow
`#FFFFFF #132257 #FFE100`. Exact HEX for Everton amber and Forest yellow
could not be verified from an official source — hue family is verified,
HEX is the standard reference shade. All other identity triples verified
OK at hue-family/signature level (shade-era differences left as extracted).
Derived slots 4–5 for every team redesigned as distinctive dark/light
shades/tints of the team's own identity colours (within-palette minimum
CIEDE2000 ≥ 8.86 after fix), with direction separation for similar teams
(Detroit light vs New Jersey dark; Boston warm/light vs Pittsburgh
deep/muted; Bournemouth charcoal vs Brentford pale pink).

After fix, re-audit: 0 exact duplicates, 0 within-palette repeated HEX,
0 near-duplicate pairs < 2, 0 palettes with within-palette minimum < 5 or
L* spread < 30, in every set.

### Changed palettes (old → new HEX)

| Set | Palette | Old | New |
|---|---|---|---|
| abyssal-bloom | Biotic Eclipse | #132743 #23576C #76ABA8 #B3D4C6 #ECE5D3 | #0D1915 #1C5129 #5D8D92 #B6D5CA #EDD0B0 |
| candy-static | Cherry Chew | #472459 #EC6BA4 #FFC5D3 #FCCE5A #6FD9D5 | #2D2759 #E46768 #F1A3B2 #F6B197 #D6EBB5 |
| candy-static | Lime Gelato | #363776 #8996F0 #A0B5FF #F3A5CD #FFE2A4 | #3B4790 #E56F8F #EEB6CE #FABE66 #8EF65D |
| candy-static | Blue Raspberry Pop | #703260 #E7749F #F69E97 #FED5AE #B7E4D5 | #7C3978 #6C96E8 #BAEFE3 #FDC476 #EEB3BA |
| candy-static | Taffy Dimension | #4A50AA #67C5E2 #AAE7D5 #F7D982 #FF908C | #38337C #EB72CD #8DB9F7 #FCE0AC #55FCB4 |
| candy-static | Candyfloss Circuit | #4F3677 #A67EE7 #F7B4D9 #F5D293 #B7E569 | #624290 #67B6EB #ECA0CE #F8EFB5 #84E3D1 |
| candy-static | Rainbow Static | #532865 #EE7AB0 #FFA3BC #FCDA6A #7CDCD6 | #6B3055 #9169E8 #B3C0EE #FAE0C1 #79FBCD |
| candy-static | Peach Fizz | #3E3B82 #6B7EEC #B1C4FF #F5B4D7 #FFDD82 | #273062 #E97587 #E5A0CF #FBDEBC #7BF1F4 |
| candy-static | Grape Gumdrop | #7C3867 #E25784 #F7ABA6 #FEDCBF #9EDBC9 | #9E487D #BE78E6 #F59AA6 #F7CAA8 #E95570 |
| candy-static | Melon Melody | #404793 #75C5E5 #B7EADB #F4CC62 #FF9E9D | #51275D #5C72E9 #F1CBD4 #F6B366 #99EDAF |
| candy-static | Sweet Disruption | #553B83 #B48DE9 #F396C6 #F6D6A3 #C0E877 | #6048A0 #E4739B #A0E8D1 #F9C7B0 #C1E75D |
| dreamland-glasses | Cloud Memory | #D9E2EC #AAB9D0 #8C9BB7 #D9B9C2 #A9C8C4 | #EEF3F7 #AAB9D0 #46586E #D9B9C2 #A9C8C4 |
| dreamland-glasses | The Prism Library | #E7C9A9 #B3A0C9 #86AFC0 #9CB98F #D7A18D | #F4E7D3 #5E4B82 #86AFC0 #9CB98F #D7A18D |
| fossil-future | Mineral Nomad | #3E342F #82412F #C27951 #DFC297 #E3D6BC | #41362B #3C8968 #C7786E #E0A75E #E8D5BF |
| fossil-future | Cinnabar Ridge | #212220 #59654A #AF8151 #C6A35B #E5D6B8 | #1B2724 #694439 #B7383C #DEB85C #E9D9C6 |
| fossil-future | Sahara Structure | #372928 #9B5545 #AE644D #D8A276 #ECE0CD | #3F3028 #565D48 #9C5350 #DFD15F #ECDDC0 |
| fossil-future | Rust Observatory | #343837 #576C5F #A28660 #D6BA91 #DFD4B8 | #283024 #65964B #B1503D #DCC488 #ECE0D4 |
| fossil-future | Golden Sediment | #4D3830 #935937 #CF8F5D #E9C280 #EDD9B9 | #3E2E2C #409169 #CC9D6C #D1C662 #E8E0C7 |
| fossil-future | The Last Mesa | #2B2421 #8F4C33 #C6875D #D8B17D #E8DDC8 | #334229 #406F52 #C88D61 #E1D364 #E8CBAF |
| fossil-future | Arid Renaissance | #292B28 #636F51 #987446 #CBA767 #EADCC4 | #263022 #6C4237 #C8924C #E3CA65 #EAE6D0 |
| fossil-future | Cobalt Excavation | #41302F #84463B #B57257 #DCAF84 #E3CFB4 | #453D35 #36506A #AA6E67 #DC965E #E0D5B0 |
| fossil-future | Burnt Limestone | #232625 #5E7567 #A98D6B #CCAE78 #E4DAC4 | #334742 #7F4A4B #958455 #D1B16A #E6D5C4 |
| fossil-future | Earthform | #382923 #A05E3C #D3956A #E3BA63 #F1E2C6 | #1F2F29 #6F8D48 #A88F50 #E1AA7A #E7DAA6 |
| glacial-memory | Drift Architecture | #1C2C3E #3C556B #9DB5C3 #C1D1D6 #F5F1E8 | #2A2D37 #344D6D #758FAD #B9D7BE #EEE3DA |
| glacial-memory | Subzero Paper | #2C3740 #4B5E67 #9BA8AB #C1CEC8 #ECE8E1 | #21264B #394D72 #87BFC0 #D1DAE3 #E7E6D6 |
| glacial-memory | Alpine Afterimage | #1B2F4A #365A73 #8CABBB #BBD2D8 #F2EEE6 | #161C2F #556A74 #8EBABA #C8DDD4 #E7E6C0 |
| glacial-memory | Blue Limestone | #2F333C #535C67 #A8ADAF #CCD3CC #F6F3EB | #202535 #497C89 #8591BB #BFCED6 #E3DFC6 |
| nba-teams | Atlanta Hawks | #E03A3E #FDB927 #26282A #E14144 #DF3338 | #E03A3E #FDB927 #26282A #290A0A #F1E6D0 |
| nba-teams | Boston Celtics | #007A33 #BA9653 #963821 #008236 #007230 | #007A33 #BA9653 #963821 #231C10 #D0F1DE |
| nba-teams | Brooklyn Nets | #000000 #FFFFFF #909090 #040404 #000000 | #000000 #FFFFFF #909090 #424242 #C7C7C7 |
| nba-teams | Charlotte Hornets | #1D1160 #00788C #A1A1A4 #1F1266 #1B105A | #1D1160 #00788C #A1A1A4 #6458A8 #D0ECF1 |
| nba-teams | Chicago Bulls | #CE1141 #000000 #FFFFFF #D51243 #C7103F | #CE1141 #000000 #FFFFFF #2C0710 #D3879B |
| nba-teams | Cleveland Cavaliers | #860038 #FDBB30 #000000 #8E003B #7E0035 | #860038 #FDBB30 #000000 #2F0416 #E5D2A9 |
| nba-teams | Dallas Mavericks | #00538C #002B5E #B8C4CA #005894 #004E84 | #00538C #002B5E #B8C4CA #161B1D #599FCF |
| nba-teams | Denver Nuggets | #0E2240 #FEC524 #8B2131 #0F2546 #0D1F3A | #0E2240 #FEC524 #8B2131 #215097 #F1E8D0 |
| nba-teams | Detroit Pistons | #C8102E #1D42BA #BEC0C2 #CF1130 #C10F2C | #C8102E #1D42BA #BEC0C2 #0A1129 #C66272 |
| nba-teams | Golden State Warriors | #1D428A #FFC72C #26282A #1E4590 #1C3F84 | #1D428A #FFC72C #26282A #554007 #D5DDEB |
| nba-teams | Houston Rockets | #CE0E2D #FFCC00 #000000 #D50E2F #C70E2B | #CE1141 #000000 #C4CED4 #38454D #D3879B |
| nba-teams | Indiana Pacers | #002D62 #FDBB30 #BEC0C2 #00316A #00295A | #002D62 #FDBB30 #BEC0C2 #2F2104 #598FCF |
| nba-teams | LA Clippers | #0C2340 #C8102E #418FDE #0D2746 #0B1F3A | #0C2340 #C8102E #418FDE #2C070D #D5DFEC |
| nba-teams | Los Angeles Lakers | #552583 #FDB927 #000000 #592789 #51237D | #552583 #FDB927 #000000 #543C08 #E1D7EA |
| nba-teams | Memphis Grizzlies | #12173F #5D76A9 #F5B112 #141945 #101539 | #12173F #5D76A9 #F5B112 #3D4659 #D7D9EA |
| nba-teams | Miami Heat | #98002E #F9A01B #000000 #A00030 #90002C | #98002E #F9A01B #000000 #533509 #F1D0DA |
| nba-teams | Milwaukee Bucks | #00471B #EEE1C6 #0077C0 #004F1E #003F18 | #00471B #EEE1C6 #0077C0 #251E0E #D0F1DC |
| nba-teams | Minnesota Timberwolves | #0C2340 #236192 #78BE20 #0D2746 #0B1F3A | #0C2340 #236192 #78BE20 #1B290A #D6E2EB |
| nba-teams | New Orleans Pelicans | #0C2340 #C8102E #85714D #0D2746 #0B1F3A | #0C2340 #C8102E #85714D #2C070D #D5DFEC |
| nba-teams | New York Knicks | #006BB6 #F58426 #BEC0C2 #006FBE #0067AE | #006BB6 #F58426 #BEC0C2 #041D2F #B05408 |
| nba-teams | Oklahoma City Thunder | #007AC1 #EF3B24 #FDBB30 #007FC9 #0075B9 | #007AC1 #EF3B24 #FDBB30 #2C0B07 #D0E5F1 |
| nba-teams | Orlando Magic | #0077C0 #C4CED4 #000000 #007CC8 #0072B8 | #0077C0 #C4CED4 #000000 #073755 #8B969D |
| nba-teams | Philadelphia 76ers | #006BB6 #ED174C #002B5C #006FBE #0067AE | #006BB6 #ED174C #002B5C #2C0710 #D0E3F1 |
| nba-teams | Phoenix Suns | #1D1160 #E56020 #63727A #1F1266 #1B105A | #1D1160 #E56020 #63727A #2B1308 #D8D5EC |
| nba-teams | Portland Trail Blazers | #E03A3E #000000 #FFFFFF #E14144 #DF3338 | #E03A3E #000000 #FFFFFF #7A3032 #DDB0B2 |
| nba-teams | Sacramento Kings | #5A2D81 #63727A #000000 #5E2F87 #562B7B | #5A2D81 #63727A #000000 #1A0F24 #C4C8CA |
| nba-teams | San Antonio Spurs | #C4CED4 #000000 #FFFFFF #C8D2D7 #C0CAD1 | #C4CED4 #000000 #FFFFFF #282F34 #8B969D |
| nba-teams | Toronto Raptors | #CE1141 #000000 #A1A1A4 #D51243 #C7103F | #CE1141 #000000 #A1A1A4 #4F0D1E #EFD2D9 |
| nba-teams | Utah Jazz | #5B2B82 #000000 #6CAEDF #5F2D88 #57297C | #5B2B82 #000000 #6CAEDF #153247 #E1D8E9 |
| nba-teams | Washington Wizards | #002B5C #E31837 #C4CED4 #002F64 #002754 | #002B5C #E31837 #C4CED4 #2B080D #5990CF |
| nhl-teams | Anaheim Ducks | #F47A38 #B9975B #000000 #F47F3F #F47531 | #F47A38 #B9975B #000000 #51230B #D3CABB |
| nhl-teams | Boston Bruins | #FFB81C #000000 #FFFFFF #FFBA24 #FFB614 | #FFB81C #000000 #FFFFFF #896922 #E6D2A8 |
| nhl-teams | Buffalo Sabres | #002654 #FCB514 #FFFFFF #00295C #00234C | #002654 #FCB514 #FFFFFF #0053B8 #B57F02 |
| nhl-teams | Calgary Flames | #C8102E #F1BE48 #000000 #CF1130 #C10F2C | #C8102E #F1BE48 #000000 #2C070D #EFE6D2 |
| nhl-teams | Carolina Hurricanes | #CC0000 #000000 #A2AAAD #D40000 #C40000 | #CC0000 #000000 #A2AAAD #2F0404 #F1D0D0 |
| nhl-teams | Chicago Blackhawks | #CF0A2C #000000 #FFD100 #D60A2E #C80A2A | #CF0A2C #000000 #FFD100 #2D060D #856D00 |
| nhl-teams | Colorado Avalanche | #6F263D #236192 #A2AAAD #752840 #69243A | #6F263D #236192 #A2AAAD #0C1B27 #E9D8DD |
| nhl-teams | Columbus Blue Jackets | #002654 #CE1126 #A4A9AD #00295C #00234C | #002654 #CE1126 #A4A9AD #0053B8 #EFD2D5 |
| nhl-teams | Dallas Stars | #006847 #8F8F8C #000000 #00704C #006042 | #006847 #8F8F8C #000000 #0A291F #81DABE |
| nhl-teams | Detroit Red Wings | #CE1126 #FFFFFF #000000 #D51227 #C71025 | #CE1126 #FFFFFF #000000 #C6626D #E1ADB3 |
| nhl-teams | Edmonton Oilers | #041E42 #FF4C00 #FFFFFF #042149 #041B3B | #041E42 #FF4C00 #FFFFFF #0A4FAD #DA9B81 |
| nhl-teams | Florida Panthers | #041E42 #C8102E #B9975B #042149 #041B3B | #041E42 #C8102E #B9975B #2C070D #D1DEEF |
| nhl-teams | Los Angeles Kings | #111111 #A2AAAD #FFFFFF #151515 #0D0D0D | #111111 #A2AAAD #FFFFFF #2E2E2E #C7C7C7 |
| nhl-teams | Minnesota Wild | #154734 #A6192E #EAAA00 #174D38 #134130 | #154734 #A6192E #EAAA00 #2A090E #D7EAE3 |
| nhl-teams | Montreal Canadiens | #AF1E2D #192168 #FFFFFF #B61F2F #A81D2B | #AF1E2D #192168 #FFFFFF #290A0D #7077B8 |
| nhl-teams | Nashville Predators | #FFB81C #041E42 #FFFFFF #FFBA24 #FFB614 | #FFB81C #041E42 #FFFFFF #2F2204 #608BC8 |
| nhl-teams | New Jersey Devils | #CE1126 #000000 #FFFFFF #D51227 #C71025 | #CE1126 #000000 #FFFFFF #2C070B #7A0A17 |
| nhl-teams | New York Islanders | #00539B #F47D30 #FFFFFF #0057A3 #004F93 | #00539B #F47D30 #FFFFFF #041B2F #E3C1AB |
| nhl-teams | New York Rangers | #0038A8 #CE1126 #FFFFFF #003BB0 #0035A0 | #0038A8 #CE1126 #FFFFFF #04122F #C6626D |
| nhl-teams | Ottawa Senators | #C52032 #C2912C #000000 #CC2134 #BE1F30 | #C52032 #C2912C #000000 #463615 #EDD4D7 |
| nhl-teams | Philadelphia Flyers | #F74902 #000000 #FFFFFF #FD4C04 #EF4702 | #F74902 #000000 #FFFFFF #2F1104 #DA9B81 |
| nhl-teams | Pittsburgh Penguins | #FCB514 #000000 #FFFFFF #FCB71C #FCB30C | #FCB514 #000000 #FFFFFF #2F2204 #B57F02 |
| nhl-teams | San Jose Sharks | #006D75 #EA7200 #000000 #00747D #00666D | #006D75 #EA7200 #000000 #552D07 #81D4DA |
| nhl-teams | Seattle Kraken | #001628 #99D9D9 #E9072B #001A30 #001220 | #001628 #99D9D9 #E9072B #004985 #328686 |
| nhl-teams | St. Louis Blues | #002F87 #FCB514 #041E42 #00328F #002C7F | #002F87 #FCB514 #041E42 #2F2204 #D0DBF1 |
| nhl-teams | Tampa Bay Lightning | #002868 #FFFFFF #000000 #002B70 #002560 | #002868 #FFFFFF #000000 #5986CF #A8C0E6 |
| nhl-teams | Toronto Maple Leafs | #00205B #FFFFFF #C0C0C0 #002363 #001D53 | #00205B #FFFFFF #5B84B8 #375880 #A8BEE6 |
| nhl-teams | Utah Mammoth | #000000 #6CACE4 #FFFFFF #040404 #000000 | #000000 #6CACE4 #FFFFFF #133049 #42739E |
| nhl-teams | Vancouver Canucks | #00205B #00843D #041C2C #002363 #001D53 | #00205B #00843D #041C2C #0041B8 #D0F1DF |
| nhl-teams | Vegas Golden Knights | #B4975A #333F42 #C8102E #B69A5F #B29455 | #B4975A #333F42 #C8102E #221C11 #DEE2E3 |
| nhl-teams | Washington Capitals | #041E42 #C8102E #FFFFFF #042149 #041B3B | #041E42 #C8102E #FFFFFF #2C070D #608BC8 |
| nhl-teams | Winnipeg Jets | #041E42 #004C97 #AC162C #042149 #041B3B | #041E42 #004C97 #AC162C #2A090E #D1DEEF |
| nocturne-circuit | Nightshift Interface | #0C0E19 #362661 #865DB9 #14BCC0 #E3ED64 | #100D19 #331B52 #865AC0 #D6447D #F6CA46 |
| nocturne-circuit | Infrared Dream | #111924 #1D4969 #187281 #2AD9B6 #CCF180 | #070816 #244671 #653280 #E17B84 #F7CA77 |
| nocturne-circuit | Deep Space Terminal | #1F172B #401E43 #AD4484 #FF6D83 #FBAE40 | #0A0810 #28295A #5E959F #ED3D4D #A5E568 |
| nocturne-circuit | Prism Firewall | #060B15 #223972 #4973D2 #7B51F5 #57D8DB | #141823 #3B2445 #B056BA #1FEBB3 #EFCD77 |
| nocturne-circuit | Static Cathedral | #111118 #3F3F4E #614B78 #D14685 #6FD4C5 | #101019 #212862 #3A6A6C #FB62E2 #32EAF6 |
| nocturne-circuit | Obsidian Pulse | #111525 #402B6D #724AAA #16CFCE #E9EF73 | #101122 #46314A #872FB8 #E0110A #E2905E |
| nocturne-circuit | Hologram District | #16222F #16384E #1B7990 #38DBB7 #C2EE61 | #231A2C #364B64 #4A1C86 #2794B3 #49FBE8 |
| nocturne-circuit | Dark Matter Radio | #0F0B15 #4A234F #B84A88 #FF4B6A #FBB151 | #0E1927 #583056 #6F8CA8 #E11562 #F9C264 |
| nocturne-circuit | Spectral Grid | #0A1223 #26427F #3163C8 #8E61F6 #65DEDE | #090B1F #32466A #522EC5 #21B499 #A2E24F |
| nocturne-circuit | Zero Hour | #181822 #2F2F3B #685182 #D45388 #55CCB8 | #110D14 #38545C #8035A4 #31E195 #EADA73 |
| premier-league | AFC Bournemouth | #DA291C #000000 #FFFFFF #E12A1D #D3281B | #DA291C #000000 #FFFFFF #2A0B09 #4A4A4A |
| premier-league | Arsenal | #EF0107 #FFFFFF #063672 #F70107 #E70107 | #EF0107 #FFFFFF #063672 #2F0405 #5F8EC9 |
| premier-league | Aston Villa | #670E36 #95BFE5 #FDE100 #6E0F3A #600D32 | #670E36 #95BFE5 #FDE100 #0C1A27 #C1678F |
| premier-league | Brentford | #E30613 #FFFFFF #000000 #EA0614 #DC0612 | #E30613 #FFFFFF #000000 #2E0507 #D88388 |
| premier-league | Brighton & Hove Albion | #0057B8 #FFCD00 #FFFFFF #005BC0 #0053B0 | #0057B8 #FFCD00 #FFFFFF #04182F #856B00 |
| premier-league | Chelsea | #034694 #FFFFFF #D1A35A #034A9B #03428D | #034694 #FFFFFF #D1A35A #05182E #906828 |
| premier-league | Coventry City | #059DD9 #FFFFFF #1B2A5B #05A2E0 #0598D2 | #059DD9 #FFFFFF #1B2A5B #035E82 #7483B4 |
| premier-league | Crystal Palace | #1B458F #C4122E #FFFFFF #1C4895 #1A4289 | #1B458F #C4122E #FFFFFF #0B1528 #C56372 |
| premier-league | Everton | #003399 #FFFFFF #000000 #0036A1 #003091 | #003399 #FFFFFF #FFBF00 #04122F #E6D6A8 |
| premier-league | Fulham | #000000 #FFFFFF #CC0000 #040404 #000000 | #000000 #FFFFFF #CC0000 #2F0404 #CF5959 |
| premier-league | Hull City | #F18A01 #000000 #FFFFFF #F98E01 #E98601 | #F18A01 #000000 #FFFFFF #553307 #DAB481 |
| premier-league | Ipswich Town | #0033A0 #FFFFFF #D71920 #0035A8 #003198 | #0033A0 #FFFFFF #D71920 #04122F #D18A8C |
| premier-league | Leeds United | #1D428A #FFCD00 #FFFFFF #1E4590 #1C3F84 | #1D428A #FFCD00 #FFFFFF #0B1528 #E6DAA8 |
| premier-league | Liverpool | #C8102E #FFFFFF #00B2A9 #CF1130 #C10F2C | #C8102E #FFFFFF #00B2A9 #2C070D #A8E6E3 |
| premier-league | Manchester City | #6CABDD #1C2C5B #FFFFFF #72AFDE #66A7DC | #6CABDD #1C2C5B #FFFFFF #226295 #B7BFD7 |
| premier-league | Manchester United | #DA291C #FBE122 #000000 #E12A1D #D3281B | #DA291C #FBE122 #000000 #2A0B09 #827302 |
| premier-league | Newcastle United | #241F20 #FFFFFF #00AEEF #282324 #201B1C | #241F20 #FFFFFF #00AEEF #074055 #A8D5E6 |
| premier-league | Nottingham Forest | #DD0000 #FFFFFF #000000 #E50000 #D50000 | #DD0000 #FFFFFF #FFCD00 #2F0404 #856B00 |
| premier-league | Sunderland | #EB172B #FFFFFF #000000 #EC1E31 #E61428 | #EB172B #FFFFFF #000000 #6E242B #D3888F |
| premier-league | Tottenham Hotspur | #132257 #FFFFFF #00A3E0 #14245D #122051 | #FFFFFF #132257 #FFE100 #2F2A04 #6E7FBA |
| solar-collision | Electric Caldera | #311C25 #85282D #D77446 #EAA132 #F2DA8E | #160A19 #863973 #8D362F #F7AC38 #F9EE6F |

## GENARTLAB decisions (supersede earlier trait/palette notes below)

User decisions applied for GENARTLAB (`aka30art/GENARTLAB`):
Matte 30 and Pastel 30 are palette sets; collections do not all share the
same traits — each engine defines its own 4 traits from real parameters;
palette application is adjusted per engine for best ground/contrast identity.

Per-engine traits and palette roles are tabulated in README.md
("Per-collection traits" and "Palette application per engine"). In short:
Virelith keeps its 82% dark / 18% light ground hierarchy; Generative
Geometric Art and SPECTRA use the darkest colour as ground/dominant;
Vortex Lines uses a dark ground when the palette
has a genuinely dark colour, otherwise a light ground; GRIDS restores its
original 50/50 dark/light background flip; Gradient Morphism keeps supplied
order with every colour as a base-gradient stop; RESONANCE keeps
lightest-background / darkest-ink roles. All colours in every individual
palette are used visibly in all engines. Earlier per-engine sections below
are the extraction record; where they describe lightest-as-background or
Density/Disc-only traits, this section and README.md supersede them.

## Aspect ratios (6 Dec 2026)

Adapter is now `render(ctx, width, height, rng, options)`. Selector ratios:
1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7; export long edge 4096, short edge
scaled and rounded (16:9 4096×2304, 9:16 2304×4096, 4:3 4096×3072,
3:4 3072×4096, 7:5 4096×2926, 5:7 2926×4096). Each engine adapts layout
counts/spacing/extent to width/height without stretching or cropping a
square composition; per-engine method and identity flags are in
inventory-parts/<engine>.md ("Aspect handling" sections) and README.md.
Aspect ratio is part of the spec/fingerprint and batch traits metadata
(aspectRatio/width/height, not a 5th trait).

---

# Virelith — Living Currents (`virelith`)

Source: `~/workspace/user/files/VIRELITH.html` (title "LIVING CURRENTS — River System Generator").
Module: `~/workspace/genesis-universal/js/engines/virelith.js`, display name "Virelith — Living Currents", `supportsExternalPalette: true`.

## Rendering tech
Canvas 2D only, originally a 900×1200 (3:4) opaque canvas (`alpha:false`). No WebGL, no real SVG drawing — the "Export SVG" button wrapped the canvas PNG in an SVG `<image>` element. Drawing is synchronous path/arc/ellipse work: watershed strata, collision-aware flow streamlines traced around circular tree-islands, major ribbons, tributary branches, terrain contours, detailed tree canopies (clipped rings/spokes/leaf marks), microcells, hairline filaments, eddies, corner registration marks.

## Randomness originally
`Math.random()` was used once per artwork, only to pick a 9-digit seed. That seed was FNV-hashed (`seedRng`) into a mulberry-style PRNG (`rand()`), and every art decision went through `rand()` / `rr(a,b)` / `pick(arr)`. No `Date.now`/`performance.now` in art logic. There were no user controls feeding parameters — width, stream count, meander, detail, tree count/size, branching, clearance, mode, phase, contours/filaments on-off were all randomised inside `draw()`.

## Colour system originally
16 named three-colour palettes (e.g. "Night · Kiwi · Soft Ivory"). The three colours are sorted by luminance into dark/mid/light; background is dark 82% of the time, light 18%; water = [mid, light, dark], land = [mid, dark, light], mostly drawn at low alpha so colours layer. (Each palette object also carried identical `water`/`land` arrays that the draw code never used.) Strict three-colour discipline is a large part of the look.

## Main render entry point originally
`draw()` inside a single IIFE, called on load and by the Generate button. Helpers: `makeTrees`, `centerAt` (river centreline per mode), `flowAt`/`trace` (streamlines with smooth repulsion + hard projection out of tree exclusion discs, spatial grid for nearby trees).

## External dependencies
None. No CDN, no fonts, no libraries — inline CSS + one inline script.

## Shell vs engine
- Shell (dropped): page header/panel/stats/swatches, Generate button, 4× PNG export (raster upscale of the visible canvas), SVG-wrapper export, and the DOM meta/status/swatch updates at the end of `draw()`.
- Engine (kept): palettes, tree placement, centreline modes (braided / meandering / delta / canyon), flow tracing, and every drawing pass listed above.

## Separability — honest assessment
Very clean. One entry point, no UI inputs into parameters, no external state beyond globals (`ctx`, `W`, `H`, `activeMode`) and the DOM tail. Two real adaptation issues: the 3:4 aspect (universal interface is square) and pixel-denominated constants tuned for 900px width.

## What changed in adaptation
- Square canvas: `W = H = size`; pixel-denominated parameters (river width, meander, clearance, tree radii/margins, line widths, contour/micro/eddy radii, trace step, spatial frequencies, corner marks) scaled by `S = size/900`. Element counts unchanged, so density of detail is preserved at any size. The river now flows across a square instead of a taller 3:4 frame — composition is slightly less elongated, geometry otherwise identical.
- All randomness now comes from the supplied seeded `rng` (the original seed/PRNG layer was removed; `rr`/`pick` rebuilt on `rng`). Same seed ⇒ same artwork (verified, see below).
- Universal palette: when `options.palette` is supplied it replaces the internal palettes. Lightest colour = background; all remaining colours form both the water and land colour lists and are distributed by balanced deck cycling (shuffled cycle instead of uniform random picks) so every palette colour is visibly used; `paletteName` returns `options.paletteName`, `coloursUsed` is tracked from actual use. The "light accent" role (tree outlines, ribbon highlights, eddies, corner marks) becomes the lightest non-background colour so those marks stay visible on the light ground.
- With no external palette, the original 16 palettes and the 82/18 dark/light background rule are preserved exactly, and the palette's own name is returned.
- Dead code dropped (`blend`, `currentPalette`, `outputs`, unused `startCount`); no new visual features, traits or controls invented. No `document` use at all.

## Palette identity impact (flagged per user decision)
Moderate. Geometry, flow behaviour and alpha layering are untouched, and water/land already shared the same three colours originally. But the universal rule forces a light background always, where the original is a dark ground 82% of the time with light water highlights — the value hierarchy inverts. A universal palette with more than three colours also breaks the strict three-colour discipline, making the river multi-coloured rather than a dark/mid/light study. Implemented as instructed; the internal-palette path remains available when no palette is passed.

## Traits honesty
- `density: true` — returns the original continuous `detail` parameter (0.42–0.98), which really drives stream widths, major-ribbon count, microcell count, filament/eddies counts. It was not labelled "density" in the original UI (there were no controls), but it is the engine's real detail-density parameter, returned unmodified.
- `disc: false`, `discPercent: null` — tree-islands are many discs of varying radius; there is no single disc diameter to report, so none is faked.
- `pattern` returns the river mode actually drawn: `braided` / `meandering` / `delta` / `canyon`.

## Verification
`node --check` passes. Node stub-canvas smoke test (seeded rng with `range`/`int`/`pick`): 3 seeds at 512px with a 5-colour palette — first fill is the lightest palette colour, all 5 colours present in recorded fill/stroke styles, identical call-log hash on re-render with the same seed; internal-palette and 2-colour-palette renders also pass. 40-seed sweep at 384px with a 6-colour palette: all 4 modes produced, `coloursUsed` complete every time, no errors.

---

# Generative Geometric Art (`cool-shit-gen`)

Source: `~/workspace/user/files/Cool_shit_Gen.html` (title "Generative Geometric Art v13 (Centered)").
Module: `~/workspace/genesis-universal/js/engines/cool-shit-gen.js`, display name "Generative Geometric Art" (from the file title), `supportsExternalPalette: true`.

## Rendering tech
Canvas 2D only, originally a 2048×2048 square display canvas with `image-rendering: pixelated` CSS, and an 8192×8192 export canvas. No WebGL/SVG. Structure: a macro-block grid (4×4 to 30×30 blocks) filled by one of 14 layouts (orthogonal, recursive, staggered, goldenRatio, piDivision, logSpiral, tertiary, meta-diagonal, meta-checker, meta-quarter, grid, gridDeformation, circular, agent), each block drawn with one of 14 patterns (textured fill incl. hatching/cross-hatching/stippling, triangle, circle, quarter-circle, bars, half-split, checkerboard, small checks, flower, split diagonal, nested square, cross, sine wave, Sierpinski), then post-processing: always-on colour noise, plus random vignette, scanlines, bloom and chromatic aberration. Simplex noise (bundled implementation) drives optional flow-field rotation.

## Randomness originally
`Math.random()` everywhere (63 call sites): palette pairing, every parameter, pattern choice, layout subdivision, stippling, noise placement, and the simplex seed (its permutation shuffle uses a sin-hash PRNG seeded from `Math.random()`). Nothing was reproducible, and notably the 8192px export re-ran `drawCanvas` with fresh `Math.random()` calls — the exported PNG was a new random artwork in the same layout/palette parameters, not the displayed one. `Date.now()` was used only in the export filename.

## Colour system originally
Near-black background `#111111`. 30 palettes of 12 shades each, mostly single-hue families (e.g. four blues repeated), paired harmonically — complementary / analogous / triadic / random via a hue table — into primary and secondary palettes. Optional positional colour (primary at top, secondary at bottom), negative-space blocks left as background, two-colour alpha noise over everything. Neon-saturated shades on near-black is the core identity. Data quirk preserved: two palette entries are malformed hex (`#E00E0`, `#00A3`); the original `hexToRgba` only handles 7-char hex so those become `rgba(0,0,0,a)` in noise/tertiary lines, and as a `fillStyle` an invalid value is ignored by canvas. Kept verbatim in the internal-palette path.

## Main render entry point originally
`generateAndDraw()` (randomises parameters into `lastParams`, re-seeds simplex) → `drawCanvas(ctx, width, height, params)` (layout dispatch + post-processing), wired inside a `DOMContentLoaded` handler.

## External dependencies
Tailwind CDN script for page-shell styling only, and an `Inter` font-family reference (never loaded; falls back to sans-serif). The art engine itself has zero dependencies; the simplex noise implementation is inline.

## Shell vs engine
- Shell (dropped): heading, Generate/Save buttons, Tailwind layout, 8192px PNG export (offscreen canvas + download link).
- Engine (kept): simplex noise, palettes/hues and harmonic pairing, pattern library, layout engine, positional/negative-space logic, all post-processing.

## Separability — honest assessment
Good, but stateful: the engine leaned on closure globals (`ctx`, `NUM_BLOCKS`, `unitSize`, `macroBlockPx`, offsets, current palettes, `lastSecondaryColor`, `simplex`, `noiseField`), all now per-render state inside `render()`. Two shell couplings had to be fixed: bloom/chromatic aberration called `ctx.drawImage(canvas, …)` referencing the display canvas global (even during 8192 export — a bug), and the tertiary layout read `canvas.width/height`. The module uses `ctx.canvas` for the self-drawImage post-effects (guarded if absent) and `size` for dimensions; no `document` use. Square format is native to this engine, so no aspect adaptation was needed.

## What changed in adaptation
- Every `Math.random()` replaced by the supplied seeded `rng`, including the simplex seed. Same seed ⇒ same artwork (verified below); this also fixes the original export-not-matching-display behaviour by construction.
- Universal palette: when `options.palette` is supplied it replaces the harmonic palettes entirely. Lightest colour = background (including negative-space blocks); remaining colours, darkest first, are split alternately into the primary/secondary roles the layouts already use; colour getters use balanced deck cycling instead of uniform random picks, and the always-on noise pass cycles through every non-background palette colour, so no palette colour can be missing whatever layout was drawn. `paletteName` returns `options.paletteName`; `coloursUsed` is tracked from actual getter/noise/background use.
- With no external palette, the original harmonic pairing, `#111111` background and two-colour noise are preserved, and `paletteName` returns `null` (original palettes are unnamed).
- Post-effect scaling kept as original (`scaleFactor = size/2048`). No new patterns, layouts, traits or controls invented.

## Palette identity impact (flagged per user decision)
**High — the universal palette genuinely breaks this engine's colour identity, implemented anyway as instructed.** The original look is neon single-hue shade families (12 shades per palette, harmonically paired) glowing on a near-black ground with dark negative space. Forcing the lightest universal colour as background inverts the ground to light, arbitrary palette colours replace the neon shade gradations with a few flat colours, harmonic hue pairing disappears, and bloom (`lighter` composite) on a light ground washes toward white instead of glowing. What survives intact is the geometry: layouts, patterns, grid, rotation/flow-field, and the post-processing structure. The internal-palette path remains available when no palette is passed.

## Traits honesty
- `density: true` — returns the original `gridSize` parameter (integer 4–30 blocks per side), which is what sets pattern-grid density. (The noise pass has an internal constant also named `density` = 0.20; it never varies, so reporting it as a trait would be fake — it is not returned.)
- `disc: false`, `discPercent: null` — circles/quarter-circles occur inside blocks and one layout is circular, but there is no single disc-diameter parameter, so none is faked.
- `pattern` returns the layout actually drawn (one of the 14 names above).

## Verification
`node --check` passes. Node stub-canvas smoke test (seeded rng with `range`/`int`/`pick`, stub includes `ctx.canvas`): 3 seeds at 512px with a 5-colour palette — first fill is the lightest palette colour, all 5 colours present in recorded fill/stroke styles, identical call-log hash on re-render with the same seed; internal-palette and 2-colour-palette renders also pass. 80-seed sweep at 384px with a 6-colour palette: all 14 layouts produced, `coloursUsed` complete every time, no errors.

---

# Contour Field (`contour-field`) — REMOVED 8 Dec 2026

Source: `~/workspace/user/files/contour_field_engine.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/contour-field.js`

## Rendering tech (original)
- Inline SVG. `makeField()` builds SVG `<path>` strings (180-segment main
  contours, 240-segment secondary contours, accent bars) over a background
  `<rect>`, injected into an `<svg id="art">`. Canvas ratios 9:16 … 7:5
  (900×1600 … 1600×900). PNG export rasterised the SVG via `Image` + canvas
  at 4096px long edge; batch ZIP export (hand-rolled CRC32/ZIP writer).
- Adapted module draws the same geometry synchronously with Canvas2D paths
  (`moveTo`/`lineTo`/`stroke`, `globalAlpha` for path opacity) on a square.

## Randomness source (original)
- `Math.random()` everywhere via `rand(a,b)` / `pick(a)` helpers. No seed;
  the displayed "edition seed" was a random label, not a reproducible seed.
- Quirks preserved faithfully (now driven by `rng`): the ripple frequency
  `rand(2.5,4.8)` and bend amount are re-rolled for every point; the
  secondary-system and accent-bar loop counts re-roll `floor(rand(...))`
  on every iteration; accent cadence divisor `floor(rand(7,13))` re-rolls
  per main path.

## Colour system (original)
- 30 built-in palettes ("A30" reference), 5–6 hex colours each. First colour
  = background (often dark, e.g. Nocturne `#1F222B`), rest = ink, picked at
  random per path. Accent = a red/rust ink colour when present
  (`r>100 && r>g*1.23 && r>b*1.15`), else any ink; accent used on a cadence
  in the main field, every 6th secondary contour, and for the accent bars.

## Main render entry point (original)
- `makeField()` — picks palette/ratio, generates all paths, updates DOM
  readouts. Everything else is shell: ratio select, Generate / Export SVG /
  Export 4K PNG / batch ZIP buttons, palette/seed readouts, swatches.

## External dependencies
- None. No libraries, no fonts, no CDN ("Static artwork, true vector paths,
  no external libraries"). Module likewise has zero dependencies and does
  not touch `document` at all.

## Shell vs engine / separability
- Cleanly separable. The engine is the path maths inside `makeField()`
  (main field, secondary field, accent bars, `isRed`); the shell is the
  page layout, controls, SVG/PNG/ZIP export and readouts. Only coupling was
  reading the ratio from the DOM and writing readouts — both dropped.

## Adaptation changes
- Square canvas (`w = h = size`) instead of selectable ratios; geometry
  proportions/ranges unchanged.
- All `Math.random` replaced by supplied seeded `rng`
  (`rng.range` / `rng.int` / `rng.pick`); same seed ⇒ same artwork.
- SVG path strings → Canvas2D strokes. Stroke widths (1.1–3.2 main,
  1–2.5 secondary, 4–10 bars) scaled by `size/1000`, matching the original
  behaviour where the SVG was scaled up for 4K PNG export. Accent-bar
  vertical jitter (±5) scaled the same way.
- External palette: `supportsExternalPalette: true` (per universal-palette
  decision). Lightest palette colour = background; all remaining colours
  are guaranteed visible ink — the first main paths cycle a shuffled queue
  of every ink colour, then the original random pick / red-accent cadence
  takes over. Returns `paletteName = options.paletteName` and
  `coloursUsed` = colours actually drawn.
- Identity flag (honest): forcing lightest-as-background removes the
  original dark-ground palettes (Nocturne, Night Market, Old Library…)
  whenever an external palette is supplied — the artwork is always on a
  light ground, and the lightest ink colour can sit at low contrast on it.
  Geometry, line character and red-accent priority are unchanged. With
  `options.palette = null` the module falls back to the original 30
  palettes with original background-first behaviour and returns that
  palette's name.

## Traits honesty
- `density: false`, returns `density: null` — original has no Density
  parameter (line count 38–67 is internal, not a named trait; not faked).
- `disc: false`, returns `discPercent: null` — the field is an elliptical
  contour system, there is no disc.
- `pattern: 'Contour Field'` (no pattern variants in original).

## Verification
- `node --check` passes. Node stub-canvas smoke test (seeds 1, 42, 987654,
  size 512, 6-colour external palette): all palette colours used, lightest
  as background, identical return value + draw-op counts on re-render with
  same seed; null-palette fallback also exercised.

---

# Vortex Lines (`vortex-lines`)

Source: `~/workspace/user/files/VORTEX_LINES.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/vortex-lines.js`

## Rendering tech (original)
- Canvas2D on a square canvas (preview sized by container × DPR; export
  re-rendered at 4000×4000). Layers: (1) rotated diagonal background stripes
  — solid / dashed-split / pointillist-dot variants; (2) central vortex of
  concentric rings — solid bands / segmented arcs / pointillist bead rings /
  radial tick rings; (3) central core mini-circle; (4) per-pixel paper-grain
  overlay via `getImageData`/`putImageData`.
- Adapted module keeps the same Canvas2D layer stack on the supplied `ctx`.
  The grain overlay uses `ctx.getImageData`/`putImageData` only — no
  offscreen canvas, no `document` anywhere in the module.

## Randomness source (original)
- Seeded Mulberry32 PRNG. `currentSeed` itself came from `Math.random`
  (or manual seed input). `calculateSeedParameters()` drew the DNA
  parameters + palette index from `mulberry32(seed)`; then
  `renderGenerativeArt()` re-seeded a fresh `mulberry32(seed)` for geometry,
  so parameter and geometry streams were correlated.
- Adapted: single supplied seeded `rng` stream — parameters first, then
  geometry. No `Math.random`, no `Date.now`/`performance.now`.

## Colour system (original)
- Same 30 "A30" palettes as Contour Field, structured as
  `{name, background, colors[]}` — background often dark. Every stripe,
  ring segment, bead, tick and the core picked a random ink colour
  (`getRandomColor()`), so a given colour could be absent by chance.

## Main render entry point (original)
- `renderGenerativeArt(canvas, seedInput)` for drawing, fed by
  `calculateSeedParameters()` (density 15–64, centre 20–79%, scale 40–109%,
  angle 0–89°, texture 15–94%, noise 5–59%, palette index — all integers).
  Shell: Tailwind/Google-Fonts page, palette + DNA readout cards, seed
  input, Regenerate / Save High-Res buttons, loader, toasts, ResizeObserver.

## External dependencies
- Shell only: Tailwind CDN script and Google Fonts. The art engine itself
  is dependency-free vanilla Canvas2D; the module has zero dependencies.

## Shell vs engine / separability
- Cleanly separable. Engine = `mulberry32` + `calculateSeedParameters` +
  `renderGenerativeArt`; shell = everything else. Couplings removed:
  global `activeParams`/`activePaletteIndex` state and the UI readout
  update inside `calculateSeedParameters`.

## Adaptation changes
- Parameters drawn as continuous values over the original ranges
  (density 15–65, centre 20–80%, scale 40–110%, angle 0–90°,
  texture 15–95%, noise 5–60%) instead of integer quantisation, to avoid
  duplicate compositions. All other geometry formulas, probabilities
  (stripe 0.6/0.85, ring 0.3/0.6/0.85, dash-skip 0.15, pointillism gate)
  and absolute-pixel constants (segment divisor 15–40, +5 dashed gap, bead
  minimums, tick width floor) kept literal, as the original used them
  unchanged from preview up to 4000px export.
- External palette: `supportsExternalPalette: true` (per universal-palette
  decision). Lightest palette colour = background (also the core-circle
  outline); all remaining colours guaranteed visible — the first colour
  picks (large background stripes) cycle a shuffled queue of every ink
  colour, then the original random pick takes over. Returns
  `paletteName = options.paletteName`, `coloursUsed` = colours actually
  drawn (before grain overlay perturbs pixel values).
- Identity flag (honest): forcing lightest-as-background removes the
  original dark-ground palettes whenever an external palette is supplied,
  and because stripes nearly cover the ground, the lightest colour shows
  mainly in the thin inter-stripe gaps and the core outline. Geometry,
  ring/stripe character and grain are unchanged. With
  `options.palette = null` the module falls back to the original 30
  palettes with original background behaviour and returns that palette's
  name.
- Performance note: grain overlay is a per-pixel loop (16M pixels at
  4096²), as in the original 4000px export.

## Traits honesty
- `density: true` — original named Density parameter ("Complexity …
  layers"); returned value is the real continuous density used to derive
  ring count (`floor(density × 1.5 × scale)`).
- `disc: true` — the central vortex is a real disc; `discPercent` is its
  true diameter as % of canvas, `2 × 0.48 × scale × 100` (range ≈38–106%;
  can exceed 100% and bleed off-canvas, as in the original).
- `pattern: 'Vortex Lines'` (no pattern variants in original).

## Verification
- `node --check` passes. Node stub-canvas smoke test (seeds 1, 42, 987654,
  size 512, 6-colour external palette): all palette colours used, lightest
  as background, identical return value + draw-op counts on re-render with
  same seed; null-palette fallback also exercised.

---

# LINEFORM (`lineform`) — REMOVED 8 Dec 2026

- **Source:** `~/workspace/user/files/LINEFORM.html` (606 lines, read-only, unmodified)
- **Extracted:** `~/workspace/genesis-universal/js/engines/lineform.js`
- **Interface:** `supportsExternalPalette: true`, `traits: {density: true, disc: false}`

## Tech
Pure Canvas 2D, no libraries. Original internal coordinate space is 1800×1800
(preview canvas; 3600×3600 export), centred compositions, flat line art
(no shadows). The adapter scales that space to the supplied square `size`,
fills the whole square with the background, then applies the original
void-scale (0.75–1.15), asymmetry shear (`asymmetryFactor * 0.12`) and
circular clip (radius 820) before drawing.

## Engine vs shell
- **Engine (kept, verbatim geometry):** 23 composition families — Radial Field,
  Quiet Orbit, Ribbon Bloom, Eclipse, Woven Lattice, Interference, Folded
  Petals, Orbital Mesh, Concentric Dust, Tidal Topography, Fracture Bloom,
  Helix Corridor, Sonic Fan, Drifting Rosette, Recursive Passage, Harmonic
  Mandala, Vortex Lace, Polar Interference, Orbital Flower, Phase Halo,
  Möbius Strip, Hopf Link, Borromean Rings — plus `drawSignatureFinish()`
  (organic contours, moiré ellipses, negative-space void, accent fragments,
  over-under knockouts), `lineStyle`, `hexAlpha`, and the 30 internal palettes.
- **Shell (dropped):** page HTML/CSS, Randomize/Export PNG/SVG/ZIP-batch
  buttons, batch ZIP writer (CRC32/store), PNG/SVG download, thumbnails,
  comparison grid, family grid, metadata/stamp/caption UI, geometry checker,
  and the composition quality assessor (`assessRenderedComposition`, which
  needed `document.createElement('canvas')` + `getImageData`).

## Original entry point / dependencies
Single IIFE script at end of body; startup picks family/palette/thickness,
seeds, calls `setup(); render(); updateUI(); checkGeometry();`.
No external dependencies, fonts, images or network calls in the engine.

## Randomness (original) and adaptation
Original mixed three sources: a seeded LCG (`seeded()`/`rr`/`ri`) for most
geometry, a second LCG (`random()`, mutating the global seed) for stroke
colour choice, and `Math.random()` (`uniformIndex`) for family, palette and
thickness. Density/asymmetry/void were drawn from whatever state the seeded
rng was left in, and at startup `rr()` is called before `rng` is ever
assigned, so the startup line throws before its `try` block. The original was
therefore **not reproducible from its displayed seed alone**.
Adaptation: every random decision now comes from the supplied seeded `rng`
(`rng.range`/`rng.int`, with `rng()` fallback); no `Math.random`, no
`document`. Draw order per render: family → palette (internal fallback only)
→ thickness → density/asymmetry/void → original `setup()` parameters →
family draw → signature finish. Same seed ⇒ same output (verified, below);
no seed-compatibility with the original is claimed. Continuous parameters
stay continuous (`densityFactor` 0.65–1.4, `asymmetryFactor` 0–1,
`voidFactor` 0.75–1.15, phases/radii/amplitudes via `rr`); integer counts
(spokes, rings, layers) stay integer as in the source. One change: the 5
discrete thickness levels `[1, 1.45, 2.05, 2.9, 4.0]` became a continuous
log-scale factor over the same 1–4 range.
Dropped behaviour: the original `randomize()` rejection-sampling (up to 5
attempts against a coverage/quadrant check) is not in the adapter, so rare
very sparse/dense compositions the shell would have retried can now occur.
Original quirks kept verbatim, e.g. `ri()` re-rolled inside some loop
conditions and `rr()` jitter inside point loops.

## Colour system and external palettes — identity flag
Original: 30 curated palettes, each with roles `bg` / `ink` / `accent` /
`colors[4–5]`; stroke hierarchy is accent for a small share
(`0.16 + asymmetry*0.12`), otherwise ink ~48% or a random pool colour.
Many originals are dark-ground (e.g. Nocturne, Harbor Mist).
Per the user decision, external palettes now replace internal colours:
**lightest colour = background, remaining colours cycled in order for every
stroke** (so all are used), darkest remaining = `ink` (centre gradients,
signature contours), first non-ink remaining = `accent` (signature
fragments/void framing). `paletteName` returns `options.paletteName`;
`coloursUsed` is the tracked set actually drawn.
**This does change identity:** dark-ground compositions become light-ground,
and the ink-anchor/accent-sparse hierarchy becomes equal cycling, so a
near-background palette colour will appear as low-contrast strokes and a
saturated colour gets far more coverage than the original accent share.
Geometry, alphas, line widths and the signature finish are unchanged.
With `options.palette = null`, one of the 30 original palettes is chosen via
`rng` and used with its original roles/hierarchy (then not every pool colour
is guaranteed to appear; `coloursUsed` reports what was actually drawn).

## Traits honesty
- `density: true` — returns the original metadata value
  `densityPercent = round(densityFactor * 100)` (65–140). Caveat: in the
  source this factor only scales line width slightly
  (`0.92 + 0.08 * densityFactor`); it does not change stroke counts, so it is
  a weak density signal, reported because it is the source's own trait.
- `disc: false`, `discPercent: null` — no disc-coverage trait exists in the
  source. `voidFactor`/`negativeSpacePercent` is a composition scale, not a
  disc percentage, and was not relabelled as one.
- `pattern` = the drawn family name (one of the 23 above).

## Separability
High. Draw families depend only on `ctx`, `rr`/`ri`, `lineStyle`,
`params.phase` and palette roles; extraction was mechanical (verbatim slices)
with `palettes[paletteIndex]` → resolved `activePalette`. Shell bugs not
carried over: undefined `tau` in the comparison/SVG paths, startup `rr()`
before rng assignment.

## Verification
`node --check` passes. Node stub-canvas smoke test: 60 seeds with a
6-colour external palette (all 6 colours in `coloursUsed` every time,
density 65–140, `discPercent: null`), further seeds to exercise Möbius Strip
and Orbital Flower (all 23 families seen, all colours used), 3-colour
palette, internal-palette fallback, and same-seed determinism (identical
recorded draw-op hash and return value). No visual/browser check performed.

---

# Lines and Circles (`lines-and-circles`) — BLOCKED: incomplete source

- **Source:** `~/workspace/user/files/Lines_and_circles.html` (68 lines, 4.3 KB, read-only, unmodified)
- **Written:** `~/workspace/genesis-universal/js/engines/lines-and-circles.js`
  (interface registration + preserved palettes only — **not a finished engine**)
- **Interface:** `supportsExternalPalette: true`, `traits: {density: false, disc: false}`

## What the source actually is
Not a complete HTML file. It is a fragment: `<!-- ... existing code ... -->`,
then `let metadataOutput = null;`, the 30 palettes below,
`let currentPalette = {};`, then `<!-- ... existing code ... -->` again.
There is **no** `<html>`/`<canvas>`, no drawing or geometry code, no entry
point, no event handlers, and no randomness (`Math.random` count: 0).
No other copy of this engine exists in the workspace (searched by filename
and palette content).

## Tech / dependencies / entry point
Unknown — absent from the fragment. The palette shape
`{name, bg, line1, line2, accent}` implies a canvas drawing with a background,
two line colours and an accent, but no geometry, counts, sizes, alphas or
composition rules are stated anywhere in the file.

## Colour system
30 named pastel palettes, each `{name, bg, line1, line2, accent}` (Baby Pink,
Powder Blue, Mint Green, Soft Lilac, Peach, Butter Yellow, Pastel Aqua,
Light Sage, Creamy Orange, Periwinkle, Pale Coral, Pastel Lime, Soft
Wisteria, Pastel Rose, Light Sky, Soft Chartreuse, Blush Pink, Seafoam,
Lavender Blue, Pale Apricot, Pale Jade, Pastel Mauve, Soft Cornflower, Very
Light Rose, Pale Spring Green, Light Buff, Pale Violet, Faint Terracotta,
Light Indigo, Pale Magenta), transcribed verbatim into the adapter.
Several entries are exact duplicates of others (e.g. Light Sage = Pastel
Lime, Pale Coral = Blush Pink, Powder Blue-family repeats), kept as-is.

## Shell vs engine / separability
Nothing to separate: the shell and the engine are both missing; only palette
data (and two variable declarations) survived. Separability cannot be
assessed until the full file is supplied.

## Adaptation made, and the unresolved conflict
Per the user decision the adapter declares `supportsExternalPalette: true`,
accepts `options.palette`/`paletteName`, and fills the square with the
lightest external colour (or, with no external palette, the `bg` of an
internal palette chosen via `rng`), returning that `paletteName` and
`coloursUsed: [background]`. It **cannot** use all external palette colours
visibly, because doing so requires lines/circles geometry that the source
does not contain; inventing that geometry would fabricate an engine and
break the preserve/invent-nothing rule. `pattern` therefore honestly reports
`Lines and Circles (source fragment - no drawing logic)`.
**Recommendation: exclude this engine from production batches until the
complete original file is provided**, then replace `render()` with the real
drawing logic (external palette: lightest = bg, rest cycled through the
line/accent roles) and re-verify.

## Traits honesty
`density: false`, `disc: false`, both returned values `null`. No density,
disc, pattern or layer information exists in the fragment; none was invented.

## Verification
`node --check` passes. Node stub-canvas smoke test: external 3-colour
palette fills with the lightest colour and returns the supplied
`paletteName`; internal fallback returns a named palette's `bg`; both traits
`null`. This verifies only the placeholder, not any artwork.

---

## SPECTRA (`spectra`)

- **Source:** `SPECTRA_Unlimited_Random_Palettes.html` — "QUZENU Bauhaus Generative Art Engine", procedural SVG, no external dependencies.
- **Tech:** Inline SVG. The artwork proper is a flat geometric composition (rects, circles, SVG path strings, straight strokes; no gradients/textures) built by `makeComposition` in an 860×785 window, embedded in a fixed 1024×1536 card (frame, title, palette name, rarity/family text, swatch strip, serial). 31 named Bauhaus blueprints ("Quarter-circle fields" … "Split-plane geometry"), grouped into 8 composition systems. Rarity tiers (Common 40% / Uncommon 25% / Rare 18% / Epic 12% / Legendary 5%) set family 1–5, which sets the shape budget (8/11/16/31/40) and construction-line count (2/3/5/8/11).
- **Randomness:** Already seeded (mulberry-style `rng(seed)`, seed from `crypto.getRandomValues`); no `Math.random` anywhere. Adapted to consume the supplied `rng`/`rng.range`/`rng.int`/`rng.pick` stream instead of minting its own seed. Geometry positions/radii/line spans were integer draws in the original and are now continuous `rng.range` draws over the same ranges (motif index and palette size remain discrete), widening the parameter space without changing the geometry system.
- **Colour system (original):** This is the engine's core identity — "unlimited random palettes". Default mode generates 2–5 colours perceptually: candidate palettes built in Oklch under 9 harmony strategies (analogous, complementary, split-complementary, triadic, tetradic, monochromatic, layered-tonal, controlled-dissonance, unconstrained-discovery), gamut-mapped to sRGB, compared/scored in Oklab, shortlisted from the top scoring band. Colours get roles (dominant/secondary/bridge/accent/highlight) and area weights; a "palette coverage lock" in `makeComposition` reallocates shape fills so every palette colour appears. Palette names are derived from the weighted Oklab hue/lightness/chroma profile. Alternative shell modes offered 60 curated palettes (A30 Original / Vibrant Neon A30); those catalogues were not extracted.
- **Original entry point:** `generate()` → `generateOne()` (seed → rarity → `generatePalette` → `paletteIdentity` → `makeComposition`, with localStorage uniqueness registry retries) → `render(data)` → `cardSVG(data)`.
- **Dependencies:** None. Browser built-ins only; the adaptation additionally relies on `Path2D` (to replay the original SVG path strings exactly on Canvas2D) and optionally `ctx.roundRect` (guarded; only used if a rect has `rx > 0`).
- **Shell vs engine:** Shell = page layout/controls, palette-mode select, batch/export (PNG/SVG/JSON/ZIP), card frame/text/swatches, metadata/NFT traits panel, uniqueness registry + serial in localStorage, reset. Engine = rarity draw, Oklch palette generation + naming, `makeComposition` (motifs, detail fill to budget, construction lines, coverage lock), flat-shape drawing. Dead/unused original code not extracted: duplicated `circularHueDistance`/`paletteHuePlan`, `hslToHex`, CIEDE2000 palette-similarity machinery (only fed the registry), curated palette catalogues.
- **Separability:** High. `makeComposition(r, family, palette)` is pure data (shapes/strokes lists) with no DOM access; only palette-mode selection and identity read the DOM. The card is presentation wrapped around the composition.
- **Adaptation changes:**
  - `supportsExternalPalette: true` per the universal-palette decision. **Identity flag: this replaces SPECTRA's defining feature.** With `options.palette` supplied, the unlimited Oklch palette generator, harmony strategies, role/area weights and generated palette name do not run; what remains is the Bauhaus composition system. The original generator is kept only as the no-palette fallback (`palette: null`), where it runs unchanged and returns its generated name/colours.
  - External palette handling: validated `#RRGGBB`, de-duplicated, lightest colour (by relative luminance) becomes the background, remaining colours keep supplied order; the original coverage lock then distributes all colours (lightest included) across the shapes with equal weights, so every supplied colour is visibly used. If the palette has more colours than the drawn family's shape budget, family is bumped up until the budget covers it (only affects palettes of 9+ colours; >40 colours would still fail the original coverage check). `paletteName` returns `options.paletteName`; `coloursUsed` returns the supplied palette.
  - Card shell dropped; the 860×785 composition is scaled anisotropically to fill the square (circles become very slightly elliptical, ~9% axis difference — chosen over cropping so no geometry is lost), clipped to the square, background filled with the background colour. SVG shapes replayed on Canvas2D: rect/circle natively, path strings via `Path2D` — exact geometry, not an approximation.
  - Uniqueness registry/serial/retries dropped (host owns seeding/uniqueness); a single composition is drawn per call.
- **Traits honesty:** `density: true` — returns the actual shape count drawn (the rarity-family budget, 8–40), a real measured quantity. `disc: false`, `discPercent: null` — discs appear in some motifs but there is no disc parameter or meaningful disc percentage. `pattern` returns the real blueprint name of the motif drawn. Rarity/family/composition-system are not returned (no field for them in the interface).

---

## Gradient Morphism (`gradient-morphism`) — REMOVED 11 Dec 2026

- **Source:** `gradient_morphism_engine_v1.html` — "GRADIENT MORPHISM", autonomous generative system v1.0, single-file, dependency-free.
- **Tech:** Canvas 2D throughout (no WebGL/SVG art; its SVG export merely embeds the raster). Pipeline: base linear gradient + 4–9 radial/elliptical/linear/organic gradient "fields" (screen blending), reduced-resolution diffusion pass, 3–7 organic forms (membrane/ribbon/ellipse/contour, screen), 3–7 refractive "glass" panels (snapshot, blur, shifted-sample displacement, tint, soft edge), multi-scale diffusion, 2–4 radial lighting glows, seeded soft-light grain. Uses offscreen canvases via `document.createElement("canvas")`, `ctx.filter` blur and `Path2D` — all as in the original.
- **Randomness:** Already seeded (mulberry32, seed from `crypto.getRandomValues`); no `Math.random`. Adapted to consume the supplied `rng`/`rng.range`/`rng.int`/`rng.pick`: `buildConfig` draws from it directly and the grain pass continues the same stream (originally grain/background used seed-XOR substreams; the background substream was created but never used). Parameters were already continuous; element counts keep their original ranges as inclusive `rng.int` draws (fields 4–9, forms 3–7, glass 3–7, lighting 2–4, lobes 5–9).
- **Colour system (original):** External palette is native — a textarea of HEX colours (default "Chromatic Atmosphere": `#182B55 #386A91 #77A6B8 #C4C9B8 #E8B98B #B76D66`), validated to ≥2 colours, de-duplicated; every rendered colour derives from it, with alpha/screen blending creating intermediates. So `supportsExternalPalette: true` costs no identity here. With `palette: null` the original default palette/name are used.
- **Original entry point:** `drawPreview()` / `renderSeed(seed,w,h)` → `parsePalette()` (DOM) → `buildConfig(seed,palette,w,h)` → `renderArtwork(cfg,pal,w,h)` (own offscreen canvas) → blit to preview; exports re-render at chosen aspect/resolution.
- **Dependencies:** None external. Browser Canvas2D features: gradients, `globalCompositeOperation` (screen/soft-light/destination-in), `ctx.filter`, `Path2D`, `createImageData`.
- **Shell vs engine:** Shell = control deck (palette name/textarea, aspect ratio, resolution), seed/metadata display, PNG/SVG/batch-ZIP export, quality check (`qualityCheck` pixel scan). Engine = `buildConfig` + background/fields/forms/glass/diffusion/lighting/grain passes. Dead original code not extracted: `glassPath` (unused; `applyGlass` builds its own `Path2D`), `linearMix`/`rgbString`, ZIP writer.
- **Separability:** High. Config building and all passes are pure functions of (seed, palette, w, h); only palette parsing and preview/export touch the DOM. Aspect-ratio support dropped — the universal interface is square, which was the original's default (1:1).
- **Adaptation changes:**
  - Draws directly into the supplied `ctx` at `size×size` instead of rendering to its own canvas and blitting. Assumes the artwork origin is (0,0) on `ctx.canvas`, as the glass/diffusion passes snapshot `ctx.canvas` regions (same assumption the original made about its own canvas).
  - All-colours-visible guarantee: the base gradient now carries **every** palette colour as an evenly spaced stop, spanning the full diagonal along the original flow direction. The original base gradient used only first/middle/last colours along a shorter vector (some stops could fall outside the frame); fields/forms/glass/lighting still pick palette colours randomly as before, so the base gradient is what guarantees each colour appears. Lightest-colour background was **not** applied: the engine's identity is a dark atmospheric field built on screen blending, which a light background would wash out — palette order is preserved as supplied.
  - **Bug fix (flagged deviation):** the original `applyGlass` applied `destination-in` masking on the main artwork context, which erases everything outside the glass shape on the whole canvas. The mask is now applied to the offscreen glass overlay before compositing — the evidently intended refractive-glass effect, and required for the square to stay filled. This changes output versus the literal original (which progressively erased the artwork).
  - Palette validation relaxed: a single valid colour renders (original required ≥2); invalid entries are filtered, duplicates removed.
- **Traits honesty:** `density: true` — returns the actual major-element count drawn (fields + forms + glass). Note the original config also stored `composition.density` (0.38–0.78) but never used it in rendering, so it is not returned. `disc: false`, `discPercent: null` — no disc parameter. `pattern` returns the original family label (e.g. "CHROMATIC CLOUDS"); honesty note: the 8 families are weighted labels only — rendering never branches on family, so the label does not denote a distinct visual system.

---

# GRIDS (`grids.js`) — integrated from GRIDS_DENZA.html

## Source
- File: `GRIDS_DENZA.html` (59 KB, 1398 lines), title "Geometric Generative
  Art (Fixed Palettes - Asymmetrical Bias)", h1 "Precise Geometric
  Generator". Complete working app supplied by the user to replace the
  earlier blocked `GRIDS_FULL.html` fragment (palette data only, no drawing
  code — that fragment and its MATTE/PASTEL palette data remain untouched in
  the original uploaded file; the placeholder module is gone).
- Display name: `GRIDS` (engine id `grids`, as before).
- Tech: Canvas 2D only. Shell dependencies (Tailwind CDN, JSZip CDN, Google
  Fonts) were page/export only and are dropped; the engine itself has no
  external dependencies.
- Original entry point: `generateArt()` → `generateRandomParams()` →
  `renderArt(ctx, 500, 750, data)` on a 500×750 logical canvas (display
  density 4, export 4096×6144).

## Engine vs shell
- Engine (kept): HSL/hex utilities, `FIXED_PALETTES`, colour-law palette
  generation, `drawPattern` (16 patterns), `drawGlobalOverlay`, the 7
  composition layouts (Orthogonal, Recursive, Staggered, GoldenRatio,
  PiDivision, LogSpiral, TertiaryGrid), `drawCanvasGrain`, `renderArt`.
- Shell (dropped): all HTML/CSS, Generate/Download/batch-ZIP buttons and
  export functions, metadata panel, status messages, resize/right-click
  handlers, event listeners.
- Separability: clean. Drawing functions were already parameterised by
  `(ctx, W, H, palette, …)`; only parameter rolling and export touched the DOM.

## Composition identity (preserved)
- 7 compositions tiling the canvas with modules; each module draws one of
  16 geometric patterns (stripes/dots, triangle+arc, rings, bars, abstract
  face, dot grid, line grid, checkerboard diagonals, sweeping arc, diagonal
  stripes, quadrant split, cross bars, double frame, hourglass, brickwork,
  concentric square target) with a dark-neutral border.
- Probabilities unchanged: 40% Symmetrical (mirrored left half), 50% overlap
  alpha, 50% soft gradients, global overlay choice, analog grain.
- `pattern` trait returns the real composition type drawn.

## Aspect ratio adaptation (portrait → square) ⚠️ identity flag
- Original is 500×750 (2:3 portrait); portrait proportions are part of its
  identity. The universal system renders square 4096×4096.
- Adaptation: the engine runs in a 500×500 logical space with ctx scaled by
  `size/500`. No shape is distorted or cropped; line widths, grain and
  min-size thresholds keep their original logical proportions.
- Layout counts that assumed portrait were scaled to keep modules square:
  Orthogonal 6×9 → 6×6; Staggered row ranges [4–8, 6–12, 5–9] →
  [3–5, 4–8, 3–6] (×500/750). Recursive / GoldenRatio / PiDivision /
  LogSpiral / TertiaryGrid already adapt to W/H and are unchanged.
- Consequence: square GRIDS pieces have fewer, squarer modules than the
  portrait originals and will read differently. This is flagged for the
  user rather than silently letterboxing or stretching.

## Colour system / external palette
- Original: 8 fixed internal palettes (DAR, EXUL, DEKAB, LOOC, KRAD, ESOR,
  OYAH, FLOG), each expanded to 12 shuffled accents (core accents repeated)
  + dark neutral `[12]` + light neutral `[13]`. Accent per module was a
  random pick from the 12, with 20% saturation modulation; canvas background
  flipped dark/light 50/50; grain was pure black/white.
- Internal palettes kept verbatim as fallback when no palette is passed
  (the shell never does that), with original flip/modulation/grain behaviour.
- External (universal, `supportsExternalPalette: true`): lightest colour =
  light neutral `[13]` and canvas background, darkest = dark neutral `[12]`,
  accents = palette colours repeated to 12 and shuffled. Accent selection
  cycles through every palette colour in shuffled order across successive
  modules (instead of random picks) so all colours are used; a guarantee
  pass draws any colour a sparse composition never reached as a small
  outlined square along the bottom edge (normally a no-op). Colours actually
  assigned to fills/strokes/gradient stops are tracked, and `coloursUsed`
  reports only those.
- External-mode deviations, flagged: background flip disabled
  (lightest-as-background rule), saturation modulation disabled (would
  introduce non-palette colours), grain uses palette neutrals instead of
  black/white. Soft gradients still shade toward a darker derived colour, as
  in the original. Geometry and probabilities are untouched.

## Randomness
- Original: unseeded randomness for parameters, plus a seeded monkey-patch
  of the global random function during render (seed from clock + random).
- Adapted: every draw consumes the supplied seeded `rng`
  (`rng()`, `rng.range`, `rng.int` inclusive, `rng.pick`). No unseeded
  randomness, no global patching. Same seed ⇒ identical output (verified).
- Symmetrical mirror uses an offscreen canvas (`document.createElement`,
  the module's only DOM use, as in Gradient Morphism), now created at device
  resolution — the original created it at logical resolution and upscaled
  it, so symmetrical pieces were blurred. Flagged fix, geometry unchanged.

## Traits honesty
- `traits.density: false`, `traits.disc: false`; `density: null`,
  `discPercent: null` (shown as `—`). The original has no density or disc
  parameter; circles appear in patterns/overlay but there is no disc
  percentage to report honestly.

## Verification
- `node --check` passes (all JS in the project).
- Stub-ctx harness: renders non-blank (~13k draw ops at 512px, mostly
  grain), different seeds differ, same seed reproduces identical draw-op
  hash, all 7 compositions occur, and every palette colour appears in
  recorded fills/strokes/gradient stops across 800 renders with 2-, 3-, 6-
  and 14-colour palettes (0 failures). Internal fixed-palette fallback and
  a 4096-size render also smoke-tested.
- Shell integration: `index.html` now loads `grids.js` (9 engines in the
  selector; `lines-and-circles` remains the only excluded fragment),
  palette registry then 9 sets / 189 palettes (now 11 sets / 249 with
  Matte 30 + Pastel 30), ZIP writer output CRC-validated via Python `zipfile`.
- Not verified: real browser/pixel rendering, actual 4096 PNG download,
  1000-image batch end-to-end.

---

# RESONANCE (`resonance.js`)

## Source
- File: `RESONANCE.html` — complete, self-contained single-file app.
- Display name: **RESONANCE** (from `<title>RESONANCE — Generative Art</title>` / `<h1>`).
- Tech: Canvas 2D only. No WebGL, no SVG, no animation, no external dependencies
  (fonts are system stack; ZIP export is hand-written in-file).
- Original entry point: `generate()` on load / button / canvas click. It picks two
  `Math.random` seeds and calls `render(ctx, 900, 900, seed, false)` for the base
  canvas plus `render(topCtx, 900, 900, topSeed, true, true)` for a second,
  transparent overlay canvas displayed at 60% opacity. Export re-renders both
  layers at 4096×4096 and composites them.

## Engine vs shell
- Engine (kept): `PALETTES` (30), `LAYOUTS` (7), `PATTERNS` (16 motifs),
  `drawPattern`, `getRects`, `drawWaves`, `drawAnchorRings`, `microDetail`,
  `printFinish`, `grain`, and the two-pass `render` logic (base + sparse overlay).
- Shell (dropped): all HTML/CSS, header, advanced-controls panels, palette/layout/
  pattern/density/texture/rings `<select>`s, swatches, seed/artwork counters,
  status line, 4K PNG export, bulk ZIP export (CRC32/ZIP writer), event listeners.
- Dead code dropped: unused buggy `poly()` helper and unused `add()` inside
  `getRects`. No behaviour change.

## Composition identity (preserved)
- Base layer: layout system tiles the square with modules; modules are drawn
  largest-first, each with a randomly chosen motif (16), optional soft gradient
  base (50%, full texture only), optional accent ring (42%), selective
  micro-detail, and an ink outline (focal module stronger). Then optional
  translucent focal echo / big circle-or-bar wash, anchor rings, sine wave
  paths, print-finish registration marks/flecks, and 1px grain.
- Layouts (equal chance, as original random default): Orthogonal (6×9 merged
  cells), Recursive, Staggered, Golden Ratio, Pi Division,
  Log Spiral / Fibonacci, Tertiary Grid.
- Rings/wave mode, texture mode (full/grain/clean) and density
  (low/medium/high) are each re-rolled with equal chance per layer, exactly as
  the original's random defaults. The original UI could pin these; the universal
  interface has no such options, so they always roll.
- Overlay layer: independently re-rolled layout/mode/texture/density; motif
  islands are scattered inside shuffled layout rects (32% chance each, scaled
  0.38–0.82, total bounding-box area capped at 40%), outlined, at 60% opacity.
- Preserved quirks: motif 0's vertical stripes (and motif 3's panel lines)
  inherit the module base fill style, so they are effectively invisible unless
  the base is a gradient — this is the original behaviour, kept and flagged
  rather than silently "fixed". In internal-palette mode the overlay re-picks
  its own palette, so base and overlay palettes usually differ, as in the
  original.

## Randomness
- Original: internal mulberry-style `rngFactory(seed)`; seeds from `Math.random`.
- Adapted: all randomness comes from the supplied seeded `rng`
  (`rng()`, `rng.range`, `rng.int` inclusive, `rng.pick`). No `Math.random`.
  Counts use `rng.int`, continuous values (positions, radii, amplitudes,
  frequencies, scales) use `rng.range`. One rng stream serves base then
  overlay (original used two independent seeds — same distribution, different
  stream). Same seed ⇒ identical output (verified in smoke test).

## Colour system / external palette
- `supportsExternalPalette: true` (per universal user decision).
- Internal: 30 named palettes of 5–6 colours with fixed roles
  `[0]` background, `[1]` light, `[2]` ink, `[3..5]` accents. Used when
  `options.palette` is null.
- External: replaces internal colours in **both** layers. Lightest colour =
  background + light role, second-lightest = secondary light, darkest = ink
  role (outlines, linework). Module/island base fills cycle through **every**
  palette colour in order (random start offset) and motif accent roles cycle
  with stride 3, so all colours appear visibly. If a layout has too few
  modules to cycle a large palette (e.g. Log Spiral with a 14-colour palette),
  any colour that never received a base fill is drawn as a small anchor ring —
  existing geometry language of this engine; a no-op for typical 5–6 colour
  palettes. Grain/print flecks use lightest/darkest palette colours instead of
  the original pure white/black so no non-palette colours are introduced.
- Identity impact: geometry, layout/motif probabilities and texture are
  unchanged. Colour *relationships* change: original palettes are curated
  (background is not always the lightest, ink is not always the darkest), while
  external mapping is luminance-based, and base fills cycle deterministically
  instead of being random picks. This is the intended universal-palette
  behaviour, but a RESONANCE piece in an external palette will not colour-match
  the feel of its 30 internal palettes.
- Returns `paletteName` = `options.paletteName` (external) or the base layer's
  internal palette name; `coloursUsed` = the full external palette, or the
  union of base + overlay internal palette colours (they differ — see quirks).

## Adaptation changes (honest list)
1. Two canvases → one ctx. Overlay drawn directly with alpha scaled by 0.6
   instead of compositing a transparent canvas at 60% opacity. Difference:
   where overlay shapes overlap each other, colours now blend twice instead of
   the top shape winning before the 60% composite. Visually minor; avoids
   needing `document`/offscreen canvas.
2. Two seeds → one supplied rng stream (base, then overlay).
3. UI-pinnable settings (palette/layout/motif/density/texture/rings) always
   roll at the original random-default equal chances; motif is always a random
   mix per module (original random default), never a single pinned motif.
4. External-palette mapping/cycling/guarantee rings as above.
5. `pattern` trait returns the base layer's **layout** name (the composition
   system); individual module motifs are a random mix of the 16 named motifs,
   so no single motif name would be honest.

## Traits honesty
- `traits.density: true` — real original parameter (Module detail:
  Sparse/Balanced/Dense). Returned `density` is the original amount
  0.6 / 1 / 1.5, which drives 1 or 2 motif passes per module
  (`Math.max(1, Math.round(amount))`, so Sparse and Balanced both draw one
  pass — original behaviour).
- `traits.disc: false`, `discPercent: null` — circles/rings are common motifs
  but there is no disc parameter or measured disc coverage in the original;
  inventing a percentage would be dishonest.

## Separability
- Clean. Engine functions were already pure canvas drawing parameterised by a
  seeded rng; only palette/layout/etc. selection read the DOM (`$('layout')`
  etc.), replaced by equal-chance rng picks. No `document` use in the module.

## Verification
- `node --check` passes. Stub-ctx smoke test (512px, 3 seeds, internal +
  external palette): renders without error, deterministic per seed, and every
  external colour appears in recorded fills/strokes — including 1-, 2- and
  14-colour edge palettes. Not visually rendered in a browser.
- Performance note: grain draws ~1.2% of pixel count as 1px rects
  (~200k at 4096²) when texture is not "clean" — same as the original.


---

# Finite Infinity (`finite-infinity`) — v3 flat Bauhaus restoration, 13 Dec 2026

File: `js/engines/finite-infinity.js` · id `finite-infinity` · `supportsExternalPalette: true`.
Source lineage: FiniteInfinity_QUZENU_v2.8_OUTPUT_NAMING.html ("FINITE INFINITY — QUZENU Generative Art Engine").

## Why v3

v2 (PR #15) changed the character of the engine: sphere shading, radial/linear gradients, drop shadows, perspective fog, glowing mat bevels and tonal ground washes. The user asked for a level-up, not a different engine. v3 is rebuilt directly from the original v1 code (pre-PR #15, `60844a8`) and keeps its flat Swiss/Bauhaus QUZENU poster identity.

## Absolute rule

Every fill and stroke is a flat, exact palette ink on a flat palette ground. No gradients, no shading, no shadows, no fog, no glow, no alpha blending.

## Identity kept from v1

- A flat ground. The v1 rule is unchanged: if the darkest palette colour has luminance under 64 it becomes the ground (**Charcoal Plate**); otherwise the lightest colour is the ground (**Paper Plate**). Ink is the opposite extreme.
- Margin of 42/400 of the short edge, a clipped inner field, and the double-rule ink frame (insets 14 / 21).
- The same 32 categories (ids "0".."31", `options.forcePattern` unchanged), each in its original visual spirit.
- The same 3 fusion accents, all flat: Orbit Dot (disc with a ground ring, top right), Baseline Rules (4 alternating rules, bottom), Corner Disc (disc with a ground core, top left).
- Motif colours cycle ink → remaining palette colours, as in v1.

## What v3 levels up (craft only)

1. **Swiss scale:** every hero fills 72–84% of the inner field at all 7 aspect ratios (seeded; shown as the "Scale" part of the Plate trait). The hero has a slight seeded off-centre shift and is clipped to the inner field. Grid categories use square modules whose count adapts to the aspect ratio.
2. **Geometry true to each name, still flat:** real connected U-turn hairpin ribbons; a perspective checker tunnel built from flat quads; a Vasarely bulge-warped checker drawn as flat quads; nested whirling squares; an exact flower of life; Truchet quarter-arc tiles; a woven over/under crosshatch; serpentine capsule contours; an interference wave moiré; a geometric bar gradation; a molecular dumbbell lattice; and more.
3. **Line-weight hierarchy:** bold structural strokes, medium strokes and crisp ink hairlines (construction axes, ground rules, tick rings).
4. **Printer's colour key:** one small flat swatch per palette colour, ink-edged and right-aligned in the bottom margin. It replaces v1's floating guarantee dots.
5. **Archival grain:** ultra-subtle mono print grain of ±2 levels (as in KAPSULA/TRAKTA), so colours stay exact (ΔRGB ≤ 10).

## Families (same ids and names)

| id | Category | v3 flat treatment |
|---|---|---|
| 0 | Concentric Arch Portal | 9 nested arch bands with legs to a bold ground rule, a solid doorway, hairline rules |
| 1 | Twin Opposing Corner Arches | Banded quarter rings from two opposite corners of the panel, solid cores |
| 2 | Vertical Hairpin Ribbon | One connected 6-strand ribbon with real U-turns, 2–5 runs depending on aspect |
| 3 | Horizontal Interference Waves | Line field of two superposed wave trains beating into a moiré |
| 4 | Pinched Dumbbell Constellation | Lattice of pinched-neck dumbbells on alternating axes, with ink node dots |
| 5 | Quarter-Circle Pinwheel Lattice | Square cells with quarter discs rotating into 2×2 pinwheels |
| 6 | Vesica Flower Network | Exact 19-circle flower of life inside a bold double ring |
| 7 | Overlapping Striped Discs | Large overlapping discs along the long axis, with half-arc pinstripes |
| 8 | Horizon-Split Pinstripe Disc | Pinstriped disc, denser below a horizon bar, with a horizon rule across the field |
| 9 | Vertical Bisection Disc | Disc bisected and shifted, with counter-pinstriped halves and a hairline axis |
| 10 | Layered Radial Curtain | 22 concentric half-arc layers on a ground rule, solid core |
| 11 | Rising Sunburst | 37 rays from a half-disc sun on a bold horizon, with perspective sea rules below |
| 12 | Serpentine Contour Capsules | Capsules with triple contours riding a serpentine envelope |
| 13 | Variable Horizontal Wave Field | Parallel waves whose amplitude and weight swell from top to bottom |
| 14 | Horizontal Bar Gradation | Bar thickness in geometric progression |
| 15 | Concentric Target System | Alternating solid target bands, 72-tick degree ring, hairline crosshairs |
| 16 | Alternating Half-Disc Moiré Tiles | Alternating half discs with ground-coloured moiré arcs |
| 17 | Expanded Circle-Flower Lattice | Staggered 6-circle rosettes that expand toward the centre |
| 18 | Dumbbell and Dot Constellation | Molecular lattice of bonded nodes and interstitial dots |
| 19 | Parallel-Line Elbow | Two interlocking bundles of concentric rounded elbows |
| 20 | Semicircle Block Mosaic | Flat blocks with seeded-orientation semicircles |
| 21 | Vertical S-Wave Zebra | Filled zebra bands bent by a Gaussian S envelope |
| 22 | Perspective Checkerboard Tunnel | Flat checker walls receding to a vanishing point, solid light disc at the end, no fog |
| 23 | Diamond Compression Field | Even hairline field with compressed coloured bars inside a rhombus |
| 24 | Nested Square Spiral | Whirling nested squares, one flat corner triangle per step forming the spiral |
| 25 | Modular Grid Interruption | Square module grid whose modules shrink toward an interruption point |
| 26 | Orthogonal Crosshatch | Over/under woven flat threads with ground gaps |
| 27 | Curved Modular Tessellation | Truchet quarter-arc tiles with contour bands |
| 28 | Warped Checkerboard | Bulge-warped checker drawn as flat quads, with a colour shift inside the lens |
| 29 | Outlined Vesica Matrix | Lens matrix with alternating orientation: outlined lens plus solid inner lens |
| 30 | Concentric Orbital Grid | Orbits, 12 hairline spokes, dot lattice, planets |
| 31 | Interlocking Circle Rosette | 12 circles passing through the centre, with concentric hairlines |

## Traits (4)

| Trait | Value |
|---|---|
| Category | one of the 32 category names (also `pattern`) |
| Palette | `options.paletteName` |
| Fusion | Orbit Dot / Baseline Rules / Corner Disc |
| Plate | Charcoal Plate or Paper Plate · Scale NN% (hero share of the inner field, 72–84%) |

## Verification (`tools/finite-infinity-check.js`)

`NODE_PATH=<dir with puppeteer-core> node tools/finite-infinity-check.js --sheet out.png`

- 29 engines generate through the shell with 0 page/console errors.
- 32 families × 7 ratios × 3 palettes + 200 random = 872 renders: 0 unpainted pixels, 4 traits, exact determinism, every palette colour present in the pixels (ΔRGB ≤ 10), forcePattern verified.
- 4K renders (4096 long edge, 1:1 / 16:9 / 9:16) take 77–261 ms per family (limit 1.0 s).
- `tools/family-export-check.js`: all checks pass.

---

# Grid Signal (`grid-signal`)

Source: `~/workspace/user/files/grid_signal_batch_engine__1.html` (read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/grid-signal.js`

## What the engine is
- "Randomized geometric signal compositions inspired by technical grids,
  symbol bands, fragmented marks and printmaking." A light paper sheet
  (originally 900×1200 portrait) with a fine (8px) + major (40px)
  technical grid inside a thin border, horizontal signal bands filled with
  small geometric marks, waveform traces across bands, mark clusters and
  scatter marks. Six named layouts; the two column layouts
  (`Columnar notation`, `Interrupted signal columns`) add a column pass of
  vertical bars + stacked marks before the bands. Honest flag: in the
  original the other four layout names do not change the drawing procedure
  at all — every layout then gets the same bands + clusters + scatter.
  That behaviour is preserved, not "fixed".
- 10 mark types (original `mark()`): outlined rect, plus, X, diagonal,
  zigzag, nested squares, solid block, 3 vertical ticks, 4-line asterisk,
  corner/L. Original probabilities/ranges kept: band height 16–53,
  band density 0.28–0.9, band block 30%, dash 13%, waveform 60%,
  clusters 10–24 of 3–13 marks, scatter 30–79 marks, column bars 65%.

## Rendering tech (original → adapted)
- Original: seeded SVG string builder (`artwork(seed, index)`), rasterised
  to PNG 2400×3200 via `Image` + canvas for export; SVG also exported.
- Adapted: the same geometry drawn synchronously with Canvas2D on the
  supplied `ctx` at `render(ctx, width, height, rng, options)`. Grid
  `<pattern>` fills become clipped grid lines; SVG opacity attributes
  become `globalAlpha`. No offscreen canvas, no `document` anywhere.

## Shell removed
- Whole batch shell: page/panels/CSS, batch count + export checkboxes,
  generate/export/collage buttons, progress bar, thumbnail grid, collage
  builder, ZIP writer (crc32), PNG/SVG/JSON/TXT export, `crypto` seed
  generation and the internal FNV/Mulberry-style `rng(seed)` — replaced by
  the supplied seeded `rng` (`rng()`, `rng.range`, `rng.int`, `rng.pick`)
  for ALL randomness. No `Math.random`.

## Palette roles
- Original: fixed paper ground `#f7f7f2`, grid lines `#e4e6df`/`#d5d9d1`,
  marks/bars/border picked randomly from one of 6 internal 5-colour
  palettes (kept as fallback only when no external palette is passed).
- External palette (`supportsExternalPalette: true`): lightest colour =
  paper ground (preserves the light-sheet identity; a dark-ground palette
  therefore renders as its lightest colour on paper — identity flag);
  every other colour is mark/bar/border ink. The second-lightest colour
  doubles as the technical-grid colour at alpha 0.22 (fine) / 0.38
  (major) over the ground. No non-palette colours are introduced; the only
  blending is alpha of palette colours (grid, border 0.65, bars 0.88,
  band blocks / solid marks 0.9), as in the original opacities.
- All unique palette colours visibly used in every render: first colour
  picks cycle a shuffled queue of all ink colours, then random pick; a
  final guarantee pass draws a solid signal block inside the frame for any
  colour still unused (normally a no-op). Ground covers the full canvas.

## Traits (exactly 4, real values)
| Trait | Source |
|---|---|
| Layout | The layout name actually drawn (`pattern` returns the same) |
| Palette | `options.paletteName` (internal palette name on fallback) |
| Bands | Counted horizontal signal bands actually drawn |
| Marks | Counted `mark()` calls actually drawn (columns + bands + clusters + scatter) |

## Aspect handling
- Fills full `width × height` at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7.
  One geometric scale `sqrt(width·height / (900·1200))` sizes every module
  (marks, band heights, grid spacing, stroke widths), so nothing is
  stretched or cropped; the frame margins scale per-axis (22/900 of width,
  22/1200 of height) and counts adapt instead: column count scales with
  width (column width stays at the original scaled size, clamped 4–40),
  bands run until the frame bottom (more bands when tall), marks run
  until the frame right edge (more per band when wide). Column bar heights
  are fractions of frame height (original 250–780 of 1200 ≈ 0.21–0.65).
  Cluster/scatter counts are unchanged (area-preserving scale).

## Identity flags
- Light-paper identity is kept even for dark palettes (lightest = ground);
  grid tint comes from the palette instead of the original fixed greys, so
  a saturated second-lightest colour tints the grid.
- Four of six layout names remain procedural no-ops, as in the original.
- Stroke widths have a 0.5px floor and grid lines are skipped below 1.5px
  spacing, so very small renders stay legible rather than exact-scale.

## Verification
- `node --check` passes.
- Stub-canvas harness (universal `GenesisRng`), long edge 512, all 7
  ratios (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7) × 2 palettes (2-colour,
  6-colour) × 2 seeds: 197 checks, 0 failures — non-blank (≈7.8k–9.3k
  draw ops), same seed identical op-log + return value, different seeds
  differ, every palette colour in `coloursUsed` and in recorded draw ops,
  exactly 4 traits with Palette = `options.paletteName`. No-palette
  fallback also exercised. No visual/browser render check.


---

# AIRFIELD — Adaptive Atmospheric Flow (v2, 13 Dec 2026)

File: `js/engines/airfield.js` · Registered id `airfield`, name `AIRFIELD` · `supportsExternalPalette: true`.
Identity kept: an atmospheric wind / vortex streamline engine with the original seven archetypes.

## Concept

v1 drew constant-width round-capped streamlines through a vortex field on an always-dark ground, with
streamlines bunching around vortices, dead empty corners on wide/tall frames, and a crude "island" that
clipped lines. v2 is a museum-grade atmospheric flow & synoptic fluid-dynamics plate — wind-tunnel
photography x engraved meteorological wind atlas x kinetic layered brushwork.

## Physics

- Every archetype is an analytic **stream function** (incompressible, so streamlines never cross), plus
  optional **velocity potentials** (sinks/sources) for spiral inflow/outflow. Sampled on a resolution-
  independent grid (~90k nodes) with bilinear lookup, so 4K costs the same geometry as a preview.
- Calm islands are true **potential-flow cylinders**: psi' = psi0 + (psi - psi0)(1 - a^2/r^2). The island
  edge is itself a streamline; currents compress and accelerate (up to 2x) around it instead of being clipped.
- **Jobard-Lefer evenly-spaced streamlines** (distance grid + FIFO seed queue + shuffled stratified seeds)
  fill the whole canvas edge to edge at every aspect ratio; calm eyes, saddles and island halos become
  breathing negative space. Two passes: hero currents (dsep ≈ 0.026–0.037 of the short edge) and hairline
  secondaries (dsep / 3).

## Families (`families` + `options.forcePattern`)

| id | Topology |
|---|---|
| `the-wall` | Curved shear front: currents converge from both sides and are swept along it in a jet; alternating eddies along the front; stagnation crosshair |
| `the-passage` | Venturi throat between twin counter-rotating calm islands (potential-flow cylinders with circulation) |
| `the-drift` | 2–5 meandering jet-stream bands (Rossby waves) with secondary eddies between them |
| `the-basin` | Cyclone or anticyclone: log vortex + sink/source, calm eye, spiral rainband colouring, peripheral inflow |
| `the-break` | Kelvin-Helmholtz cat's-eye rollers (Stuart vortex solution), leaning crests, optional second layer |
| `the-convergence` | Hyperbolic saddle stagnation point with four balanced counter-rotating spiral vortices |
| `the-expanse` | Synoptic multi-cell field: stratified highs/lows, nested micro-vortices, long horizon-spanning currents |

## Rendering layers

1. Ground: Nocturnal (darkest colour) with accent glow + vignette, or **Synoptic Plate** (lightest colour,
   chosen by seeded probability weighted by palette contrast) with ink vignette.
2. Engraved isobars (marching squares over a pressure field of vortex lows, island highs, Bernoulli term
   and a synoptic tilt); dashed minor / solid major.
3. Hairline secondary streamlines (clipped out of calm islands/eyes).
4. Hero currents as filled tapered ribbons: pointed tips (sine taper), width driven by local speed, subtle
   organic modulation, colour bands from the stream function (spiral phase in The Basin), ~1/3 of long
   streams with a colour progression; Nocturnal luminous cores, Plate ink-depth offset shadow.
5. Restrained vortex-core rings, island halos with centre cross, stagnation crosshairs.
6. Sparse print grain (palette colours stay exact).

## Traits (4)

Composition (archetype) · Palette · Flow behaviour (Laminar flow / Shear layers / Localized turbulence /
Recirculation / Divergent streams / Confluence — each a real field modifier) · Atmosphere (`Nocturnal` or
`Synoptic Plate` + vortex personality: Tight rotational core / Broad bending field / Elongated spiral /
Displaced eddy — each changes vortex size, strength, anisotropy + sink, or offset + satellite eddy).

## Palette roles

Ground = darkest (Nocturnal) or lightest (Plate); the remaining colours are currents ordered by contrast
against the ground, weighted 34/25/18/12/7%; every current is guaranteed at least one pure (un-gradiented)
hero stream so all five palette colours appear in pixels.

## Verification (`tools/airfield-check.js`)

26 engines generate with 0 page/console errors; 7 families x 7 ratios x 3 palettes + 200 random renders
(347): 0 unpainted pixels, 4 traits, exact determinism, all palette colours present (≤ 10 RGB), forcePattern
honoured; 4K renders 305–500 ms; contact sheet via `--sheet`.

---

## v1 source notes (historical)


Source: `~/workspace/user/files/AIRFIELD_Pure_SVG_Studio_3_1_4K_PNG__2.html`
("AIRFIELD — Pure SVG Studio", Adaptive Atmospheric Flow; read-only, unmodified)
Module: `~/workspace/genesis-universal/js/engines/airfield.js`
Adapter: `render(ctx, width, height, rng, options)` (aspect-ratio signature)

## Engine description

Hundreds of thin streamlines integrated step-by-step through a flow field
(base current direction + 1–4 vortices + composition/behaviour terms +
turbulence), drawn as round-capped strokes over a deep ground, with a
protected organic "island" of negative space that streamlines cannot enter.
Seven compositions (The Wall, The Passage, The Drift, The Basin, The Break,
The Convergence, The Expanse) set density, seeding pattern and field terms;
six flow behaviours (Laminar flow, Shear layers, Localized turbulence,
Recirculation, Divergent streams, Confluence) and four vortex personalities
(Tight rotational core, Broad bending field, Elongated spiral, Displaced
eddy) shape the field. Five line-weight classes (×2.56 multiplier in the
original), stroke opacity 0.72–0.99, rare events: "Accent current" (first
line in the rarest colour) and "Long uninterrupted current" (first line
460 steps) change the drawing; "Double eddy" and "Asymmetric pressure
pocket" were metadata labels with no geometric effect in the original, so
rare event is not reported as a trait.

## Tech (original → module)

- Original: native inline SVG on a fixed 600×750 (4:5 portrait) viewBox —
  background `<rect>` plus one `<path d="M…L…">` per streamline, seeded
  mulberry-style RNG, 15 built-in palettes (deep ground + 4 vivid currents).
  No external dependencies, libraries or fonts.
- Module: the same geometry replayed synchronously on Canvas2D — each
  streamline's point list becomes an SVG path string drawn via
  `ctx.stroke(new Path2D(d))` (the SPECTRA replay style), `globalAlpha` for
  stroke opacity, clipped to the canvas like the original SVG viewport.
  No DOM at all (not even offscreen canvas).
- Randomness: all draws from the supplied `rng` / `rng.range` / `rng.int` /
  `rng.pick`; no `Math.random`. Original turbulence phases derived from the
  integer seed (`sin(x*0.045+seed)`); the supplied rng exposes no seed, so
  equivalent uniform phases are drawn from `rng` instead.

## Shell removed

Page layout/header, collector-metadata panel, palette name/swatches,
generation controls, batch export studio (count, SVG format, include
options), the hand-rolled ZIP writer, SVG→4K PNG rasterisation, collage
PNG, TXT/JSON metadata records, download code, unique-seed registry and
all event listeners. Only `generate()`'s art logic (palette roles,
archetype/behaviour/vortex parameters, island, throat, field, streamline
integration, weight classes, opacity) was extracted. The 15 internal
palettes are kept only as the no-external-palette fallback.

## Palette roles

`supportsExternalPalette: true`. Original identity is a deep near-black
ground with four currents weighted 43/27/19/11%. External palette:
darkest unique colour = ground (deepest available, preserving the dark
ground); every remaining unique colour is a current, ordered by contrast
against the ground so the most legible colour carries the primary current.
Weights keep the original decay (43/27/19/11, extended 7/5/4/3… for more
than four currents, renormalised for fewer — a 2-colour palette is ground +
one current at 100%). Guarantee: the first successfully drawn streamlines
take one colour each from a queue of all currents, and a guarantee pass
after the main loop integrates a dedicated streamline for any current still
unused (plain sine current across the canvas only as a last resort), so
every unique palette colour is visibly used every render. No non-palette
colours are introduced; the only colour mixing is the original stroke
opacity blending currents over the ground/each other. Duplicate palette
slots are de-duplicated (first occurrence/casing kept) for role assignment
and `coloursUsed`.

## Traits (exactly 4, real parameters)

| Trait | Value |
|---|---|
| Composition | archetype name drawn (e.g. "The Wall"); also returned as `pattern` |
| Palette | `options.paletteName` (internal palette name on fallback) |
| Flow behaviour | behaviour drawn, drives field terms |
| Vortex personality | vortex type drawn, drives vortex radius/elongation |

All four are original collector-metadata titles with real values for the
render; coverage/pressure/negative-space/rare-event metadata not reported
(rare event is partly label-only in the original — see above).

## Aspect handling

Fills the full `width × height` at 1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7
(and beyond) with no silent distortion or cropping:

- Lengths (stroke widths, integration step, margin, vortex radius, Basin
  seeding radius, Break exclusion radius, Passage throat width) scale by
  `u = shortEdge/600`, so currents keep their thickness/step character
  relative to the short edge instead of stretching anisotropically.
- Positions and extents (composition centre, vortex/island placement,
  seeding patterns, island `rx`/`ry`) are fractions of the real width and
  height, so the field extent adapts to the canvas shape.
- Streamline attempts scale from the original `round(430·density)` by
  `(W·H)/(600·750·u²)` = `0.8·longEdge/shortEdge` (0.8× at 1:1, ≈1.42× at
  16:9 and 9:16), keeping coverage constant as currents get thinner/more
  numerous in elongated formats.
- Per-pixel field coefficients are divided by `u` and the vortex strength
  factor uses the short edge, so the field shape is size/aspect invariant;
  terms already normalised by W/H keep the original form.

## Identity flags

- With a light external palette the ground is only as deep as the darkest
  supplied colour — the original near-black ground and neon-on-black
  contrast soften accordingly (unavoidable under universal palettes; role
  assignment minimises the loss).
- Currents are reordered by contrast vs the ground rather than supplied
  order, so the primary current is always the most legible colour.
- A 2-colour palette collapses the four-current chromatic interplay to a
  single current colour (geometry/field identity unchanged).
- The guarantee queue gives each current one early streamline, slightly
  flattening the original weighting for the rarest colour.
- Island ellipse extents follow canvas aspect (rx∝W, ry∝H), so the island
  is wider in landscape formats than in the portrait original.

## Verification

Stub-canvas Node harness (records fill/stroke ops, supports `Path2D`),
long edge 512 at all 7 ratios (512×512, 512×288, 288×512, 512×384,
384×512, 512×366, 366×512) × 2 palettes (2-colour duo, 6-colour) × 2 seeds
= 28 runs: non-blank (92–559 streamlines per run), ground fill covers the
full canvas, every palette colour present in recorded fill/stroke styles
and in `coloursUsed`, exactly 4 traits with Palette = `options.paletteName`,
all path coordinates inside the canvas, same seed → identical op-log hash,
different seeds differ. Plus: 200-seed sweep across ratios with the
6-colour palette (colour guarantee held every run), no-palette fallback
exercised (internal palette, 5 colours used), 4096×2304 stub render ≈55 ms.
`node --check` passes; no `Math.random` in the module. No real
browser/pixel render check (stub canvas only).


---

## MONOLITH (`monolith`)

- **Source:** `MONOLITH_Structural_Intelligence_v1.3_4K_SVG.html` — "MONOLITH — Structural Intelligence" (page title says v1.2), standalone HTML, no external dependencies. A mechanical/orbital instrument plate: concentric/eccentric/lattice/binary/fractured orbital assembly (rings, struts, capsule blocks, core + satellite hubs, bridges, cutaway chambers, ticks, filaments) inside one of 5 frame families, over a faint background grid.
- **Tech:** Despite the filename, the artwork is **Canvas2D** in a 1200×1200 logical space (`drawFrame` / `drawAssembly`); the "Export SVG" button only wraps the 1200px PNG raster in an `<svg><image>` element — there is no vector/SVG geometry to replay, so the original Canvas2D geometry is carried over directly (no `Path2D` needed). 5 orbital systems (Concentric Orbit, Eccentric Orbit, Orbital Lattice, Binary Orbit, Fractured Orbit), 5 frame families (Orbital Bezel, Instrument Panel, Corner Assemblies, Interlocking Arcs, Modular Rails), 30 internal palettes (2–3 colours), and 24 trait draws `L[0..23]`, each a uniform level 0–4 driving real parameters (complexity→ring count 2/3/5/7/9, thickness, scale, recursion, connectivity, symmetry, interruption, negative space→base radius, detail ticks, geometry ellipse factor, focal hubs, integration struts, mass blocks, depth plates, mechanical detail, hierarchy core size, filaments, frame integration, cutaway chambers, tension marks, strata dots, print texture). Two drawn traits, `density` (L[2]) and `interaction` (L[14]), drive nothing in the source; they are still drawn (preserving the draw sequence) but not reported.
- **Randomness:** Original used `Math.random` throughout (palette/system/frame/trait picks, eccentric/fractured offsets, interrupted-ring arcs, print texture). All replaced by the supplied seeded `rng` / `rng.range` / `rng.int` / `rng.pick`, in the original draw order (system, frame, 24 traits, then assembly draws; the palette pick only happens in fallback mode). No `Math.random`, no DOM.
- **Colour system (original):** Three roles only — ink/structure `k` = palette[1], ground/paper `p` = palette[2], accent `a` = palette[3] or `p` when absent. Most of the 30 palettes are dark ink on light ground; a few are inverted (e.g. Ghost + Persian). Note the three 3-colour originals list the accent second and the pale ground third, so `a` is actually the pale tone; that is preserved in fallback mode. One hard-coded non-palette colour existed: bolt inner rings were `'#fff'` — replaced with the contrasting role colour (ground, or ink when the bolt itself is ground-coloured).
- **Shell vs engine:** Shell removed = page layout/CSS, plate counter, system/palette labels, Generate / Export PNG 4K / Export SVG buttons and all export code (including the raster-in-SVG wrapper), and the in-artwork plate inscription text (`M-0001`, `ORBITAL STUDY / ..`). Engine kept = palettes (fallback), systems, frames, trait draws, background grid, tick ring, full assembly drawing.
- **Adapter:** New aspect-ratio signature `render(ctx, width, height, rng, options)` returning `{pattern, paletteName, coloursUsed, traitList}` with exactly 4 traits. Parent integration still needs to register the script tag / selector entry; no shared files were edited for this extraction.
- **Palette roles (external):** Lightest colour = ground `p`, darkest = ink `k` (majority polarity of the originals, maximum contrast); every remaining colour joins an accent cycle in supplied order. Accent slots are the original accent elements (core centre, core/hub bolts, binary band + centre, chamber hatch, instrument-panel cells, frame-integration dots, bridge nodes) plus the capsule inner panel (ground in the original; accent when available — sizeable and on ink, so pale accents stay visible). With 2 colours there is no accent and `a` = ground, exactly as the original. **Guarantee pass:** accents are tracked by prominent (sizeable-element) use; any accent never used prominently is drawn as an ink-outlined instrument cell centred along the bottom frame, so every unique palette colour is visibly used at any palette size. No non-palette colours; the only blending is the original inherent alpha (background grid ink at 0.045, print texture ink at 0.1/0.2 over ground). Internal palettes remain fallback only when no palette is passed.
- **Traits (exactly 4, all real):** System (drawn orbital system name, also returned as `pattern`), Palette (`options.paletteName`, or the fallback palette's name), Frame (drawn frame family name), Rings (actual ring count drawn, from the complexity trait). No density/disc or other faked values.
- **Aspect handling (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7):** Drawing is in original units with the **short edge = 1200 units**, uniformly scaled by `min(width,height)/1200` — circles, capsules, bolts and line weights are never distorted or anisotropically stretched. The rectangular instrument frame adapts instead: outer frame rects and corner panels/assemblies sit at the real corners, Modular Rails counts grow with each edge length (segment size unchanged), the background grid and the Orbital Lattice line/node counts extend across the full width/height at unchanged spacing, print texture spreads over the full frame, and non-square formats gain a centreline axis with scale ticks along the long axis behind the assembly. The circular assembly stays centred at short-edge scale and is clipped to the inner frame rect, as the original clipped it to 80..1120; nothing is silently cropped beyond that original clip behaviour. Identity flag: in wide/tall formats the orbital instrument occupies the short-edge extent with frame/grid/axis filling the long axis, rather than the assembly being stretched to fill.
- **Verification:** `node --check` passes; no `Math.random`/DOM references. Stub-canvas harness (recording ctx, `Path2D` stub provided) at long edge 512 for all 7 ratios × 2 palettes (2-colour and 6-colour) × 2 seeds (28 runs): non-blank (full-frame ground fill + >100 draw ops), same seed byte-identical op log, different seeds differ, every palette colour present in recorded fill/stroke styles, no non-palette styles, exactly 4 traits with `Palette` = supplied name, `coloursUsed` = supplied palette. Extra 300-seed sweep (16:9/9:16, 6-colour) confirmed all colours used every render and all 5 systems, 5 frames and ring counts 2/3/5/7/9 occur. No visual/browser render check was performed.

---

# Genesis (`genesis`) — added 6 Dec 2026

Source: the Genesis Engine space built earlier
(`~/workspace/ts-spaces/genesis-engine/index.html`, duplicate-proof
version); exact generator code recovered and extracted to
`js/engines/genesis.js` — see inventory-parts/genesis.md. Twenty-four
patterns: the original seven (Scales, Vortex, Pill Bars, Zigzag Rings,
Lens Columns, Triangles, Warped Grid) plus 12 optical-illusion families
added 6 Dec 2026 at the user's request (Café Wall, Hermann Grid, Fraser
Spiral, Peripheral Drift, Moiré, Hering Lines, Zöllner Lines,
Ebbinghaus, Ponzo, Orbison Checker, Kanizsa Contour, Pinna Rings),
plus 5 reference-image patterns added later the same day (Eclipse
Discs, Nested Diamonds, Isometric Columns, Sun Disc Lines, Chevron
Lines — see the section at the end of this file), all
framed field + re-colouring disc, flat hard-edged. Seeded variation axes
on every pattern: warp amount, twist direction, colour-cycle inversion,
shape variant, plus continuous phase/rotation/scale. Palette roles:
lightest = frame/background, field cycles all remaining colours in order,
disc cycles the same colours shifted by one. Aspect: margin from short
edge, field fills W×H, disc a true circle (Disc % of short field edge),
element counts adapt per axis. Traits: Pattern, Palette, Density, Disc %.

## One per palette — full set mode (added 6 Dec 2026)

Batch mode selector in the shell: "Random batch" (existing 1–1000) vs
"One per palette — full set". Full-set count is locked to the selected
palette set size and walked in set order, each palette exactly once
(NHL Teams 32, NBA Teams 30, Premier League 20, 25-sets 25, Fully Random
Combined 282). Engine/aspect follow the selectors; dedupe collisions
regenerate the seed, never drop/duplicate a palette. One auto-downloaded
ZIP with 4K PNGs + traits.json/csv, same as batch. Verified through the
real app.js with a stub DOM (32/25/282 exact, ZIP CRC-valid, traits
parse) — see README.md verification.

## Specific-palette picker (added 17 Dec 2026)

User request: "I want option to pick specific palette from the sets".
Custom pop-up list next to the palette-set selector (native select cannot
show swatches): "Random palette" (default, fully-random behaviour
unchanged) plus every palette in the selected set by name with its
5-colour swatch strip, grouped by set and searchable in Fully Random —
All Palettes Combined mode (478 since Blue & Yellow was added on 17 Dec 2026; 453 after Blue & White, 428 before). Picking a palette locks Generate and
Random batch to exactly that palette (picking also generates one artwork
immediately); full-set and one-per-family batches force their own
palettes per item and are unaffected. Changing palette set resets the
choice to Random. The lock persists in localStorage with the other
selector state and is restored on load (dropped if not in the restored
set's pool). Palette trait/fingerprint/traits.json/csv flow through the
existing spec unchanged. Verified by tools/palette-picker-check.js.

## Download / memory fix (6 Dec 2026)

iOS reset-on-download fix: pooled/released canvases (one work, one
export), Blob-part ZIP entries (no retained PNG byte copies), incremental
gallery, no mid-batch preview renders, null-`toBlob` retry + in-app
errors with busy always cleared, 60s object-URL lifetime, persisted
current artwork/selectors restored on load, engine offscreen release
(Gradient Morphism, GRIDS), Vortex Lines strip-wise grain. 4K long-edge
dimensions unchanged. See README.md "Download / memory fix".


---

# BLUELINE (`blueline`) — original ice-hockey engine — REMOVED 8 Dec 2026

Designed in-house 6 Dec 2026 (user: "Analyse the engines and come up with
a new engine with main topic as ice hockey/NHL"); full analysis, family
descriptions, palette roles, aspect handling and verification are in
`inventory-parts/blueline.md`. Summary: the other 14 engines cover flow
fields, contours, vortex/ring/orbital systems, module grids,
gradient/glass, motifs and illusion pattern fields; BLUELINE fills the
free territory of a rule-bound arena — rink markings, playbook formations
and passing lanes, shot vectors, paired skate-carve arcs, resurfacing
bands and impact fracture — in 7 families (Faceoff Geometry, Breakout
Lanes, Shot Chart, Carve Trails, Power Play, Resurface, Impact
Fracture). **Canvas is rink** (user rule 6 Dec 2026): the rink fills the
entire canvas at every ratio/family — ice to all four edges, boards/
kickplate on the canvas edge itself, no arena surround or margin.
Lightest colour = ice filling the canvas, darkest = boards edge/ink,
accents cycle through lines/zones/nodes with the edge kickplate
guaranteeing all colours; rink long axis follows frame long axis,
coordinates map onto the full frame, circles stay true circles.
Traits: Play, Palette, Tempo %, Markings % (replaced Rink % — rink
scale no longer varies).

---

# Five rebuilt engines (6 Dec 2026) — reference-alignment round

User direction, verbatim in substance: the first five gallery engines
(FOLDLINE, LEXICON, SECTIONAL, LOOMSTATE, VESSEL) were "far from what
I imagined"; rebuild them entirely from the reference list — Fidenza,
Ringers, Wavelength, Meridian, Archetype, Quine, and overall Dmitri
Cherniak, Tyler Hobbs, Kjetil Golid — and readjust BLUELINE to the
same alignment. No screenshots: research the named collections.

## Research per reference (principles adopted)

- **Fidenza — Tyler Hobbs (Art Blocks Curated, 2021, 999).** Flow
  field producing organic non-overlapping curves, drawn as thick
  curved rectangles with collision checks; probabilistic palettes
  (colour probabilities per palette); seven scales (Micro-uniform to
  Jumbo XL, weighted); turbulence none/low/medium/high; spiral,
  outlined, soft-shape and super-block special states; margin trait.
  Lesson: dense packing with ground channels, scale/turbulence as
  collection-defining axes, rare states stacked by probability.
  Source: tylerxhobbs.com/words/fidenza.
- **Ringers — Dmitri Cherniak (Art Blocks Curated, 2021, 1,000).**
  One question — how many ways can a string wrap around a set of
  pegs? Peg count/scale/arrangement/wrap direction/colour vary;
  tangent-arc string geometry; spare outlines to dense grids in one
  system; automation as medium, distribution tested over full set.
  Sources: dmitricherniak.com/works/ringers; Toledo Museum Infinite
  Images Ringers #109.
- **Wavelength — Kaleb Johnston (1,111).** Brain electrical activity:
  seeded-noise agents sparking neural connections; traits include
  Chaos/Chaos Strength, Population, Number of Agents/Passes, Noise
  Type (Perlin/Simplex), Range, line thickness, colour space/count.
  Lesson: agent population + chaos strength as expressive axes.
  Source: OpenSea Wavelength collection/trait listings.
- **Meridian — Matt DesLauriers (Art Blocks Playground, 2021,
  1,000).** Stratified landforms from hundreds of thousands of small
  colour strokes; token hash as coordinate in multidimensional
  parameter space ("longitudes"); traits Chromaticity, Frequency,
  Palette, Structure, Style, Zoom; print-first stroke detail.
  Sources: meridian.mattdesl.com; Right Click Save interview.
- **Archetype — Kjetil Golid (Art Blocks Curated, 2021, 600).**
  Rectangle partitioning: sections divided into cell grids, one
  sub-partition repeated in every cell — repetition fighting chaotic
  structure; isometric raised blocks; features Framed, Shading,
  Scene (Flat/Corner/Cube), Palette (42), Coloring Strategy
  (Group/Main/Random/Single), Layout (Order/Balance/Chaos).
  Sources: kjetil-golid.medium.com Archetype 101; Art Blocks
  conversation with Golid.
- **Quine — Larva Labs (Art Blocks Curated finale, 2025).** Code as
  composition: each work contains the program that generates it on a
  78×148 code grid; self-replication across generations (3/5/7/11-
  Quines), rare Perfect-Quines (only recreate themselves) and
  Pseudo-Quines (endless sequence). Lesson: self-description as
  visual system, generation count as rarity structure.
  Sources: Right Click Save Larva Labs Quine interview; OpenSea
  conversation.
- **Artists overall.** Hobbs: flow fields, probabilistic colour,
  order/chaos balance, incomplete control, plotter/hand merge.
  Cherniak: automation as medium, simple rule systems with vast
  outcome space, crisp graphic geometry. Golid: functional systems
  turning numbers into visuals, emergent complexity from few inputs,
  chaos/structure balance, deterministic rules (cellular automata,
  grammars, partitions).

**Originality boundary:** system principles and visual-language
alignment only. No collection's algorithm code, artwork, name or
trade dress copied; all five engines below are original
implementations combined with the user's style (flat hard-edged, all
5 palette colours, composed fields, illusion energy, trait rarity).

## Mapping reference -> rebuilt engine

- **RIBBONCURRENT** (`ribboncurrent`) <- Fidenza/Hobbs. Dense
  flow-ribbon packing: analytic seeded flow field, ribbons walked
  both ways from jittered seeds, spatial-grid collision avoidance,
  segmented probabilistic colour along ribbons, hero ribbons, quiet
  zone. Currents: Drift ~62%, Snap ~17%, Still ~15%, Spiral ~6%
  (rare). Scale Micro/Fine/Chunky/Monumental weighted. Traits
  (from 11 Dec 2026): Current, Palette, Packing (Packed ~48% —
  collision-free disc-chain packing / Layered ~52%), Scale /
  Turbulence. See inventory-parts/ribboncurrent.md.
- **TENSIONWORK** (`tensionwork`) <- Ringers/Cherniak. Peg subset +
  true external-tangent string wrapping at growing offsets, peg
  finishes, layouts grid/scatter/recursive/ring. Wrap: Orbit ~42%,
  Weave ~28%, Body ~16%, Sparse ~14%. Traits: Wrap, Palette, Pegs,
  Tension %. See inventory-parts/tensionwork.md.
- **STRATAFIELD** (`stratafield`) <- Meridian/DesLauriers. Rebuilt
  11 Dec 2026 (v2): seeded heightfield in oblique view as hundreds of
  stacked silhouette slices painted back to front, grouped into
  geological beds of palette colour; tonal shadow strips, engraved
  hatching, lit rims/grains and ink contours from a seeded light.
  (v1: 11 grid-filled elevation bands + random strokes.) Terrain:
  Ridge, Basin, Delta, Eclipse rare ~6%. Traits: Terrain, Palette,
  Frequency, Zoom. See inventory-parts/stratafield.md.
- **SUBDIVISION** (`subdivision`) <- Archetype/Golid. Recursive
  guillotine sections, cell grids, one motif partition repeated per
  cell, raised oblique blocks, Cluster/Lead/Scatter/Mono colouring.
  Layout: Order, Balance, Chaos, Tower rare ~7%. Traits: Layout,
  Palette, Depth, Scene. See inventory-parts/subdivision.md.
- **SELFSCRIPT** (`selfscript`) <- Wavelength + Quine. Code-listing
  cell grid that literally encodes its own parameters (generation,
  chaos byte, agents byte, palette index pattern, checksum) in
  abstract glyphs, replicated across generation panels with
  mutation, neural agent trails sparking between clusters.
  Generation: 1/3/5/7, Perfect Self-Mirror rare ~4%, Pseudo Drift
  rare ~4%. Traits: Generation, Palette, Agents, Chaos %. See
  inventory-parts/selfscript.md.
- **BLUELINE readjustment** <- all references. Canvas-is-rink rule
  kept absolute; layered systems added across all 7 families:
  recursive partition zone panels, collision-aware flow-ribbon
  skate trajectories, string/tangent geometry around faceoff
  circles, graded slot density hierarchy vs quiet zone,
  saturation-weighted probabilistic colour emphasis, rare Empty
  Net / Overtime / Breakaway states in the Play trait. Traits
  unchanged: Play, Palette, Tempo %, Markings %. See
  inventory-parts/blueline.md.

Discarded: FOLDLINE, LEXICON, SECTIONAL, LOOMSTATE, VESSEL modules
and inventory fragments removed locally and no longer loaded;
snapshot push cannot delete remote files, so their old copies remain
in the GitHub repo unreferenced (like pastel-30.js), as do their
inventory-parts fragments remotely.

## Verification (rebuild round)

Stub-canvas harness, every family of the 5 rebuilt engines +
BLUELINE forced (29 families) x 3 palettes (NHL Anaheim Ducks,
Abyssal Kelp Cathedral, Candy Bubblegum Frequency) x 3 ratios
(1:1, 16:9, 9:16) x 2 seeds, each twice plus different-seed, plus
Genesis/Virelith/MONOLITH/AIRFIELD regression: 1,782 runs, 0
failures — non-blank, same seed reproduces, different seeds differ,
all 5 palette colours recorded, exactly 4 traits; BLUELINE
full-canvas rink assertion passes (first fill ice fillRect(0,0,W,H),
no full-canvas non-ice fill). 1,000-seed distribution per engine
with 0 colour misses (counts in README). Registry 11 sets / 282,
20 engines, node --check all JS, dedupe simulation 1,000,000 / 0.
Not verified: real-browser pixel rendering / visual read.

## Pipeline / highway / intersection engines (6 Dec 2026)

User request: "next 3 are yours to decide — pipeline routes, highways
and intersections" / "Yeah design them". Three original engines
designed in-house, all following the house rules (seeded rng only, no
Math.random / DOM / offscreens / ImageData, exactly 4 real traits,
all 5 palette colours visibly used, aspect adaptation per axis, no
stretching/cropping, bounded 4K op counts, `forcePattern` test hook,
script tag in index.html — the selector and Random pool pick them up
automatically, 23 engines total).

### How the three differ from each other

- **MANIFOLD** (`manifold`) — REMOVED 8 Dec 2026 — was a *route network of walled tubes*:
  trunks split into thinner branches at flanged junctions, with valve
  wheels, pressure gauges and flow chevrons. Single-plane routing;
  the network's meaning is flow and pressure. Families: Trunk &
  Branches, Manifold Header, Valve Field, Pressure Loop. Traits:
  Route, Palette, Pressure %, Junctions.
- **FLYOVER** (`flyover`) is a *stacked depth hierarchy*: two main
  carriageways crossed by ramps on levels 0–2, drawn strictly in
  level order, overpasses casting a displaced shadow band. The
  composition is read by level, not by route. Families: Cloverleaf,
  Stack, Turbine, Spaghetti. Traits: Interchange, Palette, Decks,
  Flow %.
- **CROSSROADS** (`crossroads`) is a *flat city plan*: a street grid
  whose blocks are the colour field (accent tints + solid buildings),
  punctuated by crosswalks, signals, one-way arrows, diagonal avenues
  and true-circle roundabouts. No depth stacking, no hardware.
  Families: Downtown Grid, Diagonal Cut, One-Way Maze, Roundabout.
  Traits: District, Palette, Blocks, Signals.

### How they differ from existing engines

None duplicates BLUELINE (a rule-bound arena with agents, not a
network), Grid Signal (a technical sheet of signal bands and marks,
no streets or blocks), SUBDIVISION (recursive partitions with a
repeated motif, no street network or signals), RIBBONCURRENT (ribbons
follow a flow field and never branch, join or carry hardware) or
STRATAFIELD (elevation bands). MANIFOLD's walled-tube + flange +
valve + gauge construction, FLYOVER's level-ordered overpass shadows
and road construction (asphalt edge / deck / dashed centre line),
and CROSSROADS' block-as-colour-field plan are each new territory.
See inventory-parts/manifold.md, inventory-parts/flyover.md,
inventory-parts/crossroads.md for the full per-engine analysis,
families, palette roles, aspect handling and traits.

### Palette roles (summary)

- MANIFOLD: ground by luminance; ink = opposite extreme (pipe
  walls/flanges/caps/gauge rings); other 3 colours cycle pipe
  bores/valves/nodes/gauges via a bag whose first 3 tokens hold each
  accent once; loop edges individually bag-coloured.
- FLYOVER: ground by luminance = terrain; darkest (or lightest on
  dark ground) = asphalt edge; other 3 colours cycle road decks via
  a bag whose first 3 tokens hold each deck colour once; lightest =
  lane markings/gantry posts.
- CROSSROADS: lightest = paper ground; darkest = street ink; other 3
  colours cycle block tints/buildings/signals via bags whose first
  tokens hold each accent once.

### Verification (6 Dec 2026)

Stub-canvas Node harness (no visual/browser render check): every
family forced (4+4+4=12) × 3 palettes (NHL Teams Toronto Maple
Leafs, Abyssal Bloom Kelp Cathedral, Candy Static Bubblegum
Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each rendered
twice plus a different-seed run — 1,732 checks, 0 failures:
non-blank, same seed reproduces identical op-log hash, different
seeds differ, all 5 palette colours recorded in styles, exactly 4
traits, trait 1 value equals pattern. 1,000-seed distribution
sweeps per engine across all 282 palettes (cycled): MANIFOLD
Trunk & Branches 244 / Manifold Header 258 / Valve Field 263 /
Pressure Loop 235; FLYOVER Cloverleaf 231 / Stack 242 / Turbine 273
/ Spaghetti 254; CROSSROADS Downtown Grid 264 / Diagonal Cut 247 /
One-Way Maze 247 / Roundabout 242; 0 colour misses in 3,000 renders.
All 7 ratios forced per family (84 runs), 0 failures. Regression:
Virelith/GRIDS/MONOLITH/AIRFIELD/Genesis/BLUELINE/RIBBONCURRENT/
SUBDIVISION pass (same-seed reproduce, 4 traits, all colours).
Registry 11 sets / 282, 23 engine script tags in index.html,
`node --check` all JS, dedupe simulation 1,000,000 / 0 duplicates.
Max ~1.0k ops at test sizes (bounded at 4K). Download / full-set
code untouched.

One real bug found and fixed in verification: the colour bag
shuffled its repeats together, so with only a few draws the first
draws could miss an accent — 5 FLYOVER misses in 1,000 distribution
renders (Blue Hour Portal, Jellybean Radio, Frostline No. 9, VOLTAGE
RIOT, Chelsea). The bag now puts each accent exactly once in its
first tokens (same fix applied to MANIFOLD's and CROSSROADS' bags);
distribution re-run clean. Not verified: real-browser pixel
rendering / visual read.

## Genesis reference patterns, complex RIBBONCURRENT, BEADCHAIN (6 Dec 2026)

Built locally from the user's reference images; NOT pushed — push
awaits the user's explicit go-ahead (execution-risk flag on the sync
record). 24 engines in the shell.

### Genesis: 5 reference-image patterns (19 → 24)

From the user's five images, each a generative field in the Genesis
DNA (framed field, disc re-colours/misaligns inside, flat hard-edged,
all palette colours cycling in both zones, counts adapt per axis):

- **Eclipse Discs** — grid of dark discs, each with an offset accent
  crescent; crescent direction sweeps across the field with warp;
  a seeded central block of discs is fully accent-coloured.
- **Nested Diamonds** — tiled cells of concentric diamond outlines
  (7–11 rings, spacing varies with warp); one seeded cell is drawn
  entirely in a single accent colour.
- **Isometric Columns** — diamond tops at seeded heights with thin
  verticals dropping to the field base; occasional small accent
  diamonds mid-column; column lines use the darkest field colour.
- **Sun Disc Lines** — bent perspective lines between two opposite
  corners; a large solid sun disc sits over them, with the lines
  redrawn across the disc in the background colour.
- **Chevron Lines** — stacked parallel chevrons (2–3 per row) whose
  lengths form a pointed silhouette; apex drifts down the field.

Traits unchanged: Pattern, Palette, Density, Disc %.

### RIBBONCURRENT rebuilt more complex (Fidenza-style references)

From the user's two ribbon images: thick segmented ribbons in
several widths over a fine dashed flow-field. Changes, keeping
collision avoidance, quiet zone, Spiral rare state and traits
(Current, Palette, Scale, Turbulence %):

- **Dashed flow-field background** — ~2,059 tiny dashes per render,
  following the same field curves, in ribbon colours at low alpha
  (0.30–0.46), so the ground itself carries the flow.
- **Thin-ribbon underlayer** — a second packing pass at ~0.38x main
  width, drawn under the main ribbons.
- **Hero ribbons widened** — up to ~2.4x main width (was ~1.7x).
- Width tiers measured: 6 distinct tiers (thin ~0.38x, main
  0.82–1.16x, hero 1.8–2.4x, plus taper steps). Differentiation from
  TENSIONWORK preserved: Ribbon stays dense/flowing (75% coverage in
  the polish metrics) vs Tension sparse/precise.

### BEADCHAIN (new, 24th engine) — REMOVED 11 Dec 2026

From the user's four watercolour bubble images: sparse
chains/rings/clusters of varied-size circles linked by thin lines on
large empty paper ground. Families: S-Chain, Ring, Cluster, Twin.
Traits: Form, Palette, Beads, Link %. Palette roles: lightest =
paper ground, darkest = link ink, other three colours cycle beads
via a bag whose first tokens hold each bead colour once. Beads are
flat fills with a same-colour offset wash blob (alpha 0.30), soft rim
(alpha 0.35) and a small satellite dot — watercolour feel with flat
tools only, no gradients. Bead radii 0.022–0.088 of the short edge;
paths span full W×H; ring beads stay true circles on an ellipse.
See inventory-parts/beadchain.md.

### Verification (local only, harness /tmp/genartlab-harness2.js)

Stub-canvas Node harness: 5 new Genesis patterns + 4 RIBBONCURRENT
families + 4 BEADCHAIN families forced × 3 palettes (NHL Teams
Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each
twice plus different-seed — 5,027 checks, 0 failures: non-blank,
same seed reproduces, different seeds differ, all 5 palette colours
recorded, exactly 4 traits. 1,000-seed distribution sweeps per
engine across all 282 palettes (cycled): Genesis all 24 patterns
27–53 each, RIBBONCURRENT Drift 634/Snap 155/Still 160/Spiral 51,
BEADCHAIN Ring 256/S-Chain 236/Cluster 287/Twin 221, 0 colour misses.
Regression: Genesis Scales + Crossroads Grid pass. Registry 11 sets
/ 282, 24 engine script tags in index.html, `node --check` all JS,
dedupe simulation 1,000,000 / 0 duplicates. Max ops at test sizes:
Genesis ~2.8k, RIBBONCURRENT ~39k (dash layer + two packing layers,
bounded by step budgets), BEADCHAIN small. Download / full-set code
untouched.

One real bug found and fixed in verification: BEADCHAIN Ring
produced only 2 beads on one seed (its angle loop compared against
an absolute 2π + rot threshold instead of a full revolution from
its start angle, so a late start angle broke the loop almost
immediately); fixed to stop at aStart + 2π, re-verified (28 beads on
that seed, 0 colour misses). Not verified: real-browser pixel
rendering / visual read; Pages live status (push pending).

## GART engines — DESORDRE, APOLLONIAN, ONE TILE, VORONOI FLOW (6 Dec 2026)

Built locally from the gart_173 study (inventory-parts/gart-173-study.md:
gartbook.com, "Mathematical Instruments for Generative Art" — one
mathematical idea per pattern, strict order + a tiny dose of disorder,
exact tangency, aperiodic systems, fine engraved linework). NOT pushed —
push awaits the user's explicit go-ahead. 28 engines in the shell.
The monochrome-ink inspiration was translated into full palette colour
(all 5 colours used visibly in every engine, per the universal rule);
GART's interactive sliders became traits, since generation is fully
random with no controls.

### DESORDRE (from Vera Molnár's "1% de désordre") — REMOVED 8 Dec 2026

Strict grid, each element tilted/shifted by a small seeded amount.
Disorder typically 1–12%; rare Frozen (0%, ~5%) and rare Breaking
(18–30%, ~5%) states. A smooth seeded value-noise field carves
clustered blank clearings (pools, not dust). Families: Interruptions
(tilted short strokes), DesOrdres (nested square frames per cell),
Quadrilaterals (stacked offset quads), Clearings (clearing-led).
Traits: Pattern, Palette, Disorder %, Clearings % (real cleared-cell
share). Palette: lightest = ground, darkest = ink, other 4 cycle via
a bag whose first tokens hold each colour once. See
inventory-parts/desordre.md.

### APOLLONIAN (Descartes' theorem, exact tangency) — REMOVED 11 Dec 2026

Real exact tangency, not approximate placement: kissing circles
computed with Descartes' curvature theorem
(k4 = k1+k2+k3 ± 2√(k1k2+k2k3+k3k1)) plus the complex Descartes
formula for centres; gaps filled generation after generation down
to a minimum radius, cap 600 circles. Tangency verified numerically
in self-test (every filled circle tangent to ≥3 partners within
1e-4 × short edge, zero overlaps). Families: Gasket, Orbital, Ford
Row (exact Ford rule 1/√r4 = 1/√r1 + 1/√r2), Steiner Ring. One fix
during build: Orbital's bounding ring was a tangent Steiner chain
identical to Steiner, so Orbital's ring is now a non-tangent frame
10% beyond the ring. Traits: Generation, Palette, Depth (max
generation), Balance (% of bounding area covered, exact area sum).
Palette: lightest = ground, darkest = ink, other colours cycle by
generation. See inventory-parts/apollonian.md.

### ONE TILE (Truchet / aperiodic tiling) — REMOVED 11 Dec 2026

One tile, turned at random. Families: Truchet Arcs (two quarter-circle
arcs per cell, seeded rotation, arcs join into wandering paths),
Multi-scale (~35% of cells subdivide into 2×2 Truchet cells), Hat
Field (square + notched-hexagon shapes by a seeded Sturmian/Beatty
word), Penrose Stars (36°/72° rhombi by a Sturmian word, 3–5 five-arm
star motifs). Honesty: Hat Field / Penrose Stars are
aperiodic-flavoured original systems inspired by the hat and Penrose
tilings, not exact reproductions (documented in the engine header
and inventory-part). Traits: Tile, Palette, Scale (cells across long
edge), Drift % (counted from tiles actually drawn). Palette:
lightest = ground, other 4 cycle tile fills via a bag whose first
tokens hold each colour once, arcs/outlines in darkest ink. See
inventory-parts/one-tile.md.

### VORONOI FLOW (cellular islands + currents) — REMOVED 8 Dec 2026

Seeds 40–70; each cell = bounding box clipped by perpendicular-
bisector half-planes of its 14 nearest neighbours (O(n²), no
per-pixel work, no ImageData). Cells drawn inset so the lightest
ground shows through as fine channels; flow lines walk channel
segments via shared-edge adjacency; some cells carry nested contour
rings. Families: Islands, Channels (cells pale, flow dominates),
Rings, Drift (cells elongated along a flow direction). Traits:
Cells (count drawn), Palette, Flow % (channel segments walked /
all), Relief (ringed cells). Palette: lightest = ground/channels,
other 4 fill cells via a bag, flow lines cycle non-ground colours.
See inventory-parts/voronoi-flow.md.

### Verification (local only, harness /tmp/genartlab-harness-gart.js)

Stub-canvas Node harness: all 16 families forced × 3 palettes (NHL
Teams Toronto Maple Leafs, Abyssal Bloom Kelp Cathedral, Candy Static
Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each
twice plus different-seed — forced-family runs 2,308 checks, 0
failures: non-blank, same seed reproduces, different seeds differ,
all 5 palette colours recorded, exactly 4 traits with expected
names. 1,000-seed distribution sweeps per engine across all 282
palettes (cycled): every family 236–259, 0 colour misses.
Regression: Virelith/GRIDS/MONOLITH/AIRFIELD/Genesis/BLUELINE/
RIBBONCURRENT/SUBDIVISION/BEADCHAIN pass. Registry 11 sets / 282,
28 engine script tags in index.html, `node --check` all JS, dedupe
simulation 1,000,000 / 0 duplicates. Total harness checks 6,457,
0 failures. Max ops at test sizes ~5.8k (DESORDRE DesOrdres).
Download / full-set code untouched. Not verified: real-browser pixel
rendering / visual read; Pages live status (push pending — push
awaits the user's explicit go-ahead).

## Fixes from user feedback — FLYOVER, MANIFOLD, BEADCHAIN, APOLLONIAN (6 Dec 2026, local only, push pending)

User verdict on the live build: "Flyover is absolutely bad and sloppy
made. Manifold is nonsense. Beadchain is plain as hell. Apolonian needs
more textures." All four were fixed in parallel by four agents, each
rendering REAL PNGs with node-canvas (768px, several seeds/palettes)
and reading them back visually — not stub op counts — iterating until
each read correctly at thumbnail size. The coordinator also spot-read
one after-PNG per engine (FLYOVER Cloverleaf / Toronto Maple Leafs,
MANIFOLD Trunk / NHL, BEADCHAIN Ring, APOLLONIAN Gasket) and confirms
the verdicts below.

- **FLYOVER (rebuilt road system):** root cause was ramp endpoints
  computed from random angles/radii with no relation to the
  carriageways — loops, flyovers and braids ended in mid-air, the
  "shadow" was a full-width ghost duplicate road, edge lines traced
  the centre path, gantries were hidden under roads. Now every ramp
  is built from the carriageway centrelines (270° loop arcs, tangent
  beziers, control reach clamped in-frame), real edge lines hugging
  the deck rim, tight displaced shadows, chevrons at merge points
  (t=0.80/0.92) along the tangent, gantries drawn last squared to
  the road, 6–8 roads/render with one hero interchange. Visual:
  textbook four-loop cloverleaf, wide-sweeping stack flyovers.
  Verified: 1,720 stub checks 0 failures; 1,000-seed distribution
  231–273/family, 0 colour misses.
- **MANIFOLD (rewritten as a connected graph):** trunks wandered on
  random elbows and ended mid-frame bare; branches ran backwards
  over the trunk; caps sat mid-pipe; valves centred on junctions;
  loops self-intersected. Now monotone stepped trunks run
  edge-to-edge, branches split perpendicularly at flanged
  T-junctions (diameter ×0.62/depth), header straight with drops
  alternating sides, valve stations on a jittered grid joined by
  orthogonal L-runs in a spanning tree, loops on evenly spaced
  vertex angles in separate zones, valves/gauges on stems off the
  pipe, caps inside the frame, chevrons along travel direction.
  New in-engine connectivity assertion (every endpoint must connect
  to a junction/cap/valve/gauge, another pipe or a frame edge):
  0 unconnected on all 72 harness runs and on a 200-seed sweep.
  Visual: reads as built pipework in all 4 families.
- **BEADCHAIN (richness pass):** beads were flat uniform discs,
  ground totally blank, links hairline and often hidden, edge beads
  half-clipped, 12–14 beads. Now double wash blobs + pale highlight
  + inner ring + double rim + satellite dots + mini-bead clusters on
  ~1/3 of medium/large beads, patterned hero bead (concentric rings,
  6-dot ring, ink centre), straight/curved/dotted links, 7 faint
  wash blooms + 150 speckle dots on the ground, 4 size tiers, cap
  30 → 44 beads, everything clamped inside the frame. Sparse
  constellation identity kept. Visual: beads have visible depth,
  hero bead anchors each render, ground alive without filling.
  Verified: 721/722 real-canvas checks (1 false positive — a regex
  matched the engine's own header comment); bead counts 20–44.
- **APOLLONIAN (texture layers):** circles were flat solid discs,
  ground a flat void (Orbital ~60% empty, Ford two-thirds empty
  sky). Added, all in the draw phase, packing untouched: background
  fine concentric engraving rings, 1–3 seeded hatch rings inside
  every circle, cross-hatch on circles >10% of short edge, up to
  700 stipple dots landing only on bare ground, tangent-point
  rivets at every recorded tangency. Visual: every family reads as
  engraved; Ford sky and Orbital crescents no longer voids.
  Tangency numeric self-test still passes (tangencyBad = 0,
  overlaps = 0 in every config); Depth/Balance per seed identical
  before vs after, confirming textures consume rng only after
  packing.

Combined verification: `node --check` passes on all JS files;
registry 11 sets / 282 palettes; dedupe simulation 1,000,000
specs / 0 duplicates; traits unchanged (4 real each); no
`Math.random`, DOM, offscreens or ImageData in the four engines;
download / full-set code untouched. Not verified: real-browser
pixel rendering; Pages live status (push pending — push awaits the
user's explicit go-ahead).

## Reference-image engines — CHEVRONFIELD, SOLAR FAN, COLUMN CITY, DIAMOND NEST, LUNAR GRID, ORBITAL (8 Dec 2026)

User instruction: "Each image represent different art engine. Analyse
adapt implement Deploy." Six reference images, one engine each, built
in parallel by three agents, each rendering REAL PNGs with node-canvas
and reading them back visually against its reference — not stub op
counts — iterating until each read as its reference at thumbnail size.

- **CHEVRONFIELD** (stacked parallel chevrons, pointed silhouette) — REMOVED 8 Dec 2026:
  2–3 offset strokes per row, apex 75–115°, drifting apex column,
  segmented arms (accent main run + cream tip), signal rows, apex
  dots. Families Pointed / Stepped / Wave / Split. Traits Family,
  Palette, Apex °, Rows. Visual: Pointed reads as the reference.
  Fix: v1 chevrons pointed sideways and read as a diagonal lattice —
  rebuilt up/down with arms splaying both sides of a central apex.
- **SOLAR FAN** (big disc over fanning lines): two fans from two
  frame origins, every line kinking on one seeded diagonal bend band,
  hero disc occluding lines with near lines pushed around its rim and
  crossing lines redrawn across it kinked, echo disc, corner ticks.
  Families Diagonal / Edge / Corner Pair / Sweep. Traits Fan,
  Palette, Disc %, Lines. Visual: Diagonal reads as the reference.
  Fixes: per-line random kinks → one shared smooth band; first disc
  swallowed the fan → shrunk to 13–19% radius.
- **COLUMN CITY** (isometric columns): full isometric city on a
  jittered grid, real 3D boxes (diamond top, vertical edges to a
  ground line), heights from a smooth field forming districts,
  towers, small tops, antenna pins, sparse accent diamonds.
  Families Skyline / Low Rise / Spires / Terraces. Traits Pattern,
  Palette, Columns, Height %. Visual: reads as the reference across
  13 PNGs. Fixes: tops short-edge-based (were cell-width-based, so
  landscape diamonds ballooned); Low Rise height range raised.
- **DIAMOND NEST** (nested outline tessellation) — REMOVED 8 Dec 2026: edge-to-edge
  tessellation of varied-size cells, concentric outlines down to a
  tiny core per cell, interstitial nested diamond sets in corner
  voids, 1–2 accent cells, solid accent cores. Families Diamonds /
  Triangles / Hexagons / Mixed. Traits Pattern, Palette, Cells,
  Rings. Visual: reads as the reference. Fixes: cells enlarged with
  outer rings touching cell edges; cores only in frame-centred cells
  (a 1-in-1000 colour miss); nests skipped where a merged cell
  touches the intersection.
- **LUNAR GRID** (eclipse-disc grid): full-frame grid on the
  lightest colour, each disc a dark body over an accent disc shifted
  so the accent shows as a crescent; phase and crescent direction
  from one smooth seeded field, so phase rolls in a wave and fully
  accent discs form where the field peaks. Families Wave / Radial /
  Tide / Halo. Traits Pattern, Palette, Grid, Full %. Visual: reads
  as the reference — dark discs, red crescents, smooth phase roll,
  fully-red block. Fixes: accent patches kept ≥3.4 cells apart
  (they overlapped and shadowed a colour out); patch radius shrunk
  to 1.1–1.6 cells.
  **Restored 10 Dec 2026 alongside LUNAR ABBR** (user request —
  both engines live): the original files were recovered verbatim
  from the remote repo, where the LUNAR ABBR push had left them
  untouched and unreferenced. LUNAR GRID is the plain eclipse-disc
  engine (no text); LUNAR ABBR is the abbreviation variant. Traits
  Pattern, Palette, Grid, Full %.
  **Reworked 10 Dec 2026 into LUNAR ABBR** (user request): same
  eclipse-disc system, but every disc spells one team's official
  abbreviation (NHL 32, NBA 30, Premier League 20 — official
  3-letter broadcast codes, verified against live sources; league
  follows the sports palette set, else seeded pick), with
  contrast-picked text fill + outline so letters stay readable where
  the body/accent boundary cuts through them. Traits Pattern,
  Palette, League, Full %. See inventory-parts/lunarabbr.md. (The
  old 3.4-cell patch rule and first-match patch lookup were fixed in
  the rework: grid-aware separation, nearest-patch lookup, 40%
  coverage cap, highest-phase disc reserved for the main accent.)
- **ORBITAL** (planets + orbit rings): fine concentric rings from an
  off-frame centre sweeping as great arcs, large engraved hero
  planet (horizontal latitude lines, curved terminator shadow),
  textured accent planet (dark blotches + diagonal hatch), 3–5 small
  engraved moons snapped to ring radii. Families Corner / Edge /
  Deep / Close. Traits Pattern, Palette, Rings, Bodies. Visual:
  reads as the reference. Fixes: ring cap raised 160 → 300 (Close
  left ~40% of a 16:9 frame empty); terminator shadow narrowed to a
  ~30% crescent.

All six are full standalone engines, distinct from the Genesis
patterns of the same names (single tiled patterns inside a 24-pattern
system) — deeper dedicated systems with their own families, palette
roles and geometry; no geometry shared. Palette rule in all six: the
reference's dark/cream/accent dominate, and the remaining two palette
colours are used as secondary accents, so all 5 colours appear in
every render.

Verification: every family forced (24) × 3 palettes × 3 ratios × 2
seeds, each twice plus different-seed, on real PNGs — 5,524 checks,
0 failures (non-blank, same seed byte-identical, different seeds
differ, all 5 colours in pixels, exactly 4 traits); 1,000-seed
distribution sweeps per engine across all 282 palettes, every family
226–273, 0 colour misses; all 7 ratios forced per family, 0 failures.
`node --check` passes on all six files; no `Math.random`, DOM,
offscreen canvas, `ImageData` or gradients. Registry 11 sets / 282,
34 engines, dedupe simulation 1,000,000 / 0 duplicates. Not verified:
real-browser pixel rendering; Pages live status (push pending).


## Removed engines — 8 Dec 2026

Removed at the user's direction ("Remove: diamond nest, Chevron field,
voronoi flow, desordre, manifold, blueline, LINEFORM, contour field"):
DIAMOND NEST (`diamondnest`), CHEVRONFIELD (`chevronfield`), VORONOI FLOW
(`voronoi-flow`), DESORDRE (`desordre`), MANIFOLD (`manifold`), BLUELINE
(`blueline`), LINEFORM (`lineform`) and CONTOUR FIELD (`contour-field`).
34 engines down to 26. Their engine files (`js/engines/<id>.js`), their
`inventory-parts/<id>.md` files, their script tags in `index.html`, and
their rows in README.md's traits and palette-role tables are deleted
from this snapshot. The per-engine sections and verification entries
earlier in this file that name them are history — they describe the app
as it was before the removal. The Genesis engine's own patterns named
Nested Diamonds, Chevron Lines, Isometric Columns, Eclipse Discs and
Sun Disc Lines are NOT removed — they are patterns inside Genesis, not
the standalone engines.

Deletion note: the snapshot-push mechanism (`push-files`) creates or
updates files only — it cannot delete remote files, and omitting a
deleted file from a push manifest leaves its GitHub copy in place.
So a snapshot push alone will NOT remove these 8 files from the live
repo/site; the remote `js/engines/<id>.js` files must be deleted
separately (GitHub web UI delete, or a git checkout + `git rm` + push
from a machine with repo write access), and the updated `index.html`
(no script tags for them) means the live app will stop loading them
even before the remote files are deleted.


## Palette rebuild — A30 sets (10 Dec 2026, local only, push pending)

User decision: keep NHL, NBA and Premier League palettes exactly as-is;
completely redo the other palette sets; definitely include the user's two
sets A30 OG and A30 VIB, which serve as the reference for diversity and
DNA of the palette sets. (This answers the user's 10 Dec question
"where are my two palette sets?" — they were staged first in
workspace/genesis-palettes-staging/ and are integrated here.)

Staging (10 Dec 2026, workspace/genesis-palettes-staging/):
A30-palette.pdf extracted verbatim — 30 named palettes, 163 colours
(13 × 6, 17 × 5); Vibrant_Neon_30_Palettes.pdf extracted verbatim —
30 × 6 = 180 colours, same 30 names in the same order. DNA measured:
OG muted/editorial/earth-led, warm-dominant, chroma median 8.5, half
dark-ground / half light-ground; VIB same 30 ideas at full saturation,
chroma 4.5× OG, hues balanced across the wheel, dark grounds dominate.
6→5 rule (app uses 5 colours per palette): protect Background, Accent
and darkest colour; drop the most redundant remaining colour — 43
dropped in total, each listed in PALETTE-REBUILD-REPORT.md. Six further
sets generated from the measured DNA (seeded, audit-repaired): A30
Muted Earth, A30 Pastel Wash, A30 Jewel Deep, A30 Desert Light,
A30 Ocean Drift, A30 Ink Bloom (25 each).

Integration (this snapshot): the 8 Chroma Forge files deleted from
js/palettes/ (abyssal-bloom, candy-static, dreamland-glasses,
energy-is-my-passion, fossil-future, glacial-memory, nocturne-circuit,
solar-collision) and replaced by a30-og, a30-vib, a30-muted-earth,
a30-pastel-wash, a30-jewel-deep, a30-desert-light, a30-ocean-drift,
a30-ink-bloom; index.html script tags swapped; registry.js unchanged
(generic auto-discovery, md5-identical to the staged copy);
app.js comments updated (282 → 292; the Combined selector label is
computed from the registry, so it reads 292 automatically); README.md
and the "Palette sets" section above updated. NHL/NBA/Premier League
files byte-identical (md5-verified before and after). Total: 11 sets /
292 palettes (was 282). VIB names keep the " VIB" suffix (user
decision, so palette names stay unique). The 3 verbatim OG
within-palette exceptions (Coastal Fog 4.86, Misty Morning 2.80,
City Rain 4.24) are kept verbatim (user decision). The stale Premier
League club names (Coventry/Hull/Ipswich) are NOT fixed here — separate
data issue. The already-unreferenced js/palettes/pastel-30.js was left
in place (snapshot push cannot delete remote files anyway).

Deletion note: as with the removed engines, the 8 deleted Chroma Forge
files still sit in the remote repo after a snapshot push; they are
unreferenced and unloaded by the app, but full repo deletion needs the
GitHub web UI path (as done for the 16 engine files on 9 Dec 2026).

Verification: stub-canvas harness /tmp/palette-integration-harness.js —
1,108 checks, 0 failures (see README.md "Palette rebuild integration").
Not verified: real-browser pixel rendering; Pages live status (push
pending).

## Op-art research + RETINAL (11 Dec 2026)

User instruction: "Research and Study digit optical illusion art. Create
an gallery level sophisticated art engine based of your research and
study data". The user attached an 8-tile black-and-white "Optical
Illusions" reference sheet: spheres in a checker, wavy rings round two eyes,
twisting square tunnels, a swirled houndstooth, arc columns, a chevron
weave, hourglass checker bands, and striped tubes with holes.

Research (principles only; no artwork, composition, title or trade dress
copied; full notes in inventory-parts/retinal.md):

- **Bridget Riley:** one module repeated, with one parameter (width,
  curvature) modulated progressively to a climax and release. Compression
  merges edges into "optical grey" and makes horizontal shimmer bands.
  Warm/cool stripe pairs make colours appear at their edges.
- **Victor Vasarely:** grids deformed into "breathing" hemispheres
  (bulging) or depths (sucked in). The sphere reads from rim compression,
  modelled as an inverse-stereographic grid projection. Stripes build form
  with no outlines.
- **Jesús Rafael Soto:** fine line fields that make crossing objects
  vibrate, and moiré from superposed screens.
- **Carlos Cruz-Diez:** colour as an event, carried by thin juxtaposed
  lines that make a "critical" third colour.
- **Akiyoshi Kitaoka / Fraser–Wilcox:** stepped luminance order
  (black → dark → white → light) drives anomalous motion through
  contrast-dependent latency. The effect is strongest with curved,
  fragmented edges and in the periphery.
- **Shape from texture:** compression and width gradients are the main
  curvature cue. Orientation modulation along the lines of maximum
  curvature signals 3D shape, and frequency gradients read as distance.
- **Moiré:** two near-equal gratings beat at the difference frequency.

Engine: **RETINAL** (`retinal`). Every artwork is one continuous scalar
field: a base lattice sampled through a seeded chain of composable domain
warps. Coverage is computed analytically from each channel's phase and
local gradient, giving crisp anti-aliased hard edges at any size without
supersampling. There are 11 weighted fields: Lens Lattice, Twin Vortex,
Square Tunnel, Swirl Check, Arc Columns, Chevron Weave, Hourglass Bands,
Tube Field, Ray Bloom, Current and Interference. Between them they cover
all 8 reference tiles plus 3 originals built on the Riley, moiré and
Vasarely principles above.

Traits are Field, Palette, Warp (the warp chain actually applied) and
Chroma (Ink 44 / Cadence 21 / Duotone 20 / Ramp 15). Ink is the
black-and-white default: palette extremes, with the middle colours only in
structural "pupils" at the composition's focus. Composition rules are
safe parameter ranges, capped singularities, and a deterministic
pre-render check on fine detail and ink balance.

It is distinct from Genesis's 12 element-drawn textbook illusion families:
RETINAL draws no elements and is not a pattern library. Verification is
recorded in inventory-parts/retinal.md:

- 1,128 real-PNG renders across all 282 palettes and 7 ratios with 0
  colour misses, and determinism checked.
- 77 renders at 4K with every field at every ratio, averaging 1.1 s and
  at most 2.1 s.
- In headless Chrome with the real shell, all 27 engines load and generate,
  and a single 4K PNG and a 4K batch ZIP (CRC-valid, traits.json/csv) were
  produced.

### Full-canvas fill check (11 Dec 2026, follow-up)

Follow-up request: "Make sure no matter the aspect ratio the art needs to
fill up whole canvas." Checked: the RETINAL engine already paints every
pixel. Field coordinates are short-edge units centred on the frame, the
per-pixel loop covers x = 0..W−1 and y = 0..H−1, and every strip is written
with `putImageData`, so the field extends across the long axis at every
ratio (cover, never fit). The "inset with empty margins" look in the first
contact sheet came from the sheet layout, which placed non-square renders
inside square cells (letterboxed). The engine code is unchanged.

New automated check: `tools/retinal-fill-check.js`. It renders RETINAL
through the real shell in headless Chrome for all 11 fields × 11 ratios
(the 7 app ratios plus 3:1, 1:3, 21:9 and 9:21). It fails a render if any
pixel is unpainted (transparent, since the shell clears the canvas first),
or if a flat run of rows or columns at any edge is deeper than the
pattern's own thickest solid stripe. Results:
- 640 px long edge, 3 seeds: 363 renders, 0 failures.
- 1024 px, 2 seeds: 242 renders, 0 failures.
- 4096 px (4K export), 1 seed: 121 renders, 0 failures.
The deepest flat edge runs belong to Square Tunnel's own outer ring and
Tube Field's solid tube bodies, and both stay within the limit.

### Merge with main (11 Dec 2026)

PR #1 was merged with `main` after `aa2855e` restored LUNAR GRID
alongside LUNAR ABBR and rebuilt the palettes (A30 OG, A30 VIB + 6 new
A30 sets; 11 sets / 292 palettes). Both sides are kept: 28 engines and
292 palettes. Re-verified on the merged workspace in headless Chrome
with the real shell: 28 engines register and each generates with 0
failures; 11 palette sets / 292 palettes. RETINAL rendered once per
palette across all 292 (384 px long edge, 7 ratios cycled): 0 errors,
exactly 4 traits, every palette colour present in the pixels, fully
opaque. Generate on RETINAL with each of the 11 sets and Combined shows
"colours used 5/5". The only console error is the missing favicon.ico.
Node: 584 RETINAL renders across all 292 palettes × 7 ratios, 0 failures,
0 colour misses. Fill check: 121 renders, 0 failures.

### RETINAL expansion: 19 field families (11 Dec 2026)

User request: "RETINAL is cool but I think it needs to expand" / "More
families". 8 new fields were added: Vega Dome (`dome`), Saddle Sheet
(`saddle`), Torus Portal (`torus`), Orthogonal Drift (`drift`), Bipolar
Field (`dipole`), Folded Louvers (`pleats`), Tumbling Blocks (`cubes`)
and Wave Curtain (`curtain`). Weights were rebalanced to total 100. The
original 11 builders are unchanged: forced renders are byte-identical to
`main`, but a given seed may now pick a different field. None of the
new fields overlaps Genesis's 12 illusions or the original 11. The
mechanisms and full verification are in inventory-parts/retinal.md.
In summary: fill check 627 renders, 0 failures; headless Chrome 28
engines OK; every field × 292 palettes, 5,548 renders, 0 errors, 0
unpainted pixels, 1 small-size colour miss on the existing Current field.

## Light research + LAMELLA (11 Dec 2026)

User instruction: "Analyse, Study, Research and create Generative art
engine based of your study and research", with 10 reference images. All
ten show one centred architectural silhouette repeated as 7–14 stepped
translucent layers of light on a dark, finely grained matte ground: each
layer glows on one or two crisp leading edges and fades inside, overlaps
add up to white-hot cores, and colour runs across the structure like a
prism spectrum. Forms: chevron triangle stack, trapezoid light corridor,
sideways quarter-round slabs, concave spire on a reflecting horizon,
inverted fan from a luminous base, symmetric capsule fan, nested growing
triangles, apex-anchored cone fan, stacked tilted discs, stacked
diamonds.

Research (principles only; no artwork, composition, title or trade dress
copied; full notes in inventory-parts/lamella.md):

- **Light and Space — James Turrell, Robert Irwin:** light as a material
  with volume and surface; perception is the medium; edge cues decide
  whether a plane of light reads as solid, opening or wall; Ganzfeld rooms
  remove edges so colour becomes "volume colour".
- **Dan Flavin:** the work is the tube's hard source line plus its soft
  spill; colours mix in the air where spills overlap.
- **Olafur Eliasson:** layered colour-filter glass and prisms; overlaps of
  translucent panes create the brightest, newest colour.
- **Carlos Cruz-Diez:** colour as an "event" — additive colour from thin
  juxtaposed strips (red + green lines make a yellow that is not painted),
  a darker virtual line where colour planes meet, Physichromies combining
  additive, reflective and subtractive colour.
- **Julio Le Parc:** repeated identical elements that slice and step
  light, rhythm from progressive change.
- **Optics:** prism dispersion orders the spectrum by refraction; light
  adds linearly so overlapping saturated beams trend to white; lamina
  stacks give a decaying ladder of interface reflections.
- **Mach bands:** the eye exaggerates luminance steps, so a ramp that ends
  on a hard edge reads as a bright ridge.
- **Filmic tone mapping (ACES fit, Hable, AgX):** accumulate in float,
  then compress with a toe/linear/shoulder curve; per-channel compression
  sends very bright light toward white instead of clipping hue.
- **Analog print grain / dithering:** stochastic grain removes 8-bit
  banding in long dark gradients and gives a tactile print surface.

Engine: **LAMELLA** (`lamella`). One optical pipeline for every form:
Stepped-Form Generator (12 forms, laminae in frame fractions, per-form
light budget) → Edge-Weighted Spectral Shader (per-lamina profile LUT:
leading-edge peaks + exponential tails + floor; "chord" mode for arcs and
chevrons; side edge; slope-corrected hairline rim; horizon reflection;
colour from an OKLab ramp of the palette by local axis and/or global x/y)
→ analytic row-span rasteriser (exact vertical coverage, slope-aware
horizontal coverage) → float32 additive accumulation in row strips plus a
360-px bloom/haze pass → ACES-fit shoulder screened over the tinted ground
with vignette → seeded per-pixel grain + fibre cloud + dither. Forms:
Chevron Stack 10, Light Corridor 9, Quarter Arch 9, Horizon Spire 9,
Capsule Choir 9, Pyramid Cascade 9, Radiant Cone 9, Rising Fan 8, Disc
Column 8, Rhombus Totem 8, Twin Prism 6 (original), Stepped Aperture 6
(original). Traits: Form, Palette, Dispersion (Prism 45 / Thermal 30 /
Eclipse 25), Laminae (count drawn). Palette: every colour is a ramp stop
emitting its own chromaticity; ground = darkest colour's hue crushed to a
deep tinted matte (see README palette-role table).

It is distinct from the other luminous engines: SPECTRA paints flat
shapes with source-over alpha; Gradient Morphism layers soft gradient
fields and glass panels with 8-bit canvas `screen` blending; RETINAL is
a black-and-white phase field. LAMELLA draws no canvas fills at all: it
rasterises stepped silhouettes analytically and sums them as float
linear light with a filmic shoulder.

Verification (headless Chrome, real shell; `tools/lamella-check.js`;
details in inventory-parts/lamella.md):
- 29 engines register and generate; 0 page/console errors.
- 2,044 LAMELLA renders (292 palettes × 7 ratios): 0 failures — fully
  opaque, textured edges, deterministic, every palette colour emitted,
  framing ≥ 68% of the frame on the larger axis (median 84%).
- Same seed at 256 px vs 2048 px: mean |Δ| ≤ 2.4/255 (grain only).
- 4K render 0.62–2.31 s per form; single 4K PNG export 1.3–2.4 s incl.
  encode; 4K batch ZIP and a 20-palette full set CRC-valid with
  traits.json/csv.
- Limitation: grain makes 4K PNGs ≈16–31 MB; a full-set ZIP failed once
  in a headless session after ~0.5 GB of earlier exports (browser blob
  error), and passed on its own.

### LAMELLA expansion: 20 forms (11 Dec 2026)

User request: "Expand lamela". 8 new forms were added: Eclipse Rings
(`halo`), Light Vessel (`vessel`), Rift Slabs (`rift`), Stepped Ziggurat
(`ziggurat`), S-Lamellae (`wave`), Cathedral Nave (`nave`), Brise-Soleil
(`fins`) and Faceted Lens (`lens`). They use the same pipeline, with five
new row-convex silhouettes (parabolic bowl, round-topped arch, sine
ribbon, parallelogram fin, convex polygon), a right-edge side glow and a
coverage guard that lifts body glow only when a palette stop emitted no
light. Weights were rebalanced (original twelve 66, new eight 34). The
original 12 builders are unchanged: forced renders are byte-identical to
`main` (252 forced renders), but a given seed may now pick a different
form. Trait Form now lists 20 forms. Mechanisms are in
inventory-parts/lamella.md ("Second wave").
In summary (`tools/lamella-check.js`, headless Chrome): 29 engines OK, 0
page errors; 2,044 LAMELLA renders (292 palettes × 7 ratios) + 1,680
forced renders (20 forms × 7 ratios × 3 dispersions × 4 palettes); only
failures are 3 Cathedral Nave framing near-misses on tall frames (lit
span 60–64.7% of the height against the 65% new-form bar, because the
outermost arch is a faint ghost arc below the lit threshold); all
renders opaque, deterministic and using all 5 palette colours; cross-size
mean |Δ| 1.9–2.7/255; 4K render ≤ 2.0 s.

## FLYOVER v2 — highway-infrastructure rebuild (11 Dec 2026)

User: "Flyover needs you study and research highways infrastructure etc
and adjust it". Research (AASHTO Green Book ch. 10, FHWA interchange
guidance, NCDOT/WSDOT/SDDOT design manuals, UK DMRB CD 122, Shuto
Expressway JCTs) turned into drawing rules — full notes in
inventory-parts/flyover.md.

- **6 typologies:** Four-Level Stack, Cloverleaf C-D (collector-
  distributor roads), Turbine, Directional-T (major-fork stem, two
  flyovers), Braided Ramps (grade-separated exit/entry pairs + cross-
  street overbridges), Urban Elevated JCT (Shuto-style viaducts over a
  river/canal city, usually left-hand traffic).
- **Engineering detail:** constant-width multi-lane carriageways with
  median barrier, shoulders and parapets; parallel speed-change lanes
  + tapers; chevron-painted gores with crash cushions; tangent loops;
  outer ramps sized to clear loops (> 5.83 × loop radius);
  height hierarchy z 0–4.6 with shadows whose offset and blur scale
  with height; expansion joints and pier shadows on elevated decks;
  gantry trusses with sign panels; lane arrows; embankment hatching;
  balancing ponds; terrain context (fields, contours, wetland, river,
  city blocks) edge to edge.
- **Traits:** Typology, Palette, Levels, Terrain (was Interchange,
  Palette, Decks, Flow %).
- **Verification:** `tools/flyover-check.js` — 29 engines through the
  shell, 0 page errors; 2,044 FLYOVER renders (292 palettes × 7
  ratios), 0 unpainted pixels, all 5 palette colours present in pixels,
  deterministic, cross-size consistent; 4K renders of all typologies.

## SPECTRA, TENSIONWORK, SELFSCRIPT rebuilds (11 Dec 2026)

User review (11 Dec 2026), verbatim: "SPECTRA feels like it's not
complete code judge by outputs -> either come up with sophisticated
gallery museum Level upgrade or remove"; "Tension is just mess";
"selfscript looks like nonsense". All three were rebuilt from scratch
(same module paths, ids and display names, so saved state and batches
keep working). Full notes: inventory-parts/spectra.md,
inventory-parts/tensionwork.md, inventory-parts/selfscript.md.

### SPECTRA (`spectra`) — refractive chromatic-optics engine

Diagnosis: the old SPECTRA was the extracted QUZENU Bauhaus card engine
with its palette generator switched off — 10–23 small flat motifs floating
in a large empty ground, stray construction hairlines, mostly empty frames
on non-square ratios, and nothing spectral or optical. Upgrade chosen over
removal because a genuinely optical chromatic engine fills a gap no other
engine covers.

Research (principles only; nothing copied): Cruz-Diez *Physichromie* /
induction chromatique (thin fins over a colour-field ground), Agam
agamographs (two-faced ribs showing two scenes), reeded/fluted glass and
glass block (each flute a cylindrical lens that inverts and compresses the
scene), Fresnel lenses (ring facets, radial refraction), dispersion (Abbe
number: crown ≈ 60, flint ≈ 36, dense flint ≈ 25) giving thin spectral
fringes only on refracted edges.

Pipeline: 5 hard-edge analytic scenes (Solstice, Target, Diagonal Bands,
Arches, Colour Fields) → optic bends each pixel's ray back into the scene
(Fluted Glass 30, Physichromie 20, Glass Block 18, Fresnel Lens 16, Prism
Ribs 16) → pane (Full Pane / Arch Window / Column / Disc) → dispersion by
the Glass trait (Crown 0.07 / Flint 0.16 / Dense Flint 0.28) → seeded
composition search on a size-independent probe so every palette colour is
transmitted → seeded triangular dither. Every pixel is computed, so the
canvas is painted edge to edge at every ratio.

Traits: Optic · Palette · Glass · Scene (replaces Motif · Palette ·
Shapes · System). Palette: ground = darkest (60%) or lightest; other 4
shuffled into scene roles; flat areas are exact palette colours, only lens
shading, specular streaks and spectral fringes derive tones.

Distinct from LAMELLA (additive emitters) and RETINAL (black-and-white
phase fields): SPECTRA is a transmission engine — a flat colour
composition seen through refracting glass.

### TENSIONWORK (`tensionwork`) — taut-band pulley engine

Diagnosis: 12–30 pegs of similar size; the Weave family mixed external and
internal tangents so strings crossed themselves, ran through pegs and
kinked; growing wrap radii made passes drift and tangle; the Body family
laid a translucent fill over it — spaghetti with no readable tension line.

Principles (studied from Dmitri Cherniak's *Ringers* and belt-and-pulley
drafting; original system): 3–9 clearly sized pegs, generous negative
space, one continuous taut band with exact geometry, disciplined roles and
a flat matte ground.

Exact geometry: closed sequence of wrap circles with signed radii
(ρ > 0 inside the loop, ρ < 0 a dent); one bitangent closed form for
external and internal tangents; exact contact arcs; parallel passes are
exact offset curves so passes never cross. Layouts are validated (no
self-crossing except the designed figure-eight crossover, no run through
an unwrapped peg, convex wraps turn one revolution, dents bite, outer
pass ≥ 4.5% of the short side inside the frame), with a fixed valid
fallback.

Wraps: Taut Hull 18 · Tension Dent 28 · Figure-Eight 16 · Nested Bands 20 ·
Pulley Train 18. Lines: Solid Band (offset shadow), Two-Tone Tape, Fine
Strings, Blueprint. Pegs: Solid, Ringed, Bull's-eye, Split.
Traits: Wrap · Palette · Pegs ("6 · Lattice") · Line (replaces Wrap ·
Palette · Pegs · Tension %). Palette: ground = lightest (55%) or darkest;
the other 4 by contrast to the ground: band, peg body, peg detail, accent.

### SELFSCRIPT (`selfscript`) — self-describing cellular-program engine

Diagnosis: a "code listing" of random abstract glyphs mutated across
panels, with noise-driven agent trails on top; the header encoded
parameters in a private unreadable scheme and the glyphs came from no
visible rule — glyph soup under spaghetti.

Principles (nothing copied): Vera Molnár (systematic variation of one
rule), Manfred Mohr (the drawing is the algorithm's output), 1960s plotter
and punch-card sheets, Wolfram elementary cellular automata (rule-icon
convention), the Quine idea. The artwork is the output of a deterministic
program, and the complete program is printed on the sheet as its legend.

Sheet: square-cell grid running edge to edge at every ratio; rule header
on a coarser grid (every neighbourhood icon over its output cell, binary
register of rule / code / generation); field of the evolved program; left
generation ruler; right checksum column (row parity).
Programs: Elementary 46 (curated even k=2 r=1 rules, live cells coloured
by the rule entry that produced them) · Totalistic 30 (k=3, coloured by
state × persisted/changed) · Parity Bloom 24 (2-D XOR rule, colour =
first-birth generation in 4 keyed growth rings). Candidate rules are
scored (distinctness, density 8–75%, every ink keys ≥ 1% of live cells).
Seeds: Single Cell 42 / Random Block 34 / Sparse Seeds 24; 1-D layout
Cascade 70 / Mirror 30. Syntax: Blocks · Dots · Runs · Punch.
Traits: Program · Palette · Rule · Syntax (replaces Generation · Palette ·
Agents · Chaos %). Palette: ground = darkest or lightest (better
worst-case ink contrast); 4 inks by contrast key entries / states / rings
and draw header, ruler and checksum.

### Verification (11 Dec 2026, `tools/trio-check.js`, headless Chrome)

- `node --check` passes for all three modules.
- 29 engines registered and generate through the shell; 0 page errors.
- 2,044 renders per engine (292 palettes × 7 ratios) at 512 px: 0
  failures — fully opaque, exactly 4 traits, every palette colour listed
  and painted, deterministic; all families appear (SPECTRA Fluted Glass
  620 / Physichromie 426 / Glass Block 348 / Prism Ribs 332 / Fresnel
  Lens 318; TENSIONWORK Tension Dent 594 / Nested Bands 418 / Pulley Train
  360 / Taut Hull 346 / Figure-Eight 326; SELFSCRIPT Elementary 945 /
  Totalistic 596 / Parity Bloom 503). 3:1 and 1:3 frames fully painted.
- 4K render: SPECTRA 3.0 s (1:1), 1.9 s (16:9), 1.3 s (9:16);
  TENSIONWORK 19–54 ms; SELFSCRIPT 17–34 ms.

## RIBBONCURRENT Packing trait + STRATAFIELD v2 relief (11 Dec 2026)

User review of the lab: "ribbon current is amazing but needs little bit
of touch — add random non overlap trait for ribbons?" and "Strata field
is not bad but feels off somehow".

**RIBBONCURRENT** — everything that worked is kept (field, Currents,
Scale, colour bag, heroes, quiet zone, dash ground). New Packing trait
(seeded ~48% Packed / ~52% Layered). Packed is genuine collision-free
packing: ribbons are disc chains; one shared spatial hash rejects any
disc closer than r1 + r2 + a channel margin to another ribbon (or to
its own body more than one width back); four width tiers (hero, main,
thin, hairline) are laid largest first from denser and denser seed
grids, grow both ways until collision / quiet zone / off-canvas, and
short attempts are rolled back. Curvature guard prevents self-folding.
Crisp butt-capped colour breaks with round true ends; dashes only in
open channels. Layered keeps the original interwoven layers. Polish:
inset margin removed, no end-chunk width step, blob ribbons dropped.
Scale and Turbulence now share trait slot 4 ("Chunky / 42%") so the
4-trait budget carries Packing.

**STRATAFIELD v2** — diagnosis of v1: grid-rectangle band fills gave
staircase edges; equal-weight sine waves made camo blobs that hid the
landform; band order maximised luminance jumps (flicker); random dashes
had no readable light logic; flat plan view with an inset border. v2:
oblique stacked-slice relief painted back to front, geological beds
(laminae / beds / massive beds) coloured by a seeded luminance walk
with a visible-share guarantee, five-level tonal shadow with
interpolated edges, engraved hatch lines, lit rims and stipple grains,
ink contours (thinned in compressed far rows), edge to edge with no
border; slice/sample counts independent of pixel size.

Verification (headless Chrome, real shell, `tools/ribbon-strata-check.js`):
- 29 engines register and Generate, 0 failures; the only console error
  is the local test server's missing favicon.ico (not app code).
- RIBBONCURRENT: 2,044 renders (292 palettes × 7 ratios): 0 exceptions,
  0 unpainted pixels, all palette colours present as exact pixels,
  exactly 4 traits; Packed 981 / Layered 1,063; brute-force clearance
  audit over all 981 Packed renders: 0 overlaps, min gap +0.42 px at
  360 px; deterministic; 4K 0.09–0.17 s.
- STRATAFIELD: 2,044 renders: 0 exceptions, 0 unpainted pixels, all
  palette colours present as exact pixels, exactly 4 traits; Ridge 626 /
  Basin 672 / Delta 623 / Eclipse 123; deterministic; 4K 0.29–1.04 s.

## Removed engines — 11 Dec 2026

Removed at the user's direction ("2. Gradient morphism is just boring
(I think we should drop it)" and "8. Remove beadchain, Apollonian,
one tile, lunar abbr"): Gradient Morphism (`gradient-morphism`),
BEADCHAIN (`beadchain`), APOLLONIAN (`apollonian`), ONE TILE
(`one-tile`) and LUNAR ABBR (`lunar-abbr`). 29 engines down to 24.
LUNAR GRID (`lunar-grid`) is NOT removed — it stays loaded in the
shell as its own engine; only the abbreviation variant LUNAR ABBR is
removed. Their engine files (`js/engines/<id>.js`), their
`inventory-parts/<id>.md` files, their script tags in `index.html`, and
their rows in README.md's traits and palette-role tables are deleted
from this snapshot. The per-engine sections and verification entries
earlier in this file that name them are history — they describe the app
as it was before the removal. RETINAL's Bipolar Field lists "Apollonian
circles" as one of its warp modes — that is a mode inside RETINAL, not
the standalone APOLLONIAN engine.

## One per family — family map for all 26 engines (11 Dec 2026; ALLUVION and APEIRON added 12 Dec 2026)

Shell batch mode "One per family — each in a different palette". Each engine
exposes `families: [{id, name}]` (its individual types of output; the engine's
own primary trait) and accepts `options.forcePattern = <id>`. Engines that
already had `forcePattern` (12) only gained the `families` list; the other 12
gained forcing without changing random generation (the roll is still drawn,
then overridden only when a family is forced).

| Engine id | Families | Names |
|---|---|---|
| virelith | 12 | Braided River, Meandering River, Delta, Canyon, Oxbow Meanders, Confluence, Alluvial Fan, Lake Basin, Cataracts, Sandbar Islands, Fault Line, Anabranch |
| cool-shit-gen | 14 | Orthogonal, Recursive, Staggered, Golden Ratio, Pi Division, Log Spiral, Tertiary Grid, Meta Diagonal, Meta Checker, Meta Quarter, Grid, Grid Deformation, Circular, Agent Field |
| vortex-lines | 1 | Vortex Lines |
| spectra | 12 | Fluted Glass, Fresnel Lens, Glass Block, Prism Ribs, Physichromie, Water Ripple, Lenticular Flip, Fly's Eye, Kaleidoscope, Sunburst Flutes, Wave Reeds, Pyramid Prisms |
| grids | 12 | Orthogonal, Recursive, Staggered, Golden Ratio, Pi Division, Log Spiral, Tertiary Grid, Isometric Lattice, Brick Bond, Swiss Modular, Parquet Weave, Tartan Sett |
| resonance | 12 | Orthogonal, Recursive, Staggered, Golden Ratio, Pi Division, Log Spiral / Fibonacci, Tertiary Grid, Harmonic Series, Standing Wave, Beat Frequency, Spectrum Bars, Concentric Chamber |
| finite-infinity | 32 | Concentric Arch Portal, Twin Opposing Corner Arches, Vertical Hairpin Ribbon, Horizontal Interference Waves, Pinched Dumbbell Constellation, Quarter-Circle Pinwheel Lattice, Vesica Flower Network, Overlapping Striped Discs, Horizon-Split Pinstripe Disc, Vertical Bisection Disc, Layered Radial Curtain, Rising Sunburst, Serpentine Contour Capsules, Variable Horizontal Wave Field, Horizontal Bar Gradation, Concentric Target System, Alternating Half-Disc Moiré Tiles, Expanded Circle-Flower Lattice, Dumbbell and Dot Constellation, Parallel-Line Elbow, Semicircle Block Mosaic, Vertical S-Wave Zebra, Perspective Checkerboard Tunnel, Diamond Compression Field, Nested Square Spiral, Modular Grid Interruption, Orthogonal Crosshatch, Curved Modular Tessellation, Warped Checkerboard, Outlined Vesica Matrix, Concentric Orbital Grid, Interlocking Circle Rosette |
| grid-signal | 2 | Signal Bands, Signal Columns |
| airfield | 12 | The Wall, The Passage, The Drift, The Basin, The Break, The Convergence, The Expanse, The Lee, The Wake, The Gyre, The Archipelago, The Outflow |
| monolith | 12 | Concentric Orbit, Eccentric Orbit, Orbital Lattice, Binary Orbit, Fractured Orbit, Planetary Gear, Gimbal Orbit, Spiral Orbit, Trinary Orbit, Epicyclic Orbit, Polar Lattice, Escapement Orbit |
| genesis | 24 | Scales, Vortex, Pill Bars, Zigzag Rings, Lens Columns, Triangles, Warped Grid, Café Wall, Hermann Grid, Fraser Spiral, Peripheral Drift, Moiré, Hering Lines, Zöllner Lines, Ebbinghaus, Ponzo, Orbison Checker, Kanizsa Contour, Pinna Rings, Eclipse Discs, Nested Diamonds, Isometric Columns, Sun Disc Lines, Chevron Lines |
| ribboncurrent | 12 | Drift, Snap, Spiral, Still, Vortex Pair, Dipole, Radiant Burst, Saddle, Meander, Convection Cells, Chevron Shear, Confluence |
| tensionwork | 12 | Taut Hull, Tension Dent, Figure-Eight, Nested Bands, Pulley Train, Star Lacing, Hub Drive, Linked Bands, Capstan Slalom, Crossed Web, Geoboard, Idler Tensioner |
| stratafield | 12 | Ridge, Basin, Delta, Eclipse, Mesa, Dune Sea, Terraces, Volcano, Canyon, Karst Towers, Fold Belt, Rift Valley |
| subdivision | 12 | Order, Balance, Chaos, Tower, Golden Whirl, Modular, Bands, Pinwheel, Quadtree, Mirror, Masonry, Concentric |
| selfscript | 3 | Elementary, Totalistic, Parity Bloom |
| flyover | 12 | Four-Level Stack, Cloverleaf C-D, Turbine, Directional-T, Braided Ramps, Urban Elevated JCT, Diamond SPUI, Three-Level Rotary, Spiral Helix Ramps, Causeway Split, Parclo A4, Cliffside Switchbacks |
| crossroads | 12 | Downtown Grid, Diagonal Cut, One-Way Maze, Roundabout, Étoile Boulevards, Chamfered Eixample, Ward Squares, Ring & Old Town, Grid Collision, Cul-de-sac Suburb, River Bridges, Honeycomb |
| solarfan | 12 | Diagonal, Edge, Corner Pair, Sweep, Corona, Zenith, Stepped Frames, Chamfer Frames, Lightning, Pinwheel, Envelope, Twin Suns |
| columncity | 12 | Skyline, Low Rise, Spires, Terraces, Summit, Canyon, Ziggurat, Rolling Wave, Setback Towers, Colonnade, Caldera, Skybridges |
| lunar-grid | 12 | Wave, Radial, Tide, Halo, Spiral Arms, Ripple Rings, Interference, Terminator, Lunation, Honeycomb Lattice, Diamond Pulse, Maria |
| orbital | 12 | Orrery, Binary Waltz, Eclipse Alignment, Resonance Web, Comet & Belt, Tilted Observatory, Jovian Moons, Trojan Swarms, Exoplanet Transit, Protoplanetary Disc, Perihelion Rosette, Gravity Assist |
| retinal | 19 | Lens Lattice, Twin Vortex, Square Tunnel, Swirl Check, Arc Columns, Chevron Weave, Hourglass Bands, Tube Field, Ray Bloom, Current, Interference, Vega Dome, Saddle Sheet, Torus Portal, Orthogonal Drift, Bipolar Field, Folded Louvers, Tumbling Blocks, Wave Curtain |
| lamella | 20 | Chevron Stack, Light Corridor, Quarter Arch, Horizon Spire, Rising Fan, Capsule Choir, Pyramid Cascade, Radiant Cone, Disc Column, Rhombus Totem, Twin Prism, Stepped Aperture, Eclipse Rings, Light Vessel, Rift Slabs, Stepped Ziggurat, S-Lamellae, Cathedral Nave, Brise-Soleil, Faceted Lens |
| alluvion | 12 | Braided Channel, Meander Belt, Delta Fan, Canyon Switchback, Archipelago, Maelstrom, Confluence, Still Lagoon, Tidal Gyres, Point Bar Bend, Vortex Street, Artesian Spring |
| apeiron | 12 | Infinite Corridor, Whirling Polygons, Recursive Portal, Eccentric Well, Modular Recursion, Zeno Sunburst, Vesica Lattice, Checker Abyss, Golden Pinwheel, Horizon Compression, Toroidal Rosette, Sierpinski Cascade |
| kapsula | 12 | Capsule Totem, Circular Lock, Serpent Chain, Spandrel Dance, Monolith Blocks, Perspektiva Grid, Tromino Mosaic, Horizon Totem, Aperture Targets, Diagonal Weave, Ziggurat Steps, Rainbow Arches |
| velum | 12 | Rotation Veil, Chromatic Spirala, Stadium Prism, Slinky Rings, Stepped Strokes, Horizon Mirrors, Conical Coins, Offset Echoes, Silk Pleats, Cosmic Lotus, Silk Dunes, Torus Veil |
| trakta | 12 | Woven Curves, United Chains, Vinyl Grooves, Corridor Maze, Interference Spheres, Hyperbolic Spire, Track Circuit, Braided Interchange, Orbital Racetrack, Escalator Steps, Pretzel Knot, Switchyard Fan |
| circuita | 12 | Grand Loop, Twin Interchange, Nested Velodrome, Metro Ring, Figure Eight, Serpentine Circuit, Hub Constellation, Cloverleaf Interchange, Parking Helix, Dual-Gauge Eight, Radial Turntable, Terraced Viaduct |
| weft | 12 | Orthogonal Weave, Celtic Knot, Braid Columns, Basket Lattice, Loop Garden, Split Tapestry, Ribbon Portal, Herringbone Twill, Basket Medallion, Double-Helix Warp, Jacquard Diamond, Satin Drape |
| catena | 12 | Vertical Pendant, Chain Curtain, Closed Collar, Chain Mesh, Diagonal Tether, Trefoil Clasp, Branching Links, Twin Helix, Chandelier Festoon, Whip Cascade, Anchor Drape, Vortex Spiral |
| totema | 7 | Stacked Spire, Twin Columns, Split Capsule, Arch & Pill, Nested Chamber, Cantilever Stack, Totem Choir |
| ronda | 7 | Bauhaus Eye, Tangent Lock, Cast Hull, Solar Stack, Lunar Phases, Orbit Cluster, Disc Matrix |
| serpenta | 7 | Metaball Spine, Fillet Ribbon, Coil Labyrinth, Twin Serpents, Pearl Conduit, Zigzag Conduit, Portal Coil |
| spandra | 7 | Quadrant Waltz, Arch Cathedral, Pinch Star, Wave Tiling, Eye Courtyard, Fan Cascade, Split Medallion |
| monolita | 12 | Slab Grid, Stepped Ziggurat, Cantilever Towers, Notched Gates, Cutout Stelae, Bento Vault, Split Obelisk, Skybridge Slab, Obelisk Triad, Stair Citadel, Split-Seam Twins, Terraced Amphitheatre |
| perspekt | 12 | Vanishing Corridor, Iso Slabs, Stairwell Fold, Ribbon Tunnel, Perspective Check, Portal Frames, Horizon Runway, Penrose Tribar, Stepwell Pit, Two-Point Facade, Cube Cluster, Spiral Stairwell |
| tromina | 12 | L-Tromino Quilt, Polyomino Stack, Pixel Life, Stepped Chevron, Corner Brackets, Domino Weave, Tetromino Vault, Pinwheel Mill, Basket Weave, Polyomino Mandala, Cross Quilt, Tetris Towers |
| horiza | 12 | Solar Horizon, Woodland Pines, Twin Monoliths, Coastal Mirror, Dune Strata, Eclipse Shrine, Bridge & Moon, Lighthouse Beacon, Twin-Moon Range, Mesa Notch Sunrise, Rice Terraces, Sailboat Mirror |
| apex | 12 | Temple of Speed, Figure-Eight Crossover, Harbour Street, Elevation Rollercoaster, High-Speed Esses, Stadium Bowl, Desert Technical, Coastal Banking, Technical Ribbon, Island Parkland, Snail & Switchback, Historic Grand Ring |
| tribuna | 12 | Quarry Stands, Helix Towers, Arch Crown, Woven Nest, Cushion Skin, Sail Shell, Saddle Velodrome, Tent Canopy, Petal Aperture, Ring Canopy, Silver Dome, Canopy Cloud |
| chladni | 12 | Square Plate, Circular Plate, Twin Modes, Bowed Edge, Centre Drive, Corner Drive, Rectangular Plate, Degenerate Pair, High Mode, Low Mode, Sand Drift, Silent Node |
| tracery | 12 | Great Rose, Lancet Pair, Triple Lancet, Oculus, Flamboyant, Plate Tracery, Wheel Window, Apse Lights, Cloister Arcade, Tympanum, Seven Sisters, Broken Arch |
| diatoma | 12 | Centric Disc, Pennate Valve, Radiolarian, Chain Colony, Triangle Form, Crescent Form, Spined Sphere, Sieve Plate, Girdle View, Twin Valves, Star Colony, Fossil Bed |
| crease | 12 | Miura Fold, Waterbomb Base, Yoshimura Buckling, Twist Fold, Herringbone Tessellation, Diamond Tessellation, Pleat Fan, Crane Base, Hyperbolic Paraboloid, Square Twist, Mountain Valley, Unfolded Crane |
| quasicrystal | 12 | Penrose Kite & Dart, Rhombus P3, Decagonal Rosette, Inflation I, Inflation II, Inflation III, Cartwheel, Sun & Star, Ammann Bars, Diffraction, Fivefold Field, Golden Gnomon |

Forcing details for the 12 engines that did not have it: VIRELITH (mode),
COOL SHIT GEN (layout), GRIDS (composition), RESONANCE (base-layer layout; the
60% overlay layer keeps its own random layout), FINITE INFINITY (category,
id = index), GRID SIGNAL (bands / columns — see README), AIRFIELD (archetype),
MONOLITH (orbital system), VORTEX LINES (single family, nothing to force).
SPECTRA, TENSIONWORK, SELFSCRIPT already forced via `forcePattern`; only the
list was added. Check: `node tools/family-export-check.js` (see README).

12 Dec 2026: ALLUVION (8 families) and APEIRON (11 families) were added — 26 engines, 212 families in total.

## APEIRON — LAMELLA × FINITE INFINITY (12 Dec 2026)

APEIRON was added as a new hybrid engine alongside ALLUVION; together they
bring the shell to 26 engines.
It has 11 recursion families rendered as LAMELLA light laminae. See
inventory-parts/apeiron.md for the concept, renderer, families and
verification.

## ALLUVION strict no-overlap (13 Dec 2026)

User request: "Alluvion - make sure 'no overlap' is in place". Audit: the
Layered Packing mode overlapped two ribbon layers by design and was removed;
the single packer now reserves each ribbon's full painted radius (mid-segment
bulge, end cap) plus the visible gap, islands collide at their visual radius
(rim stroke included) plus bank clearance, Canyon Switchback's end caps are
shortened to stay inside the reserved disc and its snapped headings are
steered at the same capped turn rate as every other family (bend radius
>= 1.2 r, no folds), and near path neighbours may not fold back onto each
other. Packing trait: No-Overlap · Tight / Balanced / Open (clearance ÷ ribbon
gauge). Verified with exact geometry on 2,044 renders and an additive pixel
mask on 224 forced renders: 0 ribbon/ribbon, ribbon/island, island/island and
self overlaps. Details: inventory-parts/alluvion.md.

## KAPSULA: neo-Bauhaus modular poster engine (13 Dec 2026)

KAPSULA was added as engine 1 of 3 from the user's Posterlad / Czech neo-Bauhaus reference boards. The shell now has 27 engines and 222 families. It has 8 flat-colour poster families. Traits: Family, Palette, Ground, Structure. See inventory-parts/kapsula.md for the concept, the families and the verification.

## VELUM: luminous translucent kinetic gradient engine (13 Dec 2026)

VELUM was added as engine 2 of 3 from the user's Posterlad / Czech neo-Bauhaus reference boards. The shell now has 28 engines and 230 families. It has 8 translucent gradient-veil families. Traits: Family, Palette, Ground, Optics. See inventory-parts/velum.md for the concept, the families and the verification.

## TRAKTA: parallel-track op-art poster engine (13 Dec 2026)

TRAKTA was added as engine 3 of 3 from the user's Posterlad / Czech neo-Bauhaus reference boards. The shell now has 29 engines and 237 families. It has 7 parallel-track families (woven ribbons, chains, vinyl grooves, corridors, ring discs, spires, circuits). Traits: Family, Palette, Ground, Cadence. See inventory-parts/trakta.md for the concept, the families and the verification.

## CIRCUITA: monumental multi-lane circuit poster engine (13 Dec 2026)

CIRCUITA was added as standalone engine 1 of 3 spun out of TRAKTA's Track Circuit family (TRAKTA is unchanged). The shell now has 30 engines and 244 families. It has 7 circuit families (grand loop, twin interchange, nested velodrome, metro ring, figure eight, serpentine, hub constellation). Traits: Family, Palette, Ground, Layout. See inventory-parts/circuita.md for the concept, the families and the verification.

## WEFT: museum-gallery woven-ribbon poster engine (13 Dec 2026)

WEFT was added as standalone engine 2 of 3 spun out of TRAKTA's Woven Curves family (TRAKTA and CIRCUITA are unchanged). The shell now has 31 engines and 251 families. It has 7 woven families (orthogonal Truchet weave, Celtic knot, braid columns, basket lattice, loop garden, split tapestry, ribbon portal). Traits: Family, Palette, Ground, Weave. See inventory-parts/weft.md for the concept, the families and the verification.

## CATENA: museum-gallery suspended-chain poster engine (13 Dec 2026)

CATENA was added as standalone engine 3 of 3 spun out of TRAKTA's United Chains family (TRAKTA, CIRCUITA and WEFT are unchanged). The shell now has 32 engines and 258 families. It has 7 suspended-chain families (vertical pendant, chain curtain, closed collar, chain mesh, diagonal tether, trefoil clasp, branching links) where links hang, drape, sway and twist in mid-air and every linked pair interlocks over/under. Traits: Family, Palette, Ground, Links. See inventory-parts/catena.md for the concept, the families and the verification.

## TOTEMA: museum-gallery neo-Bauhaus capsule-totem poster engine (13 Dec 2026)

TOTEMA was added as standalone engine 1 of 8 spun out of KAPSULA's Capsule Totem family (KAPSULA is unchanged). The shell now has 33 engines and 265 families. It has 7 flat-colour totem families (stacked spire, twin columns, split capsule, arch & pill, nested chamber, cantilever stack, totem choir). Traits: Family, Palette, Ground, Structure. See inventory-parts/totema.md for the concept, the families and the verification.

## RONDA: museum-gallery neo-Bauhaus disc poster engine (13 Dec 2026)

RONDA was added as standalone engine 2 of 8 spun out of KAPSULA's Circular Lock family (KAPSULA and TOTEMA are unchanged). The shell now has 34 engines and 272 families. It has 7 flat-colour disc families (bauhaus eye, tangent lock, cast hull, solar stack, lunar phases, orbit cluster, disc matrix). Traits: Family, Palette, Ground, Geometry. See inventory-parts/ronda.md for the concept, the families and the verification.

## SERPENTA: museum-gallery neo-Bauhaus serpent poster engine (13 Dec 2026)

SERPENTA was added as standalone engine 3 of 8 spun out of KAPSULA's Serpent Chain family (KAPSULA, TOTEMA and RONDA are unchanged). The shell now has 35 engines and 279 families. It has 7 flat-colour serpent families (metaball spine, fillet ribbon, coil labyrinth, twin serpents, pearl conduit, zigzag conduit, portal coil). Traits: Family, Palette, Ground, Spine. See inventory-parts/serpenta.md for the concept, the families and the verification.

## SPANDRA: museum-gallery neo-Bauhaus spandrel poster engine (13 Dec 2026)

SPANDRA was added as standalone engine 4 of 8 spun out of KAPSULA's Spandrel Dance family (KAPSULA, TOTEMA, RONDA and SERPENTA are unchanged). The shell now has 36 engines and 286 families. It has 7 flat-colour spandrel families (quadrant waltz, arch cathedral, pinch star, wave tiling, eye courtyard, fan cascade, split medallion). Traits: Family, Palette, Ground, Tiling. See inventory-parts/spandra.md for the concept, the families and the verification.

## MONOLITA: museum-gallery neo-Bauhaus monolith poster engine (13 Dec 2026)

MONOLITA was added as standalone engine 5 of 8 spun out of KAPSULA's Monolith Blocks family (KAPSULA, TOTEMA, RONDA, SERPENTA and SPANDRA are unchanged). The shell now has 37 engines and 293 families. It has 7 flat-colour monolith families (slab grid, stepped ziggurat, cantilever towers, notched gates, cutout stelae, bento vault, split obelisk). Traits: Family, Palette, Ground, Massing. See inventory-parts/monolita.md for the concept, the families and the verification.

## PERSPEKT: museum-gallery neo-Bauhaus optical perspective poster engine (13 Dec 2026)

PERSPEKT was added as standalone engine 6 of 8 spun out of KAPSULA's Perspektiva Grid family (KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA and MONOLITA are unchanged). The shell now has 38 engines and 300 families. It has 7 flat-colour optical perspective families (vanishing corridor, iso slabs, stairwell fold, ribbon tunnel, perspective check, portal frames, horizon runway). Traits: Family, Palette, Ground, Projection. See inventory-parts/perspekt.md for the concept, the families and the verification.

## TROMINA: museum-gallery neo-Bauhaus polyomino mosaic poster engine (13 Dec 2026)

TROMINA was added as standalone engine 7 of 8 spun out of KAPSULA's Tromino Mosaic family (KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA and PERSPEKT are unchanged). The shell now has 39 engines and 307 families. It has 7 flat-colour polyomino mosaic families (L-tromino quilt, polyomino stack, pixel life, stepped chevron, corner brackets, domino weave, tetromino vault). Traits: Family, Palette, Ground, Mosaic. See inventory-parts/tromina.md for the concept, the families and the verification.

## HORIZA: museum-gallery neo-Bauhaus geometric-landscape poster engine (13 Dec 2026)

HORIZA was added as standalone engine 8 of 8 spun out of KAPSULA's Horizon Totem family (KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA, PERSPEKT and TROMINA are unchanged). The shell now has 40 engines and 314 families. It has 7 flat-colour geometric-landscape families (solar horizon, woodland pines, twin monoliths, coastal mirror, dune strata, eclipse shrine, bridge & moon). Traits: Family, Palette, Ground, Horizon. See inventory-parts/horiza.md for the concept, the families and the verification.

## 12-family minimum — batch 1 (13 Dec 2026)

User rule: every GENARTLAB engine must have at least 12 distinct families
(wired into families: [{id, name}] and options.forcePattern). Batch 1 brought
four engines to 12 (+13 families; 40 engines / 327 families in total):

- APEIRON 11 → 12: Sierpinski Cascade [sierpinski] — a triangular lattice in
  which every upward cell recurses into the Sierpinski gasket's inverted holes
  (inset + optional per-level twist) and every downward cell is the first hole,
  so the recursion runs edge to edge as luminous laminae.
- ALLUVION 8 → 12: Tidal Gyres [gyre] (Taylor-Green cellular vortex lattice,
  coiled/engraved isles on the gyre cores), Point Bar Bend [pointbar] (a giant
  river bend around an off-canvas centre with a point-bar island), Vortex Street
  [eddy] (von Kármán street shed behind a bluff island, isles on the vortex
  cores), Artesian Spring [spring] (spiral-radial outflow from a spring island
  with a ring of parting isles). Strict no-overlap still holds
  (tools/alluvion-check.js --overlap-only: 0 overlaps on all 12 forms).
- VELUM 8 → 12: Silk Pleats [silk-pleats] (draped accordion sheets, lit/shaded
  gradient facets), Cosmic Lotus [cosmic-lotus] (whorls of translucent gradient
  petals around a glowing core and stamen ring), Silk Dunes [silk-dunes]
  (stacked translucent wave sheets under a halo sun), Torus Veil [torus-veil]
  (a tilted torus of translucent gradient meridian loops, depth sorted).
- KAPSULA 8 → 12: Aperture Targets [aperture-targets] (concentric Bauhaus
  target / drift / split / quadrant-aperture rings on the module grid),
  Diagonal Weave [diagonal-weave] (45° Swiss bars woven plain or basket
  over/under with gap studs), Ziggurat Steps [ziggurat-steps] (stepped pyramid
  totems with stair spines, summit shrines, sun disc and floor coursing),
  Rainbow Arches [rainbow-arches] (nested arch portals and true semicircle
  rainbows on 1×1 / 2×1 modules). Flat-colour screenprint DNA unchanged.

Existing families are untouched: forced renders of all 314 reference families
are byte-identical to main (tools/family-export-check.js --ref). Unforced
random output of the four engines moves because the seeded family pick now
draws from 12 families.

### 12-family minimum — batch 2 (13 Dec 2026)

TOTEMA, RONDA, SERPENTA and SPANDRA went from 7 to 12 families each (+20; 40 engines / 347 families in total). New families: TOTEMA Totem Bridge, Mirror Gates, Pagoda Totem, Articulated Totem, Totem Shrine; RONDA Eclipse Dial, Ring Braid, Sunburst Wheel, Bullseye Vault, Planetary Gears; SERPENTA Coiled Spiral, Figure-8 Braid, Hilbert Labyrinth, Mirror S-Totem, Celtic Loop Knot; SPANDRA Petal Vault, Scallop Zipper, Pointed Arcade, Windmill Rosette, Checker Weave. Existing families render byte-identically when forced. See README.md and inventory-parts/{totema,ronda,serpenta,spandra}.md.

### 12-family minimum — batch 3 (13 Dec 2026)

MONOLITA, PERSPEKT, TROMINA and HORIZA went from 7 to 12 families each (+20; 40 engines / 367 families in total). New families: MONOLITA Skybridge Slab, Obelisk Triad, Stair Citadel, Split-Seam Twins, Terraced Amphitheatre; PERSPEKT Penrose Tribar, Stepwell Pit, Two-Point Facade, Cube Cluster, Spiral Stairwell; TROMINA Pinwheel Mill, Basket Weave, Polyomino Mandala, Cross Quilt, Tetris Towers; HORIZA Lighthouse Beacon, Twin-Moon Range, Mesa Notch Sunrise, Rice Terraces, Sailboat Mirror. Existing families render byte-identically when forced. See README.md and inventory-parts/{monolita,perspekt,tromina,horiza}.md.

### 12-family minimum — batch 4 (13 Dec 2026)

TRAKTA, CIRCUITA, WEFT and CATENA went from 7 to 12 families each (+20; 40 engines / 387 families in total). New families: TRAKTA Braided Interchange, Orbital Racetrack, Escalator Steps, Pretzel Knot, Switchyard Fan; CIRCUITA Cloverleaf Interchange, Parking Helix, Dual-Gauge Eight, Radial Turntable, Terraced Viaduct; WEFT Herringbone Twill, Basket Medallion, Double-Helix Warp, Jacquard Diamond, Satin Drape; CATENA Twin Helix, Chandelier Festoon, Whip Cascade, Anchor Drape, Vortex Spiral. Existing families render byte-identically when forced. See README.md and inventory-parts/{trakta,circuita,weft,catena}.md.

### 12-family minimum — batch 5 (13 Dec 2026)

AIRFIELD, GRIDS and RESONANCE went from 7 to 12 families each and FLYOVER from 6 to 12 (+21; 40 engines / 408 families in total). New families: AIRFIELD The Lee, The Wake, The Gyre, The Archipelago, The Outflow; GRIDS Isometric Lattice, Brick Bond, Swiss Modular, Parquet Weave, Tartan Sett; RESONANCE Harmonic Series, Standing Wave, Beat Frequency, Spectrum Bars, Concentric Chamber; FLYOVER Diamond SPUI, Three-Level Rotary, Spiral Helix Ramps, Causeway Split, Parclo A4, Cliffside Switchbacks. Existing families render byte-identically when forced. See README.md and inventory-parts/{airfield,grids,resonance,flyover}.md.

### 12-family minimum — batch 6 (13 Dec 2026)

ORBITAL went from 6 to 12 families, MONOLITH, SPECTRA and TENSIONWORK from 5 to 12 (+27; 40 engines / 435 families in total). New families: ORBITAL Jovian Moons, Trojan Swarms, Exoplanet Transit, Protoplanetary Disc, Perihelion Rosette, Gravity Assist; MONOLITH Planetary Gear, Gimbal Orbit, Spiral Orbit, Trinary Orbit, Epicyclic Orbit, Polar Lattice, Escapement Orbit; SPECTRA Water Ripple, Lenticular Flip, Fly's Eye, Kaleidoscope, Sunburst Flutes, Wave Reeds, Pyramid Prisms; TENSIONWORK Star Lacing, Hub Drive, Linked Bands, Capstan Slalom, Crossed Web, Geoboard, Idler Tensioner. Existing families render byte-identically when forced. See README.md and inventory-parts/{orbital,monolith,spectra,tensionwork}.md.

### 12-family minimum — batch 7 (13 Dec 2026)

COLUMN CITY, CROSSROADS, LUNAR GRID and RIBBONCURRENT went from 4 to 12 families each (+32; 40 engines / 499 families in total). New families: COLUMNCITY Summit, Canyon, Ziggurat, Rolling Wave, Setback Towers, Colonnade, Caldera, Skybridges; CROSSROADS Étoile Boulevards, Chamfered Eixample, Ward Squares, Ring & Old Town, Grid Collision, Cul-de-sac Suburb, River Bridges, Honeycomb; LUNAR-GRID Spiral Arms, Ripple Rings, Interference, Terminator, Lunation, Honeycomb Lattice, Diamond Pulse, Maria; RIBBONCURRENT Vortex Pair, Dipole, Radiant Burst, Saddle, Meander, Convection Cells, Chevron Shear, Confluence. Existing families render byte-identically when forced. See README.md and inventory-parts/{columncity,crossroads,lunargrid,ribboncurrent}.md.


## 12-family minimum, batch 8 (13 Dec 2026)

SOLAR FAN, STRATAFIELD, SUBDIVISION and VIRELITH each go from 4 to 12 families (+32; 40 engines / 499 families). Original families keep their exact code paths and rng order (byte-identical when forced).

- **virelith:** Oxbow Meanders, Confluence, Alluvial Fan, Lake Basin, Cataracts, Sandbar Islands, Fault Line, Anabranch
- **stratafield:** Mesa, Dune Sea, Terraces, Volcano, Canyon, Karst Towers, Fold Belt, Rift Valley
- **subdivision:** Golden Whirl, Modular, Bands, Pinwheel, Quadtree, Mirror, Masonry, Concentric
- **solarfan:** Corona, Zenith, Stepped Frames, Chamfer Frames, Lightning, Pinwheel, Envelope, Twin Suns

## 12-family minimum, batch 9 (final): SELFSCRIPT, GRID SIGNAL, VORTEX LINES (13 Dec 2026)

SELFSCRIPT 3 → 12, GRID SIGNAL 2 → 12 and VORTEX LINES 1 → 12 (+30; 40 engines / 529 families). Every loaded engine now has at least 12 families, and `tools/family-export-check.js` fails if any engine has fewer. The original families keep their exact code paths and rng order, so they render byte-identically when forced.

- SELFSCRIPT (each program's rule is printed in the header as its legend): Life Soup [life], Cyclic Spirals [cyclic], Turmite [turmite], Sandpile [sandpile], Maze Rule [maze], Ulam Crystal [ulam], Pascal Residues [pascal], Prime Spiral [primes], Brian's Brain [brain]
- GRID SIGNAL (same paper, technical grid, border and 10-type mark vocabulary, plus a solid ink colour key): Radar Sweep [radar], Oscilloscope [oscilloscope], Specimen Matrix [matrix], Diagonal Strata [diagonal], Spectrogram [spectrogram], Punch Tape [punchtape], Node Network [network], Seismograph [seismograph], Zoned Blueprint [zones], Barcode Ledger [barcode]
- VORTEX LINES (built only from the original stripe kinds, ring kinds, core disc and paper grain): Twin Vortices [twin], Spiral Arm [spiral], Vortex Field [field], Chevron Current [chevron], Sunburst [sunburst], Eccentric Tunnel [tunnel], Horizon Rise [horizon], Vortex Grid [grid], Crosshatch Weave [crosshatch], Rosette [rosette], Orbit Chain [orbit]. The new families compute the same grain formula with a sine recurrence. The original per-pixel Math.sin pass is left untouched, and it takes about 1.2 s at 4K square.
- `lines-and-circles` stays unloaded: its source is a fragment with palettes only and no drawing code (see above).

## APEX: museum-gallery motorsport-cartography engine (13 Dec 2026)

APEX was added as engine #41 (all 40 existing engines unchanged). The shell now has 41 engines and 541 families. It has 12 F1-circuit families. Traits: Family, Palette, Edition, Telemetry. See inventory-parts/apex.md for the concept, the families and the verification.

## F1 Teams palette set (13 Dec 2026)

Added `js/palettes/f1-teams.js` (id `f1-teams`, 20 palettes x 5 colours), loaded after
premier-league.js. Registry: 12 sets / 312 palettes. Engines unchanged (41 engines / 541 families).
Where the hexes come from, in order of preference: (1) the official F1 2026 live-timing TeamColour for
each 2026 constructor (the same for every 2026 race); (2) team or sponsor brand-guideline hexes;
(3) Pantone Coated to sRGB values where a livery is specified by PMS. Checks: 5 unique valid
#RRGGBB per palette, minimum within-palette RGB distance 59 or more, dark/light WCAG contrast at
least 10.8:1, and no palette name repeated across sets.


## Quirky original palette sets (13 Dec 2026)

User decision: keep A30 OG and A30 VIB (byte-identical) and all sports sets; redo the rest as really
unique, quirky sets ("some very calm and chill, some neon and crazy, some earthy calming").
The six generated A30 DNA sets (a30-muted-earth, a30-pastel-wash, a30-jewel-deep, a30-desert-light,
a30-ocean-drift, a30-ink-bloom; 150 palettes) were deleted from js/palettes/ and index.html and
replaced by 8 hand-curated original sets of 20 palettes x 5 colours (160 palettes):

- **Quiet Linen** (`js/palettes/quiet-linen.js`, id `quiet-linen`) — Very calm & chill: meditative morning light, matcha mist, warm oatmeal, foggy sage, river stone, unbleached paper.
- **Thermal Spa** (`js/palettes/thermal-spa.js`, id `thermal-spa`) — Calm, misty & atmospheric: Japanese onsen & Nordic bathhouse — hinoki cedar, mineral turquoise, wet slate, warm steam cream, eucalyptus.
- **Moss & Clay** (`js/palettes/moss-and-clay.js`, id `moss-and-clay`) — Earthy & calming: raw terracotta, kiln ochre, forest lichen, peat umber, chalk lime — grounded, tactile, organic stillness.
- **Acid Arcade** (`js/palettes/acid-arcade.js`, id `acid-arcade`) — Crazy neon & electric: laser magenta, hyper-cyan, radioactive lime, UV violet, CRT pitch black — rave / 90s arcade voltage.
- **VHS Fever** (`js/palettes/vhs-fever.js`, id `vhs-fever`) — Quirky neon-retro / analog glitch: hot coral, phosphor mint, chroma-bleed cobalt, static lilac, magnetic-tape charcoal.
- **Risograph Zine** (`js/palettes/riso-zine.js`, id `riso-zine`) — Quirky printmaker: indie risograph overprints in real riso ink hues — fluorescent orange, cornflower, sunflower, hunter teal, bubblegum pink on warm newsprint.
- **Oddball Diner** (`js/palettes/oddball-diner.js`, id `oddball-diner`) — Playful, eccentric & weird: pistachio gelato, cherry soda, mustard booth, turquoise Formica, milkshake cream, licorice — retro diner pop.
- **Abyssal Biolume** (`js/palettes/abyssal-biolume.js`, id `abyssal-biolume`) — Deep-sea eccentric: midnight trench indigo, jellyfish electric coral, anglerfish chartreuse, bioluminescent aqua, bone white.

Checks (headless Chrome, real page): 0 page/console errors; every palette has 5 unique valid #RRGGBB
colours, minimum within-palette RGB distance 42.4 (rule >= 40), dark/light WCAG contrast at least
7.06:1 (rule >= 7); 0 duplicate palette names across all sets; 656 renders (41 engines x 2 palettes x
8 sets) with 0 exceptions and 0 unpainted pixels; tools/family-export-check.js ALL CHECKS PASS.
Registry: 14 sets / 322 palettes. Engine files unchanged (41 engines / 541 families).

## Sports league palette sets (rebuilt 13 Dec 2026)

| Set id | Name | Palettes | Status | Sources |
| --- | --- | --- | --- | --- |
| nba-teams | NBA Teams | 30 | rebuilt | TeamColorCodes NBA HEX table, NBA.com brand pages (Utah Jazz 2025, LA Clippers 2024) |
| nhl-teams | NHL Teams | 32 | rebuilt | TeamColorCodes / SportsTeamColorCodes, NHL.com (Utah Mammoth 2025) |
| mlb-teams | MLB Teams | 30 | new | TeamColorCodes MLB HEX table |
| nfl-teams | NFL Teams | 32 | new | TeamColorCodes NFL HEX table |
| premier-league | Premier League | 20 | rebuilt (2026–27 clubs) | FootyLogos crest colour codes, TeamColorCodes club pages, Wikipedia 2026–27 Premier League |
| efl-championship | EFL Championship | 24 | new (2026–27 clubs) | TeamColorCodes / FootyLogos club colour codes, club crest Pantones, Wikipedia 2026–27 EFL Championship |

Total 168 team palettes. Each palette: primary, secondary, accent/trim, dark
anchor, light neutral; 5 unique #RRGGBB; pairwise RGB distance >= 35;
dark/light contrast >= 7; official colours verbatim, derived tints/shades
flagged inline. Registry: 17 sets / 408 palettes (incl. F1 Teams 20 and the 8 quirky sets), 0 duplicate names (18 sets / 428 palettes since Tool Brands was added on 14 Dec 2026).

APEX follow-ups (13 Dec 2026): circuits only, with all geographic scenery and runoff removed (PR #44); then a seeded, varied track thickness from about 0.6% to 6% of the short side, bold widths favoured and clamped to each shape's clearance, with kerbs, racing line, pit lane and markings scaled to the width. See inventory-parts/apex.md.

## TRIBUNA: Bauhaus × Brutalist × blueprint stadium engine, one centred stadium (13 Dec 2026)

TRIBUNA was added as engine #42, reworked the same day into bird's-eye views with a fan park, then into stadiums only with sculptural footprints (v3), then (v4) into exactly one whole stadium centred on the canvas, with families based on real built stadiums (traits Family, Palette, Composition, Capacity) (all 41 other engines unchanged). The shell still has 42 engines and 553 families. It has 12 families (ids kept, names new: Quarry Stands, Helix Towers, Arch Crown, Woven Nest, Cushion Skin, Sail Shell, Saddle Velodrome, Tent Canopy, Petal Aperture, Ring Canopy, Silver Dome, Canopy Cloud). See inventory-parts/tribuna.md for the concept, the real stadium behind each family and the verification.

APEX follow-up (14 Dec 2026, user request): circuits fill the frame, more race detail (numbered corners, sector-coloured shoulders, chequered start/finish with gantry, apex markers) and more punch (elevation drop shadow, per-seed shape variety). Still circuits only. See inventory-parts/apex.md.

APEX follow-up (14 Dec 2026, user request): tape-measure tension laws shape the circuits (standout folds, spring tension, coils, twist / flip, graduations); Telemetry carries Tension and Standout. See inventory-parts/apex.md. Later on 14 Dec 2026 APEX gained elevation as perspective zoom (local scale 0.5x–2.2x on width, kerbs, marks, labels, shadow offset and softness; overpass painted last; Telemetry gains "Rise N m"). See inventory-parts/apex.md.

TAUT was added as engine #43 (14 Dec 2026, user request: tape measures threading between and around bolts and nuts), 12 families; the lab now has 43 engines and 565 families. See inventory-parts/taut.md. Later on 14 Dec 2026 TAUT gained five coverage levels after a study of RINGERS (Whisper 5.2 %, Sparse 8.9 %, Balanced 12.9 %, Dense 19.4 %, Saturated 29.6 % measured coverage; options.forceCoverage), the Coverage trait replacing Hardware, and a blade/ground contrast rule.

## Tool Brands palette set (14 Dec 2026)

Added `js/palettes/tool-brands.js` (id `tool-brands`, 20 palettes x 5 colours), loaded after efl-championship.js. Registry: 18 sets / 428 palettes. Engines unchanged (43 engines / 565 families).
Brands: Milwaukee Tool, Snap-on, Stanley Tools, DeWalt, Makita, Bosch Professional, Hilti, Festool, Ryobi, Black+Decker, Metabo, Craftsman, Ridgid, Fluke, Mac Tools, Matco Tools, Wiha, Fein, Leatherman, HiKOKI.
Sources, in order of preference: (1) the brand's own site stylesheet; (2) Brandfetch; (3) a brand-guideline colour page (Makita). Per-colour sources, the derived slots (Snap-on 2, Black+Decker 1, Craftsman 1, Fein 2, HiKOKI 2) and the brands left out as unverified are in inventory-parts/tool-brands.md.
Checks: 5 unique valid #RRGGBB per palette, minimum RGB distance 53.5, dark/light contrast at least 8.3:1, and no palette name repeated across sets.

## Museum five (15 Dec 2026, user request)

User: "analyse and study all the engines and create ultimately the best gallery museum level of
algorithmic generative art. Create 5 new very distinctive engines." Study of the 43 loaded engines
(565 families; 49 engine files incl. 5 discarded unloaded gallery attempts + the lines-and-circles
fragment; registry 18 sets / 428 palettes): crowded territories are flow ribbons/currents, Bauhaus
flat discs/capsules/slabs, optical fields/illusions, tracks/weave/chains/knots, orbits/celestial
plates, grids/subdivision/polyomino tilings, transport plans, and monumental poster panels. Genuine
gaps chosen, one system each: CHLADNI (acoustic nodal geometry), TRACERY (Gothic architectural
geometry), DIATOMA (biological morphogenesis / microscopy), CREASE (paper engineering / flat-foldable
crease systems), QUASICRYSTAL (exact aperiodic order). Each has 12 families (the lab minimum),
exactly 4 real traits, all 5 palette colours in the artwork, seeded rng only, 7 aspect ratios,
printer's colour key and ±2 mono grain. Engines #44–#48; the lab now has 48 engines and 625
families. See inventory-parts/chladni.md, tracery.md, diatoma.md, crease.md, quasicrystal.md and
tools/museum-five-check.js. Verification (15 Dec 2026, headless Chrome, real page): 48 engines /
625 families / 18 sets / 428 palettes, 0 page errors, all 48 engines generate through the shell;
new five: 1,320 matrix renders (12 families x 3 palettes x 3 ratios x 2 seeds + remaining ratios)
painted, deterministic, seeds differ, all 5 colours in pixels, 4 traits, forcePattern honoured;
1,000-seed distribution per engine (family min/max 59–74 / 95–110); 4K timing 273–700 ms square,
155–323 ms landscape; dedupe simulation 1,000,000 / 0; contact sheet read visually (60 family tiles
+ 6 existing-engine comparison tiles, all distinctive at thumbnail). Not pushed at time of writing —
push needs the user's explicit go-ahead.

## SUBURBAN (16 Dec 2026, user reference image)

User supplied a flat vector aerial interchange reference and said "Create an engine with this
as reference", then one word of direction: "Suburban". SUBURBAN is engine #49: broad pale dual
carriageways and tapering slip ramps (soft shadows by level, dashed lane markings, tiny
vehicles, rare Rush Hour ~5%) over a parcelled suburb — housing plots and rooftops with
driveways and gardens, cul-de-sac loop streets, allotments, sports pitch, parks with ponds,
warehouse roofs, woodland and striped fields — always filling the whole canvas at every aspect
ratio. Distinct from FLYOVER (engineering plan) and CROSSROADS (city street plan): the suburb
is co-equal subject, no engineering furniture, cropped aerial picture. 12 families, exactly 4
real traits (Family, Palette, Season, Suburb counts), all 5 palette colours in the artwork,
seeded rng only. The lab now has 49 engines and 637 families. See inventory-parts/suburban.md
and tools/suburban-check.js. Verification (16 Dec 2026, headless Chrome, real page): 49 engines
/ 637 families / 18 sets / 428 palettes, 0 page errors, all 49 engines generate through the
shell; 504 matrix renders (12 families x 3 palettes x 7 ratios x 2 seeds) painted,
deterministic, seeds differ, all 5 colours, 4 traits, forcePattern honoured, edge coverage
worst 17.7% / median min-edge 68.8%; 1,000-seed distribution min/max 73/102; 4K timing
235-490 ms; dedupe simulation 1,000,000 / 0; contact sheet + singles read visually against the
reference. Not pushed at time of writing — push needs the user's explicit go-ahead.

## SPHERA + PHOSPHOR (17 Dec 2026, user reference images)

SPHERA (engine #50) from the user's op-art sphere-grid reference image (sent with no text):
tangent spheres on a dark ground with four-point star gaps, each sphere a stack of offset
concentric crescent arcs internally tangent at the highlight pole in a chromatic luminance
sequence, lens-eye stack along the light axis, saturated crescent rim, half-discs cropped
by the frame, highlight direction a smooth seeded field (wave/radial/vortex/checker...)
rolling through the grid, rare Inverted (~5%). Distinct from RETINAL/GENESIS/SPECTRA/
VELUM/RONDA/ORBITAL/LUNAR GRID (see inventory-parts/sphera.md). PHOSPHOR (engine #51) from
the Threads reference (@maxdrekker "Automatic", user approved building from it): dotted
point-cloud parametric forms — orb ellipses, lemniscate bow-tie, stacked rings, diagonal
loops, harmonograph, spirograph, torus knot, saddle web, Lissajous cage, wave lattice,
rose orbit, helix cylinder — each output one frozen morph phase, strands split into three
hue-ordered palette channel dot copies plus lightest convergence core/bloom over an LED
dot matrix on a near-black ground, rare Convergence (~5%). Distinct from RESONANCE/
VORTEX LINES/SPECTRA/TENSIONWORK/APEIRON (see inventory-parts/phosphor.md). Both always
fill the whole canvas at every aspect ratio, 12 families each, exactly 4 real traits, all
5 palette colours in the artwork, seeded rng only. The lab now has 51 engines and 661
families. See inventory-parts/sphera.md, inventory-parts/phosphor.md,
tools/sphera-check.js and tools/phosphor-check.js. Verification (17 Dec 2026, headless
Chrome, real page): 51 engines / 661 families / 18 sets / 428 palettes, 0 page errors, all
51 engines generate through the shell; each new engine 504 matrix renders (12 families x
3 palettes x 7 ratios x 2 seeds) painted, deterministic, seeds differ, all 5 colours,
4 traits, forcePattern honoured; SPHERA edge coverage worst 11.8% / median 48%, PHOSPHOR
worst 5.2% / median 26.1%; 1,000-seed distributions SPHERA 74/95, PHOSPHOR 72/93; 4K
timing SPHERA 359-583 ms, PHOSPHOR 255-493 ms; dedupe simulations 1,000,000 / 0 each;
contact sheets + singles read visually against the references over several iterations.
Not pushed at time of writing — push needs the user's explicit go-ahead.

TUNNEL (engine #52) added 17 Dec 2026 from the user's four reference images
(op-art concentric offset contours: ellipse, pentagon-house, rounded square and
capsule forms, black bands, thin white lines, saturated core at an eccentric
focus, flat saturated ground). One form built from nested outlines of the same
shape shrunk geometrically about the focus, so bands compress on the focus side
and the poster reads as a tunnel; disc-core families blend innermost contours
into a true circle at the focus. Bands are the darkest palette colour darkened
toward black (pure darkest as innermost band), lightest = lines, most saturated
mid = ground, most contrasting remaining mid = core, last mid = ring band +
outer rim, so all 5 colours are in the artwork. Echo contours ripple through
the ground to the frame edges. Rare Negative (~5%): light bands, dark lines and
ground. Distinct from RETINAL/GENESIS/SPHERA/RONDA/ORBITAL — a single eccentric
contour tunnel, not a field or grid (see inventory-parts/tunnel.md). Always
fills the whole canvas at every aspect ratio, 12 families, exactly 4 real
traits, seeded rng only. The lab now has 52 engines and 673 families.
Verification (17 Dec 2026, headless Chrome, real page, tools/tunnel-check.js):
52 engines / 673 families / 18 sets / 428 palettes, 0 page errors, all 52
engines generate through the shell; TUNNEL 504 matrix renders (12 families x
3 palettes x 7 ratios x 2 seeds) painted, deterministic, seeds differ, all 5
colours, 4 traits, forcePattern honoured, edge coverage worst 4.7% / median
min-edge 24.8% against the 4% pass line; 1,000-seed distribution family
min/max 70/105, Negative 45/1000; 4K timing 240-445 ms; dedupe simulation
1,000,000 specs / 0 duplicates; contact sheet (12 families +
RETINAL/GENESIS/SPHERA/RONDA comparison row) and singles read visually against
the four references over several iterations (capsule boundary, core size and
colour roles, directional extents, echo contours, band density). Not pushed at
time of writing — push needs the user's explicit go-ahead.

OVERPRINT (engine #53) added 17 Dec 2026 from the user's eight reference
posters (risograph overprint series: flat ground, white line/dot construction,
dark occluder shape, saturated accent exactly where they overlap). The
construction is replayable: drawn in the lightest colour, occluder filled
dark, then the same construction replayed in the accent clipped to the
occluder path, so the accent is the exact geometric intersection. Fifth
colour as a misregistration ghost; rare Misprint (~5%) throws the ghost and
accent off-register. Palette roles: most saturated mid = accent, most
blue-leaning remaining mid = ground, lightest = construction, darkest =
occluder, last mid = ghost, so all 5 colours are in the artwork. Distinct
from TUNNEL/SPHERA/PHOSPHOR/SPECTRA — overprint intersection logic, not a
field, tunnel or optics simulation (see inventory-parts/overprint.md).
Always fills the whole canvas at every aspect ratio, 12 families, exactly 4
real traits, seeded rng only. The lab now has 53 engines and 685 families.
Verification (17 Dec 2026, headless Chrome, real page,
tools/overprint-check.js): 53 engines / 685 families / 18 sets / 428
palettes, 0 page errors, all 53 engines generate through the shell;
OVERPRINT 504 matrix renders (12 families x 3 palettes x 7 ratios x 2 seeds)
painted, deterministic, seeds differ, all 5 colours, 4 traits, forcePattern
honoured, edge coverage worst 4.1% / median min-edge 34.9% against the 4%
pass line; 1,000-seed distribution family min/max 69/94, Misprint 55/1000;
4K timing 263-567 ms; dedupe simulation 1,000,000 specs / 0 duplicates;
contact sheet (12 families + TUNNEL/SPHERA/PHOSPHOR/SPECTRA comparison row)
and singles read visually against the eight references over several
iterations (accent-first palette roles, full-canvas scaling, split-disc
rings, wireframe echoes, sphere meridians, double-arm spiral). Not pushed at
time of writing — push needs the user's explicit go-ahead.

## Blue & White palette set (17 Dec 2026, user request)

User: "Can you add some Palette set based around blue and white". Original
hand-curated set `js/palettes/blue-and-white.js` (id `blue-and-white`),
25 palettes x 5 colours, loaded after abyssal-biolume.js. Every colour
stays in the blue/white family (whites, ice, sky, cobalt, ink navy, pale
grey-blue); dark-ground and light-ground palettes both present; L* spread
67.9-92.3 per palette. Distinctiveness audit vs the previous 428: 0 exact
duplicates, 0 near-duplicates (closest mean best-match CIEDE2000 3.24),
closest within-set pair 2.15, 0 repeated HEX, 0 duplicate names. Palette
list and audit detail: inventory-parts/blue-and-white.md. Registry:
19 sets / 453 palettes; Fully Random Combined = 453; full-set batch for
Blue & White = 25. Engines unchanged (53 engines / 685 families).

## Blue & Yellow palette set (17 Dec 2026, user request)

User: "Add Blue and yellow. Equally distributed". Original hand-curated set
`js/palettes/blue-and-yellow.js` (id `blue-and-yellow`), 25 palettes x 5 colours,
loaded after blue-and-white.js. Equal-distribution scheme: every palette is exactly
2 blues + 2 yellows + 1 neutral bridge (cream/ivory/warm grey), set totals 50 blues,
50 yellows, 25 bridges — neither hue dominates. Dark-ground and light-ground palettes
both present; L* spread 51.1-87.8 per palette. Distinctiveness audit vs the previous
453: 0 exact duplicates, 0 near-duplicates (closest mean best-match CIEDE2000 6.97),
closest within-set pair 2.51, 0 repeated HEX, 0 duplicate names. Palette list and
audit detail: inventory-parts/blue-and-yellow.md. Registry: 20 sets / 478 palettes;
Fully Random Combined = 478; full-set batch for Blue & Yellow = 25. Engines unchanged
(53 engines / 685 families).

- KINEMA (`js/engines/kinema.js`, 19 Dec 2026 restore, local): dancing blocks/cylinders, 12 families. See inventory-parts/kinema.md.
