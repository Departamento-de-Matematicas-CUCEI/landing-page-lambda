export const NAV = [
  { label: "Laboratorio", href: "#laboratorio" },
  { label: "Investigación", href: "#investigacion" },
  { label: "Equipo", href: "#equipo" },
  { label: "Publicaciones", href: "#publicaciones" },
  { label: "Contacto", href: "#contacto" },
] as const

export type ArtKind = "mesh" | "phase" | "boundary" | "grid" | "signal"

export const RESEARCH_LINES: { title: string; description: string; art: ArtKind; figure: string }[] = [
  {
    title: "Modelación Matemática y Matemáticas Aplicadas",
    description:
      "Desarrollo y análisis de modelos matemáticos para describir, comprender y predecir fenómenos naturales, biológicos, físicos, sociales y tecnológicos.",
    art: "mesh",
    figure: "Superficie en malla",
  },
  {
    title: "Sistemas Dinámicos y Procesos Complejos",
    description:
      "Estudio de sistemas dinámicos deterministas y estocásticos, fenómenos multiescala, procesos no lineales y mecanismos de evolución temporal en sistemas complejos.",
    art: "phase",
    figure: "Retrato de fase",
  },
  {
    title: "Ciencia de Datos, Inteligencia Artificial y Aprendizaje Automático",
    description:
      "Metodologías para el análisis, la integración y la interpretación de grandes volúmenes de datos mediante técnicas estadísticas, aprendizaje automático e inteligencia artificial.",
    art: "boundary",
    figure: "Frontera de decisión",
  },
  {
    title: "Computación Científica y Métodos Numéricos",
    description:
      "Diseño e implementación de algoritmos, simulaciones computacionales y herramientas de alto desempeño para la solución de problemas científicos y tecnológicos.",
    art: "grid",
    figure: "Malla de discretización",
  },
  {
    title: "Biomedicina Cuantitativa y Ciencia Traslacional",
    description:
      "Modelos matemáticos, análisis de datos y herramientas computacionales aplicados a problemas biomédicos y de salud, para generar conocimiento con impacto clínico y social.",
    art: "signal",
    figure: "Señal y modelo",
  },
]

export const CONTACT_REASONS = [
  { key: "caso", label: "Planteo un caso o problema clínico" },
  { key: "articulo", label: "Solicito un artículo o información sobre el laboratorio" },
  { key: "otro", label: "Otro" },
] as const
