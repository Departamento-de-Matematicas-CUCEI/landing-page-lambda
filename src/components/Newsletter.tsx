import { type ReactNode, useEffect } from "react"
import { Link } from "react-router"
import { ANIM, SplitText, animStyle } from "@/lib/anim"
import { NEWSLETTER_PATH, useEntregas } from "@/lib/useNewsletter"
import DatasetsCta from "./newsletter/DatasetsCta"
import NewsletterCard from "./newsletter/NewsletterCard"

const LATEST = 4

/** The old section was "Publicaciones": keep #publicaciones working by sending it to #newsletter. */
function useLegacyAnchor() {
  useEffect(() => {
    const redirect = () => {
      if (window.location.hash !== "#publicaciones") return
      window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#newsletter`)
      document.getElementById("newsletter")?.scrollIntoView()
    }
    redirect()
    window.addEventListener("hashchange", redirect)
    return () => window.removeEventListener("hashchange", redirect)
  }, [])
}

/** Landing section (one screen): the latest entregas, "Ver todas" and the datasets button. */
export default function Newsletter({ media }: { media?: ReactNode }) {
  const entregas = useEntregas()
  useLegacyAnchor()
  const latest = (entregas ?? []).slice(0, LATEST)

  return (
    <section id="newsletter" className="tone-block screen nl" data-tone="dark" data-bg="700" data-prev="200" data-next="950" aria-labelledby="nl-title">
      <span id="publicaciones" className="nl__legacy-anchor" aria-hidden="true" />
      {media && (
        <div className="bg-media nl__media" aria-hidden="true">
          {media}
        </div>
      )}
      <div className="shell grid-12 nl__grid">
        <div className="nl__intro">
          <header className="section-head">
            <SplitText as="h2" id="nl-title" className="display" split="letters" anim={ANIM.lettersUp} segments={[{ strong: "Newsletter" }]} />
          </header>
          <div className="nl__actions" data-anim={ANIM.fadeIn} style={animStyle({ delay: 450 })}>
            <Link className="link-u" to={NEWSLETTER_PATH}>
              Ver todas
              <span className="btn__arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <DatasetsCta />
          </div>
        </div>

        <div className="nl__feed" data-anim={ANIM.fadeIn} style={animStyle({ delay: 600 })}>
          {latest.length === 0 ? (
            <p className="lead nl__empty">Aún no hay entregas del newsletter.</p>
          ) : (
            <ul className="nl-list nl-list--compact">
              {latest.map((e) => (
                <li key={e.slug}>
                  <NewsletterCard entrega={e} compact />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
