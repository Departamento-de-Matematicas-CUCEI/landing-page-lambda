import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react"
import MaskLines from "./MaskLines"
import SectionIndex from "./SectionIndex"
import { CONTACT_REASONS } from "@/data/content"
import {
  CONTACT_ENDPOINT,
  type ContactFields,
  type FieldErrors,
  LIMITS,
  MIN_FILL_MS,
  sendContact,
  validate,
} from "@/lib/contact"

type Status = "idle" | "invalid" | "sending" | "success" | "error" | "unconfigured"

const EMPTY: ContactFields = { name: "", email: "", institution: "", reason: "", message: "", website: "" }
const ORDER: (keyof ContactFields)[] = ["name", "email", "reason", "message"]

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  required: boolean
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id} className="field__label">
        {label}
        <span className="field__req">{required ? "Obligatorio" : "Opcional"}</span>
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  )
}

function ContactForm() {
  const [fields, setFields] = useState<ContactFields>(EMPTY)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status>("idle")
  const [formMessage, setFormMessage] = useState("")
  const startedAt = useRef(Date.now())
  const formRef = useRef<HTMLFormElement>(null)
  const resultRef = useRef<HTMLHeadingElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)
  const configured = CONTACT_ENDPOINT.length > 0

  useEffect(() => {
    if (status === "success") resultRef.current?.focus()
    if (status === "error") errorRef.current?.focus()
  }, [status])

  const update = (key: keyof ContactFields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.value
    setFields((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const describedBy = (id: keyof ContactFields, hint = false) =>
    errors[id] ? `${id}-error` : hint ? `${id}-hint` : undefined

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === "sending") return
    const found = validate(fields)
    setErrors(found)
    const firstInvalid = ORDER.find((k) => found[k])
    if (firstInvalid) {
      setStatus("invalid")
      setFormMessage("Revisa los campos marcados para poder enviar el mensaje.")
      formRef.current?.querySelector<HTMLElement>(`#${firstInvalid}`)?.focus()
      return
    }
    const elapsedMs = Date.now() - startedAt.current
    if (elapsedMs < MIN_FILL_MS) {
      setStatus("invalid")
      setFormMessage("Espera unos segundos y vuelve a intentarlo.")
      return
    }
    if (!configured) {
      setStatus("unconfigured")
      setFormMessage("")
      return
    }
    setStatus("sending")
    setFormMessage("")
    try {
      await sendContact({ ...fields, elapsedMs })
      setStatus("success")
    } catch {
      setStatus("error")
    }
  }

  if (status === "success") {
    return (
      <div className="form-result" role="status">
        <p className="label">Mensaje enviado</p>
        <h3 ref={resultRef} tabIndex={-1} className="h3">
          Gracias por escribir a LAMBDA.
        </h3>
        <p className="prose">Recibimos tu mensaje. Te responderemos al correo que indicaste.</p>
        <button
          type="button"
          className="link-u"
          onClick={() => {
            setFields(EMPTY)
            setStatus("idle")
            startedAt.current = Date.now()
          }}
        >
          Enviar otro mensaje
        </button>
      </div>
    )
  }

  return (
    <form ref={formRef} className="contact-form" onSubmit={onSubmit} noValidate aria-describedby="form-notice">
      {!configured && (
        <p className="form-banner" role="note">
          <span className="label">Formulario en configuración</span>
          Por ahora este formulario no puede enviar mensajes. Estamos terminando de habilitar el canal institucional.
        </p>
      )}

      <div className="contact-form__grid">
        <Field id="name" label="Nombre completo" required error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" maxLength={LIMITS.name} required aria-required="true"
            aria-invalid={errors.name ? true : undefined} aria-describedby={describedBy("name")} value={fields.name} onChange={update("name")} />
        </Field>
        <Field id="email" label="Correo electrónico" required error={errors.email}>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} required aria-required="true"
            aria-invalid={errors.email ? true : undefined} aria-describedby={describedBy("email")} value={fields.email} onChange={update("email")} />
        </Field>
        <Field id="institution" label="Institución" required={false}>
          <input id="institution" name="institution" type="text" autoComplete="organization" maxLength={LIMITS.institution}
            value={fields.institution} onChange={update("institution")} />
        </Field>
        <Field id="reason" label="Motivo" required error={errors.reason}>
          <select id="reason" name="reason" required aria-required="true" aria-invalid={errors.reason ? true : undefined}
            aria-describedby={describedBy("reason")} value={fields.reason} onChange={update("reason")}>
            <option value="">Selecciona una opción</option>
            {CONTACT_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <div className="contact-form__wide">
          <Field id="message" label="Mensaje" required error={errors.message} hint="Mínimo 20 caracteres. No incluyas datos clínicos ni de pacientes.">
            <textarea id="message" name="message" rows={6} maxLength={LIMITS.message} required aria-required="true"
              aria-invalid={errors.message ? true : undefined} aria-describedby={describedBy("message", true)} value={fields.message} onChange={update("message")} />
          </Field>
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Sitio web</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={fields.website} onChange={update("website")} />
        </div>
      </div>

      <div className="contact-form__foot">
        <button className="btn" type="submit" disabled={status === "sending"} aria-describedby="form-status">
          {status === "sending" ? (
            <>
              <span className="spinner" aria-hidden="true" /> Enviando…
            </>
          ) : (
            <>
              Enviar mensaje <span className="btn__arrow" aria-hidden="true">→</span>
            </>
          )}
        </button>
        <div id="form-status" className="form-status" role="status" aria-live="polite">
          {status === "sending" && <span className="sr-only">Enviando mensaje…</span>}
          {(status === "invalid" || status === "idle") && formMessage && <p className="form-status__msg is-error">{formMessage}</p>}
          {status === "unconfigured" && (
            <p className="form-status__msg">
              El formulario está en configuración y tu mensaje no se envió. Tus datos siguen en el formulario.
            </p>
          )}
        </div>
      </div>

      {status === "error" && (
        <div ref={errorRef} tabIndex={-1} className="form-error" role="alert">
          <p>No pudimos enviar tu mensaje. Revisa tu conexión; tus datos siguen en el formulario.</p>
          <button type="submit" className="link-u">
            Reintentar
          </button>
        </div>
      )}
    </form>
  )
}

export default function Contact() {
  return (
    <section id="contacto" className="tone-block contact pad-y" data-tone="dark" data-bg="900" aria-labelledby="contact-title">
      <div className="contact__glow" aria-hidden="true" />
      <div className="shell grid-12">
        <div className="contact__intro">
          <SectionIndex num="07" label="Contacto" />
          <MaskLines id="contact-title" className="display contact__title" segments={["Iniciemos una", { em: "conversación." }]} />
          <p className="prose contact__lead" data-reveal="block">
            Cuéntanos quién eres, tu institución y la pregunta que te gustaría explorar. Recibir un mensaje no implica la
            apertura de una colaboración.
          </p>
          <div id="form-notice" className="contact__notice" data-reveal="block">
            <p className="contact__warning">
              <strong>No envíes datos clínicos ni información de pacientes</strong> por este medio.
            </p>
            <p className="contact__privacy">
              Privacidad: los datos de este formulario se usan únicamente para responder tu mensaje.
            </p>
          </div>
        </div>
        <div className="contact__form" data-reveal="block" style={{ "--delay": "120ms" } as React.CSSProperties}>
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
