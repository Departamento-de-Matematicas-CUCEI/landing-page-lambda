// Prerenders every route to its own HTML file so content exists without JavaScript and direct links work
// on any static host, with no rewrite rules:
//   /                        → dist/index.html
//   /newsletter              → dist/newsletter/index.html
//   /newsletter/<slug>       → dist/newsletter/<slug>/index.html   (one per file in src/content/newsletter/)
// Each page gets its own <title>, meta description and og:image. Set SITE_URL (e.g. https://lambda.example)
// to make og:image absolute; without it the tag keeps the root-relative path.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const root = path.resolve(import.meta.dirname, "..")
const dist = path.join(root, "dist")
const templatePath = path.join(dist, "index.html")
const serverEntry = path.join(root, "dist-ssr", "entry-server.js")

const { render, routes, invalid } = await import(pathToFileURL(serverEntry).href)
const template = fs.readFileSync(templatePath, "utf8")
const marker = '<div id="root"></div>'
if (!template.includes(marker)) throw new Error("prerender: #root placeholder not found in dist/index.html")

const siteUrl = (process.env.SITE_URL ?? "").replace(/\/+$/, "")
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const absolute = (src) => (siteUrl && src.startsWith("/") ? `${siteUrl}${src}` : src)

/** Rewrites the page-specific head tags of the template. */
function withMeta(html, meta) {
  const image = meta.image ? absolute(meta.image) : undefined
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(meta.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(meta.description)}$2`)
  if (image) {
    out = out
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${esc(image)}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${esc(image)}$2`)
  }
  return out
}

const written = []
for (const url of await routes()) {
  const { html, meta } = await render(url)
  const file = url === "/" ? templatePath : path.join(dist, ...url.split("/").filter(Boolean), "index.html")
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, withMeta(template, meta).replace(marker, `<div id="root" data-path="${url}">${html}</div>`))
  written.push(path.relative(dist, file).replaceAll("\\", "/"))
}
fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true })
console.log(`prerender: ${written.length} páginas → ${written.join(", ")}`)

// Entregas that were not published (missing required field, bad format…): report them clearly.
const skipped = invalid()
if (skipped.length) {
  const red = (s) => `\u001b[31m${s}\u001b[0m`
  console.error(red(`\n✖ newsletter: ${skipped.length} entrega(s) NO se publicaron porque tienen errores:`))
  for (const { archivo, errores } of skipped) {
    console.error(red(`  src/content/newsletter/${archivo}`))
    for (const e of errores) console.error(red(`    · ${e}`))
  }
  console.error(red("  Corrige el archivo y vuelve a ejecutar el build.\n"))
}
