import { useCallback } from 'react'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { localIsoDate } from '@/features/habits/utils/dates'
import type { FoodEntry, FoodInput, Meal, MealInput } from './foodTypes'

// Example data for a first visit (synthetic). Dates are relative, so suggestions show at once.
const ago = (days: number) => localIsoDate(days)
const agoIso = (days: number) => `${ago(days)}T09:00:00.000Z`
const row = (id: string, days: number, p: Omit<FoodInput, 'where' | 'notes'> & Partial<FoodInput>): FoodEntry => ({
  id,
  createdAt: agoIso(days),
  updatedAt: agoIso(days),
  where: '',
  notes: '',
  ...p,
})

export const FOOD_SEED: FoodEntry[] = [
  row('demo-food-1', 60, { name: 'Khao soi', kind: 'dish', cuisine: 'Thai', status: 'want', rating: null, timesHad: 0, lastHad: null, tags: [] }),
  row('demo-food-2', 90, { name: 'Green curry', kind: 'dish', cuisine: 'Thai', status: 'tried', rating: 5, timesHad: 6, lastHad: ago(40), tags: ['vegetables', 'protein'] }),
  row('demo-food-3', 90, { name: 'Pad kra pao', kind: 'dish', cuisine: 'Thai', status: 'tried', rating: 4, timesHad: 3, lastHad: ago(25), tags: ['protein'] }),
  row('demo-food-4', 30, { name: 'Shakshuka', kind: 'recipe', cuisine: 'Middle Eastern', status: 'tried', rating: 4, timesHad: 2, lastHad: ago(5), where: 'Family recipe', tags: ['vegetables', 'protein'] }),
  row('demo-food-5', 14, { name: 'Neighbourhood ramen bar', kind: 'restaurant', cuisine: 'Japanese', status: 'want', rating: null, timesHad: 0, lastHad: null, tags: [] }),
  row('demo-food-6', 45, { name: 'Roast vegetable tray bake', kind: 'recipe', cuisine: '', status: 'tried', rating: 4, timesHad: 4, lastHad: ago(9), tags: ['vegetables'] }),
]

const meal = (id: string, days: number, p: Omit<MealInput, 'date'>): Meal => ({ id, createdAt: agoIso(days), updatedAt: agoIso(days), date: ago(days), ...p })

export const MEAL_SEED: Meal[] = [
  meal('demo-meal-1', 1, { meal: 'dinner', what: 'Pasta with tomato sauce', foodId: null, groups: ['grains'] }),
  meal('demo-meal-2', 2, { meal: 'lunch', what: 'Chicken wrap', foodId: null, groups: ['grains', 'protein'] }),
  meal('demo-meal-3', 3, { meal: 'breakfast', what: 'Yoghurt and berries', foodId: null, groups: ['dairy', 'fruit'] }),
  meal('demo-meal-4', 5, { meal: 'dinner', what: 'Shakshuka', foodId: 'demo-food-4', groups: ['vegetables', 'protein'] }),
]

/** Food entries and the meal log (LIFE-FOOD-001), saved in this browser. */
export function useFood() {
  const food = useLocalCollection<FoodEntry>('food', FOOD_SEED)
  const meals = useLocalCollection<Meal>('meals', MEAL_SEED)
  const { rows: entries, update: updateEntry } = food
  const { add: addMealRow, remove: removeMeal } = meals

  /**
   * Logs a meal. A linked entry counts one more time, gets this date as "last had" (if later)
   * and moves from want-to-try to tried. Returns Undo for the whole change.
   */
  const logMeal = useCallback(
    (input: MealInput): (() => void) => {
      const added = addMealRow(input)
      const linked = input.foodId ? entries.find((e) => e.id === input.foodId) : undefined
      let restore = () => {}
      if (linked) {
        const before = { status: linked.status, timesHad: linked.timesHad, lastHad: linked.lastHad }
        updateEntry(linked.id, {
          status: 'tried',
          timesHad: linked.timesHad + 1,
          lastHad: !linked.lastHad || input.date > linked.lastHad ? input.date : linked.lastHad,
        })
        restore = () => updateEntry(linked.id, before)
      }
      return () => {
        removeMeal(added.id)
        restore()
      }
    },
    [addMealRow, entries, removeMeal, updateEntry]
  )

  return {
    entries,
    meals: meals.rows,
    error: food.error ?? meals.error,
    addEntry: food.add,
    updateEntry,
    deleteEntry: food.remove,
    logMeal,
    deleteMeal: removeMeal,
  }
}
