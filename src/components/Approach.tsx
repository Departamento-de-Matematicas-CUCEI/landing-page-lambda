import type { CSSProperties } from "react"
import MaskLines from "./MaskLines"
import SectionIndex from "./SectionIndex"
import { DOMAINS, TRANSFORMATIONS } from "@/data/content"

function Domain({ title, items, className }: { title: string; items: readonly string[]; className: string }) {
  return (
    <div className={`venn__domain ${className}`}>
      <h3 className="venn__title">{title}</h3>
      <ul className="venn__items">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

export default function Approach() {
  return (
    <section className="tone-block approach pad-y" data-tone="mid" data-bg="300" aria-labelledby="approach-title" data-shot="enfoque">
      <div className="shell">
        <header className="grid-12 section-head">
          <SectionIndex num="03" label="Enfoque interdisciplinario" className="section-head__index" />
          <div className="section-head__main">
            <MaskLines
              id="approach-title"
              className="display"
              segments={["Donde las ciencias exactas y las ciencias de la salud", { em: "se encuentran." }]}
            />
            <p className="lead section-head__lead" data-reveal="block">
              La integración profunda entre ambas articula el trabajo conjunto de matemáticos, físicos y médicos para
              generar conocimiento accionable, reproducible y orientado al paciente.
            </p>
          </div>
        </header>

        <div className="venn" data-reveal="draw">
          <svg className="venn__svg venn__svg--h" viewBox="0 0 1000 480" aria-hidden="true">
            <circle className="draw" cx="360" cy="240" r="220" pathLength={1} transform="rotate(-90 360 240)" />
            <circle className="draw" cx="640" cy="240" r="220" pathLength={1} transform="rotate(90 640 240)" style={{ "--d": "150ms" } as CSSProperties} />
            <path className="draw venn__lens" pathLength={1} d="M500 70.3 A220 220 0 0 1 500 409.7 A220 220 0 0 1 500 70.3" style={{ "--d": "700ms" } as CSSProperties} />
          </svg>
          <svg className="venn__svg venn__svg--v" viewBox="0 0 400 760" aria-hidden="true">
            <circle className="draw" cx="200" cy="250" r="190" pathLength={1} />
            <circle className="draw" cx="200" cy="510" r="190" pathLength={1} style={{ "--d": "150ms" } as CSSProperties} />
            <path className="draw venn__lens" pathLength={1} d="M61.4 380 A190 190 0 0 0 338.6 380 A190 190 0 0 0 61.4 380" style={{ "--d": "700ms" } as CSSProperties} />
          </svg>

          <Domain className="venn__domain--exact" {...DOMAINS.exact} />
          <div className="venn__center">
            <span className="venn__lambda">LAMBDA</span>
            <span className="label">Intersección</span>
          </div>
          <Domain className="venn__domain--health" {...DOMAINS.health} />
        </div>

        <ol className="transforms">
          {TRANSFORMATIONS.map(({ from, to }, i) => (
            <li key={from} className="transforms__item" data-reveal="draw" style={{ "--delay": `${i * 120}ms` } as CSSProperties}>
              <span className="label">{String(i + 1).padStart(2, "0")}</span>
              <p className="transforms__pair">
                <span>{from}</span>
                <svg className="transforms__arrow" viewBox="0 0 120 12" aria-hidden="true" preserveAspectRatio="none">
                  <path className="draw" pathLength={1} d="M0 6 H116 M108 1 L116 6 L108 11" />
                </svg>
                <span className="sr-only"> se transforman en </span>
                <em>{to}</em>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
