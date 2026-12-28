import type { Goal } from '@/types'
import { useLocalCollection, type StoredRow } from '@/hooks/useLocalCollection'

export type GoalInput = Omit<Goal, keyof StoredRow>

// Goals start empty: an invented goal would be worse than none.
const NO_GOALS: Goal[] = []

/** Goals, saved in this browser. */
export function useGoals() {
  const {
    rows: goals,
    error,
    add,
    update,
    remove,
    undoAdd,
  } = useLocalCollection<Goal>('goals', NO_GOALS)
  return {
    goals,
    error,
    addGoal: add,
    updateGoal: update,
    deleteGoal: remove,
    undoAddGoal: undoAdd,
  }
}
