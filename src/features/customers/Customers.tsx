import { useEffect, useState, useCallback } from 'react'
import { Plus, Users, Pencil, Trash2 } from 'lucide-react'
import { Customer } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import SearchInput from '@/components/SearchInput'
import Pagination from '@/components/Pagination'
import Empty from '@/components/Empty'
import CustomerForm from './CustomerForm'
import { apiFetch, buildQuery } from '@/lib/api'

const PAGE_SIZE = 20

export default function Customers() {
  const { toast } = useToast()
  const [data, setData] = useState<Customer[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const query = buildQuery({ page, pageSize: PAGE_SIZE, search })
      const res = await apiFetch<{ data: Customer[]; total: number }>(`/api/customers${query}`)
      setData(res.data ?? [])
      setTotal(res.total ?? 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [search])

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/customers/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast('Customer deleted')
      setDeleteTarget(null)
      load()
    } catch (err: any) {
      toast(err?.message ?? 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const cols = [
    { key: 'name', header: 'Name', render: (r: Customer) => <span className="cell-title">{r.name}</span> },
    { key: 'phone', header: 'Phone', render: (r: Customer) => r.phone ?? '\u2014' },
    { key: 'email', header: 'Email', render: (r: Customer) => r.email ?? '\u2014' },
    { key: 'address', header: 'Address', render: (r: Customer) => <span className="small muted" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>{r.address ?? '\u2014'}</span> },
    { key: 'created_at', header: 'Joined', render: (r: Customer) => fmt.date(r.created_at) },
    {
      key: 'actions', header: '',
      render: (r: Customer) => (
        <div className="row-actions">
          <button className="icon-btn" onClick={e => { e.stopPropagation(); setEditing(r); setModalOpen(true) }}>
            <Pencil size={14} />
          </button>
          <button className="icon-btn icon-btn-danger" onClick={e => { e.stopPropagation(); setDeleteTarget(r) }}>
            <Trash2 size={14} />
          </button>
        </div>
      )
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-sub">{fmt.number(total)} registered customers</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search customers..." />
        </div>
        {data.length === 0 && !loading ? (
          <Empty icon={<Users size={40} />} title="No customers yet" description="Add your first customer" action={<button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true) }}><Plus size={14} />Add Customer</button>} />
        ) : (
          <>
            <Table columns={cols} data={data} keyExtractor={r => r.id} loading={loading} />
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'}>
        <CustomerForm customer={editing} onDone={() => { setModalOpen(false); load() }} />
      </Modal>

      <Confirm open={!!deleteTarget} title="Delete Customer" message={`Delete "${deleteTarget?.name}"?`}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} danger />
    </div>
  )
}
