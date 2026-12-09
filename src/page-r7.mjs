//  Round seven's gallery page.
//
//  Everything compared here is drawn live as SVG from one shared set of outlines in the
//  page's <defs>: each icon is one merged path, each word one path at 1000 units to the
//  em. So the light and dark switch recolours every render in place, and a 16px render
//  is 16 CSS pixels at the viewer's own screen sharpness. Only the construction drawings
//  and the 1x pixel views are rasters.

import { ICON_SETS, iconVariants, BASE_GLYPHS, LOCKUP_BASE, WEIGHTS, TRACKING, LEADING, TEXT, GAP, signed, slug } from "./marks-r7.mjs"
import { ink, pathOf, measure, crispAt } from "./glyph-v2.mjs"
import { lockup, stacked, word, ICON, EM } from "./lockup-v2.mjs"
import { setLine } from "./type.mjs"

const n2 = v => String(Number(v.toFixed(2)))
const n3 = v => v.toFixed(3)
const n4 = v => String(Number(v.toFixed(4)))

//  ------------------------------------------------------------------ numbers in words

const FRACTION_DENOMINATORS = [1, 2, 4, 5, 8, 10, 16, 20, 24, 25, 32, 40, 48, 50, 64, 80, 96, 100, 120, 125, 128, 160, 200, 240, 320]

/** The simplest fraction a share of the side is, or three decimals when none is simple. */
const fraction = v => {
    for (const d of FRACTION_DENOMINATORS) {
        const n = v * d

        if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n)) : `${Math.round(n)}/${d}`
    }

    return n3(v)
}

const units = v => n2(v * 64)

//  For the comparison table: X1's picked numbers would otherwise show as fractions like
//  77/320, which are exact but say nothing. Past 64ths, a decimal is the honest form.
const simple = v => {
    for (const d of [1, 2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 48, 50, 64]) {
        const n = v * d

        if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n)) : `${Math.round(n)}/${d}`
    }

    return n3(v)
}

const LANE_NAME = { p: "P / proportion", u: "U / unit" }

//  ------------------------------------------------------------------ shared outlines

const defs = new Map()

const def = (id, d) => {
    if (!defs.has(id)) defs.set(id, d)

    return id
}

const glyphId = g => def(`g-${g.id}`, pathOf(ink(g)))

const wordId = w => def(w.id, w.d)

const defsBlock = () =>
    `<svg class="defs" width="0" height="0" aria-hidden="true"><defs>${[...defs].map(([id, d]) => `<path id="${id}" d="${d}"/>`).join("")}</defs></svg>`

//  ------------------------------------------------------------------ renders

const icon = (gid, size = null) =>
    `<svg class="m"${size ? ` width="${size}" height="${size}"` : ""} viewBox="0 0 ${ICON} ${ICON}" aria-hidden="true"><use href="#${gid}"/></svg>`

const lockupSvg = (L, gid, h) =>
    `<svg class="m" width="${n2((L.width / ICON) * h)}" height="${h}" viewBox="0 0 ${n2(L.width)} ${ICON}" aria-hidden="true"><use href="#${gid}"/><use href="#${wordId(L.word)}" transform="translate(${n2(L.tx)} ${n2(L.ty)}) scale(${L.k.toFixed(5)})"/></svg>`

const stackedSvg = (S, px) => {
    const w = S.box.x2 - S.box.x1
    const h = S.box.y2 - S.box.y1

    return `<svg class="m" width="${n2((w / EM) * px)}" height="${n2((h / EM) * px)}" viewBox="${n2(S.box.x1)} ${n2(S.box.y1)} ${n2(w)} ${n2(h)}" aria-hidden="true"><use href="#${wordId(S.top)}"/><use href="#${wordId(S.bottom)}" transform="translate(0 ${n2(S.dy)})"/></svg>`
}

const pixelViews = id =>
    `<div class="pxv">${[
        [16, 4],
        [32, 2]
    ]
        .map(([s, k]) => `<figure><span class="pxbox"><img class="px" src="px/${id}-${s}.png" width="64" height="64" alt="${id} at ${s}px" loading="lazy"/></span><figcaption>${s}px, each pixel x${k}</figcaption></figure>`)
        .join("")}</div>`

