import { useLayoutEffect, useRef, type ComponentProps, type FormEvent } from "react"
import { Crown, Send, Square } from "lucide-react"
import { Link } from "react-router-dom"

import { usePremiumStatus } from "@/hooks/usePremium"
import { cn } from "@/lib/utils"

const TALLEST_INPUT = 160

interface QuestionFormProps {
  value: string
  onChange: (value: string) => void
  /** While a question is on its way or being answered, the button stops it. */
  isBusy: boolean
  error: string | null
  onSend: () => void
  onStop: () => void
}

export default function QuestionForm({ value, onChange, isBusy, error, onSend, onStop }: QuestionFormProps) {
  const input = useRef<HTMLTextAreaElement>(null)
  const { data: status } = usePremiumStatus()
  const isUsedUp = status?.canSend === false

  useLayoutEffect(() => {
    if (!input.current) return
    input.current.style.height = "auto"
    input.current.style.height = `${Math.min(input.current.scrollHeight, TALLEST_INPUT)}px`
  }, [value])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (value.trim() && !isBusy && !isUsedUp) onSend()
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-po-border/80 bg-white/90 px-4 py-4 sm:px-5">
      {error ? (
        <p role="alert" className="mb-3 rounded-2xl bg-po-danger-soft px-4 py-2 text-sm font-semibold text-po-danger">
          {error}
        </p>
      ) : null}

      {isUsedUp ? (
        <div className="mb-3 flex flex-col gap-2 rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger sm:flex-row sm:items-center sm:justify-between">
          <span>Bạn đã dùng hết mức sử dụng PetOmi AI trong chu kỳ hiện tại.</span>
          <Link
            to="/dashboard/owner/ai-plan"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-po-primary ring-1 ring-po-border"
          >
            <Crown className="size-3.5" />
            Xem các gói
          </Link>
        </div>
      ) : null}

      <div className="relative">
        <textarea
          ref={input}
          aria-label="Câu hỏi"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={1}
          maxLength={10000}
          disabled={!isBusy && isUsedUp}
          placeholder={
            isUsedUp ? "Mức sử dụng hiện tại đã hết. Xem các gói để tiếp tục nhé." : "Nhập câu hỏi cho PetOmi AI..."
          }
          className="max-h-40 min-h-14 w-full resize-none overflow-y-auto rounded-2xl border border-po-border bg-white px-4 py-3 pr-16 text-sm leading-6 text-po-text outline-none transition placeholder:text-po-text-subtle focus:border-po-primary focus:ring-[var(--po-focus-ring)] disabled:cursor-not-allowed disabled:bg-po-surface-muted/70"
        />
        {isBusy ? (
          <RoundButton key="stop" type="button" label="Dừng phản hồi" onClick={onStop} className="bg-po-text hover:bg-po-text-muted">
            <Square className="size-4 fill-current" />
          </RoundButton>
        ) : (
          <RoundButton
            key="send"
            type="submit"
            label="Gửi tin nhắn"
            disabled={!value.trim() || isUsedUp}
            className="bg-po-primary hover:bg-po-primary-hover"
          >
            <Send className="size-5" />
          </RoundButton>
        )}
      </div>
      <p className="mt-3 text-center text-xs font-medium text-po-text-subtle">
        PetOmi AI có thể mắc lỗi. Vui lòng xác minh thông tin quan trọng với bác sĩ thú y.
      </p>
    </form>
  )
}

function RoundButton({ label, className, ...button }: ComponentProps<"button"> & { label: string }) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        "absolute bottom-2.5 right-2.5 grid size-10 place-items-center rounded-full text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 active:translate-y-0",
        className,
      )}
      {...button}
    />
  )
}
