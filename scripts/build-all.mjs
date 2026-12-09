//  Regenerates every round's sheets and rebuilds the static gallery in site/.
//
//  Rounds run in order because the gallery reads each round's rasterised sheets
//  off disk. Round 4 has a second pass (sheets-type) that appends the typeface
//  specimens to the same output folder.
//
//  Each step runs in its own Node process. src/render.mjs numbers SVG masks with a
//  module-level counter, so in one shared process every page's mask ids depended on
//  how many masks the steps before it had drawn: adding a round renamed the masks in
//  every older page. Separate processes start each step from zero, so the output no
//  longer depends on what else ran.

import { mkdirSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"

import { BUILD, sheets, svgs } from "../src/paths.mjs"

const STEPS = [
    ["round 1", "../src/sheets-r1.mjs"],
    ["round 2", "../src/sheets-r2.mjs"],
    ["round 3", "../src/sheets-r3.mjs"],
    ["round 4", "../src/sheets-r4.mjs"],
    ["round 4 (type)", "../src/sheets-type.mjs"],
    ["round 5", "../src/sheets-r5.mjs"],
    ["round 6", "../src/sheets-r6.mjs"],
    ["round 7", "../src/sheets-r7.mjs"],
    ["gallery", "../src/site.mjs"]
]

mkdirSync(BUILD, { recursive: true })

for (let r = 1; r <= 7; r++) {
    mkdirSync(sheets(r), { recursive: true })
    mkdirSync(svgs(r), { recursive: true })
}

for (const [label, mod] of STEPS) {
    console.log(`\n=== ${label} ===`)

    execFileSync(process.execPath, [fileURLToPath(new URL(mod, import.meta.url))], { stdio: "inherit" })
}

console.log("\ndone. site/ is ready to serve as-is; no build step is needed on deploy.")
