import { useState, type FormEvent, type ReactNode } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowRight, CheckCircle2, MapPin, UploadCloud } from "lucide-react"
import { Link } from "react-router-dom"
import { toast } from "sonner"

import DashboardSection from "@/components/dashboard/DashboardSection"
import { SelectField, TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import { getVietnamCity, VIETNAM_CITY_OPTIONS } from "@/lib/vietnamAddress"
import { createClinicApi } from "@/services/clinic.service"

const EMPTY_FORM = {
  clinicName: "",
  email: "",
  phone: "",
  city: "",
  ward: "",
  street: "",
  licenseImageUrl: "",
  licensePublicId: "",
  logoUrl: "",
  logoPublicId: "",
}

type Form = typeof EMPTY_FORM

const REQUIRED: Array<keyof Form> = ["clinicName", "email", "phone", "city", "ward", "street", "licenseImageUrl"]

function findErrors(form: Form): Partial<Record<keyof Form, string>> {
  const missing = (field: keyof Form, message: string) => (form[field].trim() ? undefined : message)
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())

  return {
    clinicName: form.clinicName.trim().length < 2 ? "Tên phòng khám cần có ít nhất 2 ký tự." : undefined,
    email: missing("email", "Nhập email để admin liên hệ khi cần.") ?? (hasValidEmail ? undefined : "Email chưa đúng định dạng."),
    phone: missing("phone", "Nhập số điện thoại liên hệ của phòng khám."),
    city: missing("city", "Chọn tỉnh/thành phố."),
    ward: missing("ward", "Chọn phường/xã."),
    street: missing("street", "Nhập số nhà và tên đường."),
    licenseImageUrl: missing("licenseImageUrl", "Upload ảnh giấy phép để admin có thể đối chiếu."),
  }
}

function addressOf({ street, city, ward }: Form) {
  const chosenCity = getVietnamCity(city)
  const chosenWard = chosenCity?.wards.find(({ value }) => value === ward)
  return [street.trim(), chosenWard?.label, chosenCity?.label].filter(Boolean).join(", ")
}

