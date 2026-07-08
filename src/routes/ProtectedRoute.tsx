import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { useSubscription } from '@/context/SubscriptionContext'
import Spinner from '@/components/Spinner'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading, profile } = useAuth()
  const { settings } = useSettings()
  const { subscription, isExpired, loading: subLoading } = useSubscription()
  const location = useLocation()

  // Wait for auth to resolve
  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  // Not logged in → go to login
  if (!user) return <Navigate to="/login" replace />

  // Settings still loading → show spinner (will re-render when settings load)
  if (settings === null) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  // Wait for subscription to load
  if (subLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  // Subscription expired or cancelled → redirect to plans page
  // Allow access to the subscription page itself so users can choose a plan
  if (isExpired && subscription && location.pathname !== '/app/subscription') {
    return <Navigate to="/app/subscription" replace />
  }

  // Profile not loaded yet (network error or still loading) — show spinner, don't redirect
  if (!profile) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  // User has a branch (employee) → they can access app
  if (profile.branch_id != null) {
    return <>{children}</>
  }

  // User is an owner/admin with a pharmacy → they can access app
  const hasPharmacy = settings.business_name && settings.business_name.trim() !== ''
  const isOwner = profile.role && ['owner', 'admin', 'superadmin'].includes(profile.role)

  if (hasPharmacy && isOwner) {
    return <>{children}</>
  }

  // Owner without pharmacy → allow access to /setup so they can complete setup
  if (isOwner && !hasPharmacy) {
    return <>{children}</>
  }

  // No pharmacy and no branch → go to role select
  if (!hasPharmacy && !profile.branch_id) {
    return <Navigate to="/role-select" replace />
  }

  // Has pharmacy but wrong role → go to setup
  if (hasPharmacy && !isOwner && !profile.branch_id) {
    return <Navigate to="/setup" replace />
  }

  return <>{children}</>
}
