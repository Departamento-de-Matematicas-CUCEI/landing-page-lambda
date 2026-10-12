import { type CSSProperties, type ElementType, Fragment, useLayoutEffect, useRef } from "react"

export type Segment = string | { em: string }

type Props = {
  as?: ElementType
  segments: Segment[]
  className?: string
  id?: string
  delay?: number
  reveal?: boolean
}

/** Headline revealed line by line through an overflow mask; line indices are measured after layout. */
export default function MaskLines({ as: Tag = "h2", segments, className, id, delay = 0, reveal = true }: Props) {
  const ref = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const assign = () => {
      const words = root.querySelectorAll<HTMLElement>(".ml__w")
      let line = -1
      let lastTop = Number.NEGATIVE_INFINITY
      words.forEach((w) => {
        const top = w.offsetTop
        if (top > lastTop + 4) {
          line += 1
          lastTop = top
        }
        w.style.setProperty("--line", String(line))
      })
    }
    assign()
    const ro = new ResizeObserver(assign)
    ro.observe(root)
    return () => ro.disconnect()
  }, [])

  const words = segments.flatMap((seg, si) => {
    const text = typeof seg === "string" ? seg : seg.em
    const em = typeof seg !== "string"
    return text
      .split(/\s+/)
      .filter(Boolean)
      .map((word, wi) => ({ word, em, key: `${si}-${wi}` }))
  })

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      data-reveal={reveal ? "lines" : undefined}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {words.map(({ word, em, key }, i) => (
        <Fragment key={key}>
          <span className="ml__w">
            <span className="ml__i">{em ? <em>{word}</em> : word}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  )
}
