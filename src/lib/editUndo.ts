// ============================================================
// Guarded Undo for a saved edit (LIFE-PANEL-001, FR-PANEL-06).
// Returns an updater for useLocalCollection.update: it restores the fields as they were before
// the save, but only while every saved field still holds the saved value. If anything was
// changed since, it returns null and the row is left alone.
// ============================================================

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Shown when an Undo is refused because the record has moved on. */
export const UNDO_REFUSED = 'Not undone: it changed after you saved'

/** Only the fields of `data` that differ from `base`, so a save never rewrites untouched fields. */
export function changedFields<C extends object>(base: Partial<C>, data: C): Partial<C> {
  const changed: Partial<C> = {}
  for (const k of Object.keys(data) as (keyof C)[])
    if (!same(base[k], data[k])) changed[k] = data[k]
  return changed
}

/**
 * Applies the additions and removals made here (`base` to `edited`) to the `stored` list, so items
 * added or removed elsewhere in the meantime are kept.
 */
export function mergeList(base: string[], edited: string[], stored: string[]): string[] {
  const kept = stored.filter((x) => edited.includes(x) || !base.includes(x))
  return [...kept, ...edited.filter((x) => !base.includes(x) && !kept.includes(x))]
}

export function revertIfUnchanged<T extends object, C extends Partial<T>>(before: T, saved: C) {
  const keys = Object.keys(saved) as (keyof T)[]
  return (current: T): Partial<T> | null => {
    if (!keys.every((k) => same(current[k], (saved as Partial<T>)[k]))) return null
    const restore: Partial<T> = {}
    for (const k of keys) restore[k] = before[k]
    return restore
  }
}
