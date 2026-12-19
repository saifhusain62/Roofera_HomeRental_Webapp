// Tiny isometric toolkit: world (x, y, z) -> screen (sx, sy)
// x runs to the lower-right, y to the lower-left, z is up.
export const C = Math.cos(Math.PI / 6)
export const S = 0.5

export const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z]

const f = (n) => Math.round(n * 100) / 100

export const path = (pts) =>
  'M' + pts.map(([x, y, z]) => P(x, y, z).map(f).join(' ')).join('L') + 'Z'

// planes
export const faceY = (y, x0, x1, z0, z1) => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
]
export const faceX = (x, y0, y1, z0, z1) => [
  [x, y1, z0],
  [x, y0, z0],
  [x, y0, z1],
  [x, y1, z1],
]
export const top = (z, x0, x1, y0, y1) => [
  [x0, y0, z],
  [x1, y0, z],
  [x1, y1, z],
  [x0, y1, z],
]

// Arch window on a y-plane: rectangle with a half-circle top
export const archY = (y, cx, w, z0, z1, steps = 10) => {
  const r = w / 2
  const pts = [
    [cx - r, y, z0],
    [cx + r, y, z0],
    [cx + r, y, z1 - r],
  ]
  for (let i = 1; i < steps; i++) {
    const a = (i / steps) * Math.PI
    pts.push([cx + Math.cos(a) * r, y, z1 - r + Math.sin(a) * r])
  }
  pts.push([cx - r, y, z1 - r])
  return pts
}
export const archX = (x, cy, w, z0, z1, steps = 10) => {
  const r = w / 2
  const pts = [
    [x, cy + r, z0],
    [x, cy - r, z0],
    [x, cy - r, z1 - r],
  ]
  for (let i = 1; i < steps; i++) {
    const a = (i / steps) * Math.PI
    pts.push([x, cy - Math.cos(a) * r, z1 - r + Math.sin(a) * r])
  }
  pts.push([x, cy + r, z1 - r])
  return pts
}

// deterministic random
export const rng = (seed) => {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// convert a viewBox point to pixel coords inside an element of size (w, h)
// rendered with preserveAspectRatio="xMidYMid meet"
export const vbToPx = ([vx, vy], vb, w, h) => {
  const [minX, minY, vw, vh] = vb
  const s = Math.min(w / vw, h / vh)
  const ox = (w - vw * s) / 2
  const oy = (h - vh * s) / 2
  return [ox + (vx - minX) * s, oy + (vy - minY) * s]
}
