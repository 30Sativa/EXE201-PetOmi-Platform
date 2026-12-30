import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicReconciliationPage from "@/pages/dashboard/clinic/ClinicReconciliationPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import type { InvoiceAgingItemResponse, SePayReconciliationItemResponse } from "@/types"

import { clinicOf, renderClinicPage } from "./clinicData"

const transfer = (changes: Partial<SePayReconciliationItemResponse> = {}): SePayReconciliationItemResponse => ({
  paymentTransactionId: "t1", providerTransactionId: "sp1", transferType: "in", transferAmount: 250_000,
  transactionDate: "2026-12-30T02:00:00Z", referenceCode: "FT1", transferContent: null, status: "Unmapped",
  invoiceId: null, invoiceCode: null, invoiceFinalAmount: null, reviewNote: null, reviewedByUserId: null, reviewedAt: null,
  pendingMinutes: 5, alertAfterMinutes: 15, needsAttention: false,
  ...changes,
})

const unpaid = (invoiceId: string, invoiceCode: string, finalAmount: number): InvoiceAgingItemResponse => ({
  invoiceId, invoiceCode, finalAmount, appointmentId: "a1", orderId: null, clinicId: "c1", invoiceSource: "Appointment",
  pendingDays: 0, paymentProvider: "Manual", paymentReference: null, createdAt: "2026-12-30T01:00:00Z",
})

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("Cashier"),
  "GET /invoices/sepay/reconciliation": [transfer()],
  "GET /invoices/unpaid-aging": [unpaid("i1", "INV-1", 250_000), unpaid("i2", "INV-2", 900_000)],
})

const openPage = () => renderClinicPage(<ClinicReconciliationPage />, CLINIC_PERMISSIONS.RECONCILE_PAYMENT)

describe("ClinicReconciliationPage", () => {
  it("lets one choose among the unpaid invoices that the transfer can pay", async () => {
    const api = fakeApi({ ...answers(), "POST /invoices/sepay/reconciliation/t1/manual-match": true })
    openPage()
    await userEvent.click(await screen.findByRole("button", { name: "Khớp thủ công" }))
    const dialog = within(screen.getByRole("dialog"))

    const choice = await dialog.findByLabelText(/Hóa đơn/)
    expect(within(choice).getAllByRole("option").map((option) => option.textContent)).toEqual([
      "Chọn hóa đơn",
      expect.stringContaining("INV-1"),
    ])
    await userEvent.selectOptions(choice, "i1")
    await userEvent.click(dialog.getByRole("button", { name: "Khớp hóa đơn" }))

    await waitFor(() => expect(api.callsTo("POST /invoices/sepay/reconciliation/t1/manual-match")).toHaveLength(1))
    expect(api.callsTo("POST /invoices/sepay/reconciliation/t1/manual-match")[0].body).toEqual({ invoiceId: "i1", reviewNote: null })
  })

  it("closes the dialog of a transfer that a colleague has handled, and says so", async () => {
    const api = fakeApi({
      ...answers(),
      "POST /invoices/sepay/reconciliation/t1/dismiss": () => {
        api.answers["GET /invoices/sepay/reconciliation"] = []
        return new Refusal(409, "Giao dịch SePay này đã được xử lý.")
      },
    })
    openPage()
    await userEvent.click(await screen.findByRole("button", { name: "Bỏ qua" }))
    const dialog = within(screen.getByRole("dialog"))
    await userEvent.type(dialog.getByLabelText(/Lý do/), "Chuyển nhầm")
    await userEvent.click(dialog.getByRole("button", { name: "Bỏ qua" }))

    expect(await screen.findByText("Giao dịch SePay này đã được xử lý.")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(await screen.findByText("Không có giao dịch cần xử lý")).toBeInTheDocument()
  })

  it("names every status in Vietnamese and offers no action for a finished transfer", async () => {
    fakeApi({
      ...answers(),
      "GET /invoices/sepay/reconciliation": [
        transfer({ status: "Matched", invoiceId: "i1", invoiceCode: "INV-1", invoiceFinalAmount: 250_000 }),
        transfer({ paymentTransactionId: "t2", status: "Dismissed" }),
      ],
    })
    openPage()

    expect(await screen.findByText("Đã khớp")).toBeInTheDocument()
    expect(screen.getByText("Đã bỏ qua")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Khớp thủ công" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Bỏ qua" })).not.toBeInTheDocument()
  })

  it("does not call a failed request an empty list", async () => {
    fakeApi({ ...answers(), "GET /invoices/sepay/reconciliation": new Refusal(500) })
    openPage()

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Không có giao dịch cần xử lý")).not.toBeInTheDocument()
  })
})