const rowHead = ({ key, lane, label, base, note }) =>
    `<header class="rh"><span class="k">${key}${lane ? ` / ${lane.toUpperCase()}` : ""}</span><b>${label}</b>${base ? `<span class="base">base</span>` : ""}${note ? `<span class="note">${note}</span>` : ""}</header>`

//  ------------------------------------------------------------------ icon rows

/** Every number that defines a glyph, in its lane's terms; `hot` is the one the set varies. */
const iconSpec = (v, hot) => {
    const g = v.glyph
    const f = v.full
    const item = (key, text) => `<span${key === hot ? ` class="hot"` : ""}>${text}</span>`

    if (v.lane === "p")
        return [
            item("bar", `bar ${fraction(g.bar)}`),
            item("tip", `vertical ${fraction(g.vLen)}, tip margin ${fraction(g.tip)}`),
            item("dK", `diagonal ${f.dK.s} x vertical = ${fraction(g.dLen)}`),
            item("dBase", `diagonal base ${f.dBase.of === "bar" ? `${f.dBase.k.s} x bar` : `${f.dBase.k.s} of the side`} = ${fraction(g.dBase)}`),
            item("sliver", `sliver ${fraction(g.sliver)}`),
            item("fit", g.fit === "fit" ? "curve fit + extend" : "curve stretched")
        ].join("")

    return [
        item("bar", `bar ${units(g.bar)}`),
        item("vLen", `vertical ${units(g.vLen)}, tip margin ${units(g.tip)}`),
        item("dLen", `diagonal ${units(g.dLen)}`),
        item("dBase", `diagonal base ${units(g.dBase)}`),
        item("sliver", `sliver ${units(g.sliver)}`),
        item("fit", g.fit === "fit" ? "curve fit + extend" : "curve stretched")
    ].join("")
}

const iconFacts = (g, lane) => {
    const m = measure(g)
    const same = Math.abs(m.apexV - m.apexD) < 0.05
    const crisp = crispAt(g.bar)
    const multiples = [1, 2, 4, 8].map(k => crisp * k).filter(s => s <= 640)

    return [
        `apex ${n2(m.apexV)}&deg; vertical, ${n2(m.apexD)}&deg; diagonal${same ? ": one triangle" : ""}`,
        `diagonals rise ${lane === "p" ? `${n3(m.dRise)} of the side` : `${n2(m.dRise * 64)} units`} above the bar`,
        `bar edges on whole pixels at ${multiples.join(", ")}px${[16, 32, 64].some(s => s % crisp === 0) ? "" : "; never at 16, 32 or 64"}`,
        `at 16px: bar ${n2(g.bar * 16)}px, sliver ${n2(g.sliver * 16)}px`
    ]
}

const HOT = { i1: { p: "bar", u: "bar" }, i2: { p: "tip", u: "vLen" }, i3: { p: "dK", u: "dLen" }, i4: { p: "dBase", u: "dBase" }, i5: { p: "fit", u: "fit" }, i6: { p: "sliver", u: "sliver" } }

const iconRow = (v, key, specHtml, facts) => {
    const gid = glyphId(v.glyph)

    return `<article class="row" id="${v.id}">
${rowHead({ key, lane: v.lane, label: v.label, base: v.base, note: v.note })}
<div class="rb">
<div class="big sq">${icon(gid)}</div>
<div class="side">
<div class="smalls">${[128, 64, 32, 16].map(s => `<figure>${icon(gid, s)}<figcaption>${s}</figcaption></figure>`).join("")}</div>
${pixelViews(v.glyph.id)}
<p class="spec">${specHtml}</p>
<ul class="facts">${facts.map(f => `<li>${f}</li>`).join("")}</ul>
</div>
</div>
</article>`
}

const strip = items =>
    `<div class="strip" style="--n:${items.length}">${items
        .map(it => {
            const gid = glyphId(it.glyph)

            return `<a href="#${it.id}"><div class="sq">${icon(gid)}</div><div class="tiny">${icon(gid, 32)}${icon(gid, 16)}</div><span><b>${it.label}</b>${it.base ? " base" : ""}</span></a>`
        })
        .join("")}</div>`

