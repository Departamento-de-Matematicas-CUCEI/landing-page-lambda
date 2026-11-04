/** Enlaces permitidos en el contenido Markdown y en el frontmatter: http(s), mailto y rutas internas. */
export function isSafeHref(url: string): boolean {
  const u = url.trim()
  if (/^https?:\/\/[^\s/]+/i.test(u) || /^mailto:[^\s@]+@[^\s@]+$/i.test(u)) return true
  return isInternalPath(u)
}

/** Imágenes: http(s) o ruta interna (para poder moverlas a otro servicio sin tocar componentes). */
export function isSafeSrc(url: string): boolean {
  const u = url.trim()
  return /^https?:\/\/[^\s/]+/i.test(u) || isInternalPath(u)
}

/** "/ruta", "/ruta#ancla" o "#ancla"; nunca "//host" (URL relativa al protocolo). */
export function isInternalPath(u: string): boolean {
  return (u.startsWith("/") && !u.startsWith("//") && !/\s/.test(u)) || /^#[\w-]*$/.test(u)
}

export const isExternal = (url: string) => /^https?:\/\//i.test(url.trim())
