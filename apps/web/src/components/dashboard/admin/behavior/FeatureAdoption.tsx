import type { LucideIcon } from "lucide-react"
import { Activity, BellRing, Bot, PawPrint, Sparkles, Stethoscope } from "lucide-react"

import BehaviorPanel from "@/components/dashboard/admin/behavior/BehaviorPanel"
import { formatNumber, formatPercent } from "@/lib/format"
import type { AdminFeatureAdoptionItem } from "@/types"

const ICONS: Record<string, LucideIcon> = {
  pet: PawPrint,
  chat: Bot,
  medical: Stethoscope,
  reminder: BellRing,
}

export default function FeatureAdoption({ features }: { features: AdminFeatureAdoptionItem[] }) {
  return (
    <BehaviorPanel
      title="Mức độ sử dụng tính năng"
      subtitle="Tỷ lệ dùng tính năng theo người dùng hoạt động và tổng lượt thao tác."
      icon={Sparkles}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {features.map((feature) => (
          <FeatureCard key={feature.key} feature={feature} />
        ))}
      </div>
    </BehaviorPanel>
  )
}

function FeatureCard({ feature }: { feature: AdminFeatureAdoptionItem }) {
  const Icon = ICONS[feature.key] ?? Activity

  return (
    <article className="rounded-[22px] bg-po-surface-muted/65 p-4 ring-1 ring-po-border/65">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-10 place-items-center rounded-2xl bg-white text-po-primary shadow-sm ring-1 ring-po-border/70">
          <Icon className="size-4.5" />
        </span>
        <div className="text-right">
          <p className="text-xl font-extrabold text-po-text">{formatPercent(feature.adoptionRate)}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-po-text-subtle">Tỷ lệ dùng</p>
        </div>
      </div>
      <h4 className="mt-4 text-sm font-extrabold text-po-text">{feature.label}</h4>
      <p className="mt-1 text-xs leading-5 text-po-text-muted">{feature.description}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-po-primary" style={{ width: `${Math.min(100, feature.adoptionRate)}%` }} />
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] font-bold text-po-text-muted">
        <span>{formatNumber(feature.users)} người dùng</span>
        <span>{formatNumber(feature.events)} lượt</span>
      </div>
    </article>
  )
}
