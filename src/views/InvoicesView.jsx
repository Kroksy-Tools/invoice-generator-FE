const STATUS = ['draft', 'sent', 'paid', 'overdue']
const STATUS_LABEL = { draft: 'Draft', sent: 'Sent', paid: 'Paid', overdue: 'Overdue' }

export default function InvoicesView({ invoices, onDelete, onStatusChange, onEdit }) {
  const sym = (currency) => {
    const map = { USD: '$', EUR: '€', GBP: '£', RON: 'RON ', CAD: 'CA$', AUD: 'A$', JPY: '¥', CHF: 'CHF ' }
    return map[currency] ?? currency + ' '
  }

  return (
    <div className="view-outer">
      <div className="view-container" style={{ maxWidth: 860 }}>
        <div className="view-header">
          <div>
            <h2 className="view-title">Invoices</h2>
            <p className="view-sub">{invoices.length} invoice{invoices.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {invoices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🧾</div>
            <p className="empty-label">No invoices yet</p>
            <p className="empty-hint">Fill in the Invoice form and click "Save Invoice" to store it here.</p>
          </div>
        ) : (
          <div className="inv-list-table-wrap">
            <table className="inv-list-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th className="inv-list-r">Total Due</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {invoices.map(inv => (
                  <tr key={inv.id} className="inv-list-row">
                    <td className="inv-list-num">{inv.invoiceNumber}</td>
                    <td className="inv-list-client">{inv.to?.name || '—'}</td>
                    <td className="inv-list-date">{inv.invoiceDate}</td>
                    <td className="inv-list-date">{inv.dueDate}</td>
                    <td className="inv-list-r inv-list-total">
                      {sym(inv.currency)}{(inv.totalDue ?? 0).toFixed(2)}
                    </td>
                    <td>
                      <select
                        className={`inv-status-select inv-status-select--${inv.status}`}
                        value={inv.status}
                        onChange={e => onStatusChange(inv.id, e.target.value)}
                      >
                        {STATUS.map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                      </select>
                    </td>
                    <td className="inv-list-actions">
                      <button className="btn-ghost-sm" onClick={() => onEdit(inv)}>Edit</button>
                      <button className="btn-ghost-sm danger" onClick={() => onDelete(inv.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
