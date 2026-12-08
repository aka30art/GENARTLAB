# GART (@gart_173) — Study for GENARTLAB

Date: 6 Dec 2026. Study only — nothing built or pushed.

## 1. What was actually accessible

- **Threads profile `https://www.threads.com/@gart_173`** (fetched 6 Dec 2026):
  display name "gart", account type personal, **58 followers, 271 following**.
  No bio, no posts, no media were returned by the fetch — only those six lines.
  The environment has **no Threads account connected** (`threads-cli accounts`
  returned an empty list), so the Threads CLI could not read the profile
  either. The profile's posts are therefore **unverified / inaccessible here**.
- **gartbook.com** — "GART — Mathematical Instruments for Generative Art"
  — is the substantive, accessible body of work. The handle, the display
  name "gart", and the site name match, so the study treats gartbook.com as
  the artist's work. That identity link is an **inference, not proven**
  (the Threads profile returned no bio or link to confirm it).
- A DeepWiki result about a GitHub framework called `igr/gart` (177 artworks,
  45 collections) is a **different, unrelated project** and was excluded.

## 2. What GART is

A website (stories published Dec 2026, e.g. the Vera Molnár story dated
2026-12-03) built around **186 pattern generators**, each pairing one
mathematical idea with an interactive generator:

- Every pattern has a **story essay**: a question, the history, the people
  behind the maths, the equations, and cited sources (e.g. Molnár's 1975
  *Leonardo* paper; Centre Pompidou / MoMA / V&A holdings).
- Every pattern is **interactive**: sliders such as Disorder, Interruptions,
  Grid, Nested frames, Local drift; "Watch it happen" widgets; "Open this
  in [pattern]" links into a studio.
- Collections group patterns (e.g. "Tiles & mosaics", 54 patterns);
  a "People behind the mathematics" index credits the discoverers.

## 3. Works analysed (from gartbook.com, all observed)

- **Interruptions / (Des)Ordres (Vera Molnár)** — the signature idea.
  A strict grid of identical short strokes (or nested square frames);
  each stroke tilts by a small random angle, scaled by **Disorder %**,
  and a smooth seeded field carves clustered blank **clearings** out of
  the field. GART's own framing: "How small a dose of randomness does it
  take to break the stiffness of a strict geometric rule without
  destroying the order underneath?" — the "1% de désordre" principle.
- **Orbital Packing / Apollonian Gasket (Descartes & Elisabeth, 1643)** —
  four mutually tangent circles; Descartes' curvature equation sizes
  every further circle exactly (integer curvatures), filling each gap
  with a kissing circle, generation after generation. Exactness, not
  approximation.
- **Hat Tile / Penrose Tiles (aperiodic tilings)** — one shape (the "hat",
  found 2022 by David Smith) tiles forever and never repeats; Penrose
  kite-and-dart likewise. Small local clusters recur; the whole never does.
- **Three Bodies** — three equal masses under gravity, integrated live
  (Runge–Kutta); the figure-eight choreography vs. Moth / Yin-yang
  families that tear apart on a hair's nudge.
- **Change Ringing (Fabian Stedman, 1668)** — bell permutations as
  braided line paths; every order once, no repeats.
- **Truchet Tiles / Multi-scale Truchet** — every square holds the same
  two curves, turned one way or the other; random flips join them into
  long wandering paths. Multi-scale version subdivides squares before
  deciding.
- **Voronoi Flow / Voronoi Cells, Flow Field, Streamlines** — currents
  through irregular cellular islands separated by fine channels;
  evenly seeded streamlines that propose new seeds at a fixed offset.
- **Optical illusions, same set as our Genesis engine** — Café Wall,
  Zöllner Lines, Scintillating Grid, Fraser Spiral, Kanizsa Contours,
  Moiré, Ouchi Illusion, Necker Lattice, Op Bulge, Peripheral Drift.
- **Fine-line / engraved systems** — Guilloché (phase-shifted radial
  waves, security-print linework), Spirograph, Harmonograph, Chladni
  Figures, Lissajous Weave, Moiré Circles, Corrugation (spacing does
  all the shading), Dot Relief.
- **Math-as-picture** — Prime Music, Critical Line (Riemann zeta),
  Ulam Spiral, Ford Circles, Kepler's Cosmos, E8 (240 points, 6,720
  edges), Gyroid, Smith Chart.

## 4. Style principles (observed)

1. **One mathematical idea per pattern, stated as a question.** The rule
   is the artwork; the story explains why the rule matters.
2. **Strict order + a tiny, controlled dose of disorder.** The narrow
   strip between frozen grid and noise — 1% disorder wakes a grid up;
   too much is static. Disorder is a *parameter*, not the whole system.
3. **Quiet clearings / negative space as a designed element.** Blank
   pockets are carved by a smooth field so they read as pools, not dust.
4. **Exactness and tangency.** Circles kiss; curvatures are integers;
   constructions close exactly or never do.
5. **Fine engraved linework, mostly ink on paper.** Delicate, plotter-like,
   monochrome-leaning; tone comes from spacing and density, not colour.
6. **History and provenance are part of the work.** Each pattern credits
   its discoverer and cites sources.
7. **Interactivity as pedagogy.** Sliders let the viewer feel the
   parameter change (drag Disorder and watch the grid breathe).
8. **Aperiodic / non-repeating systems** as a recurring fascination
   (hat tile, Penrose, quasicrystals, cellular automata).

## 5. Overlap with GENARTLAB's 24 engines

