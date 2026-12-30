import type { WebsiteFeedbackResponse } from "@/types"

export default function FeedbackText({ feedback }: { feedback: WebsiteFeedbackResponse }) {
  return (
    <>
      <p className="font-bold text-po-text">{feedback.subject}</p>
      <p className="mt-1 line-clamp-3 text-sm leading-6 text-po-text-muted" title={feedback.message}>
        {feedback.message}
      </p>
      {feedback.browserInfo ? (
        <p className="mt-2 line-clamp-1 text-[11px] text-po-text-subtle">{feedback.browserInfo}</p>
      ) : null}
    </>
  )
}
