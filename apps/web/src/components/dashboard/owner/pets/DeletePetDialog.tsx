import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import ConfirmDialog from "@/components/ui/ConfirmDialog"
import { getErrorMessage } from "@/lib/apiError"
import { queryKeys } from "@/lib/queryKeys"
import { deletePetApi } from "@/services/pets.service"
import type { PetResponse } from "@/types"

interface DeletePetDialogProps {
  pet: PetResponse
  onDeleted: () => void
  onClose: () => void
}

export default function DeletePetDialog({ pet, onDeleted, onClose }: DeletePetDialogProps) {
  const queryClient = useQueryClient()

  const remove = useMutation({
    mutationFn: () => deletePetApi(pet.petId),
    onSuccess: () => {
      // Its own page may still be open; asking for the pet again would only give a 404.
      void queryClient.invalidateQueries({ queryKey: queryKeys.pet(pet.petId).all, refetchType: "none" })
      toast.success(`Đã xóa ${pet.name}.`)
      onDeleted()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.pets })
      void queryClient.invalidateQueries({ queryKey: queryKeys.reminders })
    },
  })

  return (
    <ConfirmDialog
      isOpen
      onClose={onClose}
      onConfirm={() => remove.mutate()}
      title={`Xóa ${pet.name}?`}
      description="Hồ sơ thú cưng sẽ bị xóa mềm và có thể khôi phục sau. Các lịch hẹn liên quan sẽ được giữ lại."
      confirmLabel="Xóa"
      variant="danger"
      isLoading={remove.isPending}
    />
  )
}
