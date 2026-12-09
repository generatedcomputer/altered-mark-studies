//  Round seven construction drawings. One drawing per lane base, labelled in that
//  lane's own terms: fractions of the side for P, 64ths for U. The geometry is the
//  same code either way; only the words on the measuring tapes differ.

import { EASE } from "./geom.mjs"
import { measure, ink, pathOf, topEdge, spikes } from "./glyph-v2.mjs"
import { D, text, header, sheet, bounds } from "./sheetkit.mjs"
import { INK, seg, tag, dim, point, outline, grid } from "./annotate.mjs"

const n2 = v => String(Number(v.toFixed(2)))

//  The simplest fraction a share of the side is, from the denominators this project uses.
const asFraction = v => {
    for (const d of [1, 2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 48, 50, 64, 80, 100]) {
        const n = v * d

        if (Math.abs(n - Math.round(n)) < 1e-9) return d === 1 ? String(Math.round(n)) : `${Math.round(n)}/${d}`
    }

    return n2(v)
}

const units = v => n2(v * 64)

/** How each lane states a length. U adds the fraction when the unit count reduces to one. */
const SAY = {
    p: v => asFraction(v),
    u: v => {
        const f = asFraction(v)

        return f.includes("/") && !f.endsWith("/64") ? `${units(v)} = ${f}` : units(v)
    }
}

//  Coordinates are stated bare: a fraction in P, a unit count in U.
const AT = { p: v => asFraction(v), u: v => units(v) }

const LANE_TITLE = { p: "P / PROPORTION", u: "U / UNIT" }

//  Fraction grid for the proportion lane: twentieths thin, tenths medium, fifths thick.
const fractionGrid = ({ ox, oy, size, color = INK.grid }) => {
    const out = []

    for (let i = 0; i <= 20; i++) {
        const fifth = i % 4 === 0
        const tenth = i % 2 === 0
        const w = fifth ? 1.4 : tenth ? 0.9 : 0.5
        const op = fifth ? 0.75 : tenth ? 0.45 : 0.2
        const at = (i / 20) * size

        out.push(`<rect x="${n2(ox + at - w / 2)}" y="${oy}" width="${w}" height="${size}" fill="${color}" fill-opacity="${op}"/>`)
        out.push(`<rect x="${ox}" y="${n2(oy + at - w / 2)}" width="${size}" height="${w}" fill="${color}" fill-opacity="${op}"/>`)
    }

    return out.join("")
}

const laneGrid = (lane, ox, oy, size, color) => (lane === "p" ? fractionGrid({ ox, oy, size, color }) : grid({ ox, oy, size, field: 64, color }))

/** The mark drawn over its grid, with the grid repeated darker where it crosses ink. */
const gridded = (g, lane, ox, oy, size, inkColor = D.fg) => {
    const d = pathOf(ink(g), { size, x: ox, y: oy })
    const id = `gi-${g.id}-${ox}-${oy}`

    return [
        laneGrid(lane, ox, oy, size),
        `<path d="${d}" fill="${inkColor}"/>`,
        `<clipPath id="${id}"><path d="${d}"/></clipPath>`,
        `<g clip-path="url(#${id})">${laneGrid(lane, ox, oy, size, INK.gridOnInk)}</g>`
    ].join("")
}

const axisLabels = (lane, ox, oy, size) => {
    const ticks = lane === "p" ? [0, 1, 2, 3, 4, 5].map(i => [i / 5, i === 0 ? "0" : i === 5 ? "1" : `${i}/5`]) : [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [i / 8, String(i * 8)])
    const out = []

    for (const [v, label] of ticks) {
        //  Zero is the corner, which the dimension lines already mark and cross.
        if (v === 0) continue
        if (v < 1) out.push(text(label, { x: ox + v * size, y: oy - 8, size: 11, fill: INK.grid, anchor: "middle" }))
        //  Sat just above its tick: in P the bar's edges fall on 2/5 and 3/5, and their
        //  dimension lines would strike a centred label through.
        out.push(text(label, { x: ox - 8, y: oy + v * size - 3, size: 11, fill: INK.grid, anchor: "end" }))
    }

    return out.join("")
}

