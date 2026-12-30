import { useQuery } from "@tanstack/react-query"
import { BadgeCheck, Building2, Clock, UsersRound } from "lucide-react"
import { Link } from "react-router-dom"

import AiOverview from "@/components/dashboard/admin/overview/AiOverview"
import ClinicReviewRow from "@/components/dashboard/admin/overview/ClinicReviewRow"
import DashboardIntro from "@/components/dashboard/admin/overview/DashboardIntro"
import Demographics from "@/components/dashboard/admin/overview/Demographics"
import RecentActions from "@/components/dashboard/admin/overview/RecentActions"
import SystemPulse from "@/components/dashboard/admin/overview/SystemPulse"
import QueryContent from "@/components/dashboard/admin/QueryContent"
import DashboardSection from "@/components/dashboard/DashboardSection"
import StatCard from "@/components/dashboard/StatCard"
import EmptyState from "@/components/ui/EmptyState"
import { useAuditLogCount } from "@/hooks/useAuditLogCount"
import { formatMinutes, formatNumber } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import {
  getAdminAlertsApi,
  getAdminClinicsApi,
  getAdminDashboardApi,
  getAuditLogsApi,
} from "@/services/admin.service"

const ROLES = [
  { name: "Owner", key: "owners", permissions: "Chủ nuôi thú cưng · đặt lịch, hồ sơ thú, AI chat" },
  { name: "Vet", key: "vets", permissions: "Phòng khám, hồ sơ y tế" },
  { name: "Admin", key: "admins", permissions: "Duyệt phòng khám, cài đặt, nhật ký" },
] as const

const FIRST_PENDING_CLINICS = { status: "Pending", page: 1, pageSize: 5 }
const LATEST_ACTIONS = { page: 1, pageSize: 6 }
const MAX_ALERTS = 10

