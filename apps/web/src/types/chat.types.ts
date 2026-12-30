export type SourceEntry = {
  url: string
  title: string
  snippet: string
}

export type ChatMessageResponse = {
  messageId: string
  conversationId: string
  senderRole: string
  status: string
  content: string
  intent?: string | null
  urgencyLevel?: string | null
  vetRecommendation?: string | null
  sources: SourceEntry[]
  createdAt: string
}

export type SendChatMessageRequest = {
  content: string
  conversationId?: string
  petId?: string
}

export type SendChatMessageResponse = {
  messageId: string
  conversationId: string
  status: string
  createdAt: string
}

export type ChatConversationResponse = {
  conversationId: string
  petId?: string | null
  title?: string | null
  createdAt: string
}
