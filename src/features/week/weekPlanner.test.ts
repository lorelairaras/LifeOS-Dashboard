import { describe, expect, it } from 'vitest'
import type { HabitCheck, JobApplication, Task } from '@/types'
import {
  addDays,
  buildWeek,
  weekDates,
  weekLabel,
  weekStart,
  type PlannerInput,
} from './weekPlanner'

// Synthetic fixtures (LIFE-WEEK-001). 2026-12-10 is a Thursday; its week is 7–13 Dec.
const TODAY = '2026-12-10'
const MON = '2026-12-07'
const stamp = '2026-12-01T09:00:00.000Z'

let n = 0
const task = (p: Partial<Task>): Task => ({
  id: `t${++n}`,
  title: `Task ${n}`,
  status: 'todo',
  priority: 'medium',
  category: 'general',
  createdAt: stamp,
  updatedAt: stamp,
  ...p,
})
const job = (p: Partial<JobApplication>): JobApplication => ({
  id: `j${++n}`,
  company: `Co ${n}`,
  role: 'Analyst',
  status: 'applied',
  createdAt: stamp,
  updatedAt: stamp,
  ...p,
})
const check = (habitId: string, date: string): HabitCheck => ({
  id: `c${++n}`,
  habitId,
  date,
  createdAt: stamp,
})
const empty: PlannerInput = { tasks: [], jobs: [], habits: [], checks: [], meals: [] }

describe('week maths', () => {
  it('TC-WK-001: weeks start on Monday, including from a Sunday and across month and year ends', () => {
    expect(weekStart('2026-12-10')).toBe('2026-12-07')
    expect(weekStart('2026-12-13')).toBe('2026-12-07') // Sunday
    expect(weekStart('2026-12-07')).toBe('2026-12-07')
    expect(weekStart('2027-01-01')).toBe('2026-12-28')
    expect(weekDates('2026-12-28')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ])
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30') // across a common DST change
  })

  it('TC-WK-002: week labels', () => {
    expect(weekLabel('2026-12-07')).toBe('7 – 13 Dec 2026')
    expect(weekLabel('2026-11-30')).toBe('30 Nov – 6 Dec 2026')
    expect(weekLabel('2026-12-28')).toBe('28 Dec 2026 – 3 Jan 2027')
  })
})

describe('buildWeek', () => {
  it('TC-WK-003: tasks go on their due day; undone first; undated and other weeks left out', () => {
    const a = task({ title: 'B open', dueDate: '2026-12-09' })
    const b = task({ title: 'A done', dueDate: '2026-12-09', status: 'done' })
    const c = task({ title: 'No date' })
    const d = task({ title: 'Next week', dueDate: '2026-12-14' })
    const e = task({ title: 'Timestamp', dueDate: '2026-12-11T00:00:00Z' })
    const w = buildWeek({ ...empty, tasks: [a, b, c, d, e] }, MON, TODAY)
    expect(w.days[2].tasks.map((t) => t.title)).toEqual(['B open', 'A done'])
    expect(w.days[4].tasks.map((t) => t.title)).toEqual(['Timestamp'])
    expect(w.days.flatMap((x) => x.tasks)).toHaveLength(3)
  })

  it('TC-WK-004: follow-ups only for open applications', () => {
    const open = job({ company: 'Open', followUpDate: '2026-12-08' })
    const offer = job({ company: 'Offer', status: 'offer', followUpDate: '2026-12-08' })
    const closed = job({ company: 'Closed', status: 'rejected', followUpDate: '2026-12-08' })
    const w = buildWeek({ ...empty, jobs: [open, offer, closed] }, MON, TODAY)
    expect(w.days[1].followUps.map((j) => j.company)).toEqual(['Open'])
  })

  it('TC-WK-005: habit check-ins per day; deleted habits ignored; future days flagged', () => {
    const habits = [
      { id: 'h1', name: 'Read' },
      { id: 'h2', name: 'Walk' },
    ]
    const checks = [
      check('h1', '2026-12-07'),
      check('h2', '2026-12-07'),
      check('gone', '2026-12-07'),
      check('h1', '2026-12-10'),
    ]
    const w = buildWeek({ ...empty, habits, checks }, MON, TODAY)
    expect([...w.days[0].checked].sort()).toEqual(['h1', 'h2'])
    expect(w.days[3].isToday).toBe(true)
    expect(w.days.map((d) => d.isFuture)).toEqual([false, false, false, false, true, true, true])
    expect(w.summary.checkIns).toBe(3)
    expect(w.summary.checkInsPossible).toBe(8) // 2 habits x Monday..Thursday
  })

  it('TC-WK-006: meals in day order breakfast, lunch, dinner, snack', () => {
    const meals = [
      { id: 'm1', date: '2026-12-08', meal: 'dinner', what: 'Soup' },
      { id: 'm2', date: '2026-12-08', meal: 'breakfast', what: 'Oats' },
      { id: 'm3', date: '2026-12-20', meal: 'lunch', what: 'Later' },
    ]
    const w = buildWeek({ ...empty, meals }, MON, TODAY)
    expect(w.days[1].meals.map((m) => m.what)).toEqual(['Oats', 'Soup'])
    expect(w.summary.meals).toBe(2)
  })

  it('TC-WK-007: overdue lists unfinished tasks from before this week, only when viewing this week', () => {
    const old = task({ title: 'Old', dueDate: '2026-12-01' })
    const older = task({ title: 'Older', dueDate: '2026-11-20' })
    const doneOld = task({ title: 'Done old', dueDate: '2026-12-01', status: 'done' })
    const input = { ...empty, tasks: [old, older, doneOld] }
    expect(buildWeek(input, MON, TODAY).overdue.map((t) => t.title)).toEqual(['Older', 'Old'])
    expect(buildWeek(input, '2026-12-14', TODAY).overdue).toEqual([])
  })

  it('TC-WK-008: summary counts', () => {
    const tasks = [
      task({ dueDate: '2026-12-08', status: 'done' }),
      task({ dueDate: '2026-12-12' }),
      task({ dueDate: '2026-12-13', status: 'done' }),
    ]
    const jobs = [job({ followUpDate: '2026-12-11' })]
    const s = buildWeek({ ...empty, tasks, jobs }, MON, TODAY).summary
    expect(s).toMatchObject({ tasksDone: 2, tasksDue: 3, followUps: 1, checkInsPossible: 0 })
  })
})
