import { ChevronDown } from 'lucide-react'

interface FilterSelectProps<T extends string> {
  label: string
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (value: T) => void
}

/** Compact "Status: All ▾" filter used in database toolbars. Native select for full keyboard support. */
export default function FilterSelect<T extends string>({ label, value, options, onChange }: FilterSelectProps<T>) {
  const active = value !== options[0]?.value
  return (
    <label
      className={`relative inline-flex h-8 items-center rounded border text-[13px] transition-colors ${
        active ? 'border-accent/40 bg-mist text-accent' : 'border-line bg-card text-sec hover:bg-hover'
      }`}
    >
      <span className="pl-2.5">{label}:</span>
      <select
        value={value}
        aria-label={label}
        onChange={(e) => onChange(e.target.value as T)}
        className="h-full cursor-pointer appearance-none bg-transparent pl-1 pr-7 font-medium outline-none"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute right-2" />
    </label>
  )
}
