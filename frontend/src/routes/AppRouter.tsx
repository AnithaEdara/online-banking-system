import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from '../layouts/PublicLayout'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { ProtectedRoute } from './ProtectedRoute'
import { RoleRoute } from './RoleRoute'
import { ROUTES, ROLES } from '../constants'
import { Skeleton } from '../components/ui'

const Landing = lazy(() => import('../pages/public/Landing'))
const Login = lazy(() => import('../pages/public/Login'))
const Register = lazy(() => import('../pages/public/Register'))
const ForgotPassword = lazy(() => import('../pages/public/ForgotPassword'))
const ResetPassword = lazy(() => import('../pages/public/ResetPassword'))
const Dashboard = lazy(() => import('../pages/user/Dashboard'))
const Accounts = lazy(() => import('../pages/user/Accounts'))
const Transfer = lazy(() => import('../pages/user/Transfer'))
const Transactions = lazy(() => import('../pages/user/Transactions'))
const Beneficiaries = lazy(() => import('../pages/user/Beneficiaries'))
const Notifications = lazy(() => import('../pages/user/Notifications'))
const Settings = lazy(() => import('../pages/user/Settings'))
const Profile = lazy(() => import('../pages/user/Profile'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const UserManagement = lazy(() => import('../pages/admin/UserManagement'))
const TransactionMonitoring = lazy(() => import('../pages/admin/TransactionMonitoring'))
const Analytics = lazy(() => import('../pages/admin/Analytics'))
const Reports = lazy(() => import('../pages/admin/Reports'))

function PageLoader() {
  return (
    <div className="space-y-4 p-8">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-48 w-full" />
    </div>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Landing />} />
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route path={ROUTES.REGISTER} element={<Register />} />
            <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPassword />} />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
              <Route path={ROUTES.ACCOUNTS} element={<Accounts />} />
              <Route path={ROUTES.TRANSFER} element={<Transfer />} />
              <Route path={ROUTES.TRANSACTIONS} element={<Transactions />} />
              <Route path={ROUTES.BENEFICIARIES} element={<Beneficiaries />} />
              <Route path={ROUTES.NOTIFICATIONS} element={<Notifications />} />
              <Route path={ROUTES.SETTINGS} element={<Settings />} />
              <Route path={ROUTES.PROFILE} element={<Profile />} />
              <Route element={<RoleRoute roles={[ROLES.ADMIN]} />}>
                <Route path={ROUTES.ADMIN.DASHBOARD} element={<AdminDashboard />} />
                <Route path={ROUTES.ADMIN.USERS} element={<UserManagement />} />
                <Route path={ROUTES.ADMIN.TRANSACTIONS} element={<TransactionMonitoring />} />
                <Route path={ROUTES.ADMIN.ANALYTICS} element={<Analytics />} />
                <Route path={ROUTES.ADMIN.REPORTS} element={<Reports />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
