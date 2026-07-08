import { useNavigate } from 'react-router-dom'
import { Lock, ArrowRight, Zap, Star, Shield } from 'lucide-react'
import { useSubscription } from '@/context/SubscriptionContext'
import type { PlanId } from '@/types'

const PLAN_ICONS: Record<string, React.ElementType> = {
  trial: Shield,
  basic: Zap,
  pro: Star,
}

const PLAN_LABELS: Record<string, string> = {
  trial: 'Trial Pass',
  basic: 'Chhota Chemist',
  pro: 'Vyapaar Pro',
}

const FEATURE_TO_PLAN: Record<string, PlanId> = {
  'accounting': 'basic',
  'employees': 'basic',
  'doctors': 'basic',
  'settings': 'basic',
}

export function getRequiredPlan(feature: string): PlanId | null {
  return FEATURE_TO_PLAN[feature.toLowerCase().trim()] ?? null
}

interface PlanGuardProps {
  feature: string
  children: React.ReactNode
  fallback?: React.ReactNode
}

export default function PlanGuard({ feature, children, fallback }: PlanGuardProps) {
  const { hasFeature } = useSubscription()

  if (hasFeature(feature)) {
    return <>{children}</>
  }

  if (fallback) {
    return <>{fallback}</>
  }

  return <PlanUpgradePrompt feature={feature} />
}

export function PlanUpgradePrompt({ feature, compact = false }: { feature: string; compact?: boolean }) {
  const navigate = useNavigate()
  const { plan } = useSubscription()
  const requiredPlan = getRequiredPlan(feature)
  const RequiredIcon = requiredPlan ? PLAN_ICONS[requiredPlan] : Zap
  const requiredLabel = requiredPlan ? PLAN_LABELS[requiredPlan] : 'Vyapaar Pro'

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: 12 }}>
        <Lock size={14} style={{ color: '#D97706', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: '#92400E', flex: 1 }}>
          Requires <strong>{requiredLabel}</strong> plan
        </span>
        <button
          onClick={() => navigate('/app/subscription')}
          style={{ fontSize: 12, fontWeight: 600, color: 'var(--brand)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
        >
          Upgrade <ArrowRight size={10} />
        </button>
      </div>
    )
  }

  return (
    <div style={{ minHeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ maxWidth: 448, textAlign: 'center' }}>
        <div style={{ width: 64, height: 64, margin: '0 auto 20px', borderRadius: 20, background: 'linear-gradient(135deg, #D97706, #F59E0B)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(217,119,6,0.3)' }}>
          <Lock size={28} style={{ color: '#FFF' }} />
        </div>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>
          {feature} is a premium feature
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: 14, marginBottom: 24 }}>
          Upgrade to the <strong>{requiredLabel}</strong> plan to unlock {feature.toLowerCase()} and more.
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>
            Current: <strong>{plan?.name ?? 'Trial Pass'}</strong>
          </span>
          <ArrowRight size={12} style={{ color: 'var(--border)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
            <RequiredIcon size={12} style={{ color: 'var(--brand)' }} />
            <strong style={{ color: 'var(--brand)' }}>{requiredLabel}</strong>
          </div>
        </div>

        <button
          onClick={() => navigate('/app/subscription')}
          className="btn"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px' }}
        >
          View Plans & Upgrade
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