//  ------------------------------------------------------------------ type rows

const WEIGHT_NAME = { 500: "Medium", 600: "SemiBold", 700: "Bold", 800: "ExtraBold", 900: "Black" }

//  The tightest pair of neighbouring letters under a tracking value, by their ink boxes, in em.
const closest = tracking => {
    const pens = setLine("bm700", "altered", { size: 1, tracking }).cells.map(c => c.x)
    const inks = [..."altered"].map(ch => setLine("bm700", ch, { size: 1 }).ink)
    let best = { gap: Infinity, pair: "" }

    for (let i = 0; i < inks.length - 1; i++) {
        const gap = pens[i + 1] + inks[i + 1].x1 - (pens[i] + inks[i].x2)

        if (gap < best.gap) best = { gap, pair: "altered".slice(i, i + 2) }
    }

    return best
}

const lockupRow = ({ id, key, lane, label, base, note, L, g, nums }) => {
    const gid = glyphId(g)

    return `<article class="row" id="${id}">
${rowHead({ key, lane, label, base, note })}
<div class="rb">
<div class="big lk">${lockupSvg(L, gid, 128)}</div>
<div class="smalls col">${[64, 32, 24, 16].map(h => `<figure class="h"><figcaption>${h}px</figcaption>${lockupSvg(L, gid, h)}</figure>`).join("")}</div>
</div>
<p class="spec">${nums}</p>
</article>`
}

const lockupNums = (L, spec, hot) => {
    const item = (key, text) => `<span${key === hot ? ` class="hot"` : ""}>${text}</span>`

    return [
        item("weight", `Berkeley Mono ${spec.weight} ${WEIGHT_NAME[spec.weight]}`),
        item("tracking", `tracking ${signed(spec.tracking)} em`),
        item("text", `text ${spec.text.s} of the icon's height`),
        item("gap", `gap ${spec.gap.s} of its width`),
        `<span>in round six's terms: icon ${n2(L.iconEm)} em, gap ${n2(L.gapCells)} cells</span>`,
        `<span>whole lockup ${n2(L.width / ICON)} icons wide</span>`
    ].join("")
}

const stackedRow = ({ id, lane, lead, base }) => {
    const S = stacked({ lead: 1 + lead.v })

    return `<article class="row" id="${id}">
${rowHead({ key: "S1", lane, label: `${n4(1 + lead.v)}`, base, note: lead.v === 0 ? "1 em baseline to baseline" : `1 ${lead.v > 0 ? "+" : "-"} ${lead.v > 0 ? lead.s : signed(lead).slice(1)} em` })}
<div class="rb">
<div class="big st">${stackedSvg(S, 112)}</div>
<div class="smalls col">${[32, 16, 12].map(px => `<figure class="h"><figcaption>${px}px type</figcaption>${stackedSvg(S, px)}</figure>`).join("")}</div>
</div>
<p class="spec"><span>leading ${n4(1 + lead.v)} em, baseline to baseline</span><span>clear space between the lines' ink ${n3(S.between)} em</span><span>Berkeley Mono Bold, tracking 0, both lines start on the same cell</span></p>
</article>`
}

//  ------------------------------------------------------------------ sections

const section = (id, title, intro, body) => `<section id="${id}"><h2>${title}<a class="up" href="#index">index</a></h2>${intro}${body}</section>`

const p = (...lines) => lines.map(l => `<p>${l}</p>`).join("")

