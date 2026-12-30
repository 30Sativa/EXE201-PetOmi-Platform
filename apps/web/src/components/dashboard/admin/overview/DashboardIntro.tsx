import type { LucideIcon } from "lucide-react"
import { BadgeCheck, Building2, ChartNoAxesCombined, ShieldCheck, UserRound } from "lucide-react"
import { Link } from "react-router-dom"

import { formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

const linkClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition hover:-translate-y-0.5 active:translate-y-0 max-[480px]:w-full"
const plainLinkClass = cn(linkClass, "bg-white text-po-text ring-1 ring-po-border/90 hover:shadow-md")

interface DashboardIntroProps {
  pendingClinics?: number
  highAlerts?: number
  admins?: number
}

export default function DashboardIntro({ pendingClinics, highAlerts, admins }: DashboardIntroProps) {
  return (
    <section className="overflow-hidden rounded-[30px] bg-white/94 p-5 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80 md:p-7">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] xl:items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.13em] text-po-primary">
            <span className="grid size-7 place-items-center rounded-xl bg-po-primary-soft ring-1 ring-po-border/80">
              <ShieldCheck className="size-3.5" />
            </span>
            Trung tâm quản trị
          </div>

          <h2 className="mt-5 max-w-2xl text-3xl font-extrabold leading-[1.08] text-po-text md:text-4xl">
            Duyệt phòng khám nhanh, giữ <span className="text-po-primary">PetOmi</span> gọn và an toàn.
          </h2>
          <p className="mt-5 max-w-xl text-sm font-medium leading-7 text-po-text-muted">
            Theo dõi hiệu suất hệ thống và các hành động quản trị một cách nhanh chóng và dễ dàng.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/dashboard/admin/clinics"
              className={cn(linkClass, "bg-po-primary text-white shadow-lg shadow-orange-950/15 hover:bg-po-primary-hover")}
            >
              <BadgeCheck className="size-4" />
              Mở danh sách duyệt
            </Link>
            <Link to="/dashboard/admin/users" className={plainLinkClass}>
              <UserRound className="size-4" />
              Quản lý người dùng
            </Link>
            <Link to="/dashboard/admin/behavior" className={plainLinkClass}>
              <ChartNoAxesCombined className="size-4 text-po-primary" />
              Phân tích hành vi
            </Link>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <IntroNumber label="Phòng khám chờ duyệt" value={pendingClinics} icon={Building2} />
          <IntroNumber label="Cảnh báo an ninh" value={highAlerts} icon={ShieldCheck} />
          <IntroNumber label="Admin" value={admins} icon={UserRound} />
        </div>
      </div>
    </section>
  )
}

function IntroNumber({ label, value, icon: Icon }: { label: string; value?: number; icon: LucideIcon }) {
  return (
    <div className="relative min-h-32 rounded-[20px] bg-po-surface-muted/55 p-5 ring-1 ring-po-border/70">
      <p className="text-3xl font-extrabold tabular-nums text-po-text">{value === undefined ? "-" : formatNumber(value)}</p>
      <p className="mt-3 max-w-28 text-xs font-semibold leading-5 text-po-text-muted">{label}</p>
      <Icon className="absolute right-5 top-5 size-5 text-po-primary" />
    </div>
  )
}
