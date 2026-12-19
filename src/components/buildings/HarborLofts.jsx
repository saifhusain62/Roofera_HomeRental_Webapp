import { Poly, Box, Tree, HedgeY, Ground, Shadow, Bird, Marker, P, faceX, faceY, top } from './parts'

// Harbor Lofts — brick warehouse with a saw-tooth roof
const L = 240 // length (x)
const D = 112 // depth (y)
const BASE = 8
const FH = 50
const FLOORS = 3
const TOPZ = BASE + FH * FLOORS
const CORNICE = 8

const brickL = '#c4583b'
const brickR = '#a54530'
const creamL = '#f1e6cf'
const creamR = '#d8c7a6'
const glass = '#2c3836'
const frameL = '#ece4d3'
const frameR = '#cdbfa5'

const zf = (k) => BASE + (k - 1) * FH

export const HARBOR = {
  viewBox: [-200, -235, 500, 470],
  anchors: Array.from({ length: FLOORS }, (_, i) => P(L + 1, -1, zf(i + 1) + FH / 2)),
  unitPos: (floor, idx, n) => P(((idx + 0.5) / n) * L, D, zf(floor) + FH / 2),
}

function WindowY({ x0, x1, z0, z1 }) {
  const xm = (x0 + x1) / 2
  const zm = z0 + (z1 - z0) * 0.62
  return (
    <g>
      <Poly p={faceY(D, x0 - 2, x1 + 2, z0 - 2, z1 + 2)} fill={frameL} />
      <Poly p={faceY(D, x0, x1, z0, z1)} fill={glass} />
      <Poly p={faceY(D, xm - 0.9, xm + 0.9, z0, z1)} fill={frameL} />
      <Poly p={faceY(D, x0, x1, zm - 0.9, zm + 0.9)} fill={frameL} />
      <Poly p={faceY(D, x0 + 2, x0 + 7, z0 + 2, z1 - 2)} fill="rgba(255,255,255,.08)" />
    </g>
  )
}
function WindowX({ y0, y1, z0, z1 }) {
  const ym = (y0 + y1) / 2
  const zm = z0 + (z1 - z0) * 0.62
  return (
    <g>
      <Poly p={faceX(L, y0 - 2, y1 + 2, z0 - 2, z1 + 2)} fill={frameR} />
      <Poly p={faceX(L, y0, y1, z0, z1)} fill="#232e2c" />
      <Poly p={faceX(L, ym - 0.9, ym + 0.9, z0, z1)} fill={frameR} />
      <Poly p={faceX(L, y0, y1, zm - 0.9, zm + 0.9)} fill={frameR} />
    </g>
  )
}

