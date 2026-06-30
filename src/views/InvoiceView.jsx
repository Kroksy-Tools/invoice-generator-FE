import { useState, useEffect, useRef } from 'react'
import LineItems from '../components/LineItems'

const CURRENCIES = [
  { code: 'USD', sym: '$' },
  { code: 'EUR', sym: '€' },
  { code: 'GBP', sym: '£' },
  { code: 'RON', sym: 'RON ' },
  { code: 'CAD', sym: 'CA$' },
  { code: 'AUD', sym: 'A$' },
  { code: 'JPY', sym: '¥' },
  { code: 'CHF', sym: 'CHF ' },
]

const today = new Date().toISOString().slice(0, 10)
const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)

function newItem() {
  return { id: crypto.randomUUID(), description: '', unit: 'pcs', quantity: 1, unitPrice: 0, vatRate: 0 }
}

export default function InvoiceView({
  profile,
  clients,
  projects,
  selectedClientId,
  selectedProjectId,
  initialData,        // existing invoice to edit (or null for new)
  defaultInvoiceNumber,
  onSave,
  onNew,
}) {
  const idRef = useRef(crypto.randomUUID())

  const [invoiceNumber, setInvoiceNumber] = useState(defaultInvoiceNumber || 'INV-001')
  const [invoiceDate, setInvoiceDate] = useState(today)
  const [dueDate, setDueDate] = useState(in30)
  const [currency, setCurrency] = useState('USD')
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer')
  const [notes, setNotes] = useState('')
  const [savedAt, setSavedAt] = useState(null)
  const [saveFlash, setSaveFlash] = useState(false)

  const [from, setFrom] = useState({ name: '', taxId: '', email: '', phone: '', city: '', address: '' })
  const [to, setTo] = useState({ name: '', taxId: '', email: '', city: '', address: '' })
  const [items, setItems] = useState([newItem()])

  const isEditing = !!initialData

  // Load an existing invoice when initialData changes
  useEffect(() => {
    if (!initialData) {
      idRef.current = crypto.randomUUID()
      setInvoiceNumber(defaultInvoiceNumber || 'INV-001')
      setInvoiceDate(today)
      setDueDate(in30)
      setCurrency('USD')
      setPaymentMethod('Bank Transfer')
      setNotes('')
      setSavedAt(null)
      setItems([newItem()])
      setFrom({ name: '', taxId: '', email: '', phone: '', city: '', address: '' })
      setTo({ name: '', taxId: '', email: '', city: '', address: '' })
      return
    }
    idRef.current = initialData.id
    setInvoiceNumber(initialData.invoiceNumber)
    setInvoiceDate(initialData.invoiceDate)
    setDueDate(initialData.dueDate)
    setCurrency(initialData.currency)
    setPaymentMethod(initialData.paymentMethod || 'Bank Transfer')
    setNotes(initialData.notes || '')
    setSavedAt(initialData.savedAt)
    setItems(initialData.items?.length ? initialData.items : [newItem()])
    setFrom(initialData.from || { name: '', taxId: '', email: '', phone: '', city: '', address: '' })
    setTo(initialData.to || { name: '', taxId: '', email: '', city: '', address: '' })
  }, [initialData?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Sync "From" from profile — only for new invoices
  useEffect(() => {
    if (isEditing) return
    setFrom({
      name: profile.company || profile.name || '',
      taxId: profile.vatNumber || '',
      email: profile.email || '',
      phone: profile.phone || '',
      city: profile.city || '',
      address: profile.address || '',
    })
  }, [profile, isEditing])

  // Auto-fill "Bill To" when client selector changes
  useEffect(() => {
    if (!selectedClientId) return
    const c = clients.find(c => c.id === selectedClientId)
    if (c) setTo({ name: c.company || c.name, taxId: c.taxId || '', email: c.email || '', city: c.city || '', address: c.address || '' })
  }, [selectedClientId, clients])

  const selectedProject = projects.find(p => p.id === selectedProjectId)
  const sym = CURRENCIES.find(c => c.code === currency)?.sym ?? currency + ' '

  const lineData = items.map(item => {
    const amount = item.quantity * item.unitPrice
    const vat = amount * ((item.vatRate || 0) / 100)
    return { ...item, amount, vat }
  })
  const subtotal = lineData.reduce((s, i) => s + i.amount, 0)
  const totalVat = lineData.reduce((s, i) => s + i.vat, 0)
  const totalDue = subtotal + totalVat

  const vatRates = [...new Set(items.map(i => i.vatRate || 0))]
  const vatLabel = vatRates.length === 1 ? `VAT ${vatRates[0]}%` : 'VAT'

  const fmt = (n) => sym + n.toFixed(2)
  const setF = (f, v) => setFrom(p => ({ ...p, [f]: v }))
  const setT = (f, v) => setTo(p => ({ ...p, [f]: v }))

  const handleSave = () => {
    const now = new Date().toISOString()
    const data = {
      id: idRef.current,
      invoiceNumber,
      invoiceDate,
      dueDate,
      currency,
      paymentMethod,
      from,
      to,
      items,
      notes,
      subtotal,
      totalVat,
      totalDue,
      selectedClientId,
      selectedProjectId,
      status: initialData?.status ?? 'draft',
      createdAt: initialData?.createdAt ?? now,
      savedAt: now,
    }
    onSave(data)
    setSavedAt(now)
    setSaveFlash(true)
    setTimeout(() => setSaveFlash(false), 2500)
  }

  return (
    <main className="invoice-outer">

      {/* ── Action bar (screen only) ── */}
      <div className="inv-action-bar no-print">
        <div className="inv-action-left">
          {isEditing && (
            <span className="inv-editing-badge">Editing {initialData.invoiceNumber}</span>
          )}
          {saveFlash && <span className="inv-save-flash">✓ Saved</span>}
          {savedAt && !saveFlash && (
            <span className="inv-saved-at">
              Last saved {new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
        <div className="inv-action-right">
          {isEditing && (
            <button className="btn-ghost-sm" onClick={onNew}>+ New Invoice</button>
          )}
          <button className="btn-primary" onClick={handleSave}>
            {isEditing ? 'Update Invoice' : 'Save Invoice'}
          </button>
        </div>
      </div>

      <div className="invoice">

        {/* ── Header ── */}
        <div className="inv-header">
          <div className="inv-from-block">
            <input
              className="inv-field inv-company-name"
              value={from.name}
              placeholder="Your Company Name"
              onChange={e => setF('name', e.target.value)}
            />
            <div className="inv-detail-lines">
              <div className="inv-detail-row">
                <span className="inv-detail-prefix">Tax ID:&nbsp;</span>
                <input className="inv-field inv-detail-input" value={from.taxId} placeholder="—" onChange={e => setF('taxId', e.target.value)} />
              </div>
              <input className="inv-field inv-detail-input" value={from.email} placeholder="email@company.com" onChange={e => setF('email', e.target.value)} />
              <input className="inv-field inv-detail-input" value={from.phone} placeholder="Phone number" onChange={e => setF('phone', e.target.value)} />
              <input className="inv-field inv-detail-input" value={from.city} placeholder="City, State, Country" onChange={e => setF('city', e.target.value)} />
              <input className="inv-field inv-detail-input" value={from.address} placeholder="Street Address" onChange={e => setF('address', e.target.value)} />
            </div>
          </div>

          <div className="inv-meta-block">
            <div className="inv-title-text">INVOICE</div>
            {selectedProject && (
              <p className="inv-project-badge no-print">📁 {selectedProject.name}</p>
            )}
            <div className="inv-meta-grid">
              <span className="inv-meta-label">Invoice No.</span>
              <input className="inv-field inv-meta-value" value={invoiceNumber} onChange={e => setInvoiceNumber(e.target.value)} />

              <span className="inv-meta-label">Issue Date</span>
              <input type="date" className="inv-field inv-meta-value" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />

              <span className="inv-meta-label">Due Date</span>
              <input type="date" className="inv-field inv-meta-value" value={dueDate} onChange={e => setDueDate(e.target.value)} />

              <span className="inv-meta-label">Currency</span>
              <select className="inv-field inv-meta-value" value={currency} onChange={e => setCurrency(e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code}</option>)}
              </select>
            </div>
          </div>
        </div>

        <hr className="inv-divider" />

        {/* ── Bill To + Payment ── */}
        <div className="inv-parties">
          <div className="inv-bill-to">
            <p className="inv-section-label">B I L L &nbsp; T O</p>
            <input
              className="inv-field inv-client-name"
              value={to.name}
              placeholder="Client / Company Name"
              onChange={e => setT('name', e.target.value)}
            />
            <div className="inv-detail-lines">
              <div className="inv-detail-row">
                <span className="inv-detail-prefix">Tax ID:&nbsp;</span>
                <input className="inv-field inv-detail-input" value={to.taxId} placeholder="—" onChange={e => setT('taxId', e.target.value)} />
              </div>
              <input className="inv-field inv-detail-input" value={to.email} placeholder="email@client.com" onChange={e => setT('email', e.target.value)} />
              <input className="inv-field inv-detail-input" value={to.city} placeholder="City, State, Country" onChange={e => setT('city', e.target.value)} />
              <input className="inv-field inv-detail-input" value={to.address} placeholder="Street Address" onChange={e => setT('address', e.target.value)} />
            </div>
          </div>

          <div className="inv-payment-block">
            <p className="inv-section-label">P A Y M E N T</p>
            <input
              className="inv-field inv-detail-input"
              value={paymentMethod}
              placeholder="Bank Transfer"
              onChange={e => setPaymentMethod(e.target.value)}
            />
          </div>
        </div>

        {/* ── Line Items ── */}
        <LineItems items={items} setItems={setItems} sym={sym} />

        {/* ── Totals ── */}
        <div className="inv-totals-wrap">
          <div className="inv-subtotals">
            <div className="inv-subtotal-row">
              <span>Subtotal (excl. VAT)</span>
              <span>{fmt(subtotal)}</span>
            </div>
            <div className="inv-subtotal-row">
              <span>{vatLabel}</span>
              <span>{fmt(totalVat)}</span>
            </div>
          </div>
          <div className="inv-total-due-row">
            <span className="inv-total-due-label">Total Due</span>
            <span className="inv-total-due-amount">{fmt(totalDue)}</span>
          </div>
        </div>

        {/* ── Notes ── */}
        <div className={`inv-notes-wrap${!notes ? ' no-print' : ''}`}>
          <textarea
            className="inv-notes-textarea no-print"
            placeholder="Add notes — bank details, payment instructions, thank you…"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
          />
          {notes && <p className="inv-notes-text print-only">{notes}</p>}
        </div>

        {/* ── Footer ── */}
        <div className="inv-footer">
          <span>Prepared for {to.name || '—'}</span>
          <span>Kroksy Tools</span>
        </div>

      </div>
    </main>
  )
}
