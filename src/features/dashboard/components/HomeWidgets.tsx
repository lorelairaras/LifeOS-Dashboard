import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, Eye, EyeOff, LayoutGrid } from 'lucide-react'
import Button from '@/components/Button'
import {
  DEFAULT_HOME_LAYOUT,
  HOME_WIDGETS,
  moveHomeWidget,
  setHomeWidgetHidden,
  type HomeWidgetId,
} from '@/features/dashboard/homeLayout'
import { useHomeLayout } from '@/features/dashboard/useHomeLayout'

const info = (id: HomeWidgetId) => HOME_WIDGETS.find((w) => w.id === id)!

const controlClass =
  'inline-flex min-h-[32px] items-center gap-1 rounded px-2 text-[13px] text-sec hover:bg-hover hover:text-ink disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent'

/**
 * The blocks on Home in the owner's order (LIFE-HOME-001). "Customize home" shows buttons to
 * move and hide blocks: buttons, not dragging, so it works with a keyboard and on touch screens.
 */
export default function HomeWidgets({ blocks }: { blocks: Record<HomeWidgetId, ReactNode> }) {
  const { layout, setLayout } = useHomeLayout()
  const [editing, setEditing] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  // After a move the block's buttons are in a new place: keep focus on the one just used.
  const [refocus, setRefocus] = useState<string | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!refocus) return
    const root = listRef.current
    const el = root?.querySelector<HTMLButtonElement>(`[data-control="${refocus}"]`)
    if (el && !el.disabled) el.focus()
    else {
      // At the top or bottom now: the other direction is the useful next step.
      const [id, dir] = refocus.split(':')
      const other = dir === 'up' ? 'down' : 'up'
      root?.querySelector<HTMLButtonElement>(`[data-control="${id}:${other}"]`)?.focus()
    }
    setRefocus(null)
  }, [refocus, layout])

  const visible = layout.order.filter((id) => !layout.hidden.includes(id))
  const hidden = layout.order.filter((id) => layout.hidden.includes(id))
  const isDefault = JSON.stringify(layout) === JSON.stringify(DEFAULT_HOME_LAYOUT)

  const move = (id: HomeWidgetId, step: -1 | 1) => {
    setLayout(moveHomeWidget(layout, id, step))
    setAnnouncement(`${info(id).label} moved ${step < 0 ? 'up' : 'down'}.`)
    setRefocus(`${id}:${step < 0 ? 'up' : 'down'}`)
  }
  const hide = (id: HomeWidgetId) => {
    setLayout(setHomeWidgetHidden(layout, id, true))
    setAnnouncement(`${info(id).label} hidden.`)
    setRefocus(`${id}:show`)
  }
  const show = (id: HomeWidgetId) => {
    setLayout(setHomeWidgetHidden(layout, id, false))
    setAnnouncement(`${info(id).label} shown.`)
    setRefocus(`${id}:hide`)
  }

  return (
    <div ref={listRef}>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        {editing && (
          <p className="mr-auto text-sm text-sec">
            Move or hide blocks. Your layout is kept in this browser.
          </p>
        )}
        {editing && !isDefault && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setLayout(null)
              setAnnouncement('Home layout reset.')
            }}
          >
            Reset layout
          </Button>
        )}
        <Button
          variant={editing ? 'primary' : 'ghost'}
          size="sm"
          aria-pressed={editing}
          onClick={() => setEditing((e) => !e)}
        >
          <LayoutGrid size={14} aria-hidden="true" />
          {editing ? 'Done' : 'Customize home'}
        </Button>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {visible.length === 0 && (
        <p className="py-6 text-sm text-sec">
          All blocks are hidden. Choose Customize home to show them again.
        </p>
      )}

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
        {visible.map((id, i) => (
          <div key={id} className={info(id).wide ? 'lg:col-span-2' : undefined}>
            {editing && (
              <div
                role="group"
                aria-label={`${info(id).label} block`}
                className="mb-2 flex flex-wrap items-center gap-1 rounded border border-dashed border-line px-2 py-1"
              >
                <span className="mr-auto text-[13px] font-medium text-ink">{info(id).label}</span>
                <button
                  type="button"
                  data-control={`${id}:up`}
                  disabled={i === 0}
                  onClick={() => move(id, -1)}
                  aria-label={`Move ${info(id).label} up`}
                  className={controlClass}
                >
                  <ArrowUp size={14} aria-hidden="true" />
                  Up
                </button>
                <button
                  type="button"
                  data-control={`${id}:down`}
                  disabled={i === visible.length - 1}
                  onClick={() => move(id, 1)}
                  aria-label={`Move ${info(id).label} down`}
                  className={controlClass}
                >
                  <ArrowDown size={14} aria-hidden="true" />
                  Down
                </button>
                <button
                  type="button"
                  data-control={`${id}:hide`}
                  onClick={() => hide(id)}
                  aria-label={`Hide ${info(id).label}`}
                  className={controlClass}
                >
                  <EyeOff size={14} aria-hidden="true" />
                  Hide
                </button>
              </div>
            )}
            {blocks[id]}
          </div>
        ))}
      </div>

      {editing && hidden.length > 0 && (
        <section aria-labelledby="hidden-blocks-heading" className="mt-10">
          <h2
            id="hidden-blocks-heading"
            className="mb-2 border-b border-line pb-1.5 text-sm font-semibold text-ink"
          >
            Hidden blocks
          </h2>
          <ul className="flex flex-wrap gap-2">
            {hidden.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  data-control={`${id}:show`}
                  onClick={() => show(id)}
                  aria-label={`Show ${info(id).label}`}
                  className={`${controlClass} border border-line`}
                >
                  <Eye size={14} aria-hidden="true" />
                  {info(id).label}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
