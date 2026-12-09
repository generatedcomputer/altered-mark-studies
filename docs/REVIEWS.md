# Reviews

The operator's verdicts, round by round, newest first. This is where current favourites live and why. Earlier rounds' rejections are summarised in `BRAND.md`; this file keeps the reasoning behind the live direction.

Read the latest round's open questions before building anything.

## Round 7 (2026-12-09): delivered, awaiting review

Built from the review of round 6 below. Live at <https://generated-mark-studies.vercel.app/7/>. Canon V2 in two lanes (see `METHOD.md`): P, the operator's proportion lane, and U, my unit lane. Every variant set below is on the page, one row per option, with the large render, real sizes and 1x pixel views.

Bases, as the operator set them:

| | P base | U base |
| --- | --- | --- |
| Bar | 1/5 | 14/64 (7/32) |
| Vertical spike, from centre | 2/5 (tip margin 1/10) | 28/64 (tip margin 4) |
| Vertical base | the bar | the bar |
| Diagonal length | 3/5 x vertical = 6/25 | 14/64 (half the vertical) |
| Diagonal base | 3/5 x bar = 3/25 | 7/64 (half the bar) |
| Sliver | 1/20 | 1/64 (canon's) |
| Curve | stretch | stretch |
| Lockup | text 3/5 of icon height, gap 3/5 of icon width | text 5/8, gap 5/8 |
| Word | Berkeley Mono Bold, tracking 0 | same |
| Stacked | leading 1, left-aligned | same |

Both bases make all six spikes one triangle (apex 28.07 degrees). Also offered: **my U pick**, the U base with diagonals 16 and base 8 (1/4 and 1/8 of the side) and sliver 2, because the U base's diagonals rise only 2.9 units over the bar (X1: 3.6).

Variant sets on the page:

- **I1 bar.** P: 3/16, 1/5, 5/24, 7/32, 9/40, 11/48. U: 12 to 16 of 64.
- **I2 vertical spike.** P: 2/5, 17/40, 9/20 (tip margins 1/10, 3/40, 1/20). U: 24 to 28.
- **I3 diagonal length.** P: 2/5, 1/2, 3/5, 7/10, 4/5 of the vertical. U: 14 to 18.
- **I4 diagonal base.** P: 1/10 of side, 3/5 bar, 3/20 of side, 4/5 bar, 1 bar. U: 7, 8, 10, 12, 14.
- **I5 curve fit**, sliver zero: stretch, or fit + extend (the curve at its own square shape from the mouth, then flat to the centre).
- **I6 sliver.** P: 1/40, 1/20, 3/50, 3/40, 2/25, 1/10, 3/20. U: 1, 2, 3, 4, 6, 8.
- **W1 weight** 500 to 900, both lanes. **W2 tracking**, plus and minus: P 1/40, 1/20, 1/10, 1/5 em; U 1/64 to 1/4 em.
- **S1 leading**, 1 plus or minus the W2 steps, plus 1.4 (P) and 1.5 (U).
- **L1 text height** of the icon: P 3/10, 2/5, 1/2, 3/5, 7/10, 4/5; U 3/8, 1/2, 5/8, 3/4, 7/8. **L2 gap** of the icon width: P every tenth from 3/10 to 9/10; U 1/4, 3/8, 1/2, 5/8, 3/4, 7/8.

Open questions put to the operator:

1. For each icon set, I1 to I6: a P pick, a U pick, or neither.
2. Whether one lane leads, or the final mark mixes picks from both.
3. The U pick: adopt it as the U base, or keep the base as set.
4. W1 weight and W2 tracking.
5. S1 leading.
6. L1 text size and L2 gap, per lane.
7. Whether to draw a pixel-snapped 16px cut, the only way a bar between 1/8 and 1/4 can be crisp at 16px.

Flagged to the operator, so not re-litigated: round four already judged tracking of -0.022 em cramped and +0.065 em too open, so most W2 steps are outside the live range; from -1/5 em the l and t overlap. Black (900) was ruled out in round four and is back only because it was asked for. The P base's vertical spike (2/5) is a little shorter than X1's (0.43); I2's 17/40 is closest to X1.

## Review of round 6 (voice note 2026-10-03, review 2026-12-09)

The voice note was recorded on 2026-10-03 for the continuation and given with the review on 2026-12-09, when the repository moved. The method it describes is written up in `METHOD.md`.

### Direction: Canon V2, in two lanes

- Round six's results "look pretty good", but canon's gap looks slightly too big: **the bar should be a little narrower** than canon's 1/4, and possibly a little narrower than X1's 11/48. "X1 is pretty girthy, but with the canon it just feels a tiny bit too wide."
- Rebuild as **Canon V2** down two lanes: **P**, the operator's proportion lane (a fifth for the bar, the rest following), and **U**, the unit lane on 64, which is mine to do "really well". The operator prefers proportions but wants both paths complete and independent.
- Named options as the operator listed them are recorded in the round 7 section above.
- The operator likes that X1 picked 11/48 and 0.86 by eye and that round five lost them by reusing frame bars: reusing the bar's proportion for everything else is the foundation of the P lane.
- Spike anchoring stays as built. Anchoring vertical spikes at the bar's top edge was considered and dropped: diagonals could not do the same without stray corners, and the star needs one shared centre. "Good job there."

### Bases for every lane

- **Icon:** X1 is still the best visually; canon goes with it as the rules version. V2 refines from both.
- **Word:** Berkeley Mono Bold, tracking 0. The typeface is decided: Berkeley Mono. Geist Mono and Px Grotesk Mono are out for the logo.
- **Lockup:** icon 1.25 em (1.5 em close behind) with a smaller gap than round six's 1.5 cells, about 1.25 cells. In round seven's terms that is text 0.595 of the icon and a gap of exactly 3/5 of it.
- **Stacked:** leading 1, **left-aligned with the period under the a**. The hanging-period version is rejected.

### Answers to round six's open questions

1. X1 or canon: nuanced, and superseded by V2. X1's look is slightly preferred.
2. Diagonals 0.6 or 0.7: 0.6 (3/5) is one of the options; many more are tested. Not past 0.7 at the current bar thickness.
3. Framed: **set aside.** FB (frame 1/8, gap 1/16) was the best of them, but a frame makes the meaning less obvious and is too dense for a consumer icon. From round seven, only the cut tile.
4. Typeface: Berkeley Mono.
5. Lockup size and gap: as above.
6. Stacked: leading 1, left-aligned.

### Comments on the round six page

- Do not go thicker than a 16/64 bar.
- **The construction drawings, measurements, colours and star diagrams are exactly what the operator needs.** Use them again for any major conclusive design.
- The separate curve sheet is no longer needed: the construction drawing showing the curve's start, end and sliver is enough.
- The "zigzag" the operator saw in the curve panels was the star's bottom-left spikes, cropped. Explained in round seven; spikes are now outlined wherever the mark is cropped.
- Round five's B6 and R75 cuts "look terrible": thin bars and spindly diagonals. Explained plainly in round seven: those bars were drawn for a framed window and not scaled up when the frame came off.

### Presentation, from now on

- **No alternating light and dark rows.** A light and dark switch sits in the top bar, and **the D key** flips it in place. Renders flip; nothing reloads.
- Compare weights and spacing on white: light is the default.
- **One row per option:** the large render at about half the page, and small versions (64 to 16px, or 64 to 16px tall for lockups) in the same row, so each option is seen far away and up close at once.
- Text-only variants are still shown beside the base icon, because that is where the word will live.
- Treat the word as outlined artwork, as with Illustrator's Create Outlines: every measurement uses its ink box, not its em box or side bearings.

### Type questions

The operator asked whether `font-kerning`, `font-optical-sizing` and `text-rendering: optimizeLegibility` change anything. Tested pixel for pixel in round seven: they do not. The answer and its reasons are in `TYPE.md`.

## Round 6 (2026-10-03): delivered, reviewed 2026-12-09

Built from the operator's review of rounds 4 and 5 below. Live at <https://generated-mark-studies.vercel.app/6/>.

Open questions put to the operator:

1. X1 exactly, or canon (X1 restated as rules on a 64 field)?
2. Diagonals at 0.6 or 0.7 of the vertical.
3. Framed: FA (frame = gap = bar = 1/8), FB (gap 1/16, bar 5/32), or neither.
4. Lockup typeface: Berkeley Mono Bold, Geist Mono Medium or Bold, or Px Grotesk Mono Bold.
5. Lockup icon size and gap: keep round four's 1.62 em and 1.57 cells, or a row from the spacing sheet.
6. Stacked text: which leading, and hanging period or not.

## Review of rounds 4 and 5 (given 2026-10-03, at the start of round 6)

### The favourite

**X1 (round 4, "16px cut / kortex") in a lockup with Berkeley Mono Bold, the last row of round 4's Berkeley lockup sheet, is the favourite of all time.** "The proportions of this are perfect." It is the base reference for everything that follows; tweak it, do not replace it.

- X1 never made it into round 5, and the operator noticed. Cause, confirmed in round 6: round 5's `cut()` reused each framed parent's bar and star instead of X1's own numbers. See `MARK.md`.
- The operator's hypothesis was that X1 was a crop of a framed design on a different grid. Not so: X1 was drawn at full field with its own hand-picked numbers. Recorded so the theory is not chased again.
- Wants X1's construction shown in full, like round 5's B6 construction: where the expo-out curve starts and ends and how it is installed, how every spike is anchored, the hidden part of each triangle (an X-ray outline), and measuring-tape dimensions that show both the length and why it is that length. Delivered in round 6.
- Likes that X1 is all straight lines except the expo curve: "very brutalist".
- In an avatar, would make X1 a little smaller than round 4's 70% to leave more space around it.

### Locked by the operator

- **Easing: expoOut.** It has personal meaning. Quart out was runner-up, now dropped entirely. Mirrored curves (round 5's M sheet): rejected; only the plain expoOut is liked.
- **Inflection at 50%.**
- **Frame: F5 in round 4 terms (10.4%), F6 runner-up.** F6 is "thick and brutalist" but pulls focus from the centre.
- **Attachment: float.** Attach-both was runner-up and is now scrapped for X1: it "does not look as good at different resolutions".
- **Bar = frame weight** for the framed mark (round 4's B6). It shows the diagonal spikes; round 4's bar 8 covers them.
- **Thick bar scrapped.** R75's bar heavier than the frame, and round 5's HEAVY, "look odd up close... not balanced enough. Stop trying to make the thicker bar work."
- **Star reach about 0.6** for the framed mark (60% of the window half-height). R75's 75% with the thicker bar was a close runner-up on the sheets.
- **Diagonal spikes at 0.6 of the vertical** (round 5's K sweep). 0.78 is "way too long"; round 5's finalists used 0.78, which is the first thing that made them look off.
- **Spike bases: same apex angle for diagonals and verticals.** The operator anchors this on concept, not looks: base 1.0 and 1.35 were visually indistinguishable, so pick the rule that makes all six spikes share one angle. Canon implements this as "every spike is the same triangle".
- **Oscilloscope: out.**
- **Small sizes: the inner glyph must look the same framed or unframed.** Design the glyph once and place it in each container, rather than giving each container its own internal proportions. How is the designer's call.
- **Grid:** prefers base-2 (32 or 64) but open to 48 if it is justified. Round 6 moved canon to 64 with reasoning in `MARK.md`.

### Wanted next

- X1 variants: diagonal spikes a touch longer. X4 (heavier throat) as a variant only if its diagonals are extended to stay visible.
- B6 and R75 (round 4) side by side at 16, 32 and 64. Delivered in round 6.
- Lockups of X1, B6 and R75 with Berkeley Mono, Geist Mono and Px Grotesk Mono, all with identical construction, compared stacked. Delivered in round 6.
- Centre the word vertically on the icon by its ink: top of the tallest letter to the baseline, centred on the icon's height. Round 4's word sat low; confirmed at 4.8px (7% of the icon) in round 6.
- Explain the em, the character cell, how the gap is built, and what tracking affects, in plain words. Delivered on the round 6 page.

### Type

- **Berkeley Mono:** Bold 700 over Medium 500. Tracking 0: "really exemplifies the original design of the font". -1 is cramped, +3 too open, +8 and condensed and Black all out. May fine-tune in quarter steps later.
- **Px Grotesk Mono:** Bold 700, tracking 0 looked best against the original wordmark (-1.5 and +1.5 close behind). Regular Px Grotesk (not mono) at 400 or 700 is the casual face for app and blog use, not the logo.
- **Geist Mono:** the operator has been "really loving" it in Medium or Bold and wants it in the comparison.
- The typeface for the logo is **reopened**: round 5 recorded Px Grotesk Mono Bold as decided, but the favourite lockup is Berkeley Mono Bold. Decide from side-by-side lockups.
- **Stacked `altered` / `.computer` in Berkeley Mono Bold** (round 4 head-to-head) is kept as a candidate asset. Line spacing may be tuned.
- Round 5's "typeface showdown" of bare words was not useful; lockups side by side are what decide a face.

### Lockup mathematics (round 5)

- Of round 5's options, icon = 1 em looked best, gap = 1 cell looked good and half a cell did not. Wants to try 0.75 to 1.25 cells.
- The operator also uses gaps based on the icon (1, 3/4 or 1/2 of its width) in their own work and is open to either system.

### Assets planned

- Icon only. Icon plus `altered`. Text only, as the stacked `altered` / `.computer`.
- Framed and unframed: get both right first; decide where each is used later.
- Final SVGs: clean, merged (unioned) paths with no overlaps, keeping the layered source SVGs in the repo. Flattening the mask to an even-odd path is fine if it is simple and most compatible.

### Process notes from this review

- Round 5's sheets had real rendering bugs: the spike anatomy ran off the right edge, the lockup icons sat 60 to 75% low in their rows, and the reconstruction of the old option-key mark rendered outside its box. Look at every render before delivering.
- Do not paste screenshots into chat; link the deployed page.

## Rounds 1 to 3

Summarised in `BRAND.md` (rejected directions) and `MARK.md` (how the convergence thesis was reached). The original brief, from the first conversation, is in `BRAND.md` under "The brief".