const legend = (y, rows) =>
    rows
        .map(([color, label], i) => `<rect x="30" y="${y + i * 22 - 10}" width="14" height="14" fill="${color}"/>${text(label, { x: 54, y: y + i * 22 + 2, size: 12, fill: D.mute })}`)
        .join("")

//  Each marker's tag offset, in sheet pixels: the 99% point sits right under the upper-left
//  diagonal's tip, so its tag goes up and to the left of it.
const MARKERS = [
    [0.1, "50% at t=0.1", [10, 22]],
    [1 / 3, "90% at t=1/3", [20, 32]],
    [2 / 3, "99% at t=2/3", [-112, -36]]
]

const ease = t => EASE.expoOut(t)

//  The curve proper, without the flat run to the right edge that topEdge appends.
const curveOnly = g => {
    const m = measure(g)

    return topEdge(g).filter(([x]) => x <= m.curveW + 1e-12)
}

//  --------------------------------------------------------------- construction

const constructionSheet = (g, lane, title) => {
    const m = measure(g)
    const say = SAY[lane]
    const S = 600
    const ox = 210
    const oy = 170
    const P = (x, y) => [ox + x * S, oy + y * S]
    const box = bounds()
    const parts = []

    parts.push(
        header(`CONSTRUCTION / ${title}`, [
            lane === "p"
                ? "orange grid: thin = 1/20 of the side, medium = 1/10, thick = 1/5. every label is a fraction of the side."
                : "orange grid: thin = 1 unit of 64, medium = 4 units (one pixel at 16px), thick = 8. every label is in units of 64.",
            "blue = the expo-out curve, its box and its anchors. yellow = a measurement."
        ])
    )

    parts.push(gridded(g, lane, ox, oy, S))
    parts.push(axisLabels(lane, ox, oy, S))
    box.add("field", ox - 60, oy - 20, S + 60, S + 20)

    const top = curveOnly(g)
    const bottom = top.map(([x, y]) => [x, 1 - y])

    for (const pts of [top, bottom]) {
        const d = `M${pts.map(p => P(...p).map(n2).join(" ")).join("L")}`

        parts.push(`<path d="${d}" fill="none" stroke="${INK.halo}" stroke-width="5"/><path d="${d}" fill="none" stroke="${INK.curve}" stroke-width="2.5"/>`)
    }

    parts.push(outline([P(0, g.sliver), P(m.curveW, g.sliver), P(m.curveW, m.barTop), P(0, m.barTop)], { color: INK.curve, width: 1.2, dash: "5 4" }))
    parts.push(outline([P(0, m.barBottom), P(m.curveW, m.barBottom), P(m.curveW, 1 - g.sliver), P(0, 1 - g.sliver)], { color: INK.curve, width: 1.2, dash: "5 4" }))

    for (const [t, label, [dx, dy]] of MARKERS) {
        const p = P(m.curveW * t, g.sliver + m.drop * ease(t))

        parts.push(point(p, { r: 3.5 }))
        parts.push(tag(label, [p[0] + dx, p[1] + dy], { color: INK.curve, size: 11, anchor: "start" }))
    }

    parts.push(point(P(0, g.sliver)))
    parts.push(point(P(m.curveW, m.barTop)))
    parts.push(tag(["start, t=0", `(0, ${AT[lane](g.sliver)})`], [P(0, g.sliver)[0] + 74, P(0, g.sliver)[1] + 60], { color: INK.curve, size: 11 }))
    parts.push(tag(["end, t=1", `(${AT[lane](m.curveW)}, ${AT[lane](m.barTop)})`], [P(m.curveW, m.barTop)[0] - 80, P(m.curveW, m.barTop)[1] + 50], { color: INK.curve, size: 11 }))

    //  Top and bottom: the side, and the inflection that splits it.
    parts.push(dim(P(0, 0), P(1, 0), `side ${lane === "p" ? "1" : "64"}`, { off: 34 }))
    parts.push(dim(P(0, 1), P(1 / 2, 1), `inflection ${say(1 / 2)}`, { off: -30 }))
    parts.push(dim(P(1 / 2, 1), P(1, 1), `output ${say(1 / 2)}`, { off: -30 }))

    //  Left: what sets the curve's box.
    parts.push(dim(P(0, 0), P(0, g.sliver), null, { off: -46 }))
    parts.push(tag(`sliver ${say(g.sliver)}`, [ox - 54, oy - 8], { anchor: "end", size: 11 }))
    parts.push(dim(P(0, g.sliver), P(0, m.barTop), null, { off: -46 }))
    parts.push(tag(["curve drop", say(m.drop)], [ox - 54, P(0, (g.sliver + m.barTop) / 2)[1]], { anchor: "end", size: 11 }))
    parts.push(dim(P(0, m.barTop), P(0, m.barBottom), null, { off: -46 }))
    parts.push(tag(["bar", say(g.bar)], [ox - 54, P(0, 1 / 2)[1]], { anchor: "end", size: 11 }))

    //  Right: what sets the bar and the vertical spikes.
    parts.push(dim(P(1, 0), P(1, m.tipY), null, { off: 22 }))
    parts.push(tag(`tip margin ${say(g.tip)}`, [ox + S + 56, oy + 2], { anchor: "start", size: 11 }))
    parts.push(dim(P(1 / 2, m.tipY), P(1 / 2, 1 / 2), null, { off: S / 2 + 44 }))
    parts.push(tag(["vertical spike", `${say(g.vLen)} from centre`, `= ${asFraction(g.vLen / 0.5)} of the half`], [ox + S + 56, P(0, (m.tipY + 1 / 2) / 2)[1] - 18], { anchor: "start", size: 11 }))
    parts.push(dim(P(1, m.barTop), P(1, m.barBottom), null, { off: 22 }))
    parts.push(tag(["bar", say(g.bar)], [ox + S + 56, P(0, 1 / 2)[1] + 26], { anchor: "start", size: 11 }))
    parts.push(dim(P(1, m.barBottom), P(1, 1 - m.tipY), null, { off: 22 }))
    parts.push(tag(["shows below the bar", say(m.vVisible)], [ox + S + 56, P(0, (m.barBottom + 1 - m.tipY) / 2)[1]], { anchor: "start", size: 11 }))

    box.add("right labels", ox + S + 34, oy, 200, S)

    const ly = oy + S + 76
    const fit = g.fit === "fit"

    parts.push(
        legend(ly, [
            [INK.curve, fit
                ? `the curve keeps its square shape: ${say(m.drop)} wide by ${say(m.drop)} tall from the mouth, then runs flat to the centre.`
                : `the top edge is expoOut stretched into the dashed box: ${say(m.curveW)} wide, ${say(m.drop)} tall. the bottom edge is its mirror.`],
            [INK.curve, "expoOut is half done a tenth of the way across and 99% done two thirds across, so the bend is all in the first third."],
            [INK.dim, "the six spikes are drawn whole on the next sheet."]
        ])
    )

    const h = ly + 3 * 22 + 20

    box.check(`construction ${title}`, h)

    return sheet(h, parts.join(""))
}

