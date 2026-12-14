# APEX (`apex`): museum-gallery motorsport-cartography engine (13 Dec 2026)

File: `js/engines/apex.js` · Registered id `apex`, name `APEX` · Engine #41 · Original engine, no source file.

## Concept
Swiss graphic motorsport poster × FIA circuit blueprint × racing telemetry. Twelve circuit
families distilled from a geometric / cartographic study of the Formula 1 calendar. Every circuit is a closed filleted
polygon (exact tangent arcs) or dense parametric spline in template space, fitted to the panel for every aspect ratio
(rotated for portrait, bounded anisotropic stretch, uniform shrink to fit), uniformly resampled, lightly smoothed and
validated for clearance (no self-overlap; Figure-Eight allows exactly one crossing at > 40°, drawn as an over/under bridge).
Up to 8 seeded attempts with shrinking jitter, ending at the base template.

**Circuits only** (13 Dec 2026, user request): APEX draws just the circuit and its own furniture on the plain edition ground
with the FIA coordinate grid. There is no scenery or geography: no terrain, contours, city blocks, harbour, water, coast,
desert, island, parkland, forest, stadium or airfield layers, and no runoff fans.

**Varied track thickness** (13 Dec 2026, user request): each seed picks a target asphalt width from about 0.9% to 6% of the
canvas short side, weighted towards bold widths (about 14% fine 0.9–1.6%, 22% medium 1.3–2.4%, 36% bold 2.4–4%, 28% very
bold 4–6%). The width is clamped to the shape's clearance: the closest distance between non-adjacent, roughly parallel
parts of the lap (the Figure-Eight crossing neighbourhood is excluded), leaving a gap between the shoulders, so tight
families such as Technical Ribbon, Harbour Street and the Snail spiral never fuse. The ribbon also narrows by up to 20%
through tight corners and stays full width on straights. The ribbon is drawn as filled variable-width strips (shoulder 55% of
the half-width, edge line, asphalt). Kerbs (half the half-width, longer blocks), the racing line, pit lane, DRS dashes,
sector ticks and corner pips scale with the track width.

**Fill, race detail and punch** (14 Dec 2026, user request "APEX is still missing something" / "Fix it"):
- Fill: the outer margin is 3.6% of the short side (was 5%), the circuit fit padding is derived from the seed's track width
  (about 1.9 half-widths plus 0.022 panel units, enough for kerbs and the shadow) instead of a fixed 0.06, and the bounded
  anisotropic stretch is 1.6 (was 1.35), so every circuit fills the panel at every aspect ratio while staying whole. The
  silhouette tint and hatch fill the infield. The pit lane is only drawn on a side where it stays inside the panel.
- Race detail: chequered start/finish line (3 rows, spanning the shoulders) with a gantry bar, contrasting grid slots,
  red/white-style kerbs, numbered corners, sector-coloured shoulders matching the sector pips, apex markers, pit lane,
  racing line.
- Punch and variety: elevation drop shadow, wider shoulder (55% of the half-width, was 42%), and per-seed shape variety:
  every template gets a smooth seeded warp (up to 0.09 template units, 0.05 for Figure-Eight) and a mild shear, and polygon
  templates got a seeded infield incursion on a long straight (replaced on 14 Dec 2026 by the standout folds below). Validation and the shrinking-jitter retries still
  guarantee clearance (0 fallbacks in the check). The fine
  thickness tier is now 0.9–1.6% of the short side (was 0.6–1.3%); the other tiers are unchanged.

**Tape-measure tension** (14 Dec 2026, user request "Study tape measures ... apply similar rules and laws for tension and
circuits"): the lap is treated as a tensioned steel tape. Each family has its own tension character (spring tension range in
N, standout range, coil chance, number of blade twists), applied in template space before fitting and clearance validation:
- Standout and buckling: a curved blade stays rigid only up to its standout, then a local hinge forms. Every straight run
  longer than the seeded standout gets a sharp localised fold (a V kink towards the infield, fold radius 0.008–0.016), and
  the run is re-measured from the fold (up to 4 folds). Short-standout families (Harbour Street, Desert Technical) fold often;
  Temple of Speed and Stadium Bowl keep long rigid straights.
- Spring tension law: fillet radii shrink with the length accumulated since the last release, r × e^(−k·s) with k ∝ the
  seeded tension (floor 32%); a fold or a very tight corner releases it and the next corner whips back 30% wider. Dense
  spline templates get the same law as a sawtooth amplification of their curvature detail (2–4 wind-ups per lap).
- Coil retraction: a seeded Archimedean double spiral (two interleaved arms, r = aθ, about 0.8–1.15 turns each) can replace
  the middle of the longest run, like the blade coiled in its case. Elevation Rollercoaster, Island Parkland and Stadium
  Bowl coil most often; Figure-Eight and Snail & Switchback (which already has its spiral) never get one.
- Twist and flip: at 0–5 seeded sites per lap (by family) the band narrows to its edge-on width (|cos φ| through a half
  twist, minimum 30%), and a fine lit-edge highlight swaps sides at each flip.
- Graduations: tape-style ticks on the outer shoulder, zeroed at the start line (minor, every 5th mid, every 10th major
  across the edge line) with off-grid diamonds every 12 ticks, plus a hook tab with two rivets at the zero end.
