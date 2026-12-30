import { useEffect, useId, useRef, useState } from "react"
import { Check, ChevronDown, Search } from "lucide-react"

import { breedsOf } from "@/components/dashboard/owner/pets/breeds"
import { cn } from "@/lib/utils"

interface BreedFieldProps {
  species: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function BreedField({ species, value, onChange, disabled }: BreedFieldProps) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState("")
  const wrapperRef = useRef<HTMLDivElement>(null)

  const breeds = breedsOf(species)
  const wanted = search.trim().toLocaleLowerCase("vi-VN")
  const matches = breeds.filter((breed) => breed.label.toLocaleLowerCase("vi-VN").includes(wanted))

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false)
    }

    document.addEventListener("mousedown", closeOnOutsideClick)
    return () => document.removeEventListener("mousedown", closeOnOutsideClick)
  }, [])

  const choose = (breed: string) => {
    onChange(breed)
    setIsOpen(false)
    setSearch("")
  }

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-po-text">Giống</label>
      <div ref={wrapperRef} className="relative">
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-full items-center justify-between gap-3 rounded-2xl border border-po-border bg-white px-3 text-left text-sm font-medium text-po-text transition focus:border-po-primary focus:outline-none focus:ring-2 focus:ring-po-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="truncate">{breeds.find((breed) => breed.value === value)?.label ?? "Chọn giống"}</span>
          <ChevronDown className={cn("size-4 shrink-0 text-po-text-muted transition-transform", isOpen && "rotate-180")} />
        </button>

        {isOpen ? (
          <div
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-po-border bg-white p-1 shadow-xl shadow-black/10"
            onKeyDown={(event) => {
              if (event.key !== "Escape") return
              // Closes this list only, not the dialog around it.
              event.stopPropagation()
              setIsOpen(false)
            }}
          >
            <div className="border-b border-po-border p-2">
              <div className="flex items-center gap-2 rounded-lg border border-transparent bg-po-surface-muted px-3 transition focus-within:border-po-primary/50 focus-within:ring-2 focus-within:ring-po-primary/20">
                <Search className="size-4 shrink-0 text-po-text-muted" />
                <input
                  type="search"
                  autoFocus
                  aria-label="Tìm giống"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm giống..."
                  className="h-9 min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-sm text-po-text outline-none focus:ring-0 placeholder:text-po-text-subtle"
                />
              </div>
            </div>
            <div role="listbox" aria-labelledby={id} className="max-h-52 overflow-y-auto py-1">
              {matches.map((breed) => {
                const isSelected = breed.value === value
                return (
                  <button
                    key={breed.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => choose(breed.value)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition",
                      isSelected ? "bg-po-primary/10 font-semibold text-po-primary" : "text-po-text hover:bg-po-surface-muted",
                    )}
                  >
                    <span className="min-w-0 truncate">{breed.label}</span>
                    {isSelected ? <Check className="size-4 shrink-0" /> : null}
                  </button>
                )
              })}
              {matches.length === 0 ? (
                <p className="px-3 py-4 text-center text-sm text-po-text-muted">Không tìm thấy giống phù hợp.</p>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
