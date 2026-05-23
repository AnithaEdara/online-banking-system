import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import type { RootState } from '../redux/store'
import type { Role } from '../constants'
import { ROUTES } from '../constants'

export function RoleRoute({ roles }: { roles: Role[] }) {
  const user = useSelector((s: RootState) => s.auth.user)

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  const hasRole = roles.some((role) => user.roles.includes(role) || user.role === role)

  if (!hasRole) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <Outlet />
}
