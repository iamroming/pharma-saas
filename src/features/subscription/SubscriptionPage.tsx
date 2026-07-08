import { useState, useEffect } from 'react'
import {
  CheckCircle2, XCircle, Zap, Star, Shield, AlertTriangle,
  Receipt, Calendar, CreditCard, Clock, TrendingUp, Users,
  Pill, FileText, Info
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSubscription } from '@/context/SubscriptionContext'
import { apiFetch } from '@/lib/api'
import type { Plan, PlanId } from '@/types'

const PLAN_ICONS: Record<PlanId, React.ElementType> = {
  trial: Shield,
  basic: Zap,
  pro: Star,
}

const PLAN_COLORS: Record<PlanId, string> = {
  trial: 'var(--brand)',
  basic: '#1F8FBF',
  pro: '#7A6FF0',
}

const PLAN_LABELS: Record<PlanId, string> = {
  trial: 'Trial Pass',
  basic: 'Chhota Chemist',
  pro: 'Vyapaar Pro',
}

const PLAN_HIERARCHY: PlanId[] = ['trial', 'basic', 'pro']

function isPlanLower(planId: PlanId, currentPlanId: PlanId | null): boolean {
  if (!currentPlanId) return false
  return PLAN_HIERARCHY.indexOf(planId) < PLAN_HIERARCHY.indexOf(currentPlanId)
}

const HIDDEN_FEATURES = [
  'whatsapp invoices',
  'cancel or downgrade anytime',
  'ai smart-return dashboard',
]

interface UsageStats {
  users_count: number
  medicines_count: number
  invoices_this_month: number
}

function formatCurrency(amount: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function InfoRow({ label, value, icon: Icon }: { label: string; value: string; icon?: React.ElementType }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {Icon && <Icon size={14} style={{ color: 'var(--ink-muted)' }} />}
        <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{label}</span>
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{value}</span>
    </div>
  )
}

function UsageStat({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: React.ElementType; color: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: 16, background: 'var(--bg)', borderRadius: 12, flex: 1, minWidth: 100 }}>
      <div style={{ width: 36, height: 36, borderRadius: 9, background: `${color}15`, color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} />
      </div>
      <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>{value}</span>
      <span style={{ fontSize: 11, color: 'var(--ink-muted)', textAlign: 'center' }}>{label}</span>
    </div>
  )
}

function PlanCard({ plan, current, onUpgrade, upgrading }: {
  plan: Plan
  current: PlanId | null
  onUpgrade: (planId: PlanId) => void
  upgrading: boolean
}) {
  const isCurrent = plan.id === current
  const isLower = isPlanLower(plan.id, current)
  const Icon = PLAN_ICONS[plan.id]
  const allFeatures = Array.isArray(plan.features) ? plan.features : String(plan.features).split(',').map(f => f.trim()).filter(Boolean)
  const featuresList = allFeatures.filter(f => {
    const lower = f.toLowerCase().trim()
    return !HIDDEN_FEATURES.some(h => lower.includes(h))
  })
  const isTrial = plan.id === 'trial'
  const isPro = plan.id === 'pro'

  const price = isTrial ? 0 : plan.price_yearly
  const monthlyPrice = isTrial ? 0 : plan.price_monthly

  return (
    <div
      style={{
        position: 'relative',
        borderRadius: 16,
        border: `2px solid ${isCurrent ? 'var(--brand)' : isPro ? 'var(--brand)' : 'var(--border)'}`,
        background: 'var(--surface)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all .2s',
        boxShadow: isCurrent ? '0 4px 20px rgba(11,110,79,.12)' : undefined,
      }}
    >
      {isPro && (
        <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)' }}>
          <span style={{ padding: '4px 12px', background: 'var(--brand)', color: 'white', fontSize: 11, fontWeight: 700, borderRadius: 999 }}>Most Popular</span>
        </div>
      )}

      <div style={{ padding: 20, borderRadius: '14px 14px 0 0', background: PLAN_COLORS[plan.id], color: 'white' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon size={18} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 18 }}>{plan.name}</span>
          </div>
          {isCurrent && (
            <span style={{ padding: '3px 10px', background: 'rgba(255,255,255,.2)', fontSize: 11, fontWeight: 600, borderRadius: 999 }}>Current</span>
          )}
        </div>

        <div style={{ marginTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
            <span style={{ fontSize: 32, fontWeight: 800 }}>{isTrial ? 'Free' : formatCurrency(monthlyPrice)}</span>
            {!isTrial && <span style={{ opacity: .8, fontSize: 14, marginBottom: 4 }}>/mo</span>}
          </div>
          <p style={{ opacity: .8, fontSize: 12, marginTop: 4 }}>
            {isTrial ? '10 Days \u00B7 Full Access \u00B7 30 Orders/Day' : `${formatCurrency(price)}/yr \u00B7 Billed Annually`}
          </p>
        </div>
      </div>

      <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, textAlign: 'center' }}>
          <div style={{ background: 'var(--bg)', borderRadius: 9, padding: 8 }}>
            <p style={{ fontSize: 11, color: 'var(--ink-muted)' }}>Users</p>
            <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{plan.max_users === 999 ? '\u221E' : plan.max_users}</p>
          </div>
          <div style={{ background: 'var(--bg)', borderRadius: 9, padding: 8 }}>
            <p style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{isTrial ? 'Orders/Day' : 'Invoices/mo'}</p>
            <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--ink)' }}>{isTrial ? '30' : plan.max_invoices_per_month >= 999999 ? '\u221E' : plan.max_invoices_per_month}</p>
          </div>
        </div>

        <ul style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8, listStyle: 'none', padding: 0, margin: 0 }}>
          {featuresList.map((f, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink)' }}>
              <CheckCircle2 size={14} style={{ color: 'var(--brand)', flexShrink: 0 }} />
              {f}
            </li>
          ))}
        </ul>

        <button
          onClick={() => onUpgrade(plan.id)}
          disabled={isCurrent || isLower || upgrading}
          className="btn btn-primary"
          style={{
            width: '100%',
            justifyContent: 'center',
            padding: '10px 16px',
            background: isCurrent ? 'var(--brand-tint)' : isLower ? 'var(--bg)' : 'var(--brand)',
            color: isCurrent ? 'var(--brand)' : isLower ? 'var(--ink-muted)' : 'white',
            cursor: isCurrent || isLower ? 'not-allowed' : 'pointer',
            opacity: upgrading ? 0.6 : isLower ? 0.5 : 1,
          }}
        >
          {isCurrent ? '\u2713 Active Plan' : isLower ? 'Current Plan is Higher' : upgrading ? 'Processing...' : isTrial ? 'Start Free Trial' : 'Upgrade Now'}
        </button>
      </div>
    </div>
  )
}

