import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

import Seo from "@/components/common/Seo"
import ActivationFunnel from "@/components/dashboard/admin/behavior/ActivationFunnel"
import BehaviorFilters, { type DataOrigin } from "@/components/dashboard/admin/behavior/BehaviorFilters"
import BehaviorIntro from "@/components/dashboard/admin/behavior/BehaviorIntro"
import { lastDays } from "@/components/dashboard/admin/behavior/behaviorPeriod"
import BehaviorTotals from "@/components/dashboard/admin/behavior/BehaviorTotals"
import BehaviorViewTabs, { type BehaviorView } from "@/components/dashboard/admin/behavior/BehaviorViewTabs"
import ChatBehavior from "@/components/dashboard/admin/behavior/ChatBehavior"
import DailyActivity from "@/components/dashboard/admin/behavior/DailyActivity"
import FeatureAdoption from "@/components/dashboard/admin/behavior/FeatureAdoption"
import UserBehaviorList from "@/components/dashboard/admin/behavior/UserBehaviorList"
import QueryContent from "@/components/dashboard/admin/QueryContent"
import { getErrorMessage } from "@/lib/apiError"
import { formatDateTime } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { getAdminUserBehaviorApi } from "@/services/admin.service"

export default function AdminUserBehaviorPage() {
  const [period, setPeriod] = useState(() => lastDays(30))
  const [origin, setOrigin] = useState<DataOrigin>("all")
  const [view, setView] = useState<BehaviorView>("overview")
  const [userFilters, setUserFilters] = useState({ search: "", segment: "all" })

  const filters = { ...period, origin }
  const behavior = useQuery({
    queryKey: queryKeys.admin.userBehavior(filters),
    queryFn: () => getAdminUserBehaviorApi(filters),
    staleTime: 60_000,
  })

  const refresh = async () => {
    const { error } = await behavior.refetch()
    if (error) toast.error(getErrorMessage(error, "Chưa tải được số liệu mới."))
  }

  return (
    <div className="grid grid-cols-1 gap-5 md:gap-6">
      <Seo title="Phân tích hành vi người dùng" noindex />
      <BehaviorIntro summary={behavior.data?.summary} />
      <BehaviorFilters
        period={period}
        origin={origin}
        isLoading={behavior.isFetching}
        onPeriodChange={setPeriod}
        onOriginChange={setOrigin}
        onRefresh={() => void refresh()}
      />

      <QueryContent query={behavior}>
        {(data) => (
          <>
            <BehaviorTotals summary={data.summary} />
            <BehaviorViewTabs value={view} onChange={setView} />

            {view === "overview" ? (
              <>
                <DailyActivity data={data} />
                <section className="grid gap-5 xl:grid-cols-[minmax(360px,0.85fr)_minmax(0,1.15fr)]">
                  <ActivationFunnel steps={data.funnel} />
                  <FeatureAdoption features={data.featureAdoption} />
                </section>
              </>
            ) : null}
            {view === "chat" ? <ChatBehavior {...data} /> : null}
            {view === "users" ? (
              <UserBehaviorList {...data} filters={userFilters} onFiltersChange={setUserFilters} />
            ) : null}

            <p className="px-1 text-right text-[11px] font-medium text-po-text-subtle">
              Cập nhật lúc {formatDateTime(data.generatedAt)} · {data.datasetLabel}
            </p>
          </>
        )}
      </QueryContent>
    </div>
  )
}
