import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicPaymentSettingsPage from "@/pages/dashboard/clinic/ClinicPaymentSettingsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { clinicOf, renderClinicPage } from "./clinicData"

const openPage = () => renderClinicPage(<ClinicPaymentSettingsPage />, CLINIC_PERMISSIONS.CONFIGURE_PAYMENT)

describe("ClinicPaymentSettingsPage", () => {
  it("does not say that no account is set when the request failed", async () => {
    fakeApi({ "GET /clinic/my-clinic": clinicOf("ClinicOwner"), "GET /clinic-payments/c1/sepay-account": new Refusal(500) })
    openPage()

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa cấu hình SePay")).not.toBeInTheDocument()
  })

  it("offers the empty form to a clinic without an account", async () => {
    fakeApi({ "GET /clinic/my-clinic": clinicOf("ClinicOwner"), "GET /clinic-payments/c1/sepay-account": new Refusal(404) })
    openPage()

    expect(await screen.findByText("Chưa cấu hình SePay")).toBeInTheDocument()
    expect(screen.getByLabelText(/Mã ngân hàng/)).toHaveValue("")
  })
})
