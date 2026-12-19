import { Poly, Box, Foliage, Tree, HedgeY, HedgeX, Ground, Shadow, Bird, Marker, P, faceX, faceY, top } from './parts'
import { rng } from '../../lib/iso'

// Cedar Court — a terraced garden tower
const W = 110 // core size
const O = 15 // slab overhang
const FH = 46 // floor height
const SLAB = 7
const FLOORS = 6

const cream = { t: '#fbf5e8', l: '#f1e4cb', r: '#dccaa7' }
const glassL = '#33433f'
const glassR = '#26332f'
const wood = '#c98a4b'
const woodDark = '#a86f3a'

const zf = (k) => (k - 1) * FH // floor k base (1-indexed)

export const CEDAR = {
  viewBox: [-215, -330, 430, 515],
  anchors: Array.from({ length: FLOORS }, (_, i) => P(W + O, -O, zf(i + 1) + SLAB / 2)),
  unitPos: (floor, idx, n) => {
    const x = ((idx + 0.5) / n) * W
    return P(x, W, zf(floor) + SLAB + (FH - SLAB) * 0.5)
  },
}

function Mullions({ k }) {
  const els = []
  {
    const z0 = zf(k) + SLAB
    const z1 = zf(k + 1)
    for (let u = 0; u <= W; u += 22) {
      els.push(<Poly key={`l${k}${u}`} p={faceY(W, u - 1.6, u + 1.6, z0, z1)} fill={wood} />)
      els.push(<Poly key={`r${k}${u}`} p={faceX(W, u - 1.6, u + 1.6, z0, z1)} fill={woodDark} />)
    }
    // reflections
    for (let u = 0; u < W; u += 44) {
      els.push(
        <Poly
          key={`g${k}${u}`}
          p={[
            [u + 4, W, z0 + 6],
            [u + 12, W, z0 + 6],
            [u + 18, W, z1 - 4],
            [u + 10, W, z1 - 4],
          ]}
          fill="rgba(255,255,255,.07)"
        />
      )
    }
  }
  return <g>{els}</g>
}

function SlabPlants({ k, detail, seed }) {
  if (detail === 'low' && k % 2) return null
  const z = zf(k) + SLAB
  const R = rng(seed)
  const els = []
  const step = detail === 'low' ? 30 : 17
  // right edge (x = W+O), back to front (y small -> big)
  for (let y = -O + 6; y <= W + O - 4; y += step) {
    if (R() < 0.22) continue
    const r = 7 + R() * 4
    const [sx, sy] = P(W + O - 3, y, z + r * 0.6)
    els.push(<Foliage key={`r${y}`} cx={sx} cy={sy} r={r} seed={seed + y * 3} n={detail === 'low' ? 5 : 9} />)
    if (detail !== 'low' && R() < 0.45) {
      // trailing vine
      const [vx, vy] = P(W + O - 1, y, z - 6)
      els.push(<Foliage key={`rv${y}`} cx={vx} cy={vy} r={4.5} seed={seed + y} n={4} palette="deep" />)
    }
  }
  // left edge (y = W+O), back to front (x small -> big)
  for (let x = -O + 6; x <= W + O - 4; x += step) {
    if (R() < 0.22) continue
    const r = 7 + R() * 4
    const [sx, sy] = P(x, W + O - 3, z + r * 0.6)
    els.push(<Foliage key={`l${x}`} cx={sx} cy={sy} r={r} seed={seed + x * 5} n={detail === 'low' ? 5 : 9} />)
    if (detail !== 'low' && R() < 0.45) {
      const [vx, vy] = P(x, W + O - 1, z - 6)
      els.push(<Foliage key={`lv${x}`} cx={vx} cy={vy} r={4.5} seed={seed + x} n={4} palette="deep" />)
    }
  }
  return <g>{els}</g>
}

export function CedarArt({ hover, detail = 'high' }) {
  const floors = []
  for (let k = 1; k <= FLOORS; k++) {
    const z = zf(k)
    floors.push(
      <g key={k}>
        {/* slab */}
        <Box x={-O} y={-O} z={z} w={W + 2 * O} d={W + 2 * O} h={SLAB} c={cream} />
        {/* glass core */}
        <Poly p={faceX(W, 0, W, z + SLAB, z + FH)} fill={glassR} />
        <Poly p={faceY(W, 0, W, z + SLAB, z + FH)} fill={glassL} />
        <Mullions k={k} />
        {k === 1 && (
          <g>
            <Poly p={faceY(W, 42, 68, SLAB, 36)} fill="#bfe35c" />
            <Poly p={faceY(W, 54.6, 55.4, SLAB, 36)} fill="#8fb33c" />
            <Poly p={faceY(W + O, 36, 74, 36, 39)} fill={wood} />
          </g>
        )}
        {/* plants on this slab sit in front of the glass */}
        {k > 1 && <SlabPlants k={k} detail={detail} seed={k * 101} />}
      </g>
    )
  }

  return (
    <g>
      <Shadow x0={-40} x1={W + 40} y0={-40} y1={W + 40} len={150} />
      <Ground x0={-62} x1={W + 62} y0={-62} y1={W + 62} />
      {/* path to the door */}
      <Poly p={top(0.4, 36, 74, W + 10, W + 62)} fill="#efe6d2" />
      {/* back trees */}
      <Tree x={-30} y={-20} s={0.9} seed={41} />
      <Tree x={W + 25} y={-35} s={0.75} seed={57} />

      {floors}
      {/* roof slab */}
      <Box x={-O} y={-O} z={zf(FLOORS + 1)} w={W + 2 * O} d={W + 2 * O} h={SLAB} c={cream} />
      <SlabPlants k={FLOORS + 1} detail={detail} seed={801} />
      {/* rooftop */}
      <Box x={8} y={8} z={zf(FLOORS + 1) + SLAB} w={44} d={40} h={26} c={cream} />
      <Poly p={faceY(48, 18, 30, zf(FLOORS + 1) + SLAB, zf(FLOORS + 1) + SLAB + 18)} fill={glassL} />
      {/* pergola */}
      {[
        [62, 54],
        [104, 54],
        [62, 104],
        [104, 104],
      ].map(([x, y]) => (
        <Box key={`${x}${y}`} x={x} y={y} z={zf(FLOORS + 1) + SLAB} w={3} d={3} h={24} c={{ t: wood, l: wood, r: woodDark }} />
      ))}
      {[58, 66, 74, 82, 90, 98, 106].map((x) => (
        <Box key={x} x={x} y={50} z={zf(FLOORS + 1) + SLAB + 24} w={3} d={60} h={2.5} c={{ t: '#d99b5c', l: wood, r: woodDark }} />
      ))}
      <Bird x={22} y={26} z={zf(FLOORS + 1) + SLAB + 26} s={1.35} />

      {/* front landscaping */}
      <HedgeY y={W + 48} x0={-40} x1={20} seed={3} />
      <HedgeY y={W + 48} x0={90} x1={W + 46} seed={8} />
      <HedgeX x={W + 48} y0={-30} y1={W + 40} seed={12} />
      <Tree x={-38} y={W + 30} s={1.15} seed={77} />
      <Tree x={W + 40} y={W + 30} s={0.9} seed={93} />

      <Marker at={hover ? CEDAR.unitPos(hover.floor, hover.idx, hover.n) : null} />
    </g>
  )
}