export default function AdminDashboardPage() {
  const dashboard = useQuery({ queryKey: queryKeys.admin.dashboard, queryFn: getAdminDashboardApi })
  const clinics = useQuery({
    queryKey: queryKeys.admin.clinics.list(FIRST_PENDING_CLINICS),
    queryFn: () => getAdminClinicsApi(FIRST_PENDING_CLINICS),
  })
  const alerts = useQuery({
    queryKey: queryKeys.admin.alerts(MAX_ALERTS),
    queryFn: () => getAdminAlertsApi({ maxItems: MAX_ALERTS }),
  })
  const auditLogs = useQuery({
    queryKey: queryKeys.admin.auditLogs.list(LATEST_ACTIONS),
    queryFn: () => getAuditLogsApi(LATEST_ACTIONS),
  })
  const actionsToday = useAuditLogCount()

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <DashboardIntro
        pendingClinics={clinics.data?.meta.totalRecords}
        highAlerts={alerts.data?.stats.high}
        admins={dashboard.data?.userStats.admins}
      />

      <QueryContent query={dashboard}>
        {({ summary, clinicStats }) => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard
              label="Phòng khám chờ duyệt"
              value={formatNumber(clinicStats.pending)}
              icon={BadgeCheck}
              hint="Hồ sơ cần xem xét"
            />
            <StatCard
              label="Tài khoản hoạt động"
              value={formatNumber(summary.activeUsers)}
              icon={UsersRound}
              hint="Owner + Vet + Admin"
            />
            <StatCard
              label="Thời gian trung bình trên web"
              value={formatMinutes(summary.averageTimeOnWebMinutes)}
              icon={Clock}
              hint="Role Owner (chủ nuôi) · 30 ngày gần nhất · tối đa 8h/phiên"
            />
            <StatCard
              label="Tổng người dùng"
              value={formatNumber(summary.totalUsers)}
              icon={UsersRound}
              hint="Tất cả tài khoản"
            />
            <StatCard
              label="Tổng phòng khám"
              value={formatNumber(clinicStats.total)}
              icon={Building2}
              hint={`${clinicStats.approved} đã duyệt & ${clinicStats.rejected} bị từ chối`}
            />
          </div>
        )}
      </QueryContent>

      <DashboardSection
        title="Nhân khẩu học người dùng"
        subtitle="Phân bố độ tuổi và nơi ở từ hồ sơ tài khoản hiện có. Dữ liệu thiếu được giữ thành nhóm riêng."
      >
        <QueryContent query={dashboard}>
          {({ userDemographics, summary }) => (
            <Demographics demographics={userDemographics} totalUsers={summary.totalUsers} />
          )}
        </QueryContent>
      </DashboardSection>

      <DashboardSection
        title="Trợ lý AI"
        subtitle="Phân tích hoạt động chatbot, mức dùng RAG và các chủ đề được hỏi."
        action={<SectionLink to="/dashboard/admin/ai">Mở giám sát AI →</SectionLink>}
      >
        <QueryContent query={dashboard}>
          {({ aiStats, aiIntentStats }) => <AiOverview stats={aiStats} intents={aiIntentStats} />}
        </QueryContent>
      </DashboardSection>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)]">
        <DashboardSection
          title="Hồ sơ phòng khám chờ duyệt"
          subtitle="Hồ sơ đang chờ admin xác minh giấy phép và thông tin liên hệ."
          action={<SectionLink to="/dashboard/admin/clinics">Xem tất cả</SectionLink>}
        >
          <QueryContent query={clinics}>
            {({ items }) =>
              items.length === 0 ? (
                <EmptyState
                  icon={Building2}
                  title="Không có phòng khám chờ duyệt"
                  description="Tất cả hồ sơ đã được xử lý."
                />
              ) : (
                <div className="grid gap-3">
                  {items.map((clinic) => (
                    <ClinicReviewRow key={clinic.clinicId} clinic={clinic} />
                  ))}
                </div>
              )
            }
          </QueryContent>
        </DashboardSection>

        <DashboardSection title="Tình trạng hệ thống" subtitle="Tóm tắt hệ thống và cảnh báo nhanh.">
          <QueryContent query={alerts}>
            {({ stats }) => <SystemPulse alerts={stats} actionsToday={actionsToday} />}
          </QueryContent>
        </DashboardSection>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <DashboardSection
          title="Ma trận vai trò"
          subtitle="Tóm tắt nhóm quyền quản trị để đối chiếu và phân quyền."
          action={<SectionLink to="/dashboard/admin/users">Xem quản lý</SectionLink>}
        >
          <QueryContent query={dashboard}>
            {({ userStats }) => (
              <div className="grid gap-3">
                {ROLES.map(({ name, key, permissions }) => (
                  <div
                    key={name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-po-surface-muted/70 px-4 py-3 ring-1 ring-po-border/70 transition hover:bg-white hover:shadow-sm hover:shadow-orange-200/20"
                  >
                    <div>
                      <p className="text-sm font-semibold text-po-text">{name}</p>
                      <p className="mt-0.5 text-xs text-po-text-muted">{permissions}</p>
                    </div>
                    <span className="rounded-2xl bg-white px-3 py-1 text-xs font-semibold text-po-primary ring-1 ring-po-border/80">
                      {formatNumber(userStats[key])} người dùng
                    </span>
                  </div>
                ))}
              </div>
            )}
          </QueryContent>
        </DashboardSection>

        <DashboardSection
          title="Hoạt động gần đây"
          subtitle="Các hành động được ghi lại, hiển thị 6 mốc mới nhất."
          action={<SectionLink to="/dashboard/admin/audit-logs">Xem tất cả</SectionLink>}
        >
          <QueryContent query={auditLogs}>{({ items }) => <RecentActions logs={items} />}</QueryContent>
        </DashboardSection>
      </div>
    </div>
  )
}

function SectionLink({ to, children }: { to: string; children: string }) {
  return (
    <Link
      to={to}
      className="inline-flex h-9 items-center justify-center rounded-xl bg-po-primary-soft px-4 text-xs font-semibold text-po-primary transition hover:-translate-y-0.5 hover:bg-po-primary hover:text-white active:translate-y-0"
    >
      {children}
    </Link>
  )
}
