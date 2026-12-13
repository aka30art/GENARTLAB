# SERPENTA (`serpenta`): museum-gallery neo-Bauhaus serpent poster engine (13 Dec 2026)

File: `js/engines/serpenta.js` · Registered id `serpenta`, name `SERPENTA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 3 of 8 spun out of KAPSULA's `Serpent Chain` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA and every other engine are unchanged.

## Concept

Serpent Chain's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental serpent posters:

- every serpent is an exact centreline of straight segments and circular arcs (turtle-built paths, 90°/180°
  grid bends with radius = half a cell, and arc-and-straight waves whose arc radius and straight length are
  solved analytically so the wave fills the panel on every aspect ratio), stroked as a rounded tube;
- colour-blocked segments (bend-blocked, run-blocked, split bends, banded and 2-3-ink cadences), tangent inset
  discs (diameter = tube width), split-half beads, concave-fillet waist joints (fillet circles tangent to the
  bead and to the tube wall), fused metaball disc chains (concave fillet bridges externally tangent to both
  discs, as in KAPSULA), Bauhaus eye heads (pole-tangent iris and pupil), ring / disc / bar / split-disc caps;
- strict alternating over/under crossings with ground-colour knockout gaps (Twin Serpents);
- a monumental poster panel (~86–88% of the short edge, 6–7.2% margins) in a ground-colour margin;
  grids, waves, lanes and coils are sized from the panel so there are no empty bands;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Metaball Spine [metaball-spine] | Graduated discs (Tapered, Pulse or Swell profile) fused by exact concave fillet bridges along a solved wave or a 2–3-lane hairpin spine; mono, colour-blocked or ringed discs with inset spine discs and an eye head. |
| Fillet Ribbon [fillet-ribbon] | A bold tube along a coarse-grid self-avoiding walk with exact 90°/180° bends, bend-blocked / run-blocked / split-bend colour, joint studs, ring tail and eye head. |
| Coil Labyrinth [coil-labyrinth] | A tight continuous tube filling a 5–8-cell-short grid as hairpins, a comb, a concentric rectangular spiral or a labyrinth walk, with a 2–3-ink rhythmic cadence and spine studs. |
| Twin Serpents [twin-serpents] | Two mirrored arc-and-straight waves that bleed off opposite edges and cross 2+ times with strict alternating over/under knockout gaps; arc-, straight-blocked or banded, opposed eye heads. |
| Pearl Conduit [pearl-conduit] | A wave or meander tube carrying a cadence of tangent inset discs, split-half beads, ringed beads and concave-fillet waist joints (always at least one waist kind). |
| Zigzag Conduit [zigzag-conduit] | 1–3 parallel lanes of 45°/60° diagonal zigzags or square meanders with exact arc corners, alternating colour-blocked straightaways, optional corner blocks and bar / disc / eye / split-disc end caps. |
| Portal Coil [portal-coil] | 2–4 concentric ouroboros rings (head chasing tail, staggered, alternating direction) or a rounded spiral coil, around a pole-tangent Bauhaus eye or nested pill sanctuary. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Spine:** real seeded parameters, e.g. `9-Node Fillet Spine · Wave · Tapered Color-Blocked · Eye Head`,
  `2 Serpents · 3 Over/Under Crossings · Arc-Blocked · Opposed Eyes`, `7 Pearls · Inset/Waist/Split Cadence · Wave Conduit`.

## Verification (`node tools/serpenta-check.js --sheet serpenta-sheet.png`, headless Chrome)

- All 35 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–215 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (35 engines, 279 families) passes. The 34 existing
  engines are byte-identical to the reference. "One per family" for SERPENTA exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Coiled Spiral [coiled-spiral], Figure-8 Braid [figure-eight-braid], Hilbert Labyrinth [hilbert-labyrinth], Mirror S-Totem [mirror-s-totem], Celtic Loop Knot [celtic-loop-knot] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, colour roles via C.pick, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.
