import type { MouseEvent, ReactNode } from "react"
import { ANIM, SplitText, animStyle } from "@/lib/anim"
import { PUBLICATIONS, type Publication } from "@/data/publications"
import { goToContactWithReason, REASON_PARAM } from "@/lib/contact"

const REQUEST_KEY = "articulo"

const linkFor = (p: Publication) => p.url ?? (p.doi ? `https://doi.org/${p.doi.replace(/^https?:\/\/doi\.org\//, "")}` : undefined)

function RequestLink() {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    goToContactWithReason(REQUEST_KEY)
  }
  return (
    <a className="btn" href={`?${REASON_PARAM}=${REQUEST_KEY}#contacto`} onClick={onClick}>
      Solicitar un artículo o información <span className="btn__arrow" aria-hidden="true">→</span>
    </a>
  )
}

export default function Publications({ media }: { media?: ReactNode }) {
  return (
    <section
      id="publicaciones"
      className="tone-block screen pubs"
      data-tone="dark"
      data-bg="700"
      data-prev="200"
      data-next="950"
      aria-labelledby="pubs-title"
    >
      {media && (
        <div className="bg-media pubs__media" aria-hidden="true">
          {media}
        </div>
      )}
      <div className="shell grid-12 pubs__grid">

        <div className="pubs__content">
          <header className="section-head">
            <SplitText as="h2" id="pubs-title" className="display" split="letters" anim={ANIM.lettersUp} segments={[{ strong: "Publicaciones" }]} />
          </header>

          {PUBLICATIONS.length === 0 ? (
            <div className="pubs__empty" data-anim={ANIM.fadeIn} style={animStyle({ delay: 450 })}>
              <p className="lead">Las publicaciones del laboratorio se listarán aquí.</p>
              <p className="prose">
                Si necesitas un artículo, un reporte técnico o información sobre el trabajo de LAMBDA, escríbenos.
              </p>
              <RequestLink />
            </div>
          ) : (
            <>
              <ol className="pubs__list" data-anim={ANIM.fadeIn} style={animStyle({ delay: 450 })}>
                {PUBLICATIONS.map((p) => {
                  const href = linkFor(p)
                  return (
                    <li key={`${p.year}-${p.title}`} className="pubs__item">
                      <span className="label pubs__year">{p.year}</span>
                      <div>
                        <p className="pubs__title">{p.title}</p>
                        <p className="pubs__meta">
                          {p.authors} · <span className="pubs__journal">{p.journal}</span>
                        </p>
                        {href && (
                          <a className="text-link pubs__link" href={href} target="_blank" rel="noreferrer">
                            {p.doi ? `DOI ${p.doi}` : "Ver publicación"}
                            <span className="sr-only">, se abre en una pestaña nueva</span>
                          </a>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ol>
              <RequestLink />
            </>
          )}
        </div>
      </div>
    </section>
  )
}
