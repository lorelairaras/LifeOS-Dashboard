import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { localIsoDate } from '@/features/habits/utils/dates'

export interface DailyNote {
  /** The local date, YYYY-MM-DD (one note per day). */
  id: string
  focus: string
  reflection: string
  updatedAt: string
}

type NoteText = Pick<DailyNote, 'focus' | 'reflection'>
export type NoteChanges = Partial<NoteText>

const KEEP_DAYS = 90

const NO_NOTES: DailyNote[] = []

/**
 * Focus and reflection for one day, kept in this browser (and in backups).
 * Each day starts empty, so yesterday's focus never lingers. Only the field that was typed in is
 * changed, so two tabs can each write their own part of the day.
 */
export function useDailyNote(date: string) {
  const { rows, setRows, error } = useLocalCollection<DailyNote>('today-notes', NO_NOTES)
  const note = rows.find((n) => n.id === date)

  const shown = useRef(note)
  shown.current = note

  /**
   * Saves one field, or what a function makes of the stored note (null: nothing). Returns the text
   * it replaced, and whether that text had not been shown here yet: another tab wrote it.
   */
  const update = useCallback(
    (change: NoteChanges | ((stored: NoteText) => NoteChanges | null)) => {
      const seen = shown.current
      const replaced: NoteChanges = {}
      let unseen = false
      let saved = true
      const updatedAt = new Date().toISOString()
      setRows((prev) => {
        const current = prev.find((n) => n.id === date) ?? { focus: '', reflection: '' }
        const changes = typeof change === 'function' ? change(current) : change
        if (!changes) {
          saved = false
          return prev
        }
        for (const k of Object.keys(changes) as (keyof NoteChanges)[]) {
          const other = current[k]
          replaced[k] = other
          if (other && other !== (seen?.[k] ?? '') && other !== changes[k]) unseen = true
        }
        return [
          { ...current, ...changes, id: date, updatedAt },
          ...prev.filter((n) => n.id !== date),
        ]
          .sort((a, b) => b.id.localeCompare(a.id))
          .slice(0, KEEP_DAYS)
      })
      return { replaced, unseen, saved }
    },
    [date, setRows]
  )
  return { focus: note?.focus ?? '', reflection: note?.reflection ?? '', update, error }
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
