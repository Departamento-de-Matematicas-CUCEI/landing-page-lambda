import { useEffect, useRef } from "react"
import MaskLines from "./MaskLines"
import { TRAINEE_MODALITIES } from "@/data/content"
import { GROUPS, PEOPLE, type Person } from "@/data/people"

function Portrait({ person }: { person: Person }) {
  return (
    <figure className="person">
      <div className="person__frame">
        {person.photo ? (
          <img
            src={person.photo}
            alt={person.alt}
            width={600}
            height={600}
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
function useCenteredPortraits(root: React.RefObject<HTMLElement | null>) {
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
    <section ref={ref} id="equipo" className="tone-block view team" data-tone="light" data-bg="100" data-prev="300" data-next="200" aria-labelledby="team-title">
      <div className="shell">
        <header className="grid-12 section-head">
          <div className="section-head__main">
            <MaskLines id="team-title" className="display" segments={["Un núcleo académico y una", { em: "red de colaboración." }]} />
            <p className="lead section-head__lead" data-reveal="block">
              Los integrantes adscritos sostienen las líneas de investigación, la formación de recursos humanos y la
              gestión del laboratorio. Colaboradores internos y externos participan por proyecto, sin modificar la
              adscripción de LAMBDA al Departamento de Matemáticas.
            </p>
          </div>
        </header>

        {GROUPS.map((group) => {
          const members = PEOPLE.filter((p) => p.group === group.id)
          return (
            <div key={group.id} className="team__group" data-reveal="block">
              <h3 className="team__label label">
                {group.label}
              </h3>
              <div className="team__grid">
                {members.map((person) => (
                  <Portrait key={person.name} person={person} />
                ))}
              </div>
            </div>
          )
        })}

        <div className="team__group trainees" data-reveal="block">
          <h3 className="team__label label">
            Participantes en formación
          </h3>
          <div className="trainees__body">
            <p className="prose">
              El laboratorio podrá incorporar participantes asociados en las siguientes modalidades. Su participación es
              temporal, formativa y vinculada a proyectos específicos, con el acompañamiento de un académico responsable.
            </p>
            <ul className="trainees__list">
              {TRAINEE_MODALITIES.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
