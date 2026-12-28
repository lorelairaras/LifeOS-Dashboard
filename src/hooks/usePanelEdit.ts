import { useToast } from '@/hooks/useToast'
import { useFrozenRow } from '@/hooks/useFrozenRow'
import type { Changes, StoredRow } from '@/hooks/useLocalCollection'
import { planSave, revertIfUnchanged, UNDO_REFUSED } from '@/lib/editUndo'

type Update<T> = (id: string, changes: Changes<T> | ((row: T) => Changes<T> | null)) => boolean

/**
 * Editing one record in the side panel (LIFE-PANEL-001). The form starts from a copy that holds
 * still while the user types. Saving writes only the fields edited here, so a change made
 * elsewhere (another tab, a tick in the list) is kept. Undo is guarded.
 * `linkLists` names fields holding ids, where additions and removals are merged.
 */
export function usePanelEdit<T extends StoredRow, C extends Changes<T>>(
  id: string | null,
  row: T | undefined,
  update: Update<T>,
  linkLists: readonly (keyof C)[] = []
) {
  const toast = useToast()
  const { frozen, formKey, refresh, markSaved } = useFrozenRow(id, row)

  const save = (data: C) => {
    if (!row || !frozen) return
    const { changed, stale } = planSave<C>(
      frozen as unknown as C,
      data,
      row as unknown as C,
      linkLists
    )
    if (Object.keys(changed).length === 0) {
      toast({ message: stale ? 'Showing the latest version' : 'No changes to save' })
      if (stale) refresh(row.id)
      return
    }
    const before = row
    // `changed` holds a subset of the fields in C, which are all fields of T.
    const changes = changed as unknown as Changes<T>
    update(row.id, changes)
    // The form restarts only when the stored record differs from what it shows.
    if (stale) refresh(row.id)
    else markSaved(changes as Partial<T>)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => {
          const undo = revertIfUnchanged<T, Partial<T>>(before, changes as Partial<T>)
          if (update(before.id, undo as (current: T) => Changes<T> | null)) refresh(before.id)
          else toast({ message: UNDO_REFUSED })
        },
      },
    })
  }

  return { frozen, formKey, save }
}
