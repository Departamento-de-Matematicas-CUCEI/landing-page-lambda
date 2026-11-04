// Illustrative geometry for the research index (400×400 canvas). Not data.

export type ArtGeometry = {
  muted: string[]
  /** Direction-field segments; `col` staggers their fade from left to right. */
  field?: { d: string; col: number }[]
  /** Secondary solution curves (drawn before the accent one). */
  traj?: string[]
  faint?: string[]
  accent: string
  dots?: { x: number; y: number; r: number; hollow?: boolean }[]
}

const f = (n: number) => n.toFixed(1)
const poly = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join(" ")

function smooth(pts: [number, number][]) {
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`
  }
  return d
}

function lcg(seed: number) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

/**
 * Direction field of the logistic equation dy/dx = r·y(1−y) with solution curves
 * y = 1 / (1 + C·e^(−r·x)). Slopes and curves are computed from the formulas, not drawn by eye.
 */
function field(): ArtGeometry {
  const r = 1
  const X0 = -5.5
  const X1 = 5.5
  const sx = 31 // px per unit of x
  const sy = 300 // px per unit of y (y ∈ [0, 1])
  const px = (x: number) => 28 + (x - X0) * sx
  const py = (y: number) => 350 - y * sy

  const COLS = 6
  const ROWS = 5
  const half = 15
  const segments: { d: string; col: number }[] = []
  for (let c = 0; c < COLS; c++) {
    const x = X0 + ((c + 0.5) * (X1 - X0)) / COLS
    for (let k = 0; k < ROWS; k++) {
      const y = 0.05 + (k * 0.9) / (ROWS - 1)
      const slope = r * y * (1 - y) * (sy / sx) // on-screen dy/dx, up is positive
      const len = Math.hypot(1, slope)
      const dx = (half * 1) / len
      const dy = (half * slope) / len
      const cx = px(x)
      const cy = py(y)
      segments.push({ d: `M${f(cx - dx)} ${f(cy + dy)} L${f(cx + dx)} ${f(cy - dy)}`, col: c })
    }
  }

  // Solutions with y = 1/2 at x = x0, i.e. C = e^(r·x0).
  const curve = (x0: number) => {
    const C = Math.exp(r * x0)
    const pts: [number, number][] = []
    for (let x = X0; x <= X1 + 1e-9; x += 0.25) pts.push([px(x), py(1 / (1 + C * Math.exp(-r * x)))])
    return smooth(pts)
  }

  return { muted: [], field: segments, traj: [curve(-2.8), curve(0.8)], accent: curve(-1) }
}

function phase(): ArtGeometry {
  const traj = (r0: number, t0: number, k: number, turns: number) => {
    const pts: [number, number][] = []
    for (let t = 0; t <= turns * Math.PI * 2; t += 0.12) {
      const r = r0 * Math.exp(-k * t)
      pts.push([200 + r * Math.cos(t + t0) * 1.05, 200 + r * Math.sin(t + t0) * 0.98])
    }
    return poly(pts)
  }
  const field: string[] = []
  for (let gx = 40; gx <= 360; gx += 40) {
    for (let gy = 50; gy <= 350; gy += 40) {
      const x = (gx - 200) / 160
      const y = (gy - 200) / 160
      const dx = -0.14 * x - y
      const dy = x - 0.14 * y
      const len = Math.hypot(dx, dy) || 1
      const l = 9
      field.push(`M${f(gx - (dx / len) * l)} ${f(gy - (dy / len) * l)} L${f(gx + (dx / len) * l)} ${f(gy + (dy / len) * l)}`)
    }
  }
  return {
    faint: field,
    muted: [traj(205, 2.2, 0.11, 3.2), traj(170, 4.4, 0.13, 2.6)],
    accent: traj(185, 0.2, 0.085, 4.2),
    dots: [{ x: 200, y: 200, r: 4 }],
  }
}

function boundary(): ArtGeometry {
  const rand = lcg(7)
  const edge = (x: number) => 0.32 * Math.sin(2.3 * x + 0.4) + 0.05
  const map = (v: number) => 200 + v * 160
  const dots: ArtGeometry["dots"] = []
  for (let i = 0; i < 78; i++) {
    const x = rand() * 2 - 1
    const y = rand() * 2 - 1
    const margin = y - edge(x)
    if (Math.abs(margin) < 0.07) continue
    const flip = rand() < 0.05
    const above = margin > 0 !== flip
    dots.push({ x: map(x), y: map(-y), r: 3.6, hollow: above })
  }
  const pts: [number, number][] = []
  for (let x = -1.1; x <= 1.1; x += 0.1) pts.push([map(x), map(-edge(x))])
  const frame = [`M40 360 L360 360`, `M40 40 L40 360`]
  return { muted: frame, accent: smooth(pts), dots }
}

function grid(): ArtGeometry {
  const rings = 6
  const R = 150
  const nodes: [number, number][][] = [[[200, 200]]]
  for (let r = 1; r <= rings; r++) {
    const count = 6 * r
    const ring: [number, number][] = []
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + r * 0.17
      const rr = (r / rings) * R * (1 + 0.05 * Math.sin(3 * a + r))
      ring.push([200 + Math.cos(a) * rr, 200 + Math.sin(a) * rr * 0.92])
    }
    nodes.push(ring)
  }
  const edges: string[] = []
  for (let r = 1; r <= rings; r++) {
    const ring = nodes[r]
    const inner = nodes[r - 1]
    const ringPts = r === rings ? [] : ring
    for (let k = 0; k < ringPts.length; k++) {
      const a = ringPts[k]
      const b = ringPts[(k + 1) % ringPts.length]
      edges.push(`M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`)
    }
    for (let k = 0; k < ring.length; k++) {
      const p = ring[k]
      const near = inner.reduce((best, q) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(best[0] - p[0], best[1] - p[1]) ? q : best))
      edges.push(`M${f(p[0])} ${f(p[1])} L${f(near[0])} ${f(near[1])}`)
    }
  }
  const outer = nodes[rings]
  const accent = poly([...outer, outer[0]])
  const dots = nodes.flat().map(([x, y]) => ({ x, y, r: 2.4 }))
  return { muted: edges, accent, dots }
}

function signal(): ArtGeometry {
  const base = 230
  const beat = (x0: number): [number, number][] => [
    [x0, base],
    [x0 + 10, base],
    [x0 + 16, base - 10],
    [x0 + 22, base],
    [x0 + 30, base],
    [x0 + 34, base + 12],
    [x0 + 40, base - 92],
    [x0 + 46, base + 26],
    [x0 + 52, base],
    [x0 + 62, base],
    [x0 + 72, base - 20],
    [x0 + 84, base],
  ]
  const ecg: [number, number][] = [[28, base], ...beat(36), ...beat(122)]
  const model: [number, number][] = []
  for (let x = 206; x <= 372; x += 6) {
    const t = (x - 206) / 166
    model.push([x, base - Math.sin(t * Math.PI * 2.2) * 46 * Math.exp(-1.6 * t)])
  }
  const fit: [number, number][] = []
  for (let x = 28; x <= 206; x += 6) fit.push([x, base - 18 * Math.sin(((x - 28) / 178) * Math.PI * 2) * 0.5])
  // The trace is naturally wide and flat: stretch it vertically so it fills the frame like the others.
  const tall = (pts: [number, number][]): [number, number][] => pts.map(([x, y]) => [x, base + (y - base) * 2.2])
  return {
    faint: [`M28 ${base + 110} L372 ${base + 110}`, `M206 ${base - 210} L206 ${base + 116}`],
    muted: [poly(tall(ecg)), smooth(tall(fit))],
    accent: smooth(tall([[206, base], ...model.slice(1)])),
  }
}

/** All five drawings fill the same share of the 400×400 frame, centred, so none looks smaller than the rest. */
const FRAME = 400
const FILL = 0.86

const PAIR = /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g

/** Rescales the geometry (coordinates only, never the stroke) so its bounding box fits FILL of the frame. */
function normalize(g: ArtGeometry): ArtGeometry {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const grow = (x: number, y: number, r = 0) => {
    minX = Math.min(minX, x - r)
    maxX = Math.max(maxX, x + r)
    minY = Math.min(minY, y - r)
    maxY = Math.max(maxY, y + r)
  }
  const paths = [...(g.faint ?? []), ...g.muted, ...(g.field ?? []).map((s) => s.d), ...(g.traj ?? []), g.accent]
  for (const d of paths) for (const m of d.matchAll(PAIR)) grow(Number(m[1]), Number(m[2]))
  for (const p of g.dots ?? []) grow(p.x, p.y, p.r)

  const k = (FRAME * FILL) / Math.max(maxX - minX, maxY - minY)
  const ox = (FRAME - (maxX - minX) * k) / 2 - minX * k
  const oy = (FRAME - (maxY - minY) * k) / 2 - minY * k
  const move = (d: string) => d.replace(PAIR, (_, x, y) => `${f(Number(x) * k + ox)} ${f(Number(y) * k + oy)}`)
  return {
    faint: g.faint?.map(move),
    muted: g.muted.map(move),
    field: g.field?.map((s) => ({ ...s, d: move(s.d) })),
    traj: g.traj?.map(move),
    accent: move(g.accent),
    dots: g.dots?.map((p) => ({ ...p, x: p.x * k + ox, y: p.y * k + oy })),
  }
}

export const ART: Record<string, ArtGeometry> = {
  field: normalize(field()),
  phase: normalize(phase()),
  boundary: normalize(boundary()),
  grid: normalize(grid()),
  signal: normalize(signal()),
}
