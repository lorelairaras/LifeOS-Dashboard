import { describe, it, expect } from 'vitest'
import type { JobApplication, Task } from '@/types'
import { buildTodayPlan, relativeDayLabel } from './todayPlan'

// TC-TD-001..005 — what the Today page shows

const task = (id: string, extra: Partial<Task> = {}): Task => ({
  id,
  title: id,
  status: 'todo',
  priority: 'medium',
  category: 'general',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  ...extra,
})
const job = (id: string, extra: Partial<JobApplication> = {}): JobApplication => ({
  id,
  company: id,
  role: 'Dev',
  status: 'applied',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  ...extra,
})
const TODAY = '2026-12-10'

describe('buildTodayPlan', () => {
  it('TC-TD-001: splits overdue and due today, skipping done tasks', () => {
    const plan = buildTodayPlan(
      [
        task('late', { dueDate: '2026-12-08' }),
        task('now', { dueDate: '2026-12-10' }),
        task('later', { dueDate: '2026-12-12' }),
        task('done', { dueDate: '2026-12-10', status: 'done' }),
      ],
      [],
      TODAY
    )
    expect(plan.overdue.map((t) => t.id)).toEqual(['late'])
    expect(plan.dueToday.map((t) => t.id)).toEqual(['now'])
    expect(plan.suggested).toEqual([])
  })

  it('TC-TD-002: sorts due-today tasks by priority', () => {
    const plan = buildTodayPlan(
      [task('low', { dueDate: TODAY, priority: 'low' }), task('urgent', { dueDate: TODAY, priority: 'urgent' })],
      [],
      TODAY
    )
    expect(plan.dueToday.map((t) => t.id)).toEqual(['urgent', 'low'])
  })

  it('TC-TD-003: suggests up to three important undated tasks when nothing is due', () => {
    const plan = buildTodayPlan(
      [task('a', { priority: 'low' }), task('b', { priority: 'high' }), task('c'), task('d'), task('future', { dueDate: '2027-01-01', priority: 'urgent' })],
      [],
      TODAY
    )
    expect(plan.suggested.map((t) => t.id)).toEqual(['b', 'c', 'd'])
  })

  it('TC-TD-004: lists follow-ups that are overdue or due within a week, for active applications only', () => {
    const plan = buildTodayPlan(
      [],
      [
        job('due', { followUpDate: '2026-12-07' }),
        job('soon', { followUpDate: '2026-12-15' }),
        job('far', { followUpDate: '2026-12-20' }),
        job('closed', { followUpDate: '2026-12-01', status: 'rejected' }),
      ],
      TODAY
    )
    expect(plan.followUps.map((j) => j.id)).toEqual(['due', 'soon'])
  })
})

describe('relativeDayLabel', () => {
  it('TC-TD-005: reads naturally', () => {
    expect(relativeDayLabel('2026-12-10', TODAY)).toBe('today')
    expect(relativeDayLabel('2026-12-09', TODAY)).toBe('yesterday')
    expect(relativeDayLabel('2026-12-05', TODAY)).toBe('5 days ago')
    expect(relativeDayLabel('2026-12-11', TODAY)).toBe('tomorrow')
    expect(relativeDayLabel('2026-12-13', TODAY)).toBe('in 3 days')
  })
})
