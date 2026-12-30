export interface IntakeCode {
  type: "health-share" | "pet-code"
  code: string
}

const normalize = (code: string) => code.trim().toUpperCase()

function searchParamsOf(text: string) {
  try {
    return new URL(text.trim()).searchParams
  } catch {
    // Not a link, but the code itself.
    return new URLSearchParams()
  }
}

/** Reads the QR code of a pet passport or of a health share: a link with the code in it, or the code alone. */
export function readIntakeCode(text: string): IntakeCode {
  const params = searchParamsOf(text)
  const shareCode = params.get("shareCode")
  if (shareCode) return { type: "health-share", code: normalize(shareCode) }

  const petCode = params.get("petCode")
  const code = normalize(petCode ?? text)
  return { type: petCode || code.startsWith("PO-") ? "pet-code" : "health-share", code }
}
