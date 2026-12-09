# Typography

## Decision: Berkeley Mono (round seven)

The operator picked **Berkeley Mono** for the logo on 2026-12-09, from round six's side-by-side lockups. The base is Bold 700, tracking 0. Round seven varies weight (500 to 900) and tracking (both lanes' steps) around it; Geist Mono and Px Grotesk Mono are out for the logo.

### History: reopened in round six

Round five recorded Px Grotesk Mono Bold as the logotype. The operator's favourite lockup of all time, though, is X1 with **Berkeley Mono Bold** (round four). Round six compared them in side-by-side lockups with identical construction:

| Face | Weight | Tracking | Status |
| --- | --- | --- | --- |
| Berkeley Mono | Bold 700 (over Medium 500) | 0 | favourite so far |
| Geist Mono | Medium 500 or Bold 700 | 0 | operator "really loving" it; added in round six |
| Px Grotesk Mono | Bold 700 | 0 | original wordmark face; Bold is trial-only |

Other roles, settled:

- **Px Grotesk (proportional), Regular 400 or Bold 700:** the casual face for app UI and blog-style copy, not the logo.
- **Berkeley Mono:** website copy.
- Condensed cuts, Black weights and wide tracking: rejected for the logo.

## Metrics

Measured from the font files by `src/type.mjs`, all as fractions of the em.

| Face | Cell (advance) | Cap height | x-height | Tallest lowercase |
| --- | --- | --- | --- | --- |
| Berkeley Mono Bold | 0.60 | 0.68 | 0.53 | 0.734 (d), 0.728 (l) |
| Geist Mono Medium / Bold | 0.60 | 0.71 | 0.53 / 0.54 | 0.71 |
| Px Grotesk Mono Bold | **0.62** | 0.68 | 0.51 | 0.68 |

Round five assumed Px Grotesk Mono's cell was 0.60 em. It is 0.62.

Berkeley Mono's ascenders rise above its capitals; Geist's and Px's stop at cap height. So at matched cap height, Berkeley's lowercase word stands slightly taller.

## The em, the cell, and tracking, plainly

- **Em.** Every letter is drawn on an invisible card. The font size is the card's height: at 42px type, 1 em = 42px. Letters do not fill the card; Berkeley Mono's tallest lowercase letter uses 0.73 of it. Lockup numbers are given in em so they scale with the type. The em has no fixed vertical position: in these faces the space above and below the baseline adds up to 1.2 to 1.3 em.
- **Cell.** In a monospace face every card is also the same width. That width is the character cell. A letter sits inside its cell with a small empty margin each side, its side bearing.
- **Tracking.** Extra space after every letter. It widens the word and changes nothing else: not the em, the cell, the icon or the gap.

## Lockup rules (round seven)

The word is treated as outlined artwork, the way Illustrator's Create Outlines turns type into shapes: only its ink counts. No em box, no side bearings. `src/lockup-v2.mjs`.

1. **Text height** is the word's ink height, top of the d to the bottom of the round letters, as a fraction of the icon's height. The icon is the dominant element, so the word is sized from it, not the other way round.
2. **Gap** is a fraction of the icon's width, from the icon's edge to the a's ink.
3. **Vertical centring on ink**, as in round six.

Berkeley Mono's ink height for `altered` is **0.744 em at every weight** (d top 0.734, round letters 0.010 below the baseline), so text height fixes the type size whatever the weight. The a's ink starts 0.083 em into its cell at Bold, 0.057 at Black.

Round six's numbers in these terms: icon `1 / (0.744 / text)` em and gap `gap x icon / 0.6` cells. The operator's round six pick, icon 1.25 em with a 1.25-cell gap, is text 0.595 and gap exactly 3/5. The P lane's base (3/5, 3/5) is that pick; the U base is 5/8 and 5/8. Their other favourite, 1.5 em, is text 0.496: round seven's 1/2.

Lockups are shown at a large size (icon 128px) and at 64, 32, 24 and 16px tall.

## Tracking, measured

Tracking is extra space after every letter, in em; Berkeley Mono's cell is 0.6 em. Round four's sweep was in pixels at 46px type: -1, +3 and +8 are **-0.022, +0.065 and +0.174 em**. The operator judged -1 cramped and +3 too open, so the live range is about -1/64 to +1/20 em. Neighbouring letters' ink boxes (the l and t are always the closest pair) are 0.137 em apart at 0, 0.012 em at -1/8, and overlap from -1/5.

