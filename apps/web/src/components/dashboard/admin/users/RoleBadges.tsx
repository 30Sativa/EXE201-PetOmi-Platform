import { Crown, ShieldCheck, UsersRound, type LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const ROLES: Record<string, { label: string; icon: LucideIcon; className: string }> = {
  Admin: { label: "Admin", icon: ShieldCheck, className: "bg-po-primary-soft text-po-primary" },
  Owner: { label: "Owner", icon: Crown, className: "bg-po-success-soft text-po-success" },
  Vet: { label: "Bác sĩ", icon: UsersRound, className: "bg-po-warning-soft text-po-warning" },
}

interface RoleBadgesProps {
  roles: string[]
  className?: string
}

export default function RoleBadges({ roles, className }: RoleBadgesProps) {
  if (roles.length === 0) return <span className="text-xs text-po-text-muted">Chưa có quyền</span>

  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {roles.map((role) => {
        const { label, icon: Icon, className: colors } = ROLES[role] ?? {
          label: role,
          icon: null,
          className: "bg-po-surface-muted text-po-text-muted",
        }

        return (
          <span
            key={role}
            className={cn("inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold", colors)}
          >
            {Icon ? <Icon className="size-2.5" /> : null}
            {label}
          </span>
        )
      })}
    </div>
  )
}
