import { describe, expect, it } from 'vitest'
import { agoText, daysBetween, suggestFood } from './foodSuggestions'
import { shortDate } from '@/utils/relativeDays'
import type { FoodEntry, Meal } from './foodTypes'

// Synthetic fixtures (LIFE-FOOD-001).
const TODAY = '2026-12-10'
let n = 0
function food(p: Partial<FoodEntry>): FoodEntry {
  n++
  return {
    id: `f${n}`,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    name: `Food ${n}`,
    kind: 'dish',
    cuisine: '',
    status: 'tried',
    rating: 3,
    timesHad: 1,
    lastHad: TODAY,
    where: '',
    notes: '',
    tags: [],
    ...p,
  }
}
function meal(date: string, groups: Meal['groups']): Meal {
  n++
  return {
    id: `m${n}`,
    createdAt: '',
    updatedAt: '',
    date,
    meal: 'lunch',
    what: 'x',
    foodId: null,
    groups,
  }
}

describe('suggestFood (LIFE-FOOD-001)', () => {
  it('TC-FD-001: no data gives no suggestions', () => {
    expect(suggestFood([], [], TODAY)).toEqual([])
  })

  it('TC-FD-002: want-to-try entries, oldest first, at most two', () => {
    const a = food({ name: 'A', status: 'want', rating: null, createdAt: '2026-11-03T00:00:00Z' })
    const b = food({ name: 'B', status: 'want', rating: null, createdAt: '2026-10-01T00:00:00Z' })
    const c = food({ name: 'C', status: 'want', rating: null, createdAt: '2026-11-20T00:00:00Z' })
    const s = suggestFood([a, b, c], [], TODAY)
    expect(s.map((x) => x.entry.name)).toEqual(['B', 'A'])
    expect(s[1].reason).toBe('On your want-to-try list since 3 Nov')
  })

  it('TC-FD-003: favourites not had for 21+ days, longest gap first', () => {
    const recent = food({ name: 'Recent', rating: 5, lastHad: '2026-12-01' })
    const old = food({ name: 'Old', rating: 5, lastHad: '2026-10-31' })
    const older = food({ name: 'Older', rating: 4, lastHad: '2026-09-01' })
    const meh = food({ name: 'Meh', rating: 3, lastHad: '2026-01-01' })
    const s = suggestFood([recent, old, older, meh], [], TODAY)
    expect(s.map((x) => x.entry.name)).toEqual(['Older', 'Old'])
    expect(s[1].reason).toBe('You rated it 5/5 and last had it 5 weeks ago')
  })

  it('TC-FD-004: a favourite cuisine needs two rated entries averaging 4+ and a two-week gap', () => {
    const t1 = food({ name: 'Pad see ew', cuisine: 'Thai', rating: 4, lastHad: '2026-11-20' })
    const t2 = food({ name: 'Larb', cuisine: 'thai ', rating: 5, lastHad: '2026-11-22' })
    const solo = food({ name: 'Ramen', cuisine: 'Japanese', rating: 5, lastHad: '2026-11-01' })
    const s = suggestFood([t1, t2, solo], [], TODAY)
    const cuisine = s.filter((x) => x.rule === 'cuisine')
    expect(cuisine.map((x) => x.entry.name)).toEqual(['Larb'])
    expect(cuisine[0].reason).toBe("You rate thai 4.5 on average and haven't had it in 2 weeks")
  })

  it('TC-FD-005: a cuisine had in the last two weeks is not suggested', () => {
    const t1 = food({ cuisine: 'Thai', rating: 5, lastHad: '2026-12-05' })
    const t2 = food({ cuisine: 'Thai', rating: 5, lastHad: '2026-11-01' })
    expect(suggestFood([t1, t2], [], TODAY).some((x) => x.rule === 'cuisine')).toBe(false)
  })

  it('TC-FD-010: an unrated dish of the cuisine had recently also blocks the cuisine rule', () => {
    const t1 = food({ cuisine: 'Thai', rating: 5, lastHad: '2026-11-01' })
    const t2 = food({ cuisine: 'Thai', rating: 4, lastHad: '2026-11-02' })
    const unrated = food({ cuisine: 'thai', rating: null, lastHad: '2026-12-09' })
    expect(suggestFood([t1, t2, unrated], [], TODAY).some((x) => x.rule === 'cuisine')).toBe(false)
  })

  it('TC-FD-011: shortDate shows a timestamp on its local calendar day', () => {
    const iso = '2026-12-09T23:30:00.000Z'
    const local = new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
    expect(shortDate(iso)).toBe(local)
    expect(shortDate('2026-11-03')).toBe('3 Nov')
  })

  it('TC-FD-006: balance suggests a tagged entry when a group shows on under 3 of 7 days', () => {
    const salad = food({ name: 'Salad', tags: ['Vegetables'], rating: 4 })
    const meals = [
      meal('2026-12-09', ['vegetables', 'fruit', 'protein']),
      meal('2026-12-08', ['fruit', 'protein']),
      meal('2026-12-07', ['fruit', 'protein']),
      meal('2026-12-01', ['vegetables']),
    ]
    const s = suggestFood([salad], meals, TODAY)
    expect(s).toHaveLength(1)
    expect(s[0]).toMatchObject({ rule: 'balance', reason: 'Vegetables on 1 of the last 7 days' })
  })

  it('TC-FD-007: no balance suggestions without meals this week', () => {
    const salad = food({ tags: ['vegetables'] })
    expect(suggestFood([salad], [meal('2026-11-01', [])], TODAY)).toEqual([])
  })

  it('TC-FD-008: an entry appears once and the list stops at five', () => {
    const wants = [1, 2, 3].map((i) =>
      food({
        status: 'want',
        rating: null,
        tags: ['vegetables'],
        createdAt: `2026-0${i}-01T00:00:00Z`,
      })
    )
    const favs = [1, 2, 3, 4].map((i) =>
      food({ rating: 5, lastHad: `2026-0${i}-01`, tags: ['vegetables'] })
    )
    const s = suggestFood([...wants, ...favs], [meal(TODAY, [])], TODAY)
    expect(s).toHaveLength(5)
    expect(new Set(s.map((x) => x.entry.id)).size).toBe(5)
  })

  it('helpers: calendar days and wording', () => {
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    expect(agoText(0)).toBe('today')
    expect(agoText(1)).toBe('yesterday')
    expect(agoText(9)).toBe('9 days ago')
    expect(agoText(40)).toBe('5 weeks ago')
  })
})
