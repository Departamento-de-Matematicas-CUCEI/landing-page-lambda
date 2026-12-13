export type Person = {
  name: string
  /** Degree or title exactly as in the source (Directorio de Colaboradores.xlsx, prefix of «Nombre Completo»); when missing, only the name is shown. */
  degree?: "Dr." | "Dra." | "Lic." | "M." | "Ing." | "C."
  /** Excel column «Rol en el Laboratorio», verbatim. Only the members that have one; the line is not drawn otherwise. */
  role?: string
  /** Display position: 1 = first card of the first screen. */
  order: number
  /** Specialty / expertise. Shown when present; the members on the page no longer carry it (kept in people-notes.ts). */
  specialty?: string
  /** Excel column «Institución», verbatim; shown in full to assistive tech and on hover. */
  affiliation?: string
  /** Abbreviated affiliation for the card (max two lines), same meaning. */
  affiliationShort?: string
  /** Shown only when true. A person without a confirmed photo gets the initials card. */
  photoConfirmed: boolean
  /** Base path without extension: <src>-<width>.{avif,webp,jpg} made by scripts/make-portrait.py (5:8). */
  photo?: { src: string; position?: string }
  alt: string
  initials: string
  /** ORCID iD (Excel column «ORCID», verbatim). When present, the photo (or the initials) links to orcid.org. */
  orcid?: string
}

const portrait = (slug: string) => ({ src: `/images/people/${slug}` })

const H_CIVIL = "Hospital Civil de Guadalajara"

/**
 * Members on the page, in display order (`order`). Source: «Directorio de Colaboradores.xlsx», sheet
 * «Directorio_Colaboradores». Shown: the 13 people with a photo inserted in the Excel (column B, anchored on their
 * own row; the files are byte-identical to public/images/people/<slug>.jpg) plus three explicit exceptions without
 * a photo in the Excel (Urenda, Barba Franco, Aranguren), which keep their current photo / initials behaviour.
 *
 * 1–10: the people with «Rol en el Laboratorio» in the Excel; 1–8 keep the mandatory order. 11–16: the rest (photo,
 * name and institution only). Names, degrees, roles and institutions verbatim from the Excel.
 *
 * The two Velarde are DIFFERENT people: Dr. José Antonio Velarde Ruiz Velasco (Excel row 19, photo
 * jose-antonio-velarde) and Dr. José Antonio Velarde Chávez (Excel row 28, photo jose-velarde). Do not merge them
 * or swap their photos.
 */
