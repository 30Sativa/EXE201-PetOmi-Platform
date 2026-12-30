import { X } from "lucide-react"

import { AUDIT_CATEGORIES } from "@/components/dashboard/admin/audit-logs/auditActions"

interface AuditActionFilterProps {
  /** "" for all categories. */
  category: string
  action: string
  onChange: (action: string) => void
}

export default function AuditActionFilter({ category, action, onChange }: AuditActionFilterProps) {
  const groups = Object.entries(AUDIT_CATEGORIES).filter(([name]) => !category || name === category)

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-po-border/60">
      <label className="flex items-center gap-2 text-xs font-semibold text-po-text-muted">
        Hành động:
        <select
          value={action}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 rounded-xl border border-po-border bg-white px-3 text-xs font-semibold text-po-text outline-none transition focus:border-po-primary/40"
        >
          <option value="">Tất cả hành động</option>
          {groups.map(([name, { label, actions }]) => (
            <optgroup key={name} label={label}>
              {Object.entries(actions).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>

      {action ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="inline-flex h-9 items-center gap-1 rounded-2xl bg-po-surface-muted px-3 text-xs font-semibold text-po-text-muted transition hover:text-po-text"
        >
          <X className="size-3" />
          Xóa lọc
        </button>
      ) : null}
    </div>
  )
}
