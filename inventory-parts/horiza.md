# HORIZA (`horiza`)

Museum-gallery neo-Bauhaus geometric-landscape poster engine. Standalone engine 8 of 8 spun out of KAPSULA's `Horizon Totem` family (13 Dec 2026, user request). KAPSULA and every other engine are unchanged. Milestone engine #40.

File: `js/engines/horiza.js` · id `horiza` · name `HORIZA` · `supportsExternalPalette: true`.

## Concept

Horizon Totem's flat-colour neo-Bauhaus / Posterlad screenprint DNA elevated into monumental landscape posters (Czech Posterlad *Woodland* / *Trees* / *Horizon* editions, mid-century Japanese / Swiss minimalist landscape prints): an integer-exact horizon split between sky and earth / water, flat sky bands, sun and moon discs sliced cleanly by the horizon, rounded-cap pines, pill-topped monoliths, scalloped dunes, arch shrines, viaducts and stepped pill-stripe reflections. Pure flat crisp vector fills — no gradients, blur, drop shadows, fog or text. A monumental poster panel (~85–88% of the short edge) sits in a ground-colour margin and every composition fills the whole panel in all 7 aspect ratios.

- **Ground:** `Paper Plate` (lightest colour), `Obsidian` (darkest), `Chroma Plate` (most vivid mid colour, only when at least 2 contrasting inks exist).
- **Printer's colour key:** tiny discs of every ink plus a hairline rule in the bottom margin (every palette colour present).
- **Grain:** ±2-level mono print grain.

## Families

| Family [forcePattern id] | Description |
|---|---|
| Solar Horizon [solar-horizon] | Integer-exact horizon split, a monumental sun / moon disc rising, setting or hanging high (solid, horizontally sliced, ringed, crescent or halo moon), 2–4 earth strata thickening toward the viewer, an optional distant dome hill and one (or, on wide formats, two) grounded geometric totem stacks of blocks, discs, pills, bowls, arches and domes (KAPSULA's Horizon Totem elevated). |
| Woodland Pines [woodland-pines] | 3–5 rhythmic tiers of geometric Bauhaus trees (2- and 3-tier stacked triangles, cones, rounded pills, stacked half-discs, lollipop discs on slim trunks) drawn back to front along the horizon, each tier standing on its own flat ground band, under a sun, sliced sun, ringed sun, crescent or halo moon. |
| Twin Monoliths [twin-monoliths] | Two (or three, with a shorter central stone) symmetric pill-topped, slanted, stepped or slab monoliths with optional punched Bauhaus eye / slot, standing in the earth strata, with a celestial orb poised cleanly between them on or above the horizon. |
| Coastal Mirror [coastal-mirror] | A serene water line; above it a sun (solid / sliced / ringed / halo), a 3–5 band rainbow arch (optionally with a rising sun inside) or a totem with a sun or moon, plus an optional dome isle; below it crisp stepped horizontal pill-stripe reflections of every shape (analytic chord widths mirrored about the horizon, thickening with depth), optional hairline ripple rules. |
| Dune Strata [dune-strata] | A flat distant plain at the horizon, then 4–7 scalloped (rows of exact circular arcs), sweeping (one or two huge arcs) or mixed dune bands marching forward in contrasting flat inks beneath a bold celestial disc and optional stacked sky bands. |
| Eclipse Shrine [eclipse-shrine] | A central semicircular (or square-shouldered) gateway of 2–4 nested arch frames on a stepped plinth, framing a total, ringed, diamond-ring or crescent eclipse exactly on the horizon line with stepped reflections inside the opening, flanked by horizontal sky strata (pinstripes or bands) and earth strata. |
| Bridge & Moon [bridge-and-moon] | A 3–7 arch viaduct or a single-span semicircular bridge across the water line (even-odd cut openings, optional arch rings and deck cornice), mirrored into the water as striped arches, with a crescent, halo or full moon and its stepped glint path. |

## Traits

Family · Palette · Ground · **Horizon** (real seeded parameters), e.g. `Low Horizon · Rising Sun · 3-Tier Strata`, `Mid Horizon · Halo Moon · 4 Pine Tiers`, `Low Horizon · Ringed Sun · Twin Pill-Topped Monoliths`, `Mid Horizon · 5-Band Arch · Rising Sun · 12 Reflection Bars`, `High Horizon · Sliced Sun · 6 Scalloped Dunes`, `Mid Horizon · Diamond Ring · 3-Ring Gateway`, `Low Horizon · Crescent Moon · 5-Arch Viaduct`.

## Verification (`node tools/horiza-check.js --sheet horiza-sheet.png`, headless Chrome)

- All 40 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347) pass: 0 unpainted pixels, 4 traits with a valid Ground, exact determinism, every palette colour present (distance ≤ 10), forcePattern reflected in the Family trait.
- 4K renders take about 75–225 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (40 engines, 314 families) passes; the 39 existing engines are byte-identical to the reference; "One per family" for HORIZA exports 7 PNGs = 7 families in 7 palettes.

## 12-family minimum (13 Dec 2026)

Lighthouse Beacon [lighthouse-beacon], Twin-Moon Range [twin-moon-range], Mesa Notch Sunrise [mesa-sunrise], Rice Terraces [rice-terraces], Sailboat Mirror [sailboat-mirror] — flat vector fills only (no gradients, blur, shadows or text), poster panel ~85–88% of the short edge, Paper Plate / Obsidian / Chroma Plate grounds, printer's colour key and ±2-level grain unchanged. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern); the original 7 families render byte-identically when forced.

- Lighthouse Beacon [lighthouse-beacon]: a striped tapered lighthouse with gallery, lantern and dome on a domed headland, flat wedge beams across the sky, a moon and banded sea with stepped reflections.
- Twin-Moon Range [twin-moon-range]: a faceted three-peak range with zigzag split snow caps under two moons, over a striped mirror lake or valley strata.
- Mesa Notch Sunrise [mesa-sunrise]: two stratified, stepped mesas framing a canyon notch where the sun rises, with an optional river wedge across the canyon floor strata.
- Rice Terraces [rice-terraces]: overlapping hills contoured by concentric paddy arcs with bund rings under a high sun, optional field hut.
- Sailboat Mirror [sailboat-mirror]: 1–3 sloops (hull, mast, mainsail and jib, optional striped mainsail) on the horizon with a low sun and striped mirror reflections.
