import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import OwnerHistoryPage from "@/pages/dashboard/owner/OwnerHistoryPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, mochi } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const examination = (activityId: string, diagnosis: string | null) => ({
  activityId, petId: "mochi", activityType: "ClinicExamination", title: diagnosis ? `Clinic visit: ${diagnosis}` : "Clinic visit completed",
  description: null, occurredAt: "2026-05-02T03:00:00Z", createdAt: "2026-05-02T03:00:00Z", sourceId: null, icon: "", color: "",
  metadata: JSON.stringify({ appointmentId: "a1", diagnosis }),
})

const record = {
  medicalRecordId: "m1", petId: "mochi", recordType: "Visit", title: "Khám da", description: null, recordDate: "2026-04-01",
  vetName: null, clinicName: "Thú y Hoa Mai", medicationName: null, dosage: null, startDate: null, endDate: null, attachmentUrl: null,
  createdAt: "2026-04-01T00:00:00Z", updatedAt: null,
}

const answers = {
  "GET /pets": [mochi],
  "GET /pets/mochi/timeline": { activities: [examination("e1", "Viêm da")], totalCount: 1, page: 1, pageSize: 1000, hasNextPage: false } as unknown,
  "GET /pets/mochi/medical-records": [record] as unknown,
  "GET /appointments/owner": pageOf([
    appointment({ status: "Cancelled", appointmentDate: "2026-06-01" }),
    appointment({ appointmentId: "a2", status: "Confirmed" }),
  ]) as unknown,
}

const rows = async () => {
  const table = await screen.findByRole("table")
  return within(table).getAllByRole("row").slice(1).map((row) => row.textContent)
}

describe("OwnerHistoryPage", () => {
  it("shows examinations, records and cancelled appointments, the latest first", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerHistoryPage />)

    expect(await rows()).toEqual([
      expect.stringContaining("Khám tổng quát01/06/2026Đã hủy"),
      expect.stringContaining("Viêm da02/05/2026Đã hoàn thành"),
      expect.stringContaining("Thú y Hoa MaiKhám da01/04/2026Đã hoàn thành"),
    ])
  })

  it("does not show the English title of an examination without a diagnosis", async () => {
    fakeApi({ ...answers, "GET /pets/mochi/timeline": { activities: [examination("e1", null)], totalCount: 1, page: 1, pageSize: 1000, hasNextPage: false } })
    renderOwnerPage(<OwnerHistoryPage />)

    await rows()
    expect(screen.queryByText(/Clinic visit/)).not.toBeInTheDocument()
  })

  it("does not say that there is no history when a part could not be loaded", async () => {
    const api = fakeApi({ ...answers, "GET /pets/mochi/timeline": new Refusal(500) })
    renderOwnerPage(<OwnerHistoryPage />)

    const retry = await screen.findByRole("button", { name: "Thử lại" })
    expect(screen.queryByText("Chưa có lịch sử khám")).not.toBeInTheDocument()

    api.answers["GET /pets/mochi/timeline"] = answers["GET /pets/mochi/timeline"]
    await userEvent.click(retry)
    expect(await rows()).toHaveLength(3)
  })
})
