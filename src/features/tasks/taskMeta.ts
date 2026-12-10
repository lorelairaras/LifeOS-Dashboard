import type { TaskStatus, TaskPriority } from '@/types'

// Display metadata for tasks, shared by Home, table, board and card views.

export const taskStatusOrder: TaskStatus[] = ['todo', 'in_progress', 'blocked', 'done']

export const taskStatusLabel: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  blocked: 'Blocked',
  done: 'Done',
}

/** Tag colours (tinted fill + AA text) per status. */
export const taskStatusTone: Record<TaskStatus, string> = {
  todo: 'bg-hover text-sec',
  in_progress: 'bg-dusk/10 text-dusk',
  blocked: 'bg-bad/10 text-bad',
  done: 'bg-ok/10 text-ok',
}

export const taskPriorityLabel: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
}

export const taskPriorityTone: Record<TaskPriority, string> = {
  low: 'bg-hover text-muted',
  medium: 'bg-hover text-sec',
  high: 'bg-ochre/10 text-ochre',
  urgent: 'bg-rose/10 text-rose',
}
