/**
 * Lector de frontmatter propio (sin librerías) para los archivos Markdown del Newsletter.
 *
 * Soporta el subconjunto de YAML que necesita el contenido:
 *   clave: valor              texto simple, "entre comillas" o 'entre comillas'
 *   clave: |  /  clave: >     bloques de varias líneas (literal / plegado)
 *   clave: [a, b]             listas en una línea
 *   clave:                    listas con guiones, de textos o de objetos:
 *     - src: /ruta.webp
 *       alt: Descripción
 *     - { src: /otra.webp, alt: "Otra" }

 * Opcionales de texto: credito (crédito de la foto), fuente (publicación original) y autoria.
 * Todos los valores son texto (la fecha se valida aparte). Los errores indican la línea.
 */
import { isSafeHref, isSafeSrc } from "./url"

export type YamlValue = string | YamlValue[] | { [key: string]: YamlValue }
export type YamlMap = { [key: string]: YamlValue }

export type Entrega = {
  slug: string
  titulo: string
  /** YYYY-MM-DD */
  fecha: string
  resumen: string
  imagen: string
  alt: string
  imagenes: { src: string; alt: string }[]
  enlaces: { texto: string; url: string }[]
  etiquetas: string[]
  /** Optional photo credit, shown under the cover. */
  credito?: string
  /** Optional original publication (e.g. "Gaceta UdeG"). */
  fuente?: string
  /** Optional byline. */
  autoria?: string
  /** Cuerpo en Markdown. */
  cuerpo: string
}

export class FrontmatterError extends Error {}

const KEY = /^([\p{L}_][\p{L}\p{N}_-]*):(?:[ ](.*))?$/u
const indentOf = (line: string) => line.length - line.trimStart().length
const isBlank = (line: string) => line.trim() === "" || line.trim().startsWith("#")

function fail(line: number, message: string): never {
  throw new FrontmatterError(`línea ${line} del frontmatter: ${message}`)
}

/** Splits on top-level commas (outside quotes), for [a, b] and { k: v } forms. */
function splitFlow(src: string, line: number): string[] {
  const parts: string[] = []
  let cur = ""
  let quote = ""
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quote) {
      cur += c
      if (c === "\\" && quote === '"') cur += src[++i] ?? ""
      else if (c === quote) quote = ""
    } else if (c === '"' || c === "'") {
      quote = c
      cur += c
    } else if (c === ",") {
      parts.push(cur.trim())
      cur = ""
    } else cur += c
  }
  if (quote) fail(line, "comillas sin cerrar")
  if (cur.trim()) parts.push(cur.trim())
  return parts
}

