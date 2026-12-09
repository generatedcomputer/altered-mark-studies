# altered-mark-studies

Brand mark and wordmark studies for **ALTERED**, for the move from `usealtered.com` to `altered.computer`.

Every study here is generated from geometry rather than drawn. Curves are sampled numerically and offset along mitred normals, stars are unions of triangles, and voids are SVG masks. Changing a parameter re-derives the whole mark, which is the point: nothing is hand-placed, so every proportion is accountable.

Seven rounds are preserved, oldest to newest. Round 7 is current: <https://generated-mark-studies.vercel.app/7/>.

## Layout

| Path | Contents |
| --- | --- |
| `AGENTS.md` | operating rules. Read first. `CLAUDE.md` points to it. |
| `docs/` | the knowledge base: reviews, the two-lane method, brand decisions, the mark spec, typography, the pipeline |
| `src/` | the generator |
| `site/` | the built static gallery, committed and served as-is |
| `exports/` | the canonical mark and its small-size cut as clean, reusable SVG |
| `scripts/` | the full build, and the one-off font derivation |
| `fonts/` | the typefaces, committed |
| `build/` | gitignored. Throwaway rasters |

## Running it

```sh
pnpm install
pnpm build     # regenerates build/ and site/
```

That is everything. The typefaces are in `fonts/`, so there is no fetch step and no token.

`fonts/` holds Berkeley Mono as its variable source plus eight static cuts, `fonts/px/` the Px Grotesk set, and `fonts/geist-mono/` and `fonts/jetbrains-mono/` the two open-licence faces. Both are licensed retail faces and Px Grotesk Mono Bold is trial-only until the licence is bought. The static Berkeley cuts and the Px Grotesk Screen name fix are derived by `scripts/prepare-fonts.py`, whose outputs are committed; run it only when a weight changes.

Round 2's type studies are set in Archivo and Martian Mono as labelled stand-ins, from the round before Px Grotesk was reachable. Those two are not in the repo, so rebuilding on a machine without them re-renders round 2's labels in the fallback face. Leave those sheets as committed.

`src/fontguard.mjs` throws when a requested face silently falls back, so a specimen can never lie about which typeface it shows.

## Using the output

The SVGs in `exports/` are clean geometry: a few `<path>` elements with three-decimal coordinates, no embedded rasters, no traced outlines. Paste them into a project, open them in Illustrator, or feed them to a favicon generator.

Because the geometry is unit-based, any size is exact with no redrawing. Rounds 1 to 5 use a 48-unit field; round 6's canon uses 64, which maps to whole pixels at every power-of-two size. Round 7 states every dimension as a fraction of the side and draws each mark as one merged outline.

## Where the mark stands

Reference: X1, round four's small-size cut. Typeface: Berkeley Mono, Bold as the base. Locked: expo-out taper, inflection dead centre, square corners, the cut tile (the frame is set aside), a bar no heavier than a quarter.

Round 7 rebuilds X1 as Canon V2 in two lanes, the operator's proportion method and a unit method on 64ths, and varies the bar, spikes, curve, sliver, weight, tracking, leading and lockup spacing one at a time. The picks are open.

Verdicts in `docs/REVIEWS.md`, geometry in `docs/MARK.md`.
