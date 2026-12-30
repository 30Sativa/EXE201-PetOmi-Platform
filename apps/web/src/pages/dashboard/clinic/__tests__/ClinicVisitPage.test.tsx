import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicVisitPage from "@/pages/dashboard/clinic/ClinicVisitPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import type { ExaminationResponse } from "@/types"

import { clinicOf, invoice, renderClinicPage } from "./clinicData"

const examination = (changes: Partial<ExaminationResponse> = {}): ExaminationResponse => ({
  id: "e1",
  appointmentId: "a1",
  petId: "mochi-0001",
  vetClinicId: "staff-1",
  chiefComplaint: "Ho",
  weightKg: 4.5,
  temperatureC: null,
  heartRate: null,
  respiratoryRate: null,
  examinationNotes: null,
  diagnosis: "Viêm phổi",
  treatmentPlan: null,
  status: "InProgress",
  createdAt: "2026-12-30T02:00:00Z",
  completedAt: null,
  ...changes,
})

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
  "GET /examinations/by-appointment/a1": examination(),
  "GET /examinations/e1/prescriptions": [],
  "GET /clinic/c1/inventory": [],
  "GET /invoices/by-appointment/a1": invoice(),
})

const openPage = () =>
  renderClinicPage(<ClinicVisitPage />, CLINIC_PERMISSIONS.WRITE_MEDICAL_RECORD, { route: "/visit/:appointmentId", at: "/visit/a1" })

const diagnosis = () => screen.findByLabelText(/Chẩn đoán/)

async function complete() {
  await userEvent.click(screen.getByRole("button", { name: "Hoàn tất" }))
  await userEvent.click(screen.getAllByRole("button", { name: /^Hoàn tất/ }).at(-1)!)
}

