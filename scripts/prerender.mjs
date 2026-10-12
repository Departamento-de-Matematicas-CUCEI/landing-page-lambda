// Injects the server-rendered App into dist/index.html so all content exists without JavaScript.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

const root = path.resolve(import.meta.dirname, "..")
const htmlPath = path.join(root, "dist", "index.html")
const serverEntry = path.join(root, "dist-ssr", "entry-server.js")

const { render } = await import(pathToFileURL(serverEntry).href)
const html = fs.readFileSync(htmlPath, "utf8")
const marker = '<div id="root"></div>'
if (!html.includes(marker)) throw new Error("prerender: #root placeholder not found in dist/index.html")

fs.writeFileSync(htmlPath, html.replace(marker, `<div id="root">${render()}</div>`))
fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true })
console.log("prerender: dist/index.html updated")
