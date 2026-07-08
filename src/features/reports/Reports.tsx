import { useEffect, useState } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line
} from 'recharts'
import { IndianRupee, ReceiptText, PackageSearch, TrendingUp } from 'lucide-react'
import { apiFetch, buildQuery } from '@/lib/api'
import { fmt } from '@/utils/format'
import { useSettings } from '@/context/SettingsContext'
import Spinner from '@/components/Spinner'

const PIE_COLORS = ['#0B6E4F', '#3F9C7B', '#C77D0A', '#7A6FF0', '#B3261E', '#1F8FBF']

export default function Reports() {
  const { settings } = useSettings()
  const currency = settings?.currency ?? 'INR'
  const [loading, setLoading] = useState(true)
  const [salesTrend, setSalesTrend] = useState<{ name: string; revenue: number; orders: number }[]>([])
  const [categoryData, setCategoryData] = useState<{ name: string; value: number }[]>([])
  const [topMeds, setTopMeds] = useState<{ name: string; qty: number; revenue: number }[]>([])
  const [monthlySummary, setMonthlySummary] = useState<{ name: string; sales: number; purchases: number; expenses: number }[]>([])

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const trend: { name: string; revenue: number; orders: number }[] = []
        for (let i = 29; i >= 0; i--) {
          const d = new Date(Date.now() - i * 86400000)
          const start = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString()
          const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).toISOString()
          const query = buildQuery({ start, end })
          const res = await apiFetch<{ data: { grand_total: number }[] }>(`/api/reports/sales-trend${query}`)
          trend.push({
            name: i % 5 === 0 ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '',
            revenue: res.data.reduce((s, r) => s + (Number(r.grand_total) || 0), 0),
            orders: res.data.length,
          })
        }
        setSalesTrend(trend)

        const catRes = await apiFetch<{ data: { name: string; revenue: number }[] }>('/api/reports/category-sales')
        setCategoryData(catRes.data ?? [])

        const topRes = await apiFetch<{ data: { name: string; qty: number; revenue: number }[] }>('/api/reports/top-medicines')
        setTopMeds(topRes.data ?? [])

        const monthlyRes = await apiFetch<{ data: { name: string; sales: number; purchases: number; expenses: number }[] }>('/api/reports/monthly-summary?months=6')
        setMonthlySummary(monthlyRes.data ?? [])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) {
    return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 256 }}><Spinner size="lg" /></div>
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-sub">Revenue trends and category performance from completed bills.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><IndianRupee size={18} /></div>
          <div>
            <div className="stat-label">Total revenue</div>
            <div className="stat-value">{fmt.currency(salesTrend.reduce((s, t) => s + t.revenue, 0), currency)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><ReceiptText size={18} /></div>
          <div>
            <div className="stat-label">Bills generated</div>
            <div className="stat-value">{salesTrend.reduce((s, t) => s + t.orders, 0)}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon stat-icon-brand"><PackageSearch size={18} /></div>
          <div>
            <div className="stat-label">Average bill value</div>
            <div className="stat-value">{fmt.currency(
              salesTrend.reduce((s, t) => s + t.orders, 0) > 0
                ? salesTrend.reduce((s, t) => s + t.revenue, 0) / salesTrend.reduce((s, t) => s + t.orders, 0)
                : 0, currency
            )}</div>
          </div>
        </div>
      </div>

      {/* Sales Trend */}
      <div className="panel">
        <div className="panel-head">
          <h3>Cumulative revenue</h3>
          <TrendingUp size={16} className="muted" />
        </div>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer>
            <LineChart data={salesTrend}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} width={50} />
              <Tooltip
                contentStyle={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  fontSize: 12,
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                }}
                formatter={(v: number) => [fmt.currency(v, currency), 'Revenue']}
              />
              <Line type="monotone" dataKey="revenue" stroke="var(--brand)" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        {/* Monthly P&L */}
        <div className="panel">
          <div className="panel-head"><h3>Monthly P&L Summary</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlySummary}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  fontSize: 12,
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                }}
                formatter={(v: number) => fmt.currency(v, currency)}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: 'var(--ink-muted)' }} />
              <Bar dataKey="sales" fill="var(--brand)" radius={[6, 6, 0, 0]} name="Sales" />
              <Bar dataKey="purchases" fill="var(--amber)" radius={[6, 6, 0, 0]} name="Purchases" />
              <Bar dataKey="expenses" fill="var(--danger)" radius={[6, 6, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="panel">
          <div className="panel-head"><h3>Revenue by category</h3></div>
          {categoryData.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 220, color: 'var(--ink-muted)', fontSize: 13 }}>
              No sales data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  dataKey="value" nameKey="name" paddingAngle={2}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    border: '1px solid var(--border)',
                    borderRadius: 10,
                    fontSize: 12,
                    background: 'var(--surface)',
                    color: 'var(--ink)',
                  }}
                  formatter={(v: number) => fmt.currency(v, currency)}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--ink-muted)' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Top Medicines */}
      <div className="panel">
        <div className="panel-head"><h3>Top Medicines by Revenue</h3></div>
        {topMeds.length === 0 ? (
          <p className="muted small" style={{ padding: '30px 0', textAlign: 'center' }}>No sales data yet</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topMeds.map((m, i) => (
              <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--ink-muted)', width: 20 }}>{i + 1}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span className="cell-title" style={{ truncate: true }}>{m.name}</span>
                    <span className="mono" style={{ fontSize: 13, fontWeight: 600, color: 'var(--brand)', marginLeft: 8 }}>{fmt.currency(m.revenue, currency)}</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg)', borderRadius: 3, overflow: 'hidden' }}>
                    <div
                      style={{ height: '100%', background: 'var(--brand)', borderRadius: 3, width: `${(m.revenue / topMeds[0].revenue) * 100}%` }}
                    />
                  </div>
                  <span className="small muted" style={{ marginTop: 2, display: 'block' }}>{m.qty} units sold</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
