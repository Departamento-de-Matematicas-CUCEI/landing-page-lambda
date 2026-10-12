import { FormEvent, useState } from "react"

type Person = {
  name: string
  degree: string
  role: string
  category: "Integrante adscrito" | "Colaboración interna" | "Colaboración externa"
  affiliation?: string
  image?: string
  imageVerified?: boolean
}

const navItems = [
  ["Inicio", "#inicio"],
  ["Nosotros", "#nosotros"],
  ["Investigación", "#investigacion"],
  ["Equipo", "#equipo"],
  ["Colaboraciones", "#colaboraciones"],
  ["Contacto", "#contacto"],
]

const researchLines = [
  {
    number: "01",
    title: "Modelación Matemática y Matemáticas Aplicadas",
    description:
      "Desarrollo y análisis de modelos para describir, comprender y predecir fenómenos naturales, biológicos, físicos, sociales y tecnológicos.",
    graphic: "curve",
  },
  {
    number: "02",
    title: "Sistemas Dinámicos y Procesos Complejos",
    description:
      "Estudio de sistemas deterministas y estocásticos, fenómenos multiescala, procesos no lineales y mecanismos de evolución temporal.",
    graphic: "orbit",
  },
  {
    number: "03",
    title: "Ciencia de Datos, Inteligencia Artificial y Aprendizaje Automático",
    description:
      "Metodologías para analizar, integrar e interpretar grandes volúmenes de datos mediante estadística, aprendizaje automático e inteligencia artificial.",
    graphic: "nodes",
  },
  {
    number: "04",
    title: "Computación Científica y Métodos Numéricos",
    description:
      "Diseño de algoritmos, simulaciones computacionales y herramientas de alto desempeño para resolver problemas científicos y tecnológicos.",
    graphic: "matrix",
  },
  {
    number: "05",
    title: "Biomedicina Cuantitativa y Ciencia Traslacional",
    description:
      "Aplicación de modelos matemáticos, análisis de datos y herramientas computacionales a problemas biomédicos y de salud.",
    graphic: "pulse",
  },
]

const people: Person[] = [
  {
    name: "Dr. Ernesto Urenda Cázares",
    degree: "Doctor",
    role: "Profesor e investigador · Jefe del laboratorio",
    category: "Integrante adscrito",
    image: "/images/people/portrait-pending-02.jpg",
    imageVerified: false,
  },
  {
    name: "Dra. Emilia Fregoso Becerra",
    degree: "Doctora",
    role: "Profesora e investigadora",
    category: "Integrante adscrito",
    image: "/images/people/portrait-pending-01.jpg",
    imageVerified: false,
  },
  {
    name: "Lic. Ricardo Águila Gómez",
    degree: "Licenciado",
    role: "Profesor de asignatura",
    category: "Integrante adscrito",
    image: "/images/people/portrait-pending-03.jpg",
    imageVerified: false,
  },
  {
    name: "Dra. Miriam Bocardo Gaspar",
    degree: "Doctora",
    role: "Profesora e investigadora",
    category: "Integrante adscrito",
  },
  {
    name: "Dr. Marco Pérez Cisneros",
    degree: "Doctor",
    role: "Colaborador por proyecto",
    category: "Colaboración interna",
    affiliation: "Departamento de Electrofotónica, CUCEI",
  },
  {
    name: "Dr. José de Jesús Barba Franco",
    degree: "Doctor",
    role: "Colaborador por proyecto",
    category: "Colaboración externa",
    affiliation: "Tecnológico Nacional de México",
  },
  {
    name: "Dr. José Antonio Velarde Ruiz Velasco",
    degree: "Doctor",
    role: "Comité Académico",
    category: "Colaboración externa",
    affiliation: "Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
  },
  {
    name: "Dr. José Roberto Barrientos Ávalos",
    degree: "Doctor",
    role: "Comité Académico",
    category: "Colaboración externa",
    affiliation: "CUCS · Antiguo Hospital Civil de Guadalajara",
  },
]

