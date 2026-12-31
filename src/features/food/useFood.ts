import { useCallback } from 'react'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { localIsoDate } from '@/features/habits/utils/dates'
import type { FoodEntry, FoodInput, Meal, MealInput } from './foodTypes'

// Example data for a first visit (synthetic). Dates are relative, so suggestions show at once.
const ago = (days: number) => localIsoDate(days)
const agoIso = (days: number) => `${ago(days)}T09:00:00.000Z`
const row = (
  id: string,
  days: number,
  p: Omit<FoodInput, 'where' | 'notes'> & Partial<FoodInput>
): FoodEntry => ({
  id,
  createdAt: agoIso(days),
  updatedAt: agoIso(days),
  where: '',
  notes: '',
  ...p,
})

export const FOOD_SEED: FoodEntry[] = [
  row('demo-food-1', 60, {
    name: 'Khao soi',
    kind: 'dish',
    cuisine: 'Thai',
    status: 'want',
    rating: null,
    timesHad: 0,
    lastHad: null,
    tags: [],
  }),
  row('demo-food-2', 90, {
    name: 'Green curry',
    kind: 'dish',
    cuisine: 'Thai',
    status: 'tried',
    rating: 5,
    timesHad: 6,
    lastHad: ago(40),
    tags: ['vegetables', 'protein'],
  }),
  row('demo-food-3', 90, {
    name: 'Pad kra pao',
    kind: 'dish',
    cuisine: 'Thai',
    status: 'tried',
    rating: 4,
    timesHad: 3,
    lastHad: ago(25),
    tags: ['protein'],
  }),
  row('demo-food-4', 30, {
    name: 'Shakshuka',
    kind: 'recipe',
    cuisine: 'Middle Eastern',
    status: 'tried',
    rating: 4,
    timesHad: 2,
    lastHad: ago(5),
    where: 'Family recipe',
    tags: ['vegetables', 'protein'],
  }),
  row('demo-food-5', 14, {
    name: 'Neighbourhood ramen bar',
    kind: 'restaurant',
    cuisine: 'Japanese',
    status: 'want',
    rating: null,
    timesHad: 0,
    lastHad: null,
    tags: [],
  }),
  row('demo-food-6', 45, {
    name: 'Roast vegetable tray bake',
    kind: 'recipe',
    cuisine: '',
    status: 'tried',
    rating: 4,
    timesHad: 4,
    lastHad: ago(9),
    tags: ['vegetables'],
  }),
]

const meal = (id: string, days: number, p: Omit<MealInput, 'date'>): Meal => ({
  id,
  createdAt: agoIso(days),
  updatedAt: agoIso(days),
  date: ago(days),
  ...p,
})

export const MEAL_SEED: Meal[] = [
  meal('demo-meal-1', 1, {
    meal: 'dinner',
    what: 'Pasta with tomato sauce',
    foodId: null,
    groups: ['grains'],
  }),
  meal('demo-meal-2', 2, {
    meal: 'lunch',
    what: 'Chicken wrap',
    foodId: null,
    groups: ['grains', 'protein'],
  }),
  meal('demo-meal-3', 3, {
    meal: 'breakfast',
    what: 'Yoghurt and berries',
    foodId: null,
    groups: ['dairy', 'fruit'],
  }),
  meal('demo-meal-4', 5, {
    meal: 'dinner',
    what: 'Shakshuka',
    foodId: 'demo-food-4',
    groups: ['vegetables', 'protein'],
  }),
]

/** Food entries and the meal log (LIFE-FOOD-001), saved in this browser. */
export function useFood() {
  const food = useLocalCollection<FoodEntry>('food', FOOD_SEED)
  const meals = useLocalCollection<Meal>('meals', MEAL_SEED)
  const { rows: entries, update: updateEntry } = food
  const { rows: mealRows, add: addMealRow, remove: removeMeal } = meals

  type Counts = Pick<FoodEntry, 'status' | 'timesHad' | 'lastHad'>
  const countsOf = (e: FoodEntry): Counts => ({
    status: e.status,
    timesHad: e.timesHad,
    lastHad: e.lastHad,
  })
  const same = (a: Counts, b: Counts) =>
    a.status === b.status && a.timesHad === b.timesHad && a.lastHad === b.lastHad

  /**
   * Takes one meal (on `date`) off an entry's counts: one time fewer, and "last had" moves back
   * to the latest other linked meal when this meal set it. `otherDates` are the dates of the
   * entry's other logged meals.
   */
  const withoutMeal = (e: FoodEntry, date: string, otherDates: string[]): Counts => {
    const timesHad = Math.max(0, e.timesHad - 1)
    let lastHad = e.lastHad
    if (lastHad === date && !otherDates.includes(date)) {
      lastHad = otherDates.length
        ? [...otherDates].sort().reverse()[0]
        : timesHad === 0
          ? null
          : lastHad
    }
    return { status: e.status, timesHad, lastHad }
  }

  /**
   * Logs a meal. A linked entry counts one more time, gets this date as "last had" (if later)
   * and moves from want-to-try to tried. Undo removes the meal and puts the entry back as it
   * was; if the entry changed since (another meal, an edit), it only takes this meal off.
   */
  const logMeal = useCallback(
    (input: MealInput): (() => void) => {
      const added = addMealRow(input)
      const foodId = input.foodId
      let before: Counts | undefined
      let after: Counts | undefined
      if (foodId)
        updateEntry(foodId, (cur) => {
          before = countsOf(cur)
          after = {
            status: 'tried',
            timesHad: cur.timesHad + 1,
            lastHad: !cur.lastHad || input.date > cur.lastHad ? input.date : cur.lastHad,
          }
          return after
        })
      if (!foodId || !before || !after) return () => removeMeal(added.id)
      const [was, now] = [before, after]
      const others = mealRows.filter((m) => m.foodId === foodId).map((m) => m.date)
      return () => {
        removeMeal(added.id)
        updateEntry(foodId, (cur) =>
          same(countsOf(cur), now) ? was : withoutMeal(cur, input.date, others)
        )
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- helpers above are pure
    [addMealRow, mealRows, removeMeal, updateEntry]
  )

  /** Removes a logged meal and takes it off its entry's counts. Undo puts both back. */
  const deleteMeal = useCallback(
    (id: string): (() => void) => {
      const m = mealRows.find((r) => r.id === id)
      const undoRemove = removeMeal(id)
      const foodId = m?.foodId
      if (!m || !foodId) return undoRemove
      const others = mealRows.filter((r) => r.foodId === foodId && r.id !== id).map((r) => r.date)
      let before: Counts | undefined
      let after: Counts | undefined
      updateEntry(foodId, (cur) => {
        before = countsOf(cur)
        after = withoutMeal(cur, m.date, others)
        return after
      })
      if (!before || !after) return undoRemove
      const [was, now] = [before, after]
      return () => {
        undoRemove()
        updateEntry(foodId, (cur) => (same(countsOf(cur), now) ? was : null))
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- helpers above are pure
    [mealRows, removeMeal, updateEntry]
  )

  return {
    entries,
    meals: meals.rows,
    error: food.error ?? meals.error,
    addEntry: food.add,
    updateEntry,
    deleteEntry: food.remove,
    logMeal,
    deleteMeal,
  }
}
