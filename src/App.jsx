import { useState, useEffect, useCallback } from 'react'
import './App.css'
import { useAuth } from './context/AuthContext'
import { profileApi } from './api/profile'
import { clientsApi } from './api/clients'
import { projectsApi } from './api/projects'
import { invoicesApi } from './api/invoices'
import InvoiceView from './views/InvoiceView'
import InvoicesView from './views/InvoicesView'
import ClientsView from './views/ClientsView'
import ProjectsView from './views/ProjectsView'
import ProfileView from './views/ProfileView'
import LoginView from './views/LoginView'

const TABS = [
  { id: 'invoice',  label: 'New Invoice' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'clients',  label: 'Clients' },
  { id: 'projects', label: 'Projects' },
  { id: 'profile',  label: 'Profile' },
]

const DEFAULT_PROFILE = {
  name: '', company: '', address: '', city: '',
  email: '', phone: '', vatNumber: '', website: '', logo: null,
}

function nextInvoiceNumber(invoices) {
  const nums = invoices
    .map(i => parseInt((i.invoiceNumber ?? '').replace(/\D/g, ''), 10))
    .filter(n => !isNaN(n))
  const max = nums.length ? Math.max(...nums) : 0
  return `INV-${String(max + 1).padStart(3, '0')}`
}

function NavIcon({ id }) {
  const icons = {
    invoice: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
      </svg>
    ),
    invoices: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 6h16M4 10h16M4 14h16M4 18h16"/>
      </svg>
    ),
    clients: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    projects: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
      </svg>
    ),
    profile: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  }
  return icons[id] ?? null
}

