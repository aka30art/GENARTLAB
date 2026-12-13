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
  ribbon colours early, and — since 13 Dec 2026 — strict 100% no-overlap
  packing (the Packed / Layered trait is gone; see below).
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
Packing is always strict **No-Overlap** (13 Dec 2026, user request "make sure
no overlap is in place" — the old *Layered* mode, which deliberately wove two
independently packed layers over each other, is removed). The trait grades the
clean clearance kept between neighbours (clearance ÷ ribbon gauge):
*No-Overlap · Tight* (<0.10, ~26%), *No-Overlap · Balanced* (0.10–0.14, ~50%)
or *No-Overlap · Open* (>0.14, ~24%). Relief (island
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

**Strict no-overlap packing (13 Dec 2026).** Audit of the 12 Dec engine found:
Layered mode overlapped by design (175/175 audited renders); and even Packed
mode, 19 of 161 audited renders had real pixel overlaps and many near misses.
Sources and fixes:
- *Ribbon vs ribbon:* the packer reserved only the bare half-width disc. The
  painted stroke bulges to √(r²+(step/2)²) mid-segment, so neighbours ended up
  closer than the intended gap (9,147 sub-gap pairs in Packed). Every disc now
  reserves that full radius (≥ 1.035 r), plus the visible `clearance` gap.
- *Square end caps (Canyon Switchback):* a square cap reaches √2·r from the
  last path point, far outside the reserved disc. Caps are now 0.25 r long
  (corner 1.031 r, inside the reserved radius); the shadow cap is butt.
- *Sharp bends / self clip:* Canyon Switchback skipped the turn-rate limit, so
  snapped 30° heading jumps folded the inner stroke edge (935 folded vertices)
  and ribbons could clip themselves. All families now cap the turn rate at
  step ÷ 1.2 r (bend radius ≥ 1.2 r; switchback headings are steered at that
  rate instead of kinking), and near path neighbours must not fold back
  (chord ≥ 0.8 × arc) — the old fixed "skip" window hid tight hairpins of thin
  ribbons whose gap exceeds their gauge.
- *Ribbon vs island:* islands collided at their centre radius, but the
  engraved rim stroke reaches 1.0225 R (17,398 ribbon/island pairs closer than
  the bank). Islands now carry a visual radius `rv = 1.0225 R + 0.0006 S` used by
  ribbon collision (rv + bank + ribbon radius), island separation and the
  filament mask.
- *Island vs island:* separation now measured between visual radii (≥ ribbon
  gauge × 2.4 + 2 × bank); never overlapped, now provably clear.
- *Ripples:* bank isobath rings (≤ R + 0.77 bank) and current filaments are
  drawn first, under the ribbons, and stay inside the bank, so they never
  touch a ribbon or an island; the island shadow (≤ 0.0077 S) also stays
  inside the bank (≥ 0.009 S) and every ribbon shadow (0.0024 S) inside the
  gap (≥ 0.0026 S).

Proof (`node tools/alluvion-check.js`, `tools/alluvion-overlap-lib.js`):
exact capsule geometry (ribbon-ribbon, ribbon self, ribbon-island,
island-island clearances, fold and cap tests) on **every** sweep render, plus
an additive-mask **pixel proof** (any pixel painted by two shapes fails) for
8 families × 7 ratios × 3 seeds at 720 px and × 1 at 2048 px:
0 ribbon-ribbon, 0 ribbon-island, 0 island-island, 0 self overlaps and 0
sub-clearance pairs over 222,183 ribbons / 16,652 islands in the 2,044-render
sweep; 0 shared pixels over 168 + 56 forced renders. Narrowest ribbon gap ≥
0.0028 × short edge. `node tools/alluvion-overlap-audit.js` is a quick
per-family audit table; `node tools/alluvion-check.js --overlap-only` runs just
the pixel proof.


Verified (`node tools/alluvion-check.js`, headless Chrome, puppeteer-core
from outside the repo): 26 engines generate through the shell with 0 page /
console errors; 2,044 ALLUVION renders (292 palettes × 7 aspect ratios):
0 failures — 0 unpainted pixels, exactly 4 traits, Packing always
`No-Overlap · Tight/Balanced/Open` (540 / 1,025 / 479), deterministic (second
render byte-identical), all 5 palette colours present in the pixels
(within RGB distance 10) and in `coloursUsed`, 2,044/2,044 unique; 72 forced
renders (8 families × 1:1/16:9/9:16 × 3 palettes) pass the same checks with
the family reflected in trait 1; preview vs 8× size downscaled agree
(mean |Δ| ≤ 10.8/255); 4K renders 9–43 ms (worst 43 ms); the
real "One per family" Batch ZIP for ALLUVION holds 8 PNGs, one per family,
8 distinct palettes. Contact sheet: `node tools/alluvion-sheet.js`.
`tools/family-export-check.js` expects 26 engines.

## 12-family minimum (13 Dec 2026)

Tidal Gyres [gyre], Point Bar Bend [pointbar], Vortex Street [eddy], Artesian Spring [spring]: new base flows (Taylor-Green cells; circular bend about an off-canvas centre; uniform flow + alternating soft-core vortices; spiral-radial outflow) with family-specific island layouts. All rng draws for them happen only inside their own branches, so the 8 original forms are byte-identical; strict no-overlap verified for all 12 forms. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern).
