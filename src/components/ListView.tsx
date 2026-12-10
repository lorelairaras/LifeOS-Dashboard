interface ListViewProps<T> {
  items: T[]
  groups: { id: string; label: string }[]
  getGroup: (item: T) => string
  getId: (item: T) => string
  /** One line for an item. Put its main action (open in the panel) on a button inside. */
  renderRow: (item: T) => React.ReactNode
  /** Accessible name of the whole list. */
  label: string
  testId?: string
}

/**
 * A compact list in labelled groups (LIFE-VIEWS-001). Groups keep the given order; empty groups
 * are hidden. Holds no record logic.
 */
export default function ListView<T>({
  items,
  groups,
  getGroup,
  getId,
  renderRow,
  label,
  testId,
}: ListViewProps<T>) {
  const byGroup = new Map<string, T[]>()
  for (const item of items) {
    const g = getGroup(item)
    byGroup.set(g, [...(byGroup.get(g) ?? []), item])
  }
  return (
    <section aria-label={label} data-testid={testId} className="space-y-5">
      {groups
        .filter((g) => byGroup.has(g.id))
        .map((g) => {
          const rows = byGroup.get(g.id) ?? []
          const headingId = `${testId ?? 'list'}-${g.id}`
          return (
            <div key={g.id}>
              <h3
                id={headingId}
                className="mb-1 flex items-baseline gap-2 px-1 text-xs font-semibold text-sec"
              >
                {g.label}
                <span className="font-normal tabular-nums text-muted">{rows.length}</span>
              </h3>
              <ul
                aria-labelledby={headingId}
                className="divide-y divide-line rounded-panel border border-line bg-card"
              >
                {rows.map((item) => (
                  <li key={getId(item)} className="flex min-h-10 items-center gap-2 px-3 py-1.5">
                    {renderRow(item)}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
    </section>
  )
}
