# TRIBUNA (`tribuna`): Bauhaus × Brutalist × architect-blueprint aerial stadium engine (13 Dec 2026)

File: `js/engines/tribuna.js` · Registered id `tribuna`, name `TRIBUNA` · Engine #42 · Original engine, no source file.

## Concept
User request (13 Dec 2026): "add a sports stadiums as an artist engine … a combo of Bauhaus and Brutalist and architect
blueprints kind of fusion". v1 drew architect's plates (plan, section, elevation). Follow-up the same day: the user wanted an
**aerial (top-down / bird's-eye) view of a stadium with its surrounding fan park area**, so v2 reworks the engine: every output
is now a bird's-eye view. Same engine id, same 12 family ids and names. The earlier section / elevation drawing code is removed.
All 41 other engines were reviewed first: APEX draws F1 circuits only, the neo-Bauhaus engines are flat posters, and no other
engine draws buildings or sites.

Visual language: Bauhaus flat colour (asymmetric colour field, disc and bars sit behind the site as land-use blocks), Brutalist
mass (concrete tier rings, board-marked plaza, flat offset shadows) and blueprint drafting (module grid, structural grid with
axis bubbles, dimension chains, hatching, spot levels, scale bar, north point, colour key). No text is drawn.

## Geometry
Each stadium is one geometry (field shape, tier bands with heights, core, roof type, family features) seen straight down: tier
rings with seat rows, vomitories, radial ribs, roof edges or sliding panels, masts, ramp towers and the family's pitch markings.
It is embedded in a surrounding layout that depends on the free space left in the panel (the seeded view sets how much).

## Surroundings
- **Always:** board-marked concrete plaza with gate paths and a flow of fans, ring road with dashed centre line, kerbside parked
  cars, approach roads, lawns, ponds and a grid-jittered scatter of trees (avoiding every zone).
- **Fan park** (Aerial with Fan Park, Aerial Masterplan): a paved fan zone on the side with the most space, joined to the stadium by
  a zebra-crossing promenade over the ring road: central promenade with a stream of fans, rows of stripy stall tents and long
  marquees, fountain disc, big screen on a stage with a crowd fanning out in front of it, ferris wheel, carousel, lawn disc with
  trees, flag poles.
- **Car and coach park:** double-banked stalls of parked cars in palette colours, coach bays beside the stadium, access road.
- **Rail line:** sleepers and rails, a station platform with canopy and a train standing in it, a pedestrian promenade to the station.
- **Masterplan overlay:** dash-dot structural grid with axis bubbles, dimension chains with extension lines, security perimeters,
  site boundary, dashed zone outlines, hatched fan park, spot-level marks.

## Families (12)
| Family | id | Archetype |
| --- | --- | --- |
| English Terrace Ground | english-terrace | four separate rectangular stands, gable roofs, crush barriers, corner floodlight pylons |
| Cantilever Bowl | cantilever-bowl | continuous three-tier concrete bowl, truss roof ring, helical ramp towers |
| Arch Crown | arch-crown | three-tier bowl with a cable roof hung from one giant diagonal arch |
| Cricket Oval | cricket-oval | elliptical outfield, centre pitch strip, 30-yard ring, segmented pavilions |
| Diamond Ballpark | diamond-park | fan-shaped field, infield diamond, grandstand round home plate, bleachers, scoreboard |
| Centre Court | centre-court | compact steep two-tier box round a tennis court, slatted retractable roof |
| Banked Velodrome | velodrome | banked oval track with measurement / sprinters' / stayers' lines, ribbed roof |
| Olympic Track Stadium | olympic-track | eight-lane 400 m track round a pitch, two-tier bowl, ring of masts |
| Retractable Roof | retractable-roof | rounded three-tier bowl, two sliding roof panels on long rails |
| Colosseum Ring | colosseum-ring | elliptical amphitheatre, four tiers, dense radial walls, outer wall ring |
| Ice Arena | ice-arena | rink with red / blue lines and face-off circles, steep two-tier box, space-frame roof |
| Horseshoe Stand | horseshoe-stand | U-shaped two-tier bowl open at one end, scoreboard monolith and low end terrace |

## Traits (4)
Family · Palette · View (Aerial Close 20% / Aerial with Fan Park 48% / Aerial Masterplan 32%) · Capacity (seeded in the family's
real-world range, tiers and drawing scale, e.g. `62,850 Seats · 3 Tiers · 1:1000`). The ground edition (paper / blueprint /
Bauhaus colour) follows the palette and seed and is not a trait.

## Verification
`NODE_PATH=<puppeteer-core> node tools/tribuna-check.js --sheet stadium-sheet.png` (headless Chrome): all 42 engines generate
with no page / console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders = 452 renders: 0 unpainted
pixels, 4 traits, exact determinism, every palette colour within distance 10, forcePattern honoured; 4K timing.
`tools/family-export-check.js` expects 42 engines / 553 families and exports 12 PNGs in 12 palettes for TRIBUNA.
