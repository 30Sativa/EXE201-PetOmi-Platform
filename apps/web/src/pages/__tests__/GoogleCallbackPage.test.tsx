import { screen } from "@testing-library/react"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"

import { AuthContext } from "@/contexts/AuthContext"
import GoogleCallbackPage from "@/pages/GoogleCallbackPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const EXCHANGE = "GET /auth/exchange-code"

const renderCallback = () =>
  renderPage(
    <AuthContext.Provider value={{ user: null, isAuthenticated: false, setAuthFromTokens: vi.fn(), logout: vi.fn() }}>
      <Routes>
        <Route path="/auth/callback" element={<GoogleCallbackPage />} />
        <Route path="/dashboard/owner" element={<p>owner dashboard</p>} />
        <Route path="/login" element={<p>login page</p>} />
      </Routes>
    </AuthContext.Provider>,
    "/auth/callback?code=abc",
  )

describe("GoogleCallbackPage", () => {
  it("exchanges the code and opens the dashboard", async () => {
    const api = fakeApi({
      [EXCHANGE]: {
        accessToken: "a",
        refreshToken: "r",
        userId: "user-1",
        email: "an@example.com",
        isProfileCompleted: true,
        activeRole: "Owner",
        roles: ["Owner"],
      },
    })
    renderCallback()

    expect(await screen.findByText("owner dashboard")).toBeInTheDocument()
    expect(api.callsTo(EXCHANGE)[0].params).toEqual({ code: "abc" })
  })

  it("says why signing in did not work", async () => {
    fakeApi({ [EXCHANGE]: new Refusal(400, "Mã đăng nhập đã hết hạn.") })
    renderCallback()

    expect(await screen.findByText("Mã đăng nhập đã hết hạn.")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Đến trang đăng nhập" })).toHaveAttribute("href", "/login")
  })
})
