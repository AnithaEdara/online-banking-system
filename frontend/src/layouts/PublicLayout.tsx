import { Outlet, Link, NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Shield, Sparkles } from 'lucide-react'
import { ROUTES } from '../constants'
import { Button } from '../components/ui'

const navLinks = [
  { to: ROUTES.HOME, label: 'Home', end: true },
  { to: `${ROUTES.HOME}#features`, label: 'Features', hash: true },
]

export function PublicLayout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#060D18]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to={ROUTES.HOME} className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Shield className="h-6 w-6 text-[#C9A227]" />
            <span className="gold-gradient-text">Nova</span>
            <span className="text-[var(--text-primary)]"> Bank</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-2 text-sm transition ${
                    isActive
                      ? 'bg-[#C9A227]/10 text-[#E4C65A]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link to={ROUTES.LOGIN}>
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link to={ROUTES.REGISTER}>
              <Button leftIcon={<Sparkles className="h-4 w-4" />}>Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      <motion.main
        className="mx-auto max-w-6xl px-6 pb-16 pt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Outlet />
      </motion.main>

      <footer className="border-t border-white/5 py-8 text-center text-sm text-[var(--text-muted)]">
        <p>© {new Date().getFullYear()} Nova Bank. Premium private banking.</p>
      </footer>
    </div>
  )
}
