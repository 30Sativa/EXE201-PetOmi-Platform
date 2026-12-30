import { Search } from "lucide-react"

import { LoadingSpinner } from "@/components/ui/LoadingStates"

interface CodeSearchProps {
  label: string
  placeholder: string
  code: string
  onCodeChange: (code: string) => void
  /** Gets the code as the API stores it, in capitals. */
  onSearch: (code: string) => void
  submitLabel: string
  isBusy: boolean
}

export default function CodeSearch({ label, placeholder, code, onCodeChange, onSearch, submitLabel, isBusy }: CodeSearchProps) {
  return (
    <form
      className="grid gap-2 sm:grid-cols-[1fr_auto]"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch(code.trim().toUpperCase())
      }}
    >
      <input
        aria-label={label}
        value={code}
        onChange={(event) => onCodeChange(event.target.value)}
        placeholder={placeholder}
        maxLength={20}
        autoComplete="off"
        spellCheck={false}
        disabled={isBusy}
        className="h-11 rounded-xl border border-po-border bg-white px-4 text-sm font-semibold uppercase tracking-wide text-po-text placeholder:normal-case placeholder:tracking-normal placeholder:text-po-text-subtle focus:border-po-primary focus:outline-none focus:ring-2 focus:ring-po-primary/20 disabled:opacity-60"
      />
      <button
        type="submit"
        disabled={!code.trim() || isBusy}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-po-primary px-5 text-sm font-semibold text-white transition hover:bg-po-primary-hover disabled:opacity-60"
      >
        {isBusy ? <LoadingSpinner size="sm" /> : <Search className="size-4" />}
        {submitLabel}
      </button>
    </form>
  )
}
