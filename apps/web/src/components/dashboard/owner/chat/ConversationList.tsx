import { ChevronRight, Clock3, History, MessageSquare, Plus } from "lucide-react"

import ErrorState from "@/components/ui/ErrorState"
import { useConversations } from "@/hooks/useChat"
import { usePetName } from "@/hooks/usePets"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ChatConversationResponse } from "@/types"

interface ConversationListProps {
  openId: string | null
  /** Null starts a new conversation. */
  onOpen: (conversationId: string | null) => void
}

export default function ConversationList({ openId, onOpen }: ConversationListProps) {
  const conversations = useConversations()

  return (
    <aside className="order-2 flex min-h-[360px] flex-col overflow-hidden rounded-[24px] bg-white/88 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 xl:order-1 xl:min-h-0">
      <div className="flex items-center justify-between gap-3 border-b border-po-border/80 px-5 py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <History className="size-4 text-po-primary" />
            <h3 className="text-sm font-extrabold uppercase tracking-[0.12em] text-po-text-muted">Lịch sử chat</h3>
          </div>
          <p className="mt-1 truncate text-xs font-semibold text-po-text-subtle">Chọn một cuộc trò chuyện cũ</p>
        </div>
        <button
          type="button"
          onClick={() => onOpen(null)}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-po-primary px-3 text-xs font-bold text-white shadow-sm shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover active:translate-y-0"
          aria-label="Tạo cuộc trò chuyện mới"
          title="Tạo cuộc trò chuyện mới"
        >
          <Plus className="size-4" />
          Chat mới
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3 xl:max-h-none">
        {conversations.data ? (
          <Conversations all={conversations.data} openId={openId} onOpen={onOpen} />
        ) : conversations.isError ? (
          <ErrorState error={conversations.error} onRetry={() => void conversations.refetch()} />
        ) : (
          <div className="grid gap-2">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-20 animate-pulse rounded-2xl bg-po-surface-muted" />
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}

function Conversations({ all, openId, onOpen }: ConversationListProps & { all: ChatConversationResponse[] }) {
  if (all.length === 0) {
    return (
      <div className="grid min-h-[280px] place-items-center px-5 text-center">
        <div>
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-po-surface-muted text-po-text-muted ring-1 ring-po-border/70">
            <MessageSquare className="size-7" />
          </div>
          <h4 className="mt-5 text-base font-extrabold text-po-text">Chưa có lịch sử chat</h4>
          <p className="mt-2 text-sm leading-6 text-po-text-muted">
            Gửi câu hỏi đầu tiên để PetOmi lưu lại cuộc trò chuyện của bạn.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-2">
      {all.map((conversation) => (
        <Conversation
          key={conversation.conversationId}
          conversation={conversation}
          isOpen={conversation.conversationId === openId}
          onOpen={() => onOpen(conversation.conversationId)}
        />
      ))}
    </div>
  )
}

interface ConversationProps {
  conversation: ChatConversationResponse
  isOpen: boolean
  onOpen: () => void
}

function Conversation({ conversation, isOpen, onOpen }: ConversationProps) {
  const petName = usePetName()
  const title = conversation.title?.trim()

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-current={isOpen}
      className={cn(
        "group min-w-0 rounded-2xl p-3 text-left transition",
        isOpen
          ? "bg-po-primary text-white shadow-sm shadow-orange-200/40"
          : "bg-white text-po-text ring-1 ring-po-border/70 hover:bg-po-surface-muted",
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <p className="line-clamp-2 min-w-0 text-sm font-extrabold leading-5">
          {title && title !== "New conversation" ? title : "Cuộc trò chuyện mới"}
        </p>
        <ChevronRight
          className={cn(
            "mt-0.5 size-4 shrink-0 transition group-hover:translate-x-0.5",
            isOpen ? "text-white/80" : "text-po-text-subtle",
          )}
        />
      </div>
      <div
        className={cn(
          "mt-3 flex items-center gap-2 text-xs font-semibold",
          isOpen ? "text-white/78" : "text-po-text-subtle",
        )}
      >
        <Clock3 className="size-3.5 shrink-0" />
        <span>
          {formatDateTime(conversation.createdAt, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      <p className={cn("mt-1 truncate text-xs font-semibold", isOpen ? "text-white/78" : "text-po-text-muted")}>
        {conversation.petId ? petName(conversation.petId) : "Không gắn thú cưng"}
      </p>
    </button>
  )
}
