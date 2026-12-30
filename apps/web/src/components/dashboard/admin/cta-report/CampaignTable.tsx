import {
  CALLS_TO_ACTION,
  CAMPAIGN,
  clickRate,
  sumUp,
} from "@/components/dashboard/admin/cta-report/ctaCampaign"
import { formatNumber, formatPercent } from "@/lib/format"
import { cn } from "@/lib/utils"

export default function CampaignTable() {
  const total = sumUp(CAMPAIGN)

  return (
    <section className="overflow-hidden rounded-[28px] bg-white/92 shadow-sm shadow-orange-200/20 ring-1 ring-po-border/80">
      <div className="px-5 pt-5 md:px-6">
        <p className="text-sm font-semibold text-po-text">Chi tiết theo từng ngày</p>
        <p className="mt-1 text-xs leading-5 text-po-text-muted">
          So sánh lượt tiếp cận, lượt click và CTR của từng CTA trong kỳ.
        </p>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="border-y border-po-border/70 bg-po-surface-muted/50 text-[11px] uppercase tracking-[0.04em] text-po-text-subtle">
              <th className="px-5 py-3 text-left font-semibold md:px-6">Ngày</th>
              <th className="px-3 py-3 text-left font-semibold">CTA</th>
              <th className="px-3 py-3 text-right font-semibold">Tiếp cận</th>
              <th className="px-3 py-3 text-right font-semibold">Click vào web</th>
              <th className="px-5 py-3 text-right font-semibold md:px-6">CTR</th>
            </tr>
          </thead>
          <tbody>
            {CAMPAIGN.map((day) => {
              const { label, bar, soft, text } = CALLS_TO_ACTION[day.callToAction]
              return (
                <tr key={day.day} className="border-b border-po-border/50 last:border-b-0">
                  <td className="px-5 py-3 font-semibold text-po-text md:px-6">
                    <span className="inline-flex items-center gap-2">
                      <span className={cn("size-2 rounded-full", bar)} />
                      {day.day}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold", soft, text)}>
                      {label}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-po-text-muted">
                    {formatNumber(day.impressions)}
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums text-po-text">
                    {formatNumber(day.clicks)}
                  </td>
                  <td className="px-5 py-3 text-right tabular-nums text-po-text md:px-6">
                    {formatPercent(clickRate(day), 2)}
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-po-border bg-po-surface-muted/40 font-bold text-po-text">
              <td className="px-5 py-3 md:px-6">Tổng</td>
              <td className="px-3 py-3" />
              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(total.impressions)}</td>
              <td className="px-3 py-3 text-right tabular-nums">{formatNumber(total.clicks)}</td>
              <td className="px-5 py-3 text-right tabular-nums md:px-6">{formatPercent(clickRate(total), 2)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
