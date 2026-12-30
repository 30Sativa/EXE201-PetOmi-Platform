import { act, renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useInvoicePayment } from "@/hooks/useInvoicePayment"
import { queryKeys } from "@/lib/queryKeys"
import { fakeApi } from "@/test/fakeApi"
import type { InvoiceResponse } from "@/types"

const STATUS = "GET /invoices/i1/sepay/payment-status"
const waiting = { id: "i1", invoiceCode: "INV-1", status: "Unpaid", finalAmount: 250_000, qrCodeUrl: "https://qr.test/1.png" } as InvoiceResponse

function openPayment(invoice: InvoiceResponse) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  queryClient.setQueryData(queryKeys.myClinic, { clinicId: "c1" })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>

  return renderHook(({ isQrOpen }) => useInvoicePayment(invoice, { isQrOpen }), { wrapper, initialProps: { isQrOpen: true } })
}

const pass = (milliseconds: number) => act(() => vi.advanceTimersByTimeAsync(milliseconds))

describe("useInvoicePayment", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("asks again until the QR code is closed", async () => {
    const api = fakeApi({ [STATUS]: { status: "Pending", isFinal: false } })
    const { rerender } = openPayment(waiting)
    await waitFor(() => expect(api.callsTo(STATUS)).toHaveLength(1))

    await pass(4500)
    expect(api.callsTo(STATUS).length).toBeGreaterThanOrEqual(3)

    rerender({ isQrOpen: false })
    const asked = api.callsTo(STATUS).length
    await pass(10_000)
    expect(api.callsTo(STATUS)).toHaveLength(asked)
  })

  it("stops asking when the payment is final", async () => {
    const api = fakeApi({ [STATUS]: { status: "Paid", isFinal: true } })
    const { result } = openPayment(waiting)
    await waitFor(() => expect(result.current.qrStatus.data?.isFinal).toBe(true))
    await pass(100)

    const asked = api.callsTo(STATUS).length
    await pass(10_000)
    expect(api.callsTo(STATUS)).toHaveLength(asked)
  })

  it("does not ask while there is no QR code", async () => {
    const api = fakeApi({})
    openPayment({ ...waiting, qrCodeUrl: null })

    await pass(5000)
    expect(api.callsTo(STATUS)).toHaveLength(0)
  })
})
