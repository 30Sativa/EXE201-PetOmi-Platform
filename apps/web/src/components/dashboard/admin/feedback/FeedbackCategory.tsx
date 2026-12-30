import { Star } from "lucide-react"

import { describeFeedbackCategory } from "@/components/dashboard/feedbackCategories"
import type { WebsiteFeedbackResponse } from "@/types"

export default function FeedbackCategory({ feedback }: { feedback: WebsiteFeedbackResponse }) {
  return (
    <>
      <span className="inline-flex rounded-full bg-po-primary-soft px-2.5 py-1 text-xs font-bold text-po-primary">
        {describeFeedbackCategory(feedback.category)}
      </span>
      {feedback.rating ? (
        <span className="mt-2 flex items-center gap-1 text-xs font-bold text-po-warning">
          <Star className="size-3.5 fill-po-warning" />
          {feedback.rating}/5
        </span>
      ) : null}
    </>
  )
}
