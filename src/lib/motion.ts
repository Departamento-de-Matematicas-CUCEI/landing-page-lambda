import { useEffect, useState } from "react"

export const EASE_OUT = [0.22, 1, 0.36, 1] as const
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const
export const DUR = { s: 0.2, m: 0.4, l: 0.7, xl: 1.2 } as const

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_QUERY).matches
}

export function motionEnabled() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("motion-ready")
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [query])
  return matches
}

export function useMotionEnabled() {
  const reduced = useMediaQuery(REDUCED_QUERY)
  return !reduced && motionEnabled()
}

/** Adds `.is-in` once to every `[data-reveal]` element when it enters the viewport. */
export function useRevealObserver() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]")
    if (!motionEnabled() || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.classList.add("is-in")
          io.unobserve(entry.target)
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    )
    targets.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}
