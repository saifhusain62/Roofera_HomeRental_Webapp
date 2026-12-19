import { Poly, Box, Tree, HedgeY, HedgeX, Ground, Shadow, Bird, Marker, P, faceX, faceY, top } from './parts'
import { archY, archX } from '../../lib/iso'

// The Alder — a cream stone block with a mansard roof
const W = 140
const D = 130
const FZ = [0, 54, 100, 146, 192] // floor bases, last = cornice base
const CORN = 8
const MZ = FZ[4] + CORN // mansard base
const MH = 40
const IN = 16

const stoneL = '#f1e4c6'
const stoneR = '#d8c6a1'
const stoneT = '#f8efdc'
const glass = '#2c3734'
const iron = '#2a3532'

export const ALDER = {
  viewBox: [-205, -270, 410, 460],
  anchors: [0, 1, 2, 3].map((k) => P(W + 1, -1, (FZ[k] + FZ[k + 1]) / 2)),
  unitPos: (floor, idx, n) => P(((idx + 0.5) / n) * W, D, (FZ[floor - 1] + FZ[floor]) / 2),
}

function TallWinY({ cx, z0, z1, balcony }) {
  return (
    <g>
      <Poly p={faceY(D, cx - 10, cx + 10, z0 - 2, z1 + 3)} fill="#e3d3b1" />
      <Poly p={faceY(D, cx - 8, cx + 8, z0, z1)} fill={glass} />
      <Poly p={faceY(D, cx - 0.7, cx + 0.7, z0, z1)} fill="#e9dcc0" />
      <Poly p={faceY(D, cx - 8, cx + 8, z1 - 9, z1 - 8)} fill="#e9dcc0" />
      {balcony && (
        <g>
          <Box x={cx - 12} y={D} z={z0 - 3} w={24} d={5} h={2.5} c={{ t: '#e9dcc0', l: '#d8c6a1', r: '#c4b18b' }} />
          <Poly p={faceY(D + 5, cx - 12, cx + 12, z0 - 0.5, z0 + 9)} fill="none" stroke={iron} sw={1.1} />
          {[-8, -4, 0, 4, 8].map((o) => (
            <Poly key={o} p={faceY(D + 5, cx + o - 0.4, cx + o + 0.4, z0 - 0.5, z0 + 9)} fill={iron} />
          ))}
        </g>
      )}
    </g>
  )
}
function TallWinX({ cy, z0, z1, balcony }) {
  return (
    <g>
      <Poly p={faceX(W, cy - 9, cy + 9, z0 - 2, z1 + 3)} fill="#cdb993" />
      <Poly p={faceX(W, cy - 7, cy + 7, z0, z1)} fill="#222c2a" />
      <Poly p={faceX(W, cy - 0.6, cy + 0.6, z0, z1)} fill="#d6c4a0" />
      {balcony && (
        <g>
          <Box x={W} y={cy - 11} z={z0 - 3} w={5} d={22} h={2.5} c={{ t: '#e9dcc0', l: '#d8c6a1', r: '#c4b18b' }} />
          <Poly p={faceX(W + 5, cy - 11, cy + 11, z0 - 0.5, z0 + 9)} fill="none" stroke={iron} sw={1.1} />
        </g>
      )}
    </g>
  )
}

function Dormer({ cx, side }) {
  // small box with a pediment sticking out of the mansard slope
  if (side === 'y') {
    const y = D - 7
    return (
      <g>
        <Poly p={faceX(cx + 10, y - 10, y, MZ + 4, MZ + 24)} fill="#cfc0a0" />
        <Poly p={faceY(y, cx - 10, cx + 10, MZ + 4, MZ + 24)} fill="#f3ead6" />
        <Poly p={[[cx - 12, y, MZ + 24], [cx + 12, y, MZ + 24], [cx, y, MZ + 31]]} fill="#e6d8ba" />
        <Poly p={faceY(y, cx - 6, cx + 6, MZ + 7, MZ + 21)} fill={glass} />
      </g>
    )
  }
  const x = W - 7
  return (
    <g>
      <Poly p={faceX(x, cx - 10, cx + 10, MZ + 4, MZ + 24)} fill="#d6c7a7" />
      <Poly p={[[x, cx + 12, MZ + 24], [x, cx - 12, MZ + 24], [x, cx, MZ + 31]]} fill="#c8b897" />
      <Poly p={faceX(x, cx - 6, cx + 6, MZ + 7, MZ + 21)} fill="#222c2a" />
    </g>
  )
}

