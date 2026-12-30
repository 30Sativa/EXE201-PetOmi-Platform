import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import ChoiceField from "@/components/dashboard/owner/ChoiceField"
import FormActions from "@/components/dashboard/owner/FormActions"
import { SelectField, TextField } from "@/components/ui/fields"
import Modal from "@/components/ui/Modal"
import { getErrorMessage } from "@/lib/apiError"
import { endOfDay } from "@/lib/dayInput"
import { todayDateInput } from "@/lib/format"
import { ACCESS_ROLES } from "@/lib/petDisplay"
import { queryKeys } from "@/lib/queryKeys"
import { sharePetAccessApi } from "@/services/pets.service"
import type { PetResponse } from "@/types"

interface InviteModalProps {
  /** The pets to choose from; the first one is chosen. */
  pets: PetResponse[]
  onClose: () => void
}

export default function InviteModal({ pets, onClose }: InviteModalProps) {
  const queryClient = useQueryClient()
  const [petId, setPetId] = useState(pets[0]?.petId ?? "")
  const [email, setEmail] = useState("")
  const [accessRole, setAccessRole] = useState("Viewer")
  const [lastDay, setLastDay] = useState("")

  const invite = useMutation({
    mutationFn: () =>
      sharePetAccessApi(petId, {
        userEmail: email.trim(),
        accessRole,
        expiresAt: lastDay ? endOfDay(lastDay) : undefined,
      }),
    onSuccess: () => {
      toast.success("Đã chia sẻ quyền truy cập.")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.pet(petId).access }),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (email.trim()) invite.mutate()
  }

  return (
    <Modal
      title="Mời người dùng"
      description={pets.length === 1 ? `Chia sẻ quyền truy cập hồ sơ của ${pets[0].name}.` : "Chia sẻ quyền truy cập với người khác."}
      onClose={onClose}
      isBusy={invite.isPending}
      className="w-[min(480px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        {pets.length > 1 ? (
          <SelectField
            label="Thú cưng"
            options={pets.map((pet) => ({ value: pet.petId, label: pet.name }))}
            value={petId}
            onValueChange={setPetId}
            disabled={invite.isPending}
          />
        ) : null}
        <TextField
          label="Email người được mời"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="VD: nguyenvana@gmail.com"
          disabled={invite.isPending}
        />
        <ChoiceField
          label="Quyền hạn"
          isWide
          choices={ACCESS_ROLES}
          value={accessRole}
          onChange={setAccessRole}
          disabled={invite.isPending}
        />
        <TextField
          label="Ngày hết hạn (tùy chọn)"
          type="date"
          min={todayDateInput()}
          value={lastDay}
          onChange={(event) => setLastDay(event.target.value)}
          hint={lastDay ? "Quyền truy cập còn hiệu lực đến hết ngày này." : undefined}
          disabled={invite.isPending}
        />
        <FormActions submitLabel="Mời chia sẻ" isBusy={invite.isPending} isIncomplete={!email.trim()} onCancel={onClose} />
      </form>
    </Modal>
  )
}
