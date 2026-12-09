import { writeFileSync, mkdirSync, copyFileSync, readdirSync, rmSync } from "node:fs"

import { marks as marksV1, wideMarks, renderMark as renderV1 } from "./marks-r1.mjs"
import { marks as marksV2, FAMILIES as FAMILIES_V2 } from "./marks-r2.mjs"
import { marks as marksV3, FAMILIES as FAMILIES_V3 } from "./marks-r3.mjs"
import { marks as marksV4, FAMILIES as FAMILIES_V4 } from "./marks-r4.mjs"
import { marks as marksV5, FAMILIES as FAMILIES_V5 } from "./marks-r5.mjs"
import { renderMark as renderV2, SCHEMES } from "./render.mjs"
import { page6 } from "./page-r6.mjs"
import { page7 } from "./page-r7.mjs"

import { SITE, sheets } from "./paths.mjs"

const SHEETS1 = sheets(1)
const SHEETS2 = sheets(2)
const SHEETS3 = sheets(3)
const SHEETS4 = sheets(4)
const SHEETS5 = sheets(5)
const SHEETS6 = sheets(6)
const SHEETS7 = sheets(7)

const OUT = SITE

const FAMILIES_V1 = [
    { key: "seam", title: "01 / Seam", blurb: "A solid field split by a stepped or ramped seam. Inherits the branching intent of the option glyph." },
    { key: "ramp", title: "02 / Ramp", blurb: "An ordered ramp from scattered blocks into solid ink. Noise resolving into signal." },
    { key: "aperture", title: "03 / Aperture", blurb: "Convergence at 45 degrees. Many in, one out." },
    { key: "block", title: "04 / Block", blurb: "Layers, containment, powers of two." },
    { key: "letter", title: "05 / Letter", blurb: "A letterform study. Round two retired this: the r was never mirrored, it is a heavy mono cut." }
]

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
  :root { --ink:#FFFFFF; --bg:#101010; --panel:#181818; --raised:#202020; --line:#282828; --mute:#808080; --dim:#404040; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,monospace; -webkit-font-smoothing:antialiased; }
  a { color:inherit; }
  header { padding:28px 20px 20px; border-bottom:1px solid var(--line); }
  h1 { margin:0 0 8px; font-size:19px; letter-spacing:2px; font-weight:700; }
  p.lede { margin:0; font-size:13px; line-height:1.6; color:var(--mute); max-width:64ch; }
  nav { display:flex; flex-wrap:wrap; gap:8px; padding:14px 20px; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--bg); z-index:5; }
  nav a { display:inline-block; padding:8px 14px; border:1px solid var(--line); font-size:12px; text-decoration:none; letter-spacing:1px; }
  nav a.on { background:var(--ink); color:var(--bg); border-color:var(--ink); }
  section { padding:26px 20px; border-bottom:1px solid var(--line); }
  h2 { margin:0 0 6px; font-size:15px; letter-spacing:1px; }
  h2 + p { margin:0 0 20px; font-size:12.5px; line-height:1.6; color:var(--mute); max-width:64ch; }
  .grid { display:grid; gap:22px; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); }
  .card { margin:0; }
  .pair { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .pane { border-radius:14px; overflow:hidden; line-height:0; }
  .pane.d { border:1px solid var(--line); }
  .pane svg { width:100%; height:auto; display:block; }
  .sizes { display:flex; align-items:flex-end; gap:12px; padding:12px 2px 0; min-height:56px; }
  figcaption { padding-top:8px; font-size:12.5px; line-height:1.5; }
  figcaption b { display:block; }
  figcaption span { color:var(--mute); }
  .sheets img { width:100%; height:auto; display:block; border:1px solid var(--line); margin-bottom:18px; border-radius:4px; }
  footer { padding:24px 20px 60px; color:var(--mute); font-size:12px; line-height:1.7; }
  section p { font-size:12.5px; line-height:1.7; color:var(--mute); max-width:78ch; }
  section p b { color:var(--ink); font-weight:700; }
  .tbl { overflow-x:auto; margin:6px 0 18px; }
  table { border-collapse:collapse; font-size:12px; line-height:1.5; min-width:560px; }
  th, td { text-align:left; padding:7px 12px 7px 0; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--mute); font-weight:400; }
  td:first-child { color:var(--ink); white-space:nowrap; }
  ol.open { font-size:12.5px; line-height:1.8; color:var(--mute); padding-left:20px; max-width:78ch; }
