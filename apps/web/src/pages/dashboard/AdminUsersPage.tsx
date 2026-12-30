import { useState } from "react"
import { Ban, CheckCircle2, Clock3, UsersRound } from "lucide-react"

import AdminPagedList from "@/components/dashboard/admin/AdminPagedList"
import AdminSearchField from "@/components/dashboard/admin/AdminSearchField"
import AdminTabs, { type AdminTab } from "@/components/dashboard/admin/AdminTabs"
import { AssignAdminDialog, ToggleUserDialog } from "@/components/dashboard/admin/users/UserActionDialogs"
import UserCard from "@/components/dashboard/admin/users/UserCard"
import UserCells from "@/components/dashboard/admin/users/UserCells"
import UserDetailModal from "@/components/dashboard/admin/users/UserDetailModal"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { usePagedList, useTotalRecords } from "@/hooks/usePagedList"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminUsersApi } from "@/services/admin.service"
import type { AdminUserListResponse } from "@/types"

type ActiveFilter = "all" | "active" | "inactive"

const FILTERS: AdminTab<ActiveFilter>[] = [
  { value: "all", label: "Tất cả" },
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Bị khóa" },
]

type OpenDialog = { type: "detail" | "toggle" | "assign"; user: AdminUserListResponse }

const users = { keyOf: queryKeys.admin.users.list, load: getAdminUsersApi }

export default function AdminUsersPage() {
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<ActiveFilter>("all")
  const [dialog, setDialog] = useState<OpenDialog | null>(null)
  const closeDialog = () => setDialog(null)

  const list = usePagedList({
    ...users,
    filters: {
      search: useDebouncedValue(search.trim()),
      isActive: filter === "all" ? undefined : filter === "active",
    },
  })
  const total = useTotalRecords({ ...users, filters: {} })
  const active = useTotalRecords({ ...users, filters: { isActive: true } })
  const inactive = useTotalRecords({ ...users, filters: { isActive: false } })

  const actionsFor = (user: AdminUserListResponse) => ({
    onView: () => setDialog({ type: "detail", user }),
    onToggle: () => setDialog({ type: "toggle", user }),
    onAssign: () => setDialog({ type: "assign", user }),
  })

  return (
    <div className="grid grid-cols-1 gap-5">
      <AdminPageHeader
        kicker="Quản lý tài khoản"
        title="Quản lý người dùng"
        description="Theo dõi tài khoản, trạng thái hoạt động và thao tác phân quyền admin."
        icon={UsersRound}
        metrics={[
          { label: "Tổng người dùng", value: total, icon: UsersRound },
          { label: "Đang hoạt động", value: active, icon: CheckCircle2, tone: "success" },
          { label: "Bị khóa", value: inactive, icon: Ban, tone: "danger" },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <AdminSearchField value={search} onChange={setSearch} placeholder="Tìm kiếm email, tên..." />
        <AdminTabs label="Trạng thái" tabs={FILTERS} value={filter} onChange={setFilter} />
      </div>

      <AdminPagedList
        list={list}
        itemKey={(user) => user.userId}
        tableClassName="min-w-[820px]"
        columns={[
          { label: "Người dùng", icon: UsersRound, className: "w-[300px]" },
          { label: "Trạng thái", className: "w-[110px]", centered: true },
          { label: "Quyền", className: "w-[110px]", centered: true },
          { label: "Hoạt động gần nhất", icon: Clock3, className: "w-[180px]", centered: true },
          { label: "Hành động", className: "w-[140px]", centered: true },
        ]}
        renderCells={(user) => <UserCells user={user} {...actionsFor(user)} />}
        renderCard={(user) => <UserCard user={user} {...actionsFor(user)} />}
        empty={{
          icon: UsersRound,
          title: "Không có người dùng nào",
          description: search ? "Thử lại từ khóa khác" : "Chưa có người dùng trong hệ thống",
        }}
      />

      {dialog?.type === "detail" ? <UserDetailModal user={dialog.user} onClose={closeDialog} /> : null}
      {dialog?.type === "toggle" ? <ToggleUserDialog user={dialog.user} onClose={closeDialog} /> : null}
      {dialog?.type === "assign" ? <AssignAdminDialog user={dialog.user} onClose={closeDialog} /> : null}
    </div>
  )
}
