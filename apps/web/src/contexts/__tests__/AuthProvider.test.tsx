import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

import { DashboardRedirect } from "@/components/guards/DashboardRedirect"
import { RequireAuth } from "@/components/guards/RequireAuth"
import { RequireRole } from "@/components/guards/RequireRole"
import { useAuth } from "@/contexts/AuthContext"
import { AuthProvider } from "@/contexts/AuthProvider"
import { tokenStorage } from "@/lib/tokenStorage"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { expiredJwt, validJwt } from "@/test/jwt"

const me = { userId: "u1", email: "mai@petomi.test", hasPassword: true, roles: ["Owner"] }

let queryClient: QueryClient
let auth: ReturnType<typeof useAuth>

function CaptureAuth() {
  auth = useAuth()
  return null
}

function open(path: string) {
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CaptureAuth />
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/login" element={<p>login page</p>} />
            <Route path="/set-password" element={<p>password page</p>} />
            <Route element={<RequireAuth />}>
              <Route path="/dashboard" element={<DashboardRedirect />} />
              <Route path="/dashboard/owner" element={<p>owner page</p>} />
              <Route path="/dashboard/clinic" element={<p>clinic page</p>} />
              <Route element={<RequireRole role="Admin" />}>
                <Route path="/dashboard/admin" element={<p>admin page</p>} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>,
  )
}

describe("AuthProvider", () => {
  const live = validJwt({ activeRole: "Owner" })
  const onlyLive = (answer: unknown) => (call: ApiCall) => (call.token === live ? answer : new Refusal(401))

  beforeEach(() => {
    tokenStorage.setAccessToken(expiredJwt({ activeRole: "Owner" }))
    tokenStorage.setRefreshToken("refresh-1")
  })

  afterEach(() => localStorage.clear())

  it("keeps the user signed in when the page is reloaded after the access token expired", async () => {
    fakeApi({
      "GET /auth/me": onlyLive(me),
      "POST /auth/refresh-token": { accessToken: live, refreshToken: "refresh-2", activeRole: "Owner", roles: ["Owner"] },
    })

    open("/dashboard/owner")

    expect(await screen.findByText("owner page")).toBeInTheDocument()
  })

  it("goes to the login page when the session is over", async () => {
    fakeApi({ "GET /auth/me": new Refusal(401), "POST /auth/refresh-token": new Refusal(401) })

    open("/dashboard/owner")

    expect(await screen.findByText("login page")).toBeInTheDocument()
  })

  it("forgets what it loaded for the previous user", async () => {
    tokenStorage.setAccessToken(live)
    fakeApi({ "GET /auth/me": me })
    open("/login")
    queryClient.setQueryData(["profile"], { fullName: "Mai" })

    act(() => auth.setAuthFromTokens(validJwt({ activeRole: "Owner" }), "refresh-of-anh", { userId: "u2" }))

    expect(queryClient.getQueryData(["profile"])).toBeUndefined()
  })

  it("revokes the refresh token that is valid now, not the one from before the renewal", async () => {
    const server = fakeApi({
      "POST /auth/logout": onlyLive(null),
      "POST /auth/refresh-token": { accessToken: live, refreshToken: "refresh-2", activeRole: "Owner", roles: ["Owner"] },
    })
    open("/login")

    await act(() => auth.logout())

    expect(server.callsTo("POST /auth/logout").at(-1)?.body).toEqual({ refreshToken: "refresh-2" })
    expect(tokenStorage.getRefreshToken()).toBeNull()
    expect(auth.isAuthenticated).toBe(false)
  })

  it("shows the admin pages to admins only", async () => {
    tokenStorage.setAccessToken(live)
    fakeApi({ "GET /auth/me": me })

    open("/dashboard/admin")

    expect(await screen.findByText("owner page")).toBeInTheDocument()
    expect(screen.queryByText("admin page")).not.toBeInTheDocument()
  })

  it("opens the admin pages for an admin who is working as an owner", async () => {
    tokenStorage.setAccessToken(live)
    fakeApi({ "GET /auth/me": { ...me, roles: ["Owner", "Admin"] } })

    open("/dashboard/admin")

    expect(await screen.findByText("admin page")).toBeInTheDocument()
  })

  it("opens the owner pages for an admin whose role was taken away", async () => {
    tokenStorage.setAccessToken(validJwt({ activeRole: "Admin" }))
    fakeApi({ "GET /auth/me": { ...me, roles: [] } })

    open("/dashboard")

    expect(await screen.findByText("owner page")).toBeInTheDocument()
  })

  it("offers to try again when the server cannot be reached", async () => {
    tokenStorage.setAccessToken(live)
    const server = fakeApi({ "GET /auth/me": new Refusal(503) })
    open("/dashboard/owner")
    const retry = await screen.findByRole("button", { name: "Thử lại" })
    server.answers["GET /auth/me"] = me

    fireEvent.click(retry)

    expect(await screen.findByText("owner page")).toBeInTheDocument()
  })

  it("asks for a password first when the account has none", async () => {
    tokenStorage.setAccessToken(live)
    fakeApi({ "GET /auth/me": { ...me, hasPassword: false } })

    open("/dashboard/owner")

    expect(await screen.findByText("password page")).toBeInTheDocument()
  })

  it("finds the same dashboard after a reload as after signing in", async () => {
    tokenStorage.setAccessToken(live)
    fakeApi({ "GET /auth/me": { ...me, roles: ["Vet"] } })

    open("/dashboard")

    await waitFor(() => expect(screen.getByText("clinic page")).toBeInTheDocument())
  })
})
