# CATENA (`catena`): museum-gallery suspended-chain poster engine (13 Dec 2026)

File: `js/engines/catena.js` · Registered id `catena`, name `CATENA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 3 of 3 spun out of TRAKTA's `United Chains` family at the
user's request (with the direction "chain links hanging in the air, bending, twisting").
TRAKTA, CIRCUITA and WEFT are unchanged.

## Concept

Chains hanging, draping, swaying, coiling and twisting in mid-air, in pure flat high-contrast ink:

- every link is a rigid exact stadium or ring, placed by chord along a smooth centreline
  (pendulum sway, catenary swags, S-bends, undulating closed loops, gravity-curled tails,
  draped lattices);
- links strictly alternate face-on (wide) and edge-turned (narrow), with a progressive twist that
  modulates widths and foreshortens lengths along the chain, like real metal turning in the air;
- each link is 5–11 crisp parallel lines (Mono, Edge Accent or Split lanes);
- every linked pair crosses at exactly two points and strictly alternates over / under: the
  narrow link passes over on one side and under on the other, each over-pass redrawn on a
  ground-colour knockout halo, so every link threads through the next;
- the geometry is audited (linked pairs cross exactly twice, nothing else touches, crossing
  angle ≥ ~29°, crossings ≥ 1.75 band widths apart, no near misses) and re-seeded with calmer
  motion when a layout fails;
- colour cadences: Alternating, Stepped (palette progression), Clasp (jewel accent links every
  3–5 links), Mono-Ink; hub and pendant rings in the jewel accent;
- no gradients, no blur, no shadows, no text. 6–7% poster margins at all 7 aspect ratios.

- **Ground:** `Paper Chain` (lightest colour), `Obsidian Chain` (darkest), `Chroma Chain`
  (most vivid mid colour, only when at least 2 contrasting inks exist). About 34 / 30 / 36 when
  Chroma is possible, otherwise 56 / 44.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Vertical Pendant [vertical-pendant] | Suspended chain hanging from above the frame with pendulum sway, link-to-link twist and a jewel pendant ring; optional twin flanking chains. On wide frames: a floating S-wave chain or a catenary swag with a central hub and hanging pendant drop. |
| Chain Curtain [chain-curtain] | 3–6 suspended chains swaying in a travelling wind phase with alternating link proportions and staggered pendant ends, or 2–4 stacked catenary swags on wide frames. |
| Closed Collar [closed-collar] | Undulating closed necklace of 10–18 links (ellipse / superellipse with lobed wobble) twisting around its circuit, with an optional jewel clasp ring and inner pendant drop. |
| Chain Mesh [chain-mesh] | Draped chainmail: node rings joined by edge links on a gently waving, sagging lattice (Grid, 45° Diagonal or Cascade with staggered rungs), edge to edge. |
| Diagonal Tether [diagonal-tether] | One monumental S-bend chain whipping corner to corner, or an X-tether of four sweeping pinwheel arms locked into a central jewel hub ring. |
| Trefoil Clasp [trefoil-clasp] | 3–6 oversized interlocked rings (or radial stadium links) around a shared focus (trefoil, quatrefoil, rosette) with dangling gravity-curled chain tails and pendants. |
| Branching Links [branching-links] | Central master hub ring with 3–5 bending chains drifting outward in pinwheel or mirrored symmetry; Fork mode adds sub-hub rings where each arm splits in two. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Chain` / `Obsidian Chain` / `Chroma Chain`)
- **Links:** real seeded parameters, e.g. `7-Line · 14 Links · Alternating Cadence`
  (lines per link · links visible in the panel · colour cadence).

## Verification (`node tools/catena-check.js --sheet catena-sheet.png`, headless Chrome)

- All 32 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 95–250 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (32 engines, 258 families) passes.
  The 31 existing engines are byte-identical to the reference. "One per family" for CATENA exports
  7 PNGs = 7 families in 7 palettes.

### 12-family minimum upgrade — batch 4 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Twin Helix [twin-helix] — paired chains hanging and twisting down in counter-phase sway, jewel rings at the ends
- Chandelier Festoon [chandelier-festoon] — nested catenary swags in 2–3 tiers per span, hung from off-canvas anchors
- Whip Cascade [whip-cascade] — one long chain cracking through an S-whip into a curled coil tail ending in a jewel ring
- Anchor Drape [anchor-drape] — 2–3 nested catenaries of rising gauge (heavier links lower) from two offset anchors
- Vortex Spiral [vortex-spiral] — 2–4 chains swirling inward along logarithmic spiral arms, each ending in a jewel ring

The 7 original families are unchanged and byte-identical when forced.