function scalar(input: string, line: number): YamlValue {
  const s = input.trim()
  if (s.startsWith('"')) {
    let out = ""
    for (let i = 1; i < s.length; i++) {
      const c = s[i]
      if (c === "\\") {
        const n = s[++i]
        out += n === "n" ? "\n" : n === "t" ? "\t" : (n ?? "")
      } else if (c === '"') {
        const after = s.slice(i + 1).trim()
        if (after && !after.startsWith("#")) fail(line, "hay texto después de las comillas de cierre")
        return out
      } else out += c
    }
    return fail(line, "comillas sin cerrar")
  }
  if (s.startsWith("'")) {
    let out = ""
    for (let i = 1; i < s.length; i++) {
      if (s[i] === "'") {
        if (s[i + 1] === "'") {
          out += "'"
          i++
        } else return out
      } else out += s[i]
    }
    return fail(line, "comillas sin cerrar")
  }
  if (s.startsWith("[")) {
    if (!s.endsWith("]")) fail(line, "lista sin cerrar con ]")
    return splitFlow(s.slice(1, -1), line).map((p) => scalar(p, line))
  }
  if (s.startsWith("{")) {
    if (!s.endsWith("}")) fail(line, "objeto sin cerrar con }")
    const obj: YamlMap = {}
    for (const part of splitFlow(s.slice(1, -1), line)) {
      const m = /^([\p{L}_][\p{L}\p{N}_-]*):[ ]+(.*)$/u.exec(part)
      if (!m) fail(line, `no se entiende «${part}» (usa clave: valor y pon el texto entre comillas si lleva comas)`)
      obj[m[1]] = scalar(m[2], line)
    }
    return obj
  }
  if (s === "~" || s === "null") return ""
  return s.replace(/\s+#.*$/, "")
}

class Reader {
  i = 0

  constructor(private lines: string[]) {}

  peek(): { line: string; indent: number } | null {
    while (this.i < this.lines.length && isBlank(this.lines[this.i])) this.i++
    if (this.i >= this.lines.length) return null
    const line = this.lines[this.i]
    return { line, indent: indentOf(line) }
  }

  mapping(indent: number): YamlMap {
    const out: YamlMap = {}
    for (;;) {
      const next = this.peek()
      if (!next || next.indent < indent) return out
      if (next.indent > indent) fail(this.i + 1, "sangría inesperada")
      if (next.line.includes("\t")) fail(this.i + 1, "usa espacios, no tabuladores")
      const m = KEY.exec(next.line.trim())
      if (!m) fail(this.i + 1, `se esperaba «clave: valor» y se encontró «${next.line.trim()}»`)
      const [, key, rest = ""] = m
      if (key in out) fail(this.i + 1, `la clave «${key}» está repetida`)
      const lineNo = this.i + 1
      this.i++
      out[key] = this.value(rest.trim(), indent, lineNo)
    }
  }

  private value(rest: string, indent: number, lineNo: number): YamlValue {
    const block = /^([|>])[+-]?$/.exec(rest)
    if (block) return this.blockScalar(block[1] === ">", indent)
    if (rest !== "" && !rest.startsWith("#")) return scalar(rest, lineNo)
    const next = this.peek()
    if (!next) return ""
    if (next.indent > indent) return /^-(\s|$)/.test(next.line.trim()) ? this.sequence(next.indent) : this.mapping(next.indent)
    if (next.indent === indent && /^-(\s|$)/.test(next.line.trim())) return this.sequence(indent)
    return ""
  }

  private blockScalar(fold: boolean, indent: number): string {
    const raw: string[] = []
    while (this.i < this.lines.length) {
      const line = this.lines[this.i]
      if (line.trim() !== "" && indentOf(line) <= indent) break
      raw.push(line)
      this.i++
    }
    while (raw.length && raw[raw.length - 1].trim() === "") raw.pop()
    if (!raw.length) return ""
    const base = Math.min(...raw.filter((l) => l.trim() !== "").map(indentOf))
    const lines = raw.map((l) => l.slice(Math.min(base, indentOf(l))))
    if (!fold) return lines.join("\n")
    return lines
      .join("\n")
      .split(/\n{2,}/)
      .map((p) => p.replace(/\n/g, " "))
      .join("\n")
  }

  private sequence(indent: number): YamlValue[] {
    const out: YamlValue[] = []
    for (;;) {
      const next = this.peek()
      if (!next || next.indent !== indent || !/^-(\s|$)/.test(next.line.trim())) return out
      const trimmed = next.line.trim()
      const content = trimmed.slice(1).trim()
      const lineNo = this.i + 1
      if (content === "") {
        this.i++
        const inner = this.peek()
        out.push(inner && inner.indent > indent ? this.mapping(inner.indent) : "")
      } else if (KEY.test(content) && !/^["'[{]/.test(content)) {
        // «- clave: valor»: the item is a mapping whose first key sits on the dash line.
        const itemIndent = indent + (trimmed.length - trimmed.slice(1).trimStart().length)
        this.lines[this.i] = " ".repeat(itemIndent) + content
        out.push(this.mapping(itemIndent))
      } else {
        this.i++
        out.push(scalar(content, lineNo))
      }
    }
  }
}

export function parseFrontmatter(raw: string): { data: YamlMap; body: string } {
  const text = raw.replace(/^﻿/, "").replace(/\r\n?/g, "\n")
  const m = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text)
  if (!m) throw new FrontmatterError("no empieza con un bloque de frontmatter entre líneas «---»")
  const reader = new Reader(m[1].split("\n"))
  const data = reader.mapping(0)
  if (reader.peek()) fail(reader.i + 1, "no se pudo interpretar esta línea")
  return { data, body: text.slice(m[0].length).trim() }
}

const REQUIRED = ["titulo", "fecha", "resumen", "imagen", "alt"] as const
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function validDate(s: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return false
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]
}

