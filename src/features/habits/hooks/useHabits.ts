import { useCallback } from 'react'
import type { Habit, HabitCheck } from '@/types'
import { DEMO_HABITS, DEMO_HABIT_CHECKS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { newId } from '@/lib/storageCheck'

/** Habits and their daily check-ins, saved in this browser. */
export function useHabits() {
  const habitList = useLocalCollection<Habit>('habits', DEMO_HABITS)
  const checkList = useLocalCollection<HabitCheck>('habit-checks', DEMO_HABIT_CHECKS)
  const { add: addRow, remove: removeHabitRow } = habitList
  const { rows: checks, setRows: setChecks } = checkList

  const addHabit = useCallback((name: string, emoji?: string) => addRow({ name, emoji }), [addRow])

  // Deleting a habit also removes its check-ins; the returned undo restores both.
  const deleteHabit = useCallback(
    (id: string): (() => void) => {
      let removedChecks: HabitCheck[] = []
      const undoHabit = removeHabitRow(id)
      setChecks((prev) => {
        removedChecks = prev.filter((c) => c.habitId === id)
        return prev.filter((c) => c.habitId !== id)
      })
      return () => {
        undoHabit()
        setChecks((prev) => [
          ...prev,
          ...removedChecks.filter((c) => !prev.some((p) => p.id === c.id)),
        ])
      }
    },
    [removeHabitRow, setChecks]
  )

  const toggleCheck = useCallback(
    (habitId: string, date: string) => {
      // What the user saw decides whether this is a tick or an untick; the newest list is changed.
      const isIt = (c: HabitCheck) => c.habitId === habitId && c.date === date
      const untick = checks.some(isIt)
      setChecks((prev) => {
        if (untick) return prev.filter((c) => !isIt(c))
        const now = new Date().toISOString()
        return prev.some(isIt)
          ? prev
          : [...prev, { id: newId(), habitId, date, createdAt: now, updatedAt: now }]
      })
    },
    [checks, setChecks]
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
