import { getErrorMessage } from "@/lib/apiError"

interface LoadOlderAppointmentsProps {
  query: {
    hasNextPage: boolean
    isFetchingNextPage: boolean
    isFetchNextPageError: boolean
    error: Error | null
    fetchNextPage: () => unknown
  }
}

/** Below a list of the owner's appointments, which are loaded page by page. */
export default function LoadOlderAppointments({ query }: LoadOlderAppointmentsProps) {
  if (!query.hasNextPage) return null

  return (
    <div className="mt-4 grid justify-items-center gap-2">
      {query.isFetchNextPageError ? (
        <p role="alert" className="text-xs font-semibold text-po-danger">{getErrorMessage(query.error)}</p>
      ) : null}
      <button
        type="button"
        onClick={() => void query.fetchNextPage()}
        disabled={query.isFetchingNextPage}
        className="inline-flex h-10 items-center rounded-full border border-po-border bg-white px-5 text-sm font-semibold text-po-text-muted transition hover:border-po-primary hover:text-po-primary disabled:opacity-60"
      >
        {query.isFetchingNextPage ? "Đang tải..." : "Tải thêm lịch hẹn cũ hơn"}
      </button>
    </div>
  )
}
