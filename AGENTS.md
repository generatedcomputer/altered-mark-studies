# AGENTS.md

Operating rules for agents working in `generatedcomputer/altered-mark-studies`. Read this in full before acting. Where it conflicts with habit or with another repository's conventions, this file wins.

The work moved from Cursor to Claude Code at round six. `CLAUDE.md` points here; this file is the single source of operating rules for either tool.

# Safety Defaults

- **Default to read-only for every external API.** GitHub, Vercel, Cursor, and anything else. Reads are always fine. Writes require an explicit instruction from the operator for that specific action.

- The tokens in the environment are named `READ_ONLY__*` but are **full-access**. The name is a reminder of intended posture, not a technical guarantee. Treat the posture as binding regardless of what the token permits.

- Never assume a prior instruction generalises. "Delete this PR" authorises one deletion, not a policy of deleting PRs.

- This repository moved on 2026-12-09 from `alteredcomputer/generated-mark-studies` to **`generatedcomputer/altered-mark-studies`**. Use the new location for all remote work. (Earlier, the organisation was renamed from `usealtered` to `alteredcomputer`.)

# Git

- **This repository is the only one you may write to, and you own its git completely.** The operator does not touch git or the command line for this repo, and does not review PRs here. Branch, commit, merge into `main` and push `main` yourself, every turn that changes anything. No pull requests.

- If the session names a working branch, commit there, push it, then merge it into `main` and push `main`. A push to `main` is what deploys, so work is not delivered until `main` has it.

- Commit in small, logical, conventional-commit-style commits. Never force push. Never rewrite history on `main`.

