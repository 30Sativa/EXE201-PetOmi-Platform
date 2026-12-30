/** Where to continue after a detour; only paths of this app, because the value comes from the address bar. */
export function safeNextPath(next: string | null, fallback: string): string {
  return next && /^\/(?![/\\])/.test(next) ? next : fallback
}
