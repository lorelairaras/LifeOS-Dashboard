// ============================================================
// Guarded Undo for a saved edit (LIFE-PANEL-001, FR-PANEL-06).
// Returns an updater for useLocalCollection.update: it restores the fields as they were before
// the save, but only while every saved field still holds the saved value. If anything was
// changed since, it returns null and the row is left alone.
// ============================================================

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Shown when an Undo is refused because the record has moved on. */
export const UNDO_REFUSED = 'Not undone: it changed since then'

/** An empty form field and a field that was never filled in mean the same thing. */
const blank = (v: unknown) => v === undefined || v === null || v === ''

/** A field name in plain words, for messages: `useCase` as "use case". */
export const fieldWords = (field: PropertyKey) =>
  String(field)
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()

/** Only the fields of `data` that differ from `base`, so a save never rewrites untouched fields. */
export function changedFields<C extends object>(base: Partial<C>, data: C): Partial<C> {
  const changed: Partial<C> = {}
  for (const k of Object.keys(data) as (keyof C)[]) {
    if (blank(base[k]) && blank(data[k])) continue
    if (!same(base[k], data[k])) changed[k] = data[k]
  }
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

/**
 * What a save should write, and whether the form is out of date afterwards.
 * `base` is what the form started from, `data` what it holds now and `stored` the saved record,
 * which may have changed since. Fields in `linkLists` hold ids: their order does not matter, and
 * edits are merged. For any other field changed in both places, this save wins.
 */
export function planSave<C extends object>(
  base: C,
  data: C,
  stored: C,
  linkLists: readonly (keyof C)[] = []
): { changed: Partial<C>; stale: boolean } {
  const ids = (record: C, k: keyof C) => (record[k] ?? []) as string[]
  // Only the form's own fields, with id lists in one order so they compare by content.
  const comparable = (record: C): C => {
    const out: Partial<C> = {}
    for (const k of Object.keys(data) as (keyof C)[])
      out[k] = linkLists.includes(k) ? ([...ids(record, k)].sort() as C[keyof C]) : record[k]
    return out as C
  }
  const changed = changedFields<C>(comparable(base), comparable(data))
  for (const k of linkLists)
    if (k in changed)
      changed[k] = mergeList(ids(base, k), ids(data, k), ids(stored, k)) as C[keyof C]
  const after = comparable({ ...stored, ...changed })
  return { changed, stale: Object.keys(changedFields<C>(comparable(data), after)).length > 0 }
}

/**
 * The fields a save replaced although they were also changed elsewhere since the form opened,
 * to a different value. Merged id lists never conflict.
 */
export function conflictingFields<C extends object>(
  base: C,
  changed: Partial<C>,
  stored: C,
  linkLists: readonly (keyof C)[] = []
): (keyof C)[] {
  const elsewhere = changedFields<Partial<C>>(base, stored)
  return (Object.keys(changed) as (keyof C)[]).filter(
    (k) =>
      k in elsewhere &&
      !linkLists.includes(k) &&
      !same(stored[k], changed[k]) &&
      !(blank(stored[k]) && blank(changed[k]))
  )
}

/**
 * Moves a form onto a newer version of its record: fields still equal to `base` take the new
 * value, fields typed since keep their text.
 */
export function rebaseDraft<F extends object>(base: F, typed: F, latest: F): F {
  const out = { ...latest }
  for (const k of Object.keys(typed) as (keyof F)[]) if (!same(typed[k], base[k])) out[k] = typed[k]
  return out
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
