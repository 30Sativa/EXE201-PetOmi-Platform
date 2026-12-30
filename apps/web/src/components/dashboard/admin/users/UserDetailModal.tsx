import {
  CakeSlice,
  CalendarDays,
  CheckCircle2,
  Clock3,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  UsersRound,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import UserActiveBadge from "@/components/dashboard/admin/users/UserActiveBadge"
import Modal from "@/components/ui/Modal"
import { formatDate, formatDateTime, maskEmail, parseDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { AdminUserListResponse } from "@/types"

function describeBirthday(dateOfBirth: string | null) {
  const birthday = parseDate(dateOfBirth)
  if (!birthday) return "Chưa cập nhật"

  const today = new Date()
  const hadBirthdayThisYear =
    today.getMonth() > birthday.getMonth() ||
    (today.getMonth() === birthday.getMonth() && today.getDate() >= birthday.getDate())
  const age = today.getFullYear() - birthday.getFullYear() - (hadBirthdayThisYear ? 0 : 1)

  return age >= 0 ? `${formatDate(dateOfBirth)} · ${age} tuổi` : formatDate(dateOfBirth)
}

interface UserDetailModalProps {
  user: AdminUserListResponse
  onClose: () => void
}

export default function UserDetailModal({ user, onClose }: UserDetailModalProps) {
  return (
    <Modal
      title={user.fullName ?? "Chưa có tên"}
      description="Chi tiết người dùng"
      onClose={onClose}
      className="w-[min(768px,100%)]"
    >
      <UserActiveBadge isActive={user.isActive} />

      <Section title="Thông tin cá nhân">
        <Detail icon={Mail} label="Email" value={maskEmail(user.email)} />
        <Detail icon={Phone} label="Số điện thoại" value={user.phone || "Chưa cập nhật"} />
        <Detail icon={CakeSlice} label="Ngày sinh" value={describeBirthday(user.dateOfBirth)} />
        <Detail icon={MapPin} label="Địa chỉ" value={user.address || "Chưa cập nhật"} />
      </Section>

      <Section title="Tài khoản và phân quyền">
        <Detail icon={KeyRound} label="Quyền hiện tại" value={user.roles.join(", ") || "Không có quyền"} />
        <Detail icon={CalendarDays} label="Ngày tạo" value={formatDateTime(user.createdAt)} />
        <Detail
          icon={Clock3}
          label="Đăng nhập cuối"
          value={user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Chưa đăng nhập"}
        />
        <Detail icon={UsersRound} label="Mã người dùng" value={user.userId} />
      </Section>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Check isDone={user.emailVerified} label={user.emailVerified ? "Email đã xác thực" : "Email chưa xác thực"} />
        <Check
          isDone={user.isProfileCompleted}
          label={user.isProfileCompleted ? "Hồ sơ đã hoàn thành" : "Hồ sơ chưa hoàn thành"}
        />
      </div>
    </Modal>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h4 className="text-xs font-bold uppercase text-po-text-subtle">{title}</h4>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Detail({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl bg-po-surface-muted/65 p-3.5 ring-1 ring-po-border/70">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-po-primary ring-1 ring-po-border/70">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase text-po-text-subtle">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-po-text">{value}</p>
      </div>
    </div>
  )
}

function Check({ isDone, label }: { isDone: boolean; label: string }) {
  const Icon = isDone ? CheckCircle2 : XCircle

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl px-4 py-3 ring-1",
        isDone
          ? "bg-po-success-soft/55 text-po-success ring-po-success/15"
          : "bg-po-surface-muted/65 text-po-text-muted ring-po-border/70",
      )}
    >
      <Icon className="size-4 shrink-0" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  )
}
