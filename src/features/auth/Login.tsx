import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { Pill, Eye, EyeOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { apiFetch, setJwtToken, setJwtUser } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/Toast'
import Spinner from '@/components/Spinner'

export default function Login() {
  const { user, profile, loading: authLoading } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  if (authLoading) {
    return (
      <div className="login-screen">
        <Spinner size="lg" />
      </div>
    )
  }

  if (user && profile) {
    return <Navigate to="/app" replace />
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password.trim()) {
      toast('Please enter email and password', 'error')
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) throw error

      if (data.session?.user) {
        const res = await apiFetch<{ token: string; user: any }>('/api/auth/sync', {
          method: 'POST',
          body: JSON.stringify({
            supabase_uid: data.session.user.id,
            email: data.session.user.email,
            full_name: data.session.user.user_metadata?.full_name ?? '',
            avatar_url: data.session.user.user_metadata?.avatar_url ?? null,
          }),
        })
        setJwtToken(res.token)
        setJwtUser(res.user)
        window.location.href = '/app'
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed'
      if (msg.includes('Invalid login') || msg.includes('not found')) toast('Invalid email or password', 'error')
      else toast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/app`,
        },
      })
      if (error) throw error
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Google login failed', 'error')
      setLoading(false)
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div
          className="login-brand-mark flex items-center justify-center"
          style={{ background: 'var(--brand)', color: 'white' }}
        >
          <Pill size={26} />
        </div>

        <h1 className="login-title">MedCount</h1>
        <p className="muted" style={{ textAlign: 'center', marginBottom: 28, fontSize: 13.5 }}>
          Sign in to manage medicines, billing, and stock.
        </p>

        <form onSubmit={handleEmailLogin} style={{ width: '100%', marginBottom: 12 }}>
          <div style={{ marginBottom: 12 }}>
            <label className="label">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@pharmacy.com"
              className="input"
              autoComplete="email"
            />
          </div>
          <div style={{ marginBottom: 12 }}>
            <label className="label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input"
                style={{ paddingRight: 40 }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--ink-muted)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '11px 14px' }}
          >
            {loading ? <Spinner size="sm" /> : 'Sign In'}
          </button>
        </form>

        <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>or</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        <button
          className="google-btn"
          onClick={handleGoogle}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62z" />
            <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86-2.34 0-4.33-1.58-5.04-3.71H.96v2.33A9 9 0 0 0 9 18z" />
            <path fill="#FBBC05" d="M3.96 10.71A5.4 5.4 0 0 1 3.68 9c0-.59.1-1.17.28-1.71V4.96H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.04l3-2.33z" />
            <path fill="#EA4335" d="M9 3.58c1.32 0 2.51.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.96l3 2.33C4.67 5.16 6.66 3.58 9 3.58z" />
          </svg>
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--ink-muted)', marginTop: 8 }}>
          Employees: use Google sign-in only
        </p>

        <p className="small muted" style={{ textAlign: 'center', marginTop: 12 }}>
          Don't have an account?{' '}
          <Link
            to="/register"
            style={{ color: 'var(--brand)', fontWeight: 600, textDecoration: 'none' }}
          >
            Signup
          </Link>
        </p>

        <Link
          to="/"
          className="btn btn-secondary"
          style={{ width: '100%', justifyContent: 'center', marginTop: 12 }}
        >
          Back to home
        </Link>
      </div>
    </div>
  )
}
