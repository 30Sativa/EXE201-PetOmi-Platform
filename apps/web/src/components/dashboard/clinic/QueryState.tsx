import type { ReactNode } from "react"

import ErrorState from "@/components/ui/ErrorState"
import { LoadingSpinner } from "@/components/ui/LoadingStates"

interface QueryStateProps<T> {
  query: { data: T | undefined; isPending: boolean; error: unknown; refetch: () => void }
  errorTitle: string
  children: (data: T) => ReactNode
}

/** Shows the data of a query, or that it is loading, or that it failed. What was loaded once stays on the screen. */
export default function QueryState<T>({ query, errorTitle, children }: QueryStateProps<T>) {
  if (query.data !== undefined) return children(query.data)
  if (query.isPending) return <div className="grid place-items-center py-10"><LoadingSpinner /></div>
  return <ErrorState title={errorTitle} error={query.error} onRetry={query.refetch} />
}
