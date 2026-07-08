import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Zap, Shield, Star } from 'lucide-react'
import { useSubscription } from '@/context/SubscriptionContext'
import type { PlanId } from '@/types'

const PLAN_LABELS: Record<PlanId, string> = {
  trial: 'Trial Pass',
  basic: 'Chhota Chemist',
  pro: 'Vyapaar Pro',
}

const PLAN_ICONS: Record<PlanId, React.ElementType> = {
  trial: Shield,
  basic: Zap,
  pro: Star,
}

export default function SubscriptionBadge() {
  const { subscription, isTrialing, isExpired, daysLeft, loading } = useSubscription()
  const navigate = useNavigate()

  if (loading || !subscription) return null

  const Icon = PLAN_ICONS[subscription.plan_id] || Zap
  const label = PLAN_LABELS[subscription.plan_id] || subscription.plan_id

  if (isExpired) {
    return (
      <button
        onClick={() => navigate('/app/subscription')}
        className="chip"
        style={{ background: 'var(--danger-tint)', color: 'var(--danger)', border: '1px solid var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
      >
        <AlertTriangle size={13} />
        Subscription Expired
      </button>
    )
  }

  if (isTrialing) {
    return (
      <button
        onClick={() => navigate('/app/subscription')}
        className="chip"
        style={{
          background: daysLeft <= 1 ? 'var(--danger-tint)' : daysLeft <= 3 ? 'var(--amber-tint)' : 'var(--brand-tint)',
          color: daysLeft <= 1 ? 'var(--danger)' : daysLeft <= 3 ? 'var(--amber)' : 'var(--brand)',
          border: `1px solid ${daysLeft <= 1 ? 'var(--danger)' : daysLeft <= 3 ? 'var(--amber)' : 'var(--brand)'}`,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <AlertTriangle size={13} />
        Trial: {daysLeft}d left
      </button>
    )
  }

  return (
    <button
      onClick={() => navigate('/app/subscription')}
      className="chip chip-default"
      style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
    >
      <Icon size={13} />
      {label}
    </button>
  )
}
