// One-screen check: at 1440×900 and 1366×768 every screen (hero, .screen) must be at most the viewport
// height and its content must not overflow it. Required for scroll-snap-type: y mandatory.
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
    [...document.querySelectorAll("main .hero, main .screen")].map((s) => {
      // Centered flex content can overflow both edges, so measure the content box directly.
      const cs = getComputedStyle(s)
      const inner = s.querySelector(":scope > .shell") ?? s
      const content = Math.ceil(inner.getBoundingClientRect().height + (inner === s ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)))
      return { id: s.id || s.getAttribute("aria-labelledby") || s.className, h: s.offsetHeight, content, client: s.clientHeight }
    }),
  )
  const snap = await page.evaluate(() => getComputedStyle(document.documentElement).scrollSnapType)
  console.log(`\n${w}×${h}  scroll-snap-type: ${snap}`)
  for (const r of rows) {
    const ok = r.h <= h && r.content <= r.client + 1
    if (!ok) failed++
    console.log(`  ${ok ? "ok  " : "FAIL"} ${String(r.id).padEnd(24)} ${r.h}px (content ${r.content}px)`)
  }
}
await browser.close()
console.log(failed ? `\n${failed} screen(s) exceed the viewport` : "\nAll screens fit")
process.exit(failed ? 1 : 0)
