export type PersonGroup = "adscritos" | "interno" | "externos"

export type Person = {
  name: string
  degree: "Dr." | "Dra." | "Lic."
  role: string
  group: PersonGroup
  affiliation?: string
  photo?: string
  /** CSS object-position that keeps the face inside the 1:1 crop. */
  photoPosition?: string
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

const PHOTO_IDENTITY = "Retrato heredado del sitio anterior (archivo portrait-pending); confirmar identidad."
const NO_PHOTO = "Falta retrato."

export const PEOPLE: Person[] = [
  {
    degree: "Dr.",
    name: "Ernesto Urenda Cázares",
    role: "Jefe del Laboratorio · Profesor e Investigador",
    group: "adscritos",
    photo: "/images/people/portrait-pending-02.jpg",
    photoPosition: "50% 0%",
    alt: "Retrato del Dr. Ernesto Urenda Cázares",
    initials: "EU",
    pending: PHOTO_IDENTITY,
  },
  {
    degree: "Dra.",
    name: "Emilia Fregoso Becerra",
    role: "Profesora e Investigadora",
    group: "adscritos",
    photo: "/images/people/portrait-pending-01.jpg",
    photoPosition: "50% 35%",
    alt: "Retrato de la Dra. Emilia Fregoso Becerra",
    initials: "EF",
    pending: PHOTO_IDENTITY,
  },
  {
    degree: "Dra.",
    name: "Miriam Bocardo Gaspar",
    role: "Profesora e Investigadora",
    group: "adscritos",
    alt: "",
    initials: "MB",
    pending: NO_PHOTO,
  },
  {
    degree: "Lic.",
    name: "Ricardo Águila Gómez",
    role: "Profesor de Asignatura",
    group: "adscritos",
    photo: "/images/people/portrait-pending-03.jpg",
    photoPosition: "50% 4%",
    alt: "Retrato del Lic. Ricardo Águila Gómez",
    initials: "RÁ",
    pending: PHOTO_IDENTITY,
  },
  {
    degree: "Dr.",
    name: "Marco Pérez Cisneros",
    role: "Colaborador interno",
    group: "interno",
    affiliation: "Departamento de Electrofotónica, CUCEI",
    alt: "",
    initials: "MP",
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José de Jesús Barba Franco",
    role: "Colaborador externo",
    group: "externos",
    affiliation: "Ciencias Básicas, TecNM · Instituto Tecnológico José Mario Molina Pasquel y Henríquez, Arandas",
    alt: "",
    initials: "JB",
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José Antonio Velarde Ruiz Velasco",
    role: "Comité Académico",
    group: "externos",
    affiliation: "Gastroenterología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",
    alt: "",
    initials: "JV",
    pending: NO_PHOTO,
  },
  {
    degree: "Dr.",
    name: "José Roberto Barrientos Ávalos",
    role: "Comité Académico",
    group: "externos",
    affiliation: "Clínicas Médicas, CUCS · Endocrinología, Antiguo Hospital Civil de Guadalajara",
    alt: "",
    initials: "JB",
    pending: NO_PHOTO,
  },
]
