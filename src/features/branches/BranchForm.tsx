import { useState } from 'react'
import { Branch } from '@/types'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'

interface Props { branch: Branch | null; onDone: () => void }

export default function BranchForm({ branch, onDone }: Props) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: branch?.name ?? '',
    code: branch?.code ?? '',
    address: branch?.address ?? '',
    city: branch?.city ?? '',
    state: branch?.state ?? '',
    phone: branch?.phone ?? '',
    email: branch?.email ?? '',
    manager_name: branch?.manager_name ?? '',
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      code: form.code.toUpperCase(),
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      phone: form.phone || null,
      email: form.email || null,
      manager_name: form.manager_name || null,
    }
    try {
      if (branch) {
        const res = await fetch(`/api/branches/${branch.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, is_active: branch.is_active }),
        })
        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.message || 'Update failed')
        }
        toast('Branch updated')
      } else {
        const res = await fetch('/api/branches', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.message || 'Create failed')
        }
        toast('Branch added')
      }
      onDone()
    } catch (err: any) {
      toast(err?.message ?? 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Branch Name *</label>
          <input required className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Main Branch" />
        </div>
        <div>
          <label className="label">Branch Code *</label>
          <input required className="input" value={form.code} onChange={e => set('code', e.target.value)} placeholder="MAIN" maxLength={10} />
        </div>
      </div>
      <div>
        <label className="label">Address</label>
        <textarea rows={2} className="input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full address" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">City</label>
          <input className="input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Mumbai" />
        </div>
        <div>
          <label className="label">State</label>
          <input className="input" value={form.state} onChange={e => set('state', e.target.value)} placeholder="Maharashtra" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 9876543210" />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} />
        </div>
      </div>
      <div>
        <label className="label">Manager Name</label>
        <input className="input" value={form.manager_name} onChange={e => set('manager_name', e.target.value)} placeholder="Branch manager" />
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? <Spinner size="sm" /> : branch ? 'Save Changes' : 'Add Branch'}
        </button>
      </div>
    </form>
  )
}
