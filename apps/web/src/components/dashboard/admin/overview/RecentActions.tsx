import { TrendingUp } from "lucide-react"

import { describeAction } from "@/components/dashboard/admin/audit-logs/auditActions"
import EmptyState from "@/components/ui/EmptyState"
import { formatDateTime } from "@/lib/format"
import type { AuditLogItemResponse } from "@/types"

export default function RecentActions({ logs }: { logs: AuditLogItemResponse[] }) {
  if (logs.length === 0) {
    return (
      <EmptyState icon={TrendingUp} title="Chưa có nhật ký" description="Không có hành động nào được ghi lại gần đây." />
    )
  }

  return (
    <div className="grid gap-3">
      {logs.map((log) => {
        const { label, icon: Icon, color } = describeAction(log.category, log.action)

        return (
          <div
            key={log.auditLogId}
            className="flex items-center gap-3 rounded-2xl bg-po-surface-muted/70 px-4 py-3 ring-1 ring-po-border/70"
          >
            <span className={`grid size-10 shrink-0 place-items-center rounded-2xl bg-white ring-1 ring-po-border/80 ${color}`}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-po-text">{label}</p>
              <p className="truncate text-xs text-po-text-muted">{log.userEmail ?? "Hệ thống"}</p>
            </div>
            <p className="text-right text-xs font-semibold text-po-text">{formatDateTime(log.createdAt)}</p>
          </div>
        )
      })}
    </div>
  )
}
