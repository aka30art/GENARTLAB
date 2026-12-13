# MONOLITA (`monolita`): museum-gallery neo-Bauhaus monolith poster engine (13 Dec 2026)

File: `js/engines/monolita.js` · Registered id `monolita`, name `MONOLITA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 5 of 8 spun out of KAPSULA's `Monolith Blocks` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA and every other engine are unchanged.

## Concept

Monolith Blocks' flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental brutalist posters:

- heavy monolith slabs snapped to integer pixels, with selectively rounded, pill-end, quarter-round (a lone corner may
  reach the full short side) or chamfered corners;
- razor-uniform channels (1.5–2.4% of the short edge) between neighbouring slabs, tight masonry reveals, and knockout
  reveals where a slab crosses another (lintels over piers, stairs over tiers, counterweights);
- punched oculi, pill slots, window stacks and semicircular / rectangular arch cutouts; fault-sliced, shifted strata;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin; open compositions
  reach a mid-ink sky plate when the palette has at least 3 inks; wide ratios recline stelae and obelisks;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Slab Grid [slab-grid] | A 4–6-module Müller-Brockmann grid split BSP-style (golden 0.382/0.618 cuts preferred) into heavy slabs with uniform channels, one composition corner style (Selective Radii, Pill Ends, Quarter-Rounded, Chamfered) plus square accents, and 1–3 accent slabs with an oculus, pill slot, arch window or nested slab. |
| Stepped Ziggurat [stepped-ziggurat] | 3–6 symmetric or terraced tiers (rounded, chamfered or quarter-round tops, optional masonry reveals) on a full-width plinth, an optional knocked-out central stair, and a crown disc, halo disc or keystone; optional sun disc. |
| Cantilever Towers [cantilever-towers] | 2–4 piers (pill, quarter, chamfer or square tops) bridged by cantilevered lintels with knockout reveals, hanging counterweight blocks, discs or pills under the overhangs, and suspended bay blocks above a plinth. |
| Notched Gates [notched-gates] | 1–3 gateways (U-Gate, L-Gate, nested Portal Frame) with semicircular or rectangular arch cutouts cradling an orb on a pedestal or a pill-topped sentinel slab; attic slabs with oculi or slots on tall ratios. |
| Cutout Stelae [cutout-stelae] | 1–5 standing stelae (reclining on wide ratios), flush or spaced, with round-arch, quarter or chamfer tops, pierced by oculi with offset eyes, pill slots, window stacks or arch windows in contrasting backing inks. |
| Bento Vault [bento-vault] | A bento of rounded blocks (1×1 to 3×1) locked around a curved-corner hero vault holding nested slabs, a concentric disc vault or an orb on a cradle; some blocks carry punched dots, slots or corner quarters. |
| Split Obelisk [split-obelisk] | A single or twin obelisk (pyramidion, round, quarter or chamfered crown; reclining on wide ratios) sliced by 2–5 parallel diagonal, stepped or level faults into colour-blocked strata shifted or drifting sideways, with uniform fault channels. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Massing:** real seeded parameters, e.g. `11 Slabs · 5×7 Module Grid · Hairline Channels · Selective Radii`,
  `5 Tiers · Symmetric · Masonry Reveals · Halo Disc`, `Twin Obelisk · 3 Stepped Faults · 4 Shifted Strata · Pyramidion`.

## Verification (`node tools/monolita-check.js --sheet monolita-sheet.png`, headless Chrome)

- All 37 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–210 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (37 engines, 293 families) passes. The 36 existing
  engines are byte-identical to the reference. "One per family" for MONOLITA exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Skybridge Slab [skybridge-slab], Obelisk Triad [obelisk-triad], Stair Citadel [stair-citadel], Split-Seam Twins [split-seam-twins], Terraced Amphitheatre [terraced-amphitheatre] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.

- Skybridge Slab [skybridge-slab]: 2–3 fenestrated towers (floor bands, window grids or vertical fins) locked together by a heavy skybridge slab with a pill ribbon window and mullions, optionally cantilevered past the outer tower, plus a lower link slab.
- Obelisk Triad [obelisk-triad]: three tapered obelisks (pyramidion, round or stepped crowns) on a stepped plinth before a sun disc, each pierced by an arch, keyhole or twin portal and a column of oculi.
- Stair Citadel [stair-citadel]: 5–13 bastion columns stepping up to an arched keep, quarter-round / chamfered outer shoulders and slit windows, crossed by one or two climbing staircases clipped to the massing.
- Split-Seam Twins [split-seam-twins]: two monoliths split by a razor seam (split arch, mirrored quarters, chamfered shoulders or flat lintel) with inner face bands, mirrored reveals, a luminous pill core bar and a shared keyhole / orb / ring node.
- Terraced Amphitheatre [terraced-amphitheatre]: a plan-view cavea of 9–16 concentric terraces in 2–3 tiers with diazoma walkways, radial stair aisles doubling per tier, an orchestra disc and an arched-niche scaena front.
