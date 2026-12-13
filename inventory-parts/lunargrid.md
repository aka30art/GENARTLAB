# LUNAR GRID — eclipse-disc grid engine

File: `js/engines/lunargrid.js` · Registered id `lunar-grid`, name `LUNAR GRID` ·
`supportsExternalPalette: true`.

## Concept

A regular grid of eclipse discs fills the whole frame, edge discs clipped
by the frame as in the reference. Every disc is a dark body with an accent
crescent: the accent disc is drawn first, then the dark body disc is drawn
shifted away from the crescent side, so the accent shows as a crescent on
the side the phase is increasing towards. The phase (0 = all dark, 1 = all
accent) and the crescent direction both come from one smooth seeded field,
so the phase rolls across the grid in a wave and the crescents swing round
gradually instead of jumping disc to disc. Where the field peaks the discs
go fully accent, forming a solid block as in the reference (central
fully-red block, red crescents at the bottom of the lower rows).

This is a FULL standalone engine, not the Genesis pattern named "Eclipse
Discs": Genesis draws one small eclipse-disc field inside a disc that
re-colours a pattern field; LUNAR GRID is the whole canvas — a deeper
phase-field system with four field shapes, a gradient-driven crescent
direction, and seeded secondary-accent patches. No geometry, name or
trade dress is copied from the reference; the grid-of-eclipse-discs idea
and the phase-wave behaviour are the visual language taken from it.

## Families (4, uniform pool)

| Family | forcePattern id | What it draws |
|---|---|---|
| Wave | `wave` | Phase is a travelling sine wave across the grid |
| Radial | `radial` | Phase peaks in a seeded gaussian bump — the reference's central fully-accent block |
| Tide | `tide` | Phase varies in horizontal bands down the grid |
| Halo | `halo` | Phase peaks on a seeded ring (annular eclipse) |

## Traits (exactly 4, all real)

- **Pattern** — family name.
- **Palette** — palette name.
- **Grid** — columns × rows actually drawn (e.g. `13×13` at 1:1, `23×13` at 16:9).
- **Full %** — discs fully accent (phase ≥ 0.975) / all discs. Typically
  0–11%; Radial/Halo sit low (1–6%) because only the peak goes fully accent.

## Palette roles

Lightest colour = ground fill. Darkest colour = disc body. The most
saturated of the three middle colours = main crescent accent. The other
two middle colours are secondary accents: they colour the crescents (and
a thin highlight ring) of the discs inside two small seeded patches,
kept ≥ 3.4 cells apart so neither can shadow the other out of existence.
The reference's dark + one-accent look stays dominant while all 5
palette colours are visibly used in every render. (Note: "lightest" is by
relative luminance — e.g. in Kelp Cathedral the pale green `#C7DBA1` is
the ground, not the peach `#E9BA91`.)

## Aspect handling

Cell size comes from the short edge, so discs stay true circles at every
ratio; column/row counts come from W and H separately, so landscape and
portrait both fill the frame with no stretching or cropping. The grid is
centred with a half-cell bleed so edge discs are clipped by the frame.
Draw ops stay in the low thousands even at 4096 px (worst case measured:
2,154 ops at 4096 × 4096 / 2304 × 4096).

## Verification

- `node --check js/engines/lunargrid.js` — passed.
- Stub-canvas harness (`/tmp/lunar-orbital-harness.js`, throwaway): every
  family forced × 3 palettes (NHL Toronto Maple Leafs, Abyssal Kelp
  Cathedral, Candy Bubblegum Frequency) × 3 ratios (1:1, 16:9, 9:16) ×
  2 seeds, each rendered twice plus a different-seed render — non-blank,
  same seed reproduces identical op-log hash, different seeds differ,
  all 5 palette colours recorded, exactly 4 traits. 4K op counts bounded
  (1,341–2,121 ops). 1,000-seed distribution sweep across all 282 palettes
  (cycled): Wave 235 / Radial 253 / Tide 243 / Halo 269, 0 colour misses.
- 7-ratio sweep (`/tmp/ratio7-png-check.js`, throwaway): every family ×
  3 palettes × all 7 ratios × 2 seeds — 1,344 checks, 0 failures.
- Real PNG renders with node-canvas, read back visually: Radial and Wave
  with a reference-like palette read as the reference at thumbnail size
  (dark discs, red crescents, smooth phase roll, fully-red block); Halo
  (Kelp, 16:9) and Tide (Toronto, 9:16) hold the same language in other
  palettes/ratios. Pixel checks on 6 PNGs: all 5 palette colours present
  in actual pixels, non-blank, same-seed PNG byte-identical, different
  seeds differ. True 4096 × 4096 PNG renders (1.09 MB).
- Two real bugs found and fixed in verification: (1) the two
  secondary-accent patches could land on top of each other, so the first
  match in the patch lookup shadowed the second colour out entirely
  (5 colour misses in 1,000 seeds) — patch centres are now kept ≥ 3.4
  cells apart; (2) the first patch radius (1.4–2.0 cells) made the
  secondary accents read as big solid blocks — shrunk to 1.1–1.6 cells,
  so they read as small accent clusters and the reference look stays
  dominant.

## Restoration (10 Dec 2026)

Reworked into LUNAR ABBR on 10 Dec 2026, then restored alongside it at the user's direction — both engines live. This file and `js/engines/lunargrid.js` were recovered verbatim from the remote repo, where the LUNAR ABBR push had left them untouched and unreferenced. LUNAR GRID is the plain eclipse-disc engine (no text); LUNAR ABBR is the abbreviation variant (`inventory-parts/lunarabbr.md`).

### 12-family minimum upgrade — batch 7 (13 Dec 2026)

Now 12 families. Added (forcePattern ids in brackets):

- Spiral Arms [spiral] — phase follows 1-3 spiral arms winding round a seeded centre
- Ripple Rings [ripple] — concentric phase rings from one seeded drop
- Interference [interference] — two wave sources interfere into moiré fringes
- Terminator [terminator] — a softly bent day/night line splits the grid into full and new moons
- Lunation [lunation] — a lunar calendar: the phase advances disc by disc in reading order
- Honeycomb Lattice [lattice] — hex-staggered disc grid with a rotated product-lattice phase
- Diamond Pulse [diamond] — L1 (diamond) ripples from a seeded centre
- Maria [maria] — union of 4-6 seeded lunar seas of different sizes

The 4 original phase fields are unchanged and byte-identical when forced.
