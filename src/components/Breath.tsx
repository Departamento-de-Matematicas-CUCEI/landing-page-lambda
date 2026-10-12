import type { CSSProperties } from "react"

type Shade = "950" | "900" | "800" | "300" | "200" | "100"

type Props = {
  from: Shade
  to: Shade
  short?: boolean
  curve?: "s" | "arc" | "none"
  accent?: boolean
}

/** Text-free transition zone between two section tones; hosts an optional continuity curve. */
export default function Breath({ from, to, short = false, curve = "s", accent = false }: Props) {
  const style = {
    "--from": `var(--color-navy-${from})`,
    "--to": `var(--color-navy-${to})`,
  } as CSSProperties

  return (
    <div
      className={`breath${short ? " breath--short" : ""}`}
      data-from={from}
      data-to={to}
      style={style}
      aria-hidden="true"
    >
      {curve !== "none" && (
        <svg className="breath__curve" viewBox="0 0 1440 260" preserveAspectRatio="xMidYMid slice" data-reveal="draw">
          {curve === "s" ? (
            <path
              className={`draw${accent ? " is-accent" : ""}`}
              pathLength={1}
              d="M 860 -4 C 860 110, 580 150, 580 264"
            />
          ) : (
            <path className={`draw${accent ? " is-accent" : ""}`} pathLength={1} d="M 420 -4 C 470 180, 970 80, 1020 264" />
          )}
        </svg>
      )}
    </div>
  )
}
