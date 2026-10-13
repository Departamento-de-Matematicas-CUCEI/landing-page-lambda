import { type ReactNode, useEffect, useRef, useState } from "react"
import ResearchArt from "./research/ResearchArt"
import { RESEARCH_LINES } from "@/data/content"

/** Background tone per line: lightens one step per screen, navy-900 → navy-700. */
export const RESEARCH_TONES = ["900", "850", "800", "750", "700"] as const

/** Five screens (one per line) over a single sticky wallpaper so the video feels continuous. */
export default function Research({ media }: { media?: ReactNode }) {
  const [step, setStep] = useState(0)
  const groupRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const screens = groupRef.current?.querySelectorAll<HTMLElement>(".rx-screen")
    if (!screens) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setStep(Number((entry.target as HTMLElement).dataset.step))
      },
      { threshold: 0.6 },
    )
    screens.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <div ref={groupRef} id="investigacion" className="screen-group rx-group">
      <div className="screen-group__bg" aria-hidden="true">
        {RESEARCH_TONES.map((tone, i) => (
          <div key={tone} className={`rx-group__tone${i <= step ? " is-on" : ""}`} data-bg={tone} />
        ))}
        {media && <div className="rx-group__media">{media}</div>}
      </div>

      {RESEARCH_LINES.map((line, i) => (
        <section
          key={line.title}
          id={`linea-${i + 1}`}
          className="tone-block screen rx-screen"
          data-tone="dark"
          data-bg={RESEARCH_TONES[i]}
          data-step={i}
          aria-labelledby={`rx-title-${i}`}
        >
          <div className="shell grid-12 rx-screen__grid">
            <div className="rx-screen__art" data-reveal="draw" aria-hidden="true">
              <ResearchArt kind={line.art} className="art--light" />
            </div>
            <div className="rx-screen__text">
              {i === 0 && <h2 className="display rx-screen__heading">Líneas de <em>investigación</em></h2>}
              <h3 id={`rx-title-${i}`} className="rx-screen__title">
                {line.title}
              </h3>
              <p className="prose rx-screen__desc">{line.description}</p>
              {i === RESEARCH_LINES.length - 1 && (
                <p className="rx-screen__note">
                  Estas líneas tienen carácter transversal y podrán ampliarse o modificarse conforme evolucionen las
                  necesidades del laboratorio.
                </p>
              )}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
