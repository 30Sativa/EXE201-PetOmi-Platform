import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it } from "vitest"

import ForgotPasswordPage from "@/pages/ForgotPasswordPage"
import ResetPasswordPage from "@/pages/ResetPasswordPage"
import SetPasswordPage from "@/pages/SetPasswordPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const renderAt = (path: string) =>
  renderPage(
    <Routes>
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/set-password" element={<SetPasswordPage />} />
      <Route path="/dashboard/owner" element={<p>owner dashboard</p>} />
      <Route path="/complete-profile" element={<p>profile page</p>} />
    </Routes>,
    path,
  )

async function choosePassword(password: string, repeated: string, button: string) {
  await userEvent.type(screen.getByLabelText(/^Mật khẩu/), password)
  await userEvent.type(screen.getByLabelText(/^Xác nhận mật khẩu/), repeated)
  await userEvent.click(screen.getByRole("button", { name: button }))
}

describe("ForgotPasswordPage", () => {
  it("sends the mail", async () => {
    const api = fakeApi({ "POST /auth/forgot-password": null })
    renderAt("/forgot-password")

    await userEvent.type(screen.getByLabelText("Email"), "an@example.com")
    await userEvent.click(screen.getByRole("button", { name: "Gửi email khôi phục" }))

    expect(await screen.findByText("Kiểm tra hộp thư của bạn")).toBeInTheDocument()
    expect(api.callsTo("POST /auth/forgot-password")[0].body).toEqual({ email: "an@example.com" })
  })
})

describe("ResetPasswordPage", () => {
  const RESET = "POST /auth/reset-password"

  it("sends the new password with the token of the mail", async () => {
    const api = fakeApi({ [RESET]: null })
    renderAt("/reset-password?token=abc")

    await choosePassword("password123", "password123", "Đặt lại mật khẩu")

    expect(await screen.findByText("Mật khẩu đã được cập nhật")).toBeInTheDocument()
    expect(api.callsTo(RESET)[0].body).toEqual({
      token: "abc",
      newPassword: "password123",
      confirmPassword: "password123",
    })
  })

  it("says why the password was refused", async () => {
    fakeApi({ [RESET]: new Refusal(400, "Liên kết đã hết hạn.") })
    renderAt("/reset-password?token=abc")

    await choosePassword("password123", "password123", "Đặt lại mật khẩu")

    expect(await screen.findByText("Liên kết đã hết hạn.")).toBeInTheDocument()
  })

  it("does not send two different passwords", async () => {
    const api = fakeApi({ [RESET]: null })
    renderAt("/reset-password?token=abc")

    await choosePassword("password123", "password124", "Đặt lại mật khẩu")

    expect(await screen.findByText("Mật khẩu xác nhận không khớp")).toBeInTheDocument()
    expect(api.callsTo(RESET)).toHaveLength(0)
  })

  it("asks for a new link when the token is missing", () => {
    renderAt("/reset-password")

    expect(screen.getByRole("link", { name: "Yêu cầu liên kết mới" })).toHaveAttribute("href", "/forgot-password")
  })
})

describe("SetPasswordPage", () => {
  it.each([
    ["owner dashboard", "/set-password?next=%2Fdashboard%2Fowner"],
    ["profile page", "/set-password"],
    ["profile page", "/set-password?next=https%3A%2F%2Fevil.example"],
  ])("opens the %s afterwards (%s)", async (page, path) => {
    fakeApi({ "POST /auth/set-password": null })
    renderAt(path)

    await choosePassword("password123", "password123", "Lưu mật khẩu")

    expect(await screen.findByText(page)).toBeInTheDocument()
  })
})
