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

**Varied track thickness** (13 Dec 2026, user request): each seed picks a target asphalt width from about 0.6% to 6% of the
canvas short side, weighted towards bold widths (about 14% fine 0.6–1.3%, 22% medium 1.3–2.4%, 36% bold 2.4–4%, 28% very
bold 4–6%). The width is clamped to the shape's clearance: the closest distance between non-adjacent, roughly parallel
parts of the lap (the Figure-Eight crossing neighbourhood is excluded), leaving a gap between the shoulders, so tight
families such as Technical Ribbon, Harbour Street and the Snail spiral never fuse. The ribbon also narrows by up to 20%
through tight corners and stays full width on straights. The ribbon is drawn as filled variable-width strips (shoulder 42% of
the half-width, edge line, asphalt). Kerbs (half the half-width, longer blocks), the racing line, pit lane, DRS dashes,
sector ticks and corner pips scale with the track width.

## Layers (all colours from the active palette)
Plain edition ground with the FIA coordinate grid (no scenery),
variable-thickness asphalt ribbon (accent shoulder, edge line, asphalt), two-tone apex and exit kerbs, banking striations on banked corners, pit
lane with pit wall, garage block and garage ticks (side chosen by clearance), checkered start/finish line and staggered grid
slots, DRS dashes with detection ticks, a lap-simulated racing line (lateral-grip speed limit with forward acceleration and
backward braking passes; throttle / lift / brake inks; difference-of-curvature offset gives out-in-out lines), sector ticks
with 1/2/3 pip clusters, corner pips, panel frame and margin coordinate ticks, a colour key (every palette colour), a speed
trace in the margin and ±2-level mono print grain. No text is drawn.

## Families (12)
Temple of Speed [temple-of-speed], Figure-Eight Crossover [figure-eight], Harbour Street [harbour-street], Elevation Rollercoaster [elevation-roller], High-Speed Esses [flowing-esses], Stadium Bowl [bowl-stadium], Desert Technical [desert-technical], Coastal Banking [coastal-banking], Technical Ribbon [technical-ribbon], Island Parkland [island-parkland], Snail & Switchback [snail-switchback], Historic Grand Ring [historic-ring]

## Traits (4)
Family · Palette · Edition (Blueprint Plate / Paddock Paper / Chroma Circuit; Chroma only when the palette has a vivid
mid-tone with enough contrast) · Telemetry (seeded length in the family's real-world range plus counted turns, sectors and
DRS zones, e.g. `5.41 km · 16 Turns · 3 Sectors · 2 DRS Zones`).

## Verification
`NODE_PATH=<puppeteer-core> node tools/apex-check.js --sheet apex-sheet.png` (headless Chrome): all 41 engines generate with
no page/console errors; 12 families × 7 aspect ratios × 3 palettes (252) + 200 random renders: 0 unpainted pixels, 4 traits,
exact determinism, every palette colour within distance 10, forcePattern honoured; 4K timing. `tools/family-export-check.js`
expects 41 engines / 541 families and exports 12 PNGs in 12 palettes for APEX.

## Follow-ups (13 Dec 2026)
- Circuits only (PR #44): all geographic scenery and runoff fans removed.
- Varied track thickness (user request, 19:37): seeded width from about 0.6% to 6% of the short side, bold widths favoured,
  clamped to the shape clearance, narrower through tight corners; shoulder, kerbs, racing line, pit lane and markings scale
  with the width. Still circuits only.
