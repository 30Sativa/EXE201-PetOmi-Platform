import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { CheckCircle2, Save } from "lucide-react"

import { SelectField, TextField } from "@/components/ui/fields"
import { getErrorMessage } from "@/lib/apiError"
import { todayDateInput } from "@/lib/format"
import { queryKeys } from "@/lib/queryKeys"
import { updateProfileApi } from "@/services/profile.service"
import type { ProfileResponse } from "@/types"

const GENDERS = [
  { value: "Male", label: "Nam" },
  { value: "Female", label: "Nữ" },
  { value: "Other", label: "Khác" },
] as const

/**
 * The API keeps the saved value when it gets none. An empty text is a value, so the phone number and the address can
 * be removed; a name, a birthday and a gender can only be replaced, which is why they are required once they are set.
 */
export default function AdminProfileForm({ profile }: { profile: ProfileResponse }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    fullName: profile.fullName ?? "",
    phone: profile.phone ?? "",
    address: profile.address ?? "",
    gender: profile.gender ?? "",
    dateOfBirth: profile.dateOfBirth?.slice(0, 10) ?? "",
  })

  const updateProfile = useMutation({
    mutationFn: () =>
      updateProfileApi({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        gender: GENDERS.find((gender) => gender.value === form.gender)?.value,
        dateOfBirth: form.dateOfBirth || undefined,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
  })

  const change = (values: Partial<typeof form>) => {
    setForm({ ...form, ...values })
    updateProfile.reset()
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    updateProfile.mutate()
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Họ và tên"
          value={form.fullName}
          onChange={(event) => change({ fullName: event.target.value })}
          required={Boolean(profile.fullName)}
          maxLength={100}
          placeholder="Nhập họ và tên"
        />
        <TextField
          label="Số điện thoại"
          type="tel"
          value={form.phone}
          onChange={(event) => change({ phone: event.target.value })}
          placeholder="VD: 0912345678"
        />
        <TextField
          label="Ngày sinh"
          type="date"
          value={form.dateOfBirth}
          onChange={(event) => change({ dateOfBirth: event.target.value })}
          required={Boolean(profile.dateOfBirth)}
          max={todayDateInput()}
        />
        <SelectField
          label="Giới tính"
          value={form.gender}
          onValueChange={(gender) => change({ gender })}
          options={[...GENDERS]}
          placeholder={profile.gender ? undefined : "Chưa cập nhật"}
        />
      </div>
      <TextField
        label="Địa chỉ"
        value={form.address}
        onChange={(event) => change({ address: event.target.value })}
        maxLength={500}
        placeholder="Nhập địa chỉ liên hệ"
      />

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={updateProfile.isPending}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-lg shadow-orange-200/35 transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:translate-y-0 disabled:opacity-60 max-[420px]:w-full"
        >
          <Save className="size-4" />
          {updateProfile.isPending ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
        {updateProfile.isSuccess ? (
          <span role="status" className="inline-flex items-center gap-1.5 text-sm font-semibold text-po-success">
            <CheckCircle2 className="size-4" />
            Đã cập nhật hồ sơ.
          </span>
        ) : null}
        {updateProfile.isError ? (
          <span role="alert" className="text-sm font-semibold text-po-danger">
            {getErrorMessage(updateProfile.error, "Không thể cập nhật hồ sơ. Vui lòng thử lại.")}
          </span>
        ) : null}
      </div>
    </form>
  )
}
