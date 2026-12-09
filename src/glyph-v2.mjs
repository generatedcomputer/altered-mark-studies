//  Canon V2: the X1 family rebuilt for round seven's two lanes.
//
//  Every number here is a fraction of the square's side, so one construction serves
//  both lanes. The proportion lane states its numbers as simple fractions (a fifth, a
//  tenth); the unit lane states them in 64ths. Only the statement differs: a fifth
//  and 12.8 units are the same width.
//
//  The mark is returned as ink, not as a mask: the square minus the funnel and the six
//  spikes, unioned and subtracted into plain polygons. That is what lets the gallery
//  draw it as one path in any colour, and it is the merged, overlap-free outline the
//  final exports need.

import polygonClipping from "polygon-clipping"

import { EASE } from "./geom.mjs"

//  The curve is sampled until no chord strays more than this from it. A ten-thousandth
//  of the side is 0.05px at 512px, well under what any render can show.
const TOLERANCE = 1e-4

/**
 * One glyph, every dimension a fraction of the side.
 *
 * @remarks
 * `tip` is the margin from a vertical spike's apex to the square's edge, so the vertical
 * spike reaches `1/2 - tip` from the centre. `fit` is how the expo-out curve is placed
 * in its box: "stretch" pulls it to the box's full width, "fit" keeps the curve's own
 * square proportions, anchors it at the mouth and runs flat from there to the centre.
 */
const glyph = ({ id, bar, tip, vBase = bar, dLen, dBase, sliver, fit = "stretch", ease = "expoOut" }) => ({
    id,
    bar,
    tip,
    vLen: 1 / 2 - tip,
    vBase,
    dLen,
    dBase,
    sliver,
    fit,
    ease
})

/** Round six's glyph objects (X1, canon) restated as fractions, read from the objects themselves. */
const fromR6 = (g, id) =>
    glyph({
        id,
        bar: g.bar / g.field,
        tip: (g.field / 2 - g.vLen) / g.field,
        vBase: g.vBase / g.field,
        dLen: g.dLen / g.field,
        dBase: g.dBase / g.field,
        sliver: (1 - g.mouth) / 2
    })

/** Every derived position and quantity the sheets and tables report. */
const measure = g => {
    const barTop = 1 / 2 - g.bar / 2
    const drop = barTop - g.sliver
    const angle = (base, len) => (2 * Math.atan(base / 2 / len) * 180) / Math.PI

    return {
        barTop,
        barBottom: 1 / 2 + g.bar / 2,
        drop,
        //  How wide the curve's box is: the whole left half when stretched, its own height when fitted.
        curveW: g.fit === "fit" ? Math.min(drop, 1 / 2) : 1 / 2,
        tipY: g.tip,
        vVisible: g.vLen - g.bar / 2,
        //  How far a diagonal's apex rises above the bar's edge: the part that shows.
        dRise: g.dLen / Math.SQRT2 - g.bar / 2,
        apexV: angle(g.vBase, g.vLen),
        apexD: angle(g.dBase, g.dLen)
    }
}

//  Recursive midpoint subdivision: dense where the curve bends, sparse where it is flat.
const sample = (f, t0, t1, out, depth = 0) => {
    const a = f(t0)
    const b = f(t1)
    const tm = (t0 + t1) / 2
    const m = f(tm)
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const off = Math.abs(dy * (m[0] - a[0]) - dx * (m[1] - a[1])) / (Math.hypot(dx, dy) || 1)

    if (off > TOLERANCE && depth < 16) {
        sample(f, t0, tm, out, depth + 1)
        sample(f, tm, t1, out, depth + 1)
    } else out.push(b)
}

