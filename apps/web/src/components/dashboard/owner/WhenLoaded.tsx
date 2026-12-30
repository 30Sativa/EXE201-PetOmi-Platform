import type { ReactNode } from "react"

import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"

interface WhenLoadedProps<T> {
  query: { data?: T; error: unknown; isError: boolean; refetch: () => unknown }
  children: (data: T) => ReactNode
}

/** Shows the data; until there is any, that it is loading or why it could not be loaded. */
export default function WhenLoaded<T>({ query, children }: WhenLoadedProps<T>) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  return (
    <div className="flex justify-center py-12">
      <LoadingSpinner />
    </div>
  )
}
