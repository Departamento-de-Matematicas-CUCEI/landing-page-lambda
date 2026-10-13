import { type MotionValue, useMotionValueEvent } from "motion/react"
import { useEffect, useRef, useState } from "react"

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_QUERY).matches
}

export function motionEnabled() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("motion-ready")
}

/** Hydration-safe: false on the server and on the first client render, then the real value. */
export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener("change", onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [query])
  return matches
}

/** Hydration-safe flag for scroll-linked and drawn motion; false until mounted. */
export function useMotionEnabled() {
  const reduced = useMediaQuery(REDUCED_QUERY)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted && !reduced && motionEnabled()
}

/** Adds `.is-in` once to every `[data-reveal]` element when it enters the viewport. */
export function useRevealObserver() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]")
    if (!motionEnabled() || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("is-in"))
      return
    }
    // The hero runs its own timed sequence on load, independent of scroll position.
    document.querySelectorAll<HTMLElement>('[data-reveal="hero"], [data-reveal="hero"] [data-reveal]').forEach((el) => el.classList.add("is-in"))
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

/** Writes a MotionValue straight to an element's style, avoiding motion's component bundle. */
export function useBindStyle<T, E extends HTMLElement = HTMLElement>(mv: MotionValue<T>, apply: (el: E, v: T) => void) {
  const ref = useRef<E>(null)
  const applyRef = useRef(apply)
  applyRef.current = apply
  useMotionValueEvent(mv, "change", (v) => {
    if (ref.current) applyRef.current(ref.current, v)
  })
  useEffect(() => {
    if (ref.current) applyRef.current(ref.current, mv.get())
  }, [mv])
  return ref
}

const SNAP_QUERY = "(min-width: 1024px) and (min-height: 700px)"

/** Enables proximity scroll-snap on large viewports while every section (except `data-free` ones) fits the window. */
export function useSnapWhenFits() {
  useEffect(() => {
    const root = document.documentElement
    const mql = window.matchMedia(SNAP_QUERY)
    let frame = 0
    const check = () => {
      frame = 0
      const sections = document.querySelectorAll<HTMLElement>("main > section:not([data-free])")
      const fits = [...sections].every((s) => s.offsetHeight <= window.innerHeight + 1)
      root.classList.toggle("snap", mql.matches && fits)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    check()
    const ro = new ResizeObserver(schedule)
    const main = document.querySelector("main")
    if (main) ro.observe(main)
    window.addEventListener("resize", schedule)
    mql.addEventListener("change", schedule)
    document.fonts?.ready.then(schedule)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener("resize", schedule)
      mql.removeEventListener("change", schedule)
      root.classList.remove("snap")
    }
  }, [])
}
