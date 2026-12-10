import { useId, useState } from 'react'
import { Bookmark, Plus, X } from 'lucide-react'

interface SavedViewsBarProps {
  views: { id: string; name: string }[]
  activeId?: string
  onApply: (id: string) => void
  /** Returns a message when the name cannot be used, or null when saved. */
  onSave: (name: string) => string | null
  onDelete: (id: string, name: string) => void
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
}: SavedViewsBarProps) {
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState('')
  const [problem, setProblem] = useState<string | null>(null)
  const fieldId = useId()
  const errorId = useId()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const p = onSave(name)
    setProblem(p)
    if (!p) {
      setName('')
      setNaming(false)
    }
  }

  return (
    <div className="mb-3 flex flex-wrap items-center gap-1.5" role="group" aria-label="Saved views">
      {views.map((v) => {
        const on = v.id === activeId
        return (
          <span
            key={v.id}
            className={`inline-flex min-h-7 items-center rounded-full border text-[13px] ${
              on ? 'border-accent/40 bg-mist text-accent' : 'border-line bg-card text-sec'
            }`}
          >
            <button
              type="button"
              aria-pressed={on}
              onClick={() => onApply(v.id)}
              className="inline-flex min-h-7 items-center gap-1 rounded-l-full pl-2.5 pr-1.5 hover:text-ink"
            >
              <Bookmark size={12} aria-hidden="true" />
              {v.name}
            </button>
            <button
              type="button"
              aria-label={`Delete view: ${v.name}`}
              onClick={() => onDelete(v.id, v.name)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-r-full text-muted hover:text-bad"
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
                setNaming(false)
                setProblem(null)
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
            onClick={() => {
              setNaming(false)
              setProblem(null)
            }}
            className="h-7 rounded px-2 text-[13px] text-sec hover:text-ink"
          >
            Cancel
          </button>
          {problem && (
            <p id={errorId} role="alert" className="w-full text-xs text-bad">
              {problem}
            </p>
          )}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setNaming(true)}
          className="inline-flex min-h-7 items-center gap-1 rounded-full border border-dashed border-line px-2.5 text-[13px] text-sec hover:bg-hover hover:text-ink"
        >
          <Plus size={12} aria-hidden="true" />
          Save view
        </button>
      )}
    </div>
  )
}
