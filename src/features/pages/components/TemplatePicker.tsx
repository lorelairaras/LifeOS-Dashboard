import PageIcon from '@/features/pages/components/PageIcon'
import { PAGE_TEMPLATES, type PageTemplate } from '@/features/pages/templates'

interface TemplatePickerProps {
  onPick: (template: PageTemplate) => void
  /** 'grid' (cards) for a blank page, 'chips' (a compact row) for the pages list and small screens. */
  variant?: 'grid' | 'chips'
  heading?: string
}

/** A row of page templates. Each one is a plain button that names what it creates. */
export default function TemplatePicker({
  onPick,
  variant = 'grid',
  heading = 'Start from a template',
}: TemplatePickerProps) {
  const headingId = `templates-${variant}`
  if (variant === 'chips') {
    return (
      <div role="group" aria-labelledby={headingId} className="flex flex-wrap items-center gap-1.5">
        <span id={headingId} className="mr-1 text-sm text-muted">
          {heading}
        </span>
        {PAGE_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onPick(t)}
            title={t.description}
            className="inline-flex items-center gap-1.5 rounded border border-line px-2 py-1 text-sm text-sec hover:bg-hover hover:text-ink"
          >
            <PageIcon icon={t.icon} size={14} />
            {t.name}
          </button>
        ))}
      </div>
    )
  }
  return (
    <section aria-labelledby={headingId} className="mb-6">
      <h2 id={headingId} className="mb-2 text-sm font-semibold text-ink">
        {heading}
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3" role="list">
        {PAGE_TEMPLATES.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onPick(t)}
              className="flex h-full w-full items-start gap-3 rounded-panel border border-line bg-card px-3 py-2.5 text-left transition-[border-color,transform] hover:-translate-y-px hover:border-sage/50 motion-off:hover:translate-y-0"
            >
              <PageIcon icon={t.icon} size={20} className="mt-0.5" />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{t.name}</span>
                <span className="block text-xs text-muted">{t.description}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
