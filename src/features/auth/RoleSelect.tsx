import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pill, Building2, UserCheck, ArrowRight, Mail } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { apiFetch } from '@/lib/api'
import Spinner from '@/components/Spinner'

export default function RoleSelect() {
  const { user, profile, reloadProfile } = useAuth()
  const { settings } = useSettings()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<'owner' | 'employee' | null>(null)
  const [inviteToken, setInviteToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (settings === null) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size="lg" />
      </div>
    )
  }

  async function handleOwner() {
    setLoading(true)
    setError('')
    try {
      await apiFetch(`/api/profiles/${user?.uid}`, {
        method: 'PUT',
        body: JSON.stringify({ role: 'owner' }),
      })
      await reloadProfile()
      navigate('/setup', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Failed to set role')
      setLoading(false)
    }
  }

  async function handleEmployee() {
    if (!inviteToken.trim()) {
      setError('Please enter your invite code')
      return
    }
    setLoading(true)
    setError('')
    try {
      await apiFetch(`/api/invites/validate/${inviteToken.trim()}`, {})
      await apiFetch(`/api/invites/accept/${inviteToken.trim()}`, {
        method: 'POST',
        body: JSON.stringify({ supabase_uid: user?.id }),
      })
      await reloadProfile()
      navigate('/app', { replace: true })
    } catch (err: any) {
      setError(err.message || 'Invalid invite code')
      setLoading(false)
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
            <Pill size={22} />
            <span style={{ fontWeight: 600, fontSize: 18 }}>Welcome to MedCount!</span>
          </div>
          <p style={{ opacity: 0.85, fontSize: 14 }}>
            {user?.displayName ? `Hi ${user.displayName}, ` : ''}Tell us how you'll use MedCount so we can set things up for you.
          </p>
        </div>

        <div className="panel" style={{ padding: 32 }}>
          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>I am an...</h1>
            <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 4 }}>Select your role to continue</p>
          </div>

          {!selected && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <button
                onClick={() => setSelected('owner')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 20,
                  borderRadius: 16,
                  border: '2px solid var(--border)',
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ width: 56, height: 56, background: '#D1FAE5', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Building2 size={26} style={{ color: '#059669' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 16 }}>Owner / Pharmacy Manager</p>
                  <p style={{ color: 'var(--muted)', fontSize: 13 }}>I own or manage a pharmacy. I'll set up my business and invite my team.</p>
                </div>
                <ArrowRight size={20} style={{ color: 'var(--border)' }} />
              </button>

              <button
                onClick={() => setSelected('employee')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: 20,
                  borderRadius: 16,
                  border: '2px solid var(--border)',
                  background: 'var(--surface)',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <div style={{ width: 56, height: 56, background: '#E0E7FF', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <UserCheck size={26} style={{ color: 'var(--brand)' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 16 }}>Employee</p>
                  <p style={{ color: 'var(--muted)', fontSize: 13 }}>I've been invited by my pharmacy owner. I'll enter my invite code to join.</p>
                </div>
                <ArrowRight size={20} style={{ color: 'var(--border)' }} />
              </button>
            </div>
          )}

          {selected === 'owner' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 12, padding: 16 }}>
                <p style={{ color: '#065F46', fontSize: 14 }}>
                  You'll set up your pharmacy name, create your first branch, and then you can invite employees to join your team.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={() => setSelected(null)} className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--ink)' }}>
                  Back
                </button>
                <button onClick={handleOwner} disabled={loading} className="btn" style={{ flex: 1, justifyContent: 'center' }}>
                  {loading ? 'Setting up...' : 'Continue as Owner'}
                </button>
              </div>
            </div>
          )}

          {selected === 'employee' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Mail size={14} /> Invite Code</span>
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Paste your invite code here"
                  value={inviteToken}
                  onChange={e => setInviteToken(e.target.value)}
                />
                <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
                  Ask your pharmacy owner for your invite code. It's a long string of letters and numbers.
                </p>
              </div>

              {error && (
                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', fontSize: 14, color: '#DC2626' }}>
                  {error}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12 }}>
                <button onClick={() => { setSelected(null); setError('') }} className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--ink)' }}>
                  Back
                </button>
                <button onClick={handleEmployee} disabled={loading || !inviteToken.trim()} className="btn" style={{ flex: 1, justifyContent: 'center' }}>
                  {loading ? 'Joining...' : 'Join Branch'}
                </button>
              </div>
            </div>
          )}

          {error && selected && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 16px', fontSize: 14, color: '#DC2626', marginTop: 16 }}>
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
