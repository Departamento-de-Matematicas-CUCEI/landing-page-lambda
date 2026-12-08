export type Person = {
  name: string
  /** Optional while pending (new members); when missing, only the name is shown. */
  degree?: "Dr." | "Dra." | "M." | "Lic."
  role?: string
  /** Display position: 1 = first card of the first screen. */
  order: number
  /** Full affiliation as in the proposal; shown in full to assistive tech and on hover. */
  affiliation?: string
  /** Abbreviated affiliation for the card (max two lines), same meaning. */
  affiliationShort?: string
  /** Shown only when true. A person without a confirmed photo gets the initials card. */
  photoConfirmed: boolean
  /** Base path without extension: <src>-<width>.{avif,webp,jpg} made by scripts/make-portrait.py (5:8). */
  photo?: { src: string; position?: string; /** Only <src>-<width>.jpg exist (no avif/webp). */ jpgOnly?: boolean }
  alt: string
  initials: string
  /** Open items before publishing (missing photo, degree/role/affiliation to confirm…). Never shown on the page. */
  pending?: string
}

const PHOTO_IDENTITY = "Retrato anterior sin identidad confirmada: no se usa (ver REDESIGN_NOTES.md)."
const NO_PHOTO = "Falta retrato."
const NEW_MEMBER = "PENDIENTE: grado académico, rol y afiliación. Falta retrato."

/** Members in display order. Ten people: two screens of five. */
const MEMBERS: Person[] = [
  {
    order: 1,
    degree: "Dr.",
    name: "Ernesto Urenda Cázares",
    role: "Jefe del Laboratorio · Profesor e Investigador",
    alt: "Retrato del Dr. Ernesto Urenda Cázares",
    initials: "EU",
    photoConfirmed: true,
    photo: { src: "/images/people/ernesto-urenda", position: "50% 0%" },
  },
  {
    order: 2,
    degree: "M.",
    name: "Israel Alonso Alvarado López",
    alt: "Retrato del M. Israel Alonso Alvarado López",
    initials: "IA",
    photoConfirmed: true,
    photo: { src: "/images/people/israel-alonso-alvarado", position: "50% 0%", jpgOnly: true },
    pending: "PENDIENTE: rol y afiliación.",
  },
  {
    order: 3,
    degree: "M.",
    name: "Felipe de Jesús Carmona Moreno",
    alt: "Retrato del M. Felipe de Jesús Carmona Moreno",
    initials: "FC",
    photoConfirmed: true,
    photo: { src: "/images/people/felipe-carmona-moreno", position: "50% 0%", jpgOnly: true },
    pending: "PENDIENTE: rol y afiliación.",
  },
  {
    order: 4,
    degree: "Dra.",
    name: "Emilia Fregoso Becerra",
    role: "Profesora e Investigadora",
    alt: "Retrato de la Dra. Emilia Fregoso Becerra",
    initials: "EF",
    photoConfirmed: true,
    photo: { src: "/images/people/emilia-fregoso-becerra", position: "50% 0%", jpgOnly: true },
  },
  {
    order: 5,
    degree: "Dra.",
    name: "Miriam Bocardo Gaspar",
    role: "Profesora e Investigadora",
    alt: "Retrato de la Dra. Miriam Bocardo Gaspar",
    initials: "MB",
    photoConfirmed: true,
    photo: { src: "/images/people/miriam-bocardo-gaspar", position: "50% 0%", jpgOnly: true },
  },
  {
    order: 6,
    degree: "Lic.",
    name: "Ricardo Águila Gómez",
    role: "Profesor de Asignatura",
    alt: "Retrato del Lic. Ricardo Águila Gómez",
    initials: "RÁ",
    photoConfirmed: false,
    pending: PHOTO_IDENTITY,
  },
  {
    order: 7,
    degree: "Dr.",
    name: "Marco Pérez Cisneros",
    role: "Colaborador interno",
    affiliation: "Departamento de Electrofotónica, Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI), Universidad de Guadalajara",
    affiliationShort: "Departamento de Electrofotónica, CUCEI",
    alt: "",
    initials: "MP",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    order: 8,
    degree: "Dr.",
    name: "José de Jesús Barba Franco",
    role: "Colaborador externo",
    affiliation:
      "Departamento de Ciencias Básicas, Tecnológico Nacional de México, Instituto Tecnológico José Mario Molina Pasquel y Henríquez, Arandas, Jalisco",
    affiliationShort: "Ciencias Básicas · TecNM, IT José Mario Molina Pasquel y Henríquez",
    alt: "Retrato del Dr. José de Jesús Barba Franco",
    initials: "JB",
    photoConfirmed: true,
    photo: { src: "/images/people/jose-barba-franco", position: "50% 0%", jpgOnly: true },
  },
  {
    order: 9,
    degree: "Dr.",
    name: "José Antonio Velarde Ruiz Velasco",
    role: "Comité Académico",
    affiliation: "Servicio de Gastroenterología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
    affiliationShort: "Gastroenterología · Antiguo Hospital Civil de Guadalajara",
    alt: "",
    initials: "JV",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
  {
    order: 10,
    degree: "Dr.",
    name: "José Roberto Barrientos Ávalos",
    role: "Comité Académico",
    affiliation:
      "Departamento de Clínicas Médicas, CUCS, Universidad de Guadalajara; Servicio de Endocrinología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
    affiliationShort: "Clínicas Médicas (CUCS) · Endocrinología (Hospital Civil)",
    alt: "",
    initials: "JB",
    photoConfirmed: false,
    pending: NO_PHOTO,
  },
]

export const PEOPLE: Person[] = [...MEMBERS].sort((a, b) => a.order - b.order)

/** People per screen (5 columns on desktop). */
export const PER_SCREEN = 5
