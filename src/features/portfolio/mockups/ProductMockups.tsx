import {
  CalendarCheck,
  CheckSquare,
  ChevronRight,
  FileText,
  Flame,
  Briefcase,
  LayoutDashboard,
  Search,
  Sun,
  Wallet,
} from 'lucide-react'

/*
 * Static, faithful mockups of the real LifeOS screens for the landing page.
 * They use the same theme tokens as the app, so they follow light/dark mode.
 * Each is one labelled image for screen readers (role="img"); the inner text is decorative.
 */

type Tone = 'ok' | 'dusk' | 'ochre' | 'bad' | 'muted' | 'rose'
const toneClass: Record<Tone, string> = {
  ok: 'bg-ok/12 text-ok',
  dusk: 'bg-dusk/12 text-dusk',
  ochre: 'bg-ochre/12 text-ochre',
  bad: 'bg-bad/12 text-bad',
  muted: 'bg-hover text-sec',
  rose: 'bg-rose/12 text-rose',
}

function Tag({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex rounded px-1.5 py-px text-[11px] font-medium ${toneClass[tone]}`}>
      {children}
    </span>
  )
}

function WindowFrame({
  children,
  label,
  className = '',
}: {
  children: React.ReactNode
  label: string
  className?: string
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`overflow-hidden rounded-panel border border-line bg-paper shadow-[0_1px_2px_rgb(var(--c-ink)/0.06),0_24px_48px_-24px_rgb(var(--c-ink)/0.28)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="flex items-center gap-1.5 border-b border-line bg-sidebar px-3 py-2"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
        <span className="h-2.5 w-2.5 rounded-full bg-line" />
      </div>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}

const sideRow = (Icon: React.ElementType, label: string, active = false, indent = 0) => (
  // Inline padding: indent depth is data-driven, which Tailwind cannot generate at build time.
  <div
    key={label}
    className={`flex items-center gap-2 rounded px-2 py-[3px] text-[12px] ${active ? 'bg-hover font-medium text-ink' : 'text-sec'}`}
    style={{ paddingLeft: 8 + indent * 12 }}
  >
    <Icon size={13} strokeWidth={1.75} className="shrink-0 text-muted" />
    <span className="truncate">{label}</span>
  </div>
)

const tasks: {
  title: string
  status: [Tone, string]
  priority: [Tone, string]
  due: string
  done?: boolean
}[] = [
  {
    title: 'Send portfolio to Prism Studio',
    status: ['dusk', 'In progress'],
    priority: ['ochre', 'High'],
    due: 'Today',
  },
  {
    title: 'Prep BA interview stories',
    status: ['muted', 'To do'],
    priority: ['ochre', 'High'],
    due: 'Thu',
  },
  {
    title: 'Follow up with Obsidian Labs',
    status: ['bad', 'Blocked'],
    priority: ['muted', 'Medium'],
    due: 'Fri',
  },
  {
    title: 'Update CV for senior roles',
    status: ['ok', 'Done'],
    priority: ['muted', 'Medium'],
    due: 'Mon',
    done: true,
  },
]

/** Hero: the whole workspace, sidebar + a page with a task table. */
export function WorkspaceMockup() {
  return (
    <WindowFrame
      label="The LifeOS workspace: a sidebar with pages and modules, and a Job search page with a task table."
      className="text-left"
    >
      <div className="flex">
        <div className="hidden w-48 shrink-0 flex-col gap-px border-r border-line bg-sidebar p-2 sm:flex">
          <div className="mb-1.5 flex items-center gap-2 px-2 py-1">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-sage font-display text-[11px] font-semibold text-on-accent">
              L
            </span>
            <span className="text-[12px] font-semibold text-ink">Rory&apos;s LifeOS</span>
          </div>
          {sideRow(Search, 'Search')}
          {sideRow(LayoutDashboard, 'Home')}
          {sideRow(Sun, 'Today')}
          <div className="mt-2 px-2 text-[11px] font-medium text-muted">Pages</div>
          {sideRow(FileText, 'Getting started')}
          {sideRow(Briefcase, 'Job search', true)}
          {sideRow(FileText, 'Interview prep', false, 1)}
          {sideRow(FileText, 'Salary research', false, 1)}
          {sideRow(FileText, 'Reading list')}
          <div className="mt-2 px-2 text-[11px] font-medium text-muted">Work</div>
          {sideRow(CheckSquare, 'Tasks')}
          {sideRow(Wallet, 'Budget')}
          {sideRow(Flame, 'Habits')}
          {sideRow(CalendarCheck, 'Weekly review')}
        </div>

        <div className="min-w-0 flex-1 px-5 py-5 sm:px-8 sm:py-7">
          <div className="mb-3 flex items-center gap-1 text-[11px] text-muted">
            Pages <ChevronRight size={10} /> Job search
          </div>
          <Briefcase size={30} strokeWidth={1.5} aria-hidden="true" className="text-sage" />
          <div className="mt-2 font-display text-[26px] font-semibold leading-tight text-ink sm:text-[30px]">
            Job search
          </div>
          <p className="mt-2 max-w-md text-[13px] leading-relaxed text-sec">
            Senior frontend and BA roles. Two interviews this week; follow up on anything older than
            7 days.
          </p>

          <div className="mt-5 flex items-center gap-3 border-b border-line text-[12px]">
            <span className="border-b-2 border-ink pb-1.5 font-medium text-ink">Table</span>
            <span className="pb-1.5 text-muted">Board</span>
          </div>
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="py-1.5 pr-2 font-normal">Name</th>
                <th className="hidden py-1.5 pr-2 font-normal md:table-cell">Status</th>
                <th className="hidden py-1.5 pr-2 font-normal lg:table-cell">Priority</th>
                <th className="py-1.5 font-normal">Due</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.title} className="border-b border-line">
                  <td className="py-2 pr-2">
                    <span className="flex items-center gap-2">
                      <span
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border ${t.done ? 'border-ok bg-ok' : 'border-muted'}`}
                      />
                      <span className={t.done ? 'text-muted line-through' : 'text-ink'}>
                        {t.title}
                      </span>
                    </span>
                  </td>
                  <td className="hidden py-2 pr-2 md:table-cell">
                    <Tag tone={t.status[0]}>{t.status[1]}</Tag>
                  </td>
                  <td className="hidden py-2 pr-2 lg:table-cell">
                    <Tag tone={t.priority[0]}>{t.priority[1]}</Tag>
                  </td>
                  <td className={`py-2 ${t.due === 'Today' ? 'text-ochre' : 'text-sec'}`}>
                    {t.due}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="py-2 text-[12px] text-muted">+ New</div>
        </div>
      </div>
    </WindowFrame>
  )
}

/** Pages spotlight: a page in the block editor with nested sub-pages. */
export function PageEditorMockup() {
  return (
    <WindowFrame label="A page in the block editor with a heading, a checklist, a quote and two sub-pages.">
      <div className="px-6 py-6 sm:px-9">
        <div className="mb-2 text-[11px] text-muted">Pages › Career › Interview prep</div>
        <div className="font-display text-[24px] font-semibold text-ink">Interview prep</div>
        <div className="mt-1.5 flex gap-1">
          <span className="rounded bg-mist px-1.5 py-px text-[11px] text-accent">career</span>
          <span className="rounded bg-mist px-1.5 py-px text-[11px] text-accent">interviews</span>
        </div>
        <div className="mt-4 border-t border-line pt-3 text-[13px] leading-relaxed text-ink">
          <div className="font-display text-[17px] font-semibold">Stories to rehearse</div>
          {[
            ['Conflicting stakeholder requirements', true],
            ['A gap analysis that changed scope', true],
            ['Validating requirements before build', false],
          ].map(([label, done]) => (
            <div key={label as string} className="mt-1.5 flex items-center gap-2">
              <span
                className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${done ? 'border-accent bg-accent' : 'border-muted'}`}
              >
                {done && (
                  <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 text-on-accent">
                    <path
                      d="M2.5 6.2 5 8.5l4.5-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />
                  </svg>
                )}
              </span>
              <span className={done ? 'text-muted line-through' : ''}>{label as string}</span>
            </div>
          ))}
          <div className="mt-3 border-l-2 border-line pl-3 text-sec">
            Lead with the outcome, then the trade-off you made.
          </div>
          <div className="mt-3 flex items-center gap-1 text-muted">
            <span className="rounded bg-hover px-1 font-mono text-[11px]">/</span>
            <span className="text-[12px]">Type / for blocks</span>
          </div>
        </div>
        <div className="mt-5 border-t border-line pt-2.5 text-[12px] font-semibold text-ink">
          Sub-pages
        </div>
        {['STAR answers', 'Questions to ask them'].map((s) => (
          <div key={s} className="mt-1 flex items-center gap-2 text-[12px] text-ink">
            <FileText size={13} className="text-muted" />
            <span className="underline decoration-line underline-offset-4">{s}</span>
          </div>
        ))}
      </div>
    </WindowFrame>
  )
}