- Telemetry now reads e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m` (standout mapped to 1.8–4.3 m, the range
  of real blades). Still 4 traits.
- Also: the infield tint is toned down (26% tint, 32% hatch), and circuits with more than 10 corners label only T1 plus the
  8 sharpest corners (keeping their race-order numbers).

## Layers (all colours from the active palette)
Plain edition ground with the FIA coordinate grid (no scenery), a flat poster tint of the circuit silhouette with a fine
diagonal hatch (graphic infield, no scenery), an elevation drop shadow under the ribbon (offset driven by a seeded lap height
profile; strongest in Elevation Rollercoaster), variable-thickness asphalt ribbon (shoulder coloured by sector, edge line,
asphalt), two-tone apex and exit kerbs (lightest ink with the most saturated ink), banking striations on banked corners, pit
lane with pit wall, garage block and garage ticks (side chosen by clearance), chequered start/finish line and staggered grid
slots, DRS dashes with detection ticks, a lap-simulated racing line (lateral-grip speed limit with forward acceleration and
backward braking passes; throttle / lift / brake inks; difference-of-curvature offset gives out-in-out lines), sector ticks
with 1/2/3 pip clusters, corner pips, apex markers on the racing line, numbered corners (T1, T2 ... in race order from the
start line, small asphalt-coloured tags placed only where they clear the track, the edge and each other), start/finish gantry bar, panel frame and margin coordinate ticks, a colour key (every palette colour), a speed
trace in the margin and ±2-level mono print grain. The only text is the corner numbers.

## Families (12)
Temple of Speed [temple-of-speed], Figure-Eight Crossover [figure-eight], Harbour Street [harbour-street], Elevation Rollercoaster [elevation-roller], High-Speed Esses [flowing-esses], Stadium Bowl [bowl-stadium], Desert Technical [desert-technical], Coastal Banking [coastal-banking], Technical Ribbon [technical-ribbon], Island Parkland [island-parkland], Snail & Switchback [snail-switchback], Historic Grand Ring [historic-ring]

## Traits (4)
Family · Palette · Edition (Blueprint Plate / Paddock Paper / Chroma Circuit; Chroma only when the palette has a vivid
mid-tone with enough contrast) · Telemetry (seeded length in the family's real-world range, counted turns, the seeded spring
tension and the blade standout, e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m`).

## Verification
`NODE_PATH=<puppeteer-core> node tools/apex-check.js --sheet apex-sheet.png` (headless Chrome): all engines (42) generate with
no page/console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders: 0 unpainted pixels, 4 traits,
exact determinism, every palette colour within distance 10, forcePattern honoured; 4K timing. `tools/family-export-check.js`
expects at least 42 engines and exports 12 PNGs in 12 palettes for APEX.

## Follow-ups (13 Dec 2026)
- Circuits only (PR #44): all geographic scenery and runoff fans removed.
- Varied track thickness (user request, 19:37): seeded width from about 0.6% to 6% of the short side, bold widths favoured,
  clamped to the shape clearance, narrower through tight corners; shoulder, kerbs, racing line, pit lane and markings scale
  with the width. Still circuits only.

## Follow-up (14 Dec 2026): fill, race detail and punch
- User: "APEX is still missing something" / "Fix it". Circuits fill the frame (tighter margin and width-derived padding,
  stretch 1.6, infield silhouette tint + hatch), race detail (chequered start/finish with gantry, grid slots, kerbs,
  numbered corners T1..Tn, sector-coloured shoulders, apex markers, pit lane, racing line) and punch (elevation drop shadow,
  wider shoulder, seeded warp + infield incursion for per-seed variety; the incursion was replaced by the tape standout folds). Still circuits only, 12 families, same 4 traits.

## Follow-up (14 Dec 2026): tape-measure tension
- User: "Study tape measures ... apply similar rules and laws for tension and circuits". Standout folds, spring tension
  law with whip-back, Archimedean double-spiral coils, blade twist / flip with a lit edge, tape graduations with diamonds
  and a hook tab at the zero end; Telemetry carries Tension (N) and Standout (m). Infield tint toned down, corner labels
  thinned on busy circuits. Still circuits only, 12 families, same 4 traits.

APEX elevation (14 Dec 2026, user request): elevation is shown as perspective zoom, never as terrain (no hills, contours or scenery).
A smooth seeded height profile runs along the lap (1–3 rises and dips per lap; Elevation Rollercoaster uses harmonics 2–5 at the full
range, other families 50–95 % of it) and maps to a local scale of 0.5x–2.2x (scale = 0.5 · 4.4^height). Where the track is high it is
wider and bigger, as if closer to the camera; where it is low it is thinner and smaller. The scale multiplies the band width and
therefore the kerbs, shoulders, sector band, tick marks, diamonds, dash lengths, DRS dashes, grid slots, start bar, hook tab, pit lane,
racing line, apex markers, sector ticks and pips, and the T-labels (font size), all continuously. The width is capped by the local
clearance to other parts of the circuit and by the distance to the frame, so the widened outline always fits and never clips; the
fitting margin also grows with the elevation range. Drop-shadow offset and softness (three stacked passes that spread apart) grow with
height, so high sections appear to float. At a crossover (Figure-Eight Crossover) the overpass is always the higher section, is widened
and repainted last over the underpass with its own shadow (painter's order by height; elsewhere the clearance cap keeps sections from
overlapping, so there is nothing to reorder). The PR #51 tape-measure laws (standout folds, tension, coils, twist) and the varied
thickness are unchanged and layered under the scaling. Telemetry gains the elevation range: e.g. `5.41 km · 16 Turns · Tension 3.2 N · Standout 2.4 m · Rise 38 m` (Rise = height range, 4–89 m).
Traits stay at 4. tools/apex-check.js checks the Rise format.