`

const nav = (current, tools = "") => `
<nav>
  <a href="/1/" class="${current === 1 ? "on" : ""}">ROUND 1</a>
  <a href="/2/" class="${current === 2 ? "on" : ""}">ROUND 2</a>
  <a href="/3/" class="${current === 3 ? "on" : ""}">ROUND 3</a>
  <a href="/4/" class="${current === 4 ? "on" : ""}">ROUND 4</a>
  <a href="/5/" class="${current === 5 ? "on" : ""}">ROUND 5</a>
  <a href="/6/" class="${current === 6 ? "on" : ""}">ROUND 6</a>
  <a href="/7/" class="${current === 7 ? "on" : ""}">ROUND 7</a>${tools}
</nav>`

//  ------------------------------------------------------------------- round 7 theme

//  From round seven the page has two themes. The palette is the brand's: #FFFFFF on
//  #101010 for dark, #404040 on #FFFFFF for light. Light is the default because the
//  operator compares weights and spacing on white.
const CSS7 = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&display=swap');
  html[data-theme="light"] { --ink:#404040; --bg:#FFFFFF; --panel:#F4F4F4; --line:#DCDCDC; --mute:#808080; --hot:#101010; --o1:#B07D00; --o2:#0A78B5; --o3:#C0148F; color-scheme:light; }
  html[data-theme="dark"] { --ink:#FFFFFF; --bg:#101010; --panel:#181818; --line:#282828; --mute:#808080; --hot:#FFFFFF; --o1:#F5B700; --o2:#14B8FF; --o3:#FF3DCB; color-scheme:dark; }
  * { box-sizing:border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font-family:"JetBrains Mono",ui-monospace,"SF Mono",Menlo,monospace; -webkit-font-smoothing:antialiased; font-variant-ligatures:none; }
  a { color:inherit; }
  body > header { padding:28px 20px 20px; border-bottom:1px solid var(--line); }
  h1 { margin:0 0 8px; font-size:19px; letter-spacing:2px; font-weight:700; }
  p.lede { margin:0; font-size:13px; line-height:1.6; color:var(--mute); max-width:76ch; }
  body > nav { display:flex; flex-wrap:wrap; gap:8px; align-items:center; padding:14px 20px; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--bg); z-index:5; }
  body > nav a { display:inline-block; padding:8px 14px; border:1px solid var(--line); font-size:12px; text-decoration:none; letter-spacing:1px; }
  body > nav a.on { background:var(--ink); color:var(--bg); border-color:var(--ink); }
  .theme { margin-left:auto; display:flex; align-items:center; }
  .theme button { font:inherit; font-size:12px; letter-spacing:1px; padding:8px 12px; border:1px solid var(--line); background:transparent; color:var(--ink); cursor:pointer; }
  .theme button + button { border-left:none; }
  .theme button.on { background:var(--ink); color:var(--bg); border-color:var(--ink); }
  .theme kbd { font:inherit; font-size:11px; color:var(--mute); margin-left:10px; }
  section { padding:26px 20px; border-bottom:1px solid var(--line); scroll-margin-top:64px; }
  article { scroll-margin-top:64px; }
  h2 { margin:0 0 10px; font-size:16px; letter-spacing:1px; display:flex; flex-wrap:wrap; align-items:baseline; gap:14px; }
  h2 a.up { font-size:11px; font-weight:400; color:var(--mute); text-decoration:none; letter-spacing:0; }
  h3 { margin:30px 0 12px; font-size:12.5px; letter-spacing:1.5px; text-transform:uppercase; color:var(--mute); }
  section > p { font-size:12.5px; line-height:1.7; color:var(--mute); max-width:84ch; margin:0 0 10px; }
  section > p b { color:var(--ink); }
  nav.toc { display:flex; flex-wrap:wrap; gap:6px; margin-top:16px; }
  nav.toc a { font-size:12px; padding:6px 10px; border:1px solid var(--line); text-decoration:none; }
  svg.defs { position:absolute; width:0; height:0; overflow:hidden; }
  svg.m { display:block; fill:var(--ink); }
  .row { padding:22px 0 26px; border-top:1px solid var(--line); }
  .rh { display:flex; flex-wrap:wrap; align-items:baseline; gap:4px 12px; margin-bottom:16px; font-size:12px; }
  .rh .k { color:var(--mute); letter-spacing:1px; }
  .rh b { font-size:15px; }
  .rh .base { border:1px solid var(--ink); padding:1px 7px; font-size:10px; letter-spacing:1.5px; text-transform:uppercase; }
  .rh .note { color:var(--mute); }
  .rb { display:flex; flex-wrap:wrap; gap:28px; align-items:flex-start; }
  .big.sq { flex:0 0 min(50%, 512px); }
  .big.sq svg { width:100%; height:auto; }
  .big.lk, .big.st { max-width:100%; }
  .big.lk svg, .big.st svg { max-width:100%; height:auto; }
  .side { flex:1 1 280px; min-width:0; }
  .smalls { display:flex; flex-wrap:wrap; align-items:flex-end; gap:20px; }
  .smalls figure { margin:0; }
  .smalls figcaption { font-size:11px; color:var(--mute); padding-top:6px; }
  .smalls.col { flex-direction:column; align-items:flex-start; gap:16px; }
  .smalls figure.h { display:flex; align-items:center; gap:12px; }
  .smalls figure.h figcaption { padding:0; width:76px; flex:none; }
  .smalls.col { max-width:100%; }
  .smalls figure.h { max-width:100%; }
  .smalls figure.h svg { max-width:100%; height:auto; }
  .pxv { display:flex; flex-wrap:wrap; gap:20px; margin-top:22px; }
  .pxv figure { margin:0; }
  .pxv figcaption { font-size:11px; color:var(--mute); padding-top:6px; }
  .pxbox { display:inline-block; line-height:0; border:1px solid var(--line); background:var(--bg); }
  img.px { display:block; image-rendering:crisp-edges; image-rendering:pixelated; }
  html[data-theme="light"] img.px { filter:brightness(0.251); }
  .spec { font-size:12px; line-height:1.8; color:var(--mute); margin:18px 0 0; display:flex; flex-wrap:wrap; gap:0 18px; }
  .spec .hot { color:var(--hot); font-weight:700; }
  .facts { list-style:none; padding:0; margin:8px 0 0; font-size:12px; line-height:1.8; color:var(--mute); }
  .strip { display:grid; grid-template-columns:repeat(var(--n), minmax(0, 1fr)); gap:16px; max-width:calc(var(--n) * 200px); margin:6px 0 10px; }
  .strip a { text-decoration:none; display:block; min-width:0; }
  .strip .sq svg { width:100%; height:auto; }
  .strip .tiny { display:flex; gap:10px; align-items:flex-end; padding-top:10px; }
  .strip span { display:block; font-size:11px; color:var(--mute); padding-top:6px; }
  .strip span b { color:var(--ink); }
  .overlay { margin:28px 0 0; max-width:512px; }
  .overlay svg { width:100%; height:auto; display:block; }
  .overlay .ovbg { fill:var(--panel); }
  .overlay .ov { fill:none; stroke-width:3; stroke-linejoin:round; }
  .overlay .ov.o1 { stroke:var(--o1); }
  .overlay .ov.o2 { stroke:var(--o2); }
  .overlay .ov.o3 { stroke:var(--o3); }
  .overlay figcaption { font-size:12px; line-height:1.6; color:var(--mute); padding-top:10px; }
  .overlay figcaption .o1 { color:var(--o1); } .overlay figcaption .o2 { color:var(--o2); } .overlay figcaption .o3 { color:var(--o3); }
  img.sheet { width:100%; max-width:1080px; height:auto; display:block; border:1px solid var(--line); margin:0 0 18px; border-radius:4px; }
  .tbl { overflow-x:auto; margin:18px 0; }
  table { border-collapse:collapse; font-size:12px; line-height:1.5; min-width:560px; }
  th, td { text-align:left; padding:7px 14px 7px 0; border-bottom:1px solid var(--line); vertical-align:top; }
  th { color:var(--mute); font-weight:400; }
  td:first-child { white-space:nowrap; }
  td small { color:var(--mute); }
  ol.open { font-size:12.5px; line-height:1.8; color:var(--mute); padding-left:20px; max-width:84ch; }
  footer { padding:24px 20px 60px; color:var(--mute); font-size:12px; line-height:1.7; }
  @media (max-width: 760px) {
    .big.sq { flex-basis:100%; }
    .strip { grid-template-columns:repeat(var(--n), 110px); overflow-x:auto; max-width:none; }
    .theme kbd { display:none; }
    .theme { margin-left:0; }
    .smalls figure.h { flex-direction:column; align-items:flex-start; gap:6px; }
    body > nav { position:static; }
    section, article { scroll-margin-top:0; }
  }
`

