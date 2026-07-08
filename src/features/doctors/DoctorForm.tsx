import { useState, useEffect } from 'react'
import { Doctor, Branch } from '@/types'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'
import { apiFetch } from '@/lib/api'

interface Props { doctor: Doctor | null; onDone: () => void }

export default function DoctorForm({ doctor, onDone }: Props) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [branches, setBranches] = useState<Branch[]>([])
  const [form, setForm] = useState({
    branch_id: doctor?.branch_id?.toString() ?? '',
    first_name: doctor?.first_name ?? '',
    last_name: doctor?.last_name ?? '',
    specialization: doctor?.specialization ?? '',
    qualification: doctor?.qualification ?? '',
    phone: doctor?.phone ?? '',
    email: doctor?.email ?? '',
    address: doctor?.address ?? '',
    registration_number: doctor?.registration_number ?? '',
    consultation_fee: doctor?.consultation_fee?.toString() ?? '0',
  })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  useEffect(() => {
    apiFetch<Branch[]>('/api/branches')
      .then(setBranches)
      .catch(() => {})
  }, [])

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      branch_id: Number(form.branch_id),
      first_name: form.first_name,
      last_name: form.last_name || null,
      specialization: form.specialization || null,
      qualification: form.qualification || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      registration_number: form.registration_number || null,
      consultation_fee: Number(form.consultation_fee) || 0,
    }
    try {
      if (doctor) {
        const res = await fetch(`/api/doctors/${doctor.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, is_active: doctor.is_active }),
        })
        if (!res.ok) throw new Error('Update failed')
        toast('Doctor updated')
      } else {
        const res = await fetch('/api/doctors', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Create failed')
        toast('Doctor added')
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
        <label className="label">Branch *</label>
        <select required className="input" value={form.branch_id} onChange={e => set('branch_id', e.target.value)}>
          <option value="">Select branch</option>
          {branches.map(b => (
            <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">First Name *</label>
          <input required className="input" value={form.first_name} onChange={e => set('first_name', e.target.value)} placeholder="Rajesh" />
        </div>
        <div>
          <label className="label">Last Name</label>
          <input className="input" value={form.last_name} onChange={e => set('last_name', e.target.value)} placeholder="Sharma" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Specialization</label>
          <input className="input" value={form.specialization} onChange={e => set('specialization', e.target.value)} placeholder="General Physician" />
        </div>
        <div>
          <label className="label">Qualification</label>
          <input className="input" value={form.qualification} onChange={e => set('qualification', e.target.value)} placeholder="MBBS, MD" />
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
        <label className="label">Address</label>
        <textarea rows={2} className="input" value={form.address} onChange={e => set('address', e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Registration Number</label>
          <input className="input" value={form.registration_number} onChange={e => set('registration_number', e.target.value)} placeholder="Medical council reg. no." />
        </div>
        <div>
          <label className="label">Consultation Fee</label>
          <input type="number" className="input" value={form.consultation_fee} onChange={e => set('consultation_fee', e.target.value)} min="0" step="0.01" />
        </div>
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn" disabled={saving}>
          {saving ? <Spinner size="sm" /> : doctor ? 'Save Changes' : 'Add Doctor'}
        </button>
      </div>
    </form>
  )
}
