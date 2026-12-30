import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminUsersPage from "@/pages/dashboard/AdminUsersPage"
import { adminUser } from "@/test/adminData"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const table = async () => within(await screen.findByRole("table"))

describe("AdminUsersPage", () => {
  it("counts all active and locked users, not only those of the page", async () => {
    const totals: Record<string, number> = { undefined: 45, true: 42, false: 3 }
    fakeApi({
      "GET /admin/users": ({ params }: ApiCall) => pageOf([adminUser()], { totalRecords: totals[String(params.isActive)] }),
    })

    renderPage(<AdminUsersPage />)

    expect(await screen.findByText("42")).toBeInTheDocument()
    expect(screen.getByText("3")).toBeInTheDocument()
    expect(screen.getByText("45")).toBeInTheDocument()
  })

  it("loads as many users as chosen", async () => {
    const api = fakeApi({ "GET /admin/users": pageOf([adminUser()], { totalRecords: 45 }) })
    renderPage(<AdminUsersPage />)

    await userEvent.selectOptions(await screen.findByRole("combobox"), "20")

    await waitFor(() => expect(api.callsTo("GET /admin/users").at(-1)?.params).toMatchObject({ page: 1, pageSize: 20 }))
  })

  it("searches once, after the typing", async () => {
    const api = fakeApi({ "GET /admin/users": pageOf([adminUser()]) })
    renderPage(<AdminUsersPage />)
    await (await table()).findByText("Nguyễn An")

    await userEvent.type(screen.getByPlaceholderText("Tìm kiếm email, tên..."), "nguyen")

    await waitFor(() => expect(api.calls.some((call) => call.params.search === "nguyen")).toBe(true))
    expect(api.calls.filter((call) => call.params.search)).toHaveLength(1)
  })

  it("locks an account after a confirmation", async () => {
    const api = fakeApi({
      "GET /admin/users": pageOf([adminUser()]),
      "POST /admin/users/user-1/toggle-status": adminUser({ isActive: false }),
    })
    renderPage(<AdminUsersPage />)

    await userEvent.click(await (await table()).findByRole("button", { name: "Khóa Nguyễn An" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Khóa" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(api.callsTo("POST /admin/users/user-1/toggle-status")[0].body).toEqual({ isActive: false })
  })

  it("says why an account was not locked", async () => {
    fakeApi({
      "GET /admin/users": pageOf([adminUser()]),
      "POST /admin/users/user-1/toggle-status": new Refusal(404, "Không tìm thấy người dùng."),
    })
    renderPage(<AdminUsersPage />)

    await userEvent.click(await (await table()).findByRole("button", { name: "Khóa Nguyễn An" }))
    await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Khóa" }))

    expect(await screen.findByText("Không tìm thấy người dùng.")).toBeInTheDocument()
  })

  it("does not take a failure for an empty list", async () => {
    fakeApi({ "GET /admin/users": new Refusal(500) })

    renderPage(<AdminUsersPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không có người dùng nào")).not.toBeInTheDocument()
  })
})
