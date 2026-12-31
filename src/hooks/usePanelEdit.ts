import { useFrozenRow } from '@/hooks/useFrozenRow'
import type { Changes, StoredRow } from '@/hooks/useLocalCollection'
import { useSaveEdit, type Update } from '@/hooks/useSaveEdit'

/**
 * Editing one record in the side panel (LIFE-PANEL-001). The form starts from a copy that holds
 * still while the user types. Saving keeps the panel open, and Undo keeps later typing.
 */
export function usePanelEdit<T extends StoredRow, C extends Changes<T>>(
  id: string | null,
  row: T | undefined,
  update: Update<T>,
  linkLists: readonly (keyof C)[] = []
) {
  const { frozen, refresh } = useFrozenRow(id, row)
  const saveEdit = useSaveEdit<T, C>(update, { linkLists })

  const save = (data: C) => {
    if (!frozen) return
    const show = () => refresh(frozen.id)
    if (saveEdit(frozen, data, 'Changes saved', show)) show()
  }

  return { frozen, deleted: !row && frozen !== undefined, save }
}
