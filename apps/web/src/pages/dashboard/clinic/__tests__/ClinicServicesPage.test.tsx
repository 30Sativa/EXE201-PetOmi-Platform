import { screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import { CLINIC_PERMISSIONS } from "@/lib/clinicPermissions"
import ClinicServicesPage from "@/pages/dashboard/clinic/ClinicServicesPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import type { ClinicServiceResponse } from "@/types"

import { clinicOf, publicProfile, renderClinicPage } from "./clinicData"

const checkup: ClinicServiceResponse = {
  serviceId: "s1", serviceName: "Khám tổng quát", description: "Khám và tư vấn", price: 150_000, durationMins: 30, isActive: true,
}

const answers = () => ({
  "GET /clinic/my-clinic": clinicOf("ClinicOwner"),
  "GET /clinic/c1/public": publicProfile({ services: [checkup] }),
})

const openPage = () => renderClinicPage(<ClinicServicesPage />, CLINIC_PERMISSIONS.EDIT_INFO)

describe("ClinicServicesPage", () => {
  it("asks for a price instead of saving 0 đ, and reads one with separators", async () => {
    const api = fakeApi({ ...answers(), "POST /clinic/c1/services": checkup })
    openPage()
    await userEvent.type(await screen.findByLabelText(/Tên dịch vụ/), "Tắm")
    await userEvent.click(screen.getByRole("button", { name: "Thêm dịch vụ" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Nhập giá")
    expect(api.callsTo("POST /clinic/c1/services")).toHaveLength(0)

    await userEvent.type(screen.getByLabelText(/^Giá/), "200.000")
    await userEvent.click(screen.getByRole("button", { name: "Thêm dịch vụ" }))
    await waitFor(() => expect(api.callsTo("POST /clinic/c1/services")).toHaveLength(1))
    expect(api.callsTo("POST /clinic/c1/services")[0].body).toEqual({ serviceName: "Tắm", description: "", price: 200_000, durationMins: 30 })
    await waitFor(() => expect(screen.getByLabelText(/Tên dịch vụ/)).toHaveValue(""))
  })

  it("empties the description of a service", async () => {
    const api = fakeApi({ ...answers(), "PUT /clinic/c1/services/s1": checkup })
    openPage()
    await userEvent.click(await screen.findByRole("button", { name: "Sửa" }))
    await userEvent.clear(screen.getByLabelText(/Mô tả/))
    await userEvent.click(screen.getByRole("button", { name: "Lưu thay đổi" }))

    await waitFor(() => expect(api.callsTo("PUT /clinic/c1/services/s1")).toHaveLength(1))
    expect(api.callsTo("PUT /clinic/c1/services/s1")[0].body).toMatchObject({ description: "" })
  })

  it("stops changing a service that was deleted", async () => {
    const api = fakeApi({
      ...answers(),
      "DELETE /clinic/c1/services/s1": () => {
        api.answers["GET /clinic/c1/public"] = publicProfile()
        return null
      },
    })
    openPage()
    await userEvent.click(await screen.findByRole("button", { name: "Sửa" }))
    await userEvent.click(screen.getByRole("button", { name: "Xóa" }))
    await userEvent.click(screen.getByRole("button", { name: "Xóa dịch vụ" }))

    await waitFor(() => expect(screen.queryByRole("button", { name: "Lưu thay đổi" })).not.toBeInTheDocument())
    expect(screen.getByLabelText(/Tên dịch vụ/)).toHaveValue("")
  })

  it("does not call a failed request an empty price list", async () => {
    fakeApi({ ...answers(), "GET /clinic/c1/public": new Refusal(500) })
    openPage()

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa có dịch vụ")).not.toBeInTheDocument()
  })
})