const columns: {
  label: string
  tone: Tone
  cards: { title: string; tag: [Tone, string]; due?: string }[]
}[] = [
  {
    label: 'To do',
    tone: 'muted',
    cards: [
      { title: 'Refactor Budget filters', tag: ['muted', 'Medium'], due: 'Dec 12' },
      { title: 'Write case study draft', tag: ['ochre', 'High'] },
    ],
  },
  {
    label: 'In progress',
    tone: 'dusk',
    cards: [{ title: 'Ship chatbot FAQ demo', tag: ['ochre', 'High'], due: 'Today' }],
  },
  {
    label: 'Done',
    tone: 'ok',
    cards: [
      { title: 'Playwright smoke tests', tag: ['muted', 'Low'] },
      { title: 'Deploy preview', tag: ['muted', 'Medium'] },
    ],
  },
]

/** Tasks spotlight: the Board view. */
export function BoardMockup() {
  return (
    <WindowFrame label="The Tasks board with To do, In progress and Done columns.">
      <div className="px-5 py-5">
        <div className="mb-3 flex items-center gap-3 border-b border-line text-[12px]">
          <span className="pb-1.5 text-muted">Table</span>
          <span className="border-b-2 border-ink pb-1.5 font-medium text-ink">Board</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {columns.map((col, i) => (
            <div
              key={col.label}
              className={`rounded-panel bg-sidebar p-2 ${i === 2 ? 'hidden sm:block' : ''}`}
            >
              <div className="mb-2 flex items-center gap-1.5 text-[11px]">
                <Tag tone={col.tone}>{col.label}</Tag>
                <span className="text-muted">{col.cards.length}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {col.cards.map((c) => (
                  <div key={c.title} className="rounded border border-line bg-card p-2 shadow-sm">
                    <div
                      className={`text-[12px] font-medium leading-snug ${col.label === 'Done' ? 'text-muted line-through' : 'text-ink'}`}
                    >
                      {c.title}
                    </div>
                    <div className="mt-1.5 flex items-center gap-1.5 text-[11px]">
                      <Tag tone={c.tag[0]}>{c.tag[1]}</Tag>
                      {c.due && (
                        <span className={c.due === 'Today' ? 'text-ochre' : 'text-sec'}>
                          {c.due}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </WindowFrame>
  )
}

const pipeline: { stage: string; tone: Tone; count: number; companies: string[] }[] = [
  { stage: 'Applied', tone: 'dusk', count: 6, companies: ['Obsidian Labs', 'Arclight'] },
  { stage: 'Interviewing', tone: 'rose', count: 2, companies: ['Prism Studio'] },
  { stage: 'Offer', tone: 'ok', count: 1, companies: ['Lumen Systems'] },
]

/** Job search spotlight: pipeline with an overdue follow-up. */
export function PipelineMockup() {
  return (
    <WindowFrame label="The Job Tracker pipeline: 6 applied, 2 interviewing, 1 offer, with an overdue follow-up flagged.">
      <div className="px-5 py-5">
        <div className="grid grid-cols-3 gap-2.5">
          {pipeline.map((p) => (
            <div
              key={p.stage}
              className="min-w-0 overflow-hidden rounded-panel border border-line bg-card p-2.5 sm:p-3"
            >
              <span className="block truncate">
                <Tag tone={p.tone}>{p.stage}</Tag>
              </span>
              <div className="mt-2 font-display text-[28px] font-semibold leading-none text-ink">
                {p.count}
              </div>
              <div className="mt-2 space-y-0.5 text-[11px] text-sec">
                {p.companies.map((c) => (
                  <div key={c} className="truncate">
                    {c}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded border border-ochre/40 bg-ochre/8 px-3 py-2 text-[12px]">
          <span className="text-ink">Follow up: Obsidian Labs</span>
          <span className="font-medium text-ochre">8 days ago</span>
        </div>
      </div>
    </WindowFrame>
  )
}

/** One small app window in the "before" scene. Positions are fixed percentages, set per window. */
function LooseWindow({
  title,
  className,
  children,
}: {
  title: string
  className: string
  children: React.ReactNode
}) {
  return (
    <div
      className={`absolute overflow-hidden rounded-md border border-line bg-paper shadow-[0_12px_28px_-12px_rgb(var(--c-ink)/0.35)] ${className}`}
    >
      <div className="flex items-center gap-1.5 border-b border-line bg-sidebar px-2 py-1">
        <span className="h-1.5 w-1.5 rounded-full bg-line" />
        <span className="h-1.5 w-1.5 rounded-full bg-line" />
        <span className="ml-1 truncate text-[10px] text-muted">{title}</span>
      </div>
      <div className="p-2 text-[11px] leading-snug text-sec">{children}</div>
    </div>
  )
}

/** Before/after: the same week spread over five apps, overlapping and half out of date. */
export function ScatteredMockup() {
  return (
    <div
      role="img"
      aria-label="Before LifeOS: tasks, job applications, budget and notes spread across five separate apps and files."
      className="relative h-full w-full overflow-hidden rounded-panel border border-line bg-sidebar"
    >
      <div aria-hidden="true">
        <LooseWindow title="todo (2).txt" className="left-[4%] top-[8%] w-[38%] -rotate-2">
          <p>- send portfolio??</p>
          <p>- CV update (senior)</p>
          <p className="line-through">- call landlord</p>
          <p>- prep interview stories!!</p>
        </LooseWindow>
        <LooseWindow
          title="applications_FINAL_v3.xlsx"
          className="left-[34%] top-[4%] w-[46%] rotate-1"
        >
          <div className="grid grid-cols-3 gap-x-2 border-b border-line pb-1 font-medium text-ink">
            <span>Company</span>
            <span>Status</span>
            <span>Last</span>
          </div>
          <div className="grid grid-cols-3 gap-x-2 pt-1">
            <span>Prism</span>
            <span>applied?</span>
            <span className="text-bad">3 wk</span>
            <span>Obsidian</span>
            <span>-</span>
            <span>?</span>
          </div>
        </LooseWindow>
        <LooseWindow
          title="Sticky note"
          className="left-[62%] top-[44%] w-[30%] rotate-3 !bg-ochre/15"
        >
          <p className="text-ink">follow up Obsidian Labs by FRIDAY</p>
        </LooseWindow>
        <LooseWindow title="budget dec.numbers" className="left-[8%] top-[50%] w-[40%] rotate-1">
          <p>Rent ........ 1,450</p>
          <p>Subscriptions ... ??</p>
          <p className="text-bad">over by ???</p>
        </LooseWindow>
        <LooseWindow
          title="Notes: interview prep"
          className="left-[40%] top-[62%] w-[34%] -rotate-1"
        >
          <p>STAR story #2, where did I save it</p>
        </LooseWindow>
      </div>
    </div>
  )
}
