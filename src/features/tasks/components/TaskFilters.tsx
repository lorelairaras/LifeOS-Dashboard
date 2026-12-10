import type { TaskStatus, TaskPriority } from '@/types'
import FilterSelect from '@/components/FilterSelect'
import { taskStatusOrder, taskStatusLabel, taskPriorityLabel } from '@/features/tasks/taskMeta'

const STATUS_OPTIONS: Array<{ value: TaskStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  ...taskStatusOrder.map((s) => ({ value: s, label: taskStatusLabel[s] })),
]

const PRIORITY_OPTIONS: Array<{ value: TaskPriority | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  ...(['low', 'medium', 'high', 'urgent'] as const).map((p) => ({ value: p, label: taskPriorityLabel[p] })),
]

interface TaskFiltersProps {
  statusFilter: TaskStatus | 'all'
  priorityFilter: TaskPriority | 'all'
  onStatusChange: (s: TaskStatus | 'all') => void
  onPriorityChange: (p: TaskPriority | 'all') => void
  /** Board view groups by status, so it hides the status filter. */
  showStatus?: boolean
}

export default function TaskFilters({
  statusFilter,
  priorityFilter,
  onStatusChange,
  onPriorityChange,
  showStatus = true,
}: TaskFiltersProps) {
  return (
    <>
      {showStatus && (
        <FilterSelect label="Status" value={statusFilter} options={STATUS_OPTIONS} onChange={onStatusChange} />
      )}
      <FilterSelect label="Priority" value={priorityFilter} options={PRIORITY_OPTIONS} onChange={onPriorityChange} />
    </>
  )
}
