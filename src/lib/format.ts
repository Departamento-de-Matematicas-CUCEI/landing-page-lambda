const FORMAT = new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })

/** "2026-11-03" → "3 de noviembre de 2026". Fixed to UTC so server and browser print the same text. */
export function formatFecha(fecha: string): string {
  return FORMAT.format(new Date(`${fecha}T00:00:00Z`))
}