export function HarborArt({ hover, detail = 'high' }) {
  const windows = []
  const bays = 6
  const bw = L / bays
  for (let k = 1; k <= FLOORS; k++) {
    const z0 = zf(k) + 9
    const z1 = zf(k) + FH - 8
    for (let b = 0; b < bays; b++) {
      if (k === 1 && b === 3) continue // door bay
      windows.push(<WindowY key={`y${k}${b}`} x0={b * bw + 7} x1={(b + 1) * bw - 7} z0={z0} z1={z1} />)
    }
    for (let b = 0; b < 3; b++) {
      const yb = D / 3
      windows.push(<WindowX key={`x${k}${b}`} y0={b * yb + 7} y1={(b + 1) * yb - 7} z0={z0} z1={z1} />)
    }
  }

  // brick coursing
  const courses = []
  if (detail !== 'low') {
    for (let z = BASE + 6; z < TOPZ; z += 6) {
      courses.push(<Poly key={`c${z}`} p={faceY(D, 0, L, z, z + 0.5)} fill="rgba(90,30,15,.13)" />)
      courses.push(<Poly key={`d${z}`} p={faceX(L, 0, D, z, z + 0.5)} fill="rgba(60,20,10,.13)" />)
    }
  }

  // saw-tooth roof, teeth repeating along x, glass faces toward +x
  const teeth = []
  const n = 4
  const tw = L / n
  const H = 36
  const z0 = TOPZ + CORNICE
  for (let i = 0; i < n; i++) {
    const xa = i * tw + 2
    const xb = (i + 1) * tw - 2
    teeth.push(
      <g key={i}>
        <Poly
          p={[
            [xa, 4, z0],
            [xb, 4, z0 + H],
            [xb, D - 4, z0 + H],
            [xa, D - 4, z0],
          ]}
          fill="#646f6c"
        />
        {detail !== 'low' &&
          [0.2, 0.4, 0.6, 0.8].map((t) => (
            <Poly
              key={t}
              p={[
                [xa + (xb - xa) * t, 4, z0 + H * t],
                [xa + (xb - xa) * t + 0.8, 4, z0 + H * t + 0.5],
                [xa + (xb - xa) * t + 0.8, D - 4, z0 + H * t + 0.5],
                [xa + (xb - xa) * t, D - 4, z0 + H * t],
              ]}
              fill="#56605d"
            />
          ))}
        <Poly p={faceX(xb, 4, D - 4, z0, z0 + H)} fill="#b8c7c6" />
        {detail !== 'low' &&
          [1, 2, 3, 4, 5, 6].map((j) => {
            const y = 4 + ((D - 8) / 7) * j
            return <Poly key={j} p={faceX(xb, y - 0.8, y + 0.8, z0, z0 + H)} fill="#3d4a48" />
          })}
        <Poly p={faceX(xb, 4, D - 4, z0, z0 + 2)} fill="#3d4a48" />
        <Poly
          p={[
            [xa, D - 4, z0],
            [xb, D - 4, z0],
            [xb, D - 4, z0 + H],
          ]}
          fill="#4f5956"
        />
      </g>
    )
  }

  return (
    <g>
      <Shadow x0={-10} x1={L + 10} y0={-10} y1={D + 10} len={110} />
      <Ground x0={-48} x1={L + 44} y0={-34} y1={D + 48} />
      <Poly p={top(0.4, 126, 156, D + 4, D + 48)} fill="#efe6d2" />
      <Tree x={-20} y={-10} s={0.8} seed={11} />

      {/* plinth */}
      <Box x={-2} y={-2} z={0} w={L + 4} d={D + 4} h={BASE} c={{ t: creamL, l: creamL, r: creamR }} />
      {/* brick body */}
      <Poly p={faceX(L, 0, D, BASE, TOPZ)} fill={brickR} />
      <Poly p={faceY(D, 0, L, BASE, TOPZ)} fill={brickL} />
      {courses}
      {windows}
      {/* door */}
      <Poly p={faceY(D, 3 * bw + 5, 4 * bw - 5, BASE, BASE + 38)} fill={frameL} />
      <Poly p={faceY(D, 3 * bw + 7, 4 * bw - 7, BASE, BASE + 36)} fill="#bfe35c" />
      <Poly p={faceY(D, 3.5 * bw - 0.7, 3.5 * bw + 0.7, BASE, BASE + 36)} fill="#8fb33c" />
      <Box x={3 * bw + 2} y={D} z={BASE + 40} w={bw - 4} d={8} h={2.5} c={{ t: '#5a6461', l: '#3d4745', r: '#2f3836' }} />
      {/* cornice */}
      <Box x={-3} y={-3} z={TOPZ} w={L + 6} d={D + 6} h={CORNICE} c={{ t: '#f6efe0', l: creamL, r: creamR }} />
      {teeth}
      <Bird x={tw * 1 - 4} y={46} z={z0 + H + 1} s={1.15} />

      {/* landscaping */}
      <HedgeY y={D + 36} x0={160} x1={L + 30} seed={21} r={6.5} />
      <HedgeY y={D + 36} x0={-30} x1={110} seed={27} r={6.5} />
      {/* bench */}
      <Box x={60} y={D + 24} z={0} w={26} d={6} h={6} c={{ t: '#c98a4b', l: '#a86f3a', r: '#8a5a2e' }} />
      <Tree x={-30} y={D + 26} s={1.05} seed={71} />
      <Tree x={L + 26} y={20} s={0.8} seed={63} />

      <Marker at={hover ? HARBOR.unitPos(hover.floor, hover.idx, hover.n) : null} />
    </g>
  )
}
