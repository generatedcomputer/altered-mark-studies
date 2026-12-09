# Rendering Pipeline

Every study is generated, not drawn. No Illustrator, no hand-placed vertices.

## The chain

1. **Geometry in JavaScript.** Plain ES modules emit SVG path `d` strings on the 48-unit grid. Curves are sampled numerically and offset along mitred normals; stars are unions of triangles. Nothing is hand-placed, so a parameter change re-derives the whole mark.
2. **Composition into one SVG.** Each mark is a list of ops painted into an SVG luminance mask: `on` reveals ink, `off` cuts a void. A masked rect is then filled with the palette colour. This keeps voids genuinely transparent, so a mark composites onto any background without a fake paper-coloured fill, and unions are implicit and seam-free.
3. **Rasterisation with `@resvg/resvg-js`.** A Rust SVG renderer with Node bindings. Contact sheets are themselves SVGs containing every mark, rasterised in one pass.
4. **Deployment.** Inline SVG in a static HTML gallery pushed to Vercel, so the marks stay resolution-independent on a phone.

## From round seven: merged outlines, drawn live

Round seven changes two links of the chain, for round seven on; earlier rounds are untouched.

- **Ink, not masks.** `src/glyph-v2.mjs` builds the voids (the funnel with its bar, and six triangles) and subtracts them from the square with `polygon-clipping`. The result is plain polygons: always exactly two solid halves, which the build checks. That is the merged, overlap-free outline the final exports need, and it lets a mark be one `<path>` in any colour.
- **The curve is sampled adaptively**, subdividing until no chord strays more than a ten-thousandth of the side from expoOut (0.05px at 512px). Round six's 72 even steps were visibly faceted near the bend at large sizes.
- **The gallery draws live.** Round seven's page carries one `<defs>` block of shared outlines (each icon one path on a 1024 field, each word one path at 1000 units to the em) and every render is an inline `<svg>` that `<use>`s them, filled with a CSS variable. So the light and dark switch recolours every render in place, and a 16px render is 16 CSS pixels at the viewer's own screen sharpness, which is what a real 16px icon looks like on that screen.
- **Rasters are kept only where they must be.** Construction drawings are PNGs at twice size (2160px wide, shown at 1080) so they stay sharp on a retina screen; they stay on their dark board in both modes. The **pixel views** are 1x rasters of each icon at 16 and 32px, white ink on transparent, enlarged with `image-rendering: pixelated`; in light mode a `brightness(0.251)` filter turns the white ink into `#404040`. They show what a 1x display or a favicon gets.
- **X1 and canon in round seven** are read from round six's own glyph objects (`fromR6`). The build rasterises both ways at 512px and fails if any pixel differs by more than 64/255 or more than 0.5% of pixels differ; the measured worst is 48/255 on about 950 edge pixels, all on the curve.

## What this means for reuse

**The SVG is the source of truth and it is directly reusable.** These are not traced images. Every exported file is clean geometry: a handful of `<path>` elements with integer or three-decimal coordinates, no embedded rasters, no clipping hacks. They can be pasted straight into the repo, opened in Illustrator, or fed to a favicon generator.

Any size can be produced on request: the geometry is unit-based, so a 16px favicon and a 1024px app icon come from the same source with no redrawing. Ask for a size and a polarity and it is one command.

Practical notes for downstream use:

- Voids are produced with `<mask>`. If a consumer needs a single flat `<path>` with no mask (some icon toolchains do), the mask can be flattened to an even-odd path on request.
- Colour is a fill on one rect, so recolouring is a one-attribute change.
- The mark is authored on a 48-unit viewBox. Scaling is exact at any multiple; 16, 24, 32, 48, 512 and 1024 are all clean.

## Source

`src/` holds the whole generator, one module per concern plus one pair of modules per round.

