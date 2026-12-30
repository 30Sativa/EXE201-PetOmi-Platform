import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicInventoryPage from "@/pages/dashboard/clinic/ClinicInventoryPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import type { InventoryItemResponse } from "@/types"

import { clinicOf, renderClinicPage } from "./clinicData"

const shampoo: InventoryItemResponse = {
  itemId: "shampoo", itemName: "Sữa tắm", unit: "chai", quantity: 10, lowStockThreshold: 2, isLowStock: false,
  unitPrice: 50_000, expiryDate: null, imageUrl: null, imageCloudinaryPublicId: null, isExpired: false, isActive: true,
}

const openPage = () => renderClinicPage(<ClinicInventoryPage />, CLINIC_PERMISSIONS.VIEW_INVENTORY)

describe("ClinicInventoryPage", () => {
  it("shows a cashier the stock without the changes that only the owner may make", async () => {
    fakeApi({ "GET /clinic/my-clinic": clinicOf("Cashier"), "GET /clinic/c1/inventory": [shampoo] })
    openPage()

    expect(await screen.findByText("Sữa tắm")).toBeInTheDocument()
    for (const name of ["Nhập", "Xuất", "Xóa Sữa tắm", "Thêm mặt hàng"]) {
      expect(screen.queryByRole("button", { name })).not.toBeInTheDocument()
    }
  })

  it("adds an item with the price and the threshold that were typed", async () => {
    const api = fakeApi({
      "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
      "GET /clinic/c1/inventory": [],
      "POST /clinic/c1/inventory": shampoo,
    })
    openPage()
    const add = await screen.findByRole("button", { name: "Thêm mặt hàng" })
    await userEvent.type(screen.getByLabelText(/Tên mặt hàng/), "Sữa tắm")
    await userEvent.clear(screen.getByLabelText(/Ngưỡng cảnh báo/))
    await userEvent.type(screen.getByLabelText(/Ngưỡng cảnh báo/), "0")

    await userEvent.type(screen.getByLabelText(/Đơn giá/), "năm mươi")
    await userEvent.click(add)
    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập giá")
    expect(api.callsTo("POST /clinic/c1/inventory")).toHaveLength(0)

    await userEvent.clear(screen.getByLabelText(/Đơn giá/))
    await userEvent.type(screen.getByLabelText(/Đơn giá/), "50.000")
    await userEvent.click(add)
    await waitFor(() => expect(api.callsTo("POST /clinic/c1/inventory")).toHaveLength(1))
    expect(api.callsTo("POST /clinic/c1/inventory")[0].body).toMatchObject({ unitPrice: 50_000, lowStockThreshold: 0 })
  })

  it("shows the stock of now when less is left than the page knew", async () => {
    const api = fakeApi({
      "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
      "GET /clinic/c1/inventory": [shampoo],
      "POST /clinic/c1/inventory/shampoo/stock-out": () => {
        api.answers["GET /clinic/c1/inventory"] = [{ ...shampoo, quantity: 3 }]
        return new Refusal(400, "Tồn kho không đủ.")
      },
    })
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Xuất" }))
    const dialog = within(screen.getByRole("dialog"))
    expect(dialog.getByLabelText(/Số lượng/)).toHaveValue("1")
    await userEvent.clear(dialog.getByLabelText(/Số lượng/))
    await userEvent.type(dialog.getByLabelText(/Số lượng/), "8")
    await userEvent.click(dialog.getByRole("button", { name: "Xác nhận" }))

    expect(await screen.findByText("Tồn kho không đủ.")).toBeInTheDocument()
    expect(await dialog.findByText(/tồn hiện tại 3 chai/)).toBeInTheDocument()
    await waitFor(() => expect(dialog.getByRole("button", { name: "Xác nhận" })).toBeEnabled())
    await userEvent.click(dialog.getByRole("button", { name: "Xác nhận" }))
    expect(await dialog.findByRole("alert")).toHaveTextContent("Chỉ còn 3.")
  })

  it("does not carry the amount of one item over to the next", async () => {
    fakeApi({ "GET /clinic/my-clinic": clinicOf("ClinicOwner"), "GET /clinic/c1/inventory": [shampoo] })
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Nhập" }))
    await userEvent.type(screen.getByLabelText(/Số lượng/), "5")
    expect(screen.getByLabelText(/Số lượng/)).toHaveValue("15")
    await userEvent.click(screen.getByRole("button", { name: "Hủy" }))
    await userEvent.click(screen.getByRole("button", { name: "Nhập" }))

    expect(screen.getByLabelText(/Số lượng/)).toHaveValue("1")
  })

  it("does not call a failed request an empty stock", async () => {
    fakeApi({ "GET /clinic/my-clinic": clinicOf("Cashier"), "GET /clinic/c1/inventory": new Refusal(500) })
    openPage()

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không có mặt hàng")).not.toBeInTheDocument()
  })
})
