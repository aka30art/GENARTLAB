# RONDA (`ronda`): museum-gallery neo-Bauhaus disc poster engine (13 Dec 2026)

File: `js/engines/ronda.js` · Registered id `ronda`, name `RONDA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 2 of 8 spun out of KAPSULA's `Circular Lock` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA and every other engine are unchanged.

## Concept

Circular Lock's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental disc posters:

- every form is exact analytic geometry: discs, eccentric nested Bauhaus eyes tangent at one pole,
  mutually tangent disc clusters solved by circle-circle tangency, exact external-tangent hulls
  (tubes, long cast shadows, extruded flat cylinders), one-sided tangent wedges, concave fillet
  bridges, half-moon / crescent / gibbous slices (circle + half-ellipse terminators, eclipse clips),
  kissing disc grids and corner quarter arcs that kiss the nearest disc exactly;
- joins are either flush (zero gap) or separated by a crisp hairline;
- a monumental poster panel (~86–88% of the short edge, 6–7.2% margins) in a ground-colour margin;
  clusters are fitted to every aspect ratio (seeded candidate search maximises panel coverage), and
  free corners are filled with nested quarter arcs, so wide and tall frames have no empty bands;
- no gradients, no blur, no shadows, no 3D shading, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid
  mid colour, only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Bauhaus Eye [bauhaus-eye] | 1–3 monumental nested eyes (3–6 rings, Pole-Tangent, Offset or Concentric) kissing each other along the long axis, on an optional split field, framed by nested corner quarter arcs that kiss the eyes. |
| Tangent Lock [tangent-lock] | 3–9 exactly mutually tangent discs (each new disc solved tangent to two others) with a ringed / target / eye hero and split-half, quartered, crescent and ringed interiors; flush or hairline. |
| Cast Hull [cast-hull] | 2–5 orbs linked by external-tangent hull tubes, one-sided tangent wedges or concave fillet bridges, with flat long cast shadows (tangent hulls to the panel edge) or extruded flat cylinders. |
| Solar Stack [solar-stack] | A spine along the long axis of graduated tangent discs, bowls, domes and cradles (Ascending, Waisted or Pulse profile) on an optional horizon block, with flank half-discs kissing each element. |
| Lunar Phases [lunar-phases] | Terminator (half-ellipse) or eclipse phase sequences in rows and grids (Checker / Bands / Plain cells, kissing or inset) or a kissing ring of 8–14 moons around a central eclipse. |
| Orbit Cluster [orbit-cluster] | A primary disc with 3–7 stepped satellites, either kissing (chain-tangent to the primary and to each other) or tethered by radial bands / hull tubes; halo bands, tangent rays, corner arcs. |
| Disc Matrix [disc-matrix] | Full-panel grid of kissing discs (quartered, halved, ringed, eccentric-pupil, crescent) in Diagonal Wave, Checker, Row Cadence, Radial or Scatter rhythm, optional 2×2 hero eye. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Geometry:** real seeded parameters, e.g. `5 Tangent Discs · Eccentric Eye Hero · Flush`,
  `2 Twin Eyes · 4-Ring Pole-Tangent · 4 Corner Arcs`, `3 Orbs · Tube/Wedge Links · Long Shadow`,
  `12 Eclipse Phases · 4×3 Kissing Phase Grid · Checker`.

## Verification (`node tools/ronda-check.js --sheet ronda-sheet.png`, headless Chrome)

- All 34 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels,
  4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10),
  forcePattern reflected in the Family trait.
- 4K renders take about 75–200 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (34 engines, 272 families) passes.
  The 33 existing engines are byte-identical to the reference. "One per family" for RONDA exports
  7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Eclipse Dial [eclipse-dial], Ring Braid [ring-braid], Sunburst Wheel [sunburst-wheel], Bullseye Vault [bullseye-vault], Planetary Gears [planetary-gears] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, colour roles via C.pick, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.
