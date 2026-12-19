import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarDays } from 'lucide-react'
import { Building } from '../components/buildings'
import { EMPTY_HOMES } from '../lib/data'
import { Reveal, EASE } from '../components/ui/motion'

export default function EmptyHomes() {
  return (
    <Reveal className="card" delay={0.08}>
      <div className="card-head">
        <div>
          <h2 className="card-title">Empty homes</h2>
          <p className="card-sub">3 of 48, worth $5,700 a month</p>
        </div>
        <Link to="/leasing" className="btn btn-soft btn-sm">Open leasing</Link>
      </div>
      <div className="empty-list">
        {EMPTY_HOMES.map((h, i) => (
          <motion.div
            key={h.title}
            initial={{ opacity: 0, x: 12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.07, ease: EASE }}
          >
            <Link to="/leasing" className="empty-item">
              <motion.div className="mini" whileHover={{ y: -3, scale: 1.05 }}>
                <Building id={h.id} detail="low" title={h.title} />
              </motion.div>
              <div>
                <b>{h.title}</b>
                <span>{h.sub}</span>
              </div>
              <span className={`chip ${h.chip[1]}`}>
                <i /> {h.chip[0]}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
      <div className="note-bar inset">
        <CalendarDays size={17} />
        <div>
          <b>Cedar Court 4B empties next</b>
          <span>Leo Martins leaves December 31</span>
        </div>
        <Link to="/leasing" className="btn btn-white btn-md">List it</Link>
      </div>
    </Reveal>
  )
}
