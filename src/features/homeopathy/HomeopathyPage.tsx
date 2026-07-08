import { useEffect, useState, useCallback } from 'react'
import { Plus, Leaf, Trash2, Search, CloudDownload, CloudUpload, X } from 'lucide-react'
import { useToast } from '@/components/Toast'
import Table from '@/components/Table'
import Modal from '@/components/Modal'
import Confirm from '@/components/Confirm'
import Empty from '@/components/Empty'
import { apiFetch } from '@/lib/api'

interface HomeopathyMedicine {
  id: number
  name: string
  symptoms: string
  potencies: string | null
  dosage_notes: string | null
  category: string | null
  is_active: number
  created_at: string
}

export default function HomeopathyPage() {
  const { toast } = useToast()
  const [items, setItems] = useState<HomeopathyMedicine[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<HomeopathyMedicine | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<HomeopathyMedicine | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [search, setSearch] = useState('')
  const [symptomSearch, setSymptomSearch] = useState('')
  const [cloudPulling, setCloudPulling] = useState(false)
  const [cloudPushing, setCloudPushing] = useState(false)

  // Form state
  const [formName, setFormName] = useState('')
  const [formSymptoms, setFormSymptoms] = useState('')
  const [formPotencies, setFormPotencies] = useState('')
  const [formDosage, setFormDosage] = useState('')
  const [formCategory, setFormCategory] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search.trim()) params.set('search', search.trim())
      if (symptomSearch.trim()) params.set('symptom', symptomSearch.trim())
      const qs = params.toString()
      const res = await apiFetch<{ data: HomeopathyMedicine[]; total: number }>(
        `/api/homeopathy${qs ? '?' + qs : ''}`
      )
      setItems(res.data || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [search, symptomSearch])

  useEffect(() => { load() }, [load])

  function openAdd() {
    setEditItem(null)
    setFormName('')
    setFormSymptoms('')
    setFormPotencies('')
    setFormDosage('')
    setFormCategory('')
    setModalOpen(true)
  }

  function openEdit(item: HomeopathyMedicine) {
    setEditItem(item)
    setFormName(item.name)
    setFormSymptoms(item.symptoms)
    setFormPotencies(item.potencies || '')
    setFormDosage(item.dosage_notes || '')
    setFormCategory(item.category || '')
    setModalOpen(true)
  }

  async function handleSave() {
    if (!formName.trim()) { toast('Medicine name is required', 'error'); return }
    if (!formSymptoms.trim()) { toast('At least one symptom is required', 'error'); return }

    setSaving(true)
    try {
      const payload = {
        name: formName.trim(),
        symptoms: formSymptoms.trim(),
        potencies: formPotencies.trim() || null,
        dosage_notes: formDosage.trim() || null,
        category: formCategory.trim() || null,
      }

      if (editItem) {
        await apiFetch(`/api/homeopathy/${editItem.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        toast('Medicine updated')
      } else {
        await apiFetch('/api/homeopathy', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        toast('Medicine added')
      }
      setModalOpen(false)
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/homeopathy/${deleteTarget.id}`, { method: 'DELETE' })
      toast('Medicine deleted')
      setDeleteTarget(null)
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function handleCloudPull() {
    setCloudPulling(true)
    try {
      const res = await apiFetch<{ data: { name: string; symptoms: string }[]; total: number }>('/api/homeopathy/export/all')
      const data = res.data || []
      if (data.length === 0) {
        toast('No medicines found in database to pull', 'info')
        return
      }
      // Store in localStorage for offline access
      localStorage.setItem('homeopathy_cloud_data', JSON.stringify(data))
      toast(`Pulled ${data.length} medicines from cloud database`)
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Cloud pull failed', 'error')
    } finally {
      setCloudPulling(false)
    }
  }

  async function handleCloudPush() {
    setCloudPushing(true)
    try {
      const localData = localStorage.getItem('homeopathy_cloud_data')
      if (!localData) {
        toast('No local data to push. Pull from cloud first.', 'info')
        return
      }
      const medicines = JSON.parse(localData)
      const res = await apiFetch<{ inserted: number }>('/api/homeopathy/bulk', {
        method: 'POST',
        body: JSON.stringify({ medicines }),
      })
      toast(`Pushed ${res.inserted} medicines to cloud database`)
      load()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Cloud push failed', 'error')
    } finally {
      setCloudPushing(false)
    }
  }

  const cols = [
    {
      key: 'name', header: 'Medicine',
      render: (item: HomeopathyMedicine) => (
        <div>
          <div className="cell-title">{item.name}</div>
          {item.category && <div className="small muted">{item.category}</div>}
        </div>
      )
    },
    {
      key: 'symptoms', header: 'Symptoms',
      render: (item: HomeopathyMedicine) => {
        const syms = item.symptoms.split(',').map(s => s.trim()).filter(Boolean)
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {syms.slice(0, 4).map((s, i) => (
              <span key={i} className="chip chip-info" style={{ fontSize: 11 }}>{s}</span>
            ))}
            {syms.length > 4 && (
              <span className="chip" style={{ fontSize: 11 }}>+{syms.length - 4} more</span>
            )}
          </div>
        )
      }
    },
    {
      key: 'potencies', header: 'Potencies',
      render: (item: HomeopathyMedicine) =>
        item.potencies
          ? <span className="small">{item.potencies}</span>
          : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'category', header: 'Category',
      render: (item: HomeopathyMedicine) =>
        item.category
          ? <span className="chip">{item.category}</span>
          : <span className="muted small">{'\u2014'}</span>
    },
    {
      key: 'actions', header: '',
      render: (item: HomeopathyMedicine) => (
        <div className="row-actions">
          <button className="icon-btn" onClick={(e) => { e.stopPropagation(); openEdit(item) }} title="Edit">
            <span style={{ fontSize: 13 }}>✏️</span>
          </button>
          <button className="icon-btn icon-btn-danger" onClick={(e) => { e.stopPropagation(); setDeleteTarget(item) }} title="Delete">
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
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Leaf size={22} /> Homeopathy Medicines
          </h1>
          <p className="page-sub">{items.length} medicines in database</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={handleCloudPull}
            disabled={cloudPulling}
            title="Pull data from cloud database"
          >
            <CloudDownload size={15} />
            {cloudPulling ? 'Pulling...' : 'Cloud Pull'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={handleCloudPush}
            disabled={cloudPushing}
            title="Push local data to cloud database"
          >
            <CloudUpload size={15} />
            {cloudPushing ? 'Pushing...' : 'Cloud Push'}
          </button>
          <button className="btn btn-primary" onClick={openAdd}>
            <Plus size={16} /> Add Medicine
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-box">
          <Search size={16} className="muted" />
          <input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="search-box">
          <Search size={16} className="muted" />
          <input
            placeholder="Search by symptom..."
            value={symptomSearch}
            onChange={(e) => setSymptomSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {items.length === 0 && !loading ? (
          <Empty
            icon={<Leaf size={40} />}
            title="No homeopathy medicines found"
            description={search || symptomSearch ? 'Try different search terms' : 'Add your first homeopathy medicine to get started'}
            action={!search && !symptomSearch ? <button className="btn btn-primary" onClick={openAdd}><Plus size={14} />Add Medicine</button> : undefined}
          />
        ) : (
          <Table columns={cols} data={items} keyExtractor={item => item.id.toString()} loading={loading} />
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editItem ? 'Edit Homeopathy Medicine' : 'Add Homeopathy Medicine'}
        size="lg"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="form-label">Medicine Name *</label>
            <input
              className="form-input"
              value={formName}
              onChange={e => setFormName(e.target.value)}
              placeholder="e.g. Arnica Montana"
            />
          </div>
          <div>
            <label className="form-label">Symptoms * <span style={{ fontWeight: 400, color: 'var(--ink-muted)' }}>(comma-separated)</span></label>
            <textarea
              className="form-input"
              rows={3}
              value={formSymptoms}
              onChange={e => setFormSymptoms(e.target.value)}
              placeholder="e.g. bruises, muscle pain, swelling, trauma"
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="form-label">Potencies</label>
              <input
                className="form-input"
                value={formPotencies}
                onChange={e => setFormPotencies(e.target.value)}
                placeholder="e.g. 30C, 200C"
              />
            </div>
            <div>
              <label className="form-label">Category</label>
              <input
                className="form-input"
                value={formCategory}
                onChange={e => setFormCategory(e.target.value)}
                placeholder="e.g. Trauma, Fever"
              />
            </div>
          </div>
          <div>
            <label className="form-label">Dosage Notes</label>
            <textarea
              className="form-input"
              rows={2}
              value={formDosage}
              onChange={e => setFormDosage(e.target.value)}
              placeholder="e.g. Take 3 pellets 3 times daily"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
            <button className="btn btn-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : editItem ? 'Update' : 'Add Medicine'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <Confirm
        open={!!deleteTarget}
        title="Delete Medicine"
        message={`Remove "${deleteTarget?.name}" from homeopathy database? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
        danger
      />
    </div>
  )
}
