import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { MessageSquare, Search, Star } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import LoadOlderAppointments from "@/components/dashboard/owner/appointments/LoadOlderAppointments"
import ClinicReviewModal from "@/components/dashboard/owner/reviews/ClinicReviewModal"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { useOwnerAppointments } from "@/hooks/useOwnerAppointments"
import { usePetName } from "@/hooks/usePets"
import { appointmentStatusKey, appointmentTypeLabel } from "@/lib/clinicDisplay"
import { formatDate, formatNumber } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { getMyClinicReviewsApi } from "@/services/clinic-review.service"
import type { AppointmentListItemResponse } from "@/types"

function averageOf(ratings: number[]) {
  if (ratings.length === 0) return "-"
  return formatNumber(Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10) / 10)
}

export default function OwnerReviewsPage() {
  const appointments = useOwnerAppointments()
  const petName = usePetName()
  const reviews = useQuery({ queryKey: queryKeys.myClinicReviews, queryFn: getMyClinicReviewsApi })
  const [search, setSearch] = useState("")
  const [reviewing, setReviewing] = useState<AppointmentListItemResponse | null>(null)

  const visits = (appointments.data ?? []).filter(({ status }) => appointmentStatusKey(status) === "completed")
  const labelOf = (visit: AppointmentListItemResponse) =>
    `${appointmentTypeLabel(visit.appointmentType)} · ${petName(visit.petId)} · ${formatDate(visit.appointmentDate)}`
  const wanted = search.trim().toLowerCase()
  const shown = visits.filter((visit) => labelOf(visit).toLowerCase().includes(wanted))

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h2 className="text-xl font-bold text-po-text">Đánh giá của tôi</h2>
        <p className="mt-1 text-sm text-po-text-muted">Đánh giá phòng khám sau khi lượt khám của bé đã hoàn tất.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Figure label="Đánh giá đã gửi" value={reviews.data ? String(reviews.data.length) : "-"} />
        <Figure
          label="Điểm trung bình"
          value={averageOf((reviews.data ?? []).map(({ rating }) => rating))}
          hasStar
        />
        <Figure
          label="Lượt khám đủ điều kiện"
          value={appointments.data ? `${visits.length}${appointments.hasNextPage ? "+" : ""}` : "-"}
        />
      </div>

      <div className="relative max-w-sm">
        <input
          type="text"
          aria-label="Tìm lượt khám"
          placeholder="Tìm kiếm lượt khám..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="h-11 w-full rounded-full border border-po-border bg-white px-4 pl-10 text-sm"
        />
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-subtle" />
      </div>

      <DashboardSection title={appointments.data ? `${shown.length} lượt khám` : "Lượt khám"}>
        <WhenLoaded query={appointments}>
          {() => (
            <WhenLoaded query={reviews}>
              {(sent) => (
                <>
                  {shown.length === 0 ? (
                    <EmptyState
                      icon={MessageSquare}
                      title={visits.length === 0 ? "Chưa có lượt khám đủ điều kiện" : "Không tìm thấy lượt khám nào"}
                      description={
                        visits.length === 0
                          ? "Bạn có thể đánh giá sau khi lịch khám được hoàn tất."
                          : "Thử tìm kiếm với từ khóa khác."
                      }
                    />
                  ) : (
                    <div className="grid gap-4">
                      {shown.map((visit) => (
                        <VisitCard
                          key={visit.appointmentId}
                          visit={visit}
                          petName={petName(visit.petId)}
                          // The API accepts one review for each clinic, not for each visit.
                          isReviewed={sent.some(({ clinicId }) => clinicId === visit.clinicId)}
                          onReview={() => setReviewing(visit)}
                        />
                      ))}
                    </div>
                  )}
                  <LoadOlderAppointments query={appointments} />
                </>
              )}
            </WhenLoaded>
          )}
        </WhenLoaded>
      </DashboardSection>

      {reviews.data?.length ? (
        <DashboardSection title="Đánh giá đã gửi">
          <div className="grid gap-3">
            {reviews.data.map((review) => (
              <div key={review.reviewId} className="rounded-2xl border border-po-border bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <div role="img" aria-label={`${review.rating} sao`} className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star
                        key={value}
                        className={cn(
                          "size-4",
                          value <= review.rating ? "fill-po-warning text-po-warning" : "text-po-border-strong",
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-po-text-subtle">{formatDate(review.createdAt)}</span>
                </div>
                <p className="mt-2 text-sm text-po-text">{review.reviewContent}</p>
              </div>
            ))}
          </div>
        </DashboardSection>
      ) : null}

      {reviewing ? (
        <ClinicReviewModal
          clinicId={reviewing.clinicId}
          appointmentId={reviewing.appointmentId}
          visitLabel={labelOf(reviewing)}
          onClose={() => setReviewing(null)}
        />
      ) : null}
    </div>
  )
}

interface VisitCardProps {
  visit: AppointmentListItemResponse
  petName: string
  isReviewed: boolean
  onReview: () => void
}

function VisitCard({ visit, petName, isReviewed, onReview }: VisitCardProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-po-border bg-white p-4 transition hover:border-po-border-strong">
      <div className="min-w-0">
        <p className="font-bold text-po-text">{appointmentTypeLabel(visit.appointmentType)}</p>
        <p className="mt-0.5 text-xs text-po-text-muted">
          {petName} · {formatDate(visit.appointmentDate)}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge variant="success" label="Đã khám" />
        {isReviewed ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-po-success-soft px-3 py-1.5 text-xs font-bold text-po-success">
            <Star className="size-3.5 fill-po-success" />
            Đã đánh giá
          </span>
        ) : (
          <button
            type="button"
            onClick={onReview}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-po-primary px-4 text-xs font-bold text-white transition hover:bg-po-primary-hover"
          >
            <Star className="size-3.5" />
            Đánh giá
          </button>
        )}
      </div>
    </div>
  )
}

function Figure({ label, value, hasStar }: { label: string; value: string; hasStar?: boolean }) {
  return (
    <div className="rounded-3xl border border-po-border bg-po-surface-muted p-4">
      <p className="text-sm font-semibold text-po-text-muted">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-po-text">
        {value}
        {hasStar ? (
          <Star className={cn("size-5", value === "-" ? "text-po-border-strong" : "fill-po-warning text-po-warning")} />
        ) : null}
      </p>
    </div>
  )
}