export default function RegistrationForm() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(EMPTY_FORM)
  const [wasSubmitted, setWasSubmitted] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const register = useMutation({
    mutationFn: createClinicApi,
    onSuccess: () => toast.success("Đã gửi hồ sơ phòng khám."),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.myClinic }),
        queryClient.invalidateQueries({ queryKey: queryKeys.me }),
      ]),
  })

  const change = (changes: Partial<Form>) => setForm((current) => ({ ...current, ...changes }))
  const errors = wasSubmitted ? findErrors(form) : {}
  const completeness = Math.round((REQUIRED.filter((field) => form[field].trim()).length / REQUIRED.length) * 100)
  const address = addressOf(form)
  const isBusy = register.isPending || isUploading

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setWasSubmitted(true)
    if (Object.values(findErrors(form)).some(Boolean)) return

    register.mutate({
      clinicName: form.clinicName.trim(),
      address,
      phone: form.phone.trim(),
      email: form.email.trim(),
      licenseImageUrl: form.licenseImageUrl,
      licenseCloudinaryPublicId: form.licensePublicId,
      logoUrl: form.logoUrl || null,
      logoCloudinaryPublicId: form.logoPublicId || null,
    })
  }

  return (
    <DashboardSection
      title="Thông tin phòng khám"
      subtitle="Nhập thông tin admin cần để kiểm tra giấy phép, địa chỉ và kênh liên hệ của phòng khám."
      action={
        <div className="min-w-[150px] rounded-2xl bg-po-surface-muted px-3 py-2 ring-1 ring-po-border/70">
          <p className="text-xs font-semibold text-po-text-subtle">Độ đầy đủ hồ sơ</p>
          <div className="mt-2 h-2 rounded-full bg-white">
            <div className="h-2 rounded-full bg-po-primary transition-all" style={{ width: `${completeness}%` }} />
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-5">
        <div className="flex flex-wrap items-center gap-3 rounded-[24px] bg-po-success-soft px-4 py-3 text-sm text-po-success ring-1 ring-po-success/15">
          <CheckCircle2 className="size-5 shrink-0" />
          <span className="font-semibold">Bạn có thể tải ảnh hoặc PDF giấy phép rồi gửi hồ sơ phòng khám ngay.</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Tên phòng khám"
            required
            value={form.clinicName}
            onChange={(event) => change({ clinicName: event.target.value })}
            maxLength={200}
            placeholder="PetOmi Clinic Thảo Điền"
            error={errors.clinicName}
          />
          <TextField
            label="Email phòng khám"
            required
            type="email"
            value={form.email}
            onChange={(event) => change({ email: event.target.value })}
            maxLength={255}
            placeholder="clinic@example.com"
            error={errors.email}
          />
          <TextField
            label="Số điện thoại"
            required
            type="tel"
            value={form.phone}
            onChange={(event) => change({ phone: event.target.value })}
            maxLength={20}
            placeholder="090..."
            error={errors.phone}
          />
        </div>

        <UploadPanel
          title="Ảnh giấy phép"
          description="Upload ảnh từ máy để admin xem trực tiếp, không cần tự paste link."
          formats="JPG, PNG, WEBP, PDF"
          className="bg-po-surface-muted/70"
        >
          <ImageUploadField
            value={form.licenseImageUrl}
            onChange={(licenseImageUrl) => change({ licenseImageUrl, licensePublicId: "" })}
            onUploadComplete={({ publicId }) => change({ licensePublicId: publicId })}
            imageType="clinic_license"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            emptyLabel="Tải ảnh/PDF giấy phép"
            replaceLabel="Thay ảnh/PDF"
            helpText="JPG, PNG, WEBP hoặc PDF, tối đa 5MB"
            previewClassName="h-40 w-full rounded-2xl border border-po-border object-cover"
            disabled={isBusy}
            onUploadStateChange={setIsUploading}
          />
          {errors.licenseImageUrl ? (
            <p role="alert" className="text-xs font-semibold leading-5 text-po-danger">
              {errors.licenseImageUrl}
            </p>
          ) : null}
        </UploadPanel>

        <UploadPanel
          title="Ảnh logo phòng khám (không bắt buộc)"
          description="Nên upload để hiển thị thương hiệu ở trang tìm phòng khám và dashboard."
          formats="JPG, PNG, WEBP"
          className="bg-po-surface-muted/40"
        >
          <ImageUploadField
            value={form.logoUrl}
            onChange={(logoUrl) => change({ logoUrl, logoPublicId: "" })}
            onUploadComplete={({ publicId }) => change({ logoPublicId: publicId })}
            imageType="clinic_logo"
            previewClassName="h-32 w-32 rounded-2xl border border-po-border object-cover"
            showHelpText={false}
            disabled={isBusy}
            onUploadStateChange={setIsUploading}
          />
        </UploadPanel>

        <div className="grid gap-4 rounded-[26px] bg-white p-4 ring-1 ring-po-border/80 md:p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
              <MapPin className="size-4" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-po-text">Địa chỉ phòng khám</p>
              <p className="mt-1 text-xs leading-5 text-po-text-muted">
                Chọn theo danh mục đơn vị hành chính hiện hành để hạn chế sai chính tả.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <SelectField
              label="Tỉnh/Thành phố"
              required
              value={form.city}
              onValueChange={(city) => change({ city, ward: "" })}
              options={VIETNAM_CITY_OPTIONS}
              placeholder="Chọn tỉnh/thành"
              error={errors.city}
            />
            <SelectField
              label="Phường/Xã"
              required
              value={form.ward}
              onValueChange={(ward) => change({ ward })}
              options={getVietnamCity(form.city)?.wards ?? []}
              placeholder="Chọn phường/xã"
              disabled={!form.city}
              error={errors.ward}
            />
          </div>
          <TextField
            label="Số nhà, tên đường"
            required
            value={form.street}
            onChange={(event) => change({ street: event.target.value })}
            maxLength={300}
            placeholder="VD: 12 Nguyễn Văn Hưởng"
            error={errors.street}
          />

          {address ? (
            <div className="rounded-2xl bg-po-surface-muted px-4 py-3 text-sm text-po-text-muted ring-1 ring-po-border/70">
              <span className="font-semibold text-po-text">Địa chỉ sẽ lưu:</span> {address}
            </div>
          ) : null}
        </div>

        {register.error ? (
          <p role="alert" className="rounded-2xl bg-po-danger-soft px-4 py-3 text-sm font-semibold text-po-danger">
            {getErrorMessage(register.error, "Đăng ký phòng khám thất bại. Vui lòng thử lại.")}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/dashboard/owner"
            className="inline-flex h-11 items-center rounded-full bg-po-surface-muted px-5 text-sm font-semibold text-po-text ring-1 ring-po-border/80 transition hover:bg-white"
          >
            Hủy
          </Link>
          <button
            type="submit"
            disabled={isBusy}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white shadow-lg shadow-orange-200/40 transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {register.isPending ? "Đang gửi hồ sơ..." : "Gửi hồ sơ phòng khám"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      </form>
    </DashboardSection>
  )
}

interface UploadPanelProps {
  title: string
  description: string
  formats: string
  className: string
  children: ReactNode
}

function UploadPanel({ title, description, formats, className, children }: UploadPanelProps) {
  return (
    <div className={`grid gap-4 rounded-[26px] p-4 ring-1 ring-po-border/70 md:p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-extrabold text-po-text">{title}</p>
          <p className="mt-1 text-xs leading-5 text-po-text-muted">{description}</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-po-text-muted ring-1 ring-po-border/80">
          <UploadCloud className="size-3.5" />
          {formats}
        </span>
      </div>
      {children}
    </div>
  )
}
