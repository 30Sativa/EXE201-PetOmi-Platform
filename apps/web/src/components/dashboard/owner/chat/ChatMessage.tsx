import { useState, type ReactNode } from "react"
import { AlertTriangle, Bot, ChevronRight, ExternalLink } from "lucide-react"

import { intentLabel, messageStatusLabel, urgencyLabel, vetAdvice } from "@/components/dashboard/owner/chat/chatDisplay"
import { isFromOwner } from "@/hooks/useChat"
import { cn } from "@/lib/utils"
import type { ChatMessageResponse, SourceEntry } from "@/types"

export default function ChatMessage({ message }: { message: ChatMessageResponse }) {
  if (isFromOwner(message)) {
    return (
      <div className="relative flex justify-end gap-3">
        <div className="max-w-[82%] rounded-[22px] bg-po-primary px-4 py-3 text-sm leading-6 text-white shadow-sm">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
          <p className="mt-2 text-[11px] font-semibold text-white/78">{messageStatusLabel(message.status)}</p>
        </div>
      </div>
    )
  }

  return message.status.toLowerCase() === "failed" ? <FailedAnswer message={message} /> : <Answer message={message} />
}

/** A bubble on the side of the assistant. */
export function AssistantBubble({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className="relative flex justify-start gap-3">
      <span className="mt-1 grid size-9 shrink-0 place-items-center rounded-2xl bg-po-accent-soft text-po-success">
        <Bot className="size-4" />
      </span>
      <div className={cn("max-w-[82%] rounded-[22px] bg-white px-4 py-3 text-sm ring-1 ring-po-border/70", className)}>
        {children}
      </div>
    </div>
  )
}

function FailedAnswer({ message }: { message: ChatMessageResponse }) {
  return (
    <AssistantBubble className="bg-po-danger-soft leading-6 shadow-sm ring-po-danger-soft">
      <p className="whitespace-pre-wrap break-words">{message.content}</p>
      <div className="mt-3 flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-po-danger">
        <AlertTriangle className="size-3.5 shrink-0" />
        <span>Yêu cầu gặp sự cố. Bạn hãy gửi lại câu hỏi nhé.</span>
      </div>
    </AssistantBubble>
  )
}

function Answer({ message }: { message: ChatMessageResponse }) {
  const advice = vetAdvice(message.vetRecommendation)
  const details = [messageStatusLabel(message.status), intentLabel(message.intent), urgencyLabel(message.urgencyLevel)]

  return (
    <AssistantBubble className="leading-6 text-po-text shadow-sm">
      <p className="whitespace-pre-wrap break-words">{message.content}</p>
      {advice ? (
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] ring-1",
            advice.className,
          )}
        >
          <AlertTriangle className="size-3" />
          {advice.label}
        </span>
      ) : null}
      {message.sources.length > 0 ? <Sources sources={message.sources} /> : null}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-po-text-subtle">
        {details.map((detail) => (detail ? <span key={detail}>{detail}</span> : null))}
      </div>
    </AssistantBubble>
  )
}

function Sources({ sources }: { sources: SourceEntry[] }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="mt-3 rounded-2xl border border-po-border/70 bg-po-surface-muted/40 p-3">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between text-left"
      >
        <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-po-text-muted">
          Nguồn tham khảo ({sources.length})
        </span>
        <ChevronRight className={cn("size-3.5 text-po-text-subtle transition-transform", isOpen && "rotate-90")} />
      </button>
      {isOpen ? (
        <ul className="mt-2 flex flex-col gap-1.5">
          {sources.map((source, index) => (
            <li key={index}>
              <Source source={source} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function Source({ source }: { source: SourceEntry }) {
  const className = "flex items-start gap-2 rounded-xl bg-white px-3 py-2 text-left text-xs font-medium text-po-text"
  const text = (
    <span className="min-w-0 flex-1">
      <span className="line-clamp-1 font-extrabold">{source.title}</span>
      {source.snippet ? <span className="mt-0.5 line-clamp-2 text-po-text-muted">{source.snippet}</span> : null}
    </span>
  )

  // Much of the knowledge base has no address on the web.
  if (!/^https?:\/\//i.test(source.url)) return <div className={className}>{text}</div>

  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(className, "transition hover:bg-po-primary-soft hover:text-po-primary")}
    >
      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded bg-po-surface-muted text-po-text-subtle">
        <ExternalLink className="size-2.5" />
      </span>
      {text}
    </a>
  )
}
