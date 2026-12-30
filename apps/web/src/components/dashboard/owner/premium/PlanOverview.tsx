import { Database, Image as ImageIcon, PawPrint, Sparkles, Zap, type LucideIcon } from "lucide-react"

import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { ChatSubscriptionStatusResponse } from "@/types"

/** Which plan the account has, how much of it is used, and what it can do. */
export default function PlanOverview({ status }: { status: ChatSubscriptionStatusResponse }) {
  const { usage, capabilities, isPremium } = status
  const usedPercent = Math.min(100, Math.round((usage.usedMessages / Math.max(usage.monthlyMessageQuota, 1)) * 100))

  return (
    <section className="overflow-hidden rounded-3xl bg-white ring-1 ring-po-border/80">
      <div className="flex items-center gap-3 border-b border-po-border/70 bg-po-surface-muted/50 px-5 py-4">
        <span className="grid size-11 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          <PawPrint className="size-5" />
        </span>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-po-text-subtle">Gói của bạn</p>
          <p className="text-base font-bold text-po-text">Mức sử dụng dùng chung trong tài khoản</p>
        </div>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-3">
            <Figure
              label="Gói hiện tại"
              value={status.currentPlanName}
              hint={isPremium ? `Hết hạn ${formatDate(status.subscriptionExpiresAt)}` : "Gói miễn phí mặc định"}
              tone={isPremium ? "primary" : "muted"}
            />
            <Figure
              label="Mức sử dụng còn lại"
              value={`${100 - usedPercent}%`}
              hint="Dùng chung cho toàn bộ tài khoản"
              tone="primary"
            />
            <Figure label="Làm mới vào" value={formatDate(usage.resetAt)} hint="Tự đặt lại theo chu kỳ" tone="success" />
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-semibold text-po-text-muted">
              <span>Đã sử dụng trong chu kỳ</span>
              <span className={cn(!status.canSend && "text-po-danger")}>{usedPercent}%</span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-po-surface-muted">
              <div
                className={cn("h-full rounded-full transition-all", status.canSend ? "bg-po-primary" : "bg-po-danger")}
                style={{ width: `${usedPercent}%` }}
              />
            </div>
            {status.canSend ? null : (
              <p className="mt-3 rounded-xl bg-po-danger-soft px-3 py-2.5 text-sm font-semibold text-po-danger">
                Bạn đã dùng hết mức sử dụng {isPremium ? "Premium" : "Free"} trong chu kỳ hiện tại.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-po-surface-muted/60 p-4 ring-1 ring-po-border/60">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-po-text-subtle">
            <Sparkles className="size-3.5 text-po-primary" />
            Gói của bạn có gì
          </p>
          <div className="mt-3 grid gap-2">
            <Capability
              icon={Database}
              label="Tư vấn sâu theo hồ sơ từng bé"
              value={capabilities.deepRagEnabled ? "Có" : "Chưa"}
              isActive={capabilities.deepRagEnabled}
            />
            <Capability
              icon={ImageIcon}
              label="Gửi ảnh cho AI xem"
              value={capabilities.imageUploadEnabled ? "Có" : "Chưa"}
              isActive={capabilities.imageUploadEnabled}
            />
            <Capability
              icon={Zap}
              label="Tốc độ phản hồi"
              value={capabilities.priorityLevel > 0 ? "Ưu tiên" : "Tiêu chuẩn"}
              isActive={capabilities.priorityLevel > 0}
            />
          </div>
        </div>
      </div>
    </section>
  )
}

const TONES = {
  primary: { box: "bg-po-primary-soft/60 ring-po-primary/15", label: "text-po-primary", value: "text-po-primary" },
  success: { box: "bg-po-success-soft/60 ring-po-success/15", label: "text-po-success", value: "text-po-success" },
  muted: { box: "bg-po-surface-muted ring-po-border/60", label: "text-po-text-subtle", value: "text-po-text" },
}

interface FigureProps {
  label: string
  value: string
  hint: string
  tone: keyof typeof TONES
}

function Figure({ label, value, hint, tone }: FigureProps) {
  const classes = TONES[tone]

  return (
    <div className={cn("rounded-2xl p-4 ring-1", classes.box)}>
      <p className={cn("text-[11px] font-bold uppercase tracking-[0.1em]", classes.label)}>{label}</p>
      <p className={cn("mt-1.5 truncate text-xl font-bold", classes.value)}>{value}</p>
      <p className="mt-0.5 truncate text-xs font-medium text-po-text-subtle">{hint}</p>
    </div>
  )
}

interface CapabilityProps {
  icon: LucideIcon
  label: string
  value: string
  isActive: boolean
}

function Capability({ icon: Icon, label, value, isActive }: CapabilityProps) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-white px-3 py-2.5 text-sm ring-1 ring-po-border/60">
      <span className="flex min-w-0 flex-1 items-start gap-2 font-medium leading-5 text-po-text-muted">
        <Icon className={cn("size-4 shrink-0", isActive ? "text-po-primary" : "text-po-text-subtle")} />
        <span>{label}</span>
      </span>
      <span
        className={cn(
          "shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-bold leading-5",
          isActive ? "bg-po-primary-soft/65 text-po-text" : "bg-po-surface-muted text-po-text-subtle",
        )}
      >
        {value}
      </span>
    </div>
  )
}
