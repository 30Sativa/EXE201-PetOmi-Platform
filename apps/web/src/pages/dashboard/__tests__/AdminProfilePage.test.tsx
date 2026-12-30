import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { AuthContext } from "@/contexts/AuthContext"
import AdminProfilePage from "@/pages/dashboard/AdminProfilePage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"
import type { User } from "@/types"

const profile = {
  profileId: "profile-1",
  userId: "user-1",
  fullName: "Nguyễn An",
  phone: "0912345678",
  avatarUrl: null,
  dateOfBirth: "1990-05-01",
  gender: "Female",
  address: "1 Lê Lợi",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: null,
}
const user: User = { id: "user-1", email: "admin@example.com", role: "Admin", activeRole: "Admin", roles: ["Admin"] }

const renderProfile = () =>
  renderPage(
    <AuthContext.Provider value={{ user, isAuthenticated: true, setAuthFromTokens: vi.fn(), logout: vi.fn() }}>
      <AdminProfilePage />
    </AuthContext.Provider>,
  )

describe("AdminProfilePage", () => {
  it("can remove the phone number and the address", async () => {
    const api = fakeApi({ "GET /profile": profile, "PUT /profile": profile })
    renderProfile()

    await userEvent.clear(await screen.findByLabelText("Số điện thoại"))
    await userEvent.clear(screen.getByLabelText("Địa chỉ"))
    await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))

    expect(await screen.findByText("Đã cập nhật hồ sơ.")).toBeInTheDocument()
    expect(api.callsTo("PUT /profile")[0].body).toMatchObject({ phone: "", address: "", gender: "Female" })
  })

  it("does not offer to remove a gender, which the API would ignore", async () => {
    fakeApi({ "GET /profile": profile })
    renderProfile()

    expect(await screen.findByLabelText("Giới tính")).toHaveValue("Female")
    expect(screen.queryByRole("option", { name: "Chưa cập nhật" })).not.toBeInTheDocument()
  })

  it("says why the profile was refused and keeps what was typed", async () => {
    fakeApi({ "GET /profile": profile, "PUT /profile": new Refusal(400, "Số điện thoại không hợp lệ") })
    renderProfile()

    await userEvent.type(await screen.findByLabelText("Số điện thoại"), "x")
    await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))

    expect(await screen.findByText("Số điện thoại không hợp lệ")).toBeInTheDocument()
    expect(screen.getByLabelText("Số điện thoại")).toHaveValue("0912345678x")
  })

  it("does not show an empty form when the profile cannot be loaded", async () => {
    fakeApi({ "GET /profile": new Refusal(500) })
    renderProfile()

    await waitFor(() => expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument())
    expect(screen.queryByLabelText("Số điện thoại")).not.toBeInTheDocument()
  })
})
