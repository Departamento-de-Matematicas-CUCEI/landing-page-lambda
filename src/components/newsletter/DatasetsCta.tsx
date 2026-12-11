import { DATASETS_URL } from "@/config"

/** "Bases de datos generales" (no se muestra mientras DATASETS_URL esté vacío). */
export default function DatasetsCta() {
  if (!DATASETS_URL) return null
  return (
    <div className="nl__datasets">
      <a className="btn" href={DATASETS_URL} target="_blank" rel="noopener noreferrer">
        Bases de datos generales
        <span className="btn__arrow" aria-hidden="true">
          →
        </span>
        <span className="sr-only">, se abre en una pestaña nueva</span>
      </a>
    </div>
  )
}
