import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  Library,
  UtensilsCrossed,
  Music,
  Clapperboard,
  Search,
  LayoutDashboard,
  CheckSquare,
  Sparkles,
  Briefcase,
  Wallet,
  FolderKanban,
  Settings,
  Sun,
  CalendarCheck,
  Flame,
  Files,
  Target,
} from 'lucide-react'

export interface PaletteItem {
  id: string
  label: string
  /** Short description shown under the label. */
  sublabel: string
  /** Extra text that search matches but does not show (e.g. a page's body). */
  keywords?: string
  /** Runs instead of navigating (for actions such as "New page"). */
  run?: () => void
  icon: React.ElementType
  path: string
}

// sublabel is a short description shown under each command in the palette
const COMMANDS: PaletteItem[] = [
  {
    id: 'home',
    label: 'Home',
    sublabel: 'Your daily overview',
    icon: LayoutDashboard,
    path: '/dashboard',
  },
  { id: 'today', label: 'Today', sublabel: 'Plan your day', icon: Sun, path: '/dashboard/today' },
  {
    id: 'calendar',
    label: 'Calendar',
    sublabel: 'Month, week and day: tasks, follow-ups, habits, meals',
    icon: CalendarDays,
    path: '/dashboard/calendar',
  },
  {
    id: 'tasks',
    label: 'Tasks',
    sublabel: 'Track what needs doing',
    icon: CheckSquare,
    path: '/dashboard/tasks',
  },
  {
    id: 'prompts',
    label: 'Prompts',
    sublabel: 'Your AI prompt library',
    icon: Sparkles,
    path: '/dashboard/prompts',
  },
  {
    id: 'projects',
    label: 'Projects',
    sublabel: 'Document your work',
    icon: FolderKanban,
    path: '/dashboard/projects',
  },
  {
    id: 'goals',
    label: 'Goals',
    sublabel: 'What you are working towards',
    icon: Target,
    path: '/dashboard/goals',
  },
  {
    id: 'budget',
    label: 'Budget',
    sublabel: 'Income and expenses',
    icon: Wallet,
    path: '/dashboard/budget',
  },
  {
    id: 'jobs',
    label: 'Job Tracker',
    sublabel: 'Applications & follow-ups',
    icon: Briefcase,
    path: '/dashboard/jobs',
  },
  {
    id: 'review',
    label: 'Weekly Review',
    sublabel: 'Look back, plan ahead',
    icon: CalendarCheck,
    path: '/dashboard/review',
  },
  {
    id: 'habits',
    label: 'Habits',
    sublabel: 'Daily streaks',
    icon: Flame,
    path: '/dashboard/habits',
  },
  {
    id: 'food',
    label: 'Food',
    sublabel: 'Favourites, meal log, what to eat next',
    icon: UtensilsCrossed,
    path: '/dashboard/food',
  },
  {
    id: 'music',
    label: 'Music',
    sublabel: 'Albums, artists, what to listen to next',
    icon: Music,
    path: '/dashboard/music',
  },
  {
    id: 'watch',
    label: 'Watch & Read',
    sublabel: 'Anime, manga, manhwa and more',
    icon: Clapperboard,
    path: '/dashboard/watch',
  },
  {
    id: 'library',
    label: 'Library',
    sublabel: 'Your saved sites and tools',
    icon: Library,
    path: '/dashboard/library',
  },
  {
    id: 'pages',
    label: 'Pages',
    sublabel: 'Notes, plans and docs',
    icon: Files,
    path: '/dashboard/pages',
  },
  { id: 'settings', label: 'Settings', sublabel: '', icon: Settings, path: '/dashboard/settings' },
]

interface CommandPaletteProps {
  onClose: () => void
  /** Extra results from the app, such as pages, listed after the built-in commands. */
  extraItems?: PaletteItem[]
  /** Actions listed first, with or without a query (e.g. "New page"). */
  actions?: PaletteItem[]
}

export default function CommandPalette({
  onClose,
  extraItems = [],
  actions = [],
}: CommandPaletteProps) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  const q = query.trim().toLowerCase()
  const matches = (c: PaletteItem) =>
    c.label.toLowerCase().includes(q) ||
    c.sublabel.toLowerCase().includes(q) ||
    Boolean(c.keywords?.toLowerCase().includes(q))
  const all = [...actions, ...COMMANDS, ...extraItems]
  const filtered = q ? all.filter(matches) : [...actions, ...COMMANDS]

  const go = useCallback(
    (item: PaletteItem) => {
      onClose()
      if (item.run) item.run()
      else navigate(item.path)
    },
    [navigate, onClose]
  )

  // Capture the opener during the first render (autoFocus moves focus before effects run),
  // and return focus to it when the palette closes.
  const [opener] = useState(() =>
    document.activeElement instanceof HTMLElement ? document.activeElement : null
  )
  useEffect(() => {
    return () => {
      if (opener?.isConnected) opener.focus()
    }
  }, [opener])

  // Capture phase + stopPropagation: Escape closes only the palette, never a dialog beneath it.
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handler, true)
    return () => window.removeEventListener('keydown', handler, true)
  }, [onClose])

  // Keep the highlighted option visible in the scrolling list.
  const activeId = filtered[active]?.id
  useEffect(() => {
    if (activeId) document.getElementById(`cmd-${activeId}`)?.scrollIntoView({ block: 'nearest' })
  }, [activeId])

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && filtered[active]) {
      e.preventDefault()
      go(filtered[active])
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      data-palette
      // The search box is the only focusable control: keep Tab inside the dialog.
      onKeyDown={(e) => {
        if (e.key === 'Tab') e.preventDefault()
      }}
    >
      <div className="absolute inset-0 bg-ink/25" aria-hidden="true" onClick={onClose} />
      <div className="relative w-full max-w-lg animate-fade-in overflow-hidden rounded-panel border border-line bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search size={16} className="shrink-0 text-muted" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            role="combobox"
            aria-expanded={filtered.length > 0}
            aria-controls="command-results"
            aria-activedescendant={filtered[active] ? `cmd-${filtered[active].id}` : undefined}
            placeholder="Search or run a command…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onInputKey}
            className="flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted outline-none"
            aria-label="Search and commands"
          />
          <kbd className="shrink-0 rounded border border-line px-1.5 text-[11px] text-muted">
            Esc
          </kbd>
        </div>

        <p className="sr-only" aria-live="polite">
          {filtered.length === 1 ? '1 result' : `${filtered.length} results`}
        </p>
        {filtered.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-sec">
            No page matches “{query}”. Try another word.
          </p>
        )}
        <ul
          id="command-results"
          role="listbox"
          aria-label="Results"
          className={filtered.length === 0 ? 'hidden' : 'max-h-80 overflow-y-auto p-1.5'}
        >
          {filtered.map((cmd, i) => (
            <li
              key={cmd.id}
              id={`cmd-${cmd.id}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => go(cmd)}
              className={`flex cursor-pointer items-center gap-3 rounded px-3 py-2 ${
                i === active ? 'bg-hover' : ''
              }`}
            >
              <cmd.icon
                size={16}
                strokeWidth={1.75}
                className="shrink-0 text-muted"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-ink">{cmd.label}</span>
                {cmd.sublabel && <span className="block text-xs text-muted">{cmd.sublabel}</span>}
              </span>
              {i === active && <kbd className="text-[11px] text-muted">Enter</kbd>}
            </li>
          ))}
        </ul>

        <div className="flex gap-4 border-t border-line px-4 py-2 text-[11px] text-muted">
          <span>↑↓ to move</span>
          <span>Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  )
}
