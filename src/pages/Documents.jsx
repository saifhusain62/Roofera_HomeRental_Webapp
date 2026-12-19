import { useEffect, useMemo, useState } from 'react'
import { FileText, Plus, Search, ShieldCheck, Receipt, Eye, Trash2, Download } from 'lucide-react'
import { useStore } from '../lib/store'
import { Reveal } from '../components/ui/motion'
import Modal from '../components/ui/Modal'

const CATEGORIES = ['All', 'Leases', 'Insurance', 'Invoices', 'Compliance', 'Financial']

export default function Documents() {
  const { buildings, documents, addDocument, deleteDocument, toast } = useStore()
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')
  const [preview, setPreview] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'Leases', buildingName: 'All buildings', summary: '' })

  useEffect(() => {
    document.title = 'Documents · Roofera'
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return documents.filter((d) => {
      if (category !== 'All' && d.category !== category) return false
      if (q && !d.name.toLowerCase().includes(q) && !d.buildingName.toLowerCase().includes(q) && !d.category.toLowerCase().includes(q)) return false
      return true
    })
  }, [documents, category, query])

  const submitDoc = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const cleanName = form.name.trim().endsWith('.pdf') ? form.name.trim() : `${form.name.trim()}.pdf`
    addDocument({ ...form, name: cleanName })
    setForm({ name: '', category: 'Leases', buildingName: 'All buildings', summary: '' })
    setUploadOpen(false)
  }

  return (
    <div className="subpage">
      <div className="page-head">
        <div>
          <p className="page-eyebrow">Leases, insurance, invoices & compliance</p>
          <h1 className="page-title">Documents</h1>
        </div>
        <div className="page-actions">
          <button className="btn btn-dark btn-md" onClick={() => setUploadOpen(true)}>
            <Plus size={16} /> Add document
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <Reveal className="kpi-card">
          <div className="kpi-label">Total files <FileText size={15} /></div>
          <div className="kpi-value">{documents.length}</div>
          <div className="kpi-sub">Stored in vault</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.04}>
          <div className="kpi-label">Leases <FileText size={15} /></div>
          <div className="kpi-value">{documents.filter((d) => d.category === 'Leases').length}</div>
          <div className="kpi-sub">Templates & renewal offers</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.08}>
          <div className="kpi-label">Expiring soon <ShieldCheck size={15} /></div>
          <div className="kpi-value">{documents.filter((d) => d.status === 'Expiring').length}</div>
          <div className="kpi-sub">Action required</div>
        </Reveal>
        <Reveal className="kpi-card" delay={0.12}>
          <div className="kpi-label">Invoices & quotes <Receipt size={15} /></div>
          <div className="kpi-value">{documents.filter((d) => d.category === 'Invoices').length}</div>
          <div className="kpi-sub">Vendor billing records</div>
        </Reveal>
      </div>

      <Reveal className="card">
        <div className="toolbar">
          <div className="pill-group">
            {CATEGORIES.map((c) => (
              <button key={c} className={`pill ${category === c ? 'is-active' : ''}`} onClick={() => setCategory(c)}>
                {c}
              </button>
            ))}
          </div>
          <label className="inline-search">
            <Search size={15} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search files..." />
          </label>
        </div>

        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Category</th>
                <th>Property</th>
                <th>Uploaded</th>
                <th>Size</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d) => {
                const chipCls =
                  d.status === 'Expiring' ? 'chip-brick' :
                  d.status === 'Pending' ? 'chip-amber' :
                  d.status === 'Active' || d.status === 'Paid' ? 'chip-lime' : 'chip-sky'
                return (
                  <tr key={d.id}>
                    <td>
                      <button className="row-title" style={{ textAlign: 'left' }} onClick={() => setPreview(d)}>
                        <span className="task-ico"><FileText size={15} /></span>
                        <div><b>{d.name}</b><span>By {d.uploader}</span></div>
                      </button>
                    </td>
                    <td><span className="tag">{d.category}</span></td>
                    <td>{d.buildingName}</td>
                    <td>{d.uploadedAt}</td>
                    <td>{d.size}</td>
                    <td><span className={`chip ${chipCls}`}><i /> {d.status}</span></td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="action-row" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-soft btn-sm" onClick={() => setPreview(d)} aria-label="Preview">
                          <Eye size={14} />
                        </button>
                        <button className="btn btn-soft btn-sm" onClick={() => toast(`Downloaded ${d.name}`, 'lime')} aria-label="Download">
                          <Download size={14} />
                        </button>
                        <button className="btn btn-soft btn-sm" onClick={() => deleteDocument(d.id)} aria-label="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="empty-state">No documents match your filter.</div>}
        </div>
      </Reveal>

      <Modal drawer open={Boolean(preview)} onClose={() => setPreview(null)} title={preview?.name || ''} subtitle={preview ? `${preview.category} · ${preview.buildingName}` : ''} width={420}>
        {preview && (
          <div>
            <div className="detail-kv">
              <div><span>Uploaded</span><b>{preview.uploadedAt}</b></div>
              <div><span>Size</span><b>{preview.size}</b></div>
              <div><span>Uploader</span><b>{preview.uploader}</b></div>
              <div><span>Status</span><b>{preview.status}</b></div>
            </div>
            <div className="inset" style={{ padding: 16, marginBottom: 16 }}>
              <span className="card-sub" style={{ display: 'block', marginBottom: 6 }}>Summary</span>
              <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{preview.summary}</p>
            </div>
            <div className="form-grid">
              <button className="btn btn-dark btn-md" onClick={() => toast(`Downloaded ${preview.name}`, 'lime')}>
                <Download size={16} /> Download PDF
              </button>
              <button className="btn btn-soft btn-md" onClick={() => { deleteDocument(preview.id); setPreview(null) }}>
                <Trash2 size={16} /> Remove from vault
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Add document" subtitle="Save a new file record to your Roofera document vault.">
        <form className="form-grid" onSubmit={submitDoc}>
          <label className="field">
            <span>Document name</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Harbor Lofts Roof Warranty 2027" />
          </label>
          <div className="form-row-2">
            <label className="field">
              <span>Category</span>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.slice(1).map((c) => <option key={c}>{c}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Property</span>
              <select value={form.buildingName} onChange={(e) => setForm({ ...form, buildingName: e.target.value })}>
                <option>All buildings</option>
                {buildings.map((b) => <option key={b.id}>{b.name}</option>)}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Summary / Notes</span>
            <textarea rows={3} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Brief description of this document..." />
          </label>
          <div className="modal-actions">
            <button type="button" className="btn btn-soft btn-md" onClick={() => setUploadOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-dark btn-md">Save document</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
