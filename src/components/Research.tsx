import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react"
import MaskLines from "./MaskLines"
import ResearchArt from "./research/ResearchArt"
import { RESEARCH_LINES } from "@/data/content"
import { useMediaQuery } from "@/lib/motion"

type Mode = "static" | "tabs" | "accordion"

/** Dark framed "window" with the active line's illustration; `media` is the shared background layer. */
function ResearchWindow({ active, media, only }: { active: number; media?: ReactNode; only?: boolean }) {
  return (
    <div className="rx-window" aria-hidden="true">
      {media}
      <div className="rx-window__shade" />
      {RESEARCH_LINES.map((line, i) =>
        only && i !== active ? null : (
          <ResearchArt key={line.art} kind={line.art} active={active === i} className="rx-window__art art--light" />
        ),
      )}
      <p className="label rx-window__caption">{RESEARCH_LINES[active].figure} · ilustración</p>
    </div>
  )
}

export default function Research({ media }: { media?: ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const desktop = useMediaQuery("(min-width: 1024px)")
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)")
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => setMounted(true), [])
  const mode: Mode = !mounted ? "static" : desktop ? "tabs" : "accordion"

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = RESEARCH_LINES.length - 1
    const keys: Record<string, number> = {
      ArrowDown: i === last ? 0 : i + 1,
      ArrowRight: i === last ? 0 : i + 1,
      ArrowUp: i === 0 ? last : i - 1,
      ArrowLeft: i === 0 ? last : i - 1,
      Home: 0,
      End: last,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    setActive(keys[event.key])
    tabs.current[keys[event.key]]?.focus()
  }

  return (
    <section
      id="investigacion"
      className="tone-block view research"
      data-tone="light"
      data-bg="100"
      data-prev="900"
      data-next="200"
      aria-labelledby="research-title"
    >
      <div className="shell">
        <header className="section-head">
          <MaskLines id="research-title" className="display" segments={["Líneas de", { em: "investigación." }]} />
        </header>

        {mode === "tabs" ? (
          <div className="rx rx--tabs">
            <div className="rx__list" role="tablist" aria-label="Líneas de investigación" aria-orientation="vertical">
              {RESEARCH_LINES.map((line, i) => (
                <button
                  key={line.title}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  id={`rx-tab-${i}`}
                  type="button"
                  role="tab"
                  className="rx__tab"
                  aria-selected={active === i}
                  aria-controls="rx-panel"
                  tabIndex={active === i ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  onMouseEnter={finePointer ? () => setActive(i) : undefined}
                >
                  {line.title}
                </button>
              ))}
            </div>
            <div id="rx-panel" className="rx__panel" role="tabpanel" aria-labelledby={`rx-tab-${active}`}>
              <ResearchWindow active={active} media={media} />
              <p key={active} className="prose rx__desc">
                {RESEARCH_LINES[active].description}
              </p>
            </div>
          </div>
        ) : (
          <ul className={`rx rx--${mode}`}>
            {RESEARCH_LINES.map((line, i) => {
              const expanded = mode === "static" || open === i
              return (
                <li key={line.title} className={`rx__item${expanded ? " is-open" : ""}`}>
                  <h3 className="rx__head">
                    {mode === "accordion" ? (
                      <button
                        type="button"
                        className="rx__toggle"
                        aria-expanded={expanded}
                        aria-controls={`rx-acc-${i}`}
                        id={`rx-acc-btn-${i}`}
                        onClick={() => setOpen(expanded ? -1 : i)}
                      >
                        <span>{line.title}</span>
                        <span className="rx__chev" aria-hidden="true" />
                      </button>
                    ) : (
                      line.title
                    )}
                  </h3>
                  {expanded && (
                    <div
                      id={`rx-acc-${i}`}
                      className="rx__acc-panel"
                      role={mode === "accordion" ? "region" : undefined}
                      aria-labelledby={mode === "accordion" ? `rx-acc-btn-${i}` : undefined}
                    >
                      {mode === "accordion" && <ResearchWindow active={i} media={media} only />}
                      <p className="prose rx__desc">{line.description}</p>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        <p className="rx__note">
          Las líneas tienen carácter transversal y podrán ampliarse conforme evolucionen las necesidades del laboratorio.
        </p>
      </div>
    </section>
  )
}
