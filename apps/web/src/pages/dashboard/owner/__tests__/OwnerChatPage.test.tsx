import { act, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { openHubConnection } from "@/lib/hubConnection"
import OwnerChatPage from "@/pages/dashboard/owner/OwnerChatPage"
import { fakeApi, pending, Refusal } from "@/test/fakeApi"

import { luna, mochi } from "./ownerData"
import { owner, renderOwnerPage } from "./renderOwnerPage"

vi.mock("@/lib/hubConnection", () => ({ openHubConnection: vi.fn(() => () => {}) }))

/** The hub as the page sees it: what the server sends, and whether it is connected. */
const hub = () => {
  const { on, onConnectionChange } = vi.mocked(openHubConnection).mock.lastCall![0]
  return {
    connect: () => act(() => onConnectionChange(true)),
    answer: (message: object) => act(() => on["ai-response"](message as never)),
  }
}

const conversation = (changes = {}) => ({
  conversationId: "c1", userId: "u1", petId: "mochi", title: "Bé bỏ ăn", isActive: true, createdAt: "2026-06-01T01:00:00Z", ...changes,
})

const message = (changes = {}) => ({
  messageId: "m1", conversationId: "c1", senderRole: "User", status: "Completed", content: "Bé bỏ ăn thì sao?", sources: [],
  ragUsed: false, chunksUsed: 0, tokensInput: 0, tokensOutput: 0, isActive: true, createdAt: "2026-06-01T01:00:00Z", ...changes,
})

const answer = (changes = {}) =>
  message({ messageId: "m2", senderRole: "Ai", content: "Theo dõi trong 24 giờ.", createdAt: "2026-06-01T01:00:20Z", ...changes })

const MESSAGES = "GET /chat/conversations/c1/messages"
const WAITING = "PetOmi đang chuẩn bị câu trả lời"

const answers = (changes = {}) => ({
  "GET /pets": [mochi, luna],
  "GET /chat/conversations": [conversation()] as unknown,
  [MESSAGES]: [message(), answer()] as unknown,
  "GET /chat/subscription/status": { isPremium: false, canSend: true } as unknown,
  "POST /chat/messages": { messageId: "m3", conversationId: "c1", status: "Pending", createdAt: "2026-06-01T02:00:00Z" } as unknown,
  ...changes,
})

const question = () => screen.getByPlaceholderText("Nhập câu hỏi cho PetOmi AI...")
const send = async (text: string) => {
  await userEvent.type(question(), text)
  await userEvent.click(screen.getByRole("button", { name: "Gửi tin nhắn" }))
}
const openConversation = async () => userEvent.click(await screen.findByRole("button", { name: /Bé bỏ ăn/ }))

describe("OwnerChatPage", () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.mocked(openHubConnection).mockClear()
    Element.prototype.scrollIntoView = vi.fn()
  })
  afterEach(() => vi.useRealTimers())

  it("shows the answer that comes through the hub", async () => {
    const api = fakeApi(answers({ [MESSAGES]: [message()] }))
    renderOwnerPage(<OwnerChatPage />)
    hub().connect()
    await openConversation()
    await screen.findByText("Bé bỏ ăn thì sao?")

    api.answers[MESSAGES] = [message(), answer(), message({ messageId: "m3", content: "Bé uống nước ít", status: "Pending" })]
    await send("Bé uống nước ít")
    expect(await screen.findByText(WAITING)).toBeInTheDocument()
    expect(api.callsTo("POST /chat/messages")[0].body).toEqual({ content: "Bé uống nước ít", conversationId: "c1", petId: "mochi" })
    expect(question()).toHaveValue("")

    const reply = answer({ messageId: "m4", content: "Cho bé uống từng chút một." })
    api.answers[MESSAGES] = [message(), message({ messageId: "m3", content: "Bé uống nước ít" }), reply]
    hub().answer(reply)
    expect(await screen.findByText("Cho bé uống từng chút một.")).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(WAITING)).not.toBeInTheDocument())
  })

  it("fetches the answer itself while the hub is down", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const api = fakeApi(answers({ [MESSAGES]: [message({ status: "Processing" })] }))
    renderOwnerPage(<OwnerChatPage />)
    await openConversation()
    expect(await screen.findByText(WAITING)).toBeInTheDocument()

    api.answers[MESSAGES] = [message(), answer()]
    await act(() => vi.advanceTimersByTimeAsync(6_000))
    expect(await screen.findByText("Theo dõi trong 24 giờ.")).toBeInTheDocument()
    expect(screen.queryByText(WAITING)).not.toBeInTheDocument()

    const calls = api.callsTo(MESSAGES).length
    await act(() => vi.advanceTimersByTimeAsync(20_000))
    expect(api.callsTo(MESSAGES)).toHaveLength(calls)
  })

  it("gives the question back when it could not be sent, and says why", async () => {
    fakeApi(answers({ "POST /chat/messages": new Refusal(409, "Bạn đã dùng hết mức sử dụng.") }))
    renderOwnerPage(<OwnerChatPage />)
    await send("Mèo ho khan phải làm sao?")

    expect(await screen.findByRole("alert")).toHaveTextContent("Bạn đã dùng hết mức sử dụng.")
    expect(question()).toHaveValue("Mèo ho khan phải làm sao?")
  })

  it("stops the answer to a question that is still on its way", async () => {
    const request = pending()
    const stopped = message({ messageId: "m3", content: "Mèo ho khan phải làm sao?", status: "Cancelled" })
    const api = fakeApi(answers({
      [MESSAGES]: [stopped],
      "GET /chat/conversations": [],
      "POST /chat/messages": request.answer,
      "POST /chat/messages/m3/cancel": true,
    }))
    renderOwnerPage(<OwnerChatPage />)
    await send("Mèo ho khan phải làm sao?")
    await userEvent.click(await screen.findByRole("button", { name: "Dừng phản hồi" }))
    request.resolve({ messageId: "m3", conversationId: "c1", status: "Pending", createdAt: "2026-06-01T02:00:00Z" })

    expect(await screen.findByText("Đã dừng")).toBeInTheDocument()
    expect(api.callsTo("POST /chat/messages/m3/cancel")).toHaveLength(1)
    expect(question()).toHaveValue("")
  })

  it("stops an answer, and says so when that fails", async () => {
    const api = fakeApi(answers({
      [MESSAGES]: [message({ status: "Processing" })],
      "POST /chat/messages/m1/cancel": new Refusal(500, "Hệ thống đang bận."),
    }))
    renderOwnerPage(<OwnerChatPage />)
    await openConversation()
    await userEvent.click(await screen.findByRole("button", { name: "Dừng phản hồi" }))
    expect(await screen.findByRole("alert")).toHaveTextContent("Hệ thống đang bận.")
    expect(screen.getByText(WAITING)).toBeInTheDocument()

    api.answers["POST /chat/messages/m1/cancel"] = true
    api.answers[MESSAGES] = [message({ status: "Cancelled" })]
    await userEvent.click(screen.getByRole("button", { name: "Dừng phản hồi" }))
    expect(await screen.findByText("Đã dừng")).toBeInTheDocument()
    expect(screen.queryByText(WAITING)).not.toBeInTheDocument()
  })

  it("opens the last conversation again, but only for the same person", async () => {
    fakeApi(answers())
    const first = renderOwnerPage(<OwnerChatPage />)
    await openConversation()
    await screen.findByText("Theo dõi trong 24 giờ.")
    first.unmount()

    const second = renderOwnerPage(<OwnerChatPage />)
    expect(await screen.findByText("Theo dõi trong 24 giờ.")).toBeInTheDocument()
    second.unmount()

    const api = fakeApi(answers({ "GET /chat/conversations": [] }))
    renderOwnerPage(<OwnerChatPage />, { user: { ...owner, id: "u2" } })
    expect(await screen.findByText("Chưa có lịch sử chat")).toBeInTheDocument()
    expect(api.callsTo(MESSAGES)).toHaveLength(0)
  })

  it("starts a conversation about the only pet, unless the owner takes it out", async () => {
    const api = fakeApi(answers({ "GET /pets": [mochi], "GET /chat/conversations": [] }))
    renderOwnerPage(<OwnerChatPage />)
    const pet = await screen.findByRole("combobox", { name: "Thú cưng" })
    await waitFor(() => expect(pet).toHaveDisplayValue("Mochi"))
    await userEvent.selectOptions(pet, "Chưa chọn thú cưng")
    await send("Bao lâu tẩy giun một lần?")

    await waitFor(() => expect(api.callsTo("POST /chat/messages")).toHaveLength(1))
    expect(api.callsTo("POST /chat/messages")[0].body).toEqual({ content: "Bao lâu tẩy giun một lần?" })
  })

  it("asks about the chosen pet in the next conversation too", async () => {
    const api = fakeApi(answers())
    renderOwnerPage(<OwnerChatPage />)
    await screen.findByRole("option", { name: "Luna" })
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Thú cưng" }), "Luna")
    await userEvent.click(screen.getByRole("button", { name: /Chat mới|Tạo cuộc trò chuyện mới/ }))
    await send("Bao lâu tẩy giun một lần?")

    await waitFor(() => expect(api.callsTo("POST /chat/messages")).toHaveLength(1))
    expect(api.callsTo("POST /chat/messages")[0].body).toMatchObject({ petId: "luna" })
  })

  it("does not call the history empty when it could not be loaded", async () => {
    fakeApi(answers({ "GET /chat/conversations": new Refusal(500) }))
    renderOwnerPage(<OwnerChatPage />)

    expect(await within(screen.getByRole("complementary")).findByRole("button", { name: "Thử lại" })).toBeInTheDocument()
    expect(screen.queryByText("Chưa có lịch sử chat")).not.toBeInTheDocument()
  })

  it("explains an answer in Vietnamese and links only real sources", async () => {
    const sources = [{ url: "https://vet.test/an", title: "Chó bỏ ăn", snippet: "" }, { url: "", title: "Sổ tay thú y", snippet: "" }]
    fakeApi(answers({ [MESSAGES]: [message(), answer({ intent: "symptom", urgencyLevel: "high", vetRecommendation: "watch", sources })] }))
    renderOwnerPage(<OwnerChatPage />)
    await openConversation()

    expect(await screen.findByText("Theo dõi sát")).toBeInTheDocument()
    expect(screen.getByText("Triệu chứng")).toBeInTheDocument()
    expect(screen.queryByText("symptom")).not.toBeInTheDocument()
    expect(screen.queryByText("high")).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole("button", { name: "Nguồn tham khảo (2)" }))
    expect(screen.getByRole("link", { name: "Chó bỏ ăn" })).toHaveAttribute("href", "https://vet.test/an")
    expect(screen.getByText("Sổ tay thú y").closest("a")).toBeNull()
  })
})