export default function SubscriptionPage() {
  const { subscription, plan, plans, loading, isTrialing, isExpired, isTrialPass, daysLeft, dailyOrders, dailyPurchases, refetch, maxInvoices } = useSubscription()
  const navigate = useNavigate()
  const [upgrading, setUpgrading] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [toastMsg, setToastMsg] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [invoices, setInvoices] = useState<any[]>([])
  const [showInvoices, setShowInvoices] = useState(false)
  const [loadingInvoices, setLoadingInvoices] = useState(false)
  const [usage, setUsage] = useState<UsageStats | null>(null)

  useEffect(() => {
    apiFetch<UsageStats>('/api/subscription/usage').then(setUsage).catch(() => {})
  }, [])

  function showToast(msg: string, type: 'success' | 'error' = 'success') {
    setToastMsg({ msg, type })
    setTimeout(() => setToastMsg(null), 3500)
  }

  async function handleUpgrade(planId: PlanId) {
    if (upgrading) return
    setUpgrading(true)
    try {
      await apiFetch('/api/subscription/upgrade', {
        method: 'POST',
        body: JSON.stringify({ plan_id: planId, billing_cycle: 'yearly' }),
      })
      await refetch()
      showToast('Plan upgraded successfully!')
    } catch (e: any) {
      showToast(e.message || 'Failed to upgrade', 'error')
    } finally {
      setUpgrading(false)
    }
  }

  async function handleCancel() {
    if (!confirm("Are you sure you want to cancel your subscription?")) return
    setCancelling(true)
    try {
      await apiFetch('/api/subscription/cancel', { method: 'POST' })
      await refetch()
      showToast('Subscription cancelled.')
    } catch (e: any) {
      showToast(e.message || 'Failed to cancel', 'error')
    } finally {
      setCancelling(false)
    }
  }

  async function loadInvoices() {
    setLoadingInvoices(true)
    try {
      const data = await apiFetch<any[]>('/api/subscription/invoices')
      setInvoices(data)
      setShowInvoices(true)
    } catch {
      showToast('Failed to load invoices', 'error')
    } finally {
      setLoadingInvoices(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
        <p className="muted">Loading subscription...</p>
      </div>
    )
  }

  const featuresList = plan
    ? (Array.isArray(plan.features) ? plan.features : String(plan.features).split(',').map(f => f.trim()).filter(Boolean))
    : []

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
      {/* Toast */}
      {toastMsg && (
        <div style={{
          position: 'fixed', top: 16, right: 16, zIndex: 50,
          padding: '12px 16px', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,.12)',
          background: toastMsg.type === 'success' ? 'var(--brand)' : 'var(--danger)',
          color: 'white', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {toastMsg.type === 'success' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          {toastMsg.msg}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="page-title">My Subscription</h1>
        <p className="page-sub">View your plan details, usage, and billing</p>
      </div>

      {/* No Subscription */}
      {!subscription && (
        <div className="panel" style={{
          padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 12,
        }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--brand-tint)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Info size={24} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>No Active Subscription</h2>
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', maxWidth: 400 }}>
            You don't have an active subscription yet. Choose a plan below to get started.
          </p>
        </div>
      )}

      {/* Expired Trial Banner */}
      {isExpired && (
        <div className="panel" style={{
          padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
          background: 'var(--danger-tint)', borderColor: 'var(--danger)', gap: 12,
        }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'var(--danger)', color: 'white',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <AlertTriangle size={24} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>Your Trial Has Expired</h2>
          <p style={{ fontSize: 14, color: 'var(--ink-muted)', maxWidth: 400 }}>
            Your 3-day free trial has ended. Choose a paid plan below to continue using all features.
          </p>
        </div>
      )}

      {/* Subscription Info Panel */}
      {subscription && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Status Banner */}
          <div style={{
            padding: '16px 24px',
            background: isExpired ? 'var(--danger-tint)' : isTrialing ? 'var(--amber-tint)' : 'var(--brand-tint)',
            borderBottom: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 11,
              background: isExpired ? 'var(--danger)' : isTrialing ? 'var(--amber)' : 'var(--brand)',
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              {isExpired ? <XCircle size={20} /> : isTrialing ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 16, color: 'var(--ink)' }}>
                  {PLAN_LABELS[subscription.plan_id] ?? subscription.plan_id}
                </span>
                <span className="chip" style={{
                  background: isExpired ? 'var(--danger-tint)' : isTrialing ? 'var(--amber-tint)' : 'var(--brand-tint)',
                  color: isExpired ? 'var(--danger)' : isTrialing ? 'var(--amber)' : 'var(--brand)',
                  textTransform: 'capitalize', fontWeight: 600,
                }}>
                  {subscription.status}
                </span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 2 }}>
                {isTrialPass && isTrialing
                  ? `Trial expires in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`
                  : isTrialing
                  ? `Trial ends in ${daysLeft} days`
                  : isExpired
                  ? 'Your subscription has ended'
                  : `Active until ${formatDate(subscription.current_period_end)}`}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={loadInvoices} disabled={loadingInvoices} className="btn btn-secondary" style={{ fontSize: 13 }}>
                <Receipt size={14} />
                {loadingInvoices ? 'Loading...' : 'Invoices'}
              </button>
              {subscription.status === 'active' && (
                <button onClick={handleCancel} disabled={cancelling} className="btn btn-danger" style={{ fontSize: 13 }}>
                  {cancelling ? 'Cancelling...' : 'Cancel Plan'}
                </button>
              )}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ padding: 24, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            {/* Plan Details */}
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CreditCard size={16} style={{ color: 'var(--brand)' }} />
                Plan Details
              </h3>
              <div>
                <InfoRow label="Plan" value={plan?.name ?? subscription.plan_id} icon={Shield} />
                <InfoRow label="Status" value={subscription.status} icon={Info} />
                <InfoRow label="Billing Cycle" value={subscription.billing_cycle || 'N/A'} icon={Calendar} />
                <InfoRow
                  label="Monthly Price"
                  value={plan ? (plan.price_monthly === 0 ? 'Free' : formatCurrency(plan.price_monthly)) : 'N/A'}
                  icon={CreditCard}
                />
                <InfoRow
                  label="Yearly Price"
                  value={plan ? (plan.price_yearly === 0 ? 'Free' : formatCurrency(plan.price_yearly)) : 'N/A'}
                  icon={CreditCard}
                />
              </div>
            </div>

            {/* Billing Info */}
            <div>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={16} style={{ color: 'var(--brand)' }} />
                Billing Info
              </h3>
              <div>
                <InfoRow label="Period Start" value={formatDate(subscription.current_period_start)} icon={Calendar} />
                <InfoRow label="Period End" value={formatDate(subscription.current_period_end)} icon={Calendar} />
                {subscription.trial_end && (
                  <InfoRow label="Trial End" value={formatDate(subscription.trial_end)} icon={Clock} />
                )}
                {subscription.cancelled_at && (
                  <InfoRow label="Cancelled At" value={formatDate(subscription.cancelled_at)} icon={XCircle} />
                )}
                {isTrialing && (
                  <InfoRow label="Days Remaining" value={`${daysLeft} day${daysLeft !== 1 ? 's' : ''}`} icon={Clock} />
                )}
              </div>
            </div>
          </div>

          {/* Usage Stats */}
          <div style={{ padding: '0 24px 24px' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <TrendingUp size={16} style={{ color: 'var(--brand)' }} />
              Usage
            </h3>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <UsageStat
                label="Orders Today"
                value={`${dailyOrders.today_count}/${dailyOrders.daily_limit}`}
                icon={FileText}
                color="var(--brand)"
              />
              <UsageStat
                label="Purchases Today"
                value={`${dailyPurchases.today_count}/${dailyPurchases.daily_limit}`}
                icon={Pill}
                color="#1F8FBF"
              />
              <UsageStat
                label="Invoices This Month"
                value={usage?.invoices_this_month ?? 0}
                icon={Receipt}
                color="#7A6FF0"
              />
              <UsageStat
                label="Customers"
                value={usage?.users_count ?? 0}
                icon={Users}
                color="var(--amber)"
              />
              <UsageStat
                label="Medicines"
                value={usage?.medicines_count ?? 0}
                icon={Pill}
                color="var(--brand)"
              />
            </div>
          </div>

          {/* Plan Limits */}
          <div style={{ padding: '0 24px 24px' }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Info size={16} style={{ color: 'var(--brand)' }} />
              Plan Limits
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <div style={{ background: 'var(--bg)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
                <p style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 4 }}>Max Users</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                  {plan?.max_users === 999 ? '\u221E' : plan?.max_users ?? 'N/A'}
                </p>
              </div>
              <div style={{ background: 'var(--bg)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
                <p style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 4 }}>Invoices / Month</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                  {maxInvoices >= 999999 ? '\u221E' : maxInvoices}
                </p>
              </div>
              <div style={{ background: 'var(--bg)', borderRadius: 10, padding: 14, textAlign: 'center' }}>
                <p style={{ fontSize: 11, color: 'var(--ink-muted)', marginBottom: 4 }}>Daily Order Limit</p>
                <p style={{ fontSize: 18, fontWeight: 700, color: 'var(--ink)' }}>
                  {dailyOrders.daily_limit >= 999999 ? '\u221E' : dailyOrders.daily_limit}
                </p>
              </div>
            </div>
          </div>

          {/* Included Features */}
          {featuresList.length > 0 && (
            <div style={{ padding: '0 24px 24px' }}>
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} style={{ color: 'var(--brand)' }} />
                Included Features
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {featuresList.map((f, i) => (
                  <span key={i} className="chip" style={{ background: 'var(--brand-tint)', color: 'var(--brand)', fontWeight: 500, fontSize: 12 }}>
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Trial Warning */}
      {isTrialing && daysLeft <= 3 && (
        <div className="panel" style={{ background: 'var(--danger-tint)', borderColor: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px' }}>
          <AlertTriangle size={18} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          <p style={{ fontSize: 13, color: 'var(--danger)' }}>
            <span style={{ fontWeight: 600 }}>Your trial expires in {daysLeft} day{daysLeft !== 1 ? 's' : ''}!</span> Upgrade now to keep full access.
          </p>
        </div>
      )}

      {/* Plan Cards */}
      <div>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink)', marginBottom: 16 }}>
          {subscription ? 'Change Plan' : 'Choose Your Plan'}
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {plans.map(p => (
            <PlanCard
              key={p.id}
              plan={p}
              current={subscription?.plan_id ?? null}
              onUpgrade={handleUpgrade}
              upgrading={upgrading}
            />
          ))}
        </div>
      </div>

      {/* Invoice History */}
      {showInvoices && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 600, color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Receipt size={16} style={{ color: 'var(--brand)' }} />
              Billing History
            </h3>
            <button onClick={() => setShowInvoices(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)', fontSize: 13 }}>Close</button>
          </div>
          {invoices.length === 0 ? (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ink-muted)', fontSize: 13 }}>No invoices yet</div>
          ) : (
            <div>
              {invoices.map((inv, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Calendar size={14} className="muted" />
                    </div>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{inv.plan_name} Plan \u2013 {inv.billing_cycle}</p>
                      <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{formatDate(inv.period_start)} \u2192 {formatDate(inv.period_end)}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{formatCurrency(inv.amount)}</span>
                    <span className="chip" style={{
                      background: inv.status === 'paid' ? 'var(--brand-tint)' : inv.status === 'unpaid' ? 'var(--amber-tint)' : 'var(--danger-tint)',
                      color: inv.status === 'paid' ? 'var(--brand)' : inv.status === 'unpaid' ? 'var(--amber)' : 'var(--danger)',
                      textTransform: 'capitalize',
                    }}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
        All plans include SSL security, automatic backups, and email support. Prices in INR incl. GST.
      </p>
    </div>
  )
}
