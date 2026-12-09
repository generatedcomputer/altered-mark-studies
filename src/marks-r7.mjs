//  Round seven. Canon V2 in two lanes, each anchored on X1:
//
//  P, the proportion lane, is the operator's. Every number is a simple fraction of
//  something more prominent: the bar of the side, the spikes of the bar or the half,
//  the sliver of the tip margin. A change carries through: when the vertical spike
//  grows, the diagonals that are three fifths of it grow too.
//
//  U, the unit lane, is mine. Every number is a whole count of 64ths of the side,
//  chosen so edges land on pixels. A change moves only its own number, apart from the
//  vertical spike's base, which is the bar by rule in both lanes.
//
//  Each variant set changes one thing against its lane's base. Values are listed in
//  ascending order; `base` marks the lane's anchor.

import { glyph, fromR6 } from "./glyph-v2.mjs"
import { x1, canon } from "./glyph.mjs"

/** A fraction kept whole, so labels show the rule rather than a float. */
const fr = (n, d = 1) => ({ n, d, v: n / d, s: d === 1 ? String(n) : `${n}/${d}` })

const gcd = (a, b) => (b ? gcd(b, a % b) : a)

const reduce = f => {
    const k = gcd(Math.abs(f.n), f.d) || 1

    return fr(f.n / k, f.d / k)
}

const times = (a, b) => reduce(fr(a.n * b.n, a.d * b.d))

const signed = f => (f.v > 0 ? `+${f.s}` : f.v < 0 ? `-${fr(-f.n, f.d).s}` : "0")

