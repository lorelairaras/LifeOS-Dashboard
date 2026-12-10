import { useCallback, useState } from 'react'

// Written by Weekly Review ("Next week's focus"), so last week's answer is this week's focus.
const KEY = 'lifeos:next-week-focus'

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

/** This week's focus line, kept in this browser. */
export function useWeeklyFocus() {
  const [text, setText] = useState(read)
  const updateFocus = useCallback((value: string) => {
    setText(value)
    try {
      localStorage.setItem(KEY, value)
    } catch {
      // Storage blocked: keep it for this visit.
    }
  }, [])
  return { text, updateFocus }
}
