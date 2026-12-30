import { Plus, ShieldOff } from "lucide-react"

import CardButton from "@/components/dashboard/admin/CardButton"
import type { RoleUserProps } from "@/components/dashboard/admin/roles/RoleUserCells"
import RoleBadges from "@/components/dashboard/admin/users/RoleBadges"
import UserActiveBadge from "@/components/dashboard/admin/users/UserActiveBadge"
import UserInitial from "@/components/dashboard/admin/users/UserInitial"
import { formatDate } from "@/lib/format"

export default function RoleUserCard({ user, onAssign, onRevoke }: RoleUserProps) {
  return (
    <article className="rounded-[24px] bg-po-surface-muted/70 p-4 ring-1 ring-po-border/70">
      <div className="flex min-w-0 items-start gap-3">
        <UserInitial user={user} className="rounded-2xl bg-white text-po-primary ring-po-border/80" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-sm font-extrabold text-po-text">{user.fullName ?? "Chưa có tên"}</h3>
              <p className="mt-1 truncate text-xs text-po-text-muted">{user.email}</p>
            </div>
            <UserActiveBadge isActive={user.isActive} />
          </div>
          <RoleBadges roles={user.roles} className="mt-3" />
        </div>
      </div>

      <div className="mt-4 grid gap-2 rounded-2xl bg-white/70 p-3 text-xs text-po-text-muted ring-1 ring-po-border/60">
        <span>Ngày tạo: {formatDate(user.createdAt)}</span>
        <span>Hồ sơ: {user.isProfileCompleted ? "Hoàn thành" : "Chưa hoàn thành"}</span>
      </div>

      <div className="mt-4 flex">
        {user.roles.includes("Admin") ? (
          <CardButton icon={ShieldOff} tone="danger" onClick={onRevoke}>Thu hồi</CardButton>
        ) : (
          <CardButton icon={Plus} tone="primary" onClick={onAssign}>Gán Admin</CardButton>
        )}
      </div>
    </article>
  )
}
