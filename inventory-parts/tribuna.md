# TRIBUNA (`tribuna`): Bauhaus × Brutalist × architect-blueprint stadium engine (13 Dec 2026)

File: `js/engines/tribuna.js` · Registered id `tribuna`, name `TRIBUNA` · Engine #42 · Original engine, no source file.

## Concept
User request (13 Dec 2026): "add a sports stadiums as an artist engine … a combo of Bauhaus and Brutalist and architect
blueprints kind of fusion. Analyse all engines and come up with stadium engine". TRIBUNA (Czech / Italian for grandstand)
draws stadiums as architect's plates. All 41 existing engines were reviewed first: APEX draws F1 circuits only (its Stadium
Bowl family is a race track), SECTIONAL is unloaded, MONOLITA / KAPSULA / HORIZA are flat neo-Bauhaus posters with no
architectural drawing, CIRCUITA / TRAKTA are op-art tracks. TRIBUNA is the only engine that draws buildings in true plan,
section and elevation, so it gets its own visual language: flat Bauhaus colour (asymmetric grid, colour field, disc, bars),
Brutalist mass (raw concrete tiers, board-marked texture, flat offset shadows, cantilevers, cores, rakers) and blueprint
drafting (module grid, dash-dot centre lines with axis bubbles, dimension lines, 45° cut hatching, level datums, scale bar,
north point, colour key). No text is drawn.

## Geometry
Each stadium is one geometry: a field shape (rounded rectangle or ellipse, pitch half-length ≈ 1 unit ≈ 52 m), tier bands
`[d0, d1, z0, z1]` (plan offset outward from the field edge plus section heights; upper tiers overhang lower ones), a core,
a roof type and family features. The same geometry drives the plan, the section (each side can differ) and the elevation.

## Families (12)
| Family | id | Archetype |
| --- | --- | --- |
| English Terrace Ground | english-terrace | four separate rectangular stands (deep kop, two-tier main stand), gable roofs, crush barriers, corner floodlight pylons |
| Cantilever Bowl | cantilever-bowl | continuous three-tier concrete bowl, truss roof ring, helical ramp towers (San Siro type) |
| Arch Crown | arch-crown | three-tier bowl with cable roof hung from one giant diagonal arch (Wembley type) |
| Cricket Oval | cricket-oval | elliptical outfield, centre pitch strip, 30-yard ring, sightscreens, segmented pavilions of different heights |
| Diamond Ballpark | diamond-park | fan-shaped field, infield diamond, grandstand wrapped round home plate, asymmetric outfield wall, bleachers, scoreboard, light towers |
| Centre Court | centre-court | compact steep two-tier box round a tennis court, retractable slatted roof |
| Banked Velodrome | velodrome | banked oval track with measurement / sprinters' / stayers' lines, single tier, ribbed saddle roof |
| Olympic Track Stadium | olympic-track | eight-lane 400 m track round a pitch, two-tier bowl, ring of masts with cable roof |
| Retractable Roof | retractable-roof | rounded three-tier bowl with two sliding roof panels on long rails, seeded open fraction |
| Colosseum Ring | colosseum-ring | elliptical amphitheatre: four tiers, dense radial walls, outer wall ring, hypogeum lines, arcade facade, velarium |
| Ice Arena | ice-arena | rink with red / blue lines and face-off circles, steep two-tier box, space-frame roof |
| Horseshoe Stand | horseshoe-stand | U-shaped two-tier bowl open at one end, scoreboard monolith and low end terrace |

## Traits (4)
Family · Palette · Drawing (Plan / Section / Elevation / Composite Sheet; portrait canvases pair a half-section or plan with
the elevation) · Capacity (seeded in the family's real-world range, tiers and drawing scale, e.g. `62,850 Seats · 3 Tiers · 1:1000`).
Ground edition (paper / blueprint / Bauhaus colour ground) follows the palette and seed and is not a trait.

## Verification
`NODE_PATH=<puppeteer-core> node tools/tribuna-check.js --sheet stadium-sheet.png` (headless Chrome): all 42 engines generate
with no page/console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders = 452 renders: 0 unpainted
pixels, 4 traits, exact determinism, every palette colour within distance 10, forcePattern honoured; 4K renders 84–207 ms.
`tools/family-export-check.js` expects 42 engines / 553 families and exports 12 PNGs in 12 palettes for TRIBUNA.
