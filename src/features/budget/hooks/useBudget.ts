import type { BudgetEntry, EntryType } from '@/types'
import { DEMO_BUDGET } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

export type BudgetInput = {
  title: string
  amount: number
  type: EntryType
  category: string
  date: string
  notes?: string
}

/** Budget entries, saved in this browser. */
export function useBudget() {
  const { rows: entries, error, add, update, remove, restore } = useLocalCollection<BudgetEntry>('budget', DEMO_BUDGET)
  return { entries, loading: false, error, addEntry: add, updateEntry: update, deleteEntry: remove, restoreEntry: restore }
}
