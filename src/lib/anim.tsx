import { type CSSProperties, type ElementType, Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react"
import { motionEnabled } from "./motion"

/**
 * Entrance variants (CSS in src/styles/anim.css). Each element declares one with data-anim and runs it
 * when its screen gets `.anim-in`. Hidden start states only exist under html.motion-ready, so text is
 * visible without JS and with prefers-reduced-motion.
 */
export const ANIM = {
  /** Lines slide in from ~30vw to the right; each following line 120 ms later. */
  slideFromRight: "slide-from-right",
  /** Words rise 0.4em from blur to sharp, 40 ms stagger. */
  wordsBlurUp: "words-blur-up",
  /** Card frame wipes up (clip-path) and its caption fades, 90 ms stagger via --i. */
  cascadeReveal: "cascade-reveal",
  /** Letters fade up, 15 ms stagger. */
  lettersUp: "letters-up",
  /** Clip-path reveal from left to right. */
  clipRevealX: "clip-reveal-x",
  /** Clip-path reveal from right to left. */
  clipRevealXReverse: "clip-reveal-x-rtl",
  /** Scale 1.04 → 1 with fade. */
  scaleIn: "scale-in",
  /** Plain fade (use --delay). */
  fadeIn: "fade-in",
  /** Fade up 12px (use --i for 60 ms stagger, --delay for an offset). */
  fadeUp: "fade-up",
} as const

export type AnimName = (typeof ANIM)[keyof typeof ANIM]

export const animStyle = (vars: { delay?: number; i?: number }) =>
  ({
    ...(vars.delay !== undefined ? { "--delay": `${vars.delay}ms` } : {}),
    ...(vars.i !== undefined ? { "--i": vars.i } : {}),
  }) as CSSProperties

export type Segment = string | { strong: string }

type SplitProps = {
  as?: ElementType
  id?: string
  className?: string
  segments: Segment[]
  /** words: one span per word · letters: one span per letter (inside unbreakable word spans) · lines: words tagged with their line index */
  split: "words" | "letters" | "lines"
  anim: AnimName
  delay?: number
}

type Word = { word: string; strong: boolean; key: string }

const toWords = (segments: Segment[]): Word[] =>
  segments.flatMap((seg, si) => {
    const strong = typeof seg !== "string"
    return (strong ? seg.strong : seg)
      .split(/\s+/)
      .filter(Boolean)
      .map((word, wi) => ({ word, strong, key: `${si}-${wi}` }))
  })

/** Plain inline words (no inline-blocks), so find-in-page and screen readers see continuous text. */
function InlineWords({ words }: { words: Word[] }) {
  return (
    <>
      {words.map(({ word, strong, key }, n) => (
        <Fragment key={key}>
          {strong ? <span className="split__s">{word}</span> : word}
          {n < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  )
}

/**
 * Lines mode: the real text stays in normal flow (continuous, so Ctrl+F finds and highlights phrases and
 * screen readers read it). Once measured, it turns transparent and an aria-hidden layer draws the same
 * lines as blocks that can animate with --line. Without JS the layer never appears.
 */
function SplitLines({ Tag, id, className, anim, delay, words }: { Tag: ElementType; id?: string; className?: string; anim: AnimName; delay?: number; words: Word[] }) {
  const ref = useRef<HTMLElement>(null)
  const [lines, setLines] = useState<number[][] | null>(null)

  useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const spans = root.querySelectorAll<HTMLElement>(".split__flow > .split__mw")
      const next: number[][] = []
      let lastTop = Number.NEGATIVE_INFINITY
      spans.forEach((s, i) => {
        if (s.offsetTop > lastTop + 4) {
          next.push([])
          lastTop = s.offsetTop
        }
        next[next.length - 1].push(i)
      })
      setLines((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    return () => ro.disconnect()
  }, [words])

  return (
    <Tag
      ref={ref}
      id={id}
      className={`${className ?? ""} split-lines${lines ? " is-split" : ""}`}
      data-anim={anim}
      style={delay !== undefined ? animStyle({ delay }) : undefined}
    >
      <span className="split__flow">
        {words.map(({ word, strong, key }, n) => (
          <Fragment key={key}>
            <span className={`split__mw${strong ? " split__s" : ""}`}>{word}</span>
            {n < words.length - 1 ? " " : null}
          </Fragment>
        ))}
      </span>
      {lines && (
        <span className="split__lines" aria-hidden="true">
          {lines.map((idx, li) => (
            <span key={li} className="split__l" style={{ "--line": li } as CSSProperties}>
              <InlineWords words={idx.map((i) => words[i])} />
            </span>
          ))}
        </span>
      )}
    </Tag>
  )
}

/**
 * Text split into animatable fragments. Lines mode keeps real, findable text per line; words and letters
 * modes use inline-block fragments (aria-hidden) plus an sr-only copy of the full text.
 */
export function SplitText({ as: Tag = "p", id, className, segments, split, anim, delay }: SplitProps) {
  const words = toWords(segments)
  if (split === "lines") return <SplitLines Tag={Tag} id={id} className={className} anim={anim} delay={delay} words={words} />

  const plain = words.map((w) => w.word).join(" ")
  let charIndex = 0
  const pieces: ReactNode[] = words.map(({ word, strong, key }, n) => (
    <Fragment key={key}>
      <span className={`split__w${strong ? " is-strong" : ""}`} style={{ "--i": n } as CSSProperties}>
        {split === "letters"
          ? [...word].map((ch, ci) => (
              <span key={ci} className="split__c" style={{ "--i": charIndex++ } as CSSProperties}>
                {ch}
              </span>
            ))
          : word}
      </span>
      {n < words.length - 1 ? " " : null}
    </Fragment>
  ))

  return (
    <Tag id={id} className={className} data-anim={anim} style={delay !== undefined ? animStyle({ delay }) : undefined}>
      <span className="sr-only">{plain}</span>
      <span className="split" aria-hidden="true">
        {pieces}
      </span>
    </Tag>
  )
}

const IN_RATIO = 0.6

/**
 * Adds `.anim-in` to a screen once at least 60% of it (or 60% of the viewport, for screens taller
 * than the window) is visible. Screens with data-anim-repeat lose it when they leave, so they replay.
 */
export function useScreenAnimations() {
  useEffect(() => {
    const screens = document.querySelectorAll<HTMLElement>("main .screen")
    if (!motionEnabled()) {
      screens.forEach((s) => s.classList.add("anim-in"))
      return
    }
    const thresholds = Array.from({ length: 21 }, (_, i) => i / 20)
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          const visible = entry.intersectionRatio >= IN_RATIO || entry.intersectionRect.height >= window.innerHeight * IN_RATIO
          if (visible) el.classList.add("anim-in")
          else if (el.hasAttribute("data-anim-repeat") && !entry.isIntersecting) el.classList.remove("anim-in")
        }
      },
      { threshold: thresholds },
    )
    screens.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])
}
