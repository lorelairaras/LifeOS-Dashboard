// ============================================================
// Week planner logic (LIFE-WEEK-001). Pure: builds one week from data the other modules
// already store. All dates are local YYYY-MM-DD strings; weeks start on Monday (ISO 8601).
// ============================================================

import type { HabitCheck, JobApplication, Task } from '@/types'

/** The fields the planner reads from a meal (Food meal log). */
export interface PlannerMeal {
  id: string
  date: string
  meal: string
  what: string
}

export interface PlannerHabit {
  id: string
  name: string
}

export interface PlannerInput {
  tasks: Task[]
  jobs: JobApplication[]
  habits: PlannerHabit[]
  checks: HabitCheck[]
  meals: PlannerMeal[]
}

export interface PlannerDay {
  date: string
  isToday: boolean
  /** Days after today: habits can't be ticked yet. */
  isFuture: boolean
  tasks: Task[]
  followUps: JobApplication[]
  /** Habit ids checked on this day. */
  checked: Set<string>
  meals: PlannerMeal[]
}

export interface PlannerWeek {
  days: PlannerDay[]
  /** Unfinished tasks due before this week; only when the week contains today. */
  overdue: Task[]
  summary: {
    tasksDone: number
    tasksDue: number
    checkIns: number
    checkInsPossible: number
    followUps: number
    meals: number
  }
}

/** Follow-ups only matter while an application is still open. */
export const CLOSED_JOB_STATUSES: readonly string[] = ['offer', 'rejected', 'closed']

const DATE = /^\d{4}-\d{2}-\d{2}$/

function parse(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function format(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** The date `days` after `iso` (negative goes back). Safe across month ends and DST. */
export function addDays(iso: string, days: number): string {
  const d = parse(iso)
  d.setDate(d.getDate() + days)
  return format(d)
}

/** The Monday of the week that holds `iso`. */
export function weekStart(iso: string): string {
  const day = parse(iso).getDay() // 0 Sunday .. 6 Saturday
  return addDays(iso, -((day + 6) % 7))
}

/** The seven dates, Monday to Sunday, of the week starting `monday`. */
export function weekDates(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i))
}