const slug = s => s.replace(/\+/g, "p").replace(/-/g, "m").replace(/\//g, "-").replace(/ /g, "").replace(/[^a-z0-9-]/gi, "")

//  ------------------------------------------------------------------ lanes

const P_BASE = { bar: fr(1, 5), tip: fr(1, 10), dK: fr(3, 5), dBase: { of: "bar", k: fr(3, 5) }, sliver: fr(1, 20), fit: "stretch" }

//  Units of 64. The diagonal is half the vertical and its base half the bar, so all six
//  spikes are one triangle, as in the P base.
const U_BASE = { bar: 14, vLen: 28, dLen: 14, dBase: 7, sliver: 1, fit: "stretch" }

const pGlyph = (id, s) => {
    const bar = s.bar.v
    const vLen = 1 / 2 - s.tip.v

    return glyph({
        id,
        bar,
        tip: s.tip.v,
        vBase: bar,
        dLen: s.dK.v * vLen,
        dBase: s.dBase.of === "bar" ? s.dBase.k.v * bar : s.dBase.k.v,
        sliver: s.sliver.v,
        fit: s.fit
    })
}

const uGlyph = (id, s) =>
    glyph({ id, bar: s.bar / 64, tip: (32 - s.vLen) / 64, vBase: s.bar / 64, dLen: s.dLen / 64, dBase: s.dBase / 64, sliver: s.sliver / 64, fit: s.fit })

const LANES = {
    p: { key: "p", name: "P", title: "Proportion", build: pGlyph, base: P_BASE },
    u: { key: "u", name: "U", title: "Unit", build: uGlyph, base: U_BASE }
}

//  ------------------------------------------------------------------ icon sets

const opt = (label, note, spec, base = false) => ({ label, note, spec, base })

//  `label` is the varied value in the lane's own terms; `note` says what it is in plain
//  words. Each option's spec is merged over its lane's base.
const ICON_SETS = [
    {
        key: "i1",
        title: "Bar",
        varies: "the bar's height, as a fraction of the side",
        p: [
            opt("3/16", "12 of 64, the U lane's thinnest", { bar: fr(3, 16) }),
            opt("1/5", "one part in five: two parts above, the bar, two below", { bar: fr(1, 5) }, true),
            opt("5/24", "a 24ths step between a fifth and 7/32", { bar: fr(5, 24) }),
            opt("7/32", "14 of 64: the U base's bar", { bar: fr(7, 32) }),
            opt("9/40", "halfway between a fifth and a quarter", { bar: fr(9, 40) }),
            opt("11/48", "X1's own bar", { bar: fr(11, 48) })
        ],
        u: [
            opt("12/64", "3/16", { bar: 12 }),
            opt("13/64", "", { bar: 13 }),
            opt("14/64", "7/32, just under X1's 14.67", { bar: 14 }, true),
            opt("15/64", "", { bar: 15 }),
            opt("16/64", "1/4: round six's canon", { bar: 16 })
        ]
    },
    {
        key: "i2",
        title: "Vertical spike",
        varies: "how far the vertical spikes reach from the centre. The tip margin is what is left to the edge",
        p: [
            opt("2/5", "tip margin 1/10", { tip: fr(1, 10) }, true),
            opt("17/40", "tip margin 3/40, the step between; X1 reaches 0.43", { tip: fr(3, 40) }),
            opt("9/20", "tip margin 1/20", { tip: fr(1, 20) })
        ],
        u: [
            opt("24/64", "tip margin 8", { vLen: 24 }),
            opt("25/64", "tip margin 7", { vLen: 25 }),
            opt("26/64", "tip margin 6", { vLen: 26 }),
            opt("27/64", "tip margin 5; X1 reaches 27.5", { vLen: 27 }),
            opt("28/64", "tip margin 4: canon's", { vLen: 28 }, true)
        ]
    },
    {
        key: "i3",
        title: "Diagonal spike length",
        varies: "how far the four diagonal spikes reach from the centre",
        p: [fr(2, 5), fr(1, 2), fr(3, 5), fr(7, 10), fr(4, 5)].map(dK =>
            opt(`${dK.s} x vertical`, `${times(dK, fr(2, 5)).s} of the side`, { dK }, dK.s === "3/5")
        ),
        u: [
            opt("14/64", "half the vertical's 28", { dLen: 14 }, true),
            opt("15/64", "", { dLen: 15 }),
            opt("16/64", "", { dLen: 16 }),
            opt("17/64", "canon's 16.8, rounded", { dLen: 17 }),
            opt("18/64", "", { dLen: 18 })
        ]
    },
    {
        key: "i4",
        title: "Diagonal spike base",
        varies: "how wide each diagonal spike is where it crosses the centre",
        p: [
            opt("1/10 of side", "half the bar", { dBase: { of: "square", k: fr(1, 10) } }),
            opt("3/5 x bar", "3/25 of the side: the same triangle as the vertical", { dBase: { of: "bar", k: fr(3, 5) } }, true),
            opt("3/20 of side", "3/4 of the bar", { dBase: { of: "square", k: fr(3, 20) } }),
            opt("4/5 x bar", "4/25 of the side", { dBase: { of: "bar", k: fr(4, 5) } }),
            opt("1 x bar", "2/10 of the side: as wide as the bar", { dBase: { of: "bar", k: fr(1, 1) } })
        ],
        u: [
            opt("7/64", "half the bar: the same triangle as the vertical", { dBase: 7 }, true),
            opt("8/64", "", { dBase: 8 }),
            opt("10/64", "", { dBase: 10 }),
            opt("12/64", "", { dBase: 12 }),
            opt("14/64", "as wide as the bar", { dBase: 14 })
        ]
    },
    {
        key: "i5",
        title: "Curve fit",
        varies: "how the expo-out curve is placed in its box. The sliver is zero in this set so only the method differs",
        p: [
            opt("stretch", "pulled to the box's full width, mouth to centre: what every round so far has done", { fit: "stretch", sliver: fr(0, 1) }, true),
            opt("fit + extend", "the curve's own square shape, anchored at the mouth, then flat to the centre", { fit: "fit", sliver: fr(0, 1) })
        ],
        u: [
            opt("stretch", "pulled to the box's full width, mouth to centre", { fit: "stretch", sliver: 0 }, true),
            opt("fit + extend", "the curve's own square shape, anchored at the mouth, then flat to the centre", { fit: "fit", sliver: 0 })
        ]
    },
    {
        key: "i6",
        title: "Sliver",
        varies: "the ink left above and below the mouth at the left edge, which insets the curve from the top and the bottom",
        p: [
            opt("1/40", "1/4 of the tip margin", { sliver: fr(1, 40) }),
            opt("1/20", "1/2 of the tip margin", { sliver: fr(1, 20) }, true),
            opt("3/50", "3/5 of the tip margin", { sliver: fr(3, 50) }),
            opt("3/40", "3/4 of the tip margin", { sliver: fr(3, 40) }),
            opt("2/25", "4/5 of the tip margin", { sliver: fr(2, 25) }),
            opt("1/10", "2/20: equal to the tip margin", { sliver: fr(1, 10) }),
            opt("3/20", "", { sliver: fr(3, 20) })
        ],
        u: [
            opt("1/64", "canon's", { sliver: 1 }, true),
            opt("2/64", "", { sliver: 2 }),
            opt("3/64", "", { sliver: 3 }),
            opt("4/64", "1/16: one pixel at 16px", { sliver: 4 }),
            opt("6/64", "", { sliver: 6 }),
            opt("8/64", "1/8", { sliver: 8 })
        ]
    }
]

const iconVariants = (set, lane) =>
    set[lane].map(o => {
        const L = LANES[lane]
        const id = `${set.key}-${lane}-${slug(o.label)}`

        const full = { ...L.base, ...o.spec }

        return { ...o, id, set: set.key, lane, full, glyph: L.build(id, full) }
    })

//  ------------------------------------------------------------------ type sets

const WEIGHTS = [500, 600, 700, 800, 900]

const P_STEPS = [fr(1, 40), fr(1, 20), fr(1, 10), fr(1, 5)]
const U_STEPS = [fr(1, 64), fr(1, 32), fr(1, 16), fr(1, 8), fr(1, 4)]

//  Both signs of every step, ascending, with zero between.
const both = steps => [...steps.map(f => fr(-f.n, f.d)).reverse(), fr(0, 1), ...steps]

const TRACKING = { p: both(P_STEPS), u: both(U_STEPS) }

//  Leading is baseline to baseline in em: 1 plus the step. Each lane adds one wide step.
const LEADING = { p: [...both(P_STEPS), fr(2, 5)], u: [...both(U_STEPS), fr(1, 2)] }

//  Text height is the word's ink height as a fraction of the icon's height; the gap is
//  a fraction of the icon's width, from its edge to the first letter's ink.
const TEXT = { p: [fr(3, 10), fr(2, 5), fr(1, 2), fr(3, 5), fr(7, 10), fr(4, 5)], u: [fr(3, 8), fr(1, 2), fr(5, 8), fr(3, 4), fr(7, 8)] }
const GAP = { p: [fr(3, 10), fr(2, 5), fr(1, 2), fr(3, 5), fr(7, 10), fr(4, 5), fr(9, 10)], u: [fr(1, 4), fr(3, 8), fr(1, 2), fr(5, 8), fr(3, 4), fr(7, 8)] }

//  Round six's favourite was icon 1.25 em with a 1.25-cell gap. In this round's terms
//  that is text 0.595 of the icon and a gap of exactly 3/5 of it, so P's base is that
//  pick and U's is the nearest power-of-two fraction.
const LOCKUP_BASE = {
    p: { weight: 700, tracking: fr(0, 1), text: fr(3, 5), gap: fr(3, 5) },
    u: { weight: 700, tracking: fr(0, 1), text: fr(5, 8), gap: fr(5, 8) }
}

//  My pick for the U lane, offered beside the bases rather than as one: the U base with
//  diagonals at 16 and their base at 8, a quarter and an eighth of the side. At 14 the
//  diagonals rise 2.9 units over the bar, less than X1's 3.6; at 16 they rise 4.3,
//  and base half the length keeps them the vertical's triangle. Sliver 2: one pixel at 32px.
const U_PICK = { ...U_BASE, dLen: 16, dBase: 8, sliver: 2 }

const BASE_GLYPHS = {
    x1: fromR6(x1(), "x1"),
    canon: fromR6(canon(), "canon"),
    p: pGlyph("base-p", P_BASE),
    u: uGlyph("base-u", U_BASE),
    pick: uGlyph("pick-u", U_PICK)
}

export { fr, reduce, signed, slug, LANES, P_BASE, U_BASE, U_PICK, ICON_SETS, iconVariants, WEIGHTS, TRACKING, LEADING, TEXT, GAP, LOCKUP_BASE, BASE_GLYPHS }
