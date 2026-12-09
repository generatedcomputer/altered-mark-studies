//  Lockups from round seven on: the word is treated as outlined artwork, measured by
//  its ink and nothing else, and everything is a fraction of the icon.
//
//  Two numbers define a horizontal lockup:
//
//  - text: the word's ink height, top of the tallest letter to the bottom of the
//    lowest, as a fraction of the icon's height.
//  - gap: the space from the icon's right edge to the first letter's ink, as a
//    fraction of the icon's width.
//
//  The word's ink middle sits on the icon's middle. Side bearings, the em and the
//  cell play no part; they only matter for tracking, which is still in em.

import { setLine, FACES } from "./type.mjs"

//  The icon is drawn on a 1024 field, so a lockup's coordinates are in icon 1024ths.
const ICON = 1024

//  Words are kept at the font's own size, 1000 units to the em, and scaled into place,
//  so their coordinates stay whole font units.
const EM = 1000

const faceKey = weight => {
    const key = `bm${weight}`

    if (!FACES[key]) throw new Error(`no Berkeley Mono face for weight ${weight}`)

    return key
}

/** A word at 1000 units to the em, baseline at y = 0, pen starting at x = 0. */
const word = ({ weight = 700, tracking = 0, text = "altered" }) => {
    const line = setLine(faceKey(weight), text, { size: EM, tracking })

    return { id: `w${weight}-${String(tracking).replace("-", "m").replace(".", "_")}-${text.replace(".", "dot")}`, d: line.d, ink: line.ink, cells: line.cells }
}

const close = (a, b) => Math.abs(a - b) < 1e-6

/**
 * Places a word against a 1024 icon.
 *
 * @remarks
 * Returns the scale and offset that map the 1000-unit word into the lockup, plus the
 * lockup's width. The placement is checked against what was asked, so a slip in the
 * arithmetic fails the build instead of shipping a lockup that is not what it says.
 */
const lockup = ({ weight = 700, tracking = 0, text, gap }) => {
    const w = word({ weight, tracking })
    const inkH = w.ink.y2 - w.ink.y1
    const k = (text * ICON) / inkH
    const tx = ICON + gap * ICON - w.ink.x1 * k
    const ty = ICON / 2 - ((w.ink.y1 + w.ink.y2) / 2) * k

    const placed = { x1: tx + w.ink.x1 * k, x2: tx + w.ink.x2 * k, y1: ty + w.ink.y1 * k, y2: ty + w.ink.y2 * k }

    if (!close(placed.x1 - ICON, gap * ICON) || !close(placed.y2 - placed.y1, text * ICON) || !close((placed.y1 + placed.y2) / 2, ICON / 2))
        throw new Error(`lockup placement off: text ${text}, gap ${gap}`)

    return {
        word: w,
        k,
        tx,
        ty,
        width: placed.x2,
        height: ICON,
        //  The same numbers in round six's terms, so they can be compared with what was picked.
        iconEm: inkH / EM / text,
        gapCells: (gap * inkH) / EM / text / 0.6
    }
}

/**
 * The stacked text: altered over .computer, both starting on the same cell.
 *
 * @remarks
 * `lead` is baseline to baseline in em. The box is the union of both lines' ink.
 */
const stacked = ({ lead, weight = 700 }) => {
    const top = word({ weight, text: "altered" })
    const bottom = word({ weight, text: ".computer" })
    const dy = lead * EM

    const box = {
        x1: Math.min(top.ink.x1, bottom.ink.x1),
        y1: top.ink.y1,
        x2: Math.max(top.ink.x2, bottom.ink.x2),
        y2: dy + bottom.ink.y2
    }

    return {
        top,
        bottom,
        dy,
        box,
        //  The clear space between the lines' ink, in em: what the eye reads as the gap.
        between: (dy + bottom.ink.y1 - top.ink.y2) / EM
    }
}

export { ICON, EM, word, lockup, stacked, faceKey }
