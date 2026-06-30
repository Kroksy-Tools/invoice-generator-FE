import { useState } from 'react'
import Modal from '../components/Modal'

const blank = () => ({
  id: crypto.randomUUID(),
  company: '',
  name: '',
  taxId: '',
  address: '',
  city: '',
  email: '',
  phone: '',
  notes: '',
  createdAt: new Date().toISOString(),
})

export default function ClientsView({ clients, onSave, onDelete }) {
  const [draft, setDraft] = useState(null)

  const isNew = draft && !clients.find(c => c.id === draft.id)

  const openNew = () => setDraft(blank())
  const openEdit = (c) => setDraft({ ...c })
  const close = () => setDraft(null)

  const set = (field, value) => setDraft(d => ({ ...d, [field]: value }))

  const save = () => {
    if (!draft.company && !draft.name) return
    onSave(draft)
    close()
  }

  const avatar = (c) => ((c.company || c.name || '?')[0]).toUpperCase()

  return (
    <div className="view-outer">
      <div className="view-container">
        <div className="view-header">
          <div>
            <h2 className="view-title">Clients</h2>
            <p className="view-sub">{clients.length} client{clients.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn-primary" onClick={openNew}>+ New Client</button>
        </div>

        {clients.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏢</div>
            <p className="empty-label">No clients yet</p>
            <p className="empty-hint">Add a client to quickly fill the &ldquo;Bill To&rdquo; section on invoices.</p>
            <button className="btn-primary" onClick={openNew}>Add your first client</button>
          </div>
        ) : (
          <div className="entity-list">
            {clients.map(c => (
              <div key={c.id} className="entity-card">
                <div className="entity-avatar">{avatar(c)}</div>
                <div className="entity-info">
                  <p className="entity-name">{c.company || c.name}</p>
                  {c.company && c.name && <p className="entity-meta">{c.name}</p>}
                  {c.email && <p className="entity-meta">{c.email}</p>}
                  {c.city && <p className="entity-meta">{c.city}</p>}
                </div>
                <div className="entity-actions">
                  <button className="btn-ghost-sm" onClick={() => openEdit(c)}>Edit</button>
                  <button className="btn-ghost-sm danger" onClick={() => onDelete(c.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {draft && (
        <Modal title={isNew ? 'New Client' : 'Edit Client'} onClose={close}>
          <div className="form-grid">
            <div className="form-field span-2">
              <label className="form-label">Company / Business Name</label>
              <input
                className="input"
                value={draft.company}
                placeholder="Acme Inc."
                autoFocus
                onChange={e => set('company', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Contact Name</label>
              <input
                className="input"
                value={draft.name}
                placeholder="Jane Smith"
                onChange={e => set('name', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Tax ID / VAT Number</label>
              <input
                className="input"
                value={draft.taxId}
                placeholder="US12345678"
                onChange={e => set('taxId', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Street Address</label>
              <input
                className="input"
                value={draft.address}
                placeholder="123 Business Ave"
                onChange={e => set('address', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">City, Country / ZIP</label>
              <input
                className="input"
                value={draft.city}
                placeholder="London, UK EC1A 1BB"
                onChange={e => set('city', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                className="input"
                type="email"
                value={draft.email}
                placeholder="billing@acme.com"
                onChange={e => set('email', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Phone</label>
              <input
                className="input"
                value={draft.phone}
                placeholder="+44 20 0000 0000"
                onChange={e => set('phone', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Notes</label>
              <textarea
                className="input input-textarea"
                value={draft.notes}
                placeholder="Internal notes about this client…"
                rows={3}
                onChange={e => set('notes', e.target.value)}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-ghost-sm" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save Client</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
