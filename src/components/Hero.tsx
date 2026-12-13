import { useScroll, useTransform } from "motion/react"
import { type CSSProperties, useRef } from "react"
import AmbientVideo from "./AmbientVideo"
import LogoReveal from "./LogoReveal"
import MaskLines from "./MaskLines"
import { useBindStyle, useMediaQuery, useMotionEnabled } from "@/lib/motion"

export default function Hero() {
  const animated = useMotionEnabled()
  const small = useMediaQuery("(max-width: 767px)")
  const flags = useRef({ animated, small })
  flags.current = { animated, small }
  const { scrollY } = useScroll()
  const logoY = useTransform(scrollY, (v) => {
    const { animated: on, small: sm } = flags.current
    return on && !sm ? (Math.min(v, 900) / 900) * -60 : 0
  })
  const translate = (el: HTMLElement, y: number) => {
    el.style.transform = y ? `translate3d(0, ${y.toFixed(1)}px, 0)` : ""
  }
  const logoRef = useBindStyle<number, HTMLDivElement>(logoY, translate)

  return (
    <section id="inicio" className="tone-block hero" data-tone="dark" data-bg="950" aria-labelledby="hero-title" data-reveal="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div className="bg-media hero__media" aria-hidden="true">
        <AmbientVideo name="hero-malla" eager />
      </div>

      <div className="shell hero__inner grid-12">
        <div ref={logoRef} className="hero__logo">
          <LogoReveal />
        </div>

        <div className="hero__copy">
          <p className="label hero__eyebrow nohyph" lang="en" data-reveal="block" style={{ "--delay": "1350ms" } as CSSProperties}>
            Laboratory for Applied Mathematics, Biomedicine, Dynamics and Analytics · LAMBDA
          </p>
          <MaskLines
            as="h1"
            id="hero-title"
            className="hero-title"
            delay={1500}
            segments={["Transformamos datos clínicos y biológicos en", { em: "conocimiento accionable." }]}
          />
          <p className="lead hero__lead" data-reveal="block" style={{ "--delay": "1950ms" } as CSSProperties}>
            Matemáticas aplicadas, biocomputación y analítica en la intersección de las ciencias exactas y las
            ciencias de la salud.
          </p>
          <div className="hero__actions" data-reveal="block" style={{ "--delay": "2150ms" } as CSSProperties}>
            <a className="btn" href="#investigacion">
              Conoce nuestra investigación <span className="btn__arrow" aria-hidden="true">→</span>
            </a>
            <a className="link-u" href="#miembros-1">
              Nuestros miembros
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
        </div>
      </div>
    </section>
  )
}