export function AlderArt({ hover, detail = 'high' }) {
  const wins = []
  for (let k = 1; k < 4; k++) {
    const z0 = FZ[k] + 10
    const z1 = FZ[k + 1] - 6
    ;[22, 56, 84, 118].forEach((cx) => wins.push(<TallWinY key={`y${k}${cx}`} cx={cx} z0={z0} z1={z1} balcony={detail !== 'low'} />))
    ;[22, 52, 80, 108].forEach((cy) => wins.push(<TallWinX key={`x${k}${cy}`} cy={cy} z0={z0} z1={z1} balcony={detail !== 'low'} />))
  }
  // ground-floor arches
  const arches = []
  ;[22, 118].forEach((cx) => {
    arches.push(<Poly key={`a${cx}`} p={archY(D, cx, 22, 6, 46)} fill="#e3d3b1" />)
    arches.push(<Poly key={`b${cx}`} p={archY(D, cx, 18, 8, 44)} fill={glass} />)
  })
  ;[22, 52, 80, 108].forEach((cy) => {
    arches.push(<Poly key={`c${cy}`} p={archX(W, cy, 20, 6, 46)} fill="#cdb993" />)
    arches.push(<Poly key={`d${cy}`} p={archX(W, cy, 16, 8, 44)} fill="#222c2a" />)
  })

  return (
    <g>
      <Shadow x0={-10} x1={W + 10} y0={-10} y1={D + 10} len={160} />
      <Ground x0={-44} x1={W + 40} y0={-40} y1={D + 46} />
      <Poly p={top(0.4, 56, 84, D + 4, D + 46)} fill="#efe6d2" />
      <Tree x={-26} y={-16} s={0.85} seed={23} />

      {/* body */}
      <Poly p={faceX(W, 0, D, 0, FZ[4])} fill={stoneR} />
      <Poly p={faceY(D, 0, W, 0, FZ[4])} fill={stoneL} />
      {/* rusticated base */}
      <Poly p={faceY(D, 0, W, 0, 5)} fill="#ddcca9" />
      <Poly p={faceX(W, 0, D, 0, 5)} fill="#c4b18b" />
      {detail !== 'low' &&
        [14, 24, 34, 44].map((z) => (
          <g key={z}>
            <Poly p={faceY(D, 0, W, z, z + 0.6)} fill="rgba(120,95,50,.16)" />
            <Poly p={faceX(W, 0, D, z, z + 0.6)} fill="rgba(90,70,40,.16)" />
          </g>
        ))}
      {/* string course */}
      <Box x={-2} y={-2} z={FZ[1] - 3} w={W + 4} d={D + 4} h={3} c={{ t: stoneT, l: '#e8d9b8', r: '#cdb993' }} />
      {arches}
      {/* front door */}
      <Poly p={archY(D, 70, 26, 0, 46)} fill="#e3d3b1" />
      <Poly p={archY(D, 70, 22, 0, 44)} fill="#2f6b4f" />
      <Poly p={faceY(D, 69.4, 70.6, 0, 33)} fill="#24553e" />
      {wins}
      {/* cornice */}
      <Box x={-4} y={-4} z={FZ[4]} w={W + 8} d={D + 8} h={CORN} c={{ t: stoneT, l: '#efe3c7', r: '#d3c19c' }} />
      {/* mansard roof */}
      <Poly
        p={[
          [W, D, MZ],
          [W, 0, MZ],
          [W - IN, IN, MZ + MH],
          [W - IN, D - IN, MZ + MH],
        ]}
        fill="#4f5a5c"
      />
      <Poly
        p={[
          [0, D, MZ],
          [W, D, MZ],
          [W - IN, D - IN, MZ + MH],
          [IN, D - IN, MZ + MH],
        ]}
        fill="#667275"
      />
      {detail !== 'low' &&
        [8, 16, 24, 32].map((t) => (
          <g key={t}>
            <Poly
              p={[
                [IN * (t / MH), D - IN * (t / MH), MZ + t],
                [W - IN * (t / MH), D - IN * (t / MH), MZ + t],
                [W - IN * (t / MH), D - IN * (t / MH), MZ + t + 0.6],
                [IN * (t / MH), D - IN * (t / MH), MZ + t + 0.6],
              ]}
              fill="rgba(0,0,0,.12)"
            />
          </g>
        ))}
      <Poly p={top(MZ + MH, IN, W - IN, IN, D - IN)} fill="#7d898b" />
      <Box x={IN - 2} y={IN - 2} z={MZ + MH} w={W - 2 * IN + 4} d={D - 2 * IN + 4} h={2.5} c={{ t: '#f1e8d6', l: '#e2d5ba', r: '#cbbd9f' }} />
      {[30, 70, 110].map((cx) => (
        <Dormer key={`dy${cx}`} cx={cx} side="y" />
      ))}
      {[34, 92].map((cy) => (
        <Dormer key={`dx${cy}`} cx={cy} side="x" />
      ))}
      {/* chimneys */}
      <Box x={30} y={34} z={MZ + MH} w={14} d={12} h={20} c={{ t: '#c4573c', l: '#cf6448', r: '#a94b33' }} />
      <Box x={94} y={34} z={MZ + MH} w={14} d={12} h={20} c={{ t: '#c4573c', l: '#cf6448', r: '#a94b33' }} />
      <Bird x={36} y={40} z={MZ + MH + 20} s={1.25} />

      <HedgeY y={D + 34} x0={-28} x1={40} seed={51} r={6} />
      <HedgeY y={D + 34} x0={100} x1={W + 26} seed={55} r={6} />
      <HedgeX x={W + 30} y0={-24} y1={D + 20} seed={59} r={5.5} />
      <Tree x={-30} y={D + 22} s={1.05} seed={39} />
      <Tree x={W + 28} y={D + 24} s={0.75} seed={45} />
      {/* bench */}
      <Box x={10} y={D + 20} z={0} w={22} d={5} h={5} c={{ t: '#c98a4b', l: '#a86f3a', r: '#8a5a2e' }} />

      <Marker at={hover ? ALDER.unitPos(hover.floor, hover.idx, hover.n) : null} />
    </g>
  )
}
