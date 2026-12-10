import type { ApplicationStatus } from '@/types'
import { STATUS_LABELS } from '../data/jobCategories'

const STATUS_OPTIONS: Array<{ value: ApplicationStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({
    value: value as ApplicationStatus,
    label,
  })),
]

interface JobFiltersProps {
  statusFilter: ApplicationStatus | 'all'
  onStatusChange: (s: ApplicationStatus | 'all') => void
}

export default function JobFilters({ statusFilter, onStatusChange }: JobFiltersProps) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium text-text-muted">
        Status
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={statusFilter === opt.value}
            onClick={() => onStatusChange(opt.value)}
            className={`rounded px-2.5 py-1 text-[13px] transition-colors ${
              statusFilter === opt.value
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
