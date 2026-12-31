import { useToast } from '@/hooks/useToast'
import type { Changes } from '@/hooks/useLocalCollection'
import {
  conflictingFields,
  fieldWords,
  planSave,
  revertIfUnchanged,
  UNDO_REFUSED,
} from '@/lib/editUndo'
import { isUnsaved } from '@/lib/storedList'

export type Update<T> = (
  id: string,
  changes: Changes<T> | ((row: T) => Changes<T> | null)
) => boolean

interface Options<C> {
  /** Fields holding ids, where additions and removals are merged. */
  linkLists?: readonly (keyof C)[]
  /** Tag lists the form writes in small letters without repeats. That tidying is not an edit. */
  tidiedLists?: readonly (keyof C)[]
}

const tidy = (tags: unknown) =>
  JSON.stringify([
    ...new Set(((tags ?? []) as string[]).map((t) => t.trim().toLowerCase()).filter(Boolean)),
  ])

/**
 * Saves an edited record (LIFE-SAVE-001). Only the fields edited in the form are written, on top
 * of the newest stored record, so a change made elsewhere (another tab, a tick in the list) is
 * kept. When the same field was changed in both places this save wins, and the message offers the
 * other version.
 *
 * The returned function answers false when the record no longer exists: keep the form open then,
 * with a DeletedNotice, so the text is not lost.
 */
export function useSaveEdit<T extends { id: string }, C extends Changes<T>>(
  update: Update<T>,
  { linkLists = [], tidiedLists = [] }: Options<C> = {}
) {
  const toast = useToast()

  /** `base` is the record as it was when the form opened, `data` what the form holds now. */
  return (base: T, data: C, savedMessage: string, onUndone?: () => void): boolean => {
    let before: T | undefined
    let changes: Partial<C> = {}
    let stale = false
    const from = base as unknown as C // C holds a subset of the fields of T.
    const edited = { ...data }
    for (const k of tidiedLists) if (tidy(from[k]) === tidy(data[k])) edited[k] = from[k]
    const saved = update(base.id, (row) => {
      before = row
      const plan = planSave<C>(from, edited, row as unknown as C, linkLists)
      changes = plan.changed
      stale = plan.stale
      return Object.keys(changes).length ? (changes as unknown as Changes<T>) : null
    })
    if (!before) return false
    if (!saved) {
      toast({ message: stale ? 'Showing the latest version' : 'No changes to save' })
      return true
    }

    const previous = before
    const undo = (fields: Partial<C>) => () => {
      const revert = revertIfUnchanged<T, Partial<T>>(previous, fields as unknown as Partial<T>)
      if (update(base.id, revert as (current: T) => Changes<T> | null)) onUndone?.()
      else toast({ message: UNDO_REFUSED })
    }
    const conflicts = conflictingFields<C>(from, changes, previous as unknown as C, linkLists)
    const message = isUnsaved(base.id)
      ? 'Not stored yet: this browser has no room or blocks saving. Keep this tab open'
      : savedMessage
    if (conflicts.length === 0) {
      toast({ message, action: { label: 'Undo', onClick: undo(changes) } })
      return true
    }
    const contested: Partial<C> = {}
    for (const k of conflicts) contested[k] = changes[k]
    toast({
      message: `${message}. Also changed elsewhere: ${conflicts.map(fieldWords).join(', ')}.`,
      important: true,
      action: { label: 'Use the other version', onClick: undo(contested) },
    })
    return true
  }
}
