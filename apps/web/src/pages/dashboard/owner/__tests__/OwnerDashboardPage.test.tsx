import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import OwnerDashboardPage from "@/pages/dashboard/owner/OwnerDashboardPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, luna, mochi, reminder } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const answers = {
  "GET /profile": { fullName: "Nguyễn Mai" },
  "GET /pets": [mochi, luna] as unknown,
  "GET /promotions/offers": { trialEligible: false },
  "GET /reminders": [reminder()] as unknown,
  "GET /appointments/owner": pageOf([]) as unknown,
}

const section = async (title: string) => (await screen.findByRole("heading", { name: title })).closest("section")!

describe("OwnerDashboardPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-06-10T03:00:00Z") })
  })
  afterEach(() => vi.useRealTimers())

  it("shows the next appointments, the soonest first, today's included", async () => {
    fakeApi({
      ...answers,
      "GET /appointments/owner": pageOf([
        appointment({ appointmentId: "a3", petId: "luna", appointmentDate: "2026-06-11", startTime: "08:00:00" }),
        appointment({ appointmentId: "a2", petId: "luna", startTime: "15:00:00" }),
        appointment({ appointmentId: "a1", petId: "mochi", startTime: "11:00:00" }),
        appointment({ appointmentId: "a0", petId: "mochi", startTime: "09:00:00" }),
      ]),
    })
    renderOwnerPage(<OwnerDashboardPage />)

    const upcoming = await section("Lịch hẹn sắp tới")
    await within(upcoming).findAllByText("Khám tổng quát")
    expect(within(upcoming).getAllByText(/^\d\d:\d\d –/).map((time) => time.textContent?.slice(0, 5))).toEqual(["11:00", "15:00", "08:00"])
    expect(within(upcoming).getAllByText(/Mochi|Luna/).map((name) => name.textContent)).toEqual(["Mochi", "Luna", "Luna"])
  })

  it("does not say that there is nothing when it could not be loaded", async () => {
    fakeApi({ ...answers, "GET /pets": new Refusal(500), "GET /appointments/owner": new Refusal(500) })
    renderOwnerPage(<OwnerDashboardPage />)

    expect(await screen.findAllByRole("button", { name: "Thử lại" })).toHaveLength(2)
    expect(screen.queryByText("Không có lịch hẹn sắp tới")).not.toBeInTheDocument()
    expect(screen.queryByText("Chưa có thú cưng")).not.toBeInTheDocument()
    expect(screen.queryByText(/Thêm thú cưng đầu tiên/)).not.toBeInTheDocument()
  })
})
