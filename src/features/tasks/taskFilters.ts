import type { TaskCategory, TaskPriority } from '@/types'
import type { FilterSpec } from '@/lib/savedViews'
import { taskStatusOrder } from '@/features/tasks/taskMeta'

export const TASK_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent']
export const TASK_CATEGORIES: TaskCategory[] = ['general', 'work', 'project', 'personal', 'career']

/** The Tasks filters and their allowed values (LIFE-VIEWS-001). Stable: defined once. */
export const TASK_FILTERS: FilterSpec = {
  q: { initial: '', allowed: null },
  status: { initial: 'all', allowed: ['all', ...taskStatusOrder] },
  priority: { initial: 'all', allowed: ['all', ...TASK_PRIORITIES] },
  category: { initial: 'all', allowed: ['all', ...TASK_CATEGORIES] },
}
