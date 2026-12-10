import type { StoredRow } from '@/hooks/useLocalCollection'

// LIFE-FOOD-001 records. Kept on this device only (DEC-030).

export const FOOD_KINDS = ['dish', 'restaurant', 'recipe'] as const
export type FoodKind = (typeof FOOD_KINDS)[number]

export const FOOD_STATUSES = ['tried', 'want'] as const
export type FoodStatus = (typeof FOOD_STATUSES)[number]

export const MEAL_TIMES = ['breakfast', 'lunch', 'dinner', 'snack'] as const
export type MealTime = (typeof MEAL_TIMES)[number]

export const FOOD_GROUPS = ['vegetables', 'fruit', 'protein', 'grains', 'dairy', 'treat'] as const
export type FoodGroup = (typeof FOOD_GROUPS)[number]

export interface FoodEntry extends StoredRow {
  name: string
  kind: FoodKind
  cuisine: string
  status: FoodStatus
  /** 1–5, or null when not rated yet (want-to-try). */
  rating: number | null
  timesHad: number
  /** Local date (YYYY-MM-DD) of the last meal linked to this entry. */
  lastHad: string | null
  /** A place or a recipe source. */
  where: string
  notes: string
  /** Free tags; a food-group name here lets the balance rule suggest it. */
  tags: string[]
}

export interface Meal extends StoredRow {
  /** Local date, YYYY-MM-DD. */
  date: string
  meal: MealTime
  what: string
  foodId: string | null
  groups: FoodGroup[]
}

export type FoodInput = Omit<FoodEntry, keyof StoredRow>
export type MealInput = Omit<Meal, keyof StoredRow>
