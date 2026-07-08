import { useState } from 'react'
import { Navigate, Link, useSearchParams } from 'react-router-dom'
import { Pill, ArrowRight, Eye, EyeOff, Building2, UserCheck } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { apiFetch, setJwtToken, setJwtUser } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'

type Step = 'role' | 'owner-email' | 'employee-google'

export default function Register() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [searchParams] = useSearchParams()
  const googleEmail = searchParams.get('google_email') || ''
  const googleName = searchParams.get('google_name') || ''
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState<Step>(googleEmail ? 'owner-email' : 'role')
  const [fullName, setFullName] = useState(googleName)
  const [email, setEmail] = useState(googleEmail)
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [inviteCode, setInviteCode] = useState('')
  const [inviteLoading, setInviteLoading] = useState(false)
  const [inviteInfo, setInviteInfo] = useState<any>(null)

  if (user) return <Navigate to="/app" replace />

  async function handleOwnerRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast('Please enter email and password', 'error')
      return
    }
    if (password.length < 6) {
      toast('Password must be at least 6 characters', 'error')
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
        },
      })
      if (error) throw error

      if (data.session?.user) {
        const res = await apiFetch<{ token: string; user: any }>('/api/auth/sync', {
          method: 'POST',
          body: JSON.stringify({
            supabase_uid: data.session.user.id,
            email: data.session.user.email,
            full_name: fullName.trim(),
            role: 'owner',
          }),
        })
        setJwtToken(res.token)
        setJwtUser(res.user)
        window.location.href = '/setup'
      } else {
        toast('Check your email for a verification link!', 'info')
        setLoading(false)
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed'
      if (msg.includes('already exists') || msg.includes('already registered')) toast('An account with this email already exists', 'error')
      else toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleOwnerGoogle() {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/setup`,
        },
      })
      if (error) throw error
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Google sign-up failed', 'error')
      setLoading(false)
    }
  }

  async function handleValidateInvite() {
    if (!inviteCode.trim()) {
      toast('Please enter your invite code', 'error')
      return
    }
    setInviteLoading(true)
    try {
      const info = await apiFetch<any>(`/api/invites/validate/${inviteCode.trim()}`)
      setInviteInfo(info)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid invite code'
      toast(msg, 'error')
    } finally {
      setInviteLoading(false)
    }
  }

  async function handleEmployeeGoogle() {
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/app`,
        },
      })
      if (error) throw error

      if (data?.url) {
        window.location.href = data.url
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-up failed'
      toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 16, position: 'relative',
    }}>
      <div style={{ position: 'absolute', top: -160, right: -160, width: 320, height: 320, borderRadius: '50%', background: 'rgba(11,110,79,0.04)', filter: 'blur(60px)' }} />
      <div style={{ position: 'absolute', bottom: -80, left: -160, width: 320, height: 320, borderRadius: '50%', background: 'rgba(11,110,79,0.04)', filter: 'blur(60px)' }} />

      <div style={{ width: '100%', maxWidth: 448, position: 'relative', zIndex: 10 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 32, textDecoration: 'none' }}>
          <div style={{ width: 40, height: 40, background: 'var(--brand)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(11,110,79,0.3)' }}>
            <Pill size={24} style={{ color: '#FFF' }} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>MedCount</span>
        </Link>

        <div className="panel" style={{ padding: 32 }}>

          {/* STEP: ROLE SELECTION */}
          {step === 'role' && (
            <>
              <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--ink)' }}>Create your account</h1>
                <p style={{ color: 'var(--muted)', marginTop: 8 }}>How will you use MedCount?</p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <button
                  onClick={() => setStep('owner-email')}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: 20,
                    borderRadius: 16, border: '2px solid var(--border)', background: 'var(--surface)',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{ width: 52, height: 52, background: '#D1FAE5', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Building2 size={24} style={{ color: '#059669' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 15 }}>Owner / Pharmacy Manager</p>
                    <p style={{ color: 'var(--muted)', fontSize: 13 }}>I own or manage a pharmacy. I'll set up my business.</p>
                  </div>
                  <ArrowRight size={18} style={{ color: 'var(--border)' }} />
                </button>

                <button
                  onClick={() => setStep('employee-google')}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: 20,
                    borderRadius: 16, border: '2px solid var(--border)', background: 'var(--surface)',
                    cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{ width: 52, height: 52, background: '#E0E7FF', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <UserCheck size={24} style={{ color: 'var(--brand)' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'var(--ink)', fontWeight: 700, fontSize: 15 }}>Employee</p>
                    <p style={{ color: 'var(--muted)', fontSize: 13 }}>I've been invited by my pharmacy. I'll enter my invite code.</p>
                  </div>
                  <ArrowRight size={18} style={{ color: 'var(--border)' }} />
                </button>
              </div>
            </>
          )}

          {/* STEP: OWNER EMAIL/PASSWORD */}
          {step === 'owner-email' && (
            <>
              <div style={{ marginBottom: 24 }}>
                {!googleEmail && (
                  <button onClick={() => setStep('role')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand)', fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 12 }}>
                    &larr; Back
                  </button>
                )}
                <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)' }}>Create your account</h1>
                <p style={{ color: 'var(--muted)', marginTop: 6 }}>
                  {googleEmail
                    ? `No account found for ${googleEmail}. Complete your registration below.`
                    : 'Create your pharmacy account'}
                </p>
              </div>

              <form onSubmit={handleOwnerRegister} style={{ width: '100%', marginBottom: 16 }}>
                <div style={{ marginBottom: 12 }}>
                  <label className="label">Full Name</label>
                  <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="John Doe" className="input" autoComplete="name" />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label className="label">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@pharmacy.com" className="input" autoComplete="email" />
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label className="label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters"
                      className="input" style={{ paddingRight: 40 }} autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', padding: 4 }}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px 14px' }}>
                  {loading ? <Spinner size="sm" /> : 'Create Account'}
                </button>
              </form>

              <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>or</span>
                <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              </div>

              <button onClick={handleOwnerGoogle} disabled={loading} className="btn" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '12px 16px', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--border)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                {loading ? <Spinner size="sm" /> : 'Continue with Google'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--muted)', marginTop: 16 }}>
                Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--brand)', textDecoration: 'none' }}>Sign in</Link>
              </p>
            </>
          )}

          {/* STEP: EMPLOYEE - ENTER INVITE CODE */}
          {step === 'employee-google' && !inviteInfo && (
            <>
              <div style={{ marginBottom: 24 }}>
                <button onClick={() => setStep('role')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand)', fontSize: 13, fontWeight: 600, padding: 0, marginBottom: 12 }}>
                  &larr; Back
                </button>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)' }}>Employee Registration</h1>
                <p style={{ color: 'var(--muted)', marginTop: 6 }}>Enter the invite code from your pharmacy owner</p>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label className="label">Invite Code</label>
                <input
                  type="text" className="input" placeholder="Paste your invite code here"
                  value={inviteCode} onChange={e => setInviteCode(e.target.value)}
                />
              </div>

              <button onClick={handleValidateInvite} disabled={inviteLoading || !inviteCode.trim()} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px 14px', marginBottom: 16 }}>
                {inviteLoading ? <Spinner size="sm" /> : 'Verify Code'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--muted)' }}>
                Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--brand)', textDecoration: 'none' }}>Sign in</Link>
              </p>
            </>
          )}

          {/* STEP: EMPLOYEE - CONFIRM & SIGN UP WITH GOOGLE */}
          {step === 'employee-google' && inviteInfo && (
            <>
              <div style={{ marginBottom: 24 }}>
                <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink)' }}>Confirm & Join</h1>
                <p style={{ color: 'var(--muted)', marginTop: 6 }}>Sign up with Google to join this branch</p>
              </div>

              <div style={{ background: 'var(--brand-tint)', borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--ink)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Branch</span>
                    <span style={{ fontWeight: 600 }}>{inviteInfo.branch_name || 'Unknown'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--ink-muted)' }}>Invite for</span>
                    <span style={{ fontWeight: 600 }}>{inviteInfo.email}</span>
                  </div>
                  {inviteInfo.timing && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--ink-muted)' }}>Timing</span>
                      <span style={{ fontWeight: 600 }}>{inviteInfo.timing}</span>
                    </div>
                  )}
                </div>
              </div>

              <button onClick={handleEmployeeGoogle} disabled={loading} className="btn" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '12px 16px', background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--border)', marginBottom: 16 }}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                {loading ? <Spinner size="sm" /> : 'Sign up with Google & Join'}
              </button>

              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
                Employees must use Google authentication. No email/password login.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
