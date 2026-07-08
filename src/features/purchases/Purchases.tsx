import { useEffect, useState, useCallback } from 'react'
import { Plus, Truck, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react'
import { Purchase, Supplier, Medicine } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'
import Spinner from '@/components/Spinner'
import Pagination from '@/components/Pagination'
import { apiFetch, buildQuery } from '@/lib/api'
import { useSubscription } from '@/context/SubscriptionContext'

interface PurchaseItemInput { medicine_id: string; quantity: number; price: number; medicine_name?: string }

function PurchaseForm({ suppliers, onDone }: { suppliers: Supplier[]; onDone: () => void }) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [suppId, setSuppId] = useState('')
  const [items, setItems] = useState<PurchaseItemInput[]>([{ medicine_id: '', quantity: 1, price: 0 }])
  const [medSearch, setMedSearch] = useState<string[]>([''])
  const [medResults, setMedResults] = useState<Medicine[][]>([[]])
  const [showNewSupplier, setShowNewSupplier] = useState(false)
  const [newSuppForm, setNewSuppForm] = useState({ company_name: '', contact_person: '', phone: '' })
  const [savingSupplier, setSavingSupplier] = useState(false)
  const [localSuppliers, setLocalSuppliers] = useState<Supplier[]>(suppliers)

  const setNSupp = (k: string, v: string) => setNewSuppForm(f => ({ ...f, [k]: v }))

  async function createSupplier(e: React.FormEvent) {
    e.preventDefault()
    if (!newSuppForm.company_name.trim()) { toast('Company name is required', 'error'); return }
    setSavingSupplier(true)
    try {
      const res = await apiFetch<Supplier>('/api/suppliers', {
        method: 'POST',
        body: JSON.stringify({
          company_name: newSuppForm.company_name.trim(),
          contact_person: newSuppForm.contact_person.trim() || null,
          phone: newSuppForm.phone.trim() || null,
        }),
      })
      setLocalSuppliers(prev => [...prev, res])
      setSuppId(res.id)
      setShowNewSupplier(false)
      setNewSuppForm({ company_name: '', contact_person: '', phone: '' })
      toast('Supplier created')
    } catch (err: any) {
      toast(err?.message ?? 'Failed to create supplier', 'error')
    } finally {
      setSavingSupplier(false)
    }
  }

  async function searchMed(term: string, idx: number) {
    const next = [...medSearch]; next[idx] = term; setMedSearch(next)
    if (!term.trim()) { const r = [...medResults]; r[idx] = []; setMedResults(r); return }
    try {
      const query = buildQuery({ term })
      const res = await apiFetch<{ data: Medicine[] }>(`/api/medicines/search${query}`)
      const r = [...medResults]; r[idx] = res.data ?? []; setMedResults(r)
    } catch (err) {
      console.error(err)
    }
  }

  function selectMed(med: Medicine, idx: number) {
    const next = [...items]
    next[idx] = { ...next[idx], medicine_id: med.id, price: med.purchase_price ?? 0, medicine_name: med.name }
    setItems(next)
    const s = [...medSearch]; s[idx] = med.name; setMedSearch(s)
    const r = [...medResults]; r[idx] = []; setMedResults(r)
  }

  function addRow() {
    setItems(i => [...i, { medicine_id: '', quantity: 1, price: 0 }])
    setMedSearch(s => [...s, ''])
    setMedResults(r => [...r, []])
  }

  function removeRow(i: number) {
    setItems(items.filter((_, x) => x !== i))
    setMedSearch(medSearch.filter((_, x) => x !== i))
    setMedResults(medResults.filter((_, x) => x !== i))
  }

  const total = items.reduce((s, i) => s + i.quantity * i.price, 0)

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const valid = items.every(i => i.medicine_id && i.quantity > 0)
    if (!valid) { toast('Fill all medicine rows', 'error'); return }
    setSaving(true)
    try {
      await apiFetch('/api/purchases', {
        method: 'POST',
        body: JSON.stringify({ supplier_id: suppId || null, total, items }),
      })
      toast('Purchase recorded, stock updated')
      onDone()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label className="label">Supplier</label>
          {!showNewSupplier ? (
            <>
              <select className="input" value={suppId} onChange={e => setSuppId(e.target.value)}>
                <option value="">{'\u2014'} Walk-in / Cash {'\u2014'}</option>
                {localSuppliers.map(s => <option key={s.id} value={s.id}>{s.company_name}</option>)}
              </select>
              <button type="button" onClick={() => setShowNewSupplier(true)}
                style={{ fontSize: 12, color: 'var(--brand)', marginTop: 6, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={12} /> Create new supplier
              </button>
            </>
          ) : (
            <div style={{ border: '1px solid var(--brand)', borderRadius: 9, background: 'var(--brand-tint)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand)' }}>New Supplier</span>
                <button type="button" onClick={() => setShowNewSupplier(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 14 }}>x</button>
              </div>
              <input required className="input" placeholder="Company name *" value={newSuppForm.company_name}
                onChange={e => setNSupp('company_name', e.target.value)} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input" placeholder="Contact person" value={newSuppForm.contact_person}
                  onChange={e => setNSupp('contact_person', e.target.value)} />
                <input className="input" placeholder="Phone" value={newSuppForm.phone}
                  onChange={e => setNSupp('phone', e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" onClick={() => setShowNewSupplier(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                <button type="button" onClick={createSupplier} disabled={savingSupplier || !newSuppForm.company_name.trim()}
                  className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  {savingSupplier ? 'Saving...' : 'Create & Select'}
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <label className="label" style={{ marginBottom: 0 }}>Items</label>
            <button type="button" className="btn btn-ghost btn-sm" onClick={addRow}><Plus size={12} />Add Row</button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map((item, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '5fr 2fr 3fr 2fr 1fr', gap: 8, alignItems: 'start' }}>
                <div style={{ position: 'relative' }}>
                  <input
                    className="input"
                    value={medSearch[idx]}
                    onChange={e => searchMed(e.target.value, idx)}
                    placeholder="Search medicine..."
                  />
                  {medResults[idx]?.length > 0 && (
                    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 20, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, marginTop: 2, boxShadow: '0 4px 12px rgba(0,0,0,.1)' }}>
                      {medResults[idx].map(m => (
                        <button key={m.id} type="button" onClick={() => selectMed(m, idx)}
                          style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'var(--ink)' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
                          {m.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input type="number" min="1" className="input" value={item.quantity}
                  onChange={e => { const n = [...items]; n[idx] = { ...n[idx], quantity: parseInt(e.target.value) || 1 }; setItems(n) }}
                  placeholder="Qty" />
                <input type="number" min="0" step="0.01" className="input" value={item.price || ''}
                  onChange={e => { const n = [...items]; n[idx] = { ...n[idx], price: parseFloat(e.target.value) || 0 }; setItems(n) }}
                  placeholder="Price/unit" />
                <div className="mono small muted" style={{ paddingTop: 10 }}>
                  {fmt.currency(item.quantity * item.price)}
                </div>
                {items.length > 1 && (
                  <div style={{ paddingTop: 10 }}>
                    <button type="button" onClick={() => removeRow(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 16 }}>x</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <span className="cell-title">Total: <span className="mono" style={{ color: 'var(--brand)' }}>{fmt.currency(total)}</span></span>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : 'Record Purchase'}
          </button>
        </div>
      </div>
    </form>
  )
}

const PAGE_SIZE = 20

export default function Purchases() {
  const { dailyPurchases, isTrialPass } = useSubscription()
  const [data, setData] = useState<Purchase[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)

  const isDailyLimited = isTrialPass && dailyPurchases.daily_limit <= 10
  const dailyLimitReached = isDailyLimited && dailyPurchases.remaining <= 0

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const query = buildQuery({ page, pageSize: PAGE_SIZE })
      const res = await apiFetch<{ data: Purchase[]; total: number }>(`/api/purchases${query}`)
      setData(res.data ?? [])
      setTotal(res.total ?? 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    apiFetch<{ data: Supplier[] }>('/api/suppliers').then(res => setSuppliers(res.data ?? [])).catch(console.error)
  }, [])

  const cols = [
    { key: 'created_at', header: 'Date', render: (r: Purchase) => fmt.date(r.created_at) },
    { key: 'supplier', header: 'Supplier', render: (r: Purchase) => r.suppliers?.company_name ?? 'Direct' },
    { key: 'items', header: 'Items', render: (r: Purchase) => `${r.purchase_items?.length ?? 0} items` },
    { key: 'total', header: 'Total', render: (r: Purchase) => <span className="mono" style={{ fontWeight: 600 }}>{fmt.currency(r.total)}</span> },
    {
      key: 'expand', header: '',
      render: (r: Purchase) => (
        <button className="icon-btn" onClick={e => { e.stopPropagation(); setExpanded(expanded === r.id ? null : r.id) }}>
          {expanded === r.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      )
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Purchases</h1>
          <p className="page-sub">{fmt.number(total)} purchase records</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)} disabled={dailyLimitReached}>
          <Plus size={16} /> New Purchase
        </button>
      </div>

      {/* Daily Purchase Limit Banner (Trial) */}
      {isDailyLimited && (
        <div
          className="panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            marginBottom: 16,
            background: dailyLimitReached ? 'var(--danger-tint)' : dailyPurchases.remaining <= 2 ? 'var(--amber-tint)' : 'var(--brand-tint)',
            borderColor: dailyLimitReached ? 'var(--danger)' : dailyPurchases.remaining <= 2 ? 'var(--amber)' : 'var(--brand)',
          }}
        >
          {dailyLimitReached ? (
            <AlertTriangle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={16} style={{ color: 'var(--brand)', flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <span className="small" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              Purchases today: <span style={{ fontWeight: 700 }}>{dailyPurchases.today_count}</span> / {dailyPurchases.daily_limit}
            </span>
            {dailyLimitReached ? (
              <span className="small" style={{ color: 'var(--danger)', marginLeft: 8 }}>
                Daily limit reached — <a href="/app/subscription" style={{ textDecoration: 'underline', fontWeight: 600 }}>upgrade plan</a>
              </span>
            ) : dailyPurchases.remaining <= 2 ? (
              <span className="small" style={{ color: 'var(--amber)', marginLeft: 8 }}>
                {dailyPurchases.remaining} purchase{dailyPurchases.remaining !== 1 ? 's' : ''} remaining today
              </span>
            ) : null}
          </div>
        </div>
      )}

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {data.length === 0 && !loading ? (
          <Empty icon={<Truck size={40} />} title="No purchases yet" action={<button className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={14} />Record Purchase</button>} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    {cols.map(c => <th key={c.key}>{c.header}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.map(row => (
                    <>
                      <tr key={row.id} className="table-row">
                        {cols.map(c => <td key={c.key}>{c.render(row)}</td>)}
                      </tr>
                      {expanded === row.id && (
                        <tr key={`${row.id}-exp`} style={{ background: 'var(--bg)' }}>
                          <td colSpan={cols.length} style={{ padding: '12px 24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {row.purchase_items?.map(item => (
                                <div key={item.id} className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span>{(item.medicines as { name: string } | undefined)?.name ?? '\u2014'} x {item.quantity}</span>
                                  <span className="mono">{fmt.currency(item.price * item.quantity)}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Purchase" size="xl">
        <PurchaseForm suppliers={suppliers} onDone={() => { setModalOpen(false); load() }} />
      </Modal>
    </div>
  )
}
