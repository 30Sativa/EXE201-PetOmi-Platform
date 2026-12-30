// Auth page modes
export type AuthMode = "login" | "register"

// Pagination
export interface PaginationMeta {
  pageNumber: number
  pageSize: number
  totalRecords: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface PagedData<T> {
  items: T[]
  meta: PaginationMeta
}
