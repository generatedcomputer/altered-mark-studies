# Knowledge Base

Everything decided about the ALTERED rebrand: domain, wordmark, and brand mark. Written so a cold session can resume without the original conversations. Operating rules live in the root `AGENTS.md`.

Last updated: 2026-12-09, round 7.

## Status

The mark is in refinement, not finished. The reference is still **X1**, round four's small-size cut. The typeface is decided: **Berkeley Mono**, Bold, tracking 0 as the base. The frame is set aside.

Round seven rebuilds X1 as **Canon V2 down two lanes** (`METHOD.md`): P, the operator's proportion method, with a bar of one fifth; and U, the unit method on 64ths, with a bar of 14. Each lane varies one thing at a time across the icon (bar, vertical spike, diagonal length and base, curve fit, sliver), the word (weight, tracking), the stacked text (leading) and the lockup (text size and gap, both as fractions of the icon). Seven questions are open, at the top of `REVIEWS.md`.

## Read in this order

1. `REVIEWS.md` - the operator's verdicts round by round, the current bases, and the open questions.
2. `METHOD.md` - the two lanes: the operator's proportion method and the unit method, and how options are named.
3. `BRAND.md` - the original brief, what the mark has to mean, the palette, rejected concepts, and the correction log.
4. `MARK.md` - the icon: Canon V2's two bases and my U pick, X1's numbers, canon's rules, how the curve and star are built, crispness as a formula.
5. `TYPE.md` - the typeface decision, measured metrics, the em in plain words, the ink-based lockup rules, tracking history, and the CSS font settings test.
6. `PIPELINE.md` - how the studies are generated, rendered and verified, including round seven's live SVG gallery.

## Live gallery

Deployed from `main` of `generatedcomputer/altered-mark-studies` by Vercel (team `generatedcomputer`, `team_pXupCFZg7PgjbRtGurBP4Vpb`; project `altered-mark-studies`, `prj_YSn0Epwtm7FK5J7ri3rSXpuWPNc3`). How to reach the API, and why the URL still says generated, is in `AGENTS.md` under Vercel.

- <https://generated-mark-studies.vercel.app/7/> is current. `/1/` through `/6/` are preserved.
- From round seven the page has a light and dark switch in the top bar; the D key flips it.
- Round 1's layout is the one the operator wants the eventual landing page to resemble.
- The operator reviews on the live site. Link sheets there rather than pasting screenshots into chat.

`site/` is committed and served as-is, so a deploy copies files and runs nothing. The earlier `altered-mark-studies.vercel.app` was deployed from a scratch directory in round 5 and is superseded, but it still serves round five from another account and holds that name.

On 2026-12-09 the repository moved to the `generatedcomputer` organisation, the Vercel project was recreated on the new team with the same settings and URL, and renamed `altered-mark-studies`.

## Source conversations

The work began in two Cursor background agents, readable with the Cursor API (`GET https://api.cursor.com/v0/agents/{id}/conversation`, basic auth with `READ_ONLY__CURSOR_TOKEN`):

- `bc-21f1fa12-fb42-459f-842d-e6513bbb890a` - rounds 1 to 5, the brief, every review up to round 5.
- `bc-1cbc6cd5-290c-4397-ab1b-939b79564d34` - moving the fonts into this repo and the deploy fix.

Round 6 onward is in Claude Code. Everything material from all of them is recorded in these docs.

## Hard constraints carried through every round

- The operator reviews every round and rejects by name. Do not re-propose a rejected direction without new reasoning.
- Present studies as rendered images, at real size, including 16px.
- When the operator picks a mark, reuse its exact parameters. Round five re-derived X1 and lost it.
