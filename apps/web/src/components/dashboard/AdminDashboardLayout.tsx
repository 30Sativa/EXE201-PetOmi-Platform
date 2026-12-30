import {
  Activity,
  BadgeCheck,
  Bot,
  ChartNoAxesCombined,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldAlert,
  TicketPercent,
  UserCircle,
  UsersRound,
} from "lucide-react"

import DashboardShell, { type DashboardMenuItem } from "@/components/dashboard/DashboardShell"
import Avatar from "@/components/ui/Avatar"
import { useAuth } from "@/contexts/AuthContext"
import { useProfile } from "@/hooks/useAuthQueries"

const MENU: DashboardMenuItem[] = [
  { label: "Tổng quan", to: "/dashboard/admin", icon: LayoutDashboard, exact: true },
  { label: "Giám sát AI", to: "/dashboard/admin/ai", icon: Bot },
  { label: "Phân tích hành vi", to: "/dashboard/admin/behavior", icon: Activity },
  { label: "Gói AI Premium", to: "/dashboard/admin/chat-subscriptions", icon: CreditCard },
  { label: "Voucher AI", to: "/dashboard/admin/chat-vouchers", icon: TicketPercent },
  { label: "Góp ý web", to: "/dashboard/admin/feedback", icon: MessageSquareText },
  { label: "Báo cáo CTA", to: "/dashboard/admin/cta-report", icon: ChartNoAxesCombined },
  { label: "Duyệt phòng khám", to: "/dashboard/admin/clinics", icon: BadgeCheck },
  { label: "Người dùng", to: "/dashboard/admin/users", icon: UsersRound },
  { label: "Vai trò", to: "/dashboard/admin/roles", icon: KeyRound },
  { label: "Cảnh báo", to: "/dashboard/admin/alerts", icon: ShieldAlert },
  { label: "Nhật ký", to: "/dashboard/admin/audit-logs", icon: Activity },
  { label: "Cài đặt", to: "/dashboard/admin/settings", icon: Settings },
  { label: "Hồ sơ", to: "/dashboard/admin/profile", icon: UserCircle },
]

export default function AdminDashboardLayout() {
  const { user } = useAuth()
  const { data: profile } = useProfile()
  const name = profile?.fullName?.trim() || "PetOmi"

  return (
    <DashboardShell
      seoTitle="Khu quản trị"
      eyebrow="Quản trị hệ thống"
      title="Quản lý PetOmi"
      homePath="/dashboard/admin"
      menu={MENU}
      account={{
        name,
        description: user?.email || "Quản trị viên",
        picture: (
          <Avatar
            src={profile?.avatarUrl}
            alt={name}
            size="md"
            shape="square"
            className="size-11 shrink-0 ring-2 ring-po-primary-soft"
          />
        ),
      }}
      notificationsPath="/dashboard/admin/alerts"
    />
  )
}
