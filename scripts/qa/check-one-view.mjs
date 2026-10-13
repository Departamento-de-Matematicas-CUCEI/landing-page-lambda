// One-view check: at 1440×900 and 1366×768 every `main > section` must be at most the viewport height.
// Sections marked data-free (Investigación, a scroll-driven index) are exempt.
//
// Usage (build + serve dist first, e.g. `pnpm build && pnpm preview --port 4173`):
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core node scripts/qa/check-one-view.mjs http://localhost:4173/
// Optional: CHROMIUM=/path/to/chrome to use an existing browser binary.
const { chromium } = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core")
const url = process.argv[2] ?? "http://localhost:4173/"
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
let failed = 0
for (const [w, h] of [
  [1440, 900],
  [1366, 768],
]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: h } })).newPage()
  await page.goto(url, { waitUntil: "networkidle" })
  await page.waitForTimeout(1500)
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll("main > section:not([data-free])")].map((s) => ({
      id: s.id || s.getAttribute("aria-label") || s.className,
      h: s.offsetHeight,
    })),
  )
  const snap = await page.evaluate(() => document.documentElement.classList.contains("snap"))
  console.log(`\n${w}×${h}  scroll-snap ${snap ? "on" : "off"}`)
  for (const r of rows) {
    const ok = r.h <= h
    if (!ok) failed++
    console.log(`  ${ok ? "ok  " : "FAIL"} ${String(r.id).padEnd(16)} ${r.h}px`)
  }
}
await browser.close()
console.log(failed ? `\n${failed} section(s) exceed the viewport` : "\nAll sections fit")
process.exit(failed ? 1 : 0)
