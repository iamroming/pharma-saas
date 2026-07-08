import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react'
import { apiFetch } from '@/lib/api'
import type { Subscription, Plan, PlanId } from '@/types'

const PLAN_HIERARCHY: PlanId[] = ['trial', 'basic', 'pro']

interface DailyOrders {
  today_count: number
  daily_limit: number
  remaining: number
}

interface DailyPurchases {
  today_count: number
  daily_limit: number
  remaining: number
}

interface SubscriptionCtx {
  subscription: Subscription | null
  plan: Plan | null
  plans: Plan[]
  loading: boolean
  isTrialing: boolean
  isExpired: boolean
  isTrialPass: boolean
  daysLeft: number
  canUpgrade: boolean
  hasFeature: (feature: string) => boolean
  planLevel: number
  maxInvoices: number
  dailyOrders: DailyOrders
  dailyPurchases: DailyPurchases
  refetch: () => Promise<void>
  refetchDailyOrders: () => Promise<void>
}

const Ctx = createContext<SubscriptionCtx>({} as SubscriptionCtx)

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [dailyOrders, setDailyOrders] = useState<DailyOrders>({ today_count: 0, daily_limit: 999999, remaining: 999999 })
  const [dailyPurchases, setDailyPurchases] = useState<DailyPurchases>({ today_count: 0, daily_limit: 999999, remaining: 999999 })

  const fetchData = useCallback(async () => {
    try {
      const [sub, allPlans] = await Promise.all([
        apiFetch<Subscription>('/api/subscription').catch(() => null),
        apiFetch<Plan[]>('/api/plans').catch(() => []),
      ])
      setSubscription(sub)
      setPlans(allPlans)
    } catch {
      // silently fail
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchDailyOrders = useCallback(async () => {
    try {
      const data = await apiFetch<DailyOrders>('/api/subscription/daily-orders')
      setDailyOrders(data)
    } catch {
      // silently fail
    }
  }, [])

  const fetchDailyPurchases = useCallback(async () => {
    try {
      const data = await apiFetch<DailyPurchases>('/api/subscription/daily-purchases')
      setDailyPurchases(data)
    } catch {
      // silently fail
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  useEffect(() => {
    fetchDailyOrders()
  }, [fetchDailyOrders])

  useEffect(() => {
    fetchDailyPurchases()
  }, [fetchDailyPurchases])

  const plan = subscription
    ? plans.find(p => p.id === subscription.plan_id) ?? null
    : null

  const isTrialing = subscription?.status === 'trialing'
  const isExpired =
    subscription?.status === 'expired' ||
    subscription?.status === 'cancelled' ||
    (subscription != null && new Date(subscription.current_period_end) < new Date() && subscription.status !== 'cancelled')
  const isTrialPass = subscription?.plan_id === 'trial'

  const daysLeft = subscription
    ? Math.max(
        0,
        Math.ceil(
          (new Date(subscription.current_period_end).getTime() - Date.now()) /
            (1000 * 60 * 60 * 24)
        )
      )
    : 0

  const canUpgrade = !subscription || subscription.plan_id !== 'pro'

  const planLevel = PLAN_HIERARCHY.indexOf(subscription?.plan_id ?? 'trial')

  const planFeatures = useMemo(() => {
    if (!plan) return new Set<string>()
    const features = new Set<string>()
    const raw = plan.features
    const list = Array.isArray(raw) ? raw : String(raw).split(',')
    for (const f of list) {
      const trimmed = f.toLowerCase().trim()
      if (trimmed) features.add(trimmed)
    }
    return features
  }, [plan])

  function hasFeature(feature: string): boolean {
    if (planFeatures.has(feature.toLowerCase().trim())) return true
    if (planFeatures.has(feature.toLowerCase().replace(/\s+/g, ' ').trim())) return true
    return false
  }

  const maxInvoices = plan?.max_invoices_per_month ?? 100

  return (
    <Ctx.Provider
      value={{
        subscription,
        plan,
        plans,
        loading,
        isTrialing,
        isExpired,
        isTrialPass,
        daysLeft,
        canUpgrade,
        hasFeature,
        planLevel,
        maxInvoices,
        dailyOrders,
        dailyPurchases,
        refetch: fetchData,
        refetchDailyOrders: fetchDailyOrders,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export const useSubscription = () => useContext(Ctx)
