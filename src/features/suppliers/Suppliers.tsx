import { useEffect, useState, useCallback } from 'react'
import { Plus, UserCheck, Pencil, Trash2, Truck } from 'lucide-react'
import { Supplier } from '@/types'
import { useToast } from '@/components/Toast'
import { apiFetch } from '@/lib/api'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import Empty from '@/components/Empty'

function SupplierForm({ supplier, onDone }: { supplier: Supplier | null; onDone: () => void }) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    company_name: supplier?.company_name ?? '',
    contact_person: supplier?.contact_person ?? '',
    phone: supplier?.phone ?? '',
    email: supplier?.email ?? '',
    address: supplier?.address ?? '',
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      company_name: form.company_name,
      contact_person: form.contact_person || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
    }
    try {
      if (supplier) {
        await apiFetch(`/api/suppliers/${supplier.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        toast('Supplier updated')
      } else {
        await apiFetch('/api/suppliers', { method: 'POST', body: JSON.stringify(payload) })
        toast('Supplier added')
      }
      onDone()
    } catch (err: any) {
      toast(err?.message ?? 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="form-grid" onSubmit={save}>
      <div className="field">
        <span className="label">Company Name *</span>
        <input required className="input" value={form.company_name} onChange={e => set('company_name', e.target.value)} />
      </div>
      <div className="field">
        <span className="label">Contact Person</span>
        <input className="input" value={form.contact_person} onChange={e => set('contact_person', e.target.value)} />
      </div>
      <div className="field">
        <span className="label">Phone</span>
        <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} />
      </div>
      <div className="field">
        <span className="label">Email</span>
        <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
      </div>
      <div className="field" style={{ gridColumn: '1 / -1' }}>
        <span className="label">Address</span>
        <input className="input" value={form.address} onChange={e => set('address', e.target.value)} />
      </div>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : supplier ? 'Save Changes' : 'Add Supplier'}
        </button>
      </div>
    </form>
  )
}

export default function Suppliers() {
  const { toast } = useToast()
  const [data, setData] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Supplier | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<{ data: Supplier[]; total: number }>('/api/suppliers')
      setData(res.data ?? [])
    } catch (err) {
      console.error(err)
      toast('Failed to load suppliers', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/suppliers/${deleteTarget.id}`, { method: 'DELETE' })
      toast('Supplier deleted')
      setDeleteTarget(null)
      load()
    } catch (err: any) {
      toast(err?.message ?? 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Suppliers</h1>
          <p className="page-sub">{data.length} suppliers</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={16} /> Add Supplier
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Loading suppliers...</div>
      ) : data.length === 0 ? (
        <Empty
          icon={<UserCheck size={40} />}
          title="No suppliers yet"
          action={<button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={14} />Add Supplier</button>}
        />
      ) : (
        <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
          {data.map(s => (
            <div key={s.id} className="entity-card" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 9,
                  background: 'var(--brand-tint)', color: 'var(--brand)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Truck size={16} />
                </div>
                <div className="row-actions">
                  <button className="icon-btn" onClick={() => { setEditing(s); setModalOpen(true) }}><Pencil size={14} /></button>
                  <button className="icon-btn icon-btn-danger" onClick={() => setDeleteTarget(s)}><Trash2 size={14} /></button>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 14.5, marginBottom: 2, color: 'var(--ink)' }}>{s.company_name}</div>
              <div className="small muted">{s.contact_person ? `${s.contact_person} ` : ''}{s.phone ? `\u00B7 ${s.phone}` : ''}</div>
              {s.address && <div className="small muted">{s.address}</div>}
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'}>
        <SupplierForm supplier={editing} onDone={() => { setModalOpen(false); load() }} />
      </Modal>
      <Confirm open={!!deleteTarget} title="Delete Supplier" message={`Delete "${deleteTarget?.company_name}"?`}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} danger />
    </div>
  )
}
