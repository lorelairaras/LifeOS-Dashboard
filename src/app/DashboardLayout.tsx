import LogoMark from '@/components/LogoMark'
import { useState, useEffect, useCallback, useMemo, Suspense } from 'react'
import { Outlet, NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CalendarDays,
  LayoutDashboard,
  CheckSquare,
  Sparkles,
  Briefcase,
  Wallet,
  FolderKanban,
  Target,
  Settings,
  Menu,
  X,
  House,
  Sun,
  Moon,
  CalendarCheck,
  Flame,
  Files,
  FileText,
  Inbox,
  UtensilsCrossed,
  Music,
  Clapperboard,
  Library,
  Globe,
  Keyboard,
  FilePlus2,
  ListPlus,
  Search,
  ChevronRight,
} from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { useHiddenModules } from '@/hooks/useHiddenModules'
import CommandPalette, { type PaletteItem } from '@/components/CommandPalette'
import { PagesProvider } from '@/features/pages/PagesProvider'
import ToastProvider from '@/components/ToastProvider'
import ShortcutsDialog from '@/app/ShortcutsDialog'
import QuickCaptureDialog from '@/app/QuickCaptureDialog'
import ConnectionNotices from '@/app/ConnectionNotices'
import { useResumePlace } from '@/hooks/useStartPage'
import { useApplyDensity } from '@/hooks/useDensity'
import { ScrollMemoryRecorder, ScrollMemoryRestorer } from '@/app/ScrollMemory'
import PageLoading from '@/components/PageLoading'
import RouteErrorBoundary from '@/components/RouteErrorBoundary'
import { PORTFOLIO_URL } from '@/lib/siteLinks'

import { usePages } from '@/features/pages/pagesContext'
import { pagePlainText, pageTitle } from '@/features/pages/pageTree'
import { PAGE_TEMPLATES, templateTitle } from '@/features/pages/templates'
import PageTree from '@/features/pages/components/PageTree'
import { OPEN_PALETTE_EVENT } from '@/components/commandPaletteEvents'

// Opens the shortcuts dialog from anywhere in the dashboard (sidebar button, Ctrl+K action).
const OPEN_SHORTCUTS_EVENT = 'lifeos-open-shortcuts'
// Opens quick capture (sidebar row, Ctrl+K action, Alt+C).
const OPEN_CAPTURE_EVENT = 'lifeos-open-capture'

type NavItemConfig = {
  to: string
  label: string
  icon: React.ElementType
  end: boolean
  soon?: boolean
}

type NavGroup = { id: string; label: string; items: NavItemConfig[] }

const topItems: NavItemConfig[] = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/dashboard/today', label: 'Today', icon: Sun, end: false },
  { to: '/dashboard/calendar', label: 'Calendar', icon: CalendarDays, end: false },
]

const navGroups: NavGroup[] = [
  {
    id: 'work',
    label: 'Work',
    items: [
      { to: '/dashboard/tasks', label: 'Tasks', icon: CheckSquare, end: false },
      { to: '/dashboard/prompts', label: 'Prompts', icon: Sparkles, end: false },
      { to: '/dashboard/projects', label: 'Projects', icon: FolderKanban, end: false },
      { to: '/dashboard/goals', label: 'Goals', icon: Target, end: false },
    ],
  },
  {
    id: 'life',
    label: 'Life',
    items: [
      { to: '/dashboard/budget', label: 'Budget', icon: Wallet, end: false },
      { to: '/dashboard/jobs', label: 'Job Tracker', icon: Briefcase, end: false },
      { to: '/dashboard/food', label: 'Food', icon: UtensilsCrossed, end: false },
      { to: '/dashboard/music', label: 'Music', icon: Music, end: false },
      { to: '/dashboard/watch', label: 'Watch & Read', icon: Clapperboard, end: false },
      { to: '/dashboard/library', label: 'Library', icon: Library, end: false },
    ],
  },
  {
    id: 'reflect',
    label: 'Reflect',
    items: [
      { to: '/dashboard/review', label: 'Weekly Review', icon: CalendarCheck, end: false },
      { to: '/dashboard/habits', label: 'Habits', icon: Flame, end: false },
    ],
  },
  {
    id: 'more',
    label: 'More',
    items: [],
  },
]

const COLLAPSE_KEY = 'lifeos-sidebar-collapsed'

const rowClass = (active: boolean) =>
  `flex min-h-[32px] items-center gap-2.5 rounded px-2 py-1 text-sm transition-colors ${
    active ? 'bg-hover font-medium text-ink' : 'text-sec hover:bg-hover hover:text-ink'
  }`

