import type { PagedData } from "@/types"

/** One page of a list that was loaded as a whole. A page that no longer exists gives way to the last one. */
export function paginate<Item>(items: Item[], page: number, pageSize: number): PagedData<Item> {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const pageNumber = Math.min(page, totalPages)

  return {
    items: items.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
    meta: {
      pageNumber,
      pageSize,
      totalRecords: items.length,
      totalPages,
      hasNext: pageNumber < totalPages,
      hasPrevious: pageNumber > 1,
    },
  }
}