const ICON_COPY = {
    i1: p(
        "The bar's height as a fraction of the side. Both lanes keep the vertical spike's base equal to the bar.",
        "In P the diagonals' base is 3/5 of the bar, so it follows the bar and all six spikes stay one triangle in every row. In U the diagonal base stays at 7 units, so the vertical spikes' angle changes with the bar instead.",
        "The pixel views show where the edges land. A centred bar is crisp only when its edges fall on whole pixels: at 16px that is 2, 4 or 6 pixels, so nothing between 1/8 and 1/4 is crisp at 16px. 3/16 is crisp from 32px, 7/32 from 64px, and a fifth only at multiples of 5px."
    ),
    i2: p(
        "How far the vertical spikes reach from the centre. The tip margin is what is left between a spike's point and the edge.",
        "P measures from the square: a tip margin of 1/10 leaves 2/5. X1 reaches 0.43, between the 2/5 and 17/40 rows. In P the diagonals are 3/5 of the vertical, so they grow with it. U counts units: 28 leaves 4, which is one pixel at 16px."
    ),
    i3: p(
        "How far the diagonal spikes reach from the centre. P states it as a fraction of the vertical spike; U in units.",
        "You remembered canon's vertical as 20 and asked for half of it, 14. Both numbers are right in their own way: 20 is the part of canon's vertical that shows above the bar, and its full length from the centre is 28. Every length on this page is measured from the centre, so 14 is half of 28.",
        "Lengths change here and bases do not, so only the base row of each lane keeps one triangle; the apex angles are in each row."
    ),
    i4: p(
        "How wide each diagonal spike is where it crosses the centre. P merges both rules you gave, fractions of the bar and fractions of the side, in ascending order.",
        "3/5 of the bar in P, and 7 in U, keep the diagonal the same triangle as the vertical. Wider bases make blunter diagonals; the apex angle is in each row."
    ),
    i5: p(
        "How the expo-out curve is placed in its box. The sliver is zero in this set so only the method differs. Stretch is what every round so far has done: the curve runs the whole left half. Fit + extend keeps the curve's own square shape, as tall as it is wide, anchored at the mouth, then runs flat to the centre: 1/10 of the side in P, 7 units in U.",
        "The construction section above draws both on the P base."
    ),
    i6: p(
        "The ink left above and below the mouth at the left edge, which insets the curve from the top and bottom. P's options are fractions of the tip margin (1/10) and of the side.",
        "Watch the 16px pixel views: a sliver under about half a pixel at 16px does not survive there, and the 16px figure in each row says how wide it is."
    )
}

const iconSection = set =>
    section(
        set.key,
        `${set.key.toUpperCase()} / ${set.title}`,
        ICON_COPY[set.key],
        ["p", "u"]
            .map(lane => {
                const vs = iconVariants(set, lane)

                return `<h3>${LANE_NAME[lane]}</h3>${strip(vs)}${vs.map(v => iconRow(v, set.key.toUpperCase(), iconSpec(v, HOT[set.key][lane]), iconFacts(v.glyph, lane))).join("")}`
            })
            .join("")
    )

const lockupSpec = (lane, over = {}) => {
    const b = LOCKUP_BASE[lane]

    return { ...b, ...over }
}

const lockupOf = spec => lockup({ weight: spec.weight, tracking: spec.tracking.v, text: spec.text.v, gap: spec.gap.v })

const LANE_ICON = { p: BASE_GLYPHS.p, u: BASE_GLYPHS.u }

