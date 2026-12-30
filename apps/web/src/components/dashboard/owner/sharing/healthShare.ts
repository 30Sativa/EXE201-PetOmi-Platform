import { toast } from "sonner"

import type { PetHealthShareResponse } from "@/types"

export const shareModeLabel = (mode: string) => (mode === "OneTime" ? "Dùng một lần" : "Có thời hạn")

export const isShareActive = (share: PetHealthShareResponse) =>
  !share.isExpired && !share.isRevoked && !share.hasReachedMaxUses

/** Opens the page where the clinic enters the code, with the code filled in. */
export const shareLinkOf = (code: string) =>
  `${window.location.origin}/dashboard/clinic/pet-intake?shareCode=${encodeURIComponent(code)}`

export async function copyText(text: string, successMessage: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(successMessage)
  } catch {
    // The browser may forbid it, and offers no clipboard at all without https.
    toast.error("Trình duyệt không cho phép sao chép. Vui lòng chọn và sao chép thủ công.")
  }
}
