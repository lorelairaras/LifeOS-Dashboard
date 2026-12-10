import type { PromptCategory } from '@/types'
import { CATEGORY_LABELS } from '@/features/prompts/data/promptCategories'

const ALL_OPTIONS: Array<{ value: PromptCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  ...(Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
    value: value as PromptCategory,
    label,
  }))),
]

interface PromptFiltersProps {
  categoryFilter: PromptCategory | 'all'
  onCategoryChange: (c: PromptCategory | 'all') => void
}

export default function PromptFilters({
  categoryFilter,
  onCategoryChange,
}: PromptFiltersProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium text-text-muted">
        Category
      </legend>
      <div className="flex flex-wrap gap-1.5">
        {ALL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            aria-pressed={categoryFilter === opt.value}
            onClick={() => onCategoryChange(opt.value)}
            className={`rounded px-2.5 py-1 text-[13px] transition-colors ${
              categoryFilter === opt.value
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
