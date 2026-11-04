import { type KeyboardEvent, useEffect, useRef, useState } from "react"
import { NAV } from "@/data/content"
import { useLocation } from "react-router"
import { isHomePath, useSectionHref } from "@/lib/nav"

type ToneState = { tone: string; bg: string }

function useHeaderTone(headerH: number, pathname: string) {
  // Pages other than the landing are light; this also keeps the prerendered header legible without JS.
  const [state, setState] = useState<ToneState>(isHomePath(pathname) ? { tone: "dark", bg: "950" } : { tone: "light", bg: "100" })
  useEffect(() => {
    let io: IntersectionObserver | null = null
    const setup = () => {
      io?.disconnect()
      const probe = Math.round(headerH / 2)
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const el = entry.target as HTMLElement
            setState({ tone: el.dataset.tone ?? "dark", bg: el.dataset.bg ?? "950" })
          }
        },
        { rootMargin: `-${probe}px 0px -${window.innerHeight - probe - 1}px 0px` },
      )
      document.querySelectorAll<HTMLElement>(".tone-block[data-tone]").forEach((el) => io!.observe(el))
    }
    setup()
    window.addEventListener("resize", setup)
    return () => {
      window.removeEventListener("resize", setup)
      io?.disconnect()
    }
  }, [headerH, pathname])
  return state
}

function useActiveSection(pathname: string) {
  const [active, setActive] = useState<string | null>(null)
  const home = isHomePath(pathname)
  useEffect(() => {
    if (!home) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.45
      let current: string | null = null
      for (const { href } of NAV) {
        const el = document.querySelector(href)
        if (el && el.getBoundingClientRect().top <= line) current = href
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [home])
  if (!home) return pathname.startsWith("/newsletter") ? "#newsletter" : null
  return active
}

export default function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const { pathname } = useLocation()
  const sectionHref = useSectionHref()
  const { tone, bg } = useHeaderTone(64, pathname)
  const active = useActiveSection(pathname)
  const currentKind = isHomePath(pathname) ? "location" : "page"

  // A client-side navigation (e.g. from a newsletter card) closes the mobile menu.
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const outside = [document.getElementById("contenido"), document.querySelector("footer"), document.querySelector(".skip-link")]
    document.documentElement.classList.toggle("menu-open", open)
    outside.forEach((el) => el?.toggleAttribute("inert", open))
    if (open) headerRef.current?.querySelector<HTMLElement>(".menu-panel a")?.focus()
    const close = () => setOpen(false)
    const mql = window.matchMedia("(min-width: 1024px)")
    if (open) mql.addEventListener("change", close)
    return () => mql.removeEventListener("change", close)
  }, [open])

  const closeMenu = (restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) toggleRef.current?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!open) return
    if (event.key === "Escape") {
      event.preventDefault()
      closeMenu()
      return
    }
    if (event.key !== "Tab") return
    const focusables = [...headerRef.current!.querySelectorAll<HTMLElement>("a[href], button")].filter(
      (el) => el.offsetParent !== null,
    )
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <header
      ref={headerRef}
      className={`site-header${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}
      data-tone={open ? "dark" : tone}
      data-bg={open ? "950" : bg}
      onKeyDown={onKeyDown}
    >
      <div className="shell site-header__bar">
        <a className="brand" href={sectionHref("#inicio")} aria-label="LAMBDA, ir al inicio" onClick={() => closeMenu(false)}>
          <img className="brand__symbol" src="/images/branding/lambda-symbol.png" alt="" width={40} height={40} />
          <img className="brand__wm brand__wm--dark" src="/images/branding/lambda-wordmark.png" alt="" width={753} height={96} />
          <img className="brand__wm brand__wm--light" src="/images/branding/lambda-wordmark-light.png" alt="" width={753} height={96} />
        </a>

        <nav className="site-nav" aria-label="Principal">
          <ul>
            {NAV.map(({ label, href }) => (
              <li key={href}>
                <a href={sectionHref(href)} aria-current={active === href ? currentKind : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-panel"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="menu-toggle__label">{open ? "Cerrar" : "Menú"}</span>
          <span className="menu-toggle__icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <div id="menu-panel" className="menu-panel" hidden={!open}>
        <nav className="shell" aria-label="Menú móvil">
          <ol>
            {NAV.map(({ label, href }) => (
              <li key={href}>
                <a href={sectionHref(href)} onClick={() => closeMenu(false)} aria-current={active === href ? currentKind : undefined}>
                  <span className="menu-panel__link">{label}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className="label menu-panel__foot">Departamento de Matemáticas · CUCEI · Universidad de Guadalajara</p>
        </nav>
      </div>
    </header>
  )
}
