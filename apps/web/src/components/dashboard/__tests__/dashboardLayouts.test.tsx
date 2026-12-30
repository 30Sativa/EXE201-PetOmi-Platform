import type { ReactElement } from "react"
import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { describe, expect, it, vi } from "vitest"

import AdminDashboardLayout from "@/components/dashboard/AdminDashboardLayout"
import ClinicDashboardLayout from "@/components/dashboard/ClinicDashboardLayout"
import OwnerDashboardLayout from "@/components/dashboard/OwnerDashboardLayout"
import { AuthContext } from "@/contexts/AuthContext"
import { NotificationContext } from "@/contexts/NotificationContext"
import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import { fakeApi } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"
import type { NotificationContextType } from "@/types"

const logout = vi.fn(async () => {})
const notifications = { notifications: [] as unknown[] } as NotificationContextType

function renderLayout(layout: ReactElement, path: string) {
  const user = { id: "user-1", email: "an@example.com", role: "Owner", activeRole: "Owner", roles: ["Owner"] }

  renderPage(
    <AuthContext.Provider value={{ user, isAuthenticated: true, setAuthFromTokens: vi.fn(), logout }}>
      <NotificationContext.Provider value={notifications}>
        <Routes>
          <Route element={layout}>
            <Route path={path} element={<p>page content</p>} />
          </Route>
          <Route path="/login" element={<p>login page</p>} />
        </Routes>
      </NotificationContext.Provider>
    </AuthContext.Provider>,
    path,
  )
}

/** The menu exists twice, beside the page and for phones above it. */
const menu = () => screen.getAllByRole("navigation")[0]

describe("dashboard layouts", () => {
  it("shows owners their name, the menu, notifications and the way to give feedback", async () => {
    fakeApi({
      "GET /profile": { fullName: "Nguyễn Văn An" },
      "GET /chat/subscription/status": { isPremium: true },
    })
    renderLayout(<OwnerDashboardLayout />, "/dashboard/owner")

    expect(await screen.findByText("Nguyễn Văn An")).toBeInTheDocument()
    expect(screen.getByText("an@example.com")).toBeInTheDocument()
    expect(screen.getByText("page content")).toBeInTheDocument()
    expect(within(menu()).getByRole("link", { name: "Tổng quan" })).toHaveAttribute("aria-current", "page")
    expect(within(menu()).getAllByRole("link")).toHaveLength(11)
    expect(screen.getByRole("link", { name: "Thông báo" })).toHaveAttribute("href", "/dashboard/owner/notifications")
    expect(screen.getByRole("link", { name: "Gửi góp ý" })).toHaveAttribute("href", "/dashboard/owner/feedback")
  })

  it("shows clinic staff only what they may open, and no button without a purpose", async () => {
    fakeApi({
      "GET /clinic/my-clinic": {
        clinicName: "Phòng khám Bình An",
        clinicRoleName: "Receptionist",
        clinicPermissions: [CLINIC_PERMISSIONS.VIEW_APPOINTMENTS],
      },
    })
    renderLayout(<ClinicDashboardLayout />, "/dashboard/clinic")

    expect(await screen.findByText("Phòng khám Bình An")).toBeInTheDocument()
    expect(within(menu()).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Tổng quan",
      "Lịch hẹn",
      "Tiếp nhận",
    ])
    expect(screen.queryByRole("button", { name: "Thông báo" })).not.toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Gửi góp ý" })).toHaveAttribute("href", "/dashboard/clinic/feedback")
  })

  it("shows admins their menu and signs them out", async () => {
    fakeApi({ "GET /profile": { fullName: "Quản trị" } })
    renderLayout(<AdminDashboardLayout />, "/dashboard/admin")
    expect(within(menu()).getAllByRole("link")).toHaveLength(14)
    expect(screen.getByRole("link", { name: "Thông báo" })).toHaveAttribute("href", "/dashboard/admin/alerts")
    expect(screen.queryByRole("link", { name: "Gửi góp ý" })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Đăng xuất" }))

    expect(logout).toHaveBeenCalledOnce()
    expect(await screen.findByText("login page")).toBeInTheDocument()
  })
})
