import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Check, Clipboard, Link2, ShieldCheck } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { copyText, shareLinkOf, shareModeLabel } from "@/components/dashboard/owner/sharing/healthShare"
import { TextAreaField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { getErrorMessage } from "@/lib/apiError"
import { formatDateTime, toDateTimeInputValue } from "@/lib/format"
import { SHARE_SCOPES, shareScopeLabel } from "@/lib/petDisplay"
import { queryKeys } from "@/lib/queryKeys"
import { cn } from "@/lib/utils"
import { createPetHealthShareApi } from "@/services/pet-health-share.service"
import type { CreatePetHealthShareRequest, PetHealthShareResponse, PetHealthShareScope } from "@/types"

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE
/** The API allows 7 days; a little less, because its clock may be behind. */
const LONGEST = 7 * DAY - 10 * MINUTE

const EXPIRY_CHOICES = [
  { value: "one-time", label: "Dùng một lần" },
  { value: "24h", label: "24 giờ" },
  { value: "7d", label: "7 ngày" },
  { value: "custom", label: "Tùy chọn" },
]

const fromNow = (milliseconds: number) => new Date(Date.now() + milliseconds)

interface ShareHealthProfileModalProps {
  petId: string
  petName: string
  onClose: () => void
}

export default function ShareHealthProfileModal({ petId, petName, onClose }: ShareHealthProfileModalProps) {
  const queryClient = useQueryClient()
  const [scope, setScope] = useState<PetHealthShareScope>("ClinicVisit")
  const [expiry, setExpiry] = useState("24h")
  const [customExpiry, setCustomExpiry] = useState(() => toDateTimeInputValue(fromNow(DAY)))
  const [clinicId, setClinicId] = useState("")
  const [note, setNote] = useState("")

  const create = useMutation({
    mutationFn: (request: CreatePetHealthShareRequest) => createPetHealthShareApi(petId, request),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pet(petId).healthShares })
      toast.success("Đã tạo mã chia sẻ sức khỏe.")
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const isCustomMissing = expiry === "custom" && !customExpiry

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (isCustomMissing) return

    const expiresAt = expiry === "custom" ? new Date(customExpiry) : fromNow(expiry === "7d" ? LONGEST : DAY)
    create.mutate({
      scope,
      accessMode: expiry === "one-time" ? "OneTime" : "Temporary",
      expiresAt: expiresAt.toISOString(),
      clinicId: clinicId.trim() || undefined,
      note: note.trim() || undefined,
    })
  }

  return (
    <Modal
      title={`Chia sẻ hồ sơ sức khỏe của ${petName}`}
      description="Tạo mã ngắn để nhân viên phòng khám xem đúng thông tin sức khỏe cần thiết."
      onClose={onClose}
      isBusy={create.isPending}
      className="w-[min(760px,100%)]"
    >
      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <fieldset disabled={create.isPending} className="grid gap-2">
            <legend className="mb-2 text-sm font-semibold text-po-text">Phạm vi chia sẻ</legend>
            {SHARE_SCOPES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                aria-pressed={scope === choice.value}
                onClick={() => setScope(choice.value)}
                className={cn(
                  "flex items-start gap-3 rounded-2xl border p-3 text-left transition",
                  scope === choice.value
                    ? "border-po-primary bg-po-primary/10"
                    : "border-po-border bg-white hover:border-po-border-strong",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                    scope === choice.value ? "border-po-primary bg-po-primary text-white" : "border-po-border",
                  )}
                >
                  {scope === choice.value ? <Check className="size-3" /> : null}
                </span>
                <span>
                  <span className="block text-sm font-bold text-po-text">{choice.label}</span>
                  <span className="mt-0.5 block text-xs text-po-text-muted">{choice.description}</span>
                </span>
              </button>
            ))}
          </fieldset>
          <ChoiceField
            label="Thời hạn"
            isWide
            choices={EXPIRY_CHOICES}
            value={expiry}
            onChange={setExpiry}
            disabled={create.isPending}
          />
          {expiry === "custom" ? (
            <TextField
              label="Hết hạn lúc"
              type="datetime-local"
              required
              min={toDateTimeInputValue(fromNow(5 * MINUTE))}
              max={toDateTimeInputValue(fromNow(LONGEST))}
              value={customExpiry}
              onChange={(event) => setCustomExpiry(event.target.value)}
              disabled={create.isPending}
            />
          ) : null}
          <TextField
            label="Giới hạn phòng khám"
            value={clinicId}
            onChange={(event) => setClinicId(event.target.value)}
            placeholder="ID phòng khám (nếu có)"
            disabled={create.isPending}
          />
          <TextAreaField
            label="Ghi chú"
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Thông tin thêm cho lần chia sẻ này (nếu có)"
            disabled={create.isPending}
          />
          <FormActions
            submitLabel="Tạo mã"
            busyLabel="Đang tạo..."
            isBusy={create.isPending}
            isIncomplete={isCustomMissing}
            onCancel={onClose}
          />
        </form>

        <aside className="rounded-2xl border border-po-border bg-po-surface-muted p-4">
          {create.data ? <CreatedShare share={create.data} /> : <NothingYet />}
        </aside>
      </div>
    </Modal>
  )
}

function CreatedShare({ share }: { share: PetHealthShareResponse }) {
  const link = shareLinkOf(share.displayCode)

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl border border-po-border bg-white p-3">
        <QRCodeSVG value={link} size={224} level="M" includeMargin className="h-auto w-full" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase text-po-text-muted">Mã chia sẻ sức khỏe</p>
        <p className="mt-2 break-all rounded-xl border border-po-border bg-white px-4 py-3 text-center text-2xl font-extrabold tracking-wide text-po-text">
          {share.displayCode}
        </p>
      </div>
      <div className="grid gap-2">
        <button
          type="button"
          onClick={() => void copyText(share.displayCode, "Đã sao chép mã.")}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-po-primary px-4 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
        >
          <Clipboard className="size-4" />
          Sao chép mã
        </button>
        <button
          type="button"
          onClick={() => void copyText(link, "Đã sao chép liên kết.")}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-po-border bg-white px-4 text-sm font-semibold text-po-text-muted transition hover:bg-white/80 hover:text-po-text"
        >
          <Link2 className="size-4" />
          Sao chép liên kết
        </button>
      </div>
      <div className="grid gap-1 text-xs text-po-text-muted">
        <p>Phạm vi: {shareScopeLabel(share.scope)}</p>
        <p>Loại mã: {shareModeLabel(share.accessMode)}</p>
        <p>Hết hạn: {formatDateTime(share.expiresAt)}</p>
      </div>
    </div>
  )
}

function NothingYet() {
  return (
    <div className="grid h-full min-h-56 place-items-center text-center">
      <div>
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-po-primary">
          <ShieldCheck className="size-6" />
        </div>
        <p className="mt-3 text-sm font-bold text-po-text">Mã của bạn sẽ hiển thị ở đây</p>
        <p className="mt-1 text-xs text-po-text-muted">Tạo mã, sau đó đưa mã QR hoặc liên kết cho phòng khám.</p>
      </div>
    </div>
  )
}
