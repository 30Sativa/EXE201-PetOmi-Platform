import { useTotalRecords } from "@/hooks/usePagedList"
import { startOfDay } from "@/lib/dayInput"
import { toDateInputValue } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getAuditLogsApi } from "@/services/admin.service"

/** How many actions were logged since midnight, of today or of some days ago. */
export function useAuditLogCount(daysAgo = 0, filters: { category?: string; action?: string } = {}) {
  const day = new Date()
  day.setDate(day.getDate() - daysAgo)

  return useTotalRecords({
    keyOf: queryKeys.admin.auditLogs.list,
    load: getAuditLogsApi,
    filters: { ...filters, fromDate: startOfDay(toDateInputValue(day)) },
  })
}