| GART territory | GENARTLAB status |
|---|---|
| Optical illusions (Café Wall, Zöllner, Scintillating Grid, Fraser, Kanizsa, Moiré, Peripheral Drift) | **Already covered** — Genesis engine, 24 patterns |
| Flow fields / streamlines | **Covered** — RIBBONCURRENT, Virelith, AIRFIELD, Vortex Lines |
| Warped grid, contours, topography | **Covered** — Genesis Warped Grid, Contour Field, STRATAFIELD |
| Circle chains / packing (loose) | **Partly covered** — BEADCHAIN (S-chains, rings, clusters) is loose and watercolour-like, not exact tangency |
| Truchet tiles | **Gap** — GRIDS / Grid Signal are module grids, not Truchet arcs |
| Apollonian / exact tangency packing | **Gap** — no engine uses exact contact geometry |
| Aperiodic tiling (hat, Penrose) | **Gap** — no non-repeating tiling engine |
| Voronoi cells / flow | **Gap** — no Voronoi engine |
| "1% disorder" on a strict grid | **Gap** — GENARTLAB is fully random; no engine is built on *minimal* disorder as its core idea |
| Fine engraved linework (Guilloché, Spirograph, Harmonograph) | **Gap** — GENARTLAB is flat bold colour; no fine-line plotter engine |
| Math-story framing (equations, provenance) | **Partly** — our traits/rarity are the equivalent; we do not print equations or histories |

## 6. What would NOT fit the user's style

- **Mostly monochrome ink.** The user requires all 5 palette colours used
  visibly in every output; GART's ink-on-paper restraint would have to be
  translated into palette colour, not copied as black-and-white.
- **Interactive sliders / studio controls.** The user chose fully random
  generation with no generation controls. GART's play-with-parameters
  philosophy must become *traits* (Disorder %, Clearings %) — the
  parameter still varies per output, the user never sets it.
- **Literal science visualisation** (Pulsar Plot, Smith Chart, Critical
  Line) and **type-as-image** (Contour Type, Liquid Type) — too literal
  and too text-bound for this app.
- **Heavy 3D / shader surfaces** (Gyroid, Superellipsoid, Hopf Fibres) —
  outside the flat hard-edged 2D language and the 4K memory budget.

## 7. Ranked proposals for GENARTLAB

### 1. DESORDRE — "1% disorder" engine (highest priority)
The single most GART idea, and the biggest gap: an engine whose whole
identity is *minimal* disorder on strict order.
- Concept: strict grid of identical strokes or nested square frames;
  each tilts/shifts by a small seeded amount; a smooth field carves
  clustered quiet clearings. Occasionally a rare "frozen" (0% disorder)
  or "breaking" (high disorder) state.
- Families: Interruptions (strokes), (Des)Ordres (nested frames),
  Quadrilaterals (stacked quads), Clearings (clearing-led).
- Traits (sketch): Pattern, Palette, Disorder %, Clearings %.
- Take: the principle, the clearings, the trait. Leave: monochrome ink
  (use all 5 palette colours), sliders (fully random).

### 2. KISS / APOLLONIAN — exact tangency packing
- Concept: start from 3–4 mutually tangent circles; fill every gap
  with the exact kissing circle, generation after generation
  (Descartes curvature rule). Circles shade by generation; one
  accent circle per generation as the "kiss precise" moment.
- Families: Gasket, Orbital, Ford Row, Steiner Ring.
- Traits (sketch): Generation, Palette, Depth, Balance.
- Take: exact contact geometry, generation as rarity. Leave: the
  monochrome engraving; BEADCHAIN stays the loose/organic circle
  engine, this one is the precise one.

### 3. ONE TILE — Truchet / aperiodic tiling
- Concept: one tile, turned at random — Truchet arcs that join into
  long wandering paths; or an aperiodic hat/Penrose tiling where local
  clusters recur but the whole never repeats.
- Families: Truchet Arcs, Multi-scale, Hat Field, Penrose Stars.
- Traits (sketch): Tile, Palette, Scale, Drift %.
- Take: one rule, vast outcome space; the "never repeats" idea fits
  our duplicate-proof story. Leave: literal hat-tile maths
  reproduction — implement an original aperiodic-flavoured system.

### 4. VORONOI FLOW — cellular engraving
- Concept: irregular Voronoi islands separated by fine channels;
  currents flow through the channels; cells fill with nested contour
  rings. Fine-line engraving feel, in palette colours.
- Families: Islands, Channels, Rings, Drift.
- Traits (sketch): Cells, Palette, Flow %, Relief.
- Take: cellular geometry + currents. Leave: the monochrome engraving
  look; keep flat palette colour.

## 8. Alignment adjustments (no new engine needed)

- **Add a Disorder axis to existing grid engines** (GRIDS, Grid Signal):
  a small-disorder variant state, so strict grids can breathe — the
  GART lesson applied inside engines we already have.
- **Trait naming:** where an engine already varies order/chaos, surface
  it as a Disorder % trait so the collection reads as one system of
  ideas, the way GART's patterns read as one book.

## 9. Unverified / limits of this study

- Threads profile posts, bio and media were **not accessible** (see §1);
  everything above is from gartbook.com, not from the Threads feed.
- The identity link Threads @gart_173 ↔ gartbook.com is an **inference**
  from the matching name; not confirmed by a bio or link.
- No GART artwork was rendered or pixel-checked here; descriptions are
  from the site's own pattern/story text.
- The unrelated GitHub framework `igr/gart` (DeepWiki) was excluded.
