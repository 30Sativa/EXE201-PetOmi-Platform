import { act, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"

import OwnerAiPlanPage from "@/pages/dashboard/owner/OwnerAiPlanPage"
import { fakeApi, Refusal } from "@/test/fakeApi"

import { kindOfToast } from "./ownerData"
import { renderOwnerPage } from "./renderOwnerPage"

const plan = (code: string, priceMonthly: number) => ({
  planId: code, code, name: code === "premium" ? "Premium" : "Free", priceMonthly, billingCycleDays: 30, monthlyMessageQuota: 20,
  priorityLevel: priceMonthly ? 1 : 0, deepRagEnabled: priceMonthly > 0, imageUploadEnabled: priceMonthly > 0, maxImageUploadsPerMonth: 0,
  isActive: true, sortOrder: 0,
})

const status = (isPremium = false) => ({
  currentPlanCode: isPremium ? "premium" : "free", currentPlanName: isPremium ? "Premium" : "Free", isPremium,
  subscriptionExpiresAt: isPremium ? "2026-07-10T00:00:00Z" : null, canSend: true,
  usage: { usedMessages: 5, remainingMessages: 15, monthlyMessageQuota: 20, usedTokens: 0, resetAt: "2026-07-01T00:00:00Z" },
  capabilities: { priorityLevel: 0, deepRagEnabled: false, imageUploadEnabled: false, maxImageUploadsPerMonth: 0 },
  plans: [plan("free", 0), plan("premium", 120_000)],
})

const payment = (changes = {}) => ({
  paymentId: "p1", planCode: "premium", planName: "Premium", status: "Pending", amount: 120_000, currency: "VND", provider: "SePay",
  paymentReference: "PETOMI123", qrCodeUrl: "https://qr.test/p1.png", bankAccountNo: "1", bankCode: "MB",
  expiresAt: "2026-06-10T03:15:00Z", ...changes,
})

const offers = {
  trialEnabled: true, trialDays: 7, trialAlreadyUsed: false, trialEligible: true, earlyBirdEnabled: false, earlyBirdDiscountPercent: 0,
  earlyBirdCycles: 0, earlyBirdEligible: false, referralEnabled: false, referralBonusMessages: 0, referralCode: "",
}

const answers = {
  "GET /chat/subscription/status": status() as unknown,
  "GET /promotions/offers": offers as unknown,
  "GET /promotions/referral": { referralCode: "", successfulReferrals: 0 },
  "POST /chat/subscription/payments": payment() as unknown,
  "GET /chat/subscription/payments/p1": payment() as unknown,
}

// The timeouts stay real: toasts do not survive a jump of several seconds.
const setClock = (now: Date) =>
  vi.useFakeTimers({ now, shouldAdvanceTime: true, toFake: ["Date", "setInterval", "clearInterval"] })

const click = async (name: string | RegExp) => userEvent.click(await screen.findByRole("button", { name }))

describe("OwnerAiPlanPage", () => {
  afterEach(() => vi.useRealTimers())

  it("asks for the price of the plan, not for a fixed one", async () => {
    fakeApi({ ...answers })
    renderOwnerPage(<OwnerAiPlanPage />)
    await click("Nâng cấp Premium")

    expect(screen.getByRole("dialog")).toHaveTextContent(/120\.000/)
    expect(screen.queryByText(/99\.000/)).not.toBeInTheDocument()
  })

  it("says why a voucher was refused and keeps it", async () => {
    const api = fakeApi({ ...answers, "POST /chat/subscription/payments": new Refusal(400, "Mã giảm giá đã hết hạn.") })
    renderOwnerPage(<OwnerAiPlanPage />)
    await click("Nâng cấp Premium")
    await userEvent.type(screen.getByLabelText(/Mã giảm giá/), "petomi50")
    await click("Áp dụng mã và tạo QR")

    expect(await screen.findByRole("alert")).toHaveTextContent("Mã giảm giá đã hết hạn.")
    expect(screen.getByLabelText(/Mã giảm giá/)).toHaveValue("PETOMI50")
    expect(api.callsTo("POST /chat/subscription/payments")[0].body).toEqual({ planCode: "premium", voucherCode: "PETOMI50" })
  })

  it("notices the transfer, says so once and shows the new plan", async () => {
    setClock(new Date("2026-06-10T03:00:00Z"))
    const api = fakeApi({ ...answers })
    renderOwnerPage(<OwnerAiPlanPage />)
    await click("Nâng cấp Premium")
    await click("Tạo mã QR thanh toán")
    expect(await screen.findByAltText("Mã QR thanh toán SePay")).toBeInTheDocument()

    api.answers["GET /chat/subscription/payments/p1"] = payment({ status: "Paid" })
    api.answers["GET /chat/subscription/status"] = status(true)
    await act(() => vi.advanceTimersByTimeAsync(6_000))

    expect(await screen.findByText("Thanh toán thành công")).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole("button", { name: "Premium đang hoạt động" })).toBeInTheDocument())
    expect(await screen.findAllByText(/Đã bật Premium cho tài khoản/)).toHaveLength(1)
  })

  it("offers a new code when the old one has expired", async () => {
    setClock(new Date("2026-06-10T03:14:58Z"))
    const api = fakeApi({ ...answers })
    renderOwnerPage(<OwnerAiPlanPage />)
    await click("Nâng cấp Premium")
    await click("Tạo mã QR thanh toán")
    await screen.findByAltText("Mã QR thanh toán SePay")
    await act(() => vi.advanceTimersByTimeAsync(4_000))
    expect(screen.getByText("QR đã hết hạn")).toBeInTheDocument()

    api.answers["POST /chat/subscription/payments"] = payment({ paymentId: "p2", expiresAt: "2026-06-10T03:30:00Z" })
    api.answers["GET /chat/subscription/payments/p2"] = payment({ paymentId: "p2", expiresAt: "2026-06-10T03:30:00Z" })
    await click("Tạo mã QR mới")
    expect(await screen.findByAltText("Mã QR thanh toán SePay")).toBeInTheDocument()
  })

  it("does not call the plan free when it could not be loaded", async () => {
    fakeApi({ ...answers, "GET /chat/subscription/status": new Refusal(500) })
    renderOwnerPage(<OwnerAiPlanPage />)

    expect(await screen.findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Gói miễn phí mặc định")).not.toBeInTheDocument()
    expect(screen.queryByText("Chưa có gói nào khả dụng.")).not.toBeInTheDocument()
  })

  it("starts the trial and shows the new plan", async () => {
    const api = fakeApi({ ...answers, "POST /promotions/trial/activate": { subscriptionId: "s1", expiresAt: "2026-06-17T00:00:00Z", trialDays: 7 } })
    renderOwnerPage(<OwnerAiPlanPage />)
    await screen.findByRole("button", { name: "Dùng thử" })
    api.answers["GET /chat/subscription/status"] = status(true)
    api.answers["GET /promotions/offers"] = { ...offers, trialEligible: false }
    await click("Dùng thử")

    expect(await kindOfToast("Đã kích hoạt dùng thử Premium 7 ngày!")).toBe("success")
    expect(await screen.findByRole("button", { name: "Premium đang hoạt động" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Dùng thử" })).not.toBeInTheDocument()
  })
})
