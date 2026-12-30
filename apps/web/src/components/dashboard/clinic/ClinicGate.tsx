import { ArrowRight, ClipboardCheck } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import QueryState from "@/components/dashboard/clinic/QueryState"
import EmptyState from "@/components/ui/EmptyState"
import { useMyClinic } from "@/hooks/useClinicQueries"

/** For the clinic pages that every member of the staff may open. The others are below `RequireClinicPermission`. */
export default function ClinicGate({ children }: { children: ReactNode }) {
  return (
    <QueryState query={useMyClinic()} errorTitle="Chưa tải được thông tin phòng khám">
      {(clinic) =>
        clinic ? (
          children
        ) : (
          <EmptyState
            icon={ClipboardCheck}
            title="Chưa có hồ sơ phòng khám"
            description="Tạo hoặc tham gia phòng khám trước khi mở khu vực này."
            action={
              <Link
                to="/dashboard/owner/register-clinic"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
              >
                Đăng ký phòng khám
                <ArrowRight className="size-4" />
              </Link>
            }
          />
        )
      }
    </QueryState>
  )
}
