import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminWebsiteFeedbackPage from "@/pages/dashboard/AdminWebsiteFeedbackPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const feedback = {
  feedbackId: "feedback-1",
  userId: "user-1",
  userEmail: "an@example.com",
  userFullName: "Nguyễn An",
  category: "Bug",
  rating: 4,
  subject: "Nút đặt lịch hơi khó tìm",
  message: "Tôi không thấy nút.",
  pageUrl: null,
  browserInfo: null,
  status: "New",
  createdAt: "2026-12-01T00:00:00Z",
}
const LIST = "GET /website-feedback/admin"

describe("AdminWebsiteFeedbackPage", () => {
  it("searches once when the typing stops", async () => {
    const api = fakeApi({ [LIST]: pageOf([feedback]) })
    renderPage(<AdminWebsiteFeedbackPage />)
    expect(await within(screen.getByRole("table")).findByText(feedback.subject)).toBeInTheDocument()

    await userEvent.type(screen.getByPlaceholderText(/Tìm theo tiêu đề/), "đặt lịch")

    await waitFor(() => expect(api.callsTo(LIST).at(-1)?.params.search).toBe("đặt lịch"))
    expect(api.callsTo(LIST)).toHaveLength(2)
  })

  it("does not take a failure for an empty list", async () => {
    fakeApi({ [LIST]: new Refusal(500) })

    renderPage(<AdminWebsiteFeedbackPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa có góp ý")).not.toBeInTheDocument()
  })
})
