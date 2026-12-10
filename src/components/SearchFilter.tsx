import { Search, X } from 'lucide-react'

interface SearchFilterProps {
  value: string
  onChange: (value: string) => void
  /** Accessible name, e.g. "Search tasks". */
  label: string
}

/** A compact search box for database toolbars (LIFE-VIEWS-001), matching FilterSelect. */
export default function SearchFilter({ value, onChange, label }: SearchFilterProps) {
  return (
    <span
      className={`relative inline-flex h-8 items-center rounded border text-[13px] transition-colors ${
        value ? 'border-accent/40 bg-mist' : 'border-line bg-card'
      }`}
    >
      <Search
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute left-2 text-muted"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder="Search"
        maxLength={200}
        className="h-full w-32 bg-transparent pl-7 pr-7 text-ink outline-none placeholder:text-muted sm:w-40 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-0.5 flex h-7 w-7 items-center justify-center rounded text-muted hover:text-ink"
        >
          <X size={13} aria-hidden="true" />
        </button>
      )}
    </span>
  )
}
