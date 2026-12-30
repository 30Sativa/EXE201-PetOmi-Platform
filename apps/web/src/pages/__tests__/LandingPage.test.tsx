import { screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Route, Routes } from "react-router-dom"
import { beforeEach, describe, expect, it, vi } from "vitest"

import BlogListPage from "@/pages/BlogListPage"
import LandingPage from "@/pages/LandingPage"
import { renderPage } from "@/test/renderPage"

const scrolledTo: string[] = []

vi.mock("lenis", () => ({
  default: class {
    raf() {}
    destroy() {}
    scrollTo(section: HTMLElement) {
      scrolledTo.push(section.id)
    }
  },
}))

const prefersReducedMotion = (matches: boolean) =>
  vi.stubGlobal("matchMedia", () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }))

const renderAt = (path: string) =>
  renderPage(
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/blog" element={<BlogListPage />} />
    </Routes>,
    path,
  )

const clickInMenu = (name: string) =>
  userEvent.click(within(screen.getByRole("navigation", { name: "Menu chính" })).getByRole("link", { name }))

beforeEach(() => {
  scrolledTo.length = 0
  prefersReducedMotion(false)
  vi.stubGlobal("IntersectionObserver", class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  Element.prototype.scrollIntoView = function () {
    scrolledTo.push(`native ${this.id}`)
  }
})

describe("LandingPage", () => {
  it("opens a section from another page", async () => {
    renderAt("/blog")

    await clickInMenu("Câu hỏi")

    expect(await screen.findByText("Rõ ràng trước khi bắt đầu.")).toBeInTheDocument()
    await waitFor(() => expect(scrolledTo).toEqual(["faq"]))
  })

  it("scrolls to a section each time its link is clicked", async () => {
    renderAt("/")

    await clickInMenu("Đặt lịch")
    await clickInMenu("Đặt lịch")

    expect(scrolledTo).toEqual(["booking", "booking"])
  })

  it("jumps to the section for people who want less motion", async () => {
    prefersReducedMotion(true)

    renderAt("/#veterinary")

    await waitFor(() => expect(scrolledTo).toEqual(["native veterinary"]))
  })

  it("has no leftovers of the draft", () => {
    renderAt("/")

    expect(screen.queryByText("Pain point section")).not.toBeInTheDocument()
  })
})
