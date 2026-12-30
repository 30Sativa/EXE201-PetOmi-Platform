import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Star } from "lucide-react"
import { toast } from "sonner"

import FormActions from "@/components/dashboard/owner/FormActions"
import { TextAreaField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { createClinicReviewApi } from "@/services/clinic-review.service"

const RATINGS = ["Tệ", "Chưa tốt", "Bình thường", "Tốt", "Tuyệt vời"]
const LONGEST_REVIEW = 1000

interface ClinicReviewModalProps {
  clinicId: string
  appointmentId: string
  /** Which visit the review is about. */
  visitLabel: string
  onClose: () => void
}

export default function ClinicReviewModal({ clinicId, appointmentId, visitLabel, onClose }: ClinicReviewModalProps) {
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [content, setContent] = useState("")
  const shownRating = hoveredRating || rating

  const create = useMutation({
    mutationFn: createClinicReviewApi,
    onSuccess: () => {
      toast.success("Cảm ơn bạn đã đánh giá phòng khám! 🎉")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.myClinicReviews }),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (rating === 0) {
      toast.error("Vui lòng chọn số sao đánh giá.")
      return
    }
    if (!content.trim()) {
      toast.error("Vui lòng nhập nội dung đánh giá.")
      return
    }
    create.mutate({ clinicId, appointmentId, rating, reviewContent: content.trim() })
  }

  return (
    <Modal
      title="Đánh giá phòng khám"
      description={visitLabel}
      onClose={onClose}
      isBusy={create.isPending}
      className="w-[min(460px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-5">
        <div className="grid place-items-center gap-2">
          <div className="flex items-center gap-1.5">
            {RATINGS.map((label, index) => {
              const value = index + 1
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setRating(value)}
                  onMouseEnter={() => setHoveredRating(value)}
                  onMouseLeave={() => setHoveredRating(0)}
                  disabled={create.isPending}
                  aria-label={`${value} sao`}
                  aria-pressed={value === rating}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "size-9 transition-colors",
                      value <= shownRating ? "fill-po-warning text-po-warning" : "fill-transparent text-po-border-strong",
                    )}
                  />
                </button>
              )
            })}
          </div>
          <p className="h-5 text-sm font-semibold text-po-text-muted">
            {shownRating > 0 ? RATINGS[shownRating - 1] : "Chạm để chọn sao"}
          </p>
        </div>
        <TextAreaField
          label="Nhận xét của bạn"
          rows={4}
          maxLength={LONGEST_REVIEW}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Phòng khám phục vụ thế nào? Bác sĩ có tận tình không?"
          hint={`${content.length}/${LONGEST_REVIEW}`}
          disabled={create.isPending}
        />
        <FormActions submitLabel="Gửi đánh giá" busyLabel="Đang gửi..." isBusy={create.isPending} onCancel={onClose} />
      </form>
    </Modal>
  )
}
