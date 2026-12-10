export interface BoardGroup {
  id: string
  label: string
  /** Tag classes for the column label (tinted fill + text). */
  tone?: string
}

interface BoardViewProps<T> {
  items: T[]
  groups: BoardGroup[]
  getGroup: (item: T) => string
  getId: (item: T) => string
  renderCard: (item: T) => React.ReactNode
  /** Adds a record directly into a column. */
  onAddInGroup?: (groupId: string) => void
  label: string
  testId?: string
}

/** Generic Kanban board: one column per group, cards rendered by the feature. */
export default function BoardView<T>({
  items,
  groups,
  getGroup,
  getId,
  renderCard,
  onAddInGroup,
  label,
  testId,
}: BoardViewProps<T>) {
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-testid={testId}>
      <div role="list" aria-label={label} className="flex min-w-max gap-3">
        {groups.map((group) => {
          const groupItems = items.filter((item) => getGroup(item) === group.id)
          const headingId = `board-${group.id}`
          return (
            <section
              key={group.id}
              role="listitem"
              aria-labelledby={headingId}
              className="flex w-[260px] shrink-0 flex-col rounded-panel bg-sidebar/70 p-2"
            >
              <h3 id={headingId} className="mb-2 flex items-center gap-2 px-1 text-sm">
                <span className={`rounded px-1.5 py-px text-xs font-medium ${group.tone ?? 'bg-hover text-sec'}`}>
                  {group.label}
                </span>
                <span className="text-xs tabular-nums text-muted">{groupItems.length}</span>
              </h3>
              <ul role="list" className="flex flex-col gap-1.5">
                {groupItems.map((item) => (
                  <li key={getId(item)}>{renderCard(item)}</li>
                ))}
              </ul>
              {onAddInGroup && (
                <button
                  type="button"
                  onClick={() => onAddInGroup(group.id)}
                  aria-label={`New in ${group.label}`}
                  className="mt-1.5 flex min-h-[36px] items-center gap-1.5 rounded px-2 text-left text-sm text-muted hover:bg-hover hover:text-ink"
                >
                  <span aria-hidden="true">+</span> New
                </button>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
