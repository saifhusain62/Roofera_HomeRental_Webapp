import { useEffect, useState } from 'react'
import { Plus, Flame, Umbrella, DoorClosed, Droplets, Lightbulb, Check, Trash2, Wrench, ShieldAlert, DollarSign } from 'lucide-react'
import { money } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal } from '../components/ui/motion'
import { NewRepairModal } from '../components/QuickModals'

const ICONS = { flame: Flame, umbrella: Umbrella, door: DoorClosed, drops: Droplets, bulb: Lightbulb }
const FILTERS = [
  ['all', 'All'],
  ['urgent', 'Urgent'],
  ['approval', 'Needs approval'],
  ['open', 'Open'],
  ['done', 'Completed'],
]

export default function RepairsPage() {
  const { repairs, vendors, summary, approveRepair, updateRepairStage, deleteRepair } = useStore()
  const [filter, setFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    document.title = 'Repairs · Roofera'
  }, [])

  const filtered = repairs.filter((r) => {
    if (filter === 'urgent') return r.hot
    if (filter === 'approval') return !r.approved
    if (filter === 'open') return r.stage < 4
    if (filter === 'done') return r.stage === 4
    return true
  })

  const needsApproval = repairs.filter((r) => !r.approved).length

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">Work orders, quotes & vendors</p>
          <h1 className="page-title">Repairs</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-dark btn-md" onClick={() => setModalOpen(true)}>
            <Plus size={16} /> New repair
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Open work orders <Wrench size={15} /></div>
          <div className="kpi-value">{summary.openRepairsCount}</div>
          <div className="kpi-sub">{repairs.length} total logged</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Urgent <Flame size={15} /></div>
          <div className="kpi-value">{summary.urgentRepairs}</div>
          <div className="kpi-sub">Flagged for same-day response</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Needs approval <ShieldAlert size={15} /></div>
          <div className="kpi-value">{needsApproval}</div>
          <div className="kpi-sub">Over $400 auto-approval limit</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Estimated spend <DollarSign size={15} /></div>
          <div className="kpi-value">{money(summary.repairSpend)}</div>
          <div className="kpi-sub">December work orders</div>
        </Reveal>
      </div>

      <div className="two-col">
        <Reveal className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Work orders</h2>
              <p className="card-sub">Approve quotes or advance jobs through all 4 stages</p>
            </div>
          </div>

          <div className="toolbar" style={{ marginTop: 14 }}>
            <div className="pill-group">
              {FILTERS.map(([k, lbl]) => (
                <button key={k} className={`pill ${filter === k ? 'is-active' : ''}`} onClick={() => setFilter(k)}>
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="stack-list">
            {filtered.map((r) => {
              const Icon = ICONS[r.icon] || DoorClosed
              return (
                <div className="list-card" key={r.id}>
                  <div className="list-card-main">
                    <span className={`task-ico ${r.hot ? 'hot' : ''}`} style={{ width: 38, height: 38 }}>
                      <Icon size={17} strokeWidth={2} />
                    </span>
                    <div>
                      <b style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {r.title}
                        {r.hot && <span className="chip chip-brick"><i /> Urgent</span>}
                        {!r.approved && <span className="chip chip-amber"><i /> Quote {money(r.cost)}</span>}
                        {r.stage === 4 && <span className="chip chip-lime"><i /> Completed</span>}
                      </b>
                      <span>{r.home} · Assigned to {r.with} · {money(r.cost)}</span>
                      {r.notes && <span>{r.notes}</span>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
                        <div className="stage-bars">
                          {[0, 1, 2, 3].map((s) => (
                            <i key={s} className={s < r.stage ? 'on' : ''} />
                          ))}
                        </div>
                        <span className="card-sub">{r.label}</span>
                      </div>
                    </div>
                  </div>
                  <div className="action-row">
                    {!r.approved && (
                      <button className="btn btn-dark btn-sm" onClick={() => approveRepair(r.id)}>
                        <Check size={14} /> Approve {money(r.cost)}
                      </button>
                    )}
                    {r.stage < 4 && r.approved && (
                      <button className="btn btn-white btn-sm" onClick={() => updateRepairStage(r.id, r.stage + 1)}>
                        Advance stage
                      </button>
                    )}
                    {r.stage < 4 && (
                      <button className="btn btn-soft btn-sm" onClick={() => updateRepairStage(r.id, 4)}>
                        Complete
                      </button>
                    )}
                    <button className="btn btn-soft btn-sm" onClick={() => deleteRepair(r.id)} aria-label={`Delete ${r.title}`}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && <div className="empty-state">No work orders match this filter.</div>}
          </div>
        </Reveal>

        <Reveal className="card" delay={0.06}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Vendors</h2>
              <p className="card-sub">Trusted contractors & in-house staff</p>
            </div>
          </div>
          <div className="stack-list">
            {vendors.map((v) => (
              <div className="inset" style={{ padding: 14 }} key={v.id}>
                <div className="card-head" style={{ alignItems: 'center' }}>
                  <div>
                    <b style={{ fontSize: 14.5 }}>{v.name}</b>
                    <div className="card-sub">{v.specialty} · {v.phone}</div>
                  </div>
                  <span className={`chip ${v.insuranceStatus.includes('Expiring') ? 'chip-brick' : 'chip-lime'}`}>
                    <i /> {v.insuranceStatus}
                  </span>
                </div>
                <div className="card-sub" style={{ marginTop: 6 }}>Rating: {v.rating.toFixed(1)} / 5.0</div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      <NewRepairModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
