# APEIRON: luminous infinity engine (LAMELLA × FINITE INFINITY)

File: `js/engines/apeiron.js` · Registered id `apeiron`, name `APEIRON` ·
`supportsExternalPalette: true` · added 12 Dec 2026.

The user asked: "try to combine Lamela & FINITE infinity … and create brand
new engines." APEIRON is not an overlay of one engine on the other. It
fuses them at the level of geometry and light.

- **From FINITE INFINITY** it takes the mathematical systems: perspective
  checkerboard tunnel, nested square spiral, concentric arch portal,
  concentric target, modular grid interruption, rising sunburst, vesica
  network, interlocking circle rosette, diamond compression field. Each one
  is rebuilt as a *recursion that converges on a mathematical limit*: a
  vanishing point, a spiral eye, a horizon line or a rosette centre.
- **From LAMELLA** it takes the optics. Every element of a recursion is a
  translucent light lamina. Its luminance peaks on crisp, directionally lit
  leading edges and decays exponentially into a glowing body. Laminae add
  up as light, so the limit of each recursion, where the laminae crowd
  together, blooms toward incandescence. It also takes the OKLab spectral
  emission ramp (Prism / Thermal / Eclipse), the low-res bloom and haze,
  the ACES filmic shoulder, the tinted dark ground and the analog grain.
- **New to APEIRON:** depth through the recursion walks the palette's
  spectral ramp, so the infinity is literally a dispersion of the palette.
  Each lamina also carries an inward chromatic fringe, and rim and body
  decay lengths scale with the recursion level, so the image stays
  self-similar.

*Apeiron* (Greek ἄπειρον, "the boundless") is Anaximander's name for the
infinite origin of all things.

## Renderer

1. Recursion generators emit laminae in short-side units around the frame
   centre, so a seed gives the same picture at preview, display and 4K, and
   every family recomposes for each aspect ratio. Corridors and abysses use
   the frame's own proportions. Arcades add portals in wide frames. The
   golden spiral transposes in tall frames.
2. A lamina is an intersection of half-planes, an optional round primitive
   (disc or vertical capsule) and an optional circular hole. It is
   rasterised with exact signed-distance anti-aliasing. On each row only
   the pixels inside an emitting edge's glow window are visited (closed-form
   intervals), which keeps 4K renders fast.
3. Glow is the sum of per-edge rim and body exponentials (a LUT), lit by
   one global light direction. Edges facing the light lead, as in LAMELLA.
   Colour is the ramp position by depth plus the inward fringe.
4. The renderer uses additive float32 strips plus a low-res pass of the
   same geometry. That pass supplies the bloom, the haze, palette-stop
   coverage and auto-exposure (p99.5 metering, independent of render size).
5. The ACES shoulder is screened over a vignette-shaded ground in the
   darkest palette colour's hue, followed by grain, fibre and dither. Every
   pixel is painted.

## Families (11, `forcePattern` id in brackets)

| Family | Source DNA | Recursion |
|---|---|---|
| Infinite Corridor [corridor] | Perspective tunnel × Light Corridor | frame-proportioned rectangles shrinking toward an offset vanishing point, optional twist |
| Whirling Polygons [whirl] | Nested Square Spiral | inscribed 3/4/5/6-gons rotated by θ with exact scale cos(π/m)/cos(π/m−θ), forming a logarithmic spiral |
| Recursive Portal [portal] | Concentric Arch Portal × Quarter Arch | capsule arches receding to a horizon point; arcade of 2–3 portals in wide frames |
| Eccentric Well [well] | Concentric Target System × Eclipse Rings | geometric circles whose centres drift to an eye point, alternating lit bands (annuli) and rims |
| Modular Recursion [lattice] | Modular Grid Interruption | grid of cells, each a nested light box toward a field-driven vanishing point; diamond and solid interruptions |
| Zeno Sunburst [sunburst] | Rising Sunburst × Rising Fan | radial rings growing geometrically, angular cells doubling per ring, checker-lit (half or full burst) |
| Vesica Lattice [vesica] | Vesica Flower Network | hexagonal flower-of-life rims, recursively halved (3–4 levels) toward a focus; overlaps bloom as vesicas |
| Checker Abyss [abyss] | Perspective Checkerboard Tunnel | four walls of checker-lit quads converging geometrically on a vanishing point |
| Golden Pinwheel [golden] | Quarter-Circle Pinwheel Lattice | golden-rectangle square subdivision with stepped quarter-disc lamina echoes |
| Horizon Compression [horizon] | Diamond Compression Field | rows of rhombi compressing geometrically toward a horizon line from both sides |
| Toroidal Rosette [rosette] | Interlocking Circle Rosette | rings of circles repeated at scale σ inward and outward (Droste-like), prism wheel by angle |

## Traits (exactly 4)

`Family · Palette · Dispersion (Prism / Thermal / Eclipse) · Depth (recursion levels)`

## Palette roles

These are the same as LAMELLA. Every palette colour is a stop of the
spectral emission ramp, in the order the Dispersion trait sets. Each
family spreads its laminae across the whole ramp (depth, angle or distance
from the focus), so every stop emits light. `stopCoverage` reports this,
and the check requires each stop to carry at least 0.25% of the emitted
light samples. The ground is the darkest colour's hue, crushed to a deep
tinted matte.

## Verification

`node tools/apeiron-check.js` (headless Chrome; uses puppeteer-core, never
committed) runs these checks:

- the shell Generate button for all engines;
- 2,044 renders (292 palettes × 7 ratios);
- forced renders of every family at 1:1, 16:9 and 9:16 (× 4 palettes);
- for every render: zero unpainted pixels, textured edges, 4 traits, exact
  seed determinism and all palette stops lit;
- the "One per family" ZIP through the real UI;
- 4K timing of every family.

`--sheet f.png --renders dir` writes a true-aspect contact sheet (11
families × 7 ratios).

**Results (12 Dec 2026, `--size 240`):** PASS.

- 25 engines generated with 0 page or console errors.
- 2,044/2,044 sweep renders and 132 forced renders: 0 failures, 0
  unpainted pixels, 4 traits each, exact determinism. The weakest palette
  stop still carried 0.61% of the emitted light.
- The "One per family" ZIP held 11/11 PNGs plus traits.json and traits.csv.
- 4K render times: worst case 1.75 s (1:1). Wide and tall frames took
  0.56–0.94 s.

## 12-family minimum (13 Dec 2026)

Sierpinski Cascade [sierpinski]: triangular lattice; upward cells recurse into the gasket's inverted holes (inset 0.8-0.92, optional per-level twist), downward cells are the first hole; laminae coloured by level + a seeded positional wave; Depth trait = recursion levels. The engine now exposes 12 families (families: [{id, name}] and options.forcePattern).