| File | Purpose |
| --- | --- |
| `paths.mjs` | every filesystem location, derived from the repo root |
| `geom.mjs` | primitives: easings and their mirrors, mitred polyline offsetting, funnel sampling, spike and flare stars, frames |
| `render.mjs` | palette-aware mask renderer; resolves tones against the dark/light schemes |
| `fontguard.mjs` | fails the build when a requested face silently falls back |
| `marks-rN.mjs` | the mark definitions for round N |
| `sheets-rN.mjs` | the contact sheets for round N |
| `sheets-type.mjs` | the typeface specimens, appended to round 4 |
| `glyph.mjs` | from round 6: the X1 family as one master glyph, its exact round-four preset, canon, and the tile and framed containers |
| `type.mjs` | from round 6: outlines words from the font files and measures their ink and cells |
| `lockup.mjs` | from round 6: icon plus word, placed by icon em, ink gap and ink centring |
| `annotate.mjs` | construction-drawing primitives: dimension lines, anchors, X-ray outlines, grids |
| `sheetkit.mjs` | shared sheet plumbing from round 6 on, including the overflow check |
| `sheets-r6-*.mjs` | round 6's construction, ladder and type sheets; `sheets-r6.mjs` runs them |
| `page-r6.mjs` | round 6's gallery page, with number tables written from the glyph objects |
| `glyph-v2.mjs` | from round 7: Canon V2 as fractions of the side, stretch or fit curves, merged ink polygons, the crispness formula |
| `lockup-v2.mjs` | from round 7: lockups by ink, text height and gap as fractions of the icon; the stacked text |
| `marks-r7.mjs` | round 7's two lanes, their bases, my U pick and every variant set |
| `sheets-r7-construct.mjs` | round 7's construction, star and curve-fit drawings, labelled per lane |
| `sheets-r7.mjs` | round 7's rasters: the drawings, the pixel views, the X1 and canon checks |
| `page-r7.mjs` | round 7's page: shared outlines, one row per option, strips, tables, notes |
| `site.mjs` | assembles `site/` from every round; round 7 adds the themed stylesheet and the light and dark switch |

```sh
pnpm install
pnpm build        # regenerates build/ and site/
```

`scripts/font-settings.mjs` is a test, not a build step: it renders the wordmark in Chromium under
each CSS font setting and reports which change any pixel (needs Playwright; see `TYPE.md`).

`build/` is throwaway and gitignored. `site/` is committed, because Vercel serves it
directly with no build step: `vercel.json` stubs out the install and build commands so a
deploy is a file copy. Without that stub Vercel finds the `build` script and runs the
generator on its own machine, which has none of the system fonts, and every label in the
gallery would be re-rendered in a fallback face.

Rounds 1, 3, 4, 5 and 6 rebuild byte-for-byte identical to what is committed, now on any
machine, because the label face is vendored. Round 2 does not, because its type studies use
Archivo and Martian Mono as labelled stand-ins and those two are not in `fonts/`: after a full
build, restore its sheets with `git checkout -- site/2/sheets`. Round 7 is deterministic.

**Each build step runs in its own process** (`scripts/build-all.mjs`). `render.mjs` numbers SVG
masks with a module-level counter, so when every step shared one process, each page's mask ids
depended on how many masks the steps before it had drawn. Adding round seven's sheets renamed
every mask in rounds two to six's pages: harmless to the eye, but hundreds of lines of noise in a
diff. The committed pages had been built by running `src/site.mjs` alone, so a full `pnpm build`
had never reproduced them byte for byte. Separate processes start every step from zero.

## Verifying a round before it ships

1. `pnpm build`, then `git status`: only the round you meant to change should differ (plus
   round 2, restored as above).
2. Open every new PNG and look at it. Check nothing is cropped or off an edge, labels do not
   collide, and each shape matches what its caption claims. The operator found three broken
   sheets in round 5 that a look would have caught.
3. Serve `site/` locally (`python3 -m http.server` in `site/`) and load the page with
   Playwright at 1440px and at phone width (390px): no horizontal scroll, every image loads,
   every `<use>` resolves, no console errors. From round seven also press D and check the dark
   mode, and screenshot each section to look at it, since the renders are live SVG, not PNGs.
4. When a round reuses a picked mark, assert its paths equal the original's. Round 6 does this
   for X1 in `src/glyph.mjs`'s `x1()`, checked against round 4.

## Outlined type

