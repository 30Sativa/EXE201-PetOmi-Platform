import { Plus, ShieldOff } from "lucide-react"

import RoleBadges from "@/components/dashboard/admin/users/RoleBadges"
import UserActiveBadge from "@/components/dashboard/admin/users/UserActiveBadge"
import UserInitial from "@/components/dashboard/admin/users/UserInitial"
import { formatDate } from "@/lib/format"
import type { AdminUserListResponse } from "@/types"

export interface RoleUserProps {
  user: AdminUserListResponse
  onAssign: () => void
  onRevoke: () => void
}

const buttonClass =
  "inline-flex h-8 min-w-[98px] shrink-0 items-center justify-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition hover:-translate-y-0.5 hover:text-white"

export default function RoleUserCells({ user, onAssign, onRevoke }: RoleUserProps) {
  return (
    <>
      <td>
        <div className="flex items-center gap-3">
          <UserInitial user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-po-text">{user.fullName ?? "Chưa có tên"}</p>
            <p className="truncate text-xs text-po-text-muted">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="text-center">
        <UserActiveBadge isActive={user.isActive} />
      </td>
      <td className="text-center">
        <RoleBadges roles={user.roles} className="justify-center" />
      </td>
      <td className="whitespace-nowrap text-center text-sm text-po-text-muted">{formatDate(user.createdAt)}</td>
      <td className="text-center">
        {user.roles.includes("Admin") ? (
          <button
            type="button"
            onClick={onRevoke}
            className={`${buttonClass} border-[#FFB8B8] bg-[#FFF1F1] text-[#FF4D4F] hover:bg-[#FF4D4F]`}
          >
            <ShieldOff className="size-3" />
            Thu hồi
          </button>
        ) : (
          <button
            type="button"
            onClick={onAssign}
            className={`${buttonClass} border-[#FFD39A] bg-[#FFF6EA] text-[#F59E0B] hover:bg-[#F59E0B]`}
          >
            <Plus className="size-3" />
            Gán Admin
          </button>
        )}
      </td>
    </>
  )
}