const typeSections = () => {
    const w1 = ["p", "u"]
        .map(lane => {
            const rows = WEIGHTS.map(weight => {
                const spec = lockupSpec(lane, { weight })
                const L = lockupOf(spec)

                return lockupRow({ id: `w1-${lane}-${weight}`, key: "W1", lane, label: `${weight} ${WEIGHT_NAME[weight]}`, base: weight === 700, note: "", L, g: LANE_ICON[lane], nums: lockupNums(L, spec, "weight") })
            })

            return `<h3>${LANE_NAME[lane]}</h3>${rows.join("")}`
        })
        .join("")

    const w2 = ["p", "u"]
        .map(lane => {
            const rows = TRACKING[lane].map(tracking => {
                const spec = lockupSpec(lane, { tracking })
                const L = lockupOf(spec)
                const c = closest(tracking.v)
                const note = c.gap < 0 ? `letters overlap: ${c.pair} by ${n3(-c.gap)} em` : `closest letters, ${c.pair}: ${n3(c.gap)} em apart`

                return lockupRow({ id: `w2-${lane}-${slug(signed(tracking))}`, key: "W2", lane, label: `${signed(tracking)} em`, base: tracking.v === 0, note, L, g: LANE_ICON[lane], nums: lockupNums(L, spec, "tracking") })
            })

            return `<h3>${LANE_NAME[lane]}</h3>${rows.join("")}`
        })
        .join("")

    const s1 = ["p", "u"]
        .map(lane => `<h3>${LANE_NAME[lane]}</h3>${LEADING[lane].map(lead => stackedRow({ id: `s1-${lane}-${slug(signed(lead))}`, lane, lead, base: lead.v === 0 })).join("")}`)
        .join("")

    const l1 = ["p", "u"]
        .map(lane => {
            const rows = TEXT[lane].map(text => {
                const spec = lockupSpec(lane, { text })
                const L = lockupOf(spec)

                return lockupRow({ id: `l1-${lane}-${slug(text.s)}`, key: "L1", lane, label: `text ${text.s}`, base: text.s === LOCKUP_BASE[lane].text.s, note: `icon ${n2(L.iconEm)} em in round six's terms`, L, g: LANE_ICON[lane], nums: lockupNums(L, spec, "text") })
            })

            return `<h3>${LANE_NAME[lane]}</h3>${rows.join("")}`
        })
        .join("")

    const l2 = ["p", "u"]
        .map(lane => {
            const rows = GAP[lane].map(gap => {
                const spec = lockupSpec(lane, { gap })
                const L = lockupOf(spec)

                return lockupRow({ id: `l2-${lane}-${slug(gap.s)}`, key: "L2", lane, label: `gap ${gap.s}`, base: gap.s === LOCKUP_BASE[lane].gap.s, note: `${n2(L.gapCells)} cells in round six's terms`, L, g: LANE_ICON[lane], nums: lockupNums(L, spec, "gap") })
            })

            return `<h3>${LANE_NAME[lane]}</h3>${rows.join("")}`
        })
        .join("")

    return [
        section(
            "w1",
            "W1 / Weight",
            p(
                "Berkeley Mono from Medium to Black, each in its lane's base lockup so you always see the word beside the icon. Every weight is sized so the word's ink is the same fraction of the icon; Berkeley's ink height is 0.744 em at every weight, so the type size is identical in every row and only the stroke changes.",
                "Round four ruled Black out for the logo. It is back because you asked; nothing else about it has changed."
            ),
            w1
        ),
        section(
            "w2",
            "W2 / Tracking",
            p(
                "Extra space after every letter, in em. Only the word's length changes: the icon, the text height and the gap are untouched, and the gap still runs to the a's ink.",
                "Be aware of what round four already settled: -0.022 em (-1px at 46px) was cramped and +0.065 em (+3px) too open. That puts the live range between about -1/64 and +1/20. The outer steps are here because you asked; each row says how close its tightest letters get, and from -1/5 the l and t overlap."
            ),
            w2
        ),
        section(
            "s1",
            "S1 / Stacked leading",
            p(
                "altered over .computer, left-aligned so the period sits under the a, as you chose. It inherits the word's weight and tracking; leading, baseline to baseline in em, is the only change. Each row also gives the clear space between the two lines' ink, which is what the eye reads as the gap."
            ),
            s1
        ),
        section(
            "l1",
            "L1 / Text size against the icon",
            p(
                "The word's ink height, top of the d to the bottom of the round letters, as a fraction of the icon's height. The gap is held at the lane's base, 3/5 of the icon's width in P and 5/8 in U, so it grows and shrinks with the icon.",
                "Your round six pick, icon 1.25 em, is text 0.595 of the icon: P's 3/5 is that pick to within a hundredth. Your other favourite, 1.5 em, is text 0.496: the 1/2 rows. The large render holds the icon at 128px; the small ones hold the whole lockup at a height."
            ),
            l1
        ),
        section(
            "l2",
            "L2 / Gap",
            p(
                "From the icon's right edge to the a's ink, as a fraction of the icon's width. The text size is held at the lane's base.",
                "Your round six pick, a 1.25-cell gap beside a 1.25 em icon, is exactly 3/5 of the icon: 1.25 x 0.6 em over 1.25 em. So P's base is that pick, and U's 5/8 is the nearest power-of-two fraction."
            ),
            l2
        )
    ].join("")
}

//  ------------------------------------------------------------------ bases

