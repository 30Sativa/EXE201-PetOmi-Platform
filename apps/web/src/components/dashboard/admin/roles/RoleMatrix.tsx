import { Check, ShieldCheck } from "lucide-react"

import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { cn } from "@/lib/utils"
import type { AdminRoleItemResponse } from "@/types"

interface RoleMatrixProps {
  title: string
  scope: "global" | "clinic"
  roles: AdminRoleItemResponse[]
}

/** Which role of a group may do what: one row for every permission, one column for every role. */
export default function RoleMatrix({ title, scope, roles }: RoleMatrixProps) {
  const permissions = [
    ...new Map(roles.flatMap((role) => role.permissions).map((item) => [item.permissionName, item])).values(),
  ].sort((left, right) => left.permissionName.localeCompare(right.permissionName))

  return (
    <div className="grid content-start gap-3 rounded-[24px] bg-po-surface-muted/60 p-3 ring-1 ring-po-border/70 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-extrabold text-po-text">{title}</h3>
          <StatusBadge
            variant={scope === "global" ? "info" : "warning"}
            label={scope === "global" ? "Global" : "Clinic"}
          />
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge variant="info" label={`${roles.length} roles`} />
          <StatusBadge variant="success" label={`${permissions.length} quyền`} />
        </div>
      </div>

      {roles.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="Chưa có role"
          description="Backend chưa trả role trong nhóm này."
          className="rounded-[20px] bg-white/70 py-8"
        />
      ) : (
        <div className="overflow-x-auto rounded-[20px] bg-white ring-1 ring-po-border/70">
          <table className="w-full border-collapse text-left" aria-label={title}>
            <thead>
              <tr className="border-b border-po-border/70 bg-gradient-to-b from-[#FFFCF8] to-[#FFF9F2]">
                <th className="sticky left-0 z-10 min-w-[200px] border-r border-po-border/60 bg-[#FFFCF8] px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-po-text-subtle">
                  Permission
                </th>
                {roles.map((role) => (
                  <th
                    key={role.roleId}
                    className="min-w-[120px] border-r border-po-border/40 px-3 py-3 text-center align-bottom last:border-r-0"
                  >
                    <span className="block text-xs font-extrabold text-po-text">{role.roleName}</span>
                    <span className="mt-1 block text-[10px] font-medium text-po-text-muted">
                      {role.assignedCount} người
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {permissions.map((permission, index) => (
                <tr
                  key={permission.permissionId}
                  className={cn("border-b border-po-border/40 last:border-b-0", index % 2 === 1 && "bg-po-surface-muted/30")}
                >
                  <th
                    scope="row"
                    title={permission.description ?? permission.permissionName}
                    className={cn(
                      "sticky left-0 z-10 border-r border-po-border/60 px-4 py-2.5 text-left text-xs font-semibold text-po-text",
                      index % 2 === 1 ? "bg-[#FBF6EF]" : "bg-white",
                    )}
                  >
                    {permission.permissionName}
                  </th>
                  {roles.map((role) => (
                    <td key={role.roleId} className="border-r border-po-border/30 px-3 py-2.5 text-center last:border-r-0">
                      {role.permissions.some((item) => item.permissionName === permission.permissionName) ? (
                        <span role="img" aria-label="Có quyền" className="inline-grid size-6 place-items-center rounded-full bg-po-success-soft text-po-success">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                      ) : (
                        <span role="img" aria-label="Không có quyền" className="inline-block size-1.5 rounded-full bg-po-border" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
