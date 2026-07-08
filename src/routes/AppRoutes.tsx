import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shell from '@/layouts/Shell'
import ProtectedRoute from './ProtectedRoute'
import PlanGuard from '@/components/PlanGuard'
import Spinner from '@/components/Spinner'

const Landing = lazy(() => import('@/features/landing/Landing'))
const Login = lazy(() => import('@/features/auth/Login'))
const Register = lazy(() => import('@/features/auth/Register'))
const RoleSelect = lazy(() => import('@/features/auth/RoleSelect'))
const PharmacySetup = lazy(() => import('@/features/auth/PharmacySetup'))
const Dashboard = lazy(() => import('@/features/dashboard/Dashboard'))
const MedicinesPage = lazy(() => import('@/features/medicines/MedicinesPage'))
const Inventory = lazy(() => import('@/features/inventory/Inventory'))
const POS = lazy(() => import('@/features/billing/POS'))
const Sales = lazy(() => import('@/features/sales/Sales'))
const Purchases = lazy(() => import('@/features/purchases/Purchases'))
const Customers = lazy(() => import('@/features/customers/Customers'))
const Suppliers = lazy(() => import('@/features/suppliers/Suppliers'))
const Accounting = lazy(() => import('@/features/accounting/Accounting'))
const Employees = lazy(() => import('@/features/employees/Employees'))
const Reports = lazy(() => import('@/features/reports/Reports'))
const SettingsPage = lazy(() => import('@/features/settings/Settings'))
const SubscriptionPage = lazy(() => import('@/features/subscription/SubscriptionPage'))
const Branches = lazy(() => import('@/features/branches/Branches'))
const Doctors = lazy(() => import('@/features/doctors/Doctors'))
const Team = lazy(() => import('@/features/team/Team'))
const HomeopathyPage = lazy(() => import('@/features/homeopathy/HomeopathyPage'))

function PageSpinner() {
  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <Spinner size="lg" />
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageSpinner />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/role-select" element={<RoleSelect />} />
        <Route path="/setup" element={
          <ProtectedRoute>
            <PharmacySetup />
          </ProtectedRoute>
        } />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <Shell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="medicines" element={<MedicinesPage />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="billing" element={<PlanGuard feature="pos billing"><POS /></PlanGuard>} />
          <Route path="sales" element={<PlanGuard feature="sales"><Sales /></PlanGuard>} />
          <Route path="purchases" element={<PlanGuard feature="purchases"><Purchases /></PlanGuard>} />
          <Route path="customers" element={<PlanGuard feature="customers"><Customers /></PlanGuard>} />
          <Route path="suppliers" element={<PlanGuard feature="suppliers"><Suppliers /></PlanGuard>} />
          <Route path="accounting" element={<PlanGuard feature="accounting"><Accounting /></PlanGuard>} />
          <Route path="employees" element={<PlanGuard feature="employees"><Employees /></PlanGuard>} />
          <Route path="reports" element={<PlanGuard feature="reports"><Reports /></PlanGuard>} />
          <Route path="settings" element={<PlanGuard feature="settings"><SettingsPage /></PlanGuard>} />
          <Route path="subscription" element={<SubscriptionPage />} />
          <Route path="branches" element={<PlanGuard feature="branches"><Branches /></PlanGuard>} />
          <Route path="doctors" element={<PlanGuard feature="doctors"><Doctors /></PlanGuard>} />
          <Route path="team" element={<Team />} />
          <Route path="homeopathy" element={<HomeopathyPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