const BASE_ROWS = [
    ["x1", "X1", "round four, exactly: bar 11 of 48, spikes 0.86 of the half"],
    ["canon", "Canon", "round six: X1 as rules on 64, bar 1/4"],
    ["p", "P base", "Canon V2 by proportion: bar 1/5, tip margin 1/10, diagonals 3/5"],
    ["u", "U base", "Canon V2 by unit: bar 14, vertical 28, diagonal 14, base 7"],
    ["pick", "U pick", "mine: the U base with diagonals 16 and base 8, sliver 2"]
]

const baseSpec = (g, lane) => {
    if (lane === "p")
        return `<span>bar ${fraction(g.bar)}</span><span>vertical ${fraction(g.vLen)}, tip margin ${fraction(g.tip)}</span><span>diagonal ${fraction(g.dLen)} = ${fraction(g.dLen / g.vLen)} x vertical</span><span>diagonal base ${fraction(g.dBase)} = ${fraction(g.dBase / g.bar)} x bar</span><span>sliver ${fraction(g.sliver)}</span>`

    return `<span>bar ${units(g.bar)}</span><span>vertical ${units(g.vLen)}, tip margin ${units(g.tip)}</span><span>diagonal ${units(g.dLen)}</span><span>diagonal base ${units(g.dBase)}</span><span>sliver ${units(g.sliver)}</span><span>all in units of 64</span>`
}

const overlay = () => {
    const lines = [
        ["x1", "o1", "X1"],
        ["p", "o2", "P base"],
        ["u", "o3", "U base"]
    ]

    return `<figure class="overlay"><svg viewBox="0 0 ${ICON} ${ICON}" aria-hidden="true"><rect width="${ICON}" height="${ICON}" class="ovbg"/>${lines
        .map(([k, cls]) => `<use href="#${glyphId(BASE_GLYPHS[k])}" class="ov ${cls}"/>`)
        .join("")}</svg><figcaption>${lines.map(([, cls, name]) => `<span class="${cls}">${name}</span>`).join(" ")} outlines, one on top of another at the same size. Every gap between two lines is a real difference.</figcaption></figure>`
}

const baseTable = () => {
    const cols = ["x1", "canon", "p", "u", "pick"].map(k => BASE_GLYPHS[k])
    const row = (label, f) => `<tr><td>${label}</td>${cols.map(g => `<td>${f(g, measure(g))}</td>`).join("")}</tr>`
    const both = v => `${simple(v)}<br/><small>${units(v)} of 64</small>`

    return `<div class="tbl"><table><thead><tr><th></th>${BASE_ROWS.map(([, name]) => `<th>${name}</th>`).join("")}</tr></thead><tbody>
${row("bar", g => both(g.bar))}
${row("vertical spike", g => both(g.vLen))}
${row("tip margin", g => both(g.tip))}
${row("vertical base", g => both(g.vBase))}
${row("diagonal spike", g => `${both(g.dLen)}<br/><small>${n2(g.dLen / g.vLen)} x vertical</small>`)}
${row("diagonal base", g => `${both(g.dBase)}<br/><small>${n2(g.dBase / g.bar)} x bar</small>`)}
${row("sliver", g => both(g.sliver))}
${row("apex angles", (g, m) => `${n2(m.apexV)}&deg; / ${n2(m.apexD)}&deg;`)}
${row("diagonals rise", (g, m) => `${n2(m.dRise * 64)} of 64`)}
${row("bar crisp at", g => `${crispAt(g.bar)}px and multiples`)}
</tbody></table></div>`
}

