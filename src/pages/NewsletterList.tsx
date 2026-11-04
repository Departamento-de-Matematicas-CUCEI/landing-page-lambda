import NewsletterCard from "@/components/newsletter/NewsletterCard"
import { NEWSLETTER_META, useDocumentMeta } from "@/lib/meta"
import { useEntregas } from "@/lib/useNewsletter"

/** /newsletter — complete list. A normal scrolling page (no snap). */
export default function NewsletterList() {
  const entregas = useEntregas()
  useDocumentMeta(NEWSLETTER_META)
  return (
    <main id="contenido" tabIndex={-1} className="tone-block page" data-tone="light" data-bg="100">
      <div className="shell page__shell">
        <header className="page__head">
          <h1 className="display">
            <strong>Newsletter</strong>
          </h1>
        </header>
        {entregas === undefined ? null : entregas.length === 0 ? (
          <p className="lead page__empty">Aún no hay entregas del newsletter.</p>
        ) : (
          <ul className="nl-list nl-list--full">
            {entregas.map((e) => (
              <li key={e.slug}>
                <NewsletterCard entrega={e} level={2} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
