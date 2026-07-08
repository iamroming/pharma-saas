import { useEffect, useState, useCallback } from 'react'
import { Plus, DollarSign, TrendingUp, TrendingDown, Trash2 } from 'lucide-react'
import { Expense, Income } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import { useSettings } from '@/context/SettingsContext'
import Modal from '@/components/Modal'
import Table from '@/components/Table'
import Spinner from '@/components/Spinner'
import { apiFetch } from '@/lib/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

type Tab = 'overview' | 'income' | 'expenses'

function EntryForm({
  type, onDone
}: { type: 'income' | 'expense'; onDone: () => void }) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await apiFetch(`/api/accounting/${type}`, {
        method: 'POST',
        body: JSON.stringify({ title, amount: parseFloat(amount) }),
      })
      toast(`${type === 'income' ? 'Income' : 'Expense'} recorded`)
      onDone()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label className="label">Title</label>
          <input required className="input" value={title} onChange={e => setTitle(e.target.value)}
            placeholder={type === 'income' ? 'Consultation fee, rent, etc.' : 'Rent, salary, utilities, etc.'} />
        </div>
        <div>
          <label className="label">Amount (\u20B9)</label>
          <input required type="number" min="0" step="0.01" className="input" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function Accounting() {
  const { settings } = useSettings()
  const { toast } = useToast()
  const currency = settings?.currency ?? 'INR'
  const [tab, setTab] = useState<Tab>('overview')
  const [income, setIncome] = useState<Income[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [salesRevenue, setSalesRevenue] = useState(0)
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'income' | 'expense' | null>(null)
  const [chartData, setChartData] = useState<{ name: string; income: number; expense: number; sales: number }[]>([])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<{ data: { income: Income[]; expenses: Expense[]; sales: { grand_total: number; created_at: string }[] } }>('/api/accounting')
      setIncome(res.data.income ?? [])
      setExpenses(res.data.expenses ?? [])
      setSalesRevenue((res.data.sales ?? []).reduce((s, r) => s + (Number(r.grand_total) || 0), 0))

      const points = []
      for (let i = 5; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
        const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })

        const mInc = (res.data.income ?? []).filter(x => x.created_at.startsWith(month)).reduce((s, x) => s + x.amount, 0)
        const mExp = (res.data.expenses ?? []).filter(x => x.created_at.startsWith(month)).reduce((s, x) => s + x.amount, 0)
        const mSales = (res.data.sales ?? []).filter(x => x.created_at.startsWith(month)).reduce((s, x) => s + (Number(x.grand_total) || 0), 0)

        points.push({ name: label, income: mInc, expense: mExp, sales: mSales })
      }
      setChartData(points)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function deleteEntry(id: string, type: 'income' | 'expense') {
    try {
      await apiFetch(`/api/accounting/${type}/${id}`, { method: 'DELETE' })
      toast('Deleted')
      load()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    }
  }

  const totalIncome = income.reduce((s, r) => s + r.amount, 0)
  const totalExpenses = expenses.reduce((s, r) => s + r.amount, 0)
  const totalRevenue = salesRevenue + totalIncome
  const profit = totalRevenue - totalExpenses

  const incCols = [
    { key: 'title', header: 'Title', render: (r: Income) => <span className="cell-title">{r.title}</span> },
    { key: 'amount', header: 'Amount', render: (r: Income) => <span className="mono" style={{ fontWeight: 600, color: 'var(--brand)' }}>{fmt.currency(r.amount, currency)}</span> },
    { key: 'created_at', header: 'Date', render: (r: Income) => fmt.date(r.created_at) },
    { key: 'del', header: '', render: (r: Income) => <button className="icon-btn icon-btn-danger" onClick={() => deleteEntry(r.id, 'income')}><Trash2 size={14} /></button> },
  ]
  const expCols = [
    { key: 'title', header: 'Title', render: (r: Expense) => <span className="cell-title">{r.title}</span> },
    { key: 'amount', header: 'Amount', render: (r: Expense) => <span className="mono" style={{ fontWeight: 600, color: 'var(--danger)' }}>{fmt.currency(r.amount, currency)}</span> },
    { key: 'created_at', header: 'Date', render: (r: Expense) => fmt.date(r.created_at) },
    { key: 'del', header: '', render: (r: Expense) => <button className="icon-btn icon-btn-danger" onClick={() => deleteEntry(r.id, 'expense')}><Trash2 size={14} /></button> },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Accounting</h1>
          <p className="page-sub">Income, expenses and profit overview</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => setModal('expense')}><Plus size={15} />Expense</button>
          <button className="btn btn-primary" onClick={() => setModal('income')}><Plus size={15} />Income</button>
        </div>
      </div>

      {/* KPI */}
      <div className="stat-grid">
        {[
          { label: 'Sales Revenue', value: fmt.currency(salesRevenue, currency), icon: <TrendingUp size={18} />, iconBg: 'stat-icon-brand' },
          { label: 'Other Income', value: fmt.currency(totalIncome, currency), icon: <DollarSign size={18} />, iconBg: 'stat-icon-brand' },
          { label: 'Total Expenses', value: fmt.currency(totalExpenses, currency), icon: <TrendingDown size={18} />, iconBg: 'stat-icon-amber' },
          { label: 'Net Profit', value: fmt.currency(profit, currency), icon: <TrendingUp size={18} />, iconBg: profit >= 0 ? 'stat-icon-brand' : 'stat-icon-amber' },
        ].map(k => (
          <div key={k.label} className="stat-card">
            <div className={`stat-icon ${k.iconBg}`}>{k.icon}</div>
            <div>
              <div className="stat-value">{k.value}</div>
              <div className="stat-label">{k.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {(['overview', 'income', 'expenses'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="btn"
            style={{
              padding: '8px 16px',
              fontSize: 13,
              fontWeight: 600,
              borderRadius: 9,
              background: tab === t ? 'var(--brand)' : 'transparent',
              color: tab === t ? 'white' : 'var(--ink-muted)',
              border: tab === t ? '1px solid var(--brand)' : '1px solid transparent',
              cursor: 'pointer',
            }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="panel">
          <div className="panel-head"><h3>Income vs Expenses \u2014 Last 6 Months</h3></div>
          {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner /></div> : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, background: 'var(--surface)', color: 'var(--ink)' }}
                  formatter={(v: number) => fmt.currency(v, currency)} />
                <Bar dataKey="income" fill="var(--brand)" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="var(--danger)" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}

      {tab === 'income' && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          <Table columns={incCols} data={income} keyExtractor={r => r.id} loading={loading} />
        </div>
      )}

      {tab === 'expenses' && (
        <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
          <Table columns={expCols} data={expenses} keyExtractor={r => r.id} loading={loading} />
        </div>
      )}

      <Modal open={modal === 'income'} onClose={() => setModal(null)} title="Add Income" size="sm">
        <EntryForm type="income" onDone={() => { setModal(null); load() }} />
      </Modal>
      <Modal open={modal === 'expense'} onClose={() => setModal(null)} title="Add Expense" size="sm">
        <EntryForm type="expense" onDone={() => { setModal(null); load() }} />
      </Modal>
    </div>
  )
}
