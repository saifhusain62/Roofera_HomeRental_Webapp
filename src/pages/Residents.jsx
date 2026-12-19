import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Users, DollarSign, Bell, Mail, CheckCircle2 } from 'lucide-react'
import { STATUS, money } from '../lib/data'
import { useStore } from '../lib/store'
import { Reveal } from '../components/ui/motion'
import Modal from '../components/ui/Modal'
import { RecordPaymentModal } from '../components/QuickModals'

export default function Residents() {
  const [params] = useSearchParams()
  const { buildings, residents, remindAll, remindResident, sendMessage } = useStore()

  const [buildingFilter, setBuildingFilter] = useState(params.get('building') || 'all')
  const [balanceFilter, setBalanceFilter] = useState('all')
  const [query, setQuery] = useState(params.get('q') || '')
  const [selected, setSelected] = useState(null)
  const [payTarget, setPayTarget] = useState(null)
  const [msgTarget, setMsgTarget] = useState(null)
  const [msgText, setMsgText] = useState('')

  useEffect(() => {
    document.title = 'Residents · Roofera'
  }, [])

  useEffect(() => {
    const b = params.get('building')
    const q = params.get('q')
    if (b) setBuildingFilter(b)
    if (q) setQuery(q)
  }, [params])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return residents.filter((r) => {
      if (buildingFilter !== 'all' && r.buildingId !== buildingFilter) return false
      if (balanceFilter === 'owing' && r.balance <= 0) return false
      if (balanceFilter === 'paid' && r.balance > 0) return false
      if (balanceFilter === 'autopay' && !r.autopay) return false
      if (q && !r.name.toLowerCase().includes(q) && !r.unitId.toLowerCase().includes(q) && !r.buildingName.toLowerCase().includes(q) && !r.email.toLowerCase().includes(q)) return false
      return true
    })
  }, [residents, buildingFilter, balanceFilter, query])

  const owingCount = residents.filter((r) => r.balance > 0).length
  const totalBalance = residents.reduce((s, r) => s + r.balance, 0)
  const autopayCount = residents.filter((r) => r.autopay).length

  const submitMessage = (e) => {
    e.preventDefault()
    if (!msgTarget || !msgText.trim()) return
    sendMessage({ to: msgTarget.name, unit: `${msgTarget.buildingName} ${msgTarget.unitId}`, body: msgText.trim() })
    setMsgText('')
    setMsgTarget(null)
  }

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">{residents.length} active households</p>
          <h1 className="page-title">Residents</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-dark btn-md" onClick={remindAll}>
            <Bell size={16} /> Remind all owing ({owingCount})
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Households <Users size={15} /></div>
          <div className="kpi-value">{residents.length}</div>
          <div className="kpi-sub">Across 4 buildings</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">With balance due <Bell size={15} /></div>
          <div className="kpi-value">{owingCount}</div>
          <div className="kpi-sub">Grace period ends Saturday</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Total balance <DollarSign size={15} /></div>
          <div className="kpi-value">{money(totalBalance)}</div>
          <div className="kpi-sub">Outstanding across portfolio</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Autopay enabled <CheckCircle2 size={15} /></div>
          <div className="kpi-value">{Math.round((autopayCount / residents.length) * 100)}%</div>
          <div className="kpi-sub">{autopayCount} households enrolled</div>
        </Reveal>
      </div>

      <Reveal className="card">
        <div className="toolbar">
          <div className="pill-group">
            <button className={`pill ${buildingFilter === 'all' ? 'is-active' : ''}`} onClick={() => setBuildingFilter('all')}>All</button>
            {buildings.map((b) => (
              <button key={b.id} className={`pill ${buildingFilter === b.id ? 'is-active' : ''}`} onClick={() => setBuildingFilter(b.id)}>
                {b.name}
              </button>
            ))}
          </div>

          <div className="action-row">
            <div className="pill-group">
              {[['all', 'All'], ['owing', 'Balance due'], ['paid', 'Paid'], ['autopay', 'Autopay']].map(([k, lbl]) => (
                <button key={k} className={`pill ${balanceFilter === k ? 'is-active' : ''}`} onClick={() => setBalanceFilter(k)}>
                  {lbl}
                </button>
              ))}
            </div>
            <label className="inline-search">
              <Search size={15} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search residents..." />
            </label>
          </div>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Resident</th>
                <th>Home</th>
                <th>Rent</th>
                <th>Balance</th>
                <th>Lease ends</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const st = STATUS[r.status] || STATUS.paid
                const chipCls =
                  r.status === 'paid' ? 'chip-lime' :
                  r.status === 'overdue' ? 'chip-brick' :
                  r.status === 'part' ? 'chip-amber' :
                  r.status === 'blocked' ? 'chip-sky' : 'chip-stone'
                return (
                  <tr key={r.id}>
                    <td>
                      <button className="row-title" style={{ textAlign: 'left' }} onClick={() => setSelected(r)}>
                        <span className="avatar-sm">{r.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                        <div><b>{r.name}</b><span>{r.email}</span></div>
                      </button>
                    </td>
                    <td>{r.buildingName} <b>{r.unitId}</b></td>
                    <td className="tnum">{money(r.rent)}</td>
                    <td className="tnum"><b>{money(r.balance)}</b></td>
                    <td>{r.leaseEnd}</td>
                    <td><span className={`chip ${chipCls}`}><i /> {st.label}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-row" style={{ justifyContent: 'flex-end' }}>
                        {r.balance > 0 && (
                          <>
                            <button className="btn btn-dark btn-sm" onClick={() => setPayTarget(r)}>Pay</button>
                            <button className="btn btn-soft btn-sm" onClick={() => remindResident(r.id)}>Remind</button>
                          </>
                        )}
                        <button className="btn btn-soft btn-sm" onClick={() => setMsgTarget(r)} aria-label={`Message ${r.name}`}>
                          <Mail size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">No residents match your search.</div>}
        </div>
      </Reveal>

      <Modal
        drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.buildingName} · Unit ${selected.unitId}` : ''}
        width={420}
      >
        {selected && (
          <div>
            <div className="detail-kv">
              <div><span>Monthly rent</span><b className="tnum">{money(selected.rent)}</b></div>
              <div><span>Current balance</span><b className="tnum">{money(selected.balance)}</b></div>
              <div><span>Lease ends</span><b>{selected.leaseEnd}</b></div>
              <div><span>Autopay</span><b>{selected.autopay ? 'On' : 'Off'}</b></div>
            </div>
            <div className="inset" style={{ padding: 14, marginBottom: 16 }}>
              <span className="card-sub" style={{ display: 'block' }}>Email</span>
              <b>{selected.email}</b>
              <span className="card-sub" style={{ display: 'block', marginTop: 10 }}>Phone</span>
              <b>{selected.phone}</b>
              {selected.lastReminded && (
                <>
                  <span className="card-sub" style={{ display: 'block', marginTop: 10 }}>Last reminded</span>
                  <b>{new Date(selected.lastReminded).toLocaleString()}</b>
                </>
              )}
              {selected.notes && (
                <>
                  <span className="card-sub" style={{ display: 'block', marginTop: 10 }}>Notes</span>
                  <p style={{ marginTop: 2, fontSize: 13.5 }}>{selected.notes}</p>
                </>
              )}
            </div>
            <div className="form-grid">
              <button className="btn btn-dark btn-md" onClick={() => { setPayTarget(selected); setSelected(null) }}>
                <DollarSign size={16} /> Record payment
              </button>
              <button className="btn btn-soft btn-md" onClick={() => { setMsgTarget(selected); setSelected(null) }}>
                <Mail size={16} /> Send message
              </button>
              {selected.balance > 0 && (
                <button className="btn btn-soft btn-md" onClick={() => remindResident(selected.id)}>
                  <Bell size={16} /> Send payment reminder
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(msgTarget)}
        onClose={() => setMsgTarget(null)}
        title={msgTarget ? `Message ${msgTarget.name}` : ''}
        subtitle={msgTarget ? `${msgTarget.buildingName} ${msgTarget.unitId} · ${msgTarget.email}` : ''}
      >
        <form className="form-grid" onSubmit={submitMessage}>
          <label className="field">
            <span>Message</span>
            <textarea rows={4} required value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Write a message..." />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn btn-soft btn-md" onClick={() => setMsgTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-dark btn-md">Send message</button>
          </div>
        </form>
      </Modal>

      <RecordPaymentModal
        open={Boolean(payTarget)}
        onClose={() => setPayTarget(null)}
        defaultBuildingId={payTarget?.buildingId || 'cedar-court'}
        defaultUnitId={payTarget?.unitId || ''}
      />
    </div>
  )
}
