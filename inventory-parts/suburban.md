# SUBURBAN (`suburban`): flat aerial interchange over a parcelled suburb (16 Dec 2026)

File: `js/engines/suburban.js` · Registered id `suburban`, name `SUBURBAN` · Original engine, no source file.

## Concept
Built from the user's reference image (flat vector top-down motorway interchange: broad pale
sweeping carriageways with dashed lane markings crossing with soft drop shadows over striped
fields, service roads, round trees, warehouse roofs and a pond) plus the user's one-word
direction "Suburban". Original system, visual language only — nothing traced or copied. The
land layer leans suburban: housing plots and rooftops with driveways and gardens, cul-de-sac
loop streets with houses facing the loop, allotments, a sports pitch, small parks with ponds,
warehouse roofs, woodland and striped fields, parcelled by service roads with dashed centre
lines and cropped by the frame. Over it, dual carriageways and slip ramps sweep as broad
filled pale ribbons, layered over/under by level with consistent soft shadows (offset and
softness scale with level), ramps full-width in the same deck fill as the carriageway they join, caps buried
inside it so merges read as one continuous road — nothing ends in mid-air — dashed lane markings and edge lines following the curves, tiny vehicles as accents.
Seeded season (Spring / Summer / Autumn / Winter) shifts tree and parcel tones; a rare Rush
Hour state (~5%) multiplies traffic. Printer's colour key overlaid bottom-right, ±2-level
mono print grain (bounded strips).

Distinct from FLYOVER (civil-engineering plan: barriers, gantries, gores, deck hierarchy read
by level, land as backdrop) and CROSSROADS (flat city street plan: blocks, crosswalks,
signals): here the suburb is co-equal subject with the road, the carriageways are illustration
ribbons with no engineering furniture, and the composition is a cropped aerial picture, not a
plan drawing. APEX is circuits only; TRAKTA is parallel-track op-art.

## Geometry: full canvas, logical connections
Always fills the whole canvas (user rule, 15 Dec 2026): the parcel grid and every carriageway
extend past all four edges at every aspect ratio (1:1, 16:9, 9:16, 4:3, 3:4, 7:5, 5:7).
Uniform scale from the short edge in a seeded rotated frame (cover extents computed from the
rotation), circles true, nothing stretched. Carriageways are sampled centrelines (straights,
cubic beziers, circular arcs, Catmull-Rom through waypoints with tangent phantom points)
stroked at constant width; dual carriageways are exact normal offsets of one centreline.
Merge construction (fixed 16 Dec 2026 after the user's phone screenshots circled pointed
ramp tips): ramps are stroked full-width, single-path, in the same deck fill as every
carriageway, endpoints on the target lane centreline so the round cap is buried inside
it; ramp shadows are single filled ribbons narrowing below deck width with offset fading
to zero at the ends (no dotted segment-joint shadow blobs, no cap outline); edge lines
trim back 0.11 units from merge zones. Same treatment for ring-road spokes, the trumpet
stem and estate cul-de-sac spurs. Five endpoints that genuinely stopped short (Diagonal
Sweep, Dual Carriageway, Spaghetti Corner, River Crossing loop, Estate Loop ramps) were
moved onto their target carriageway/loop. Parcel types are
dealt from a shuffled repeating bag so every render mixes housing, fields and civic parcels;
land bias per family (Estate Loop / Ring Road housing-heavy, Bypass Curve / River Crossing
field-heavy).

Palette roles: lightest colour = carriageway deck, next = soil / service roads (calmed toward
the deck; pure colour kept in field stripes and allotments), two mids = fields and gardens,
darkest = roofs, trees and shadow ink, most saturated = accent vehicles, pond, roofs and
autumn trees. All five colours appear in the artwork itself, not only the key, on muted and
neon/sports palettes alike.

## Families (12)
| Family [id] | Layout |
|---|---|
| Cloverleaf [cloverleaf] | Dual carriageways crossing, four loop ramps enclosing parcel islands |
| Four-Way Stack [four-way-stack] | Crossing duals, four directional flyover ramps, two low ramps |
| Trumpet Junction [trumpet-junction] | Terminating dual T-joining a mainline, loop ramp + two sweeps |
| Turbine [turbine] | Crossing duals, four long sweeping spiral ramps alternating level |
| Braided Weave [braided-weave] | Two wavy parallel duals, three weaving ramps, local road bridge over |
| Diagonal Sweep [diagonal-sweep] | Reference-like diagonal motorway bundle, parcels dominant one side |
| Ring Road [ring-road] | Ring carriageway + inner distributor ring, four radial dual spurs |
| Dual Carriageway [dual-carriageway] | S-curve dual, two local bridges over, slip roads between |
| Bypass Curve [bypass-curve] | Great arc dual over a chord local road, slips landing on the arc |
| Spaghetti Corner [spaghetti-corner] | Dense multi-level ribbon tangle over one corner of suburb |
| River Crossing [river-crossing] | Accent river ribbon under a bridge dual, junction on the far bank |
| Estate Loop [estate-loop] | Motorway along one edge, distributor loop, cul-de-sac spurs with turning bulbs |

## Traits (4)
Family · Palette · Season (Spring / Summer / Autumn / Winter, rare `· Rush Hour`) · Suburb
(real counted homes, trees and vehicles drawn, e.g. `95 Homes · 305 Trees · 15 Vehicles`).

## Verification
`tools/suburban-check.js` (headless Chrome, real page): 49 engines / 637 families / 18 sets /
428 palettes, 0 page errors, all 49 engines generate through the shell; SUBURBAN 504 matrix
renders (12 families × 3 palettes — A30 OG, A30 VIB, NHL — × 7 ratios × 2 seeds) painted,
deterministic, seeds differ, all 5 colours in pixels, exactly 4 traits, forcePattern honoured,
edge coverage (non-modal % in outer 2% band) worst 17.7% / median min-edge 68.8% against the
4% pass line; 1,000-seed distribution family min/max 73/102, seasons spread with Rush Hour
~3.6% of the sample; 4K timing 235–490 ms; dedupe simulation 1,000,000 specs / 0 duplicates.
Contact sheet (12 families + FLYOVER/CROSSROADS/APEX/TRAKTA comparison row) and single renders
read visually against the reference: same flat aerial read, ramps connect, shadows
consistent, distinct from the transport engines. `node --check` clean; seeded rng only, no
`Math.random`; bounded ops, no offscreens, no full-frame ImageData. Not pushed at time of
writing — push needs the user's explicit go-ahead.
