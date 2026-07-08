import { useEffect, useState } from 'react'
import { Settings as SettingsIcon, Save, Upload, Sun, Moon, Receipt, Eye, EyeOff, Pill } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useToast } from '@/components/Toast'
import { useSettings } from '@/context/SettingsContext'
import { useTheme } from '@/context/ThemeContext'
import Spinner from '@/components/Spinner'
import { apiFetch } from '@/lib/api'
import { ReceiptSettings, ReceiptTemplate, ReceiptElementToggles, DEFAULT_RECEIPT_SETTINGS } from '@/types'

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD', 'MYR']
const ROLES = ['superadmin', 'admin', 'pharmacist', 'accountant', 'staff']

const TEMPLATES: { id: ReceiptTemplate; label: string; group: string; desc: string }[] = [
  { id: 'thermal-classic', label: 'Classic', group: 'Thermal', desc: 'Simple centered text, dashed dividers' },
  { id: 'thermal-modern', label: 'Modern', group: 'Thermal', desc: 'Clean layout with bordered items' },
  { id: 'a4-classic', label: 'Classic', group: 'A4', desc: 'Full-width landscape, clean table' },
  { id: 'a4-modern', label: 'Modern', group: 'A4', desc: 'Styled header, structured layout' },
]

const ELEMENT_LABELS: { key: keyof ReceiptElementToggles; label: string }[] = [
  { key: 'showLogo', label: 'Business Logo' },
  { key: 'showBusinessName', label: 'Business Name' },
  { key: 'showAddress', label: 'Address / Phone' },
  { key: 'showInvoiceDate', label: 'Invoice Date' },
  { key: 'showInvoiceNumber', label: 'Invoice Number' },
  { key: 'showCustomerInfo', label: 'Customer Info' },
  { key: 'showItemTable', label: 'Item Table' },
  { key: 'showDiscount', label: 'Discount' },
  { key: 'showTax', label: 'Tax (GST)' },
  { key: 'showThankYou', label: 'Thank You Message' },
]

interface Profile { id: string; full_name: string | null; email: string | null; role: string; created_at: string }

