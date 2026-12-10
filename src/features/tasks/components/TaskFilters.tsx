import type { TaskStatus } from '@/types'
import FilterSelect from '@/components/FilterSelect'
import SearchFilter from '@/components/SearchFilter'
import type { Filters } from '@/lib/savedViews'
import {
  TASK_CATEGORIES as CATEGORIES,
  TASK_PRIORITIES as PRIORITIES,
} from '@/features/tasks/taskFilters'
import { taskStatusOrder, taskStatusLabel, taskPriorityLabel } from '@/features/tasks/taskMeta'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  ...taskStatusOrder.map((s: TaskStatus) => ({ value: s, label: taskStatusLabel[s] })),
]
const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All' },
  ...PRIORITIES.map((p) => ({ value: p, label: taskPriorityLabel[p] })),
]
const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All' },
  ...CATEGORIES.map((c) => ({ value: c, label: c[0].toUpperCase() + c.slice(1) })),
]

interface TaskFiltersProps {
  filters: Filters
  onChange: (key: string, value: string) => void
  /** Board view groups by status, so it hides the status filter. */
  showStatus?: boolean
}

export default function TaskFilters({ filters, onChange, showStatus = true }: TaskFiltersProps) {
  return (
    <>
      <SearchFilter value={filters.q} onChange={(v) => onChange('q', v)} label="Search tasks" />
      {showStatus && (
        <FilterSelect
          label="Status"
          value={filters.status}
          options={STATUS_OPTIONS}
          onChange={(v) => onChange('status', v)}
        />
      )}
      <FilterSelect
        label="Priority"
        value={filters.priority}
        options={PRIORITY_OPTIONS}
        onChange={(v) => onChange('priority', v)}
      />
      <FilterSelect
        label="Category"
        value={filters.category}
        options={CATEGORY_OPTIONS}
        onChange={(v) => onChange('category', v)}
      />
    </>
  )
}
