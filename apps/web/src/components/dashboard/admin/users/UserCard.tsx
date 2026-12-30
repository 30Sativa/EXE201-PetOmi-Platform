import { Ban, Clock3, Eye, KeyRound, Mail, ToggleRight } from "lucide-react"

import CardButton from "@/components/dashboard/admin/CardButton"
import RoleBadges from "@/components/dashboard/admin/users/RoleBadges"
import UserActiveBadge from "@/components/dashboard/admin/users/UserActiveBadge"
import type { UserActions } from "@/components/dashboard/admin/users/UserCells"
import UserInitial from "@/components/dashboard/admin/users/UserInitial"
import { formatDate, maskEmail } from "@/lib/format"
import type { AdminUserListResponse } from "@/types"

export default function UserCard({ user, onView, onToggle, onAssign }: UserActions & { user: AdminUserListResponse }) {
  return (
    <article className="rounded-[24px] bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
      <div className="flex min-w-0 items-start gap-3">
        <UserInitial user={user} className="rounded-2xl bg-white text-po-primary ring-po-border/80" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-extrabold text-po-text">{user.fullName ?? "Chưa có tên"}</h3>
              <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-po-text-muted">
                <Mail className="size-3 shrink-0" />
                <span className="truncate">{maskEmail(user.email)}</span>
              </p>
            </div>
            <UserActiveBadge isActive={user.isActive} />
          </div>
          <RoleBadges roles={user.roles} className="mt-3" />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2.5 text-xs text-po-text-muted ring-1 ring-po-border/60">
        <Clock3 className="size-3.5 shrink-0" />
        <span>Hoạt động gần nhất:</span>
        <span className="font-semibold text-po-text">
          {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Chưa đăng nhập"}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <CardButton icon={Eye} tone="neutral" onClick={onView}>Chi tiết</CardButton>
        {user.isActive ? (
          <CardButton icon={Ban} tone="danger" onClick={onToggle}>Khóa</CardButton>
        ) : (
          <CardButton icon={ToggleRight} tone="success" onClick={onToggle}>Mở khóa</CardButton>
        )}
        {user.roles.includes("Admin") ? null : (
          <CardButton icon={KeyRound} tone="primary" onClick={onAssign} className="basis-full">Gán Admin</CardButton>
        )}
      </div>
    </article>
  )
}
