import { useEffect, useRef, useState } from "react"
import { Loader2 } from "lucide-react"

import ChatHeader from "@/components/dashboard/owner/chat/ChatHeader"
import ChatMessage, { AssistantBubble } from "@/components/dashboard/owner/chat/ChatMessage"
import QuestionForm from "@/components/dashboard/owner/chat/QuestionForm"
import QuestionSuggestions from "@/components/dashboard/owner/chat/QuestionSuggestions"
import ErrorState from "@/components/ui/ErrorState"
import { isUnanswered, useConversationMessages, useConversations, useSendMessage, useStopAnswer } from "@/hooks/useChat"
import { usePets } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"

interface ChatRoomProps {
  /** Null until the first question of a new conversation has been sent. */
  conversationId: string | null
  isConnected: boolean
  /** The pet of a new conversation; null until the owner has chosen one or none. */
  chosenPetId: string | null
  onChoosePet: (petId: string) => void
  onStarted: (conversationId: string) => void
}

export default function ChatRoom({ conversationId, isConnected, chosenPetId, onChoosePet, onStarted }: ChatRoomProps) {
  const { data: pets } = usePets()
  const { data: conversations } = useConversations()
  const messages = useConversationMessages(conversationId, isConnected)
  const send = useSendMessage()
  const stopAnswer = useStopAnswer()

  const [question, setQuestion] = useState("")
  const [error, setError] = useState<string | null>(null)
  const isStopWanted = useRef(false)
  const end = useRef<HTMLDivElement>(null)

  const fixedPetId = conversations?.find((conversation) => conversation.conversationId === conversationId)?.petId
  const onlyPetId = pets?.length === 1 ? pets[0].petId : ""
  const petId = fixedPetId ?? chosenPetId ?? onlyPetId
  const unanswered = messages.data?.find(isUnanswered)

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages.data])

  const stop = (messageId: string) =>
    stopAnswer.mutate(messageId, {
      onError: (failure) => setError(getErrorMessage(failure, "Chưa dừng được phản hồi. Vui lòng thử lại.")),
    })

  const handleSend = () => {
    const content = question.trim()
    isStopWanted.current = false
    setQuestion("")
    setError(null)

    send.mutate(
      { content, conversationId: conversationId ?? undefined, petId: petId || undefined },
      {
        onSuccess: (sent) => {
          onStarted(sent.conversationId)
          if (isStopWanted.current) stop(sent.messageId)
        },
        onError: (failure) => {
          // Something new may have been typed in the meantime.
          setQuestion((typed) => [content, typed].filter(Boolean).join("\n"))
          setError(getErrorMessage(failure, "Không gửi được tin nhắn. Vui lòng thử lại sau."))
        },
      },
    )
  }

  const handleStop = () => {
    setError(null)
    // A question on its way may have arrived already, so it is not taken back but stopped as soon as it has an id.
    if (send.isPending) isStopWanted.current = true
    else if (unanswered && !stopAnswer.isPending) stop(unanswered.messageId)
  }

  return (
    <section className="order-1 flex min-h-[640px] min-w-0 flex-col overflow-hidden rounded-[24px] bg-white/92 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 xl:order-2 xl:min-h-0">
      <ChatHeader isConnected={isConnected} petId={petId} isPetFixed={Boolean(fixedPetId)} onPetChange={onChoosePet} />

      <div className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-gradient-to-b from-white to-po-surface-muted/20 px-4 py-6 sm:px-6">
        <div className="pointer-events-none absolute bottom-0 left-0 h-40 w-40 opacity-40 [background-image:radial-gradient(var(--po-color-border)_1px,transparent_1px)] [background-size:14px_14px]" />
        {conversationId === null || messages.data?.length === 0 ? (
          <QuestionSuggestions onChoose={setQuestion} />
        ) : messages.data ? (
          messages.data.map((message) => <ChatMessage key={message.messageId} message={message} />)
        ) : messages.isError ? (
          <ErrorState title="Không tải được lịch sử chat" error={messages.error} onRetry={() => void messages.refetch()} />
        ) : (
          <LoadingMessages />
        )}
        {unanswered ? (
          <AssistantBubble className="inline-flex items-center gap-2 font-semibold text-po-text-muted">
            <Loader2 className="size-4 animate-spin" />
            PetOmi đang chuẩn bị câu trả lời
          </AssistantBubble>
        ) : null}
        <div ref={end} />
      </div>

      <QuestionForm
        value={question}
        onChange={setQuestion}
        isBusy={send.isPending || unanswered !== undefined}
        error={error}
        onSend={handleSend}
        onStop={handleStop}
      />
    </section>
  )
}

function LoadingMessages() {
  return (
    <div className="grid flex-1 content-center gap-3">
      <div className="h-16 w-3/4 animate-pulse rounded-[22px] bg-po-surface-muted" />
      <div className="ml-auto h-16 w-2/3 animate-pulse rounded-[22px] bg-po-primary-soft" />
      <div className="h-20 w-4/5 animate-pulse rounded-[22px] bg-po-surface-muted" />
    </div>
  )
}
