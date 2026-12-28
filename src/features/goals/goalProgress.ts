import type { Goal, GoalStatus, Project, Task } from '@/types'
import { localIsoDate } from '@/features/habits/utils/dates'

// LIFE-GOALS-001: progress is always worked out from linked records, never typed in.

export const GOAL_STATUS_ORDER: GoalStatus[] = ['active', 'paused', 'done']
export const GOAL_STATUS_LABEL: Record<GoalStatus, string> = {
  active: 'Active',
  paused: 'Paused',
  done: 'Done',
}

export interface GoalProgress {
  done: number
  total: number
  /** Whole percent, or null when nothing is linked. 100 only when every item is done. */
  percent: number | null
}

/**
 * Done and total over the linked tasks and projects. Deleted records do not count, and neither do
 * archived projects: archiving puts work away, so it must not lower progress (FR-GOAL-04).
 */
export function goalProgress(goal: Goal, tasks: Task[], projects: Project[]): GoalProgress {
  const linkedTasks = tasks.filter((t) => goal.taskIds.includes(t.id))
  const linkedProjects = projects.filter(
    (p) => goal.projectIds.includes(p.id) && p.status !== 'archived'
  )
  const total = linkedTasks.length + linkedProjects.length
  const done =
    linkedTasks.filter((t) => t.status === 'done').length +
    linkedProjects.filter((p) => p.status === 'complete').length
  return { done, total, percent: total === 0 ? null : Math.floor((done / total) * 100) }
}

/** An active goal is late from the day after its target date. */
export function isGoalLate(goal: Goal, today = localIsoDate()): boolean {
  return goal.status === 'active' && goal.targetDate !== null && goal.targetDate < today
}

/** Soonest target date first; goals without a date last, then by title. */
export function sortGoals(goals: Goal[]): Goal[] {
  return [...goals].sort(
    (a, b) =>
      (a.targetDate ?? '9999').localeCompare(b.targetDate ?? '9999') ||
      a.title.localeCompare(b.title)
  )
}

/** "Mar 31, 2027" for a YYYY-MM-DD day, read as a local date so it never shifts by a day. */
export function formatDay(day: string): string {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}
