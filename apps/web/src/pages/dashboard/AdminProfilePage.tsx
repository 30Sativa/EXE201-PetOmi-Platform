import type { LucideIcon } from "lucide-react"
import { Calendar, Mail, MapPin, Phone, ShieldCheck, UserCircle } from "lucide-react"

import AdminProfileForm from "@/components/dashboard/admin/profile/AdminProfileForm"
import QueryContent from "@/components/dashboard/admin/QueryContent"
import DashboardSection from "@/components/dashboard/DashboardSection"
import Avatar from "@/components/ui/Avatar"
import StatusBadge from "@/components/ui/StatusBadge"
import { useAuth } from "@/contexts/AuthContext"
import { useProfile } from "@/hooks/useAuthQueries"
import { formatDate } from "@/lib/format"

const NOT_SET = "Chưa cập nhật"
const dayOrNotSet = (value?: string | null) => (value ? formatDate(value) : NOT_SET)

export default function AdminProfilePage() {
  const { user } = useAuth()
  const query = useProfile()
  const profile = query.data
  const role = user?.activeRole ?? "Admin"

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className="overflow-hidden rounded-[30px] bg-white/90 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <Avatar
              src={profile?.avatarUrl}
              alt={profile?.fullName || user?.email || "Admin"}
              fallback={(profile?.fullName || user?.email || "A")[0].toUpperCase()}
              size="lg"
              shape="square"
              className="size-16 shrink-0 rounded-[22px] ring-1 ring-po-border/80"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-po-text-subtle">Hồ sơ Admin</p>
              <h2 className="mt-1 truncate text-2xl font-extrabold leading-tight text-po-text">
                {profile?.fullName || "Admin PetOmi"}
              </h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-po-text-muted">
                Quản lý thông tin liên hệ dùng cho audit, thông báo hệ thống và các thao tác nhạy cảm.
              </p>
            </div>
          </div>

          <div className="grid gap-2 rounded-2xl bg-po-surface-muted/70 px-4 py-3 text-sm ring-1 ring-po-border/70 sm:min-w-64">
            <div className="flex flex-wrap items-center gap-1.5">
              {(user?.roles?.length ? user.roles : [role]).map((name) => (
                <StatusBadge key={name} variant="info" label={name} />
              ))}
            </div>
            <p className="truncate text-xs font-semibold text-po-text-muted">{user?.email ?? "Chưa có email"}</p>
            <p className="text-xs font-semibold text-po-text-subtle">Tham gia: {dayOrNotSet(profile?.createdAt)}</p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <DashboardSection
          title="Thông tin cá nhân"
          subtitle="Các trường này dùng cho hồ sơ admin và log vận hành nội bộ."
        >
          <QueryContent query={query}>
            {(savedProfile) => <AdminProfileForm key={savedProfile.profileId} profile={savedProfile} />}
          </QueryContent>
        </DashboardSection>

        <div className="grid content-start gap-5">
          <DashboardSection title="Tài khoản" subtitle="Thông tin đọc từ phiên đăng nhập hiện tại.">
            <div className="grid gap-3">
              <InfoRow icon={Mail} label="Email" value={user?.email ?? "Chưa có"} />
              <InfoRow icon={ShieldCheck} label="Vai trò hiện tại" value={role} />
              <InfoRow icon={Calendar} label="Ngày tham gia" value={dayOrNotSet(profile?.createdAt)} />
              <InfoRow icon={UserCircle} label="Cập nhật gần nhất" value={dayOrNotSet(profile?.updatedAt)} />
            </div>
          </DashboardSection>

          <DashboardSection title="Liên hệ nhanh" subtitle="Thông tin liên hệ đang lưu trong hồ sơ.">
            <div className="grid gap-3">
              <InfoRow icon={Phone} label="Điện thoại" value={profile?.phone || NOT_SET} />
              <InfoRow icon={MapPin} label="Địa chỉ" value={profile?.address || NOT_SET} />
            </div>
          </DashboardSection>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3 rounded-2xl bg-po-surface-muted/70 p-3 ring-1 ring-po-border/70">
      <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-white text-po-primary ring-1 ring-po-border/80">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-po-text-subtle">{label}</p>
        <p className="mt-0.5 break-words text-sm font-bold text-po-text">{value}</p>
      </div>
    </div>
  )
}
