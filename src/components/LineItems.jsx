function newItem() {
  return { id: crypto.randomUUID(), description: '', unit: 'pcs', quantity: 1, unitPrice: 0, vatRate: 0 }
}

export default function LineItems({ items, setItems, sym }) {
  const addItem = () => setItems(prev => [...prev, newItem()])
  const removeItem = (id) => { if (items.length > 1) setItems(prev => prev.filter(i => i.id !== id)) }
  const update = (id, field, value) => setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))

  return (
    <div className="inv-items-wrap">
      <table className="inv-table">
        <thead>
          <tr>
            <th className="inv-th inv-th-code">Code</th>
            <th className="inv-th inv-th-desc">Description</th>
            <th className="inv-th inv-th-r">Unit</th>
            <th className="inv-th inv-th-r">Qty</th>
            <th className="inv-th inv-th-r">Unit Price</th>
            <th className="inv-th inv-th-r">VAT%</th>
            <th className="inv-th inv-th-r">Amount</th>
            <th className="inv-th inv-th-r">VAT</th>
            <th className="inv-th no-print" />
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => {
            const amount = item.quantity * item.unitPrice
            const vat = amount * ((item.vatRate || 0) / 100)
            return (
              <tr key={item.id} className="inv-tr">
                <td className="inv-td inv-td-code">{idx + 1}</td>
                <td className="inv-td inv-td-desc">
                  <input
                    className="inv-field inv-td-field"
                    value={item.description}
                    placeholder="Item or service description"
                    onChange={e => update(item.id, 'description', e.target.value)}
                  />
                </td>
                <td className="inv-td inv-td-r">
                  <input
                    className="inv-field inv-td-field inv-td-center"
                    value={item.unit}
                    onChange={e => update(item.id, 'unit', e.target.value)}
                  />
                </td>
                <td className="inv-td inv-td-r">
                  <input
                    type="number"
                    className="inv-field inv-td-num"
                    value={item.quantity}
                    min="0"
                    onChange={e => update(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                  />
                </td>
                <td className="inv-td inv-td-r">
                  <div className="inv-price-cell">
                    <span className="inv-sym">{sym}</span>
                    <input
                      type="number"
                      className="inv-field inv-td-num"
                      value={item.unitPrice}
                      min="0"
                      step="0.01"
                      onChange={e => update(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                </td>
                <td className="inv-td inv-td-r">
                  <div className="inv-price-cell">
                    <input
                      type="number"
                      className="inv-field inv-td-num"
                      value={item.vatRate}
                      min="0"
                      max="100"
                      onChange={e => update(item.id, 'vatRate', parseFloat(e.target.value) || 0)}
                    />
                    <span className="inv-sym">%</span>
                  </div>
                </td>
                <td className="inv-td inv-td-r inv-td-computed">{sym}{amount.toFixed(2)}</td>
                <td className="inv-td inv-td-r inv-td-computed">{sym}{vat.toFixed(2)}</td>
                <td className="inv-td no-print">
                  <button
                    className="inv-btn-remove"
                    onClick={() => removeItem(item.id)}
                    disabled={items.length === 1}
                    title="Remove"
                  >✕</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <button className="inv-btn-add no-print" onClick={addItem}>+ Add Line Item</button>
    </div>
  )
}
