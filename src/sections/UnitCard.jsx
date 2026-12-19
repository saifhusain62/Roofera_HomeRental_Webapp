import { forwardRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { STATUS, money } from '../lib/data'
import { Bar, EASE } from '../components/ui/motion'

const UnitCard = forwardRef(function UnitCard({ b, hover, setHover, rowRefs, style }, ref) {
  const navigate = useNavigate()
  const floorNo = (row) => (b.compact ? null : parseInt(row[0].id, 10))
  return (
    <motion.div ref={ref} className={`unit-card ${b.compact ? 'compact' : ''}`} style={style}>
      <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
        <div className="card-head">
          <div>
            <h3 className="card-title">{b.name}</h3>
            <p className="card-sub">{b.meta}</p>
          </div>
          <Link to={`/portfolio?building=${b.id}`} className="round-btn" aria-label={`Open ${b.name}`}>
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="floors" onMouseLeave={() => setHover(null)}>
          {b.floors.map((row, ri) => {
            const f = floorNo(row)
            return (
              <div className="floor" key={ri} ref={(el) => (rowRefs.current[ri] = el)} data-floor={f ?? ''}>
                {!b.compact && <span className="floor-no">{f}</span>}
                <div className="floor-units" style={{ gridTemplateColumns: `repeat(${b.cols}, 1fr)` }}>
                  {row.map((u, ui) => {
                    const st = STATUS[u.status]
                    const h = b.compact ? { idx: ri * b.cols + ui } : { floor: f, idx: ui, n: row.length }
                    const isHover = hover && (b.compact ? hover.idx === h.idx : hover.floor === f && hover.idx === ui)
                    return (
                      <motion.button
                        key={u.id}
                        className={`unit ${st.cls} ${isHover ? 'is-hover' : ''}`}
                        onMouseEnter={() => setHover(h)}
                        onFocus={() => setHover(h)}
                        onClick={() => navigate(`/portfolio?building=${b.id}&unit=${u.id}`)}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.35, delay: 0.05 + (ri * row.length + ui) * 0.018, ease: EASE }}
                      >
                        <b>
                          <i />
                          {u.id}
                        </b>
                        {st.label}
                      </motion.button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <div className="rent-in">
          <div className="rent-in-row">
            <b>Rent in</b>
            <span>
              {money(b.rentIn)} of {money(b.rentDue)}
            </span>
          </div>
          <Bar pct={(b.rentIn / b.rentDue) * 100} />
          <Link to={`/residents?building=${b.id}`}>{b.stillToPay} homes still to pay</Link>
        </div>
      </motion.div>
    </motion.div>
  )
})

export default UnitCard
