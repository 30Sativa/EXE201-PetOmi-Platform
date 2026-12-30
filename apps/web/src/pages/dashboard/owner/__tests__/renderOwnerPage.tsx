import type { ReactNode } from "react"
import { Route, Routes, useLocation } from "react-router-dom"
import { vi } from "vitest"

import { AuthContext } from "@/contexts/AuthContext"
import { renderPage } from "@/test/renderPage"
import type { User } from "@/types"

export const owner: User = { id: "u1", email: "mai@petomi.test", role: "Owner", activeRole: "Owner", roles: ["Owner"] }

function OtherPage() {
  return <p>trang {useLocation().pathname}</p>
}

/** Renders a page for a signed-in owner. Data stays fresh, as in the app: only an explicit refresh loads it again. */
export function renderOwnerPage(page: ReactNode, { route = "/", path = route.split("?")[0], user = owner } = {}) {
  const rendered = renderPage(
    <AuthContext.Provider value={{ user, isAuthenticated: true, setAuthFromTokens: vi.fn(), logout: vi.fn() }}>
      <Routes>
        <Route path={path} element={page} />
        <Route path="*" element={<OtherPage />} />
      </Routes>
    </AuthContext.Provider>,
    route,
  )
  rendered.queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 5 * 60_000 } })
  return rendered
}
