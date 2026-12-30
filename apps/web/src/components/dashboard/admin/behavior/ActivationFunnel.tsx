import { ArrowDownRight, Target } from "lucide-react"

import BehaviorPanel from "@/components/dashboard/admin/behavior/BehaviorPanel"
import { formatNumber, formatPercent } from "@/lib/format"
import type { AdminUserBehaviorResponse } from "@/types"

export default function ActivationFunnel({ steps }: { steps: AdminUserBehaviorResponse["funnel"] }) {
  const usersAtStart = Math.max(1, steps[0]?.users ?? 0)

  return (
    <BehaviorPanel title="Funnel kích hoạt" subtitle="Điểm rơi người dùng qua từng bước tạo giá trị." icon={Target}>
      <div className="grid gap-4">
        {steps.map((step, index) => (
          <div key={step.key}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="grid size-6 place-items-center rounded-lg bg-po-primary-soft text-[11px] font-extrabold text-po-primary">
                    {index + 1}
                  </span>
                  <p className="text-sm font-extrabold text-po-text">{step.label}</p>
                </div>
                <p className="mt-1.5 pl-8 text-xs leading-5 text-po-text-muted">{step.description}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-lg font-extrabold text-po-text">{formatNumber(step.users)}</p>
                <p className="text-[10px] font-bold uppercase tracking-wide text-po-text-subtle">
                  {formatPercent(step.conversionRate)}
                </p>
              </div>
            </div>
            <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-po-surface-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-po-primary to-[#ffb17e] transition-all"
                style={{ width: `${Math.max(8, (step.users / usersAtStart) * 100)}%` }}
              />
            </div>
            {index > 0 && step.dropOffUsers > 0 ? (
              <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                <ArrowDownRight className="size-3" /> Rơi {formatNumber(step.dropOffUsers)} người từ bước trước
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </BehaviorPanel>
  )
}
