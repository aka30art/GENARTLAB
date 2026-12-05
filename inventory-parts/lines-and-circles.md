# Lines and Circles (`lines-and-circles`) — BLOCKED: incomplete source

- **Source:** `~/workspace/user/files/Lines_and_circles.html` (68 lines, 4.3 KB, read-only, unmodified)
- **Written:** `~/workspace/genesis-universal/js/engines/lines-and-circles.js`
  (interface registration + preserved palettes only — **not a finished engine**)
- **Interface:** `supportsExternalPalette: true`, `traits: {density: false, disc: false}`

## What the source actually is
Not a complete HTML file. It is a fragment: `<!-- ... existing code ... -->`,
then `let metadataOutput = null;`, the 30 palettes below,
`let currentPalette = {};`, then `<!-- ... existing code ... -->` again.
There is **no** `<html>`/`<canvas>`, no drawing or geometry code, no entry
point, no event handlers, and no randomness (`Math.random` count: 0).
No other copy of this engine exists in the workspace (searched by filename
and palette content).

## Tech / dependencies / entry point
Unknown — absent from the fragment. The palette shape
`{name, bg, line1, line2, accent}` implies a canvas drawing with a background,
two line colours and an accent, but no geometry, counts, sizes, alphas or
composition rules are stated anywhere in the file.

## Colour system
30 named pastel palettes, each `{name, bg, line1, line2, accent}` (Baby Pink,
Powder Blue, Mint Green, Soft Lilac, Peach, Butter Yellow, Pastel Aqua,
Light Sage, Creamy Orange, Periwinkle, Pale Coral, Pastel Lime, Soft
Wisteria, Pastel Rose, Light Sky, Soft Chartreuse, Blush Pink, Seafoam,
Lavender Blue, Pale Apricot, Pale Jade, Pastel Mauve, Soft Cornflower, Very
Light Rose, Pale Spring Green, Light Buff, Pale Violet, Faint Terracotta,
Light Indigo, Pale Magenta), transcribed verbatim into the adapter.
Several entries are exact duplicates of others (e.g. Light Sage = Pastel
Lime, Pale Coral = Blush Pink, Powder Blue-family repeats), kept as-is.

## Shell vs engine / separability
Nothing to separate: the shell and the engine are both missing; only palette
data (and two variable declarations) survived. Separability cannot be
assessed until the full file is supplied.

## Adaptation made, and the unresolved conflict
Per the user decision the adapter declares `supportsExternalPalette: true`,
accepts `options.palette`/`paletteName`, and fills the square with the
lightest external colour (or, with no external palette, the `bg` of an
internal palette chosen via `rng`), returning that `paletteName` and
`coloursUsed: [background]`. It **cannot** use all external palette colours
visibly, because doing so requires lines/circles geometry that the source
does not contain; inventing that geometry would fabricate an engine and
break the preserve/invent-nothing rule. `pattern` therefore honestly reports
`Lines and Circles (source fragment - no drawing logic)`.
**Recommendation: exclude this engine from production batches until the
complete original file is provided**, then replace `render()` with the real
drawing logic (external palette: lightest = bg, rest cycled through the
line/accent roles) and re-verify.

## Traits honesty
`density: false`, `disc: false`, both returned values `null`. No density,
disc, pattern or layer information exists in the fragment; none was invented.

## Verification
`node --check` passes. Node stub-canvas smoke test: external 3-colour
palette fills with the lightest colour and returns the supplied
`paletteName`; internal fallback returns a named palette's `bg`; both traits
`null`. This verifies only the placeholder, not any artwork.
