import type { EntryType } from '@/types'

const TYPE_OPTIONS: Array<{ value: EntryType | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'income', label: 'Income' },
  { value: 'expense', label: 'Expense' },
]

function FilterPills<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium text-text-muted">
        {label}
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={value === opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded px-2.5 py-1 text-[13px] transition-colors ${
              value === opt.value
                ? 'bg-mist font-medium text-accent'
                : 'text-sec hover:bg-hover hover:text-ink'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

interface BudgetFiltersProps {
  typeFilter: EntryType | 'all'
  onTypeChange: (t: EntryType | 'all') => void
}

export default function BudgetFilters({ typeFilter, onTypeChange }: BudgetFiltersProps) {
  return (
    <div className="flex flex-wrap gap-6">
      <FilterPills
        label="Type"
        options={TYPE_OPTIONS}
        value={typeFilter}
        onChange={onTypeChange}
      />
    </div>
  )
}
