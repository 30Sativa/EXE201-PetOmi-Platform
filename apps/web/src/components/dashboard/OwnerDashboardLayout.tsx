import {
  Bell,
  Bot,
  Building2,
  CalendarCheck,
  ClipboardList,
  Crown,
  LayoutDashboard,
  Link2,
  MessageSquare,
  PawPrint,
  UserRound,
} from "lucide-react"

import DashboardShell, { type DashboardMenuItem } from "@/components/dashboard/DashboardShell"
import AbandonedUpgradeBanner from "@/components/dashboard/owner/AbandonedUpgradeBanner"
import Avatar from "@/components/ui/Avatar"
import { useAuth } from "@/contexts/AuthContext"
import { useProfile } from "@/hooks/useAuthQueries"

const MENU: DashboardMenuItem[] = [
  { label: "Tổng quan", to: "/dashboard/owner", icon: LayoutDashboard, exact: true },
  { label: "Thú cưng", to: "/dashboard/owner/pets", icon: PawPrint },
  { label: "Lịch hẹn", to: "/dashboard/owner/appointments", icon: CalendarCheck },
  { label: "AI Chat", to: "/dashboard/owner/chat", icon: Bot },
  { label: "AI Plan", to: "/dashboard/owner/ai-plan", icon: Crown },
  { label: "Đăng ký phòng khám", to: "/dashboard/owner/register-clinic", icon: Building2 },
  { label: "Lịch sử khám", to: "/dashboard/owner/history", icon: ClipboardList },
  { label: "Đánh giá", to: "/dashboard/owner/reviews", icon: MessageSquare },
  { label: "Nhắc nhở", to: "/dashboard/owner/reminders", icon: Bell },
  { label: "Chia sẻ", to: "/dashboard/owner/sharing", icon: Link2 },
  { label: "Hồ sơ", to: "/dashboard/owner/profile", icon: UserRound },
]

export default function OwnerDashboardLayout() {
  const { user } = useAuth()
  const { data: profile } = useProfile()
  const name = profile?.fullName?.trim() || "PetOmi"

  return (
    <DashboardShell
      seoTitle="Khu quản lý"
      eyebrow="PetOmi của bạn"
      title="Quản lý thú cưng"
      homePath="/dashboard/owner"
      menu={MENU}
      account={{
        name,
        description: user?.email || "Chăm sóc thú cưng",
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
      banner={<AbandonedUpgradeBanner />}
      notificationsPath="/dashboard/owner/notifications"
      feedbackPath="/dashboard/owner/feedback"
    />
  )
}
