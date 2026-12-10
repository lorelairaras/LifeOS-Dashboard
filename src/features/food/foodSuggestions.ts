import { agoText, daysBetween, shortDate } from '@/utils/relativeDays'
import type { FoodEntry, FoodGroup, Meal } from './foodTypes'

// LIFE-FOOD-001 "Next up": rule-based suggestions from the owner's own data, worked out on
// this device. Rules run in order (R1–R4); an entry is suggested at most once; five at most.

export type SuggestionRule = 'want' | 'favourite' | 'cuisine' | 'balance'

export interface Suggestion {
  entry: FoodEntry
  rule: SuggestionRule
  reason: string
}

export const MAX_SUGGESTIONS = 5
const MAX_WANT = 2
const FAVOURITE_GAP_DAYS = 21
const CUISINE_GAP_DAYS = 14
const BALANCE_GROUPS: FoodGroup[] = ['vegetables', 'fruit', 'protein']
const BALANCE_MIN_DAYS = 3

export { agoText, daysBetween } from '@/utils/relativeDays'

const byRating = (a: FoodEntry, b: FoodEntry) =>
  (b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Suggestions for `today` (local YYYY-MM-DD). */
export function suggestFood(entries: FoodEntry[], meals: Meal[], today: string): Suggestion[] {
  const out: Suggestion[] = []
  const used = new Set<string>()
  const push = (entry: FoodEntry, rule: SuggestionRule, reason: string) => {
    if (out.length >= MAX_SUGGESTIONS || used.has(entry.id)) return
    used.add(entry.id)
    out.push({ entry, rule, reason })
  }

  // R1 Want to try: oldest added first.
  entries
    .filter((e) => e.status === 'want')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(0, MAX_WANT)
    .forEach((e) => push(e, 'want', `On your want-to-try list since ${shortDate(e.createdAt)}`))

  // R2 Missed favourite: rated 4–5, not had for three weeks; longest gap first.
  const gap = (e: FoodEntry) => (e.lastHad ? daysBetween(e.lastHad, today) : Infinity)
  entries
    .filter(
      (e) =>
        e.status === 'tried' && (e.rating ?? 0) >= 4 && e.lastHad && gap(e) >= FAVOURITE_GAP_DAYS
    )
    .sort((a, b) => gap(b) - gap(a))
    .forEach((e) =>
      push(e, 'favourite', `You rated it ${e.rating}/5 and last had it ${agoText(gap(e))}`)
    )

  // R3 Favourite cuisine: average 4+ over two or more rated entries, nothing of it in two weeks.
  const cuisines = new Map<string, FoodEntry[]>()
  // "Nothing of it in two weeks" counts every entry of the cuisine, rated or not.
  const recentCuisines = new Set(
    entries
      .filter((e) => e.lastHad && daysBetween(e.lastHad, today) < CUISINE_GAP_DAYS)
      .map((e) => e.cuisine.trim().toLowerCase())
  )
  for (const e of entries) {
    const key = e.cuisine.trim().toLowerCase()
    if (!key || e.status !== 'tried' || e.rating === null) continue
    cuisines.set(key, [...(cuisines.get(key) ?? []), e])
  }
  const cuisineRows = [...cuisines.values()]
    .filter((list) => list.length >= 2)
    .map((list) => ({ list, avg: list.reduce((s, e) => s + (e.rating ?? 0), 0) / list.length }))
    .filter(
      ({ list, avg }) => avg >= 4 && !recentCuisines.has(list[0].cuisine.trim().toLowerCase())
    )
    .sort((a, b) => b.avg - a.avg)
  for (const { list, avg } of cuisineRows) {
    const pick = [...list].sort(byRating).find((e) => !used.has(e.id))
    if (pick)
      push(
        pick,
        'cuisine',
        `You rate ${pick.cuisine.trim()} ${Math.round(avg * 10) / 10} on average and haven't had it in 2 weeks`
      )
  }

  // R4 Balance: a food group on fewer than 3 of the last 7 days, once any meal is logged that week.
  const week = meals.filter((m) => {
    const d = daysBetween(m.date, today)
    return d >= 0 && d < 7
  })
  if (week.length > 0) {
    for (const group of BALANCE_GROUPS) {
      const days = new Set(week.filter((m) => m.groups.includes(group)).map((m) => m.date)).size
      if (days >= BALANCE_MIN_DAYS) continue
      const pick = entries
        .filter((e) => !used.has(e.id) && e.tags.some((t) => t.toLowerCase() === group))
        .sort(byRating)[0]
      if (pick) push(pick, 'balance', `${cap(group)} on ${days} of the last 7 days`)
    }
  }

  return out
}
