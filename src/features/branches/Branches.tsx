import { useEffect, useState, useCallback } from 'react'
import { Plus, Building2, Pencil, Trash2, MapPin, Phone } from 'lucide-react'
import { Branch } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import SearchInput from '@/components/SearchInput'
import Empty from '@/components/Empty'
import Spinner from '@/components/Spinner'
import BranchForm from './BranchForm'
import { apiFetch, buildQuery } from '@/lib/api'
import { useSubscription } from '@/context/SubscriptionContext'

export default function Branches() {
  const { toast } = useToast()
  const { subscription } = useSubscription()
  const isPro = subscription?.plan_id === 'pro'
  const [data, setData] = useState<Branch[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Branch | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Branch | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [stats, setStats] = useState<Record<number, { medicines: number; customers: number; doctors: number; sales: number }>>({})

  const proLimitReached = isPro && data.length >= 3

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const query = buildQuery({ search })
      const rows = await apiFetch<Branch[]>(`/api/branches${query}`)
      setData(rows)

      const statsMap: Record<number, any> = {}
      await Promise.all(
        rows.map(async (b) => {
          try {
            const s = await apiFetch<any>(`/api/branches/${b.id}/stats`)
            statsMap[b.id] = s
          } catch {}
        })
      )
      setStats(statsMap)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => { load() }, [load])

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/branches/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast('Branch deleted')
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
      key: 'name', header: 'Branch',
      render: (r: Branch) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--brand-tint)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Building2 size={16} />
          </div>
          <div>
            <span className="cell-title" style={{ display: 'block' }}>{r.name}</span>
            <span className="small muted">{r.code}</span>
          </div>
        </div>
      )
    },
    {
      key: 'location', header: 'Location',
      render: (r: Branch) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink-muted)' }}>
          <MapPin size={12} />
          <span>{[r.city, r.state].filter(Boolean).join(', ') || '\u2014'}</span>
        </div>
      )
    },
    {
      key: 'phone', header: 'Phone',
      render: (r: Branch) => r.phone ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink-muted)' }}>
          <Phone size={12} />
          <span>{r.phone}</span>
        </div>
      ) : '\u2014'
    },
    {
      key: 'manager', header: 'Manager',
      render: (r: Branch) => r.manager_name ?? '\u2014'
    },
    {
      key: 'stats', header: 'Stats',
      render: (r: Branch) => {
        const s = stats[r.id]
        if (!s) return <Spinner size="sm" />
        return (
          <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--ink-muted)' }}>
            <span>{s.medicines} meds</span>
            <span>{s.customers} cust</span>
            <span>{s.sales} sales</span>
          </div>
        )
      }
    },
    {
      key: 'created_at', header: 'Created',
      render: (r: Branch) => fmt.date(r.created_at)
    },
    {
      key: 'actions', header: '',
      render: (r: Branch) => (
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
          <h1 className="page-title">Branches</h1>
          <p className="page-sub">
            {data.length} branch{data.length !== 1 ? 'es' : ''}
            {isPro && <span style={{ marginLeft: 8, color: proLimitReached ? 'var(--danger)' : 'var(--ink-muted)' }}>({data.length}/3 branches)</span>}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }} disabled={proLimitReached}>
          <Plus size={16} /> Add Branch
        </button>
      </div>

      {isPro && proLimitReached && (
        <div className="panel" style={{ background: 'var(--amber-tint)', borderColor: 'var(--amber)', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--amber)' }}>
            <strong>Pro plan limit:</strong> Maximum 3 branches allowed.
          </span>
        </div>
      )}

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search branches..." />
        </div>
        {data.length === 0 && !loading ? (
          <Empty
            icon={<Building2 size={40} />}
            title="No branches yet"
            description="Add your first pharmacy branch"
            action={<button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={14} />Add Branch</button>}
          />
        ) : (
          <Table columns={cols} data={data} keyExtractor={r => r.id} loading={loading} />
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Branch' : 'Add Branch'}>
        <BranchForm branch={editing} onDone={() => { setModalOpen(false); load() }} />
      </Modal>

      <Confirm
        open={!!deleteTarget}
        title="Delete Branch"
        message={`Delete "${deleteTarget?.name}"? All associated data will be unlinked.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
        danger
      />
    </div>
  )
}
