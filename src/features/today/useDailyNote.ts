import { useCallback, useRef, useState } from 'react'
import { readDemoList, writeDemoList } from '@/lib/demoStore'

export interface DailyNote {
  /** The local date, YYYY-MM-DD (one note per day). */
  id: string
  focus: string
  reflection: string
  updatedAt: string
}

const LIST = 'today-notes'

/**
 * Focus and reflection for one day, kept in this browser (and in backups).
 * Each day starts empty, so yesterday's focus never lingers.
 */
export function useDailyNote(date: string): [DailyNote, (changes: Partial<Pick<DailyNote, 'focus' | 'reflection'>>) => void] {
  const [note, setNote] = useState<DailyNote>(
    () =>
      readDemoList<DailyNote>(LIST, []).find((n) => n.id === date) ?? {
        id: date,
        focus: '',
        reflection: '',
        updatedAt: new Date().toISOString(),
      }
  )
  const latest = useRef(note)
  latest.current = note
  const update = useCallback(
    (changes: Partial<Pick<DailyNote, 'focus' | 'reflection'>>) => {
      const next = { ...latest.current, ...changes, updatedAt: new Date().toISOString() }
      latest.current = next
      // Keep the last 90 days; older notes are rarely reopened and storage is small.
      const others = readDemoList<DailyNote>(LIST, []).filter((n) => n.id !== date)
      const kept = [next, ...others].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 90)
      writeDemoList(LIST, kept)
      setNote(next)
    },
    [date]
  )
  return [note, update]
}
