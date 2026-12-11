import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
  /** Name of the record, for the "Move" button's label (for example the task title). */
  getLabel?: (item: T) => string
  renderCard: (item: T) => React.ReactNode
  /** Adds a record directly into a column. */
  onAddInGroup?: (groupId: string) => void
  /**
   * Turns on moving cards between columns: by dragging, or with the card's Move button, which
   * opens a list of columns (keyboard, screen reader and single-tap alternative, WCAG 2.5.7).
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
  getLabel,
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
  const [menuFor, setMenuFor] = useState<string | null>(null)
  // After a move the card is in another column; focus follows it so keyboard users keep their place.
  const [focusAfterMove, setFocusAfterMove] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!focusAfterMove) return
    rootRef.current
      ?.querySelector<HTMLElement>(`[data-move-for="${CSS.escape(focusAfterMove)}"]`)
      ?.focus()
    setFocusAfterMove(null)
  }, [focusAfterMove, items])

  const moveTo = (id: string, groupId: string) => {
    setMenuFor(null)
    onMoveToGroup?.(id, groupId)
    setFocusAfterMove(id)
  }

  const endDrag = () => {
    dragRef.current = null
    setDraggingId(null)
    setOverGroup(null)
  }

  return (
    <div
      ref={rootRef}
      className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0"
      data-testid={testId}
    >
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
                const id = dragRef.current
                e.preventDefault()
                endDrag()
                if (!id) return
                const item = items.find((i) => getId(i) === id)
                if (item && getGroup(item) !== group.id) onMoveToGroup?.(id, group.id)
              }}
              className={`flex w-[260px] shrink-0 flex-col rounded-panel p-2 transition-colors ${
                isOver ? 'bg-mist ring-2 ring-sage/50' : 'bg-sidebar/70'
              }`}
            >
              <h3 id={headingId} className="mb-2 flex items-center gap-2 px-1 text-sm">
                <span
                  className={`rounded px-1.5 py-px text-xs font-medium ${group.tone ?? 'bg-hover text-sec'}`}
                >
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
                        <MoveButton
                          id={id}
                          name={getLabel?.(item) ?? 'card'}
                          current={group}
                          groups={groups}
                          open={menuFor === id}
                          onOpenChange={(o) => setMenuFor(o ? id : null)}
                          onMove={(g) => moveTo(id, g)}
                        />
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

/**
 * The card's handle: drag it to move the card, or press it (click, tap, Enter or Space) for a
 * list of the other columns. The list is fixed-positioned so the board's scroll area cannot
 * clip it.
 */
function MoveButton({
  id,
  name,
  current,
  groups,
  open,
  onOpenChange,
  onMove,
}: {
  id: string
  name: string
  current: BoardGroup
  groups: BoardGroup[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onMove: (groupId: string) => void
}) {
  const buttonRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)
  const targets = groups.filter((g) => g.id !== current.id)

  // The parent passes a new function each render; a ref keeps the listeners below stable.
  const onOpenChangeRef = useRef(onOpenChange)
  onOpenChangeRef.current = onOpenChange
  const listHeight = targets.length * 40 + 48

  const place = useCallback(() => {
    const box = buttonRef.current?.getBoundingClientRect()
    if (!box) return
    // The card has scrolled out of view: close rather than leave the list floating on its own.
    if (box.bottom < 0 || box.top > window.innerHeight) {
      // Keep keyboard users' place: focus goes back to the handle if it was in the list.
      const hadFocus = menuRef.current?.contains(document.activeElement) ?? false
      onOpenChangeRef.current(false)
      if (hadFocus) buttonRef.current?.focus({ preventScroll: true })
      return
    }
    const width = 208
    setPos({
      top: Math.max(8, Math.min(box.bottom + 4, window.innerHeight - listHeight - 8)),
      left: Math.max(8, Math.min(box.left, window.innerWidth - width - 8)),
    })
  }, [listHeight])

  const close = (refocus: boolean) => {
    onOpenChange(false)
    if (refocus) buttonRef.current?.focus()
  }

  const toggle = () => {
    if (open) return close(false)
    // Place the list under the button before it opens, so it renders in place at once.
    place()
    onOpenChange(true)
  }

  // Focus the first column once the list is on screen.
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLButtonElement>('button')?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t)) {
        onOpenChangeRef.current(false)
      }
    }
    // Follow the button when the page or the board scrolls.
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, place])

  const onMenuKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      close(true)
    } else if (e.key === 'Tab') {
      // Back to the handle first, so Tab continues from the card, not from the top of the page.
      close(true)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      items[(i + step + items.length) % items.length]?.focus()
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      items[e.key === 'Home' ? 0 : items.length - 1]?.focus()
    }
  }

  return (
    <>
      {/* A div with button behaviour, not a <button>: Firefox does not start a drag from a
          <button>, and this handle must both drag and open the list. */}
      <div
        ref={buttonRef}
        role="button"
        tabIndex={0}
        data-drag-handle
        data-move-for={id}
        aria-label={`Move ${name} (now in ${current.label})`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Drag to another column, or press to choose one"
        onClick={toggle}
        // Enter acts on key down and Space on key up, as native buttons do; otherwise the Space
        // key-up would land on the list's first item and move the card at once in some browsers.
        // A held key (auto-repeat) never acts.
        onKeyDown={(e) => {
          if (e.key === ' ') e.preventDefault() // no page scroll
          if (e.key === 'Enter' && !e.repeat) {
            e.preventDefault()
            toggle()
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ') {
            e.preventDefault()
            toggle()
          }
        }}
        className="flex w-6 shrink-0 cursor-grab items-center justify-center rounded text-muted/70 hover:bg-hover hover:text-sec focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing"
      >
        <GripVertical size={14} aria-hidden="true" className="pointer-events-none" />
      </div>
      {open &&
        pos &&
        // Rendered at the page root: inside the draggable card, pressing an item could start a
        // drag of the whole card.
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label={`Move ${name} to`}
            onKeyDown={onMenuKey}
            // Inline style needed: the position comes from the button's place on screen.
            style={{ top: pos.top, left: pos.left }}
            className="fixed z-[55] w-52 rounded-panel border border-line bg-card p-1 shadow-lg"
          >
            <p className="px-2 pb-1 pt-1.5 text-xs text-muted" aria-hidden="true">
              Move to
            </p>
            {targets.map((g) => (
              <button
                key={g.id}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={() => onMove(g.id)}
                className="flex min-h-[36px] w-full items-center rounded px-2 text-left text-sm text-ink hover:bg-hover focus:bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
              >
                {g.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </>
  )
}
