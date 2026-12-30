import { useEffect, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { openHubConnection } from "@/lib/hubConnection"
import { queryKeys } from "@/lib/queryKeys"
import {
  cancelChatMessageApi,
  getChatConversationsApi,
  getConversationMessagesApi,
  sendChatMessageApi,
} from "@/services/chat.service"
import type { ChatMessageResponse } from "@/types"

export const isFromOwner = (message: ChatMessageResponse) => message.senderRole.toLowerCase() === "user"

export const isUnanswered = (message: ChatMessageResponse) =>
  isFromOwner(message) && ["pending", "processing"].includes(message.status.toLowerCase())

/** Tells the queries about every answer. Returns whether answers can come in this way at the moment. */
export function useChatConnection(userId?: string) {
  const queryClient = useQueryClient()
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!userId) return

    return openHubConnection({
      hub: "chat",
      userId,
      on: {
        "ai-response": ({ conversationId }: ChatMessageResponse) => {
          void queryClient.invalidateQueries({ queryKey: queryKeys.chat.messages(conversationId) })
          void queryClient.invalidateQueries({ queryKey: queryKeys.chat.conversations })
        },
      },
      onConnectionChange: (isNowConnected) => {
        setIsConnected(isNowConnected)
        if (isNowConnected) void queryClient.invalidateQueries({ queryKey: queryKeys.chat.all })
      },
    })
  }, [queryClient, userId])

  return isConnected
}

export const useConversations = () =>
  useQuery({ queryKey: queryKeys.chat.conversations, queryFn: getChatConversationsApi })

/** While an answer is awaited the messages are loaded again and again: often without the hub, rarely with it. */
export const useConversationMessages = (conversationId: string | null, isConnected: boolean) =>
  useQuery({
    queryKey: queryKeys.chat.messages(conversationId),
    queryFn: () => getConversationMessagesApi(conversationId ?? ""),
    enabled: conversationId !== null,
    refetchInterval: ({ state }) => {
      if (!state.data?.some(isUnanswered)) return false
      return isConnected ? 20_000 : 4_000
    },
  })

export function useSendMessage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: sendChatMessageApi,
    onSuccess: (sent, { content }) => {
      const question: ChatMessageResponse = { ...sent, content, senderRole: "User", sources: [] }
      queryClient.setQueryData<ChatMessageResponse[]>(queryKeys.chat.messages(sent.conversationId), (messages = []) =>
        messages.some(({ messageId }) => messageId === sent.messageId) ? messages : [...messages, question],
      )
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.chat.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.premium.status })
    },
  })
}

export function useStopAnswer() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cancelChatMessageApi,
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.chat.all }),
  })
}
