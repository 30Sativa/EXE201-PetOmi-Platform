import { useQueryClient } from "@tanstack/react-query"
import { ImageIcon, Save } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { TextAreaField, TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { queryKeys } from "@/lib/queryKeys"
import { updateClinicInfoApi } from "@/services/clinic.service"
import type { ClinicPublicResponse } from "@/types"

import OpeningHoursField from "./OpeningHoursField"

export default function ClinicInfoForm({ profile }: { profile: ClinicPublicResponse }) {
  const queryClient = useQueryClient()
  const clinic = useCurrentClinic()
  const [isUploading, setIsUploading] = useState(false)
  const [saved, setSaved] = useState({
    clinicName: clinic.clinicName,
    address: clinic.address ?? "",
    phone: clinic.phone ?? "",
    email: clinic.email ?? "",
    logoUrl: clinic.logoUrl ?? "",
    logoCloudinaryPublicId: clinic.logoCloudinaryPublicId ?? "",
    description: profile.description ?? "",
    openingHours: profile.openingHours ?? "",
  })
  const [info, setInfo] = useState(saved)
  // Only what was changed here is sent, so nothing overwrites what a colleague has changed meanwhile.
  const change = (name: keyof typeof info) => (info[name].trim() === saved[name] ? null : info[name].trim())
  const save = useClinicMutation({
    mutationFn: () =>
      updateClinicInfoApi(clinic.clinicId, {
        clinicName: change("clinicName"),
        address: change("address"),
        phone: change("phone"),
        email: change("email"),
        logoUrl: change("logoUrl"),
        logoCloudinaryPublicId: change("logoCloudinaryPublicId"),
        description: change("description"),
        openingHours: change("openingHours"),
      }),
    failure: "Không thể cập nhật hồ sơ phòng khám.",
    onSuccess: () => {
      toast.success("Đã cập nhật hồ sơ phòng khám.")
      setSaved(info)
      void queryClient.invalidateQueries({ queryKey: queryKeys.myClinic })
    },
  })
  const isBusy = save.isPending || isUploading

  const field = (name: keyof typeof info) => ({
    value: info[name],
    onChange: (event: { target: { value: string } }) => setInfo({ ...info, [name]: event.target.value }),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        save.mutate()
      }}
    >
      <div className="grid gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        <div className="grid content-start gap-4 rounded-3xl bg-po-surface-muted/55 p-4 ring-1 ring-po-border/70">
          <div className="overflow-hidden rounded-[24px] bg-white p-3 ring-1 ring-po-border/80">
            <div className="grid aspect-square place-items-center overflow-hidden rounded-[20px] bg-po-primary-soft text-po-primary">
              {info.logoUrl ? (
                <img src={info.logoUrl} alt={info.clinicName || "Logo phòng khám"} className="size-full object-cover" />
              ) : (
                <ImageIcon className="size-10" />
              )}
            </div>
          </div>
          <ImageUploadField
            label="Logo phòng khám"
            value={info.logoUrl}
            imageType="clinic_logo"
            resourceId={clinic.clinicId}
            buttonOnly
            buttonLabel={info.logoUrl ? "Đổi logo" : "Tải logo"}
            showHelpText={false}
            buttonClassName="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3 text-xs font-semibold text-po-text ring-1 ring-po-border/80 transition hover:-translate-y-0.5 hover:bg-po-surface-muted disabled:opacity-60 active:translate-y-0"
            onChange={(url) =>
              setInfo((current) => ({ ...current, logoUrl: url, logoCloudinaryPublicId: url ? current.logoCloudinaryPublicId : "" }))
            }
            onUploadComplete={(result) => setInfo((current) => ({ ...current, logoCloudinaryPublicId: result.publicId }))}
            onUploadStateChange={setIsUploading}
            disabled={isBusy}
          />
        </div>

        <div className="grid content-start gap-4 lg:grid-cols-2">
          <TextField label="Tên phòng khám" {...field("clinicName")} />
          <TextField label="Số điện thoại" type="tel" {...field("phone")} />
          <TextField label="Email" type="email" {...field("email")} />
          <TextField label="Địa chỉ" {...field("address")} />
          <TextAreaField label="Mô tả" rows={4} className="lg:col-span-2" {...field("description")} />
          <OpeningHoursField value={info.openingHours} onChange={(openingHours) => setInfo({ ...info, openingHours })} />
        </div>
      </div>

      <div className="mt-5 flex justify-end border-t border-po-border/80 pt-5">
        <button
          type="submit"
          disabled={info.clinicName.trim().length < 2 || isBusy}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-sm shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
        >
          <Save className="size-4" />
          {save.isPending ? "Đang lưu..." : "Lưu hồ sơ"}
        </button>
      </div>
    </form>
  )
}
