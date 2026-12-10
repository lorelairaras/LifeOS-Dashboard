import { CheckCircle2, Info, TriangleAlert } from 'lucide-react'

type Tone = 'info' | 'warn' | 'ok'

interface NoticeProps {
  tone?: Tone
  title: string
  children?: React.ReactNode
  /** Buttons or links shown after the text. */
  actions?: React.ReactNode
  /** `alert` for problems that need attention now; `status` for good news. Omit for static text. */
  role?: 'alert' | 'status'
}

const toneClass: Record<Tone, string> = {
  info: 'border-line bg-card text-ink',
  warn: 'border-ochre/40 bg-ochre/10 text-ink',
  ok: 'border-ok/40 bg-ok/10 text-ink',
}
const toneIcon = { info: Info, warn: TriangleAlert, ok: CheckCircle2 }
const iconClass: Record<Tone, string> = { info: 'text-muted', warn: 'text-ochre', ok: 'text-ok' }

/**
 * An inline message about the state of the page: offline, storage blocked, a failed load
 * (LIFE-STATES-001). Text says what happened, whether work is safe, and what to do next.
 */
export default function Notice({ tone = 'info', title, children, actions, role }: NoticeProps) {
  const Icon = toneIcon[tone]
  return (
    <div role={role} className={`flex gap-2.5 rounded-panel border px-3.5 py-3 ${toneClass[tone]}`}>
      <Icon size={16} aria-hidden="true" className={`mt-0.5 shrink-0 ${iconClass[tone]}`} />
      <div className="min-w-0 text-sm">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 leading-relaxed text-sec">{children}</div>}
        {actions && <div className="mt-2 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  )
}
