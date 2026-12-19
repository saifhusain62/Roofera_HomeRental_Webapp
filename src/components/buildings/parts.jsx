import { useId } from 'react'
import { motion } from 'framer-motion'
import { P, path, faceX, faceY, top, rng } from '../../lib/iso'

export const Poly = ({ p, fill, stroke, sw = 0.5, opacity }) => (
  <path
    d={path(p)}
    fill={fill}
    stroke={stroke === undefined ? fill : stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    opacity={opacity}
  />
)

// Solid box, drawing the 3 visible faces (left = +y face, right = +x face)
export const Box = ({ x, y, z = 0, w, d, h, c }) => (
  <g>
    <Poly p={faceX(x + w, y, y + d, z, z + h)} fill={c.r} />
    <Poly p={faceY(y + d, x, x + w, z, z + h)} fill={c.l} />
    <Poly p={top(z + h, x, x + w, y, y + d)} fill={c.t} />
  </g>
)

const LEAF = {
  green: ['#3f6b2f', '#4f7d36', '#5f913e', '#77a84a', '#93c05c', '#aed175'],
  deep: ['#2f5a2a', '#3b6a30', '#4a7c37', '#5e9041', '#76a64d', '#93bd60'],
}

// Clumpy foliage made of small discs, lit from the upper left
export const Foliage = ({ cx, cy, r, seed = 1, n, palette = 'green' }) => {
  const R = rng(seed)
  const pal = LEAF[palette]
  const count = n ?? Math.max(6, Math.round(r * 1.6))
  const discs = []
  for (let i = 0; i < count; i++) {
    const a = R() * Math.PI * 2
    const d = Math.sqrt(R()) * r * 0.82
    const x = cx + Math.cos(a) * d
    const y = cy + Math.sin(a) * d * 0.95
    // light: upper-left brighter
    const light = ((cx - x) / r) * 0.45 + ((cy - y) / r) * 0.55
    const idx = Math.max(0, Math.min(pal.length - 1, Math.round(2.4 + light * 2.4 + (R() - 0.5) * 1.2)))
    discs.push({ x, y, rr: r * (0.26 + R() * 0.16), c: pal[idx], k: i })
  }
  discs.sort((a, b) => a.y - b.y)
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={pal[1]} />
      {discs.map((d) => (
        <circle key={d.k} cx={d.x} cy={d.y} r={d.rr} fill={d.c} />
      ))}
    </g>
  )
}

export const Tree = ({ x, y, z = 0, s = 1, seed = 3, trunk = '#7a5134', palette }) => {
  const [bx, by] = P(x, y, z)
  const [tx, ty] = P(x, y, z + 26 * s)
  return (
    <g>
      <ellipse cx={bx + 2} cy={by + 1} rx={10 * s} ry={4 * s} fill="rgba(36,60,48,.18)" />
      <path d={`M${bx - 1.6 * s} ${by}L${tx - 1 * s} ${ty}L${tx + 1 * s} ${ty}L${bx + 1.6 * s} ${by}Z`} fill={trunk} />
      <Foliage cx={tx} cy={ty - 14 * s} r={19 * s} seed={seed} palette={palette} />
      <Foliage cx={tx - 9 * s} cy={ty - 2 * s} r={11 * s} seed={seed + 7} palette={palette} />
      <Foliage cx={tx + 9 * s} cy={ty - 4 * s} r={11 * s} seed={seed + 13} palette={palette} />
    </g>
  )
}

// A long hedge sitting on a y-plane edge (from x0 to x1)
export const HedgeY = ({ y, x0, x1, z = 0, seed = 5, r = 7 }) => {
  const items = []
  const R = rng(seed)
  for (let x = x0; x <= x1; x += r * 1.25) {
    const [sx, sy] = P(x, y, z + r * 0.8)
    items.push(<Foliage key={x} cx={sx} cy={sy} r={r * (0.9 + R() * 0.25)} seed={seed + x} n={7} palette="deep" />)
  }
  return <g>{items}</g>
}
export const HedgeX = ({ x, y0, y1, z = 0, seed = 9, r = 7 }) => {
  const items = []
  const R = rng(seed)
  for (let y = y0; y <= y1; y += r * 1.25) {
    const [sx, sy] = P(x, y, z + r * 0.8)
    items.push(<Foliage key={y} cx={sx} cy={sy} r={r * (0.9 + R() * 0.25)} seed={seed + y} n={7} palette="deep" />)
  }
  // painter order: back (small y) first
  return <g>{items}</g>
}

