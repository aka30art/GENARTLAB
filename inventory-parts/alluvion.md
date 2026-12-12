# ALLUVION (`alluvion`) — VIRELITH × RIBBONCURRENT hybrid (12 Dec 2026)
Module `js/engines/alluvion.js`, id `alluvion`, display name "ALLUVION"
(alluvion: land formed by flowing water). A new engine fusing the two
parents at the structural core, not as an overlay:

- **VIRELITH** gives the hydrology and the land: a downstream current shaped
  per family (braided / meandering / delta / canyon / confluence…), engraved
  tree/land islands with nested canopy rings, spokes and leaf marks, bank
  isobath halos around every island, hairline engraved current filaments on
  the ground and editorial corner registration ticks.
- **RIBBONCURRENT** gives the matter of the water: thick, flat,
  colour-chunked ribbons in four width tiers (hero, main, thin, hairline),
  disc-chain spatial-hash packing, the colour bag that guarantees all four
  ribbon colours early, and the **Packed / Layered** trait.
- **Fusion:** the field is ideal potential flow past every island (uniform
  flow + R²/r² doublet terms in the local current frame, faded smoothly
  beyond 2.5 R), so streamlines genuinely part around and hug the islands;
  the islands sit inside the ribbon packer's collision test, so ribbons stop
  at a bank, part, and wrap instead of crossing land; one light direction
  gives ribbons a short carved shadow and the raised islands a longer one
  falling over the current.

| Family | id | Current (base flow) | Islands |
|---|---|---|---|
| Braided Channel | `braided` | low-amplitude interleaved sinusoidal drift along the long axis | many small bars (~9 per short-edge square) |
| Meander Belt | `meander` | slope-of-a-sine field: every streamline is a parallel copy of one meander | point-bar islands on the inner bends |
| Delta Fan | `delta` | distributaries radiating from an apex upstream of the frame | islands grow in size and number downstream |
| Canyon Switchback | `switchback` | strong sinusoid, final angle quantised to 30°/22.5° steps (angular canyon walls; square ribbon ends) | a few buttes, wrapped in faceted bends |
| Archipelago | `archipelago` | RIBBONCURRENT's layered sin/cos drift, tilted | scattered large and small isles |
| Maelstrom | `maelstrom` | spiral vortex around a central island | one big central island + satellites |
| Confluence | `confluence` | two tributaries converging (tanh cross-flow fading downstream) into one current | a spit island where they meet + downstream bars |
| Still Lagoon | `lagoon` | near-straight long currents | 3–6 monumental islands, broad potential-flow wrap |

Traits (4): **Family · Palette · Packing · Relief**.
Packing: *Packed* (~50%, one collision-free hash for all four tiers — ribbons
never cross) or *Layered* (~50%, a thin/hairline layer and a hero/main layer
packed independently, so they weave over each other). Relief (island
treatment, plus the island count, e.g. `Terraced · 7 isles`): *Engraved*
(VIRELITH canopy engraving), *Terraced* (stepped topographic plateaus shifted
toward the light, each step with its own shadow) or *Coiled* (the island is
a RIBBONCURRENT ribbon coiled into concentric colour-chunked rings).
Scale (Fine / Chunky / Monumental ribbon width) is seeded but not a trait;
Braided Channel and Delta Fan never use Monumental.

Palette: ground by RIBBONCURRENT's luminance rule (darkest if genuinely dark,
else lightest paper); the other four colours drive ribbons (bag), islands
(shuffled deck), filaments and halos; shadow = darkest colour at low alpha.
Everything is in units of the short edge, the ground is filled opaque, ribbons
run off every edge, seeded rng only.

Verified (`node tools/alluvion-check.js`, headless Chrome, puppeteer-core
from outside the repo): 25 engines generate through the shell with 0 page /
console errors; 2,044 ALLUVION renders (292 palettes × 7 aspect ratios):
0 failures — 0 unpainted pixels, exactly 4 traits, deterministic (second
render byte-identical), all 5 palette colours present in the pixels
(within RGB distance 10) and in `coloursUsed`, 2,044/2,044 unique; 72 forced
renders (8 families × 1:1/16:9/9:16 × 3 palettes) pass the same checks with
the family reflected in trait 1; preview vs 8× size downscaled agree
(mean |Δ| ≤ 10.1/255); 4K renders 117–184 ms including pixel readback; the
real "One per family" Batch ZIP for ALLUVION holds 8 PNGs, one per family,
8 distinct palettes. Contact sheet: `node tools/alluvion-sheet.js`.
`tools/family-export-check.js` now expects 25 engines.
