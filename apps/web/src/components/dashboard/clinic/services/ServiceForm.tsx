import { Pencil, Plus } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import { TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { parseWholeNumber } from "@/lib/parseInput"
import { addClinicServiceApi, updateClinicServiceApi } from "@/services/clinic.service"
import type { ClinicServiceRequest, ClinicServiceResponse } from "@/types"

interface ServiceFormProps {
  /** The service to change; without it the form adds a new one. */
  service?: ClinicServiceResponse
  /** Saved or cancelled. */
  onDone: () => void
}

const valuesOf = (service?: ClinicServiceResponse) => ({
  serviceName: service?.serviceName ?? "",
  description: service?.description ?? "",
  price: service ? String(service.price) : "",
  durationMins: String(service?.durationMins ?? 30),
})

export default function ServiceForm({ service, onDone }: ServiceFormProps) {
  const { clinicId } = useCurrentClinic()
  const [values, setValues] = useState(() => valuesOf(service))
  const [errors, setErrors] = useState<{ price?: string; durationMins?: string }>({})
  const save = useClinicMutation({
    mutationFn: (request: ClinicServiceRequest) =>
      service ? updateClinicServiceApi(clinicId, service.serviceId, request) : addClinicServiceApi(clinicId, request),
    failure: "Không thể lưu dịch vụ.",
    onSuccess: () => {
      toast.success(service ? "Đã cập nhật dịch vụ." : "Đã thêm dịch vụ.")
      setValues(valuesOf())
      onDone()
    },
  })

  const submit = () => {
    const price = parseWholeNumber(values.price)
    const durationMins = parseWholeNumber(values.durationMins)
    setErrors({
      price: price === null ? "Nhập giá, ví dụ 150.000." : undefined,
      durationMins: durationMins ? undefined : "Nhập số phút từ 1.",
    })
    if (price === null || !durationMins) return
    save.mutate({ serviceName: values.serviceName.trim(), description: values.description.trim(), price, durationMins })
  }

  const field = (name: keyof typeof values) => ({
    value: values[name],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [name]: event.target.value }),
  })

  return (
    <form
      className="rounded-[26px] bg-white/90 p-4 ring-1 ring-po-border/80 xl:self-start"
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-po-text">{service ? "Cập nhật dịch vụ" : "Thêm dịch vụ"}</h3>
          <p className="mt-1 text-xs text-po-text-muted">Giá và thời lượng sẽ dùng cho booking và hóa đơn.</p>
        </div>
        <span className="grid size-10 place-items-center rounded-2xl bg-po-primary-soft text-po-primary">
          {service ? <Pencil className="size-5" /> : <Plus className="size-5" />}
        </span>
      </div>

      <div className="mt-4 grid gap-3">
        <TextField label="Tên dịch vụ" {...field("serviceName")} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Giá" inputMode="numeric" error={errors.price} {...field("price")} />
          <TextField label="Thời lượng (phút)" inputMode="numeric" error={errors.durationMins} {...field("durationMins")} />
        </div>
        <TextField label="Mô tả" {...field("description")} />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={!values.serviceName.trim() || save.isPending}
          className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-po-primary-hover disabled:opacity-60 active:translate-y-0"
        >
          <Plus className="size-4" />
          {save.isPending ? "Đang lưu..." : service ? "Lưu thay đổi" : "Thêm dịch vụ"}
        </button>
        {service ? (
          <button
            type="button"
            onClick={onDone}
            className="inline-flex h-10 items-center rounded-full bg-white px-5 text-sm font-semibold text-po-text ring-1 ring-po-border/80 transition hover:bg-po-surface-muted"
          >
            Hủy
          </button>
        ) : null}
      </div>
    </form>
  )
}