export default function Settings() {
  const { toast } = useToast()
  const { settings, reload } = useSettings()
  const { theme, set: setTheme } = useTheme()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [tab, setTab] = useState<'general' | 'users' | 'categories' | 'appearance' | 'receipt'>('general')
  const [form, setForm] = useState({
    business_name: '',
    currency: 'INR',
    tax_rate: 0,
    logo: '',
    phone: '',
    address: '',
  })
  const [receiptForm, setReceiptForm] = useState<ReceiptSettings>(DEFAULT_RECEIPT_SETTINGS)
  const [users, setUsers] = useState<Profile[]>([])
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([])
  const [newCat, setNewCat] = useState('')

  useEffect(() => {
    if (settings) {
      setForm({
        business_name: settings.business_name ?? '',
        currency: settings.currency ?? 'INR',
        tax_rate: settings.tax_rate ?? 0,
        logo: settings.logo ?? '',
        phone: settings.phone ?? '',
        address: settings.address ?? '',
      })
      if (settings.receipt_settings) {
        setReceiptForm({
          ...DEFAULT_RECEIPT_SETTINGS,
          ...settings.receipt_settings,
          elements: { ...DEFAULT_RECEIPT_SETTINGS.elements, ...(settings.receipt_settings.elements ?? {}) },
        })
      }
    }
  }, [settings])

  useEffect(() => {
    apiFetch<{ data: { id: string; full_name: string | null; email: string | null; role: string }[] }>('/api/profiles')
      .then(res => setUsers(res.data ?? []))
      .catch(console.error)
      apiFetch<{ id: string; name: string }[]>('/api/categories')
      .then(res => setCategories(res.data ?? []))
  }, [])

  async function persistSettings() {
    setSaving(true)
    const payload = {
      business_name: form.business_name,
      currency: form.currency,
      tax_rate: Number(form.tax_rate),
      logo: form.logo || null,
      phone: form.phone || null,
      address: form.address || null,
      receipt_settings: receiptForm,
    }
    try {
      if (settings?.id) {
        await apiFetch(`/api/settings/${settings.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        await apiFetch('/api/settings', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }
      setSaving(false)
      toast('Settings saved')
      reload()
    } catch (err: unknown) {
      setSaving(false)
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    }
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault()
    await persistSettings()
  }

  async function uploadLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    const ext = file.name.split('.').pop()
    const path = `logos/logo-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from('pharma-assets').upload(path, file, { upsert: true })
    if (error) { toast(error.message, 'error'); setUploading(false); return }
    const { data } = supabase.storage.from('pharma-assets').getPublicUrl(path)
    setForm(f => ({ ...f, logo: data.publicUrl }))
    setUploading(false)
    toast('Logo uploaded')
  }

  async function updateUserRole(userId: string, role: string) {
    try {
      await apiFetch(`/api/profiles/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ role }),
      })
      toast('Role updated')
      setUsers(u => u.map(x => x.id === userId ? { ...x, role } : x))
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Update failed', 'error')
    }
  }

  async function addCategory() {
    if (!newCat.trim()) return
    try {
      await apiFetch('/api/categories', {
        method: 'POST',
        body: JSON.stringify({ name: newCat.trim() }),
      })
      toast('Category added')
      setNewCat('')
      const res = await apiFetch<{ data: { id: string; name: string }[] }>('/api/categories')
      setCategories(res.data ?? [])
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Add failed', 'error')
    }
  }

  async function deleteCategory(id: string) {
    try {
      await apiFetch(`/api/categories/${id}`, { method: 'DELETE' })
      setCategories(c => c.filter(x => x.id !== id))
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  const themeOptions = [
    { value: 'dark' as const, label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
    { value: 'light' as const, label: 'Light', icon: Sun, desc: 'Bright and clean' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Manage your pharmacy configuration</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, flexWrap: 'wrap' }}>
        {(['general', 'receipt', 'users', 'categories', 'appearance'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="btn"
            style={{
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 9,
              background: tab === t ? 'var(--brand)' : 'transparent',
              color: tab === t ? 'white' : 'var(--ink-muted)',
              border: tab === t ? '1px solid var(--brand)' : '1px solid transparent',
              cursor: 'pointer',
            }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <div className="panel" style={{ padding: 24, maxWidth: 640 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <SettingsIcon size={16} className="muted" />
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>Business Settings</h3>
          </div>

          <form onSubmit={saveSettings}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Logo */}
              <div>
                <label className="label">Business Logo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  {form.logo && (
                    <img src={form.logo} alt="logo" style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 9, border: '1px solid var(--border)' }} />
                  )}
                  <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                    {uploading ? <Spinner size="sm" /> : <><Upload size={14} />Upload Logo</>}
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={uploadLogo} />
                  </label>
                </div>
              </div>

              <div>
                <label className="label">Business Name</label>
                <input className="input" value={form.business_name}
                  onChange={e => setForm(f => ({ ...f, business_name: e.target.value }))}
                  placeholder="My Pharmacy" />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label className="label">Currency</label>
                  <select className="input" value={form.currency}
                    onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                    {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Default Tax Rate (%)</label>
                  <input type="number" min="0" max="100" step="0.1" className="input"
                    value={form.tax_rate}
                    onChange={e => setForm(f => ({ ...f, tax_rate: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? <Spinner size="sm" /> : <><Save size={15} />Save Settings</>}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {tab === 'receipt' && (
        <div className="panel" style={{ padding: 24, maxWidth: 720 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Receipt size={16} className="muted" />
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>Receipt Template</h3>
          </div>

          {/* Template Selector */}
          <div style={{ marginBottom: 28 }}>
            {['Thermal', 'A4'].map(group => (
              <div key={group} style={{ marginBottom: 16 }}>
                <label className="label" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, display: 'block' }}>
                  {group} Paper
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {TEMPLATES.filter(t => t.group === group).map(tmpl => {
                    const isActive = receiptForm.template === tmpl.id
                    return (
                      <button
                        key={tmpl.id}
                        onClick={() => setReceiptForm(f => ({ ...f, template: tmpl.id }))}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 10,
                          border: `2px solid ${isActive ? 'var(--brand)' : 'var(--border)'}`,
                          background: isActive ? 'var(--brand-tint)' : 'var(--surface)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all .15s',
                        }}
                      >
                        <div style={{ fontWeight: 600, fontSize: 13, color: isActive ? 'var(--brand)' : 'var(--ink)', marginBottom: 3 }}>
                          {tmpl.label}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{tmpl.desc}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Element Toggles */}
          <div style={{ marginBottom: 28 }}>
            <label className="label" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10, display: 'block' }}>
              Show / Hide Elements
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {ELEMENT_LABELS.map(el => {
                const enabled = receiptForm.elements[el.key]
                return (
                  <div
                    key={el.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--bg)',
                    }}
                  >
                    <span style={{ fontSize: 13, color: 'var(--ink)' }}>{el.label}</span>
                    <button
                      onClick={() => setReceiptForm(f => ({
                        ...f,
                        elements: { ...f.elements, [el.key]: !f.elements[el.key] },
                      }))}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 12,
                        fontWeight: 600,
                        background: enabled ? 'var(--brand)' : 'var(--border)',
                        color: enabled ? 'white' : 'var(--ink-muted)',
                        transition: 'all .15s',
                      }}
                    >
                      {enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                      {enabled ? 'On' : 'Off'}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Thank You Message */}
          <div style={{ marginBottom: 20 }}>
            <label className="label" style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, display: 'block' }}>
              Thank You Message
            </label>
            <textarea
              className="input"
              rows={2}
              style={{ resize: 'vertical' }}
              value={receiptForm.thankYouMessage}
              onChange={e => setReceiptForm(f => ({ ...f, thankYouMessage: e.target.value }))}
              placeholder="Thank you for your business!"
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={persistSettings} className="btn btn-primary" disabled={saving}>
              {saving ? <Spinner size="sm" /> : <><Save size={15} />Save Receipt Settings</>}
            </button>
          </div>
        </div>
      )}

      {tab === 'appearance' && (
        <div style={{ maxWidth: 640 }}>
          <div className="panel" style={{ padding: 24, marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              {theme === 'dark' ? <Moon size={16} className="muted" /> : <Sun size={16} className="muted" />}
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>Appearance</h3>
            </div>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 20 }}>Choose your preferred theme for the application.</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {/* Light Theme Card */}
              <button
                onClick={() => setTheme('light')}
                style={{
                  padding: 0,
                  borderRadius: 16,
                  border: `2.5px solid ${theme === 'light' ? 'var(--brand)' : 'var(--border)'}`,
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all .2s ease',
                  overflow: 'hidden',
                  boxShadow: theme === 'light' ? '0 0 0 4px var(--brand-tint), var(--shadow-md)' : 'var(--shadow-sm)',
                  transform: theme === 'light' ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {/* Mini preview */}
                <div style={{
                  height: 120,
                  background: '#F6F9F7',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  borderBottom: '1px solid #E1E8E4',
                }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: '#0B6E4F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pill size={12} color="white" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 6, width: 60, borderRadius: 3, background: '#10241F', marginBottom: 3 }} />
                      <div style={{ height: 4, width: 40, borderRadius: 2, background: '#5C6E68' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#0B6E4F' }} />
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#FFFFFF', border: '1px solid #E1E8E4' }} />
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#FFFFFF', border: '1px solid #E1E8E4' }} />
                  </div>
                  <div style={{ flex: 1, borderRadius: 8, background: '#FFFFFF', border: '1px solid #E1E8E4', padding: 6 }}>
                    <div style={{ height: 4, width: '70%', borderRadius: 2, background: '#E1E8E4', marginBottom: 4 }} />
                    <div style={{ height: 4, width: '50%', borderRadius: 2, background: '#E1E8E4' }} />
                  </div>
                </div>
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Sun size={18} style={{ color: theme === 'light' ? 'var(--brand)' : '#C77D0A' }} />
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>Light</span>
                    {theme === 'light' && (
                      <div style={{
                        marginLeft: 'auto',
                        width: 20, height: 20, borderRadius: '50%',
                        background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--ink-muted)', margin: 0, lineHeight: 1.4 }}>Bright and clean. Best for daytime use.</p>
                </div>
              </button>

              {/* Dark Theme Card */}
              <button
                onClick={() => setTheme('dark')}
                style={{
                  padding: 0,
                  borderRadius: 16,
                  border: `2.5px solid ${theme === 'dark' ? 'var(--brand)' : 'var(--border)'}`,
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all .2s ease',
                  overflow: 'hidden',
                  boxShadow: theme === 'dark' ? '0 0 0 4px var(--brand-tint), var(--shadow-md)' : 'var(--shadow-sm)',
                  transform: theme === 'dark' ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                {/* Mini preview */}
                <div style={{
                  height: 120,
                  background: '#0C1117',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  borderBottom: '1px solid #253038',
                }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                    <div style={{ width: 24, height: 24, borderRadius: 6, background: '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Pill size={12} color="white" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ height: 6, width: 60, borderRadius: 3, background: '#E8ECEF', marginBottom: 3 }} />
                      <div style={{ height: 4, width: 40, borderRadius: 2, background: '#8A9AA4' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#10B981' }} />
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#1A232C', border: '1px solid #253038' }} />
                    <div style={{ flex: 1, height: 28, borderRadius: 6, background: '#1A232C', border: '1px solid #253038' }} />
                  </div>
                  <div style={{ flex: 1, borderRadius: 8, background: '#161D24', border: '1px solid #253038', padding: 6 }}>
                    <div style={{ height: 4, width: '70%', borderRadius: 2, background: '#253038', marginBottom: 4 }} />
                    <div style={{ height: 4, width: '50%', borderRadius: 2, background: '#253038' }} />
                  </div>
                </div>
                <div style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Moon size={18} style={{ color: theme === 'dark' ? 'var(--brand)' : '#8A9AA4' }} />
                    <span style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>Dark</span>
                    {theme === 'dark' && (
                      <div style={{
                        marginLeft: 'auto',
                        width: 20, height: 20, borderRadius: '50%',
                        background: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                      </div>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--ink-muted)', margin: 0, lineHeight: 1.4 }}>Easy on the eyes. Reduces strain in low light.</p>
                </div>
              </button>
            </div>
          </div>

          {/* Current theme info */}
          <div className="panel" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--brand-tint)', color: 'var(--brand)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
                {theme === 'dark' ? 'Dark theme active' : 'Light theme active'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                You can also toggle themes from the <span style={{ fontWeight: 500 }}>header</span> button.
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden', maxWidth: 800 }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>User Roles & Access</h3>
          </div>
          <div>
            {users.map(u => (
              <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'var(--brand-tint)', color: 'var(--brand)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  fontWeight: 700, fontSize: 13,
                }}>
                  {(u.full_name || u.email || 'U')[0].toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{u.full_name ?? 'Unnamed'}</div>
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{u.email}</div>
                </div>
                <select
                  className="input"
                  style={{ width: 144, padding: '6px 10px', fontSize: 12 }}
                  value={u.role}
                  onChange={e => updateUserRole(u.id, e.target.value)}
                >
                  {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
            ))}
            {users.length === 0 && (
              <p style={{ textAlign: 'center', padding: '32px 0', color: 'var(--ink-muted)', fontSize: 13 }}>No users found</p>
            )}
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden', maxWidth: 500 }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>Medicine Categories</h3>
          </div>
          <div style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input className="input" style={{ flex: 1 }} value={newCat} onChange={e => setNewCat(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCategory())}
                placeholder="New category name..." />
              <button className="btn btn-primary" onClick={addCategory}>Add</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {categories.map(c => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: 9, transition: 'background .12s' }}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                  <span style={{ fontSize: 13, color: 'var(--ink)' }}>{c.name}</span>
                  <button onClick={() => deleteCategory(c.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 14 }}>x</button>
                </div>
              ))}
              {categories.length === 0 && <p style={{ color: 'var(--ink-muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>No categories yet</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
