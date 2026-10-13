import { type ReactNode, useEffect, useRef, useState } from "react"
import MaskLines from "./MaskLines"
import ResearchArt from "./research/ResearchArt"
import { RESEARCH_LINES } from "@/data/content"

/** Scroll-driven index; the only section allowed to be taller than the viewport (data-free). */
export default function Research({ media }: { media?: ReactNode }) {
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-index]")
    if (!items) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index))
      },
      { rootMargin: "-45% 0px -45% 0px" },
    )
    items.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <section
      id="investigacion"
      className="tone-block view research"
      data-tone="dark"
      data-bg="950"
      data-prev="900"
      data-next="200"
      data-free=""
      aria-labelledby="research-title"
    >
      {media && (
        <div className="bg-media research__media" aria-hidden="true">
          {media}
        </div>
      )}
      <div className="shell">
        <header className="section-head">
          <MaskLines
            id="research-title"
            className="display"
            segments={["Herramientas matemáticas para comprender", { em: "fenómenos complejos." }]}
          />
          <p className="lead section-head__lead" data-reveal="block">
            Modelos matemáticos, sistemas dinámicos, ciencia de datos, inteligencia artificial y simulación computacional
            avanzada, aplicados a problemas de relevancia científica, tecnológica y biomédica.
          </p>
        </header>

        <div className="grid-12 research__body">
          <div className="research__stage" aria-hidden="true">
            <div className="research__canvas">
              {RESEARCH_LINES.map((line, i) => (
                <ResearchArt key={line.art} kind={line.art} active={active === i} className="research__art art--light" />
              ))}
            </div>
          </div>

          <ol ref={listRef} className="research__list">
            {RESEARCH_LINES.map((line, i) => (
              <li
                key={line.title}
                className={`research__item${active === i ? " is-active" : ""}`}
                data-index={i}
              >
                {/* data-reveal lives on a static wrapper: React rewrites the li className when the active line changes */}
                <div className="research__art-inline" data-reveal="draw">
                  <ResearchArt kind={line.art} className="art--light" />
                </div>
                <h3 className="h3 research__title">{line.title}</h3>
                <p className="prose research__desc">{line.description}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="research__note">
          Estas líneas tienen carácter transversal y podrán ampliarse o modificarse conforme evolucionen las necesidades
          científicas, tecnológicas y de vinculación del laboratorio.
        </p>
      </div>
    </section>
  )
}
