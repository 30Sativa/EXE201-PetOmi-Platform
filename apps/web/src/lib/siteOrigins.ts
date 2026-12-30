/** The site answers at petomi.cloud and www.petomi.cloud, and a sign-in window may end up at the other one. */
export function siteOrigins(origin = window.location.origin): string[] {
  const twin = origin.includes("://www.") ? origin.replace("://www.", "://") : origin.replace("://", "://www.")
  return [origin, twin]
}
