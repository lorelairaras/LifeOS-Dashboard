import { rovingKeyHandler } from '@/hooks/rovingKeys'

export interface TabItem<T extends string> {
  id: T
  label: string
  /** Shown after the label, e.g. a count. */
  badge?: string | number
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[]
  value: T
  onChange: (id: T) => void
  /** Accessible name of the tab list. */
  label: string
  /** Prefix for tab and panel ids: tabs are `${idBase}-tab-${id}`, panels `${idBase}-panel-${id}`. */
  idBase: string
  /** Controls shown on the right (filters, actions). */
  children?: React.ReactNode
}

/** Underlined tabs with arrow-key movement. Pair each panel with `tabPanelProps` (tabs.utils). */
export default function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idBase,
  children,
}: TabsProps<T>) {
  const ids = tabs.map((t) => t.id)
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line">
      <div
        role="tablist"
        aria-label={label}
        className="-mb-px flex gap-1 overflow-x-auto"
        onKeyDown={rovingKeyHandler(ids, value, onChange)}
      >
        {tabs.map((t) => {
          const active = t.id === value
          return (
            <button
              key={t.id}
              id={`${idBase}-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              // Only the active panel is rendered, so only the active tab points at one.
              aria-controls={active ? `${idBase}-panel-${t.id}` : undefined}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(t.id)}
              className={`flex min-h-[40px] shrink-0 items-center gap-1.5 border-b-2 px-2 text-sm transition-colors ${
                active
                  ? 'border-ink font-medium text-ink'
                  : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
              {t.badge !== undefined && (
                <span className="tabular-nums text-xs text-muted">{t.badge}</span>
              )}
            </button>
          )
        })}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2 pb-1.5">{children}</div>}
    </div>
  )
}
