import { useState } from "react"
import { Activity, ArrowUpDown, CalendarDays, ChevronDown, Clock, Filter, LayoutDashboard } from "lucide-react"

import AdminPagedList from "@/components/dashboard/admin/AdminPagedList"
import AdminTabs from "@/components/dashboard/admin/AdminTabs"
import AuditActionFilter from "@/components/dashboard/admin/audit-logs/AuditActionFilter"
import { AUDIT_CATEGORIES } from "@/components/dashboard/admin/audit-logs/auditActions"
import AuditLogCard from "@/components/dashboard/admin/audit-logs/AuditLogCard"
import AuditLogCells from "@/components/dashboard/admin/audit-logs/AuditLogCells"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import { useAuditLogCount } from "@/hooks/useAuditLogCount"
import { usePagedList } from "@/hooks/usePagedList"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { getAuditLogsApi } from "@/services/admin.service"

const CATEGORY_TABS = [
  { value: "", label: "Tất cả", icon: LayoutDashboard },
  ...Object.entries(AUDIT_CATEGORIES).map(([value, { label, icon }]) => ({ value, label, icon })),
]

export default function AdminAuditLogsPage() {
  const [category, setCategory] = useState("")
  const [action, setAction] = useState("")
  const [showsFilters, setShowsFilters] = useState(false)

  const filters = { category, action }
  const list = usePagedList({
    keyOf: queryKeys.admin.auditLogs.list,
    load: getAuditLogsApi,
    filters,
    initialPageSize: 20,
  })
  const today = useAuditLogCount(0, filters)
  const lastSevenDays = useAuditLogCount(6, filters)

  const chooseCategory = (nextCategory: string) => {
    setCategory(nextCategory)
    if (nextCategory && !(action in AUDIT_CATEGORIES[nextCategory].actions)) setAction("")
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <AdminPageHeader
        kicker="Nhật ký quản trị"
        title="Nhật ký hành động"
        description="Theo dõi thao tác admin, người thực hiện, thời gian và địa chỉ IP trong một bảng vận hành."
        icon={Activity}
        metrics={[
          { label: "Tổng hành động", value: list.meta?.totalRecords, icon: Activity },
          { label: "Hôm nay", value: today, icon: Clock },
          { label: "7 ngày qua", value: lastSevenDays, icon: ArrowUpDown },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminTabs label="Danh mục" tabs={CATEGORY_TABS} value={category} onChange={chooseCategory} />
        <button
          type="button"
          aria-expanded={showsFilters}
          onClick={() => setShowsFilters(!showsFilters)}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-2xl px-4 text-xs font-semibold transition",
            showsFilters || action
              ? "bg-po-primary text-white"
              : "bg-white text-po-text-muted ring-1 ring-po-border/80 hover:bg-po-surface-muted",
          )}
        >
          <Filter className="size-3.5" />
          Lọc
          {showsFilters ? <ChevronDown className="size-3" /> : null}
        </button>
      </div>

      {showsFilters ? <AuditActionFilter category={category} action={action} onChange={setAction} /> : null}

      <AdminPagedList
        list={list}
        itemKey={(log) => log.auditLogId}
        tableClassName="min-w-[1020px]"
        columns={[
          { label: "Thời gian", icon: CalendarDays, className: "w-[180px]" },
          { label: "Hành động", className: "w-[220px]" },
          { label: "Danh mục", className: "w-[140px]" },
          { label: "Người thực hiện", className: "w-[220px]" },
          { label: "Mức độ", className: "w-[120px]" },
          { label: "Địa chỉ IP", className: "w-[140px]" },
        ]}
        renderCells={(log) => <AuditLogCells log={log} />}
        renderCard={(log) => <AuditLogCard log={log} />}
        empty={{
          icon: Activity,
          title: "Không có bản ghi nào",
          description:
            category || action
              ? "Không có hành động nào khớp với bộ lọc."
              : "Chưa có hành động nào được ghi lại trong hệ thống.",
        }}
      />
    </div>
  )
}
