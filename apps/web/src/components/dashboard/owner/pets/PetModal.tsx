import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import PetForm, { type PetFormValues } from "@/components/dashboard/owner/pets/PetForm"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import Modal from "@/components/ui/Modal"
import { usePetHealthProfile, useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { createPetApi, updatePetApi } from "@/services/pets.service"
import type { PetHealthProfileResponse, PetResponse } from "@/types"

interface PetModalProps {
  /** Leave it out to add a pet. */
  pet?: PetResponse
  onClose: () => void
}

/** On an update the API keeps whatever is null, so an emptied text is sent as "". Choices and dates cannot be emptied. */
const toRequest = (values: PetFormValues, isUpdate: boolean) => ({
  name: values.name,
  species: values.species,
  breed: isUpdate ? values.breed : values.breed || undefined,
  color: isUpdate ? values.color : values.color || undefined,
  gender: values.gender || undefined,
  isNeutered: values.isNeutered || undefined,
  dateOfBirth: values.dateOfBirth || undefined,
  isBirthDateEstimated: values.isBirthDateEstimated,
  avatarUrl: values.avatarUrl || undefined,
  avatarCloudinaryPublicId: values.avatarCloudinaryPublicId || undefined,
})

export default function PetModal({ pet, onClose }: PetModalProps) {
  const refreshPet = useRefreshPet()
  // Colour and neutering are asked for here, but kept in the health profile.
  const health = usePetHealthProfile(pet?.petId ?? "", Boolean(pet))

  const save = useMutation({
    mutationFn: (values: PetFormValues) =>
      pet ? updatePetApi(pet.petId, toRequest(values, true)) : createPetApi(toRequest(values, false)),
    onSuccess: (saved) => {
      refreshPet(saved.petId)
      toast.success(pet ? "Cập nhật thú cưng thành công!" : "Thêm thú cưng thành công!")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const form = (healthProfile?: PetHealthProfileResponse | null) => (
    <PetForm
      pet={pet}
      healthProfile={healthProfile}
      isSaving={save.isPending}
      onSubmit={(values) => save.mutate(values)}
      onCancel={onClose}
    />
  )

  return (
    <Modal
      title={pet ? "Chỉnh sửa thú cưng" : "Thêm thú cưng mới"}
      description={pet ? "Cập nhật thông tin cho thú cưng của bạn." : "Điền thông tin để tạo hồ sơ cho thú cưng."}
      onClose={onClose}
      isBusy={save.isPending}
      className="w-[min(540px,100%)]"
    >
      {pet ? <WhenLoaded query={health}>{form}</WhenLoaded> : form()}
    </Modal>
  )
}
