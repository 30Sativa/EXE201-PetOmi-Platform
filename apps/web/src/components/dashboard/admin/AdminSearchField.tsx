import { Search } from "lucide-react"

interface AdminSearchFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
}

export default function AdminSearchField({ value, onChange, placeholder }: AdminSearchFieldProps) {
  return (
    <div className="relative min-w-[220px] flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-po-text-muted" />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-2xl bg-white pl-10 pr-4 text-sm text-po-text ring-1 ring-po-border/80 transition placeholder:text-po-text-muted/70 focus:outline-none focus:ring-2 focus:ring-po-primary/40"
      />
    </div>
  )
}