/** The funnel's top edge, mouth to the right-hand side, in field coordinates (y down). */
const topEdge = g => {
    const m = measure(g)
    const e = EASE[g.ease]
    const f = t => [m.curveW * t, g.sliver + e(t) * m.drop]
    const pts = [f(0)]

    //  Sixteen even spans first, so subdivision cannot skip past the bend.
    for (let i = 0; i < 16; i++) sample(f, i / 16, (i + 1) / 16, pts)

    if (m.curveW < 1 / 2) pts.push([1 / 2, m.barTop])

    pts.push([1, m.barTop])

    return pts
}

const triangle = (deg, len, base) => {
    const r = (deg * Math.PI) / 180
    const d = [Math.cos(r), Math.sin(r)]
    const n = [-d[1], d[0]]
    const c = 1 / 2

    return [
        [c + d[0] * len, c + d[1] * len],
        [c + (n[0] * base) / 2, c + (n[1] * base) / 2],
        [c - (n[0] * base) / 2, c - (n[1] * base) / 2]
    ]
}

/** The six spikes: vertical pair, then the four diagonals. No horizontal: the bar is the horizontal. */
const spikes = g => [
    triangle(90, g.vLen, g.vBase),
    triangle(270, g.vLen, g.vBase),
    ...[45, 135, 225, 315].map(a => triangle(a, g.dLen, g.dBase))
]

const ring = pts => [...pts, pts[0]]

/** The voids: funnel with its bar, and the six spikes, as closed rings. */
const voids = g => {
    const top = topEdge(g)
    const bottom = top.map(([x, y]) => [x, 1 - y]).reverse()

    return [ring([...top, ...bottom]), ...spikes(g).map(ring)]
}

/**
 * The ink: the square with every void subtracted.
 *
 * @remarks
 * The bar runs edge to edge, so the result is always two pieces, the half above and the
 * half below, neither with a hole. Anything else means a spike or the funnel has cut
 * somewhere it should not, so it throws.
 */
const ink = g => {
    const square = [ring([[0, 0], [1, 0], [1, 1], [0, 1]])]
    const out = polygonClipping.difference([square], ...voids(g).map(r => [r]))

    if (out.length !== 2 || out.some(poly => poly.length !== 1)) throw new Error(`${g.id}: expected two solid halves, got ${out.length} pieces`)

    return out
}

const round = (n, digits) => {
    const k = 10 ** digits
    const v = Math.round(n * k) / k

    return Object.is(v, -0) ? "0" : String(v)
}

/** A multipolygon as one SVG path, scaled from the unit field to `size`. */
const pathOf = (polys, { size = 1024, digits = 2, x = 0, y = 0 } = {}) =>
    polys
        .flatMap(poly => poly)
        .map(r => `M${r.slice(0, -1).map(([px, py]) => `${round(x + px * size, digits)} ${round(y + py * size, digits)}`).join("L")}Z`)
        .join("")

/** Shoelace area of the ink, as a fraction of the square. Used by the X1 check. */
const area = polys =>
    polys
        .flatMap(poly => poly.map((r, i) => (i ? -1 : 1) * Math.abs(r.slice(0, -1).reduce((s, [x0, y0], k, arr) => {
            const [x1, y1] = arr[(k + 1) % arr.length]

            return s + x0 * y1 - x1 * y0
        }, 0) / 2)))
        .reduce((a, b) => a + b, 0)

/**
 * The smallest size, in pixels, at which the bar's edges land on whole pixels.
 *
 * @remarks
 * The bar is centred, so its top edge sits at `S * (1 - bar) / 2` and the bottom edge
 * mirrors it. Both are whole exactly when that is, and then at every multiple of S too.
 * A fifth gives 5: whole at 5, 10, 20, 40 and 80px, never at 16, 32, 64 or any power of two.
 */
const crispAt = bar => {
    for (let s = 1; s <= 1024; s++) {
        const edge = (s * (1 - bar)) / 2

        if (Math.abs(edge - Math.round(edge)) < 1e-9) return s
    }

    return null
}

export { glyph, fromR6, measure, topEdge, spikes, voids, ink, pathOf, area, crispAt }
