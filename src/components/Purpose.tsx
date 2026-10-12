import Breath from "./Breath"
import MaskLines from "./MaskLines"
import SectionIndex from "./SectionIndex"
import { MISSION, VALUES, VISION } from "@/data/content"

export default function Purpose() {
  return (
    <>
      <section className="tone-block purpose pad-y" data-tone="light" data-bg="200" aria-labelledby="purpose-title" data-shot="mision">
        <div className="purpose__glow" aria-hidden="true" />
        <div className="shell">
          <header className="grid-12 section-head">
            <SectionIndex num="05" label="Misión, visión y valores" className="section-head__index" />
            <div className="section-head__main">
              <MaskLines id="purpose-title" className="display" segments={["Lo que nos", { em: "orienta." }]} />
            </div>
          </header>

          <div className="grid-12 purpose__row" data-reveal="block">
            <h3 className="label purpose__label">Misión</h3>
            <p className="purpose__text">{MISSION}</p>
          </div>
          <div className="grid-12 purpose__row" data-reveal="block">
            <h3 className="label purpose__label">Visión</h3>
            <p className="purpose__text">{VISION}</p>
          </div>
        </div>
      </section>

      <Breath from="200" to="900" accent />

      <section className="tone-block values pad-y" data-tone="dark" data-bg="900" aria-labelledby="values-title" data-shot="valores">
        <div className="values__glow" aria-hidden="true" />
        <div className="shell grid-12">
          <div className="values__head">
            <h3 id="values-title" className="h3">
              Valores <em>fundamentales</em>
            </h3>
          </div>
          <ol className="values__list">
            {VALUES.map((v, i) => (
              <li key={v.name} className="values__row" data-reveal="block" style={{ "--delay": `${i * 60}ms` } as React.CSSProperties}>
                <span className="label values__num">{String(i + 1).padStart(2, "0")}</span>
                <h4 className="values__name">{v.name}</h4>
                <p className="values__text">{v.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}
