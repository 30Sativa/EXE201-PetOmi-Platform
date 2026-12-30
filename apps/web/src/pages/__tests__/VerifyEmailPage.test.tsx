import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Route, Routes } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"

import { AuthContext } from "@/contexts/AuthContext"
import VerifyEmailPage from "@/pages/VerifyEmailPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

function open(search: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthContext.Provider value={{ user: null, isAuthenticated: false, setAuthFromTokens: vi.fn(), logout: vi.fn() }}>
        <MemoryRouter initialEntries={[`/verify-email${search}`]}>
          <Routes>
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/complete-profile" element={<p>profile page</p>} />
            <Route path="/login" element={<p>login page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  )
}

describe("VerifyEmailPage", () => {
  it("continues with the profile of the new user", async () => {
    fakeApi({ "GET /auth/verify-email": { accessToken: "a", refreshToken: "r", isProfileCompleted: false, activeRole: "Owner", roles: ["Owner"] } })

    open("?token=a%2Bb")

    expect(await screen.findByText("profile page")).toBeInTheDocument()
  })

  it("says why when the link does not work", async () => {
    fakeApi({ "GET /auth/verify-email": new Refusal(400, "Liên kết xác minh đã hết hạn.") })

    open("?token=old")

    expect(await screen.findByText("Liên kết xác minh đã hết hạn.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: /đăng nhập/i })).toHaveAttribute("href", "/login")
  })

  it("goes to the login page without a token", async () => {
    fakeApi({})

    open("")

    expect(await screen.findByText("login page")).toBeInTheDocument()
  })
})
