import { afterEach, describe, expect, it, vi } from "vitest"

import { reloadWhenOutdated, removeFallbackMetadata, whenFirstPageIsLoaded } from "@/lib/startup"

describe("removeFallbackMetadata", () => {
  it("removes the tags that every page brings itself, and nothing else", () => {
    document.head.innerHTML = `
      <title>PetOmi</title>
      <meta name="viewport" content="width=device-width" />
      <meta name="description" content="fallback" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href="https://www.petomi.cloud/" />
      <link rel="icon" href="/logo.jpg" />
      <meta property="og:title" content="fallback" />
      <meta name="twitter:card" content="summary" />`

    removeFallbackMetadata()

    expect([...document.head.children].map((tag) => tag.outerHTML)).toEqual([
      "<title>PetOmi</title>",
      '<meta name="viewport" content="width=device-width">',
      '<link rel="icon" href="/logo.jpg">',
    ])
  })
})

describe("reloadWhenOutdated", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    sessionStorage.clear()
  })

  it("reloads when a file of the page is gone, but not again and again", () => {
    const reload = vi.fn()
    vi.stubGlobal("location", { ...window.location, reload })
    reloadWhenOutdated()

    window.dispatchEvent(new Event("vite:preloadError"))
    window.dispatchEvent(new Event("vite:preloadError"))

    expect(reload).toHaveBeenCalledTimes(1)
  })
})

describe("whenFirstPageIsLoaded", () => {
  it("waits for the code of the first page", async () => {
    let notify!: (state: { initialized: boolean }) => void
    const unsubscribe = vi.fn()
    const router = {
      state: { initialized: false },
      subscribe: (listener: typeof notify) => {
        notify = listener
        return unsubscribe
      },
    }
    const loaded = vi.fn()
    const waiting = whenFirstPageIsLoaded(router as never).then(loaded)

    notify({ initialized: false })
    await Promise.resolve()
    expect(loaded).not.toHaveBeenCalled()

    notify({ initialized: true })
    await waiting
    expect(unsubscribe).toHaveBeenCalled()
  })
})