//  --------------------------------------------------------------- star

const ANGLES = [90, 270, 45, 135, 225, 315]

const spikeGeometry = g =>
    spikes(g).map(([apex, b1, b2], i) => ({ deg: ANGLES[i], apex, b1, b2 }))

/** The dimmed mark with every triangle drawn whole, under a mapping P and an optional clip. */
const xray = (g, m, P, { ox, oy, size, clip = null }) => {
    const c = [1 / 2, 1 / 2]
    const out = []

    out.push(seg(P(0, m.barTop), P(1, m.barTop), { color: "#9A9A9A", width: 1, dash: "4 4" }))
    out.push(seg(P(0, m.barBottom), P(1, m.barBottom), { color: "#9A9A9A", width: 1, dash: "4 4" }))

    for (const s of spikeGeometry(g)) {
        out.push(outline([P(...s.apex), P(...s.b1), P(...s.b2)], { color: INK.xray, width: 1.5 }))
        out.push(seg(P(...s.b1), P(...s.b2), { color: INK.xray, width: 2.2 }))
        out.push(seg(P(...c), P(...s.apex), { color: INK.xray, width: 0.8, dash: "2 3" }))
    }

    out.push(point(P(...c), { color: INK.xray, r: 5 }))

    const body = `<path d="${pathOf(ink(g), { size, x: ox, y: oy })}" fill="#3A3A3A"/>${out.join("")}`

    return clip ? `<g clip-path="url(#${clip})">${body}</g>` : body
}

