import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CircleDollarSign, FileText, ShieldCheck, KeyRound, Check } from 'lucide-react'
import { Building } from '../components/buildings'
import { TASKS } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal, EASE } from '../components/ui/motion'

const ICONS = { dollar: CircleDollarSign, file: FileText, shield: ShieldCheck, key: KeyRound }
const TASK_LINKS = ['/money', '/leasing', '/documents', '/leasing']

export default function NeedsToday() {
  const { repairs, approveRepair } = useStore()
  const boiler = repairs.find((r) => r.id === 'rep-1')
  const boilerApproved = boiler?.approved

  return (
    <Reveal className="card">
      <div className="card-head">
        <div>
          <h2 className="card-title">Needs you today</h2>
          <p className="card-sub">{boilerApproved ? 4 : 5} things only you can move forward</p>
        </div>
        <Link to="/repairs" className="btn btn-soft btn-sm">See all</Link>
      </div>

      <motion.div className="urgent" whileHover="hover" initial="rest" animate="rest">
        <span className={`chip ${boilerApproved ? 'chip-lime' : 'chip-brick'}`}>
          <i /> {boilerApproved ? 'Approved' : 'Urgent'}
        </span>
        <h3>{boilerApproved ? 'Boiler repair scheduled' : 'Approve the boiler repair'}</h3>
        <p>
          {boilerApproved
            ? 'Northside Heating has been approved for $480 and notified to repair Harbor Lofts 2C today.'
            : 'Harbor Lofts 2C has no heat. Northside Heating can fix it today for $480, over your $400 limit.'}
        </p>
        <div className="actions">
          {boilerApproved ? (
            <Link to="/repairs" className="btn btn-dark btn-md">
              <Check size={16} /> View work order
            </Link>
          ) : (
            <motion.button className="btn btn-dark btn-md" whileTap={{ scale: 0.97 }} onClick={() => approveRepair('rep-1')}>
              Approve $480
            </motion.button>
          )}
          <Link to="/repairs" className="btn btn-white btn-md">
            Other quotes
          </Link>
        </div>
        <motion.div className="urgent-art" variants={{ rest: { y: 0, rotate: 0 }, hover: { y: -6, rotate: -1 } }} transition={{ duration: 0.5, ease: EASE }}>
          <Building id="harbor-lofts" detail="low" title="Harbor Lofts" />
        </motion.div>
      </motion.div>

      <div className="task-list">
        {TASKS.map((t, i) => {
          const Icon = ICONS[t.icon]
          return (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 + i * 0.06, ease: EASE }}
            >
              <Link to={TASK_LINKS[i] || '/overview'} className="task">
                <span className="task-ico">
                  <Icon size={15} strokeWidth={2} />
                </span>
                <span className="task-body">
                  <b>{t.title}</b>
                  <span>{t.sub}</span>
                </span>
                <span className="task-meta">
                  {t.meta} <ArrowRight size={16} />
                </span>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </Reveal>
  )
}
