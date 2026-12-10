// ============================================================
// Guarded Undo for a saved edit (LIFE-PANEL-001, FR-PANEL-06).
// Returns an updater for useLocalCollection.update: it restores the fields as they were before
// the save, but only while every saved field still holds the saved value. If anything was
// changed since, it returns null and the row is left alone.
// ============================================================

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

export function revertIfUnchanged<T extends object, C extends Partial<T>>(before: T, saved: C) {
  const keys = Object.keys(saved) as (keyof T)[]
  return (current: T): Partial<T> | null => {
    if (!keys.every((k) => same(current[k], (saved as Partial<T>)[k]))) return null
    const restore: Partial<T> = {}
    for (const k of keys) restore[k] = before[k]
    return restore
  }
}
