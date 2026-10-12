export const NAV = [
  { label: "Inicio", href: "#inicio" },
  { label: "Laboratorio", href: "#laboratorio" },
  { label: "Investigación", href: "#investigacion" },
  { label: "Equipo", href: "#equipo" },
  { label: "Colaboración", href: "#colaboracion" },
  { label: "Contacto", href: "#contacto" },
] as const

export const LAB_FACTS = [
  { term: "Centro Universitario", detail: "Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI)" },
  { term: "Departamento de Adscripción", detail: "Departamento de Matemáticas" },
  { term: "Jefe del Laboratorio", detail: "Dr. Ernesto Urenda Cázares" },
] as const

export type ArtKind = "mesh" | "phase" | "boundary" | "grid" | "signal"

export const RESEARCH_LINES: { title: string; description: string; art: ArtKind }[] = [
  {
    title: "Modelación Matemática y Matemáticas Aplicadas",
    description:
      "Desarrollo y análisis de modelos matemáticos para describir, comprender y predecir fenómenos naturales, biológicos, físicos, sociales y tecnológicos.",
    art: "mesh",
  },
  {
    title: "Sistemas Dinámicos y Procesos Complejos",
    description:
      "Estudio de sistemas dinámicos deterministas y estocásticos, fenómenos multiescala, procesos no lineales y mecanismos de evolución temporal en sistemas complejos.",
    art: "phase",
  },
  {
    title: "Ciencia de Datos, Inteligencia Artificial y Aprendizaje Automático",
    description:
      "Desarrollo de metodologías para el análisis, la integración y la interpretación de grandes volúmenes de datos mediante técnicas estadísticas, aprendizaje automático e inteligencia artificial.",
    art: "boundary",
  },
  {
    title: "Computación Científica y Métodos Numéricos",
    description:
      "Diseño e implementación de algoritmos, simulaciones computacionales y herramientas de alto desempeño para la solución de problemas científicos y tecnológicos.",
    art: "grid",
  },
  {
    title: "Biomedicina Cuantitativa y Ciencia Traslacional",
    description:
      "Aplicación de modelos matemáticos, análisis de datos y herramientas computacionales al estudio de problemas biomédicos y de salud, para generar conocimiento con impacto clínico y social.",
    art: "signal",
  },
]

export const DOMAINS = {
  exact: { title: "Ciencias exactas", items: ["Matemáticas", "Física", "Computación"] },
  health: { title: "Ciencias de la salud", items: ["Medicina", "Biología", "Práctica clínica"] },
} as const

export const TRANSFORMATIONS = [
  { from: "Datos", to: "decisiones" },
  { from: "Modelos", to: "estrategias clínicas" },
  { from: "Simulaciones", to: "herramientas de salud pública" },
] as const

export const MISSION =
  "Somos un laboratorio multidisciplinario del CUCEI dedicado a la investigación de frontera en la intersección de las ciencias exactas y de la salud. Nuestra misión es transformar datos clínicos y biológicos complejos en conocimiento accionable mediante el rigor de las matemáticas aplicadas, la biocomputación y el modelado numérico, formando científicos con alta flexibilidad cognitiva y desarrollando soluciones tecnológicas traslacionales que optimicen la toma de decisiones clínicas y fortalezcan la salud pública regional y nacional."

export const VISION =
  "Aspiramos a consolidar a LAMBDA como un referente internacional y un nodo estratégico de ciencia traslacional en México, reconocido por su excelencia en la producción científica indexada, su capacidad para atraer financiamiento externo y su liderazgo en el diseño de modelos predictivos aplicados a patologías críticas; a ser el puente entre el ecosistema analítico del CUCEI y el sector hospitalario, con impacto en la eficiencia de los tratamientos médicos y en el bienestar de la sociedad."

export const VALUES = [
  {
    name: "Interdisciplinariedad conectiva",
    text: "Fomentamos la convergencia profunda de diversas metodologías, rompiendo los enfoques fragmentados para co-crear soluciones innovadoras en salud.",
  },
  {
    name: "Rigor científico",
    text: "Compromiso con la precisión formal, la verificación analítica y la validación metodológica en cada uno de los desarrollos del laboratorio.",
  },
  {
    name: "Ética y bioética",
    text: "Respeto irrestricto a la confidencialidad, la bioética y la gobernanza transparente en el manejo de datos clínicos y biomédicos sensibles.",
  },
  {
    name: "Innovación con impacto social",
    text: "Investigación orientada al paciente y a la comunidad, para que las teorías abstractas se traduzcan en un beneficio tangible para la salud pública.",
  },
  {
    name: "Excelencia en formación humana",
    text: "Un ambiente de aprendizaje colaborativo, pensamiento crítico y desarrollo integral para estudiantes de licenciatura y posgrado de la Red Universitaria.",
  },
] as const

export const PROTOCOL = [
  {
    title: "Traducción biológico–matemática",
    text: "Reuniones iniciales para comprender el fenómeno clínico, delimitar el problema y aislar las variables críticas susceptibles de formalizarse en un marco cuantitativo.",
  },
  {
    title: "Identificación del reto cuantitativo",
    text: "Clasificación del problema según su naturaleza matemática principal —predicción, clasificación, optimización, inferencia o simulación— para definir el enfoque metodológico adecuado.",
  },
  {
    title: "Ficha de viabilidad técnica",
    text: "Reporte interno que evalúa el potencial científico, la factibilidad computacional y la pertinencia clínica, y determina si la iniciativa puede integrarse como colaboración formal o como nueva línea de investigación.",
  },
] as const

export const COLLAB_PROFILES = [
  "Investigadoras e investigadores",
  "Profesionales de la salud",
  "Residentes médicos",
  "Estudiantes de posgrado",
  "Estudiantes de licenciatura",
] as const

export const TRAINEE_MODALITIES = [
  "Iniciación científica",
  "Tesistas de licenciatura",
  "Residentes médicos de especialidad",
  "Estudiantes de posgrado (maestría y doctorado)",
  "Asistentes de investigación",
] as const

export const CONTACT_REASONS = [
  "Colaboración de investigación",
  "Estudiantes / tesis",
  "Vinculación clínica",
  "Otro",
] as const
