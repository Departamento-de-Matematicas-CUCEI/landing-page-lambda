import AmbientVideo from "./AmbientVideo"
import { ANIM, SplitText, animStyle } from "@/lib/anim"

export default function About() {
  return (
    <section
      id="laboratorio"
      className="tone-block screen about"
      data-tone="dark"
      data-bg="900"
      data-prev="950"
      aria-labelledby="about-title"
    >
      <div className="bg-media about__media" aria-hidden="true">
        <AmbientVideo name="laboratorio-fluido" />
      </div>
      <div className="shell grid-12 about__grid">
        <div className="about__lead">
          <h2 id="about-title" className="h3 about__title" data-anim={ANIM.fadeIn}>
            ¿Qué es <em>LAMBDA</em>?
          </h2>
          <SplitText
            className="statement about__statement"
            split="words"
            anim={ANIM.wordsBlurUp}
            delay={150}
            segments={[
              "Un espacio donde las disciplinas convergen para transformar datos en",
              { strong: "decisiones," },
              "modelos en",
              { strong: "estrategias clínicas" },
              "y simulaciones en",
              { strong: "herramientas de salud pública." },
            ]}
          />
        </div>

        <div className="about__body" data-anim={ANIM.fadeIn} style={animStyle({ delay: 1200 })}>
          <p className="prose">
            LAMBDA es un laboratorio multidisciplinario del CUCEI dedicado a la investigación en la intersección de las
            ciencias exactas y de la salud. Su propósito es transformar datos clínicos y biológicos complejos en
            conocimiento accionable mediante matemáticas aplicadas, biocomputación y modelado numérico.
          </p>
          <p className="prose">
            Integra el trabajo de matemáticos, físicos y médicos para construir modelos predictivos, simulaciones y
            herramientas que apoyen la toma de decisiones clínicas y la salud pública, a partir de datos que hoy permanecen
            subutilizados en las instituciones de salud de Jalisco.
          </p>
          <p className="about__meta">
            Departamento de Matemáticas · CUCEI · Jefe del laboratorio: Dr. Ernesto Urenda Cázares
          </p>
          <a className="link-u about__pdf" href="/documents/propuesta-lambda.pdf" target="_blank" rel="noreferrer">
            Propuesta de creación (PDF)
            <span className="sr-only">, se abre en una pestaña nueva</span>
          </a>
        </div>
      </div>
    </section>
  )
}
