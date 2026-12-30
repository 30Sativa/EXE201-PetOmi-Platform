import { screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import AdminDashboardPage from "@/pages/dashboard/AdminDashboardPage"
import { fakeApi, Refusal, type ApiCall } from "@/test/fakeApi"
import { pageOf, renderPage } from "@/test/renderPage"

const dashboard = {
  summary: { totalUsers: 120, totalClinics: 9, totalAppointments: 0, activeUsers: 111, inactiveUsers: 9, averageTimeOnWebMinutes: 12 },
  clinicStats: { pending: 0, approved: 7, rejected: 2, total: 9 },
  userStats: { owners: 100, vets: 15, admins: 5 },
  aiStats: {
    totalAiResponses: 900,
    aiResponsesLast7Days: 80,
    ragResponses: 640,
    ragResponsesLast7Days: 60,
    ragUsageRate: 75,
    failedResponsesLast7Days: 4,
    activeConversationsLast7Days: 33,
    averageChunksUsedLast7Days: 3,
    sourceBackedResponsesLast7Days: 58,
    totalTokensLast7Days: 1000,
  },
  clinicTrend: [],
  userTrend: [],
  aiIntentStats: [],
  userDemographics: { ageGroups: [], locations: [] },
}
const log = {
  auditLogId: "log-1",
  userId: null,
  userEmail: "admin@example.com",
  userFullName: null,
  action: "ApproveClinic",
  entityType: null,
  entityId: null,
  severity: "Info",
  category: "Clinic",
  ipAddress: null,
  createdAt: "2026-12-01T00:00:00Z",
}
const answers = {
  "GET /admin/dashboard": dashboard,
  "GET /admin/clinics": pageOf([]),
  "GET /admin/alerts": { items: [], stats: { total: 0, high: 0, medium: 0, low: 0 } },
  "GET /admin/audit-logs": ({ params }: ApiCall) => pageOf([log], { totalRecords: params.fromDate ? 47 : 990 }),
}

describe("AdminDashboardPage", () => {
  it("counts all actions of today, not only the latest ones", async () => {
    fakeApi(answers)

    renderPage(<AdminDashboardPage />)

    expect(await screen.findByText("47")).toBeInTheDocument()
  })

  it("shows the numbers of the API under their own names", async () => {
    fakeApi(answers)

    renderPage(<AdminDashboardPage />)

    expect(await screen.findByText("7 đã duyệt & 2 bị từ chối")).toBeInTheDocument()
    expect(screen.getByText("33")).toBeInTheDocument()
    expect(screen.getByText("640")).toBeInTheDocument()
    expect(screen.queryByText(/Timeout/)).not.toBeInTheDocument()
    expect(await screen.findByText("Duyệt phòng khám")).toBeInTheDocument()
  })

  it("does not show zeros when the numbers cannot be loaded", async () => {
    fakeApi({ ...answers, "GET /admin/dashboard": new Refusal(500) })

    renderPage(<AdminDashboardPage />)

    expect((await screen.findAllByRole("button", { name: "Thử lại" })).length).toBeGreaterThan(0)
    expect(screen.queryByText("Tổng người dùng")).not.toBeInTheDocument()
  })
})
