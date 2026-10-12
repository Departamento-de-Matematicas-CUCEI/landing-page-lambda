import { useScroll, useTransform } from "motion/react"
import { type CSSProperties, useRef } from "react"
import LogoReveal from "./LogoReveal"
import MaskLines from "./MaskLines"
import { useBindStyle, useMediaQuery, useMotionEnabled } from "@/lib/motion"

const GRID_X = Array.from({ length: 19 }, (_, i) => i * 80)
const GRID_Y = Array.from({ length: 12 }, (_, i) => i * 80)

function PhaseField() {
  return (
    <svg className="hero__field" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g className="hero__grid">
        {GRID_X.map((x) => (
          <line key={`x${x}`} x1={x} y1="0" x2={x} y2="900" />
        ))}
        {GRID_Y.map((y) => (
          <line key={`y${y}`} x1="0" y1={y} x2="1440" y2={y} />
        ))}
      </g>
      <g className="hero__axes">
        <line x1="80" y1="720" x2="1360" y2="720" />
        <line x1="160" y1="80" x2="160" y2="800" />
        {GRID_X.slice(2, 18).map((x) => (
          <line key={`t${x}`} x1={x} y1="716" x2={x} y2="724" />
        ))}
      </g>
      <g className="hero__curves">
        <path d="M -40 640 C 260 560, 420 300, 760 260 S 1300 420, 1500 180" />
        <path d="M -40 780 C 300 720, 560 520, 900 520 S 1380 700, 1500 560" />
        <path d="M 1500 60 C 1180 120, 1000 340, 1040 470 C 1080 600, 1300 600, 1290 470 C 1280 380, 1150 380, 1160 450" />
      </g>
    </svg>
  )
}

export default function Hero() {
  const animated = useMotionEnabled()
  const small = useMediaQuery("(max-width: 767px)")
  const flags = useRef({ animated, small })
  flags.current = { animated, small }
  const { scrollY } = useScroll()
  const fieldY = useTransform(scrollY, (v) => {
    const { animated: on, small: sm } = flags.current
    return on ? (Math.min(v, 900) / 900) * (sm ? 40 : 120) : 0
  })
  const logoY = useTransform(scrollY, (v) => {
    const { animated: on, small: sm } = flags.current
    return on && !sm ? (Math.min(v, 900) / 900) * -60 : 0
  })
  const translate = (el: HTMLElement, y: number) => {
    el.style.transform = y ? `translate3d(0, ${y.toFixed(1)}px, 0)` : ""
  }
  const fieldRef = useBindStyle<number, HTMLDivElement>(fieldY, translate)
  const logoRef = useBindStyle<number, HTMLDivElement>(logoY, translate)

  return (
    <section id="inicio" className="tone-block hero" data-tone="dark" data-bg="950" aria-labelledby="hero-title" data-reveal="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div ref={fieldRef} className="hero__field-wrap">
        <PhaseField />
      </div>

      <div className="shell hero__inner grid-12">
        <div ref={logoRef} className="hero__logo">
          <LogoReveal />
        </div>

        <div className="hero__copy">
          <p className="label hero__eyebrow" data-reveal="block" style={{ "--delay": "1350ms" } as CSSProperties}>
            Laboratorio de Matemática Aplicada, Biomedicina, Dinámica y Analítica · CUCEI
          </p>
          <MaskLines
            as="h1"
            id="hero-title"
            className="hero-title"
            delay={1500}
            segments={["Transformamos datos clínicos y biológicos en", { em: "conocimiento accionable." }]}
          />
          <p className="lead hero__lead" data-reveal="block" style={{ "--delay": "1950ms" } as CSSProperties}>
            Matemáticas aplicadas, biocomputación y modelado numérico en la intersección de las ciencias exactas y las
            ciencias de la salud.
          </p>
          <div className="hero__actions" data-reveal="block" style={{ "--delay": "2150ms" } as CSSProperties}>
            <a className="btn" href="#investigacion">
              Conoce nuestra investigación <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
            <a className="link-u" href="#equipo">
              Nuestro equipo
            </a>
          </div>
        </div>

        <div className="hero__foot">
          <img
            className="hero__udg"
            src="/images/branding/udg-cucei-lockup-960.png"
            alt="Universidad de Guadalajara · CUCEI"
            width={960}
            height={175}
          />
          <a className="hero__scroll" href="#laboratorio" aria-label="Ir a la sección El laboratorio">
            <span className="label" aria-hidden="true">Desplázate</span>
            <span className="hero__scroll-line" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
