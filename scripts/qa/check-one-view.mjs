// Viewport matrix check. For every viewport:
//   · no horizontal overflow of the page;
//   · no visible element of a screen sticks out of the viewport horizontally;
//   · desktop (≥1024 px wide): every screen (hero, .screen) is at most one viewport tall, its content fits,
//     no visible child leaves its section, and the first content starts clear of the header;
//   · desktop hero: title ≤ 3 lines and λ ≤ 62svh tall.
// Tablet/mobile screens may be taller than the viewport (they scroll), but nothing may overflow sideways.
//
// Usage (build + serve dist first, e.g. `pnpm build && pnpm preview --port 4173`):
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core node scripts/qa/check-one-view.mjs http://localhost:4173/
// Optional: CHROMIUM=/path/to/chrome to use an existing browser binary.
//          ONLY=1920x910,390x844 to run a subset.
const pw = await import(process.env.PLAYWRIGHT_CORE ?? "playwright-core")
const chromium = pw.chromium ?? pw.default.chromium
const url = process.argv[2] ?? "http://localhost:4173/"

const MATRIX = [
  ["Escritorio ancho y bajo", [[1920, 910], [1920, 1080], [2560, 1300]]],
  ["Laptop con escala 125 %/150 %", [[1536, 730], [1280, 650]]],
  ["Laptop estándar", [[1440, 900], [1366, 768]]],
  ["Tablet", [[1024, 768], [768, 1024]]],
  ["Móvil", [[390, 844], [375, 667], [360, 740]]],
]
const only = process.env.ONLY?.split(",")

const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
let failed = 0

for (const [label, sizes] of MATRIX) {
  for (const [w, h] of sizes) {
    if (only && !only.includes(`${w}x${h}`)) continue
    const desktop = w >= 1024
    // Reduced motion: final layout, no entrance transforms.
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
    const page = await ctx.newPage()
    await page.goto(url, { waitUntil: "networkidle" })
    await page.waitForTimeout(1200)

    const report = await page.evaluate(
      ({ w, h, desktop }) => {
        const out = { overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth, snap: getComputedStyle(document.documentElement).scrollSnapType, screens: [] }
        const header = document.querySelector("header")
        const headerBottom = header ? header.getBoundingClientRect().bottom : 0
        const compactHeader = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-compact")) || 60
        const inSvg = (el) => !!el.parentElement?.closest("svg")
        const visible = (el) => {
          const cs = getComputedStyle(el)
          if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return false
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0
        }
        for (const s of document.querySelectorAll("main .hero, main .screen")) {
          const sr = s.getBoundingClientRect()
          const cs = getComputedStyle(s)
          const inner = s.querySelector(":scope > .shell") ?? s
          const content = Math.ceil(inner.getBoundingClientRect().height + (inner === s ? 0 : parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)))
          const problems = []
          if (desktop && s.offsetHeight > h) problems.push(`alto ${s.offsetHeight}px > viewport ${h}px`)
          if (desktop && content > s.clientHeight + 1) problems.push(`contenido ${content}px > pantalla ${s.clientHeight}px`)
          let minTop = Infinity
          for (const el of (s.querySelector(".shell") ?? s).querySelectorAll("*")) {
            if (inSvg(el) || el.closest(".hp") || !visible(el)) continue
            const r = el.getBoundingClientRect()
            const name = `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""}`
            if (r.right > w + 1 || r.left < -1) problems.push(`${name} se sale a los lados (${Math.round(r.left)}…${Math.round(r.right)} de ${w})`)
            if (desktop) {
              if (r.bottom > sr.bottom + 1) problems.push(`${name} se sale por abajo (${Math.round(r.bottom - sr.bottom)}px)`)
              if (r.top < sr.top - 1) problems.push(`${name} se sale por arriba (${Math.round(sr.top - r.top)}px)`)
              if (el.matches("p,h1,h2,h3,h4,figure,img,a,button,input,textarea,.person__frame") && !el.closest(".hero__logo")) minTop = Math.min(minTop, r.top - sr.top)
            }
          }
          // Content must start clear of the fixed header (hero starts at the very top of the page).
          if (desktop && minTop !== Infinity && minTop < compactHeader + 8 && !s.classList.contains("hero")) problems.push(`contenido a ${Math.round(minTop)}px del borde, header compacto ocupa ${compactHeader}px`)
          const row = { id: s.id || s.className, h: s.offsetHeight, content, problems: [...new Set(problems)].slice(0, 6) }
          if (s.classList.contains("hero")) {
            const title = s.querySelector(".hero-title")
            const logo = s.querySelector(".hero__logo")
            const eyebrow = s.querySelector(".hero__eyebrow")
            const foot = s.querySelector(".hero__foot img")
            if (title) {
              const lh = parseFloat(getComputedStyle(title).lineHeight)
              row.titleLines = Math.round(title.getBoundingClientRect().height / lh)
              if (desktop && row.titleLines > 3) row.problems.push(`titular en ${row.titleLines} líneas (máx. 3)`)
            }
            if (logo) {
              row.logoVh = Math.round((logo.getBoundingClientRect().height / h) * 100)
              if (desktop && row.logoVh > 62) row.problems.push(`λ ocupa ${row.logoVh}svh (máx. 62)`)
            }
            if (eyebrow && desktop) {
              const gap = eyebrow.getBoundingClientRect().top - headerBottom
              row.eyebrowGap = Math.round(gap)
              if (gap < 24) row.problems.push(`eyebrow a ${Math.round(gap)}px del header (mín. 24)`)
            }
            if (foot && desktop) {
              const r = foot.getBoundingClientRect()
              if (r.bottom > h - 8) row.problems.push(`logos UdeG/CUCEI a ${Math.round(h - r.bottom)}px del borde inferior`)
            }
          }
          out.screens.push(row)
        }
        return out
      },
      { w, h, desktop },
    )

    console.log(`\n${label} · ${w}×${h}  scroll-snap-type: ${report.snap}`)
    if (report.overflowX > 0) {
      failed++
      console.log(`  FAIL overflow horizontal de la página: ${report.overflowX}px`)
    }
    for (const r of report.screens) {
      const ok = r.problems.length === 0
      if (!ok) failed++
      const extra = [r.titleLines && `h1 ${r.titleLines} líneas`, r.logoVh && `λ ${r.logoVh}svh`].filter(Boolean).join(", ")
      console.log(`  ${ok ? "ok  " : "FAIL"} ${String(r.id).padEnd(22)} ${r.h}px (content ${r.content}px)${extra ? "  " + extra : ""}`)
      for (const p of r.problems) console.log(`         · ${p}`)
    }
    // Confirmed portraits must actually load (lazy images: bring every team screen into view first).
    const teamScreens = await page.evaluate(() => [...document.querySelectorAll(".team-screen")].map((s) => s.id))
    for (const id of teamScreens) {
      await page.evaluate((id) => document.getElementById(id)?.scrollIntoView(), id)
      await page.waitForTimeout(600)
    }
    await page.waitForTimeout(400)
    const brokenImgs = await page.evaluate(() => [...document.querySelectorAll(".person img")].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.alt))
    if (brokenImgs.length) {
      failed++
      console.log(`  FAIL retratos que no cargan: ${brokenImgs.join(", ")}`)
    }
    await ctx.close()
  }
}
await browser.close()
console.log(failed ? `\n${failed} problema(s) de dimensionado` : "\nTodas las pantallas caben en toda la matriz")
process.exit(failed ? 1 : 0)
