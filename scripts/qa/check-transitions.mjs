// Walks the landing and captures every boundary between blocks (hero, screens, footer), then measures how
// abrupt the colour change is: rows are averaged across the page width and the largest row-to-row step in the
// ±4 px around the boundary is reported (text in the crop would otherwise count as a step). A hard cut shows as one big step; a gradient as many small ones.
//
// Usage: PLAYWRIGHT_CORE=/path/to/playwright-core/index.js OUT=docs/screenshots/transiciones \
//        node scripts/qa/check-transitions.mjs http://localhost:4173/
const pw = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core")
const chromium = pw.chromium ?? pw.default.chromium
const url = process.argv[2] ?? "http://localhost:4173/"
const out = process.env.OUT ?? "docs/screenshots/transiciones"
const MAX_STEP = Number(process.env.MAX_STEP ?? 10) // levels (0–255) between two consecutive rows
const BLOCKS = "main .hero, main .screen, footer.footer"
const sizes = (process.env.SIZES ?? "1920x910,375x667").split(",").map((s) => s.split("x").map(Number))

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
let bad = 0
for (const [w, h] of sizes) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })).newPage()
  await page.goto(url, { waitUntil: "networkidle" })
  await page.waitForTimeout(1500)
  await page.addStyleTag({ content: "html{scroll-snap-type:none !important;scroll-behavior:auto !important}.site-header{visibility:hidden !important}" })
  const blocks = await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((el, i) => ({ i, id: el.id || el.className.split(" ")[0] })), BLOCKS)
  const half = 130
  for (let i = 0; i < blocks.length - 1; i++) {
    const y = await page.evaluate(([sel, i]) => { const els = [...document.querySelectorAll(sel)]; return els[i].getBoundingClientRect().bottom + scrollY }, [BLOCKS, i])
    await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - innerHeight / 2)), y)
    await page.waitForTimeout(450)
    const top = await page.evaluate((y) => y - scrollY, y)
    const clipY = Math.max(0, Math.round(top - half))
    const name = `${w}x${h}-${String(i + 1).padStart(2, "0")}-${blocks[i].id}-a-${blocks[i + 1].id}`
    const buf = await page.screenshot({ path: `${out}/${name}.png`, clip: { x: 0, y: clipY, width: w, height: Math.min(half * 2, h - clipY) } })
    const boundaryRow = Math.round(top - clipY)
    const step = await page.evaluate(async ([b64, boundaryRow]) => {
      const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode()
      const c = document.createElement("canvas"); c.width = img.width; c.height = img.height
      const x = c.getContext("2d"); x.drawImage(img, 0, 0)
      const d = x.getImageData(0, 0, c.width, c.height).data
      const rows = []
      for (let r = 0; r < c.height; r++) { const a = [0, 0, 0]; for (let q = 0; q < c.width; q++) for (let k = 0; k < 3; k++) a[k] += d[(r * c.width + q) * 4 + k]; rows.push(a.map((v) => v / c.width)) }
      let max = 0, at = 0
      for (let r = Math.max(1, boundaryRow - 4); r < Math.min(rows.length, boundaryRow + 5); r++) { const s = Math.max(...rows[r].map((v, k) => Math.abs(v - rows[r - 1][k]))); if (s > max) { max = s; at = r } }
      return { max, at, height: c.height }
    }, [buf.toString("base64"), boundaryRow])
    const ok = step.max <= MAX_STEP
    if (!ok) bad++
    console.log(`${ok ? "ok  " : "FAIL"} ${w}×${h}  ${String(blocks[i].id).padEnd(14)} → ${String(blocks[i + 1].id).padEnd(14)} paso máx en la frontera ${step.max.toFixed(1)} niveles`)
  }
  await page.close()
}
await browser.close()
console.log(bad ? `\n${bad} frontera(s) con corte seco` : "\nNinguna frontera con corte seco")
process.exit(bad ? 1 : 0)
