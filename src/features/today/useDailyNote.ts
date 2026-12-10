import { useCallback, useEffect, useState } from 'react'
import { readDemoList, writeDemoList } from '@/lib/demoStore'
import { localIsoDate } from '@/features/habits/utils/dates'

export interface DailyNote {
  /** The local date, YYYY-MM-DD (one note per day). */
  id: string
  focus: string
  reflection: string
  updatedAt: string
}

type NoteChanges = Partial<Pick<DailyNote, 'focus' | 'reflection'>>

const LIST = 'today-notes'
const KEEP_DAYS = 90

function load(date: string): DailyNote {
  return (
    readDemoList<DailyNote>(LIST, []).find((n) => n.id === date) ?? {
      id: date,
      focus: '',
      reflection: '',
      updatedAt: new Date().toISOString(),
    }
  )
}

/**
 * Focus and reflection for one day, kept in this browser (and in backups).
 * Each day starts empty, so yesterday's focus never lingers.
 */
export function useDailyNote(date: string): [DailyNote, (changes: NoteChanges) => void] {
  const [note, setNote] = useState<DailyNote>(() => load(date))
  // A new day (the page left open past midnight) loads that day's note.
  const current = note.id === date ? note : load(date)
  if (current !== note) setNote(current)

  const update = useCallback(
    (changes: NoteChanges) => {
      setNote((prev) => {
        const base = prev.id === date ? prev : load(date)
        const next = { ...base, ...changes, id: date, updatedAt: new Date().toISOString() }
        const others = readDemoList<DailyNote>(LIST, []).filter((n) => n.id !== date)
        writeDemoList(LIST, [next, ...others].sort((a, b) => b.id.localeCompare(a.id)).slice(0, KEEP_DAYS))
        return next
      })
    },
    [date]
  )
  return [current, update]
}

/** Today's local date, updated after midnight and when the tab comes back into view. */
export function useToday(): string {
  const [today, setToday] = useState(() => localIsoDate())
  useEffect(() => {
    const refresh = () => setToday(localIsoDate())
    const timer = window.setInterval(refresh, 60_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}
