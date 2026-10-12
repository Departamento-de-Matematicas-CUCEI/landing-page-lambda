export type ContactPayload = {
  name: string
  email: string
  institution: string
  reason: string
  message: string
  website: string
  elapsedMs: number
}

export type ContactFields = Omit<ContactPayload, "elapsedMs">
export type FieldErrors = Partial<Record<keyof ContactFields, string>>

export const CONTACT_ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT ?? "").trim()
export const MIN_FILL_MS = 3000
const TIMEOUT_MS = 15000

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const LIMITS = { name: 120, email: 200, institution: 200, message: 4000 } as const

export function validate(f: ContactFields): FieldErrors {
  const errors: FieldErrors = {}
  if (f.name.trim().length < 2) errors.name = "Escribe tu nombre completo."
  if (!EMAIL_RE.test(f.email.trim())) errors.email = "Escribe un correo válido, por ejemplo nombre@institucion.mx."
  if (!f.reason) errors.reason = "Elige el motivo de tu mensaje."
  if (f.message.trim().length < 20) errors.message = "Cuéntanos un poco más: el mensaje necesita al menos 20 caracteres."
  else if (f.message.length > LIMITS.message) errors.message = `El mensaje puede tener como máximo ${LIMITS.message} caracteres.`
  return errors
}

/** Posts as text/plain so Apps Script receives it without a CORS preflight. */
export async function sendContact(payload: ContactPayload): Promise<void> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(CONTACT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: controller.signal,
      redirect: "follow",
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as { ok?: boolean; error?: string }
    if (!data.ok) throw new Error(data.error || "rejected")
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw new Error("timeout")
    throw err
  } finally {
    window.clearTimeout(timer)
  }
}

export const REASON_PARAM = "motivo"
export const REASON_EVENT = "lambda:contact-reason"

/** Jumps to #contacto with a reason preselected; the URL keeps ?motivo=… so the link also works without JS. */
export function goToContactWithReason(key: string) {
  const url = new URL(window.location.href)
  url.searchParams.set(REASON_PARAM, key)
  url.hash = "contacto"
  window.history.replaceState(null, "", url)
  window.dispatchEvent(new CustomEvent(REASON_EVENT, { detail: key }))
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  document.getElementById("contacto")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" })
}
