import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"

import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"

interface QueryContentProps<Data> {
  query: UseQueryResult<Data>
  children: (data: Data) => ReactNode
}

/** The data of a query. Until it is there: a spinner, or why it could not be loaded. */
export default function QueryContent<Data>({ query, children }: QueryContentProps<Data>) {
  if (query.data !== undefined) return children(query.data)
  if (query.isPending) {
    return (
      <div className="grid place-items-center py-10">
        <LoadingSpinner />
      </div>
    )
  }

  return <ErrorState error={query.error} onRetry={query.refetch} />
}
