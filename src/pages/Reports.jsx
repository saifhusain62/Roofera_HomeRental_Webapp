import { useEffect, useMemo } from 'react'
import { Download, TrendingUp, Building2, Wrench, DollarSign } from 'lucide-react'
import { motion } from 'framer-motion'
import { money } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal, EASE } from '../components/ui/motion'

function exportCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Reports() {
  const { buildings, repairs, leases, summary, toast } = useStore()

  useEffect(() => {
    document.title = 'Reports · Roofera'
  }, [])

  const monthlyTrend = useMemo(() => [
    { month: 'Jul', amount: 82400 },
    { month: 'Aug', amount: 84100 },
    { month: 'Sep', amount: 85300 },
    { month: 'Oct', amount: 86200 },
    { month: 'Nov', amount: 82200 },
    { month: 'Dec', amount: summary.rentIn, current: true },
  ], [summary.rentIn])

  const maxTrend = Math.max(...monthlyTrend.map((m) => m.amount), 1)

  const spendByCategory = useMemo(() => {
    const map = {}
    repairs.forEach((r) => {
      map[r.category] = (map[r.category] || 0) + (Number(r.cost) || 0)
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [repairs])

  const maxSpend = Math.max(...spendByCategory.map((x) => x[1]), 1)

  const handleExport = () => {
    const rows = [
      ['Building', 'Total Units', 'Rent In', 'Rent Due', 'Collection %', 'Expenses'],
      ...buildings.map((b) => [b.name, b.floors.flat().length, b.rentIn, b.rentDue, `${b.pct}%`, b.monthlyExpenses]),
    ]
    exportCSV('roofera-portfolio-report-dec-2026.csv', rows)
    toast('Portfolio report exported to CSV', 'lime')
  }

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">Live performance metrics</p>
          <h1 className="page-title">Reports</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-dark btn-md" onClick={handleExport}>
            <Download size={16} /> Export portfolio CSV
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Collection rate <TrendingUp size={15} /></div>
          <div className="kpi-value">{summary.pct}%</div>
          <div className="kpi-sub">{money(summary.rentIn)} of {money(summary.rentDue)}</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Occupancy <Building2 size={15} /></div>
          <div className="kpi-value">{summary.occupancyPct}%</div>
          <div className="kpi-sub">{summary.occupiedUnits} of {summary.totalUnits} homes</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Net owner payout <DollarSign size={15} /></div>
          <div className="kpi-value">{money(summary.ownerPayout)}</div>
          <div className="kpi-sub">After fees & operating expenses</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Maintenance spend <Wrench size={15} /></div>
          <div className="kpi-value">{money(summary.repairSpend)}</div>
          <div className="kpi-sub">{repairs.length} work orders logged</div>
        </Reveal>
      </div>

      <div className="two-col-eq">
        <Reveal className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Monthly rent collected</h2>
              <p className="card-sub">6-month trend · December updates live</p>
            </div>
          </div>
          <div className="col-chart">
            {monthlyTrend.map((m, i) => (
              <div className="col-item" key={m.month}>
                <span className="col-val tnum">${Math.round(m.amount / 1000)}k</span>
                <motion.div
                  className={`col-bar ${m.current ? 'now' : ''}`}
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(12, Math.round((m.amount / maxTrend) * 130))}px` }}
                  transition={{ duration: 0.6, delay: i * 0.06, ease: EASE }}
                />
                <span className="col-lbl">{m.month}</span>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="card" delay={0.06}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Collection by building</h2>
              <p className="card-sub">December progress toward rent due</p>
            </div>
          </div>
          <div className="bar-list">
            {buildings.map((b, i) => (
              <div key={b.id}>
                <div className="bar-row-top">
                  <b>{b.name}</b>
                  <span className="tnum">{money(b.rentIn)} / {money(b.rentDue)} ({b.pct}%)</span>
                </div>
                <div className="bar-track">
                  <motion.div
                    className={`bar-fill ${b.pct >= 80 ? 'lime' : ''}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${b.pct}%` }}
                    transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <div className="two-col-eq" style={{ marginTop: 'var(--gap)' }}>
        <Reveal className="card" delay={0.08}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Repair spend by category</h2>
              <p className="card-sub">December work order estimates</p>
            </div>
          </div>
          <div className="bar-list">
            {spendByCategory.map(([cat, amt], i) => (
              <div key={cat}>
                <div className="bar-row-top">
                  <b>{cat}</b>
                  <span className="tnum">{money(amt)}</span>
                </div>
                <div className="bar-track">
                  <motion.div
                    className={`bar-fill ${i === 0 ? 'brick' : i === 1 ? 'sky' : 'amber'}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round((amt / maxSpend) * 100)}%` }}
                    transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal className="card" delay={0.12}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Lease renewal funnel</h2>
              <p className="card-sub">{leases.length} leases expiring in the next 6 months</p>
            </div>
          </div>
          <div className="bar-list">
            {[
              ['Renewed', leases.filter((l) => l.status === 'renewed').length, 'lime'],
              ['Offer sent', leases.filter((l) => l.status === 'offer').length, 'sky'],
              ['No reply yet', leases.filter((l) => l.status === 'none').length, 'amber'],
              ['Moving out', leases.filter((l) => l.status === 'moving').length, 'brick'],
            ].map(([lbl, count, tone], i) => (
              <div key={lbl}>
                <div className="bar-row-top">
                  <b>{lbl}</b>
                  <span className="tnum">{count} leases</span>
                </div>
                <div className="bar-track">
                  <motion.div
                    className={`bar-fill ${tone}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round((count / Math.max(leases.length, 1)) * 100)}%` }}
                    transition={{ duration: 0.6, delay: i * 0.07, ease: EASE }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  )
}
