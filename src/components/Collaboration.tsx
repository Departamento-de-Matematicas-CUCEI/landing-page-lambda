import { useScroll, useTransform } from "motion/react"
import { useRef } from "react"
import MaskLines from "./MaskLines"
import SectionIndex from "./SectionIndex"
import { COLLAB_PROFILES, PROTOCOL } from "@/data/content"
import { useBindStyle, useMotionEnabled } from "@/lib/motion"

export default function Collaboration() {
  const timeline = useRef<HTMLDivElement>(null)
  const animated = useMotionEnabled()
  const { scrollYProgress } = useScroll({ target: timeline, offset: ["start 85%", "end 60%"] })
  const on = useRef(animated)
  on.current = animated
  const progress = useTransform(scrollYProgress, (v) => (on.current ? v : 1))
  const fillX = useBindStyle<number, HTMLSpanElement>(progress, (el, v) => {
    el.style.transform = `scaleX(${v})`
  })
  const fillY = useBindStyle<number, HTMLSpanElement>(progress, (el, v) => {
    el.style.transform = `scaleY(${v})`
  })

  return (
    <section id="colaboracion" className="tone-block collab pad-y" data-tone="dark" data-bg="800" aria-labelledby="collab-title">
      <div className="shell">
        <header className="grid-12 section-head">
          <SectionIndex num="06" label="Colaboración" className="section-head__index" />
          <div className="section-head__main">
            <MaskLines id="collab-title" className="display" segments={["Un protocolo de tres fases para", { em: "nuevas colaboraciones." }]} />
            <p className="lead section-head__lead" data-reveal="block">
              Para proyectos en fase exploratoria, LAMBDA contempla un protocolo que permite identificar con precisión el
              aporte potencial del laboratorio y la viabilidad científica de cada iniciativa.
            </p>
          </div>
        </header>

        <div ref={timeline} className="timeline">
          <span className="timeline__track" aria-hidden="true">
            <span ref={fillX} className="timeline__fill timeline__fill--x" />
            <span ref={fillY} className="timeline__fill timeline__fill--y" />
          </span>
          <ol className="timeline__list">
          {PROTOCOL.map((step, i) => (
            <li key={step.title} className="timeline__step" data-reveal="block" style={{ "--delay": `${i * 140}ms` } as React.CSSProperties}>
              <span className="timeline__node" aria-hidden="true" />
              <span className="label">Fase {String(i + 1).padStart(2, "0")}</span>
              <h3 className="timeline__title">{step.title}</h3>
              <p className="timeline__text">{step.text}</p>
            </li>
          ))}
          </ol>
        </div>

        <div className="grid-12 collab__foot">
          <div className="collab__profiles" data-reveal="block">
            <h3 className="label">Pueden colaborar</h3>
            <ul>
              {COLLAB_PROFILES.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
          <div className="collab__side" data-reveal="block" style={{ "--delay": "120ms" } as React.CSSProperties}>
            <div className="collab__ethics">
              <h3 className="label">Bioética y datos</h3>
              <p className="prose">
                Todo proyecto que involucre datos clínicos, muestras biológicas o información derivada de pacientes
                requiere, antes de su inicio, la aprobación de un comité de bioética competente. Los datos clínicos se
                someten a <strong>anonimización obligatoria</strong> antes de ingresar al laboratorio.
              </p>
            </div>
            <a className="btn" href="#contacto">
              Exploremos una colaboración <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
