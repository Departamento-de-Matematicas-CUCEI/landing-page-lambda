import { Link } from "react-router"
import { formatFecha } from "@/lib/format"
import type { Entrega } from "@/lib/newsletter"
import { entregaPath } from "@/lib/useNewsletter"

/** Tarjeta de una entrega: portada 16:9, fecha, título y resumen. Toda la tarjeta es un solo enlace. */
export default function NewsletterCard({ entrega, level = 3, compact = false }: { entrega: Entrega; level?: 2 | 3; compact?: boolean }) {
  const Heading = `h${level}` as "h2"
  return (
    <article className={`nl-card${compact ? " nl-card--compact" : ""}`}>
      <div className="nl-card__media">
        <img src={entrega.imagen} alt={entrega.alt} width={1280} height={720} loading="lazy" decoding="async" />
      </div>
      <div className="nl-card__body">
        <time className="nl-card__date" dateTime={entrega.fecha}>
          {formatFecha(entrega.fecha)}
        </time>
        <Heading className="nl-card__title">
          <Link className="nl-card__link" to={entregaPath(entrega.slug)}>
            {entrega.titulo}
          </Link>
        </Heading>
        <p className="nl-card__summary">{entrega.resumen}</p>
      </div>
    </article>
  )
}