//  Set before first paint, so a stored dark choice never flashes white.
const THEME_HEAD = `<script>try{document.documentElement.dataset.theme=localStorage.getItem("altered-theme")||"light"}catch(e){}</script>
`

const THEME_TOOLS = `
  <div class="theme" role="group" aria-label="Theme"><button type="button" data-theme-to="light">LIGHT</button><button type="button" data-theme-to="dark">DARK</button><kbd title="press D to flip">D</kbd></div>`

//  The switch and the D key. The choice is kept, so every round from seven on opens in it.
const THEME_TAIL = `<script>
(() => {
  const root = document.documentElement
  const set = t => {
    root.dataset.theme = t
    try { localStorage.setItem("altered-theme", t) } catch (e) {}
    for (const b of document.querySelectorAll("[data-theme-to]")) b.classList.toggle("on", b.dataset.themeTo === t)
  }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-theme-to]")
    if (b) set(b.dataset.themeTo)
  })
  document.addEventListener("keydown", e => {
    if (e.key !== "d" && e.key !== "D") return
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return
    set(root.dataset.theme === "dark" ? "light" : "dark")
  })
  set(root.dataset.theme || "light")
})()
</script>
`

const page = ({ title, lede, current, body, css = CSS, head = "", tools = "", tail = "", theme = null }) => `<!doctype html>
<html lang="en"${theme ? ` data-theme="${theme}"` : ""}>
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>ALTERED / ${title}</title>
${head}<style>${css}</style>
</head>
<body>
<header><h1>${title}</h1><p class="lede">${lede}</p></header>
${nav(current, tools)}
${body}
<footer>ALTERED / mark studies. Not brand-final. Generated from generatedcomputer/altered-mark-studies.</footer>
${tail}</body>
</html>`