## CSS font settings: tested, no effect

The operator asked about `font-kerning`, `font-optical-sizing` and `text-rendering: optimizeLegibility`. `scripts/font-settings.mjs` renders `altered.computer` and `altered` in Chromium under each setting, from the static Bold and from the variable font at 700, and compares pixels. **Every setting is pixel-identical**, because Berkeley Mono has nothing for them to act on:

- **No kerning.** No `kern` feature in GPOS and no `kern` table; GPOS holds only mark positioning for accents. Every glyph in the word is 600 units wide.
- **No optical-size axis.** The variable font's axes are `wght` 100-900, `wdth` 60-100 and `slnt` -16-0.
- **`calt` (on by default) holds the coding ligatures** (`->`, `...`, `==` and so on, glyphs named like `bar_greater.lig`). None forms inside `altered.computer`. On a website they will form in code and prose unless `font-variant-ligatures: none` is set; round seven's own page sets it.
- **The logo never goes through a browser's text engine**: `src/type.mjs` outlines glyphs from the font file and places them cell by cell, which is kerning and ligatures off.

The static Bold is the variable font at 700 rounded to whole font units: no point moves more than 0.6 thousandths of an em. In Chromium the two differ on 664 of 130,560 pixels, at most 76/255, all on letter edges.

A trap the test hit: rows laid out at fractional pixel heights (a 1.2 line-height at 96px) are each rasterised at a different sub-pixel offset, which alone changed about 5,000 pixels a row. Pin test rows to whole pixels.

## Lockup rules (round six)

Three numbers, all in em of the wordmark's font size:

1. **Icon height.**
2. **Gap, measured from the icon's edge to the first letter's ink.** Round five measured to the start of the first cell, which silently added the `a`'s side bearing (0.08 em in Berkeley Mono). Measuring to the ink makes the visible gap the chosen one, and identical across faces.
3. **Vertical centring on ink.** The middle of the word's ink, from the top of its tallest letter to the baseline, sits on the middle of the icon. This is the operator's own rule. Round four placed the baseline 54px under a 68px icon at 42px type, which left the word 4.8px low (7% of the icon); the operator saw it as "a little bit low".

The round four favourite, measured: **icon 1.62 em** (68px at 42px), **gap 0.94 em to the ink** (36px to the cell plus the 3.5px side bearing), which is **1.57 cells**. Round six holds these numbers for every typeface and icon comparison. That 1.62 is close to the golden ratio is a coincidence of 68 and 42, not a rule.

Round five's options, for the record: the operator preferred icon = 1 em among 1, 1.18 and 0.68 em, with a framed icon in Px Grotesk Mono, and gap = 1 cell over half a cell. The round six spacing sheet sweeps icon size (1 to 1.62 em) and gap (0.75 to 1.75 cells) around the favourite.

Comparisons across faces match **cap height**: each face is sized so its capitals would equal Berkeley Mono's at the same nominal size, and the icon and gap are held in pixels.

## Wordmark forms

Preferred stacked form, per the operator: **period leading line two, left-aligned so the period sits under the a** (round seven). The hanging variant, line two moved left a cell, is rejected. Base leading is 1 em, baseline to baseline.

```
altered
.computer
```

Reads as "altered" then "dot computer". The second line running two characters longer is a deliberate brutalist overhang. Kept as the text-only asset, in Berkeley Mono Bold. It inherits the word's weight and tracking; only leading varies. Round seven's S1 sweeps 1 plus or minus each W2 step, plus 1.4 and 1.5, and states the clear space between the lines' ink for each.

A simplified single word, `altered`, is also required.

Rejected: the period trailing line one (`altered.` over `computer`), and the single line with a square period.

## Licensing

Full licence: Px Grotesk Regular and Bold, Px Grotesk Mono Regular. **Px Grotesk Mono Bold is trial-only**; the operator will buy it if it wins. Berkeley Mono was supplied by the operator. Geist Mono and JetBrains Mono are SIL Open Font License. All are in `fonts/`; see `PIPELINE.md`.
