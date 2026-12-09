//  Answers "does font-kerning / font-optical-sizing / text-rendering change our
//  wordmark?" by rendering it in Chromium under each setting and diffing pixels.
//
//  Not part of the build. Needs Playwright with a Chromium it can launch:
//
//      node scripts/font-settings.mjs
//
//  The wordmark itself never goes through a browser's text engine: src/type.mjs
//  outlines each glyph from the font file and places it cell by cell, which is
//  the same as font-kerning: none plus font-variant-ligatures: none. This script
//  covers the other place the face will be used, as live text on a web page.

import { readFileSync } from "node:fs"
import { createRequire } from "node:module"

import { FONTS } from "../src/paths.mjs"

const require = createRequire(import.meta.url)
const { chromium } = require("playwright")

const WORDS = ["altered.computer", "altered"]

const FACES = [
    ["static Bold", "BM Static", `${FONTS}/BerkeleyMono-Bold.ttf`, "truetype", "normal"],
    ["variable, wght 700", "BM Variable", `${FONTS}/berkeley-mono-variable.woff2`, "woff2", '"wght" 700']
]

//  Every property is tried on its own against the defaults, then all at once.
const SETTINGS = [
    ["defaults", ""],
    ["font-kerning: normal", "font-kerning: normal"],
    ["font-kerning: none", "font-kerning: none"],
    ["font-optical-sizing: none", "font-optical-sizing: none"],
    ["text-rendering: optimizeSpeed", "text-rendering: optimizeSpeed"],
    ["text-rendering: optimizeLegibility", "text-rendering: optimizeLegibility"],
    ["text-rendering: geometricPrecision", "text-rendering: geometricPrecision"],
    ["font-variant-ligatures: none", "font-variant-ligatures: none"],
    ['font-feature-settings: "calt" 0', 'font-feature-settings: "calt" 0'],
    ["all of the above off", 'font-kerning: none; font-optical-sizing: none; text-rendering: geometricPrecision; font-variant-ligatures: none; font-feature-settings: "calt" 0']
]

const fontFace = ([, family, file, format]) =>
    `@font-face { font-family: "${family}"; src: url(data:font/${format};base64,${readFileSync(file).toString("base64")}) format("${format}"); font-weight: 700; }`

const html = () => {
    const rows = []

    FACES.forEach(([, family, , , variation], f) =>
        WORDS.forEach((word, w) =>
            SETTINGS.forEach(([, css], s) =>
                rows.push(`<div class="t" id="r${f}-${w}-${s}" style="font-family: '${family}'; font-variation-settings: ${variation}; ${css}">${word}</div>`)
            )
        )
    )

    return `<!doctype html><html><head><style>
${FACES.map(fontFace).join("\n")}
body { margin: 0; background: #fff; }
/* Whole-pixel rows: a row at a fractional y is rasterised at a different sub-pixel
   offset, and that alone changes thousands of pixels. */
.t { display: block; width: 960px; height: 136px; padding: 8px; box-sizing: border-box; font-size: 96px; font-weight: 700; line-height: 120px; color: #000; white-space: nowrap; }
</style></head><body>${rows.join("")}</body></html>`
}

//  Decoding happens in the page: each screenshot is drawn to a canvas and compared there.
const diffInPage = async (page, a, b) =>
    page.evaluate(
        async ([a, b]) => {
            const load = src =>
                new Promise(done => {
                    const img = new Image()

                    img.onload = () => done(img)
                    img.src = `data:image/png;base64,${src}`
                })

            const [ia, ib] = await Promise.all([load(a), load(b)])

            if (ia.width !== ib.width || ia.height !== ib.height) return { sizeA: [ia.width, ia.height], sizeB: [ib.width, ib.height], differing: -1 }

            const pixels = img => {
                const c = document.createElement("canvas")

                c.width = img.width
                c.height = img.height

                const ctx = c.getContext("2d")

                ctx.drawImage(img, 0, 0)

                return ctx.getImageData(0, 0, c.width, c.height).data
            }

            const pa = pixels(ia)
            const pb = pixels(ib)
            let differing = 0
            let worst = 0

            for (let i = 0; i < pa.length; i += 4) {
                const delta = Math.max(Math.abs(pa[i] - pb[i]), Math.abs(pa[i + 1] - pb[i + 1]), Math.abs(pa[i + 2] - pb[i + 2]))

                if (delta) differing++
                worst = Math.max(worst, delta)
            }

            return { size: [ia.width, ia.height], differing, worst }
        },
        [a.toString("base64"), b.toString("base64")]
    )

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })

await page.setContent(html())
await page.evaluate(() => document.fonts.ready)

const results = []

for (const [f, [label]] of FACES.entries())
    for (const [w, word] of WORDS.entries()) {
        const shot = s => page.locator(`#r${f}-${w}-${s}`).screenshot()
        const base = await shot(0)

        for (let s = 1; s < SETTINGS.length; s++) {
            const d = await diffInPage(page, base, await shot(s))

            results.push({ face: label, word, setting: SETTINGS[s][0], ...d })
        }
    }

//  The two faces against each other, defaults only: is the static cut the variable font at 700?
for (const [w, word] of WORDS.entries()) {
    const d = await diffInPage(page, await page.locator(`#r0-${w}-0`).screenshot(), await page.locator(`#r1-${w}-0`).screenshot())

    results.push({ face: "static against variable", word, setting: "defaults", ...d })
}

await browser.close()

for (const r of results) console.log(`${r.face.padEnd(24)} ${r.word.padEnd(17)} ${r.setting.padEnd(38)} ${r.differing === 0 ? "identical" : r.differing < 0 ? `size differs ${r.sizeA} / ${r.sizeB}` : `${r.differing} pixels differ, by at most ${r.worst}/255`}`)
