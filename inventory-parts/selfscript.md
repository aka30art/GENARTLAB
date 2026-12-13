# SELFSCRIPT (`selfscript`) — self-describing cellular-program engine

Rebuilt from scratch 11 Dec 2026 (module `js/engines/selfscript.js`,
display name "SELFSCRIPT"). User review: "selfscript looks like nonsense".

## Diagnosis of the previous version (6 test seeds)

A "code listing" of random abstract glyphs (brackets, bars, pluses,
equals pairs) mutated across generation panels, with noise-driven
"neural" agent trails scribbled over the top. The header did encode the
parameters, but in a private binary scheme no viewer could read, and the
body glyphs were not produced by any visible rule — so the piece read as
glyph soup under spaghetti.

## Principles (only — nothing copied)

Vera Molnár (systematic variation of one rule), Manfred Mohr (the
drawing is the algorithm's output), 1960s plotter and punch-card sheets,
Wolfram's elementary cellular automata (the rule icon convention), and
the Quine idea from Larva Labs: a work that contains its own program. The
artwork is the output of a deterministic program and the complete program
is printed on the sheet as its legend.

## Sheet anatomy

Square cells (44–70 across the short side), grid centred so the partial
cells at the edges are symmetric — the grid runs edge to edge at every
ratio.
- **Rule header** on its own coarser grid (1–3 × cell, so it reads at a
  glance): every neighbourhood icon with its output cell beneath, coloured
  exactly as that entry colours the field; a binary register of the rule /
  code / generation number; a full-width hairline divider.
- **Field** — the evolved program, one glyph per live cell.
- **Left gutter** — generation ruler: a tick per row, longer every 4th, a
  bar every 16th.
- **Right gutter** — checksum column: row population parity (filled cell
  = odd, dash = even).

## Programs (forcePattern ids, weights)

- Elementary [elementary] 46 — curated even k=2 r=1 rules with ≥ 4
  firing entries (30, 54, 62, 86, 90, 94, 106, 110, 118, 122, 126, 150,
  182; odd rules flood the empty background every other row, so they are
  excluded). Each live cell is coloured by the rule entry that produced
  it; entries are ranked by frequency and dealt round-robin to the 4 inks.
  Rules 106 and 110 grow leftward, so their single seed starts at the
  right edge.
- Totalistic [totalistic] 30 — k=3 totalistic codes (sum 0..6 → state,
  quiescent), cells coloured by state × (persisted | newly changed).
- Parity Bloom [parity] 24 — 2-D XOR rule (von Neumann or Moore stencil)
  from a small motif, one seed per square tile along the long axis.
  Simulated on a padded lattice so the linear superposition stays exact
  (no edge truncation noise). The generation is picked from those with 3–4
  set bits (XOR blooms are superpositions of seed copies set by the
  generation's binary digits) closest to a seeded target density; colour
  = first-birth generation in 4 keyed growth rings.

Candidate rules / codes / seeds are scored (row distinctness, density
8–75%, and every ink must key at least 1% of live cells) over ≤ 40
seeded tries. Seeds: Single Cell 42 / Random Block 34 / Sparse Seeds 24.
Layout for 1-D programs: Cascade 70 / Mirror 30 (time runs up and down
from a central row).

## Syntax (glyph set)

Blocks · Dots · Runs (consecutive same-ink cells merged into pill bars) ·
Punch (punch-card slots).

## Palette roles

Ground = darkest or lightest, whichever gives the 4 inks the better
worst-case contrast (seeded tie-break); inks sorted by contrast: ink 1 =
header icons, inks 1–4 key entries / states / rings, ink 2–3 ruler, ink
4 = hollow cells and checksum. All 5 colours painted.

## Traits (exactly 4)

Program (+ Mirror, + seed) · Palette · Rule ("Rule 110", "Code 1503",
"Moore XOR · 23 gen") · Syntax.

## 12-family minimum, batch 9 (final): SELFSCRIPT, GRID SIGNAL, VORTEX LINES (13 Dec 2026)

SELFSCRIPT 3 → 12, GRID SIGNAL 2 → 12 and VORTEX LINES 1 → 12 (+30; 40 engines / 529 families). Every loaded engine now has at least 12 families, and `tools/family-export-check.js` fails if any engine has fewer. The original families keep their exact code paths and rng order, so they render byte-identically when forced.

- SELFSCRIPT (each program's rule is printed in the header as its legend): Life Soup [life], Cyclic Spirals [cyclic], Turmite [turmite], Sandpile [sandpile], Maze Rule [maze], Ulam Crystal [ulam], Pascal Residues [pascal], Prime Spiral [primes], Brian's Brain [brain]
- GRID SIGNAL (same paper, technical grid, border and 10-type mark vocabulary, plus a solid ink colour key): Radar Sweep [radar], Oscilloscope [oscilloscope], Specimen Matrix [matrix], Diagonal Strata [diagonal], Spectrogram [spectrogram], Punch Tape [punchtape], Node Network [network], Seismograph [seismograph], Zoned Blueprint [zones], Barcode Ledger [barcode]
- VORTEX LINES (built only from the original stripe kinds, ring kinds, core disc and paper grain): Twin Vortices [twin], Spiral Arm [spiral], Vortex Field [field], Chevron Current [chevron], Sunburst [sunburst], Eccentric Tunnel [tunnel], Horizon Rise [horizon], Vortex Grid [grid], Crosshatch Weave [crosshatch], Rosette [rosette], Orbit Chain [orbit]. The new families compute the same grain formula with a sine recurrence. The original per-pixel Math.sin pass is left untouched, and it takes about 1.2 s at 4K square.
- `lines-and-circles` stays unloaded: its source is a fragment with palettes only and no drawing code (see above).
