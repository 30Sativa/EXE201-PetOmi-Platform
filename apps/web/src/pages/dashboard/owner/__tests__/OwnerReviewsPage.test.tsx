import { screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import OwnerReviewsPage from "@/pages/dashboard/owner/OwnerReviewsPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf } from "@/test/renderPage"

import { appointment, kindOfToast, mochi } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const answers = {
  "GET /pets": [mochi],
  "GET /clinic-reviews/mine": [] as unknown,
  "GET /appointments/owner": pageOf([appointment({ status: "Completed" })]) as unknown,
}

describe("OwnerReviewsPage", () => {
  it("names the visit in Vietnamese, also for the search", async () => {
    fakeApi(answers)
    renderOwnerPage(<OwnerReviewsPage />)
    await userEvent.type(screen.getByPlaceholderText("Tìm kiếm lượt khám..."), "tổng quát")

    expect(await screen.findByText("Khám tổng quát")).toBeInTheDocument()
  })

  it("does not say that there are no visits when they could not be loaded", async () => {
    fakeApi({ ...answers, "GET /appointments/owner": new Refusal(500) })
    renderOwnerPage(<OwnerReviewsPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa có lượt khám đủ điều kiện")).not.toBeInTheDocument()
  })

  it("does not offer to review a clinic again when that is not known", async () => {
    fakeApi({ ...answers, "GET /clinic-reviews/mine": new Refusal(500) })
    renderOwnerPage(<OwnerReviewsPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Đánh giá" })).not.toBeInTheDocument()
  })

  it("says why a review was refused and shows that the clinic has one", async () => {
    const api = fakeApi({ ...answers, "POST /clinic-reviews": new Refusal(409, "Bạn đã đánh giá phòng khám này rồi.") })
    renderOwnerPage(<OwnerReviewsPage />)
    await userEvent.click(await screen.findByRole("button", { name: "Đánh giá" }))
    await userEvent.click(screen.getByRole("button", { name: "5 sao" }))
    await userEvent.type(within(document.body).getByPlaceholderText(/Phòng khám phục vụ thế nào/), "Rất tận tình")
    api.answers["GET /clinic-reviews/mine"] = [
      { reviewId: "v1", clinicId: "c1", appointmentId: null, rating: 4, reviewContent: "Tốt", createdAt: "2026-05-01T00:00:00Z" },
    ]
    await userEvent.click(screen.getByRole("button", { name: "Gửi đánh giá" }))

    expect(await kindOfToast("Bạn đã đánh giá phòng khám này rồi.")).toBe("error")
    expect(await screen.findByText("Đã đánh giá")).toBeInTheDocument()
  })
})
