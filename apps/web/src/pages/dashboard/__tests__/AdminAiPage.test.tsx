import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import AdminAiPage from "@/pages/dashboard/AdminAiPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

describe("AdminAiPage", () => {
  it("does not show zeros when the numbers cannot be loaded", async () => {
    fakeApi({ "GET /admin/dashboard": new Refusal(500), "GET /admin/alerts": { items: [], stats: {} } })

    renderPage(<AdminAiPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Câu trả lời AI (7 ngày)")).not.toBeInTheDocument()
  })
})
