import { useState } from "react"
import { Plus, Scale, Weight } from "lucide-react"

import DashboardSection from "@/components/dashboard/DashboardSection"
import WeightLogModal from "@/components/dashboard/owner/pets/WeightLogModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { usePetWeightLogs } from "@/hooks/usePets"
import { formatDate, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { PetWeightLogResponse } from "@/types"

export default function WeightTab({ petId }: { petId: string }) {
  const weightLogs = usePetWeightLogs(petId)
  const [isAdding, setIsAdding] = useState(false)

  return (
    <div className="grid gap-4">
      {weightLogs.data?.length ? <WeightSummary logs={weightLogs.data} /> : null}

      <DashboardSection
        title="Lịch sử cân nặng"
        action={
          <div className="flex items-center gap-2">
            {weightLogs.data ? (
              <span className="text-xs font-semibold text-po-text-muted">{weightLogs.data.length} bản ghi</span>
            ) : null}
            <SmallButton icon={Plus} onClick={() => setIsAdding(true)}>Ghi nhận</SmallButton>
          </div>
        }
      >
        <WhenLoaded query={weightLogs}>
          {(logs) =>
            logs.length === 0 ? (
              <EmptyState
                icon={Weight}
                title="Chưa có bản ghi cân nặng"
                description="Ghi nhận cân nặng để theo dõi sự phát triển của thú cưng."
              />
            ) : (
              <div className="grid gap-3">
                {logs.map((log) => (
                  <div
                    key={log.weightLogId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-po-border bg-white px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="grid size-10 place-items-center rounded-full bg-po-primary-soft">
                        <Scale className="size-4 text-po-primary" />
                      </div>
                      <div>
                        <p className="font-bold text-po-text">{formatNumber(log.weightKg)} kg</p>
                        <p className="text-xs text-po-text-muted">
                          {formatDate(log.measuredAt)}
                          {log.source ? ` · ${log.source}` : ""}
                        </p>
                      </div>
                    </div>
                    {log.note ? <p className="text-xs text-po-text-muted">{log.note}</p> : null}
                  </div>
                ))}
              </div>
            )
          }
        </WhenLoaded>
      </DashboardSection>

      {isAdding ? (
        <WeightLogModal petId={petId} latestWeightKg={weightLogs.data?.[0]?.weightKg} onClose={() => setIsAdding(false)} />
      ) : null}
    </div>
  )
}

function WeightSummary({ logs }: { logs: PetWeightLogResponse[] }) {
  const latest = logs[0].weightKg
  const change = Math.round((latest - logs[logs.length - 1].weightKg) * 10) / 10

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Figure label="Cân nặng hiện tại" value={`${formatNumber(latest)} kg`} />
      {change ? (
        <Figure
          label="Thay đổi"
          value={`${change > 0 ? "+" : ""}${formatNumber(change)} kg`}
          className={change > 0 ? "text-po-warning" : "text-po-success"}
        />
      ) : null}
      <Figure label="Số lần ghi nhận" value={String(logs.length)} />
    </div>
  )
}

function Figure({ label, value, className = "text-po-text" }: { label: string; value: string; className?: string }) {
  return (
    <div className="rounded-2xl border border-po-border bg-white p-4 text-center">
      <p className="text-xs font-semibold text-po-text-muted">{label}</p>
      <p className={cn("mt-1 text-2xl font-extrabold", className)}>{value}</p>
    </div>
  )
}
