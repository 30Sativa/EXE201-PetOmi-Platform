import { Navigate, Outlet, useLocation } from "react-router-dom"

import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import { useAuth } from "@/contexts/AuthContext"
import { useMe } from "@/hooks/useAuthQueries"

export function RequireAuth() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const me = useMe(isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (location.pathname === "/set-password") {
    return <Outlet />
  }

  if (!me.data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        {me.isError ? <ErrorState error={me.error} onRetry={me.refetch} /> : <LoadingSpinner size="lg" />}
      </div>
    )
  }

  if (!me.data.hasPassword) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`)
    return <Navigate to={`/set-password?next=${next}`} replace />
  }

  return <Outlet />
}
