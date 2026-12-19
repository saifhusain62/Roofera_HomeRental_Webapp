import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Flame, Umbrella, DoorClosed, Droplets, Lightbulb } from 'lucide-react'
import { useStore } from '../lib/store'
import { NewRepairModal } from '../components/QuickModals'
import { Reveal, EASE } from '../components/ui/motion'

const ICONS = { flame: Flame, umbrella: Umbrella, door: DoorClosed, drops: Droplets, bulb: Lightbulb }

export default function Repairs() {
  const { repairs, summary } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const shown = repairs.slice(0, 5)

  return (
    <Reveal className="card">
      <div className="card-head">
        <div>
          <h2 className="card-title">Repairs</h2>
          <p className="card-sub">{summary.openRepairsCount} open, {summary.urgentRepairs} urgent</p>
        </div>
        <div className="action-row">
          <Link to="/repairs" className="btn btn-soft btn-sm">View all</Link>
          <button className="btn btn-dark btn-sm" onClick={() => setModalOpen(true)}>
            <Plus size={15} /> New repair
          </button>
        </div>
      </div>
      <div className="table" role="table">
        <div className="t-row t-head" role="row">
          <span>Job</span>
          <span>Home</span>
          <span>With</span>
          <span>Stage</span>
        </div>
        <div className="t-body">
          {shown.map((r, i) => {
            const Icon = ICONS[r.icon] || DoorClosed
            return (
              <motion.div
                className="t-row"
                role="row"
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.08 + i * 0.05, ease: EASE }}
              >
                <Link to="/repairs" className="job">
                  <span className={`task-ico ${r.hot ? 'hot' : ''}`}>
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <div>
                    <b>{r.title}</b>
                    <span>{r.sub}</span>
                  </div>
                </Link>
                <span>{r.home}</span>
                <span>{r.with}</span>
                <div>
                  <div className="stage-bars">
                    {[0, 1, 2, 3].map((s) => (
                      <motion.i
                        key={s}
                        className={s < r.stage ? 'on' : ''}
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        style={{ originX: 0 }}
                        transition={{ duration: 0.4, delay: 0.25 + i * 0.05 + s * 0.06, ease: EASE }}
                      />
                    ))}
                  </div>
                  <div className="stage-label">{r.label}</div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
      <NewRepairModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </Reveal>
  )
}