//  ------------------------------------------------------------------- round 1

const tileV1 = (mark, ink, paper, size = 220) => {
    const w = Math.round(size * (mark.w / mark.h))

    return `<svg viewBox="0 0 ${w} ${size}" width="${w}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${w}" height="${size}" fill="${paper}"/>${renderV1(mark, { x: w * 0.19, y: size * 0.19, size: size * 0.62, ink })}</svg>`
}

const bareV1 = (mark, ink, size) => {
    const w = Math.round(size * (mark.w / mark.h))

    return `<svg viewBox="0 0 ${w} ${size}" width="${w}" height="${size}" xmlns="http://www.w3.org/2000/svg">${renderV1(mark, { size, ink })}</svg>`
}

const cardV1 = mark => `
<figure class="card">
  <div class="pair">
    <div class="pane d">${tileV1(mark, "#FAFAFA", "#0A0A0A")}</div>
    <div class="pane">${tileV1(mark, "#0A0A0A", "#EDEAE4")}</div>
  </div>
  <div class="sizes">${[16, 24, 32, 48].map(s => bareV1(mark, "#FAFAFA", s)).join("")}</div>
  <figcaption><b>${mark.label}</b><span>${mark.note}</span></figcaption>
</figure>`

//  ------------------------------------------------------------------- round 2

const tileV2 = (mark, scheme, size = 220) => {
    const w = Math.round(size * (mark.w / mark.h))

    return `<svg viewBox="0 0 ${w} ${size}" width="${w}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${w}" height="${size}" fill="${SCHEMES[scheme].bg}"/>${renderV2(mark, { x: w * 0.19, y: size * 0.19, size: size * 0.62, scheme })}</svg>`
}

const bareV2 = (mark, size) => {
    const w = Math.round(size * (mark.w / mark.h))

    return `<svg viewBox="0 0 ${w} ${size}" width="${w}" height="${size}" xmlns="http://www.w3.org/2000/svg">${renderV2(mark, { size, scheme: "dark" })}</svg>`
}

