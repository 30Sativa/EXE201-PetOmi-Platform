import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicBillingPage from "@/pages/dashboard/clinic/ClinicBillingPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, clinicOf, invoice, renderClinicPage } from "./clinicData"

const bucket = { count: 0, amount: 0 }

const shampoo = {
  itemId: "shampoo", itemName: "Sữa tắm", unit: "chai", quantity: 10, lowStockThreshold: 2, isLowStock: false,
  unitPrice: 50_000, expiryDate: null, imageUrl: null, imageCloudinaryPublicId: null, isExpired: false, isActive: true,
}

const unpaidOrder = {
  invoiceId: "i9", invoiceCode: "INV-9", appointmentId: null, orderId: "o9", clinicId: "c1", invoiceSource: "Order",
  finalAmount: 90_000, pendingDays: 2, paymentProvider: "Manual", paymentReference: null, createdAt: "2026-12-28T02:00:00Z",
}

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("Cashier"),
  "GET /invoices/billing-summary": {
    unpaidInvoiceCount: 1, totalUnpaidAmount: 90_000, pendingReconciliationCount: 0, pendingManualRefundCount: 0, todayVisitCount: 0,
    todayPaidRevenue: 0, lowStockItemCount: 0, aging0To7Days: bucket, aging8To30Days: bucket, aging31PlusDays: bucket,
  },
  "GET /invoices/billing-revenue-trend": { fromDate: "2026-12-24", toDate: "2026-12-30", totalRevenue: 0, points: [] },
  "GET /invoices/unpaid-aging": [] as unknown[],
  "GET /invoices/manual-refunds/pending": [],
  "GET /invoices/sepay/reconciliation": [] as unknown[],
  "GET /clinic/c1/inventory": [shampoo],
  "GET /appointments": pageOf([appointment({ status: "CheckedIn" })]),
  "GET /examinations/by-appointment/a1": { id: "e1", appointmentId: "a1", status: "Completed" },
})

const openPage = () => renderClinicPage(<ClinicBillingPage />, CLINIC_PERMISSIONS.VIEW_INVOICE)

const discounts = () => screen.getAllByLabelText(/Giảm giá/)

async function openInvoiceOfAppointment() {
  await screen.findByRole("option", { name: /Pet mochi/ })
  await userEvent.selectOptions(screen.getByLabelText(/Lịch hẹn cần thu/), "a1")
  await userEvent.click(screen.getByRole("button", { name: "Mở hóa đơn" }))
}

async function putShampooIntoCart() {
  await screen.findByRole("option", { name: /Sữa tắm/ })
  await userEvent.selectOptions(screen.getByLabelText("Mặt hàng trong kho"), "shampoo")
  await userEvent.click(screen.getByRole("button", { name: "Thêm" }))
}

/** An order with an invoice that changes its state like the one of the API. */
function shop() {
  let order = invoice({ id: "i2", appointmentId: null, orderId: "o1", invoiceSource: "Order", invoiceCode: "INV-2", finalAmount: 50_000 })
  const api = fakeApi({
    ...answers(),
    "POST /orders": { orderId: "o1" },
    "POST /invoices/auto-compose": () => order,
    "GET /invoices/by-order/o1": () => (order.status === "Cancelled" ? new Refusal(404) : order),
    "POST /invoices/i2/pay": () => {
      order = { ...order, status: "Paid", paymentMethod: "Cash", paidAmount: 50_000 }
      return true
    },
    "POST /invoices/i2/cancel": () => {
      order = { ...order, status: "Cancelled" }
      return true
    },
  })
  return api
}

async function sellShampoo() {
  await putShampooIntoCart()
  await userEvent.click(screen.getAllByRole("button", { name: "Tạo hóa đơn" }).at(-1)!)
  await screen.findByText("INV-2")
}

