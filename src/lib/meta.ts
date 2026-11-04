import { useEffect } from "react"
import type { Entrega } from "./newsletter"

export type PageMeta = { title: string; description: string; image?: string }

const SITE = "LAMBDA"

export const NEWSLETTER_META: PageMeta = {
  title: `Newsletter · ${SITE}`,
  description: "Entregas del newsletter del laboratorio LAMBDA, Departamento de Matemáticas, CUCEI, Universidad de Guadalajara.",
}

export const entregaMeta = (e: Entrega): PageMeta => ({ title: `${e.titulo} · ${SITE}`, description: e.resumen, image: e.imagen })

const setMeta = (selector: string, attr: "name" | "property", key: string, content: string | undefined) => {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (content === undefined) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement("meta")
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

/** Metadata of the landing page (same as .figma/make/site.json); restored when navigating back to it. */
export const HOME_META: PageMeta = {
  title: "LAMBDA · Laboratorio de Matemática Aplicada, Biomedicina, Dinámica y Analítica · CUCEI",
  description:
    "Laboratorio del Departamento de Matemáticas del CUCEI, Universidad de Guadalajara, que integra matemáticas aplicadas, biocomputación y modelado numérico en la intersección de las ciencias exactas y de la salud.",
  image: "/og-image.png",
}

/**
 * Keeps <title>, description and Open Graph tags in step with the page during client-side navigation.
 * (The prerendered HTML already carries the right tags for direct visits.)
 */
export function useDocumentMeta(meta: PageMeta) {
  useEffect(() => {
    document.title = meta.title
    setMeta('meta[name="description"]', "name", "description", meta.description)
    setMeta('meta[property="og:title"]', "property", "og:title", meta.title)
    setMeta('meta[property="og:description"]', "property", "og:description", meta.description)
    setMeta('meta[property="og:image"]', "property", "og:image", meta.image)
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", meta.image)
  }, [meta.title, meta.description, meta.image])
}
