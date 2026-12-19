import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Building, GEOMETRY } from '../components/buildings'
import { BUILDINGS, STATUS } from '../lib/data'
import { vbToPx } from '../lib/iso'
import { CountUp, Bar, EASE } from '../components/ui/motion'
import { useStore } from '../lib/store'
import { RecordPaymentModal } from '../components/QuickModals'
import UnitCard from './UnitCard'

// where each building sits inside the scene (fractions of the scene box)
const FIT = {
  'cedar-court': { x: 0, y: -0.02, w: 1, h: 1.02 },
  'harbor-lofts': { x: 0.02, y: 0.14, w: 0.98, h: 0.84 },
  'maple-row': { x: 0.06, y: 0.24, w: 0.86, h: 0.66 },
  'the-alder': { x: 0.04, y: -0.01, w: 0.96, h: 1 },
}

const stagger = (i) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: 0.08 + i * 0.07, ease: EASE },
})

export default function Hero() {
  const { buildings: BUILDINGS, summary, remindAll } = useStore()
  const [active, setActive] = useState('cedar-court')
  const [hover, setHover] = useState(null)
  const [payOpen, setPayOpen] = useState(false)
  const [geo, setGeo] = useState({ lines: [], cardTop: null })
  const heroRef = useRef(null)
  const sceneRef = useRef(null)
  const rightRef = useRef(null)
  const cardRef = useRef(null)
  const rowRefs = useRef([])

  const b = BUILDINGS.find((x) => x.id === active)
  const others = BUILDINGS.filter((x) => x.id !== active)

  const compute = useCallback(() => {
    const hero = heroRef.current
    const scene = sceneRef.current
    const right = rightRef.current
    const card = cardRef.current
    if (!hero || !scene || !right || !card) return
    const wide = window.matchMedia('(min-width: 1181px)').matches
    if (!wide) {
      setGeo({ lines: [], cardTop: null })
      return
    }
    const g = GEOMETRY[active]
    const f = FIT[active]
    const sw = scene.offsetWidth * f.w
    const sh = scene.offsetHeight * f.h
    const sx = scene.offsetLeft + scene.offsetWidth * f.x
    const sy = scene.offsetTop + scene.offsetHeight * f.y
    const anchors = g.anchors.map((a) => {
      const [x, y] = vbToPx(a, g.viewBox, sw, sh)
      return [sx + x, sy + y]
    })
    const rows = rowRefs.current.slice(0, b.floors.length).filter(Boolean)
    // row centres relative to the card's top
    const rowY = rows.map((r) => {
      let y = r.offsetTop + r.offsetHeight / 2
      let p = r.offsetParent
      while (p && p !== card) {
        y += p.offsetTop
        p = p.offsetParent
      }
      return y
    })
    const heroH = hero.offsetHeight
    const cardH = card.offsetHeight
    let top
    if (anchors.length && rowY.length) {
      const aMid = (Math.min(...anchors.map((a) => a[1])) + Math.max(...anchors.map((a) => a[1]))) / 2
      const rMid = (Math.min(...rowY) + Math.max(...rowY)) / 2
      top = aMid - right.offsetTop - rMid
    } else {
      top = 0
    }
    top = Math.max(0, Math.min(top, heroH - right.offsetTop - cardH - 8))
    const cardLeft = right.offsetLeft
    const lines = []
    if (anchors.length) {
      rows.forEach((r, i) => {
        const floor = parseInt(r.dataset.floor, 10)
        const a = anchors[floor - 1]
        if (!a) return
        const y = right.offsetTop + top + rowY[i]
        lines.push({ floor, a, b: [cardLeft + 1, y] })
      })
    }
    setGeo({ lines, cardTop: top })
  }, [active, b])

  useLayoutEffect(() => {
    compute()
  }, [compute])

  useEffect(() => {
    const ro = new ResizeObserver(() => compute())
    ;[heroRef, sceneRef, cardRef].forEach((r) => r.current && ro.observe(r.current))
    window.addEventListener('resize', compute)
    document.fonts?.ready?.then(compute)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', compute)
    }
  }, [compute])

  const pick = (id) => {
    setHover(null)
    setActive(id)
  }

  const fit = FIT[active]
  const mapleUnits = b.compact ? b.floors.flat().map((u) => ({ id: u.id, dot: STATUS[u.status].dot === '#ffffff' ? '#c3cdc3' : STATUS[u.status].dot })) : null

  return (
    <section className="hero" ref={heroRef}>
      <div className="hero-left">
        <motion.p className="hero-date" {...stagger(0)}>
          Thursday, December 3
        </motion.p>
        <motion.h1 className="hero-hello" {...stagger(1)}>
          Good morning, Nora
        </motion.h1>
        <motion.div className="hero-figure" {...stagger(2)}>
          <CountUp className="hero-amount" value={summary.rentIn} format={(n) => '$' + Math.round(n).toLocaleString('en-US')} duration={1.1} />
          <motion.span className="chip chip-lime" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 380, damping: 20 }}>
            <i />
            {summary.pct}%
          </motion.span>
        </motion.div>
        <motion.p className="hero-of" {...stagger(3)}>
          of December&rsquo;s ${summary.rentDue.toLocaleString('en-US')} rent is in
        </motion.p>
        <motion.div {...stagger(4)}>
          <Bar pct={summary.pct} delay={0.4} />
        </motion.div>
        <motion.p className="hero-owe" {...stagger(5)}>
          {summary.stillToPay} households still owe ${summary.outstanding.toLocaleString('en-US')}. Grace period ends Saturday.
        </motion.p>
        <motion.div className="hero-actions" {...stagger(6)}>
          <motion.button className="btn btn-dark" whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} onClick={() => setPayOpen(true)}>
            <Plus size={18} strokeWidth={2.2} /> Record a payment
          </motion.button>
          <motion.button className="btn btn-white" whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} onClick={remindAll}>
            Remind all {summary.stillToPay}
          </motion.button>
        </motion.div>

        <LayoutGroup>
          <motion.div className="thumbs" {...stagger(7)}>
            {others.map((o) => (
              <motion.button
                layout
                key={o.id}
                className="thumb"
                onClick={() => pick(o.id)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                aria-label={`Show ${o.name}`}
              >
                <div className="thumb-img">
                  <Building id={o.id} detail="low" className="thumb-svg" title={o.name} />
                </div>
                <span className="thumb-name">{o.name}</span>
                <span className="thumb-pct">{o.pct}% in</span>
                <div className="bar">
                  <span style={{ width: `${o.pct}%` }} />
                </div>
              </motion.button>
            ))}
          </motion.div>
        </LayoutGroup>
      </div>

      <div className="scene" ref={sceneRef}>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            className="scene-stage"
            style={{ left: `${fit.x * 100}%`, top: `${fit.y * 100}%`, width: `${fit.w * 100}%`, height: `${fit.h * 100}%`, right: 'auto', bottom: 'auto' }}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98, transition: { duration: 0.22 } }}
            transition={{ duration: 0.8, ease: EASE }}
            onAnimationComplete={compute}
          >
            <Building id={active} hover={hover} units={mapleUnits} title={b.name} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="hero-right" ref={rightRef}>
        <UnitCard
          ref={cardRef}
          b={b}
          hover={hover}
          setHover={setHover}
          rowRefs={rowRefs}
          style={geo.cardTop == null ? undefined : { position: 'absolute', left: 0, right: 0, top: geo.cardTop, transition: 'top .6s cubic-bezier(.22,1,.36,1)' }}
        />
      </div>

      <svg className="connectors" aria-hidden="true">
        {geo.lines.map((l) => {
          const [ax, ay] = l.a
          const [bx, by] = l.b
          const dx = bx - ax
          const d = `M${ax} ${ay} C${ax + dx * 0.55} ${ay} ${bx - dx * 0.45} ${by} ${bx} ${by}`
          const on = hover && hover.floor === l.floor
          return (
            <g key={`${active}-${l.floor}`}>
              <motion.path
                d={d}
                fill="none"
                stroke={on ? '#163f36' : '#4f786a'}
                strokeWidth={on ? 1.8 : 1}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: on ? 1 : 0.75 }}
                transition={{ duration: 0.9, delay: 0.35 + (l.floor - 1) * 0.05, ease: EASE }}
              />
              <motion.circle
                cx={ax}
                cy={ay}
                fill={on ? '#c5e86c' : '#fff'}
                stroke="#163f36"
                strokeWidth={on ? 2.4 : 1.6}
                initial={{ r: 0 }}
                animate={{ r: on ? 6 : 4.2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 26, delay: on ? 0 : 0.3 }}
              />
            </g>
          )
        })}
      </svg>
      <RecordPaymentModal open={payOpen} onClose={() => setPayOpen(false)} defaultBuildingId={active} />
    </section>
  )
}
