import { act, render, screen } from "@testing-library/react"
import { RouterProvider } from "react-router-dom"
import { expect, it, vi } from "vitest"

import router from "@/routes"

it("opens a page at its beginning, wherever the page before was scrolled to", async () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
  await router.navigate("/khong-co-trang-nay")
  render(<RouterProvider router={router} />)
  await screen.findByRole("heading")
  scrollTo.mockClear()

  await act(() => router.navigate("/cung-khong-co-trang-nay"))

  expect(scrollTo).toHaveBeenCalledWith(0, 0)
})