describe("ClinicVisitPage", () => {
  it("saves what is on the screen before it completes the examination", async () => {
    const api = fakeApi({
      ...answers(),
      "PUT /examinations/e1": examination(),
      "POST /examinations/e1/complete": examination({ status: "Completed" }),
    })
    openPage()
    await userEvent.type(await diagnosis(), " nặng")

    await complete()

    expect(await screen.findByText("Đã hoàn tất phiếu khám.")).toBeInTheDocument()
    expect(api.callsTo("PUT /examinations/e1")[0].body).toMatchObject({ diagnosis: "Viêm phổi nặng", weightKg: 4.5 })
    const changes = api.calls.filter((call) => call.method !== "GET").map((call) => `${call.method} ${call.path}`)
    expect(changes).toEqual(["PUT /examinations/e1", "POST /examinations/e1/complete"])
  })

  it("does not complete an examination that could not be saved", async () => {
    const api = fakeApi({
      ...answers(),
      "PUT /examinations/e1": new Refusal(500),
      "POST /examinations/e1/complete": examination({ status: "Completed" }),
    })
    openPage()
    await userEvent.type(await diagnosis(), " nặng")

    await complete()

    expect(await screen.findByText("Không thể hoàn tất phiếu khám.")).toBeInTheDocument()
    expect(api.callsTo("POST /examinations/e1/complete")).toHaveLength(0)
    expect(await diagnosis()).toHaveValue("Viêm phổi nặng")
  })

  it("offers no change of a completed examination", async () => {
    fakeApi({ ...answers(), "GET /examinations/by-appointment/a1": examination({ status: "Completed" }) })
    openPage()

    expect(await diagnosis()).toBeDisabled()
    expect(screen.queryByRole("button", { name: "Lưu" })).not.toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Hoàn tất" })).not.toBeInTheDocument()
  })

  it("reads a weight with a comma and sends nothing that it cannot read", async () => {
    const api = fakeApi({ ...answers(), "PUT /examinations/e1": examination() })
    openPage()
    const weight = await screen.findByLabelText(/Cân nặng/)

    await userEvent.clear(weight)
    await userEvent.type(weight, "bốn ký")
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập một số.")
    expect(api.callsTo("PUT /examinations/e1")).toHaveLength(0)

    await userEvent.clear(weight)
    await userEvent.type(weight, "5,2")
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))
    await waitFor(() => expect(api.callsTo("PUT /examinations/e1")).toHaveLength(1))
    expect(api.callsTo("PUT /examinations/e1")[0].body).toMatchObject({ weightKg: 5.2, examinationNotes: null })
  })

  it("empties a text and says that a saved number cannot be emptied", async () => {
    const api = fakeApi({
      ...answers(),
      "GET /examinations/by-appointment/a1": examination({ examinationNotes: "Nhập nhầm" }),
      "PUT /examinations/e1": examination(),
    })
    openPage()

    await userEvent.clear(await screen.findByLabelText(/Ghi chú khám/))
    await userEvent.clear(screen.getByLabelText(/Cân nặng/))
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Không xóa được số đã lưu")

    await userEvent.type(screen.getByLabelText(/Cân nặng/), "4,5")
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }))
    await waitFor(() => expect(api.callsTo("PUT /examinations/e1")).toHaveLength(1))
    expect(api.callsTo("PUT /examinations/e1")[0].body).toMatchObject({ examinationNotes: "", weightKg: 4.5 })
  })

  it("does not ask for the invoice on behalf of a vet, who may not see it", async () => {
    const api = fakeApi({
      ...answers(),
      "GET /clinic/my-clinic": clinicOf("PrimaryVet"),
      "GET /invoices/by-appointment/a1": new Refusal(403),
    })
    openPage()

    await diagnosis()
    expect(await screen.findByText(/Thu ngân lập hóa đơn/)).toBeInTheDocument()
    expect(api.callsTo("GET /invoices/by-appointment/a1")).toHaveLength(0)
    expect(screen.queryByRole("button", { name: /Tạo hóa đơn/ })).not.toBeInTheDocument()
  })

  it("takes the typed amount and refuses one it cannot read or that is too small", async () => {
    const api = fakeApi({ ...answers(), "POST /invoices/i1/pay": true })
    openPage()
    const amount = await screen.findByLabelText(/Số tiền thu/)
    const submit = () => userEvent.click(screen.getByRole("button", { name: "Ghi nhận thu tiền" }))

    await userEvent.clear(amount)
    await userEvent.type(amount, "25.0000")
    await submit()
    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập số tiền")

    await userEvent.clear(amount)
    await userEvent.type(amount, "300.000 đ")
    await submit()
    expect(await screen.findByText(/phiếu khám chưa hoàn tất/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Xác nhận đã thu" }))

    await waitFor(() => expect(api.callsTo("POST /invoices/i1/pay")).toHaveLength(1))
    expect(api.callsTo("POST /invoices/i1/pay")[0].body).toEqual({ paymentMethod: "Cash", paidAmount: 300_000 })
  })

  it("goes on waiting for a QR payment after a reload", async () => {
    const withQr = { paymentReference: "POM1", qrCodeUrl: "https://qr.test/1.png", bankCode: "VCB", bankAccountNo: "123" }
    const api = fakeApi({
      ...answers(),
      "GET /invoices/by-appointment/a1": invoice(withQr),
      "GET /invoices/i1/sepay/payment-status": () => {
        api.answers["GET /invoices/by-appointment/a1"] = invoice({ ...withQr, status: "Paid", paymentMethod: "SePayBankTransfer", paidAmount: 250_000 })
        return { invoiceId: "i1", invoiceCode: "INV-1", status: "Paid", message: "Thanh toán thành công.", isFinal: true, finalAmount: 250_000 }
      },
    })
    openPage()

    const toast = await screen.findByText("Hóa đơn INV-1 đã thanh toán.")
    expect(within(toast.closest("li")!).getByText(/QR SePay/)).toBeInTheDocument()
    expect(screen.getByText(/Hóa đơn đã thanh toán/)).toBeInTheDocument()
  })
})
