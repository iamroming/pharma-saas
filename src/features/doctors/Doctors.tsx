import { useEffect, useState, useCallback } from 'react'
import { Plus, Stethoscope, Pencil, Trash2, Phone } from 'lucide-react'
import { Doctor, Branch } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import SearchInput from '@/components/SearchInput'
import Empty from '@/components/Empty'
import DoctorForm from './DoctorForm'
import { apiFetch, buildQuery } from '@/lib/api'
import { useSubscription } from '@/context/SubscriptionContext'

export default function Doctors() {
  const { toast } = useToast()
  const { subscription } = useSubscription()
  const isPro = subscription?.plan_id === 'pro'
  const [data, setData] = useState<Doctor[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [branchFilter, setBranchFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Doctor | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Doctor | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadBranches = useCallback(async () => {
    try {
      const rows = await apiFetch<Branch[]>('/api/branches')
      setBranches(rows)
    } catch {}
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const query = buildQuery({ branch_id: branchFilter, search })
      const rows = await apiFetch<Doctor[]>(`/api/doctors${query}`)
      setData(rows)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [branchFilter, search])

  useEffect(() => { loadBranches() }, [loadBranches])
  useEffect(() => { load() }, [load])
  useEffect(() => { setSearch('') }, [branchFilter])

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/doctors/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast('Doctor removed')
      setDeleteTarget(null)
      load()
    } catch (err: any) {
      toast(err?.message ?? 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const cols = [
    {
      key: 'name', header: 'Doctor',
      render: (r: Doctor) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--brand-tint)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Stethoscope size={16} />
          </div>
          <div>
            <span className="cell-title" style={{ display: 'block' }}>
              Dr. {r.first_name} {r.last_name ?? ''}
            </span>
            {r.specialization && (
              <span className="small muted">{r.specialization}</span>
            )}
          </div>
        </div>
      )
    },
    {
      key: 'branch', header: 'Branch',
      render: (r: Doctor) => r.branch_name ?? '\u2014'
    },
    {
      key: 'qualification', header: 'Qualification',
      render: (r: Doctor) => r.qualification ?? '\u2014'
    },
    {
      key: 'phone', header: 'Phone',
      render: (r: Doctor) => r.phone ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink-muted)' }}>
          <Phone size={12} />
          <span>{r.phone}</span>
        </div>
      ) : '\u2014'
    },
    {
      key: 'registration_number', header: 'Reg. No.',
      render: (r: Doctor) => <span className="mono small">{r.registration_number ?? '\u2014'}</span>
    },
    {
      key: 'consultation_fee', header: 'Fee',
      render: (r: Doctor) => <span className="mono">{fmt.currency(r.consultation_fee)}</span>
    },
    {
      key: 'actions', header: '',
      render: (r: Doctor) => (
        <div className="row-actions">
          <button className="icon-btn" onClick={e => { e.stopPropagation(); setEditing(r); setModalOpen(true) }}>
            <Pencil size={14} />
          </button>
          <button className="icon-btn icon-btn-danger" onClick={e => { e.stopPropagation(); setDeleteTarget(r) }}>
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctors</h1>
          <p className="page-sub">{data.length} doctor{data.length !== 1 ? 's' : ''} registered</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={16} /> Add Doctor
        </button>
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 12, padding: '12px 16px', borderBottom: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <select
            className="input"
            style={{ width: 'auto', minWidth: 160 }}
            value={branchFilter}
            onChange={e => setBranchFilter(e.target.value)}
          >
            <option value="">All Branches</option>
            {branches.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <div style={{ flex: 1, minWidth: 200 }}>
            <SearchInput value={search} onChange={setSearch} placeholder="Search doctors..." />
          </div>
        </div>
        {data.length === 0 && !loading ? (
          <Empty
            icon={<Stethoscope size={40} />}
            title="No doctors yet"
            description="Add doctors attached to your pharmacy branches"
            action={<button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={14} />Add Doctor</button>}
          />
        ) : (
          <Table columns={cols} data={data} keyExtractor={r => r.id} loading={loading} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Doctor' : 'Add Doctor'}>
        <DoctorForm doctor={editing} onDone={() => { setModalOpen(false); load() }} />
      </Modal>

      <Confirm
        open={!!deleteTarget}
        title="Remove Doctor"
        message={`Remove "Dr. ${deleteTarget?.first_name} ${deleteTarget?.last_name ?? ''}"?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
        danger
      />
    </div>
  )
}
