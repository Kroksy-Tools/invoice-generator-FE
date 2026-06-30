import { useState } from 'react'
import Modal from '../components/Modal'

const STATUSES = ['active', 'on-hold', 'completed']
const STATUS_LABEL = { active: 'Active', 'on-hold': 'On Hold', completed: 'Completed' }

const blank = () => ({
  id: crypto.randomUUID(),
  name: '',
  clientId: '',
  description: '',
  status: 'active',
  createdAt: new Date().toISOString(),
})

export default function ProjectsView({ projects, onSave, onDelete, clients }) {
  const [draft, setDraft] = useState(null)
  const [filter, setFilter] = useState('all')

  const isNew = draft && !projects.find(p => p.id === draft.id)

  const openNew = () => setDraft(blank())
  const openEdit = (p) => setDraft({ ...p })
  const close = () => setDraft(null)

  const set = (field, value) => setDraft(d => ({ ...d, [field]: value }))

  const save = () => {
    if (!draft.name.trim()) return
    onSave(draft)
    close()
  }

  const clientName = (clientId) => {
    const c = clients.find(c => c.id === clientId)
    return c ? (c.company || c.name) : null
  }

  const counts = {
    all: projects.length,
    active: projects.filter(p => p.status === 'active').length,
    'on-hold': projects.filter(p => p.status === 'on-hold').length,
    completed: projects.filter(p => p.status === 'completed').length,
  }

  const visible = filter === 'all' ? projects : projects.filter(p => p.status === filter)

  return (
    <div className="view-outer">
      <div className="view-container">
        <div className="view-header">
          <div>
            <h2 className="view-title">Projects</h2>
            <p className="view-sub">{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn-primary" onClick={openNew}>+ New Project</button>
        </div>

        {projects.length > 0 && (
          <div className="filter-bar">
            {['all', ...STATUSES].map(s => (
              <button
                key={s}
                className={`filter-chip ${filter === s ? 'active' : ''}`}
                onClick={() => setFilter(s)}
              >
                {s === 'all' ? 'All' : STATUS_LABEL[s]}
                <span className="filter-count">{counts[s]}</span>
              </button>
            ))}
          </div>
        )}

        {visible.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📁</div>
            <p className="empty-label">
              {projects.length === 0 ? 'No projects yet' : 'No projects match this filter'}
            </p>
            {projects.length === 0 && (
              <>
                <p className="empty-hint">Organise your work by project and link them to clients.</p>
                <button className="btn-primary" onClick={openNew}>Add your first project</button>
              </>
            )}
          </div>
        ) : (
          <div className="entity-list">
            {visible.map(p => (
              <div key={p.id} className="entity-card">
                <div className={`status-pip status-${p.status}`} />
                <div className="entity-info">
                  <p className="entity-name">{p.name}</p>
                  {clientName(p.clientId) && (
                    <p className="entity-meta">{clientName(p.clientId)}</p>
                  )}
                  {p.description && <p className="entity-meta">{p.description}</p>}
                </div>
                <div className="entity-card-right">
                  <span className={`status-badge status-badge--${p.status}`}>
                    {STATUS_LABEL[p.status]}
                  </span>
                  <div className="entity-actions">
                    <button className="btn-ghost-sm" onClick={() => openEdit(p)}>Edit</button>
                    <button className="btn-ghost-sm danger" onClick={() => onDelete(p.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {draft && (
        <Modal title={isNew ? 'New Project' : 'Edit Project'} onClose={close}>
          <div className="form-grid">
            <div className="form-field span-2">
              <label className="form-label">Project Name *</label>
              <input
                className="input"
                value={draft.name}
                placeholder="Website Redesign"
                autoFocus
                onChange={e => set('name', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Client</label>
              <select
                className="input"
                value={draft.clientId}
                onChange={e => set('clientId', e.target.value)}
              >
                <option value="">— No client —</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.company || c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Status</label>
              <select
                className="input"
                value={draft.status}
                onChange={e => set('status', e.target.value)}
              >
                {STATUSES.map(s => (
                  <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                ))}
              </select>
            </div>
            <div className="form-field span-2">
              <label className="form-label">Description</label>
              <textarea
                className="input input-textarea"
                value={draft.description}
                placeholder="Brief description of the project…"
                rows={3}
                onChange={e => set('description', e.target.value)}
              />
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn-ghost-sm" onClick={close}>Cancel</button>
            <button className="btn-primary" onClick={save}>Save Project</button>
          </div>
        </Modal>
      )}
    </div>
  )
}
