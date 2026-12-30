import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { AuthContext } from "@/contexts/AuthContext"
import AuthPage from "@/pages/AuthPage"
import { fakeApi, pending, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const LOGIN = "POST /auth/login"
const REGISTER = "POST /auth/register"

const session = {
  accessToken: "access-token",
  refreshToken: "refresh-token",
  userId: "user-1",
  email: "an@example.com",
  activeRole: "Owner",
  roles: ["Owner"],
  isProfileCompleted: true,
}

const setAuthFromTokens = vi.fn()

const renderAuth = (path = "/login") =>
  renderPage(
    <AuthContext.Provider value={{ user: null, isAuthenticated: false, setAuthFromTokens, logout: vi.fn() }}>
      <Routes>
        <Route path="/login" element={<AuthPage initialMode="login" />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route path="/dashboard/owner" element={<p>owner dashboard</p>} />
        <Route path="/dashboard/clinic" element={<p>clinic dashboard</p>} />
        <Route path="/dashboard/admin" element={<p>admin dashboard</p>} />
        <Route path="/complete-profile" element={<p>profile page</p>} />
      </Routes>
    </AuthContext.Provider>,
    path,
  )

async function logIn(email = "an@example.com", password = "password123") {
  await userEvent.type(screen.getByLabelText("Email"), email)
  await userEvent.type(screen.getByLabelText("Mật khẩu"), password)
  await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }))
}

async function register() {
  await userEvent.type(screen.getByLabelText("Email"), "an@example.com")
  await userEvent.type(screen.getByLabelText("Mật khẩu"), "password123")
  await userEvent.type(screen.getByLabelText("Xác nhận mật khẩu"), "password123")
  await userEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }))
}

beforeEach(() => setAuthFromTokens.mockClear())

describe("signing in", () => {
  it("sends the credentials with the device and keeps the session", async () => {
    const api = fakeApi({ [LOGIN]: session })
    renderAuth()

    await logIn()

    expect(await screen.findByText("owner dashboard")).toBeInTheDocument()
    expect(api.callsTo(LOGIN)[0].body).toMatchObject({
      email: "an@example.com",
      password: "password123",
      deviceFingerprint: expect.any(String),
      deviceName: expect.any(String),
      deviceType: expect.any(String),
    })
    expect(setAuthFromTokens).toHaveBeenCalledWith("access-token", "refresh-token", {
      userId: "user-1",
      email: "an@example.com",
      activeRole: "Owner",
      roles: ["Owner"],
    })
  })

  it.each([
    ["admin dashboard", { activeRole: "Admin", roles: ["Admin", "Owner"] }],
    ["clinic dashboard", { activeRole: "Vet", roles: ["Vet"] }],
    ["profile page", { isProfileCompleted: false }],
  ])("opens the %s", async (page, values) => {
    fakeApi({ [LOGIN]: { ...session, ...values } })
    renderAuth()

    await logIn()

    expect(await screen.findByText(page)).toBeInTheDocument()
  })

  it("checks the form before anything is sent", async () => {
    const api = fakeApi({ [LOGIN]: session })
    renderAuth()

    await logIn("an@example.com", "12345")

    expect(await screen.findByText("Mật khẩu phải có ít nhất 6 ký tự")).toBeInTheDocument()
    expect(api.callsTo(LOGIN)).toHaveLength(0)
  })

  it("says why it failed and forgets that while it tries again", async () => {
    const api = fakeApi({ [LOGIN]: new Refusal(401, "Email hoặc mật khẩu không đúng.") })
    renderAuth()
    await logIn()
    expect(await screen.findByText("Email hoặc mật khẩu không đúng.")).toBeInTheDocument()
    expect(setAuthFromTokens).not.toHaveBeenCalled()

    const nextTry = pending()
    api.answers[LOGIN] = nextTry.answer
    await userEvent.click(screen.getByRole("button", { name: "Đăng nhập" }))

    await waitFor(() => expect(nextTry.answer).toHaveBeenCalled())
    expect(screen.queryByText("Email hoặc mật khẩu không đúng.")).not.toBeInTheDocument()
  })

  it("sends the verification mail again and says why it cannot", async () => {
    const api = fakeApi({
      [LOGIN]: new Refusal(400, "Vui lòng xác minh email trước khi đăng nhập."),
      "POST /auth/resend-verification": new Refusal(400, "Vui lòng chờ 1 phút rồi thử lại."),
    })
    renderAuth()
    await logIn()

    await userEvent.click(await screen.findByRole("button", { name: "Gửi lại email xác thực" }))

    expect(await screen.findByText("Vui lòng chờ 1 phút rồi thử lại.")).toBeInTheDocument()
    expect(api.callsTo("POST /auth/resend-verification")[0].body).toEqual({ email: "an@example.com" })
  })

  it("shows the password on request", async () => {
    renderAuth()
    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "password")

    await userEvent.click(screen.getByRole("button", { name: "Hiện mật khẩu" }))

    expect(screen.getByLabelText("Mật khẩu")).toHaveAttribute("type", "text")
  })
})

describe("creating an account", () => {
  it("opens from the login form and sends no empty referral code", async () => {
    const api = fakeApi({ [REGISTER]: null })
    renderAuth()
    await userEvent.click(screen.getByRole("tab", { name: "Đăng ký" }))

    await register()

    expect(await screen.findByText(/Hãy kiểm tra email/)).toBeInTheDocument()
    expect(api.callsTo(REGISTER)[0].body).toEqual({
      email: "an@example.com",
      password: "password123",
      confirmPassword: "password123",
    })
  })

  it("never calls a success a failure, also when the form is sent again", async () => {
    const api = fakeApi({ [REGISTER]: null })
    renderAuth("/register")
    await register()
    expect(await screen.findByText("Đăng ký thành công")).toBeInTheDocument()

    const nextTry = pending()
    api.answers[REGISTER] = nextTry.answer
    await userEvent.click(screen.getByRole("button", { name: "Tạo tài khoản" }))

    await waitFor(() => expect(nextTry.answer).toHaveBeenCalled())
    expect(screen.queryByText("Chưa thể tạo tài khoản")).not.toBeInTheDocument()
  })
})
