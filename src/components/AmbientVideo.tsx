import { useEffect, useRef, useState } from "react"

type Props = {
  /** Base name in /public/videos (expects .webm, .mp4, -720 variants and a .webp poster). */
  name: string
  /** Hero only: poster in the initial HTML and preload="metadata". Others arm themselves near the viewport. */
  eager?: boolean
  className?: string
}

type NetworkInformation = { saveData?: boolean; effectiveType?: string }

// Only the most visible ambient video plays; every other one stays paused.
const ratios = new Map<HTMLVideoElement, number>()
const PLAY_RATIO = 0.35

function syncPlayback() {
  let best: HTMLVideoElement | null = null
  let bestRatio = PLAY_RATIO
  for (const [video, ratio] of ratios) {
    if (ratio >= bestRatio) {
      best = video
      bestRatio = ratio
    }
  }
  for (const video of ratios.keys()) {
    if (video === best) {
      if (video.paused) video.play().catch(() => {})
    } else if (!video.paused) {
      video.pause()
    }
  }
}

function posterOnly() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection
  const slow = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")
  return reduced || Boolean(slow)
}

/** Decorative looping background video: muted, no audio, paused off-screen, poster-only when motion or data is limited. */
export default function AmbientVideo({ name, eager = false, className = "" }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [armed, setArmed] = useState(eager)
  const [playable, setPlayable] = useState(false)
  const base = `/videos/${name}`

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const canPlay = !posterOnly()
    if (!eager) setPlayable(canPlay)

    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setArmed(true)
          near.disconnect()
        }
      },
      { rootMargin: "0px" },
    )
    if (!eager) near.observe(video)
    if (!canPlay) return () => near.disconnect()

    const visible = new IntersectionObserver(
      ([entry]) => {
        ratios.set(video, entry.isIntersecting ? entry.intersectionRatio : 0)
        syncPlayback()
      },
      { threshold: [0, 0.2, 0.35, 0.5, 0.75, 1] },
    )
    // The hero only gets its sources after the page has loaded, so the initial load is just its poster.
    let timer = 0
    const start = () => {
      timer = window.setTimeout(() => {
        setPlayable(true)
        visible.observe(video)
      }, 600)
    }
    if (!eager) visible.observe(video)
    else if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("load", start)
      near.disconnect()
      visible.disconnect()
      ratios.delete(video)
      video.pause()
    }
  }, [eager])

  // Sources are added after mount so the server HTML only references the poster.
  useEffect(() => {
    const video = ref.current
    if (video && armed && playable) {
      video.load()
      syncPlayback()
    }
  }, [armed, playable])

  return (
    <video
      ref={ref}
      className={`ambient ${className}`}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload={eager ? "metadata" : "none"}
      poster={armed ? `${base}.webp` : undefined}
      aria-hidden="true"
      tabIndex={-1}
    >
      {armed && playable && (
        <>
          <source src={`${base}-720.webm`} type="video/webm" media="(max-width: 767px)" />
          <source src={`${base}-720.mp4`} type="video/mp4" media="(max-width: 767px)" />
          <source src={`${base}.webm`} type="video/webm" />
          <source src={`${base}.mp4`} type="video/mp4" />
        </>
      )}
    </video>
  )
}
