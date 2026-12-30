import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"

import DashboardSection from "@/components/dashboard/DashboardSection"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import Avatar from "@/components/ui/Avatar"
import { TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { useAuth } from "@/contexts/AuthContext"
import { useProfile } from "@/hooks/useAuthQueries"
import { getErrorMessage } from "@/lib/apiError"
import { formatDate, todayDateInput } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { OwnerProfileSchema, type OwnerProfileForm } from "@/schemas/dashboard.schema"
import { updateProfileApi } from "@/services/profile.service"
import type { ProfileResponse } from "@/types"

const LONG_DATE = { day: "2-digit", month: "long", year: "numeric" } as const

export default function OwnerProfilePage() {
  const profile = useProfile()

  return (
    <div className="grid grid-cols-1 gap-6">
      <div>
        <h2 className="text-xl font-extrabold text-po-text">Hồ sơ cá nhân</h2>
        <p className="mt-1 text-sm text-po-text-muted">Cập nhật thông tin liên hệ và quyền truy cập.</p>
      </div>

      <WhenLoaded query={profile}>
        {(loaded) => (
          <>
            <ProfileForm profile={loaded} />
            <DashboardSection title="Thông tin tài khoản">
              <div className="grid gap-4 md:grid-cols-2">
                <Detail label="Ngày tham gia" value={formatDate(loaded.createdAt, LONG_DATE)} />
                <Detail label="Ngày sinh" value={formatDate(loaded.dateOfBirth, LONG_DATE)} />
              </div>
            </DashboardSection>
          </>
        )}
      </WhenLoaded>
    </div>
  )
}

function ProfileForm({ profile }: { profile: ProfileResponse }) {
  const queryClient = useQueryClient()
  const { user } = useAuth()
  const [newAvatar, setNewAvatar] = useState<{ url: string; publicId: string }>()
  const avatarUrl = newAvatar?.url ?? profile.avatarUrl ?? ""
  const [isUploading, setIsUploading] = useState(false)
  const { register, handleSubmit, formState } = useForm<OwnerProfileForm>({
    resolver: zodResolver(OwnerProfileSchema),
    defaultValues: {
      fullName: profile.fullName ?? "",
      phone: profile.phone ?? "",
      dateOfBirth: profile.dateOfBirth?.slice(0, 10) ?? "",
      address: profile.address ?? "",
    },
  })
  const { errors } = formState

  const update = useMutation({
    mutationFn: updateProfileApi,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
  })
  const isBusy = update.isPending || isUploading

  const save = handleSubmit((form) =>
    update.mutate({
      ...form,
      dateOfBirth: form.dateOfBirth || undefined,
      avatarUrl: newAvatar?.url,
      avatarCloudinaryPublicId: newAvatar?.publicId,
    }),
  )

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
      <DashboardSection
        title="Ảnh đại diện"
        subtitle="Ảnh này sẽ hiển thị trên hồ sơ và các hoạt động của bạn."
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <Avatar
            src={avatarUrl}
            alt={profile.fullName ?? "Ảnh đại diện"}
            size="xl"
            className="size-24 border-4 border-white shadow-sm"
          />
          <ImageUploadField
            value={avatarUrl}
            onChange={(url) => setNewAvatar({ url, publicId: "" })}
            onUploadComplete={({ secureUrl, publicId }) => setNewAvatar({ url: secureUrl, publicId })}
            imageType="user_avatar"
            disabled={isBusy}
            onUploadStateChange={setIsUploading}
            buttonOnly
            buttonClassName="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
          />
          <p className="text-xs text-po-text-subtle">Nên dùng ảnh vuông, rõ mặt hoặc logo cá nhân.</p>
        </div>
      </DashboardSection>

      <DashboardSection
        title="Thông tin cá nhân"
        subtitle="Thông tin liên hệ được dùng khi đặt lịch và nhận hỗ trợ."
      >
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => void save(event)} noValidate>
          <TextField label="Họ và tên" required error={errors.fullName?.message} {...register("fullName")} />
          <TextField label="Email" type="email" value={user?.email ?? ""} readOnly disabled hint="Email không thể thay đổi" />
          <TextField label="Số điện thoại" required type="tel" error={errors.phone?.message} {...register("phone")} />
          <TextField
            label="Ngày sinh"
            type="date"
            max={todayDateInput()}
            error={errors.dateOfBirth?.message}
            {...register("dateOfBirth")}
          />
          <TextField
            label="Địa chỉ"
            required
            className="md:col-span-2"
            error={errors.address?.message}
            {...register("address")}
          />

          <div className="flex flex-wrap items-center gap-3 pt-2 md:col-span-2">
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex h-11 items-center rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
            >
              {update.isPending ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
            {update.isSuccess ? (
              <span role="status" className="text-sm font-semibold text-po-success">
                Đã cập nhật hồ sơ.
              </span>
            ) : null}
            {update.error ? (
              <span role="alert" className="text-sm font-semibold text-po-danger">
                {getErrorMessage(update.error)}
              </span>
            ) : null}
          </div>
        </form>
      </DashboardSection>
    </div>
  )
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-po-border bg-po-surface-muted p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-po-text-subtle">{label}</p>
      <p className="mt-1 font-semibold text-po-text">{value}</p>
    </div>
  )
}
