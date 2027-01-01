import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  Settings,
  Sun,
  Moon,
  Download,
  Upload,
  LockKeyhole,
  Eraser,
  RotateCcw,
  Sparkles,
  Pause,
  House,
  History,
  Rows2,
  Rows3,
  Rows4,
} from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { useTheme, useColorTheme } from '@/hooks/useTheme'
import { useMotion, type MotionChoice } from '@/hooks/useMotion'
import { useStartPage, type StartChoice } from '@/hooks/useStartPage'
import { useDensity, type Density } from '@/hooks/useDensity'
import { rovingKeyHandler } from '@/hooks/rovingKeys'
import {
  colorThemes,
  colorThemeInfo,
  paletteFor,
  type ColorTheme,
  type ThemeName,
} from '@/styles/palette'
import { useHiddenModules } from '@/hooks/useHiddenModules'
import {
  clearDemoData,
  exportDemoData,
  importDemoData,
  listsLostByRestore,
  startBlankWorkspace,
} from '@/lib/demoStore'
import { localIsoDate } from '@/features/habits/utils/dates'
import { forgetUnsaved } from '@/lib/storedList'
import {
  canProtect,
  isProtectedBackup,
  protectBackup,
  unlockBackup,
  UNSUPPORTED,
} from '@/lib/protectedBackup'
import ConfirmDialog from '@/components/ConfirmDialog'
import BackupPasswordDialog from '../components/BackupPasswordDialog'

// Swatches preview themes that may not be active, so they read hex values from the palette
// (CSS variables only hold the active theme's colours).
const swatchOf = (c: ColorTheme, t: ThemeName) => {
  const p = paletteFor(c, t)
  return [p.bg, p.ink, p.accent]
}

interface Choice<T extends string> {
  id: T
  label: string
  description: string
  icon?: React.ElementType
  /** Colour preview; left out for choices that are not about colour. */
  swatch?: string[]
}

