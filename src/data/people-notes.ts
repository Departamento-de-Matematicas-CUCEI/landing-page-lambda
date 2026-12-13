/**
 * Editorial notes for the team (see REDESIGN_NOTES.md, round 10): open items and the data the page had before the
 * update from «Directorio de Colaboradores.xlsx». Nothing imports this module on purpose, so none of it ends up in
 * the public bundle. Keep it that way.
 */
import type { Person } from "./people"

const PHOTO_IDENTITY = "Retrato anterior sin identidad confirmada: no se usa (ver REDESIGN_NOTES.md)."
const NO_PHOTO = "Falta retrato."
const NO_ROLE = "Cargo sin confirmar."
const NO_SPECIALTY = "Especialidad no registrada en el Excel."
const NO_INSTITUTION = "Institución no registrada en el Excel."
const NO_PHOTO_IN_EXCEL = "Sin fotografía en el Excel; se mantiene por indicación expresa."
const todo = (...items: string[]) => `PENDIENTE: ${items.join(" ")}`

export type PersonNotes = {
  /** Open items before publishing (missing photo, data to confirm…). */
  pending?: string
  /** Data the page used before the update. */
  history?: {
    name?: string
    degree?: string
    role?: string
    specialty?: string
    affiliation?: string
    affiliationShort?: string
  }
}

/** Notes of the people on the page, by `name`. */
export const MEMBER_NOTES: Record<string, PersonNotes> = {
  "Ernesto Urenda Cázares": {
    pending: todo(NO_PHOTO_IN_EXCEL, "Conserva su retrato oficial anterior."),
    history: {
  },
        role: "Jefe del Laboratorio · Profesor e Investigador",: {

  },
        specialty: "Matemáticas, Física Matemática, Matemáticas Aplicadas, Modelación Matemática, Análisis Numérico, Sistemas Dinámicos",: {

  },
      },: {

  },
  "Israel Alonso Alvarado López": {
    history: {
  },
        specialty: "Matemáticas Aplicadas, Sistemas Dinámicos, Cálculo Fraccionario, Modelación Estocástica, Análisis Numérico, Modelación Matemática",: {

  },
      },: {

  },
  "Miriam Bocardo Gaspar": {
    history: { role: "Profesora e Investigadora" },
  },
  "José Antonio Velarde Ruiz Velasco": {
    history: {
  },
        role: "Comité Académico",: {

  },
        affiliation: "Servicio de Gastroenterología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",: {

  },
        affiliationShort: "Gastroenterología · Antiguo Hospital Civil de Guadalajara",: {

  },
      },: {

  },
  "José Roberto Barrientos Ávalos": {
    history: {
  },
        role: "Comité Académico",: {

  },
        affiliation:: {

  },
          "Departamento de Clínicas Médicas, CUCS, Universidad de Guadalajara; Servicio de Endocrinología, Antiguo Hospital Civil de Guadalajara Fray Antonio Alcalde",: {

  },
        affiliationShort: "Clínicas Médicas (CUCS) · Endocrinología (Hospital Civil)",: {

  },
      },: {

  },
  "Ricardo Águila Gómez": {
    history: { role: "Profesor de Asignatura" },
  },
  "José de Jesús Barba Franco": {
    pending: todo(NO_PHOTO_IN_EXCEL, "Se muestran iniciales; jose-barba-franco.jpg sigue en disco, sin usar."),
    history: {
  },
        role: "Colaborador externo",: {

  },
        affiliation:: {

  },
          "Departamento de Ciencias Básicas, Tecnológico Nacional de México, Instituto Tecnológico José Mario Molina Pasquel y Henríquez, Arandas, Jalisco",: {

  },
        affiliationShort: "Ciencias Básicas · TecNM, IT José Mario Molina Pasquel y Henríquez",: {

  },
      },: {

  },
  "Felipe de Jesús Carmona Moreno": {
    history: { specialty: "Matemáticas Aplicadas, Modelación Matemática, Sistemas Dinámicos, Biología Matemática" },
  },
  "Sergio Cerpa Cruz": {
    history: { name: "Sergio Cerpa", affiliation: "H. Civil/CUCS" },
  },
  "Itzel Niasandiu Aranguren Navarro": {
    pending: todo(NO_PHOTO_IN_EXCEL, "Se muestran iniciales."),
  },
  "Azul Esperanza Mata Villafan": {
    history: { name: "Azul Mata", affiliation: "H. Civil" },
  },
  "Bryan Eduardo Pérez Espitia": {
    history: { name: "Bryant Pérez", affiliation: "H. Civil" },
  },
  "Diana Laura Maldonado Suárez": {
    history: { name: "Diana Laura Maldonado Suarez", degree: "Dr.", affiliation: "H. Civil" },
  },
  "Diana Karen Tapia Calderón": {
    history: { name: "Diana Karen Tapia Calderon", affiliation: "H. Civil" },
  },
  "José Antonio Velarde Chávez": {
    history: { name: "José Velarde / Jose Antonio Velarde Chavez", affiliation: "H. Civil" },
  },
  "Samuel Francisco Flores Higuera": {
    history: { name: "Samuel Flores", specialty: "Sistemas Dinámicos, Biología Matemática" },
  },
}