const basesSection = () => {
    const items = BASE_ROWS.map(([k, label]) => ({ id: `base-${k}`, label, glyph: BASE_GLYPHS[k], base: false }))

    return section(
        "bases",
        "Bases / X1, canon, and the two new lanes",
        p(
            "X1 and canon for reference, then the two anchors every set below varies from, and my pick for the U lane. X1 and canon are drawn from round six's own parameter objects, and the build compares them with round six's renders: no edge moves more than about a fifth of a pixel at 512px, all of it from drawing the curve more finely.",
            "What to look at first: the P base's bar is a fifth, thinner than X1's 0.229 and canon's quarter, as you asked. Its vertical spikes stop at 2/5, a little short of X1's 0.43, so the star sits smaller in the square; the 17/40 row in I2 is closest to X1. The U base keeps canon's spikes with a 7/32 bar, but its diagonals are half the vertical and rise only 2.9 units over the bar against X1's 3.6, which is why I offer the U pick beside it.",
            "<b>The U pick, and why.</b> The U base with its diagonals at 16 and their base at 8: a quarter and an eighth of the side. They rise 4.3 units, a little more than canon's 3.9, which you asked for in round six, and base half the length keeps them the vertical's triangle (14 of 28). The sliver is 2, one pixel at 32px; canon's 1 is gone below 64px. One limit the U lane cannot get round: no bar between 1/8 and 1/4 is crisp at 16px, because a centred bar there must be 2, 4 or 6 pixels. The industry answer is a separate 16px cut that snaps the bar to whole pixels. I have not drawn it this round."
        ),
        `${strip(items)}${items
            .map((it, i) => {
                const lane = it.label.startsWith("P") ? "p" : "u"
                const facts = iconFacts(it.glyph, lane)

                return iconRow({ ...it, lane: "", note: BASE_ROWS[i][2], glyph: it.glyph }, "BASE", baseSpec(it.glyph, lane), facts)
            })
            .join("")}${overlay()}${baseTable()}`
    )
}

//  ------------------------------------------------------------------ construction, notes, open

const sheet = (file, alt) => `<img class="sheet" src="sheets/${file}.png" width="1080" alt="${alt}" loading="lazy"/>`

const constructionSection = () =>
    section(
        "construction",
        "Construction / both bases, drawn in full",
        p(
            "Each lane's base, measured in its own terms: fractions of the side for P, units of 64 for U. The orange grid follows the lane too: fifths, tenths and twentieths for P; units, fours and eights for U. Then the star with every triangle drawn whole, and the two ways I5 places the curve.",
            "These are drawings, so they stay on their dark board whichever mode the page is in."
        ),
        [
            sheet("01-p-construction", "P base construction"),
            sheet("02-p-star", "P base star"),
            sheet("03-u-construction", "U base construction"),
            sheet("04-u-star", "U base star"),
            sheet("05-curve-fit", "Curve fit against stretch")
        ].join("")
    )

const FONT_ROWS = [
    ["font-kerning: normal or none", "applies the font's kerning pairs", "none at all: no kern feature and no kern table. Its only positioning is for accents", "identical"],
    ["font-optical-sizing: none", "follows an optical-size axis", "no such axis. The variable font's axes are weight, width and slant", "identical"],
    ["text-rendering: optimizeLegibility, geometricPrecision or optimizeSpeed", "turns kerning and ligatures on or off", "nothing for these letters to turn on", "identical"],
    ["font-variant-ligatures: none, or font-feature-settings: \"calt\" 0", "turns off contextual alternates", "its coding ligatures (->, ..., ==) live here, but none forms inside altered.computer", "identical for the logo; matters for code"]
]

