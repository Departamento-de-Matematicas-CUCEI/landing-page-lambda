import { NAV } from "@/data/content"
import { useSectionHref } from "@/lib/nav"

/**
 * Institutional strip: four independent logos, in this order. All white on transparency, made with
 * scripts/make-logo-white.py (UdeG and CUCEI are taken out of udg-cucei-lockup.png, HC and CUCS from
 * docs/branding/originales/). Display heights are set per logo in closing.css (.partners__logo--<key>).
 */
const PARTNERS = [
  { key: "udg", alt: "Universidad de Guadalajara", width: 622, height: 192 },
  { key: "cucei", alt: "Centro Universitario de Ciencias Exactas e Ingenierías (CUCEI)", width: 504, height: 192 },
  { key: "hospital-civil", alt: "Hospital Civil de Guadalajara", width: 142, height: 192 },
  { key: "cucs", alt: "Centro Universitario de Ciencias de la Salud (CUCS)", width: 135, height: 192 },
] as const

/** Four identical groups: the strip moves exactly one group per cycle (CSS only). Copies are decorative. */
const GROUPS = 4

function PartnerGroup({ copy }: { copy: boolean }) {
  return (
    <ul className="partners__group" aria-label={copy ? undefined : "Instituciones vinculadas"} aria-hidden={copy || undefined}>
      {PARTNERS.map((p) => (
        <li key={p.key} className="partners__item">
          <picture>
            <source type="image/webp" srcSet={`/images/branding/${p.key}-blanco.webp`} />
            <img
              className={`partners__logo partners__logo--${p.key}`}
              src={`/images/branding/${p.key}-blanco.png`}
              alt={copy ? "" : p.alt}
              width={p.width}
              height={p.height}
              loading="lazy"
              decoding="async"
            />
          </picture>
        </li>
      ))}
    </ul>
  )
}

export default function Footer() {
  const sectionHref = useSectionHref()
  return (
    <footer className="tone-block footer" data-tone="dark" data-bg="950">
      <div className="shell">
        {/* Level 1: institutional strip, a band of its own across the top of the footer. */}
        <div className="footer__partners">
          <div className="partners">
            <div className="partners__track">
              {Array.from({ length: GROUPS }, (_, i) => (
                <PartnerGroup key={i} copy={i > 0} />
              ))}
            </div>
          </div>
        </div>
        {/* Level 2: the lab's identity and navigation. */}
        <div className="grid-12 footer__top">
          <div className="footer__id">
            <p className="footer__lockup">
              <img className="footer__symbol" src="/images/branding/lambda-symbol.png" alt="" width={72} height={72} />
              <img className="footer__wm" src="/images/branding/lambda-wordmark-light.png" alt="LAMBDA" width={753} height={96} />
            </p>
            <p className="footer__name" lang="en">Laboratory for Applied Mathematics, Biomedicine, Dynamics and Analytics</p>
            <p className="footer__name-es">
              Laboratorio de Matemática Aplicada, Biomedicina, <span className="footer__nobreak">Dinámica</span> y Analítica
            </p>
            <p className="footer__address">
              Departamento de Matemáticas · CUCEI · <span className="footer__keep">Universidad de Guadalajara</span> ·
              Guadalajara, Jalisco
            </p>
          </div>
          <nav className="footer__nav" aria-label="Pie de página">
            <ul>
              {NAV.map(({ label, href }) => (
                <li key={href}>
                  <a href={sectionHref(href)}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer__bottom">
          <p className="label footer__copy">© 2026 LAMBDA</p>
        </div>
      </div>
    </footer>
  )
}
