# LUNAR ABBR — eclipse-disc grid spelling team abbreviations

File: `js/engines/lunarabbr.js` · Registered id `lunar-abbr`, name `LUNAR ABBR` ·
`supportsExternalPalette: true`.

Rework of LUNAR GRID (10 Dec 2026, user request: "Can we make it look
like it's spelling abbreviations of the NHL/NBA/ premier League teams?
(Accordingly with official abbreviations for TB streams for example)
Let's call it LUNAR ABBR"). LUNAR GRID's engine file and inventory
part are deleted; the shell loads `lunarabbr.js` instead. The eclipse-disc
identity is kept — dark body over an accent disc shifted so the accent
shows as a crescent, phase and crescent direction from one smooth
seeded field, fully-accent discs where the field peaks — and every disc
now spells one team's official abbreviation, centred on the disc.

## Abbreviations — official 3-letter broadcast codes

Verified against live sources (see engine header for detail), not
invented. "TB streams" in the user's message is read as TV/stream
listings style — the standard 3-letter codes used on broadcasts.

- **NHL (32)**: ANA BOS BUF CGY CAR CHI COL CBJ DAL DET EDM FLA LAK MIN
  MTL NSH NJD NYI NYR OTT PHI PIT SJS SEA STL TBL TOR UTA VAN VGK WSH
  WPG. The NHL's own standings codes, cross-checked against
  nhlschedule.net ("uses the three-letter abbreviations in the NHL's
  own standings data") and the goaliepost.com team list.
- **NBA (30)**: ATL BOS BKN CHA CHI CLE DAL DEN DET GSW HOU IND LAC LAL
  MEM MIA MIL MIN NOP NYK OKC ORL PHI PHX POR SAC SAS TOR UTA WAS.
  The NBA's standard codes (Wikipedia "NBA team abbreviations" list).
  PHX, not Basketball-Reference's PHO; BKN, not BRK; CHA, not CHO.
- **Premier League (20, 2025–26 season)**: ARS AVL BOU BRE BHA BUR CHE
  CRY EVE FUL LEE LIV MCI MUN NEW NFO SUN TOT WHU WOL. The codes used
  in Premier League standings/fixtures listings (standingschart.com
  2025–26 table; Topps/Panini 2025/26 album listings).

No abbreviation had to be guessed; none is unverified.

**FLAG — pre-existing palette-set mismatch (not introduced here):**
the app's Premier League palette set names 20 clubs, but three of
them are NOT 2025–26 Premier League clubs — Coventry City, Hull City
and Ipswich Town — and it omits Burnley, West Ham United and
Wolverhampton Wanderers. LUNAR ABBR spells the official 2025–26
clubs above; the palette names are only colours here, so a
"Coventry City" palette still shows the official 20 abbreviations.
The palette set itself is stale for those three clubs — a separate
data issue, not fixed in this engine. (NHL and NBA palette sets match
their official team lists exactly: 32 and 30.)

## League selection

Follows the selected palette set when it is a sports set (NHL Teams →
NHL, NBA Teams → NBA, Premier League → Premier League) via
`options.setId`, which the shell now passes (`app.js` renderSpec passes
`setId`/`setName` through, and freshSpec stores `setId` on the spec —
the only engine that reads it). For any other palette set the league
is picked by the seeded rng. Disc count = team count, one disc per
team, each team exactly once, alphabetical order row-major:
NHL 32 = 8×4, NBA 30 = 6×5, Premier League 20 = 5×4.

## Text

Abbreviations are bold sans-serif, centred on the disc, measured
once against the widest abbreviation in the league and shrunk so the
text never overflows the disc. Fill = the palette colour with the
strongest luminance contrast against the disc's dominant fill
(accent once phase passes half, body below it); outline = the
best-contrast colour against the OTHER fill, so letters stay readable
where the body/accent boundary cuts through them at mid phase.
Unlike LUNAR GRID, discs are NOT clipped by the frame: the grid is
inset with a ground margin so every abbreviation stays fully readable
at every ratio (the trade-off is empty ground bands around a
league grid whose aspect differs from the frame, e.g. 8×4 in 1:1).

## Families (4, uniform pool)

| Family | forcePattern id | What it draws |
|---|---|---|
| Wave | `wave` | Phase is a travelling sine wave across the grid |
| Radial | `radial` | Phase peaks in a seeded gaussian bump |
| Tide | `tide` | Phase varies in horizontal bands down the grid |
| Halo | `halo` | Phase peaks on a seeded ring (annular eclipse) |

## Traits (exactly 4, all real)

- **Pattern** — family name.
- **Palette** — palette name.
- **League** — NHL / NBA / Premier League.
- **Full %** — discs fully accent (phase ≥ 0.975) / all discs.

## Palette roles

Lightest colour = ground fill. Darkest colour = disc body. The most
saturated of the three middle colours = main crescent accent. The other
two middle colours are secondary accents in two small seeded patch
clusters (crescent + thin highlight ring). Text fill/outline are
contrast-picked palette colours per disc.

## Aspect handling

Cell size comes from min(W/(cols+0.8), H/(rows+0.8)), so discs stay
true circles at every ratio and the whole grid (with its margin) fits
the frame — no stretching, cropping or clipped text. Draw ops stay
tiny (max 32 discs, a handful of ops per disc).

## Verification

- `node --check js/engines/lunarabbr.js` and `js/universal/app.js` —
  passed; `node --check` passes on every JS file.
- Real PNG renders with node-canvas, read back visually: NHL Wave
  (Toronto, 1:1), NBA Radial (Kelp, 1:1), PL Tide (Bubblegum, 1:1),
  NHL Halo (Bubblegum, 16:9), PL Wave (Toronto, 9:16), NBA Tide
  (Kelp, 16:9) — all 32/30/20 abbreviations legible at thumbnail
  size, discs still read as eclipse discs, phase roll visible.
  Two real bugs found and fixed from visual reads: (1) at mid phase
  the body/accent boundary cuts through the letters and a flat text
  fill goes invisible on one side (GSW, IND) — text is now outlined
  in the best-contrast colour against the other fill; (2) two colour
  bugs from the small league grids — the fixed 3.4-cell patch
  separation was nearly impossible on 5×4/6×5/8×4 grids, so patch 1
  landed on patch 0 and first-match lookup shadowed its colour out,
  and two big patches could swallow every mid-phase disc so the main
  accent never appeared. Fixed: grid-aware separation, nearest-patch
  lookup, patch coverage capped at 40% of discs, the highest-phase
  disc reserved for the main accent, and patch discs given a minimum
  18% crescent.
- Stub-canvas harness (`/tmp/lunar-abbr/harness.js`, throwaway):
  every family forced × every league forced × 3 palettes (NHL
  Toronto Maple Leafs, Abyssal Kelp Cathedral, Candy Bubblegum
  Frequency) × 3 ratios (1:1, 16:9, 9:16) × 2 seeds, each rendered
  twice plus a different-seed render, on real node-canvas PNGs —
  non-blank, same seed byte-identical PNG, different seeds differ,
  all 5 palette colours present in actual pixels, exactly 4 traits,
  and every render contains exactly its league's team set once each
  (no duplicates, no missing teams). setId-driven league selection
  verified (nhl-teams → NHL, nba-teams → NBA, premier-league → PL;
  non-sports set → valid league + complete team set). 1,000-seed
  distribution sweep across all 282 palettes (cycled): Wave 229 /
  Radial 270 / Tide 257 / Halo 244; leagues NHL 303 / NBA 348 /
  Premier League 349; 0 colour misses. 7-ratio sweep: 0 failures.
  Total: 2,612 checks, 0 failures.
- Regression: 22 of 27 engine files render in the stub harness; the
  5 non-renders are pre-existing stub limitations (Path2D not defined
  in the VM sandbox for AIRFIELD/GRADIENT MORPHISM/SPECTRA,
  getImageData for VORTEX LINES, lines-and-circles is the known
  unloaded fragment) — none involve LUNAR ABBR or app.js. Registry
  11 sets / 282 palettes; dedupe simulation 1,000,000 / 0 duplicates.
- Not verified: real-browser pixel rendering; Pages live status
  (push pending — push awaits the user's explicit go-ahead).
