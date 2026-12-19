import { useEffect, useState } from 'react'
import { Plus, KeyRound, UserCheck, CalendarDays, Send } from 'lucide-react'
import { Building } from '../components/buildings'
import { money } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal } from '../components/ui/motion'
import Modal from '../components/ui/Modal'

const STAGES = ['All', 'Applied', 'Touring', 'Approved', 'Declined']

export default function Leasing() {
  const {
    buildings,
    applicants,
    leases,
    reviewApplicant,
    addApplicant,
    updateLeaseStatus,
    sendAllLeaseOffers,
    toggleUnitListed,
  } = useStore()

  const [stageFilter, setStageFilter] = useState('All')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    buildingId: 'cedar-court',
    unitId: '6A',
    income: '78000',
    creditScore: '740',
    moveIn: '2027-01-01',
    notes: '',
  })

  useEffect(() => {
    document.title = 'Leasing · Roofera'
  }, [])

  const vacantUnits = buildings.flatMap((b) =>
    b.floors
      .flat()
      .filter((u) => u.status === 'vacant' || u.status === 'empty')
      .map((u) => ({ ...u, buildingId: b.id, buildingName: b.name }))
  )

  const filteredApplicants = applicants.filter((a) => stageFilter === 'All' || a.stage === stageFilter)
  const pendingLeases = leases.filter((l) => l.status === 'none').length
  const renewedLeases = leases.filter((l) => l.status === 'renewed').length

  const submitApplicant = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    addApplicant(form)
    setForm({ ...form, name: '', email: '', phone: '', notes: '' })
    setAddOpen(false)
  }

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">Vacancies, applicants & renewals</p>
          <h1 className="page-title">Leasing</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-white btn-md" onClick={sendAllLeaseOffers}>
            <Send size={16} /> Send all renewal offers
          </button>
          <button className="btn btn-dark btn-md" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> Add applicant
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Vacant homes <KeyRound size={15} /></div>
          <div className="kpi-value">{vacantUnits.length}</div>
          <div className="kpi-sub">{vacantUnits.filter((v) => v.listed).length} actively listed</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Applications <UserCheck size={15} /></div>
          <div className="kpi-value">{applicants.length}</div>
          <div className="kpi-sub">{applicants.filter((a) => a.stage === 'Applied').length} waiting review</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Renewals pending <CalendarDays size={15} /></div>
          <div className="kpi-value">{pendingLeases}</div>
          <div className="kpi-sub">Across next 6 months</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Renewed leases <UserCheck size={15} /></div>
          <div className="kpi-value">{renewedLeases}</div>
          <div className="kpi-sub">of {leases.length} expiring leases</div>
        </Reveal>
      </div>

      <div className="two-col">
        <Reveal className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">Applicants pipeline</h2>
              <p className="card-sub">Review income, credit, and approve qualified households</p>
            </div>
          </div>

          <div className="toolbar" style={{ marginTop: 14 }}>
            <div className="pill-group">
              {STAGES.map((st) => (
                <button key={st} className={`pill ${stageFilter === st ? 'is-active' : ''}`} onClick={() => setStageFilter(st)}>
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="stack-list">
            {filteredApplicants.map((a) => {
              const chipCls =
                a.stage === 'Approved' ? 'chip-lime' :
                a.stage === 'Declined' ? 'chip-brick' :
                a.stage === 'Touring' ? 'chip-amber' : 'chip-sky'
              return (
                <div className="list-card" key={a.id}>
                  <div className="list-card-main">
                    <span className="avatar-sm">
                      {a.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}
                    </span>
                    <div>
                      <b>{a.name} · {a.buildingName} {a.unitId}</b>
                      <span>
                        Income {money(a.income)}/yr · Credit {a.creditScore} · Move-in {a.moveIn}
                      </span>
                      <span>{a.notes}</span>
                    </div>
                  </div>
                  <div className="action-row">
                    <span className={`chip ${chipCls}`}><i /> {a.stage}</span>
                    {a.stage !== 'Approved' && (
                      <button className="btn btn-dark btn-sm" onClick={() => reviewApplicant(a.id, 'Approved')}>
                        Approve
                      </button>
                    )}
                    {a.stage === 'Applied' && (
                      <button className="btn btn-white btn-sm" onClick={() => reviewApplicant(a.id, 'Touring')}>
                        Schedule tour
                      </button>
                    )}
                    {a.stage !== 'Declined' && a.stage !== 'Approved' && (
                      <button className="btn btn-soft btn-sm" onClick={() => reviewApplicant(a.id, 'Declined')}>
                        Decline
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
            {filteredApplicants.length === 0 && <div className="empty-state">No applicants in this stage.</div>}
          </div>
        </Reveal>

        <Reveal className="card" delay={0.06}>
          <div className="card-head">
            <div>
              <h2 className="card-title">Vacant homes</h2>
              <p className="card-sub">Toggle listing visibility on the market</p>
            </div>
          </div>
          <div className="empty-list" style={{ marginTop: 14 }}>
            {vacantUnits.map((u) => (
              <div className="empty-item" key={`${u.buildingId}-${u.id}`}>
                <div className="mini">
                  <Building id={u.buildingId} detail="low" title={u.buildingName} />
                </div>
                <div>
                  <b>{u.buildingName} {u.id}</b>
                  <span>{u.beds} bd · {u.baths} ba · {money(u.rent)}/mo</span>
                </div>
                <button
                  className={`btn btn-sm ${u.listed ? 'btn-soft' : 'btn-dark'}`}
                  style={{ marginLeft: 'auto' }}
                  onClick={() => toggleUnitListed(u.buildingId, u.id)}
                >
                  {u.listed ? 'Listed' : 'List unit'}
                </button>
              </div>
            ))}
            {vacantUnits.length === 0 && (
              <div className="empty-state">Portfolio is 100% occupied!</div>
            )}
          </div>
        </Reveal>
      </div>

      <Reveal className="card" style={{ marginTop: 'var(--gap)' }} delay={0.08}>
        <div className="card-head">
          <div>
            <h2 className="card-title">Lease renewals</h2>
            <p className="card-sub">Upcoming expirations across the next 6 months</p>
          </div>
        </div>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Home</th>
                <th>Resident</th>
                <th>Ends</th>
                <th>Current rent</th>
                <th>Renewal offer</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leases.map((l) => {
                const chipCls =
                  l.status === 'renewed' ? 'chip-lime' :
                  l.status === 'offer' ? 'chip-sky' :
                  l.status === 'moving' ? 'chip-brick' : 'chip-stone'
                const label =
                  l.status === 'renewed' ? 'Renewed' :
                  l.status === 'offer' ? 'Offer sent' :
                  l.status === 'moving' ? 'Moving out' : 'No reply'
                return (
                  <tr key={l.id}>
                    <td><b>{l.buildingName} {l.unitId}</b></td>
                    <td>{l.residentName}</td>
                    <td>{l.month} ({l.endDate})</td>
                    <td className="tnum">{money(l.rent)}</td>
                    <td className="tnum">{money(l.proposedRent)}</td>
                    <td><span className={`chip ${chipCls}`}><i /> {label}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-row" style={{ justifyContent: 'flex-end' }}>
                        {l.status === 'none' && (
                          <button className="btn btn-soft btn-sm" onClick={() => updateLeaseStatus(l.id, 'offer')}>Send offer</button>
                        )}
                        {l.status !== 'renewed' && (
                          <button className="btn btn-dark btn-sm" onClick={() => updateLeaseStatus(l.id, 'renewed')}>Renew</button>
                        )}
                        {l.status !== 'moving' && l.status !== 'renewed' && (
                          <button className="btn btn-soft btn-sm" onClick={() => updateLeaseStatus(l.id, 'moving')}>Moving out</button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Reveal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add applicant" subtitle="Add a prospective resident to your leasing pipeline.">
        <form className="form-grid" onSubmit={submitApplicant}>
          <label className="field">
            <span>Full name</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jordan Rivera" />
          </label>
          <div className="form-row-2">
            <label className="field">
              <span>Building</span>
              <select value={form.buildingId} onChange={(e) => setForm({ ...form, buildingId: e.target.value })}>
                {buildings.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Target unit</span>
              <input value={form.unitId} onChange={(e) => setForm({ ...form, unitId: e.target.value })} placeholder="6A" />
            </label>
          </div>
          <div className="form-row-2">
            <label className="field">
              <span>Email</span>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jordan@example.com" />
            </label>
            <label className="field">
              <span>Phone</span>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(503) 555-0144" />
            </label>
          </div>
          <div className="form-row-2">
            <label className="field">
              <span>Annual income ($)</span>
              <input type="number" value={form.income} onChange={(e) => setForm({ ...form, income: e.target.value })} />
            </label>
            <label className="field">
              <span>Credit score</span>
              <input type="number" value={form.creditScore} onChange={(e) => setForm({ ...form, creditScore: e.target.value })} />
            </label>
          </div>
          <label className="field">
            <span>Preferred move-in</span>
            <input type="date" value={form.moveIn} onChange={(e) => setForm({ ...form, moveIn: e.target.value })} />
          </label>
          <label className="field">
            <span>Notes</span>
            <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn btn-soft btn-md" onClick={() => setAddOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-dark btn-md">Save applicant</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
