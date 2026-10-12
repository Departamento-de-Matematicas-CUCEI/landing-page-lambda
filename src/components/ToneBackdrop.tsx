import { useScroll, useTransform } from "motion/react"
import { useEffect, useRef, useState } from "react"
import { useBindStyle, useMotionEnabled } from "@/lib/motion"

type Zone = { el: HTMLElement; to: string; toDark: boolean }
type Chain = { first: string; firstDark: boolean; zones: Zone[] }

const DARK = new Set(["950", "900", "800"])
const color = (shade: string) => `var(--color-navy-${shade})`

function Layer({ zone }: { zone: Zone }) {
  const target = useRef(zone.el)
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] })
  const opacity = useTransform(scrollYProgress, [0.08, 0.92], [0, 1])
  const ref = useBindStyle<number, HTMLDivElement>(opacity, (el, v) => {
    el.style.opacity = String(v)
  })
  return (
    <div
      ref={ref}
      className="tone-backdrop__layer"
      data-dark={zone.toDark ? "" : undefined}
      style={{ backgroundColor: color(zone.to), opacity: 0 }}
    />
  )
}

/**
 * Fixed color layers behind the page. Each breath zone owns one layer whose opacity
 * crossfades while the zone crosses the viewport; sections paint their own solid tone,
 * so text never sits on an intermediate color.
 */
export default function ToneBackdrop() {
  const enabled = useMotionEnabled()
  const [chain, setChain] = useState<Chain | null>(null)

  useEffect(() => {
    const root = document.documentElement
    if (!enabled) {
      root.classList.remove("has-backdrop")
      setChain(null)
      return
    }
    const zones = [...document.querySelectorAll<HTMLElement>(".breath[data-from][data-to]")]
    if (!zones.length) return
    const first = zones[0].dataset.from!
    setChain({
      first,
      firstDark: DARK.has(first),
      zones: zones.map((el) => ({ el, to: el.dataset.to!, toDark: DARK.has(el.dataset.to!) })),
    })
    root.classList.add("has-backdrop")
    return () => root.classList.remove("has-backdrop")
  }, [enabled])

  if (!chain) return null
  return (
    <div className="tone-backdrop" aria-hidden="true">
      <div
        className="tone-backdrop__layer"
        data-dark={chain.firstDark ? "" : undefined}
        style={{ backgroundColor: color(chain.first) }}
      />
      {chain.zones.map((zone, i) => (
        <Layer key={i} zone={zone} />
      ))}
    </div>
  )
}