// Grass plot with a cream curb
export const Ground = ({ x0, x1, y0, y1, curb = 7, grass = '#93bf5a' }) => (
  <g>
    <Poly p={faceX(x1, y0, y1, -curb, 0)} fill="#e7dcc4" />
    <Poly p={faceY(y1, x0, x1, -curb, 0)} fill="#f2e9d6" />
    <Poly p={top(0, x0, x1, y0, y1)} fill="#f6efe0" />
    <Poly p={top(0.2, x0 + 5, x1 - 5, y0 + 5, y1 - 5)} fill={grass} />
  </g>
)

// Soft cast shadow, sun from the upper-left so shadows fall to the right
export const Shadow = ({ x0, x1, y0, y1, len = 120 }) => {
  const id = useId().replace(/:/g, '')
  const pts = [
    [x0, y1, 0.3],
    [x1, y1, 0.3],
    [x1 + len, y1 - len * 0.55, 0.3],
    [x1 + len, y0 - len * 0.55, 0.3],
    [x0 + len * 0.6, y0 - len * 0.55, 0.3],
    [x0, y0, 0.3],
  ]
  return (
    <g>
      <defs>
        <filter id={`sh${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <path d={path(pts)} fill="rgba(34, 64, 56, 0.24)" filter={`url(#sh${id})`} />
    </g>
  )
}

export const Bird = ({ x, y, z, s = 1, flip = false }) => {
  const [bx, by] = P(x, y, z)
  return (
    <g transform={`translate(${bx} ${by}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-2 0 L-1 -3 L1 -3 L2 0Z" fill="#6c5a2a" />
      <ellipse cx="0" cy="-9" rx="7.5" ry="6.5" fill="#3f7a2e" />
      <ellipse cx="1.5" cy="-7.5" rx="4.5" ry="4.2" fill="#b9d86a" />
      <path d="M-6 -11 L-14 -6 L-6 -6Z" fill="#2c5a23" />
      <circle cx="4.5" cy="-15" r="4.6" fill="#3f7a2e" />
      <circle cx="5.8" cy="-15.8" r="1" fill="#122" />
      <path d="M8.6 -15.5 L12 -14.6 L8.6 -13.4Z" fill="#e2a43b" />
    </g>
  )
}

// highlighted ring for the hovered unit
export const Marker = ({ at }) => {
  if (!at) return null
  const [x, y] = at
  return (
    <g pointerEvents="none">
      <motion.circle
        cx={x}
        cy={y}
        r={13}
        fill="rgba(197,232,108,.35)"
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: [1, 1.5, 1], opacity: [0.8, 0, 0.8] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
        style={{ transformOrigin: `${x}px ${y}px` }}
      />
      <motion.circle
        cx={x}
        cy={y}
        r={6.5}
        fill="#fff"
        stroke="#163f36"
        strokeWidth={2.5}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 24 }}
        style={{ transformOrigin: `${x}px ${y}px` }}
      />
    </g>
  )
}

// small pill tag (used on Maple Row)
export const Pin = ({ at, label, dot, active }) => {
  const [x, y] = at
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g animate={{ y: active ? -4 : 0, scale: active ? 1.12 : 1 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}>
        <rect x="-15" y="-11" width="30" height="22" rx="11" fill={active ? '#163f36' : '#fff'} />
        <circle cx="-6" cy="0" r="3" fill={dot} />
        <text x="3" y="4.3" fontSize="11.5" fontWeight="700" fill={active ? '#fff' : '#182621'} textAnchor="middle" fontFamily="Manrope, sans-serif">
          {label}
        </text>
      </motion.g>
    </g>
  )
}

export { P, path, faceX, faceY, top }
