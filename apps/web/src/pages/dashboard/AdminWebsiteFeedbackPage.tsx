import { useState } from "react"
import { Filter, MessageSquareText, Star } from "lucide-react"

import AdminPagedList from "@/components/dashboard/admin/AdminPagedList"
import AdminSearchField from "@/components/dashboard/admin/AdminSearchField"
import AdminTabs from "@/components/dashboard/admin/AdminTabs"
import FeedbackCategory from "@/components/dashboard/admin/feedback/FeedbackCategory"
import FeedbackPageLink from "@/components/dashboard/admin/feedback/FeedbackPageLink"
import FeedbackText from "@/components/dashboard/admin/feedback/FeedbackText"
import AdminPageHeader from "@/components/dashboard/AdminPageHeader"
import { FEEDBACK_CATEGORIES } from "@/components/dashboard/feedbackCategories"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"
import { usePagedList } from "@/hooks/usePagedList"
import { formatDateTime, formatNumber } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminWebsiteFeedbacksApi } from "@/services/website-feedback.service"
import type { WebsiteFeedbackResponse } from "@/types"

const CATEGORY_TABS = [
  { value: "all", label: "Tất cả" },
  ...Object.entries(FEEDBACK_CATEGORIES).map(([value, label]) => ({ value, label })),
]

const COLUMNS = [
  { label: "Người gửi" },
  { label: "Loại" },
  { label: "Nội dung" },
  { label: "Trang" },
  { label: "Ngày gửi" },
]

function averageRating(items: WebsiteFeedbackResponse[]) {
  const ratings = items.flatMap((item) => item.rating ?? [])
  if (ratings.length === 0) return undefined

  const average = ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length
  return formatNumber(Math.round(average * 10) / 10)
}

export default function AdminWebsiteFeedbackPage() {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("all")

  const list = usePagedList({
    keyOf: queryKeys.admin.feedback.list,
    load: getAdminWebsiteFeedbacksApi,
    filters: {
      search: useDebouncedValue(search.trim()) || undefined,
      category: category === "all" ? undefined : category,
    },
  })

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <AdminPageHeader
        kicker="Góp ý sản phẩm"
        title="Góp ý website"
        description="Theo dõi góp ý của người dùng về lỗi, trải nghiệm và tính năng cần cải thiện trên PetOmi."
        icon={MessageSquareText}
        metrics={[
          { label: "Tổng góp ý", value: list.meta?.totalRecords, icon: MessageSquareText },
          { label: "Đang hiển thị", value: list.meta && list.items.length, icon: Filter },
          { label: "Điểm TB của trang này", value: averageRating(list.items), icon: Star },
        ]}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <AdminSearchField value={search} onChange={setSearch} placeholder="Tìm theo tiêu đề hoặc nội dung..." />
        <AdminTabs label="Loại góp ý" tabs={CATEGORY_TABS} value={category} onChange={setCategory} />
      </div>

      <AdminPagedList
        list={list}
        itemKey={(feedback) => feedback.feedbackId}
        columns={COLUMNS}
        tableClassName="min-w-[860px]"
        empty={{
          icon: MessageSquareText,
          title: "Chưa có góp ý",
          description: "Khi người dùng gửi góp ý website, danh sách sẽ hiển thị tại đây.",
        }}
        renderCells={(feedback) => (
          <>
            <td className="align-top">
              <Sender feedback={feedback} />
            </td>
            <td className="align-top">
              <FeedbackCategory feedback={feedback} />
            </td>
            <td className="max-w-[360px] align-top">
              <FeedbackText feedback={feedback} />
            </td>
            <td className="max-w-[220px] align-top">
              <FeedbackPageLink url={feedback.pageUrl} />
            </td>
            <td className="whitespace-nowrap align-top text-xs font-semibold">{formatDateTime(feedback.createdAt)}</td>
          </>
        )}
        renderCard={(feedback) => (
          <article className="grid gap-3 rounded-[22px] bg-white p-4 ring-1 ring-po-border/70">
            <div className="flex items-start justify-between gap-3">
              <Sender feedback={feedback} />
              <div className="shrink-0 text-right">
                <FeedbackCategory feedback={feedback} />
              </div>
            </div>
            <div>
              <FeedbackText feedback={feedback} />
            </div>
            <FeedbackPageLink url={feedback.pageUrl} />
            <p className="text-xs font-semibold text-po-text-subtle">{formatDateTime(feedback.createdAt)}</p>
          </article>
        )}
      />
    </div>
  )
}

function Sender({ feedback }: { feedback: WebsiteFeedbackResponse }) {
  return (
    <div className="min-w-0">
      <p className="font-bold text-po-text">{feedback.userFullName || "Chưa có tên"}</p>
      <p className="mt-1 truncate text-xs text-po-text-muted">{feedback.userEmail || feedback.userId}</p>
    </div>
  )
}
