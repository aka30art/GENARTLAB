# TRIBUNA (`tribuna`): Bauhaus × Brutalist × architect-blueprint sculptural stadium engine (13 Dec 2026)

File: `js/engines/tribuna.js` · Registered id `tribuna`, name `TRIBUNA` · Engine #42 · Original engine, no source file.

## Concept
User request (13 Dec 2026): "add a sports stadiums as an artist engine … a combo of Bauhaus and Brutalist and architect
blueprints kind of fusion". v1 drew architect's plates; v2 became a bird's-eye view with a fan park. v3 (the user: "Make it just
stadiums. Don't be shackled by usual shapes.") removes **all** surroundings (no fan park, plaza, ring road, cars, coaches, rail,
lawns, ponds, trees or walking fans) and drops the usual ovals and bowls: every output is one to three stadiums seen straight down,
each a sculptural, impossible footprint. Same engine id and the same 12 family ids; the family names are new.

Visual language: Bauhaus flat colour (asymmetric colour field, disc and bars behind the stadium), Brutalist mass (flat offset
shadows, solid tier bands) and blueprint drafting (module grid, structural grid with axis bubbles, dimension chains, hatched roofs,
colour key). The only subject is the stadium; the background is colour fields and the blueprint grid.

## Geometry
Each stadium is a centreline strip or a filled pitch region. Seating tiers, concourse gaps, roof canopies, seat rows, vomitories, ribs, masts, cable
lines and pitch markings are exact offset bands of that footprint (round, mitred or bevelled joins; dashes give broken or
offset tier segments). Tier and roof bands vary strongly in thickness, so palette colours come out as big flat bands.

## Families (12)
| Family | id | Footprint |
| --- | --- | --- |
| Spiral Bowl | english-terrace | a pitch strip coiling round itself, tiers following every turn |
| Crescent Stand | cantilever-bowl | moon-shaped pitch, tiers wrapping the horns |
| Star Bowl | arch-crown | star / polygon pitch with mitred tiers, spiky roof |
| Interlocking Rings | cricket-oval | two or three linked ring stadiums, tiers weaving over and under |
| Stepped Ziggurat | diamond-park | stepped rectilinear pitch, tiers stepping out like a ziggurat |
| Lozenge Cauldron | centre-court | lozenge / diamond pitch with sharp crystalline tiers |
| Twisted Ring | velodrome | a wobbling, twisted ring track with ribbed tiers |
| Superellipse Bowl | olympic-track | squircle bowl with a hatched roof canopy and masts |
| Petal Bowl | retractable-roof | flower-shaped bowl, a roof petal per lobe |
| Nested Bowls | colosseum-ring | eccentric stacked bowls, one inside the next |
| Cantilever Shards | ice-arena | broken polygon with offset cantilever shards of tier |
| Amoeba Bowl | horseshoe-stand | asymmetric organic blob with irregular tiers |

## Traits (4)
Family · Palette · Composition (Bleed Close 25% / Full Plate 30% / Twin Cluster 25% / Blueprint Overlay 20%) · Capacity (seeded in
the family's range, with tier count and drawing scale, e.g. `62,850 Seats · 3 Tiers · 1:1000`). The ground edition (paper /
blueprint / Bauhaus colour) follows the palette and seed and is not a trait.

## Verification
`NODE_PATH=<puppeteer-core> node tools/tribuna-check.js --sheet stadium-sheet.png` (headless Chrome): all 42 engines generate
with no page / console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders = 452 renders: 0 unpainted
pixels, 4 traits, exact determinism, every palette colour within distance 10, forcePattern honoured; 4K timing (about 0.1 to 0.45 s).
`tools/family-export-check.js` expects 42 engines / 553 families and exports 12 PNGs in 12 palettes for TRIBUNA.
