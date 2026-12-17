import { Fragment, type ReactNode } from "react"
import { Link } from "react-router"
import { isExternal, isSafeHref, isSafeSrc } from "@/lib/url"

/**
 * Markdown → React sin dependencias ni HTML crudo: títulos, párrafos, listas, citas, imágenes,
 * negritas, cursivas, código en línea y enlaces. Todo se emite como elementos React, así que el
 * texto del autor nunca se interpreta como HTML.
 *
 * Seguridad: solo se aceptan enlaces http(s), mailto y rutas internas; imágenes http(s) o internas.
 * Un destino no permitido se muestra como texto plano. Los enlaces externos llevan
 * rel="noopener noreferrer".
 *
 * El título más alto del cuerpo se emite como h2 (el título de la entrega es el h1) y los demás bajan con él, sin saltar niveles.
 */

type Inline = ReactNode[]

// Earliest match wins: `code`, ![img](src), [text](url), **bold**, __bold__, *italic*, _italic_.
const INLINE =
  /`([^`]+)`|!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)|\[([^\]]+)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)|\*\*(\S(?:.*?\S)?)\*\*|__(\S(?:.*?\S)?)__|\*(\S(?:.*?\S)?)\*|(?<![A-Za-z0-9_])_(\S(?:.*?\S)?)_(?![A-Za-z0-9_])/

function renderLink(text: Inline, url: string, title: string | undefined, key: string): ReactNode {
  if (!isSafeHref(url)) return <Fragment key={key}>{text}</Fragment>
  if (isExternal(url))
    return (
      <a key={key} href={url} title={title} target="_blank" rel="noopener noreferrer">
        {text}
        <span className="sr-only"> (se abre en una pestaña nueva)</span>
      </a>
    )
  if (url.startsWith("/"))
    return (
      <Link key={key} to={url} title={title}>
        {text}
      </Link>
    )
  return (
    <a key={key} href={url} title={title}>
      {text}
    </a>
  )
}

function renderImage(alt: string, src: string, title: string | undefined, key: string): ReactNode {
  if (!isSafeSrc(src)) return alt ? <Fragment key={key}>{alt}</Fragment> : null
  return <img key={key} src={src} alt={alt} title={title} loading="lazy" decoding="async" />
}

// Names of people are never hyphenated. Two kinds of proper name are detected in running text:
// - a person with a title, "Dr. Ernesto Urenda Cázares", "Fray Antonio Alcalde" (also kept untranslated);
// - two or more capitalised words joined by spaces, commas or particles: "Daniela Maldonado", "Gaceta UdeG",
//   "Antiguo Hospital Civil de Guadalajara", "Centro Universitario de Ciencias Exactas e Ingenierías".
// Long institutional names (see INSTITUTION) are NOT protected: in narrow justified columns a 6–9-word unbreakable
// block left wide gaps between words (up to 12× a space at 320px). They hyphenate like the rest of the text; a titled
// person inside one ("… Hospital Civil de Guadalajara Fray Antonio Alcalde") stays protected.
// A capitalised first word of a sentence may be included ("El Centro…"): it only loses hyphenation.
const TITLED = /(?:Dr\.|Dra\.|Lic\.|Mtro\.|Mtra\.|Fray)(?:\s+(?:(?:de|del|la|los)\s+)?[A-ZÁÉÍÓÚÑ][\p{L}]+)+/gu
const NAME = new RegExp(
  String.raw`(${TITLED.source})|\p{Lu}[\p{L}\p{M}]*(?:(?:,\s+|\s+(?:(?:de|del|la|las|los|y|e)\s+)*)\p{Lu}[\p{L}\p{M}]*)+`,
  "gu",
)

// An institution: the first word (after an optional article or "Antiguo/Nuevo") names a kind of body.
const INSTITUTION =
  /^(?:(?:El|La|Los|Las|Antiguo|Antigua|Nuevo|Nueva)\s+)?(?:Centro|Departamento|Laboratorio|Hospital|Universidad|Instituto|Facultad|Escuela|Colegio|Academia|Coordinación|Secretaría|Dirección|División|Unidad|Consejo|Comité|Programa|Sistema|Red|Asociación|Sociedad|Fundación|Clínica)(?![\p{L}\p{M}])/u

/** Titled names inside a longer name stay untranslated, as they do on their own (and unhyphenated when `protect`). */
function titled(text: string, key: string, protect = false): Inline {
  const out: Inline = []
  let last = 0
  for (const m of text.matchAll(TITLED)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    out.push(
      <span key={`${key}-t${m.index}`} className={protect ? "nohyph" : undefined} translate="no">
        {m[0]}
      </span>,
    )
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return out
}

function plain(text: string, key: string): Inline {
  const out: Inline = []
  let last = 0
  for (const m of text.matchAll(NAME)) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = `${key}-n${m.index}`
    if (!m[1] && INSTITUTION.test(m[0])) {
      // Institution: hyphenates normally; only a titled person inside it stays protected.
      out.push(<Fragment key={k}>{titled(m[0], k, true)}</Fragment>)
      last = m.index + m[0].length
      continue
    }
    out.push(
      m[1] ? (
        <span key={k} className="nohyph" translate="no">
          {m[0]}
        </span>
      ) : (
        <span key={k} className="nohyph">
          {titled(m[0], k)}
        </span>
      ),
    )
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return out
}

/** Plain text (no Markdown) with its proper names protected from hyphenation, as in the Markdown body. */
export function ProperNames({ text }: { text: string }) {
  return <>{plain(text, "pn")}</>
}

function inline(text: string, keyPrefix: string): Inline {
  const out: Inline = []
  let rest = text
  let n = 0
  while (rest) {
    const m = INLINE.exec(rest)
    if (!m) {
      out.push(...plain(rest, `${keyPrefix}-t${n}`))
      break
    }
    if (m.index > 0) out.push(...plain(rest.slice(0, m.index), `${keyPrefix}-p${n}`))
    const key = `${keyPrefix}-${n++}`
    if (m[1] !== undefined) out.push(<code key={key}>{m[1]}</code>)
    else if (m[3] !== undefined) out.push(renderImage(m[2], m[3], m[4], key))
    else if (m[6] !== undefined) out.push(renderLink(inline(m[5], key), m[6], m[7], key))
    else if (m[8] !== undefined || m[9] !== undefined) out.push(<strong key={key}>{inline((m[8] ?? m[9])!, key)}</strong>)
    else out.push(<em key={key}>{inline((m[10] ?? m[11])!, key)}</em>)
    rest = rest.slice(m.index + m[0].length)
  }
  return out
}

const HEADING = /^(#{1,6})\s+(.+?)\s*#*\s*$/
const BULLET = /^\s{0,3}[-*+]\s+(.*)$/
const ORDERED = /^\s{0,3}\d+[.)]\s+(.*)$/
const RULE = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/
const QUOTE = /^\s{0,3}>\s?(.*)$/
const IMAGE_ONLY = /^!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+"([^"]*)")?\s*\)$/

const startsBlock = (line: string) => HEADING.test(line) || BULLET.test(line) || ORDERED.test(line) || RULE.test(line) || QUOTE.test(line)

function blocks(source: string, keyPrefix: string, base = 1): ReactNode[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n")
  const out: ReactNode[] = []
  let i = 0
  let n = 0
  while (i < lines.length) {
    const line = lines[i]
    const key = `${keyPrefix}-${n++}`
    if (line.trim() === "") {
      i++
      continue
    }
    const heading = HEADING.exec(line)
    if (heading) {
      const level = Math.min(heading[1].length - base + 2, 6)
      const Tag = `h${level}` as "h2"
      out.push(<Tag key={key}>{inline(heading[2], key)}</Tag>)
      i++
      continue
    }
    if (RULE.test(line)) {
      out.push(<hr key={key} />)
      i++
      continue
    }
    if (QUOTE.test(line)) {
      const quoted: string[] = []
      while (i < lines.length && QUOTE.test(lines[i])) {
        quoted.push(QUOTE.exec(lines[i])![1])
        i++
      }
      out.push(<blockquote key={key}>{blocks(quoted.join("\n"), key, base)}</blockquote>)
      continue
    }
    const list = BULLET.test(line) ? BULLET : ORDERED.test(line) ? ORDERED : null
    if (list) {
      const items: string[] = []
      while (i < lines.length && lines[i].trim() !== "") {
        const m = list.exec(lines[i])
        if (m) items.push(m[1])
        else if (startsBlock(lines[i])) break
        else items[items.length - 1] += ` ${lines[i].trim()}` // continuation line
        i++
      }
      const Tag = list === BULLET ? "ul" : "ol"
      out.push(
        <Tag key={key}>
          {items.map((item, k) => (
            <li key={k}>{inline(item, `${key}-${k}`)}</li>
          ))}
        </Tag>,
      )
      continue
    }
    const para: string[] = []
    while (i < lines.length && lines[i].trim() !== "" && (para.length === 0 || !startsBlock(lines[i]))) para.push(lines[i++].trim())
    const text = para.join(" ")
    const image = IMAGE_ONLY.exec(text)
    if (image && isSafeSrc(image[2])) {
      out.push(
        <figure key={key}>
          {renderImage(image[1], image[2], image[3], key)}
          {image[1] && <figcaption>{image[1]}</figcaption>}
        </figure>,
      )
    } else out.push(<p key={key}>{inline(text, key)}</p>)
  }
  return out
}

export default function Markdown({ source, className = "" }: { source: string; className?: string }) {
  return <div className={`md ${className}`.trim()}>{blocks(source, "b", minHeading(source))}</div>
}

/** Shallowest heading level used in the source, so the body starts at h2 whatever the author wrote. */
function minHeading(source: string): number {
  let min = 6
  for (const line of source.split(/\r?\n/)) {
    const m = HEADING.exec(line)
    if (m) min = Math.min(min, m[1].length)
  }
  return min
}