From round 6, wordmarks are not `<text>`. `src/type.mjs` reads each glyph's outline from the
font file with opentype.js and emits one path, so a lockup cannot fall back to another face
and its ink can be measured exactly. Two things it handles:

- opentype.js 2's `toPathData` drops close-path commands at some coordinates, which fills a
  letter's counter solid (the `d` in `altered` was the casualty). Glyph commands are
  serialised by hand instead.
- Monospace faces need no kerning, so glyphs are placed cell by cell with tracking added after
  each, the way CSS `letter-spacing` does it.

## The font fallback trap

`resvg` substitutes the default family without warning. That is how an early specimen labelled "Px Grotesk Screen 800" was actually JetBrains Mono.

Two causes, both worth knowing:

- **Typographic family names.** A face declaring name IDs 16/17 (`Px Grotesk` / `Screen`) registers under the typographic family, not the legacy family in name ID 1. Requesting `Px Grotesk Screen` then matches nothing. Fix: flatten name IDs 1/2/4/16/17 to the addressable name.
- **Weight class mismatch.** Requesting a weight no registered face declares can fall through to the default rather than snapping to the nearest.

`fontguard.mjs` fingerprints a render of each requested family/weight and compares it to a render of a deliberately missing family. Identical hash means fallback, and the build throws. Always run it before producing a specimen sheet.

Every module that sets type now asserts its own cast: round 5 always did, and rounds 4 and the type sheets were added after a deploy rebuilt them silently in JetBrains Mono.

## The fonts

`fonts/` is committed, so a clone renders every specimen with no token and no font hunt.

| Path | What it is |
| --- | --- |
| `fonts/berkeley-mono-variable.woff2` | the source Berkeley Mono, axes `wght` 100-900, `wdth` 60-100, `slnt` -16-0 |
| `fonts/BerkeleyMono-*.ttf` | six static weights, 400 to 900, `wdth` 100 |
| `fonts/BerkeleyMonoCond-*.ttf` | Bold and Black at `wdth` 80, the source's own Condensed instance |
| `fonts/px/*.otf` | the Px Grotesk set: full-licence Regular and Bold, full-licence Mono Regular, Screen, and the trial cuts |
| `fonts/geist-mono/*.ttf` | Geist Mono Regular, Medium, SemiBold and Bold from the `geist` 1.7.2 package, OFL |
| `fonts/jetbrains-mono/*.ttf` | JetBrains Mono Regular and Bold from the official 2.304 release, OFL; the label face and the resvg default |

The `.ttf` cuts and the Screen name fix are produced by `scripts/prepare-fonts.py`, which needs `pip install fonttools brotli`. It is idempotent and its outputs are committed, so it is a one-off rather than a build step. It is Python because fontTools is the only instancer available; the generator stays pure ES modules.

Three things it handles, each a trap that has already cost a render:

- **Variable axes are ignored by `resvg`,** so every weight a sheet asks for has to exist as its own file. `instancer.instantiateVariableFont(font, {"wght": 700, "wdth": 100, "slnt": 0})`, then set `OS/2.usWeightClass` and rewrite name IDs 1/2/4/6 so the face is addressable by family plus weight.
- **A condensed cut needs its own family name.** fontdb keys on family plus weight, so a `wdth` 80 face at weight 700 would collide with the normal 700. Hence `Berkeley Mono Cond` rather than a width axis.
- **Name IDs 16/17 shadow ID 1.** They are dropped on every derived face. Px Grotesk Screen shipped with 16/17 set to `Px Grotesk` / `Screen`, so requesting `Px Grotesk Screen` matched nothing at all.

`woff2` inputs need `flavor = None` before saving as `ttf`, or the file stays compressed and `resvg` will not read it out of a font directory.

Round 2's Archivo and Martian Mono stand-ins are the only faces the sheets use that are not in `fonts/`. `assertFaces` skips JetBrains Mono because it is the fallback itself, so its fingerprint is the fallback's.

Px Grotesk Screen ships as a single cut with `usWeightClass` 800. Requests for Screen 400 and Screen 800 both resolve to that one file, which is correct, not a fallback.
