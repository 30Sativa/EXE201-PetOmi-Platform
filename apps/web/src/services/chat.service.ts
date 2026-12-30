import { api } from "@/lib/axios"
import { unwrapResponse } from "@/services/api-response"
import type {
  ChatConversationResponse,
  ChatMessageResponse,
  SendChatMessageRequest,
  SendChatMessageResponse,
} from "@/types"

export const sendChatMessageApi = async (request: SendChatMessageRequest): Promise<SendChatMessageResponse> => {
  const response = await api.post("/chat/messages", request)
  return unwrapResponse<SendChatMessageResponse>(response)
}

/** False when it was too late: the answer is there, or the question had failed. */
export const cancelChatMessageApi = async (messageId: string): Promise<boolean> => {
  const response = await api.post(`/chat/messages/${messageId}/cancel`)
  return unwrapResponse<boolean>(response)
}

/** The latest messages, the oldest of them first. */
export const getConversationMessagesApi = async (conversationId: string): Promise<ChatMessageResponse[]> => {
  const response = await api.get(`/chat/conversations/${conversationId}/messages`, { params: { skip: 0, take: 50 } })
  return unwrapResponse<ChatMessageResponse[]>(response)
}

export const getChatConversationsApi = async (): Promise<ChatConversationResponse[]> => {
  const response = await api.get("/chat/conversations", { params: { take: 30 } })
  return unwrapResponse<ChatConversationResponse[]>(response)
}
