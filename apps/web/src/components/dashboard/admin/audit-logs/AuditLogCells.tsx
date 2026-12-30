import {
  describeAction,
  describeCategory,
  describeSeverity,
} from "@/components/dashboard/admin/audit-logs/auditActions"
import UserInitial from "@/components/dashboard/admin/users/UserInitial"
import { formatDateTime, formatRelativeTime, formatShortId } from "@/lib/format"
import type { AuditLogItemResponse } from "@/types"

export default function AuditLogCells({ log }: { log: AuditLogItemResponse }) {
  const action = describeAction(log.category, log.action)
  const category = describeCategory(log.category)
  const severity = describeSeverity(log.severity)

  return (
    <>
      <td>
        <p className="whitespace-nowrap text-sm font-semibold text-po-text">{formatDateTime(log.createdAt)}</p>
        <p className="mt-0.5 text-[10px] text-po-text-muted">{formatRelativeTime(log.createdAt)}</p>
      </td>
      <td>
        <div className={`flex items-center gap-2 text-sm font-semibold ${action.color}`}>
          <action.icon className="size-4 shrink-0" />
          <span className="min-w-0 break-words">{action.label}</span>
        </div>
      </td>
      <td>
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${category.color}`}>
          <category.icon className="size-3.5 shrink-0" />
          <span>{category.label}</span>
        </div>
      </td>
      <td>
        {log.userEmail ? (
          <div className="flex items-center gap-2">
            <UserInitial user={{ fullName: null, email: log.userEmail }} className="size-9 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-po-text">{log.userEmail}</p>
              {log.userId ? (
                <p className="font-mono text-[10px] text-po-text-muted">{formatShortId(log.userId)}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <span className="text-xs italic text-po-text-muted">Hệ thống</span>
        )}
      </td>
      <td className={`text-xs font-semibold ${severity.color}`}>{severity.label}</td>
      <td className="break-words font-mono text-[11px] text-po-text-muted">{log.ipAddress ?? "-"}</td>
    </>
  )
}
