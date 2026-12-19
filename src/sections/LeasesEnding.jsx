import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { MONTHS } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal } from '../components/ui/motion'

const TITLE = { renewed: 'Renewed', offer: 'Offer sent', none: 'No reply yet', moving: 'Moving out' }

export default function LeasesEnding() {
  const { buildings, leases, sendAllLeaseOffers } = useStore()

  const counts = {
    renewed: leases.filter((l) => l.status === 'renewed').length,
    offer: leases.filter((l) => l.status === 'offer').length,
    none: leases.filter((l) => l.status === 'none').length,
    moving: leases.filter((l) => l.status === 'moving').length,
  }

  const rows = buildings.map((b) => {
    const bLeases = leases.filter((l) => l.buildingId === b.id)
    const cells = MONTHS.map((_, idx) => bLeases.find((l) => l.monthIdx === idx) || null)
    return { name: b.name, count: bLeases.length, cells }
  })

  return (
    <Reveal className="card" delay={0.08}>
      <div className="card-head">
        <div>
          <h2 className="card-title">Leases ending</h2>
          <p className="card-sub">{leases.length} homes in the next six months</p>
        </div>
        <button className="btn btn-soft btn-sm" onClick={sendAllLeaseOffers}>Send offers</button>
      </div>

      <div className="leases">
        <div className="leases-grid">
          <span />
          <div className="months">
            {MONTHS.map((m, i) => (
              <span key={m} className={i === 0 ? 'now' : ''}>
                {m}
              </span>
            ))}
          </div>
          {rows.map((row, ri) => (
            <div key={row.name} style={{ display: 'contents' }}>
              <div className="lease-name">
                <b>{row.name}</b>
                <span>{row.count} leases</span>
              </div>
              <div className="lease-track">
                {row.cells.map((c, ci) => (
                  <div className="lease-cell" key={ci}>
                    {c && (
                      <Link to="/leasing">
                        <motion.span
                          className={`lease-chip ${c.status}`}
                          title={`${row.name} ${c.unitId} · ${TITLE[c.status]}`}
                          initial={{ opacity: 0, scale: 0.6 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          whileHover={{ y: -2 }}
                          viewport={{ once: true }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22, delay: 0.15 + ri * 0.08 + ci * 0.05 }}
                        >
                          {c.unitId}
                        </motion.span>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="lease-legend">
          {[['renewed', 'Renewed'], ['offer', 'Offer sent'], ['none', 'No reply'], ['moving', 'Moving out']].map(([k, l]) => (
            <span key={k}>
              <i className={k} /> {l} <b>{counts[k]}</b>
            </span>
          ))}
        </div>
      </div>

      <div className="note-bar inset">
        <Clock size={17} />
        <div>
          <b>Maple Row 2 ends in 28 days</b>
          <span>The Brandt family has not replied</span>
        </div>
        <Link to="/leasing" className="btn btn-white btn-md">Follow up</Link>
      </div>
    </Reveal>
  )
}
