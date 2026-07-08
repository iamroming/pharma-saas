import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Pill, Users, Truck, ShoppingCart,
  Receipt, BarChart2, Settings, LogOut, Menu, X,
  Package, DollarSign, UserCheck, ChevronRight, Stethoscope, CreditCard,
  Sun, Moon, Building2, Lock, UserPlus, Leaf
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useSettings } from '@/context/SettingsContext'
import { useTheme } from '@/context/ThemeContext'
import { useSubscription } from '@/context/SubscriptionContext'
import SubscriptionBadge from '@/features/subscription/SubscriptionBadge'

const nav = [
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard', feature: '' },
  { to: '/app/branches', icon: Building2, label: 'Branches', feature: 'branches' },
  { to: '/app/medicines', icon: Pill, label: 'Medicines', feature: '' },
  { to: '/app/inventory', icon: Package, label: 'Inventory', feature: '' },
  { to: '/app/billing', icon: Receipt, label: 'POS Billing', feature: 'pos billing' },
  { to: '/app/sales', icon: ShoppingCart, label: 'Sales', feature: 'sales' },
  { to: '/app/purchases', icon: Truck, label: 'Purchases', feature: 'purchases' },
  { to: '/app/customers', icon: Users, label: 'Customers', feature: 'customers' },
  { to: '/app/suppliers', icon: UserCheck, label: 'Suppliers', feature: 'suppliers' },
  { to: '/app/doctors', icon: Stethoscope, label: 'Doctors', feature: 'doctors' },
  { to: '/app/homeopathy', icon: Leaf, label: 'Homeopathy', feature: '' },
  { to: '/app/accounting', icon: DollarSign, label: 'Accounting', feature: 'accounting' },
  { to: '/app/employees', icon: Users, label: 'Employees', feature: 'employees' },
  { to: '/app/team', icon: UserPlus, label: 'Team', feature: '' },
  { to: '/app/reports', icon: BarChart2, label: 'Reports', feature: 'reports' },
  { to: '/app/settings', icon: Settings, label: 'Settings', feature: 'settings' },
  { to: '/app/subscription', icon: CreditCard, label: 'Subscription', feature: '' },
]

export default function Shell() {
  const { profile, signOut, isOwner, branchId } = useAuth()
  const { settings } = useSettings()
  const { theme, toggle } = useTheme()
  const { hasFeature } = useSubscription()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex h-screen bg-bg overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-20 lg:hidden"
          style={{ background: 'rgba(0,0,0,.5)', backdropFilter: 'blur(2px)' }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-[240px] flex flex-col
          transition-transform duration-200 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          background: 'var(--surface)',
          borderRight: '1px solid var(--border)',
          padding: '20px 14px',
        }}
      >
        {/* Brand */}
        <div className="flex items-center gap-2.5" style={{ padding: '4px 8px 20px' }}>
          <div
            className="flex items-center justify-center flex-shrink-0"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'var(--brand)',
              color: 'white',
              boxShadow: '0 0 0 3px var(--brand-tint)',
            }}
          >
            <Pill size={20} />
          </div>
          <div className="flex-1 min-w-0">
            <span
              className="block truncate"
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                fontSize: 15,
                lineHeight: 1.2,
                color: 'var(--ink)',
              }}
            >
              {settings?.business_name ?? 'MedCount'}
            </span>
            {!isOwner && profile?.branch_name && (
              <span
                className="block truncate"
                style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}
              >
                {profile.branch_name}
              </span>
            )}
            {isOwner && (
              <span
                className="block truncate"
                style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}
              >
                Pharmacy Management
              </span>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex flex-col gap-0.5 flex-1 overflow-y-auto">
          {nav
            .filter(({ to }) => {
              if (!isOwner) {
                if (to === '/app/branches' || to === '/app/team') return false
              }
              return true
            })
            .map(({ to, icon: Icon, label, feature }) => {
              const locked = feature !== '' && !hasFeature(feature)
              if (locked) {
                return (
                  <button
                    key={to}
                    onClick={() => { navigate('/app/subscription'); setOpen(false) }}
                    className="sidebar-link opacity-50 hover:opacity-100"
                    title={`Upgrade to unlock ${label}`}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                    <Lock size={10} className="ml-auto" style={{ color: 'var(--amber)' }} />
                  </button>
                )
              }
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/app'}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={17} />
                  <span>{label}</span>
                </NavLink>
              )
            })}
        </nav>

        {/* User */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
          <div className="flex items-center gap-2">
            <div className="flex-1 min-w-0">
              {profile?.full_name && (
                <div
                  className="truncate"
                  style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)' }}
                >
                  {profile.full_name}
                </div>
              )}
              <div
                className="truncate"
                style={{ fontSize: 11, color: 'var(--ink-muted)' }}
              >
                {profile?.role ?? 'user'}
              </div>
            </div>
            <button
              onClick={signOut}
              className="icon-btn"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minWidth: 0 }}>
        {/* Topbar */}
        <header
          className="flex items-center gap-4 px-4 lg:px-6 flex-shrink-0"
          style={{
            height: 56,
            background: 'var(--surface)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <button
            className="lg:hidden icon-btn"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          <SubscriptionBadge />
          <button
            onClick={toggle}
            className="icon-btn"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </header>

        {/* Page */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-5 lg:p-7 max-w-[1280px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