function NavItem({
  to,
  label,
  icon: Icon,
  end,
  soon,
  onClick,
}: NavItemConfig & { onClick?: () => void }) {
  return (
    <NavLink to={to} end={end} onClick={onClick} className={({ isActive }) => rowClass(isActive)}>
      <Icon size={16} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-muted" />
      <span className="flex-1 truncate">{label}</span>
      {soon && <span className="text-xs text-muted">Soon</span>}
    </NavLink>
  )
}

function readCollapsed(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(COLLAPSE_KEY) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

export default function DashboardLayout() {
  return (
    <ToastProvider>
      <PagesProvider>
        <DashboardShell />
      </PagesProvider>
    </ToastProvider>
  )
}

function DashboardShell() {
  const { pages, createPage } = usePages()
  const navigate = useNavigate()
  // Quick actions, listed first in Ctrl+K.
  const actionItems = useMemo<PaletteItem[]>(
    () => [
      {
        id: 'new-page',
        label: 'New page',
        sublabel: 'Start a blank page',
        icon: FilePlus2,
        path: '/dashboard/pages',
        run: () => navigate(`/dashboard/pages/${createPage().id}`, { flushSync: true }),
      },
      {
        id: 'new-task',
        label: 'New task',
        sublabel: 'Add something to do',
        icon: ListPlus,
        path: '/dashboard/tasks?new=1',
      },
      {
        id: 'capture',
        label: 'Quick capture',
        sublabel: 'Write down a task, note or idea',
        icon: Inbox,
        path: '/dashboard',
        run: () => window.dispatchEvent(new Event(OPEN_CAPTURE_EVENT)),
      },
      {
        id: 'shortcuts',
        label: 'Keyboard shortcuts',
        sublabel: 'See every shortcut',
        icon: Keyboard,
        path: '/dashboard',
        run: () => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT)),
      },
    ],
    [createPage, navigate]
  )
  // Pages and templates are searchable from the palette alongside the built-in commands.
  const pageItems = useMemo<PaletteItem[]>(
    () => [
      ...PAGE_TEMPLATES.map((t) => ({
        id: `template-${t.id}`,
        label: `New page from template: ${t.name}`,
        sublabel: t.description,
        keywords: 'template new',
        icon: FilePlus2,
        path: '/dashboard/pages',
        run: () =>
          navigate(
            `/dashboard/pages/${createPage({ title: templateTitle(t), icon: t.icon, tags: t.tags, content: t.content() }).id}`,
            { flushSync: true }
          ),
      })),
      ...pages.map((p) => ({
        id: `page-${p.id}`,
        label: pageTitle(p),
        sublabel: p.tags.length ? `Page · ${p.tags.join(', ')}` : 'Page',
        keywords: pagePlainText(p),
        icon: FileText,
        path: `/dashboard/pages/${p.id}`,
      })),
    ],
    [pages, createPage, navigate]
  )
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [captureOpen, setCaptureOpen] = useState(false)
  const location = useLocation()
  useResumePlace()
  useApplyDensity()

  useEffect(() => {
    setSidebarOpen(false)
  }, [location.pathname])

  // ⌘K / Ctrl+K opens search from any dashboard page; other components fire OPEN_PALETTE_EVENT.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Alt+C (Option+C) opens quick capture. e.code, because Option+C types "ç" on a Mac; inside a
      // text field or the editor the keys are left alone so people can still type that letter.
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyC') {
        if (document.querySelector('[aria-modal="true"]')) return
        const t = e.target as HTMLElement | null
        if (t?.closest('input, textarea, select, [contenteditable="true"]')) return
        e.preventDefault()
        setCaptureOpen(true)
        return
      }
      // Ctrl+/ (Cmd+/) lists every shortcut.
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        if (document.querySelector('[aria-modal="true"]')) return
        const t = e.target as HTMLElement | null
        if (t?.closest('input, textarea, select, [contenteditable="true"]')) return
        e.preventDefault()
        setShortcutsOpen(true)
        return
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        // Never open search over another dialog (a form): Esc would close both and lose the draft.
        const otherDialog = document.querySelector('[aria-modal="true"]:not([data-palette])')
        if (otherDialog) return
        e.preventDefault()
        setPaletteOpen((prev) => !prev)
      }
    }
    const onOpen = () => setPaletteOpen(true)
    const onShortcuts = () => setShortcutsOpen(true)
    window.addEventListener(OPEN_SHORTCUTS_EVENT, onShortcuts)
    const onCapture = () => setCaptureOpen(true)
    window.addEventListener(OPEN_CAPTURE_EVENT, onCapture)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen)
      window.removeEventListener(OPEN_SHORTCUTS_EVENT, onShortcuts)
      window.removeEventListener(OPEN_CAPTURE_EVENT, onCapture)
    }
  }, [])

  const openPalette = useCallback(() => {
    setSidebarOpen(false)
    setPaletteOpen(true)
  }, [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-sidebar md:flex">
        <SidebarContent onSearch={openPalette} />
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-ink/30"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            aria-label="Navigation"
            className="relative flex h-full w-72 max-w-[85vw] flex-col border-r border-line bg-sidebar shadow-xl"
          >
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-2 top-2.5 flex h-11 w-11 items-center justify-center rounded text-sec hover:bg-hover hover:text-ink"
            >
              <X size={18} aria-hidden="true" />
            </button>
            <SidebarContent onNavClick={() => setSidebarOpen(false)} onSearch={openPalette} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex items-center gap-2 border-b border-line bg-paper/95 px-2 py-1.5 backdrop-blur md:hidden">
          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded text-sec hover:bg-hover hover:text-ink"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <span className="flex items-center gap-2 font-display text-lg font-semibold">
            <LogoMark size={22} />
            LifeOS
          </span>
          <button
            type="button"
            aria-label="Search"
            onClick={openPalette}
            className="ml-auto flex h-11 w-11 items-center justify-center rounded text-sec hover:bg-hover hover:text-ink"
          >
            <Search size={18} aria-hidden="true" />
          </button>
        </header>

        <DataLossNotice />

        <main
          id="main-content"
          tabIndex={-1}
          // An open side panel (LIFE-PANEL-001) takes 440 px on the right; the page makes room for it.
          className="flex-1 px-4 py-6 sm:px-8 sm:py-10 lg:px-14 lg:[html[data-panel-open]_&]:pr-[488px]"
        >
          {/* Offline, back online and blocked storage (LIFE-STATES-001). */}
          <ConnectionNotices />
          <ScrollMemoryRecorder />
          {/* A page that fails to load or crashes leaves the sidebar working. */}
          <RouteErrorBoundary resetKey={location.pathname}>
            {/* Keyed by module: router navigations run as transitions, and React keeps the old
                page on screen while a lazy page loads unless the boundary is new. A new boundary
                per module shows "Loading page" on a slow connection instead of an unresponsive
                screen (LIFE-STATES-001). Moves within a module keep the same boundary. */}
            <Suspense key={location.pathname.split('/')[2] ?? ''} fallback={<PageLoading />}>
              <Outlet />
              <ScrollMemoryRestorer />
            </Suspense>
          </RouteErrorBoundary>
        </main>
      </div>

      {paletteOpen && (
        <CommandPalette onClose={closePalette} actions={actionItems} extraItems={pageItems} />
      )}
      <ShortcutsDialog isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <QuickCaptureDialog isOpen={captureOpen} onClose={() => setCaptureOpen(false)} />
    </div>
  )
}

