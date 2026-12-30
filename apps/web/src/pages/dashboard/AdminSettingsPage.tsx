import { useState } from "react"
import { Settings, Shield, Sparkles } from "lucide-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import AdminSearchField from "@/components/dashboard/admin/AdminSearchField"
import AdminTabs from "@/components/dashboard/admin/AdminTabs"
import SettingRow from "@/components/dashboard/admin/settings/SettingRow"
import { SETTING_DEFINITIONS } from "@/components/dashboard/admin/settings/settingDefinitions"
import EmptyState from "@/components/ui/EmptyState"
import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"
import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import { getSystemSettingsApi, updateSystemSettingApi } from "@/services/admin.service"

const CATEGORIES: Record<string, { label: string; icon: typeof Settings; color: string }> = {
  Promotion: { label: "Ưu đãi Premium", icon: Sparkles, color: "text-po-warning" },
}

const describeCategory = (category: string) =>
  CATEGORIES[category] ?? { label: category, icon: Settings, color: "text-po-text-muted" }

const cardClass = "overflow-hidden rounded-[28px] bg-white shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80"

export default function AdminSettingsPage() {
  const queryClient = useQueryClient()
  const [chosenCategory, setChosenCategory] = useState("all")
  const [search, setSearch] = useState("")
  const [editingKey, setEditingKey] = useState<string | null>(null)

  const { data: settings = [], isPending, isError, error, refetch } = useQuery({
    queryKey: queryKeys.admin.settings,
    queryFn: getSystemSettingsApi,
  })

  const updateMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => updateSystemSettingApi(key, value),
    onSuccess: () => {
      toast.success("Đã lưu cấu hình.")
      setEditingKey(null)
    },
    onError: (failure) => toast.error(getErrorMessage(failure, "Không lưu được cấu hình.")),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.admin.settings }),
  })

  const categories = [...new Set(settings.map((setting) => setting.category))]
  const searchedText = search.trim().toLowerCase()
  const groups = categories
    .filter((category) => chosenCategory === "all" || category === chosenCategory)
    .map((category) => ({
      category,
      settings: settings.filter(
        ({ category: ownCategory, settingKey }) =>
          ownCategory === category &&
          [settingKey, SETTING_DEFINITIONS[settingKey]?.label ?? ""].some((text) => text.toLowerCase().includes(searchedText)),
      ),
    }))
    .filter((group) => group.settings.length > 0)

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className="admin-page-hero">
        <div className="admin-page-hero-body">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-po-text-subtle">
            Admin system configuration
          </p>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">Cài đặt hệ thống</h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-po-text-muted">
            Cấu hình các thông số hoạt động của hệ thống. Thay đổi sẽ có hiệu lực ngay lập tức. Hãy cẩn thận khi
            chỉnh sửa các thông số quan trọng.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <AdminSearchField value={search} onChange={setSearch} placeholder="Tìm kiếm cấu hình..." />
        <AdminTabs
          label="Danh mục"
          value={chosenCategory}
          onChange={setChosenCategory}
          tabs={[
            { value: "all", label: "Tất cả", icon: Settings },
            ...categories.map((category) => ({ value: category, ...describeCategory(category) })),
          ]}
        />
      </div>

      {groups.map((group) => {
        const { label, icon: Icon, color } = describeCategory(group.category)

        return (
          <section key={group.category} className={cardClass}>
            <div className="flex items-center gap-3 border-b border-po-border/60 px-5 py-4">
              <Icon className={`size-5 shrink-0 ${color}`} />
              <h3 className="text-sm font-bold text-po-text">{label}</h3>
              <span className="ml-auto text-xs text-po-text-muted">{group.settings.length} cấu hình</span>
            </div>
            <div className="divide-y divide-po-border/40">
              {group.settings.map((setting) => (
                <SettingRow
                  key={setting.settingKey}
                  setting={setting}
                  isEditing={editingKey === setting.settingKey}
                  isSaving={updateMutation.isPending}
                  onEdit={() => setEditingKey(setting.settingKey)}
                  onCancel={() => setEditingKey(null)}
                  onSave={(value) => updateMutation.mutate({ key: setting.settingKey, value })}
                />
              ))}
            </div>
          </section>
        )
      })}

      {groups.length === 0 ? (
        <div className={cardClass}>
          {isPending ? (
            <div className="grid place-items-center py-20">
              <LoadingSpinner />
            </div>
          ) : isError ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : (
            <EmptyState
              icon={Settings}
              title="Không có cấu hình nào"
              description={search ? "Thử lại từ khóa khác" : "Chưa có cấu hình nào trong danh mục này."}
            />
          )}
        </div>
      ) : null}

      <div className="rounded-2xl border border-po-warning/20 bg-po-warning-soft/20 p-4 text-sm text-po-warning">
        <p className="flex items-center gap-2 font-semibold">
          <Shield className="size-4 shrink-0" />
          Lưu ý quan trọng
        </p>
        <p className="mt-1 text-xs leading-5 opacity-80">
          Các thay đổi cấu hình sẽ có hiệu lực ngay lập tức và có thể ảnh hưởng đến trải nghiệm người dùng. Hãy
          thông báo trước khi thay đổi hệ thống.
        </p>
      </div>
    </div>
  )
}
