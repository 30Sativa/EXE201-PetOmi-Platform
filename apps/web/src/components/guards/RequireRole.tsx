import { Navigate, Outlet } from "react-router-dom"

import { useRoles } from "@/hooks/useAuthQueries"

/** Keeps people out of pages that would only show them refusals of the API. Goes inside `RequireAuth`. */
export function RequireRole({ role }: { role: string }) {
  return useRoles().includes(role) ? <Outlet /> : <Navigate to="/dashboard" replace />
}
