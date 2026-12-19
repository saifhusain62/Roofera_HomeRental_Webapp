import { useEffect, useMemo, useState } from 'react'
import { Plus, Download, DollarSign, ArrowUpRight, Wallet, Wrench, Bell } from 'lucide-react'
import { money } from '../lib/data'
import { useStore } from '../lib/store'
import { Bar, Reveal } from '../components/ui/motion'
import { RecordPaymentModal } from '../components/QuickModals'

function downloadCSV(filename, rows) {
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export default function Money() {
  const { buildings, payments, summary, remindAll, toast } = useStore()
  const [methodFilter, setMethodFilter] = useState('All')
  const [buildingFilter, setBuildingFilter] = useState('all')
  const [payOpen, setPayOpen] = useState(false)

  useEffect(() => {
    document.title = 'Money · Roofera'
  }, [])

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      if (methodFilter !== 'All' && p.method !== methodFilter) return false
      if (buildingFilter !== 'all' && p.buildingId !== buildingFilter) return false
      return true
    })
  }, [payments, methodFilter, buildingFilter])

  const exportLedger = () => {
    const rows = [
      ['Date', 'Building', 'Unit', 'Resident', 'Method', 'Amount', 'Status'],
      ...filteredPayments.map((p) => [p.date, p.buildingName, p.unitId, p.residentName, p.method, p.amount, p.status]),
    ]
    downloadCSV('roofera-ledger-dec-2026.csv', rows)
    toast('Ledger exported to CSV', 'lime')
  }

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">December 2026 rent & owner payouts</p>
          <h1 className="page-title">Money</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-white btn-md" onClick={exportLedger}>
            <Download size={16} /> Export CSV
          </button>
          <button className="btn btn-white btn-md" onClick={remindAll}>
            <Bell size={16} /> Remind owing
          </button>
          <button className="btn btn-dark btn-md" onClick={() => setPayOpen(true)}>
            <Plus size={16} /> Record payment
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Rent collected <DollarSign size={15} /></div>
          <div className="kpi-value">{money(summary.rentIn)}</div>
          <div className="kpi-sub">{summary.pct}% of {money(summary.rentDue)} due</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Outstanding <ArrowUpRight size={15} /></div>
          <div className="kpi-value">{money(summary.outstanding)}</div>
          <div className="kpi-sub">{summary.stillToPay} households still to pay</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Owner payouts <Wallet size={15} /></div>
          <div className="kpi-value">{money(summary.ownerPayout)}</div>
          <div className="kpi-sub">After fees & repairs reserve</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Fees & repairs <Wrench size={15} /></div>
          <div className="kpi-value">{money(summary.managementFees + summary.repairSpend)}</div>
          <div className="kpi-sub">{money(summary.managementFees)} fee (8%) · {money(summary.repairSpend)} repairs</div>
        </Reveal>
      </div>

      <div className="two-col">
        <Reveal className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Payment ledger</h2>
              <p className="card-sub">Live rent receipts and partial payments</p>
            </div>
          </div>

          <div className="toolbar" style={{ marginTop: 14 }}>
            <div className="pill-group">
              <button className={`pill ${buildingFilter === 'all' ? 'is-active' : ''}`} onClick={() => setBuildingFilter('all')}>All</button>
              {buildings.map((b) => (
                <button key={b.id} className={`pill ${buildingFilter === b.id ? 'is-active' : ''}`} onClick={() => setBuildingFilter(b.id)}>
                  {b.name}
                </button>
              ))}
            </div>
            <div className="pill-group">
              {['All', 'ACH', 'Card', 'Transfer', 'Check'].map((m) => (
                <button key={m} className={`pill ${methodFilter === m ? 'is-active' : ''}`} onClick={() => setMethodFilter(m)}>
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Resident</th>
                  <th>Home</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.date}</td>
                    <td><b>{p.residentName}</b></td>
                    <td>{p.buildingName} {p.unitId}</td>
                    <td><span className="tag">{p.method}</span></td>
                    <td>
                      <span className={`chip ${p.status === 'paid' ? 'chip-lime' : 'chip-amber'}`}>
                        <i /> {p.status === 'paid' ? 'Paid' : 'Partial'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }} className="tnum"><b>{money(p.amount)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredPayments.length === 0 && <div className="empty-state">No payments match this filter.</div>}
          </div>
        </Reveal>

        <Reveal className="card" delay={0.06}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Owner payouts by building</h2>
              <p className="card-sub">Net distribution after 8% fee & expenses</p>
            </div>
          </div>
          <div className="stack-list">
            {buildings.map((b) => {
              const fee = Math.round(b.rentIn * b.feeRate)
              const net = Math.max(0, b.rentIn - fee - b.monthlyExpenses)
              return (
                <div className="inset" style={{ padding: 16 }} key={b.id}>
                  <div className="card-head" style={{ alignItems: 'center' }}>
                    <div>
                      <b style={{ fontSize: 15 }}>{b.name}</b>
                      <div className="card-sub">{b.owner}</div>
                    </div>
                    <b className="tnum" style={{ fontSize: 18 }}>{money(net)}</b>
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <Bar pct={b.pct} />
                  </div>
                  <div className="bld-meta-row" style={{ marginTop: 8 }}>
                    <span>In: <b>{money(b.rentIn)}</b></span>
                    <span>Fee: <b>{money(fee)}</b></span>
                    <span>Expenses: <b>{money(b.monthlyExpenses)}</b></span>
                  </div>
                </div>
              )
            })}
          </div>
        </Reveal>
      </div>

      <RecordPaymentModal open={payOpen} onClose={() => setPayOpen(false)} />
    </div>
  )
}