const starSheet = (g, lane, title) => {
    const m = measure(g)
    const say = SAY[lane]
    const S = 560
    const ox = 170
    const oy = 150
    const P = (x, y) => [ox + x * S, oy + y * S]
    const c = [1 / 2, 1 / 2]
    const box = bounds()
    const parts = []

    parts.push(
        header(`STAR / ${title}`, [
            "six triangles sharing one centre, shown whole. dashed pink = the full triangle, including the part hidden inside the bar.",
            "solid pink = each triangle's base, which passes through the centre. grey dashes = the bar's edges."
        ])
    )

    parts.push(`<rect x="${ox}" y="${oy}" width="${S}" height="${S}" fill="${D.bg}"/>`)
    parts.push(xray(g, m, P, { ox, oy, size: S }))
    box.add("field", ox, oy, S, S)

    const geo = spikeGeometry(g)
    const up = geo.find(s => s.deg === 270)
    const ur = geo.find(s => s.deg === 315)

    parts.push(tag(`centre (${AT[lane](1 / 2)}, ${AT[lane](1 / 2)})`, [ox + 76, P(...c)[1]], { color: INK.xray, size: 11 }))

    parts.push(dim(P(...c), P(...up.apex), null, { off: (g.vBase / 2) * S + 22 }))
    parts.push(tag(["vertical length", say(g.vLen), `= ${asFraction(g.vLen / 0.5)} of the half`], [P(...c)[0] - (g.vBase / 2) * S - 28, P(1 / 2, (m.tipY + 1 / 2) / 2)[1] - 24], { size: 11, anchor: "end" }))

    parts.push(dim(P(1 / 2, m.barTop), P(...up.apex), null, { off: -((g.vBase / 2) * S + 22) }))
    parts.push(tag(["shows", say(m.vVisible), `apex ${n2(m.apexV)} deg`], [P(...c)[0] + (g.vBase / 2) * S + 30, P(1 / 2, (m.tipY + m.barTop) / 2)[1] - 60], { size: 11, anchor: "start" }))

    parts.push(seg(P(1 / 2 - g.vBase / 2, 1 / 2), P(1 / 2 - g.vBase / 2, 1), { color: INK.dim, width: 0.7, dash: "2 3" }))
    parts.push(seg(P(1 / 2 + g.vBase / 2, 1 / 2), P(1 / 2 + g.vBase / 2, 1), { color: INK.dim, width: 0.7, dash: "2 3" }))
    parts.push(dim(P(1 / 2 - g.vBase / 2, 1), P(1 / 2 + g.vBase / 2, 1), null, { off: -22 }))
    parts.push(tag(`vertical base ${say(g.vBase)} = ${asFraction(g.vBase / g.bar)} x bar`, [P(...c)[0], oy + S + 44], { size: 11 }))

    //  Inset: the up-right diagonal, enlarged, from the centre to past its apex.
    const span = g.dLen / Math.SQRT2 + 5 / 64
    const I = 300
    const ix = 750
    const iy = 190
    const iu = I / span
    const x0 = 1 / 2 - 2 / 64
    const y0 = 1 / 2 - span + 2 / 64
    const Q = (x, y) => [ix + (x - x0) * iu, iy + (y - y0) * iu]
    const clip = `si-${g.id}`

    parts.push(`<clipPath id="${clip}"><rect x="${ix}" y="${iy}" width="${I}" height="${I}"/></clipPath>`)
    parts.push(`<rect x="${ix}" y="${iy}" width="${I}" height="${I}" fill="${D.bg}" stroke="${D.line}"/>`)
    parts.push(xray(g, m, Q, { ox: Q(0, 0)[0], oy: Q(0, 0)[1], size: iu, clip }))
    parts.push(outline([P(x0, y0), P(x0 + span, y0), P(x0 + span, y0 + span), P(x0, y0 + span)], { color: "#9A9A9A", width: 1, dash: "3 3" }))
    parts.push(text(`diagonal, enlarged x${n2(iu / S)}`, { x: ix, y: iy - 12, size: 12, fill: D.mute }))
    box.add("inset", ix, iy - 20, I, I + 20)

    parts.push(`<g clip-path="url(#${clip})">${dim(Q(...c), Q(...ur.apex), null, { off: -16 })}${dim(Q(ur.apex[0], m.barTop), Q(...ur.apex), null, { off: -14 })}</g>`)

    const notes = [
        ["diagonal length", `${say(g.dLen)} = ${asFraction(g.dLen / g.vLen)} x vertical`],
        ["diagonal base", `${say(g.dBase)} = ${asFraction(g.dBase / g.bar)} x bar`],
        ["apex angle", `${n2(m.apexD)} deg (vertical ${n2(m.apexV)})`],
        ["rises above the bar", `${lane === "p" ? `${m.dRise.toFixed(3)} of the side` : `${units(m.dRise)} units`} = length / sqrt 2 - bar / 2`]
    ]

    notes.forEach(([k, v], i) => {
        parts.push(text(k, { x: ix, y: iy + I + 30 + i * 40, size: 12, fill: D.mute }))
        parts.push(text(v, { x: ix, y: iy + I + 47 + i * 40, size: 12, fill: INK.dim }))
    })

    box.add("notes", ix, iy + I, I, 4 * 40 + 20)

    const same = Math.abs(m.apexV - m.apexD) < 0.01
    const ly = oy + S + 92

    parts.push(
        legend(ly, [
            [INK.xray, "each spike: apex at its length from the centre, base square to its own axis and centred on the centre point."],
            [INK.xray, "no horizontal spike: the bar is the horizontal. it hides the inner part of all six triangles, so only the tips show."],
            [INK.dim, same ? "all six are one triangle at two sizes: the diagonal is the vertical scaled down, so the apex angles match." : `apex angles differ: vertical ${n2(m.apexV)} deg, diagonal ${n2(m.apexD)} deg.`]
        ])
    )

    const h = ly + 3 * 22 + 20

    box.check(`star ${title}`, h)

    return sheet(h, parts.join(""))
}

