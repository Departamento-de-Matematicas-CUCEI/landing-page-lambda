import { type CSSProperties, useEffect, useId, useState } from "react"
import { motionEnabled } from "@/lib/motion"

const SRC = "/images/branding/lambda-symbol.png"

// Hand-traced centerlines over the official 1254×1254 PNG. They only drive the masks;
// every visible pixel comes from the PNG itself.
const LAMBDA_STROKES = [
  { d: "M 362 248 C 372 196, 420 170, 478 168 L 536 170 C 588 178, 616 220, 640 280 L 722 498 L 806 712 C 846 816, 892 920, 952 962 C 1004 994, 1058 952, 1076 884", w: 136, delay: 200, dur: 650 },
  { d: "M 632 420 L 404 904 C 388 948, 352 984, 290 994", w: 92, delay: 760, dur: 420 },
  { d: "M 430 920 C 432 968, 452 990, 482 996", w: 66, delay: 1020, dur: 180 },
]
const ORBIT = {
  d: "M 290 776 C 236 820, 204 868, 214 908 C 226 950, 296 954, 372 938 C 520 904, 700 800, 840 676 C 930 594, 984 500, 986 432 C 984 380, 920 362, 860 362 L 778 368",
  w: 52,
  delay: 1000,
  dur: 800,
}
const TOTAL_MS = 1900

const strokeStyle = (delay: number, dur: number) => ({ "--d": `${delay}ms`, "--t": `${dur}ms` }) as CSSProperties

export default function LogoReveal({ className = "" }: { className?: string }) {
  // Server and first client render share the masked markup; without .motion-ready a full
  // white rect keeps the whole logo visible, so no-JS and reduced-motion users see it intact.
  const [masked, setMasked] = useState(true)
  const uid = useId().replace(/:/g, "")

  useEffect(() => {
    if (!motionEnabled()) {
      setMasked(false)
      return
    }
    const t = window.setTimeout(() => setMasked(false), TOTAL_MS + 150)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <svg className={`logo-reveal ${className}`} viewBox="160 120 960 920" role="img" aria-label="Símbolo de LAMBDA">
      {masked ? (
        <>
          <defs>
            <mask id={`${uid}-l`} maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
              <rect width="1254" height="1254" fill="black" />
              <g fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
                {LAMBDA_STROKES.map((s) => (
                  <path key={s.d} className="logo-reveal__stroke" d={s.d} pathLength={1} strokeWidth={s.w} style={strokeStyle(s.delay, s.dur)} />
                ))}
              </g>
              <path d={ORBIT.d} fill="none" stroke="black" strokeWidth={ORBIT.w} strokeLinecap="round" />
              <rect className="logo-reveal__full" width="1254" height="1254" fill="white" />
            </mask>
            <mask id={`${uid}-o`} maskUnits="userSpaceOnUse" x="0" y="0" width="1254" height="1254">
              <rect width="1254" height="1254" fill="black" />
              <path
                className="logo-reveal__stroke"
                d={ORBIT.d}
                pathLength={1}
                fill="none"
                stroke="white"
                strokeWidth={ORBIT.w}
                strokeLinecap="round"
                style={strokeStyle(ORBIT.delay, ORBIT.dur)}
              />
            </mask>
          </defs>
          <image href={SRC} width="1254" height="1254" mask={`url(#${uid}-l)`} />
          <image className="logo-reveal__orbit" href={SRC} width="1254" height="1254" mask={`url(#${uid}-o)`} />
        </>
      ) : (
        <image href={SRC} width="1254" height="1254" />
      )}
    </svg>
  )
}
