# CHAINLIFT (`chainlift`): skip-hire yard engine (17 Dec 2026)

File: `js/engines/chainlift.js` · Registered id `chainlift`, name `CHAINLIFT` · Original engine, no source file.

## Concept
Built from the user's direction "highly sophisticated engine based of skip hire company"
(the reference world was a Middlesbrough/Teesside skip-hire firm: yellow skips, a chain-lift
truck carrying six stacked skips, 2–12 yard domestic/builders skips, roll-on roll-off
containers, its own waste transfer yard with sorting/recycling, same-day delivery). This is
an original engine inspired by the industry, **not** the company: no name, logo, phone
number, branding, copied imagery or text anywhere — every sign is an abstract plate with
stencil bars, every fleet plate is bars only.

The subject is the working yard as a composed poster scene. Real skip geometry: trapezoidal
profile with sloped ends, rolled rim, pressed horizontal ribs, vertical stiffeners, lifting
lugs with pin holes, skids, oblique top opening with heaped load (rubble chunks, timber
planks, soil, green waste, mixed, aggregate, scrap — abstracted texture fills), scuffs and
rust weep. Chain-lift trucks: cab with glass/reflection/grille/mirror/beacon, chassis,
hydraulic A-arms with rams, chains of individual links landing exactly on the lugs (near and
far pairs), stabiliser legs, nested stack of six on the bed, stowed slack chains when empty.
RoRo containers (vertical ribs, top/bottom rails, rear doors with locking rods, hook bar,
rollers) on a tilted hooklift subframe with the jib ending on the hook bar. Sorting bays
with concrete push walls and colour-coded sign plates, stockpiles, a transfer shed with open
bay (container + pile inside, interior light strips), roller door and rooflights, an inclined
truss conveyor discharging into a container, excavator and wheel loader with articulated
booms/buckets and falling load, weighbridge plate with kiosk, striped barrier and traffic
light, palisade fencing, hoarding, light masts, industrial skyline (warehouses, silos,
chimney, gantry crane), a yard worker for scale. Layered depth throughout — sky strata,
skyline, fence, mid yard, hero, cropped foreground skip — one consistent light (upper left,
shadows falling right, longer at Golden Hour), posterised sky bands, concrete slab ground
with painted bays, tyre arcs, puddles and gravel. Rare Golden Hour (~6%): low sun disc, warm
sky, mast glow. Printer's colour key bottom-right, ±2-level mono print grain (bounded strips).

Distinct from SUBURBAN (flat aerial interchange over a housing suburb), COLUMN CITY /
MONOLITH (abstract column fields), TRIBUNA (one stadium from above) and APEX (F1 circuit):
CHAINLIFT is ground-level industrial machinery and containers in a working yard — nothing
else in the lab draws vehicles, plant or containers. One family (Aerial Yard Plan) is a
top-down plan of a single yard, not a suburb or road network.

## Geometry: full canvas, logical connections
Always fills the whole canvas (user rule, 15 Dec 2026) at every aspect ratio (1:1, 16:9,
9:16, 4:3, 3:4, 7:5, 5:7): sky strata (the first streak always crosses the top edge),
skyline, fencing/hoarding and slab ground run past all four edges, heroes are sized from
both half-extents so nothing stretches, portrait ratios stack the scene vertically with a
cropped foreground skip, and the Size Lineup reflows to two rows when the frame is narrow.
Uniform scale from the short edge, circles true. Chains are drawn from computed arm-tip
points to the actual lug coordinates returned by the skip renderer, so they always connect;
the hooklift jib ends on the container's hook-bar point rotated with the subframe; nested
stacks sit into each other at a fixed nesting step; the six-skip load is exactly six.

