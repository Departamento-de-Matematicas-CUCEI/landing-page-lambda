import type { MouseEvent } from "react"
import { DATASETS_URL } from "@/config"
import { goToContactWithReason, REASON_PARAM } from "@/lib/contact"

const REQUEST_KEY = "datos"

/** "Bases de datos generales" (deshabilitado mientras DATASETS_URL esté vacío) y la solicitud de una base específica. */
export default function DatasetsCta() {
  const onRequest = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    goToContactWithReason(REQUEST_KEY)
  }
  return (
    <div className="nl__datasets">
      {DATASETS_URL ? (
        <a className="btn" href={DATASETS_URL} target="_blank" rel="noopener noreferrer">
          Bases de datos generales
          <span className="btn__arrow" aria-hidden="true">
            →
          </span>
          <span className="sr-only">, se abre en una pestaña nueva</span>
        </a>
      ) : (
        <button type="button" className="btn btn--disabled" aria-disabled="true" onClick={(e) => e.preventDefault()}>
          Bases de datos generales
          <span className="btn__soon">Próximamente</span>
        </button>
      )}
      <p className="nl__ask">
        ¿Necesitas una base de datos específica?{" "}
        <a className="text-link" href={`/?${REASON_PARAM}=${REQUEST_KEY}#contacto`} onClick={onRequest}>
          Solicítala
        </a>
      </p>
    </div>
  )
}