/**
 * People who were on the page before the update from «Directorio de Colaboradores.xlsx» and no longer are.
 * Data kept as it was (their `order` is the old position, not used). NOT published: not part of PEOPLE.
 * Their photos, if any, stay on disk.
 */
export const NOT_SHOWN: (Person & { pending?: string })[] = [
  {
    order: 9,
    degree: "Dra.",
    name: "Emilia Fregoso Becerra",
    role: "Profesora e Investigadora",
    specialty: "Problemas Inversos, Física Matemática, Matemáticas Aplicadas, Optimización",
    affiliation: "CUCEI",
    alt: "Retrato de la Dra. Emilia Fregoso Becerra",
    initials: "EF",
    photoConfirmed: false,
    pending: todo(PHOTO_IDENTITY),
  },
  {
    order: 10,
    degree: "Dr.",
    name: "Marco Pérez Cisneros",
    role: "Colaborador interno",
    affiliation: "Departamento de Electrofotónica, Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI), Universidad de Guadalajara",
    affiliationShort: "Departamento de Electrofotónica, CUCEI",
    alt: "",
    initials: "MP",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_SPECIALTY),
  },
  {
    order: 18,
    degree: "Dr.",
    name: "Juan Antonio Licea Salazar",
    // The Excel cell ends with an incomplete term ("Numerical "); it is not shown until it is completed.
    specialty: "Matemáticas Aplicadas, Modelación Matemática, Sistemas Dinámicos",
    affiliation: "CUCEI",
    alt: "",
    initials: "JL",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE, "Especialidad incompleta en el Excel: el último término dice solo «Numerical»."),
  },
  {
    order: 19,
    degree: "Dr.",
    name: "Néstor García Chan",
    specialty: "Matemáticas, Física Matemática, Matemáticas Aplicadas, Modelación Matemática, Análisis Numérico, Sistemas Dinámicos",
    affiliation: "CUCEI",
    alt: "",
    initials: "NG",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE),
  },
  {
    order: 20,
    degree: "Dr.",
    name: "Arturo Valdivia González",
    affiliation: "CUCEI",
    alt: "",
    initials: "AV",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE, NO_SPECIALTY),
  },
  {
    order: 22,
    degree: "Dr.",
    name: "Oscar Didier Sánchez Sánchez",
    affiliation: "CUCEI",
    alt: "",
    initials: "OS",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE, NO_SPECIALTY),
  },
  {
    order: 23,
    degree: "M.",
    name: "Luis Diego Rendon Aguilar",
    affiliation: "CUCEI",
    alt: "",
    initials: "LR",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE, NO_SPECIALTY, "Apellido «Rendon» sin acento, tal cual del Excel: confirmar."),
  },
  {
    order: 24,
    degree: "Ing.",
    name: "Ian Daniel López Ríos",
    affiliation: "CUCEI",
    alt: "",
    initials: "IL",
    photoConfirmed: false,
    pending: todo(NO_PHOTO, NO_ROLE, NO_SPECIALTY),
  },
  {
    order: 25,
    degree: "C.",
    name: "Edgar",
    affiliation: "CUCEI",
    alt: "",
    initials: "Ed",
    photoConfirmed: false,
    pending: todo("Apellidos.", NO_PHOTO, NO_ROLE, NO_SPECIALTY),
  },
  {
    order: 26,
    degree: "C.",
    name: "Elizabeth",
    alt: "",
    initials: "El",
    photoConfirmed: false,
    pending: todo("Apellidos.", NO_PHOTO, NO_ROLE, NO_SPECIALTY, NO_INSTITUTION),
  },
  {
    order: 27,
    degree: "C.",
    name: "Ramses",
    alt: "",
    initials: "Ra",
    photoConfirmed: false,
    pending: todo("Apellidos.", NO_PHOTO, NO_ROLE, NO_SPECIALTY, NO_INSTITUTION),
  },
]
