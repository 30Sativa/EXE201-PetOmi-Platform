import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { Bug, Lightbulb, MessageSquareText, MonitorCog, Send, Sparkles, Star } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import { FEEDBACK_CATEGORIES } from "@/components/dashboard/feedbackCategories"
import { TextAreaField, TextField } from "@/components/ui/fields"
import { getErrorMessage, hasStatus } from "@/lib/apiError"
import { cn } from "@/lib/utils"
import { createWebsiteFeedbackApi } from "@/services/website-feedback.service"
import type { WebsiteFeedbackCategory } from "@/types"

const CATEGORIES: Array<{ value: WebsiteFeedbackCategory; icon: typeof Bug }> = [
  { value: "General", icon: MessageSquareText },
  { value: "Bug", icon: Bug },
  { value: "Feature", icon: Lightbulb },
  { value: "UX", icon: Sparkles },
  { value: "Performance", icon: MonitorCog },
]

const EMPTY_FEEDBACK = { category: "General" as WebsiteFeedbackCategory, rating: 5, subject: "", message: "" }

/** The API refuses more; browsers inside other apps send very long names. */
const MAX_BROWSER_INFO = 300

export default function WebsiteFeedbackPage() {
  const [feedback, setFeedback] = useState(EMPTY_FEEDBACK)
  const change = (values: Partial<typeof feedback>) => setFeedback({ ...feedback, ...values })

  const sendFeedback = useMutation({
    mutationFn: () =>
      createWebsiteFeedbackApi({
        ...feedback,
        pageUrl: window.location.href,
        browserInfo: navigator.userAgent.slice(0, MAX_BROWSER_INFO),
      }),
    onSuccess: () => setFeedback(EMPTY_FEEDBACK),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    sendFeedback.mutate()
  }

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h2 className="text-xl font-bold text-po-text">Góp ý về website</h2>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-po-text-muted">
          Gửi góp ý về lỗi, trải nghiệm sử dụng, hoặc tính năng bạn muốn PetOmi cải thiện.
        </p>
      </div>

      <DashboardSection title="Nội dung góp ý">
        <form onSubmit={submit} className="grid gap-5">
          <div role="group" aria-label="Loại góp ý" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {CATEGORIES.map(({ value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                aria-pressed={feedback.category === value}
                onClick={() => change({ category: value })}
                className={cn(
                  "flex min-h-[92px] flex-col items-start justify-between rounded-2xl border p-4 text-left text-sm font-bold transition",
                  feedback.category === value
                    ? "border-po-primary bg-po-primary-soft text-po-primary"
                    : "border-po-border bg-white text-po-text-muted hover:border-po-border-strong hover:text-po-text",
                )}
              >
                <Icon className="size-5" />
                {FEEDBACK_CATEGORIES[value]}
              </button>
            ))}
          </div>

          <div role="group" aria-label="Mức độ hài lòng">
            <p className="text-sm font-semibold text-po-text">Mức độ hài lòng</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((stars) => (
                <button
                  key={stars}
                  type="button"
                  aria-label={`${stars} sao`}
                  aria-pressed={feedback.rating === stars}
                  onClick={() => change({ rating: stars })}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold ring-1 transition",
                    feedback.rating >= stars
                      ? "bg-po-warning-soft text-po-warning ring-po-warning/30"
                      : "bg-white text-po-text-subtle ring-po-border hover:text-po-text",
                  )}
                >
                  <Star className={cn("size-4", feedback.rating >= stars && "fill-po-warning")} />
                </button>
              ))}
            </div>
          </div>

          <TextField
            label="Tiêu đề"
            value={feedback.subject}
            onChange={(event) => change({ subject: event.target.value })}
            maxLength={150}
            required
            placeholder="Ví dụ: Nút đặt lịch hơi khó tìm"
          />
          <TextAreaField
            label="Nội dung"
            value={feedback.message}
            onChange={(event) => change({ message: event.target.value })}
            maxLength={2000}
            required
            rows={8}
            placeholder="Mô tả ngắn gọn điều bạn gặp phải hoặc mong muốn cải thiện..."
          />

          {sendFeedback.isError ? (
            <p role="alert" className="rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
              {hasStatus(sendFeedback.error, 403)
                ? "Tài khoản Admin không gửi được góp ý website."
                : getErrorMessage(sendFeedback.error, "Không gửi được góp ý. Vui lòng thử lại.")}
            </p>
          ) : null}
          {sendFeedback.isSuccess ? (
            <p role="status" className="rounded-2xl bg-po-success-soft px-4 py-3 text-sm font-semibold text-po-success">
              Cảm ơn bạn nhiều nha, góp ý đã tới PetOmi rồi. Team sẽ đọc thật kỹ và chăm chút web tốt hơn.
            </p>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={sendFeedback.isPending}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-bold text-white shadow-lg shadow-orange-200/40 transition hover:bg-po-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="size-4" />
              {sendFeedback.isPending ? "Đang gửi..." : "Gửi góp ý"}
            </button>
          </div>
        </form>
      </DashboardSection>
    </div>
  )
}
