# Virelith — Living Currents (`virelith`)

Source: `~/workspace/user/files/VIRELITH.html` (title "LIVING CURRENTS — River System Generator").
Module: `~/workspace/genesis-universal/js/engines/virelith.js`, display name "Virelith — Living Currents", `supportsExternalPalette: true`.

## Rendering tech
Canvas 2D only, originally a 900×1200 (3:4) opaque canvas (`alpha:false`). No WebGL, no real SVG drawing — the "Export SVG" button wrapped the canvas PNG in an SVG `<image>` element. Drawing is synchronous path/arc/ellipse work: watershed strata, collision-aware flow streamlines traced around circular tree-islands, major ribbons, tributary branches, terrain contours, detailed tree canopies (clipped rings/spokes/leaf marks), microcells, hairline filaments, eddies, corner registration marks.

## Randomness originally
`Math.random()` was used once per artwork, only to pick a 9-digit seed. That seed was FNV-hashed (`seedRng`) into a mulberry-style PRNG (`rand()`), and every art decision went through `rand()` / `rr(a,b)` / `pick(arr)`. No `Date.now`/`performance.now` in art logic. There were no user controls feeding parameters — width, stream count, meander, detail, tree count/size, branching, clearance, mode, phase, contours/filaments on-off were all randomised inside `draw()`.

## Colour system originally
16 named three-colour palettes (e.g. "Night · Kiwi · Soft Ivory"). The three colours are sorted by luminance into dark/mid/light; background is dark 82% of the time, light 18%; water = [mid, light, dark], land = [mid, dark, light], mostly drawn at low alpha so colours layer. (Each palette object also carried identical `water`/`land` arrays that the draw code never used.) Strict three-colour discipline is a large part of the look.

## Main render entry point originally
`draw()` inside a single IIFE, called on load and by the Generate button. Helpers: `makeTrees`, `centerAt` (river centreline per mode), `flowAt`/`trace` (streamlines with smooth repulsion + hard projection out of tree exclusion discs, spatial grid for nearby trees).

## External dependencies
None. No CDN, no fonts, no libraries — inline CSS + one inline script.

## Shell vs engine
- Shell (dropped): page header/panel/stats/swatches, Generate button, 4× PNG export (raster upscale of the visible canvas), SVG-wrapper export, and the DOM meta/status/swatch updates at the end of `draw()`.
- Engine (kept): palettes, tree placement, centreline modes (braided / meandering / delta / canyon), flow tracing, and every drawing pass listed above.

## Separability — honest assessment
Very clean. One entry point, no UI inputs into parameters, no external state beyond globals (`ctx`, `W`, `H`, `activeMode`) and the DOM tail. Two real adaptation issues: the 3:4 aspect (universal interface is square) and pixel-denominated constants tuned for 900px width.

## What changed in adaptation
- Square canvas: `W = H = size`; pixel-denominated parameters (river width, meander, clearance, tree radii/margins, line widths, contour/micro/eddy radii, trace step, spatial frequencies, corner marks) scaled by `S = size/900`. Element counts unchanged, so density of detail is preserved at any size. The river now flows across a square instead of a taller 3:4 frame — composition is slightly less elongated, geometry otherwise identical.
- All randomness now comes from the supplied seeded `rng` (the original seed/PRNG layer was removed; `rr`/`pick` rebuilt on `rng`). Same seed ⇒ same artwork (verified, see below).
- Universal palette: when `options.palette` is supplied it replaces the internal palettes. Lightest colour = background; all remaining colours form both the water and land colour lists and are distributed by balanced deck cycling (shuffled cycle instead of uniform random picks) so every palette colour is visibly used; `paletteName` returns `options.paletteName`, `coloursUsed` is tracked from actual use. The "light accent" role (tree outlines, ribbon highlights, eddies, corner marks) becomes the lightest non-background colour so those marks stay visible on the light ground.
- With no external palette, the original 16 palettes and the 82/18 dark/light background rule are preserved exactly, and the palette's own name is returned.
- Dead code dropped (`blend`, `currentPalette`, `outputs`, unused `startCount`); no new visual features, traits or controls invented. No `document` use at all.

## Palette identity impact (flagged per user decision)
Moderate. Geometry, flow behaviour and alpha layering are untouched, and water/land already shared the same three colours originally. But the universal rule forces a light background always, where the original is a dark ground 82% of the time with light water highlights — the value hierarchy inverts. A universal palette with more than three colours also breaks the strict three-colour discipline, making the river multi-coloured rather than a dark/mid/light study. Implemented as instructed; the internal-palette path remains available when no palette is passed.

## Traits honesty
- `density: true` — returns the original continuous `detail` parameter (0.42–0.98), which really drives stream widths, major-ribbon count, microcell count, filament/eddies counts. It was not labelled "density" in the original UI (there were no controls), but it is the engine's real detail-density parameter, returned unmodified.
- `disc: false`, `discPercent: null` — tree-islands are many discs of varying radius; there is no single disc diameter to report, so none is faked.
- `pattern` returns the river mode actually drawn: `braided` / `meandering` / `delta` / `canyon`.

## Verification
`node --check` passes. Node stub-canvas smoke test (seeded rng with `range`/`int`/`pick`): 3 seeds at 512px with a 5-colour palette — first fill is the lightest palette colour, all 5 colours present in recorded fill/stroke styles, identical call-log hash on re-render with the same seed; internal-palette and 2-colour-palette renders also pass. 40-seed sweep at 384px with a 6-colour palette: all 4 modes produced, `coloursUsed` complete every time, no errors.

## Aspect handling
`render(ctx,width,height,rng,options)`. W/H are the frame dimensions; pixel parameters scale by S=shortEdge/900 and positions/extents use W and H separately. Field counts (strata, streams, trees, major ribbons, branches, contours, microcells, filaments, eddies) scale by long/short so density per short-edge square is constant; the river variable was renamed `riverWidth` to avoid colliding with the width parameter. At 1:1 S, counts and rng consumption are exactly as before (stub-canvas op hash identical to the pre-change square render). Tree Islands trait reports the actual (aspect-scaled) tree count.


## Families added 13 Dec 2026 (12-family minimum, batch 8)

Now 12 families. The original four keep their exact code paths and rng order.

- Oxbow Meanders [oxbow]: looping meanders with abandoned crescent oxbow lakes.
- Confluence [confluence]: two rivers enter at the top and merge mid-frame.
- Alluvial Fan [fan]: a narrow head that spreads into a wide fan downstream.
- Lake Basin [lake]: the river swells into a lake and narrows again.
- Cataracts [cataract]: rock bars across the channel pinch it into rapids.
- Sandbar Islands [islands]: a few large islands split a broad channel.
- Fault Line [fault]: a fault-controlled river with sharp angular bends and dashed scarp traces.
- Anabranch [anabranch]: twin channels round a spine of wooded islands.
Each new mode adds a streamline mapping term (x = c(y) + s*off(y) + v*b(y)) to the flow field and places microcells, filaments and eddies in the reshaped corridor. Tree Islands trait reports the actual island count for new modes.