Palette roles: lightest = sky paper / glass / plates, second-lightest = lower sky + concrete
light, mid = yard concrete, second-darkest = skyline / shed / cab, darkest = ink (outlines,
shadows, tyres); most saturated usable colour (luminance 28–208) = fleet colour — the skips —
second saturated = stripe / beacon / signs. Skip colour comes from the palette, never fixed
yellow, so A30 OG, A30 VIB, Blue & White, Blue & Yellow, NHL/F1 and tool-brand sets all stay
coherent (DeWalt gives yellow skips, Quiet Linen a muted sage yard). All five colours appear
in the artwork itself, not only the key.

## Families (12)
| Family [id] | Layout |
|---|---|
| Yard Stacks [yard-stacks] | Receding rows of nested stacks and loaded singles, empty chain-lift truck in the lane, cropped foreground skip |
| Chain-Lift Delivery [chain-lift-delivery] | Truck with arms rotated back lowering an empty skip behind it on long diagonal chains, hoarding behind |
| Six-Skip Load [six-skip-load] | Hero truck carrying exactly six nested skips on a road band, second truck behind, dust and speed streaks |
| RoRo Exchange [roro-exchange] | Hooklift tilting a loaded RoRo container, second container on the ground, aggregate pile |
| Sorting Bays [sorting-bays] | Concrete push-wall bays with colour-coded piles, wheel loader tipping into a skip |
| Transfer Station [transfer-station] | Transfer shed with open bay, conveyor discharging into a RoRo, excavator loading a skip |
| Builders Row [builders-row] | Row of loaded skips against site hoarding, plank stack, wheelbarrow, cones |
| Size Lineup [size-lineup] | 2, 4, 6, 8, 10, 12 yard progression on a dimension line with yardage pips and a worker for scale |
| Excavator Loading [excavator-loading] | Excavator dropping rubble into a builders skip, stockpile and waiting truck behind |
| Weighbridge Queue [weighbridge-queue] | Loaded truck on the weighbridge plate, kiosk, raised barrier, traffic light, queued stack truck |
| Dawn Shift [dawn-shift] | Low sun, silhouetted stacks, hero truck mid-lift with suspended skip, mast glow, long shadows |
| Aerial Yard Plan [aerial-yard-plan] | Top-down yard: sorting bays, shed roof, skip rows in painted bays, RoRo pair, chain-lift truck from above, weighbridge, road with arrows, compass rose |

## Traits (4)
Family · Palette · Fleet (real counted skips, trucks and machines drawn, e.g.
`33 Skips · 1 Truck`, `17 Skips · 1 Truck · 1 Machine`) · Load (dominant load material +
mean fullness of the loaded skips/bays drawn, e.g. `Rubble · 62% Full`; rare
`· Golden Hour` appended).

## Verification
`tools/chainlift-check.js` (headless Chrome, real page): 54 engines / 697 families / 20 sets /
478 palettes, 0 page errors, all 54 engines generate through the shell; CHAINLIFT 504 matrix
renders (12 families × 3 palettes — A30 OG, A30 VIB, NHL — × 7 ratios × 2 seeds) painted,
deterministic, seeds differ, all 5 colours in pixels, exactly 4 traits, forcePattern honoured,
edge coverage (non-modal % in outer 2% band) worst 6.9% / median min-edge 38% against the
4% pass line; 1,000-seed distribution family min/max 71/93, Golden Hour 64/1000; 4K timing
184–478 ms; dedupe simulation 1,000,000 specs / 0 duplicates. Contact sheet (12 families +
SUBURBAN/COLUMN CITY/MONOLITH/TRIBUNA/APEX comparison row) and singles across A30 OG/VIB,
NHL, F1, Blue & White, Blue & Yellow, Quiet Linen and Tool Brands read visually over several
iterations (delivery span/chains, stack proportions, hook-arm endpoint, lineup reflow,
aerial value separation, edge-fill strata): skip trapezoid reads instantly, chains land on
lugs, stacking is logical, nothing floats. `node --check` clean; seeded rng only, no
`Math.random`; bounded ops, no offscreens, no full-frame ImageData. Not pushed at time of
writing — push needs the user's explicit go-ahead.
