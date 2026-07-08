import { useState } from 'react'
import { Customer } from '@/types'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'

interface Props { customer: Customer | null; onDone: () => void }

export default function CustomerForm({ customer, onDone }: Props) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    name: customer?.name ?? '',
    phone: customer?.phone ?? '',
    email: customer?.email ?? '',
    address: customer?.address ?? '',
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = { name: form.name, phone: form.phone || null, email: form.email || null, address: form.address || null }
    try {
      if (customer) {
        const res = await fetch(`/api/customers/${customer.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error('Update failed')
        toast('Customer updated')
      } else {
        const res = await fetch('/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        if (!res.ok) throw new Error('Create failed')
        toast('Customer added')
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
      <div>
        <label className="label">Full Name *</label>
        <input required className="input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="John Doe" />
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
        <label className="label">Address</label>
        <textarea rows={2} className="input" value={form.address} onChange={e => set('address', e.target.value)} />
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? <Spinner size="sm" /> : customer ? 'Save Changes' : 'Add Customer'}
        </button>
      </div>
    </form>
  )
}
