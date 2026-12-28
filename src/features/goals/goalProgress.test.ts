import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Goal, Project, Task } from '@/types'
import { cleanRow, DEMO_LISTS } from '@/lib/demoStore'
import { formatDay, goalProgress, isGoalLate, sortGoals } from './goalProgress'

const goal = (over: Partial<Goal> = {}): Goal => ({
  id: 'g',
  title: 'Goal',
  why: '',
  period: 'quarter',
  status: 'active',
  targetDate: null,
  taskIds: [],
  projectIds: [],
  createdAt: '',
  updatedAt: '',
  ...over,
})
const task = (id: string, status: Task['status']): Task => ({
  id,
  title: id,
  status,
  priority: 'medium',
  category: 'general',
  createdAt: '',
  updatedAt: '',
})
// Only id and status matter here.
const project = (id: string, status: Project['status']) => ({ id, status }) as Project

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe('goal progress (LIFE-GOALS-001)', () => {
  it('TC-GOAL-001: counts done tasks and complete projects', () => {
    const g = goal({ taskIds: ['a', 'b'], projectIds: ['p'] })
    expect(
      goalProgress(g, [task('a', 'done'), task('b', 'todo')], [project('p', 'complete')])
    ).toEqual({ done: 2, total: 3, percent: 66 })
  })

  it('TC-GOAL-002: no percent without links, and deleted records do not count', () => {
    expect(goalProgress(goal(), [task('a', 'done')], [])).toEqual({
      done: 0,
      total: 0,
      percent: null,
    })
    expect(goalProgress(goal({ taskIds: ['gone', 'a'] }), [task('a', 'done')], []).percent).toBe(
      100
    )
  })

  it('TC-GOAL-003: never rounds up to 100 while something is open', () => {
    const tasks = Array.from({ length: 200 }, (_, i) => task(`t${i}`, i === 0 ? 'todo' : 'done'))
    expect(goalProgress(goal({ taskIds: tasks.map((t) => t.id) }), tasks, []).percent).toBe(99)
  })

  it('TC-GOAL-004: late only after the target day, and only while active', () => {
    const g = goal({ targetDate: '2026-12-28' })
    expect(isGoalLate(g, '2026-12-28')).toBe(false)
    expect(isGoalLate(g, '2026-12-29')).toBe(true)
    expect(isGoalLate({ ...g, status: 'done' }, '2026-12-29')).toBe(false)
    expect(isGoalLate(goal(), '2026-12-29')).toBe(false)
  })

  // Each instant falls on a different day in UTC, so a UTC-based date would fail here.
  it.each([
    ['America/Los_Angeles', '2026-12-29T04:00:00Z', false],
    ['Asia/Manila', '2026-12-28T17:00:00Z', true],
  ])('TC-GOAL-005: late follows the local day in %s', (zone, instant, late) => {
    vi.stubEnv('TZ', zone)
    vi.useFakeTimers()
    vi.setSystemTime(new Date(instant))
    expect(isGoalLate(goal({ targetDate: '2026-12-28' }))).toBe(late)
    expect(formatDay('2027-03-31')).toBe('Mar 31, 2027')
  })

  it('TC-GOAL-008: archiving a project never lowers progress', () => {
    const g = goal({ taskIds: ['a'], projectIds: ['p'] })
    expect(goalProgress(g, [task('a', 'done')], [project('p', 'archived')])).toEqual({
      done: 1,
      total: 1,
      percent: 100,
    })
    expect(goalProgress(goal({ projectIds: ['p'] }), [], [project('p', 'archived')]).percent).toBe(
      null
    )
  })

  it('TC-GOAL-006: sorts by target date, undated last', () => {
    const list = [
      goal({ id: 'x' }),
      goal({ id: 'late', targetDate: '2027-02-01' }),
      goal({ id: 'soon', targetDate: '2027-01-01' }),
    ]
    expect(sortGoals(list).map((g) => g.id)).toEqual(['soon', 'late', 'x'])
  })

  it('TC-GOAL-007: goals are in backups, and damaged rows get safe defaults', () => {
    expect(DEMO_LISTS).toContain('goals')
    expect(
      cleanRow('goals', {
        id: 'g',
        title: 'T',
        status: 'x',
        targetDate: '2026-02-31',
        taskIds: [1, 'a'],
      })
    ).toMatchObject({
      status: 'active',
      period: 'quarter',
      targetDate: null,
      taskIds: ['a'],
      projectIds: [],
      why: '',
    })
    expect(cleanRow('goals', { id: 'g' })).toBeNull()
  })
})
