import { useRef, useState } from 'react'
import { GripVertical } from 'lucide-react'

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
  /**
   * Turns on drag and drop between columns. Each card's edit form stays the
   * non-drag way to change its column (keyboard, touch, switch users).
   */
  onMoveToGroup?: (id: string, groupId: string) => void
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
  onMoveToGroup,
  label,
  testId,
}: BoardViewProps<T>) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overGroup, setOverGroup] = useState<string | null>(null)
  // A ref, not state, decides whether a column accepts the drop: state set in dragstart
  // has not re-rendered yet when the first dragover arrives.
  const dragRef = useRef<string | null>(null)
  const canDrag = Boolean(onMoveToGroup)

  const endDrag = () => {
    dragRef.current = null
    setDraggingId(null)
    setOverGroup(null)
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" data-testid={testId}>
      <div role="list" aria-label={label} className="flex min-w-max gap-3">
        {groups.map((group) => {
          const groupItems = items.filter((item) => getGroup(item) === group.id)
          const headingId = `board-${group.id}`
          const isOver = overGroup === group.id && draggingId !== null
          return (
            <section
              key={group.id}
              role="listitem"
              aria-labelledby={headingId}
              data-group={group.id}
              onDragOver={(e) => {
                if (!canDrag || dragRef.current === null) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                if (overGroup !== group.id) setOverGroup(group.id)
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverGroup(null)
              }}
              onDrop={(e) => {
                const id = dragRef.current ?? e.dataTransfer.getData('text/plain')
                e.preventDefault()
                endDrag()
                const item = items.find((i) => getId(i) === id)
                if (item && getGroup(item) !== group.id) onMoveToGroup?.(id, group.id)
              }}
              className={`flex w-[260px] shrink-0 flex-col rounded-panel p-2 transition-colors ${
                isOver ? 'bg-mist ring-2 ring-sage/50' : 'bg-sidebar/70'
              }`}
            >
              <h3 id={headingId} className="mb-2 flex items-center gap-2 px-1 text-sm">
                <span className={`rounded px-1.5 py-px text-xs font-medium ${group.tone ?? 'bg-hover text-sec'}`}>
                  {group.label}
                </span>
                <span className="text-xs tabular-nums text-muted">{groupItems.length}</span>
              </h3>
              <ul role="list" className="flex min-h-[8px] flex-col gap-1.5">
                {groupItems.map((item) => {
                  const id = getId(item)
                  return (
                    <li
                      key={id}
                      draggable={canDrag}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', id)
                        e.dataTransfer.effectAllowed = 'move'
                        dragRef.current = id
                        // Changing the dragged element inside dragstart can cancel the drag in Chromium.
                        setTimeout(() => setDraggingId(id), 0)
                      }}
                      onDragEnd={endDrag}
                      className={`group/card flex items-stretch gap-0.5 ${draggingId === id ? 'opacity-40' : ''} transition-opacity`}
                    >
                      {canDrag && (
                        // Buttons inside a card (its title, actions) do not start a drag in every
                        // browser, so the grip gives a reliable place to grab. Hidden from screen
                        // readers: the card's edit form is their way to move it.
                        <span
                          aria-hidden="true"
                          data-drag-handle
                          title="Drag to another column"
                          className="flex w-3 shrink-0 cursor-grab items-center justify-center rounded text-muted/60 hover:bg-hover hover:text-sec active:cursor-grabbing group-hover/card:text-muted"
                        >
                          <GripVertical size={12} className="pointer-events-none" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">{renderCard(item)}</div>
                    </li>
                  )
                })}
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
