import type { createBrowserRouter } from "react-router-dom"

const RELOADED_AT_KEY = "petomi-reloaded-at"

/** The prerendered page stays visible until its code has arrived. React would clear it right away. */
export function whenFirstPageIsLoaded(router: ReturnType<typeof createBrowserRouter>): Promise<void> {
  if (router.state.initialized) return Promise.resolve()

  return new Promise((resolve) => {
    const unsubscribe = router.subscribe(({ initialized }) => {
      if (!initialized) return

      unsubscribe()
      resolve()
    })
  })
}

/** Crawlers that run no scripts read these tags of index.html. The component `Seo` adds the ones of the page. */
export function removeFallbackMetadata() {
  const selector = 'meta[name="description"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], meta[name^="twitter:"]'
  document.head.querySelectorAll(selector).forEach((tag) => tag.remove())
}

/** A deployment removes the files of the version that is still open here; reloading gets the new ones. */
export function reloadWhenOutdated() {
  window.addEventListener("vite:preloadError", () => {
    const lastReload = Number(sessionStorage.getItem(RELOADED_AT_KEY) ?? 0)
    if (Date.now() - lastReload < 60_000) return

    sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()))
    window.location.reload()
  })
}
