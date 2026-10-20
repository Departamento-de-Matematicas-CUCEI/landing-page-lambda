import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react"
import { SHOW_TEAM_PHOTOS } from "@/config"
import { ANIM, animStyle } from "@/lib/anim"
import { PEOPLE, type Person, TEAM_ROWS } from "@/data/people"

function Portrait({ person, index }: { person: Person; index: number }) {
  const showPhoto = SHOW_TEAM_PHOTOS && person.photo
  const short = person.affiliationShort ?? person.affiliation
  return (
    <figure className="person" data-anim={ANIM.cascadeReveal} style={animStyle({ i: index, delay: 200 })}>
      <div className={`person__frame${showPhoto ? "" : " is-empty"}`}>
        {showPhoto ? (
          <img
            src={person.photo}
            alt={person.alt}
            width={500}
            height={800}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: person.photoPosition }}
          />
        ) : (
          <span className="person__initials" aria-hidden="true">
            {person.initials}
          </span>
        )}
      </div>
      <figcaption className="person__caption">
        <span className="person__name">
          {person.degree} {person.name}
        </span>
        <span className="person__role">{person.role}</span>
        {person.affiliation && (
          <span className="person__aff" title={person.affiliation}>
            {short === person.affiliation ? (
              short
            ) : (
              <>
                <span aria-hidden="true">{short}</span>
                <span className="sr-only">{person.affiliation}</span>
              </>
            )}
          </span>
        )}
      </figcaption>
    </figure>
  )
}

/** On touch devices, colorize the portrait crossing the middle band of the viewport. */
function useCenteredPortraits(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches || !root.current) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-centered", e.isIntersecting)),
      { rootMargin: "-38% 0px -38% 0px" },
    )
    root.current.querySelectorAll(".person").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [root])
}

const SCREENS = [
  { id: "equipo-integrantes", bg: "100", title: "Integrantes adscritos" },
  { id: "equipo-colaboradores", bg: "200", title: "Colaboradores" },
] as const

/** Two screens (members, collaborators) over one sticky wallpaper. */
export default function Team({ media }: { media?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  useCenteredPortraits(ref)

  useEffect(() => {
    const screens = ref.current?.querySelectorAll<HTMLElement>(".team-screen")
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
    <div ref={ref} id="equipo" className="screen-group team-group">
      <div className="screen-group__bg team-group__bg" aria-hidden="true">
        {SCREENS.map((s, i) => (
          <div key={s.id} className={`team-group__tone${i <= step ? " is-on" : ""}`} data-bg={s.bg} />
        ))}
        {media && <div className="team-group__media">{media}</div>}
      </div>
      {TEAM_ROWS.map((row, i) => (
        <section
          key={row.label}
          id={SCREENS[i].id}
          className="tone-block screen team-screen"
          data-tone="light"
          data-bg={SCREENS[i].bg}
          data-step={i}
          aria-labelledby={`${SCREENS[i].id}-title`}
        >
          <div className="shell">
            <header className="team-screen__head">
              {i === 0 && (
                <h2 className="display team-screen__heading" data-anim={ANIM.scaleIn}>
                  Equipo
                </h2>
              )}
              <h3 id={`${SCREENS[i].id}-title`} className="team-screen__title" data-anim={ANIM.fadeIn} style={animStyle({ delay: 150 })}>
                {SCREENS[i].title}
              </h3>
            </header>
            <div className="team__grid">
              {PEOPLE.filter((p) => row.groups.includes(p.group)).map((person, n) => (
                <Portrait key={person.name} person={person} index={n} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
