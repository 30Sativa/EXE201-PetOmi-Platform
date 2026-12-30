import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Clipboard, Link2, Plus, ShieldCheck, Trash2 } from "lucide-react"
import { toast } from "sonner"

import DashboardSection from "@/components/dashboard/DashboardSection"
import { copyText, isShareActive, shareLinkOf, shareModeLabel } from "@/components/dashboard/owner/sharing/healthShare"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import EmptyState from "@/components/ui/EmptyState"
import StatusBadge from "@/components/ui/StatusBadge"
import { getErrorMessage } from "@/lib/apiError"
import { formatDateTime } from "@/lib/format"
import { shareScopeLabel } from "@/lib/petDisplay"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { getPetHealthSharesApi, revokePetHealthShareApi } from "@/services/pet-health-share.service"
import type { PetHealthShareResponse } from "@/types"

interface HealthShareListProps {
  petId: string
  petName: string
  onCreate: () => void
}

export default function HealthShareList({ petId, petName, onCreate }: HealthShareListProps) {
  const queryClient = useQueryClient()
  const queryKey = queryKeys.pet(petId).healthShares
  const shares = useQuery({ queryKey, queryFn: () => getPetHealthSharesApi(petId) })
  const [revoking, setRevoking] = useState<PetHealthShareResponse | null>(null)

  const revoke = useMutation({
    mutationFn: (shareTokenId: string) => revokePetHealthShareApi(petId, shareTokenId),
    onSuccess: () => {
      setRevoking(null)
      toast.success("Đã thu hồi mã chia sẻ sức khỏe.")
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })

  return (
    <DashboardSection
      title={`Mã chia sẻ sức khỏe của ${petName}`}
      subtitle="Tạo mã có thời hạn để phòng khám xem hồ sơ sức khỏe của bé."
      action={<SmallButton icon={Plus} onClick={onCreate}>Tạo mã</SmallButton>}
    >
      <WhenLoaded query={shares}>
        {(all) =>
          all.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="Chưa có mã chia sẻ sức khỏe"
              description="Tạo mã có thời hạn khi phòng khám cần xem thông tin y tế của bé."
            />
          ) : (
            <div className="grid gap-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Figure label="Mã đang hoạt động" value={String(all.filter(isShareActive).length)} />
                <Figure label="Tổng số mã" value={String(all.length)} />
                <Figure
                  label="Lần dùng gần nhất"
                  value={formatDateTime(all.map((share) => share.lastUsedAt ?? "").sort().at(-1))}
                />
              </div>
              {all.map((share) => (
                <HealthShareCard key={share.shareTokenId} share={share} onRevoke={() => setRevoking(share)} />
              ))}
            </div>
          )
        }
      </WhenLoaded>

      {revoking ? (
        <ConfirmDialog
          isOpen
          onClose={() => setRevoking(null)}
          onConfirm={() => revoke.mutate(revoking.shareTokenId)}
          title="Thu hồi mã chia sẻ sức khỏe?"
          description="Phòng khám sẽ không thể dùng mã này để xem hồ sơ sức khỏe riêng tư nữa."
          confirmLabel="Thu hồi"
          variant="danger"
          isLoading={revoke.isPending}
        />
      ) : null}
    </DashboardSection>
  )
}

function HealthShareCard({ share, onRevoke }: { share: PetHealthShareResponse; onRevoke: () => void }) {
  const isActive = isShareActive(share)
  const buttonClass = "inline-flex h-8 items-center gap-1.5 rounded-full border bg-white px-3 text-xs font-semibold transition"
  const copyClass = cn(buttonClass, "border-po-border text-po-text-muted hover:bg-po-surface-muted hover:text-po-text")

  return (
    <div
      className={cn(
        "grid gap-3 rounded-2xl border border-po-border px-4 py-3",
        isActive ? "bg-white" : "bg-po-surface-muted opacity-75",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="break-all text-lg font-extrabold tracking-wide text-po-text">{share.displayCode}</p>
            <StatusBadge
              variant={isActive ? "success" : "danger"}
              label={isActive ? "Đang hoạt động" : "Không còn hiệu lực"}
            />
          </div>
          <p className="mt-1 text-xs text-po-text-muted">
            {shareScopeLabel(share.scope)} · {shareModeLabel(share.accessMode)} · hết hạn {formatDateTime(share.expiresAt)}
          </p>
        </div>

        {isActive ? (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => void copyText(share.displayCode, "Đã sao chép mã.")} className={copyClass}>
              <Clipboard className="size-3.5" />
              Mã
            </button>
            <button
              type="button"
              onClick={() => void copyText(shareLinkOf(share.displayCode), "Đã sao chép liên kết.")}
              className={copyClass}
            >
              <Link2 className="size-3.5" />
              Liên kết
            </button>
            <button
              type="button"
              onClick={onRevoke}
              className={cn(buttonClass, "border-po-danger/30 text-po-danger hover:bg-po-danger/10")}
            >
              <Trash2 className="size-3.5" />
              Thu hồi
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-po-text-muted">
        <span>Đã dùng {share.usedCount}{share.maxUses ? `/${share.maxUses}` : ""}</span>
        <span>Tạo lúc {formatDateTime(share.createdAt)}</span>
        {share.lastUsedAt ? <span>Dùng gần nhất {formatDateTime(share.lastUsedAt)}</span> : null}
        {share.note ? <span>Ghi chú: {share.note}</span> : null}
      </div>
    </div>
  )
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-po-border bg-po-surface-muted p-4">
      <p className="text-xs font-semibold text-po-text-muted">{label}</p>
      <p className="mt-1 text-lg font-extrabold text-po-text">{value}</p>
    </div>
  )
}
