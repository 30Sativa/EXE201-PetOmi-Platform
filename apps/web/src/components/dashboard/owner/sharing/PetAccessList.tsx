import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Trash2 } from "lucide-react"
import { toast } from "sonner"

import Avatar from "@/components/ui/Avatar"
import ConfirmDialog from "@/components/ui/ConfirmDialog"
import StatusBadge from "@/components/ui/StatusBadge"
import { getErrorMessage } from "@/lib/apiError"
import { formatDate } from "@/lib/format"
import { accessRoleLabel } from "@/lib/petDisplay"
import { queryKeys } from "@/lib/queryKeys"
import { revokePetAccessApi } from "@/services/pets.service"
import type { PetUserAccessResponse } from "@/types"

interface PetAccessListProps {
  petId: string
  accessList: PetUserAccessResponse[]
}

/** The people a pet is shared with. An expired access can be revoked too: only then can the person be invited again. */
export default function PetAccessList({ petId, accessList }: PetAccessListProps) {
  const queryClient = useQueryClient()
  const [revoking, setRevoking] = useState<PetUserAccessResponse | null>(null)

  const revoke = useMutation({
    mutationFn: (accessId: string) => revokePetAccessApi(petId, accessId),
    onSuccess: () => {
      setRevoking(null)
      toast.success("Đã thu hồi quyền truy cập.")
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.pet(petId).access }),
  })

  return (
    <div className="grid gap-3">
      {accessList.map((access) => (
        <div
          key={access.petUserAccessId}
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-po-border bg-white px-4 py-3"
        >
          <div className="flex min-w-0 items-center gap-3">
            <Avatar fallback={access.userId.slice(0, 2).toUpperCase()} size="sm" alt={access.userId} />
            <div className="min-w-0">
              <p className="break-all font-bold text-po-text">{access.userId}</p>
              <div className="flex flex-wrap items-center gap-2 text-xs text-po-text-muted">
                <StatusBadge
                  variant={access.accessRole === "Editor" ? "warning" : "info"}
                  label={accessRoleLabel(access.accessRole)}
                />
                <StatusBadge
                  variant={access.isExpired ? "danger" : "success"}
                  label={access.isExpired ? "Đã hết hạn" : "Hoạt động"}
                />
                <span>{access.expiresAt ? `Hết hạn: ${formatDate(access.expiresAt)}` : "Không hết hạn"}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRevoking(access)}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-po-danger/30 px-3 text-xs font-semibold text-po-danger transition hover:bg-po-danger/10"
          >
            <Trash2 className="size-3" />
            Thu hồi
          </button>
        </div>
      ))}

      {revoking ? (
        <ConfirmDialog
          isOpen
          onClose={() => setRevoking(null)}
          onConfirm={() => revoke.mutate(revoking.petUserAccessId)}
          title="Thu hồi quyền truy cập?"
          description="Người dùng sẽ không còn có thể truy cập vào hồ sơ của thú cưng này."
          confirmLabel="Thu hồi"
          variant="danger"
          isLoading={revoke.isPending}
        />
      ) : null}
    </div>
  )
}
