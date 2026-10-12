import { useEffect, useRef, useState } from "react"
import MaskLines from "./MaskLines"
import SectionIndex from "./SectionIndex"
import ResearchArt from "./research/ResearchArt"
import { RESEARCH_LINES } from "@/data/content"

const FIG_LABELS = ["Superficie en malla", "Retrato de fase", "Frontera de decisión", "Malla de discretización", "Señal y modelo"]

export default function Research() {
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
    <section id="investigacion" className="tone-block research pad-y" data-tone="light" data-bg="100" aria-labelledby="research-title">
      <div className="shell">
        <header className="grid-12 section-head">
          <SectionIndex num="02" label="Líneas de investigación" className="section-head__index" />
          <div className="section-head__main">
            <MaskLines
              id="research-title"
              className="display"
              segments={["Herramientas matemáticas para comprender", { em: "fenómenos complejos." }]}
            />
            <p className="lead section-head__lead" data-reveal="block">
              Modelos matemáticos, sistemas dinámicos, ciencia de datos, inteligencia artificial y simulación
              computacional avanzada, aplicados a problemas de relevancia científica, tecnológica y biomédica.
            </p>
          </div>
        </header>

        <div className="grid-12 research__body">
          <div className="research__stage" aria-hidden="true">
            <div className="research__canvas">
              {RESEARCH_LINES.map((line, i) => (
                <ResearchArt key={line.art} kind={line.art} active={active === i} className="research__art" />
              ))}
              <span className="research__corner research__corner--tl" />
              <span className="research__corner research__corner--br" />
            </div>
            <p className="label research__caption">
              Fig. {String(active + 1).padStart(2, "0")} — {FIG_LABELS[active]} · ilustrativa
            </p>
          </div>

          <ol ref={listRef} className="research__list">
            {RESEARCH_LINES.map((line, i) => (
              <li key={line.title} className={`research__item${active === i ? " is-active" : ""}`} data-index={i} data-reveal="draw">
                <ResearchArt kind={line.art} className="research__art-inline" />
                <span className="label research__num">{String(i + 1).padStart(2, "0")}</span>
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
