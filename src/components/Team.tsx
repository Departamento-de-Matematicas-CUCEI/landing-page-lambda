import { type RefObject, useEffect, useRef } from "react"
import MaskLines from "./MaskLines"
import { PEOPLE, type Person, TEAM_ROWS } from "@/data/people"

function Portrait({ person }: { person: Person }) {
  return (
    <figure className="person">
      <div className="person__frame">
        {person.photo ? (
          <img
            src={person.photo}
            alt={person.alt}
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: person.photoPosition }}
          />
        ) : (
          <div className="person__monogram" aria-hidden="true">
            <span>{person.initials}</span>
          </div>
        )}
      </div>
      <figcaption className="person__caption">
        <span className="person__name">
          {person.degree} {person.name}
        </span>
        <span className="person__role">{person.role}</span>
        {person.affiliation && <span className="person__aff">{person.affiliation}</span>}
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

export default function Team() {
  const ref = useRef<HTMLElement>(null)
  useCenteredPortraits(ref)

  return (
    <section
      ref={ref}
      id="equipo"
      className="tone-block view team"
      data-tone="light"
      data-bg="200"
      data-prev="950"
      data-next="950"
      aria-labelledby="team-title"
    >
      <div className="shell">
        <header className="section-head">
          <MaskLines id="team-title" className="display" segments={[{ em: "Equipo" }]} />
        </header>

        {TEAM_ROWS.map((row) => (
          <div key={row.label} className="team__row" data-reveal="block">
            <h3 className="label team__label">{row.label}</h3>
            <div className="team__grid">
              {PEOPLE.filter((p) => row.groups.includes(p.group)).map((person) => (
                <Portrait key={person.name} person={person} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
