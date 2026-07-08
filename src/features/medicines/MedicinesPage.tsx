import { useEffect, useState, useCallback } from 'react'
import { Plus, Pill, Trash2, AlertTriangle, Search } from 'lucide-react'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import Empty from '@/components/Empty'
import MedicineForm from './MedicineForm'
import { apiFetch } from '@/lib/api'

interface InventoryItem {
  id: number
  catalog_id: number | null
  medicine_name: string
  manufacturer_name: string | null
  hsn_code: string | null
  barcode: string | null
  batch_no: string | null
  purchase_price: number | null
  selling_price: number | null
  mrp: number | null
  quantity: number
  expiry_date: string | null
}

export default function MedicinesPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<InventoryItem[]>('/api/inventory')
      const all = Array.isArray(res) ? res : []
      const filtered = search
        ? all.filter(i => i.medicine_name.toLowerCase().includes(search.toLowerCase())
          || (i.hsn_code && i.hsn_code.toLowerCase().includes(search.toLowerCase()))
          || (i.barcode && i.barcode.includes(search)))
        : all
      setItems(filtered)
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
      const res = await fetch(`/api/inventory/${deleteTarget.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Delete failed')
      toast('Medicine removed from inventory')
      setDeleteTarget(null)
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const cols = [
    {
      key: 'medicine_name', header: 'Medicine',
      render: (item: InventoryItem) => (
        <div>
          <div className="cell-title">{item.medicine_name}</div>
          {item.manufacturer_name && <div className="small muted">{item.manufacturer_name}</div>}
        </div>
      )
    },
    {
      key: 'barcode', header: 'Barcode',
      render: (item: InventoryItem) => item.barcode
        ? <span className="mono small" style={{ background: 'var(--bg)', padding: '2px 6px', borderRadius: 4 }}>{item.barcode}</span>
        : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'hsn_code', header: 'HSN',
      render: (item: InventoryItem) => item.hsn_code
        ? <span className="mono small">{item.hsn_code}</span>
        : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'quantity', header: 'Stock',
      render: (item: InventoryItem) => (
        <span className={item.quantity < 10 ? 'chip chip-warn' : 'chip chip-good'}>
          {item.quantity}
          {item.quantity < 10 && <AlertTriangle size={11} style={{ marginLeft: 4 }} />}
        </span>
      )
    },
    {
      key: 'mrp', header: 'MRP',
      render: (item: InventoryItem) => item.mrp != null ? <span className="mono">{fmt.currency(item.mrp)}</span> : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'selling_price', header: 'Selling Price',
      render: (item: InventoryItem) => item.selling_price != null ? <span className="mono">{fmt.currency(item.selling_price)}</span> : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'expiry_date', header: 'Expiry',
      render: (item: InventoryItem) => {
        if (!item.expiry_date) return <span className="muted small">{'\u2014'}</span>
        const expired = fmt.isExpired(item.expiry_date)
        const expiring = fmt.isExpiringSoon(item.expiry_date)
        return (
          <span className={`small ${expired ? 'text-warn' : expiring ? 'text-warn' : 'muted'}`}>
            {fmt.date(item.expiry_date)}
          </span>
        )
      }
    },
    {
      key: 'batch_no', header: 'Batch',
      render: (item: InventoryItem) => item.batch_no
        ? <span className="mono small">{item.batch_no}</span>
        : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'actions', header: '',
      render: (item: InventoryItem) => (
        <div className="row-actions">
          <button className="icon-btn icon-btn-danger" onClick={e => { e.stopPropagation(); setDeleteTarget(item) }}>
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
          <h1 className="page-title">Medicines</h1>
          <p className="page-sub">{items.length} items in inventory</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Add Medicine
        </button>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <div className="search-box">
          <Search size={16} className="muted" />
          <input
            placeholder="Search by name, barcode, batch, or HSN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {items.length === 0 && !loading ? (
          <Empty
            icon={<Pill size={40} />}
            title="No medicines found"
            description={search ? 'Try a different search term' : 'Add your first medicine to get started'}
            action={!search ? <button className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={14} />Add Medicine</button> : undefined}
          />
        ) : (
          <Table columns={cols} data={items} keyExtractor={item => item.id.toString()} loading={loading} />
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Medicine from Catalog"
        size="lg"
      >
        <MedicineForm
          onDone={() => { setModalOpen(false); load() }}
        />
      </Modal>

      <Confirm
        open={!!deleteTarget}
        title="Delete Medicine"
        message={`Remove "${deleteTarget?.medicine_name}" from inventory? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
        danger
      />
    </div>
  )
}