/** A radio group of preview cards (used for mode and colour theme). */
function ChoiceCards<T extends string>({
  label,
  choices,
  value,
  onChange,
  columns,
}: {
  label: string
  choices: Choice<T>[]
  value: T
  onChange: (v: T) => void
  columns: string
}) {
  const ids = choices.map((c) => c.id)
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`grid grid-cols-1 gap-3 ${columns}`}
      onKeyDown={rovingKeyHandler(ids, value, onChange)}
    >
      {choices.map(({ id, label: name, description, icon: Icon, swatch }) => {
        const checked = value === id
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked ? 0 : -1}
            onClick={() => onChange(id)}
            className={`flex items-center gap-3 rounded-panel border p-3 text-left transition-colors ${
              checked ? 'border-accent bg-mist/60' : 'border-line bg-card hover:bg-hover'
            }`}
          >
            {swatch && (
              <span
                aria-hidden="true"
                className="flex h-10 w-14 shrink-0 overflow-hidden rounded border border-line"
              >
                {swatch.map((c, i) => (
                  // Inline style needed: preview colours of a theme that may not be active.
                  <span key={i} className="flex-1" style={{ backgroundColor: c }} />
                ))}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                {Icon && <Icon size={14} aria-hidden="true" />}
                {name}
              </span>
              <span className="block text-xs text-muted">{description}</span>
            </span>
            <span
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 rounded-full border-2 ${checked ? 'border-accent bg-accent' : 'border-line'}`}
            />
          </button>
        )
      })}
    </div>
  )
}

const motionChoices: Choice<MotionChoice>[] = [
  {
    id: 'system',
    label: 'Match device',
    description: 'Follow the reduced-motion setting of this device',
    icon: Sparkles,
  },
  {
    id: 'reduced',
    label: 'Reduce motion',
    description: 'Turn off animations and moving effects in LifeOS',
    icon: Pause,
  },
]

const densityChoices: Choice<Density>[] = [
  {
    id: 'compact',
    label: 'Compact',
    description: 'Smaller text and spacing; more fits on screen',
    icon: Rows4,
  },
  {
    id: 'comfortable',
    label: 'Comfortable',
    description: 'The standard size',
    icon: Rows3,
  },
  {
    id: 'spacious',
    label: 'Spacious',
    description: 'Larger text and more room between items',
    icon: Rows2,
  },
]

function AppearanceSection() {
  const { theme, setTheme } = useTheme()
  const { color, setColor } = useColorTheme()
  const { motion, setMotion } = useMotion()
  const { density, setDensity } = useDensity()

  const modes: Choice<ThemeName>[] = [
    {
      id: 'light',
      label: 'Light',
      description: 'Bright background',
      icon: Sun,
      swatch: swatchOf(color, 'light'),
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Dim background, easier at night',
      icon: Moon,
      swatch: swatchOf(color, 'dark'),
    },
  ]
  const colors: Choice<ColorTheme>[] = colorThemes.map((c) => ({
    id: c,
    label: colorThemeInfo[c].label,
    description: colorThemeInfo[c].description,
    swatch: swatchOf(c, theme),
  }))

  return (
    <section aria-labelledby="settings-appearance" className="mb-10">
      <h2
        id="settings-appearance"
        className="mb-1 border-b border-line pb-1.5 text-sm font-semibold text-ink"
      >
        Appearance
      </h2>
      <p className="mb-4 mt-2 text-sm text-sec">
        Pick light or dark, a colour theme and how much movement you want. LifeOS remembers these on
        this device.
      </p>
      <ChoiceCards
        label="Mode"
        choices={modes}
        value={theme}
        onChange={setTheme}
        columns="sm:grid-cols-2"
      />
      <h3 className="mb-2 mt-6 text-sm font-medium text-ink">Colour theme</h3>
      <ChoiceCards
        label="Colour theme"
        choices={colors}
        value={color}
        onChange={setColor}
        columns="sm:grid-cols-2 lg:grid-cols-3"
      />
      <h3 className="mb-2 mt-6 text-sm font-medium text-ink">Motion</h3>
      <ChoiceCards
        label="Motion"
        choices={motionChoices}
        value={motion}
        onChange={setMotion}
        columns="sm:grid-cols-2"
      />
      <h3 className="mb-2 mt-6 text-sm font-medium text-ink">Density</h3>
      <ChoiceCards
        label="Density"
        choices={densityChoices}
        value={density}
        onChange={setDensity}
        columns="sm:grid-cols-3"
      />
    </section>
  )
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader
        icon={Settings}
        title="Settings"
        description="Set up your workspace the way you like it."
      />

      <AppearanceSection />

      <StartSection />
      <SidebarSection />

      <LocalDataSection />
    </div>
  )
}

type PendingAction = 'restore' | 'blank' | 'reset' | null

const actionCopy: Record<
  Exclude<PendingAction, null>,
  { title: string; message: string; confirm: string }
> = {
  restore: {
    title: 'Restore this backup?',
    message:
      'The backup replaces what this browser holds now. Anything it leaves out goes back to how it was on your first visit. Download a backup first if you want to keep it.',
    confirm: 'Restore',
  },
  blank: {
    title: 'Start with a blank workspace?',
    message:
      'This removes the example data and anything you added in this browser. Download a backup first if you want to keep it.',
    confirm: 'Start blank',
  },
  reset: {
    title: 'Reset to the example data?',
    message: 'This removes anything you added in this browser and brings back the example data.',
    confirm: 'Reset',
  },
}

/** Backup, restore and reset. LifeOS keeps everything in this browser. */
function LocalDataSection() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<PendingAction>(null)
  const [backupText, setBackupText] = useState<string | null>(null)
  const [asking, setAsking] = useState<'protect' | 'open' | null>(null)
  const [message, setMessage] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null)

  const lost = pending === 'restore' && backupText ? listsLostByRestore(backupText) : []
  const lostText = lost.length
    ? ` This file is missing: ${lost.join(', ')}. What you have there now will be lost.`
    : ''

  // Counts the actions started, so a file that is read late cannot replace a newer one.
  const started = useRef(0)
  const begin = (action: Exclude<PendingAction, 'restore'>) => {
    started.current++
    setPending(action)
  }
  const askForNewPassword = () => {
    started.current++
    if (canProtect()) setAsking('protect')
    else setMessage({ tone: 'bad', text: UNSUPPORTED })
  }

  /** The name holds the owner's own day. `exportedAt` is in universal time. */
  const backupName = (exportedAt: string, end = '') =>
    `lifeos-backup-${localIsoDate(0, new Date(exportedAt))}${end}.json`

  const saveFile = (text: string, name: string) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const download = () => {
    const backup = exportDemoData()
    saveFile(JSON.stringify(backup, null, 2), backupName(backup.exportedAt))
    setMessage({ tone: 'ok', text: 'Backup downloaded.' })
  }

  const withPassword = async (password: string, stillOpen: () => boolean) => {
    if (asking === 'protect') {
      const backup = exportDemoData()
      const text = await protectBackup(JSON.stringify(backup), password)
      if (!stillOpen()) return
      saveFile(text, backupName(backup.exportedAt, '-protected'))
      setAsking(null)
      setMessage({
        tone: 'ok',
        text: 'Protected backup downloaded. Keep the password somewhere safe.',
      })
      return
    }
    const text = await unlockBackup(backupText ?? '', password)
    if (!stillOpen()) return
    // Close this dialog first, so focus is back on the page when the next one opens.
    flushSync(() => setAsking(null))
    setBackupText(text)
    setPending('restore')
  }

  const confirmPending = () => {
    const action = pending
    setPending(null)
    try {
      if (action === 'restore' && backupText) importDemoData(backupText)
      if (action === 'blank') startBlankWorkspace()
      if (action === 'reset') clearDemoData()
      // The user chose to replace everything, so nothing older may be stored on top.
      forgetUnsaved()
      // Every module reads its saved data on load, so a reload shows the new data everywhere.
      window.location.reload()
    } catch (e) {
      setMessage({
        tone: 'bad',
        text: e instanceof Error ? e.message : 'Could not restore this file.',
      })
    }
  }

  const row = 'flex flex-wrap items-center justify-between gap-3 border-b border-line py-3'
  const btn =
    'inline-flex min-h-[36px] items-center gap-1.5 rounded border border-line px-3 text-sm text-ink hover:bg-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-sage'

  return (
    <section aria-labelledby="settings-data" className="mb-10">
      <h2
        id="settings-data"
        className="mb-1 border-b border-line pb-1.5 text-sm font-semibold text-ink"
      >
        Your data
      </h2>
      <p className="mb-2 max-w-lg text-sm text-sec">
        Everything you write is saved in this browser only. Clearing site data or switching browsers
        loses it, so download a backup now and then. A backup also moves your work to another
        browser.
      </p>

      <div className={row}>
        <span>
          <span className="block text-sm text-ink">Download a backup</span>
          <span className="block text-xs text-muted">
            One .json file with everything you wrote in every module. Anyone who opens the file can
            read it, so keep it somewhere private.
          </span>
        </span>
        <button type="button" onClick={download} className={btn}>
          <Download size={14} aria-hidden="true" /> Download
        </button>
      </div>

      <div className={row}>
        <span>
          <span className="block text-sm text-ink">Backup with a password</span>
          <span className="block text-xs text-muted">
            The same file, locked. Best for a cloud folder or a USB drive.
          </span>
        </span>
        <button type="button" onClick={askForNewPassword} className={btn}>
          <LockKeyhole size={14} aria-hidden="true" /> Set a password
        </button>
      </div>

      <div className={row}>
        <span>
          <span className="block text-sm text-ink">Restore from a backup</span>
          <span className="block text-xs text-muted">
            Replaces what this browser holds with the file you choose.
          </span>
        </span>
        <button type="button" onClick={() => fileRef.current?.click()} className={btn}>
          <Upload size={14} aria-hidden="true" /> Choose file
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          aria-hidden="true"
          data-testid="backup-file"
          className="hidden"
          tabIndex={-1}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (!file) return
            const mine = ++started.current
            const text = await file.text()
            if (mine !== started.current) return
            setMessage(null)
            setBackupText(text)
            if (isProtectedBackup(text)) setAsking('open')
            else setPending('restore')
          }}
        />
      </div>

      <div className={row}>
        <span>
          <span className="block text-sm text-ink">Start with a blank workspace</span>
          <span className="block text-xs text-muted">
            Removes the example data so you can use LifeOS for real.
          </span>
        </span>
        <button type="button" onClick={() => begin('blank')} className={btn}>
          <Eraser size={14} aria-hidden="true" /> Start blank
        </button>
      </div>

      <div className={row}>
        <span>
          <span className="block text-sm text-ink">Reset to the example data</span>
          <span className="block text-xs text-muted">
            Brings back the demo pages, tasks and jobs.
          </span>
        </span>
        <button type="button" onClick={() => begin('reset')} className={btn}>
          <RotateCcw size={14} aria-hidden="true" /> Reset
        </button>
      </div>

      <p role="status" aria-live="polite" className="mt-3 text-sm text-ok">
        {message?.tone === 'ok' ? message.text : ''}
      </p>
      <p role="alert" className="text-sm text-bad">
        {message?.tone === 'bad' ? message.text : ''}
      </p>

      {asking && (
        <BackupPasswordDialog
          key={asking}
          mode={asking}
          onClose={() => setAsking(null)}
          onSubmit={withPassword}
        />
      )}

      <ConfirmDialog
        isOpen={pending !== null}
        title={pending ? actionCopy[pending].title : ''}
        message={pending ? actionCopy[pending].message + lostText : ''}
        confirmLabel={pending ? actionCopy[pending].confirm : 'OK'}
        variant="danger"
        onCancel={() => setPending(null)}
        onConfirm={confirmPending}
      />
    </section>
  )
}

// Modules the sidebar can hide (Home, Today, Pages and Settings always stay).
const TOGGLEABLE_MODULES = [
  { path: '/dashboard/tasks', label: 'Tasks' },
  { path: '/dashboard/prompts', label: 'Prompts' },
  { path: '/dashboard/projects', label: 'Projects' },
  { path: '/dashboard/goals', label: 'Goals' },
  { path: '/dashboard/budget', label: 'Budget' },
  { path: '/dashboard/jobs', label: 'Job Tracker' },
  { path: '/dashboard/review', label: 'Weekly Review' },
  { path: '/dashboard/habits', label: 'Habits' },
  { path: '/dashboard/food', label: 'Food' },
  { path: '/dashboard/music', label: 'Music' },
  { path: '/dashboard/watch', label: 'Watch & Read' },
  { path: '/dashboard/library', label: 'Library' },
]

/** Where LifeOS opens: Home, or the last page used on this device. */
const startChoices: Choice<StartChoice>[] = [
  {
    id: 'home',
    label: 'Home',
    description: 'Open on the home page every time',
    icon: House,
  },
  {
    id: 'last',
    label: 'Where I left off',
    description: 'Open the last page you had open on this device',
    icon: History,
  },
]

function StartSection() {
  const { start, setStart } = useStartPage()
  return (
    <section aria-labelledby="settings-start" className="mb-10">
      <h2
        id="settings-start"
        className="mb-1 border-b border-line pb-1.5 text-sm font-semibold text-ink"
      >
        When LifeOS opens
      </h2>
      <p className="mb-4 mt-2 max-w-lg text-sm text-sec">
        Going Back returns you to where you were on the page.
      </p>
      <ChoiceCards
        label="When LifeOS opens"
        choices={startChoices}
        value={start}
        onChange={setStart}
        columns="sm:grid-cols-2"
      />
    </section>
  )
}

/** Show or hide modules in the sidebar, so it only lists what this person uses. */
function SidebarSection() {
  const { hidden, setHidden } = useHiddenModules()
  return (
    <section aria-labelledby="settings-sidebar" className="mb-10">
      <h2
        id="settings-sidebar"
        className="mb-1 border-b border-line pb-1.5 text-sm font-semibold text-ink"
      >
        Sidebar
      </h2>
      <p className="mb-3 max-w-lg text-sm text-sec">
        Choose what shows in the sidebar. Hidden modules keep their data and still open from Ctrl+K.
      </p>
      <fieldset>
        <legend className="sr-only">Modules shown in the sidebar</legend>
        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
          {TOGGLEABLE_MODULES.map((m) => {
            const shown = !hidden.includes(m.path)
            return (
              <label
                key={m.path}
                className="flex min-h-[40px] cursor-pointer items-center gap-3 border-b border-line text-sm text-ink"
              >
                <input
                  type="checkbox"
                  checked={shown}
                  onChange={(e) => setHidden(m.path, !e.target.checked)}
                  className="h-4 w-4 accent-accent"
                />
                {m.label}
              </label>
            )
          })}
        </div>
      </fieldset>
    </section>
  )
}
