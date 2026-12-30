import type { ComponentProps } from "react"
import { Ban, Eye, KeyRound, Mail, ToggleRight, type LucideIcon } from "lucide-react"

import RoleBadges from "@/components/dashboard/admin/users/RoleBadges"
import UserActiveBadge from "@/components/dashboard/admin/users/UserActiveBadge"
import UserInitial from "@/components/dashboard/admin/users/UserInitial"
import { formatDate, maskEmail } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserListResponse } from "@/types"

export interface UserActions {
  onView: () => void
  onToggle: () => void
  onAssign: () => void
}

export default function UserCells({ user, onView, onToggle, onAssign }: UserActions & { user: AdminUserListResponse }) {
  const name = user.fullName ?? user.email

  return (
    <>
      <td>
        <div className="flex items-center gap-3">
          <UserInitial user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-po-text">{user.fullName ?? "Chưa có tên"}</p>
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-po-text-muted">
              <Mail className="size-3 shrink-0" />
              <span className="truncate">{maskEmail(user.email)}</span>
            </p>
          </div>
        </div>
      </td>
      <td className="text-center">
        <UserActiveBadge isActive={user.isActive} />
      </td>
      <td className="text-center">
        <RoleBadges roles={user.roles} className="justify-center" />
      </td>
      <td className="whitespace-nowrap text-center text-sm text-po-text-muted">
        {user.lastLoginAt ? formatDate(user.lastLoginAt) : "Chưa đăng nhập"}
      </td>
      <td>
        <div className="flex items-center justify-center gap-1.5">
          <RoundButton
            icon={Eye}
            title="Xem chi tiết"
            aria-label={`Xem chi tiết ${name}`}
            onClick={onView}
            className="border-[#E8D9C7] bg-white text-po-text-muted hover:border-po-primary/40 hover:bg-po-primary-soft hover:text-po-primary"
          />
          <RoundButton
            icon={user.isActive ? Ban : ToggleRight}
            title={user.isActive ? "Khóa tài khoản" : "Mở khóa tài khoản"}
            aria-label={`${user.isActive ? "Khóa" : "Mở khóa"} ${name}`}
            onClick={onToggle}
            className={
              user.isActive
                ? "border-[#FFB8B8] bg-[#FFF1F1] text-[#FF4D4F] hover:bg-[#FF4D4F] hover:text-white"
                : "border-[#BFE7C6] bg-[#F0FFF3] text-[#10A04A] hover:bg-[#10A04A] hover:text-white"
            }
          />
          {user.roles.includes("Admin") ? null : (
            <RoundButton
              icon={KeyRound}
              title="Gán quyền Admin"
              aria-label={`Gán quyền Admin cho ${name}`}
              onClick={onAssign}
              className="border-[#FFD39A] bg-[#FFF6EA] text-[#F59E0B] hover:bg-[#F59E0B] hover:text-white"
            />
          )}
        </div>
      </td>
    </>
  )
}

function RoundButton({ icon: Icon, className, ...button }: ComponentProps<"button"> & { icon: LucideIcon }) {
  return (
    <button
      type="button"
      className={cn("grid size-9 shrink-0 place-items-center rounded-full border transition hover:-translate-y-0.5", className)}
      {...button}
    >
      <Icon className="size-3.5" />
    </button>
  )
}
