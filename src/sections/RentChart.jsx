import { useId, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CHART } from '../lib/data'
import { monotonePath } from '../lib/curve'
import { Reveal, EASE } from '../components/ui/motion'

const VW = 760
const VH = 300
const L = 44
const R = 742
const T = 40
const B = 262

const xAt = (i) => L + ((R - L) / (CHART.labels.length - 1)) * i
const yAt = (v) => B - (v / 100) * (B - T)

export default function RentChart() {
  const id = useId().replace(/:/g, '')
  const wrap = useRef(null)
  const [hi, setHi] = useState(null)

  const g = useMemo(() => {
    const dec = CHART.december.map((v, i) => [xAt(i), yAt(v)])
    const exp = CHART.expected.map((v, i) => (v == null ? null : [xAt(i), yAt(v)])).filter(Boolean)
    const nov = CHART.november.map((v, i) => [xAt(i), yAt(v)])
    const decPath = monotonePath(dec)
    const decArea = `${decPath} L${dec[dec.length - 1][0]} ${B} L${dec[0][0]} ${B} Z`
    const expPath = monotonePath(exp)
    const expArea = `${expPath} L${R} ${B} L${exp[0][0]} ${B} Z`
    return { dec, decPath, decArea, expPath, expArea, novPath: monotonePath(nov) }
  }, [])

  const today = CHART.today
  const tx = xAt(today)
  const ty = yAt(CHART.december[today])
  const gx = xAt(CHART.grace)

  const onMove = (e) => {
    const r = wrap.current.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * VW
    const i = Math.round(((vx - L) / (R - L)) * (CHART.labels.length - 1))
    setHi(Math.max(0, Math.min(CHART.labels.length - 1, i)))
  }

  const hv = hi == null ? null : {
    i: hi,
    x: xAt(hi),
    v: hi <= today ? CHART.december[hi] : CHART.expected[hi],
    nov: CHART.november[hi],
    actual: hi <= today,
  }

  return (
    <Reveal className="card" delay={0.08}>
      <div className="card-head">
        <div>
          <h2 className="card-title">December rent, day by day</h2>
          <p className="card-sub">How much of the month&rsquo;s $87,450 is in</p>
        </div>
        <div className="legend">
          <span>
            <i /> December
          </span>
          <span>
            <i className="dot" /> Expected
          </span>
          <span>
            <i className="thin" /> November
          </span>
        </div>
      </div>

      <div className="chart-wrap" ref={wrap} onMouseMove={onMove} onMouseLeave={() => setHi(null)}>
        <svg viewBox={`0 0 ${VW} ${VH}`} role="img" aria-label="Rent collected by day">
          <defs>
            <linearGradient id={`lime${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c5e86c" />
              <stop offset="1" stopColor="#eef7d6" />
            </linearGradient>
            <linearGradient id={`fog${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef2ef" />
              <stop offset="1" stopColor="#f6f8f5" stopOpacity="0.4" />
            </linearGradient>
            <clipPath id={`reveal${id}`}>
              <motion.rect
                x={L - 4}
                y={0}
                height={VH}
                initial={{ width: 0 }}
                whileInView={{ width: VW }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
              />
            </clipPath>
          </defs>

          {[0, 25, 50, 75, 100].map((v) => (
            <g key={v}>
              <line x1={L} x2={R + 18} y1={yAt(v)} y2={yAt(v)} stroke={v === 0 ? '#c3cdc3' : '#edf0ec'} strokeWidth="1" />
              <text x={L - 12} y={yAt(v) + 4} textAnchor="end" fontSize="11.5" fill="#475750">
                {v}%
              </text>
            </g>
          ))}

          <g clipPath={`url(#reveal${id})`}>
            <path d={g.expArea} fill={`url(#fog${id})`} />
            <path d={g.decArea} fill={`url(#lime${id})`} />
            <path d={g.novPath} fill="none" stroke="#4f786a" strokeWidth="1.5" />
            <path d={g.expPath} fill="none" stroke="#163f36" strokeWidth="3" strokeDasharray="0 6.5" strokeLinecap="round" />
            <path d={g.decPath} fill="none" stroke="#163f36" strokeWidth="3.2" strokeLinecap="round" />
          </g>

          {/* grace period */}
          <line x1={gx} x2={gx} y1={T - 12} y2={B} stroke="#88a99b" strokeDasharray="3 3" strokeWidth="1" />

          {/* x labels */}
          {CHART.labels.map((lab, i) => (
            <g key={i}>
              {i === today && <circle cx={xAt(i)} cy={B + 22} r={11} fill="#163f36" />}
              <text
                x={xAt(i)}
                y={B + 26}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={i === today ? 700 : 500}
                fill={i === today ? '#fff' : hv?.i === i ? '#182621' : '#475750'}
              >
                {lab}
              </text>
            </g>
          ))}

          {/* hover guide */}
          {hv && <line x1={hv.x} x2={hv.x} y1={T - 6} y2={B} stroke="#163f36" strokeOpacity=".18" />}
          {hv && <circle cx={hv.x} cy={yAt(hv.v)} r={5} fill="#fff" stroke="#163f36" strokeWidth="2" />}

          {/* today point */}
          <motion.circle
            cx={tx}
            cy={ty}
            fill="#c5e86c"
            stroke="#163f36"
            strokeWidth="2.6"
            initial={{ r: 0 }}
            whileInView={{ r: 6 }}
            viewport={{ once: true }}
            transition={{ delay: 1.4, type: 'spring', stiffness: 400, damping: 18 }}
          />
        </svg>

        <div className="chart-pill" style={{ left: `${(gx / VW) * 100}%`, top: `${((T - 22) / VH) * 100}%` }}>
          Grace period ends
        </div>

        <AnimatePresence mode="wait">
          {hv && hv.i !== today ? (
            <motion.div
              key={`h${hv.i}`}
              className="chart-tip-pos"
              style={{ left: `${(hv.x / VW) * 100}%`, top: `${(yAt(hv.v) / VH) * 100}%` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <div className="chart-tip">
              <b>
                {Math.round(hv.v)}% {hv.actual ? 'in' : 'expected'} · {CHART.labels[hv.i]}
              </b>
              <span>November: {Math.round(hv.nov)}%</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="today"
              className="chart-tip-pos"
              style={{ left: `${(tx / VW) * 100}%`, top: `${(ty / VH) * 100}%` }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="chart-tip">
                <b>78% in by today</b>
                <span>4 points ahead of November</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="chart-callout" style={{ left: `${((xAt(6) + 28) / VW) * 100}%`, top: `${(yAt(72) / VH) * 100}%` }}>
          <b>94% expected by Saturday</b>
          <span>Everyone except the 3 overdue homes</span>
        </div>
      </div>

      <div className="stats">
        {[
          ['Due by Saturday', '$12,300', '6 homes', '#b7ccc2'],
          ['Rest of part payments', '$2,000', '2 homes', '#f3c04b'],
          ['Overdue, December only', '$5,350', '3 homes', '#f0845f'],
        ].map(([l, v, n, c]) => (
          <div className="stat inset" key={l}>
            <div className="stat-label">
              <i style={{ background: c }} />
              {l}
            </div>
            <div className="stat-row">
              <b>{v}</b>
              <span>{n}</span>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  )
}
