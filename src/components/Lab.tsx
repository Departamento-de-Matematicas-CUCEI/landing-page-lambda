import MaskLines from "./MaskLines"
import { LAB_FACTS } from "@/data/content"

export default function Lab() {
  return (
    <>
      <section id="laboratorio" className="tone-block view lab-statement" data-tone="dark" data-bg="950" data-next="100" aria-labelledby="lab-title">
        <div className="shell grid-12">
          <MaskLines
            as="h2"
            id="lab-title"
            className="statement lab-statement__text"
            segments={[
              "LAMBDA se concibe como un espacio donde las disciplinas convergen para transformar datos en",
              { em: "decisiones," },
              "modelos en",
              { em: "estrategias clínicas" },
              "y simulaciones en",
              { em: "herramientas de salud pública." },
            ]}
          />
        </div>
      </section>


      <section className="tone-block view lab-detail" data-tone="light" data-bg="100" data-prev="950" data-shot="laboratorio-ficha" aria-label="Datos del laboratorio">
        <div className="shell grid-12">
          <dl className="facts" data-reveal="block">
            {LAB_FACTS.map(({ term, detail }) => (
              <div key={term} className="facts__row">
                <dt className="label">{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>

          <div className="lab-detail__copy" data-reveal="block" style={{ "--delay": "120ms" } as React.CSSProperties}>
            <p className="prose lab-detail__lead">
              Las instituciones de salud de Jalisco generan volúmenes masivos de datos clínicos que, por falta de
              infraestructura analítica avanzada, permanecen subutilizados.
            </p>
            <p className="prose">
              LAMBDA se propone como el puente que transforme esos registros clínicos y biológicos aislados en modelos
              matemáticos predictivos y simulaciones computacionales de precisión, mediante el trabajo conjunto de
              matemáticos, físicos y médicos, con conocimiento reproducible y orientado al paciente.
            </p>
            <a className="link-u lab-detail__pdf" href="/documents/propuesta-lambda.pdf" target="_blank" rel="noreferrer">
              Propuesta de creación (PDF, 13 páginas)
              <span className="sr-only">, se abre en una pestaña nueva</span>
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
