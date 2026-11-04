import { NAV } from "@/data/content"
import { useSectionHref } from "@/lib/nav"

export default function Footer() {
  const sectionHref = useSectionHref()
  return (
    <footer className="tone-block footer" data-tone="dark" data-bg="950">
      <div className="shell">
        <div className="grid-12 footer__top">
          <div className="footer__id">
            <p className="footer__lockup">
              <img className="footer__symbol" src="/images/branding/lambda-symbol.png" alt="" width={72} height={72} />
              <img className="footer__wm" src="/images/branding/lambda-wordmark-light.png" alt="LAMBDA" width={753} height={96} />
            </p>
            <p className="footer__name">Laboratory for Applied Mathematics, Biomedicine, Dynamics and Analytics</p>
            <p className="footer__name-es">Laboratorio de Matemática Aplicada, Biomedicina, Dinámica y Analítica</p>
            <p className="footer__address">
              Departamento de Matemáticas · CUCEI · Universidad de Guadalajara · Guadalajara, Jalisco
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
          <img
            className="footer__udg"
            src="/images/branding/udg-cucei-lockup-960.png"
            alt="Universidad de Guadalajara · CUCEI"
            width={960}
            height={175}
            loading="lazy"
          />
          <p className="label">© 2026 LAMBDA</p>
        </div>
      </div>
    </footer>
  )
}