export default function App() {
  const { isAuthenticated, logout } = useAuth()

  const [tab, setTab] = useState('invoice')
  const [loading, setLoading] = useState(true)

  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [clients, setClients] = useState([])
  const [projects, setProjects] = useState([])
  const [invoices, setInvoices] = useState([])

  const [selectedClientId, setSelectedClientId] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [currentInvoiceId, setCurrentInvoiceId] = useState(null)

  // ── Load data on mount ──
  useEffect(() => {
    if (!isAuthenticated) return
    setLoading(true)
    Promise.all([
      profileApi.get(),
      clientsApi.list(),
      projectsApi.list(),
      invoicesApi.list(),
    ]).then(([prof, cls, projs, invs]) => {
      setProfile(prof)
      setClients(cls)
      setProjects(projs)
      setInvoices(invs)
    }).catch(console.error).finally(() => setLoading(false))
  }, [isAuthenticated])

  // ── Auto-save profile (debounced) ──
  useEffect(() => {
    if (!isAuthenticated || loading) return
    const timer = setTimeout(() => {
      profileApi.update(profile).catch(console.error)
    }, 1000)
    return () => clearTimeout(timer)
  }, [profile]) // eslint-disable-line react-hooks/exhaustive-deps

  const currentInvoice = invoices.find(i => i.id === currentInvoiceId) ?? null

  const availableProjects = selectedClientId
    ? projects.filter(p => !p.clientId || p.clientId === selectedClientId)
    : projects

  const handleClientChange = (clientId) => {
    setSelectedClientId(clientId)
    if (selectedProjectId) {
      const proj = projects.find(p => p.id === selectedProjectId)
      if (proj?.clientId && proj.clientId !== clientId) setSelectedProjectId('')
    }
  }

  // ── Invoice handlers ──
  const handleSaveInvoice = useCallback(async (data) => {
    try {
      const saved = await invoicesApi.save(data)
      setInvoices(prev => {
        const idx = prev.findIndex(i => i.id === saved.id)
        if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
        return [saved, ...prev]
      })
      setCurrentInvoiceId(saved.id)
    } catch (err) {
      alert('Failed to save invoice: ' + err.message)
    }
  }, [])

  const handleEditInvoice = (inv) => {
    setCurrentInvoiceId(inv.id)
    setSelectedClientId(inv.selectedClientId || '')
    setSelectedProjectId(inv.selectedProjectId || '')
    setTab('invoice')
  }

  const handleNewInvoice = () => {
    setCurrentInvoiceId(null)
    setSelectedClientId('')
    setSelectedProjectId('')
  }

  const handleDeleteInvoice = useCallback(async (id) => {
    if (!window.confirm('Delete this invoice?')) return
    try {
      await invoicesApi.delete(id)
      setInvoices(prev => prev.filter(i => i.id !== id))
    } catch (err) {
      alert('Failed to delete invoice: ' + err.message)
    }
  }, [])

  const handleInvoiceStatusChange = useCallback(async (id, status) => {
    try {
      await invoicesApi.updateStatus(id, status)
      setInvoices(prev => prev.map(i => i.id === id ? { ...i, status } : i))
    } catch (err) {
      alert('Failed to update status: ' + err.message)
    }
  }, [])

  // ── Client handlers ──
  const handleSaveClient = useCallback(async (client) => {
    try {
      const existing = clients.find(c => c.id === client.id)
      const saved = existing
        ? await clientsApi.update(client.id, client)
        : await clientsApi.create(client)
      setClients(prev => {
        const idx = prev.findIndex(c => c.id === saved.id)
        if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
        return [saved, ...prev]
      })
    } catch (err) {
      alert('Failed to save client: ' + err.message)
    }
  }, [clients])

  const handleDeleteClient = useCallback(async (id) => {
    if (!window.confirm('Delete this client?')) return
    try {
      await clientsApi.delete(id)
      setClients(prev => prev.filter(c => c.id !== id))
    } catch (err) {
      alert('Failed to delete client: ' + err.message)
    }
  }, [])

  // ── Project handlers ──
  const handleSaveProject = useCallback(async (project) => {
    try {
      const existing = projects.find(p => p.id === project.id)
      const saved = existing
        ? await projectsApi.update(project.id, project)
        : await projectsApi.create(project)
      setProjects(prev => {
        const idx = prev.findIndex(p => p.id === saved.id)
        if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
        return [saved, ...prev]
      })
    } catch (err) {
      alert('Failed to save project: ' + err.message)
    }
  }, [projects])

  const handleDeleteProject = useCallback(async (id) => {
    if (!window.confirm('Delete this project?')) return
    try {
      await projectsApi.delete(id)
      setProjects(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      alert('Failed to delete project: ' + err.message)
    }
  }, [])

  if (!isAuthenticated) return <LoginView />

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <p style={{ color: '#A8A29A', fontFamily: "'SF Mono', ui-monospace, Menlo, monospace", fontSize: 13, letterSpacing: '0.06em' }}>Loading…</p>
      </div>
    )
  }

  return (
    <div className="app">
      {/* ── Sidebar ── */}
      <aside className="app-sidebar no-print">
        <div className="sidebar-brand">
          <span className="sidebar-brand-name">Kroksy</span>
          <span className="sidebar-brand-label">Invoice</span>
        </div>

        <nav className="sidebar-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`nav-item ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <NavIcon id={t.id} />
              {t.label}
              {t.id === 'invoices' && invoices.length > 0 && (
                <span className="nav-count">{invoices.length}</span>
              )}
              {t.id === 'clients' && clients.length > 0 && (
                <span className="nav-count">{clients.length}</span>
              )}
              {t.id === 'projects' && projects.length > 0 && (
                <span className="nav-count">{projects.length}</span>
              )}
            </button>
          ))}
        </nav>

        <button className="nav-item" style={{ marginTop: 'auto' }} onClick={logout}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          Sign Out
        </button>
      </aside>

      {/* ── Main content ── */}
      <div className="app-main">
        {tab === 'invoice' && (
          <div className="main-header no-print">
            <div className="main-header-selectors">
              <select
                className="toolbar-select"
                value={selectedClientId}
                onChange={e => handleClientChange(e.target.value)}
              >
                <option value="">Client…</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.company || c.name}</option>
                ))}
              </select>

              <select
                className="toolbar-select"
                value={selectedProjectId}
                onChange={e => setSelectedProjectId(e.target.value)}
              >
                <option value="">Project…</option>
                {availableProjects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <button className="btn-primary" onClick={() => window.print()}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9" />
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                <rect x="6" y="14" width="12" height="8" />
              </svg>
              Print / PDF
            </button>
          </div>
        )}

        {tab === 'invoice' && (
          <InvoiceView
            profile={profile}
            clients={clients}
            projects={projects}
            selectedClientId={selectedClientId}
            selectedProjectId={selectedProjectId}
            initialData={currentInvoice}
            defaultInvoiceNumber={nextInvoiceNumber(invoices)}
            onSave={handleSaveInvoice}
            onNew={handleNewInvoice}
          />
        )}
        {tab === 'invoices' && (
          <InvoicesView
            invoices={invoices}
            onDelete={handleDeleteInvoice}
            onStatusChange={handleInvoiceStatusChange}
            onEdit={handleEditInvoice}
          />
        )}
        {tab === 'clients' && (
          <ClientsView
            clients={clients}
            onSave={handleSaveClient}
            onDelete={handleDeleteClient}
          />
        )}
        {tab === 'projects' && (
          <ProjectsView
            projects={projects}
            onSave={handleSaveProject}
            onDelete={handleDeleteProject}
            clients={clients}
          />
        )}
        {tab === 'profile' && (
          <ProfileView profile={profile} setProfile={setProfile} />
        )}
      </div>
    </div>
  )
}
