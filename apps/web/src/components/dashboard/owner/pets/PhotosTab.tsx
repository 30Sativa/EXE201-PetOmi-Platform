import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Camera, Plus } from "lucide-react"
import { toast } from "sonner"

import DashboardSection from "@/components/dashboard/DashboardSection"
import PhotoModal from "@/components/dashboard/owner/pets/PhotoModal"
import SmallButton from "@/components/dashboard/owner/SmallButton"
import WhenLoaded from "@/components/dashboard/owner/WhenLoaded"
import EmptyState from "@/components/ui/EmptyState"
import { usePetPhotos, useRefreshPet } from "@/hooks/usePets"
import { getErrorMessage } from "@/lib/apiError"
import { setPetAvatarApi } from "@/services/pets.service"

export default function PhotosTab({ petId }: { petId: string }) {
  const photos = usePetPhotos(petId)
  const refreshPet = useRefreshPet()
  const [isAdding, setIsAdding] = useState(false)

  const setAvatar = useMutation({
    mutationFn: (photoId: string) => setPetAvatarApi(petId, { photoId }),
    onSuccess: () => toast.success("Đặt ảnh đại diện thành công!"),
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => refreshPet(petId),
  })

  return (
    <DashboardSection
      title="Thư viện ảnh"
      action={
        <div className="flex items-center gap-2">
          {photos.data ? (
            <span className="text-xs font-semibold text-po-text-muted">{photos.data.length} ảnh</span>
          ) : null}
          <SmallButton icon={Plus} onClick={() => setIsAdding(true)}>Thêm ảnh</SmallButton>
        </div>
      }
    >
      <WhenLoaded query={photos}>
        {(all) =>
          all.length === 0 ? (
            <EmptyState
              icon={Camera}
              title="Chưa có ảnh nào"
              description="Thêm ảnh để lưu giữ khoảnh khắc của thú cưng."
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {all.map((photo) => (
                <div key={photo.photoId} className="group relative overflow-hidden rounded-2xl border border-po-border">
                  <img src={photo.imageUrl} alt={photo.caption || "Ảnh thú cưng"} className="h-48 w-full object-cover" />
                  {photo.caption ? (
                    <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3 text-xs font-medium text-white">
                      {photo.caption}
                    </p>
                  ) : null}
                  {photo.isAvatar ? (
                    <span className="absolute left-2 top-2 rounded-full bg-po-primary px-2 py-0.5 text-xs font-semibold text-white">
                      Ảnh đại diện
                    </span>
                  ) : (
                    <button
                      onClick={() => setAvatar.mutate(photo.photoId)}
                      disabled={setAvatar.isPending}
                      title="Đặt làm ảnh đại diện"
                      aria-label="Đặt làm ảnh đại diện"
                      className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-po-primary opacity-0 shadow transition hover:bg-white hover:text-po-primary-hover focus-visible:opacity-100 disabled:opacity-50 group-hover:opacity-100"
                    >
                      <Camera className="size-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
        }
      </WhenLoaded>

      {isAdding ? <PhotoModal petId={petId} onClose={() => setIsAdding(false)} /> : null}
    </DashboardSection>
  )
}
