import { useEffect, useState, useCallback } from 'react'
import { Plus, Users, Pencil, Trash2, DollarSign } from 'lucide-react'
import { Employee, SalaryPayment } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import Table from '@/components/Table'
import Confirm from '@/components/Confirm'
import Empty from '@/components/Empty'
import Spinner from '@/components/Spinner'
import { apiFetch } from '@/lib/api'
import { useSubscription } from '@/context/SubscriptionContext'

function EmployeeForm({ emp, onDone }: { emp: Employee | null; onDone: () => void }) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: emp?.name ?? '', role: emp?.role ?? '', salary: emp?.salary ?? '' })
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const payload = { name: form.name, role: form.role, salary: Number(form.salary) }
    try {
      if (emp) {
        await apiFetch(`/api/employees/${emp.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        })
      } else {
        await apiFetch('/api/employees', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
      }
      setSaving(false)
      toast(emp ? 'Employee updated' : 'Employee added')
      onDone()
    } catch (err: unknown) {
      setSaving(false)
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    }
  }

  return (
    <form onSubmit={save}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label className="label">Full Name *</label>
          <input required className="input" value={form.name} onChange={e => set('name', e.target.value)} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label className="label">Role</label>
            <input className="input" value={form.role} onChange={e => set('role', e.target.value)} placeholder="Pharmacist, Manager..." />
          </div>
          <div>
            <label className="label">Monthly Salary (\u20B9)</label>
            <input required type="number" min="0" className="input" value={form.salary} onChange={e => set('salary', e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : emp ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </div>
    </form>
  )
}

function PaySalaryForm({ emp, onDone }: { emp: Employee; onDone: () => void }) {
  const { toast } = useToast()
  const [saving, setSaving] = useState(false)
  const [amount, setAmount] = useState(String(emp.salary))
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await apiFetch('/api/salary_payments', {
        method: 'POST',
        body: JSON.stringify({ employee_id: emp.id, amount: Number(amount), month }),
      })
      setSaving(false)
      toast('Salary payment recorded')
      onDone()
    } catch (err: unknown) {
      setSaving(false)
      toast(err instanceof Error ? err.message : 'Save failed', 'error')
    }
  }

  return (
    <form onSubmit={save}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'var(--brand-tint)', borderRadius: 9, padding: 12, fontSize: 13, color: 'var(--brand)' }}>
          Paying salary to <strong>{emp.name}</strong> \u2014 standard: {fmt.currency(emp.salary)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div>
            <label className="label">Month</label>
            <input type="month" className="input" value={month} onChange={e => setMonth(e.target.value)} />
          </div>
          <div>
            <label className="label">Amount (\u20B9)</label>
            <input type="number" min="0" className="input" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner size="sm" /> : 'Record Payment'}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function Employees() {
  const { toast } = useToast()
  const { subscription } = useSubscription()
  const isPro = subscription?.plan_id === 'pro'
  const [employees, setEmployees] = useState<Employee[]>([])
  const [payments, setPayments] = useState<(SalaryPayment & { employees?: Employee })[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'add' | 'edit' | 'pay' | null>(null)
  const [selected, setSelected] = useState<Employee | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [tab, setTab] = useState<'list' | 'payments'>('list')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await apiFetch<{ data: { employees: Employee[]; payments: SalaryPayment[] } }>('/api/employees')
      setEmployees(res.data.employees ?? [])
      setPayments(res.data.payments ?? [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const proLimitReached = isPro && employees.length >= 20

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await apiFetch(`/api/employees/${deleteTarget.id}`, {
        method: 'DELETE',
      })
      toast('Employee removed')
      setDeleteTarget(null)
      load()
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : 'Delete failed', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const totalSalary = employees.reduce((s, e) => s + e.salary, 0)

  const empCols = [
    { key: 'name', header: 'Name', render: (e: Employee) => <span className="cell-title">{e.name}</span> },
    { key: 'role', header: 'Role', render: (e: Employee) => e.role ? <span className="chip chip-default">{e.role}</span> : '\u2014' },
    { key: 'salary', header: 'Monthly Salary', render: (e: Employee) => <span className="mono" style={{ fontWeight: 600 }}>{fmt.currency(e.salary)}</span> },
    {
      key: 'actions', header: '',
      render: (e: Employee) => (
        <div className="row-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => { setSelected(e); setModal('pay') }}>
            <DollarSign size={12} /> Pay
          </button>
          <button className="icon-btn" onClick={() => { setSelected(e); setModal('edit') }}><Pencil size={14} /></button>
          <button className="icon-btn icon-btn-danger" onClick={() => setDeleteTarget(e)}><Trash2 size={14} /></button>
        </div>
      )
    },
  ]

  const payCols = [
    { key: 'employee', header: 'Employee', render: (p: SalaryPayment & { employees?: Employee }) => p.employees?.name ?? '\u2014' },
    { key: 'month', header: 'Month', render: (p: SalaryPayment) => p.month },
    { key: 'amount', header: 'Amount', render: (p: SalaryPayment) => <span className="mono" style={{ fontWeight: 600, color: 'var(--brand)' }}>{fmt.currency(p.amount)}</span> },
    { key: 'created_at', header: 'Paid On', render: (p: SalaryPayment) => fmt.date(p.created_at) },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees & Payroll</h1>
          <p className="page-sub">
            Monthly salary bill: {fmt.currency(totalSalary)}
            {isPro && <span style={{ marginLeft: 8, color: proLimitReached ? 'var(--danger)' : 'var(--ink-muted)' }}>({employees.length}/20 employees)</span>}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => { setSelected(null); setModal('add') }} disabled={proLimitReached}>
          <Plus size={16} /> Add Employee
        </button>
      </div>

      {isPro && proLimitReached && (
        <div className="panel" style={{ background: 'var(--amber-tint)', borderColor: 'var(--amber)', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: 'var(--amber)' }}>
            <strong>Pro plan limit:</strong> Maximum 20 employees allowed.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {(['list', 'payments'] as const).map(t => (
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
            {t === 'list' ? 'Employees' : 'Payment History'}
          </button>
        ))}
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {tab === 'list' ? (
          employees.length === 0 && !loading
            ? <Empty icon={<Users size={40} />} title="No employees" action={<button className="btn btn-primary" onClick={() => setModal('add')}><Plus size={14} />Add Employee</button>} />
            : <Table columns={empCols} data={employees} keyExtractor={e => e.id} loading={loading} />
        ) : (
          payments.length === 0 && !loading
            ? <Empty icon={<DollarSign size={40} />} title="No salary payments yet" />
            : <Table columns={payCols} data={payments} keyExtractor={p => p.id} loading={loading} />
        )}
      </div>

      <Modal open={modal === 'add'} onClose={() => setModal(null)} title="Add Employee" size="sm">
        <EmployeeForm emp={null} onDone={() => { setModal(null); load() }} />
      </Modal>
      <Modal open={modal === 'edit'} onClose={() => setModal(null)} title="Edit Employee" size="sm">
        {selected && <EmployeeForm emp={selected} onDone={() => { setModal(null); load() }} />}
      </Modal>
      <Modal open={modal === 'pay'} onClose={() => setModal(null)} title="Pay Salary" size="sm">
        {selected && <PaySalaryForm emp={selected} onDone={() => { setModal(null); load() }} />}
      </Modal>
      <Confirm open={!!deleteTarget} title="Remove Employee" message={`Remove "${deleteTarget?.name}" from payroll?`}
        onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} danger />
    </div>
  )
}
