import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { apiFetch, setJwtToken, setJwtUser, getJwtToken, getJwtUser } from '@/lib/api'
import { Profile, UserRole } from '@/types'
import type { Session } from '@supabase/supabase-js'

export interface SupaUser {
  id: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  _supabaseUser: true
}

interface AuthCtx {
  user: SupaUser | null
  profile: Profile | null
  role: UserRole | null
  loading: boolean
  isOwner: boolean
  branchId: number | null
  signOut: () => Promise<void>
  canAccess: (roles: UserRole[]) => boolean
  reloadProfile: () => Promise<void>
}

const Ctx = createContext<AuthCtx>({} as AuthCtx)

function isSupaUser(u: any): u is SupaUser {
  return u && u._supabaseUser === true
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SupaUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId: string) {
    try {
      const res = await apiFetch<{ id: string; full_name: string | null; email: string | null; role: string; branch_id: number | null; branch_name: string | null; invited_by: number | null }>(`/api/profiles/${userId}`)
      setProfile({
        id: String(res.id),
        full_name: res.full_name ?? null,
        email: res.email ?? null,
        role: (res.role as UserRole) ?? 'staff',
        branch_id: res.branch_id ?? null,
        branch_name: res.branch_name ?? null,
        invited_by: res.invited_by ?? null,
        created_at: '',
      })
    } catch (err) {
      console.error(err)
      setProfile(null)
    }
  }

  async function loadProfileFromJwt() {
    try {
      const res = await apiFetch<{ id: number; email: string; full_name: string | null; role: string; branch_id: number | null; branch_name: string | null; invited_by: number | null }>('/api/auth/me')
      setProfile({
        id: String(res.id),
        full_name: res.full_name ?? null,
        email: res.email ?? null,
        role: (res.role as UserRole) ?? 'staff',
        branch_id: res.branch_id ?? null,
        branch_name: res.branch_name ?? null,
        invited_by: res.invited_by ?? null,
        created_at: '',
      })
    } catch (err) {
      console.error(err)
      const msg = err instanceof Error ? err.message : ''
      const isAuthError = msg.includes('401') || msg.includes('Unauthorized') || msg.includes('Invalid or expired token') || msg.includes('No token')
      if (isAuthError) {
        setProfile(null)
        setJwtToken(null)
        setJwtUser(null)
        setUser(null)
      } else {
        setProfile(null)
      }
    }
  }

  useEffect(() => {
    const jwtToken = getJwtToken()
    const jwtUser = getJwtUser()

    if (jwtToken && jwtUser) {
      const u: SupaUser = {
        id: String(jwtUser.id),
        email: jwtUser.email,
        displayName: null,
        photoURL: null,
        _supabaseUser: true,
      }
      setUser(u)
      loadProfileFromJwt().finally(() => setLoading(false))
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        handleSupabaseSession(session)
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        handleSupabaseSession(session)
      } else {
        setUser(null)
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleSupabaseSession(session: Session) {
    const supaUser = session.user
    const u: SupaUser = {
      id: supaUser.id,
      email: supaUser.email ?? null,
      displayName: supaUser.user_metadata?.full_name ?? supaUser.user_metadata?.name ?? null,
      photoURL: supaUser.user_metadata?.avatar_url ?? null,
      _supabaseUser: true,
    }
    setUser(u)

    try {
      const res = await apiFetch<{ token: string; user: any }>('/api/auth/sync', {
        method: 'POST',
        body: JSON.stringify({
          supabase_uid: supaUser.id,
          email: supaUser.email,
          full_name: supaUser.user_metadata?.full_name ?? supaUser.user_metadata?.name ?? '',
          avatar_url: supaUser.user_metadata?.avatar_url ?? null,
        }),
      })
      setJwtToken(res.token)
      setJwtUser(res.user)
      await loadProfileFromJwt()
    } catch (err) {
      console.error('Sync error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
    setJwtToken(null)
    setJwtUser(null)
    setUser(null)
    setProfile(null)
  }

  async function reloadProfile() {
    if (user) {
      if (isSupaUser(user)) {
        await loadProfileFromJwt()
      }
    }
  }

  const role = (profile?.role ?? null) as UserRole | null
  const isOwner = role === 'owner' || role === 'admin' || role === 'superadmin'
  const branchId = profile?.branch_id ?? null

  function canAccess(roles: UserRole[]) {
    if (!role) return false
    if (role === 'superadmin') return true
    return roles.includes(role)
  }

  return <Ctx.Provider value={{ user, profile, role, loading, isOwner, branchId, signOut, canAccess, reloadProfile }}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)
