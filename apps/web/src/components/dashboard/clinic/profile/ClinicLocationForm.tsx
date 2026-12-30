import { useQuery } from "@tanstack/react-query"
import { MapPin } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"

import QueryState from "@/components/dashboard/clinic/QueryState"
import { TextField } from "@/components/ui/fields"
import { useClinicMutation } from "@/hooks/useClinicMutation"
import { useCurrentClinic } from "@/hooks/useClinicQueries"
import { parseDecimal, parseWholeNumber } from "@/lib/parseInput"
import { queryKeys } from "@/lib/queryKeys"
import { getMyClinicApi, searchClinicsApi, updateClinicLocationApi } from "@/services/clinic.service"
import type { UpdateClinicLocationRequest } from "@/types"

const MAX_BUFFER_MINUTES = 60

export default function ClinicLocationForm() {
  const { clinicId } = useCurrentClinic()
  const location = useQuery({ queryKey: queryKeys.clinic(clinicId).location, queryFn: findLocation })

  return (
    <QueryState query={location} errorTitle="Chưa tải được khu vực đã lưu">
      {(saved) => <LocationFields key={JSON.stringify(saved)} saved={saved} />}
    </QueryState>
  )
}

/**
 * No endpoint returns the location of one's own clinic, only the public search does. The name is asked for each time,
 * because the clinic may just have got another one.
 */
async function findLocation() {
  const clinic = await getMyClinicApi()
  if (!clinic) return null

  const { clinicId, clinicName } = clinic
  const { items } = await searchClinicsApi({ keyword: clinicName, pageSize: 50 })
  const found = items.find((item) => item.clinicId === clinicId)
  return found
    ? { latitude: found.latitude, longitude: found.longitude, appointmentBufferMins: found.appointmentBufferMins }
    : null
}

const LIMITS = { latitude: 90, longitude: 180 }

function LocationFields({ saved }: { saved: UpdateClinicLocationRequest | null }) {
  const { clinicId } = useCurrentClinic()
  const [values, setValues] = useState({
    latitude: saved?.latitude?.toString() ?? "",
    longitude: saved?.longitude?.toString() ?? "",
    buffer: saved?.appointmentBufferMins?.toString() ?? "",
  })
  const [errors, setErrors] = useState<Partial<typeof values>>({})
  const save = useClinicMutation({
    mutationFn: (request: UpdateClinicLocationRequest) => updateClinicLocationApi(clinicId, request),
    failure: "Không thể cập nhật vị trí phòng khám.",
    onSuccess: () => toast.success("Đã cập nhật khu vực đặt lịch."),
  })

  const submit = () => {
    const found: typeof errors = {}
    const coordinate = (name: keyof typeof LIMITS) => {
      const text = values[name].trim()
      if (!text) {
        if (saved?.[name] != null) found[name] = "Không xóa được tọa độ đã lưu, hãy nhập tọa độ đúng."
        return null
      }
      const size = parseDecimal(text.replace(/^-/, ""))
      if (size === null || size > LIMITS[name]) found[name] = `Nhập số từ -${LIMITS[name]} đến ${LIMITS[name]}.`
      return size !== null && text.startsWith("-") ? -size : size
    }

    const request = {
      latitude: coordinate("latitude"),
      longitude: coordinate("longitude"),
      appointmentBufferMins: parseWholeNumber(values.buffer),
    }
    const isBufferLeftOut = !saved && !values.buffer.trim()
    if (!isBufferLeftOut && (request.appointmentBufferMins === null || request.appointmentBufferMins > MAX_BUFFER_MINUTES)) {
      found.buffer = `Nhập số phút từ 0 đến ${MAX_BUFFER_MINUTES}.`
    }
    setErrors(found)
    if (Object.keys(found).length === 0) save.mutate(request)
  }

  const field = (name: keyof typeof values) => ({
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => setValues({ ...values, [name]: event.target.value }),
  })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <TextField label="Vĩ độ" {...field("latitude")} />
        <TextField label="Kinh độ" {...field("longitude")} />
        <TextField label="Khoảng nghỉ giữa lịch (phút)" inputMode="numeric" {...field("buffer")} />
      </div>
      <div className="mt-4 flex flex-col gap-4 rounded-3xl bg-po-surface-muted/70 p-4 ring-1 ring-po-border/60 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-medium leading-5 text-po-text-muted">
          {saved
            ? "Có thể để trống tọa độ nếu chưa cần tìm kiếm theo khoảng cách. Khoảng nghỉ 15 phút phù hợp cho phần lớn lịch khám."
            : "Chưa đọc được giá trị đã lưu. Ô để trống giữ nguyên giá trị cũ."}
        </p>
        <button
          type="submit"
          disabled={save.isPending}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-po-text ring-1 ring-po-border/80 transition hover:-translate-y-0.5 hover:bg-po-surface-muted disabled:opacity-60 active:translate-y-0"
        >
          <MapPin className="size-4" />
          {save.isPending ? "Đang lưu..." : "Lưu khu vực"}
        </button>
      </div>
    </form>
  )
}
