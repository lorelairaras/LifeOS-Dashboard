import { useEffect, useId, useRef, useState } from 'react'
import { Bookmark, Plus, X } from 'lucide-react'

interface SavedViewsBarProps {
  views: { id: string; name: string }[]
  activeId?: string
  onApply: (id: string) => void
  /** Returns a message when the name cannot be used, or null when saved. */
  onSave: (name: string) => string | null
  onDelete: (id: string, name: string) => void
  /** Shown as "Clear filters" while any filter is in use. */
  onClear?: () => void
}

/**
 * Saved views as buttons, plus "Save view" (LIFE-VIEWS-001). Holds no storage logic: the page
 * passes `useSavedViews` in.
 */
export default function SavedViewsBar({
  views,
  activeId,
  onApply,
  onSave,
  onDelete,
  onClear,
}: SavedViewsBarProps) {
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  // Changes on every refused attempt, so the same message is announced again.
  const [attempt, setAttempt] = useState(0)
  const fieldId = useId()
  const errorId = useId()
  const groupRef = useRef<HTMLDivElement>(null)
  const saveViewRef = useRef<HTMLButtonElement>(null)
  // Where focus goes after the form closes or a view is deleted (WCAG 2.4.3).
  const focusNext = useRef<'save' | number | null>(null)

  useEffect(() => {
    const target = focusNext.current
    if (target === null) return
    focusNext.current = null
    if (target === 'save') {
      saveViewRef.current?.focus()
      return
    }
    const pills = groupRef.current?.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')
    const pill = pills && pills.length > 0 ? pills[Math.min(target, pills.length - 1)] : null
    ;(pill ?? saveViewRef.current)?.focus()
  })

  const close = () => {
    focusNext.current = 'save'
    setNaming(false)
    setProblem(null)
    setName('')
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const p = onSave(name)
    if (p) {
      setProblem(p)
      setAttempt((a) => a + 1)
    } else {
      close()
    }
  }

  return (
    <div
      ref={groupRef}
      className="mb-3 flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label="Saved views"
    >
      {views.map((v, i) => {
        const on = v.id === activeId
        return (
          <span
            key={v.id}
            className={`inline-flex min-h-7 max-w-full items-center rounded-full border text-[13px] ${
              on ? 'border-accent/40 bg-mist text-accent' : 'border-line bg-card text-sec'
            }`}
          >
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onApply(v.id)}
              title={v.name}
              className="inline-flex min-h-7 min-w-0 items-center gap-1 rounded-l-full pl-2.5 pr-1.5 hover:text-ink"
            >
              <Bookmark size={12} aria-hidden="true" className="shrink-0" />
              <span className="max-w-[14rem] truncate">{v.name}</span>
            </button>
            <button
              type="button"
              aria-label={`Delete view: ${v.name}`}
              onClick={() => {
                focusNext.current = i
                onDelete(v.id, v.name)
              }}
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-r-full text-muted hover:text-bad"
            >
              <X size={12} aria-hidden="true" />
            </button>
          </span>
        )
      })}

      {naming ? (
        <form onSubmit={submit} className="flex flex-wrap items-center gap-1.5">
          <label htmlFor={fieldId} className="sr-only">
            Name for this view
          </label>
          <input
            id={fieldId}
            autoFocus
            value={name}
            maxLength={60}
            onChange={(e) => {
              setName(e.target.value)
              setProblem(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation()
                close()
              }
            }}
            aria-invalid={problem ? true : undefined}
            aria-describedby={problem ? errorId : undefined}
            placeholder="View name"
            className="h-7 w-40 rounded border border-line bg-card px-2 text-[13px] text-ink placeholder:text-muted focus:border-accent"
          />
          <button
            type="submit"
            className="h-7 rounded border border-line bg-card px-2.5 text-[13px] font-medium text-ink hover:bg-hover"
          >
            Save
          </button>
          <button
            type="button"
            onClick={close}
            className="h-7 rounded px-2 text-[13px] text-sec hover:text-ink"
          >
            Cancel
          </button>
          {problem && (
            <p key={attempt} id={errorId} role="alert" className="w-full text-xs text-bad">
              {problem}
            </p>
          )}
        </form>
      ) : (
        <button
          ref={saveViewRef}
          type="button"
          onClick={() => setNaming(true)}
          className="inline-flex min-h-7 items-center gap-1 rounded-full border border-dashed border-line px-2.5 text-[13px] text-sec hover:bg-hover hover:text-ink"
        >
          <Plus size={12} aria-hidden="true" />
          Save view
        </button>
      )}

      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex min-h-7 items-center rounded px-2 text-[13px] text-accent hover:underline"
        >
          Clear filters
        </button>
      )}
    </div>
  )
}