const notesSection = () =>
    section(
        "notes",
        "Notes / your questions",
        `${p(
            "<b>Kerning, optical sizing and text-rendering.</b> I rendered altered.computer and altered in Chromium under each setting, from both the static Bold and the variable font at 700, and compared them pixel for pixel. Every setting gave an identical image. The table says why."
        )}<div class="tbl"><table><thead><tr><th>setting</th><th>what it does</th><th>what Berkeley Mono has</th><th>result</th></tr></thead><tbody>${FONT_ROWS.map(r => `<tr>${r.map(c => `<td>${c.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>${p(
            "The logo never goes through a browser's text engine at all: the word is outlined from the font file and placed glyph by glyph, which is the same as kerning and ligatures off. For site text in Berkeley Mono, set font-variant-ligatures: none if you do not want -> and ... to join into ligatures. The other three are harmless and change nothing. The static Bold and the variable font at 700 differ on 664 of 130,560 pixels, at most 76 of 255 levels, all on letter edges: the static cut is the variable font rounded to whole font units, which moves no point more than 0.6 thousandths of an em.",
            "<b>The zigzag in round six's curve panels</b> was not a rendering fault. It was the star: the bottom-left diagonal spike and the left half of the bottom vertical spike, cut out of the ink as they should be. The panel cropped the mark to its bottom-left quarter, so they showed up as notches with nothing to say what they were. The curve-fit sheet above outlines every spike in pink, so the same notches read as spikes.",
            "<b>Why round five's B6 and R75 cuts looked so thin.</b> Those marks were designed inside a frame, where the drawing only gets the middle of the tile, so its bar was drawn thin for that smaller space. Round five took the frame away and grew the drawing to fill the tile, but kept the bar at its old thickness instead of growing it too. Like enlarging a photo and keeping one line at its original width. X1 was never made that way, which is why it kept its weight.",
            "<b>Text as outlines.</b> From this round, every lockup measures the word by its ink alone, as if outlined in Illustrator: no side bearing, no em box. The gap runs from the icon's edge to the a's ink, and the word's ink middle sits on the icon's middle."
        )}`,
        ""
    )

const openSection = () =>
    section(
        "open",
        "Open for round eight",
        `<ol class="open">
<li>For each icon set, I1 to I6: a P pick, a U pick, or neither. Name the row by its value, for example "I1 P 7/32".</li>
<li>Whether one lane leads, or the final mark mixes picks from both.</li>
<li>The U pick: adopt it as the U base, or keep the base as you defined it.</li>
<li>W1 weight and W2 tracking.</li>
<li>S1 leading.</li>
<li>L1 text size and L2 gap, per lane.</li>
<li>Whether to draw a pixel-snapped 16px cut: the only way a bar between 1/8 and 1/4 can be crisp at 16px.</li>
</ol>`,
        ""
    )

const INDEX = [
    ["read", "Read this first"],
    ["bases", "Bases"],
    ["construction", "Construction"],
    ...ICON_SETS.map(s => [s.key, `${s.key.toUpperCase()} ${s.title}`]),
    ["w1", "W1 Weight"],
    ["w2", "W2 Tracking"],
    ["s1", "S1 Leading"],
    ["l1", "L1 Text size"],
    ["l2", "L2 Gap"],
    ["notes", "Notes"],
    ["open", "Open"]
]

const readSection = () =>
    `<section id="read"><h2>Read this first</h2>${p(
        "<b>One row per option.</b> The large render takes half the page, up to 512px for an icon. Its real sizes sit beside it, and for icons, what a 1x screen or a favicon gets at 16 and 32px, each pixel enlarged. The number the set varies is highlighted in each row's numbers. Rows marked base are the lane's anchor: every other row in a set differs from it in exactly one thing. Each icon set opens with a strip of all its options side by side; click one to jump to its row.",
        "<b>P and U.</b> P, your proportion lane, states every number as a fraction, and its rules carry through: the diagonals are 3/5 of the vertical, so when the vertical grows they do too. U, my unit lane, states every number in 64ths of the side, and each one stands alone, so a change moves only that number. In both lanes a vertical spike's base equals the bar.",
        "<b>Sizes are real.</b> Every mark and lockup here is drawn live from one shared outline, so 16px is 16 CSS pixels at your screen's own sharpness. <b>Light and dark:</b> the switch in the top bar, or the D key, flips every render in place.",
        "<b>Set aside:</b> the frame, as you asked. Every icon here is the cut tile."
    )}<nav class="toc" id="index">${INDEX.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("")}</nav></section>`

//  ------------------------------------------------------------------ page

const body = () => {
    const html = [readSection(), basesSection(), constructionSection(), ...ICON_SETS.map(iconSection), typeSections(), notesSection(), openSection()].join("\n")

    return `${defsBlock()}\n${html}`
}

const page7 = {
    title: "ROUND 7 / CANON V2, TWO LANES",
    lede: "X1 rebuilt twice, by two methods. P, your proportion lane: every number a simple fraction of something more prominent, starting from a bar of one fifth. U, my unit lane: every number a whole count of 64ths, placed for the pixel grid. Each lane varies one thing at a time against its own base, for the icon, the word, the stacked text and the lockup.",
    body
}

export { page7, INDEX }