const isMap = (v: YamlValue | undefined): v is YamlMap => typeof v === "object" && !Array.isArray(v) && v !== null
const str = (v: YamlValue | undefined) => (typeof v === "string" ? v.trim() : "")

export type ParseResult = { ok: true; entrega: Entrega } | { ok: false; errors: string[] }

/** Parses and validates one entrega. A file with any problem is not published. */
export function parseEntrega(slug: string, raw: string): ParseResult {
  const errors: string[] = []
  if (!SLUG.test(slug)) errors.push(`el nombre del archivo debe usar solo minúsculas, números y guiones (ej. 2026-11-titulo); «${slug}» no es válido`)

  let parsed: { data: YamlMap; body: string }
  try {
    parsed = parseFrontmatter(raw)
  } catch (e) {
    return { ok: false, errors: [...errors, e instanceof Error ? e.message : String(e)] }
  }
  const { data, body } = parsed

  for (const key of REQUIRED) if (!str(data[key])) errors.push(`falta el campo obligatorio «${key}»`)
  if (str(data.fecha) && !validDate(str(data.fecha))) errors.push(`«fecha» debe ser una fecha real en formato YYYY-MM-DD (se encontró «${str(data.fecha)}»)`)
  if (str(data.imagen) && !isSafeSrc(str(data.imagen))) errors.push("«imagen» debe ser una ruta que empiece con / o una URL http(s)")

  const imagenes: Entrega["imagenes"] = []
  if (data.imagenes !== undefined) {
    if (!Array.isArray(data.imagenes)) errors.push("«imagenes» debe ser una lista de { src, alt }")
    else
      data.imagenes.forEach((item, n) => {
        const src = isMap(item) ? str(item.src) : ""
        const alt = isMap(item) ? str(item.alt) : ""
        if (!src || !alt) errors.push(`«imagenes» elemento ${n + 1}: necesita «src» y «alt»`)
        else if (!isSafeSrc(src)) errors.push(`«imagenes» elemento ${n + 1}: «src» debe empezar con / o ser una URL http(s)`)
        else imagenes.push({ src, alt })
      })
  }

  const enlaces: Entrega["enlaces"] = []
  if (data.enlaces !== undefined) {
    if (!Array.isArray(data.enlaces)) errors.push("«enlaces» debe ser una lista de { texto, url }")
    else
      data.enlaces.forEach((item, n) => {
        const texto = isMap(item) ? str(item.texto) : ""
        const url = isMap(item) ? str(item.url) : ""
        if (!texto || !url) errors.push(`«enlaces» elemento ${n + 1}: necesita «texto» y «url»`)
        else if (!isSafeHref(url)) errors.push(`«enlaces» elemento ${n + 1}: la url debe ser http(s), mailto o una ruta interna`)
        else enlaces.push({ texto, url })
      })
  }

  let etiquetas: string[] = []
  if (data.etiquetas !== undefined) {
    const tags = data.etiquetas
    if (!Array.isArray(tags) || tags.some((t) => typeof t !== "string")) errors.push("«etiquetas» debe ser una lista de textos")
    else etiquetas = (tags as string[]).map((t) => t.trim()).filter(Boolean)
  }

  if (errors.length) return { ok: false, errors }
  return {
    ok: true,
    entrega: {
      slug,
      titulo: str(data.titulo),
      fecha: str(data.fecha),
      resumen: str(data.resumen),
      imagen: str(data.imagen),
      alt: str(data.alt),
      imagenes,
      enlaces,
      etiquetas,
      credito: str(data.credito) || undefined,
      fuente: str(data.fuente) || undefined,
      autoria: str(data.autoria) || undefined,
      cuerpo: body,
    },
  }
}
