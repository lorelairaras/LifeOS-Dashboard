import { Settings, Sun, Moon } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { useTheme } from '@/hooks/useTheme'
import { rovingKeyHandler } from '@/hooks/rovingKeys'
import { palette, type ThemeName } from '@/styles/palette'

// Swatches preview the *other* theme too, so they read hex values from the palette
// (CSS variables only hold the active theme's colours).
const swatchOf = (t: ThemeName) => [palette[t].bg, palette[t].ink, palette[t].accent]

const THEMES: { id: ThemeName; label: string; description: string; icon: React.ElementType; swatch: string[] }[] = [
  { id: 'light', label: 'Light', description: 'Paper and sage', icon: Sun, swatch: swatchOf('light') },
  { id: 'dark', label: 'Dark', description: 'Ink and moss', icon: Moon, swatch: swatchOf('dark') },
]
const THEME_IDS = THEMES.map((t) => t.id)

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader icon={Settings} title="Settings" description="Set up your workspace the way you like it." />

      <section aria-labelledby="settings-appearance" className="mb-10">
        <h2 id="settings-appearance" className="mb-1 border-b border-line pb-1.5 text-sm font-semibold text-ink">
          Appearance
        </h2>
        <p className="mb-4 mt-2 text-sm text-sec">Choose a theme. LifeOS remembers it on this device.</p>
        <div
          role="radiogroup"
          aria-label="Theme"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          onKeyDown={rovingKeyHandler(THEME_IDS, theme, setTheme)}
        >
          {THEMES.map(({ id, label, description, icon: Icon, swatch }) => {
            const checked = theme === id
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={checked}
                tabIndex={checked ? 0 : -1}
                onClick={() => setTheme(id)}
                className={`flex items-center gap-3 rounded-panel border p-3 text-left transition-colors ${
                  checked ? 'border-accent bg-mist/60' : 'border-line bg-card hover:bg-hover'
                }`}
              >
                <span aria-hidden="true" className="flex h-12 w-16 shrink-0 overflow-hidden rounded border border-line">
                  {swatch.map((c) => (
                    // Inline style needed: preview colours of a theme that may not be active.
                    <span key={c} className="flex-1" style={{ backgroundColor: c }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                    <Icon size={14} aria-hidden="true" />
                    {label}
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
      </section>

      <section aria-labelledby="settings-more" className="rounded-panel border border-dashed border-line px-6 py-8">
        <h2 id="settings-more" className="text-sm font-semibold text-ink">
          More settings coming
        </h2>
        <p className="mt-1 max-w-sm text-sm text-sec">
          Display name, data export, and account options are planned for a later phase.
        </p>
      </section>
    </div>
  )
}