const cardV2 = mark => `
<figure class="card">
  <div class="pair">
    <div class="pane d">${tileV2(mark, "dark")}</div>
    <div class="pane">${tileV2(mark, "light")}</div>
  </div>
  <div class="sizes">${[16, 24, 32, 48].map(s => bareV2(mark, s)).join("")}</div>
  <figcaption><b>${mark.label}</b><span>${mark.means}</span></figcaption>
</figure>`

const cardV3 = mark => `
<figure class="card">
  <div class="pair">
    <div class="pane d">${tileV2(mark, "dark")}</div>
    <div class="pane">${tileV2(mark, "light")}</div>
  </div>
  <div class="sizes">${[16, 24, 32, 48].map(s => bareV2(mark, s)).join("")}</div>
  <figcaption><b>${mark.label}</b><span>${mark.means}</span></figcaption>
</figure>`

const sheetSection = (dir, files, blurb) => `
<section class="sheets">
  <h2>Sheets</h2>
  <p>${blurb}</p>
  ${files.map(f => `<img src="${dir}/${f}" alt="${f}" loading="lazy"/>`).join("")}
</section>`

const build = () => {
    rmSync(OUT, { recursive: true, force: true })
    mkdirSync(`${OUT}/1/sheets`, { recursive: true })
    mkdirSync(`${OUT}/2/sheets`, { recursive: true })
    mkdirSync(`${OUT}/3/sheets`, { recursive: true })
    mkdirSync(`${OUT}/4/sheets`, { recursive: true })
    mkdirSync(`${OUT}/5/sheets`, { recursive: true })
    mkdirSync(`${OUT}/6/sheets`, { recursive: true })
    mkdirSync(`${OUT}/7/sheets`, { recursive: true })
    mkdirSync(`${OUT}/7/px`, { recursive: true })

    const s1 = readdirSync(SHEETS1).filter(f => f.endsWith(".png")).sort()
    const s2 = readdirSync(SHEETS2).filter(f => f.endsWith(".png")).sort()

    for (const f of s1) copyFileSync(`${SHEETS1}/${f}`, `${OUT}/1/sheets/${f}`)
    for (const f of s2) copyFileSync(`${SHEETS2}/${f}`, `${OUT}/2/sheets/${f}`)

    const s3 = readdirSync(SHEETS3).filter(f => f.endsWith(".png")).sort()

    for (const f of s3) copyFileSync(`${SHEETS3}/${f}`, `${OUT}/3/sheets/${f}`)

    const body3 = [
        ...FAMILIES_V3.map(
            f => `<section><h2>${f.title}</h2><p>${f.blurb}</p><div class="grid">${marksV3.filter(m => m.family === f.key).map(cardV3).join("")}</div></section>`
        ),
        sheetSection("sheets", s3, "Easing comparison, avatar tests in both polarities, and the lockups including the period-placement test.")
    ].join("")

    writeFileSync(
        `${OUT}/3/index.html`,
        page({
            title: "ROUND 3 / CONVERGENCE",
            lede: "One thesis: the widened mind converging back into clarity. Wide and many on the left, a transformation at the inflection, one clean line out. Kortex reversed and brutalised. Everything here is generated from a parametric model, so any parameter can be re-swept on request.",
            current: 3,
            body: body3
        })
    )

    const body1 = [
        ...FAMILIES_V1.map(
            f => `<section><h2>${f.title}</h2><p>${f.blurb}</p><div class="grid">${marksV1.filter(m => m.family === f.key).map(cardV1).join("")}</div></section>`
        ),
        `<section><h2>06 / Wide</h2><p>Horizontal studies, for banners and headers rather than avatars.</p><div class="grid">${wideMarks.map(cardV1).join("")}</div></section>`,
        sheetSection("sheets", s1, "Contact sheets: construction diagrams, the avatar test, and the wordmark lockups.")
    ].join("")

    const body2 = [
        ...FAMILIES_V2.map(
            f => `<section><h2>${f.title}</h2><p>${f.blurb}</p><div class="grid">${marksV2.filter(m => m.family === f.key).map(cardV2).join("")}</div></section>`
        ),
        sheetSection("sheets", s2, "Avatar tests in both polarities, the A6 tightening sweeps, type and stroke studies, and lockups.")
    ].join("")

    writeFileSync(
        `${OUT}/1/index.html`,
        page({
            title: "ROUND 1 / MARK STUDIES",
            lede: "24-unit field, 6-unit stroke, 90 and 45 degrees only. Left pane is ink on #0A0A0A, right pane is near-black on bone. Preserved exactly as first delivered, including the palette and the since-corrected note about the r.",
            current: 1,
            body: body1
        })
    )

    writeFileSync(
        `${OUT}/2/index.html`,
        page({
            title: "ROUND 2 / MARK STUDIES",
            lede: "Nine new families, each carrying a stated meaning. Palette is now yours: #FFFFFF on #101010 for dark, #404040 on #FFFFFF for light, #808080 as the duotone neutral. Angles beyond 45 are tested in the last family.",
            current: 2,
            body: body2
        })
    )

    const s4 = readdirSync(SHEETS4).filter(f => f.endsWith(".png")).sort()

    for (const f of s4) copyFileSync(`${SHEETS4}/${f}`, `${OUT}/4/sheets/${f}`)

    const body4 = [
        ...FAMILIES_V4.map(
            f => `<section><h2>${f.title}</h2><p>${f.blurb}</p><div class="grid">${marksV4.filter(m => m.family === f.key).map(cardV3).join("")}</div></section>`
        ),
        sheetSection("sheets", s4, "Avatar tests, Berkeley Mono weight and tracking studies, and the finalist lockups.")
    ].join("")

    writeFileSync(
        `${OUT}/4/index.html`,
        page({
            title: "ROUND 4 / REFINEMENT",
            lede: "The thesis is settled. This round varies exactly one thing at a time against a fixed base: expo-out taper, floating inside a frame, throat and inflection centred at 50%. Twelve inflection-point stars, ten easings including the 45-degree mirrors, and sweeps for frame weight, attachment, bar weight, inflection position and star reach. Wordmark is real Berkeley Mono.",
            current: 4,
            body: body4
        })
    )

    const s5 = readdirSync(SHEETS5).filter(f => f.endsWith(".png")).sort()

    for (const f of s5) copyFileSync(`${SHEETS5}/${f}`, `${OUT}/5/sheets/${f}`)

    const body5 = [
        ...FAMILIES_V5.map(
            f => `<section><h2>${f.title}</h2><p>${f.blurb}</p><div class="grid">${marksV5.filter(m => m.family === f.key).map(cardV3).join("")}</div></section>`
        ),
        sheetSection("sheets", s5, "Construction diagram, spike anatomy, lockup mathematics, the wordmark against your original, and avatar tests.")
    ].join("")

    writeFileSync(
        `${OUT}/5/index.html`,
        page({
            title: "ROUND 5 / CONSTRUCTION",
            lede: "Canonical grid locked: 48-unit field, frame and bar both 6 (one eighth), window 36, inflection dead centre, expo-out taper, star reach 0.6. Finalists are B6, B5, R75 and a uniform heavy cut, each floating, each attached, each with its small-size derivative.",
            current: 5,
            body: body5
        })
    )

    const s6 = readdirSync(SHEETS6).filter(f => f.endsWith(".png")).sort()

    for (const f of s6) copyFileSync(`${SHEETS6}/${f}`, `${OUT}/6/sheets/${f}`)

    writeFileSync(`${OUT}/6/index.html`, page({ title: page6.title, lede: page6.lede, current: 6, body: page6.body({ card: cardV3, sheetSection }) }))

    const s7 = readdirSync(SHEETS7).filter(f => f.endsWith(".png")).sort()
    const px7 = readdirSync(`${SHEETS7}/px`).filter(f => f.endsWith(".png")).sort()

    for (const f of s7) copyFileSync(`${SHEETS7}/${f}`, `${OUT}/7/sheets/${f}`)
    for (const f of px7) copyFileSync(`${SHEETS7}/px/${f}`, `${OUT}/7/px/${f}`)

    writeFileSync(
        `${OUT}/7/index.html`,
        page({ title: page7.title, lede: page7.lede, current: 7, body: page7.body(), css: CSS7, head: THEME_HEAD, tools: THEME_TOOLS, tail: THEME_TAIL, theme: "light" })
    )

    writeFileSync(`${OUT}/index.html`, `<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0; url=/7/">`)

    console.log(`site: r1 ${marksV1.length + wideMarks.length} marks/${s1.length} sheets · r2 ${marksV2.length}/${s2.length} · r3 ${marksV3.length}/${s3.length} · r7 ${s7.length} sheets, ${px7.length} pixel views`)
}

build()
