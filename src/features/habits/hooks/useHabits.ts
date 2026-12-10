import { useCallback } from 'react'
import type { Habit, HabitCheck } from '@/types'
import { DEMO_HABITS, DEMO_HABIT_CHECKS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

/** Habits and their daily check-ins, saved in this browser. */
export function useHabits() {
  const habitList = useLocalCollection<Habit>('habits', DEMO_HABITS)
  const checkList = useLocalCollection<HabitCheck>('habit-checks', DEMO_HABIT_CHECKS)
  const { add: addRow, remove: removeHabitRow } = habitList
  const { rows: checks, setRows: setChecks, add: addCheck, remove: removeCheck } = checkList

  const addHabit = useCallback((name: string, emoji?: string) => addRow({ name, emoji }), [addRow])

  // Deleting a habit also removes its check-ins; the returned undo restores both.
  const deleteHabit = useCallback(
    (id: string): (() => void) => {
      const removedChecks = checks.filter((c) => c.habitId === id)
      const undoHabit = removeHabitRow(id)
      setChecks((prev) => prev.filter((c) => c.habitId !== id))
      return () => {
        undoHabit()
        setChecks((prev) => [...prev, ...removedChecks.filter((c) => !prev.some((p) => p.id === c.id))])
      }
    },
    [checks, removeHabitRow, setChecks]
  )

  const toggleCheck = useCallback(
    (habitId: string, date: string) => {
      const existing = checks.find((c) => c.habitId === habitId && c.date === date)
      if (existing) removeCheck(existing.id)
      else addCheck({ habitId, date })
    },
    [checks, addCheck, removeCheck]
  )

  return {
    habits: habitList.rows,
    checks,
    loading: false,
    error: habitList.error ?? checkList.error,
    addHabit,
    deleteHabit,
    toggleCheck,
  }
}
