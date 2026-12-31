import { useSavedText } from '@/hooks/useSavedText'

/** This week's focus line. Written by Weekly Review ("Next week's focus") the week before. */
export function useWeeklyFocus() {
  return { text: useSavedText('lifeos:next-week-focus') }
}
