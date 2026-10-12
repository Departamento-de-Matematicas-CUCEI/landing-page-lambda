import { type MotionValue, useScroll, useTransform } from "motion/react"
import { Fragment, useRef } from "react"
import type { Segment } from "./MaskLines"
import { useBindStyle, useMotionEnabled } from "@/lib/motion"

function Word({ progress, range, children }: { progress: MotionValue<number>; range: [number, number]; children: React.ReactNode }) {
  const opacity = useTransform(progress, range, [0.35, 1])
  const ref = useBindStyle<number, HTMLSpanElement>(opacity, (el, v) => {
    el.style.opacity = String(v)
  })
  return <span ref={ref}>{children}</span>
}

/** Paragraph whose words brighten from 0.35 to 1 as it scrolls through the viewport. */
export default function ScrollWords({ segments, className }: { segments: Segment[]; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const animated = useMotionEnabled()
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] })

  const words = segments.flatMap((seg, si) => {
    const text = typeof seg === "string" ? seg : seg.em
    return text
      .split(/\s+/)
      .filter(Boolean)
      .map((word, wi) => ({ word, em: typeof seg !== "string", key: `${si}-${wi}` }))
  })

  return (
    <p ref={ref} className={className}>
      {words.map(({ word, em, key }, i) => {
        const content = em ? <em>{word}</em> : word
        const start = i / words.length
        return (
          <Fragment key={key}>
            {animated ? (
              <Word progress={scrollYProgress} range={[start, Math.min(1, start + 2 / words.length)]}>
                {content}
              </Word>
            ) : (
              content
            )}
            {i < words.length - 1 ? " " : null}
          </Fragment>
        )
      })}
    </p>
  )
}
