import { useEffect, useState, useCallback } from 'react'
import { Package, AlertTriangle, Plus } from 'lucide-react'
import { apiFetch } from '@/lib/api'
import { InventoryItem } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Spinner from '@/components/Spinner'

export default function Inventory() {
  const { toast } = useToast()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [selected, setSelected] = useState<InventoryItem | null>(null)
  const [adjQty, setAdjQty] = useState('')
  const [adjReason, setAdjReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [tab, setTab] = useState<'stock' | 'alerts'>('stock')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const rows = await apiFetch<InventoryItem[]>('/api/inventory')
      setItems(rows ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function adjustStock() {
    if (!selected || !adjQty) return
    setSaving(true)
    const change = parseInt(adjQty)
    try {
      await apiFetch('/api/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({
          medicine_id: selected.id,
          change,
          reason: adjReason || (change > 0 ? 'Stock adjustment (in)' : 'Stock adjustment (out)'),
        }),
      })
      toast('Stock adjusted')
      setAdjustOpen(false)
      setAdjQty('')
      setAdjReason('')
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Adjustment failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  const lowStock = items.filter(m => m.quantity < 10)
  const expiringSoon = items.filter(m => fmt.isExpiringSoon(m.expiry_date))
  const expired = items.filter(m => fmt.isExpired(m.expiry_date))

  const stockCols = [
    { key: 'medicine_name', header: 'Medicine', render: (m: InventoryItem) => <span className="cell-title">{m.medicine_name}</span> },
    { key: 'manufacturer_name', header: 'Manufacturer', render: (m: InventoryItem) => <span className="small muted">{m.manufacturer_name || '\u2014'}</span> },
    { key: 'batch_no', header: 'Batch', render: (m: InventoryItem) => m.batch_no ? <span className="mono small">{m.batch_no}</span> : <span className="muted small">{'\u2014'}</span> },
    { key: 'hsn_code', header: 'HSN', render: (m: InventoryItem) => <span className="mono small">{m.hsn_code || '\u2014'}</span> },
    {
      key: 'quantity', header: 'Stock', render: (m: InventoryItem) => (
        <span className={m.quantity < 10 ? 'chip chip-warn' : 'chip chip-good'}>
          {m.quantity}
          {m.quantity < 10 && <AlertTriangle size={11} style={{ marginLeft: 4 }} />}
        </span>
      )
    },
    { key: 'mrp', header: 'MRP', render: (m: InventoryItem) => <span className="mono">{fmt.currency(m.mrp)}</span> },
    { key: 'expiry_date', header: 'Expiry', render: (m: InventoryItem) => {
      if (!m.expiry_date) return <span className="muted small">{'\u2014'}</span>
      const exp = fmt.isExpired(m.expiry_date)
      const soon = fmt.isExpiringSoon(m.expiry_date)
      return <span className={`small ${exp ? 'text-warn' : soon ? 'text-warn' : 'muted'}`}>{fmt.date(m.expiry_date)}</span>
    }},
    {
      key: 'adjust', header: '',
      render: (m: InventoryItem) => (
        <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); setSelected(m); setAdjustOpen(true) }}>
          <Plus size={12} /> Adjust
        </button>
      )
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory</h1>
          <p className="page-sub">Track stock levels and movements</p>
        </div>
      </div>

      {/* Summary */}
      <div className="stat-grid">
        {[
          { label: 'Total SKUs', value: items.length, iconBg: 'stat-icon-brand' },
          { label: 'Low Stock', value: lowStock.length, iconBg: lowStock.length > 0 ? 'stat-icon-amber' : 'stat-icon-brand' },
          { label: 'Expiring Soon', value: expiringSoon.length, iconBg: expiringSoon.length > 0 ? 'stat-icon-amber' : 'stat-icon-brand' },
          { label: 'Expired', value: expired.length, iconBg: expired.length > 0 ? 'stat-icon-amber' : 'stat-icon-brand' },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.iconBg}`}><Package size={18} /></div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {(['stock', 'alerts'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="btn"
            style={{
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 9,
              background: tab === t ? 'var(--brand)' : 'transparent',
              color: tab === t ? 'white' : 'var(--ink-muted)',
              border: tab === t ? '1px solid var(--brand)' : '1px solid transparent',
              cursor: 'pointer',
            }}>
            {t === 'stock' ? 'Stock' : 'Alerts'} {t === 'alerts' && (lowStock.length + expiringSoon.length + expired.length) > 0 && (
              <span style={{ marginLeft: 4, background: 'var(--danger)', color: 'white', fontSize: 11, borderRadius: 999, padding: '1px 6px' }}>
                {lowStock.length + expiringSoon.length + expired.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 60 }}><Spinner size="lg" /></div>
        ) : tab === 'stock' ? (
          <Table columns={stockCols} data={items} keyExtractor={m => m.id} />
        ) : (
          <div style={{ padding: 16 }}>
            {lowStock.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--amber)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} /> Low Stock ({lowStock.length})
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                  {lowStock.map(m => (
                    <div key={m.id} style={{ background: 'var(--amber-tint)', border: '1px solid var(--amber)', borderRadius: 9, padding: '8px 12px' }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--amber)' }}>{m.medicine_name}</div>
                      <div style={{ fontSize: 12, color: 'var(--amber)' }}>Stock: {m.quantity} units</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(expiringSoon.length > 0 || expired.length > 0) && (
              <div>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--danger)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} /> Expiry Alerts ({expiringSoon.length + expired.length})
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                  {[...expired, ...expiringSoon].map(m => (
                    <div key={m.id} style={{
                      background: fmt.isExpired(m.expiry_date) ? 'var(--danger-tint)' : 'var(--amber-tint)',
                      border: `1px solid ${fmt.isExpired(m.expiry_date) ? 'var(--danger)' : 'var(--amber)'}`,
                      borderRadius: 9, padding: '8px 12px'
                    }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: fmt.isExpired(m.expiry_date) ? 'var(--danger)' : 'var(--amber)' }}>{m.medicine_name}</div>
                      <div style={{ fontSize: 12, color: fmt.isExpired(m.expiry_date) ? 'var(--danger)' : 'var(--amber)' }}>
                        {fmt.isExpired(m.expiry_date) ? 'EXPIRED' : 'Expires'}: {fmt.date(m.expiry_date)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {lowStock.length === 0 && expiringSoon.length === 0 && expired.length === 0 && (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--ink-muted)', fontSize: 13 }}>All stock levels are healthy</div>
            )}
          </div>
        )}
      </div>

      <Modal open={adjustOpen} onClose={() => setAdjustOpen(false)} title={`Adjust Stock \u2014 ${selected?.medicine_name}`} size="sm">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--bg)', borderRadius: 9, padding: 12, fontSize: 13, color: 'var(--ink)' }}>
            Current stock: <strong>{selected?.quantity ?? 0} units</strong>
          </div>
          <div>
            <label className="label">Change (+/-)</label>
            <input type="number" className="input" value={adjQty} onChange={e => setAdjQty(e.target.value)} placeholder="e.g. +50 or -10" />
          </div>
          <div>
            <label className="label">Reason</label>
            <input className="input" value={adjReason} onChange={e => setAdjReason(e.target.value)} placeholder="Purchase received, damage, etc." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-secondary" onClick={() => setAdjustOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={adjustStock} disabled={saving || !adjQty}>
              {saving ? <Spinner size="sm" /> : 'Apply'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
