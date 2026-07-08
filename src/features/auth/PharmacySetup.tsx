import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pill, Building2, Phone, MapPin, Globe, CheckCircle2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { apiFetch } from '@/lib/api'
import Spinner from '@/components/Spinner'

const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'SGD']

export default function PharmacySetup() {
  const { user, profile } = useAuth()
  const { settings, reload } = useSettings()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    business_name: '',
    phone: '',
    address: '',
    currency: 'INR',
    tax_rate: '18',
  })


  function set(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.business_name.trim()) {
      setError('Pharmacy name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await apiFetch('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({
          business_name: form.business_name.trim(),
          currency: form.currency,
          tax_rate: Number(form.tax_rate) || 0,
          logo: null,
        }),
      })
      await reload()
      navigate('/app/subscription', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, position: 'relative' }}>
      <div style={{ position: 'absolute', top: -160, right: -160, width: 320, height: 320, borderRadius: '50%', background: 'rgba(11,110,79,0.04)', filter: 'blur(60px)' }} />
      <div style={{ position: 'absolute', bottom: -80, left: -160, width: 320, height: 320, borderRadius: '50%', background: 'rgba(11,110,79,0.04)', filter: 'blur(60px)' }} />

      <div style={{ width: '100%', maxWidth: 512, position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
          <div style={{ width: 40, height: 40, background: 'var(--brand)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(11,110,79,0.3)' }}>
            <Pill size={22} style={{ color: '#FFF' }} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>MedCount</span>
        </div>

        <div style={{ borderRadius: 16, background: 'var(--brand)', padding: 24, marginBottom: 24, color: '#FFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <CheckCircle2 size={22} />
            <span style={{ fontWeight: 600, fontSize: 18 }}>Account created successfully!</span>
          </div>
          <p style={{ opacity: 0.85, fontSize: 14 }}>
            Welcome{profile?.full_name ? `, ${profile.full_name}` : user?.displayName ? `, ${user.displayName}` : ''}! One last step — tell us about your pharmacy so we can set things up for you.
          </p>
        </div>

        <div className="panel" style={{ padding: 32 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>Set up your pharmacy</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>Fill in your pharmacy details to get started</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label className="label">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> Pharmacy name <span style={{ color: '#DC2626' }}>*</span></span>
              </label>
              <input
                type="text"
                required
                className="input"
                placeholder="e.g. City Medical Pharmacy"
                value={form.business_name}
                onChange={e => set('business_name', e.target.value)}
              />
            </div>

            <div>
              <label className="label">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Phone size={14} /> Phone number</span>
              </label>
              <input
                type="tel"
                className="input"
                placeholder="e.g. +91 98765 43210"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
              />
            </div>

            <div>
              <label className="label">
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><MapPin size={14} /> Address</span>
              </label>
              <textarea
                className="input"
                rows={2}
                placeholder="Street, City, State"
                value={form.address}
                onChange={e => set('address', e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <label className="label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Globe size={14} /> Currency</span>
                </label>
                <select
                  className="input"
                  value={form.currency}
                  onChange={e => set('currency', e.target.value)}
                >
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Tax rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  className="input"
                  placeholder="18"
                  value={form.tax_rate}
                  onChange={e => set('tax_rate', e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', fontSize: 14, color: '#DC2626' }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn"
              style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 16 }}
            >
              {saving ? <><Spinner size="sm" /> Saving...</> : 'Launch my pharmacy'}
            </button>

            <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>
              You can update all these details later from Settings.
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}
