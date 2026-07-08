import { useEffect, useState, useCallback } from 'react'
import { Plus, Users, Mail, Building2, Trash2, Copy, Clock, CheckCircle, XCircle } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/components/Toast'
import { apiFetch } from '@/lib/api'
import { fmt } from '@/utils/format'
import Modal from '@/components/Modal'
import Empty from '@/components/Empty'
import Spinner from '@/components/Spinner'

interface Invite {
  id: number
  email: string
  branch_id: number
  branch_name: string
  invited_by_name: string
  token: string
  timing: string | null
  status: 'pending' | 'accepted' | 'expired'
  created_at: string
  expires_at: string
}

interface Branch {
  id: number
  name: string
}

export default function Team() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [invites, setInvites] = useState<Invite[]>([])
  const [branches, setBranches] = useState<Branch[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ email: '', branch_id: '', timing: '' })
  const [sending, setSending] = useState(false)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [invitesRes, branchesRes] = await Promise.all([
        apiFetch<Invite[]>(`/api/invites?supabase_uid=${user.uid}`),
        apiFetch<Branch[]>('/api/branches'),
      ])
      setInvites(invitesRes || [])
      setBranches(branchesRes || [])
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { load() }, [load])

  async function handleSendInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!form.email.trim() || !form.branch_id) {
      toast('Please fill in all fields', 'error')
      return
    }
    setSending(true)
    try {
      const result = await apiFetch<{ token: string }>('/api/invites', {
        method: 'POST',
        body: JSON.stringify({
          email: form.email.trim(),
          branch_id: Number(form.branch_id),
          supabase_uid: user?.uid,
          timing: form.timing.trim() || null,
        }),
      })
      toast('Invite sent successfully!')
      setForm({ email: '', branch_id: '', timing: '' })
      setModalOpen(false)
      if (result.token) {
        toast(`Invite code: ${result.token.slice(0, 12)}...`, 'info')
      }
      load()
    } catch (err: any) {
      toast(err.message || 'Failed to send invite', 'error')
    } finally {
      setSending(false)
    }
  }

  async function handleDeleteInvite(id: number) {
    try {
      await apiFetch(`/api/invites/${id}`, { method: 'DELETE' })
      toast('Invite deleted')
      load()
    } catch (err: any) {
      toast(err.message || 'Failed to delete invite', 'error')
    }
  }

  function copyToken(token: string) {
    navigator.clipboard.writeText(token)
    setCopiedToken(token)
    toast('Invite code copied!')
    setTimeout(() => setCopiedToken(null), 2000)
  }

  const statusConfig = {
    pending: { icon: Clock, color: 'var(--amber)', bg: 'var(--amber-tint)', label: 'Pending' },
    accepted: { icon: CheckCircle, color: 'var(--brand)', bg: 'var(--brand-tint)', label: 'Accepted' },
    expired: { icon: XCircle, color: 'var(--danger)', bg: 'var(--danger-tint)', label: 'Expired' },
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Team Management</h1>
          <p className="page-sub">Invite employees and manage branch access</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Invite Employee
        </button>
      </div>

      {/* Branch overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14, marginBottom: 24 }}>
        {branches.map(branch => {
          const branchInvites = invites.filter(i => i.branch_id === branch.id)
          const pending = branchInvites.filter(i => i.status === 'pending').length
          const accepted = branchInvites.filter(i => i.status === 'accepted').length
          return (
            <div key={branch.id} className="panel" style={{ padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ width: 40, height: 40, borderRadius: 9, background: 'var(--brand-tint)', color: 'var(--brand)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building2 size={18} />
                </div>
                <div>
                  <p style={{ fontWeight: 600, color: 'var(--ink)', fontSize: 14 }}>{branch.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{accepted} member{accepted !== 1 ? 's' : ''}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                <span style={{ color: 'var(--amber)' }}>{pending} pending</span>
                <span style={{ color: 'var(--brand)' }}>{accepted} active</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* Invites list */}
      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>Invites</h3>
        </div>
        {invites.length === 0 && !loading ? (
          <Empty
            icon={<Users size={40} />}
            title="No invites yet"
            description="Send your first invite to add a team member"
            action={<button className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={14} />Invite Employee</button>}
          />
        ) : (
          <div>
            {invites.map(invite => {
              const status = statusConfig[invite.status]
              const StatusIcon = status.icon
              return (
                <div key={invite.id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: status.bg, color: status.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <StatusIcon size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--ink)' }}>{invite.email}</p>
                    <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {invite.branch_name || 'Unknown branch'} \u2022 {status.label} \u2022 {fmt.date(invite.created_at)}
                      {invite.timing && <> \u2022 {invite.timing}</>}
                    </p>
                  </div>
                  {invite.status === 'pending' && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <button
                        onClick={() => copyToken(invite.token)}
                        className="icon-btn"
                        title="Copy invite code"
                      >
                        <Copy size={14} style={{ color: copiedToken === invite.token ? 'var(--brand)' : undefined }} />
                      </button>
                      <button
                        onClick={() => handleDeleteInvite(invite.id)}
                        className="icon-btn icon-btn-danger"
                        title="Delete invite"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Send Invite Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Invite Employee" size="sm">
        <form onSubmit={handleSendInvite}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label">Employee Email</label>
              <input
                type="email"
                required
                className="input"
                placeholder="employee@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="label">Assign to Branch</label>
              <select
                required
                className="input"
                value={form.branch_id}
                onChange={e => setForm(f => ({ ...f, branch_id: e.target.value }))}
              >
                <option value="">Select a branch...</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Work Timing (optional)</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. 9:00 AM - 6:00 PM"
                value={form.timing}
                onChange={e => setForm(f => ({ ...f, timing: e.target.value }))}
              />
            </div>
            <div style={{ background: 'var(--brand-tint)', borderRadius: 9, padding: 12, fontSize: 13, color: 'var(--brand)' }}>
              The employee will receive an invite code they can use to join this branch during signup.
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" onClick={() => setModalOpen(false)} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={sending} className="btn btn-primary">
                {sending ? <><Spinner size="sm" /> Sending...</> : <><Mail size={14} /> Send Invite</>}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  )
}
