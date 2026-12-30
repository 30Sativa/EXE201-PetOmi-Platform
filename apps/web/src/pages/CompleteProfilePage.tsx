import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { Controller, useForm } from "react-hook-form"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import AuthCard from "@/components/auth/AuthCard"
import AuthSubmitButton from "@/components/auth/AuthSubmitButton"
import Seo from "@/components/common/Seo"
import { SelectField, TextField } from "@/components/ui/fields"
import FormStatusMessage from "@/components/ui/FormStatusMessage"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { getErrorMessage } from "@/lib/apiError"
import { getVietnamCity, VIETNAM_CITY_OPTIONS } from "@/lib/vietnamAddress"
import { CompleteProfileSchema, type CompleteProfileForm } from "@/schemas/profile.schema"
import { completeProfileApi } from "@/services/profile.service"

const GENDERS = [
  { value: "Male", label: "Nam" },
  { value: "Female", label: "Nữ" },
  { value: "Other", label: "Khác" },
]

export default function CompleteProfilePage() {
  const navigate = useNavigate()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompleteProfileForm>({
    resolver: zodResolver(CompleteProfileSchema),
    defaultValues: { fullName: "", phone: "", dateOfBirth: "" },
  })
  const [avatar, setAvatar] = useState({ url: "", publicId: "" })
  const [isAvatarUploading, setIsAvatarUploading] = useState(false)
  const [cityCode, setCityCode] = useState("")
  const [wardCode, setWardCode] = useState("")
  const city = getVietnamCity(cityCode)
  const ward = city?.wards.find(({ value }) => value === wardCode)

  const completeProfile = useMutation({
    mutationFn: (values: CompleteProfileForm) =>
      completeProfileApi({
        ...values,
        dateOfBirth: values.dateOfBirth || undefined,
        address: [ward?.label, city?.label].filter(Boolean).join(", ") || undefined,
        avatarUrl: avatar.url || undefined,
        avatarCloudinaryPublicId: avatar.publicId || undefined,
      }),
    onSuccess: () => {
      toast.success("Hoàn thiện hồ sơ thành công!")
      navigate("/dashboard")
    },
  })

  return (
    <AuthCard>
      <Seo title="Hoàn thiện hồ sơ" path="/complete-profile" noindex />
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-extrabold text-po-text">Hoàn thiện hồ sơ</h1>
        <p className="mt-2 text-sm text-po-text-subtle">Vui lòng điền thông tin cá nhân để hoàn tất đăng ký.</p>
      </div>

      <form
        noValidate
        className="grid gap-5"
        onSubmit={handleSubmit((values) => completeProfile.mutate(values))}
      >
        <TextField
          label="Họ tên"
          required
          autoComplete="name"
          placeholder="Nguyễn Văn A"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <TextField
          label="Số điện thoại"
          required
          type="tel"
          autoComplete="tel"
          placeholder="0912345678"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Controller
          control={control}
          name="gender"
          render={({ field }) => (
            <SelectField
              label="Giới tính"
              required
              name={field.name}
              ref={field.ref}
              value={field.value ?? ""}
              onValueChange={field.onChange}
              onBlur={field.onBlur}
              options={GENDERS}
              placeholder="Chọn giới tính"
              error={errors.gender?.message}
            />
          )}
        />
        <TextField label="Ngày sinh" type="date" error={errors.dateOfBirth?.message} {...register("dateOfBirth")} />
        <SelectField
          label="Tỉnh / thành phố"
          value={cityCode}
          onValueChange={(code) => {
            setCityCode(code)
            setWardCode("")
          }}
          options={VIETNAM_CITY_OPTIONS}
          placeholder="Chọn tỉnh / thành phố"
        />
        <SelectField
          label="Phường / xã"
          value={wardCode}
          onValueChange={setWardCode}
          options={city?.wards ?? []}
          placeholder="Chọn phường / xã"
          disabled={!city}
        />
        <ImageUploadField
          label="Ảnh đại diện"
          value={avatar.url}
          onChange={(url) => setAvatar({ url, publicId: "" })}
          onUploadComplete={({ secureUrl, publicId }) => setAvatar({ url: secureUrl, publicId })}
          imageType="user_avatar"
          disabled={completeProfile.isPending || isAvatarUploading}
          onUploadStateChange={setIsAvatarUploading}
        />

        {completeProfile.isError ? (
          <FormStatusMessage
            status="error"
            title="Chưa thể lưu hồ sơ"
            message={getErrorMessage(completeProfile.error, "Có lỗi xảy ra. Vui lòng thử lại.")}
          />
        ) : null}

        <AuthSubmitButton
          label="Hoàn tất hồ sơ"
          busyLabel={isAvatarUploading ? "Đang tải ảnh lên..." : "Đang lưu..."}
          isBusy={completeProfile.isPending || isAvatarUploading}
        />
      </form>
    </AuthCard>
  )
}
