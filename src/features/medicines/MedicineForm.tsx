import { useState, useRef, useEffect, useCallback } from 'react'
import { Plus, Trash2, AlertCircle } from 'lucide-react'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'
import { apiFetch } from '@/lib/api'
import type { Supplier } from '@/types'

interface CatalogItem {
  id: number
  medicine_name: string
  manufacturer_name: string | null
  mrp: number | null
  composition_1: string | null
  composition_2: string | null
}

interface BatchEntry {
  batch_no: string
  barcode: string
  hsn_code: string
  purchase_price: string
  selling_price: string
  mrp: string
  quantity: string
  expiry_date: string
}

interface Props {
  onDone: () => void
}

const emptyBatch = (): BatchEntry => ({
  batch_no: '',
  barcode: '',
  hsn_code: '',
  purchase_price: '',
  selling_price: '',
  mrp: '',
  quantity: '',
  expiry_date: '',
})

export default function MedicineForm({ onDone }: Props) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [catalogResults, setCatalogResults] = useState<CatalogItem[]>([])
  const [searching, setSearching] = useState(false)
  const [searchError, setSearchError] = useState('')
  const [showDropdown, setShowDropdown] = useState(false)
  const [selectedCatalog, setSelectedCatalog] = useState<CatalogItem | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchTimeout = useRef<ReturnType<typeof setTimeout>>()

  const [batches, setBatches] = useState<BatchEntry[]>([emptyBatch()])

  // New medicine form state
  const [showNewMedicine, setShowNewMedicine] = useState(false)
  const [newMedForm, setNewMedForm] = useState({
    medicine_name: '',
    manufacturer_name: '',
    composition_1: '',
    composition_2: '',
    mrp: '',
  })
  const [savingMedicine, setSavingMedicine] = useState(false)

  // Supplier state
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [supplierId, setSupplierId] = useState('')
  const [showNewSupplier, setShowNewSupplier] = useState(false)
  const [newSuppForm, setNewSuppForm] = useState({ company_name: '', contact_person: '', phone: '' })
  const [savingSupplier, setSavingSupplier] = useState(false)

  useEffect(() => {
    apiFetch<{ data: Supplier[] }>('/api/suppliers')
      .then(res => setSuppliers(res.data ?? []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const searchCatalog = useCallback(async (q: string) => {
    if (q.length < 2) {
      setCatalogResults([])
      setShowDropdown(false)
      setSearchError('')
      return
    }
    setSearching(true)
    setSearchError('')
    try {
      const data = await apiFetch(`/api/catalog/search?q=${encodeURIComponent(q)}`)
      const rows = Array.isArray(data) ? data : (data?.data ?? [])
      setCatalogResults(rows)
      setShowDropdown(true)
      if (rows.length === 0) {
        setSearchError('No medicines found')
      }
    } catch (err) {
      setSearchError('Search failed - is the server running?')
      setCatalogResults([])
      setShowDropdown(true)
    } finally {
      setSearching(false)
    }
  }, [])

  function handleSearchChange(value: string) {
    setSearchQuery(value)
    setSelectedCatalog(null)
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => searchCatalog(value), 300)
  }

  function selectCatalogItem(item: CatalogItem) {
    setSelectedCatalog(item)
    setSearchQuery(item.medicine_name)
    setShowDropdown(false)
    setSearchError('')
    setShowNewMedicine(false)
    setBatches([{
      batch_no: '',
      barcode: '',
      hsn_code: '',
      purchase_price: '',
      selling_price: item.mrp != null ? String(item.mrp) : '',
      mrp: item.mrp != null ? String(item.mrp) : '',
      quantity: '',
      expiry_date: '',
    }])
  }

  function openNewMedicineForm() {
    setShowNewMedicine(true)
    setNewMedForm({
      medicine_name: searchQuery,
      manufacturer_name: '',
      composition_1: '',
      composition_2: '',
      mrp: '',
    })
  }

  async function createNewMedicine() {
    if (!newMedForm.medicine_name.trim()) {
      toast('Medicine name is required', 'error')
      return
    }
    setSavingMedicine(true)
    try {
      const created = await apiFetch<CatalogItem>('/api/catalog', {
        method: 'POST',
        body: JSON.stringify({
          medicine_name: newMedForm.medicine_name.trim(),
          manufacturer_name: newMedForm.manufacturer_name.trim() || null,
          composition_1: newMedForm.composition_1.trim() || null,
          composition_2: newMedForm.composition_2.trim() || null,
          mrp: newMedForm.mrp ? Number(newMedForm.mrp) : null,
        }),
      })
      selectCatalogItem(created)
      setShowNewMedicine(false)
      toast('Medicine added to catalog')
    } catch (err: any) {
      toast(err?.message ?? 'Failed to create medicine', 'error')
    } finally {
      setSavingMedicine(false)
    }
  }

  function updateBatch(index: number, field: keyof BatchEntry, value: string) {
    setBatches(prev => prev.map((b, i) => i === index ? { ...b, [field]: value } : b))
  }

  function addBatch() {
    const last = batches[batches.length - 1]
    setBatches(prev => [...prev, {
      batch_no: '',
      barcode: '',
      hsn_code: last?.hsn_code || '',
      purchase_price: last?.purchase_price || '',
      selling_price: last?.selling_price || '',
      mrp: last?.mrp || '',
      quantity: '',
      expiry_date: '',
    }])
  }

  function removeBatch(index: number) {
    if (batches.length <= 1) return
    setBatches(prev => prev.filter((_, i) => i !== index))
  }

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
      setSuppliers(prev => [...prev, res])
      setSupplierId(String(res.id))
      setShowNewSupplier(false)
      setNewSuppForm({ company_name: '', contact_person: '', phone: '' })
      toast('Supplier created')
    } catch (err: any) {
      toast(err?.message ?? 'Failed to create supplier', 'error')
    } finally {
      setSavingSupplier(false)
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedCatalog) {
      toast('Please select a medicine from the catalog', 'error')
      return
    }

    const validBatches = batches.filter(b => b.quantity && Number(b.quantity) > 0)
    if (validBatches.length === 0) {
      toast('Please enter at least one batch with quantity', 'error')
      return
    }

    setSaving(true)
    try {
      const payload = {
        catalog_id: selectedCatalog.id,
        medicine_name: selectedCatalog.medicine_name,
        manufacturer_name: selectedCatalog.manufacturer_name,
        hsn_code: validBatches[0].hsn_code || null,
        barcode: validBatches[0].barcode || null,
        supplier_id: supplierId || null,
        batches: validBatches.map(b => ({
          batch_no: b.batch_no || null,
          barcode: b.barcode || null,
          hsn_code: b.hsn_code || null,
          purchase_price: b.purchase_price ? Number(b.purchase_price) : null,
          selling_price: b.selling_price ? Number(b.selling_price) : null,
          mrp: b.mrp ? Number(b.mrp) : null,
          quantity: Number(b.quantity) || 0,
          expiry_date: b.expiry_date || null,
        })),
      }

      await apiFetch('/api/inventory/batch', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      toast(`${validBatches.length} batch${validBatches.length > 1 ? 'es' : ''} added to inventory`)
      onDone()
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      {/* Catalog Search */}
      <div className="relative" ref={dropdownRef}>
        <label className="label">Search Medicine Catalog *</label>
        <div className="relative">
          <input
            className="input pr-8"
            value={searchQuery}
            onChange={e => handleSearchChange(e.target.value)}
            onFocus={() => catalogResults.length > 0 && setShowDropdown(true)}
            placeholder="Type medicine name to search catalog..."
            required
          />
          {searching && (
            <div className="absolute right-2 top-1/2 -translate-y-1/2">
              <Spinner size="sm" />
            </div>
          )}
        </div>
        {showDropdown && catalogResults.length > 0 && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {catalogResults.map(item => (
              <button
                key={item.id}
                type="button"
                className="w-full text-left px-4 py-2 hover:bg-emerald-50 transition-colors border-b border-slate-50 last:border-0"
                onClick={() => selectCatalogItem(item)}
              >
                <div className="font-medium text-slate-800 text-sm">{item.medicine_name}</div>
                <div className="text-xs text-slate-500 flex gap-3">
                  {item.manufacturer_name && <span>{item.manufacturer_name}</span>}
                  {item.mrp != null && <span>MRP: ₹{item.mrp}</span>}
                  {item.composition_1 && <span>{item.composition_1}</span>}
                </div>
              </button>
            ))}
          </div>
        )}
        {showDropdown && catalogResults.length === 0 && !searching && !showNewMedicine && (
          <div className="absolute z-50 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg px-4 py-3">
            <div className="text-sm text-red-500 mb-2">{searchError || 'No medicines found'}</div>
            <button
              type="button"
              onClick={openNewMedicineForm}
              className="text-xs font-semibold flex items-center gap-1"
              style={{ color: 'var(--brand)', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
            >
              <Plus size={12} /> Add "{searchQuery}" as new medicine
            </button>
          </div>
        )}
      </div>

      {/* New Medicine Form */}
      {showNewMedicine && (
        <div style={{ border: '1px solid var(--brand)', borderRadius: 12, background: 'var(--brand-tint)', padding: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--brand)' }}>Add New Medicine to Catalog</h3>
            <button type="button" onClick={() => setShowNewMedicine(false)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 14 }}>x</button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="label">Medicine Name *</label>
              <input className="input" value={newMedForm.medicine_name}
                onChange={e => setNewMedForm(f => ({ ...f, medicine_name: e.target.value }))}
                placeholder="e.g. Paracetamol 500mg" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Manufacturer</label>
                <input className="input" value={newMedForm.manufacturer_name}
                  onChange={e => setNewMedForm(f => ({ ...f, manufacturer_name: e.target.value }))}
                  placeholder="e.g. Cipla" />
              </div>
              <div>
                <label className="label">MRP (₹)</label>
                <input type="number" min="0" step="0.01" className="input" value={newMedForm.mrp}
                  onChange={e => setNewMedForm(f => ({ ...f, mrp: e.target.value }))}
                  placeholder="0.00" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Composition 1</label>
                <input className="input" value={newMedForm.composition_1}
                  onChange={e => setNewMedForm(f => ({ ...f, composition_1: e.target.value }))}
                  placeholder="e.g. Paracetamol" />
              </div>
              <div>
                <label className="label">Composition 2</label>
                <input className="input" value={newMedForm.composition_2}
                  onChange={e => setNewMedForm(f => ({ ...f, composition_2: e.target.value }))}
                  placeholder="e.g. (optional)" />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => setShowNewMedicine(false)} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
              <button type="button" onClick={createNewMedicine} disabled={savingMedicine || !newMedForm.medicine_name.trim()}
                className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                {savingMedicine ? <Spinner size="sm" /> : 'Create & Select'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Medicine Info */}
      {selectedCatalog && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 12, padding: 12 }}>
          <div className="text-sm font-medium" style={{ color: '#065F46' }}>{selectedCatalog.medicine_name}</div>
          <div className="text-xs flex gap-3 mt-1" style={{ color: '#059669' }}>
            {selectedCatalog.manufacturer_name && <span>Manufacturer: {selectedCatalog.manufacturer_name}</span>}
            {selectedCatalog.composition_1 && <span>Composition: {selectedCatalog.composition_1}</span>}
          </div>
        </div>
      )}

      {/* Supplier Selection */}
      {selectedCatalog && (
        <div>
          <label className="label">Supplier</label>
          {!showNewSupplier ? (
            <>
              <select className="input" value={supplierId} onChange={e => setSupplierId(e.target.value)}>
                <option value="">-- No Supplier --</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.company_name || s.name}</option>)}
              </select>
              <button type="button" onClick={() => setShowNewSupplier(true)}
                style={{ fontSize: 12, color: 'var(--brand)', marginTop: 6, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Plus size={12} /> Add new supplier
              </button>
            </>
          ) : (
            <div style={{ border: '1px solid var(--brand)', borderRadius: 9, background: 'var(--brand-tint)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand)' }}>New Supplier</span>
                <button type="button" onClick={() => setShowNewSupplier(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 14 }}>x</button>
              </div>
              <input required className="input" placeholder="Company name *" value={newSuppForm.company_name}
                onChange={e => setNewSuppForm(f => ({ ...f, company_name: e.target.value }))} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input className="input" placeholder="Contact person" value={newSuppForm.contact_person}
                  onChange={e => setNewSuppForm(f => ({ ...f, contact_person: e.target.value }))} />
                <input className="input" placeholder="Phone" value={newSuppForm.phone}
                  onChange={e => setNewSuppForm(f => ({ ...f, phone: e.target.value }))} />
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
      )}

      {/* Batch Entries */}
      {selectedCatalog && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              Batch Entries ({batches.length})
            </h3>
            <button
              type="button"
              onClick={addBatch}
              className="text-xs font-semibold"
              style={{ color: 'var(--brand)' }}
            >
              <Plus size={12} /> Add Another Batch
            </button>
          </div>

          {batches.map((batch, idx) => (
            <div key={idx} className="border rounded-xl p-4 space-y-3 relative" style={{ borderColor: 'var(--border)' }}>
              {batches.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeBatch(idx)}
                  className="absolute top-3 right-3 transition-colors"
                  style={{ color: 'var(--muted)' }}
                  title="Remove batch"
                >
                  <Trash2 size={14} />
                </button>
              )}

              <div className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--muted)' }}>
                Batch {idx + 1}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Batch Number</label>
                  <input className="input" value={batch.batch_no} onChange={e => updateBatch(idx, 'batch_no', e.target.value)} placeholder="BATCH001" />
                </div>
                <div>
                  <label className="label">Barcode</label>
                  <input className="input" value={batch.barcode} onChange={e => updateBatch(idx, 'barcode', e.target.value)} placeholder="8901234567890" />
                </div>
                <div>
                  <label className="label">HSN Code</label>
                  <input className="input" value={batch.hsn_code} onChange={e => updateBatch(idx, 'hsn_code', e.target.value)} placeholder="3004" />
                </div>
                <div>
                  <label className="label">Expiry Date</label>
                  <input type="date" className="input" value={batch.expiry_date} onChange={e => updateBatch(idx, 'expiry_date', e.target.value)} />
                </div>
                <div>
                  <label className="label">MRP (₹)</label>
                  <input type="number" min="0" step="0.01" className="input" value={batch.mrp} onChange={e => updateBatch(idx, 'mrp', e.target.value)} />
                </div>
                <div>
                  <label className="label">Purchase Price (₹)</label>
                  <input type="number" min="0" step="0.01" className="input" value={batch.purchase_price} onChange={e => updateBatch(idx, 'purchase_price', e.target.value)} />
                </div>
                <div>
                  <label className="label">Selling Price (₹)</label>
                  <input type="number" min="0" step="0.01" className="input" value={batch.selling_price} onChange={e => updateBatch(idx, 'selling_price', e.target.value)} />
                </div>
                <div>
                  <label className="label">Stock Quantity *</label>
                  <input type="number" min="0" className="input" value={batch.quantity} onChange={e => updateBatch(idx, 'quantity', e.target.value)} required />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button type="submit" className="btn" disabled={saving || !selectedCatalog}>
          {saving ? <Spinner size="sm" /> : `Add ${batches.length > 1 ? batches.length + ' ' : ''}to Inventory`}
        </button>
      </div>
    </form>
  )
}
