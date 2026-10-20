export type PersonGroup = "adscritos" | "interno" | "externos"

export type Person = {
  name: string
  degree: "Dr." | "Dra." | "Lic."
  role: string
  group: PersonGroup
  /** Full affiliation as in the proposal; shown in full to assistive tech and on hover. */
  affiliation?: string
  /** Abbreviated affiliation for the card (max two lines), same meaning. */
  affiliationShort?: string
  /** Shown only when true. A person without a confirmed photo gets the initials card. */
  photoConfirmed: boolean
  /** Base path without extension: <src>-<width>.{avif,webp,jpg} made by scripts/make-portrait.py (5:8). */
  photo?: { src: string; position?: string }
  alt: string
  initials: string
  /** Open items before publishing (missing photo, identity to confirm…). */
  pending?: string
}

/** Rows shown in the team view: adscribed members, then internal and external collaborators. */
export const TEAM_ROWS: { label: string; groups: PersonGroup[] }[] = [
  { label: "Integrantes adscritos", groups: ["adscritos"] },
  { label: "Colaboradores", groups: ["interno", "externos"] },
]

const PHOTO_IDENTITY = "Retrato anterior sin identidad confirmada: no se usa (ver REDESIGN_NOTES.md)."
const NO_PHOTO = "Falta retrato."

export const PEOPLE: Person[] = [
  {
    degree: "Dr.",
    name: "Ernesto Urenda Cázares",
    role: "Jefe del Laboratorio · Profesor e Investigador",
    group: "adscritos",
    alt: "Retrato del Dr. Ernesto Urenda Cázares",
    initials: "EU",
    photoConfirmed: true,
    photo: { src: "/images/people/ernesto-urenda", position: "50% 0%" },
  },
  {
    degree: "Dra.",
    name: "Emilia Fregoso Becerra",
    role: "Profesora e Investigadora",
    group: "adscritos",
    alt: "Retrato de la Dra. Emilia Fregoso Becerra",
    initials: "EF",
    photoConfirmed: false,
    pending: PHOTO_IDENTITY,
  },
  {
    degree: "Dra.",
    name: "Miriam Bocardo Gaspar",
    role: "Profesora e Investigadora",
    group: "adscritos",
    alt: "",
    initials: "MB",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    degree: "Lic.",
    name: "Ricardo Águila Gómez",
    role: "Profesor de Asignatura",
    group: "adscritos",
    alt: "Retrato del Lic. Ricardo Águila Gómez",
    initials: "RÁ",
    photoConfirmed: false,
    pending: PHOTO_IDENTITY,
  },
  {
    degree: "Dr.",
    name: "Marco Pérez Cisneros",
    role: "Colaborador interno",
    group: "interno",
    affiliation: "Departamento de Electrofotónica, Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI), Universidad de Guadalajara",
    affiliationShort: "Departamento de Electrofotónica, CUCEI",
    alt: "",
    initials: "MP",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José de Jesús Barba Franco",
    role: "Colaborador externo",
    group: "externos",
    affiliation:
      "Departamento de Ciencias Básicas, Tecnológico Nacional de México, Instituto Tecnológico José Mario Molina Pasquel y Henríquez, Arandas, Jalisco",
    affiliationShort: "Ciencias Básicas · TecNM, IT José Mario Molina Pasquel y Henríquez",
    alt: "",
    initials: "JB",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José Antonio Velarde Ruiz Velasco",
    role: "Comité Académico",
    group: "externos",
    affiliation: "Servicio de Gastroenterología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
    affiliationShort: "Gastroenterología · Antiguo Hospital Civil de Guadalajara",
    alt: "",
    initials: "JV",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José Roberto Barrientos Ávalos",
    role: "Comité Académico",
    group: "externos",
    affiliation:
      "Departamento de Clínicas Médicas, CUCS, Universidad de Guadalajara; Servicio de Endocrinología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
    affiliationShort: "Clínicas Médicas (CUCS) · Endocrinología (Hospital Civil)",
    alt: "",
    initials: "JB",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
]
