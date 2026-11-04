import { Link } from "react-router"
import { useDocumentMeta } from "@/lib/meta"

type Props = { title?: string; message?: string; linkTo?: string; linkLabel?: string }

/** Not-found view (unknown route or unknown entrega). Light page, same header and footer. */
export default function NotFound({
  title = "Página no encontrada",
  message = "La dirección que abriste no existe.",
  linkTo = "/",
  linkLabel = "Ir al inicio",
}: Props) {
  useDocumentMeta({ title: `${title} · LAMBDA`, description: message })
  return (
    <main id="contenido" tabIndex={-1} className="tone-block page" data-tone="light" data-bg="100">
      <div className="shell page__shell page__notfound">
        <h1 className="display">{title}</h1>
        <p className="lead">{message}</p>
        <Link className="btn" to={linkTo}>
          {linkLabel}
          <span className="btn__arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </div>
    </main>
  )
}
