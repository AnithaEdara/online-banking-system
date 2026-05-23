import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useMemo } from 'react'
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  History,
  Users,
  Bell,
  Settings,
  UserCircle,
  Shield,
  BarChart3,
  FileText,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react'
import { ROUTES, ROLES } from '../constants'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { Button } from '../components/ui'

const userLinks = [
  { to: ROUTES.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTES.ACCOUNTS, label: 'Accounts', icon: Wallet },
  { to: ROUTES.TRANSFER, label: 'Transfer', icon: ArrowLeftRight },
  { to: ROUTES.TRANSACTIONS, label: 'Transactions', icon: History },
  { to: ROUTES.BENEFICIARIES, label: 'Beneficiaries', icon: Users },
  { to: ROUTES.NOTIFICATIONS, label: 'Notifications', icon: Bell },
  { to: ROUTES.SETTINGS, label: 'Settings', icon: Settings },
  { to: ROUTES.PROFILE, label: 'Profile', icon: UserCircle },
]

const adminLinks = [
  { to: ROUTES.ADMIN.DASHBOARD, label: 'Admin', icon: Shield },
  { to: ROUTES.ADMIN.USERS, label: 'Users', icon: Users },
  { to: ROUTES.ADMIN.TRANSACTIONS, label: 'Monitoring', icon: History },
  { to: ROUTES.ADMIN.ANALYTICS, label: 'Analytics', icon: BarChart3 },
  { to: ROUTES.ADMIN.REPORTS, label: 'Reports', icon: FileText },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const { isDark, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const links = useMemo(
    () => (user?.role === ROLES.ADMIN ? [...userLinks, ...adminLinks] : userLinks),
    [user?.role],
  )

  const handleLogout = async () => {
    await logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <div className="flex min-h-screen bg-[#060D18]">
      <aside className="glass-sidebar hidden w-72 shrink-0 flex-col p-6 lg:flex">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C9A227]/80">Nova Bank</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Private Banking</h1>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${isActive ? 'bg-[#C9A227]/15 text-[#E4C65A]' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-2 border-t border-white/10 pt-4">
          <p className="truncate text-xs text-slate-400">{user?.email}</p>
          <div className="flex gap-2">
            <Button variant="secondary" className="flex-1" onClick={toggleTheme}>
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" className="flex-1 text-slate-300" onClick={handleLogout}>
              <LogOut className="h-4 w-4" /> Logout
            </Button>
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="glass-panel mx-4 mt-4 flex items-center justify-between px-6 py-4 lg:mx-8">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Welcome back</p>
            <p className="font-semibold">{user?.fullName ?? 'Nova Client'}</p>
          </div>
          <BadgePlaceholder />
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function BadgePlaceholder() {
  return (
    <span className="rounded-full border border-[#C9A227]/30 bg-[#C9A227]/10 px-3 py-1 text-xs text-[#E4C65A]">
      Premium
    </span>
  )
}
