import { useState } from "react"
import { Activity, Search } from "lucide-react"

import UserBehaviorCard from "@/components/dashboard/admin/behavior/UserBehaviorCard"
import UserSegments from "@/components/dashboard/admin/behavior/UserSegments"
import EmptyState from "@/components/ui/EmptyState"
import Pagination from "@/components/ui/Pagination"
import SelectMenu from "@/components/ui/SelectMenu"
import { formatNumber } from "@/lib/format"
import { paginate } from "@/lib/paginate"
import type { AdminUserBehaviorItem, AdminUserBehaviorResponse } from "@/types"

export interface UserFilters {
  search: string
  segment: string
}

function matches(user: AdminUserBehaviorItem, { search, segment }: UserFilters) {
  const searchedText = search.trim().toLocaleLowerCase("vi")
  const names = [user.fullName ?? "", ...user.petNames]

  return (
    (segment === "all" || user.segment === segment) &&
    names.some((name) => name.toLocaleLowerCase("vi").includes(searchedText))
  )
}

interface UserBehaviorListProps extends Pick<AdminUserBehaviorResponse, "segments" | "users"> {
  filters: UserFilters
  onFiltersChange: (filters: UserFilters) => void
}

export default function UserBehaviorList({ segments, users, filters, onFiltersChange }: UserBehaviorListProps) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const matchingUsers = users.filter((user) => matches(user, filters))
  const { items, meta } = paginate(matchingUsers, page, pageSize)

  const change = (values: Partial<UserFilters>) => {
    onFiltersChange({ ...filters, ...values })
    setPage(1)
  }

  return (
    <>
      <UserSegments segments={segments} value={filters.segment} onChange={(segment) => change({ segment })} />

      <section className="overflow-hidden rounded-[24px] bg-white shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
        <div className="flex flex-col gap-4 border-b border-po-border/70 bg-gradient-to-r from-white to-orange-50/45 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl bg-po-primary-soft text-po-primary">
              <Activity className="size-4" />
            </span>
            <div>
              <h3 className="text-base font-extrabold text-po-text">Chi tiết hành vi từng người dùng</h3>
              <p className="mt-0.5 text-xs text-po-text-muted">
                {formatNumber(matchingUsers.length)} tài khoản phù hợp bộ lọc
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="relative min-w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-subtle" />
              <input
                value={filters.search}
                onChange={(event) => change({ search: event.target.value })}
                aria-label="Tìm người dùng"
                placeholder="Tên hoặc tên thú cưng…"
                className="h-10 w-full rounded-xl bg-po-surface-muted pl-9 pr-3 text-sm font-medium outline-none ring-1 ring-po-border focus:ring-2 focus:ring-po-primary/30"
              />
            </label>
            <SelectMenu
              ariaLabel="Lọc phân khúc người dùng"
              value={filters.segment}
              options={[
                { value: "all", label: "Tất cả phân khúc" },
                ...segments.map((segment) => ({ value: segment.key, label: segment.label })),
              ]}
              onChange={(segment) => change({ segment })}
              className="sm:w-48"
              triggerClassName="h-10 bg-po-surface-muted font-semibold"
            />
          </div>
        </div>

        {items.length > 0 ? (
          <div className="grid gap-3 p-5 md:p-6 xl:grid-cols-2">
            {items.map((user) => (
              <UserBehaviorCard key={user.userId} user={user} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="Không tìm thấy người dùng phù hợp"
            description="Thử đổi từ khóa hoặc chọn lại phân khúc."
          />
        )}
        <Pagination
          meta={meta}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </section>
    </>
  )
}