//  --------------------------------------------------------------- fit against stretch

/**
 * The two ways of placing the curve, on the bottom-left quarter, side by side.
 *
 * @remarks
 * The spikes are outlined in pink so the notches they cut into the corner of the ink
 * read as spikes. Round six's curve sheet showed that corner unlabelled, and it read
 * as a rendering fault.
 */
const fitSheet = (stretchG, fitG, title) => {
    const parts = []
    const box = bounds()
    const G = 420
    const gy = 170

    parts.push(
        header(`CURVE FIT / ${title}`, [
            "the mark's bottom-left quarter, ink dimmed, sliver zero. left: stretched to the box. right: fitted, then extended.",
            "pink outlines are the spikes: they cut the notches in the quarter's top-right corner."
        ])
    )

    const panel = (g, qx, caption) => {
        const m = measure(g)
        const u = G * 2
        const Q = (x, y) => [qx + x * u, gy + (y - 1 / 2) * u]
        const clip = `fq-${g.id}`

        parts.push(`<clipPath id="${clip}"><rect x="${qx}" y="${gy}" width="${G}" height="${G}"/></clipPath>`)
        parts.push(`<g clip-path="url(#${clip})"><path d="${pathOf(ink(g), { size: u, x: qx, y: gy - u / 2 })}" fill="#5A5A5A"/>`)

        for (const s of spikeGeometry(g)) parts.push(outline([Q(...s.apex), Q(...s.b1), Q(...s.b2)], { color: INK.xray, width: 1.2 }))

        parts.push("</g>")
        parts.push(`<rect x="${qx}" y="${gy}" width="${G}" height="${G}" fill="none" stroke="${D.mute}" stroke-width="1"/>`)

        const curve = curveOnly(g).map(([x, y]) => Q(x, 1 - y))

        parts.push(`<path d="M${curve.map(p => p.map(n2).join(" ")).join("L")}" fill="none" stroke="${INK.halo}" stroke-width="5"/>`)
        parts.push(`<path d="M${curve.map(p => p.map(n2).join(" ")).join("L")}" fill="none" stroke="${INK.curve}" stroke-width="3"/>`)
        parts.push(outline([Q(0, m.barBottom), Q(m.curveW, m.barBottom), Q(m.curveW, 1 - g.sliver), Q(0, 1 - g.sliver)], { color: INK.curve, width: 1.2, dash: "5 4" }))
        parts.push(point(Q(0, 1 - g.sliver)))
        parts.push(point(Q(m.curveW, m.barBottom)))

        if (m.curveW < 1 / 2) parts.push(seg(Q(m.curveW, m.barBottom), Q(1 / 2, m.barBottom), { color: INK.dim, width: 3 }))

        for (const [t, label] of MARKERS) {
            const p = Q(m.curveW * t, 1 - g.sliver - m.drop * ease(t))


            parts.push(point(p, { r: 3.5 }))
            parts.push(tag(label.split(" ")[0], [p[0] + 30, p[1] + 16], { color: INK.curve, size: 11 }))
        }

        //  Widths along the bottom; the drop at the quarter's right edge, where both panels share it.
        parts.push(dim(Q(0, 1), Q(m.curveW, 1), m.curveW < 1 / 2 ? `${asFraction(m.curveW)} square box` : `${asFraction(m.curveW)} wide`, { off: -26 }))

        if (m.curveW < 1 / 2) parts.push(dim(Q(m.curveW, 1), Q(1 / 2, 1), `flat ${asFraction(1 / 2 - m.curveW)}`, { off: -58 }))

        parts.push(dim(Q(1 / 2, 1), Q(1 / 2, m.barBottom), null, { off: -20 }))
        parts.push(tag(["drop", asFraction(m.drop)], [Q(1 / 2, 0)[0] + 42, Q(0, (1 + m.barBottom) / 2)[1]], { size: 11 }))
        parts.push(text(caption, { x: qx, y: gy - 14, size: 12, fill: D.fg, weight: 700 }))
        box.add(caption, qx, gy - 24, G + 64, G + 100)
    }

    panel(stretchG, 70, "STRETCH: the box is the left half")
    panel(fitG, 580, "FIT + EXTEND: the box is square")

    const ly = gy + G + 120

    parts.push(
        legend(ly, [
            [INK.curve, "stretch: x runs the whole left half, so the curve is drawn out sideways. its proportions follow the bar."],
            [INK.curve, "fit: x runs only as far as the drop is tall, so the curve keeps the shape it has on the unit square."],
            [INK.dim, "expoOut ends almost flat, so the extension joins it without a visible corner."]
        ])
    )

    const h = ly + 3 * 22 + 20

    box.check(`fit ${title}`, h)

    return sheet(h, parts.join(""))
}

export { constructionSheet, starSheet, fitSheet, asFraction, SAY, LANE_TITLE }
