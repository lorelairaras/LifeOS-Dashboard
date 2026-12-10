import type { JobApplication, Task, TaskPriority } from '@/types'

const PRIORITY_RANK: Record<TaskPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 }

const day = (iso: string | undefined) => (iso ? iso.slice(0, 10) : '')

export interface TodayPlan {
  /** Open tasks due before today, oldest first. */
  overdue: Task[]
  /** Open tasks due today, most important first. */
  dueToday: Task[]
  /** When nothing is due: the most important open tasks without a later date (up to 3). */
  suggested: Task[]
  /** Active applications to follow up on: overdue, or due in the next 7 days. */
  followUps: JobApplication[]
}

/** What deserves attention on `today` (a local YYYY-MM-DD date). */
export function buildTodayPlan(tasks: Task[], jobs: JobApplication[], today: string): TodayPlan {
  const open = tasks.filter((t) => t.status !== 'done')
  const byPriority = (a: Task, b: Task) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]

  const overdue = open
    .filter((t) => t.dueDate && day(t.dueDate) < today)
    .sort((a, b) => day(a.dueDate).localeCompare(day(b.dueDate)) || byPriority(a, b))
  const dueToday = open.filter((t) => day(t.dueDate) === today).sort(byPriority)
  const suggested =
    overdue.length + dueToday.length === 0
      ? open.filter((t) => !t.dueDate || day(t.dueDate) <= today).sort(byPriority).slice(0, 3)
      : []

  const weekAhead = shiftDay(today, 7)
  const followUps = jobs
    .filter((j) => j.followUpDate && day(j.followUpDate) <= weekAhead && j.status !== 'rejected' && j.status !== 'closed')
    .sort((a, b) => day(a.followUpDate).localeCompare(day(b.followUpDate)))

  return { overdue, dueToday, suggested, followUps }
}

/** "3 days ago", "yesterday", "today", "tomorrow", "in 4 days". */
export function relativeDayLabel(iso: string, today: string): string {
  const ms = new Date(`${today}T00:00:00`).getTime() - new Date(`${day(iso)}T00:00:00`).getTime()
  const days = Math.round(ms / 86_400_000)
  if (days === 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days === -1) return 'tomorrow'
  return days > 0 ? `${days} days ago` : `in ${-days} days`
}

function shiftDay(iso: string, by: number): string {
  const d = new Date(`${iso}T00:00:00`)
  d.setDate(d.getDate() + by)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
