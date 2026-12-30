import type { ReactNode } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import { MemoryRouter } from "react-router-dom"
import { Toaster } from "sonner"

/** Renders a page the way the app does: with queries, routing and visible toasts. Failed queries are not repeated. */
export function renderPage(page: ReactNode, path = "/") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
        <Toaster />
      </QueryClientProvider>,
    ),
  }
}

/** What the API sends for one page of a list. */
export function pageOf<T>(items: T[], meta: { pageNumber?: number; pageSize?: number; totalRecords?: number } = {}) {
  const { pageNumber = 1, pageSize = 10, totalRecords = items.length } = meta
  const totalPages = Math.ceil(totalRecords / pageSize)

  return {
    items,
    meta: { pageNumber, pageSize, totalRecords, totalPages, hasNext: pageNumber < totalPages, hasPrevious: pageNumber > 1 },
  }
}