const values = [
  [
    "01",
    "Interdisciplinariedad conectiva",
    "Convergencia profunda de metodologías para abordar problemas complejos de salud.",
  ],
  [
    "02",
    "Rigor científico",
    "Precisión formal, verificación analítica y validación metodológica en cada desarrollo.",
  ],
  [
    "03",
    "Ética y bioética",
    "Confidencialidad, bioética y gobernanza transparente de los datos sensibles.",
  ],
  [
    "04",
    "Innovación con impacto social",
    "Investigación orientada al paciente, la comunidad y la salud pública.",
  ],
  [
    "05",
    "Excelencia en formación humana",
    "Aprendizaje colaborativo, pensamiento crítico y desarrollo integral.",
  ],
]

function Arrow({ down = false }: { down?: boolean }) {
  return <span aria-hidden="true">{down ? "↓" : "↗"}</span>
}

function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      className={`brand ${light ? "brand--light" : ""}`}
      href="#inicio"
      aria-label="LAMBDA, ir al inicio"
    >
      <img src="/images/branding/lambda-symbol.png" alt="" />
      <span>
        <strong>LAMBDA</strong>
        <small>Laboratorio interdisciplinario</small>
      </span>
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav
          id="site-navigation"
          aria-label="Navegación principal"
          className={`nav ${open ? "nav--open" : ""}`}
        >
          {navItems.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="site-navigation"
          onClick={() => setOpen(!open)}
        >
          <span className="sr-only">Abrir menú</span>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}

function AnimatedLogo() {
  return (
    <div className="logo-stage" aria-label="Símbolo de LAMBDA">
      <div className="coordinate-grid" />
      <svg className="trajectory" viewBox="0 0 700 700" aria-hidden="true">
        <path d="M62 494C140 625 398 578 585 348C681 230 631 126 471 158" />
        <circle cx="62" cy="494" r="5" />
        <circle cx="585" cy="348" r="5" />
      </svg>
      <img
        src="/images/branding/lambda-symbol.png"
        alt=""
        className="hero-logo"
      />
      <span className="axis-label axis-label--x">x(t)</span>
      <span className="axis-label axis-label--y">λ</span>
    </div>
  )
}

function SectionIntro({
  label,
  title,
  copy,
}: {
  label: string
  title: string
  copy?: string
}) {
  return (
    <div className="section-intro">
      <p className="eyebrow">{label}</p>
      <h2>{title}</h2>
      {copy && <p className="section-copy">{copy}</p>}
    </div>
  )
}

function ResearchGraphic({ kind }: { kind: string }) {
  return (
    <svg className="research-graphic" viewBox="0 0 220 90" aria-hidden="true">
      {kind === "curve" && (
        <path d="M4 74C38 74 44 16 81 16s48 58 83 58 39-38 52-60" />
      )}
      {kind === "orbit" && (
        <>
          <ellipse cx="110" cy="45" rx="92" ry="27" />
          <ellipse
            cx="110"
            cy="45"
            rx="48"
            ry="40"
            transform="rotate(32 110 45)"
          />
          <circle cx="168" cy="25" r="4" />
        </>
      )}
      {kind === "nodes" && (
        <>
          <path d="M20 68L63 23l44 38 42-47 52 52M63 23l86-9M107 61l94 5" />
          {[
            ["20", "68"],
            ["63", "23"],
            ["107", "61"],
            ["149", "14"],
            ["201", "66"],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" />
          ))}
        </>
      )}
      {kind === "matrix" && (
        <>
          {[18, 52, 86, 120, 154, 188].map((x) =>
            [16, 45, 74].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r={(x + y) % 3 === 0 ? "5" : "2.5"}
              />
            )),
          )}
        </>
      )}
      {kind === "pulse" && (
        <path d="M3 48h43l12-28 19 56 22-47 18 34 16-15h29l12-15 17 15h26" />
      )}
    </svg>
  )
}

