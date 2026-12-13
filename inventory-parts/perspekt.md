# PERSPEKT (`perspekt`): museum-gallery neo-Bauhaus optical perspective poster engine (13 Dec 2026)

File: `js/engines/perspekt.js` · Registered id `perspekt`, name `PERSPEKT` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Standalone engine 6 of 8 spun out of KAPSULA's `Perspektiva Grid` family at the user's request
("each family in KAPSULA has to become own engine"). KAPSULA, TOTEMA, RONDA, SERPENTA, SPANDRA, MONOLITA and every other engine are unchanged.

## Concept

Perspektiva Grid's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental optical-depth posters
(Czech Posterlad *Perspektiva* prints, Vasarely / Albers flat spatial illusions, Swiss exhibition posters):

- exact one-point projective, oblique and isometric / dimetric vector geometry: foreshortened trapezoid bays, checker
  cells, radial stripe wedges, 3-face extruded blocks, treads / risers, telescoping frames and portal reveals;
- every face (top / left / right / floor / wall / sky) is one hard-edged flat palette ink, painted back to front;
- every polygon carries a 1px same-colour edge seal, so adjacent quads never show an anti-aliasing crack;
- a monumental poster panel (~85–88% of the short edge, 6–7.5% margins) in a ground-colour margin; open compositions
  may use a mid-ink sky plate when the palette has at least 3 inks;
- no gradients, no blur, no shadows, no fog, no text.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour,
  only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Vanishing Corridor [vanishing-corridor] | One-point hallway of 6–11 perspective-spaced bays (floor / ceiling / left / right faces in distinct inks; Alternating Bays, Ribbed Frames or Stepped Ramp) converging on a centred or off-centre back aperture holding a sun, monolith door or nested aperture. |
| Iso Slabs [iso-slabs] | Isometric 30° or dimetric 2:1 extruded 3-face columns: an open field or a cropped monumental plinth under a sky with sun disc, with terraces, ziggurats, stair blocks or pyramid fields and optional level banding on the tops. |
| Stairwell Fold [stairwell-fold] | 1–3 oblique flights of 7–12 steps (treads, risers and profile face in separate inks, optional banded treads) folding back and forth across the poster, with a floating orb, twin orbs or a landing arch on the wall. |
| Ribbon Tunnel [ribbon-tunnel] | 9–15 rectangular, octagonal or arched frames telescoping to a centred or off-centre focal eye: faceted (per-edge inks), banded or rim-and-facet, with optional twist. |
| Perspective Check [perspective-check] | Foreshortened checker planes: floor-and-sky horizon, floor-and-ceiling chasm, or a polar spiral warp; anchored by a sun disc, halo sun or projected monolith; a solid horizon strip replaces sub-pixel cells. |
| Portal Frames [portal-frames] | 4–8 portal slabs with rectangular, arched, round or mixed apertures marching back in one-point or oblique perspective, each with inner reveal jambs / soffits, outer thickness faces and a shifted front ink, over a plain or banded floor. |
| Horizon Runway [horizon-runway] | Low or high horizon: 16–28 converging radial stripes crossed by exponentially spaced (optionally woven) cross-bands, sweeping up to a slit rising sun or twin monoliths, with plain sky, halo rings or sky bands. |

## Traits

- **Family**, **Palette**, **Ground** (`Paper Plate` / `Obsidian` / `Chroma Plate`)
- **Projection:** real seeded parameters, e.g. `1-Point · 9 Bays · Off-Centre Aperture · Ribbed Frames · Sun Aperture`,
  `Isometric 30° · Open Field · Ziggurats · 6 Levels`, `Low Horizon · 20 Radial Stripes · 11 Woven Cross-Bands · Rising Sun`.

## Verification (`node tools/perspekt-check.js --sheet perspekt-sheet.png`, headless Chrome)

- All 38 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a
  valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 80–220 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (38 engines, 300 families) passes. The 37 existing
  engines are byte-identical to the reference. "One per family" for PERSPEKT exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Penrose Tribar [penrose-tribar], Stepwell Pit [stepwell-pit], Two-Point Facade [two-point-facade], Cube Cluster [cube-cluster], Spiral Stairwell [spiral-stairwell] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.

- Penrose Tribar [penrose-tribar]: an isometric Penrose / Reutersvärd impossible triangle of 3–6-cube arms (solid, separated cubes or banded arms) with the cyclic overlap closed by a clipped repaint; twin inverted tribars on wide frames.
- Stepwell Pit [stepwell-pit]: a top-down one-point descent into a square stepwell: alternating treads, four consistently lit riser walls, zigzag flight teeth and a ripple, moon or lotus pool.
- Two-Point Facade [two-point-facade]: a building corner in true two-point perspective (low or high eye level) with louvre bands and soffits converging on twin vanishing points, foreshortened mullions, parapet and corner edge.
- Cube Cluster [cube-cluster]: a floating isometric polycube sculpture grown in a 3³–5³ lattice with hidden-face culling, flat, checker or inset-tile faces, optional floor plate and twin clusters on wide frames.
- Spiral Stairwell [spiral-stairwell]: looking down a helical stair: log-spiral treads (10–16 per turn) with nosings, a spiral handrail, optional balusters and a deep concentric eye.
