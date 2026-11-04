import { useEffect, useState } from "react"
import { type Entrega, getEntrega, getEntregas } from "./newsletter"

/**
 * El acceso a datos es asíncrono, pero el render (servidor e hidratación) necesita los datos ya a
 * mano: `primeNewsletter` los carga antes de renderizar y los hooks leen de esta caché.
 * Si la caché está vacía (navegación en cliente sin prefetch), los hooks los piden y re-renderizan.
 */
let list: Entrega[] | undefined
const items = new Map<string, Entrega | null>()

export const NEWSLETTER_PATH = "/newsletter"
export const entregaPath = (slug: string) => `${NEWSLETTER_PATH}/${slug}`

/** Carga lo que necesita la ruta `pathname` antes del primer render. */
export async function primeNewsletter(pathname: string): Promise<void> {
  const slug = slugFromPath(pathname)
  if (slug) {
    items.set(slug, (await getEntrega(slug)) ?? null)
  } else {
    list = await getEntregas()
  }
}

export function slugFromPath(pathname: string): string | null {
  const m = /^\/newsletter\/([^/]+)\/?$/.exec(pathname)
  if (!m) return null
  try {
    return decodeURIComponent(m[1])
  } catch {
    return m[1]
  }
}

/** Lista de entregas; `undefined` mientras carga. */
export function useEntregas(): Entrega[] | undefined {
  const [, bump] = useState(0)
  useEffect(() => {
    if (list) return
    let live = true
    getEntregas().then((v) => {
      list = v
      if (live) bump((n) => n + 1)
    })
    return () => {
      live = false
    }
  }, [])
  return list
}

/** Una entrega; `undefined` mientras carga, `null` si no existe. */
export function useEntrega(slug: string): Entrega | null | undefined {
  const [, bump] = useState(0)
  useEffect(() => {
    if (items.has(slug)) return
    let live = true
    getEntrega(slug).then((v) => {
      items.set(slug, v ?? null)
      if (live) bump((n) => n + 1)
    })
    return () => {
      live = false
    }
  }, [slug])
  return items.get(slug)
}
