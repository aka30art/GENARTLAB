# SELFSCRIPT (`selfscript`) — original self-describing neural / code-grid engine

Added 6 Dec 2026 in the reference-alignment round. Module:
`js/engines/selfscript.js`, display name "SELFSCRIPT". Principles only
were taken from the references — Wavelength (Kaleb Johnston: brain
electrical activity as seeded-noise agents, chaos / population /
passes) and Quine (Larva Labs: code as composition, self-replication
across generations, rare Perfect / Pseudo states). No artwork, code or
names were copied; the system below is original.

## Design

A code-listing-like cell grid whose pattern literally encodes the
artwork's own parameters, with neural agent trails branching and
sparking between node clusters over / through the listing.

- **Listing.** Square cells (size from the frame's short axis, column
  and row counts adapt per axis, never stretched) form token rows with
  indent levels, block structure, blank rows and a line-number gutter
  of binary-position dots. Cells are abstract glyphs only — bars,
  blocks, brackets, dots, vertical bars, equals pairs, slashes, hollow
  squares, pluses — never real code text or letters.
- **Generations.** The frame splits along its long axis into generation
  panels (side by side in landscape/square, stacked bands in
  portrait). The same base listing is replicated panel to panel,
  mutating more each generation (glyph shifts, cells toggling, colours
  rotating) at a rate driven by Chaos.
- **Self-description header.** A 4-row band across the top of the frame
  encodes the piece in a readable-by-system segment/binary scheme:
  row 0 generation code in binary blocks (1/3/5/7, Perfect = 8,
  Pseudo = 9) plus an 8-bit checksum (generation XOR chaos byte XOR
  agents byte XOR palette rotation); row 1 Chaos as an 8-bit byte
  (filled block = 1, hollow = 0) plus a proportional bar; row 2 Agents
  (the actual drawn trail count) as an 8-bit byte plus a proportional
  bar (count / 96); row 3 the palette index pattern — repeating cells
  coloured `palette[(i + rotation) mod 5]` whose segment height is
  `(index + 1) / 5` of the cell, so index and colour agree. Body token
  glyph families also cycle the nibbles of the parameter bitstream
  `[generation | chaos byte | agents byte | rotation | checksum]`.
- **Neural layer.** Agent trails ignite at a focal point, run cluster
  to cluster, or enter from a frame edge, steering by a seeded
  value-noise field blended with target attraction; branches are real
  extra trails and are counted. Node clusters have satellite nodes and
  synapse links to their nearest neighbour; the focal ignition point
  has concentric rings and radiating spark ticks; sparks stud the
  trails. Density hierarchy: cells and sparks concentrate near the
  focal point and clusters and thin into a seeded quiet zone
  (negative space).

## Families (weighted pool)

1. **1-Generation** (`gen1`, ~24%) — one full-frame listing.
2. **3-Generation** (`gen3`, ~26%) — three replicating panels.
3. **5-Generation** (`gen5`, ~23%) — five panels, stronger mutation.
4. **7-Generation** (`gen7`, ~19%) — seven panels.
5. **Perfect Self-Mirror** (`perfect`, ~4%, rare) — two generation
   panels, the second an exact mirror of the first; agents, cluster
   positions/satellites, sparks and focal ticks are mirrored about the
   long-axis centre line (the metadata header band stays readable and
   is not mirrored).
6. **Pseudo Drift** (`pseudo`, ~4%, rare) — five panels whose rows
   phase-shift further each generation while agents spiral outward
   from the focal point and never converge: asymmetric endless drift.

## Palette roles

No hardcoded colours. Darkest = ground filling the whole frame;
lightest = ink (focal core, lead trails, header bits); the three
middle colours are accents. A shuffled colour bag assigns cell/agent
colours and the header palette row draws every palette colour
solidly, so all 5 colours are always visibly used. Flat hard-edged
fills/strokes (alpha only, no gradients).

## Aspect handling

Cell size comes from the short axis; counts adapt per axis so cells
stay square and the generation panels tile the full frame at every
ratio. Panels split the long axis; trails, clusters and the focal
point span the frame.

## Traits (exactly 4, real)

Generation (e.g. "3-Generation", "Perfect Self-Mirror", "Pseudo
Drift"), Palette, Agents (actual number of agent trails drawn,
branches and Perfect mirrors included), Chaos % (5–95%, drives
mutation rate, trail curl, cell jitter, branch probability and spark
density).

## Verification (6 Dec 2026)

Stub-canvas Node harness: all 6 families forced × 3 palettes (NHL-like
Toronto, Abyssal-like, Candy-like) × 3 ratios (1:1, 16:9, 9:16) ×
2 seeds, each run same-seed twice plus a different-seed run — same
seed reproduces identical op-log hash, different seeds differ, every
palette colour recorded in styles, exactly 4 traits
(Generation/Palette/Agents/Chaos %), pattern equals the forced family
name, Agents and Chaos % in range, 0 failures. 2,000-seed unforced
distribution sweep: 1-Generation 512, 3-Generation 500, 5-Generation
448, 7-Generation 389, Perfect Self-Mirror 82 (~4.1%), Pseudo Drift
69 (~3.5%); Agents observed 18–80. Max ~8.4k path ops at test sizes
(bounded; cell/agent counts are size-independent). Seeded rng only;
no DOM, offscreens or ImageData (comment mentions only);
`node --check` passes. Not verified: real-browser pixel rendering /
visual check that each family reads as intended.
