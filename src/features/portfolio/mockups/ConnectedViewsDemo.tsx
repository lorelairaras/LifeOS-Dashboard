import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Columns3, List, Table2 } from 'lucide-react'

// Landing page demo (LIFE-LANDING-001): one set of records shown as a board, a table or a
// list. Changing a status in any view changes it everywhere, as in the real workspace.
// Sample data only; nothing is saved.

type Status = 'planned' | 'in_progress' | 'done'
type View = 'board' | 'table' | 'list'

interface DemoItem {
  id: string
  title: string
  area: 'Project' | 'Learning'
  status: Status
}

const START: DemoItem[] = [
  { id: 'd1', title: 'Research product discovery', area: 'Learning', status: 'planned' },
  { id: 'd2', title: 'Improve LifeOS navigation', area: 'Project', status: 'in_progress' },
  { id: 'd3', title: 'Practice SQL joins', area: 'Learning', status: 'in_progress' },
  { id: 'd4', title: 'Write project brief', area: 'Project', status: 'done' },
]

const STATUS_LABEL: Record<Status, string> = {
  planned: 'Planned',
  in_progress: 'In progress',
  done: 'Done',
}
const STATUSES: Status[] = ['planned', 'in_progress', 'done']

const VIEWS: { id: View; label: string; Icon: typeof List }[] = [
  { id: 'board', label: 'Board', Icon: Columns3 },
  { id: 'table', label: 'Table', Icon: Table2 },
  { id: 'list', label: 'List', Icon: List },
]

const tone: Record<Status, string> = {
  planned: 'bg-hover text-sec',
  in_progress: 'bg-mist text-ink',
  done: 'bg-sage/15 text-ink',
}

function StatusSelect({
  item,
  onChange,
}: {
  item: DemoItem
  onChange: (id: string, status: Status) => void
}) {
  return (
    <select
      aria-label={`Status of ${item.title}`}
      data-item={item.id}
      value={item.status}
      onChange={(e) => onChange(item.id, e.target.value as Status)}
      className={`min-h-[36px] rounded border border-muted px-2 text-[13px] ${tone[item.status]}`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  )
}

export default function ConnectedViewsDemo() {
  const [items, setItems] = useState(START)
  const [view, setView] = useState<View>('board')
  const headingId = useId()
  const done = items.filter((i) => i.status === 'done').length
  const rootRef = useRef<HTMLDivElement>(null)
  const changed = useRef<string | null>(null)
  const setStatus = (id: string, status: Status) => {
    changed.current = id
    setItems((all) => all.map((i) => (i.id === id ? { ...i, status } : i)))
  }

  // On the board a status change moves the card to another column, which remounts its select.
  // Put focus back on it so a keyboard user can keep changing the status.
  useLayoutEffect(() => {
    const id = changed.current
    changed.current = null
    const active = document.activeElement
    if (!id || (active && active !== document.body)) return
    rootRef.current?.querySelector<HTMLSelectElement>(`select[data-item="${id}"]`)?.focus()
  }, [items])

  return (
    <div
      ref={rootRef}
      role="group"
      aria-labelledby={headingId}
      className="overflow-hidden rounded-panel border border-line bg-paper shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-sidebar px-4 py-3">
        <div>
          <p id={headingId} className="text-sm font-semibold text-ink">
            My current work
          </p>
          <p aria-live="polite" className="text-[13px] text-sec">
            {done} of {items.length} done
          </p>
        </div>
        <div
          role="group"
          aria-label="View"
          className="flex gap-1 rounded border border-line bg-paper p-0.5"
        >
          {VIEWS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded px-3 text-[13px] ${
                view === id ? 'bg-ink text-paper' : 'text-sec hover:bg-hover hover:text-ink'
              }`}
            >
              <Icon size={14} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {view === 'board' && (
          <div className="grid gap-3 sm:grid-cols-3">
            {STATUSES.map((s) => {
              const inColumn = items.filter((i) => i.status === s)
              return (
                <div key={s} role="group" aria-labelledby={`${headingId}-${s}`}>
                  <h4 id={`${headingId}-${s}`} className="mb-2 text-[13px] font-medium text-sec">
                    {STATUS_LABEL[s]} · {inColumn.length}
                  </h4>
                  <ul role="list" className="flex min-h-[3rem] flex-col gap-2">
                    {inColumn.map((i) => (
                      <li key={i.id} className="rounded border border-line bg-paper p-3">
                        <p className="text-sm text-ink">{i.title}</p>
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <span className="text-[12px] text-muted">{i.area}</span>
                          <StatusSelect item={i} onChange={setStatus} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}

        {view === 'table' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">My current work as a table</caption>
              <thead>
                <tr className="border-b border-line text-[13px] text-sec">
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Task
                  </th>
                  <th scope="col" className="py-2 pr-3 font-medium">
                    Area
                  </th>
                  <th scope="col" className="py-2 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id} className="border-b border-line last:border-0">
                    <td className="py-2 pr-3 text-ink">{i.title}</td>
                    <td className="py-2 pr-3 text-sec">{i.area}</td>
                    <td className="py-2">
                      <StatusSelect item={i} onChange={setStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {view === 'list' && (
          <ul role="list" className="divide-y divide-line">
            {items.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span
                  className={`text-sm ${i.status === 'done' ? 'text-muted line-through' : 'text-ink'}`}
                >
                  {i.title}
                </span>
                <StatusSelect item={i} onChange={setStatus} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="border-t border-line px-4 py-2 text-[12px] text-muted">
        Sample tasks. Changes here are not saved.
      </p>
    </div>
  )
}
