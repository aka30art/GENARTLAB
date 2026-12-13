# TRAKTA (`trakta`): parallel-track op-art poster engine (13 Dec 2026)

File: `js/engines/trakta.js` · Registered id `trakta`, name `TRAKTA` ·
`supportsExternalPalette: true` · added 13 Dec 2026.

Engine 3 of 3 designed from the user's 10 Czech neo-Bauhaus / Posterlad
reference boards (Curves, United 032, Vinyl, Maze, Spheres, Ještěd Tower).
It uses their principles and visual language only. No artwork, name or
trade dress is copied.

## Concept

Where KAPSULA is flat-colour screenprint geometry and VELUM is translucent
gradient silk, TRAKTA is stark parallel line architecture:

- every track is one exact centreline built by a turtle from straight lines
  and circular arcs, so every bend is tangent (C1) by construction;
- each track is drawn as 5–12 perfectly parallel stripes by nested strokes
  (ink / ground / ink …), so the stripe pitch stays uniform through every bend;
- woven families sample the centrelines, find every crossing, solve a strictly
  alternating over/under assignment (parity BFS over strands), and redraw each
  over-piece on a ground-colour knockout halo, so the weave reads at once;
- no gradients, no blur, no text.

- **Ground:** `Paper Track` is the lightest palette colour (60%); `Obsidian Track` is the darkest (40%).
- **Inks:** one dominant track ink (highest contrast to the ground), an optional
  second ink for two-tone / split lanes, and one blazing accent.
- **Printer's key:** tiny discs of every ink with a hairline rule in the bottom margin.
- **Print grain:** mono ±2 levels (256² tile). Every palette colour stays present
  in the pixels at distance ≤ 10.

## Families (7, `forcePattern` id in brackets)

| Family | DNA | Geometry |
|---|---|---|
| Woven Curves [woven-curves] | Curves | 4–6 cell modular grid of crossing / quarter-arc tiles traced into strands (5–9 stripes) running edge to edge or closing into loops; every crossing is perpendicular and alternates over / under with a knockout halo. One accent strand; optional two-tone lanes. |
| United Chains [united-chains] | United 032 | 3–7 multi-stripe stadium loops in a Chain, Zigzag or Ring layout; end caps cross at 70–95°, links interlock alternately over / under. Layouts with shallow or crowded crossings are rejected. |
| Vinyl Grooves [vinyl-grooves] | Vinyl | Multi-scale (1×1 and 2×2) concentric Smith tiles: 8–14 grooves per tile meet every edge at the same pitch, so grooves join seamlessly into S-curves and rings. Strands found by union-find; one Accent Strand or a Record Label disc. |
| Corridor Maze [corridor-maze] | Maze | One rectilinear Spiral or Hook spine stroked as 6–12 nested corridors (Square mitred or Round corners, optional two-tone), turns separated by a fixed channel, an accent disc nestled in the off-centre pocket. |
| Interference Spheres [interference-spheres] | Spheres | Aspect-adapted grid (2×2 … 4×8) of hairline ring discs (9–22 rings), moiré pairs, half moons and solid discs, concave spandrel bridges at grid vertices, and one accent disc eclipsing a ringed disc with the rings knocked out of it. |
| Hyperbolic Spire [hyperbolic-spire] | Ještěd Tower | 28–64 ribs: twisted taper to a needle apex (Hyperbolic), ruled Cooling Tower with mast, or curved Parabolic Fan; back ribs in the second ink, base plinth, striped horizon band, sun / crescent accent. |
| Track Circuit [track-circuit] | Curves × Vinyl | Random simply connected polyomino boundary with rounded corners (90° turns, 180° hairpins, S-bends), 5–9 lanes split or alternating in two inks, 2–4 station discs (one accent). |

## Traits (exactly 4)

- **Family**
- **Palette**
- **Ground:** `Paper Track` / `Obsidian Track`
- **Cadence:** real seeded parameters, e.g. `7-Track · Over/Under Weave`, `5 Links · 7-Stripe Ring`, `12-Groove · Accent Strand · 4×6`, `9-Corridor · Spiral · Square`, `3×4 Grid · 14-Ring · Accent Eclipse`, `44 Ribs · Hyperbolic`, `7-Lane · 3 Stations · Split`.

## Verification (`node tools/trakta-check.js --sheet trakta-sheet.png`, headless Chrome)

- All 29 engines generate through the shell with 0 page or console errors.
- 7 families × 7 aspect ratios × 3 palettes + 200 random renders (347 in total) pass every check:
  0 unpainted pixels; 4 traits with a valid Ground value; exact determinism; every palette colour
  present at distance ≤ 10; forcePattern reflected in the Family trait.
- 4K renders take 79–239 ms (limit 1.0 s).
- `node tools/family-export-check.js --ref <origin/main checkout>` (now 29 engines, 237 families) passes;
  the 28 existing engines are byte-identical to the reference, and "One per family" for TRAKTA
  exports 7 PNGs = 7 families, each in a different palette.

### 12-family minimum upgrade — batch 4 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Braided Interchange [braided-interchange] — three nested-stripe tracks plaited by exact S-arcs, 1–3 plaits, strictly alternating over/under
- Orbital Racetrack [orbital-racetrack] — 3–5 concentric stadium circuits pierced by one diagonal flyover woven over/under, filled pill core
- Escalator Steps [escalator-steps] — parallel stepped zig-zag flights (line + quarter-arc turtle) crossed by 1–2 counter-stairs, woven
- Pretzel Knot [pretzel-knot] — one closed star-knot track (k × line + (k−1)/k-turn arc, k = 3/4/5) with Gauss-alternating crossings over an accent disc
- Switchyard Fan [switchyard-fan] — 4–7 sidings fanning out of a yard throat (single or double) through exact arc–line–arc turnouts, crossed by woven shunt tracks

The 7 original families are unchanged and byte-identical when forced.
