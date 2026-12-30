/** A short name for an account without a name, that is the same on every page. */
export const customerCode = (userId: string) => `KH-${userId.replace(/-/g, "").slice(0, 6).toUpperCase()}`

export const customerName = (fullName: string | null | undefined, userId: string) =>
  fullName?.trim() || customerCode(userId)

/** Up to two letters for the picture of an account. */
export const initialsOf = (name: string) =>
  name
    .split(/[\s.@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("")
