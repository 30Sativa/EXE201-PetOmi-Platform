import {
  describeAction,
  describeCategory,
  describeSeverity,
} from "@/components/dashboard/admin/audit-logs/auditActions"
import { formatDateTime, formatRelativeTime, formatShortId } from "@/lib/format"
import type { AuditLogItemResponse } from "@/types"

export default function AuditLogCard({ log }: { log: AuditLogItemResponse }) {
  const action = describeAction(log.category, log.action)
  const category = describeCategory(log.category)
  const severity = describeSeverity(log.severity)

  return (
    <article className="rounded-[24px] bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white ring-1 ring-po-border/80">
          <action.icon className={`size-4 ${action.color}`} />
        </span>
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className={`text-sm font-extrabold ${action.color}`}>{action.label}</h3>
            <p className="mt-1 text-xs text-po-text-muted">
              {formatDateTime(log.createdAt)} · {formatRelativeTime(log.createdAt)}
            </p>
          </div>
          <span className={`text-xs font-bold ${severity.color}`}>{severity.label}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-2 rounded-2xl bg-white/70 p-3 text-xs text-po-text-muted ring-1 ring-po-border/60">
        <span className={`flex items-center gap-1.5 font-semibold ${category.color}`}>
          <category.icon className="size-3.5 shrink-0" />
          {category.label}
        </span>
        <span>Người thực hiện: {log.userEmail ?? "Hệ thống"}</span>
        {log.userId ? <span className="font-mono">UserId: {formatShortId(log.userId)}</span> : null}
        <span className="font-mono">IP: {log.ipAddress ?? "-"}</span>
      </div>
    </article>
  )
}
