import { StrictMode } from "react"
import { renderToString } from "react-dom/server"
import { StaticRouter } from "react-router"
import App from "./App"
import { entregaMeta, HOME_META, NEWSLETTER_META, type PageMeta } from "./lib/meta"
import { type EntregaConError, getEntrega, getEntregas, getEntregasConError } from "./lib/newsletter"
import { entregaPath, NEWSLETTER_PATH, primeNewsletter, slugFromPath } from "./lib/useNewsletter"

/** Every URL the build prerenders to its own index.html. */
export async function routes(): Promise<string[]> {
  const entregas = await getEntregas()
  return ["/", NEWSLETTER_PATH, ...entregas.map((e) => entregaPath(e.slug))]
}

async function metaFor(url: string): Promise<PageMeta> {
  const slug = slugFromPath(url)
  if (slug) {
    const entrega = await getEntrega(slug)
    return entrega ? entregaMeta(entrega) : NEWSLETTER_META
  }
  return url === NEWSLETTER_PATH ? NEWSLETTER_META : HOME_META
}

export async function render(url: string): Promise<{ html: string; meta: PageMeta }> {
  await primeNewsletter(url)
  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
  return { html, meta: await metaFor(url) }
}

/** Entregas descartadas por incompletas o mal formadas; el build las reporta. */
export function invalid(): EntregaConError[] {
  return getEntregasConError()
}
