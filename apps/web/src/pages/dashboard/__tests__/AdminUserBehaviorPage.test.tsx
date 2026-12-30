import { fireEvent, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it } from "vitest"

import AdminUserBehaviorPage from "@/pages/dashboard/AdminUserBehaviorPage"
import { fakeApi, Refusal } from "@/test/fakeApi"
import { renderPage } from "@/test/renderPage"

const user = (number: number, values: object = {}) => ({
  userId: `0000000${number}-0000-0000-0000-000000000000`,
  email: `owner${number}@example.com`,
  fullName: `Chủ nuôi ${number}`,
  petNames: [],
  segment: "exploring",
  segmentLabel: "Đang khám phá",
  engagementScore: 10,
  lastActivityAt: null,
  ...values,
})

const behavior = (values: object = {}) => ({
  datasetLabel: "Toàn bộ tài khoản",
  fromDate: "2026-12-01",
  toDate: "2026-12-30",
  generatedAt: "2026-12-30T01:00:00Z",
  summary: { newUsers: 3, activeUsers: 12, averageSessionMinutes: 65, averageDailyActiveUsers: 2.5 },
  chatAnalytics: { topTopics: [], topQuestions: [], topUsers: [] },
  funnel: [],
  featureAdoption: [],
  segments: [{ key: "dormant", label: "Ngủ quên", description: "", users: 1, percentage: 50 }],
  dailyActivity: [],
  users: [],
  ...values,
})
const LOAD = "GET /admin/user-behavior"

describe("AdminUserBehaviorPage", () => {
  it("does not call dates that were chosen by hand 30 days", async () => {
    const api = fakeApi({ [LOAD]: behavior() })
    renderPage(<AdminUserBehaviorPage />)
    expect(screen.getByRole("button", { name: "30 ngày" })).toHaveAttribute("aria-pressed", "true")

    fireEvent.change(screen.getByLabelText("Từ ngày"), { target: { value: "2026-01-15" } })

    await waitFor(() => expect(api.callsTo(LOAD).at(-1)?.params.fromDate).toBe("2026-01-15"))
    expect(screen.getByRole("button", { name: "30 ngày" })).toHaveAttribute("aria-pressed", "false")
  })

  it("finds a user by the name of a pet and by segment", async () => {
    fakeApi({
      [LOAD]: behavior({ users: [user(1, { petNames: ["Mướp"] }), user(2, { segment: "dormant" })] }),
    })
    renderPage(<AdminUserBehaviorPage />)
    await userEvent.click(await screen.findByRole("button", { name: /^Người dùng/ }))

    await userEvent.type(screen.getByPlaceholderText(/Tên hoặc tên thú cưng/), "mướp")
    expect(screen.getByText("Chủ nuôi 1")).toBeInTheDocument()
    expect(screen.queryByText("Chủ nuôi 2")).not.toBeInTheDocument()

    await userEvent.clear(screen.getByPlaceholderText(/Tên hoặc tên thú cưng/))
    await userEvent.click(screen.getByRole("button", { name: /^Ngủ quên/ }))
    expect(screen.queryByText("Chủ nuôi 1")).not.toBeInTheDocument()
    expect(screen.getByText("Chủ nuôi 2")).toBeInTheDocument()
  })

  it("shows the users page by page", async () => {
    fakeApi({ [LOAD]: behavior({ users: Array.from({ length: 11 }, (_, index) => user(index + 1)) }) })
    renderPage(<AdminUserBehaviorPage />)
    await userEvent.click(await screen.findByRole("button", { name: /^Người dùng/ }))
    expect(screen.queryByText("Chủ nuôi 11")).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Trang sau" }))

    expect(screen.getByText("Chủ nuôi 11")).toBeInTheDocument()
  })

  it("says that the numbers on the screen are old when loading new ones failed", async () => {
    const api = fakeApi({ [LOAD]: behavior() })
    renderPage(<AdminUserBehaviorPage />)
    await screen.findByText(/Cập nhật lúc/)
    api.answers[LOAD] = new Refusal(500)

    await userEvent.click(screen.getByRole("button", { name: "Làm mới" }))

    expect(await screen.findByText("Chưa tải được số liệu mới.")).toBeInTheDocument()
    expect(screen.getByText(/Cập nhật lúc/)).toBeInTheDocument()
  })

  it("says why the numbers cannot be loaded", async () => {
    fakeApi({ [LOAD]: new Refusal(400, "Khoảng thời gian tối đa là 366 ngày.") })

    renderPage(<AdminUserBehaviorPage />)

    expect(await screen.findByText("Khoảng thời gian tối đa là 366 ngày.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Thử lại" })).toBeInTheDocument()
  })
})
