import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import FormActions from "@/components/dashboard/owner/FormActions"
import { TextField } from "@/components/ui/fields"
import ImageUploadField from "@/components/ui/ImageUploadField"
import Modal from "@/components/ui/Modal"
import { useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { startOfDay } from "@/lib/dayInput"
import { todayDateInput } from "@/lib/format"
import { createPetPhotoApi } from "@/services/pets.service"
import type { CreatePetPhotoRequest } from "@/types"

interface PhotoModalProps {
  petId: string
  onClose: () => void
}

export default function PhotoModal({ petId, onClose }: PhotoModalProps) {
  const refreshPet = useRefreshPet()
  const [imageUrl, setImageUrl] = useState("")
  const [cloudinaryPublicId, setCloudinaryPublicId] = useState("")
  const [caption, setCaption] = useState("")
  const [takenOn, setTakenOn] = useState("")
  const [isAvatar, setIsAvatar] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDateTouched, setIsDateTouched] = useState(false)

  const save = useMutation({
    mutationFn: (request: CreatePetPhotoRequest) => createPetPhotoApi(petId, request),
    onSuccess: () => {
      refreshPet(petId)
      toast.success("Thêm ảnh thành công!")
      onClose()
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
  const isBusy = save.isPending || isUploading

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!imageUrl || !takenOn) return

    save.mutate({
      imageUrl,
      cloudinaryPublicId: cloudinaryPublicId || undefined,
      caption: caption.trim() || undefined,
      isAvatar,
      // Midnight here is still yesterday in UTC, so the API does not take today for a day in the future.
      takenAt: startOfDay(takenOn),
    })
  }

  return (
    <Modal
      title="Thêm ảnh"
      description="Chọn ảnh để thêm vào thư viện của thú cưng."
      onClose={onClose}
      isBusy={isBusy}
      className="w-[min(480px,100%)]"
    >
      <form onSubmit={handleSubmit} className="grid gap-4">
        <ImageUploadField
          label="Ảnh"
          value={imageUrl}
          onChange={(url) => {
            setImageUrl(url)
            if (!url) setCloudinaryPublicId("")
          }}
          onUploadComplete={({ publicId }) => setCloudinaryPublicId(publicId)}
          onUploadStateChange={setIsUploading}
          imageType="pet_photo"
          resourceId={petId}
          disabled={isBusy}
        />
        <TextField
          label="Mô tả"
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          placeholder="VD: Mochi ngày sinh nhật"
          disabled={isBusy}
        />
        <TextField
          label="Ngày chụp"
          type="date"
          required
          max={todayDateInput()}
          value={takenOn}
          onChange={(event) => setTakenOn(event.target.value)}
          onBlur={() => setIsDateTouched(true)}
          error={isDateTouched && !takenOn ? "Vui lòng chọn ngày chụp." : undefined}
          disabled={save.isPending}
        />
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={isAvatar}
            onChange={(event) => setIsAvatar(event.target.checked)}
            disabled={save.isPending}
            className="size-5 rounded accent-po-primary"
          />
          <span className="text-sm font-semibold text-po-text">Đặt làm ảnh đại diện</span>
        </label>
        <FormActions
          submitLabel="Thêm ảnh"
          busyLabel={isUploading ? "Đang tải ảnh lên..." : undefined}
          isBusy={isBusy}
          isIncomplete={!imageUrl || !takenOn}
          onCancel={onClose}
        />
      </form>
    </Modal>
  )
}
