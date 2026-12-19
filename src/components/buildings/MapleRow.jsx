import { Poly, Box, Tree, HedgeY, Ground, Shadow, Bird, Pin, P, faceX, faceY, top } from './parts'

// Maple Row — six painted row houses
const HW = 42
const D = 66
const R = 28

const HOUSES = [
  { h: 60, wall: '#f2e3c4', side: '#dcc9a4', roof: '#5d6567', roofS: '#4b5254', door: '#2f6b4f', chim: true },
  { h: 56, wall: '#c75b3d', side: '#a9472f', roof: '#7a4b3a', roofS: '#633b2d', door: '#f2e3c4' },
  { h: 62, wall: '#e8906f', side: '#c87556', roof: '#5d6567', roofS: '#4b5254', door: '#3a5560', chim: true },
  { h: 58, wall: '#93a89d', side: '#788b81', roof: '#7a4b3a', roofS: '#633b2d', door: '#c75b3d' },
  { h: 60, wall: '#e9c55c', side: '#c9a744', roof: '#5d6567', roofS: '#4b5254', door: '#2f6b4f', chim: true },
  { h: 56, wall: '#f4f1ea', side: '#d9d4c8', roof: '#8a4a36', roofS: '#6e3a2a', door: '#3f6fa0' },
]

export const MAPLE = {
  viewBox: [-140, -110, 440, 325],
  anchors: [],
  pins: HOUSES.map((hs, i) => P(i * HW + HW / 2, D, hs.h + R + 18)),
}

function Win({ x0, x1, z0, z1 }) {
  return (
    <g>
      <Poly p={faceY(D, x0 - 1.6, x1 + 1.6, z0 - 1.6, z1 + 1.6)} fill="#fbf8f1" />
      <Poly p={faceY(D, x0, x1, z0, z1)} fill="#2d3936" />
      <Poly p={faceY(D, (x0 + x1) / 2 - 0.6, (x0 + x1) / 2 + 0.6, z0, z1)} fill="#fbf8f1" />
    </g>
  )
}

function House({ i, hs, detail }) {
  const x0 = i * HW
  const x1 = x0 + HW
  const xm = x0 + HW / 2
  const { h } = hs
  return (
    <g>
      {/* right wall + right gable edge */}
      <Poly p={faceX(x1, 0, D, 0, h)} fill={hs.side} />
      {/* roof slopes */}
      <Poly
        p={[
          [x0 - 1, 0, h - 1],
          [xm, 0, h + R],
          [xm, D + 2, h + R],
          [x0 - 1, D + 2, h - 1],
        ]}
        fill={hs.roofS}
      />
      <Poly
        p={[
          [xm, 0, h + R],
          [x1 + 1, 0, h - 1],
          [x1 + 1, D + 2, h - 1],
          [xm, D + 2, h + R],
        ]}
        fill={hs.roof}
      />
      {hs.chim && <Box x={x0 + 8} y={18} z={h + 6} w={7} d={7} h={R} c={{ t: '#b7563c', l: '#c8644a', r: '#9f4a33' }} />}
      {/* front facade + gable */}
      <Poly
        p={[
          [x0, D, 0],
          [x1, D, 0],
          [x1, D, h],
          [xm, D, h + R - 2],
          [x0, D, h],
        ]}
        fill={hs.wall}
      />
      {/* gable trim */}
      <Poly
        p={[
          [x0 - 1, D + 2, h - 1],
          [xm, D + 2, h + R],
          [x1 + 1, D + 2, h - 1],
          [x1 + 1, D + 2, h - 3.5],
          [xm, D + 2, h + R - 3],
          [x0 - 1, D + 2, h - 3.5],
        ]}
        fill="#fbf8f1"
      />
      {/* windows */}
      <Win x0={x0 + 6} x1={x0 + 18} z0={h - 26} z1={h - 8} />
      <Win x0={x1 - 18} x1={x1 - 6} z0={h - 26} z1={h - 8} />
      <Win x0={x1 - 18} x1={x1 - 6} z0={6} z1={24} />
      {/* attic window */}
      <Poly p={faceY(D, xm - 4, xm + 4, h + 3, h + 11)} fill="#fbf8f1" />
      <Poly p={faceY(D, xm - 2.6, xm + 2.6, h + 4.4, h + 9.6)} fill="#2d3936" />
      {/* door */}
      <Poly p={faceY(D, x0 + 7, x0 + 18, 0, 26)} fill="#fbf8f1" />
      <Poly p={faceY(D, x0 + 8.5, x0 + 16.5, 0, 24.5)} fill={hs.door} />
      <Box x={x0 + 5} y={D} z={0} w={15} d={6} h={2.5} c={{ t: '#efe6d2', l: '#e1d4b8', r: '#cbbd9f' }} />
      {detail !== 'low' && <Poly p={faceY(D, x0, x1, 0, 3)} fill="rgba(0,0,0,.08)" />}
    </g>
  )
}

export function MapleArt({ hover, detail = 'high', units }) {
  return (
    <g>
      <Shadow x0={0} x1={HW * 6} y0={0} y1={D} len={80} />
      <Ground x0={-34} x1={HW * 6 + 34} y0={-26} y1={D + 46} />
      <Poly p={top(0.4, -29, HW * 6 + 29, D + 10, D + 22)} fill="#efe6d2" />
      <Tree x={-14} y={-6} s={0.75} seed={5} />
      <Tree x={HW * 6 + 10} y={-4} s={0.7} seed={9} />
      {HOUSES.map((hs, i) => (
        <House key={i} i={i} hs={hs} detail={detail} />
      ))}
      <Bird x={HW * 0.5} y={30} z={HOUSES[0].h + R} s={1.05} flip />
      <HedgeY y={D + 34} x0={40} x1={HW * 6 + 20} seed={31} r={5.5} />
      <Tree x={-22} y={D + 26} s={0.95} seed={17} />
      {/* bench */}
      <Box x={150} y={D + 26} z={0} w={20} d={5} h={5} c={{ t: '#c98a4b', l: '#a86f3a', r: '#8a5a2e' }} />
      {units &&
        MAPLE.pins.map((at, i) => (
          <Pin key={i} at={at} label={units[i].id} dot={units[i].dot} active={hover && hover.idx === i} />
        ))}
    </g>
  )
}