function PersonCard({ person }: { person: Person }) {
  const initials = person.name
    .replace(/Dr(a)?\.|Lic\./g, "")
    .trim()
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
  return (
    <article className="person-card" tabIndex={0}>
      <div className="portrait">
        {person.image ? (
          <img
            src={person.image}
            alt={`Retrato aportado para ${person.name}; identidad fotográfica por confirmar`}
            loading="lazy"
          />
        ) : (
          <div
            className="portrait-placeholder"
            aria-label={`Fotografía pendiente de ${person.name}`}
          >
            <span>{initials}</span>
            <small>Retrato pendiente</small>
          </div>
        )}
        {person.image && !person.imageVerified && (
          <span className="image-note">Identidad por confirmar</span>
        )}
      </div>
      <div className="person-meta">
        <p>{person.category}</p>
        <h3>{person.name}</h3>
        <span>{person.role}</span>
        {person.affiliation && <small>{person.affiliation}</small>}
      </div>
    </article>
  )
}

type FormFields = {
  name: string
  email: string
  institution: string
  subject: string
  message: string
  website: string
}
const emptyForm: FormFields = {
  name: "",
  email: "",
  institution: "",
  subject: "",
  message: "",
  website: "",
}

function ContactForm() {
  const [fields, setFields] = useState<FormFields>(emptyForm)
  const [status, setStatus] =
    useState<"idle" | "submitting" | "success" | "error">("idle")
  const [errors, setErrors] = useState<Partial<FormFields>>({})

  const update = (field: keyof FormFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors: Partial<FormFields> = {}
    if (fields.name.trim().length < 2)
      nextErrors.name = "Escribe tu nombre completo."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email))
      nextErrors.email = "Escribe un correo electrónico válido."
    if (!fields.subject)
      nextErrors.subject = "Selecciona un motivo de contacto."
    if (fields.message.trim().length < 20)
      nextErrors.message = "Cuéntanos un poco más; usa al menos 20 caracteres."
    if (fields.website) return
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors)
      setStatus("idle")
      return
    }
    setStatus("submitting")
    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT
    if (!endpoint) {
      window.setTimeout(() => setStatus("success"), 800)
      return
    }
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(fields),
      })
      if (!response.ok) throw new Error("Request failed")
      setStatus("success")
      setFields(emptyForm)
    } catch {
      setStatus("error")
    }
  }

  if (status === "success") {
    return (
      <div className="form-result" role="status">
        <span>Mensaje preparado</span>
        <h3>Gracias por escribir a LAMBDA.</h3>
        <p>
          Esta demostración validó correctamente tu mensaje. El envío
          institucional se habilitará al configurar el endpoint autorizado.
        </p>
        <button
          type="button"
          className="text-button"
          onClick={() => setStatus("idle")}
        >
          Enviar otro mensaje <Arrow />
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        <label>
          <span>Nombre completo *</span>
          <input
            value={fields.name}
            onChange={(event) => update("name", event.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            autoComplete="name"
          />
          {errors.name && <small id="name-error">{errors.name}</small>}
        </label>
        <label>
          <span>Correo electrónico *</span>
          <input
            type="email"
            value={fields.email}
            onChange={(event) => update("email", event.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            autoComplete="email"
          />
          {errors.email && <small id="email-error">{errors.email}</small>}
        </label>
        <label>
          <span>
            Institución <em>Opcional</em>
          </span>
          <input
            value={fields.institution}
            onChange={(event) => update("institution", event.target.value)}
            autoComplete="organization"
          />
        </label>
        <label>
          <span>Motivo de contacto *</span>
          <select
            value={fields.subject}
            onChange={(event) => update("subject", event.target.value)}
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "subject-error" : undefined}
          >
            <option value="">Selecciona una opción</option>
            <option>Colaboración académica</option>
            <option>Investigación</option>
            <option>Formación estudiantil</option>
            <option>Consulta general</option>
          </select>
          {errors.subject && <small id="subject-error">{errors.subject}</small>}
        </label>
        <label className="field-wide">
          <span>Mensaje *</span>
          <textarea
            rows={5}
            value={fields.message}
            onChange={(event) => update("message", event.target.value)}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
          />
          {errors.message && <small id="message-error">{errors.message}</small>}
        </label>
        <label className="honeypot" aria-hidden="true">
          Sitio web
          <input
            tabIndex={-1}
            autoComplete="off"
            value={fields.website}
            onChange={(event) => update("website", event.target.value)}
          />
        </label>
      </div>
      <div className="form-footer">
        <p>
          No envíes información clínica, datos de pacientes ni información
          sensible. Los campos marcados con * son obligatorios.
        </p>
        <button
          className="primary-button"
          type="submit"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Preparando mensaje…" : "Enviar mensaje"}{" "}
          <Arrow />
        </button>
      </div>
      {status === "error" && (
        <p className="form-error" role="alert">
          No fue posible enviar el mensaje. Conservamos los datos en el
          formulario para que puedas intentarlo nuevamente.
        </p>
      )}
    </form>
  )
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <section className="hero shell" id="inicio">
          <div className="hero-copy">
            <p className="eyebrow">CUCEI · Universidad de Guadalajara</p>
            <h1>Matemáticas que conectan ciencia, datos y salud.</h1>
            <p className="hero-lead">
              LAMBDA integra matemáticas aplicadas, métodos computacionales y
              biomedicina para estudiar problemas complejos con rigor
              cuantitativo.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#investigacion">
                Conoce nuestra investigación <Arrow />
              </a>
              <a className="text-button" href="#equipo">
                Nuestro equipo <Arrow down />
              </a>
            </div>
          </div>
          <AnimatedLogo />
          <p className="hero-index" aria-hidden="true">
            λ / 2026
          </p>
        </section>

        <section className="about section shell" id="nosotros">
          <SectionIntro
            label="01 · El laboratorio"
            title="Un punto de encuentro entre las ciencias exactas y de la salud."
          />
          <div className="about-content">
            <div className="about-statement">
              <span className="math-mark" aria-hidden="true">
                ∫
              </span>
              <p>
                Transformamos datos clínicos y biológicos complejos en
                conocimiento científico, modelos computacionales y herramientas
                de investigación.
              </p>
            </div>
            <div className="about-detail">
              <p>
                LAMBDA es un laboratorio multidisciplinario adscrito al
                Departamento de Matemáticas del CUCEI. Articula modelación
                matemática, métodos numéricos, computación científica y análisis
                de datos con preguntas biomédicas.
              </p>
              <a
                className="text-button"
                href="/documents/propuesta-lambda.pdf"
                target="_blank"
                rel="noreferrer"
              >
                Consultar propuesta institucional <Arrow />
              </a>
            </div>
          </div>
        </section>

        <section className="research section" id="investigacion">
          <div className="shell">
            <SectionIntro
              label="02 · Investigación"
              title="Cinco líneas, una misma pregunta: ¿cómo convertir complejidad en conocimiento?"
              copy="Un sistema transversal de herramientas matemáticas, analíticas y computacionales para estudiar fenómenos científicos, tecnológicos y biomédicos."
            />
            <div className="research-list">
              {researchLines.map((line) => (
                <article className="research-item" key={line.number}>
                  <span className="research-number">{line.number}</span>
                  <h3>{line.title}</h3>
                  <p>{line.description}</p>
                  <ResearchGraphic kind={line.graphic} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="team section shell" id="equipo">
          <SectionIntro
            label="03 · Comunidad"
            title="La ciencia se construye entre personas."
            copy="El directorio distingue integrantes adscritos y colaboraciones por proyecto, de acuerdo con la propuesta institucional."
          />
          <div className="team-note">
            <span>Archivo visual</span>
            <p>
              Los retratos aportados se muestran con identidad pendiente de
              confirmación. Las imágenes faltantes están señaladas.
            </p>
          </div>
          <div className="people-grid">
            {people.map((person) => (
              <PersonCard key={person.name} person={person} />
            ))}
          </div>
        </section>

        <section className="interdisciplinary section">
          <div className="shell interdisciplinary-grid">
            <SectionIntro
              label="04 · Método"
              title="Un lenguaje compartido para problemas que ninguna disciplina resuelve sola."
            />
            <div
              className="method-diagram"
              aria-label="Diagrama conceptual del enfoque interdisciplinario de LAMBDA"
            >
              <div className="method-center">
                <span>
                  Interpretación
                  <br />
                  cuantitativa
                </span>
              </div>
              <div className="method-node node-a">
                Modelación
                <br />
                matemática
              </div>
              <div className="method-node node-b">
                Datos clínicos
                <br />y biológicos
              </div>
              <div className="method-node node-c">
                Computación
                <br />
                científica
              </div>
              <div className="method-node node-d">
                Análisis
                <br />
                de datos
              </div>
              <svg viewBox="0 0 600 480" aria-hidden="true">
                <path d="M300 240L125 94M300 240L478 95M300 240L125 388M300 240L478 388M125 94L478 95L478 388L125 388Z" />
              </svg>
            </div>
            <p className="diagram-caption">
              Esquema conceptual de convergencia disciplinar. No representa un
              flujo clínico validado.
            </p>
          </div>
        </section>

        <section className="purpose section shell">
          <div className="purpose-grid">
            <article>
              <p className="eyebrow">05 · Propósito</p>
              <span>M</span>
              <h2>Misión</h2>
              <p>
                Transformar datos clínicos y biológicos complejos en
                conocimiento accionable mediante matemáticas aplicadas,
                biocomputación y modelado numérico; formar científicos y
                desarrollar soluciones tecnológicas traslacionales.
              </p>
            </article>
            <article>
              <p className="eyebrow">Horizonte institucional</p>
              <span>V</span>
              <h2>Visión</h2>
              <p>
                Consolidar a LAMBDA como referente internacional y nodo
                estratégico de ciencia traslacional en México, conectando el
                ecosistema analítico del CUCEI con el sector hospitalario.
              </p>
            </article>
          </div>
          <div className="values">
            <h2>Principios que orientan el trabajo</h2>
            <div>
              {values.map(([number, title, copy]) => (
                <article key={number}>
                  <span>{number}</span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="collaboration section" id="colaboraciones">
          <div className="shell collaboration-grid">
            <p className="eyebrow">06 · Colaboraciones</p>
            <h2>Las preguntas relevantes necesitan perspectivas diversas.</h2>
            <div>
              <p>
                LAMBDA contempla colaboraciones por proyecto con personal
                investigador, profesionales de la salud y comunidades
                estudiantiles, sujetas a viabilidad científica y acuerdos
                institucionales.
              </p>
              <ul aria-label="Ámbitos de colaboración">
                <li>Investigación y academia</li>
                <li>Práctica clínica y salud</li>
                <li>Posgrado y formación científica</li>
                <li>Ingeniería y ciencias computacionales</li>
              </ul>
              <a
                className="primary-button primary-button--light"
                href="#contacto"
              >
                Exploremos una colaboración <Arrow />
              </a>
            </div>
          </div>
        </section>

        <section className="contact section shell" id="contacto">
          <div className="contact-heading">
            <SectionIntro
              label="07 · Contacto"
              title="Iniciemos una conversación científica."
            />
            <p>
              Describe brevemente tu institución, área de interés y la pregunta
              que te gustaría explorar. La recepción de un mensaje no implica la
              apertura de una colaboración.
            </p>
          </div>
          <ContactForm />
        </section>
      </main>

      <footer className="footer">
        <div className="shell footer-top">
          <Brand light />
          <div>
            <p>
              Laboratory for Applied Mathematics, Biomedicine, Dynamics and
              Analytics
            </p>
            <p>
              Departamento de Matemáticas · CUCEI · Universidad de Guadalajara
            </p>
          </div>
          <img
            src="/images/branding/udg-cucei-lockup.png"
            alt="Universidad de Guadalajara y CUCEI"
          />
        </div>
        <div className="shell footer-bottom">
          <p>© 2026 LAMBDA. Información institucional en preparación.</p>
          <nav aria-label="Navegación de pie de página">
            <a href="#investigacion">Investigación</a>
            <a href="#equipo">Equipo</a>
            <a href="#contacto">Contacto</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
