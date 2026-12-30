import { Navigate } from "react-router-dom"

import { useRoles } from "@/hooks/useAuthQueries"
import { getDashboardPathForRole, resolvePreferredRole } from "@/lib/authRoles"

export function DashboardRedirect() {
  // Not the role in the access token: it may have been taken away since, and then `RequireRole` would send people back here.
  const preferredRole = resolvePreferredRole(null, useRoles())

  return <Navigate to={getDashboardPathForRole(preferredRole)} replace />
}
