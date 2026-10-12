/** Shared SVG gradients for the single chromatic accent (the logo orbit). */
export default function GradientDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="accent-h" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent-from)" />
          <stop offset="1" stopColor="var(--accent-to)" />
        </linearGradient>
        <linearGradient id="accent-v" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-from)" />
          <stop offset="1" stopColor="var(--accent-to)" />
        </linearGradient>
        <linearGradient id="accent-d" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="var(--accent-from)" />
          <stop offset="1" stopColor="var(--accent-to)" />
        </linearGradient>
      </defs>
    </svg>
  )
}
