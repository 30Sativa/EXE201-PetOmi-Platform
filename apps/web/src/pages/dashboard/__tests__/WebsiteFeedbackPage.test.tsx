import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import WebsiteFeedbackPage from "@/pages/dashboard/WebsiteFeedbackPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const SEND = "POST /website-feedback"

async function send() {
  await userEvent.type(screen.getByLabelText(/Tiêu đề/), "Nút đặt lịch")
  await userEvent.type(screen.getByLabelText(/Nội dung/), "Hơi khó tìm")
  await userEvent.click(screen.getByRole("button", { name: "Gửi góp ý" }))
}

describe("WebsiteFeedbackPage", () => {
  it("empties the form once the feedback was sent", async () => {
    const api = fakeApi({ [SEND]: {} })
    renderPage(<WebsiteFeedbackPage />)

    await send()

    expect(await screen.findByText(/Cảm ơn bạn/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Tiêu đề/)).toHaveValue("")
    expect(api.callsTo(SEND)[0].body).toMatchObject({ category: "General", rating: 5, subject: "Nút đặt lịch" })
  })

  it("says why the feedback was refused and keeps it", async () => {
    fakeApi({ [SEND]: new Refusal(400, "Nội dung không được để trống.") })
    renderPage(<WebsiteFeedbackPage />)

    await send()

    expect(await screen.findByText("Nội dung không được để trống.")).toBeInTheDocument()
    expect(screen.getByLabelText(/Tiêu đề/)).toHaveValue("Nút đặt lịch")
  })
})
