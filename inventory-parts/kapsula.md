# KAPSULA (`kapsula`): neo-Bauhaus modular poster engine (13 Dec 2026)

File: `js/engines/kapsula.js` · Registered id `kapsula`, name `KAPSULA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 1 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Bauhaus Neue, Vívido, Bene, Circular, Tubes, Juggle,
Bauhaus Eye, Rhythm, 099, Serpent, Arial, Pixel Life, Perspektiva,
Woodland, Trees). It uses their principles and visual language only.
No artwork, name or trade dress is copied.

## Concept

KAPSULA renders flat-colour screenprints. Every form is exact geometry,
drawn as crisp Canvas 2D vector fills with no gradients or soft shadows:

- pills and capsules with true circular end-caps;
- discs in exact tangency;
- external-tangent hulls, used for cast-shadow wedges and extruded cylinders;
- concave fillet bridges, where a fillet circle is externally tangent to both discs;
- quarter-circle spandrels;
- rounded-corner monoliths separated by uniform hairline channels.

The composition is a monumental panel, inset 7–8.5% of the short edge in a
poster margin of the ground colour. The module families snap it to an
integer-pixel square grid, so tiles lock with no seams. A printer's
registration key sits in the bottom margin: a hairline rule plus tiny discs
in every ink of the palette. A fine mono print grain (±2 levels, a
256² tile) finishes the print, so every palette colour stays present in the
pixels at distance ≤ 10.

- **Ground:** Paper Plate is the lightest palette colour (62%). Obsidian is
  the darkest (38%).
- **Inks:** the remaining colours, assigned by a contrast-aware picker that
  favours the least-used ink, so whole palettes appear naturally (this
  includes the 14-colour sets).

## Families (8, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Capsule Totem [capsule-totem] | Vívido / Bene / Bauhaus Eye | 2×n or 3×n module grid, locked tight. 1–2 two-module pills with exact tangent end-cap discs and windows. Tiles: arch + disc, disc pair with a one-sided tangent shadow wedge, stripe bars, corner quarter + counter disc, edge half-discs, eccentric Bauhaus eye. |
| Circular Lock [circular-lock] | Circular / Bauhaus Neue / Tubes | 2–3 lobe deepest-ink housing joined by exact concave fillet bridges (3 lobes on a diagonal in squarish frames). Cradled eccentric discs, rings, split half-discs, pill-window cutouts, neck mini-discs. Optional 3-stripe colour bar entering from an edge. Split backdrop. |
| Serpent Chain [serpent-chain] | Serpent / Arial | Thick round-capped ribbon with exact quarter-turn elbows (radius = half module). Either a boustrophedon snake bleeding off the edges or a long self-avoiding meander (Warnsdorff). A two-colour joint disc with a core on every bend. Or 2–3 interlocked O / U rings with an over-under crossing. |
| Spandrel Dance [spandrel-dance] | Juggle / Rhythm | 3–4 module grid of quarter discs, concave spandrels, half-discs, twin quarters and discs. Orientation and motif follow a seeded sine field (the choreographic wave). Counter-discs on seams, plus one 2×2 focal accent disc. |
| Monolith Blocks [monolith-blocks] | 099 | Greedy packing of 1×1 to 3×1 spans, with corner radius = half module and per-corner styles. Hairline ground channels. 1–2 disc or pill cutouts in the largest blocks. |
| Perspektiva Grid [perspektiva-grid] | Perspektiva | 3–4 module grid of 3–5 telescoping cylinders. Each layer is the tangent hull of its base and top discs, shifted toward a seeded focal point. Layers step through the palette to a dark core. Optional checker. |
| Tromino Mosaic [tromino-mosaic] | Pixel Life / Vibes | Greedy L-tromino tiling with domino fill and hairline channels. Leftover cells become negative-space disc cutouts. Elbow discs. 30% of renders use the Vibes split-band variant instead: rows of capsule-ended multi-colour bars. |
| Horizon Totem [horizon-totem] | Woodland / Trees / Ballen | Sky panel, monumental sun disc, a two-tone diagonal mountain / prism wedge, an arched counterweight tower, and 3–5 rows of sharp triangles growing geometrically from the horizon to the foreground. |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Plate` / `Obsidian`
- **Structure:** real seeded parameters, e.g. `3×2 Grid · Tight`,
  `2-Lobe Housing · Stripe Bar`, `24-Step Meander · 11 Joints`,
  `4×3 Grid · 4-Layer · Upper-Left Focus`, `6×4 Modules · 10 Blocks`,
  `5 Tree Rows · Setting Sun`.

## Verification (`node tools/kapsula-check.js --sheet kapsula-sheet.png`, headless Chrome)

- All 27 engines generate through the shell with 0 page or console errors.
- 8 families × 7 aspect ratios × 3 palettes + 200 random renders (368 in
  total) passed every check:
  - 0 unpainted pixels;
  - 4 traits, with a valid Ground value;
  - exact determinism (byte-identical re-render);
  - every palette colour present in pixels at distance ≤ 10;
  - forcePattern reflected in the Family trait.
- 4K renders take 75–230 ms.
- `node tools/family-export-check.js` (now 27 engines, 222 families) also
  passes. "One per family" for KAPSULA exports 8 PNGs = 8 families, each in
  a different palette.

## 12-family minimum (13 Dec 2026)

Aperture Targets [aperture-targets], Diagonal Weave [diagonal-weave], Ziggurat Steps [ziggurat-steps], Rainbow Arches [rainbow-arches] — flat vector fills only (no gradients, blur, shadows or text), poster panel inset 7-8.5% of the short edge, colour roles via C.pick, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern).
