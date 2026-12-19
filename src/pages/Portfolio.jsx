import { useEffect, useMemo, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Building2, MapPin, Wrench, DollarSign, Users, Plus } from 'lucide-react'
import { Building } from '../components/buildings'
import { STATUS, money } from '../lib/data'
import { useStore } from '../lib/store'
import { Bar, Reveal } from '../components/ui/motion'
import Modal from '../components/ui/Modal'
import { RecordPaymentModal, NewRepairModal } from '../components/QuickModals'

const FILTERS = [
  ['all', 'All units'],
  ['paid', 'Paid'],
  ['due', 'Due'],
  ['part', 'Part paid'],
  ['overdue', 'Overdue'],
  ['blocked', 'Blocked'],
  ['vacant', 'Vacant'],
]

export default function Portfolio() {
  const [params, setParams] = useSearchParams()
  const { buildings, residents, repairs, summary, remindResident, toggleUnitListed } = useStore()

  const initialBld = params.get('building') || buildings[0]?.id
  const [selectedId, setSelectedId] = useState(initialBld)
  const [statusFilter, setStatusFilter] = useState('all')
  const [drawerUnit, setDrawerUnit] = useState(null)
  const [payOpen, setPayOpen] = useState(false)
  const [repairOpen, setRepairOpen] = useState(false)

  useEffect(() => {
    document.title = 'Portfolio · Roofera'
  }, [])

  useEffect(() => {
    const bParam = params.get('building')
    const uParam = params.get('unit')
    if (bParam && buildings.some((b) => b.id === bParam)) {
      setSelectedId(bParam)
      if (uParam) {
        const bld = buildings.find((b) => b.id === bParam)
        const found = bld?.floors.flat().find((u) => u.id === uParam)
        if (found) setDrawerUnit({ ...found, buildingId: bld.id, buildingName: bld.name })
      }
    }
  }, [params, buildings])

  const selected = buildings.find((b) => b.id === selectedId) || buildings[0]
  const allUnits = useMemo(() => {
    if (!selected) return []
    return selected.floors.flat().map((u) => ({
      ...u,
      resident: residents.find((r) => r.buildingId === selected.id && r.unitId === u.id) || null,
      openRepairs: repairs.filter((r) => r.buildingId === selected.id && r.home.includes(u.id) && r.stage < 4).length,
    }))
  }, [selected, residents, repairs])

  const filteredUnits = allUnits.filter((u) => {
    if (statusFilter === 'all') return true
    if (statusFilter === 'vacant') return u.status === 'vacant' || u.status === 'empty'
    return u.status === statusFilter
  })

  const selectBuilding = (id) => {
    setSelectedId(id)
    setParams({ building: id })
  }

  const drawerResident = drawerUnit
    ? residents.find((r) => r.buildingId === drawerUnit.buildingId && r.unitId === drawerUnit.id)
    : null
  const drawerLiveUnit = drawerUnit
    ? buildings.find((b) => b.id === drawerUnit.buildingId)?.floors.flat().find((u) => u.id === drawerUnit.id)
    : null

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">4 properties · Portland, OR</p>
          <h1 className="page-title">Portfolio</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-white btn-md" onClick={() => setRepairOpen(true)}>
            <Wrench size={16} /> Log repair
          </button>
          <button className="btn btn-dark btn-md" onClick={() => setPayOpen(true)}>
            <Plus size={16} /> Record payment
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Total homes <Building2 size={15} /></div>
          <div className="kpi-value">{summary.totalUnits}</div>
          <div className="kpi-sub">{summary.occupiedUnits} occupied · {summary.vacantUnits} vacant</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Occupancy rate <Users size={15} /></div>
          <div className="kpi-value">{summary.occupancyPct}%</div>
          <div className="kpi-sub">Up 2% from November</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Rent collected <DollarSign size={15} /></div>
          <div className="kpi-value">{money(summary.rentIn)}</div>
          <div className="kpi-sub">{summary.pct}% of {money(summary.rentDue)} due</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Open repairs <Wrench size={15} /></div>
          <div className="kpi-value">{summary.openRepairsCount}</div>
          <div className="kpi-sub">{summary.urgentRepairs} urgent across 4 buildings</div>
        </Reveal>
      </div>

      <div className="bld-grid">
        {buildings.map((b, i) => {
          const isSel = b.id === selected.id
          return (
            <Reveal key={b.id} delay={i * 0.04}>
              <button
                type="button"
                className={`bld-card ${isSel ? 'is-selected' : ''}`}
                style={{ width: '100%', textAlign: 'left' }}
                onClick={() => selectBuilding(b.id)}
              >
                <div className="bld-top">
                  <div className="bld-art">
                    <Building id={b.id} detail="low" title={b.name} />
                  </div>
                  <div>
                    <div className="card-head">
                      <div>
                        <h3 className="card-title">{b.name}</h3>
                        <p className="card-sub" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <MapPin size={13} /> {b.address}
                        </p>
                      </div>
                      <span className={`chip ${b.pct >= 80 ? 'chip-lime' : 'chip-stone'}`}>
                        <i /> {b.pct}% in
                      </span>
                    </div>
                    <div className="bld-meta-row">
                      <span><b>{b.floors.flat().length}</b> homes</span>
                      <span><b>{money(b.rentIn)}</b> / {money(b.rentDue)}</span>
                      <span><b>{b.stillToPay}</b> still to pay</span>
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <Bar pct={b.pct} />
                    </div>
                  </div>
                </div>
                <div className="bld-amenities">
                  {b.amenities.map((a) => (
                    <span className="tag" key={a}>{a}</span>
                  ))}
                </div>
              </button>
            </Reveal>
          )
        })}
      </div>

      <Reveal className="card" style={{ marginTop: 'var(--gap)' }} delay={0.1}>
        <div className="card-head">
          <div>
            <h2 className="card-title">{selected.name} — Units</h2>
            <p className="card-sub">
              Owner: {selected.owner} · Built {selected.yearBuilt} · {selected.sqftTotal.toLocaleString()} sq ft
            </p>
          </div>
          <Link to={`/residents?building=${selected.id}`} className="btn btn-soft btn-sm">
            View residents
          </Link>
        </div>

        <div className="toolbar" style={{ marginTop: 16 }}>
          <div className="pill-group">
            {FILTERS.map(([k, lbl]) => (
              <button key={k} className={`pill ${statusFilter === k ? 'is-active' : ''}`} onClick={() => setStatusFilter(k)}>
                {lbl}
              </button>
            ))}
          </div>
          <span className="card-sub">{filteredUnits.length} shown</span>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Unit</th>
                <th>Resident</th>
                <th>Layout</th>
                <th>Monthly rent</th>
                <th>Balance</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUnits.map((u) => {
                const st = STATUS[u.status] || STATUS.paid
                const isVac = u.status === 'vacant' || u.status === 'empty'
                const chipCls =
                  u.status === 'paid' ? 'chip-lime' :
                  u.status === 'overdue' ? 'chip-brick' :
                  u.status === 'part' ? 'chip-amber' :
                  u.status === 'blocked' ? 'chip-sky' : 'chip-stone'
                return (
                  <tr key={u.id}>
                    <td><b>{u.id}</b></td>
                    <td>
                      {u.resident ? (
                        <div className="row-title">
                          <div><b>{u.resident.name}</b><span>Lease ends {u.resident.leaseEnd}</span></div>
                        </div>
                      ) : (
                        <span className="card-sub">{u.listed ? 'Vacant · Listed' : 'Vacant · Unlisted'}</span>
                      )}
                    </td>
                    <td>{u.beds} bd · {u.baths} ba · {u.sqft} sf</td>
                    <td className="tnum">{money(u.rent)}</td>
                    <td className="tnum"><b>{u.resident ? money(u.resident.balance) : '—'}</b></td>
                    <td><span className={`chip ${chipCls}`}><i /> {st.label}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        className="btn btn-soft btn-sm"
                        onClick={() => setDrawerUnit({ ...u, buildingId: selected.id, buildingName: selected.name })}
                      >
                        {isVac ? 'Manage' : 'Details'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filteredUnits.length === 0 && <div className="empty-state">No units match this filter.</div>}
        </div>
      </Reveal>

      <Modal
        drawer
        open={Boolean(drawerUnit)}
        onClose={() => setDrawerUnit(null)}
        title={drawerUnit ? `${drawerUnit.buildingName} · Unit ${drawerUnit.id}` : ''}
        subtitle={drawerUnit ? `${drawerUnit.beds} bed · ${drawerUnit.baths} bath · ${drawerUnit.sqft} sq ft` : ''}
        width={440}
      >
        {drawerUnit && drawerLiveUnit && (
          <div>
            <div className="detail-kv">
              <div><span>Monthly rent</span><b className="tnum">{money(drawerLiveUnit.rent)}</b></div>
              <div><span>Status</span><b>{STATUS[drawerLiveUnit.status]?.label || drawerLiveUnit.status}</b></div>
              <div><span>Current balance</span><b className="tnum">{drawerResident ? money(drawerResident.balance) : '$0'}</b></div>
              <div><span>Listing</span><b>{drawerLiveUnit.listed ? 'Listed' : 'Off-market'}</b></div>
            </div>

            {drawerResident ? (
              <div className="inset" style={{ padding: 16, marginBottom: 16 }}>
                <b style={{ display: 'block', fontSize: 15 }}>{drawerResident.name}</b>
                <span className="card-sub" style={{ display: 'block', marginTop: 4 }}>{drawerResident.email}</span>
                <span className="card-sub" style={{ display: 'block', marginTop: 2 }}>{drawerResident.phone}</span>
                <span className="card-sub" style={{ display: 'block', marginTop: 6 }}>Lease: {drawerResident.leaseStart} → {drawerResident.leaseEnd}</span>
                {drawerResident.notes && <p style={{ fontSize: 13, marginTop: 8, color: 'var(--stone-600)' }}>{drawerResident.notes}</p>}
              </div>
            ) : (
              <div className="inset" style={{ padding: 16, marginBottom: 16 }}>
                <b style={{ display: 'block', fontSize: 14.5 }}>Vacant unit</b>
                <p className="card-sub" style={{ marginTop: 4 }}>Toggle listing visibility to appear in your Leasing pipeline.</p>
                <button
                  className={`btn btn-sm ${drawerLiveUnit.listed ? 'btn-soft' : 'btn-dark'}`}
                  style={{ marginTop: 12 }}
                  onClick={() => toggleUnitListed(drawerUnit.buildingId, drawerUnit.id)}
                >
                  {drawerLiveUnit.listed ? 'Unlist unit' : 'List on market'}
                </button>
              </div>
            )}

            <div className="form-grid">
              {drawerResident && (
                <>
                  <button className="btn btn-dark btn-md" onClick={() => { setPayOpen(true) }}>
                    <DollarSign size={16} /> Record payment
                  </button>
                  {drawerResident.balance > 0 && (
                    <button className="btn btn-soft btn-md" onClick={() => remindResident(drawerResident.id)}>
                      Send payment reminder
                    </button>
                  )}
                </>
              )}
              <button className="btn btn-soft btn-md" onClick={() => setRepairOpen(true)}>
                <Wrench size={16} /> Create repair for this unit
              </button>
            </div>
          </div>
        )}
      </Modal>

      <RecordPaymentModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        defaultBuildingId={drawerUnit?.buildingId || selected.id}
        defaultUnitId={drawerUnit?.id || ''}
      />
      <NewRepairModal
        open={repairOpen}
        onClose={() => setRepairOpen(false)}
        defaultBuildingId={drawerUnit?.buildingId || selected.id}
        defaultUnit={drawerUnit?.id || ''}
      />
    </div>
  )
}