describe("ClinicBillingPage", () => {
  it("keeps the invoice of a sale on the screen when it is paid", async () => {
    const api = shop()
    openPage()
    await sellShampoo()

    await userEvent.click(screen.getByRole("button", { name: "Tiền mặt" }))
    await userEvent.click(screen.getByRole("button", { name: "Ghi nhận thanh toán" }))

    expect(await screen.findByText("Đã thanh toán")).toBeInTheDocument()
    expect(screen.getByText("INV-2")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Chuyển khoản" })).not.toBeInTheDocument()
    expect(api.callsTo("POST /invoices/i2/pay")[0].body).toEqual({ paymentMethod: "Cash", paidAmount: 50_000 })
  })

  it("offers no payment for the invoice of a sale that was cancelled", async () => {
    shop()
    openPage()
    await sellShampoo()

    await userEvent.click(screen.getByRole("button", { name: "Hủy" }))
    await userEvent.click(screen.getByRole("button", { name: "Hủy hóa đơn" }))

    expect(await screen.findByText(/Hóa đơn của đơn này đã hủy/)).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Tiền mặt" })).not.toBeInTheDocument()
  })

  it("opens an unpaid invoice of the queue", async () => {
    const api = fakeApi({
      ...answers(),
      "GET /invoices/by-order/o9": invoice({ id: "i9", invoiceCode: "INV-9", appointmentId: null, orderId: "o9" }),
    })
    api.answers["GET /invoices/unpaid-aging"] = [unpaidOrder]
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Mở hóa đơn INV-9" }))

    expect(await screen.findByRole("button", { name: "Tiền mặt" })).toBeInTheDocument()
  })

  it("takes 200.000 for two hundred thousand and does not guess what it cannot read", async () => {
    const api = fakeApi({
      ...answers(),
      "GET /invoices/by-appointment/a1": new Refusal(404),
      "POST /invoices/auto-compose": invoice(),
    })
    openPage()
    await openInvoiceOfAppointment()
    await screen.findByText("Chưa có hóa đơn")
    const compose = screen.getAllByRole("button", { name: "Tạo hóa đơn" })[0]

    await userEvent.clear(discounts()[0])
    await userEvent.type(discounts()[0], "hai trăm")
    await userEvent.click(compose)
    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập số tiền")
    expect(api.callsTo("POST /invoices/auto-compose")).toHaveLength(0)

    await userEvent.clear(discounts()[0])
    await userEvent.type(discounts()[0], "200.000")
    await userEvent.click(compose)
    await waitFor(() => expect(api.callsTo("POST /invoices/auto-compose")).toHaveLength(1))
    expect(api.callsTo("POST /invoices/auto-compose")[0].body).toMatchObject({ appointmentId: "a1", discountAmount: 200_000 })
  })

  it("does not give the discount of one customer to the next", async () => {
    const api = shop()
    openPage()
    await putShampooIntoCart()
    const discount = discounts().at(-1)!
    await userEvent.clear(discount)
    await userEvent.type(discount, "10000")
    await userEvent.click(screen.getAllByRole("button", { name: "Tạo hóa đơn" }).at(-1)!)
    await screen.findByText("INV-2")
    expect(api.callsTo("POST /invoices/auto-compose")[0].body).toMatchObject({ discountAmount: 10_000 })

    await putShampooIntoCart()
    await userEvent.click(screen.getAllByRole("button", { name: "Tạo hóa đơn" }).at(-1)!)

    await waitFor(() => expect(api.callsTo("POST /invoices/auto-compose")).toHaveLength(2))
    expect(api.callsTo("POST /invoices/auto-compose")[1].body).toMatchObject({ discountAmount: 0 })
  })

  it("makes no second order when only the invoice failed", async () => {
    const api = shop()
    const compose = api.answers["POST /invoices/auto-compose"]
    api.answers["POST /invoices/auto-compose"] = new Refusal(500)
    openPage()
    await putShampooIntoCart()
    await userEvent.click(screen.getAllByRole("button", { name: "Tạo hóa đơn" }).at(-1)!)
    expect(await screen.findByText("Không thể tạo hóa đơn bán hàng.")).toBeInTheDocument()

    api.answers["POST /invoices/auto-compose"] = compose
    await userEvent.click(await screen.findByRole("button", { name: "Tạo hóa đơn" }))

    expect(await screen.findByText("INV-2")).toBeInTheDocument()
    expect(api.callsTo("POST /orders")).toHaveLength(1)
  })

  it("shows that the invoice is paid when a colleague was faster", async () => {
    const api = fakeApi({
      ...answers(),
      "GET /invoices/by-appointment/a1": invoice(),
      "POST /invoices/i1/pay": () => {
        api.answers["GET /invoices/by-appointment/a1"] = invoice({ status: "Paid", paymentMethod: "BankTransfer", paidAmount: 250_000 })
        return new Refusal(409, "Hóa đơn đã được thanh toán.")
      },
    })
    openPage()
    await openInvoiceOfAppointment()

    await userEvent.click(await screen.findByRole("button", { name: "Tiền mặt" }))
    await userEvent.click(screen.getByRole("button", { name: "Ghi nhận thanh toán" }))

    expect(await screen.findByText("Hóa đơn đã được thanh toán.")).toBeInTheDocument()
    expect(await screen.findByText("Đã thanh toán")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(/Xác nhận hóa đơn/)).not.toBeInTheDocument())
  })

  it("keeps the open invoice while the cashier looks for the next appointment", async () => {
    fakeApi({ ...answers(), "GET /invoices/by-appointment/a1": invoice() })
    openPage()
    await openInvoiceOfAppointment()
    const pay = await screen.findByRole("button", { name: "Tiền mặt" })

    await userEvent.type(screen.getByLabelText(/Tìm lịch hẹn/), "M")

    expect(pay).toBeInTheDocument()
  })

  it("warns before taking money for an examination that is not finished", async () => {
    const api = fakeApi({ ...answers(), "GET /invoices/by-appointment/a1": invoice() })
    api.answers["GET /examinations/by-appointment/a1"] = { id: "e1", appointmentId: "a1", status: "InProgress" }
    openPage()
    await openInvoiceOfAppointment()

    await userEvent.click(await screen.findByRole("button", { name: "Tiền mặt" }))

    expect(await screen.findByText(/phiếu khám chưa hoàn tất/)).toBeInTheDocument()
  })

  it("goes on waiting for a QR payment after a reload and names how it was paid", async () => {
    const withQr = { paymentReference: "POM1", qrCodeUrl: "https://qr.test/1.png", bankCode: "VCB", bankAccountNo: "123" }
    const api = fakeApi({
      ...answers(),
      "GET /invoices/by-appointment/a1": invoice(withQr),
      "POST /invoices/i1/sepay/payment-request": { invoiceId: "i1", invoiceCode: "INV-1", finalAmount: 250_000, ...withQr },
      "GET /invoices/i1/sepay/payment-status": () => {
        api.answers["GET /invoices/by-appointment/a1"] = invoice({ ...withQr, status: "Paid", paymentMethod: "Cash", paidAmount: 250_000 })
        return { invoiceId: "i1", invoiceCode: "INV-1", status: "Paid", message: "Thanh toán thành công.", isFinal: true, finalAmount: 250_000 }
      },
    })
    openPage()
    await openInvoiceOfAppointment()

    await userEvent.click(await screen.findByRole("button", { name: "Mở QR" }))

    expect(await screen.findByText("Hóa đơn INV-1 đã thanh toán.")).toBeInTheDocument()
    expect(within(screen.getByRole("region")).getByText(/Tiền mặt/)).toBeInTheDocument()
    expect(within(screen.getByRole("dialog")).getByText("Thanh toán thành công")).toBeInTheDocument()
  })

  it("does not call a transfer with a wrong amount a payment", async () => {
    const api = fakeApi(answers())
    const transfer = {
      paymentTransactionId: "t1", providerTransactionId: "p1", transferType: "in", transferAmount: 10_000, transactionDate: null,
      referenceCode: null, transferContent: null, status: "AmountMismatch", invoiceId: "i1", invoiceCode: "INV-1", needsAttention: true,
    }
    api.answers["GET /invoices/sepay/reconciliation"] = [transfer, { ...transfer, paymentTransactionId: "t2", status: "Matched", invoiceCode: "INV-7" }]
    openPage()

    await userEvent.click(await screen.findByRole("button", { name: "Theo dõi" }))

    expect(await screen.findByText("INV-7")).toBeInTheDocument()
    expect(screen.queryByText("INV-1")).not.toBeInTheDocument()
  })

  it("does not call a failed request 'no debts'", async () => {
    const api = fakeApi(answers())
    api.answers["GET /invoices/unpaid-aging"] = new Refusal(500)
    openPage()

    expect(await screen.findByText("Chưa tải được hóa đơn chưa thu")).toBeInTheDocument()
    expect(screen.queryByText("Không có công nợ")).not.toBeInTheDocument()
  })
})
