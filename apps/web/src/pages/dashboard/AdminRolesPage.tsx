import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { CalendarDays, Clock3, Crown, ShieldCheck, UsersRound } from "lucide-react"

import AdminPagedList from "@/components/dashboard/admin/AdminPagedList"
import AdminSearchField from "@/components/dashboard/admin/AdminSearchField"
import AdminTabs, { type AdminTab } from "@/components/dashboard/admin/AdminTabs"
import QueryContent from "@/components/dashboard/admin/QueryContent"
import RoleMatrix from "@/components/dashboard/admin/roles/RoleMatrix"
import RoleUserCard from "@/components/dashboard/admin/roles/RoleUserCard"
import RoleUserCells from "@/components/dashboard/admin/roles/RoleUserCells"
import { AssignAdminDialog, RevokeAdminDialog } from "@/components/dashboard/admin/users/UserActionDialogs"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import DashboardSection from "@/components/dashboard/DashboardSection"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { usePagedList } from "@/hooks/usePagedList"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminRolesApi, getAdminUsersApi } from "@/services/admin.service"
import type { AdminUserListResponse } from "@/types"

type RoleFilter = "" | "Admin" | "Owner" | "Vet"

const ROLE_TABS: AdminTab<RoleFilter>[] = [
  { value: "", label: "Tất cả" },
  { value: "Admin", label: "Admin" },
  { value: "Owner", label: "Owner" },
  { value: "Vet", label: "Bác sĩ" },
]

export default function AdminRolesPage() {
  const [search, setSearch] = useState("")
  const [role, setRole] = useState<RoleFilter>("")
  const [dialog, setDialog] = useState<{ type: "assign" | "revoke"; user: AdminUserListResponse } | null>(null)
  const closeDialog = () => setDialog(null)

  const list = usePagedList({
    keyOf: queryKeys.admin.users.list,
    load: getAdminUsersApi,
    filters: { search: useDebouncedValue(search.trim()), role },
  })
  const catalog = useQuery({ queryKey: queryKeys.admin.roles, queryFn: getAdminRolesApi })

  const actionsFor = (user: AdminUserListResponse) => ({
    onAssign: () => setDialog({ type: "assign", user }),
    onRevoke: () => setDialog({ type: "revoke", user }),
  })

  return (
    <div className="grid grid-cols-1 gap-5">
      <AdminPageHeader
        kicker="Phân quyền quản trị"
        title="Quản lý quyền truy cập"
        description="Gán, thu hồi quyền quản trị và xem các vai trò trong hệ thống."
        icon={ShieldCheck}
        metrics={[
          { label: "Vai trò global", value: catalog.data?.stats.globalRoleCount, icon: ShieldCheck },
          { label: "Vai trò clinic", value: catalog.data?.stats.clinicRoleCount, icon: Crown, tone: "success" },
          { label: "Quyền", value: catalog.data?.stats.totalPermissions, icon: UsersRound, tone: "warning" },
        ]}
      />

      <DashboardSection
        title="Ma trận vai trò"
        subtitle="Vai trò và quyền của toàn hệ thống, tách riêng với vai trò trong phòng khám."
      >
        <QueryContent query={catalog}>
          {({ globalRoles, clinicRoles }) => (
            <div className="grid gap-6">
              <RoleMatrix title="Vai trò hệ thống" scope="global" roles={globalRoles} />
              <RoleMatrix title="Vai trò phòng khám" scope="clinic" roles={clinicRoles} />
            </div>
          )}
        </QueryContent>
      </DashboardSection>

      <div className="flex flex-wrap items-center gap-3">
        <AdminSearchField value={search} onChange={setSearch} placeholder="Tìm kiếm email, tên..." />
        <AdminTabs label="Quyền" tabs={ROLE_TABS} value={role} onChange={setRole} />
      </div>

      <AdminPagedList
        list={list}
        itemKey={(user) => user.userId}
        tableClassName="min-w-[1040px]"
        columns={[
          { label: "Người dùng", icon: UsersRound, className: "w-[340px]" },
          { label: "Trạng thái", className: "w-[120px]", centered: true },
          { label: "Quyền hiện tại", className: "w-[150px]", centered: true },
          { label: "Ngày tạo", icon: CalendarDays, className: "w-[140px]", centered: true },
          { label: "Hành động", icon: Clock3, className: "w-[180px]", centered: true },
        ]}
        renderCells={(user) => <RoleUserCells user={user} {...actionsFor(user)} />}
        renderCard={(user) => <RoleUserCard user={user} {...actionsFor(user)} />}
        empty={{
          icon: ShieldCheck,
          title: "Không có người dùng",
          description: search ? "Thử lại từ khóa khác" : "Chưa có người dùng nào có quyền này",
        }}
      />

      {dialog?.type === "assign" ? <AssignAdminDialog user={dialog.user} onClose={closeDialog} /> : null}
      {dialog?.type === "revoke" ? <RevokeAdminDialog user={dialog.user} onClose={closeDialog} /> : null}
    </div>
  )
}