function SidebarContent({
  onNavClick,
  onSearch,
}: {
  onNavClick?: () => void
  onSearch: () => void
}) {
  const { theme, toggleTheme } = useTheme()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(readCollapsed)
  const { hidden } = useHiddenModules()
  const visibleGroups = navGroups
    .map((g) => ({ ...g, items: g.items.filter((i) => !hidden.includes(i.to)) }))
    .filter((g) => g.items.length > 0)

  const toggleGroup = (id: string) =>
    setCollapsed((prev) => {
      const next = { ...prev, [id]: !prev[id] }
      try {
        localStorage.setItem(COLLAPSE_KEY, JSON.stringify(next))
      } catch {
        // Ignore blocked storage — the toggle still works for this visit.
      }
      return next
    })

  return (
    <div className="flex min-h-0 flex-1 flex-col px-2 py-3">
      {/* Workspace header */}
      <div className="mb-2 flex items-center gap-2 px-2 py-1">
        <LogoMark size={24} />
        <span className="truncate text-sm font-semibold">Rory&apos;s LifeOS</span>
      </div>

      <button
        type="button"
        onClick={() => {
          onNavClick?.()
          window.dispatchEvent(new Event(OPEN_CAPTURE_EVENT))
        }}
        className={`${rowClass(false)} w-full text-left`}
      >
        <Inbox size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
        <span className="flex-1">Quick capture</span>
      </button>
      <button type="button" onClick={onSearch} className={`${rowClass(false)} w-full text-left`}>
        <Search size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
        <span className="flex-1">Search</span>
        <kbd className="hidden rounded border border-line px-1 text-[11px] text-muted md:inline">
          ⌘K
        </kbd>
      </button>

      <nav aria-label="Dashboard navigation" className="mt-1 min-h-0 flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-px" role="list">
          {topItems.map((item) => (
            <li key={item.to}>
              <NavItem {...item} onClick={onNavClick} />
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => toggleGroup('pages')}
            aria-expanded={!collapsed.pages}
            aria-controls="nav-group-pages"
            className="group flex min-h-[28px] w-full items-center gap-1 rounded px-2 text-xs font-medium text-muted hover:bg-hover hover:text-sec"
          >
            <ChevronRight
              size={12}
              aria-hidden="true"
              className={`transition-transform ${collapsed.pages ? '' : 'rotate-90'}`}
            />
            Pages
          </button>
          {!collapsed.pages && (
            <div id="nav-group-pages" className="mt-0.5">
              <NavLink
                to="/dashboard/pages"
                end
                onClick={onNavClick}
                className={({ isActive }) => rowClass(isActive)}
              >
                <Files
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="shrink-0 text-muted"
                />
                <span className="flex-1 truncate">All pages</span>
              </NavLink>
              <PageTree onNavigate={onNavClick} />
            </div>
          )}
        </div>

        {visibleGroups.map((group) => {
          const isCollapsed = Boolean(collapsed[group.id])
          const listId = `nav-group-${group.id}`
          return (
            <div key={group.id} className="mt-4">
              <button
                type="button"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={!isCollapsed}
                aria-controls={listId}
                className="group flex min-h-[28px] w-full items-center gap-1 rounded px-2 text-xs font-medium text-muted hover:bg-hover hover:text-sec"
              >
                <ChevronRight
                  size={12}
                  aria-hidden="true"
                  className={`transition-transform ${isCollapsed ? '' : 'rotate-90'}`}
                />
                {group.label}
              </button>
              {!isCollapsed && (
                <ul id={listId} className="mt-0.5 flex flex-col gap-px" role="list">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <NavItem {...item} onClick={onNavClick} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </nav>

      <ul className="mt-2 flex flex-col gap-px border-t border-line pt-2" role="list">
        <li>
          <NavLink
            to="/dashboard/settings"
            onClick={onNavClick}
            className={({ isActive }) => rowClass(isActive)}
          >
            <Settings size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            Settings
          </NavLink>
        </li>
        <li>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_SHORTCUTS_EVENT))}
            className={`${rowClass(false)} w-full text-left`}
          >
            <Keyboard size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            Keyboard shortcuts
          </button>
        </li>
        <li>
          <a href={PORTFOLIO_URL} className={rowClass(false)}>
            <Globe size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            My portfolio
          </a>
        </li>
        <li>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className={`${rowClass(false)} w-full text-left`}
          >
            {theme === 'dark' ? (
              <Sun size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            ) : (
              <Moon size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            )}
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </li>
        <li>
          <a href={import.meta.env.BASE_URL} className={rowClass(false)}>
            <House size={16} strokeWidth={1.75} aria-hidden="true" className="text-muted" />
            Landing page
          </a>
        </li>
      </ul>
    </div>
  )
}

const NOTICE_KEY = 'lifeos-backup-notice-dismissed'

/** Reminds people that their work lives in this browser, until they dismiss it. */
function DataLossNotice() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(NOTICE_KEY) === '1'
    } catch {
      return false
    }
  })
  if (dismissed) return null
  const dismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(NOTICE_KEY, '1')
    } catch {
      // Blocked storage: hidden for this visit only.
    }
  }
  return (
    <div
      data-testid="data-loss-notice"
      className="flex items-center justify-between gap-3 border-b border-line bg-sidebar px-4 py-1.5 sm:px-8 lg:px-14"
      role="status"
    >
      <p className="text-xs text-sec">
        Everything you write is saved in this browser.{' '}
        <Link
          to="/dashboard/settings"
          className="text-accent underline underline-offset-2 hover:text-accent-hover"
        >
          Back up your data
        </Link>{' '}
        now and then to keep it safe.
      </p>
      <button
        type="button"
        aria-label="Dismiss the backup reminder"
        onClick={dismiss}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted hover:bg-hover hover:text-ink"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