const MEMBERS: Person[] = [
  // ---------- With «Rol en el Laboratorio» ----------
  {
    order: 1,
    degree: "Dr.",
    name: "Ernesto Urenda Cázares",
    role: "Jefe de Laboratorio",
    affiliation: "CUCEI",
    alt: "Retrato del Dr. Ernesto Urenda Cázares",
    initials: "EU",
    orcid: "0000-0002-1824-2070",
    photoConfirmed: true,
    photo: { src: "/images/people/ernesto-urenda", position: "50% 0%" },
  },
  {
    order: 2,
    degree: "M.",
    name: "Israel Alonso Alvarado López",
    role: "Secretario de Laboratorio",
    affiliation: "CUCEI",
    alt: "Retrato de Israel Alonso Alvarado López",
    initials: "IA",
    orcid: "0009-0003-0683-9288",
    photoConfirmed: true,
    photo: portrait("israel-alvarado"),
  },
  {
    order: 3,
    degree: "Dra.",
    name: "Miriam Bocardo Gaspar",
    role: "Comité Científico",
    affiliation: "CUCEI",
    alt: "Retrato de la Dra. Miriam Bocardo Gaspar",
    initials: "MB",
    orcid: "0000-0001-9490-9765",
    photoConfirmed: true,
    photo: portrait("miriam-bocardo"),
  },
  {
    // Excel row 19, photo jose-antonio-velarde. NOT the same person as Dr. José Antonio Velarde Chávez (15).
    order: 4,
    degree: "Dr.",
    name: "José Antonio Velarde Ruiz Velasco",
    role: "Comité Científico",
    affiliation: "CUCS",
    alt: "Retrato del Dr. José Antonio Velarde Ruiz Velasco",
    initials: "JAV",
    orcid: "0000-0002-6568-7048",
    photoConfirmed: true,
    photo: portrait("jose-antonio-velarde"),
  },
  {
    order: 5,
    degree: "Dr.",
    name: "José Roberto Barrientos Ávalos",
    role: "Comité Científico",
    affiliation: "CUCS",
    alt: "Retrato del Dr. José Roberto Barrientos Ávalos",
    initials: "JRB",
    orcid: "0009-0001-9680-7858",
    photoConfirmed: true,
    photo: portrait("roberto-barrientos"),
  },
  {
    order: 6,
    degree: "Lic.",
    name: "Ricardo Águila Gómez",
    role: "Coordinador de Vinculación y Financiamiento",
    affiliation: "CUCEI",
    alt: "Retrato del Lic. Ricardo Águila Gómez",
    initials: "RÁ",
    orcid: "0009-0004-8352-2935",
    photoConfirmed: true,
    photo: portrait("ricardo-aguila"),
  },
  {
    order: 7,
    degree: "Dr.",
    name: "José de Jesús Barba Franco",
    role: "Coordinador Técnico e Infraestructura",
    affiliation: "TECMM",
    alt: "",
    initials: "JJB",
    orcid: "0000-0002-1982-0178",
    photoConfirmed: false,
  },
  {
    order: 8,
    degree: "M.",
    name: "Felipe de Jesús Carmona Moreno",
    role: "Coordinador de Datos y Código",
    affiliation: "CUCEI",
    alt: "Retrato de Felipe de Jesús Carmona Moreno",
    initials: "FC",
    orcid: "0009-0005-4383-7980",
    photoConfirmed: true,
    photo: portrait("felipe-carmona"),
  },
  {
    order: 9,
    degree: "Dr.",
    name: "Sergio Cerpa Cruz",
    role: "Comité Científico",
    affiliation: "CUCS",
    alt: "Retrato de Sergio Cerpa Cruz",
    initials: "SC",
    orcid: "0000-0002-0755-0289",
    photoConfirmed: true,
    photo: portrait("sergio-cerpa"),
  },
  {
    order: 10,
    degree: "Dra.",
    name: "Itzel Niasandiu Aranguren Navarro",
    role: "Comité Científico",
    affiliation: "CUCEI",
    alt: "",
    initials: "INA",
    orcid: "0000-0001-6573-2825",
    photoConfirmed: false,
  },
  // ---------- Without role: photo, name and institution only ----------
  {
    // Individual framing: see scripts/make-portrait-offset.py and REDESIGN_NOTES.md ("Encuadres individuales").
    order: 11,
    degree: "Dra.",
    name: "Azul Esperanza Mata Villafan",
    affiliation: H_CIVIL,
    alt: "Retrato de Azul Esperanza Mata Villafan",
    initials: "AM",
    orcid: "0009-0002-8693-5802",
    photoConfirmed: true,
    photo: portrait("azul-mata"),
  },
  {
    order: 12,
    degree: "Dr.",
    name: "Bryan Eduardo Pérez Espitia",
    affiliation: H_CIVIL,
    alt: "Retrato de Bryan Eduardo Pérez Espitia",
    initials: "BP",
    orcid: "0009-0001-2792-1585",
    photoConfirmed: true,
    photo: portrait("bryant-perez"),
  },
  {
    order: 13,
    degree: "Dra.",
    name: "Diana Laura Maldonado Suárez",
    affiliation: H_CIVIL,
    alt: "Retrato de Diana Laura Maldonado Suárez",
    initials: "DM",
    orcid: "0000-0002-0720-5485",
    photoConfirmed: true,
    photo: portrait("diana-maldonado"),
  },
  {
    order: 14,
    degree: "Dra.",
    name: "Diana Karen Tapia Calderón",
    affiliation: H_CIVIL,
    alt: "Retrato de Diana Karen Tapia Calderón",
    initials: "DT",
    orcid: "0009-0009-2205-4695",
    photoConfirmed: true,
    photo: portrait("diana-tapia"),
  },
  {
    // Excel row 28, photo jose-velarde (the former card «José Velarde»). NOT the same person as
    // Dr. José Antonio Velarde Ruiz Velasco (4).
    order: 15,
    degree: "Dr.",
    name: "José Antonio Velarde Chávez",
    affiliation: H_CIVIL,
    alt: "Retrato del Dr. José Antonio Velarde Chávez",
    initials: "JVC",
    orcid: "0009-0004-7716-1408",
    photoConfirmed: true,
    photo: portrait("jose-velarde"),
  },
  {
    order: 16,
    degree: "Lic.",
    name: "Samuel Francisco Flores Higuera",
    affiliation: "CUCEI",
    alt: "Retrato de Samuel Francisco Flores Higuera",
    initials: "SF",
    photoConfirmed: true,
    photo: portrait("samuel-flores"),
  },
]
export const PEOPLE: Person[] = [...MEMBERS].sort((a, b) => a.order - b.order)

/**
 * Cards per screen, in order (five columns on desktop; shorter screens are centred).
 * 5 + 5 = the 10 members with a role (screens 1–2); 3 + 3 = the other 6 (screens 3–4), so no screen mixes both groups.
 */
export const SCREEN_SIZES = [5, 5, 3, 3]

/**
 * Splits the members into screens following SCREEN_SIZES. If the sizes cover fewer people than there are,
 * it reports it and adds screens of four, so nobody is ever left out.
 */
function paginate(people: Person[], sizes: number[]): Person[][] {
  const screens: Person[][] = []
  let start = 0
  for (const size of sizes) {
    if (start >= people.length) break
    screens.push(people.slice(start, start + size))
    start += size
  }
  if (start < people.length) {
    console.error(`[miembros] SCREEN_SIZES cubre ${start} de ${people.length} personas; el resto va en pantallas de 4.`)
    for (; start < people.length; start += 4) screens.push(people.slice(start, start + 4))
  }
  return screens
}

export const TEAM_SCREENS: Person[][] = paginate(PEOPLE, SCREEN_SIZES)
