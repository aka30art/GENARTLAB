# TRIBUNA (`tribuna`): Bauhaus × Brutalist × architect-blueprint stadium engine, one real-inspired stadium centred (13 Dec 2026)

File: `js/engines/tribuna.js` · Registered id `tribuna`, name `TRIBUNA` · Engine #42 · Original engine, no source file.

## Concept
User request (13 Dec 2026): "add a sports stadiums as an artist engine … a combo of Bauhaus and Brutalist and architect
blueprints kind of fusion". v1 drew architect's plates; v2 became a bird's-eye view with a fan park; v3 removed all surroundings
and used sculptural footprints. v4 follows two further notes from the user: **"Always only one stadium centered in the middle"**
and **"Inspiration should come out of real build stadiums"**. Every output is now exactly **one** whole stadium, seen straight
down, never cropped, with its bounding-box centre on the canvas centre, scaled to fill the canvas generously with a margin at
all 7 ratios. Its form is based on a real, built stadium with a distinctive aerial footprint or roof. Same engine id and the
same 12 family ids; the family names follow the real archetypes.

Visual language: Bauhaus flat colour (asymmetric colour field, disc and bars behind the stadium), Brutalist mass (flat offset
shadows, solid tier bands) and blueprint drafting (module grid, structural grid with axis bubbles, dimension chains, hatched
roofs, colour key). The background is colour fields, the blueprint grid or board-marked concrete; there is no scenery.

## Geometry
Each stadium is a filled pitch region (or, for the quarry stands, a pitch with two separate stands). Seating tiers, concourse
gaps, roof canopies, seat rows, ribs and pitch markings are exact offset bands of that footprint (round or mitred joins; dashes
open the bowl of the tent canopy). Family features (arch, lattice, cushions, ridge, saddle seams, tent membranes, petals, dome
ridge, wavy canopy, spiral towers) are drawn on top in the stadium's own coordinates. Tier and roof bands vary strongly in
thickness, so palette colours come out as big flat bands.

## Families (12) and the real stadiums behind them
| Family | id | Real inspiration | Aerial form |
| --- | --- | --- | --- |
| Quarry Stands | english-terrace | Estádio Municipal de Braga (Eduardo Souto de Moura) | rectangular pitch with two facing stands only, open ends, a cut rock face behind one stand |
| Helix Towers | cantilever-bowl | San Siro (Stadio Giuseppe Meazza), Milan | rounded-rectangle bowl with roof beams and four corner spiral ramp towers |
| Arch Crown | arch-crown | Wembley Stadium, London | elliptical bowl with a ring roof and one giant lattice arch leaning over it |
| Woven Nest | cricket-oval | Beijing National Stadium ("Bird's Nest") | elliptical bowl wrapped in an interwoven steel lattice |
| Cushion Skin | diamond-park | Allianz Arena, Munich | elliptical shell clad in rows of lozenge ETFE cushions |
| Sail Shell | centre-court | Al Janoub Stadium, Al Wakrah (Zaha Hadid Architects) | pointed dhow-hull shell with a central ridge and pleats |
| Saddle Velodrome | velodrome | London 2012 Velodrome | banked oval track under a saddle roof with curved seams |
| Tent Canopy | olympic-track | Olympiastadion, Munich (Behnisch & Frei Otto) | open bowl under acrylic tent membranes hung from masts on one side |
| Petal Aperture | retractable-roof | Mercedes-Benz Stadium, Atlanta | eight-petal pinwheel roof with a central aperture |
| Ring Canopy | colosseum-ring | Maracanã, Rio de Janeiro | oval bowl under a flat ring roof with radial cables |
| Silver Dome | ice-arena | Sapporo Dome | domed shell with panel seams and a curved ridge, rink inside |
| Canopy Cloud | horseshoe-stand | SoFi Stadium, Inglewood | vast translucent canopy with a wavy rim and an oculus over an oval bowl |

## Traits (4)
Family · Palette · Composition (Full Plate 28% / Blueprint Overlay 24% / Bauhaus Field 24% / Concrete Ground 24%) · Capacity (seeded
in the family's range, with tier count and drawing scale, e.g. `62,850 Seats · 3 Tiers · 1:1000`). All four compositions keep the
single centred stadium; they only change the drafting overlay or the background. The ground edition (paper / blueprint / Bauhaus
colour) follows the palette and seed and is not a trait. The stadium may be rotated, but stays centred and whole.

## Verification
`NODE_PATH=<puppeteer-core> node tools/tribuna-check.js --sheet stadium-sheet.png` (headless Chrome): all 42 engines generate
with no page / console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders = 452 renders: 0 unpainted
pixels, 4 traits, exact determinism, every palette colour within distance 10, forcePattern honoured; every render reports exactly
one stadium whose bounding-box centre is within 1% of the canvas centre and which is not clipped by the canvas or the title band;
4K timing (about 0.1 to 0.25 s).
`tools/family-export-check.js` expects 42 engines / 553 families and exports 12 PNGs in 12 palettes for TRIBUNA.
