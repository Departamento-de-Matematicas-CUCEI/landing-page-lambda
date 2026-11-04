/**
 * Capa de acceso al contenido del Newsletter. Es el ÚNICO módulo que conoce los archivos .md
 * (src/content/newsletter/*.md). Los componentes solo usan estas funciones: si más adelante el
 * contenido pasa a un CMS o a una API, basta con reemplazar el cuerpo de este archivo.
 */
import { type Entrega, parseEntrega } from "./frontmatter"

export type { Entrega } from "./frontmatter"

export type EntregaConError = { archivo: string; errores: string[] }

const files = import.meta.glob("../content/newsletter/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>

const publicadas: Entrega[] = []
const conError: EntregaConError[] = []

for (const [path, raw] of Object.entries(files)) {
  const archivo = path.split("/").pop() ?? path
  const result = parseEntrega(archivo.replace(/\.md$/, ""), raw)
  if (result.ok) publicadas.push(result.entrega)
  else {
    conError.push({ archivo, errores: result.errors })
    console.error(
      `[newsletter] «${archivo}» NO se publica:\n${result.errors.map((e) => `  · ${e}`).join("\n")}`,
    )
  }
}

// Newest first; ties broken by file name so the order is stable.
publicadas.sort((a, b) => (a.fecha === b.fecha ? b.slug.localeCompare(a.slug) : b.fecha.localeCompare(a.fecha)))

/** Todas las entregas publicadas, de la más reciente a la más antigua. */
export async function getEntregas(): Promise<Entrega[]> {
  return publicadas
}

/** Una entrega por su slug (el nombre del archivo sin .md), o undefined si no existe. */
export async function getEntrega(slug: string): Promise<Entrega | undefined> {
  return publicadas.find((e) => e.slug === slug)
}

/** Archivos que no se publicaron por estar incompletos o mal formados (lo usa el build). */
export function getEntregasConError(): EntregaConError[] {
  return conError
}
