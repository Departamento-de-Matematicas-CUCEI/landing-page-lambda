import { type ChangeEvent, type FormEvent, type ReactNode, useEffect, useRef, useState } from "react"
import { ANIM, animStyle } from "@/lib/anim"
import { CONTACT_REASONS } from "@/data/content"
import {
  CONTACT_ENDPOINT,
  type ContactFields,
  type FieldErrors,
  LIMITS,
  MIN_FILL_MS,
  REASON_EVENT,
  REASON_PARAM,
  sendContact,
  validate,
} from "@/lib/contact"

const reasonLabel = (key: string | null) => CONTACT_REASONS.find((r) => r.key === key)?.label
const DATASET_LABEL = reasonLabel("datos")
const DATASET_HINT = "Describe qué datos necesitas, para qué proyecto y tu institución."

type Status = "idle" | "invalid" | "sending" | "success" | "error"

const EMPTY: ContactFields = { name: "", email: "", institution: "", reason: "", message: "", website: "" }
const ORDER: (keyof ContactFields)[] = ["name", "email", "reason", "message"]

function Field({
  id,
  label,
  required,
  error,
  hint,
  extraHint,
  index,
  children,
}: {
  index: number
  id: string
  label: string
  required: boolean
  error?: string
  hint?: string
  /** Context-dependent help, shown even when there is an error. */
  extraHint?: { id: string; text: string }
  children: React.ReactNode
}) {
  return (
    <div className={`field${error ? " has-error" : ""}`} data-anim={ANIM.fadeUp} style={animStyle({ i: index, delay: 300 })}>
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
      {extraHint && (
        <p id={extraHint.id} className="field__hint field__hint--reason">
          {extraHint.text}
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

  // Preselect the reason from ?motivo=… (direct links) or from in-page links such as Publicaciones.
  useEffect(() => {
    const apply = (key: string | null) => {
      const label = reasonLabel(key)
      if (label) setFields((f) => ({ ...f, reason: label }))
    }
    apply(new URLSearchParams(window.location.search).get(REASON_PARAM))
    const onReason = (e: Event) => apply((e as CustomEvent<string>).detail)
    window.addEventListener(REASON_EVENT, onReason)
    return () => window.removeEventListener(REASON_EVENT, onReason)
  }, [])

  const update = (key: keyof ContactFields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.value
    setFields((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }))
  }

  const wantsDataset = fields.reason === DATASET_LABEL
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
      console.warn("Formulario de contacto sin configurar: define VITE_CONTACT_ENDPOINT (ver .env.example).")
      setStatus("error")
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
        <p className="prose">Recibimos tu mensaje y te enviamos una confirmación a tu correo; si no la ves, revisa también la carpeta de spam. Te responderemos a ese mismo correo.</p>
        <button
          type="button"
          className="btn btn--ghost"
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
      <div className="contact-form__grid">
        <Field index={1} id="name" label="Nombre completo" required error={errors.name}>
          <input id="name" name="name" type="text" autoComplete="name" maxLength={LIMITS.name} required aria-required="true"
            aria-invalid={errors.name ? true : undefined} aria-describedby={describedBy("name")} value={fields.name} onChange={update("name")} />
        </Field>
        <Field index={2} id="email" label="Correo electrónico" required error={errors.email}>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={LIMITS.email} required aria-required="true"
            aria-invalid={errors.email ? true : undefined} aria-describedby={describedBy("email")} value={fields.email} onChange={update("email")} />
        </Field>
        <div className="contact-form__wide">
          <Field index={3} id="institution" label="Institución u hospital" required={false}>
            <input id="institution" name="institution" type="text" autoComplete="organization" maxLength={LIMITS.institution}
              value={fields.institution} onChange={update("institution")} />
          </Field>
        </div>
        <div className="contact-form__wide">
          <Field index={4} id="reason" label="Motivo" required error={errors.reason}>
            <select id="reason" name="reason" required aria-required="true" aria-invalid={errors.reason ? true : undefined}
              aria-describedby={describedBy("reason")} value={fields.reason} onChange={update("reason")}>
              <option value="">Selecciona una opción</option>
              {CONTACT_REASONS.map((r) => (
                <option key={r.key} value={r.label}>
                  {r.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="contact-form__wide">
          <Field index={5} id="message" label="Mensaje" required error={errors.message} hint="Mínimo 20 caracteres, sin datos que identifiquen a pacientes." extraHint={wantsDataset ? { id: "message-reason-hint", text: DATASET_HINT } : undefined}>
            <textarea id="message" name="message" rows={4} maxLength={LIMITS.message} required aria-required="true"
              aria-invalid={errors.message ? true : undefined} aria-describedby={[describedBy("message", true), wantsDataset ? "message-reason-hint" : undefined].filter(Boolean).join(" ") || undefined} value={fields.message} onChange={update("message")} />
          </Field>
        </div>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Sitio web</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={fields.website} onChange={update("website")} />
        </div>
      </div>

      <div className="contact-form__foot" data-anim={ANIM.fadeUp} style={animStyle({ i: 6, delay: 300 })}>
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
        </div>
      </div>

      {status === "error" && (
        <div ref={errorRef} tabIndex={-1} className="form-error" role="alert">
          <p>No pudimos enviar tu mensaje, intenta más tarde. Tus datos siguen en el formulario.</p>
          <button type="submit" className="btn btn--ghost">
            Reintentar
          </button>
        </div>
      )}
    </form>
  )
}

export default function Contact({ media }: { media?: ReactNode }) {
  return (
    <section id="contacto" className="tone-block screen contact" data-tone="dark" data-bg="950" aria-labelledby="contact-title">
      {media && (
        <div className="bg-media contact__media" aria-hidden="true">
          {media}
        </div>
      )}
      <div className="shell grid-12">
        <div className="contact__intro">
          <h2 id="contact-title" className="display contact__title" data-anim={ANIM.clipRevealXReverse}>
            ¿Tienes un caso o una pregunta <em>para el laboratorio?</em>
          </h2>
          <p className="prose contact__lead" data-anim={ANIM.fadeIn} style={animStyle({ delay: 500 })}>
            El laboratorio analiza problemas clínicos y biomédicos con modelos matemáticos y análisis de datos, en
            colaboración con profesionales de la salud. También puedes solicitar publicaciones o información sobre su
            trabajo.
          </p>
          <div className="contact__topic" data-anim={ANIM.fadeIn} style={animStyle({ delay: 600 })}>
            <h3 className="contact__topic-title">¿Te interesa una nueva línea de investigación?</h3>
            <p className="prose contact__topic-text">
              Si deseas proponer una línea de investigación o recibir información sobre alguna, puedes indicarlo a través
              de nuestro formulario de contacto.
            </p>
          </div>
          <ul id="form-notice" className="contact__notice" data-anim={ANIM.fadeIn} style={animStyle({ delay: 700 })}>
            <li>El laboratorio no brinda atención médica. Si eres paciente, acude a tu servicio de salud.</li>
            <li>
              No incluyas nombres, expedientes ni datos que identifiquen a pacientes. Todo trabajo con datos clínicos
              requiere aprobación previa de un comité de bioética.
            </li>
            <li className="contact__privacy">Los datos de este formulario se usan únicamente para responder tu mensaje.</li>
          </ul>
        </div>
        <div className="contact__form">
          <ContactForm />
        </div>
      </div>
    </section>
  )
}
