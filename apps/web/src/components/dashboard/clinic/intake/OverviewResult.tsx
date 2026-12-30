import { ShieldAlert, ShieldCheck } from "lucide-react"

import EmptyState from "@/components/ui/EmptyState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import type { PetOverviewMutation } from "@/hooks/usePetOverview"
import { getErrorMessage, hasStatus } from "@/lib/apiError"

import PetOverview from "./PetOverview"

/** What came of the last pet that was opened. */
export default function OverviewResult({ overview }: { overview: PetOverviewMutation }) {
  if (overview.data) return <PetOverview overview={overview.data} />

  return (
    <section className="rounded-[24px] border border-dashed border-po-border bg-po-surface-muted px-6">
      {overview.isPending ? (
        <div className="grid place-items-center py-12"><LoadingSpinner /></div>
      ) : overview.isError ? (
        <div role="alert">
          <EmptyState icon={ShieldAlert} title="Chưa mở được hồ sơ sức khỏe" description={reasonOf(overview.error)} />
        </div>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title="Chưa mở hồ sơ sức khỏe nào"
          description="Quét hộ chiếu thú cưng, nhập PetOmi ID hoặc dùng mã chia sẻ được chủ nuôi cấp để xem phần tổng quan được phép."
        />
      )}
    </section>
  )
}

const reasonOf = (error: unknown) =>
  hasStatus(error, 429)
    ? "Bạn thử quá nhiều lần. Vui lòng chờ một phút trước khi nhập mã khác."
    : getErrorMessage(error, "Hồ sơ này cần chủ nuôi cấp quyền trong app hoặc một lịch hẹn tại phòng khám.")
