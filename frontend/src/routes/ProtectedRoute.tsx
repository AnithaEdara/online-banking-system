import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { ROUTES } from '../constants'
import { Skeleton } from '../components/ui'

export function ProtectedRoute() {
  const { isAuthenticated, user, restoreSession } = useAuth()
  const location = useLocation()
  const [checking, setChecking] = useState(isAuthenticated && !user)

  useEffect(() => {
    if (isAuthenticated && !user) {
      restoreSession().finally(() => setChecking(false))
    } else {
      setChecking(false)
    }
  }, [isAuthenticated, user, restoreSession])

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060D18] p-8">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="mx-auto h-12 w-48" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />
  }

  return <Outlet />
}
