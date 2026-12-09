//  Round seven's rasters. Most of round seven is drawn live in the page as SVG, so it
//  follows the light and dark toggle and shows at true size on any screen. What is
//  rasterised here is what has to be: the construction drawings, at twice size so they
//  stay sharp on a retina screen, and the 16px and 32px pixel views of every icon,
//  which show what a non-retina screen or a favicon actually gets.

import { mkdirSync, writeFileSync } from "node:fs"
import { Resvg } from "@resvg/resvg-js"

import { ICON_SETS, iconVariants, BASE_GLYPHS } from "./marks-r7.mjs"
import { ink, pathOf, glyph, area } from "./glyph-v2.mjs"
import { x1, canon, tile } from "./glyph.mjs"
import { standalone } from "./render.mjs"
import { rasterize, W } from "./sheetkit.mjs"
import { constructionSheet, starSheet, fitSheet } from "./sheets-r7-construct.mjs"
import { sheets } from "./paths.mjs"

const OUT = sheets(7)
const PX = `${OUT}/px`

mkdirSync(OUT, { recursive: true })
mkdirSync(PX, { recursive: true })

console.log("round seven sheets:")

const write = (name, svg) => {
    const out = rasterize(svg, W * 2)

    writeFileSync(`${OUT}/${name}.png`, out.png)
    console.log(`  ${name}.png  ${out.width}x${out.height}`)
}

write("01-p-construction", constructionSheet(BASE_GLYPHS.p, "p", "P BASE / CANON V2, PROPORTION"))
write("02-p-star", starSheet(BASE_GLYPHS.p, "p", "P BASE / CANON V2, PROPORTION"))
write("03-u-construction", constructionSheet(BASE_GLYPHS.u, "u", "U BASE / CANON V2, UNIT"))
write("04-u-star", starSheet(BASE_GLYPHS.u, "u", "U BASE / CANON V2, UNIT"))

const i5 = ICON_SETS.find(s => s.key === "i5")
const [stretchP, fitP] = iconVariants(i5, "p").map(v => v.glyph)

write("05-curve-fit", fitSheet(stretchP, fitP, "I5, ON THE P BASE"))

//  ------------------------------------------------------------------ pixel views

const pixels = (g, size) =>
    new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024"><path d="${pathOf(ink(g))}" fill="#FFFFFF"/></svg>`, {
        fitTo: { mode: "width", value: size }
    }).render()

const glyphs = [...Object.values(BASE_GLYPHS), ...ICON_SETS.flatMap(s => ["p", "u"].flatMap(l => iconVariants(s, l).map(v => v.glyph)))]

for (const g of glyphs) for (const size of [16, 32]) writeFileSync(`${PX}/${g.id}-${size}.png`, pixels(g, size).asPng())

console.log(`  px: ${glyphs.length} glyphs at 16 and 32`)

//  ------------------------------------------------------------------ X1 check

/**
 * X1 and canon here are read from round six's own glyph objects, so their numbers are
 * the picked ones by construction. What can differ is the curve's sampling: round six
 * drew 72 even steps, this round samples until the chords are within a ten-thousandth
 * of the side. At 512px that moves no edge by more than a fifth of a pixel, so the
 * check allows at most 64/255 on any pixel and 0.5% of pixels touched.
 */
const check = (name, g6, g7) => {
    const size = 512
    const old = new Resvg(standalone(tile(g6), { size, scheme: "dark" })).render().pixels
    const now = pixels(g7, size).pixels
    let worst = 0
    let touched = 0

    for (let i = 3; i < old.length; i += 4) {
        const d = Math.abs(old[i] - now[i])

        if (d) touched++
        worst = Math.max(worst, d)
    }

    if (worst > 64 || touched > size * size * 0.005) throw new Error(`${name} drifted from round six: worst ${worst}/255 over ${touched} pixels`)

    console.log(`  ${name} matches round six: worst ${worst}/255, ${touched} edge pixels touched of ${size * size}`)
}

check("x1", x1(), BASE_GLYPHS.x1)
check("canon", canon(), BASE_GLYPHS.canon)

//  The two lane bases, stated by hand once more, must equal what the lane rules build.
const hand = {
    p: glyph({ id: "hand-p", bar: 1 / 5, tip: 1 / 10, dLen: (3 / 5) * (2 / 5), dBase: (3 / 5) * (1 / 5), sliver: 1 / 20 }),
    u: glyph({ id: "hand-u", bar: 14 / 64, tip: 4 / 64, dLen: 14 / 64, dBase: 7 / 64, sliver: 1 / 64 })
}

for (const lane of ["p", "u"]) {
    const a = area(ink(BASE_GLYPHS[lane]))
    const b = area(ink(hand[lane]))

    if (Math.abs(a - b) > 1e-12) throw new Error(`${lane} base does not match its stated numbers`)
}

console.log("  lane bases match their stated numbers")
