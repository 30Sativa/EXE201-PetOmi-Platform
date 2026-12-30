import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminRolesPage from "@/pages/dashboard/AdminRolesPage"
import { adminUser } from "@/test/adminData"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const catalog = {
  stats: { globalRoleCount: 3, clinicRoleCount: 0, totalPermissions: 0, assignedGlobalUsers: 1, assignedClinicStaff: 0 },
  globalRoles: [],
  clinicRoles: [],
}
const table = async () => within(await screen.findByRole("table"))

describe("AdminRolesPage", () => {
  it("lets the API choose the users with a role", async () => {
    const api = fakeApi({ "GET /admin/roles": catalog, "GET /admin/users": pageOf([adminUser()], { totalRecords: 45 }) })
    renderPage(<AdminRolesPage />)
    await (await table()).findByText("Nguyễn An")

    await userEvent.click(screen.getByRole("button", { name: "Bác sĩ" }))

    await waitFor(() => expect(api.callsTo("GET /admin/users").at(-1)?.params).toMatchObject({ role: "Vet", page: 1 }))
  })

  it("refreshes the role catalogue after a role was given", async () => {
    const api = fakeApi({
      "GET /admin/roles": catalog,
      "GET /admin/users": pageOf([adminUser()]),
      "POST /admin/users/user-1/assign-admin": adminUser({ roles: ["Owner", "Admin"] }),
    })
    renderPage(<AdminRolesPage />)

    await userEvent.click(await (await table()).findByRole("button", { name: /Gán Admin/ }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Gán Admin" }))

    await waitFor(() => expect(api.callsTo("GET /admin/roles")).toHaveLength(2))
    expect(screen.queryByText("Gán quyền Admin?")).not.toBeInTheDocument()
  })

  it("says why a role was not taken away", async () => {
    fakeApi({
      "GET /admin/roles": catalog,
      "GET /admin/users": pageOf([adminUser({ roles: ["Admin"] })]),
      "POST /admin/users/user-1/revoke-admin": new Refusal(400, "Bạn không thể thu hồi quyền của chính mình."),
    })
    renderPage(<AdminRolesPage />)

    await userEvent.click(await (await table()).findByRole("button", { name: /Thu hồi/ }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Thu hồi" }))

    expect(await screen.findByText("Bạn không thể thu hồi quyền của chính mình.")).toBeInTheDocument()
  })
})