/** "8 – 14 Dec 2026", or "29 Dec 2026 – 4 Jan 2027" across a year end. */
export function weekLabel(monday: string): string {
  const a = parse(monday)
  const b = parse(addDays(monday, 6))
  const dm = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  if (a.getFullYear() !== b.getFullYear())
    return `${dm(a)} ${a.getFullYear()} – ${dm(b)} ${b.getFullYear()}`
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${dm(b)} ${b.getFullYear()}`
  return `${dm(a)} – ${dm(b)} ${b.getFullYear()}`
}

/** "Mon 8 Dec". */
export function dayHeading(iso: string): string {
  return parse(iso).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

/** Due date as a plain day, or null when missing or not a date. Accepts "YYYY-MM-DD…" forms. */
function dueDay(t: Task): string | null {
  const d = t.dueDate?.slice(0, 10)
  return d && DATE.test(d) ? d : null
}

/** The week starting `monday`. */
export function buildWeek(input: PlannerInput, monday: string, today: string): PlannerWeek {
  return buildDays(input, weekDates(monday), today)
}

/**
 * Any run of consecutive days (a week, a month grid, one day). Overdue lists unfinished tasks
 * due before the first day, only when the range contains today.
 */
export function buildDays(input: PlannerInput, dates: string[], today: string): PlannerWeek {
  const inWeek = new Set(dates)
  const first = dates[0]
  const last = dates[dates.length - 1]

  const byDay = <T>(items: T[], dayOf: (x: T) => string | null) => {
    const m = new Map<string, T[]>()
    for (const x of items) {
      const d = dayOf(x)
      if (d && inWeek.has(d)) m.set(d, [...(m.get(d) ?? []), x])
    }
    return m
  }

  const taskOrder = (a: Task, b: Task) =>
    Number(a.status === 'done') - Number(b.status === 'done') || a.title.localeCompare(b.title)
  const tasks = byDay(input.tasks, dueDay)
  const followUps = byDay(
    input.jobs.filter((j) => !CLOSED_JOB_STATUSES.includes(j.status)),
    (j) => j.followUpDate?.slice(0, 10) ?? null
  )
  const habitIds = new Set(input.habits.map((h) => h.id))
  const checks = byDay(
    input.checks.filter((c) => habitIds.has(c.habitId)),
    (c) => c.date
  )
  const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack']
  const meals = byDay(input.meals, (m) => m.date)

  const days: PlannerDay[] = dates.map((date) => ({
    date,
    isToday: date === today,
    isFuture: date > today,
    tasks: [...(tasks.get(date) ?? [])].sort(taskOrder),
    followUps: [...(followUps.get(date) ?? [])].sort((a, b) => a.company.localeCompare(b.company)),
    checked: new Set((checks.get(date) ?? []).map((c) => c.habitId)),
    meals: [...(meals.get(date) ?? [])].sort(
      (a, b) => MEAL_ORDER.indexOf(a.meal) - MEAL_ORDER.indexOf(b.meal)
    ),
  }))

  const overdue =
    today >= first && today <= last
      ? input.tasks
          .filter((t) => {
            const d = dueDay(t)
            return d !== null && d < first && t.status !== 'done'
          })
          .sort((a, b) => (dueDay(a) ?? '').localeCompare(dueDay(b) ?? ''))
      : []

  const pastDays = days.filter((d) => !d.isFuture).length
  const allTasks = days.flatMap((d) => d.tasks)
  return {
    days,
    overdue,
    summary: {
      tasksDone: allTasks.filter((t) => t.status === 'done').length,
      tasksDue: allTasks.length,
      checkIns: days.reduce((n, d) => n + d.checked.size, 0),
      checkInsPossible: input.habits.length * pastDays,
      followUps: days.reduce((n, d) => n + d.followUps.length, 0),
      meals: days.reduce((n, d) => n + d.meals.length, 0),
    },
  }
}

/** The first day of the month holding `iso`. */
export function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

/**
 * The same day `months` later (negative goes back), clamped to the target month's length:
 * 31 Jan + 1 month is 28 Feb (or 29 in a leap year).
 */
export function addMonths(iso: string, months: number): string {
  const [y, m, day] = iso.split('-').map(Number)
  const first = new Date(y, m - 1 + months, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  first.setDate(Math.min(day, last))
  return format(first)
}

/** Every date shown in a month grid: whole Monday-to-Sunday weeks covering the month (28–42 days). */
export function monthGridDates(iso: string): string[] {
  const first = monthStart(iso)
  const lastOfMonth = addDays(addMonths(first, 1), -1)
  const start = weekStart(first)
  const end = addDays(weekStart(lastOfMonth), 6)
  const out: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) out.push(d)
  return out
}

/** "December 2026". */
export function monthLabel(iso: string): string {
  return parse(monthStart(iso)).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

/** "Thursday 10 December 2026". */
export function longDate(iso: string): string {
  return parse(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** True for a real calendar date in YYYY-MM-DD form. */
export function isIsoDate(s: string | null | undefined): s is string {
  return !!s && DATE.test(s) && format(parse(s)) === s
}

export type CalendarView = 'month' | 'week' | 'day'

/**
 * The dates a view puts on screen (`shown`) and the dates its summary counts (`counted`).
 * A month grid shows padding days from the weeks either side; only the month's own days count.
 */
export function calendarRange(view: CalendarView, date: string) {
  if (view === 'month') {
    const first = monthStart(date)
    const shown = monthGridDates(date)
    return {
      shown,
      counted: shown.filter((d) => d.startsWith(first.slice(0, 7))),
      label: monthLabel(date),
    }
  }
  if (view === 'day') return { shown: [date], counted: [date], label: longDate(date) }
  const week = weekDates(weekStart(date))
  return { shown: week, counted: week, label: weekLabel(week[0]) }
}
