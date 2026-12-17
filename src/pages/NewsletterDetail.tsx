import { Link, useParams } from "react-router"
import Markdown, { ProperNames } from "@/components/Markdown"
import NotFound from "./NotFound"
import { formatFecha } from "@/lib/format"
import { entregaMeta, NEWSLETTER_META, useDocumentMeta } from "@/lib/meta"
import { isExternal } from "@/lib/url"
import { NEWSLETTER_PATH, useEntrega } from "@/lib/useNewsletter"

/** /newsletter/:slug — cover, date, title, body, gallery and links. */
export default function NewsletterDetail() {
  const { slug = "" } = useParams()
  const entrega = useEntrega(slug)
  useDocumentMeta(entrega ? entregaMeta(entrega) : NEWSLETTER_META)

  if (entrega === undefined) return <main id="contenido" tabIndex={-1} className="tone-block page" data-tone="light" data-bg="100" aria-busy="true" />
  if (entrega === null)
    return (
      <NotFound
        title="Entrega no encontrada"
        message="La entrega que buscas no existe o ya no está publicada."
        linkTo={NEWSLETTER_PATH}
        linkLabel="Ver todas las entregas"
      />
    )

  return (
    <main id="contenido" tabIndex={-1} className="tone-block page" data-tone="light" data-bg="100">
      <article className="shell page__shell nl-detail">
        <Link className="btn btn--ghost nl-detail__back" to={NEWSLETTER_PATH}>
          <span className="btn__arrow btn__arrow--back" aria-hidden="true">
            ←
          </span>
          Volver al Newsletter
        </Link>

        <figure className="nl-detail__cover">
          <img src={entrega.imagen} alt={entrega.alt} width={1280} height={720} decoding="async" />
        </figure>
        {entrega.credito && (
          <p className="nl-detail__credit">
            <ProperNames text={entrega.credito} />
          </p>
        )}

        <header className="nl-detail__head">
          <time className="label" dateTime={entrega.fecha}>
            {formatFecha(entrega.fecha)}
          </time>
          {(entrega.fuente || entrega.autoria) && (
            <p className="nl-detail__byline">
              <ProperNames
                text={[entrega.fuente && `Publicado originalmente en ${entrega.fuente}`, entrega.autoria].filter(Boolean).join(" · ")}
              />
            </p>
          )}
          <h1 className="nl-detail__title">{entrega.titulo}</h1>
          {entrega.etiquetas.length > 0 && (
            <ul className="nl-detail__tags" aria-label="Etiquetas">
              {entrega.etiquetas.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
        </header>

        <Markdown className="nl-detail__body" source={entrega.cuerpo} />

        {entrega.imagenes.length > 0 && (
          <section className="nl-detail__gallery" aria-labelledby="gallery-title">
            <h2 id="gallery-title" className="nl-detail__h">
              Galería
            </h2>
            <ul>
              {entrega.imagenes.map((img) => (
                <li key={img.src}>
                  <figure>
                    <img src={img.src} alt={img.alt} width={1024} height={768} loading="lazy" decoding="async" />
                  </figure>
                </li>
              ))}
            </ul>
          </section>
        )}

        {entrega.enlaces.length > 0 && (
          <section className="nl-detail__links" aria-labelledby="links-title">
            <h2 id="links-title" className="nl-detail__h">
              Enlaces
            </h2>
            <ul>
              {entrega.enlaces.map((l) => (
                <li key={l.url}>
                  {isExternal(l.url) ? (
                    <a className="text-link" href={l.url} target="_blank" rel="noopener noreferrer">
                      <ProperNames text={l.texto} />
                      <span className="sr-only"> (se abre en una pestaña nueva)</span>
                    </a>
                  ) : l.url.startsWith("/") ? (
                    <Link className="text-link" to={l.url}>
                      <ProperNames text={l.texto} />
                    </Link>
                  ) : (
                    <a className="text-link" href={l.url}>
                      <ProperNames text={l.texto} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </main>
  )
}
