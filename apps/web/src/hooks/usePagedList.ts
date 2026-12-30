import { useState } from "react"
import { keepPreviousData, useQuery, type QueryKey } from "@tanstack/react-query"

import type { PagedData } from "@/types"

interface PagedListOptions<Item, Filters extends object> {
  keyOf: (filters: object) => QueryKey
  load: (request: Filters & { page: number; pageSize: number }) => Promise<PagedData<Item>>
  filters: Filters
  initialPageSize?: number
}

/**
 * One page of a list that the API filters. Other filters or another page size start at the first page again, and
 * when the last item of the last page is gone, the page before it is shown.
 */
export function usePagedList<Item, Filters extends object>({
  keyOf,
  load,
  filters,
  initialPageSize = 10,
}: PagedListOptions<Item, Filters>) {
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [position, setPosition] = useState({ list: "", page: 1 })

  const list = JSON.stringify([filters, pageSize])
  const page = position.list === list ? position.page : 1
  const setPage = (nextPage: number) => setPosition({ list, page: nextPage })

  const request = { ...filters, page, pageSize }
  const { data, isPending, error, refetch, isPlaceholderData } = useQuery({
    queryKey: keyOf(request),
    queryFn: () => load(request),
    placeholderData: keepPreviousData,
  })

  const lastPage = Math.max(1, data?.meta.totalPages ?? 1)
  if (data && !isPlaceholderData && page > lastPage) setPage(lastPage)

  const items = data?.items ?? []

  return {
    items,
    meta: data?.meta,
    isPending: isPending || (isPlaceholderData && items.length === 0),
    error,
    retry: () => void refetch(),
    setPage,
    setPageSize,
  }
}

export type PagedList<Item> = Omit<ReturnType<typeof usePagedList<Item, object>>, "items"> & { items: Item[] }

/** How many items match the filters, for the numbers above a list. */
export function useTotalRecords<Item, Filters extends object>({
  keyOf,
  load,
  filters,
}: Omit<PagedListOptions<Item, Filters>, "initialPageSize">) {
  const request = { ...filters, page: 1, pageSize: 1 }

  return useQuery({
    queryKey: keyOf(request),
    queryFn: () => load(request),
    select: (page) => page.meta.totalRecords,
  }).data
}