- **Never write to the main ALTERED repository (`alteredcomputer/altered` when last checked) or any other repository.** Reading them is fine. This work was deliberately moved out of the main repo; do not put it back. A stale closed PR there (#33) cannot be deleted through the API; the operator has accepted it. Leave it alone.

# Vercel

- **Scope: this repository and its one Vercel project only.** The Vercel team below holds other work; do not read, list or touch anything in it beyond this project unless the operator says so for that specific action.

- **Default to no Vercel writes.** No deploys, no project creation, no configuration changes without an explicit instruction for that action. The operator owns the project; pushing `main` is the normal way to deploy.

- Team `team_pXupCFZg7PgjbRtGurBP4Vpb` (slug `generatedcomputer`, "GENERATED Computer"). Project **`altered-mark-studies`**, `prj_YSn0Epwtm7FK5J7ri3rSXpuWPNc3`, served at <https://generated-mark-studies.vercel.app>, git-linked to `generatedcomputer/altered-mark-studies`, production branch `main`. Deployment happens automatically when `main` is pushed; pushes to other branches get preview deploys behind Vercel's login. Project settings are left at defaults so `vercel.json` governs the build.

- **Why the URL still says generated.** The project was renamed to match the repo on 2026-12-09, with the operator's go-ahead. `altered-mark-studies.vercel.app` is held by another account's project, the round five scratch deploy, which still serves round five; adding it was refused with `owned-on-other-team`. If the operator removes that old project, the domain can be moved here.

- API access: a `VERCEL_TOKEN` network secret is injected by the session proxy for `vercel.com`, so call `https://vercel.com/api/...` with `teamId=team_pXupCFZg7PgjbRtGurBP4Vpb` and no auth header. Requests to `api.vercel.com` arrive without the token and fail.

- History: the original project (`prj_M3kApApZlXqJYKBXeaWyl7K0uOwy`) lived on the previous account; the operator deleted it when they moved the repo. On 2026-12-09 they asked for a redeploy; the project above was created then with the same name, settings and URL, and renamed later that day.

- `site/` is committed and served as-is. `vercel.json` sets `outputDirectory` to `site` and stubs out both the install and build commands, so a deploy is a file copy and cannot fail on a toolchain problem. If a change needs to appear on the live gallery, regenerate `site/` locally with `pnpm build` and commit the result.

- Leave those stubs alone. A `build` script in `package.json` is enough for Vercel to run it on deploy unless it is overridden, and a deploy-time rebuild would re-render the reviewed sheets on a machine with different fonts.

# Fonts

- **`fonts/` is committed**, on the operator's explicit instruction. Nothing is fetched at build time and no token is needed: `pnpm install && pnpm build` is the whole story.

- Px Grotesk and Berkeley Mono are licensed; Px Grotesk Mono Bold is trial-only. The repository is public only so Vercel's free tier can deploy it, and the operator will make it private or take it down when the project ends. The operator has said not to worry about the exposure. Do not raise it again, and do not widen it: no new licensed face goes in without the operator saying so.

- JetBrains Mono (the label face) and Geist Mono are vendored under the SIL Open Font License, with their licence files beside them.

- Static Berkeley faces are derived, not hand-made. `python3 scripts/prepare-fonts.py` cuts the variable file into the static instances the sheets ask for and flattens the Px Grotesk Screen name table. Its outputs are committed, so the script is a one-off, not a build step. Change a weight or an axis value in that script, never a font file by hand.

# The Work

- The subject is the ALTERED brand mark and wordmark for the `usealtered.com` to `altered.computer` rebrand. Seven rounds of studies exist; the mark is in refinement, not finished.

- **From round seven, everything goes down two lanes**: P, the operator's proportion method, and U, the unit method the operator asked the agent to make its own. Read `docs/METHOD.md` before proposing any number. Name each option by set, lane and value (for example "I1 P 7/32"); state P numbers as fractions and U numbers in 64ths.

- **Read `docs/` before proposing anything.** `docs/README.md` indexes it. `docs/REVIEWS.md` holds the operator's verdicts round by round, which is where the current favourites and the reasons behind them live. `docs/METHOD.md` holds the two-lane method; `docs/MARK.md` the parameters and the rejected list; `docs/BRAND.md` the brief, the meaning ruling and the rejected concept table.

- Do not re-propose a rejected direction without new reasoning. The operator rejects by name and remembers.

- **Update the knowledge base every turn that decides anything.** The operator restarts sessions and switches tools; anything not written into `docs/` is lost. Record verdicts in `docs/REVIEWS.md` as they arrive.

# How To Work With This Operator

- **Show, do not describe.** Every study must be delivered as a rendered image at real size. The operator judges visually and will not evaluate prose descriptions of a shape.

- **Point to the deployed page, not screenshots.** The operator reviews on the live gallery. In chat, link the round's page and name the sheet; do not paste images into the reply.

- **Look at every sheet before delivering it.** Open the PNG and check it against what it claims: nothing cropped or off the edge, labels not overlapping, the shape matching its description. Round five shipped a sheet with panels off the right edge and a lockup with the icon centred on the baseline; both would have been caught by looking. `sheetkit.bounds()` catches overflow mechanically; the rest needs eyes.

- Always include the small sizes. A mark that fails at 16px has failed.

- **Present one row per option**: the large render at about half the page, and in the same row its small sizes (for icons 128 to 16px plus 1x pixel views; for lockups the whole lockup at 64 to 16px tall). Open each icon set with a strip of all its options side by side.

- **Never alternate light and dark rows.** Every page from round seven has a light and dark switch in the top bar, and the D key flips it in place. Light is the default: the operator compares on white.

- **Show text variants beside the base icon**, never as a bare word: the word will always live next to the icon.

- **Measure type by its ink**, as if outlined: no em box or side bearings in any spacing.

- **Draw the construction in full for every conclusive design**: grid, the curve with its start, end and sliver, dimension tapes with the reason for each length, and the star with every triangle whole. The operator relies on these. A separate curve sheet is not needed.

- Be direct about flaws, including in the operator's own choices, and say so plainly rather than hedging.

- Own errors in one sentence and move on. Each is recorded in `docs/BRAND.md` under the correction log, because each encodes a real constraint.

- Prefer a mathematically sound answer over an aesthetic guess when the question has one. The operator will ask for the reasoning and the formula.

- When a design decision has a numeric basis, state the number and the fraction it represents. Every dimension in this project is a fraction of the field.

- Explain type and geometry in plain words first. The operator is not a trained designer and asked for "fifth-grade" explanations of terms like em and advance width; jargon without a plain gloss gets skipped.

# Copy Rules

- No em dashes anywhere in user-facing or brand copy. Hyphens only.

- The demographic phrase is "detail-obsessed founders", used whole or not at all.

- Monochrome palette. Dark is `#FFFFFF` on `#101010`; light is `#404040` on `#FFFFFF`; `#808080` is the neutral. Pure black and white have a place but are not the defaults.

# Code Style

- ES modules, `.mjs`, no build step and no TypeScript. This is a generator, not an application.

- Two spaces before an inline comment's content, matching the main repo: `//  content`.

- Comments explain intent, constraint, or a trap. Never narrate what the next line does.

- Prefer more small files over fewer large ones. One module per concern, one set of modules per round.

- Geometry is generated from parameters, never hand-placed. If a shape cannot be re-derived by changing a number, it is wrong.

- Rounds one to six must keep rebuilding byte-for-byte against what is committed (round two excepted, see `docs/PIPELINE.md`). New shared code goes in new modules rather than edits to old rounds.

# Pipeline Traps

Each of these has already cost a round. See `docs/PIPELINE.md`.

- **Shared mask counter.** `render.mjs` numbers masks with a module-level counter, so anything drawn earlier in the same process renames every later mask. `scripts/build-all.mjs` runs each step in its own process; keep it that way.

- **Silent font fallback.** `resvg` substitutes the default family without warning. Run `assertFaces` from `src/fontguard.mjs` before producing any specimen sheet that uses `<text>`. Wordmarks from round six on are outlined from the font file with `src/type.mjs`, which cannot fall back.

- **Figure/ground inversion.** A light shape touching a light frame on two sides bridges them and the eye promotes the background to figure. Inset the flow, or bleed it deliberately.

- **Re-deriving a favourite.** Round five's small-size cut rebuilt X1 from a rule instead of reusing X1's numbers, and lost it. When the operator picks a mark, reuse its exact parameters and assert the output matches.
