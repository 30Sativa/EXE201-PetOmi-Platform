import { TriangleAlert } from "lucide-react"

import EmptyState from "@/components/ui/EmptyState"
import { getErrorMessage } from "@/lib/apiError"

interface ErrorStateProps {
  title?: string
  error?: unknown
  onRetry: () => void
}

/** For something that could not be loaded. "There is nothing here" would be wrong then. */
export default function ErrorState({ title = "Chưa tải được dữ liệu", error, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title={title}
      description={getErrorMessage(error, "Vui lòng kiểm tra kết nối và thử lại.")}
      action={
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-10 items-center rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover"
        >
          Thử lại
        </button>
      }
    />
  )
}
