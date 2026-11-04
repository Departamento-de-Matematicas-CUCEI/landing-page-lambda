import type { CSSProperties } from "react"
import { ART } from "./geometry"
import type { ArtKind } from "@/data/content"

type Props = { kind: ArtKind; active?: boolean; className?: string }

/** Decorative illustration; `active` triggers the stroke drawing. */
export default function ResearchArt({ kind, active = true, className = "" }: Props) {
  const g = ART[kind]
  const step = Math.max(4, Math.floor(500 / Math.max(1, g.muted.length)))
  return (
    <svg
      className={`art${active ? " is-active" : ""} ${className}`}
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
    >
      {g.faint?.map((d, i) => (
        <path key={`f${i}`} className="art__faint draw-fade" d={d} />
      ))}
      {g.field?.map((s, i) => (
        <path key={`s${i}`} className="art__field draw-fade" d={s.d} style={{ "--d": `${s.col * 70}ms` } as CSSProperties} />
      ))}
      {g.traj?.map((d, i) => (
        <path key={`t${i}`} className="art__traj draw" d={d} pathLength={1} style={{ "--d": `${450 + i * 300}ms` } as CSSProperties} />
      ))}
      {g.muted.map((d, i) => (
        <path key={`m${i}`} className="art__muted draw" d={d} pathLength={1} style={{ "--d": `${i * step}ms` } as CSSProperties} />
      ))}
      {g.dots?.map((p, i) => (
        <circle
          key={`c${i}`}
          className={`art__dot draw-fade${p.hollow ? " is-hollow" : ""}`}
          cx={p.x}
          cy={p.y}
          r={p.r}
          style={{ "--d": `${300 + (i % 20) * 25}ms` } as CSSProperties}
        />
      ))}
      <path className="art__accent draw" d={g.accent} pathLength={1} style={{ "--d": `${g.traj ? 450 + g.traj.length * 300 : 450}ms` } as CSSProperties} />
    </svg>
  )
}
