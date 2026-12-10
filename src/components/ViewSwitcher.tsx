import { Table2, Columns3, List } from 'lucide-react'
import type { ViewMode } from '@/hooks/useViewMode'
import { rovingKeyHandler } from '@/hooks/rovingKeys'

interface ViewSwitcherProps {
  mode: ViewMode
  onChange: (mode: ViewMode) => void
  /** Optional controls shown on the right (filters, New button). */
  children?: React.ReactNode
}

const views: { id: ViewMode; label: string; icon: React.ElementType }[] = [
  { id: 'table', label: 'Table', icon: Table2 },
  { id: 'board', label: 'Board', icon: Columns3 },
  { id: 'list', label: 'List', icon: List },
]
const viewIds = views.map((v) => v.id)

/** Notion-style view tabs that sit above a database. */
export default function ViewSwitcher({ mode, onChange, children }: ViewSwitcherProps) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-line">
      <div
        role="tablist"
        aria-label="View"
        className="-mb-px flex gap-1"
        onKeyDown={rovingKeyHandler(viewIds, mode, onChange)}
      >
        {views.map(({ id, label, icon: Icon }) => {
          const active = mode === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(id)}
              className={`flex min-h-[40px] items-center gap-1.5 border-b-2 px-2 text-sm transition-colors ${
                active
                  ? 'border-ink font-medium text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              <Icon size={15} strokeWidth={1.75} aria-hidden="true" />
              {label}
            </button>
          )
        })}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 pb-1.5">{children}</div>}
    </div>
  )
}
