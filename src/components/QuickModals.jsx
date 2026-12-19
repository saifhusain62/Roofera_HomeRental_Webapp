import { useState, useEffect } from 'react'
import Modal from './ui/Modal'
import { useStore } from '../lib/store'

export function RecordPaymentModal({ open, onClose, defaultBuildingId = 'cedar-court', defaultUnitId = '' }) {
  const { buildings, residents, recordPayment } = useStore()
  const [buildingId, setBuildingId] = useState(defaultBuildingId)
  const [unitId, setUnitId] = useState(defaultUnitId)
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('ACH')
  const [note, setNote] = useState('')

  const buildingResidents = residents.filter((r) => r.buildingId === buildingId)
  const selectedResident = buildingResidents.find((r) => r.unitId === unitId)

  useEffect(() => {
    if (!open) return
    const bId = defaultBuildingId || buildings[0]?.id
    setBuildingId(bId)
    const list = residents.filter((r) => r.buildingId === bId)
    const preferred =
      list.find((r) => r.unitId === defaultUnitId) ||
      list.find((r) => r.balance > 0) ||
      list[0]
    if (preferred) {
      setUnitId(preferred.unitId)
      setAmount(String(preferred.balance > 0 ? preferred.balance : preferred.rent))
    }
    setNote('')
  }, [open, defaultBuildingId, defaultUnitId])

  const handleBuildingChange = (id) => {
    setBuildingId(id)
    const list = residents.filter((r) => r.buildingId === id)
    const preferred = list.find((r) => r.balance > 0) || list[0]
    if (preferred) {
      setUnitId(preferred.unitId)
      setAmount(String(preferred.balance > 0 ? preferred.balance : preferred.rent))
    } else {
      setUnitId('')
      setAmount('')
    }
  }

  const handleUnitChange = (uId) => {
    setUnitId(uId)
    const res = buildingResidents.find((r) => r.unitId === uId)
    if (res) setAmount(String(res.balance > 0 ? res.balance : res.rent))
  }

  const submit = (e) => {
    e.preventDefault()
    if (!buildingId || !unitId || !Number(amount)) return
    recordPayment({ buildingId, unitId, amount: Number(amount), method, note })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="Record a payment" subtitle="Updates building rent totals, unit status, and ledger immediately.">
      <form className="form-grid" onSubmit={submit}>
        <div className="form-row-2">
          <label className="field">
            <span>Building</span>
            <select value={buildingId} onChange={(e) => handleBuildingChange(e.target.value)}>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Unit</span>
            <select value={unitId} onChange={(e) => handleUnitChange(e.target.value)}>
              {buildingResidents.map((r) => (
                <option key={r.id} value={r.unitId}>
                  {r.unitId} · {r.name}{r.balance > 0 ? ` ($${r.balance} due)` : ''}
                </option>
              ))}
            </select>
          </label>
        </div>

        {selectedResident && (
          <div className="inset form-hint">
            <span>Current balance for <b>{selectedResident.name}</b></span>
            <b className="tnum">${selectedResident.balance.toLocaleString('en-US')}</b>
          </div>
        )}

        <div className="form-row-2">
          <label className="field">
            <span>Amount ($)</span>
            <input type="number" min="1" step="1" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1650" />
          </label>
          <label className="field">
            <span>Method</span>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option>ACH</option>
              <option>Card</option>
              <option>Transfer</option>
              <option>Check</option>
            </select>
          </label>
        </div>

        <label className="field">
          <span>Note (optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reference number or note" />
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-soft btn-md" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-dark btn-md">Save payment</button>
        </div>
      </form>
    </Modal>
  )
}

export function NewRepairModal({ open, onClose, defaultBuildingId = 'harbor-lofts', defaultUnit = '' }) {
  const { buildings, vendors, createRepair } = useStore()
  const [title, setTitle] = useState('')
  const [buildingId, setBuildingId] = useState(defaultBuildingId)
  const [unit, setUnit] = useState(defaultUnit)
  const [category, setCategory] = useState('Plumbing')
  const [vendor, setVendor] = useState(vendors[3]?.name || 'Mateo Ruiz, in-house')
  const [cost, setCost] = useState('150')
  const [hot, setHot] = useState(false)
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (!open) return
    setTitle('')
    setBuildingId(defaultBuildingId)
    setUnit(defaultUnit)
    setHot(false)
    setNotes('')
    setCost('150')
  }, [open, defaultBuildingId, defaultUnit])

  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    createRepair({ title: title.trim(), buildingId, unit: unit.trim(), vendor, cost, category, hot, notes })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title="New repair work order" subtitle="Quotes over $400 will automatically be flagged for approval.">
      <form className="form-grid" onSubmit={submit}>
        <label className="field">
          <span>Issue title</span>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Bathroom fan rattling" />
        </label>
        <div className="form-row-2">
          <label className="field">
            <span>Building</span>
            <select value={buildingId} onChange={(e) => setBuildingId(e.target.value)}>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Unit / Area</span>
            <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. 2C or hallway" />
          </label>
        </div>
        <div className="form-row-2">
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Plumbing</option>
              <option>HVAC</option>
              <option>Electrical</option>
              <option>Carpentry</option>
              <option>Water</option>
            </select>
          </label>
          <label className="field">
            <span>Estimated cost ($)</span>
            <input type="number" min="0" value={cost} onChange={(e) => setCost(e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Assign to</span>
          <select value={vendor} onChange={(e) => setVendor(e.target.value)}>
            <option value="Nobody yet">Unassigned</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.name}>{v.name} ({v.specialty})</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Notes</span>
          <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Access details or tenant notes" />
        </label>
        <label className="check-row">
          <input type="checkbox" checked={hot} onChange={(e) => setHot(e.target.checked)} />
          <span>Mark as urgent (priority banner)</span>
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft btn-md" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-dark btn-md">Create work order</button>
        </div>
      </form>
    </Modal>
  )
}
