import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Lock } from 'lucide-react'
import { Building } from '../components/buildings'
import { FLOW, money } from '../lib/data'
import { Reveal, EASE } from '../components/ui/motion'

const H = 262
const GAP_L = 12
const NODE = 6

function useWidth(ref) {
  const [w, setW] = useState(480)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return w
}

const band = (x0, x1, a0, a1, b0, b1) => {
  const xm = (x0 + x1) / 2
  return `M${x0} ${a0} C${xm} ${a0} ${xm} ${b0} ${x1} ${b0} L${x1} ${b1} C${xm} ${b1} ${xm} ${a1} ${x0} ${a1} Z`
}

export default function RentFlow() {
  const id = useId().replace(/:/g, '')
  const box = useRef(null)
  const W = useWidth(box)
  const [hot, setHot] = useState(null)

  const layout = useMemo(() => {
    const total = FLOW.sources.reduce((s, x) => s + x.total, 0)
    const k = (H - GAP_L * (FLOW.sources.length - 1)) / total
    let y = 0
    const src = FLOW.sources.map((s) => {
      const n = { ...s, y0: y, y1: y + s.total * k }
      y = n.y1 + GAP_L
      return n
    })
    const ownersH = FLOW.owners * k
    const feeH = Math.max(FLOW.fee * k, 14)
    const repH = Math.max(FLOW.repairs * k, 11)
    const dst = {
      owners: { y0: 0, y1: ownersH },
      fee: { y0: ownersH + 18, y1: ownersH + 18 + feeH },
      repairs: { y0: ownersH + 18 + feeH + 16, y1: ownersH + 18 + feeH + 16 + repH },
    }
    const scale = { owners: k, fee: feeH / FLOW.fee, repairs: repH / FLOW.repairs }
    const cursor = { owners: dst.owners.y0, fee: dst.fee.y0, repairs: dst.repairs.y0 }
    const flows = []
    src.forEach((s, i) => {
      let sy = s.y0
      ;['owners', 'fee', 'repairs'].forEach((kind) => {
        const hS = s[kind] * k
        const hT = s[kind] * scale[kind]
        flows.push({ i, kind, a0: sy, a1: sy + hS, b0: cursor[kind], b1: cursor[kind] + hT })
        sy += hS
        cursor[kind] += hT
      })
    })
    return { src, dst, flows }
  }, [])

  const x0 = NODE
  const x1 = W - NODE
  const color = { owners: `url(#own${id})`, fee: '#c5e86c', repairs: '#8db4d6' }

  return (
    <Reveal className="card">
      <div className="card-head">
        <div>
          <h2 className="card-title">Where the rent goes</h2>
          <p className="card-sub">$67,800 in so far, split three ways</p>
        </div>
        <button className="btn btn-soft btn-sm">
          <FileText size={15} /> Owner statements
        </button>
      </div>

      <div className="flow" style={{ height: H }}>
        <div className="flow-src">
          {layout.src.map((s, i) => (
            <div
              key={s.id}
              className="flow-src-item"
              style={{ top: (s.y0 + s.y1) / 2, opacity: hot == null || hot === i ? 1 : 0.45, transition: 'opacity .25s' }}
              onMouseEnter={() => setHot(i)}
              onMouseLeave={() => setHot(null)}
            >
              <div className="mini">
                <Building id={s.id} detail="low" title={s.name} />
              </div>
              <div>
                <b>{s.name}</b>
                <span>{money(s.total)}</span>
              </div>
            </div>
          ))}
        </div>

        <div ref={box} style={{ position: 'relative', height: H }}>
          <svg className="flow-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            <defs>
              <linearGradient id={`own${id}`} x1="0" x2="1">
                <stop offset="0" stopColor="#dbe6df" />
                <stop offset="1" stopColor="#b8cbc0" />
              </linearGradient>
              <clipPath id={`clip${id}`}>
                <motion.rect
                  x="0"
                  y="-10"
                  height={H + 20}
                  initial={{ width: 0 }}
                  whileInView={{ width: W }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
                />
              </clipPath>
            </defs>
            <g clipPath={`url(#clip${id})`}>
              {layout.flows
                .slice()
                .sort((a, b) => (a.kind === 'owners' ? -1 : 1) - (b.kind === 'owners' ? -1 : 1))
                .map((f) => (
                  <path
                    key={`${f.i}${f.kind}`}
                    d={band(x0, x1, f.a0, f.a1, f.b0, f.b1)}
                    fill={color[f.kind]}
                    opacity={hot == null ? (f.kind === 'owners' ? 0.85 : 0.95) : hot === f.i ? 1 : 0.22}
                    style={{ transition: 'opacity .25s' }}
                    onMouseEnter={() => setHot(f.i)}
                    onMouseLeave={() => setHot(null)}
                  />
                ))}
            </g>
            {layout.src.map((s) => (
              <rect key={s.id} x={0} y={s.y0} width={NODE} height={s.y1 - s.y0} rx={3} fill="#163f36" />
            ))}
            <rect x={W - NODE} y={layout.dst.owners.y0} width={NODE} height={layout.dst.owners.y1 - layout.dst.owners.y0} rx={3} fill="#163f36" />
            <rect x={W - NODE} y={layout.dst.fee.y0} width={NODE} height={layout.dst.fee.y1 - layout.dst.fee.y0} rx={3} fill="#c5e86c" />
            <rect x={W - NODE} y={layout.dst.repairs.y0} width={NODE} height={layout.dst.repairs.y1 - layout.dst.repairs.y0} rx={3} fill="#3f7fb0" />
          </svg>
        </div>

        <div className="flow-dst">
          <div className="flow-dst-item big" style={{ top: (layout.dst.owners.y0 + layout.dst.owners.y1) / 2 }}>
            <div className="lbl">Your owners</div>
            <b className="tnum">{money(FLOW.owners)}</b>
            <span>Goes out on December 10</span>
          </div>
          <div className="flow-dst-item small" style={{ top: (layout.dst.fee.y0 + layout.dst.fee.y1) / 2 }}>
            <span>Your 8% fee</span>
            <b>{money(FLOW.fee)}</b>
          </div>
          <div className="flow-dst-item small" style={{ top: (layout.dst.repairs.y0 + layout.dst.repairs.y1) / 2 }}>
            <span>Six repair bills</span>
            <b>{money(FLOW.repairs)}</b>
          </div>
        </div>
      </div>

      <div className="note-bar inset">
        <Lock size={17} />
        <div>
          <b>$82,300 in deposits sits in its own account</b>
          <span>It is never mixed with rent or owner money</span>
        </div>
        <button className="btn btn-white btn-md">View deposits</button>
      </div>
    </Reveal>
  )
}
