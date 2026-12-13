# TOTEMA (`totema`): museum-gallery neo-Bauhaus capsule-totem poster engine (13 Dec 2026)

File: `js/engines/totema.js` · Registered id `totema`, name `TOTEMA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 1 of 8 spun out of KAPSULA's `Capsule Totem` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA and every other engine are unchanged.

## Concept

Capsule Totem's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental totems:

- every form is exact vector geometry: pills and capsules with true circular end-caps, discs in
  exact tangency (disc pairs, tangent disc chains, discs resting on arches), half-pill arches,
  domes and bowls, U-shaped horseshoes with cradled discs, nested concentric capsules;
- modules are stacked on integer-pixel heights that sum exactly to the column, either
  flush-locked (Flush Tangency) or separated by razor hairline gutters (Hairline Gutters);
- a monumental poster panel (~85–88% of the short edge, 6–7.2% margins) in a ground-colour
  margin; vertical totems stretch on portrait frames, and wide frames get satellite columns,
  reclining totems, multi-column choirs, aqueduct stacks or horizontal capsules;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid
  mid colour, only when at least 2 contrasting inks exist). About 34 / 30 / 36 when Chroma is
  possible, otherwise 58 / 42.
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Stacked Spire [stacked-spire] | One monumental central totem of stacked pills, discs, eyes, split discs, domes, cradles, arches and horseshoes, with mirrored satellite totems or edge half-discs; on wide frames sometimes a reclining totem carrying 1–3 standing totems. |
| Twin Columns [twin-columns] | 2–4 capsule totems in Mirror, Inverse (upside-down) or Echo call-and-response, linked by full-width bridging pills with rivet discs and tangent disc chains in the channels. |
| Split Capsule [split-capsule] | 1–4 giant capsule monoliths (straight or staggered, vertical or horizontal) sliced into flat bands, 45° diagonal splits or split end-caps, with inset Bauhaus eye discs. |
| Arch & Pill [arch-and-pill] | Aqueduct of arch stacks (arches, horseshoes, cradled discs, domes, bowls, pills) with a skyline profile, or a nested Grand Arch with a tangent column resting on it or flanking stacks. |
| Nested Chamber [nested-chamber] | 1–3 Russian-doll capsule frames (Concentric, Base-Tangent or Crown-Tangent) of 3–6 levels around a core of tangent orbs, stepped pills or a split nucleus with floating orbs. |
| Cantilever Stack [cantilever-stack] | 4–7 pills, slabs and discs cantilevered alternately left and right over a grounded base pill, hairline joints, crowned by a disc or dome; two stacks on wide frames. |
| Totem Choir [totem-choir] | 4–7 slender arch or capsule pipes on a plinth (Organ, Ascending, Cadence or Cascade profile) with hairline slots, window discs and tangent cap discs. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Structure:** real seeded parameters, e.g. `5-Tier · Flush Tangency · Split Cap`,
  `Twin Columns · 1 Bridge · Inverse Response`, `6-Level · Base-Tangent · Orb Chain`,
  `7 Pipes · Organ Profile · 10 Slots`.

## Verification (`node tools/totema-check.js --sheet totema-sheet.png`, headless Chrome)

- All 33 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 85–250 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (33 engines, 265 families) passes.
  The 32 existing engines are byte-identical to the reference. "One per family" for TOTEMA exports
  7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Totem Bridge [totem-bridge], Mirror Gates [mirror-gates], Pagoda Totem [pagoda-totem], Articulated Totem [articulated-totem], Totem Shrine [totem-shrine] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, colour roles via C.pick, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.
